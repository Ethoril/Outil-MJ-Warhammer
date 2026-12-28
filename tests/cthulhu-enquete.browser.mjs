// Lot 08 — passer par les deux raccourcis d'enquête et reprendre au round 0.
// Sous timeout 120. Le combat détaillé reste dans cthulhu-rencontre.browser.mjs.
import assert from 'node:assert/strict';
import { expect } from 'playwright/test';
import { MAP_LINK_CHANNEL, MAP_LINK_VERSION } from '../js/core/map-link-protocol.js';
import { au, cibler, fiche as ouvrirFiche } from './helpers/ecran-jeu.mjs';
import { launchBrowser } from './helpers/browser.mjs';
import { CONNEXION_REQUISE_FACTICE, SYNC_COMPTE_FACTICE } from './helpers/compte-connecte.mjs';
import { blockExternalNetwork, startStaticServer } from './helpers/static-server.mjs';

const pret = page => expect(page.locator('body[data-pret="1"]')).toHaveCount(1);
const bouton = (page, name) => page.getByRole('button', { name, exact: true });
const journal = page => page.locator('#journal li').allTextContents();
const jouer = page => page.locator('#panneau-jouer [data-action="enquete"]');
const preparer = page => page.locator('#panneau-preparer [data-action="enquete"]');
const fiche = page => page.locator('[data-profil="jeanne"]');
const ligne = page => page.locator('#participants .fiche', { hasText: 'Jeanne' });

async function verifierEnquete(page) {
  await expect(page.locator('#round')).toHaveText('Scène d’enquête');
  await expect(page.locator('.portrait[aria-current], #fin-tour:not([hidden]), #tirer, #attaquer')).toHaveCount(0);
  await expect(await au(page, '#libre-lancer')).toBeVisible();
  await expect(await au(page, '#jet-san')).toBeVisible();
  await expect(await au(page, '#oppose-lancer')).toBeVisible();
}

async function enqueteSeule(page) {
  await (await au(page, '#onglet-jouer')).click();
  await expect(jouer(page)).toBeDisabled();
  await bouton(page, 'Créer un investigateur').click();
  const form = page.locator('#form-profil');
  await form.locator('[name=nom]').fill('Jeanne');
  const carac = { FOR: 80, CON: 60, TAI: 55, DEX: 50, APP: 55, INT: 60, POU: 60, EDU: 55 };
  for (const [nom, valeur] of Object.entries(carac)) await form.locator(`[name="carac-${nom}"]`).fill(String(valeur));
  await form.locator('[name=chance]').fill('35');
  await form.locator('[name=competences]').fill('Bibliothèque 60');
  await form.locator('[name=armeTir]').selectOption('revolver-32');
  await form.locator('[name=armeFeuPrete]').check();
  await bouton(form, 'Créer le profil').click();
  await expect(preparer(page)).toBeDisabled();
  await (await au(page, '#onglet-jouer')).click();
  await expect(jouer(page)).toBeDisabled();
  await (await au(page, '[data-enquete-pj="jeanne"]')).check();
  await jouer(page).click();
  await verifierEnquete(page);
  await expect(page.locator('#participants .fiche')).toHaveCount(1);
  await (await au(page, '#onglet-preparer')).click();
  await expect(preparer(page)).toBeDisabled();
  await expect(page.locator('#composer')).toBeDisabled();
  await expect(bouton(page, 'Nouvelle journée')).toBeDisabled();
  await (await au(page, '#onglet-jouer')).click();

  // Aucun jet de l'outil à l'ouverture ni sur une case vide.
  await (await au(page, '#libre-competence')).selectOption('Bibliothèque');
  const lancer = page.locator('#libre-lancer');
  await lancer.click();
  await expect(page.locator('#libre-d100')).toHaveAttribute('aria-invalid', 'true');
  assert.deepEqual(await journal(page), []);
  const tester = async jet => {
    await (await au(page, '#libre-d100')).fill(String(jet));
    await lancer.click();
  };
  await tester(32);
  await expect(page.locator('#libre-resultat')).toContainText('32 / 60');
  await expect(page.locator('#journal')).toContainText('Bibliothèque 60 % : 32 → Réussite ordinaire');
  await tester(63);
  await expect(page.locator('#action .avis')).toContainText('redoubler le test ou dépenser 3 points de Chance');
  await (await au(page, '#chance-libre')).click();
  await expect(page.locator('#libre-resultat')).toContainText('Chance dépensée');
  await expect(ligne(page).locator('.jauge', { hasText: 'Chance' }).locator('b')).toHaveText('32');
  await expect(page.locator('#redoubler')).toBeDisabled();
  await tester(65);
  await (await au(page, '#redoubler-d100')).fill('64');
  await (await au(page, '#redoubler')).click();
  await expect(page.locator('#chance-libre')).toBeDisabled();
  await expect(page.locator('.outils')).toContainText('Chance interdite sur un test redoublé.');
  await expect(page.locator('#journal')).toContainText('Test redoublé — Jeanne — Bibliothèque 60 % : 64 → Échec');

  await (await au(page, '#san-d100')).fill('80');
  await (await au(page, '#san-perte')).fill('5');
  await (await au(page, '#san-int-d100')).fill('20');
  await (await au(page, '#jet-san')).click();
  await expect(page.locator('#journal')).toContainText('5 perdus aujourd’hui');
  await verifierEnquete(page);
  await bouton(page, 'Terminer la scène').click();
  await expect(page.locator('#round')).toHaveText('Aucune rencontre');
  await (await au(page, '#onglet-preparer')).click();
  await expect(fiche(page)).toContainText('PV 11/11 · PM 12/12 · SAN 55 · Chance 32 · folie temporaire');
}

// L'interlocuteur est une carte simulée. Contrôle du contrat d'envoi, sans modifier une vraie carte.
async function verifierCarte(page, tour) {
  const { pions, tourRecu } = await page.evaluate(({ canal, v }) => new Promise((resolve, reject) => {
    const carte = new BroadcastChannel(canal);
    const delai = setTimeout(() => { carte.close(); reject(new Error('Aucune réponse de la liaison carte')); }, 5000);
    let pions;
    carte.onmessage = ({ data }) => {
      if (data.type === 'mj.snapshot') pions = data.payload.tokens;
      if (pions && data.type === 'mj.turn') {
        clearTimeout(delai);
        carte.close();
        resolve({ pions, tourRecu: data.payload });
      }
    };
    carte.postMessage({ v, from: 'map', type: 'map.hello', payload: { sessionId: 'enquete' } });
  }), { canal: MAP_LINK_CHANNEL, v: MAP_LINK_VERSION });
  assert.deepEqual(tourRecu, tour);
  assert.deepEqual(pions.map(p => p.ref).sort(), ['p:goule', 'pj:jeanne']);
  for (const p of pions) {
    assert.equal(p.speedCells, null, 'la portée reste manuelle');
    assert.equal(p.runCells, null, 'la course reste manuelle');
  }
}

async function enquetePuisCombat(page) {
  await (await au(page, '[data-compo="jeanne"]')).check();
  await (await au(page, '[data-compo="goule"]')).fill('1');
  await (await au(page, '[data-cachee="goule"]')).check();
  await preparer(page).click();
  await verifierEnquete(page);
  await expect(page.locator('#libre-qui')).toHaveValue('jeanne');
  await expect(page.locator('#participants .fiche.cachee')).toContainText('Goule');
  await expect(page.locator('#journal li')).toHaveCount(0);
  await (await au(page, '[data-reveler-san="jeanne"]')).fill('80');
  await (await au(page, '[data-reveler-perte="jeanne"]')).fill('3');
  await (await au(page, '#reveler')).click();
  await expect(page.locator('#journal')).toContainText('Apparition : Goule');
  await expect(page.locator('#journal')).toContainText('3 SAN (55 → 52 ; 8 perdus aujourd’hui');
  await expect(page.locator('#participants .fiche.cachee')).toHaveCount(0);

  // L'égalité suspend le passage au combat. Le choix reste à faire lors de la reprise.
  await (await au(page, '#oppose-a')).selectOption('jeanne');
  await (await au(page, '#oppose-b')).selectOption('goule');
  for (const camp of ['a', 'b']) {
    await page.locator(`#oppose-${camp}-comp`).selectOption('FOR');
    await page.locator(`#oppose-${camp}-d100`).fill('60');
  }
  await (await au(page, '#oppose-lancer')).click();
  await expect(page.locator('#action .egalite')).toContainText('Égalité parfaite');
  await expect(page.locator('#commencer')).toHaveCount(0);
  await expect(bouton(page, 'Terminer la scène')).toBeDisabled();
  const avant = await journal(page);
  await verifierCarte(page, { ref: null });
  // Le statut « Sauvegardé » peut dater du jet précédent. Attendre la décision écrite en base.
  await expect.poll(() => page.evaluate(async () => {
    const { createPersistence } = await import('/js/core/persistence.js');
    const { JEU } = await import('/cthulhu/app.js');
    const copie = createPersistence({ dbName: JEU.base, contextId: 'local' });
    try { return (await copie.readState())?.rencontre?.enAttente?.type; }
    finally { copie.close(); }
  })).toBe('egalite');
  await page.context().setOffline(true);
  const reponse = await page.reload();
  assert.ok(reponse.fromServiceWorker(), 'reprise depuis le service worker');
  await pret(page);
  await verifierEnquete(page);
  assert.deepEqual(await journal(page), avant);
  await expect(await au(page, '#action .egalite')).toBeVisible();
  await expect(page.locator('#commencer')).toHaveCount(0);
  await (await au(page, '#annuler')).click();
  await expect(page.locator('#commencer')).toBeEnabled();
  await expect(page.locator('#journal')).not.toContainText('Test opposé');
  await (await au(page, '#retablir')).click();
  assert.deepEqual(await journal(page), avant);
  await bouton(page, 'Match nul').click();
  const enquete = await journal(page);
  assert.match(enquete.at(-1), /match nul/);
  await (await au(page, '#commencer')).click();
  await expect(page.locator('#round')).toHaveText('Round 1');
  await expect(page.locator('#action h3')).toContainText('Au tour de Jeanne');
  await expect(ligne(page)).toContainText('DEX du round 100');
  await expect(ligne(page).locator('.jauge', { hasText: 'SAN' }).locator('b')).toHaveText('52');
  await expect(ligne(page).locator('.badge.folie')).toHaveText('temporaire');
  assert.deepEqual(await journal(page), [...enquete, 'R1 Round 1 — ordre : Jeanne (100), Goule (65)']);
  await verifierCarte(page, { ref: 'pj:jeanne', round: 1, order: ['pj:jeanne', 'p:goule'] });
  await bouton(page, 'Terminer la rencontre').click();
  await (await au(page, '#onglet-preparer')).click();
  await expect(fiche(page)).toContainText('PV 11/11 · PM 12/12 · SAN 52 · Chance 32 · folie temporaire');
}

async function nouvelleJournee(page) {
  await bouton(page, 'Nouvelle journée').click();
  await (await au(page, '[data-compo="jeanne"]')).check();
  await (await au(page, '#composer')).click(); // la composition ordinaire reste accessible
  await (await au(page, '#san-d100')).fill('20');
  await (await au(page, '#jet-san')).click();
  await expect(page.locator('#journal')).toContainText(/1 SAN \(52 → 51 ; 1 perdu/);
  await (await au(page, '#abandonner-rencontre')).click();
  await bouton(page, 'Confirmer : rien n’est reporté').click();
  await expect(fiche(page)).toContainText('PV 11/11 · PM 12/12 · SAN 52 · Chance 32');
}

// Export v1 de creerSeance().exporter() à 581e0ed (Luc fictif, test échoué en attente de décision).
const ancienFichier = {
  format: 'outil-mj-sauvegarde', formatVersion: 1, jeu: 'cthulhu', nomJeu: 'L’Appel de Cthulhu',
  exporteLe: '2026-12-12T00:00:00.000Z',
  contenu: {
    reserve: { version: 1, profils: [{
      id: 'luc', nom: 'Luc', kind: 'PJ', camp: 'pj', image: null,
      carac: { FOR: 50, CON: 50, TAI: 50, DEX: 55, APP: 50, INT: 50, POU: 50, EDU: 50 },
      chance: 36, competences: { Bibliothèque: 60 }, armeMelee: null, armeTir: null, armeFeuPrete: false,
      attaquesParRound: 1, armure: 0, reductionFeu: null, coutSan: null, cachee: false, mvt: null, notes: '', suivi: null
    }], armes: {} },
    rencontre: {
      version: 1, round: 0, ordre: [], indexTour: 0, enAttente: null,
      dernierTest: { id: 'luc', competence: 'Bibliothèque', valeur: 60, difficulte: 'ordinaire', net: 0, jet: 68,
        candidats: [68], niveau: 1, reussi: false, redouble: false, chanceDepensee: false, typeTest: 'competence' },
      dernierOppose: null, journal: [{ round: 0, texte: 'Luc — Bibliothèque 60 % : 68 → Échec', type: 'info' }],
      participants: [{
        id: 'luc', nom: 'Luc', kind: 'PJ', camp: 'pj', image: null,
        carac: { FOR: 50, CON: 50, TAI: 50, DEX: 55, APP: 50, INT: 50, POU: 50, EDU: 50 },
        chance: 36, competences: { Bibliothèque: 60 }, armeMelee: null, armeTir: null, armeFeuPrete: false,
        attaquesParRound: 1, armure: 0, reductionFeu: null, coutSan: null, cachee: false, mvt: 8, notes: '',
        profilId: 'luc', pv: 10, pvMax: 10, blessureGrave: false, etat: 'actif', impact: '0', carrure: 0,
        defensesRound: 0, attaquesRound: 0, munitions: 0, san: 50,
        journeeSan: { sanDebut: 50, perteJour: 0, persistanteDeclenchee: false }, folie: null, aVu: {}
      }], armes: {}
    }
  }
};

async function ancienneSauvegarde(page) {
  await page.locator('#fichier-import').setInputFiles({
    name: 'enquete-v1.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(ancienFichier))
  });
  await expect(page.locator('#message')).toContainText('Sauvegarde chargée');
  await (await au(page, '#onglet-jouer')).click();
  await verifierEnquete(page);
  assert.deepEqual(await journal(page), ['Luc — Bibliothèque 60 % : 68 → Échec']);
  await bouton(page, 'Dépenser 8 Chance').click();
  await expect(page.locator('#journal')).toContainText('Chance 28');
}

// Le compte est également fictif lors de la mise en cache des modules par le service worker.
const serveur = await startStaticServer({ pages: {
  '/js/core/connexion-requise.js': { type: 'text/javascript', body: CONNEXION_REQUISE_FACTICE },
  '/js/core/sync.js': { type: 'text/javascript', body: SYNC_COMPTE_FACTICE }
} });
let navigateur;
try {
  navigateur = await launchBrowser();
  const context = await navigateur.newContext({ serviceWorkers: 'allow' });
  await blockExternalNetwork(context, serveur.origin);
  const page = await context.newPage();
  const erreurs = [];
  page.on('pageerror', e => erreurs.push(e.message));
  page.on('console', m => { if (m.type() === 'error') erreurs.push(m.text()); });
  await page.goto(serveur.origin + '/cthulhu/');
  await pret(page);
  // L'application n'enregistre pas automatiquement le service worker sur localhost.
  await page.evaluate(async () => { await navigator.serviceWorker.register('/sw.js'); });
  await page.waitForFunction(() => navigator.serviceWorker.controller !== null);
  await enqueteSeule(page);
  await enquetePuisCombat(page);
  await nouvelleJournee(page);
  await ancienneSauvegarde(page);
  assert.deepEqual(erreurs, []);
  console.log('PASS — enquêtes Cthulhu, reprise hors ligne, passage au combat, nouvelle journée et fichier v1.');
} finally {
  await navigateur?.close();
  await serveur.close();
}
