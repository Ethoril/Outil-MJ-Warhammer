// Recette Imperium v2, partie B : points V2-5 à V2-9 (docs/RECETTE_IMPERIUM_V2.md).
// Chaque point joue les étapes par l'interface (clics, saisies, boutons « Lancer ») ; les valeurs
// appliquées sont relues au journal et sur la fiche, puis comparées au livre (page citée).
// Aides recopiées de tests/imperium-extension.browser.mjs (non importé : il exécute son main()).
import { expect } from 'playwright/test';
import { blockExternalNetwork } from '../helpers/static-server.mjs';
import { au } from '../helpers/ecran-jeu.mjs';

// --- Aides communes -------------------------------------------------------------------------------------------------

const attendrePret = page => expect(page.locator('body[data-pret="1"]')).toHaveCount(1);
const boutonLancer = champ => champ.locator('xpath=./following-sibling::button[1]');
const amorcerJet = (page, v) => page.evaluate(val => { window.__jet = val; Math.random = () => (window.__jet ?? 0.5); }, v);
/** Valeur de Math.random qui fait sortir `n` sur un d100 (tirerCase : 1 + floor(r × 100)). */
const rD100 = n => (n - 1) / 100 + 0.001;
/** Valeur de Math.random qui fait sortir `n` sur un d10 (1 + floor(r × 10)). */
const rD10 = n => (n - 1) / 10 + 0.01;

async function ouvrir(ctx) {
  const context = await ctx.browser.newContext({ serviceWorkers: 'block', viewport: { width: 1400, height: 1000 } });
  await blockExternalNetwork(context, ctx.outil);
  const page = await context.newPage();
  const erreurs = [];
  page.on('pageerror', e => erreurs.push('pageerror : ' + e.message));
  page.on('console', m => {
    if (m.type() !== 'error') return;
    const t = m.text();
    if (/net::ERR_FAILED|ERR_BLOCKED|Failed to load resource/.test(t) && !t.includes('127.0.0.1')) return; // réseau extérieur bloqué exprès
    erreurs.push('console : ' + t);
  });
  await page.goto(`${ctx.outil}/imperium/`);
  await attendrePret(page);
  return { context, page, erreurs };
}

/** Lignes du journal de la rencontre (ordre chronologique), tous rounds affichés. */
async function lignes(page) {
  const filtre = page.locator('#filtre-round');
  if (await filtre.count() && await filtre.locator('option[value="tous"]').count() && await filtre.inputValue() !== 'tous') {
    await filtre.selectOption('tous');
  }
  return page.locator('#journal li').allInnerTexts();
}
/** Exécute `action` et renvoie les lignes de journal ajoutées. */
async function nouvelles(page, action) {
  const avant = (await lignes(page)).length;
  await action();
  await page.waitForTimeout(120);
  return (await lignes(page)).slice(avant).join('\n');
}

/**
 * Remplit les cases vides d'une zone de dés par leurs boutons « Lancer » (geste du MJ), re-sondage inclus.
 * `choix(info)` renvoie la valeur de Math.random à amorcer pour la case : info = { type, des, libelle, rang }.
 * Renvoie la liste des cases remplies { libelle, valeur }.
 */
async function remplir(page, zoneSel, choix = () => 0.5) {
  const zone = typeof zoneSel === 'string' ? page.locator(zoneSel) : zoneSel;
  const faites = [];
  for (let passe = 0; passe < 12; passe++) {
    if (typeof zoneSel === 'string') await au(page, `${zoneSel} input[data-champ-des]`); // ouvre le bloc de la zone de dés
    const cases = zone.locator('input[data-champ-des]');
    const n = await cases.count();
    let rempli = false;
    for (let i = 0; i < n; i++) {
      const el = cases.nth(i);
      if ((await el.inputValue()).trim() !== '') continue;
      const info = {
        type: await el.getAttribute('data-champ-des'), des: await el.getAttribute('data-des'),
        libelle: (await el.getAttribute('aria-label')) ?? '', rang: faites.length
      };
      await amorcerJet(page, choix(info));
      await boutonLancer(el).click();
      await expect(el).not.toHaveValue('');
      faites.push({ libelle: info.libelle, valeur: await el.inputValue() });
      rempli = true;
      break; // re-sondage : la liste des cases peut changer après chaque saisie
    }
    if (!rempli) return faites;
  }
  throw new Error(`remplir(${zoneSel}) : des cases restent vides après 12 passes`);
}

/** Tranche les choix d'inversion en attente (Avantage, p. 189) : `pref` = 'keep' ou 'reverse'. Renvoie les lignes ajoutées. */
async function resoudreInversions(page, pref = 'keep') {
  let j = '';
  for (let k = 0; k < 4 && await page.locator('[data-inversion]').count(); k++) {
    const voulu = page.locator(`[data-inversion$="${pref}"]`).first();
    const b = (await voulu.count()) ? voulu : page.locator('[data-inversion]').first();
    const z = b.locator('xpath=..').locator('.saisie-des');
    if (await z.count()) await remplir(page, z, () => 0.5);
    j += '\n' + await nouvelles(page, async () => { await atteindre(page, b); await b.click(); });
  }
  return j;
}

/** Clique un bouton d'action, garde les inversions proposées (« Garder »), renvoie les lignes ajoutées. */
async function agir(page, sel, pref = 'keep') {
  const j = await nouvelles(page, async () => (await au(page, sel)).click());
  return j + await resoudreInversions(page, pref);
}

/** Ouvre, comme le MJ, le bloc ou la fiche qui contient l'élément du locator (au() ne prend qu'un sélecteur). */
async function atteindre(page, loc) {
  await loc.first().evaluate(el => el.setAttribute('data-recette-cible', '1'));
  try { await au(page, '[data-recette-cible="1"]'); } finally { await loc.first().evaluate(el => el.removeAttribute('data-recette-cible')); }
}

async function ouvrirDomaine(page, nom) {
  const sel = `#carte-action details.domaine[data-domaine="${nom}"]`;
  await au(page, sel); // ouvre le bloc qui contient le domaine, comme le MJ
  await page.locator(sel).evaluate(el => { el.open = true; });
}

/** Crée un profil au formulaire de Préparer. */
async function creerProfil(page, { nom, kind = 'PJ', camp = 'pj', role = '', carac, competences = '', armes = [], init = null,
  psyker = false, champForce = null, bouclier = null, destin = null, armure = '1' }) {
  await page.keyboard.press('1');
  await expect(page.locator('#panneau-preparer')).toBeVisible();
  await (await au(page, '[data-action="nouveau-profil"]')).click();
  const form = page.locator('#form-profil');
  await expect(form).toBeVisible();
  await form.locator('[name=nom]').fill(nom);
  await form.locator('[name=kind]').selectOption(kind);
  if (role) await form.locator('[name=role]').selectOption(role);
  await form.locator('[name=camp]').selectOption(camp);
  for (const [c, v] of Object.entries(carac)) await form.locator(`[name="carac-${c}"]`).fill(String(v));
  await form.locator('[name=competences]').fill(competences);
  await form.locator('[name=armure]').fill(armure);
  if (init !== null) await form.locator('[name=initiativeFixe]').fill(String(init));
  if (destin !== null) await form.locator('[name=destinMax]').fill(String(destin));
  for (const id of armes) await form.locator(`[name=armes][value="${id}"]`).check();
  if (psyker) {
    await form.locator('[name=psyker]').check();
    await form.locator('[name=psyker-assermente]').check();
    await form.locator('[name=psyker-seuil]').fill('2');
    const pouvoir = await form.locator('[name=psyker-pouvoirs] option').first().getAttribute('value');
    await form.locator('[name=psyker-pouvoirs]').selectOption(pouvoir);
  }
  if (champForce) await form.locator('[name=champForce]').selectOption(champForce);
  if (bouclier) await form.locator('[name=bouclier]').selectOption(bouclier);
  await form.getByRole('button', { name: 'Créer le profil' }).click();
  const id = nom.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  await expect(page.locator(`#panneau-preparer tr[data-profil="${id}"]`)).toBeVisible();
  return id;
}

const CARAC_ACOLYTE = { CC: 30, CT: 30, F: 30, E: 40, Ag: 30, Int: 40, Per: 40, FM: 50, Soc: 40 }; // p. 334

/** Ajoute un profil du catalogue par la Bibliothèque (hors rencontre = composition). */
async function ajouterBiblio(page, recherche, profilId, attendu = 'ajouté à la composition') {
  await page.keyboard.press('4');
  const biblio = page.locator('#panneau-bibliotheque');
  await expect(biblio).toBeVisible();
  await biblio.locator('[data-biblio-texte]').fill(recherche);
  await biblio.locator('[data-biblio-texte]').press('Tab');
  await biblio.locator(`[data-action="ajouter-rencontre"][data-profil="${profilId}"]`).click();
  await expect(page.locator('#message')).toContainText(attendu);
}

/** Coche/compte les profils de la composition, compose et commence le round 1. */
async function composerEtCommencer(page, compo) {
  await page.keyboard.press('1');
  for (const [id, n] of Object.entries(compo)) {
    const champ = await au(page, `[data-compo="${id}"]`);
    if ((await champ.getAttribute('type')) === 'checkbox') await champ.check(); else await champ.fill(String(n));
  }
  await (await au(page, '#composer')).click();
  await expect(page.locator('#panneau-jouer')).toBeVisible();
  await (await au(page, '#commencer')).click();
  await expect(page.locator('#round')).toHaveText('Round 1');
  for (let i = 0; i < 6 && await page.locator('[data-egalite-init]').count(); i++) {
    await (await au(page, '[data-egalite-init]')).first().click();
    await page.waitForTimeout(150);
  }
  await expect(page.locator('#action h3')).toContainText('Au tour de');
}

const acteur = page => page.locator('#action h3').innerText();
const ligneP = (page, id) => page.locator(`#participants tr[data-participant="${id}"]`);

/** Passe le tour de l'acteur courant (dés de fin de tour remplis par « Lancer » avec `choix`). */
async function passerTour(page, choix = () => 0.5) {
  if (await page.locator('#des-tour').count()) await remplir(page, '#des-tour', choix);
  return nouvelles(page, async () => (await au(page, '#fin-tour')).click());
}

// --- V2-5 · Tir en mêlée, boucliers, champs de force ----------------------------------------------------------------
// Livre de base p. 314 (tir en mêlée), p. 142 (bouclier, champs de force), décision MJ du 27/11 (flash en Surcharge).
async function v25(ctx) {
  const ecarts = [], remarques = [];
  const { context, page, erreurs } = await ouvrir(ctx);
  try {
    // Champs de force et bouclier proposés par le formulaire (catalogue, p. 142).
    await page.keyboard.press('1');
    await (await au(page, '[data-action="nouveau-profil"]')).click();
    const optsChamp = await page.locator('#form-profil [name=champForce] option').allInnerTexts();
    const optsBouclier = await page.locator('#form-profil [name=bouclier] option').evaluateAll(os => os.map(o => ({ v: o.value, t: o.textContent })));
    const valChamp = await page.locator('#form-profil [name=champForce] option').evaluateAll(os => os.map(o => ({ v: o.value, t: o.textContent })));
    const conv = valChamp.find(o => /conversion/i.test(o.t) && /2d10/.test(o.t));
    const refr = valChamp.find(o => /réfracteur/i.test(o.t));
    if (!conv || !/surcharge 20/.test(conv.t)) ecarts.push(`Champ de conversion : attendu Protection 2d10, Surcharge 20 (Livre de base p. 142) ; options constatées : ${optsChamp.join(' | ')}.`);
    if (!refr || !/1d10/.test(refr.t) || !/surcharge 10/.test(refr.t)) ecarts.push(`Champ réfracteur : attendu Protection 1d10, Surcharge 10 (p. 142) ; constaté : ${refr?.t ?? 'absent'}.`);
    const bouclier = optsBouclier.find(o => o.v);
    remarques.push(`Formulaire : champs ${valChamp.filter(o => o.v).map(o => o.t.trim()).join(' ; ')} ; bouclier retenu « ${bouclier?.t?.trim()} ».`);
    // Le formulaire ouvert masque la réserve : le MJ le ferme (Annuler) avant de créer ses profils.
    await page.locator('#form-profil').getByRole('button', { name: 'Annuler' }).click();

    // Tireur ennemi (Init fixe 99) ; PJ à bouclier, à champ réfracteur, à champ de conversion ; une cible prise en mêlée.
    await creerProfil(page, { nom: 'Tireur hérétique', kind: 'PNJ', camp: 'ennemi', role: 'elite', carac: { CC: 40, CT: 70, F: 40, E: 40, Ag: 40, Int: 30, Per: 40, FM: 30, Soc: 20 },
      competences: 'Tir (Pistolet) 80\nMêlée (Une main) 60', armes: ['pistolet-laser', 'pistolet-plasma', 'hache'], init: 99, armure: '2' });
    await creerProfil(page, { nom: 'Porte-bouclier', carac: CARAC_ACOLYTE, competences: 'Mêlée (Une main) 50', armes: ['epee'], init: 5, bouclier: bouclier?.v });
    await creerProfil(page, { nom: 'Porte-refracteur', carac: CARAC_ACOLYTE, init: 4, champForce: refr?.v });
    await creerProfil(page, { nom: 'Porte-conversion', carac: CARAC_ACOLYTE, init: 3, champForce: conv?.v, armure: '1' });
    await creerProfil(page, { nom: 'Cible engagee', carac: CARAC_ACOLYTE, init: 2 });
    // Options : Tir en mêlée coché (p. 314), éteint par défaut.
    await page.keyboard.press('1');
    if (await page.locator('#opt-tirEnMelee').isChecked()) ecarts.push('Option Tir en mêlée cochée par défaut (attendu : éteinte, décision MJ 25/11).');
    await (await au(page, '#opt-tirEnMelee')).check();
    // Deux zones : le tireur reste hors de la zone du flash.
    await composerEtCommencer(page, { 'tireur-heretique': 1, 'porte-bouclier': 1, 'porte-refracteur': 1, 'porte-conversion': 1, 'cible-engagee': 1, ganger: 2 });
    if (!/Tireur hérétique/.test(await acteur(page))) throw new Error(`le tireur devait agir le premier : ${await acteur(page)}`);
    remarques.push(`Options actives : ${(await page.locator('#carte-etat .options-actives').innerText()).replace(/\s+/g, ' ')}.`);

    // 1. Tir en mêlée : la Cible engagée est engagée avec Ganger et Ganger 2 (-2 DR, p. 314).
    for (const autre of ['ganger', 'ganger-2']) {
      await (await au(page, '#engager-a')).selectOption('cible-engagee');
      await (await au(page, '#engager-b')).selectOption(autre);
      await (await au(page, '[data-action="engager"]')).click();
    }
    await (await au(page, '#tir-arme')).selectOption('pistolet-laser');
    await (await au(page, '#tir-cible')).selectOption('cible-engagee');
    await (await au(page, '#tir-defense')).selectOption('aucune');
    // Tir (Pistolet) 80, jet 71 : DR +1 sans pénalité (réussite), -1 avec les 2 engagés -> balle perdue (p. 314).
    const casesTir = await remplir(page, '#des-tir', i => i.type === 'd100' ? rD100(71) : 0.5);
    if (!casesTir.length) ecarts.push('Tir : aucune case de dé vide demandée avant « Tirer ».');
    const jTir = await agir(page, '#tirer');
    const choixBalle = page.locator('[data-tir-en-melee]');
    const candidats = await choixBalle.allInnerTexts();
    if (/choisirTirEnMelee/.test(jTir)) ecarts.push('Journal du tir en mêlée : « choisirTirEnMelee requis » affiche un nom de fonction du moteur au MJ (attendu une phrase, ex. « choisissez la victime »).');
    if (candidats.length < 2) ecarts.push(`Tir en mêlée : attendu un choix entre les 2 autres engagés (Ganger, Ganger 2, p. 314) ; constaté ${candidats.length} bouton(s). Journal : ${jTir}`);
    await ctx.capture(page, 'balle-perdue-choix');
    let jBalle = '';
    if (candidats.length) {
      const cible2 = page.locator('[data-tir-en-melee="ganger-2"]');
      const b = (await cible2.count()) ? cible2 : choixBalle.first();
      const zid = '#des-tir-en-melee-' + (await b.getAttribute('data-tir-en-melee'));
      await remplir(page, zid, () => 0.5);
      jBalle = await nouvelles(page, async () => { await atteindre(page, b); await b.click(); });
      if (!/Balle perdue.*Ganger 2 est touché/s.test(jBalle)) ecarts.push(`Balle perdue : attendu « Ganger 2 est touché » au journal (p. 314) ; constaté : ${jBalle.slice(0, 300)}`);
      if (!/p\. 314/.test(jBalle)) ecarts.push('Balle perdue : page 314 absente du journal.');
      if (/Cible engagee subit/.test(jBalle)) ecarts.push('Balle perdue : la cible visée subit aussi des dégâts.');
    }
    remarques.push(`Tir en mêlée (jet 71, Tir 80, 2 engagés) : ${jTir.split('\n').find(l => /Tir en mêlée/.test(l)) ?? '—'} / ${jBalle.split('\n').filter(l => /Balle perdue|subit/.test(l)).join(' / ')}`);

    // Parer une zone avec le bouclier (p. 142, 207) : bouton sur la ligne du porteur (RV4) — joué AVANT la destruction du bouclier.
    const btnParer = page.locator('[data-action="parer-bouclier-zone"][data-id="porte-bouclier"]');
    if (!await btnParer.count()) ecarts.push('Bouclier : aucun bouton « parer une zone » sur la ligne du porteur (p. 142 : +valeur d\'armure contre les tirs d\'une zone, p. 207) ; parerBouclierZone n\'est appelé par aucun écran (pas d\'accès par l\'interface).');
    else {
      const jParer = await nouvelles(page, async () => { await atteindre(page, btnParer); await btnParer.click(); });
      remarques.push(`Parer la zone au bouclier : ${jParer.replace(/\n/g, ' / ').slice(0, 300)}`);
      if (!/pare la zone/i.test(jParer) || !/p\. 142/.test(jParer)) ecarts.push(`Parer une zone au bouclier : attendu « pare la zone … (+rating, p. 142, 207) » au journal ; journal : ${jParer.slice(0, 300)}`);
    }

    // 2. Bouclier : attaque de mêlée à la hache (Rend 1) contre Porte-bouclier qui pare à la Mêlée (p. 142).
    await (await au(page, '#engager-a')).selectOption('tireur-heretique');
    await (await au(page, '#engager-b')).selectOption('porte-bouclier');
    await (await au(page, '[data-action="engager"]')).click();
    await (await au(page, '#melee-arme')).selectOption('hache');
    await (await au(page, '#melee-cible')).selectOption('porte-bouclier');
    const defs = await page.locator('#melee-defense option').evaluateAll(os => os.map(o => ({ v: o.value, t: o.textContent })));
    const defMelee = defs.find(o => /mêlée|parer|parade/i.test(o.t)) ?? defs[0];
    await (await au(page, '#melee-defense')).selectOption(defMelee.v);
    // Attaque 25 (Mêlée 60 -> DR +4), défense 80 (échec) : l'attaque touche ; Rend 1 <= Bouclier -> annulée et bouclier détruit.
    await remplir(page, '#des-melee', i => i.type === 'd100' ? (i.rang === 0 ? rD100(25) : rD100(80)) : 0.5);
    let jBouclier = await nouvelles(page, async () => (await au(page, '#attaquer')).click());
    // Bouclier + arme de mêlée : l'arme gagne Défensive (p. 142) -> Avantage en défense (p. 124), inversion proposée.
    const invDef = await page.locator('[data-inversion^="defense"], [data-inversion]').allInnerTexts();
    if (!invDef.length) ecarts.push('Bouclier + épée en défense : l\'arme devait gagner Défensive (p. 142) et donc l\'Avantage (p. 124) ; aucun choix d\'inversion proposé.');
    else remarques.push(`Défense au bouclier : Avantage proposé (${invDef.map(t => t.trim()).join(' / ')}) ; « Garder » retenu.`);
    const txtAttente = (await page.locator('#a-decider, #carte-action').allInnerTexts()).join('\n'); // la décision est affichée à droite
    if (/choisirInversion|trancherEgalite|resoudreEgaliteInitiative/.test(txtAttente)) ecarts.push('Écran Action pendant un choix d\'inversion : le message affiche des noms de fonctions du moteur (« choisirInversion / trancherEgalite / resoudreEgaliteInitiative ») au lieu d\'un texte pour le MJ.');
    await ctx.capture(page, 'bouclier-inversion');
    jBouclier += await resoudreInversions(page, 'keep');
    await ctx.capture(page, 'bouclier');
    remarques.push(`Bouclier (hache Rend 1, parade Mêlée) : ${jBouclier.replace(/\n/g, ' / ').slice(0, 400)}`);
    if (!/bouclier/i.test(jBouclier)) ecarts.push(`Bouclier : attendu un effet du bouclier contre l'attaque Rend (détruit, attaque annulée si Rend <= valeur, p. 142) ; journal : ${jBouclier.slice(0, 300)}`);
    else {
      if (!/détruit/.test(jBouclier)) ecarts.push(`Bouclier : attendu « bouclier détruit » contre une attaque Rend (p. 142) ; journal : ${jBouclier.slice(0, 300)}`);
      if (/Porte-bouclier subit [1-9]/.test(jBouclier)) ecarts.push('Bouclier : Rend 1 <= valeur du bouclier, l\'attaque devait être sans effet (p. 142) ; des dégâts sont appliqués.');
    }
    // Activer/désactiver un champ de force (action gratuite, p. 142) : bouton sur la ligne du porteur (RV4).
    const btnChamp = () => page.locator('[data-action="basculer-champ-force"][data-id="porte-refracteur"]');
    if (!await btnChamp().count()) ecarts.push('Champ de force : aucun bouton pour l\'activer ou le désactiver sur la ligne du porteur (action gratuite, p. 142) ; basculerChampForce n\'est appelé par aucun écran (pas d\'accès par l\'interface).');
    else {
      const jOff = await nouvelles(page, async () => { await atteindre(page, btnChamp()); await btnChamp().click(); }); // actif -> désactivé
      if (!/désactivé \(p\. 142\)/.test(jOff)) ecarts.push(`Champ de force : attendu « … désactivé (p. 142) » au journal ; journal : ${jOff.slice(0, 300)}`);
      if (!/\(inactif\)/.test(await ligneP(page, 'porte-refracteur').innerText())) ecarts.push('Champ de force : la fiche ne montre pas « (inactif) » après désactivation (p. 142).');
      const jOn = await nouvelles(page, async () => { await atteindre(page, btnChamp()); await btnChamp().click(); }); // inactif -> réactivé
      if (!/(^|\s)activé \(p\. 142\)/m.test(jOn)) ecarts.push(`Champ de force : attendu « … activé (p. 142) » au journal après réactivation ; journal : ${jOn.slice(0, 300)}`);
      if (!/\(actif\)/.test(await ligneP(page, 'porte-refracteur').innerText())) ecarts.push('Champ de force : la fiche ne montre pas « (actif) » après réactivation (p. 142).');
      remarques.push(`Champ de force activé/désactivé en action gratuite (p. 142) : ${jOff.replace(/\n/g, ' / ')} puis ${jOn.replace(/\n/g, ' / ')}`);
    }

    // Déplacer le tireur dans une autre zone pour qu'il échappe au flash ? Une seule zone par défaut : on garde la zone unique.
    // 3. Champ réfracteur (1d10, Surcharge 10) : pistolet plasma, jet 51 -> DR +3, 10 + 3 = 13 >= 10 -> Surcharge (p. 142).
    await (await au(page, '#tir-arme')).selectOption('pistolet-plasma');
    await (await au(page, '#tir-mode')).selectOption({ index: 0 });
    await (await au(page, '#tir-cible')).selectOption('porte-refracteur');
    await (await au(page, '#tir-defense')).selectOption('aucune');
    const cRefr = await remplir(page, '#des-tir', i => i.type === 'd100' ? rD100(51) : rD10(5));
    const jRefr = await agir(page, '#tirer');
    remarques.push(`Réfracteur (13 dégâts entrants) : ${jRefr.split('\n').filter(l => /Champ|subit|Flash/.test(l)).join(' / ')}`);
    if (!/Surcharge/.test(jRefr)) ecarts.push(`Réfracteur : 13 dégâts entrants >= Surcharge 10, attendu dégâts annulés et champ hors service (p. 142) ; journal : ${jRefr.slice(0, 300)}`);
    if (/Flash/.test(jRefr)) ecarts.push('Réfracteur : un flash est déclenché alors que seul le champ de conversion en produit (p. 142).');
    if (!/hors service/.test(await ligneP(page, 'porte-refracteur').innerText())) ecarts.push('Réfracteur : la fiche ne montre pas le champ « hors service » après la Surcharge (p. 142).');
    if (/Porte-refracteur subit [1-9]/.test(jRefr)) ecarts.push('Réfracteur : en Surcharge les dégâts restent annulés (p. 142) ; des dégâts sont appliqués.');
    if (cRefr.some(c => /Champ de force/.test(c.libelle))) ecarts.push('Réfracteur : une case « Champ de force » est demandée alors que la Surcharge annule sans jet (p. 142).');

    // 4. Champ de conversion (2d10, Surcharge 20) : 13 dégâts entrants, 2d10 = 20 -> 13 réduits (>= 10) -> flash (p. 142).
    await (await au(page, '#tir-cible')).selectOption('porte-conversion');
    await (await au(page, '#tir-defense')).selectOption('aucune');
    const cConv = await remplir(page, '#des-tir', i => i.type === 'd100' ? rD100(51) : rD10(10));
    if (!cConv.some(c => /Champ de force/.test(c.libelle))) ecarts.push(`Conversion : la réduction 2d10 n'est pas demandée dans une case vide (cases : ${cConv.map(c => c.libelle).join(', ')}).`);
    const jConv = await agir(page, '#tirer');
    await ctx.capture(page, 'flash-conversion');
    remarques.push(`Conversion (13 entrants, 2d10=${cConv.find(c => /Champ/.test(c.libelle))?.valeur}) : ${jConv.split('\n').filter(l => /Champ|Flash|subit/.test(l)).join(' / ')}`);
    if (!/Champ de force de Porte-conversion.*13 dégâts absorbés, 0 restants/s.test(jConv)) ecarts.push(`Conversion : attendu 13 dégâts absorbés (min(2d10=20, 13), p. 142) ; journal : ${jConv.slice(0, 300)}`);
    if (!/Flash du champ de conversion/.test(jConv)) ecarts.push('Conversion : 13 dégâts réduits (>= 10) sans flash (p. 142).');
    const etats = async id => (await ligneP(page, id).locator('button.badge.etat').allInnerTexts()).join(' ');
    const etatsConv = await etats('porte-conversion');
    const etatsTireur = await etats('tireur-heretique');
    const etatsBouclier = await etats('porte-bouclier');
    remarques.push(`États après le flash : porteur « ${etatsConv || 'aucun'} », tireur « ${etatsTireur} », Porte-bouclier « ${etatsBouclier} ».`);
    if (/\((champ-refracteur|champ-de-conversion|refractor|conversion)\)/.test(jRefr + jConv)) ecarts.push('Journal du champ de force : identifiant technique entre parenthèses (« (champ-de-conversion) ») à côté du nom.');
    if (/Aveuglé/.test(etatsConv)) ecarts.push('Flash : le porteur du champ de conversion est Aveuglé (p. 142 : « does not otherwise affect the user »).');
    if (!/Aveuglé/.test(etatsBouclier) || !/Aveuglé/.test(etatsTireur)) ecarts.push('Flash : les autres créatures de la Zone ne sont pas toutes Aveuglées (p. 142, 356).');

    // 5. Surcharge du champ de conversion : tir surchargé (+4, p. 125/133), jet 05 -> DR +8 : 10 + 4 + 8 = 22 >= 20.
    //    Décision du MJ du 27/11 : dégâts annulés, champ hors service ET flash (>= 10 annulés), porteur non aveuglé.
    // Le Porte-conversion n'a plus d'état Aveuglé : on retire ceux des autres pour voir le second flash.
    for (const id of ['porte-bouclier', 'cible-engagee']) {
      const b = page.locator(`[data-action="retirer-etat"][data-id="${id}"][data-etat="aveugle"]`);
      if (await b.count()) { await atteindre(page, b); await b.click(); }
    }
    await (await au(page, '#tir-cible')).selectOption('porte-conversion');
    await (await au(page, '#tir-defense')).selectOption('aucune');
    const modes = await page.locator('#tir-mode option').evaluateAll(os => os.map(o => o.value));
    if (!modes.includes('surcharger')) ecarts.push(`Pistolet plasma : mode Surcharge (Supercharge 4, p. 133) absent ; modes : ${modes.join(', ')}.`);
    else await (await au(page, '#tir-mode')).selectOption('surcharger');
    await remplir(page, '#des-tir', i => i.type === 'd100' ? rD100(5) : rD10(10));
    const jSur = await agir(page, '#tirer');
    await ctx.capture(page, 'surcharge-conversion');
    remarques.push(`Conversion en Surcharge (tir surchargé, jet 05) : ${jSur.split('\n').filter(l => /tir|Champ|Flash|subit|Aveugl/.test(l)).join(' / ')}`);
    if (!/Surcharge, le champ s'effondre/.test(jSur)) ecarts.push(`Conversion : 22 dégâts entrants >= Surcharge 20, attendu champ effondré (p. 142) ; journal : ${jSur.slice(0, 300)}`);
    if (!/Flash du champ de conversion/.test(jSur)) ecarts.push('Conversion en Surcharge : pas de flash (décision MJ du 27/11 : flash aussi en Surcharge).');
    if (/Porte-conversion subit [1-9]/.test(jSur)) ecarts.push('Conversion en Surcharge : dégâts appliqués alors qu\'ils doivent être annulés (p. 142).');
    if (/Aveuglé/.test(await etats('porte-conversion'))) ecarts.push('Surcharge : le porteur du champ de conversion est Aveuglé (p. 142).');
    if (!/Aveuglé/.test(await etats('porte-bouclier'))) ecarts.push('Flash en Surcharge : le Porte-bouclier (même Zone) n\'est pas Aveuglé (décision MJ 27/11, p. 142).');
    if (!/hors service/.test(await ligneP(page, 'porte-conversion').innerText())) ecarts.push('Conversion : fiche sans « hors service » après la Surcharge (p. 142).');
    // Effet du flash : le tireur, Aveuglé, ne réussit un tir que sur 01-05 (état Aveuglé, Conditions p. 356).
    if (/Aveuglé/.test(await etats('tireur-heretique'))) {
      await (await au(page, '#tir-arme')).selectOption('pistolet-laser');
      await (await au(page, '#tir-mode')).selectOption({ index: 0 });
      await (await au(page, '#tir-cible')).selectOption('porte-bouclier');
      await (await au(page, '#tir-defense')).selectOption('aucune');
      await remplir(page, '#des-tir', i => i.type === 'd100' ? rD100(25) : 0.5);
      const jAv = await agir(page, '#tirer');
      remarques.push(`Tir du tireur Aveuglé (jet 25, Tir 80) : ${jAv.split('\n').find(l => /tir \(/.test(l)) ?? jAv.slice(0, 150)}`);
      if (/25 : succès/.test(jAv)) ecarts.push('État Aveuglé sans effet : le tireur aveuglé par le flash réussit un tir sur 25 ; le livre n\'autorise la réussite d\'un test de Tir que sur 01-05 (et donne le Désavantage en Mêlée et en Esquive, état Aveuglé, Conditions p. 356). Le flash du champ de conversion n\'a donc aucune conséquence en jeu.');
    }
    // Pages au journal.
    const tout = (await lignes(page)).join('\n');
    if (!/p\. 142/.test(tout)) ecarts.push('Journal : page 142 absente des lignes de champ de force.');
  } finally {
    erreurs.forEach(e => ecarts.push(`Erreur de page : ${e}`));
    await context.close();
  }
  return { ecarts, remarques };
}

// --- V2-6 · Manifester, Pousser, soutenir --------------------------------------------------------------------------
// Psyker primaris (Livre de base p. 321 : FM 60, Maîtrise psychique 70, Télékinésie 80, Discipline (Psychique) 70,
// Seuil Warp 12) ; Châtiment WR 2 Difficile -10 (p. 170) ; Barrière psychique WR 3 Difficile -10 Soutenu ;
// Pousser p. 162 ; pouvoir soutenu et plancher p. 162-163.
async function v26(ctx) {
  const ecarts = [], remarques = [];
  const { context, page, erreurs } = await ouvrir(ctx);
  try {
    await ajouterBiblio(page, 'primaris', 'primaris-psyker');
    const acolyte = await creerProfil(page, { nom: 'Acolyte', carac: CARAC_ACOLYTE, competences: 'Mêlée (Une main) 50', armes: ['epee'], init: 1 });
    await composerEtCommencer(page, { 'primaris-psyker': 1, [acolyte]: 1 });
    if (!/primaris/i.test(await acteur(page))) throw new Error(`le primaris devait agir : ${await acteur(page)}`);
    const lp = ligneP(page, 'primaris-psyker');
    const fiche = await lp.innerText();
    if (!/Charge Warp 0\/Seuil 12/.test(fiche)) ecarts.push(`Fiche du primaris : attendu « Charge Warp 0/Seuil 12 » (p. 321) ; constaté : ${fiche.replace(/\s+/g, ' ').slice(0, 200)}`);
    await ouvrirDomaine(page, 'psychique');
    // Refus sur case vide.
    const j0 = (await lignes(page)).length;
    await (await au(page, '#manifester')).click();
    if (!/aucune valeur saisie/.test(await page.locator('#message').innerText())) ecarts.push('Manifester sans dé : pas de refus « aucune valeur saisie ».');
    if ((await lignes(page)).length !== j0) ecarts.push('Manifester sans dé : une ligne est écrite au journal.');

    // 1. Châtiment, jet 25 : Maîtrise psychique 70 - 10 = 60 (+1 DR Focus psy, p. 150) -> succès DR +5 ; Charge Warp +2 (WR 2, p. 162).
    await ouvrirDomaine(page, 'psychique');
    await (await au(page, '#psy-pouvoir')).selectOption('chatiment');
    await remplir(page, '#des-manifester', i => i.type === 'd100' ? rD100(25) : 0.5);
    const j1 = await nouvelles(page, async () => (await au(page, '#manifester')).click());
    remarques.push(`Châtiment (jet 25) : ${j1.split('\n').find(l => /manifeste/.test(l)) ?? j1}`);
    if (!/Châtiment.*25 -> succès \(DR \+5\).*Charge Warp \+2 = 2/s.test(j1)) ecarts.push(`Châtiment : attendu succès DR +5 (Maîtrise psychique 70, Difficile -10 : seuil 60, +1 DR Focus psy p. 150, 170, 321) et Charge Warp +2 = 2 (WR 2, p. 162) ; journal : ${j1.slice(0, 300)}`);
    if (!/p\. 16[1-3]/.test(j1)) ecarts.push('Manifester : page absente du journal.');

    // 2. Pousser (p. 162) : Avantage + 1d10 de Charge Warp. Jet 52 (inversé 25 avec l'Avantage), 1d10 = 3.
    await ouvrirDomaine(page, 'psychique');
    await (await au(page, '#psy-pouvoir')).selectOption('chatiment');
    await (await au(page, '#psy-pousser')).check();
    const cP = await remplir(page, '#des-manifester', i => i.type === 'd100' ? rD100(52) : rD10(3));
    let caseD10 = cP.find(c => /1d10|Charge/i.test(c.libelle));
    let j2 = await nouvelles(page, async () => (await au(page, '#manifester')).click());
    // Avantage (p. 189) : choix d'inversion possible.
    if (await page.locator('[data-inversion]').count()) {
      const opts = await page.locator('[data-inversion]').evaluateAll(bs => bs.map(b => ({ v: b.dataset.inversion, t: b.textContent })));
      remarques.push(`Pousser : inversion proposée (${opts.map(o => o.t.trim()).join(' / ')}).`);
      const rev = page.locator('[data-inversion*="reverse"]').first();
      const b = (await rev.count()) ? rev : page.locator('[data-inversion]').first();
      const z = b.locator('xpath=..').locator('.saisie-des');
      if (await z.count()) {
        const cInv = await remplir(page, z, i => i.type === 'd100' ? 0.5 : rD10(3));
        caseD10 = caseD10 ?? cInv.find(c => c.libelle);
        remarques.push(`Pousser : cases sous « Inverser » : ${cInv.map(c => `${c.libelle}=${c.valeur}`).join(', ') || 'aucune'}.`);
      }
      j2 += '\n' + await nouvelles(page, async () => { await atteindre(page, b); await b.click(); });
    } else ecarts.push(`Pousser : jet 52 avec Avantage, attendu le choix d'inverser en 25 (Avantage, p. 162, 189) ; aucun choix proposé. Journal : ${j2.slice(0, 200)}`);
    if (!caseD10) ecarts.push('Pousser : le 1d10 de Charge Warp n\'est demandé dans aucune case vide (ni avant « Manifester », ni au choix d\'inversion).');
    remarques.push(`Pousser (jet 52, 1d10=${caseD10?.valeur ?? '?'}) :${j2.split('\n').filter(l => /manifeste|Inversion/.test(l)).join(' / ')}`);
    if (!/Charge Warp \+5 = 7/.test(j2)) ecarts.push(`Pousser : attendu Charge Warp +2 (WR) +3 (1d10) = +5 -> 7 (p. 162) ; journal : ${j2.slice(0, 300)}`);
    await ouvrirDomaine(page, 'psychique');
    const jauge1 = await page.locator('#carte-action details.domaine[data-domaine="psychique"] .jauge-warp').first().innerText();
    if (!/Charge Warp : 7 \/ Seuil 12/.test(jauge1)) ecarts.push(`Jauge après Pousser : attendu « Charge Warp : 7 / Seuil 12 » ; constaté « ${jauge1} ».`);

    // 3. Barrière psychique (Soutenu, WR 3, Télékinésie 80 - 10 = 70, +1 DR Focus psy), jet 25 -> succès DR +6, soutien posé (p. 162).
    await (await au(page, '#psy-pousser')).uncheck();
    await (await au(page, '#psy-pouvoir')).selectOption('psychic-barrier');
    await remplir(page, '#des-manifester', i => i.type === 'd100' ? rD100(25) : 0.5);
    const j3 = await nouvelles(page, async () => (await au(page, '#manifester')).click());
    remarques.push(`Barrière psychique (jet 25) : ${j3.replace(/\n/g, ' / ')}`);
    if (!/Barrière psychique.*succès \(DR \+6\)/s.test(j3)) ecarts.push(`Barrière psychique (discipline Télékinésie) : jet 25, attendu DR +6 avec Maîtrise psychique (Télékinésie) 80 - 10 = 70 + Focus psy (+1 DR) du primaris (spécialisation par discipline p. 98, Focus psy p. 150, profil p. 321) ; journal : ${j3.split('\n')[0]}`);
    if (!/Charge Warp \+3 = 10/.test(j3)) ecarts.push(`Barrière psychique : attendu Charge Warp +3 = 10 (WR 3, p. 162) ; journal : ${j3.slice(0, 200)}`);
    if (!/soutient « Barrière psychique » \(p\. 162\)/.test(j3)) ecarts.push('Barrière psychique : pas de soutien noté au journal (p. 162).');
    await ouvrirDomaine(page, 'psychique');
    await ctx.capture(page, 'soutien');
    const cesser = page.locator('#carte-action button[data-action="cesser-pouvoir-soutenu"][data-pouvoir-id="psychic-barrier"]');
    if (!await cesser.count()) ecarts.push('Pouvoir soutenu : bouton « Cesser le soutien » absent.');

    // 4. Plancher (p. 162-163) : purger pendant le soutien ne descend pas sous 3 (WR de la Barrière).
    //    Discipline (Psychique) 70, jet 25 -> DR +5 ; retrait possible BFM 6 + 5 = 11 ; plancher 3 -> retrait 7.
    const cPur = await remplir(page, '#des-purgation', i => i.type === 'd100' ? (i.rang === 0 ? rD100(25) : rD100(20)) : 0.5);
    const j4 = await nouvelles(page, async () => (await au(page, '#purgation')).click());
    remarques.push(`Purgation pendant le soutien (jet 25, cases ${cPur.map(c => c.valeur).join('/')}) : ${j4.replace(/\n/g, ' / ')}`);
    if (!/Charge Warp -7 = 3/.test(j4)) ecarts.push(`Plancher du soutien : attendu Charge Warp -7 = 3 (plancher = WR 3 de la Barrière, p. 162-163) ; journal : ${j4.slice(0, 300)}`);
    // Phénomène : +10 par Charge Warp évacuée (p. 163) : 20 + 70 = 90 -> Voile de ténèbres (86-95, p. 164).
    if (/Phénomène psychique/.test(j4) && !/(Voile|ténèbres|Veil)/i.test(j4)) ecarts.push(`Phénomène après purge : jet 20 + 10 × 7 = 90, attendu « Voile de ténèbres » (86-95, p. 164) ; journal : ${j4.slice(0, 200)}`);

    // 5. Cesser le soutien (p. 162) : le pouvoir disparaît, le plancher tombe.
    await ouvrirDomaine(page, 'psychique');
    const j5 = await nouvelles(page, async () => (await au(page, '#carte-action button[data-action="cesser-pouvoir-soutenu"][data-pouvoir-id="psychic-barrier"]')).click());
    remarques.push(`Cesser le soutien : ${j5}`);
    if (/psychic-barrier/.test(j5)) ecarts.push(`« Cesser le soutien » : le journal affiche l'identifiant technique au lieu du nom français (« ${j5.trim()} »).`);
    await ouvrirDomaine(page, 'psychique');
    if (await page.locator('#carte-action button[data-action="cesser-pouvoir-soutenu"][data-pouvoir-id="psychic-barrier"]').count()) ecarts.push('Après « Cesser le soutien », le pouvoir soutenu est encore affiché.');
    const jauge2 = await page.locator('#carte-action details.domaine[data-domaine="psychique"] .jauge-warp').first().innerText();
    remarques.push(`Jauge après « Cesser » : ${jauge2}.`);
    // Le plancher a disparu : une purge peut maintenant descendre à 0.
    await remplir(page, '#des-purgation', i => i.type === 'd100' ? (i.rang === 0 ? rD100(25) : rD100(20)) : 0.5);
    const j6 = await nouvelles(page, async () => (await au(page, '#purgation')).click());
    if (!/Charge Warp -3 = 0/.test(j6)) ecarts.push(`Après « Cesser », purge : attendu Charge Warp -3 = 0 (plus de plancher, p. 162) ; journal : ${j6.slice(0, 200)}`);
    await ouvrirDomaine(page, 'psychique');
    await ctx.capture(page, 'apres-cesser');
  } finally {
    erreurs.forEach(e => ecarts.push(`Erreur de page : ${e}`));
    await context.close();
  }
  return { ecarts, remarques };
}

// --- V2-7 · Abjurer, purger, Périls ---------------------------------------------------------------------------------
// Abjurer le sorcier p. 163 ; purge p. 163-164 ; Périls p. 166 (fin de tour au-delà du Seuil, Périls au début du
// tour suivant, +10 par point d'excédent, Charge remise à 0) ; Rouleau consacré IPG p. 95.
async function v27(ctx) {
  const ecarts = [], remarques = [];
  const { context, page, erreurs } = await ouvrir(ctx);
  try {
    await ajouterBiblio(page, 'primaris', 'primaris-psyker');
    // RV4 : le primaris porte un Rouleau consacré (IPG p. 95) — case au formulaire de profil, recopiée sur le participant.
    await page.keyboard.press('1');
    await (await au(page, '[data-action="modifier-profil"][data-id="primaris-psyker"]')).click();
    await (await au(page, '#form-profil [name=rouleauConsacre]')).check();
    await page.locator('#form-profil').getByRole('button', { name: 'Enregistrer' }).click();
    await expect(page.locator('#panneau-preparer tr[data-profil="primaris-psyker"]')).toBeVisible();
    // le champ est relu coché à la réouverture du formulaire (persisté sur le profil)
    await (await au(page, '[data-action="modifier-profil"][data-id="primaris-psyker"]')).click();
    if (!await page.locator('#form-profil [name=rouleauConsacre]').isChecked()) ecarts.push('Formulaire de profil : la case « Rouleau consacré » (IPG p. 95) n’est pas relue cochée après enregistrement.');
    await page.locator('#form-profil').getByRole('button', { name: 'Annuler' }).click();
    // Acolyte psyker assermenté (FM 50, Maîtrise psychique 50), Init 7 < primaris 8.
    const acolyte = await creerProfil(page, { nom: 'Acolyte', carac: CARAC_ACOLYTE, competences: 'Maîtrise psychique 50\nDiscipline (Psychique) 50', psyker: true, init: 7 });
    await composerEtCommencer(page, { 'primaris-psyker': 1, [acolyte]: 1 });
    if (!/Rouleau consacré/.test(await ligneP(page, 'primaris-psyker').innerText())) ecarts.push('Fiche du primaris en Jouer : « Rouleau consacré (IPG p. 95) » absent alors que le profil le porte (recopie à la composition).');
    if (!/primaris/i.test(await acteur(page))) throw new Error(`le primaris devait agir : ${await acteur(page)}`);

    // 1. Pendant le tour du primaris, l'Acolyte abjure : jet 25 sur 50 -> DR +3 (p. 163).
    await ouvrirDomaine(page, 'psychique');
    const optsAbj = await page.locator('#abj-psyker option').allInnerTexts();
    if (!optsAbj.some(t => /Acolyte/.test(t))) ecarts.push(`Abjurer : l'Acolyte (psyker, autre que l'acteur) n'est pas proposé ; options : ${optsAbj.join(', ')}.`);
    await (await au(page, '#abj-psyker')).selectOption({ label: optsAbj.find(t => /Acolyte/.test(t))?.trim() ?? optsAbj[0].trim() });
    await remplir(page, '#des-abjuration', i => i.type === 'd100' ? rD100(25) : 0.5);
    const jA = await nouvelles(page, async () => (await au(page, '#abjurer')).click());
    remarques.push(`Abjuration (Acolyte, jet 25) : ${jA}`);
    if (!/Acolyte abjure le sorcier.*25 -> succès \(DR \+3/s.test(jA)) ecarts.push(`Abjuration : attendu « Acolyte abjure … 25 -> succès (DR +3) » (Maîtrise psychique 50, Ardu +0, p. 163) ; journal : ${jA.slice(0, 300)}`);
    // Le primaris manifeste Châtiment, jet 25 : DR +5 sans abjuration (+1 Focus psy, p. 150), +2 avec (-3, p. 163).
    await ouvrirDomaine(page, 'psychique');
    await (await au(page, '#psy-pouvoir')).selectOption('chatiment');
    await remplir(page, '#des-manifester', i => i.type === 'd100' ? rD100(25) : 0.5);
    const jM = await nouvelles(page, async () => (await au(page, '#manifester')).click());
    remarques.push(`Châtiment sous abjuration (jet 25) : ${jM.replace(/\n/g, ' / ')}`);
    if (!/DR \+2\)/.test(jM)) ecarts.push(`Abjuration : la manifestation (jet 25, DR +5 avec Focus psy) devait être réduite de 3 DR (DR +2, p. 150, 163) ; journal : ${jM.slice(0, 300)}`);
    await ctx.capture(page, 'abjuration');

    // 2. Purge avec Rouleau consacré (IPG p. 95) : Phénomènes, choix « Relancer ».
    await ouvrirDomaine(page, 'psychique');
    await (await au(page, '#psy-scroll')).check();
    await (await au(page, '#psy-relancesur')).selectOption('phenomenes');
    await remplir(page, '#des-purgation', i => i.type === 'd100' ? rD100(25) : 0.5);
    const jP = await nouvelles(page, async () => (await au(page, '#purgation')).click());
    remarques.push(`Purge avec Rouleau : ${jP.replace(/\n/g, ' / ')}`);
    if (/relancerScroll/.test(jP)) ecarts.push('Journal de la purge avec Rouleau : « — relancerScroll. » affiche un nom de fonction du moteur au MJ.');
    const relancer = page.locator('[data-relance-scroll="true"], [data-relance-scroll="1"]');
    const garder = page.locator('[data-relance-scroll="false"], [data-relance-scroll="0"]');
    if (!await relancer.count() || !await garder.count()) ecarts.push(`Rouleau consacré : boutons « Relancer » / « Garder » absents après la purge (IPG p. 95). Journal : ${jP.slice(0, 200)}`);
    else {
      await ctx.capture(page, 'rouleau-choix');
      const libs = [await relancer.innerText(), await garder.innerText()];
      if (!/Relancer/.test(libs[0]) || !/Garder/.test(libs[1])) ecarts.push(`Rouleau consacré : libellés « ${libs.join(' / ')} » (attendu Relancer / Garder).`);
      // Première purge : « Garder » (le rouleau reste intact, IPG p. 95). Phénomène : 25 + 10 × 2 = 45 -> Givre (11-45, p. 164).
      await remplir(page, '#des-relance-scroll-garder', () => 0.5);
      const jG = await nouvelles(page, async () => { await atteindre(page, garder); await garder.click(); });
      remarques.push(`Rouleau « Garder » : ${jG.replace(/\n/g, ' / ')}`);
      if (!/premier jet retenu/.test(jG)) ecarts.push(`Rouleau « Garder » : attendu « premier jet retenu » (IPG p. 95) ; journal : ${jG.slice(0, 200)}`);
      if (/Rouleau consacré consommé/.test(jG)) ecarts.push('Rouleau « Garder » : le rouleau est consommé alors qu\'il n\'est détruit qu\'en cas de relance (IPG p. 95).');
      if (!/Charge Warp -2 = 0/.test(jG)) ecarts.push(`Purge : attendu Charge Warp -2 = 0 (succès DR +5, retrait jusqu'à BFM 6 + 5, p. 163) ; journal : ${jG.slice(0, 300)}`);
      if (!/Givre/.test(jG)) ecarts.push(`Phénomène : 25 + 10 × 2 = 45, attendu Givre (11-45, p. 164) ; journal : ${jG.slice(0, 200)}`);
    }
    // Seconde purge avec Rouleau, après une nouvelle manifestation : « Relancer » (second jet 40 + 20 = 60 -> Reflet distordu, 59-62).
    await ouvrirDomaine(page, 'psychique');
    await (await au(page, '#psy-pouvoir')).selectOption('chatiment');
    await (await au(page, '#psy-pousser')).uncheck().catch(() => {});
    await remplir(page, '#des-manifester', i => i.type === 'd100' ? rD100(25) : 0.5);
    await nouvelles(page, async () => (await au(page, '#manifester')).click());
    await ouvrirDomaine(page, 'psychique');
    const scrollAvant = await page.locator('#psy-scroll').isChecked();
    await (await au(page, '#psy-scroll')).check();
    const diagScroll = { avant: scrollAvant, coche: await page.locator('#psy-scroll').isChecked(), zone: await page.locator('#des-purgation').getAttribute('data-scroll') };
    remarques.push(`Seconde purge : case Rouleau cochée avant le clic = ${diagScroll.avant}, après = ${diagScroll.coche}, data-scroll de la zone = ${diagScroll.zone}.`);
    if (diagScroll.coche && diagScroll.zone !== '1' && diagScroll.zone !== 'true') ecarts.push(`Case « Rouleau consacré » : affichée cochée après une action (état gardé au re-rendu) mais non transmise à la zone de dés (data-scroll=${diagScroll.zone}) : la purge ignore le Rouleau sans le dire.`);
    const cP2 = await remplir(page, '#des-purgation', i => i.type === 'd100' ? rD100(25) : 0.5);
    const jP2 = await nouvelles(page, async () => (await au(page, '#purgation')).click());
    remarques.push(`Seconde purge avec la case Rouleau cochée (cases ${cP2.map(c => c.valeur).join('/')}) : ${jP2.replace(/\n/g, ' / ')}`);
    if (await relancer.count()) {
      await remplir(page, '#des-relance-scroll-relancer', i => i.type === 'd100' ? rD100(40) : 0.5);
      const jR = await nouvelles(page, async () => { await atteindre(page, relancer); await relancer.click(); });
      remarques.push(`Rouleau « Relancer » (second jet 40) : ${jR.replace(/\n/g, ' / ')}`);
      if (!/relance du jet/.test(jR) || !/Rouleau consacré consommé/.test(jR)) ecarts.push(`Rouleau « Relancer » : attendu relance et rouleau détruit (IPG p. 95) ; journal : ${jR.slice(0, 300)}`);
      if (!/Reflet distordu/.test(jR)) ecarts.push(`Rouleau « Relancer » : second jet 40 + 10 × 2 = 60, attendu Reflet distordu (59-62, p. 164) ; journal : ${jR.slice(0, 300)}`);
      if (/relance du jet \(1d100=25\)/.test(jR)) remarques.push('Le journal « relance du jet (1d100=25) » cite le premier jet, pas le jet relancé (40) : lecture ambiguë.');
    } else ecarts.push('Rouleau consacré : « Relancer » non proposé à la seconde purge (le rouleau n\'a pas été détruit par « Garder »).');

    // 3. Dépasser le Seuil (12) : deux Châtiments poussés avec 1d10 = 10 -> 0 + 12 + 12 = 24.
    for (let k = 0; k < 2; k++) {
      await ouvrirDomaine(page, 'psychique');
      await (await au(page, '#psy-scroll')).uncheck().catch(() => {});
      await (await au(page, '#psy-pouvoir')).selectOption('chatiment');
      const pAvant = await page.locator('#psy-pousser').isChecked();
      await (await au(page, '#psy-pousser')).check();
      const pZone = await page.locator('#des-manifester').getAttribute('data-pousser');
      remarques.push(`Pousser n° ${k + 1} : case cochée avant le clic = ${pAvant}, data-pousser de la zone = ${pZone}.`);
      if (pZone !== '1' && pZone !== 'true') ecarts.push(`Case « Pousser » (n° ${k + 1}) : affichée cochée (état gardé au re-rendu) mais non transmise à la zone de dés (data-pousser=${pZone}) : la manifestation part sans Poussée (Charge +2 au lieu de +2 + 1d10, p. 162).`);
      const cM = await remplir(page, '#des-manifester', i => i.type === 'd100' ? rD100(25) : rD10(10));
      let jM2 = await nouvelles(page, async () => (await au(page, '#manifester')).click());
      if (await page.locator('[data-inversion]').count()) {
        const b = page.locator('[data-inversion*="keep"]').first();
        const bb = (await b.count()) ? b : page.locator('[data-inversion]').first();
        const z = bb.locator('xpath=..').locator('.saisie-des');
        if (await z.count()) cM.push(...await remplir(page, z, i => i.type === 'd100' ? 0.5 : rD10(10)));
        jM2 += '\n' + await nouvelles(page, async () => { await atteindre(page, bb); await bb.click(); });
      }
      if (/DR \+2\)/.test(jM2)) ecarts.push(`Abjuration : la manifestation n° ${k + 3} du primaris dans le même round (jet 25, DR +5 attendu) est encore réduite à DR +2 ; le livre réduit le seul test de manifestation visé (« reduces their target's Manifest Test », p. 163).`);
      remarques.push(`Châtiment poussé n° ${k + 1} (cases ${cM.map(c => `${c.libelle}=${c.valeur}`).join(', ')}) : ${jM2.split('\n').filter(l => /manifeste|Périls|erreur|n'est pas/.test(l)).join(' / ')}`);
    }
    const charge = (await ligneP(page, 'primaris-psyker').innerText()).match(/Charge Warp (\d+)\/Seuil (\d+)/);
    const excedent = Number(charge?.[1]) - Number(charge?.[2]);
    remarques.push(`Après deux Châtiments poussés (1d10 = 10) : Charge Warp ${charge?.[1]}/Seuil ${charge?.[2]} (excédent ${excedent}).`);
    // Fin de tour au-delà du Seuil (p. 166) : test de Maîtrise psychique demandé, jet 99 -> échec.
    const casesTour = await remplir(page, '#des-tour', i => i.type === 'd100' ? rD100(99) : 0.5);
    if (!casesTour.length) ecarts.push('Fin de tour au-delà du Seuil : aucun test de contrôle demandé dans une case vide (p. 166).');
    const jF = await nouvelles(page, async () => (await au(page, '#fin-tour')).click());
    remarques.push(`Fin de tour (Charge ${charge?.[1]} > 12, jet 99) : ${jF.split('\n').filter(l => /Maîtrise|Périls|Charge/.test(l)).join(' / ')}`);
    if (!new RegExp(`Périls du Warp en attente.*excédent ${excedent}`).test(jF)) ecarts.push(`Seuil dépassé : attendu échec du contrôle et Périls en attente, excédent ${excedent} (p. 166) ; journal : ${jF.slice(0, 300)}`);
    // Tour de l'Acolyte puis début du tour suivant du primaris : Périls tirés (jet 25 + 10 × 12 = 145).
    let jPe = '';
    for (let k = 0; k < 4 && !/Périls du Warp pour|Périls du Warp de|Périls du Warp :/.test(jPe); k++) {
      if (await page.locator('#commencer').count()) {
        await remplir(page, '#des-commencer', i => i.type === 'd100' ? rD100(25) : 0.5);
        jPe += '\n' + await nouvelles(page, async () => (await au(page, '#commencer')).click());
      } else jPe += '\n' + await passerTour(page, i => i.type === 'd100' ? rD100(25) : 0.5);
    }
    await ctx.capture(page, 'perils');
    // RV4 : Rouleau consacré (IPG p. 95) sur les Périls du début de tour — « Relancer » proposé au porteur.
    const relancerP = page.locator('[data-relance-scroll="true"], [data-relance-scroll="1"]');
    if (!await relancerP.count()) ecarts.push('Rouleau consacré (IPG p. 95) sur les Périls du début de tour (p. 166) : « Relancer »/« Garder » non proposés alors que le primaris porte le rouleau (case du formulaire de profil).');
    else {
      await remplir(page, '#des-relance-scroll-relancer', i => i.type === 'd100' ? rD100(25) : 0.5);
      jPe += '\n' + await nouvelles(page, async () => { await atteindre(page, relancerP.first()); await relancerP.first().click(); });
      remarques.push(`Rouleau consacré sur les Périls, « Relancer » (second jet 25) : ${jPe.split('\n').filter(l => /Rouleau|Périls/.test(l)).join(' / ').slice(0, 400)}`);
      if (!/relance du jet/.test(jPe)) ecarts.push(`Rouleau consacré sur les Périls : attendu « relance du jet » au journal (IPG p. 95) ; journal : ${jPe.slice(0, 400)}`);
    }
    const lP = jPe.split('\n').filter(l => /Périls|Corruption|Charge/.test(l));
    remarques.push(`Périls au tour suivant : ${lP.join(' / ').slice(0, 500)}`);
    if (!/Périls du Warp/.test(jPe)) ecarts.push(`Périls du Warp non tirés au début du tour suivant (p. 166) ; journal : ${jPe.slice(0, 300)}`);
    else if (!jPe.includes(`1d100=25 + 10x${excedent} = ${25 + 10 * excedent}`)) ecarts.push(`Périls : attendu 1d100 25 + 10 × ${excedent} d'excédent = ${25 + 10 * excedent} (p. 166) ; journal : ${lP.join(' / ').slice(0, 300)}`);
    const fichePr = await ligneP(page, 'primaris-psyker').innerText();
    if (!/Charge Warp 0\//.test(fichePr) && !/mort|vaincu/i.test(fichePr)) ecarts.push(`Après les Périls : Charge Warp remise à 0 attendue (p. 166) ; fiche : ${fichePr.replace(/\s+/g, ' ').slice(0, 200)}`);
    if (/Corruption 0\//.test(fichePr)) ecarts.push('Après les Périls : aucune Corruption gagnée (la table des Périls en donne toujours, p. 165).');
    // Round suivant : l'abjuration du round 1 ne s'applique plus (jet 25 -> DR +5 avec Focus psy).
    if (/primaris/i.test(await acteur(page)) && await page.locator('#manifester').count() === 0) await ouvrirDomaine(page, 'psychique');
    if (/primaris/i.test(await acteur(page))) {
      await ouvrirDomaine(page, 'psychique');
      await (await au(page, '#psy-pouvoir')).selectOption('chatiment');
      const abjTxt = await page.locator('.abjurations-adverses').innerText().catch(() => '');
      await remplir(page, '#des-manifester', i => i.type === 'd100' ? rD100(25) : 0.5);
      const jR2 = await agir(page, '#manifester');
      remarques.push(`Round ${(await page.locator('#round').innerText()).replace('Round ', '')}, Châtiment (jet 25) : ${jR2.split('\n').filter(l => /manifeste/.test(l)).join(' / ')} ; bandeau : « ${abjTxt} ».`);
      if (!/25 -> succès \(DR \+5\)/.test(jR2)) ecarts.push(`Abjuration : au round suivant, la manifestation (jet 25) devait retrouver DR +5 (avec Focus psy) ; journal : ${jR2.slice(0, 200)}`);
    } else remarques.push(`Round suivant : le primaris n'est pas l'acteur (${await acteur(page)}), manifestation du round 2 non jouée.`);
    await ctx.capture(page, 'round-2');
    // RV4 : le Rouleau consacré du profil reste visible sur la fiche en Jouer après les re-rendus (IPG p. 95).
    if (!/Rouleau consacré/.test(await ligneP(page, 'primaris-psyker').innerText())) ecarts.push('Fiche du primaris en Jouer : « Rouleau consacré (IPG p. 95) » absent après les actions (le profil le porte).');
  } finally {
    erreurs.forEach(e => ecarts.push(`Erreur de page : ${e}`));
    await context.close();
  }
  return { ecarts, remarques };
}

// --- V2-8 · Corruption ----------------------------------------------------------------------------------------------
// Exposition p. 221 (mineure 1, modérée 2, majeure 4 ; résistance : -DR) ; seuil = BFM + BE (p. 221) ;
// échec : -BFM de Corruption, 1d10 pair = Mutation, impair = Malignité (p. 224) ; Forger son âme p. 220 ;
// rite binaire Mechanicus Joueur p. 122-125.
async function v28(ctx) {
  const ecarts = [], remarques = [];
  const { context, page, erreurs } = await ouvrir(ctx);
  try {
    await ajouterBiblio(page, 'tech-priest', 'tech-priest');
    // Acolyte FM 50 (BFM 5), E 40 (BE 4) : seuil 9 (p. 221). Destin 3.
    const acolyte = await creerProfil(page, { nom: 'Acolyte', carac: CARAC_ACOLYTE, competences: 'Discipline 50\nEndurance 40', init: 9, destin: 3 });
    await composerEtCommencer(page, { 'tech-priest': 1, [acolyte]: 1 });
    await ouvrirDomaine(page, 'corruption');
    const dom = page.locator('#carte-action details.domaine[data-domaine="corruption"]');
    const lA = () => ligneP(page, acolyte).innerText();
    if (!/Corruption 0\/Seuil 9/.test(await lA())) ecarts.push(`Seuil de Corruption de l'Acolyte : attendu 9 (BFM 5 + BE 4, p. 221) ; fiche : ${(await lA()).replace(/\s+/g, ' ').slice(0, 200)}`);

    // 1. Trois expositions majeures (4 chacune), résistance ratée (jet 99) : 12 > 9.
    let jExpo = '';
    for (let k = 0; k < 3; k++) {
      await ouvrirDomaine(page, 'corruption');
      await (await au(page, '#corr-cible-expo')).selectOption(acolyte);
      await (await au(page, '#corr-niveau')).selectOption('majeure');
      await remplir(page, '#des-exposition', i => i.type === 'd100' ? rD100(99) : 0.5);
      jExpo += '\n' + await nouvelles(page, async () => (await au(page, '#exposer-corruption')).click());
    }
    remarques.push(`Expositions majeures (jets 99) : ${jExpo.split('\n').filter(Boolean).slice(-2).join(' / ').slice(0, 300)}`);
    const c1 = (await lA()).match(/Corruption (\d+)\/Seuil (\d+)/);
    if (c1?.[1] !== '12') ecarts.push(`Exposition majeure : attendu +4 par exposition ratée (p. 221), soit 12 ; fiche : Corruption ${c1?.[1]}.`);
    // Exposition résistée : modérée (2), jet 25 sur Discipline 50 -> DR +3 -> 0 gagné (p. 221) ; testé sur le Tech-prêtre.
    await ouvrirDomaine(page, 'corruption');
    await (await au(page, '#corr-cible-expo')).selectOption('tech-priest');
    await (await au(page, '#corr-niveau')).selectOption('moderee');
    await remplir(page, '#des-exposition', i => i.type === 'd100' ? rD100(25) : 0.5);
    const jRes = await nouvelles(page, async () => (await au(page, '#exposer-corruption')).click());
    remarques.push(`Exposition modérée résistée (Tech-prêtre, jet 25) : ${jRes.replace(/\n/g, ' / ').slice(0, 300)}`);

    // 2. Test de seuil raté (jet 99) : -5 (BFM) puis 1d10 = 4 (pair) -> Mutation (p. 224). RV3 p. 220 : une
    // Mutation tirée propose « Forger son âme » APRÈS le tirage (bloc .forger-ame) ; ici on la développe.
    await ouvrirDomaine(page, 'corruption');
    await (await au(page, '#seuil-cible')).selectOption(acolyte);
    const cS = await remplir(page, '#des-test-seuil', i => i.type === 'd100' ? (i.rang === 0 ? rD100(99) : rD100(30)) : rD10(4));
    const jS = await nouvelles(page, async () => (await au(page, '#tester-seuil')).click());
    const blocS = await page.locator('.forger-ame button[data-forger-ame]').count();
    if (blocS !== 2) ecarts.push(`Test de seuil raté, mutation tirée : le choix « Forger son âme » doit être proposé après le tirage (bloc .forger-ame, 2 boutons, p. 220) ; boutons vus : ${blocS}.`);
    const jDev = await nouvelles(page, async () => (await au(page, 'button[data-forger-ame="false"]')).click());
    if (!/développe la mutation/.test(jDev)) ecarts.push(`Test de seuil raté, mutation tirée : « Développer la mutation » (p. 224) attendu au journal ; journal : ${jDev.slice(0, 200)}`);
    await ouvrirDomaine(page, 'corruption');
    await ctx.capture(page, 'mutation');
    remarques.push(`Test de seuil raté (cases ${cS.map(c => `${c.libelle}=${c.valeur}`).join(', ')}) : ${jS.replace(/\n/g, ' / ').slice(0, 300)} / ${jDev.replace(/\n/g, ' / ').slice(0, 200)}`);
    if (/testerSeuilCorruption/.test(jExpo)) ecarts.push('Journal de l\'exposition : « test de seuil à lancer (testerSeuilCorruption, p. 221) » affiche un nom de fonction du moteur au MJ.');
    if (/exposition moderee/.test(jRes)) ecarts.push('Journal de l\'exposition : « exposition moderee » (identifiant sans accent) au lieu de « modérée ».');
    // Mutation 26-30 « Bouche supplémentaire » (Extra Mouth, p. 222) pour un d100 de 30.
    if (!/Dissolution : Bouche supplémentaire \(p\. 222\)/.test(jS)) ecarts.push(`Test de seuil raté, 1d10 pair : attendu une Mutation (p. 224) ; journal : ${jS.slice(0, 300)}`);
    const c2 = (await lA()).match(/Corruption (\d+)\//);
    if (c2?.[1] !== '7') ecarts.push(`Test de seuil raté : attendu Corruption 12 - BFM 5 = 7 (p. 224) ; fiche : ${c2?.[1]}.`);
    const d10Case = cS.find(c => /1d10|Mutation ou Malignité|pair/i.test(c.libelle));
    if (!d10Case) remarques.push(`Cases du test de seuil : ${cS.map(c => c.libelle).join(', ')}.`);

    // Malignité : exposition pour repasser au-dessus du seuil, test raté, 1d10 = 3 (impair) -> Malignité.
    await ouvrirDomaine(page, 'corruption');
    await (await au(page, '#corr-cible-expo')).selectOption(acolyte);
    await (await au(page, '#corr-niveau')).selectOption('majeure');
    await remplir(page, '#des-exposition', i => i.type === 'd100' ? rD100(99) : 0.5);
    await nouvelles(page, async () => (await au(page, '#exposer-corruption')).click()); // 7 + 4 = 11
    await ouvrirDomaine(page, 'corruption');
    await (await au(page, '#seuil-cible')).selectOption(acolyte);
    await remplir(page, '#des-test-seuil', i => i.type === 'd100' ? (i.rang === 0 ? rD100(99) : rD100(30)) : rD10(3));
    const jMal = await nouvelles(page, async () => (await au(page, '#tester-seuil')).click());
    // RV3 p. 220 : « Forger son âme » ne refuse qu'une Mutation, pas une Malignité -> aucune attente ici.
    if (await page.locator('.forger-ame').count() !== 0) ecarts.push('Malignité (p. 224) : un bloc .forger-ame est proposé alors que p. 220 ne permet de refuser qu\'une Mutation.');
    remarques.push(`Test de seuil raté, 1d10 impair : ${jMal.replace(/\n/g, ' / ').slice(0, 300)}`);
    if (!/Dissolution : .*\(p\. 223\)/.test(jMal)) ecarts.push(`Test de seuil raté, 1d10 impair : attendu une Malignité (p. 224) ; journal : ${jMal.slice(0, 300)}`);

    // 3. Forger son âme (p. 220) : test raté, mutation tirée, puis choix « Forger son âme » (1 Destin brûlé,
    //    mutation refusée, aucune perte de Corruption) -> aucune mutation, aucune perte, 1 Destin brûlé.
    await ouvrirDomaine(page, 'corruption');
    await (await au(page, '#corr-cible-expo')).selectOption(acolyte);
    await (await au(page, '#corr-niveau')).selectOption('majeure');
    await remplir(page, '#des-exposition', i => i.type === 'd100' ? rD100(99) : 0.5);
    await nouvelles(page, async () => (await au(page, '#exposer-corruption')).click()); // 6 + 4 = 10 > 9
    const avantF = await lA();
    const corrAvant = avantF.match(/Corruption (\d+)\//)?.[1];
    // RV8 : fiche du personnage relue avant le test (liste des Mutations/Malignités de l'acteur courant).
    await ouvrirDomaine(page, 'corruption');
    const mutAvant = await page.locator('.listes-corruption ul').innerText();
    await (await au(page, '#seuil-cible')).selectOption(acolyte);
    // RV3 p. 220 : plus de case « Forger son âme » avant le jet ; le choix se fait APRÈS le tirage.
    if (await page.locator('#seuil-forgerame').count()) ecarts.push('Forger son âme : la case cochée avant le jet est encore présente (p. 220 : le choix est après le tirage).');
    const cF = await remplir(page, '#des-test-seuil', i => i.type === 'd100' ? rD100(99) : rD10(4));
    const jF = await nouvelles(page, async () => (await au(page, '#tester-seuil')).click());
    // p. 220/224 : la Dissolution est d'abord tirée (1d10 + table), puis le bloc .forger-ame propose le choix.
    if (cF.length < 2) ecarts.push('Forger son âme : la Dissolution doit être tirée avant le choix (d100 + 1d10, p. 224) ; cases demandées : ' + cF.map(c => c.libelle).join(', ') + '.');
    const blocF = await page.locator('.forger-ame button[data-forger-ame]').count();
    if (blocF !== 2) ecarts.push(`Forger son âme : après une mutation tirée, le bloc .forger-ame (2 boutons, p. 220) doit apparaître ; vus : ${blocF}.`);
    const jForge = await nouvelles(page, async () => (await au(page, 'button[data-forger-ame="true"]')).click());
    await ctx.capture(page, 'forger-son-ame');
    const jFTout = jF + '\n' + jForge;
    remarques.push(`Forger son âme (cases ${cF.map(c => `${c.libelle}=${c.valeur}`).join(', ')}) : ${jF.replace(/\n/g, ' / ').slice(0, 400)}`);
    if (!/Forger son âme/.test(jFTout) || !/brûle 1 point de Destin/.test(jFTout)) ecarts.push(`Forger son âme : attendu « brûle 1 point de Destin » au journal (p. 220) ; journal : ${jFTout.slice(0, 300)}`);
    if (/développe la mutation/.test(jFTout)) ecarts.push('Forger son âme : la mutation est développée au lieu d\'être refusée (p. 220).');
    const apresF = await lA();
    if (apresF.match(/Corruption (\d+)\//)?.[1] !== corrAvant) ecarts.push(`Forger son âme : la Corruption ne doit pas baisser (« you do not lose any Corruption », p. 220) ; avant ${corrAvant}, après ${apresF.match(/Corruption (\d+)\//)?.[1]}.`);
    // RV8 (point 4, p. 220) : la mutation tirée est refusée — la fiche relue après ne doit montrer aucune mutation ajoutée.
    await ouvrirDomaine(page, 'corruption');
    const mutApres = await page.locator('.listes-corruption ul').innerText();
    if (mutApres !== mutAvant) ecarts.push(`Forger son âme : aucune mutation ne doit être ajoutée à la fiche (p. 220) ; avant : « ${mutAvant.replace(/\s+/g, ' ').slice(0, 200)} » ; après : « ${mutApres.replace(/\s+/g, ' ').slice(0, 200)} ».`);
    remarques.push(`Fiche après Forger son âme : ${apresF.replace(/\s+/g, ' ').slice(0, 300)} ; mutations : ${mutApres.replace(/\s+/g, ' ').slice(0, 200)}`);
    // Destin brûlé visible ?
    const destinTxt = (await page.locator(`#participants tr[data-participant="${acolyte}"] td`).allInnerTexts()).join(' | ');
    remarques.push(`Colonne Destin de l'Acolyte : ${destinTxt.replace(/\s+/g, ' ').slice(0, 200)}`);

    // 4. Rite binaire avec le Tech-prêtre (Mechanicus Joueur p. 125) : jet 25, à son tour.
    for (let k = 0; k < 4 && !/Tech-prêtre/.test(await acteur(page)); k++) {
      if (await page.locator('#commencer').count()) {
        await remplir(page, '#des-commencer', () => 0.5);
        await (await au(page, '#commencer')).click();
      } else await passerTour(page, i => i.type === 'd100' ? rD100(25) : 0.5);
    }
    remarques.push(`Acteur pour le rite : ${await acteur(page)}.`);
    await ouvrirDomaine(page, 'corruption');
    await (await au(page, '#rite-id')).selectOption('tech-priest');
    await remplir(page, '#des-rite-binaire', i => i.type === 'd100' ? rD100(25) : 0.5);
    const jR = await nouvelles(page, async () => (await au(page, '#executer-rite')).click());
    remarques.push(`Rite binaire (Tech-prêtre, jet 25) : ${jR.replace(/\n/g, ' / ').slice(0, 300)}`);
    if (!/rite binaire/i.test(jR)) ecarts.push(`Rite binaire : rien au journal ; ${jR.slice(0, 200)}`);
    if (!/Tech-prêtre|Tech-priest/i.test(jR)) ecarts.push('Rite binaire : l\'exécutant (Tech-prêtre) n\'est pas nommé au journal.');
    if (!/p\. 12[2-5]/.test(jR)) ecarts.push('Rite binaire : page Mechanicus Joueur absente du journal.');
    await ouvrirDomaine(page, 'corruption');
    await ctx.capture(page, 'rite-binaire');
  } finally {
    erreurs.forEach(e => ecarts.push(`Erreur de page : ${e}`));
    await context.close();
  }
  return { ecarts, remarques };
}

// --- V2-9 · Possession démoniaque (option) --------------------------------------------------------------------------
// Inquisition MJ p. 79-83 : Hôte de démon à 70 de Corruption (p. 82), +2d10 Corruption à l'initiation (p. 81),
// résistance Discipline (Sang-froid) selon le palier (p. 81-82), exorcisme (p. 82-83). Options éteintes par défaut.
async function v29(ctx) {
  const ecarts = [], remarques = [];
  const { context, page, erreurs } = await ouvrir(ctx);
  try {
    const acolyte = await creerProfil(page, { nom: 'Acolyte', carac: CARAC_ACOLYTE, competences: 'Discipline (Sang-froid) 50\nEndurance (Endurance) 50', init: 9 });
    await page.keyboard.press('1');
    for (const cle of ['possessionDemoniaque', 'marquesPhysiquesChaos']) {
      if (await page.locator(`#opt-${cle}`).isChecked()) ecarts.push(`Préparer : option ${cle} cochée par défaut (attendu éteinte, IGG p. 50, 79).`);
    }
    await composerEtCommencer(page, { [acolyte]: 1, ganger: 1 });
    await ouvrirDomaine(page, 'corruption');
    const dom = page.locator('#carte-action details.domaine[data-domaine="corruption"]');
    const legende = await dom.locator('.action-possession > legend').innerText().catch(() => '');
    if (!/éteinte/.test(legende)) ecarts.push(`Possession : attendu « éteinte » avant activation ; légende : « ${legende} ».`);
    // Option éteinte : initier ne fait rien (aucun dé, aucun effet).
    await (await au(page, '#poss-id')).selectOption(acolyte).catch(() => {});
    const casesEteinte = await dom.locator('#des-initier-possession input[data-champ-des]').count();
    if (await page.locator('#initier-possession').count()) {
      const jOff = await nouvelles(page, async () => (await au(page, '#initier-possession')).click());
      remarques.push(`Initier avec l'option éteinte (${casesEteinte} case(s)) : ${jOff || (await page.locator('#message').innerText())}`);
      if (/possédé/.test(jOff) && !/non initiée/.test(jOff)) ecarts.push('Option éteinte : « Initier la possession » possède quand même le personnage.');
      if (/option possessionDemoniaque/.test(jOff)) ecarts.push(`Journal, option éteinte : « ${jOff.trim()} » montre l'identifiant technique de l'option au lieu de « Possession démoniaque ».`);
    }
    // Hôte de démon ajouté AVANT l'activation : ne doit pas entrer possédé.
    // 1. Activer l'option en cours de rencontre.
    await ouvrirDomaine(page, 'corruption');
    const jOpt = await nouvelles(page, async () => (await au(page, '[data-action="basculer-option"][data-option="possessionDemoniaque"]')).click());
    remarques.push(`Activation en rencontre : ${jOpt}`);
    if (/possessionDemoniaque=/.test(jOpt)) ecarts.push(`Journal de l'activation : « ${jOpt.trim()} » montre l'identifiant technique de l'option${/p\. 314/.test(jOpt) ? ' et cite p. 314 (options du Livre de base) au lieu d\'IGG p. 79' : ''}.`);
    await ouvrirDomaine(page, 'corruption');
    if (!/activée/.test(await dom.locator('.action-possession > legend').innerText())) ecarts.push('Possession : la légende ne passe pas à « activée » après activation.');
    const caseJouer = page.locator('#panneau-jouer #opt-jouer-possessionDemoniaque'); // RV4 : id distinct de celui de Préparer
    const nIds = await page.locator('[id="opt-possessionDemoniaque"]').count();
    if (await caseJouer.count() && !await caseJouer.isChecked()) ecarts.push('Domaine Corruption : la case « Possession démoniaque (IGG p. 79-83) » reste décochée après activation, alors que le bouton voisin affiche « Désactiver ».');
    if (nIds > 1) remarques.push(`Identifiant « opt-possessionDemoniaque » présent ${nIds} fois dans la page (Préparer et Jouer).`);
    if (!/Possession/i.test(await page.locator('#carte-etat .options-actives').innerText().catch(() => ''))) ecarts.push('Ligne « Options actives » : Possession démoniaque absente après activation en rencontre.');
    if (await page.locator('#opt-marquesPhysiquesChaos').first().isChecked().catch(() => false)) ecarts.push('Marques du Chaos activées sans action du MJ.');

    // 2. Hôte de démon en renfort (Bibliothèque) : 70 de Corruption, possédé (IGG p. 82).
    await ajouterBiblio(page, 'démon', 'hote-de-demon', 'Renfort');
    await page.keyboard.press('2');
    const lh = ligneP(page, 'hote-de-demon');
    await expect(lh).toHaveCount(1);
    const ficheH = await lh.innerText();
    remarques.push(`Hôte de démon en renfort : ${ficheH.replace(/\s+/g, ' ').slice(0, 250)}`);
    if (!/Corruption 70\//.test(ficheH)) ecarts.push(`Hôte de démon : attendu 70 de Corruption à l'entrée (IGG p. 82) ; fiche : ${ficheH.replace(/\s+/g, ' ').slice(0, 200)}`);
    await ouvrirDomaine(page, 'corruption');
    const txtDom = await dom.innerText();
    if (!/Hôte de démon[^\n]*(possédé|Réceptacle|Vessel)/i.test(txtDom) && !/possédé/i.test(ficheH)) ecarts.push('Hôte de démon : son état « possédé » (palier Réceptacle, 61-99, IGG p. 82) n\'est visible ni sur la fiche ni dans le domaine Corruption.');
    await ctx.capture(page, 'hote-de-demon');

    // 3. Initier la possession de l'Acolyte : +2d10 Corruption (IGG p. 81) ; 2d10 = 4 + 4.
    await ouvrirDomaine(page, 'corruption');
    await (await au(page, '#poss-id')).selectOption(acolyte);
    const cI = await remplir(page, '#des-initier-possession', i => i.type === 'd100' ? rD100(50) : rD10(4));
    const avantI = Number((await ligneP(page, acolyte).innerText()).match(/Corruption (\d+)\//)?.[1]);
    const jI = await nouvelles(page, async () => (await au(page, '#initier-possession')).click());
    const apresI = Number((await ligneP(page, acolyte).innerText()).match(/Corruption (\d+)\//)?.[1]);
    remarques.push(`Initier (cases ${cI.map(c => `${c.libelle}=${c.valeur}`).join(', ')}) : ${jI.replace(/\n/g, ' / ').slice(0, 300)} ; Corruption ${avantI} -> ${apresI}.`);
    if (!cI.length) ecarts.push('Initier : le 2d10 de Corruption n\'est pas demandé dans une case vide (IGG p. 81).');
    const somme = cI.filter(c => c.libelle && !/d100/i.test(c.libelle)).reduce((a, c) => a + Number(c.valeur), 0);
    if (apresI - avantI !== somme && apresI - avantI !== 8) ecarts.push(`Initier : attendu +2d10 Corruption (= ${somme || 8}) (IGG p. 81) ; constaté +${apresI - avantI}.`);
    if (!/possédé/.test(jI)) ecarts.push(`Initier : « possédé » absent du journal ; ${jI.slice(0, 200)}`);

    // 4. Résister (Discipline (Sang-froid), palier Marionnette 01-30 : Difficile -10, IGG p. 81) : jet 25.
    await ouvrirDomaine(page, 'corruption');
    await (await au(page, '#poss-resister-id')).selectOption(acolyte);
    await remplir(page, '#des-resister-possession', i => i.type === 'd100' ? rD100(25) : 0.5);
    const jRe = await nouvelles(page, async () => (await au(page, '#resister-possession')).click());
    remarques.push(`Résister (jet 25) : ${jRe.replace(/\n/g, ' / ').slice(0, 300)}`);
    if (!/résist|Résist/.test(jRe)) ecarts.push(`Résister : rien d'explicite au journal ; ${jRe.slice(0, 200)}`);
    if (!/p\. 8[0-3]/.test(jRe)) ecarts.push('Résister : page IGG absente du journal.');

    // 5. Exorciser l'Acolyte (test étendu, IGG p. 82) : jet 25.
    await ouvrirDomaine(page, 'corruption');
    await (await au(page, '#poss-exorciser-id')).selectOption(acolyte);
    await remplir(page, '#des-exorcisme', i => i.type === 'd100' ? rD100(25) : 0.5);
    const jEx = await nouvelles(page, async () => (await au(page, '#exorciser-demon')).click());
    remarques.push(`Exorciser (jet 25) : ${jEx.replace(/\n/g, ' / ').slice(0, 300)}`);
    if (!/exorcis/i.test(jEx)) ecarts.push(`Exorciser : rien au journal ; ${jEx.slice(0, 200)}`);
    // Test étendu : DR à atteindre = Corruption totale (IGG p. 82) ; palier Marionnette Difficile (-10) : 25 sur 50 - 10 -> DR +2.
    if (!new RegExp(`progression 2/${apresI}`).test(jEx)) ecarts.push(`Exorciser : attendu progression 2/${apresI} (DR +2 sur Discipline 50 Difficile -10 ; cible = Corruption ${apresI}, IGG p. 82) ; journal : ${jEx.slice(0, 200)}`);
    if (/Exorcisme de Acolyte/.test(jEx)) ecarts.push('Journal : « Exorcisme de Acolyte » (élision manquante : « d\'Acolyte »).');
    await ouvrirDomaine(page, 'corruption');
    await ctx.capture(page, 'exorcisme');
  } finally {
    erreurs.forEach(e => ecarts.push(`Erreur de page : ${e}`));
    await context.close();
  }
  return { ecarts, remarques };
}

export const points = [
  { id: 'V2-5', titre: 'Tir en mêlée, boucliers, champs de force', fn: v25 },
  { id: 'V2-6', titre: 'Manifester, Pousser, soutenir', fn: v26 },
  { id: 'V2-7', titre: 'Abjurer, purger, Périls', fn: v27 },
  { id: 'V2-8', titre: 'Corruption', fn: v28 },
  { id: 'V2-9', titre: 'Possession démoniaque (option)', fn: v29 }
];
