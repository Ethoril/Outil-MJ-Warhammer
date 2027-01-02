// Écran Préparer d'Imperium (docs/specs/refonte-imperium/spec.md, lot 6) : CA8 (à 1440 × 800 la page ne défile pas, rien n'est rogné ni ne
// dépasse en largeur ; seules les listes et le corps des formulaires défilent, dans leur case), filtres, × de « La rencontre », brouillon des
// formulaires, gestes au clavier, CA7 (boutons « Lancer » de la lame démoniaque, contraste AA des deux thèmes), largeurs de 1 000 et 390 px.
// Modèles : tests/cthulhu-preparer.browser.mjs et tests/imperium-ecran.browser.mjs. À lancer sous `timeout 120`.
import assert from 'node:assert/strict';
import { expect } from 'playwright/test';
import { launchBrowser } from './helpers/browser.mjs';
import { blockExternalNetwork, startStaticServer } from './helpers/static-server.mjs';
import { contrastes } from './helpers/contraste.mjs';
import { ajouterProfil } from '../imperium/profils.js';
import { etatDeDepart, FORMAT_FICHIER, VERSION_FICHIER } from '../imperium/seance.js';
import * as R from '../imperium/rencontre.js';

// Réserve de départ et deux PJ ; l'Acolyte garde un suivi (rencontre jouée puis terminée) : « Corriger l'état » existe pour lui.
const pj = { kind: 'PJ', camp: 'pj', taille: 'moyenne', vitesse: 'normale', armure: 2, resolution: 2, destinMax: 3 };
const carac = { CC: 30, CT: 30, F: 30, E: 40, Ag: 30, Int: 40, Per: 40, FM: 50, Soc: 40 };
const contenu = etatDeDepart();
contenu.reserve = ajouterProfil(contenu.reserve, { ...pj, id: 'acolyte', nom: 'Acolyte', carac, armes: ['epee', 'pistolet-laser'], competences: { Mêlée: 50, Tir: 50 }, source: 'Livre de base p. 334' });
contenu.reserve = ajouterProfil(contenu.reserve, { ...pj, id: 'psy', nom: 'Psyker', carac, armes: ['pistolet-laser'], competences: { Tir: 50 },
  psyker: { assermente: true, seuilWarpBonus: 0, pouvoirs: ['smite'] } });
const composee = R.composerRencontre(contenu.reserve, ['acolyte', 'ganger', 'ganger']);
contenu.reserve = R.reporterSurReserve(contenu.reserve, R.composerRencontre(contenu.reserve, ['acolyte']));
assert.ok(contenu.reserve.profils.find(p => p.id === 'acolyte').suivi, 'l’Acolyte a un suivi');
const enCours = R.composerRencontre(contenu.reserve, ['acolyte', 'ganger', 'ganger']);
assert.ok(composee && enCours);
// Réserve longue : de quoi faire défiler la liste des profils (les filtres et le défilement).
let longue = contenu.reserve;
for (let i = 1; i <= 25; i++) longue = ajouterProfil(longue, { ...pj, kind: 'PNJ', camp: 'ennemi', id: `figurant-${i}`, nom: `Figurant ${i}`, carac, armes: ['epee'], role: 'troupe' });

const serveur = await startStaticServer();
const browser = await launchBrowser();
const defauts = [];
const hauteurs = [];
try {
  const nouvelleFenetre = async (largeur = 1440, hauteur = 800) => {
    const context = await browser.newContext({ serviceWorkers: 'block', viewport: { width: largeur, height: hauteur } });
    await blockExternalNetwork(context, serveur.port);
    const page = await context.newPage();
    page.setDefaultTimeout(6000);
    page.erreurs = [];
    page.on('pageerror', e => page.erreurs.push(e.message));
    return page;
  };
  const charger = async (page, { rencontre = null, reserve = contenu.reserve } = {}) => {
    await page.goto(`${serveur.origin}/imperium/`);
    await expect(page.locator('body[data-pret="1"]')).toHaveCount(1);
    const fichier = { jeu: 'imperium', format: FORMAT_FICHIER, formatVersion: VERSION_FICHIER, contenu: { ...contenu, reserve, rencontre } };
    await page.locator('#fichier-import').setInputFiles({ name: 'preparer.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(fichier)) });
    await expect(page.locator('#message')).toContainText('Sauvegarde chargée');
    await page.locator('#onglet-preparer').click();
  };
  const amorcerJet = (page, v) => page.evaluate(val => { Math.random = () => val; }, v);
  const focusVisible = page => page.evaluate(() => { const a = document.activeElement; return Boolean(a && a !== document.body && a.getClientRects().length && !a.closest('[hidden]')); });

  const COMMANDES_UNIQUES = ['#composer', '#superiorite-initiale', '#surprise', '#liste-zones', '[data-action="nouveau-profil"]', '[data-action="nouvelle-arme"]',
    '[data-action="nouvelle-seance"]', '[data-action="repos-nuit"]', '[data-action="repos-journee"]', '[data-action="fin-de-mission"]', '[data-action="ajouter-zone"]',
    '[data-option-regle="tirEnMelee"]', '[data-option-regle="resistanceEtats"]', '[data-option-regle="possessionDemoniaque"]', '[data-option-regle="marquesPhysiquesChaos"]'];

  // Mesure d'une étape à 1440 × 800 (CA8) : page immobile, aucune case rognée ni plus large que sa place, listes dans leur case, boutons de fin visibles.
  const mesurer = async (page, etape, { formulaire = null } = {}) => {
    const trouve = await page.evaluate(({ communes, masquee }) => {
      const doc = document.documentElement, out = [], listes = [];
      if (doc.scrollHeight > innerHeight || doc.scrollWidth > innerWidth) out.push(`page ${doc.scrollWidth}×${doc.scrollHeight} pour ${innerWidth}×${innerHeight}`);
      for (const el of document.querySelectorAll('main, #panneau-preparer, #panneau-preparer .colonne, #panneau-preparer .carte, #panneau-preparer .formulaire, #panneau-preparer .defile')) {
        if (!el.getClientRects().length) continue;
        const b = el.getBoundingClientRect(), nom = `${el.localName}${el.id ? `#${el.id}` : ''}.${el.className}`;
        if (el.matches('.defile')) listes.push(`${el.dataset.liste ?? el.closest('form')?.id}: ${el.clientHeight}/${el.scrollHeight}`);
        else if (el.scrollHeight > el.clientHeight + 1) out.push(`${nom} rogné : ${el.scrollHeight} pour ${el.clientHeight}`);
        if (el.scrollWidth > el.clientWidth + 1) out.push(`${nom} dépasse en largeur : ${el.scrollWidth} pour ${el.clientWidth}`);
        if (b.bottom > innerHeight + 1 || b.right > innerWidth + 1) out.push(`${nom} hors fenêtre (bas ${Math.round(b.bottom)}, droite ${Math.round(b.right)})`);
        if (el.matches('.defile[data-liste="armes"]') && el.clientHeight < 200) out.push(`liste d'armes écrasée : ${el.clientHeight} px`);
      }
      // Chaque commande de La rencontre : une fois dans la page, visible, dans la fenêtre.
      for (const sel of communes) {
        if (sel === masquee) continue; // le formulaire a pris la place de sa liste, bouton « Nouveau… » compris
        const els = document.querySelectorAll(sel);
        if (els.length !== 1) { out.push(`${sel} : ${els.length} exemplaire(s)`); continue; }
        const r = els[0].getBoundingClientRect();
        // Une option de règle peut attendre dans son repli (une ouverture) ; toute autre commande est visible d’emblée.
        const replie = els[0].closest('details:not([open])');
        if (replie && els[0].matches('[data-option-regle]') && replie.matches('.options-regles')) continue;
        if (!els[0].checkVisibility() || !r.width || r.top < 0 || r.left < 0 || r.bottom > innerHeight + 1 || r.right > innerWidth + 1) out.push(`${sel} caché ou hors fenêtre`);
      }
      return { out, listes };
    }, { communes: COMMANDES_UNIQUES, masquee: formulaire === 'profil' ? '[data-action="nouveau-profil"]' : formulaire === 'arme' ? '[data-action="nouvelle-arme"]' : null });
    hauteurs.push(`${etape} — ${trouve.listes.join(' · ')}`);
    defauts.push(...trouve.out.map(t => `${etape} : ${t}`));
    if (formulaire) {
      for (const [nom, sel] of [['valider', `#form-${formulaire} [type=submit]`], ['annuler', `#form-${formulaire} [data-action="fermer-formulaire"]`]]) {
        const b = await page.locator(sel).boundingBox();
        if (!b || b.y < 0 || b.y + b.height > 800) defauts.push(`${etape} : bouton « ${nom} » hors de la fenêtre (${JSON.stringify(b)})`);
      }
      const liste = await page.locator(`[data-liste="${formulaire === 'profil' ? 'profils' : 'armes'}"]`).count();
      if (liste !== 1) defauts.push(`${etape} : la liste remplacée doit rester dans la page (${liste})`);
      if (await page.locator(`[data-liste="${formulaire === 'profil' ? 'profils' : 'armes'}"]`).isVisible()) defauts.push(`${etape} : la liste remplacée reste visible`);
      const autre = formulaire === 'profil' ? 'arme' : 'profil';
      if (await page.locator(`#form-${autre}`).count()) defauts.push(`${etape} : le formulaire ${autre} est aussi dans la page`);
    }
  };

  // ---------------------------------------------------------------- CA8 : sept cas à 1440 × 800
  {
    const page = await nouvelleFenetre();
    await charger(page);
    await mesurer(page, 'sans formulaire');
    // Les formulaires prennent la place de leur liste : « Réserve » pour un profil, « Armes » pour une arme.
    await page.locator('[data-action="nouveau-profil"]').click();
    assert.ok(await focusVisible(page) && await page.evaluate(() => document.activeElement.name === 'nom' && document.activeElement.closest('#form-profil') !== null), 'le curseur est dans le nom du profil');
    await mesurer(page, 'nouveau profil', { formulaire: 'profil' });
    assert.ok(await page.locator('#form-profil').evaluate(f => f.closest('section').getBoundingClientRect().left < innerWidth / 2), 'le formulaire de profil est à gauche, à la place de la Réserve');
    await page.locator('#form-profil [data-action="fermer-formulaire"]').click();
    assert.ok(await focusVisible(page), 'Annuler rend le focus à un élément visible');
    await page.locator('tr[data-profil="psy"] [data-action="modifier-profil"]').click();
    await mesurer(page, 'profil modifié (psyker)', { formulaire: 'profil' });
    await page.locator('#form-profil [data-action="fermer-formulaire"]').click();
    await page.locator('[data-action="nouvelle-arme"]').click();
    assert.ok(await page.evaluate(() => document.activeElement.name === 'nom' && document.activeElement.closest('#form-arme') !== null), 'le curseur est dans le nom de l’arme');
    await mesurer(page, 'nouvelle arme', { formulaire: 'arme' });
    assert.ok(await page.locator('#form-arme').evaluate(f => f.closest('section').getBoundingClientRect().left > innerWidth / 3), 'le formulaire d’arme est à droite, à la place de la liste d’Armes');
    await page.locator('#form-arme [data-action="fermer-formulaire"]').click();
    assert.ok(await focusVisible(page));
    await page.locator('tr:has([data-action="modifier-arme"][data-id="epee"]) [data-action="modifier-arme"]').click();
    await mesurer(page, 'arme modifiée', { formulaire: 'arme' });
    await page.locator('#form-arme [data-action="fermer-formulaire"]').click();
    await page.locator('tr[data-profil="acolyte"] details.corriger-suivi summary').last().click();
    await expect(page.locator('tr[data-profil="acolyte"] details.corriger-suivi[open]')).toHaveCount(1);
    await mesurer(page, 'Corriger l’état ouvert');
    assert.ok(await page.locator('tr[data-profil="acolyte"] [data-action="corriger-suivi"]').isVisible());
    await charger(page, { rencontre: enCours });
    await mesurer(page, 'rencontre en cours');
    await expect(page.locator('#composer')).toBeDisabled();
    assert.deepEqual(page.erreurs, []);
    await page.context().close();
  }

  // ---------------------------------------------------------------- CA8 : « La rencontre » garnie (douze profils, six zones), options dépliées
  {
    const page = await nouvelleFenetre();
    const garnir = async () => {
      await page.locator('[data-compo="acolyte"]').check();
      for (let i = 1; i <= 11; i++) await page.locator(`input[data-compo="figurant-${i}"]`).fill('2');
      for (let i = 0; i < 5; i++) await page.locator('[data-action="ajouter-zone"]').click();
      assert.equal(await page.locator('.choisi').count(), 12);
      assert.equal(await page.locator('[data-zone-nom]').count(), 6);
    };
    for (const rencontre of [null, enCours]) {
      const quand = rencontre ? 'garnie, rencontre en cours' : 'garnie';
      await charger(page, { rencontre, reserve: longue });
      await garnir();
      await mesurer(page, quand);
      await page.locator('details.options-regles > summary').click();
      await mesurer(page, `${quand}, options dépliées`);
      // Cocher une option met le résumé à jour ; le repli reste ouvert après un nouveau rendu.
      await page.locator('#opt-tirEnMelee').check();
      await expect(page.locator('details.options-regles > summary')).toContainText('1 active');
      await page.locator('[data-action="nouvelle-arme"]').click();
      assert.equal(await page.locator('details.options-regles').evaluate(d => d.open), true, 'les options restent dépliées');
      await mesurer(page, `${quand}, options dépliées, nouvelle arme`, { formulaire: 'arme' });
      const corps = await page.locator('#form-arme .defile').evaluate(el => el.clientHeight);
      if (corps < 150) defauts.push(`${quand} : corps du formulaire d’arme écrasé (${corps} px)`);
    }
    // La zone affichée suit un renommage puis une suppression.
    await charger(page, { reserve: longue });
    await garnir();
    await page.locator('select[data-compo-zone="figurant-1"]').selectOption('zone-2');
    const puce = page.locator('.choisi', { has: page.locator('[data-retirer-compo="figurant-1"]') });
    await page.locator('[data-zone-nom="zone-2"]').fill('Hangar');
    await page.locator('[data-zone-nom="zone-2"]').blur();
    await expect(puce).toContainText('Hangar');
    await expect(page.locator('select[data-compo-zone="figurant-1"] option[value="zone-2"]')).toHaveText('Hangar');
    await page.locator('[data-action="supprimer-zone"][data-id="zone-2"]').click();
    await expect(puce).not.toContainText('Hangar');
    await expect(puce).toContainText('Zone 1');
    assert.equal(await page.locator('select[data-compo-zone="figurant-1"]').inputValue(), 'zone-1');
    // L'affichage retombe de lui-même sur la première zone : seule la composition prouve que le choix périmé est oublié.
    await page.locator('#composer').click();
    await expect(page.locator('#panneau-jouer')).toBeVisible();
    assert.deepEqual(page.erreurs, []);
    await page.context().close();
  }

  // ---------------------------------------------------------------- Le × de « La rencontre », le nombre et la zone de départ
  {
    const page = await nouvelleFenetre();
    await charger(page);
    await page.locator('[data-compo="acolyte"]').check();
    await page.locator('input[data-compo="ganger"]').fill('2');
    await page.locator('[data-action="ajouter-zone"]').click();
    await page.locator('select[data-compo-zone="ganger"]').selectOption('zone-2');
    const choisis = (await page.locator('.choisi').allTextContents()).map(t => t.replace(/\s+/g, ' ').trim());
    assert.equal(choisis.length, 2);
    assert.ok(choisis.some(t => /^2 × Ganger.*Zone 2/.test(t)), `nombre et zone de départ : ${choisis}`);
    assert.ok(choisis.some(t => /^Acolyte.*Zone 1/.test(t)), choisis.join('|'));
    await page.locator('[data-retirer-compo="ganger"]').click();
    assert.equal(await page.locator('input[data-compo="ganger"]').inputValue(), '0', 'le compte est remis à zéro dans la réserve');
    await page.locator('[data-retirer-compo="acolyte"]').click();
    assert.equal(await page.locator('[data-compo="acolyte"]').isChecked(), false, 'la case est décochée dans la réserve');
    assert.equal(await page.locator('.choisi').count(), 0);
    assert.ok(await focusVisible(page), 'le focus reste sur un élément visible après le ×');
    await page.locator('[data-compo="acolyte"]').check();
    await page.locator('#composer').click();
    await expect(page.locator('[data-zone="frise"] .portrait')).toHaveCount(1); // le × n'a rien laissé dans la composition
    assert.deepEqual(page.erreurs, []);
    await page.context().close();
  }

  // ---------------------------------------------------------------- Filtres
  {
    const page = await nouvelleFenetre();
    await charger(page, { reserve: longue });
    const lignes = liste => page.locator(`[data-liste="${liste}"] [data-cherche]:visible`);
    const totalP = await lignes('profils').count();
    assert.equal(totalP, 12 + 25);
    await page.locator('input[data-compo="ganger"]').fill('2');
    await page.locator('[data-compo="acolyte"]').check();
    await page.locator('[data-filtre-texte="profils"]').fill('GÂNGER');
    assert.equal(await lignes('profils').count(), 1);
    assert.equal(await page.locator('[data-liste="profils"] tbody:visible').count(), 1, 'le groupe sans ligne est caché');
    assert.match(await page.locator('[data-filtre-compte="profils"]').textContent(), new RegExp(`^1 sur ${totalP}$`));
    await page.locator('[data-filtre-texte="profils"]').fill('');
    await page.locator('[data-filtre-genre="profils"][data-valeur="PJ"]').click();
    assert.equal(await lignes('profils').count(), 2, 'deux PJ');
    assert.equal(await page.locator('[data-liste="profils"] tbody:visible').count(), 1, 'seul le groupe des PJ reste');
    assert.equal(await page.locator('.choisi').count(), 2, 'un profil caché par le filtre reste choisi');
    await page.locator('[data-filtre-genre="profils"][data-valeur="PNJ"]').click();
    assert.equal(await page.locator('input[data-compo="ganger"]').inputValue(), '2', 'le compte du Ganger est gardé');
    assert.equal(await page.locator('[data-compo="acolyte"]').isChecked(), true, 'la case de l’Acolyte est gardée, même cachée');
    await page.locator('[data-filtre-genre="profils"][data-valeur="PJ"]').click();
    await page.locator('#composer').click();
    await expect(page.locator('[data-zone="frise"] .portrait')).toHaveCount(3); // Acolyte + 2 Gangers, composés malgré le filtre
    await page.locator('#onglet-preparer').click();

    // Le filtre et le défilement d'une liste survivent à un nouveau rendu.
    await charger(page, { reserve: longue });
    await page.locator('[data-filtre-genre="profils"][data-valeur="PNJ"]').click();
    await page.locator('[data-filtre-texte="armes"]').fill('e');
    assert.equal(await page.locator('[data-filtre-texte="armes"]').inputValue(), 'e');
    await page.locator('[data-liste="profils"]').evaluate(el => { el.scrollTop = 400; });
    const avant = await page.locator('[data-liste="profils"]').evaluate(el => el.scrollTop);
    assert.ok(avant > 100, `la liste des profils défile (${avant})`);
    await page.locator('[data-action="ajouter-zone"]').click(); // un nouveau rendu
    assert.equal(await page.locator('[data-filtre-texte="armes"]').inputValue(), 'e');
    assert.equal(await page.locator('[data-filtre-genre="profils"][data-valeur="PNJ"]').getAttribute('aria-pressed'), 'true');
    assert.equal(await lignes('profils').count(), 10 + 25, 'le filtre est réappliqué après le rendu');
    assert.ok(Math.abs(await page.locator('[data-liste="profils"]').evaluate(el => el.scrollTop) - avant) <= 1, 'le défilement est restauré');
    await page.locator('#onglet-jouer').click();
    await page.locator('#onglet-preparer').click();
    assert.ok(Math.abs(await page.locator('[data-liste="profils"]').evaluate(el => el.scrollTop) - avant) <= 1, 'le défilement survit à un changement d’onglet');

    // Un formulaire ouvert cache la liste ; à son retour, le filtre et le défilement sont là.
    await page.locator('[data-action="modifier-profil"]:visible').nth(12).click();
    await page.locator('#form-profil [data-action="fermer-formulaire"]').click();
    assert.equal(await page.locator('[data-filtre-genre="profils"][data-valeur="PNJ"]').getAttribute('aria-pressed'), 'true');
    assert.ok(Math.abs(await page.locator('[data-liste="profils"]').evaluate(el => el.scrollTop) - avant) <= 1, 'le défilement survit à un formulaire');

    // Une fiche enregistrée reste à l'écran même si le filtre ne la montre plus.
    await page.locator('[data-filtre-genre="profils"][data-valeur=""]').click();
    await page.locator('[data-filtre-texte="profils"]').fill('Figurant 7');
    await page.locator('tr[data-profil="figurant-7"] [data-action="modifier-profil"]').click();
    await page.locator('#form-profil [name="nom"]').fill('Zorglub');
    await page.locator('#form-profil [type=submit]').click();
    await expect(page.locator('#message')).toContainText('Profil enregistré');
    await expect(page.locator('tr[data-profil="figurant-7"]')).toBeVisible();
    assert.ok(await focusVisible(page), 'le focus est à un élément visible après l’enregistrement');
    // Un profil créé, de même.
    await page.locator('[data-filtre-texte="profils"]').fill('Zorglub');
    await page.locator('[data-action="nouveau-profil"]').click();
    await page.locator('#form-profil [name="nom"]').fill('Gribouille');
    for (const c of Object.keys(carac)) await page.locator(`#form-profil [name="carac-${c}"]`).fill('30');
    await page.locator('#form-profil [type=submit]').click();
    await expect(page.locator('#message')).toContainText('Profil créé');
    await expect(page.locator('[data-liste="profils"] tr[data-cherche]:visible', { hasText: 'Gribouille' })).toHaveCount(1);
    // Une arme enregistrée, de même ; elle se voit dans la liste, pas sous le bord.
    await page.locator('[data-filtre-texte="armes"]').fill('pistolet laser');
    await page.locator('tr:has([data-action="modifier-arme"][data-id="pistolet-laser"]) [data-action="modifier-arme"]').click();
    await page.locator('#form-arme [name="nom"]').fill('Vindicare');
    await page.locator('#form-arme [type=submit]').click();
    await expect(page.locator('#message')).toContainText('Arme enregistrée');
    const ligneArme = page.locator('[data-liste="armes"] tr[data-cherche]:visible', { hasText: 'Vindicare' });
    await expect(ligneArme).toHaveCount(1);
    assert.ok(await ligneArme.evaluate(l => { const z = l.closest('.defile').getBoundingClientRect(), r = l.getBoundingClientRect(); return r.top >= z.top - 1 && r.bottom <= z.bottom + 1; }), 'la ligne de l’arme est dans la case visible');
    assert.ok(await focusVisible(page));

    // « Charger un fichier » remet les filtres à vide avec la composition.
    await page.locator('[data-filtre-texte="armes"]').fill('zzz');
    await charger(page, { reserve: longue });
    assert.equal(await page.locator('[data-filtre-texte="armes"]').inputValue(), '');
    assert.equal(await page.locator('[data-filtre-texte="profils"]').inputValue(), '');
    assert.equal(await page.locator('[data-filtre-genre="profils"][aria-pressed="true"]').getAttribute('data-valeur'), '');
    await page.locator('[data-filtre-texte="armes"]').fill('zzz');
    await page.locator('[data-filtre-genre="armes"][data-valeur="tir"]').click();
    assert.equal(await lignes('armes').count(), 0);
    assert.equal(await page.locator('[data-filtre-compte="armes"]').textContent(), 'aucun résultat');
    assert.deepEqual(page.erreurs, []);
    await page.context().close();
  }

  // ---------------------------------------------------------------- Brouillon des formulaires
  {
    const page = await nouvelleFenetre();
    await charger(page);
    await page.locator('input[data-compo="ganger"]').fill('2');
    await page.locator('[data-action="nouveau-profil"]').click();
    await page.locator('#form-profil [name="nom"]').fill('Brouillon');
    await page.locator('#form-profil [name="notes"]').fill('à garder');
    const defile = page.locator('#form-profil .defile');
    await defile.evaluate(el => { el.scrollTop = 350; });
    const haut = await defile.evaluate(el => el.scrollTop);
    assert.ok(haut > 100, `le corps du formulaire défile (${haut})`);
    const intact = async (quand) => {
      assert.equal(await page.locator('#form-profil [name="nom"]').inputValue(), 'Brouillon', `${quand} : nom`);
      assert.equal(await page.locator('#form-profil [name="notes"]').inputValue(), 'à garder', `${quand} : notes`);
      const h = await page.locator('#form-profil .defile').evaluate(el => el.scrollTop);
      assert.ok(Math.abs(h - haut) <= 1, `${quand} : défilement ${h} au lieu de ${haut}`);
    };
    await page.locator('#form-profil [type=submit]').click(); // refus : neuf caractéristiques manquantes
    await expect(page.locator('#message')).toHaveAttribute('data-type', 'erreur');
    await expect(page.locator('#message')).toContainText('caractéristique CC est obligatoire');
    await intact('après un refus');
    await page.locator('#onglet-jouer').click();
    await page.locator('#onglet-preparer').click();
    await intact('après un changement d’onglet');
    await page.locator('[data-retirer-compo="ganger"]').click(); // changement de compte
    await intact('après un changement de compte');
    await page.locator('[data-action="ajouter-zone"]').click();
    await intact('après une nouvelle zone');
    await page.locator('[data-zone-nom="zone-1"]').fill('Hangar');
    await page.locator('[data-zone-nom="zone-1"]').blur();
    await expect(page.locator('[data-zone-nom="zone-1"]')).toHaveValue('Hangar');
    await intact('après un changement de nom de zone');
    // Une seule édition à la fois : modifier une arme pendant l'édition d'un profil remplace le formulaire de profil, comme avant.
    await page.locator('tr:has([data-action="modifier-arme"][data-id="epee"]) [data-action="modifier-arme"]').click();
    await expect(page.locator('#form-arme')).toHaveCount(1);
    await expect(page.locator('#form-profil')).toHaveCount(0);
    await expect(page.locator('tr[data-profil="psy"]')).toBeVisible();
    // Le formulaire d'arme garde aussi saisie et défilement.
    await page.locator('#form-arme [name="specialisation"]').fill('Mêlée (brouillon)');
    await page.locator('#form-arme .defile').evaluate(el => { el.scrollTop = 200; });
    const hautArme = await page.locator('#form-arme .defile').evaluate(el => el.scrollTop);
    assert.ok(hautArme > 50, `le corps du formulaire d’arme défile (${hautArme})`);
    await page.locator('#onglet-jouer').click();
    await page.locator('#onglet-preparer').click();
    assert.equal(await page.locator('#form-arme [name="specialisation"]').inputValue(), 'Mêlée (brouillon)');
    assert.ok(Math.abs(await page.locator('#form-arme .defile').evaluate(el => el.scrollTop) - hautArme) <= 1, 'défilement du formulaire d’arme gardé');
    // Annuler ferme le formulaire : la liste revient, le focus aussi.
    await page.locator('#form-arme [data-action="fermer-formulaire"]').click();
    assert.ok(await focusVisible(page));
    assert.deepEqual(page.erreurs, []);
    await page.context().close();
  }

  // ---------------------------------------------------------------- CA7 : « Lancer » de la lame démoniaque, contraste AA
  {
    const page = await nouvelleFenetre();
    await charger(page);
    await page.locator('[data-action="nouvelle-arme"]').click();
    const cases = await page.evaluate(() => [...document.querySelectorAll('#form-arme input[data-champ-des]')].map(el => {
      const b = el.nextElementSibling;
      return { id: el.id, des: el.dataset.des, bouton: b?.tagName === 'BUTTON' ? b.textContent.trim() : null, aria: b?.getAttribute('aria-label'), titre: b?.title };
    }));
    assert.deepEqual(cases.map(c => c.id), ['demon-pouvoir', 'demon-bizarrerie', 'demon-defaut']);
    for (const c of cases) {
      assert.equal(c.bouton, 'Lancer', `${c.id} : bouton « Lancer »`);
      assert.equal(c.aria, 'Lancer (d100)');
      assert.ok(c.titre);
    }
    let v = 0.715; // d100 -> 72, puis 82 et 92
    for (const [rang, { id }] of cases.entries()) {
      await amorcerJet(page, v);
      const bouton = page.locator(`#${id} + button`);
      await bouton.scrollIntoViewIfNeeded();
      const b = await bouton.boundingBox(), z = await page.locator('#form-arme .defile').boundingBox();
      assert.ok(b.y >= z.y - 1 && b.y + b.height <= z.y + z.height + 1, `« Lancer » de ${id} visible dans le corps du formulaire`);
      await bouton.click();
      await expect(page.locator(`#${id}`)).toHaveValue(String(72 + 10 * rang));
      v += 0.1;
    }
    await mesurer(page, 'nouvelle arme après les tirages', { formulaire: 'arme' });
    for (const theme of ['dark', 'light']) {
      const etats = [
        ['form-arme', async () => {}],
        ['form-profil', async () => { await page.locator('#form-arme [data-action="fermer-formulaire"]').click(); await page.locator('[data-action="nouveau-profil"]').click(); }],
        ['réserve et armes', async () => { await page.locator('#form-profil [data-action="fermer-formulaire"]').click(); await page.locator('[data-compo="acolyte"]').check(); await page.locator('input[data-compo="ganger"]').fill('2'); }],
        ['corriger-suivi', async () => { await page.locator('tr[data-profil="acolyte"] details.corriger-suivi summary').last().click(); }]
      ];
      for (const [nom, aller] of etats) {
        await aller();
        defauts.push(...(await contrastes(page, theme, '#panneau-preparer, #panneau-preparer *')).map(t => `contraste ${nom} : ${t}`));
      }
      await charger(page);
      await page.locator('[data-action="nouvelle-arme"]').click();
    }
    assert.deepEqual(page.erreurs, []);
    await page.context().close();
  }

  // ---------------------------------------------------------------- 1 000 et 390 px : rien ne dépasse, tout reste accessible
  for (const largeur of [1000, 390]) {
    const page = await nouvelleFenetre(largeur, 800);
    await charger(page, { reserve: longue });
    const verifier = async etape => {
      const out = await page.evaluate(({ largeur, communes }) => {
        const out = [], doc = document.documentElement;
        if (doc.scrollWidth > innerWidth) out.push(`page plus large que la fenêtre : ${doc.scrollWidth} pour ${innerWidth}`);
        for (const el of document.querySelectorAll('#panneau-preparer, #panneau-preparer .carte, #panneau-preparer .colonne, #panneau-preparer .formulaire, #panneau-preparer .defile')) {
          if (!el.getClientRects().length) continue;
          if (el.scrollWidth > el.clientWidth + 1) out.push(`${el.localName}.${el.className} dépasse : ${el.scrollWidth} pour ${el.clientWidth}`);
          const b = el.getBoundingClientRect();
          if (b.right > innerWidth + 1 || b.left < -1) out.push(`${el.localName}.${el.className} hors de la fenêtre (${Math.round(b.left)}→${Math.round(b.right)})`);
        }
        return out;
      }, { largeur, communes: COMMANDES_UNIQUES });
      defauts.push(...out.map(t => `${largeur} px, ${etape} : ${t}`));
    };
    await verifier('réserve');
    await page.locator('details.options-regles > summary').click();
    for (const sel of COMMANDES_UNIQUES) {
      const c = page.locator(sel);
      if (await c.count() !== 1) { defauts.push(`${largeur} px : ${sel} en ${await c.count()} exemplaire(s)`); continue; }
      await c.scrollIntoViewIfNeeded();
      const b = await c.boundingBox();
      if (!b || b.x < -1 || b.x + b.width > largeur + 1) defauts.push(`${largeur} px : ${sel} inaccessible (${JSON.stringify(b)})`);
    }
    await page.locator('[data-action="nouveau-profil"]').click();
    await verifier('formulaire de profil');
    for (const sel of ['#form-profil [type=submit]', '#form-profil [data-action="fermer-formulaire"]']) {
      await page.locator(sel).scrollIntoViewIfNeeded();
      const b = await page.locator(sel).boundingBox();
      if (!b || b.x < -1 || b.x + b.width > largeur + 1) defauts.push(`${largeur} px : ${sel} inaccessible`);
    }
    await page.locator('#form-profil [data-action="fermer-formulaire"]').click();
    await page.locator('[data-action="nouvelle-arme"]').click();
    await verifier('formulaire d’arme');
    await page.locator('#form-arme [data-action="fermer-formulaire"]').click();
    await page.locator('tr[data-profil="acolyte"] details.corriger-suivi summary').last().click();
    await verifier('Corriger l’état ouvert');
    assert.deepEqual(page.erreurs, []);
    await page.context().close();
  }

  // ---------------------------------------------------------------- Campagne est fixe (lot 8, tests/imperium-campagne-ecran.browser.mjs) ; la Bibliothèque garde le défilement de la page
  {
    const page = await nouvelleFenetre();
    await charger(page);
    assert.ok(await page.evaluate(() => document.body.classList.contains('ecran-fixe')), 'Préparer : page fixe');
    for (const onglet of ['bibliotheque']) {
      await page.locator(`#onglet-${onglet}`).click();
      assert.equal(await page.evaluate(() => document.body.classList.contains('ecran-fixe')), false, `${onglet} garde le défilement de la page`);
    }
    await page.locator('#onglet-preparer').click();
    assert.ok(await page.evaluate(() => document.body.classList.contains('ecran-fixe')));
    await page.context().close();
  }

  console.log('Hauteurs mesurées (case : visible/contenu, en px) :');
  for (const h of hauteurs) console.log('  ' + h);
  assert.deepEqual(defauts, [], `\n${defauts.join('\n')}`);
  console.log('Écran Préparer d’Imperium : CA7 et CA8 verts.');
} finally { await browser.close(); await serveur.close(); }
