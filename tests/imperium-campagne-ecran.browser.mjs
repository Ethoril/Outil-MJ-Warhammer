// Écran Campagne d'Imperium (docs/specs/refonte-imperium/spec.md, § 3 bis, lot 8) : CA10 (à 1440 × 800 la page ne défile pas, rien n'est rogné ni
// ne dépasse en largeur, le bloc tient dans sa case, sauf Patron, tarifs ouverts et Influence au-delà de deux personnages), CA11 (un seul bloc
// montré ; saisies, dés saisis et bloc choisi gardés ; une saisie refusée montre son bloc), CA12 (boutons « Lancer » des neuf zones de dés,
// contraste AA des deux thèmes), détail et marque des cartes, largeurs de 1 000 et 390 px.
// Montages de tmp/mesure-campagne.mjs : campagne neuve, remplie, puis le pire cas réel. Modèles : tests/imperium-preparer-ecran.browser.mjs,
// tests/imperium-ecran.browser.mjs. À lancer sous `timeout 120`.
import assert from 'node:assert/strict';
import { expect } from 'playwright/test';
import { launchBrowser } from './helpers/browser.mjs';
import { blockExternalNetwork, startStaticServer } from './helpers/static-server.mjs';
import { contrastes } from './helpers/contraste.mjs';
import { au } from './helpers/ecran-jeu.mjs';
import { ajouterProfil, creerReserve } from '../imperium/profils.js';
import { etatDeDepart, FORMAT_FICHIER, VERSION_FICHIER } from '../imperium/seance.js';
import * as C from '../imperium/campagne.js';
import { rendrePanneauCampagne } from '../imperium/ui-campagne.js';

const BLOCS = ['patron', 'influence', 'contacts', 'subtilite', 'mercenaires', 'requisition', 'tables', 'evenements', 'activites', 'archives'];
const BLOCS_AVEC_DES = ['subtilite', 'requisition', 'tables', 'evenements', 'activites', 'archives'];
const pj = { kind: 'PJ', camp: 'pj', taille: 'moyenne', vitesse: 'normale', armure: 2, resolution: 2, destinMax: 3 };
const carac = { CC: 30, CT: 30, F: 30, E: 40, Ag: 30, Int: 40, Per: 40, FM: 50, Soc: 40 };
const DEUX = [
  { ...pj, id: 'acolyte', nom: 'Acolyte', carac, armes: ['epee'], competences: {}, source: 'Livre de base p. 334' },
  { ...pj, id: 'psy', nom: 'Psyker', carac, armes: [], competences: {}, source: 'tests/imperium-attentes' }
];
const LONGS = [
  { ...DEUX[0], nom: 'Inquisiteur Aurelianus Thaddeus de Wolfenstein-Karadjordjevic' },
  { ...DEUX[1], nom: 'Psyker sanctionné Ezekiel Marcus-Valerius von Hohenzollern-Sigmaringen' }
];
const avec = (base, profils) => profils.reduce((r, p) => ajouterProfil(r, p), base);
const depart = etatDeDepart();
const reserveDepart = avec(depart.reserve, DEUX);
const reserveLongue = avec(depart.reserve, LONGS);
const reserveDeuxLongs = avec(creerReserve(), LONGS.map(p => ({ ...p, armes: [] })));
const f = C.FACTIONS_IMPERIUM;

const campagneRemplie = () => {
  let camp = C.definirPatronPredefini(C.creerCampagne(), C.PATRONS_PREDEFINIS[0].id);
  for (let i = 0; i < 4; i++) camp = C.ajouterContact(camp, { nom: `Contact ${i + 1}`, factionId: f[i % 3].id, persoId: i % 2 ? 'psy' : 'acolyte', influence: 1, role: '' });
  return C.ajouterHireling(camp, { nom: 'Garde', type: C.TARIFS_HIRELINGS[0].id, factionId: null, persoId: 'acolyte', loyaute: 1, role: '' });
};
// Pire cas réel : six contacts et six mercenaires aux noms et rôles longs, le Patron pré-tiré.
const campagnePire = () => {
  let camp = C.definirPatronPredefini(C.creerCampagne(), C.PATRONS_PREDEFINIS[0].id);
  for (let i = 0; i < 6; i++) camp = C.ajouterContact(camp, { nom: `Contact ${i + 1} du quartier des forges-cathédrales`, factionId: f[i % f.length].id, persoId: i % 2 ? 'psy' : 'acolyte', influence: 1, role: 'informateur auprès des dockers et des scribes du palais' });
  for (let i = 0; i < 6; i++) camp = C.ajouterHireling(camp, { nom: `Mercenaire ${i + 1} de la Garde des sables`, type: C.TARIFS_HIRELINGS[i % C.TARIFS_HIRELINGS.length].id, factionId: null, persoId: i % 2 ? 'psy' : 'acolyte', loyaute: 1, role: 'garde du corps et éclaireur de la bande' });
  return camp;
};

const serveur = await startStaticServer();
const browser = await launchBrowser();
const defauts = [];
const signalements = [];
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
  const charger = async (page, campagne, reserve = reserveDepart) => {
    await page.goto(`${serveur.origin}/imperium/`);
    await expect(page.locator('body[data-pret="1"]')).toHaveCount(1);
    const fichier = { jeu: 'imperium', format: FORMAT_FICHIER, formatVersion: VERSION_FICHIER, contenu: { ...depart, reserve, campagne, rencontre: null } };
    await page.locator('#fichier-import').setInputFiles({ name: 'campagne.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(fichier)) });
    await expect(page.locator('#message')).toContainText('Sauvegarde chargée');
    await page.locator('#onglet-campagne').click();
  };
  const carteDe = (page, bloc) => page.locator(`#panneau-campagne [data-zone="bas"] [data-choisir-bloc="${bloc}"]`);
  const montrer = async (page, bloc) => { await carteDe(page, bloc).click(); };
  const blocMontre = page => page.evaluate(() => [...document.querySelectorAll('#panneau-campagne [data-bloc]:not([hidden])')].map(b => b.dataset.bloc));
  const valeur = (page, sel) => page.locator(sel).inputValue();

  /** Bloc montré : page immobile, cartes entières, bloc dans sa case (ou défilement permis), chaque commande atteignable dans la case. */
  const mesurer = async (page, bloc, etape, { permis = false, rapporte = false } = {}) => {
    await montrer(page, bloc);
    const r = await page.evaluate(({ bloc }) => {
      const out = [], doc = document.documentElement, carte = document.querySelector('#carte-campagne'), cr = carte.getBoundingClientRect();
      if (doc.scrollHeight > innerHeight || doc.scrollWidth > innerWidth) out.push(`page ${doc.scrollWidth}×${doc.scrollHeight} pour ${innerWidth}×${innerHeight}`);
      for (const z of document.querySelectorAll('#panneau-campagne [data-zone]')) {
        if (z.scrollHeight > z.clientHeight + 1) out.push(`zone ${z.dataset.zone} rognée : ${z.scrollHeight} pour ${z.clientHeight}`);
        if (z.scrollWidth > z.clientWidth + 1) out.push(`zone ${z.dataset.zone} dépasse en largeur : ${z.scrollWidth} pour ${z.clientWidth}`);
        const b = z.getBoundingClientRect();
        if (b.bottom > innerHeight + 1 || b.right > innerWidth + 1) out.push(`zone ${z.dataset.zone} hors fenêtre`);
      }
      const cartes = [...document.querySelectorAll('#panneau-campagne [data-zone="bas"] .carte-action')];
      if (cartes.length !== 10) out.push(`${cartes.length} cartes au lieu de dix`);
      for (const c of cartes) {
        const b = c.getBoundingClientRect(), nom = c.dataset.choisirBloc;
        if (c.scrollHeight > c.clientHeight + 1 || c.scrollWidth > c.clientWidth + 1) out.push(`carte ${nom} rognée : ${c.scrollWidth}×${c.scrollHeight} pour ${c.clientWidth}×${c.clientHeight}`);
        for (const t of c.querySelectorAll('b, small')) if (t.scrollHeight > t.clientHeight + 1 || t.scrollWidth > t.clientWidth + 1) out.push(`carte ${nom} : ${t.localName} rogné`);
        if (b.bottom > innerHeight + 1 || b.right > innerWidth + 1 || b.left < -1) out.push(`carte ${nom} hors fenêtre`);
      }
      const montres = [...document.querySelectorAll('#panneau-campagne [data-bloc]:not([hidden])')];
      if (montres.length !== 1 || montres[0].dataset.bloc !== bloc) out.push(`blocs montrés : ${montres.map(b => b.dataset.bloc).join(', ') || 'aucun'} (attendu : ${bloc})`);
      const mesure = { case: carte.clientHeight, contenu: carte.scrollHeight, largeur: carte.clientWidth, contenuLargeur: carte.scrollWidth };
      mesure.defile = mesure.contenu > mesure.case + 1 || mesure.contenuLargeur > mesure.largeur + 1;
      // Hauteur réelle du bloc (son cadre), qui se lit même quand il tient : `scrollHeight` ne descend pas sous la hauteur de la case.
      const cadre = carte.querySelector('.panneau-campagne'), s = getComputedStyle(carte);
      mesure.bloc = Math.round(cadre.getBoundingClientRect().height + parseFloat(s.paddingTop) + parseFloat(s.paddingBottom));
      // Atteignable : chaque commande du bloc, amenée dans la vue, est entière dans la case.
      if (montres[0]) {
        for (const el of montres[0].querySelectorAll('input, select, textarea, button, summary')) {
          if (el.closest('details:not([open])') && !el.matches('summary')) continue;
          el.scrollIntoView({ block: 'nearest', inline: 'nearest' });
          const b = el.getBoundingClientRect();
          if (!el.checkVisibility() || !b.width || b.top < cr.top - 1 || b.bottom > cr.bottom + 1 || b.left < cr.left - 1 || b.right > cr.right + 1)
            out.push(`${el.localName}${el.id ? '#' + el.id : ''}${el.dataset.action ? `[${el.dataset.action}]` : ''} hors de la case`);
        }
      }
      carte.scrollTop = 0; carte.scrollLeft = 0;
      return { out, mesure };
    }, { bloc });
    const m = r.mesure;
    hauteurs.push(`${etape} — ${bloc} : ${m.defile ? m.contenu : m.bloc}/${m.case} px${m.contenuLargeur > m.largeur + 1 ? `, ${m.contenuLargeur}/${m.largeur} de large` : ''}${m.defile ? ' (défile dans sa case)' : ''}`);
    const defile = m.defile;
    for (const t of r.out) defauts.push(`${etape} — ${bloc} : ${t}`);
    if (defile && !permis) (rapporte ? signalements : defauts).push(`${etape} — ${bloc} : le bloc défile dans sa case (${m.contenu} px de contenu pour ${m.case}, ${m.contenuLargeur} de large pour ${m.largeur})`);
    return m;
  };

  // ---------------------------------------------------------------- CA10 : campagne neuve et remplie, dix cartes chacune
  for (const [nom, campagne, reserve, persos] of [['neuve', null, reserveDepart, 12], ['remplie', campagneRemplie(), reserveDepart, 12], ['deux personnages', campagneRemplie(), reserveDeuxLongs, 2]]) {
    const page = await nouvelleFenetre();
    await charger(page, campagne, reserve);
    assert.equal(await page.locator('#panneau-campagne [data-zone]').count(), 3, 'trois zones');
    assert.deepEqual(await page.locator('#panneau-campagne [data-zone]').evaluateAll(z => z.map(e => e.dataset.zone)), ['centre', 'droite', 'bas']);
    assert.ok(await page.evaluate(() => document.body.classList.contains('ecran-fixe')), 'Campagne : page fixe');
    assert.deepEqual(await blocMontre(page), ['patron'], 'Patron montré par défaut');
    for (const bloc of BLOCS) {
      await mesurer(page, bloc, `${nom} (${persos} personnages)`, { permis: bloc === 'patron' || (bloc === 'influence' && persos > 2) });
    }
    // Tarifs ouverts : défilement permis dans la case, tout reste atteignable.
    await montrer(page, 'archives');
    await (await au(page, 'details.tarifs-services > summary')).click();
    await mesurer(page, 'archives', `${nom}, tarifs ouverts`, { permis: true });
    await page.locator('details.tarifs-services > summary').click();
    assert.deepEqual(page.erreurs, []);
    await page.context().close();
  }

  // ---------------------------------------------------------------- Pire cas : six contacts, six mercenaires, tirage en attente, noms longs
  {
    const page = await nouvelleFenetre();
    await charger(page, campagnePire(), reserveLongue);
    await au(page, '#des-table-ordo input[data-champ-des]').then(l => l.fill('5'));
    await page.locator('#tirer-table-ordo').click();
    await expect(page.locator('.tirage-patron')).toHaveCount(1);
    for (const bloc of BLOCS) await mesurer(page, bloc, 'pire cas', { permis: bloc === 'patron' || bloc === 'influence', rapporte: true });
    await montrer(page, 'archives');
    await (await au(page, 'details.tarifs-services > summary')).click();
    await mesurer(page, 'archives', 'pire cas, tarifs ouverts', { permis: true });
    assert.deepEqual(page.erreurs, []);
    await page.context().close();
  }

  // ---------------------------------------------------------------- Chaque commande de l'ancien panneau est dans la page, une fois
  for (const [nom, campagne] of [['neuve', null], ['remplie', campagneRemplie()]]) {
    const page = await nouvelleFenetre();
    await charger(page, campagne);
    const attendu = rendrePanneauCampagne({ reserve: reserveDepart, campagne }, {});
    const ecart = await page.evaluate(html => {
      const doc = new DOMParser().parseFromString(html, 'text/html'), sortie = [];
      const racine = document.querySelector('#panneau-campagne .panneau-campagne');
      const compte = (r, sel) => r.querySelectorAll(sel).length;
      for (const sel of [...new Set([...doc.querySelectorAll('[id]')].map(e => '#' + CSS.escape(e.id)))]) if (compte(racine, sel) !== 1) sortie.push(`${sel} : ${compte(racine, sel)} exemplaire(s)`);
      for (const a of new Set([...doc.querySelectorAll('[data-action]')].map(e => e.dataset.action))) {
        const sel = `[data-action="${a}"]`;
        if (compte(racine, sel) !== compte(doc, sel)) sortie.push(`${sel} : ${compte(racine, sel)} pour ${compte(doc, sel)}`);
      }
      // Les zones de dés se remplissent après le rendu (sondage, boutons « Lancer ») : leurs libellés ne sont pas ceux du rendu brut.
      const texte = r => [...r.querySelectorAll('legend, summary, button, label')].filter(e => !e.closest('.saisie-des') && !e.matches('.bouton-lancer')).map(e => e.textContent.replace(/\s+/g, ' ').trim()).sort();
      const a = texte(doc), b = texte(racine);
      if (JSON.stringify(a) !== JSON.stringify(b)) sortie.push(`libellés différents : ${a.filter(x => !b.includes(x)).join(' | ')} / ${b.filter(x => !a.includes(x)).join(' | ')}`);
      const ids = [...document.querySelectorAll('[id]')].map(e => e.id);
      for (const id of new Set(ids.filter((x, i) => ids.indexOf(x) !== i))) sortie.push(`id « ${id} » en double dans la page`);
      return sortie;
    }, attendu);
    for (const e of ecart) defauts.push(`commandes (${nom}) : ${e}`);
    await page.context().close();
  }

  // ---------------------------------------------------------------- Détail et marque des cartes
  {
    const page = await nouvelleFenetre();
    await charger(page, null);
    const detail = b => carteDe(page, b).locator('small').innerText();
    assert.equal(await detail('patron'), 'aucun');
    assert.match(await detail('contacts'), /^0 contact/);
    assert.match(await detail('subtilite'), /inactive/);
    await charger(page, campagneRemplie());
    assert.equal(await detail('patron'), C.PATRONS_PREDEFINIS[0].nom);
    assert.match(await detail('contacts'), /^4 contacts/);
    assert.match(await detail('mercenaires'), /^1 mercenaire(?!s)/);
    assert.match(await detail('evenements'), /^0 événement/);
    // Un événement tiré : le nombre suit.
    await (await au(page, '#des-evenement-entre-missions input[data-champ-des]')).fill('45');
    await page.locator('#tirer-evenement').click();
    await expect(page.locator('.liste-evenements li')).toHaveCount(1);
    assert.match(await detail('evenements'), /^1 événement(?!s)/);
    assert.deepEqual(await blocMontre(page), ['evenements'], 'le bloc choisi survit à l’action');
    // La marque de « Tables du MJ » tient tant qu'un tirage attend « Donner au Patron ».
    await expect(carteDe(page, 'tables').locator('.marque-propose')).toHaveCount(0);
    await (await au(page, '#des-table-ordo input[data-champ-des]')).fill('5');
    await page.locator('#tirer-table-ordo').click();
    await expect(page.locator('.tirage-patron')).toHaveCount(1);
    await expect(carteDe(page, 'tables').locator('.marque-propose')).toHaveCount(1);
    await expect(page.locator('.marque-propose')).toHaveCount(1);
    await montrer(page, 'patron');
    await expect(carteDe(page, 'tables').locator('.marque-propose')).toHaveCount(1); // le tirage attend toujours
    await (await au(page, '[data-action="donner-au-patron"]')).click();
    await expect(page.locator('.tirage-patron')).toHaveCount(0);
    await expect(page.locator('.marque-propose')).toHaveCount(0);
    assert.deepEqual(page.erreurs, []);
    await page.context().close();
  }

  // ---------------------------------------------------------------- CA11 : un bloc, saisies gardées, bloc gardé, refus qui montre son bloc
  {
    const page = await nouvelleFenetre();
    await charger(page, campagneRemplie());
    assert.deepEqual(await blocMontre(page), ['patron']);
    const saisir = async () => {
      await (await au(page, '#camp-patron-notes')).fill('note à garder');
      await (await au(page, '#camp-inf-motif')).fill('motif du ±');
      await (await au(page, '#camp-contact-nom')).fill('Nom saisi');
      await (await au(page, '#des-evenement-entre-missions input[data-champ-des]')).fill('45');
      await (await au(page, '#camp-act-competence')).fill('Logique');
      await (await au(page, '#camp-req-ressource')).fill('un vaisseau');
    };
    const verifier = async (etape, bloc) => {
      assert.deepEqual(await blocMontre(page), [bloc], `${etape} : bloc montré`);
      await expect(carteDe(page, bloc)).toHaveAttribute('aria-pressed', 'true');
      assert.equal(await page.locator('#panneau-campagne [data-zone="bas"] [aria-pressed="true"]').count(), 1);
      const lu = async (sel) => (await au(page, sel)).inputValue();
      assert.equal(await lu('#camp-patron-notes'), 'note à garder', `${etape} : notes du Patron`);
      assert.equal(await lu('#camp-inf-motif'), 'motif du ±', `${etape} : motif`);
      assert.equal(await lu('#camp-contact-nom'), 'Nom saisi', `${etape} : nom du contact`);
      assert.equal(await lu('#des-evenement-entre-missions input[data-champ-des]'), '45', `${etape} : dé de l’événement`);
      assert.equal(await lu('#camp-act-competence'), 'Logique', `${etape} : compétence de l’activité`);
      assert.equal(await lu('#camp-req-ressource'), 'un vaisseau', `${etape} : ressource demandée`);
      await montrer(page, bloc); // on remet le bloc vérifié : la lecture a pu en ouvrir d'autres
    };
    await saisir();
    await montrer(page, 'contacts');
    await verifier('changement de bloc', 'contacts');
    // Action d'un autre bloc (Contacts) : le re-rendu garde le bloc, les saisies et les dés.
    await page.locator('[data-action="modifier-influence-contact"][data-delta="1"]').first().click();
    await expect(page.locator('#journal-campagne')).toContainText('motif du ±'); // le motif de Influence est lu par le ± des contacts, bloc caché
    await verifier('après une action', 'contacts');
    // Changement du participant d'une activité : re-rendu, bloc et saisies gardés.
    await montrer(page, 'activites');
    await page.locator('#camp-act-participant').selectOption('psy');
    assert.equal(await valeur(page, '#camp-act-participant'), 'psy');
    await verifier('après le changement de participant', 'activites');
    // Aller-retour vers un autre onglet.
    await page.locator('#onglet-jouer').click();
    await page.locator('#onglet-campagne').click();
    await verifier('après un aller-retour d’onglet', 'activites');
    await page.locator('#onglet-bibliotheque').click();
    await page.locator('#onglet-campagne').click();
    await verifier('après un passage par la Bibliothèque', 'activites');

    // Refus, dans le bloc même : message dans la zone, focus dans la case.
    await montrer(page, 'activites');
    await page.locator('#lancer-activite').click();
    const refus = async (etape, bloc, zone, champ) => {
      assert.deepEqual(await blocMontre(page), [bloc], `${etape} : le bloc de la saisie refusée est montré`);
      assert.equal(await page.locator('#refus-de').count(), 1, `${etape} : un seul #refus-de dans la page`);
      assert.equal(await page.locator(`${zone} #refus-de`).count(), 1, `${etape} : le motif est dans sa zone`);
      assert.ok(await page.locator('#refus-de').isVisible(), `${etape} : motif visible`);
      const foc = await page.evaluate(() => { const a = document.activeElement; return { id: a?.id, visible: Boolean(a?.checkVisibility?.()), cache: Boolean(a?.closest('[hidden]')), invalide: a?.getAttribute('aria-invalid') }; });
      assert.equal(foc.visible && !foc.cache, true, `${etape} : le focus est sur un élément visible`);
      if (champ) assert.equal(foc.id, champ, `${etape} : focus dans la case`); else assert.ok(await page.evaluate(z => document.activeElement.closest(z) !== null && document.activeElement.matches('input[data-champ-des]'), zone), `${etape} : focus dans une case de la zone`);
      assert.equal(foc.invalide, 'true');
    };
    await refus('Activités, bloc déjà montré', 'activites', '#des-activite');
    // « Lancer l'activité » vide : la première case est celle qui a le focus ; on la remplit : le motif disparaît à la saisie suivante.
    await page.keyboard.type('5');
    await expect(page.locator('#refus-de')).toHaveCount(0);
    // Saisie refusée d'un bloc caché (clic programmatique, comme le ferait un autre geste) : son bloc est montré.
    for (const [depuis, bouton, bloc, zone, champ] of [
      ['patron', '#tirer-table-iggj', 'tables', '#des-table-inquisition-mj', null],
      ['influence', '#lancer-requisition', 'requisition', '#des-requisition', null],
      ['contacts', '#lancer-debriefing', 'requisition', '#des-debriefing', null],
      ['mercenaires', '#tirer-table-mrg', 'tables', '#des-table-mrg', null],
      ['patron', '#delai-recherche-archive', 'archives', '#des-delai-archive', 'camp-arch-jet']
    ]) {
      await montrer(page, depuis);
      await page.evaluate(s => document.querySelector(s).click(), bouton);
      await refus(`depuis ${depuis}, ${bouton}`, bloc, zone, champ);
      await page.keyboard.type('5');
      await expect(page.locator('#refus-de'), `${bloc} : le motif disparaît à la saisie suivante`).toHaveCount(0);
    }
    // Le motif d'une zone cède aussi la place au suivant : un seul #refus-de.
    await montrer(page, 'patron');
    await page.evaluate(() => document.querySelector('#tirer-table-ordo').click());
    await page.evaluate(() => document.querySelector('#delai-recherche-archive').click());
    assert.equal(await page.locator('#refus-de').count(), 1);
    assert.deepEqual(page.erreurs, []);
    await page.context().close();
  }

  // ---------------------------------------------------------------- Recherche d'archives : le motif de la relance cède quand la recherche aboutit
  {
    const page = await nouvelleFenetre();
    await charger(page, campagneRemplie());
    await (await au(page, '#camp-arch-jet')).fill('10');
    await page.locator('#delai-recherche-archive').click();
    await expect(page.locator('#des-delai-archive #refus-de')).toContainText('10 naturel');
    await page.locator('#camp-arch-jet').fill('5');
    await page.locator('#delai-recherche-archive').click();
    await expect(page.locator('#message')).toContainText('1d10=5');
    await expect(page.locator('#refus-de')).toHaveCount(0);
    await expect(page.locator('#panneau-campagne [aria-invalid="true"]')).toHaveCount(0);
    await page.context().close();
  }

  // ---------------------------------------------------------------- Défilement gardé d'un onglet à l'autre ; blocs de Jouer et de Campagne indépendants
  {
    const page = await nouvelleFenetre();
    let camp = campagnePire();
    for (let i = 0; i < 30; i++) camp = C.ajouterContact(camp, { nom: `Témoin ${i}`, factionId: f[0].id, persoId: 'psy', influence: 1, role: '' });
    await charger(page, camp);
    const places = () => page.evaluate(() => ['#carte-campagne', '#journal-campagne'].map(s => document.querySelector(s).scrollTop));
    await page.evaluate(() => { for (const s of ['#carte-campagne', '#journal-campagne']) document.querySelector(s).scrollTop = 120; });
    assert.deepEqual(await places(), [120, 120], 'le montage fait défiler les deux cases');
    await page.waitForTimeout(100);
    await page.locator('#onglet-jouer').click();
    await page.locator('#onglet-campagne').click();
    assert.deepEqual(await places(), [120, 120], 'défilement gardé après un aller-retour d’onglet');
    await montrer(page, 'contacts');
    assert.equal((await places())[0], 0, 'un autre bloc se lit depuis son début');

    await page.locator('#onglet-preparer').click();
    await page.locator('#panneau-preparer input[type="checkbox"][data-compo]').first().check();
    await page.locator('#composer').click();
    await page.locator('#onglet-jouer').click();
    const deJouer = () => page.evaluate(() => [...document.querySelectorAll('#panneau-jouer [data-bloc]:not([hidden])')].map(b => b.dataset.bloc));
    await page.locator('#panneau-jouer [data-choisir-bloc="journal"]').click();
    assert.deepEqual(await deJouer(), ['journal']);
    await page.locator('#onglet-campagne').click();
    assert.deepEqual(await blocMontre(page), ['contacts'], 'une carte de Jouer ne change pas le bloc de Campagne');
    await montrer(page, 'mercenaires');
    assert.deepEqual(await deJouer(), ['journal'], 'une carte de Campagne ne change pas le bloc de Jouer');
    assert.deepEqual(await blocMontre(page), ['mercenaires']);
    assert.deepEqual(page.erreurs, []);
    await page.context().close();
  }

  // ---------------------------------------------------------------- Une autre sauvegarde chargée : rien de l'ancienne campagne ne reste à l'écran
  {
    const page = await nouvelleFenetre();
    await charger(page, null);
    await (await au(page, '#camp-patron-notes')).fill('note de l’ancienne campagne');
    await (await au(page, '#camp-inf-motif')).fill('ancien motif');
    await (await au(page, '#des-evenement-entre-missions input[data-champ-des]')).fill('45');
    await (await au(page, '#camp-act-participant')).selectOption('psy');
    await (await au(page, '#des-table-ordo input[data-champ-des]')).fill('5');
    await page.locator('#tirer-table-ordo').click();
    await expect(page.locator('.marque-propose')).toHaveCount(1);
    const fichier = { jeu: 'imperium', format: FORMAT_FICHIER, formatVersion: VERSION_FICHIER, contenu: { ...depart, reserve: reserveDepart, campagne: null, rencontre: null } };
    await page.locator('#fichier-import').setInputFiles({ name: 'autre.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(fichier)) });
    await expect(page.locator('#message')).toContainText('Sauvegarde chargée');
    await page.locator('#onglet-campagne').click();
    assert.equal(await page.locator('.marque-propose, .tirage-patron').count(), 0, 'le tirage de l’ancienne campagne est oublié');
    for (const sel of ['#camp-patron-notes', '#camp-inf-motif', '#des-evenement-entre-missions input[data-champ-des]']) assert.equal(await valeur(page, sel), '', `${sel} vidé`);
    assert.notEqual(await valeur(page, '#camp-act-participant'), 'psy', 'participant par défaut');
    assert.deepEqual(await blocMontre(page), ['patron'], 'Patron montré par défaut');
    assert.deepEqual(page.erreurs, []);
    await page.context().close();
  }

  // ---------------------------------------------------------------- CA12 : boutons « Lancer » des neuf zones, contraste des deux thèmes
  {
    const page = await nouvelleFenetre();
    await charger(page, campagneRemplie());
    await au(page, '[data-action="activer-subtilite"][data-actif="1"]').then(b => b.click()); // la zone de la jauge n'a de cases qu'avec la Subtilité
    await expect(page.locator('.subtilite-etat')).toContainText('Active');
    assert.equal(await page.locator('#panneau-campagne [data-zone-des], #panneau-campagne #des-delai-archive').count(), 9, 'neuf zones de dés');
    let total = 0;
    for (const bloc of BLOCS_AVEC_DES) {
      await montrer(page, bloc);
      const cases = await page.evaluate(b => [...document.querySelectorAll(`#panneau-campagne [data-bloc="${b}"] input[data-champ-des]`)].map(el => {
        const s = el.nextElementSibling;
        return { id: el.id, des: el.dataset.des, bouton: s?.tagName === 'BUTTON' ? s.textContent.trim() : null, aria: s?.getAttribute?.('aria-label'), titre: s?.title ?? '', visible: s?.checkVisibility?.() };
      }), bloc);
      assert.ok(cases.length > 0, `aucune case de dé dans ${bloc}`);
      for (const c of cases) {
        assert.equal(c.bouton, 'Lancer', `la case ${c.id} n'a pas de bouton « Lancer » à côté`);
        assert.equal(c.aria, `Lancer (${c.des})`, `aria-label de ${c.id}`);
        assert.ok(c.titre.length > 0 && c.visible, `title et visibilité du bouton de ${c.id}`);
      }
      total += cases.length;
    }
    const zonesAvecCases = await page.evaluate(() => [...document.querySelectorAll('#panneau-campagne [data-zone-des], #panneau-campagne #des-delai-archive')].filter(z => z.querySelector('input[data-champ-des]')).length);
    assert.equal(zonesAvecCases, 9, 'les neuf zones ont leur case et leur bouton « Lancer »');
    assert.ok(total >= 10, `cases de dés comptées : ${total}`);
    // Le bouton « Lancer » remplit la case (déjà géré par le socle) dans un bloc montré par une carte.
    await montrer(page, 'evenements');
    await page.locator('#des-evenement-entre-missions .bouton-lancer').first().click();
    assert.match(await valeur(page, '#des-evenement-entre-missions input[data-champ-des]'), /^\d+$/);
    // Tirage en attente : la marque est aussi sous contraste.
    await (await au(page, '#des-table-ordo input[data-champ-des]')).fill('5');
    await page.locator('#tirer-table-ordo').click();
    await expect(page.locator('.tirage-patron')).toHaveCount(1);
    for (const theme of ['light', 'dark']) {
      for (const bloc of BLOCS) {
        await montrer(page, bloc);
        for (const d of await contrastes(page, theme)) defauts.push(`contraste (${bloc}) ${d}`);
      }
    }
    await montrer(page, 'archives');
    await page.locator('details.tarifs-services > summary').click();
    for (const theme of ['light', 'dark']) for (const d of await contrastes(page, theme)) defauts.push(`contraste (tarifs ouverts) ${d}`);
    assert.deepEqual(page.erreurs, []);
    await page.context().close();
  }

  // ---------------------------------------------------------------- 1 000 et 390 px : rien ne dépasse en largeur, tout reste atteignable
  for (const largeur of [1000, 390]) {
    const page = await nouvelleFenetre(largeur, 800);
    await charger(page, campagnePire(), reserveLongue);
    for (const [bloc, tarifs] of [...BLOCS.map(b => [b, false]), ['archives', true]]) {
      await montrer(page, bloc);
      if (tarifs) await page.locator('details.tarifs-services > summary').click();
      assert.equal(await page.locator('details.tarifs-services[open]').count(), tarifs ? 1 : 0, 'tarifs ouverts au second passage seulement');
      // Le journal garde sa hauteur, même à côté (ou au-dessous) d'un bloc court, et reste dans son cadre.
      const j = await page.evaluate(() => { const ol = document.querySelector('#journal-campagne'), c = ol.closest('.cadre').getBoundingClientRect(); return { haut: ol.clientHeight, contenu: ol.scrollHeight, sort: ol.getBoundingClientRect().bottom - c.bottom }; });
      if (j.haut < Math.min(j.contenu, 300) || j.sort > 1) defauts.push(`${largeur} px — ${bloc} : journal écrasé (${j.haut} px pour ${j.contenu}, sort du cadre de ${Math.round(j.sort)})`);
      const ecart = await page.evaluate(({ bloc, largeur }) => {
        const out = [], doc = document.documentElement, carte = document.querySelector('#carte-campagne');
        if (doc.scrollWidth > innerWidth) out.push(`page ${doc.scrollWidth} pour ${innerWidth}`);
        for (const z of document.querySelectorAll('#panneau-campagne [data-zone]')) if (z.scrollWidth > z.clientWidth + 1) out.push(`zone ${z.dataset.zone} dépasse : ${z.scrollWidth} pour ${z.clientWidth}`);
        const cr = carte.getBoundingClientRect();
        for (const el of document.querySelectorAll('#panneau-campagne [data-bloc]:not([hidden]) :is(input, select, textarea, button, summary), #panneau-campagne [data-zone="bas"] button, #panneau-campagne [data-zone="droite"] :is(h2, ol, p)')) {
          if (el.closest('details:not([open])') && !el.matches('summary')) continue;
          el.scrollIntoView({ block: 'nearest', inline: 'nearest' });
          const b = el.getBoundingClientRect();
          const dansCarte = el.closest('#carte-campagne');
          if (!el.checkVisibility() || !b.width || b.left < -1 || b.right > innerWidth + 1 || (dansCarte && (b.left < cr.left - 1 || b.right > cr.right + 1))) out.push(`${el.localName}${el.id ? '#' + el.id : ''}${el.dataset.action ? `[${el.dataset.action}]` : ''} hors de la largeur`);
        }
        if (carte.scrollWidth > carte.clientWidth + 1) out.push(`bloc défile en largeur (${carte.scrollWidth} pour ${carte.clientWidth}) : permis, tout est atteignable`);
        return out.filter(t => !t.startsWith('bloc défile'));
      }, { bloc, largeur });
      for (const e of ecart) defauts.push(`${largeur} px — ${bloc} : ${e}`);
    }
    assert.deepEqual(page.erreurs, []);
    await page.context().close();
  }

  console.log('Hauteurs mesurées (contenu/case, en px) :');
  for (const h of hauteurs) console.log('  ' + h);
  if (signalements.length) { console.log('Signalé (pire cas, hors critère) :'); for (const s of signalements) console.log('  ' + s); }
  assert.deepEqual(defauts, [], `\n${defauts.join('\n')}`);
  console.log('Écran Campagne d’Imperium : CA10, CA11 et CA12 verts.');
} finally { await browser.close(); await serveur.close(); }
