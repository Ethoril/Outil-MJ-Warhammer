/** Appareils simulés pour les essais de synchronisation : chacun a son navigateur, son origine, son service worker, sa session
 * Firebase et son propre lien réseau, que le test coupe, gèle ou rend muet. Émulateurs Auth et RTDB locaux seulement. */
import net from 'node:net';
import { readFile } from 'node:fs/promises';
import { expect } from 'playwright/test';
import { launchBrowser } from './browser.mjs';
import { startStaticServer, UNSAFE_PORTS } from './static-server.mjs';

const lieu = texte => { const [host, port] = texte.split(':'); return { host, port: Number(port) }; };
export const BASE = lieu(process.env.FIREBASE_DATABASE_EMULATOR_HOST || '127.0.0.1:9000');
export const AUTH = lieu(process.env.FIREBASE_AUTH_EMULATOR_HOST || '127.0.0.1:9099');
for (const { host } of [BASE, AUTH]) if (!['127.0.0.1', 'localhost'].includes(host)) throw new Error('émulateurs strictement locaux');

const MOT_DE_PASSE = 'motdepasse';

/** Relais TCP entre un appareil et un service. États : `ouvert` ; `coupe` (liens rompus, nouveaux refusés) ;
 * `gel` (rien ne passe, rien n'est rompu : le retard part au dégel) ; `sans-retour` (l'appareil parle, n'entend plus rien). */
async function creerRelais(cible, reseau) {
  // La base annonce sa propre adresse, que le SDK garde pour se reconnecter : sans la remplacer (à longueur égale, les trames
  // restent justes), l'appareil contournerait le relais.
  const adresse = Buffer.from(`${cible.host}:${cible.port}`);
  const deguiser = morceau => {
    for (let i = morceau.indexOf(adresse); i >= 0; i = morceau.indexOf(adresse, i + 1)) morceau.write(`${cible.host}:${serveur.address().port}`, i);
    return morceau;
  };
  const paires = new Set();
  const serveur = net.createServer(client => {
    if (reseau.etat === 'coupe') { client.destroy(); return; }
    const amont = net.connect(cible);
    const paire = { client, amont, attente: [] };
    paires.add(paire);
    const fin = () => { paires.delete(paire); client.destroy(); amont.destroy(); };
    for (const [de, vers] of [[client, amont], [amont, client]]) {
      de.on('data', recu => {
        const morceau = de === amont ? deguiser(recu) : recu;
        if (reseau.etat === 'gel') paire.attente.push([vers, morceau]);
        else if (!(reseau.etat === 'sans-retour' && de === amont)) vers.write(morceau);
      });
      de.on('error', fin);
      de.on('close', fin);
    }
  });
  // Port de même longueur que celui de la base
  const debut = 10 ** (String(cible.port).length - 1);
  for (let essai = 0; !serveur.listening; essai++) {
    const port = Math.max(debut, 1024) + Math.floor(Math.random() * (Math.min(debut * 10, 65_536) - Math.max(debut, 1024)));
    if (UNSAFE_PORTS.has(port)) continue;
    await new Promise((ok, non) => {
      serveur.once('error', e => (essai < 50 ? ok() : non(e)));
      serveur.listen(port, '127.0.0.1', ok);
    });
  }
  return {
    port: serveur.address().port,
    rompre() { for (const { client, amont } of [...paires]) { client.destroy(); amont.destroy(); } },
    vider() { for (const p of paires) for (const [vers, morceau] of p.attente.splice(0)) vers.write(morceau); },
    fermer() { this.rompre(); serveur.close(); }
  };
}

const rest = (chemin, espace, options = {}) => fetch(`http://${BASE.host}:${BASE.port}/${chemin}.json?ns=${espace}&access_token=owner`, options);

/** Compte neuf et base vide, avec les vraies règles du dépôt. */
export async function creerCompte(nom) {
  const espace = `demo-${nom}-${Date.now()}`, courriel = `${espace}@essai.test`;
  const regles = await rest('.settings/rules', espace, { method: 'PUT', body: await readFile(new URL('../../firebase.database.rules.json', import.meta.url), 'utf8') });
  if (!regles.ok) throw new Error(`règles refusées : ${await regles.text()}`);
  const r = await fetch(`http://${AUTH.host}:${AUTH.port}/identitytoolkit.googleapis.com/v1/accounts:signUp?key=demo`, { method: 'POST',
    headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email: courriel, password: MOT_DE_PASSE, returnSecureToken: true }) });
  if (!r.ok) throw new Error(`compte refusé : ${await r.text()}`);
  const { localId: uid } = await r.json();
  return { espace, courriel, uid, enLigne: async jeu => (await rest(`jeux-v1/${uid}/${jeu}`, espace)).json() };
}

/** Remplace la seule configuration du projet : tout le reste (SDK, porte de connexion, dépôt, page) est le vrai. */
const configuration = (compte, ports) => `
import { initializeApp, getApps } from '/vendor/firebase/firebase-app.js';
import { getAuth, connectAuthEmulator } from '/vendor/firebase/firebase-auth.js';
export const FIREBASE_CONFIG = Object.freeze({ apiKey: 'demo', projectId: 'demo-outil-mj', databaseURL: 'http://127.0.0.1:${ports.base}?ns=${compte.espace}' });
connectAuthEmulator(getAuth(getApps()[0] || initializeApp(FIREBASE_CONFIG)), 'http://127.0.0.1:${ports.auth}', { disableWarnings: true });
`;
/** Page qui ouvre le compte une fois pour toutes, à la place de la fenêtre Google. */
const connexion = compte => `<!doctype html><title>Connexion d’essai</title><script type="module">
import '/js/core/firebase-config.js';
import { getAuth, signInWithEmailAndPassword } from '/vendor/firebase/firebase-auth.js';
await signInWithEmailAndPassword(getAuth(), '${compte.courriel}', '${MOT_DE_PASSE}');
document.title = 'ok';
</script>`;

export async function creerAppareil(nom, compte, jeu) {
  const reseau = { etat: 'ouvert' };
  const relais = { base: await creerRelais(BASE, reseau), auth: await creerRelais(AUTH, reseau) };
  const site = await startStaticServer({ pages: { '/js/core/firebase-config.js': {
    type: 'text/javascript; charset=utf-8', body: configuration(compte, { base: relais.base.port, auth: relais.auth.port }) }, '/connexion-essai': connexion(compte) } });
  const navigateur = await launchBrowser();
  const contexte = await navigateur.newContext({ viewport: { width: 1300, height: 900 }, compteFactice: false });
  const permis = new Set([site.port, relais.base.port, relais.auth.port].map(String));
  const appareil = { nom, contexte, erreurs: [], page: null, origine: `http://outil.localhost:${site.port}` };
  await contexte.route(url => !permis.has(url.port) && /^https?:$/.test(url.protocol), r => r.abort());

  const { origine } = appareil;
  const entree = await contexte.newPage();
  await entree.goto(`${origine}/connexion-essai`);
  await expect(entree).toHaveTitle('ok');
  await entree.close();

  Object.assign(appareil, {
    async ouvrir(delai = 15_000) {
      const page = appareil.page = await contexte.newPage();
      page.on('pageerror', e => appareil.erreurs.push(`${nom}, ${jeu} : ${e.message}`));
      await page.goto(`${origine}/${jeu}/`);
      await expect(page.locator('body[data-pret="1"]')).toHaveCount(1, { timeout: delai });
      return page;
    },
    /** `systeme` : le navigateur est prévenu (Wi-Fi coupé) ; sinon le lien tombe sans que l'appareil le sache. */
    async reseau(etat, { systeme = false } = {}) {
      const avant = reseau.etat;
      reseau.etat = etat;
      if (etat === 'coupe') for (const r of Object.values(relais)) r.rompre();
      if (etat === 'ouvert' && avant === 'gel') for (const r of Object.values(relais)) r.vider();
      if (systeme) await contexte.setOffline(etat !== 'ouvert');
    },
    statut: (texte, delai = 15_000) => expect(appareil.page.locator('#statut-synchro')).toHaveText(texte, { timeout: delai }),
    synchronise: delai => appareil.statut('Synchronisé avec le compte', delai),
    question: () => appareil.page.locator('dialog.synchro-jeu'),
    /** Séance enregistrée sur l'appareil, lue dans l'export du menu « Fichiers ». */
    async contenu() {
      const { page } = appareil;
      await page.locator('.fichiers').evaluate(d => { d.open = true; });
      const [fichier] = await Promise.all([page.waitForEvent('download'), page.locator('[data-action="exporter"]').click()]);
      return JSON.parse(await readFile(await fichier.path(), 'utf8')).contenu;
    },
    /** Met la page en sommeil ou la réveille, comme une tablette en veille. */
    async veille(dort) {
      appareil.cdp ??= await contexte.newCDPSession(appareil.page);
      await appareil.cdp.send('Page.setWebLifecycleState', { state: dort ? 'frozen' : 'active' });
    },
    /** Ajoute une marque au nom du premier profil, par le formulaire. Les marques s'accumulent : le nom dit de quoi la séance descend.
     * Une séance reçue à cet instant ferme la fiche (limite connue de la spec) : le geste recommence. Une question ouverte est remise à plus tard. */
    async marquer(marque) {
      const { page } = appareil, bref = { timeout: 1500 };
      for (let essai = 0; ; essai++) {
        try {
          if (await appareil.question().count()) await page.keyboard.press('Escape');
          await page.locator('[role="tab"][data-onglet="preparer"]').click(bref);
          await page.locator('[data-action="modifier-profil"]').first().click(bref);
          const champ = page.locator('#form-profil [name="nom"]');
          await champ.fill(`${await champ.inputValue(bref)} ${marque}`, bref);
          await page.locator('#form-profil [type="submit"]').click(bref);
          break;
        } catch (erreur) { if (essai === 5) throw erreur; }
      }
      await expect(page.locator('#panneau-preparer [data-profil] strong').first()).toContainText(marque);
    },
    titre: () => appareil.page.locator('#panneau-preparer [data-profil] strong').first().textContent(),
    /** Textes de toutes les versions précédentes gardées sur l'appareil. */
    versions: () => appareil.page.evaluate(async () => {
      const lire = r => new Promise((ok, non) => { r.onsuccess = () => ok(r.result); r.onerror = () => non(r.error); });
      const textes = [];
      for (const { name } of await indexedDB.databases()) {
        if (/firebase/i.test(name)) continue;
        const base = await lire(indexedDB.open(name));
        for (const magasin of base.objectStoreNames) {
          if (/restore/i.test(magasin)) textes.push(...(await lire(base.transaction(magasin).objectStore(magasin).getAll())).map(v => JSON.stringify(v)));
        }
        base.close();
      }
      return textes;
    }),
    async fermer() {
      await navigateur.close();
      for (const r of Object.values(relais)) r.fermer();
      await site.close();
    }
  });
  return appareil;
}
