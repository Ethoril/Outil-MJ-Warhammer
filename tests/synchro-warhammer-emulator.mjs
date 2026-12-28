/** Synchronisation de Warhammer entre deux appareils simulés : vraies pages, vrai SDK Firebase, vraies règles, émulateurs locaux.
 * Aller-retour, modification faite pendant l'ouverture, conflit annoncé une seule fois et réglé.
 *   firebase emulators:exec --only auth,database --project demo-outil-mj --non-interactive "node tests/synchro-warhammer-emulator.mjs" */
import assert from 'node:assert/strict';
import { creerAppareil, creerCompte } from './helpers/deux-appareils.mjs';
const pause = ms => new Promise(r => setTimeout(r, ms));
const compte = await creerCompte('warhammer');
const [A, B] = await Promise.all([creerAppareil('A', compte, 'warhammer'), creerAppareil('B', compte, 'warhammer')]);
const adresses = {};
async function ouvrir(x, attendre = true) {
  if (x.page) await x.page.close();
  const page = x.page = await x.contexte.newPage();
  page.on('pageerror', e => x.erreurs.push(`${x.nom} : ${e.message}`));
  await page.goto(`${adresses[x.nom]}/`);
  if (attendre) await connecte(x);
}
const statut = x => x.page.locator('#sync-status').textContent();
async function jusqua(f, quoi, delai = 20_000) {
  const fin = Date.now() + delai; let e;
  while (Date.now() < fin) { try { if (await f()) return; } catch (x) { e = x; } await pause(60); }
  throw new Error(`Attendu : ${quoi}${e ? ` (${e.message.split('\n')[0]})` : ''} ; A : ${await statut(A).catch(() => '?')} ; B : ${await statut(B).catch(() => '?')}`);
}
const store = (x, f, ...a) => x.page.evaluate(async ([src, args]) => { const { Store } = await import('/js/main.js'); return (0, eval)(`(${src})`)(Store, ...args); }, [String(f), a]);
const pv = (x, id) => store(x, (S, i) => S.listProfiles().find(p => p.id === i)?.hp ?? null, id);
const connecte = x => jusqua(async () => /connecté|synchronis/i.test(await statut(x)) && !/non connecté/i.test(await statut(x)), `${x.nom} connecté`);
const voit = (x, id, n, delai) => jusqua(async () => await pv(x, id) === n, `${x.nom} voit ${id} à ${n}`, delai);
const dire = t => console.log(`ok : ${t}`);
try {
  for (const x of [A, B]) {   // l'adresse de l'appareil est celle de sa page de connexion
    adresses[x.nom] = x.origine;
    await ouvrir(x);
  }
  await store(A, S => S.addProfile({ id: 'essai', name: 'Essai synchro', hp: 20, maxHp: 20 }));
  await voit(B, 'essai', 20); dire('profil créé sur A, vu sur B');
  await store(B, S => S.updateProfile('essai', { hp: 19 }));
  await voit(A, 'essai', 19); dire('PV changés sur B, vus sur A');
  let n = 19;
  for (let i = 0; i < 8; i++) {
    n--;
    await A.reseau('ouvert');
    await A.page.close(); A.page = null;
    await ouvrir(A, false);
    // Modification dès que le profil est là ; pour un tour sur deux, le lien est gelé pendant l'ouverture.
    if (i % 2) await A.reseau('gel');
    await jusqua(async () => await pv(A, 'essai') !== null, 'profil relu sur A').catch(async e => { if (!(i % 2)) throw e; await A.reseau('ouvert'); await jusqua(async () => await pv(A, 'essai') !== null, 'profil relu sur A'); });
    await store(A, (S, v) => S.updateProfile('essai', { hp: v }), n);
    await pause(150);
    await A.reseau('ouvert');
    await voit(B, 'essai', n);
  }
  dire('8 modifications à l’ouverture, parties d’elles-mêmes');
  await A.reseau('coupe');
  await store(A, S => S.updateProfile('essai', { hp: 3 }));
  await store(B, S => S.updateProfile('essai', { hp: 7 }));
  await pause(800);
  await A.reseau('ouvert');
  const garder = A.page.getByRole('button', { name: 'Garder local' });
  await garder.first().waitFor({ timeout: 40_000 });
  await pause(1500); assert.equal(await garder.count(), 1, 'un seul avis de conflit');
  assert.equal(await pv(A, 'essai'), 3); assert.equal(await pv(B, 'essai'), 7); dire('conflit annoncé, rien d’écrasé');
  await A.page.getByRole('button', { name: 'Prendre distant' }).first().click();
  await voit(A, 'essai', 7); assert.equal(await pv(B, 'essai'), 7); dire('« Prendre distant » : A et B pareils');
  assert.equal(await garder.count(), 0, 'plus d’avis après le choix');
  assert.deepEqual([...A.erreurs, ...B.erreurs], []);
  console.log('PASS Warhammer entre deux appareils simulés');
} catch (e) { console.error('ÉCHEC', e.message, A.erreurs, B.erreurs); process.exitCode = 1; }
finally { await Promise.all([A.fermer(), B.fermer()]); }
