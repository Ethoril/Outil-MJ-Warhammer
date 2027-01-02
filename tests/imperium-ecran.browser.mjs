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
import { ciblesDomaines } from '../imperium/ui-domaines.js';
import { ajouterArme, ajouterProfil } from '../imperium/profils.js';
import { trouverArmeCatalogue } from '../imperium/donnees/catalogue.js';
import { etatDeDepart, FORMAT_FICHIER, VERSION_FICHIER } from '../imperium/seance.js';
import { fournisseurStrict } from '../imperium/saisie-des.js';
import * as R from '../imperium/rencontre.js';

// Zones qui défilent encore dans leur case : le centre (l'action y est en blocs depuis le lot 4, mais le bloc provisoire « Domaines » et
// « À décider » défilent jusqu'au lot 5 : `mesurerBlocs` exige, carte par carte, qu'aucun autre bloc ne défile) et la droite (options, zones,
// journal : lot 5). À vider au fur et à mesure ; toute autre zone qui défile fait échouer le test.
const DEFILENT_ENCORE = ['centre', 'droite'];
const ZONES = ['frise', 'acteur', 'centre', 'droite', 'bas'];
const PORTEE_CONTRASTE = 'header.entete *, [data-zone="frise"] *, [data-zone="bas"] *, [data-zone="centre"] .cartouche, [data-zone="centre"] .cartouche *, .fiche:not([hidden]) *, .fiche-cible *';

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
  const context = await browser.newContext({ serviceWorkers: 'block', viewport: { width: Number(process.env.LARGEUR ?? 1440), height: Number(process.env.HAUTEUR ?? 800) } });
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
      // Une seule fiche montrée, et rien n'y est coupé : chaque commande visible tient dans la zone de la fiche.
      const fichesVues = [...document.querySelectorAll('#participants tr[data-participant]:not([hidden])')];
      if (fichesVues.length !== 1) out.push(`${fichesVues.length} fiches visibles au lieu d'une`);
      if (document.querySelectorAll('#participants tr[data-participant]:not([data-fiche])').length) out.push('une ligne du tableau n\'est pas une fiche (data-fiche)');
      const zoneFiche = document.querySelector('[data-zone="acteur"]').getBoundingClientRect();
      for (const el of document.querySelectorAll('[data-zone="acteur"] :is(button, select, input, summary)')) {
        if (!visible(el)) continue;
        const b = el.getBoundingClientRect();
        if (b.left < zoneFiche.left - 1 || b.right > zoneFiche.right + 1 || b.top < zoneFiche.top - 1 || b.bottom > zoneFiche.bottom + 1) out.push(`fiche : ${el.id || el.dataset.action || el.localName} coupé ou hors de la zone`);
      }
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

  // Chaque carte de la barre d'actions : le bloc montré est seul visible, tient dans le centre sans défiler (exception : « Domaines », bloc
  // provisoire du lot 4) et rien n'y est coupé : ni les cadres, ni une commande visible ne dépassent la zone (un `overflow: hidden` ne doit
  // rien masquer). L'état de départ (aucune carte cliquée) est mesuré aussi : pendant une décision, aucun bloc n'est montré.
  const mesurerBlocs = async etape => {
    const cartes = await page.locator('[data-zone="bas"] [data-choisir-bloc]').evaluateAll(els => els.map(e => e.dataset.choisirBloc));
    if (!cartes.length) defauts.push(`${etape} : aucune carte dans la barre d'actions`);
    for (const carte of [null, ...cartes]) {
      if (carte) await page.locator(`[data-zone="bas"] [data-choisir-bloc="${carte}"]`).click();
      const trouve = await page.evaluate(carte => {
        const out = [], visible = el => Boolean(el.getClientRects().length);
        const montres = [...new Set([...document.querySelectorAll('[data-bloc]')].filter(e => !e.hidden).map(e => e.dataset.bloc))];
        if (carte && (montres.length !== 1 || montres[0] !== carte)) out.push(`blocs montrés : [${montres}] au lieu de [${carte}]`);
        if (!carte && montres.length > 1) out.push(`blocs montrés au départ : [${montres}]`);
        const pressee = [...document.querySelectorAll('[data-zone="bas"] [data-choisir-bloc][aria-pressed="true"]')].map(b => b.dataset.choisirBloc);
        if (carte && (pressee.length !== 1 || pressee[0] !== carte)) out.push(`cartes marquées : [${pressee}]`);
        const zone = document.querySelector('[data-zone="centre"]'), z = zone.getBoundingClientRect();
        const domaines = montres.includes('domaines');
        if (!domaines) {
          if (zone.scrollHeight > zone.clientHeight + 1 || zone.scrollWidth > zone.clientWidth + 1) out.push(`centre défile : ${zone.scrollWidth}×${zone.scrollHeight} pour ${zone.clientWidth}×${zone.clientHeight}`);
          for (const c of zone.querySelectorAll('.cadre, [data-bloc]:not([hidden])')) {
            if (visible(c) && (c.scrollHeight > c.clientHeight + 1 || c.scrollWidth > c.clientWidth + 1)) out.push(`cadre ${c.className || c.dataset.bloc} coupé : ${c.scrollWidth}×${c.scrollHeight} pour ${c.clientWidth}×${c.clientHeight}`);
          }
          for (const el of zone.querySelectorAll('button, select, input:not([type=hidden]), textarea, summary')) {
            if (!visible(el)) continue;
            const b = el.getBoundingClientRect();
            if (b.left < z.left - 1 || b.right > z.right + 1 || b.top < z.top - 1 || b.bottom > z.bottom + 1) out.push(`${el.id || el.dataset.action || el.localName} hors du centre (${Math.round(b.top)}→${Math.round(b.bottom)} pour ${Math.round(z.top)}→${Math.round(z.bottom)}, ${Math.round(b.left)}→${Math.round(b.right)})`);
          }
        }
        const doc = document.documentElement;
        if (doc.scrollHeight > innerHeight || doc.scrollWidth > innerWidth) out.push(`page ${doc.scrollWidth}×${doc.scrollHeight}`);
        return out;
      }, carte);
      defauts.push(...trouve.map(t => `${etape} / ${carte ?? 'départ'} : ${t}`));
      if (process.env.CAPTURES && carte) await page.screenshot({ path: `${process.env.CAPTURES}/${etape}-${carte}.png` });
    }
  };
  // Chaque fiche depuis la frise : une seule visible, la bonne, qui tient dans sa zone sans rien couper.
  const mesurerFiches = async etape => {
    const ids = await page.locator('[data-zone="frise"] .portrait').evaluateAll(els => els.map(e => e.dataset.voirFiche));
    if (ids.length !== 12) defauts.push(`${etape} : ${ids.length} portraits au lieu de 12`);
    for (const id of ids) {
      await page.locator(`[data-zone="frise"] .portrait[data-voir-fiche="${id}"]`).click();
      const trouve = await page.evaluate(id => {
        const out = [], visible = el => Boolean(el.getClientRects().length);
        const vues = [...document.querySelectorAll('.fiche:not([hidden])')].map(f => f.dataset.fiche);
        if (vues.length !== 1 || vues[0] !== id) out.push(`fiches visibles [${vues}] au lieu de [${id}]`);
        const zone = document.querySelector('[data-zone="acteur"]'), z = zone.getBoundingClientRect();
        if (zone.scrollHeight > zone.clientHeight + 1 || zone.scrollWidth > zone.clientWidth + 1) out.push(`fiche défile : ${zone.scrollWidth}×${zone.scrollHeight} pour ${zone.clientWidth}×${zone.clientHeight}`);
        for (const el of zone.querySelectorAll('.fiche:not([hidden]) :is(button, select, input, summary)')) {
          if (!visible(el)) continue;
          const b = el.getBoundingClientRect();
          if (b.left < z.left - 1 || b.right > z.right + 1 || b.top < z.top - 1 || b.bottom > z.bottom + 1) out.push(`${el.id || el.dataset.action || el.localName} coupé (${Math.round(b.top)}→${Math.round(b.bottom)} pour ${Math.round(z.top)}→${Math.round(z.bottom)})`);
        }
        const sansIntitule = [...document.querySelectorAll('.fiche:not([hidden]) > td')].filter(td => !td.dataset.libelle).length;
        if (sansIntitule) out.push(`${sansIntitule} case(s) sans intitulé (data-libelle)`);
        return { out, hauteur: Math.round(document.querySelector('.fiche:not([hidden])').getBoundingClientRect().height), place: zone.clientHeight };
      }, id);
      defauts.push(...trouve.out.map(t => `${etape} / fiche ${id} : ${t}`));
      if (trouve.hauteur > (fiches.get(id)?.hauteur ?? 0)) fiches.set(id, { hauteur: trouve.hauteur, place: trouve.place });
    }
  };
  const fiches = new Map(); // id -> plus grande hauteur de fiche vue

  for (const [nom, rencontre, round, retoucher] of ETAPES) {
    await charger(rencontre, nom);
    if (retoucher) await retoucher(page);
    await mesurer(nom, { round });
    await mesurerBlocs(nom);
    if (nom === 'tour-pj' && !(await page.locator('[data-zone="frise"] .portrait').count())) defauts.push('tour-pj : pas de frise, clic sur un portrait non essayé');
    else if (nom === 'tour-pj') {
      assert.equal(await page.locator('.fiche:not([hidden])').getAttribute('data-fiche'), 'acolyte', 'par défaut, la fiche de l\'acteur courant');
      await mesurerFiches(nom);
      await page.locator('[data-zone="frise"] .portrait[data-voir-fiche="acolyte"]').click();
      // Un clic sur un portrait ne change ni le tour ni aucune liste de cible ; il montre la fiche et marque le portrait.
      const lire = () => page.evaluate(() => ({ tour: document.querySelector('#tour-de')?.textContent ?? null,
        cibles: ['melee-cible', 'tir-cible', 'soins-cible'].map(id => document.getElementById(id)?.value ?? null),
        marquee: document.querySelector('[data-choisir-cible][aria-pressed="true"]')?.dataset.choisirCible ?? null }));
      const avant = await lire();
      const portrait = page.locator('[data-zone="frise"] .portrait[data-voir-fiche="cultiste-2"]');
      await portrait.click();
      assert.deepEqual(await lire(), avant, 'un clic sur la frise ne change ni le tour, ni une cible, ni le cartouche marqué');
      assert.match(avant.tour ?? '', /Acolyte/);
      await expect(portrait).toHaveClass(/consulte/);
      assert.equal(await page.locator('.fiche:not([hidden])').getAttribute('data-fiche'), 'cultiste-2');
      await expect(page.locator('.fiche:not([hidden]) #zone-p-cultiste-2')).toBeVisible();
      await mesurer('tour-pj-apres-clic');
      // Un re-rendu du même tour (ici Supériorité +1, commande de la barre du haut) garde la fiche consultée, le bloc montré et la position
      // de défilement de la droite.
      await page.locator('[data-zone="bas"] [data-choisir-bloc="tactique"]').click();
      await page.evaluate(() => { document.querySelector('[data-zone="droite"]').scrollTop = 150; });
      const defile = await page.evaluate(() => document.querySelector('[data-zone="droite"]').scrollTop);
      await page.locator('[data-action="superiorite-plus"]').click();
      await expect(page.locator('#superiorite-entete')).toHaveText('Supériorité : 1');
      assert.equal(await page.evaluate(() => document.querySelector('[data-zone="droite"]').scrollTop), defile, 'défilement de la droite gardé au re-rendu');
      assert.equal(await page.locator('.fiche:not([hidden])').getAttribute('data-fiche'), 'cultiste-2', 'la fiche consultée survit à un re-rendu du même tour');
      assert.deepEqual(await page.evaluate(() => [...new Set([...document.querySelectorAll('[data-bloc]')].filter(e => !e.hidden).map(e => e.dataset.bloc))]), ['tactique'], 'le bloc survit à un re-rendu du même tour');
      await page.locator('[data-action="superiorite-moins"]').click();
      await expect(page.locator('#superiorite-entete')).toHaveText('Supériorité : 0');
      await page.locator('[data-zone="bas"] [data-choisir-bloc="melee"]').click();
    }
    // Pendant une décision en attente, les commandes de tour (sorties du panneau) sont désactivées, comme l'étaient celles du panneau.
    if (nom === 'melee-inversion' || nom === 'egalite-init') {
      for (const sel of ['#fin-tour', '#terminer-rencontre', '[data-action="superiorite-plus"]', '[data-action="superiorite-moins"]']) {
        if (await page.locator(sel).isVisible()) await expect(page.locator(sel), `${nom} : ${sel}`).toBeDisabled();
      }
    }
  }

  // CA2 : un clic sur un cartouche fixe la cible de #melee-cible, #tir-cible, #soins-cible et des listes de `ciblesDomaines` qui proposent ce
  // participant ; une liste qui ne le propose pas garde sa valeur ; rien n'est déclenché deux fois.
  const LISTES = [...new Set(['melee-cible', 'tir-cible', 'soins-cible', ...ciblesDomaines])];
  const lireListes = () => page.evaluate(ids => Object.fromEntries(ids.map(id => document.getElementById(id)).filter(Boolean).map(el => [el.id, { valeur: el.value, options: [...el.options].map(o => o.value) }])), LISTES);
  const lireCible = () => page.evaluate(() => ({ marquees: [...document.querySelectorAll('[data-choisir-cible][aria-pressed="true"]')].map(b => b.dataset.choisirCible),
    fiche: [...document.querySelectorAll('[data-fiche-cible]:not([hidden])')].map(f => f.dataset.ficheCible) }));
  await charger(tourPJ, 'cible');
  await page.evaluate(() => {
    window.__changes = {};
    document.addEventListener('change', e => { if (e.target.id) window.__changes[e.target.id] = (window.__changes[e.target.id] ?? 0) + 1; }, true);
  });
  const changes = () => page.evaluate(() => { const c = window.__changes; window.__changes = {}; return c; });
  const cliquerCartouche = async id => { await changes(); await page.locator(`[data-zone="centre"] .cartouche[data-choisir-cible="${id}"]`).click(); return changes(); };
  const attendu = (avant, id) => Object.fromEntries(Object.entries(avant).map(([l, v]) => [l, v.options.includes(id) ? id : v.valeur]));
  const valeurs = async () => Object.fromEntries(Object.entries(await lireListes()).map(([l, v]) => [l, v.valeur]));
  for (const id of ['cultiste-2', 'psy', 'ganger-3']) {
    const avant = await lireListes();
    const compte = await cliquerCartouche(id);
    assert.deepEqual(await valeurs(), attendu(avant, id), `cartouche ${id} : chaque liste qui le propose le prend, les autres gardent leur valeur`);
    // Le bloc montré est la mêlée : un allié n'y est pas proposé, l'écran continue de montrer la cible que la mêlée frapperait.
    const visee = (await valeurs())['melee-cible'];
    assert.deepEqual(await lireCible(), { marquees: [visee], fiche: [visee] }, `cartouche ${id} : le cartouche marqué et la fiche disent la cible du bloc montré`);
    await page.locator('[data-zone="bas"] [data-choisir-bloc="soins"]').click();
    assert.deepEqual(await lireCible(), { marquees: [id], fiche: [id] }, `cartouche ${id} : les soins montrent leur propre cible`);
    await page.locator('[data-zone="bas"] [data-choisir-bloc="melee"]').click();
    for (const [liste, n] of Object.entries(compte)) assert.ok(n <= 1 && avant[liste]?.valeur !== id && avant[liste]?.options.includes(id), `cartouche ${id} : ${liste} déclenché ${n} fois`);
    for (const [liste, v] of Object.entries(avant)) if (v.valeur !== id && v.options.includes(id)) assert.equal(compte[liste], 1, `cartouche ${id} : ${liste} change une fois`);
  }
  assert.equal((await lireListes())['melee-cible'].valeur, 'ganger-3');
  // Se soigner soi-même : la cible des soins est l'acteur, sa fiche est montrée et un re-rendu du même tour ne la remplace pas.
  await (await au(page, '#soins-cible')).selectOption('acolyte');
  assert.deepEqual(await lireCible(), { marquees: [], fiche: ['acolyte'] }, 'soins de l\'acteur : sa fiche de cible');
  await page.locator('[data-action="superiorite-plus"]').click();
  await expect(page.locator('#superiorite-entete')).toHaveText('Supériorité : 1');
  assert.equal((await valeurs())['soins-cible'], 'acolyte', 'les soins gardent l\'acteur après un re-rendu');
  assert.deepEqual(await lireCible(), { marquees: [], fiche: ['acolyte'] });
  // Changer une liste à la main : cartouche et fiche suivent, les autres listes qui proposent la cible aussi, chacune une seule fois.
  await changes();
  await (await au(page, '#melee-cible')).selectOption('chasseur-de-primes');
  const compte = await changes();
  assert.deepEqual(await lireCible(), { marquees: ['chasseur-de-primes'], fiche: ['chasseur-de-primes'] }, 'une liste changée à la main met à jour cartouche et fiche de la cible');
  assert.equal((await lireListes())['tir-cible'].valeur, 'chasseur-de-primes');
  assert.equal((await lireListes())['soins-cible'].valeur, 'chasseur-de-primes');
  assert.equal(compte['melee-cible'], 1, 'la liste changée ne se déclenche qu\'une fois');
  assert.equal(compte['tir-cible'], 1, 'les autres listes : une fois');
  // Tour suivant : la cible gardée si une liste d'attaque la propose encore, sinon celle que les listes montrent vraiment.
  for (let tour = 0; tour < 3; tour++) {
    const gardee = (await lireCible()).marquees[0];
    await page.locator('#fin-tour').click();
    await expect(page.locator('#fin-tour')).toBeEnabled();
    const listes = await lireListes();
    const marquee = await lireCible();
    const proposee = ['melee-cible', 'tir-cible'].some(l => listes[l]?.options.includes(gardee));
    const attendue = proposee ? gardee : listes['melee-cible']?.valeur ?? listes['tir-cible']?.valeur;
    assert.deepEqual(marquee, { marquees: [attendue], fiche: [attendue] }, `tour suivant ${tour} : cible marquée ${marquee.marquees} pour la cible gardée ${gardee}, mêlée ${listes['melee-cible']?.valeur}`);
    for (const l of ['melee-cible', 'tir-cible']) if (listes[l]?.options.length) assert.equal(listes[l].valeur, attendue, `tour suivant ${tour} : ${l} dit autre chose que le cartouche marqué`);
  }
  // Un clic sur la frise ne change ni cible ni tour.
  const avantFrise = { listes: await valeurs(), cible: await lireCible(), tour: await page.locator('#tour-de').textContent() };
  await page.locator('[data-zone="frise"] .portrait[data-voir-fiche="executeur"]').click();
  assert.deepEqual({ listes: await valeurs(), cible: await lireCible(), tour: await page.locator('#tour-de').textContent() }, avantFrise);

  // CA3 : un bloc à la fois ; les saisies et les dés saisis restent en passant d'un bloc à l'autre, puis après une action d'un autre bloc.
  await charger(tourPJ, 'saisies');
  const champs = [['#melee-avantages', '2'], ['#des-melee input[data-champ-des]', '25'], ['#tir-avantages', '3'], ['#des-tir input[data-champ-des]', '30'],
    ['#soins-competence', 'Vigilance'], ['#libre-avantages', '1'], ['#des-libre input[data-champ-des]', '44'], ['#oppose-a-dr', '2']];
  const remplir = async () => { for (const [sel, v] of champs) { const c = (await au(page, sel)).first(); if (await c.evaluate(e => e.localName) === 'select') await c.selectOption(v); else await c.fill(v); } };
  const relire = () => page.evaluate(sels => sels.map(s => document.querySelector(s)?.value ?? null), champs.map(c => c[0]));
  const voulues = champs.map(c => c[1]);
  await remplir();
  assert.deepEqual(await relire(), voulues, 'saisies posées');
  for (const bloc of ['melee', 'tir', 'tactique', 'soins', 'test', 'domaines', 'melee']) await page.locator(`[data-zone="bas"] [data-choisir-bloc="${bloc}"]`).click();
  assert.deepEqual(await relire(), voulues, 'saisies gardées en passant d\'un bloc à l\'autre');
  await (await au(page, '[data-action="esquiver"]')).click();
  await expect(page.locator('#message')).not.toBeEmpty();
  await page.locator('[data-zone="bas"] [data-choisir-bloc="test"]').click();
  assert.deepEqual(await relire(), voulues, 'saisies gardées après une action d\'un autre bloc');

  // « Traiter » sur une fiche, dé vide : le bloc Soins s'ouvre et l'écran montre le patient, pas l'ancienne cible.
  const critique = { localisation: 'tete', nom: 'Critique', traitementRequis: true, traitee: false };
  await charger({ ...tourPJ, participants: tourPJ.participants.map(p => p.id === 'psy' ? { ...p, critiques: [critique] } : p) }, 'traiter');
  await (await au(page, '[data-action="traiter-critique"][data-id="psy"]')).click();
  await expect(page.locator('[data-bloc="soins"]')).toBeVisible();
  assert.deepEqual([(await valeurs())['soins-cible'], await lireCible()], ['psy', { marquees: ['psy'], fiche: ['psy'] }], 'traiter : la cible montrée est le patient');
  // Un allié sans Corruption choisi d'un clic ne fait pas proposer le domaine Corruption.
  await charger(tourPJ, 'suggestions');
  await cliquerCartouche('psy');
  assert.equal(await page.locator('.suggestions [data-ouvrir="corruption"]').count(), 0, 'pas de suggestion Corruption pour un allié sans Corruption');
  // Passer la main depuis une fiche ou un bloc qui disparaît : le clavier ne retombe pas hors du panneau.
  await (await au(page, '#tactique-couvert')).focus();
  await page.evaluate(() => document.querySelector('#fin-tour').click());
  assert.ok(await page.evaluate(() => document.querySelector('#panneau-jouer').contains(document.activeElement)), 'focus gardé dans Jouer quand le bloc est remis au défaut');

  // Un bloc caché ne piège pas : un refus montre le bloc de sa zone, une suggestion ouvre d'abord « Domaines ».
  await charger(tourPJ, 'refus-cache');
  await page.locator('[data-zone="bas"] [data-choisir-bloc="domaines"]').click();
  await page.evaluate(() => document.querySelector('#attaquer')?.click());
  await expect(page.locator('[data-bloc="melee"]')).toBeVisible();
  await expect(page.locator('#refus-de')).toHaveCount(1);
  await page.locator('[data-zone="bas"] [data-choisir-bloc="melee"]').click();
  if (await page.locator('[data-ouvrir]').count()) {
    await page.evaluate(() => document.querySelector('[data-ouvrir]').click());
    await expect(page.locator('[data-bloc="domaines"]')).toBeVisible();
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
  const debords = () => page.evaluate(() => [...document.querySelectorAll('#panneau-jouer :is(button, select, input, summary)')].filter(el => el.getClientRects().length && !el.closest('[data-zone="frise"], [data-bloc="domaines"]'))
    .map(el => [el.id || el.dataset.action || el.dataset.choisirBloc || el.localName, el.getBoundingClientRect()]).filter(([, b]) => b.left < 0 || b.right > innerWidth + 1).map(([n, b]) => `${n} ${Math.round(b.left)}→${Math.round(b.right)}`)
    .concat(document.documentElement.scrollWidth > innerWidth ? ['page trop large'] : []));
  for (const bloc of await page.locator('[data-zone="bas"] [data-choisir-bloc]').evaluateAll(els => els.map(e => e.dataset.choisirBloc))) {
    await page.locator(`[data-zone="bas"] [data-choisir-bloc="${bloc}"]`).click();
    defauts.push(...(await debords()).map(t => `390 px / ${bloc} : ${t}`));
  }
  for (const id of ['acolyte', 'psy', 'chasseur-de-primes']) {
    await page.locator(`[data-zone="frise"] .portrait[data-voir-fiche="${id}"]`).click();
    defauts.push(...(await debords()).map(t => `390 px / fiche ${id} : ${t}`));
  }
  await page.locator('[data-zone="bas"] [data-choisir-bloc="melee"]').click();
  assert.ok(await page.evaluate(() => document.querySelector('.zone-centre > .cibles').getBoundingClientRect().top < document.querySelector('#carte-action').getBoundingClientRect().top), '390 px : les cibles avant l\'action');
  assert.ok(await page.evaluate(() => getComputedStyle(document.querySelector('#participants tr.fiche:not([hidden])')).gridTemplateColumns.split(' ').length <= 2), '390 px : fiche sur deux colonnes');
  await page.locator('details.fichiers > summary').click();
  await expect(page.locator('#abandonner-rencontre')).toBeVisible();

  assert.deepEqual(erreurs, []);
  console.log('Zones qui défilent encore (tolérées, à vider aux lots 4 et 5) :');
  for (const [zone, [texte, etape]] of hauteurs) console.log(`  ${zone} : ${texte} (au plus, à l'étape ${etape})`);
  const hautes = [...fiches].sort((a, b) => b[1].hauteur - a[1].hauteur).slice(0, 3).map(([id, f]) => `${id} ${f.hauteur}/${f.place}`);
  console.log(`Fiches les plus hautes (contenu/place, px) : ${hautes.join(', ')}`);
  assert.deepEqual(defauts, [], defauts.join('\n'));
  console.log('Écran Jouer d\'Imperium : CA1 (charpente), barre du haut et frise verts à douze combattants.');
} finally {
  await browser.close();
  await serveur.close();
}
