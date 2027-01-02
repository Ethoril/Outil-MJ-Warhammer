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
import { participantsVises } from '../imperium/ecran-jouer.js';

// Aucune zone ne défile plus (lot 5). Seuls cinq blocs du centre défilent dans leur case, sans jamais faire défiler la zone : ils ont
// plus de contenu qu'une case n'en porte (Corruption : 4 743 px, spec § 4), et le journal est une liste qui s'allonge.
const DEFILENT_ENCORE = [];
const BLOCS_QUI_DEFILENT = ['psychique', 'corruption', 'montures', 'vehicules', 'journal'];
const BLOCS_DE_CONSULTATION = ['psychique', 'corruption', 'montures', 'vehicules', 'zones', 'rencontre', 'journal']; // seuls présents pendant une décision
const ZONES = ['frise', 'acteur', 'centre', 'droite', 'bas'];
const PORTEE_CONTRASTE = 'header.entete *, [data-zone="frise"] *, [data-zone="bas"] *, [data-zone="centre"] .cartouche, [data-zone="centre"] .cartouche *, .fiche:not([hidden]) *, .fiche-cible *, #a-decider, #a-decider *';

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

const des = (d100 = [], lancers = []) => fournisseurStrict({ d100, lancers });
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

// Les sept attentes du moteur (montages de tests/imperium-attentes.browser.mjs et de tests/imperium-grenades.browser.mjs, sur les douze
// combattants) et les dés du passage de tour (un Enflammé, tests/imperium-rencontre.browser.mjs : le passage de tour exige un 1d5).
const debutee = (options = {}) => jusqua(sansEgalites(R.commencerRound(R.composerRencontre(contenu.reserve, entrees, options))), 'acolyte');
const avecPsy = (s, patch) => ({ ...s, participants: s.participants.map(p => (p.id === 'psy' ? { ...p, ...patch } : p)) });
const tourPsy = jusqua(sansEgalites(egalite), 'psy');
const balle = R.attaquerDistance(R.engager(R.engager(debutee({ optionsRegles: { tirEnMelee: true } }), 'psy', 'ganger'), 'cultiste', 'ganger'),
  { ...act, armeId: 'pistolet-laser', modeDefense: 'aucune' }, des([40]));
const deuxZones = debutee({ zones: [{ id: 'zone-1', nom: 'Zone 1', traits: [] }, { id: 'zone-2', nom: 'Zone 2', traits: [] }] });
const entreeZone = R.deplacerZone(R.attaquerZone(deuxZones, { id: 'acolyte', armeId: 'grenade-hallucinogene', zoneId: 'zone-2', esquive: 'aucune' }, des([30])), 'acolyte', 'zone-2');
const rouleau = R.purgerWarp(avecPsy(tourPsy, { chargeWarp: 3, rouleauConsacre: true }), { id: 'psy', consecratedScroll: true }, des([20, 31]));
const mutation = R.testerSeuilCorruption(avecPsy(tourPJ, { corruption: 12, destin: 3, destinBrule: 0 }), { id: 'psy', competence: 'Discipline', caracFallback: 'FM' }, des([90, 3], [4]));
// Enflammé brûle au début du tour : le 1d5 se saisit à la fin du tour de l'acteur, pour le participant qui joue ensuite.
const suivant = tourPJ.ordre[tourPJ.indexTour + 1];
const enflamme = R.appliquerEtat(tourPJ, { id: suivant, etat: 'enflamme', niveau: 'mineur' });
const ATTENTES = [['egalite-init', egalite], ['inversion', ETAPES.find(e => e[0] === 'melee-inversion')[1]], ['egalite', ETAPES.find(e => e[0] === 'test-oppose-egalite')[1]],
  ['tir-en-melee', balle], ['entree-zone', entreeZone], ['relance-scroll', rouleau], ['forger-ame', mutation]];
for (const [type, rencontre] of ATTENTES) assert.equal(rencontre.enAttente?.type, type, `montage ${type}`);
assert.equal(enflamme.enAttente ?? null, null);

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
      // Barre d'actions : jusqu'à treize cartes, sans défilement ni texte rogné ; aucun focus sur un élément caché.
      const bas = document.querySelector('[data-zone="bas"]');
      if (bas.scrollWidth > bas.clientWidth + 1 || bas.scrollHeight > bas.clientHeight + 1) out.push(`barre d'actions qui défile : ${bas.scrollWidth}×${bas.scrollHeight} pour ${bas.clientWidth}×${bas.clientHeight}`);
      for (const c of bas.querySelectorAll('.carte-action')) {
        for (const t of [c, ...c.children]) if (t.scrollHeight > t.clientHeight + 1 || t.scrollWidth > t.clientWidth + 1) out.push(`carte « ${c.textContent.trim().slice(0, 30)} » rognée (${t.localName} ${t.scrollWidth}×${t.scrollHeight} pour ${t.clientWidth}×${t.clientHeight})`);
      }
      const actif = document.activeElement;
      if (actif && actif !== document.body && !actif.getClientRects().length) out.push(`focus sur un élément caché (${actif.id || actif.localName})`);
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

  // Chaque carte de la barre d'actions : le bloc montré est seul visible et la zone du centre ne défile jamais. Un bloc qui n'est pas de
  // ceux qui défilent dans leur case (BLOCS_QUI_DEFILENT) tient en entier : ni les cadres, ni une commande visible ne dépassent la zone (un
  // `overflow: hidden` ne doit rien masquer) ; les autres ne dépassent jamais en largeur. L'état de départ (aucune carte cliquée) est mesuré
  // aussi : pendant une décision, aucun bloc n'est montré, et seules les cartes des blocs à consulter sont présentes.
  const mesurerBlocs = async etape => {
    const cartes = await page.locator('#panneau-jouer [data-zone="bas"] [data-choisir-bloc]').evaluateAll(els => els.map(e => e.dataset.choisirBloc));
    if (!cartes.length) defauts.push(`${etape} : aucune carte dans la barre d'actions`);
    if (await page.locator('#decision').count()) {
      const en_trop = cartes.filter(c => !BLOCS_DE_CONSULTATION.includes(c));
      if (en_trop.length) defauts.push(`${etape} : cartes [${en_trop}] présentes pendant une décision`);
      if (cartes.length !== BLOCS_DE_CONSULTATION.length) defauts.push(`${etape} : ${cartes.length} cartes pendant une décision au lieu de ${BLOCS_DE_CONSULTATION.length}`);
    }
    for (const carte of [null, ...cartes]) {
      if (carte) await page.locator(`#panneau-jouer [data-zone="bas"] [data-choisir-bloc="${carte}"]`).click();
      const trouve = await page.evaluate(({ carte, defilent }) => {
        const out = [], visible = el => Boolean(el.getClientRects().length);
        const montres = [...new Set([...document.querySelectorAll('#panneau-jouer [data-bloc]')].filter(e => !e.hidden).map(e => e.dataset.bloc))];
        if (carte && (montres.length !== 1 || montres[0] !== carte)) out.push(`blocs montrés : [${montres}] au lieu de [${carte}]`);
        if (!carte && montres.length > 1) out.push(`blocs montrés au départ : [${montres}]`);
        const pressee = [...document.querySelectorAll('#panneau-jouer [data-zone="bas"] [data-choisir-bloc][aria-pressed="true"]')].map(b => b.dataset.choisirBloc);
        if (carte && (pressee.length !== 1 || pressee[0] !== carte)) out.push(`cartes marquées : [${pressee}]`);
        const zone = document.querySelector('[data-zone="centre"]'), z = zone.getBoundingClientRect();
        const defile = montres.some(b => defilent.includes(b));
        if (zone.scrollHeight > zone.clientHeight + 1 || zone.scrollWidth > zone.clientWidth + 1) out.push(`centre défile : ${zone.scrollWidth}×${zone.scrollHeight} pour ${zone.clientWidth}×${zone.clientHeight}`);
        if (!defile) {
          for (const c of zone.querySelectorAll('.cadre, [data-bloc]:not([hidden])')) {
            if (visible(c) && (c.scrollHeight > c.clientHeight + 1 || c.scrollWidth > c.clientWidth + 1)) out.push(`cadre ${c.className || c.dataset.bloc} coupé : ${c.scrollWidth}×${c.scrollHeight} pour ${c.clientWidth}×${c.clientHeight}`);
          }
        }
        for (const el of zone.querySelectorAll('button, select, input:not([type=hidden]), textarea, summary')) {
          if (!visible(el)) continue;
          const b = el.getBoundingClientRect();
          const horsHaut = b.top < z.top - 1 || b.bottom > z.bottom + 1;
          if (b.left < z.left - 1 || b.right > z.right + 1 || (!defile && horsHaut)) out.push(`${el.id || el.dataset.action || el.localName} hors du centre (${Math.round(b.top)}→${Math.round(b.bottom)} pour ${Math.round(z.top)}→${Math.round(z.bottom)}, ${Math.round(b.left)}→${Math.round(b.right)})`);
        }
        const doc = document.documentElement;
        if (doc.scrollHeight > innerHeight || doc.scrollWidth > innerWidth) out.push(`page ${doc.scrollWidth}×${doc.scrollHeight}`);
        const actif = document.activeElement;
        if (actif && actif !== document.body && !actif.getClientRects().length) out.push(`focus sur un élément caché (${actif.id || actif.localName})`);
        const carteAction = document.querySelector('#carte-action');
        return { out, defile: defile ? [carteAction.scrollHeight, carteAction.clientHeight] : null };
      }, { carte, defilent: BLOCS_QUI_DEFILENT });
      defauts.push(...trouve.out.map(t => `${etape} / ${carte ?? 'départ'} : ${t}`));
      if (trouve.defile && trouve.defile[0] > trouve.defile[1] + 1 && trouve.defile[0] > (defilants.get(carte)?.[0] ?? 0)) defilants.set(carte, [...trouve.defile, etape]);
      if (process.env.CAPTURES && carte) await page.screenshot({ path: `${process.env.CAPTURES}/${etape}-${carte}.png` });
    }
  };
  const defilants = new Map(); // bloc -> [contenu, case, étape] le plus haut vu parmi ceux qui défilent dans leur case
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
      assert.deepEqual(await page.evaluate(() => [...new Set([...document.querySelectorAll('#panneau-jouer [data-bloc]')].filter(e => !e.hidden).map(e => e.dataset.bloc))]), ['tactique'], 'le bloc survit à un re-rendu du même tour');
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
  for (const bloc of ['melee', 'tir', 'tactique', 'soins', 'test', 'psychique', 'corruption', 'montures', 'vehicules', 'zones', 'rencontre', 'journal', 'melee']) await page.locator(`[data-zone="bas"] [data-choisir-bloc="${bloc}"]`).click();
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

  // Un bloc caché ne piège pas : un refus montre le bloc de sa zone, une suggestion montre d'abord le bloc de son domaine.
  await charger(tourPJ, 'refus-cache');
  await page.locator('[data-zone="bas"] [data-choisir-bloc="corruption"]').click();
  await page.evaluate(() => document.querySelector('#attaquer')?.click());
  await expect(page.locator('[data-bloc="melee"]')).toBeVisible();
  await expect(page.locator('#refus-de')).toHaveCount(1);
  await page.locator('[data-zone="bas"] [data-choisir-bloc="melee"]').click();
  if (await page.locator('[data-ouvrir]').count()) {
    const domaine = await page.evaluate(() => { const b = document.querySelector('[data-ouvrir]'); b.click(); return b.dataset.ouvrir; });
    await expect(page.locator(`[data-bloc="${domaine}"]`)).toBeVisible();
    await expect(page.locator(`details.domaine[data-domaine="${domaine}"]`)).toHaveJSProperty('open', true);
  }

  // CA3 pour les nouveaux blocs : saisies et dés gardés d'un bloc à l'autre, puis après une action d'un autre bloc (un re-rendu).
  await charger(tourPsy, 'saisies-domaines');
  const champsDomaines = [['#corr-bonusdr', '3'], ['#psy-bonusdr', '2'], ['#filtre-round', '1'], ['#des-melee input[data-champ-des]', '25'], ['#des-manifester input[data-champ-des]', '40']];
  for (const [sel, v] of champsDomaines) { const c = (await au(page, sel)).first(); if (await c.evaluate(e => e.localName) === 'select') await c.selectOption(v); else await c.fill(v); }
  const relireDomaines = () => page.evaluate(sels => sels.map(s => document.querySelector(s)?.value ?? null), champsDomaines.map(c => c[0]));
  assert.deepEqual(await relireDomaines(), champsDomaines.map(c => c[1]), 'saisies des domaines posées');
  for (const bloc of ['zones', 'rencontre', 'journal', 'corruption', 'psychique', 'montures', 'vehicules', 'melee']) await page.locator(`[data-zone="bas"] [data-choisir-bloc="${bloc}"]`).click();
  assert.deepEqual(await relireDomaines(), champsDomaines.map(c => c[1]), 'saisies gardées en passant d\'un bloc (domaine, zones, rencontre, journal) à l\'autre');
  await (await au(page, '[data-action="esquiver"]')).click();
  await expect(page.locator('#message')).not.toBeEmpty();
  assert.deepEqual(await relireDomaines(), champsDomaines.map(c => c[1]), 'saisies gardées après une action d\'un autre bloc');

  // CA2 pour le bloc Corruption : sa liste de cible et le cartouche marqué disent la même chose après un clic sur un cartouche, puis après
  // chaque changement de tour ; « Rien à décider » hors décision.
  await charger(tourPJ, 'cible-corruption');
  const concordeCorruption = async contexte => {
    await page.locator('[data-zone="bas"] [data-choisir-bloc="corruption"]').click();
    const v = (await valeurs())['corr-cible-expo'];
    const cartouche = await page.locator(`.cartouche[data-choisir-cible="${v}"]`).count();
    assert.deepEqual(await lireCible(), { marquees: cartouche ? [v] : [], fiche: [v] }, `${contexte} : la liste de la Corruption vise ${v}, le cartouche marqué et la fiche doivent le dire`);
    await page.locator('[data-zone="bas"] [data-choisir-bloc="melee"]').click();
  };
  for (const id of ['cultiste-2', 'psy', 'ganger-3']) { await cliquerCartouche(id); await concordeCorruption(`cartouche ${id}`); }
  for (let tour = 0; tour < 3; tour++) {
    await page.locator('#fin-tour').click();
    await expect(page.locator('#fin-tour')).toBeEnabled();
    await concordeCorruption(`tour suivant ${tour}`);
  }
  assert.equal((await page.locator('#a-decider > h2').textContent()).trim(), 'À décider', 'hors décision, pas de compte dans le titre');
  await expect(page.locator('#a-decider .rien')).toBeVisible();
  await expect(page.locator('#a-decider .rien')).toContainText('Rien à décider.');

  // Domaines proposés : la carte du domaine porte une marque, tenue à jour quand la cible change sans nouveau rendu ; le bouton de suggestion,
  // qui mène à un champ précis, s'atteint en deux ouvertures (la carte, puis le bouton).
  await charger({ ...tourPsy, participants: tourPsy.participants.map(p => (p.id === 'ganger' ? { ...p, corruption: 5 } : p)) }, 'marques');
  const propose = d => page.locator(`[data-zone="bas"] [data-choisir-bloc="${d}"][data-propose]`);
  await expect(propose('psychique')).toHaveCount(1); // le psyker joue
  await expect(propose('corruption')).toHaveCount(0);
  await expect(propose('montures')).toHaveCount(0);
  await page.evaluate(() => { document.querySelector('[data-zone="bas"]').dataset.temoin = '1'; }); // la barre est refaite par tout nouveau rendu
  await cliquerCartouche('ganger');
  await expect(propose('corruption')).toHaveCount(1);
  await expect(propose('corruption').locator('.marque-propose')).toHaveCount(1);
  await expect(propose('corruption')).toHaveAttribute('title', /Ganger/);
  await cliquerCartouche('cultiste-2');
  await expect(propose('corruption')).toHaveCount(0);
  assert.equal(await page.evaluate(() => document.querySelector('[data-zone="bas"]').dataset.temoin), '1', 'la marque se met à jour sans nouveau rendu');
  await expect(page.locator('.marque-propose')).toHaveCount(1); // il ne reste que celle du Psychique
  await cliquerCartouche('ganger');
  await expect(propose('corruption')).toHaveCount(1);
  await page.locator('[data-zone="bas"] [data-choisir-bloc="corruption"]').click();
  await page.locator('.suggestions [data-ouvrir="corruption"]').click();
  await expect(page.locator('.jauge-corruption[data-participant="ganger"]')).toBeFocused();
  await page.locator('[data-zone="bas"] [data-choisir-bloc="psychique"]').click();
  await page.locator('.suggestions [data-ouvrir="psychique"]').click();
  await expect(page.locator('#psy-pouvoir')).toBeFocused();
  assert.equal(await page.locator('.acces-domaines').count(), 1, 'un seul accès rapide aux domaines dans la page');
  // Un choix à la main dans la liste des soins met la marque à jour comme un clic sur un cartouche, dans les deux sens.
  const soins = await au(page, '#soins-cible');
  await soins.selectOption('cultiste');
  await expect(propose('corruption')).toHaveCount(0);
  await soins.selectOption('ganger');
  await expect(propose('corruption')).toHaveAttribute('title', /Ganger/);

  // Une décision résolue oublie le bloc consulté : la même attente qui revient (ici par « Annuler ») arrive sans bloc ouvert.
  await charger(ETAPES.find(e => e[0] === 'test-oppose-egalite')[1], 'attente-revenue');
  await page.locator('[data-zone="bas"] [data-choisir-bloc="corruption"]').click();
  await page.locator('#decision button:not([disabled])').first().click();
  await expect(page.locator('#decision')).toHaveCount(0);
  await page.locator('#annuler').click();
  await expect(page.locator('#decision')).toBeVisible();
  await expect(page.locator('#panneau-jouer [data-bloc]:not([hidden])')).toHaveCount(0);

  // Avant le premier round, « Commencer » est visible d'emblée ; l'état de la rencontre montre ses options actives.
  await charger(composee, 'commencer');
  await expect(page.locator('#commencer')).toBeVisible();
  assert.deepEqual(await page.evaluate(() => [...new Set([...document.querySelectorAll('#panneau-jouer [data-bloc]')].filter(e => !e.hidden).map(e => e.dataset.bloc))]), ['test'], 'avant le premier round, le test est le bloc montré');
  await page.locator('[data-zone="bas"] [data-choisir-bloc="rencontre"]').click();
  await expect(page.locator('#carte-etat .options-actives')).toBeVisible();
  await expect(page.locator('#commencer')).toBeVisible();

  // CA4 : chacune des sept attentes et les dés du passage de tour sont, dans « À décider », entièrement visibles sans défilement, toutes leurs
  // commandes atteignables, comptés dans le titre et marqués sur la frise.
  const verifierADecider = async (nom, { marques, tour = false }) => {
    const trouve = await page.evaluate(({ tour }) => {
      const out = [], visible = el => Boolean(el.getClientRects().length);
      const droite = document.querySelector('[data-zone="droite"]'), z = droite.getBoundingClientRect();
      const cadre = document.querySelector('#a-decider'), cible = document.querySelector(tour ? '#des-tour' : '#decision');
      if (!cadre || !droite.contains(cadre)) return { out: ['#a-decider absent de la zone droite'], marques: [] };
      if (document.querySelectorAll('#decision').length > (tour ? 0 : 1) || document.querySelectorAll('#des-tour').length > 1) out.push('#decision ou #des-tour en plusieurs exemplaires');
      if (!cible || !cadre.contains(cible)) return { out: [`${tour ? '#des-tour' : '#decision'} absent de « À décider »`], marques: [] };
      if (document.querySelector('[data-zone="centre"] :is(#decision, #des-tour)')) out.push('la décision ou les dés du tour sont restés dans le centre');
      const titre = cadre.querySelector('h2').textContent.trim();
      if (titre !== 'À décider · 1') out.push(`titre « ${titre} » au lieu de « À décider · 1 »`);
      if (cadre.querySelector('.rien') && visible(cadre.querySelector('.rien'))) out.push('« Rien à décider » visible pendant une décision');
      const r = cible.getBoundingClientRect();
      if (!visible(cible) || r.top < z.top - 1 || r.bottom > z.bottom + 1 || r.left < z.left - 1 || r.right > z.right + 1) out.push(`${cible.id} hors de la zone droite (${Math.round(r.top)}→${Math.round(r.bottom)} pour ${Math.round(z.top)}→${Math.round(z.bottom)})`);
      for (let e = cible; e && e !== document.body; e = e.parentElement) {
        if (e.scrollHeight > e.clientHeight + 1 || e.scrollWidth > e.clientWidth + 1) out.push(`${e.id || e.className || e.localName} défile ou coupe ${cible.id} : ${e.scrollWidth}×${e.scrollHeight} pour ${e.clientWidth}×${e.clientHeight}`);
        if (e === droite) break;
      }
      let commandes = 0;
      for (const el of cible.querySelectorAll('button, select, input:not([type=hidden]), textarea, a[href], summary')) {
        if (!visible(el)) continue;
        commandes += 1;
        const b = el.getBoundingClientRect(), hit = document.elementFromPoint(b.left + b.width / 2, b.top + b.height / 2);
        if (b.left < z.left - 1 || b.right > z.right + 1 || b.top < z.top - 1 || b.bottom > z.bottom + 1) out.push(`${el.id || el.dataset.action || el.localName} hors de la zone droite`);
        else if (!hit || !(el.contains(hit) || hit.contains(el) || (hit.closest('label') && hit.closest('label') === el.closest('label')))) out.push(`${el.id || el.dataset.action || el.localName} masqué par ${hit?.id || hit?.localName}`);
      }
      if (!commandes) out.push(`aucune commande dans ${cible.id}`);
      if (document.documentElement.scrollHeight > innerHeight) out.push('la page défile');
      const marquees = [...document.querySelectorAll('[data-zone="frise"] .portrait')].filter(p => p.querySelector('.marque-decision')).map(p => p.dataset.voirFiche).sort();
      return { out, marques: marquees };
    }, { tour });
    defauts.push(...trouve.out.map(t => `${nom} : ${t}`));
    if (JSON.stringify(trouve.marques) !== JSON.stringify([...marques].sort())) defauts.push(`${nom} : frise marquée [${trouve.marques}] au lieu de [${[...marques].sort()}]`);
    for (const theme of ['dark', 'light']) defauts.push(...(await contrastes(page, theme, '#a-decider, #a-decider *')).map(t => `${nom} : ${t}`));
  };
  const montres = () => page.evaluate(() => [...new Set([...document.querySelectorAll('#panneau-jouer [data-bloc]')].filter(e => !e.hidden).map(e => e.dataset.bloc))]);
  let avecChamp = 0;
  for (const [type, rencontre] of ATTENTES) {
    await charger(rencontre, `a-decider-${type}`);
    assert.equal(await page.evaluate(() => document.activeElement?.id), 'decision', `${type} : le focus va à #decision à l'arrivée de l'attente`);
    await verifierADecider(type, { marques: participantsVises(rencontre) });
    await mesurerBlocs(`a-decider-${type}`);
    // Un domaine ouvert puis refermé d'un second clic sur sa carte : la décision reste visible dans les deux cas, ses saisies aussi ; rien
    // de ce qui est hors de #decision n'est utilisable.
    await charger(rencontre, `consultation-${type}`);
    const champ = page.locator('#decision input[data-champ-des]').first();
    const saisie = await champ.count() ? '42' : null;
    if (saisie) { await champ.fill(saisie); avecChamp += 1; }
    for (const bloc of ['corruption', 'zones']) {
      const carte = page.locator(`[data-zone="bas"] [data-choisir-bloc="${bloc}"]`);
      await carte.click();
      assert.deepEqual(await montres(), [bloc], `${type} : ${bloc} montré par sa carte`);
      await verifierADecider(`${type} / ${bloc} ouvert`, { marques: participantsVises(rencontre) });
      const actives = await page.evaluate(() => [...document.querySelectorAll('#panneau-jouer :is(button:not([data-nav]), input, select:not(#filtre-round))')].filter(el => el.getClientRects().length && !el.closest('#decision, [data-zone="frise"]') && !el.disabled).map(el => el.id || el.dataset.action || el.localName));
      assert.deepEqual(actives, [], `${type} / ${bloc} : commandes utilisables hors de #decision pendant la décision`);
      await carte.click();
      assert.deepEqual(await montres(), [], `${type} : un second clic sur la carte ${bloc} referme le bloc`);
      await verifierADecider(`${type} / ${bloc} refermé`, { marques: participantsVises(rencontre) });
      if (saisie) assert.equal(await champ.inputValue(), saisie, `${type} : la saisie de #decision est gardée`);
    }
  }
  assert.ok(avecChamp >= 3, `au moins trois décisions ont une case de dé à garder (${avecChamp})`);
  await charger(enflamme, 'a-decider-tour');
  await verifierADecider('dés du passage de tour', { tour: true, marques: [suivant] });
  await page.locator('#fin-tour').click();
  await expect(page.locator('#des-tour input[data-champ-des]').first()).toHaveAttribute('aria-invalid', 'true');
  await expect(page.locator('#des-tour #refus-de')).toBeVisible();
  const refus = await page.evaluate(() => { const r = document.querySelector('#des-tour #refus-de').getBoundingClientRect(), z = document.querySelector('[data-zone="droite"]').getBoundingClientRect(); return r.bottom <= z.bottom && r.right <= z.right + 1 && r.top >= z.top; });
  assert.ok(refus, 'le refus d\'une saisie du passage de tour reste visible dans la zone droite');
  // Un refus dans la décision : même chose (dé vide d'une décision à dés).
  await charger(entreeZone, 'refus-decision');
  await page.locator('#entree-zone').click();
  await expect(page.locator('#decision #refus-de')).toBeVisible();
  await verifierADecider('refus dans la décision', { marques: participantsVises(entreeZone) });

  // CA7 : chaque case de dé de chaque bloc a son bouton « Lancer » ; contraste AA des nouveaux blocs dans les deux thèmes.
  const etatsLancer = [['tour', tourPJ], ['psyker', tourPsy], ['composee', composee]];
  let casesVues = 0;
  for (const [nom, rencontre] of etatsLancer) {
    await charger(rencontre, `lancer-${nom}`);
    const blocs = await page.locator('#panneau-jouer [data-zone="bas"] [data-choisir-bloc]').evaluateAll(els => els.map(e => e.dataset.choisirBloc));
    for (const bloc of blocs) {
      await page.locator(`[data-zone="bas"] [data-choisir-bloc="${bloc}"]`).click();
      const cases = await page.evaluate(() => [...document.querySelectorAll('#panneau-jouer input[data-champ-des]')].filter(el => el.getClientRects().length).map(el => {
        const b = el.nextElementSibling;
        return { id: el.id || el.closest('[data-zone-des]')?.id, des: el.dataset.des, bouton: b?.tagName === 'BUTTON' ? b.textContent.trim() : null, aria: b?.getAttribute('aria-label'), titre: b?.title };
      }));
      casesVues += cases.length;
      for (const c of cases) if (c.bouton !== 'Lancer' || c.aria !== `Lancer (${c.des})` || !c.titre) defauts.push(`${nom} / ${bloc} : la case ${c.id} n'a pas son bouton « Lancer » (${JSON.stringify(c)})`);
      if (['psychique', 'corruption', 'montures', 'vehicules', 'zones', 'rencontre', 'journal'].includes(bloc)) {
        for (const theme of ['dark', 'light']) defauts.push(...(await contrastes(page, theme, '[data-zone="centre"] [data-bloc]:not([hidden]), [data-zone="centre"] [data-bloc]:not([hidden]) *')).map(t => `${nom} / ${bloc} : ${t}`));
      }
    }
  }
  assert.ok(casesVues >= 6, `cases de dé vues sur les blocs : ${casesVues}`);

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
    for (const sel of ['#fin-tour', '#terminer-rencontre', '[data-action="superiorite-plus"]', '#annuler', '#onglet-campagne', 'details.fichiers > summary', '#attaquer']) {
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
  // Le journal et son filtre se lisent dans la largeur, une fois son bloc montré.
  await page.locator('[data-zone="bas"] [data-choisir-bloc="journal"]').click();
  for (const sel of ['#journal', '#filtre-round']) {
    const b = await page.locator(sel).boundingBox();
    if (!b || b.height < 15 || b.x < 0 || b.x + b.width > 391) defauts.push(`390 px : ${sel} absent ou déborde (${JSON.stringify(b)})`);
  }
  await page.locator('[data-zone="bas"] [data-choisir-bloc="melee"]').click();
  const debords = () => page.evaluate(() => [...document.querySelectorAll('#panneau-jouer :is(button, select, input, summary)')].filter(el => el.getClientRects().length && !el.closest('[data-zone="frise"], [data-bloc="psychique"], [data-bloc="corruption"], [data-bloc="montures"], [data-bloc="vehicules"]'))
    .map(el => [el.id || el.dataset.action || el.dataset.choisirBloc || el.localName, el.getBoundingClientRect()]).filter(([, b]) => b.left < 0 || b.right > innerWidth + 1).map(([n, b]) => `${n} ${Math.round(b.left)}→${Math.round(b.right)}`)
    .concat(document.documentElement.scrollWidth > innerWidth ? ['page trop large'] : []));
  for (const bloc of await page.locator('#panneau-jouer [data-zone="bas"] [data-choisir-bloc]').evaluateAll(els => els.map(e => e.dataset.choisirBloc))) {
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
  // Toujours à 390 px : la décision vient avant le reste (frise exceptée), et ses commandes comme celles des blocs à consulter restent dans la largeur.
  for (const [type, rencontre] of [...ATTENTES.filter(([t]) => ['inversion', 'entree-zone', 'forger-ame'].includes(t)), ['tour', enflamme]]) {
    await charger(rencontre, `etroit-${type}`);
    const cible = type === 'tour' ? '#des-tour' : '#decision';
    const ordre = await page.evaluate(sel => {
      const haut = s => document.querySelector(s).getBoundingClientRect().top + scrollY;
      return { decision: haut(sel), action: haut('#carte-action'), barre: haut('[data-zone="bas"]'), fiche: haut('[data-zone="acteur"]'), frise: haut('[data-zone="frise"]') };
    }, cible);
    if (!(ordre.decision > ordre.frise && ordre.decision < ordre.action && ordre.decision < ordre.fiche)) defauts.push(`390 px / ${type} : la décision (${Math.round(ordre.decision)}) ne précède pas l'action (${Math.round(ordre.action)}) et la fiche (${Math.round(ordre.fiche)})`);
    defauts.push(...(await debords()).map(t => `390 px / ${type} : ${t}`));
    const coupees = await page.evaluate(sel => [...document.querySelectorAll(`${sel} :is(button, input, select)`)].filter(el => el.getClientRects().length && (el.getBoundingClientRect().right > innerWidth + 1 || el.getBoundingClientRect().left < -1)).map(el => el.id || el.dataset.action || el.localName), cible);
    if (coupees.length) defauts.push(`390 px / ${type} : ${coupees} dépasse en largeur`);
  }
  await page.locator('details.fichiers > summary').click();
  await expect(page.locator('#abandonner-rencontre')).toBeVisible();

  assert.deepEqual(erreurs, []);
  console.log(`Zones qui défilent : ${hauteurs.size ? [...hauteurs].map(([zone, [texte, etape]]) => `${zone} ${texte} (${etape})`).join(' ; ') : 'aucune'}.`);
  console.log('Blocs qui défilent dans leur case (contenu/case, px) :');
  for (const [bloc, [contenuBloc, casePx, etape]] of defilants) console.log(`  ${bloc} : ${contenuBloc}/${casePx} (au plus, à l'étape ${etape})`);
  const hautes = [...fiches].sort((a, b) => b[1].hauteur - a[1].hauteur).slice(0, 3).map(([id, f]) => `${id} ${f.hauteur}/${f.place}`);
  console.log(`Fiches les plus hautes (contenu/place, px) : ${hautes.join(', ')}`);
  assert.deepEqual(defauts, [], defauts.join('\n'));
  console.log('Écran Jouer d\'Imperium : CA1 (charpente), barre du haut et frise verts à douze combattants.');
} finally {
  await browser.close();
  await serveur.close();
}
