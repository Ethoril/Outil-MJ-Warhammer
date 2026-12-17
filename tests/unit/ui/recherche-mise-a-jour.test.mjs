import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  rechercherMiseAJour,
  appliquerMiseAJour,
  brancherBoutonMiseAJour,
} from '../../../js/ui/recherche-mise-a-jour.js';

// Bouton « Rechercher une mise à jour » repris de la version mobile des fiches (js/mobile/pwa.js).

function worker(state = 'installed') {
  const listeners = new Set();
  const messages = [];
  return {
    state,
    messages,
    postMessage(m) { messages.push(m); },
    addEventListener(type, fn) { if (type === 'statechange') listeners.add(fn); },
    removeEventListener(type, fn) { listeners.delete(fn); },
    passerA(etat) { this.state = etat; listeners.forEach(fn => fn()); },
  };
}

function navigateur({ registration = null, controller = {}, getRegistrationLeve = false } = {}) {
  const ecouteurs = [];
  return {
    ecouteurs,
    serviceWorker: {
      controller,
      async getRegistration() {
        if (getRegistrationLeve) throw new Error('refus');
        return registration;
      },
      addEventListener(type, fn, options) { ecouteurs.push({ type, fn, options }); },
    },
  };
}

const sansDelai = { setTimeoutRef: () => 0, clearTimeoutRef: () => {} };

test('sans service worker (localhost), la recherche se dit indisponible', async () => {
  const r1 = await rechercherMiseAJour({ navigatorRef: {}, ...sansDelai });
  assert.equal(r1.etat, 'indisponible');
  assert.match(r1.message, /indisponible/);
  const r2 = await rechercherMiseAJour({ navigatorRef: navigateur({ registration: null }), ...sansDelai });
  assert.equal(r2.etat, 'indisponible');
});

test('aucun nouveau worker : « Aucune mise à jour disponible. »', async () => {
  let appels = 0;
  const registration = { installing: null, waiting: null, async update() { appels++; } };
  const r = await rechercherMiseAJour({ navigatorRef: navigateur({ registration }), ...sansDelai });
  assert.equal(appels, 1, 'update() est appelé');
  assert.deepEqual(r, { etat: 'aucune', message: 'Aucune mise à jour disponible.' });
});

test('worker en attente déjà présent : mise à jour disponible', async () => {
  const registration = { installing: null, waiting: worker(), async update() {} };
  const r = await rechercherMiseAJour({ navigatorRef: navigateur({ registration }), ...sansDelai });
  assert.deepEqual(r, { etat: 'disponible', message: 'Mise à jour disponible.' });
});

test('première installation (aucun contrôleur) : ce n’est pas une mise à jour', async () => {
  const registration = { installing: null, waiting: worker(), async update() {} };
  const r = await rechercherMiseAJour({ navigatorRef: navigateur({ registration, controller: null }), ...sansDelai });
  assert.equal(r.etat, 'aucune');
});

test('update() rend la main pendant l’installation : on attend la fin avant de conclure', async () => {
  const nouveau = worker('installing');
  const registration = {
    installing: null,
    waiting: null,
    async update() { this.installing = nouveau; },
  };
  const promesse = rechercherMiseAJour({ navigatorRef: navigateur({ registration }), ...sansDelai });
  await new Promise(r => setImmediate(r));
  registration.installing = null;
  registration.waiting = nouveau;
  nouveau.passerA('installed');
  const r = await promesse;
  assert.equal(r.etat, 'disponible');
});

test('installation qui dépasse l’attente : téléchargement en cours', async () => {
  const nouveau = worker('installing');
  const registration = { installing: null, waiting: null, async update() { this.installing = nouveau; } };
  const r = await rechercherMiseAJour({
    navigatorRef: navigateur({ registration }),
    setTimeoutRef: fn => { setImmediate(fn); return 1; },
    clearTimeoutRef: () => {},
  });
  assert.equal(r.etat, 'telechargement');
  assert.equal(r.message, 'Mise à jour en cours de téléchargement : elle sera proposée dès qu’elle sera prête.');
});

test('installation avortée : téléchargement interrompu', async () => {
  const nouveau = worker('installing');
  const registration = { installing: null, waiting: null, async update() { this.installing = nouveau; } };
  const promesse = rechercherMiseAJour({ navigatorRef: navigateur({ registration }), ...sansDelai });
  await new Promise(r => setImmediate(r));
  nouveau.passerA('redundant');
  const r = await promesse;
  assert.deepEqual(r, { etat: 'interrompue', message: 'Téléchargement de la mise à jour interrompu. Réessayez.' });
});

test('update() qui échoue (hors connexion)', async () => {
  const registration = { installing: null, waiting: null, async update() { throw new TypeError('Failed to fetch'); } };
  const r = await rechercherMiseAJour({ navigatorRef: navigateur({ registration }), ...sansDelai });
  assert.deepEqual(r, { etat: 'hors-ligne', message: 'Recherche de mise à jour impossible hors connexion.' });
});

test('appliquer : message wfrp-activate-update au worker en attente, rechargement au changement de contrôleur', async () => {
  const enAttente = worker();
  const nav = navigateur({ registration: { waiting: enAttente } });
  let recharges = 0;
  const ok = await appliquerMiseAJour({ navigatorRef: nav, locationRef: { reload() { recharges++; } } });
  assert.equal(ok, true);
  assert.deepEqual(enAttente.messages, [{ type: 'wfrp-activate-update' }]);
  const ecoute = nav.ecouteurs.find(e => e.type === 'controllerchange');
  assert.ok(ecoute, 'écoute controllerchange');
  assert.equal(recharges, 0, 'pas de rechargement avant l’activation');
  ecoute.fn();
  assert.equal(recharges, 1);
});

test('appliquer sans worker en attente : rien ne se passe', async () => {
  const nav = navigateur({ registration: { waiting: null } });
  assert.equal(await appliquerMiseAJour({ navigatorRef: nav, locationRef: { reload() { throw new Error('non'); } } }), false);
  assert.equal(await appliquerMiseAJour({ navigatorRef: {}, locationRef: { reload() { throw new Error('non'); } } }), false);
});

function element() {
  const ecouteurs = {};
  const attributs = {};
  return {
    textContent: '', disabled: false, hidden: true,
    setAttribute(k, v) { attributs[k] = String(v); },
    getAttribute(k) { return attributs[k] ?? null; },
    addEventListener(t, fn) { (ecouteurs[t] ||= []).push(fn); },
    removeEventListener(t, fn) { ecouteurs[t] = (ecouteurs[t] || []).filter(f => f !== fn); },
    cliquer() { return Promise.all((ecouteurs.click || []).map(fn => fn())); },
    nbEcouteurs(t) { return (ecouteurs[t] || []).length; },
  };
}

test('bouton : libellé, désactivation pendant la recherche, résultat affiché, rappel si disponible', async () => {
  const bouton = element();
  const statut = element();
  let liberer;
  const rechercher = () => new Promise(r => { liberer = r; });
  let disponibles = 0;
  const branche = brancherBoutonMiseAJour({ bouton, statut, rechercher, surDisponible: () => { disponibles++; } });
  assert.equal(bouton.textContent, 'Rechercher une mise à jour');
  const clic = bouton.cliquer();
  assert.equal(bouton.textContent, 'Recherche en cours…');
  assert.equal(bouton.disabled, true);
  assert.equal(bouton.getAttribute('aria-busy'), 'true');
  assert.equal(statut.textContent, 'Recherche de mise à jour en cours…');
  assert.equal(statut.hidden, false);
  await bouton.cliquer(); // second clic ignoré pendant la recherche
  liberer({ etat: 'disponible', message: 'Mise à jour disponible.' });
  await clic;
  assert.equal(bouton.textContent, 'Rechercher une mise à jour');
  assert.equal(bouton.disabled, false);
  assert.equal(bouton.getAttribute('aria-busy'), 'false');
  assert.equal(statut.textContent, 'Mise à jour disponible.');
  assert.equal(disponibles, 1);
  branche.detach();
  assert.equal(bouton.nbEcouteurs('click'), 0);
});

test('bouton : sans mise à jour, pas de rappel ; une recherche qui lève s’affiche hors connexion', async () => {
  const bouton = element();
  const statut = element();
  let disponibles = 0;
  let reponse = { etat: 'aucune', message: 'Aucune mise à jour disponible.' };
  brancherBoutonMiseAJour({ bouton, statut, rechercher: async () => { if (!reponse) throw new Error('x'); return reponse; }, surDisponible: () => { disponibles++; } });
  await bouton.cliquer();
  assert.equal(statut.textContent, 'Aucune mise à jour disponible.');
  reponse = null;
  await bouton.cliquer();
  assert.equal(statut.textContent, 'Recherche de mise à jour impossible hors connexion.');
  assert.equal(bouton.disabled, false);
  assert.equal(disponibles, 0);
});

test('le bouton est présent dans les menus des quatre jeux et le module est en cache hors ligne', () => {
  const lire = p => readFileSync(new URL(`../../../${p}`, import.meta.url), 'utf8');
  for (const page of ['index.html', 'cthulhu/index.html', 'imperium/index.html', 'ombre/index.html']) {
    const html = lire(page);
    assert.match(html, /id="btn-maj-recherche"[^>]*>Rechercher une mise à jour</, page);
    assert.match(html, /id="maj-statut"[^>]*role="status"|role="status"[^>]*id="maj-statut"/, page);
  }
  for (const page of ['cthulhu/index.html', 'imperium/index.html', 'ombre/index.html']) {
    assert.match(lire(page), /id="btn-maj-appliquer"[^>]*hidden[^>]*>Actualiser</, page);
  }
  assert.match(lire('sw.js'), /'\.\/js\/ui\/recherche-mise-a-jour\.js'/);
});

test('jeux : « Actualiser » est refusé quand la séance n’est pas sauvegardée', async () => {
  const { brancherMiseAJourJeu } = await import('../../../js/ui/recherche-mise-a-jour.js');
  const els = { 'btn-maj-recherche': element(), 'maj-statut': element(), 'btn-maj-appliquer': element(), 'statut-sauvegarde': element() };
  // Libellé volontairement en contradiction avec la dernière écriture.
  els['statut-sauvegarde'].textContent = 'Sauvegardé à 12:00:00';
  let ok = false;
  const documentRef = { getElementById: id => els[id] ?? null };
  const avant = globalThis.navigator;
  const enAttente = worker();
  Object.defineProperty(globalThis, 'navigator', { value: navigateur({ registration: { waiting: enAttente } }), configurable: true });
  try {
    brancherMiseAJourJeu(documentRef, { actualisable: async () => ok, confirmee: () => ok });
    await els['btn-maj-appliquer'].cliquer();
    assert.deepEqual(enAttente.messages, [], 'aucune activation');
    assert.match(els['maj-statut'].textContent, /^Mise à jour reportée/);
    els['statut-sauvegarde'].textContent = 'Sans sauvegarde : SecurityError';
    ok = true;
    await els['btn-maj-appliquer'].cliquer();
    assert.deepEqual(enAttente.messages, [{ type: 'wfrp-activate-update' }]);
  } finally {
    Object.defineProperty(globalThis, 'navigator', { value: avant, configurable: true });
  }
});

test('jeux : une mise à jour finie après l’attente est proposée à l’annonce « wfrp-update-ready »', async () => {
  const { brancherMiseAJourJeu } = await import('../../../js/ui/recherche-mise-a-jour.js');
  const els = { 'btn-maj-recherche': element(), 'maj-statut': element(), 'btn-maj-appliquer': element() };
  const avant = globalThis.navigator;
  const nav = navigateur({ registration: { waiting: null } });
  Object.defineProperty(globalThis, 'navigator', { value: nav, configurable: true });
  try {
    brancherMiseAJourJeu({ getElementById: id => els[id] ?? null });
    const ecoute = nav.ecouteurs.find(e => e.type === 'message');
    assert.ok(ecoute, 'écoute les messages du service worker');
    ecoute.fn({ data: { type: 'autre' } });
    assert.equal(els['btn-maj-appliquer'].hidden, true);
    ecoute.fn({ data: { type: 'wfrp-update-ready' } });
    assert.equal(els['btn-maj-appliquer'].hidden, false);
    assert.equal(els['maj-statut'].textContent, 'Mise à jour disponible.');
  } finally {
    Object.defineProperty(globalThis, 'navigator', { value: avant, configurable: true });
  }
});

test('nouvelle action entre activation et changement de contrôleur, actualisation différée puis reprise', async () => {
  const registration = { waiting: worker() };
  const nav = navigateur({ registration });
  let ok = true, reports = 0, recharges = 0;
  const options = { navigatorRef: nav, locationRef: { reload() { recharges++; } },
    sortie: { actualisable: async () => ok, confirmee: () => ok }, reporter: () => reports++ };
  assert.equal(await appliquerMiseAJour(options), true);
  ok = false;
  registration.waiting = null;
  await nav.ecouteurs.find(e => e.type === 'controllerchange').fn();
  assert.deepEqual([reports, recharges], [1, 0]);
  ok = true;
  assert.equal(await appliquerMiseAJour(options), true);
  assert.equal(recharges, 1);
});
