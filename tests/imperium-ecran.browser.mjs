// Écran Jouer d'Imperium (docs/specs/refonte-imperium/spec.md) : CA1 (ni la page ni une zone ne défile à 1440 × 800 avec douze combattants, à
// chaque étape d'une rencontre), barre du haut de 52 px, frise de douze portraits qui ne change ni le tour ni une cible, contraste AA de
// l'en-tête et de la frise. Tiré de tmp/mesure-imperium.mjs (mêmes douze combattants, une grenade de plus à l'Acolyte pour l'explosion) et de
// tests/cthulhu-ecran.browser.mjs. Chaque état est produit par le moteur puis chargé par « Charger un fichier » (méthode de
// tests/imperium-attentes.browser.mjs). À lancer sous `timeout 120`.
import assert from 'node:assert/strict';
import { expect } from 'playwright/test';
import { launchBrowser } from './helpers/browser.mjs';
import { blockExternalNetwork, startStaticServer } from './helpers/static-server.mjs';
import { contrastes } from './helpers/contraste.mjs';
import { au } from './helpers/ecran-jeu.mjs';
import { ajouterArme, ajouterProfil } from '../imperium/profils.js';
import { trouverArmeCatalogue } from '../imperium/donnees/catalogue.js';
import { etatDeDepart, FORMAT_FICHIER, VERSION_FICHIER } from '../imperium/seance.js';
import { fournisseurStrict } from '../imperium/saisie-des.js';
import * as R from '../imperium/rencontre.js';

// Zones qui défilent encore dans leur case : la fiche (tableau des participants, lot 4) et le centre et la droite (action, outils, domaines,
// options, zones, journal : lots 4 et 5). À vider au fur et à mesure ; toute autre zone qui défile fait échouer le test.
const DEFILENT_ENCORE = ['acteur', 'centre', 'droite'];
const ZONES = ['frise', 'acteur', 'centre', 'droite', 'bas'];
const PORTEE_CONTRASTE = 'header.entete *, [data-zone="frise"] *';

const contenu = etatDeDepart();
const pj = { kind: 'PJ', camp: 'pj', taille: 'moyenne', vitesse: 'normale', armure: 2, resolution: 2, destinMax: 3 };
// Acolyte, Livre de base p. 334 (tests/imperium-rencontre.browser.mjs), en PJ, avec une grenade pour l'explosion.
const carac = { CC: 30, CT: 30, F: 30, E: 40, Ag: 30, Int: 40, Per: 40, FM: 50, Soc: 40 };
contenu.reserve = ajouterArme(contenu.reserve, trouverArmeCatalogue('grenade-hallucinogene'));
contenu.reserve = ajouterProfil(contenu.reserve, { ...pj, id: 'acolyte', nom: 'Acolyte', carac, armes: ['epee', 'pistolet-laser', 'grenade-hallucinogene'],
  competences: { Mêlée: 50, Tir: 50, Vigilance: 50, Discipline: 60 }, source: 'Livre de base p. 334' });
contenu.reserve = ajouterProfil(contenu.reserve, { ...pj, id: 'psy', nom: 'Psyker', carac: { ...carac, Ag: 35 }, armes: ['pistolet-laser'],
  competences: { Tir: 50, 'Discipline (Psychique)': 50 }, psyker: { assermente: true, seuilWarpBonus: 0, pouvoirs: ['smite'] }, source: 'tests/imperium-attentes' });
const entrees = ['acolyte', 'psy', 'ganger', 'ganger', 'ganger', 'ganger', 'cultiste', 'cultiste', 'executeur', 'chasseur-de-primes', 'chef-de-gang', 'chef-de-culte'];

const des = (d100 = []) => fournisseurStrict({ d100, lancers: [] });
const sansEgalites = r => { for (let i = 0; i < 20 && r.enAttente?.type === 'egalite-init'; i++) r = R.resoudreEgaliteInitiative(r, r.enAttente.a); return r; };
const jusqua = (r, id) => { for (let i = 0; i < 30 && R.acteurCourant(r).id !== id; i++) r = R.passerTour(r, des()); return r; };
const composee = R.composerRencontre(contenu.reserve, entrees);
const egalite = R.commencerRound(composee);
const tourPJ = jusqua(sansEgalites(egalite), 'acolyte');
const act = { id: 'acolyte', cibleId: 'ganger' };
const destin = R.depenserDestin(tourPJ, 'acolyte', 'avantage', {}, des());
let finDeRound = tourPJ;
for (let i = 0; i < 40 && finDeRound.round === tourPJ.round; i++) finDeRound = R.passerTour(finDeRound, des());

// [nom, rencontre, round commencé, retouche de la page]
const ETAPES = [
  ['composee', composee, false],
  ['egalite-init', egalite, true],
  ['tour-pj', tourPJ, true],
  ['melee-inversion', R.attaquerMelee(tourPJ, { ...act, armeId: 'epee', modeDefense: 'aucune', avantages: ['manuel'] }, des([72])), true],
  ['tir-rafale', R.attaquerDistance(tourPJ, { ...act, armeId: 'pistolet-laser', mode: 'rafale', modeDefense: 'aucune' }, des([30, 40, 50])), true,
    async page => (await au(page, '#tir-mode')).selectOption('rafale')],
  ['explosion', R.attaquerZone(tourPJ, { id: 'acolyte', armeId: 'grenade-hallucinogene', zoneId: tourPJ.zones[0].id, esquive: 'aucune' }, des([30])), true],
  ['tactique', R.seMettreACouvert(tourPJ, { id: 'acolyte', couvert: 'leger' }), true],
  ['soins', R.premiersSoins(tourPJ, { id: 'acolyte', cibleId: 'psy', mode: 'soin', competence: 'Discipline' }, des([30])), true],
  ['test-libre', R.testLibre(tourPJ, { id: 'acolyte', competence: 'Vigilance', difficulte: 'intermediaire', avantages: [], desavantages: [], bonusDR: 0, kind: 'test' }, des([30])), true],
  ['test-oppose-egalite', R.testOppose(tourPJ, { idA: 'ganger', competenceA: 'Mêlée', idB: 'ganger-2', competenceB: 'Mêlée' }, des([50, 50])), true],
  ['destin-depense', destin, true],
  ['destin-brule', R.brulerDestin(destin, 'acolyte', 'survie', {}), true],
  ['fin-de-round', sansEgalites(finDeRound), true]
];
assert.equal(R.acteurCourant(tourPJ).id, 'acolyte');
assert.equal(ETAPES.find(e => e[0] === 'test-oppose-egalite')[1].enAttente?.type, 'egalite');
assert.equal(ETAPES.find(e => e[0] === 'melee-inversion')[1].enAttente?.type, 'inversion');

const serveur = await startStaticServer();
const browser = await launchBrowser();
const defauts = [];
const hauteurs = new Map(); // zone -> [hauteur du contenu, hauteur de la case] la plus grande vue
try {
  const context = await browser.newContext({ serviceWorkers: 'block', viewport: { width: 1440, height: 800 } });
  await blockExternalNetwork(context, serveur.port);
  const page = await context.newPage();
  page.setDefaultTimeout(6000);
  const erreurs = [];
  page.on('pageerror', e => erreurs.push(e.message));
  const charger = async (rencontre, nom) => {
    await page.goto(`${serveur.origin}/imperium/`);
    await expect(page.locator('body[data-pret="1"]')).toHaveCount(1);
    const fichier = { jeu: 'imperium', format: FORMAT_FICHIER, formatVersion: VERSION_FICHIER, contenu: { ...contenu, rencontre } };
    await page.locator('#fichier-import').setInputFiles({ name: nom + '.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(fichier)) });
    await expect(page.locator('#message')).toContainText('Sauvegarde chargée');
    await page.locator('#onglet-jouer').click();
  };
  const mesurer = async (etape, { rencontre = true, round = true } = {}) => {
    const trouve = await page.evaluate(({ rencontre, round, zones, tolerees }) => {
      const doc = document.documentElement, out = [], vus = {};
      const visible = el => Boolean(el && el.getClientRects().length);
      if (doc.scrollHeight > innerHeight || doc.scrollWidth > innerWidth) out.push(`page ${doc.scrollWidth}×${doc.scrollHeight} pour ${innerWidth}×${innerHeight}`);
      const entete = document.querySelector('header.entete');
      const hauteur = Math.round(entete.getBoundingClientRect().height);
      if (hauteur !== 52) out.push(`en-tête de ${hauteur} px au lieu de 52`);
      // Chaque commande de la barre du haut : visible, dans la fenêtre, une seule fois dans la page.
      const attendues = [['#round', 1], ['#onglet-preparer', 1], ['#onglet-jouer', 1], ['#onglet-campagne', 1], ['#onglet-bibliotheque', 1], ['#annuler', 1], ['#retablir', 1], ['summary', 1]];
      if (rencontre) attendues.push(['#superiorite-entete', 1], ['[data-action="superiorite-moins"]', 1], ['[data-action="superiorite-plus"]', 1], ['[data-action="terminer-rencontre"]', 1]);
      if (rencontre && round) attendues.push(['#fin-tour', 1]);
      for (const [sel, n] of attendues) {
        const els = sel === 'summary' ? [...entete.querySelectorAll('details.fichiers > summary')] : [...document.querySelectorAll(sel)];
        if (els.length !== n) { out.push(`${sel} : ${els.length} exemplaire(s) dans la page au lieu de ${n}`); continue; }
        const b = els[0].getBoundingClientRect();
        if (!visible(els[0]) || !entete.contains(els[0])) out.push(`${sel} absent de la barre du haut ou caché`);
        else if (b.left < 0 || b.right > innerWidth || b.bottom > 52 + 1) out.push(`${sel} hors de la barre du haut (${Math.round(b.left)}→${Math.round(b.right)}, bas ${Math.round(b.bottom)})`);
      }
      if (!rencontre || !round) for (const sel of rencontre ? ['#fin-tour'] : ['#fin-tour', '[data-action="terminer-rencontre"]', '[data-action="abandonner-rencontre"]']) {
        if (visible(document.querySelector(sel))) out.push(`${sel} visible alors qu'il n'a pas de sens`);
      }
      if (document.querySelector('#fin-tour') && document.querySelector('#fin-tour').textContent.trim() !== 'Passer le tour') out.push('#fin-tour : libellé changé');
      const tourDe = document.querySelector('#tour-de');
      if (rencontre && round && (tourDe.scrollWidth > tourDe.clientWidth || !tourDe.textContent)) out.push(`#tour-de rogné ou vide : « ${tourDe.textContent} » (${tourDe.scrollWidth} pour ${tourDe.clientWidth})`);
      if (!rencontre) return { out, vus };
      for (const nom of zones) {
        const el = document.querySelector(`[data-zone="${nom}"]`);
        if (!el) { out.push(`zone ${nom} absente`); continue; }
        const r = el.getBoundingClientRect();
        if (!visible(el) || r.bottom > innerHeight + 1 || r.right > innerWidth + 1 || r.top < 0) { out.push(`zone ${nom} hors de la fenêtre (${Math.round(r.top)}→${Math.round(r.bottom)}, droite ${Math.round(r.right)})`); continue; }
        if (el.scrollHeight > el.clientHeight + 1 || el.scrollWidth > el.clientWidth + 1) {
          const texte = `${el.scrollWidth}×${el.scrollHeight} pour ${el.clientWidth}×${el.clientHeight}`;
          if (tolerees.includes(nom)) vus[nom] = texte; else out.push(`zone ${nom} défile : ${texte}`);
        }
      }
      // Une case qui coupe ses commandes les rend inaccessibles : aucune ne dépasse à droite (« Engager » compris).
      const droite = document.querySelector('[data-zone="droite"]')?.getBoundingClientRect().right;
      for (const el of document.querySelectorAll('[data-zone="droite"] :is(button, select, input)')) if (visible(el) && el.getBoundingClientRect().right > droite) out.push(`droite : ${el.id || el.dataset.action} coupé`);
      const portraits = [...document.querySelectorAll('[data-zone="frise"] .portrait')];
      const frise = document.querySelector('[data-zone="frise"]')?.getBoundingClientRect();
      if (portraits.length !== 12) out.push(`frise : ${portraits.length} portraits au lieu de 12`);
      else if (portraits.some(p => { const b = p.getBoundingClientRect(); return b.left < frise.left - 1 || b.right > frise.right + 1; })) out.push('frise : un portrait déborde, il faut la faire défiler');
      return { out, vus };
    }, { rencontre, round, zones: ZONES, tolerees: DEFILENT_ENCORE });
    defauts.push(...trouve.out.map(t => `${etape} : ${t}`));
    for (const [zone, texte] of Object.entries(trouve.vus)) {
      const [ancien] = hauteurs.get(zone) ?? [''];
      if (parseInt(texte.split('×')[1]) > (parseInt(ancien.split('×')[1]) || 0)) hauteurs.set(zone, [texte, etape]);
    }
    for (const theme of ['dark', 'light']) defauts.push(...(await contrastes(page, theme, PORTEE_CONTRASTE)).map(t => `${etape} : ${t}`));
    if (process.env.CAPTURES) await page.screenshot({ path: `${process.env.CAPTURES}/${etape}.png` });
  };

  for (const [nom, rencontre, round, retoucher] of ETAPES) {
    await charger(rencontre, nom);
    if (retoucher) await retoucher(page);
    await mesurer(nom, { round });
    if (nom === 'tour-pj' && !(await page.locator('[data-zone="frise"] .portrait').count())) defauts.push('tour-pj : pas de frise, clic sur un portrait non essayé');
    else if (nom === 'tour-pj') {
      // Un clic sur un portrait ne change ni le tour ni aucune liste de cible ; il amène sa ligne en vue et marque le portrait.
      const lire = () => page.evaluate(() => ({ tour: document.querySelector('#tour-de')?.textContent ?? null,
        cibles: ['melee-cible', 'tir-cible', 'soins-cible'].map(id => document.getElementById(id)?.value ?? null) }));
      const avant = await lire();
      const portrait = page.locator('[data-zone="frise"] .portrait[data-voir-fiche="cultiste-2"]');
      await portrait.click();
      assert.deepEqual(await lire(), avant, 'un clic sur la frise ne change ni le tour ni une cible');
      assert.match(avant.tour ?? '', /Acolyte/);
      await expect(portrait).toHaveClass(/consulte/);
      const enVue = await page.evaluate(() => {
        const ligne = document.querySelector('#participants tr[data-participant="cultiste-2"]').getBoundingClientRect();
        const zone = document.querySelector('[data-zone="acteur"]').getBoundingClientRect();
        return ligne.top >= zone.top - 1 && ligne.bottom <= zone.bottom + 1;
      });
      assert.equal(enVue, true, 'la ligne du portrait cliqué est amenée en vue dans sa zone');
      await mesurer('tour-pj-apres-clic');
      // Un re-rendu (ici Supériorité +1, commande de la barre du haut) garde la position de défilement de chaque zone.
      await page.evaluate(() => { document.querySelector('[data-zone="acteur"]').scrollTop = 400; document.querySelector('[data-zone="centre"]').scrollTop = 150; });
      await page.locator('[data-action="superiorite-plus"]').click();
      await expect(page.locator('#superiorite-entete')).toHaveText('Supériorité : 1');
      assert.deepEqual(await page.evaluate(() => ['acteur', 'centre'].map(z => document.querySelector(`[data-zone="${z}"]`).scrollTop)), [400, 150], 'défilement des zones gardé au re-rendu');
      await page.locator('[data-action="superiorite-moins"]').click();
      await expect(page.locator('#superiorite-entete')).toHaveText('Supériorité : 0');
    }
    // Pendant une décision en attente, les commandes de tour (sorties du panneau) sont désactivées, comme l'étaient celles du panneau.
    if (nom === 'melee-inversion' || nom === 'egalite-init') {
      for (const sel of ['#fin-tour', '#terminer-rencontre', '[data-action="superiorite-plus"]', '[data-action="superiorite-moins"]']) {
        if (await page.locator(sel).isVisible()) await expect(page.locator(sel), `${nom} : ${sel}`).toBeDisabled();
      }
    }
  }

  // Terminer la rencontre, depuis la barre du haut.
  await charger(tourPJ, 'terminer');
  if (!(await page.locator('#terminer-rencontre').count())) defauts.push('terminer : pas de #terminer-rencontre dans la barre du haut');
  else {
    await page.locator('#terminer-rencontre').click();
    const confirmer = page.locator('#terminer-rencontre:not([hidden])');
    if (await confirmer.count() && /^Confirmer/.test(await confirmer.textContent())) await confirmer.click();
    await expect(page.locator('#round')).toHaveText('Aucune rencontre');
    await mesurer('terminer', { rencontre: false });
  }

  // Le premier clic demande confirmation quand un psyker garde de la Charge Warp : la barre du haut reste entière, le détail est dans le message.
  await charger({ ...tourPJ, participants: tourPJ.participants.map(p => p.id === 'psy' ? { ...p, chargeWarp: 3 } : p) }, 'confirmation');
  await page.locator('#terminer-rencontre').click();
  await expect(page.locator('#terminer-rencontre')).toHaveText('Confirmer la fin');
  await expect(page.locator('#message')).toContainText('Psyker : Charge Warp 3');
  await mesurer('confirmation');

  // À 390 px de large : rien ne dépasse en largeur, les commandes restent accessibles (la page défile en hauteur).
  await page.setViewportSize({ width: 390, height: 800 });
  await charger(tourPJ, 'etroit');
  const etroit = await page.evaluate(async () => {
    const out = [], doc = document.documentElement;
    if (doc.scrollWidth > innerWidth) out.push(`page ${doc.scrollWidth} px pour ${innerWidth}`);
    for (const sel of ['#fin-tour', '#terminer-rencontre', '[data-action="superiorite-plus"]', '#annuler', '#onglet-campagne', 'details.fichiers > summary', '#attaquer', '#journal']) {
      const el = document.querySelector(sel);
      if (!el || !el.getClientRects().length) { out.push(`${sel} introuvable ou caché`); continue; }
      el.scrollIntoView({ block: 'center' });
      const b = el.getBoundingClientRect();
      if (b.left < 0 || b.right > innerWidth + 1) out.push(`${sel} déborde (${Math.round(b.left)}→${Math.round(b.right)})`);
    }
    for (const el of document.querySelectorAll('[data-zone], header.entete, #panneau-jouer')) if (el.scrollWidth > el.clientWidth + 1 && getComputedStyle(el).overflowX === 'visible') out.push(`${el.dataset.zone ?? el.localName} déborde en largeur`);
    return out;
  });
  defauts.push(...etroit.map(t => `390 px : ${t}`));
  await page.locator('details.fichiers > summary').click();
  await expect(page.locator('#abandonner-rencontre')).toBeVisible();

  assert.deepEqual(erreurs, []);
  console.log('Zones qui défilent encore (tolérées, à vider aux lots 4 et 5) :');
  for (const [zone, [texte, etape]] of hauteurs) console.log(`  ${zone} : ${texte} (au plus, à l'étape ${etape})`);
  assert.deepEqual(defauts, [], defauts.join('\n'));
  console.log('Écran Jouer d\'Imperium : CA1 (charpente), barre du haut et frise verts à douze combattants.');
} finally {
  await browser.close();
  await serveur.close();
}
