/** Synchronisation des trois jeux entre deux appareils simulés, de bout en bout : deux navigateurs, vraies pages, vrai SDK Firebase,
 * vraies règles, service worker actif, réseau coupé, gelé ou muet. Complète synchro-jeux-emulator.mjs (sans page) et
 * synchro-jeux.browser.mjs (sans Firebase). Une marque s'ajoute au nom d'un profil à chaque action : aucune ne doit disparaître
 * sans question ni version précédente.
 *   firebase emulators:exec --only auth,database --project demo-outil-mj --non-interactive "node tests/synchro-deux-appareils-emulator.mjs [jeu…]"
 * GRAINE=<n> rejoue un tirage ; TOURS=<n> règle la longueur de la partie au hasard. */
import assert from 'node:assert/strict';
import { expect } from 'playwright/test';
import { creerAppareil, creerCompte } from './helpers/deux-appareils.mjs';

const jeux = process.argv.length > 2 ? process.argv.slice(2) : ['cthulhu', 'imperium', 'ombre'];
const graine = Number(process.env.GRAINE) || Date.now() % 1e6;
const TOURS = Number(process.env.TOURS) || 14;
const pause = ms => new Promise(r => setTimeout(r, ms));

function hasard(n) {
  let x = n >>> 0;
  return max => { x = (Math.imul(x, 1664525) + 1013904223) >>> 0; return Math.floor((x / 2 ** 32) * max); };
}

async function eprouver(jeu) {
  const compte = await creerCompte(jeu);
  const [A, B] = await Promise.all([creerAppareil('A', compte, jeu), creerAppareil('B', compte, jeu)]);
  const marques = [];
  let n = 0;
  const marquer = async appareil => { const m = `${appareil.nom}${++n}.`; marques.push(m); await appareil.marquer(m); return m; };
  const voit = (appareil, texte) => expect(appareil.page.locator('#panneau-preparer [data-profil] strong').first()).toContainText(texte, { timeout: 15_000 });
  const pareils = async quoi => {
    await Promise.all([A.synchronise(), B.synchronise()]);
    const a = await A.contenu(), b = await B.contenu();
    assert.deepEqual(b, a, `${jeu}, ${quoi} : les deux appareils ont la même séance`);
  };
  const sansQuestion = async quoi => { for (const x of [A, B]) assert.equal(await x.question().count(), 0, `${jeu}, ${quoi} : question inattendue sur ${x.nom}`); };
  const choisir = async (appareil, ici) => {
    await appareil.question().getByRole('button', { name: ici ? 'Garder celle de ce poste' : 'Prendre celle du compte' }).click();
    await expect(appareil.question()).toHaveCount(0);
  };
  const dire = texte => console.log(`${jeu} : ${texte}`);
  try {
    await Promise.all([A.ouvrir(), B.ouvrir()]);
    await Promise.all([A.synchronise(), B.synchronise()]);
    assert.equal(await compte.enLigne(jeu), null);
    await voit(B, ''); await voit(A, (await B.titre()).trim());

    await voit(B, await marquer(A).then(async m => { await voit(B, m); return m; }));
    await voit(A, await marquer(B));
    await pareils('aller-retour'); await sansQuestion('aller-retour'); dire('aller-retour ok');

    // Service worker prêt, puis : B sans réseau, deux actions, page fermée et rouverte sans réseau, retour
    await B.page.evaluate(() => navigator.serviceWorker.ready.then(() => null));
    await B.reseau('coupe', { systeme: true });
    await B.statut('Hors ligne');
    await marquer(B); const derniere = await marquer(B);
    await B.statut('Hors ligne : envoi au retour du réseau');
    await B.page.close(); await B.ouvrir();
    await voit(B, derniere);
    await B.reseau('ouvert', { systeme: true });
    await voit(A, derniere);
    await pareils('fermé hors ligne'); await sansQuestion('fermé hors ligne'); dire('hors ligne, page rouverte hors ligne ok');

    // L'envoi de A arrive, son accusé non ; B continue ; A revient
    await A.reseau('sans-retour');
    const envoyee = await marquer(A);
    await voit(B, envoyee);
    await A.reseau('coupe');
    const suite = await marquer(B); await B.synchronise();
    await A.reseau('ouvert');
    await voit(A, suite);
    await pareils('accusé perdu'); await sansQuestion('accusé perdu'); dire('accusé perdu ok');

    // Page rouverte sur un réseau qui ne répond pas : la séance de l'appareil s'ouvre sans attendre Firebase (30 s)
    await A.page.close(); await A.reseau('gel');
    await A.ouvrir(10_000); await voit(A, suite);
    const muette = await marquer(A);
    await A.reseau('ouvert');
    await voit(B, muette);
    await pareils('réseau muet'); await sansQuestion('réseau muet'); dire('ouverture sur réseau muet ok');

    // Lien gelé, sans que l'appareil le sache ; l'autre continue : une question, « garder ici »
    await A.reseau('gel');
    const gelee = await marquer(A);
    const autre = await marquer(B); await B.synchronise();
    await A.reseau('ouvert');
    await expect(A.question()).toBeVisible({ timeout: 15_000 });
    await choisir(A, true);
    await voit(B, gelee);
    assert.ok((await A.versions()).some(v => v.includes(autre)), `${jeu} : version de B gardée sur A`);
    await pareils('lien gelé'); dire('lien gelé, question, garder ici ok');

    // B en veille pendant que A joue
    await B.veille(true);
    await marquer(A); const pendant = await marquer(A); await A.synchronise();
    await B.veille(false);
    await voit(B, pendant);
    await pareils('veille'); await sansQuestion('veille'); dire('veille ok');

    // Même instant sur les deux : un seul gagne en ligne, l'autre pose la question ; « prendre celle du compte »
    const [deA, deB] = await Promise.all([marquer(A), marquer(B)]);
    await expect.poll(async () => await A.question().count() + await B.question().count(), { timeout: 15_000 }).toBe(1);
    const perdant = await A.question().count() ? A : B;
    await choisir(perdant, false);
    assert.ok((await perdant.versions()).some(v => v.includes(perdant === A ? deA : deB)), `${jeu} : action écartée restaurable`);
    await pareils('même instant'); dire('même instant ok');

    // Rencontre en cours : elle passe à l'autre, qui la finit ; le premier suit
    const compo = A.page.locator('#panneau-preparer input[type="checkbox"][data-compo]');
    await (await compo.count() ? compo.first().check() : A.page.locator('#panneau-preparer input[type="number"][data-compo]').first().fill('1'));
    await A.page.locator('[data-action="composer"]').click();
    await expect(A.page.locator('#onglet-jouer')).toHaveAttribute('aria-selected', 'true');
    await expect(B.page.locator('#panneau-preparer [data-action="composer"]')).toBeDisabled({ timeout: 15_000 });
    await pareils('rencontre');
    assert.ok((await B.contenu()).rencontre, `${jeu} : rencontre reçue`);
    await B.page.locator('#onglet-jouer').click();
    const abandon = B.page.locator('[data-action="abandonner-rencontre"]').first();
    await abandon.click(); if (await abandon.count()) await abandon.click();
    await pareils('rencontre finie');
    assert.equal((await A.contenu()).rencontre, null);
    await sansQuestion('rencontre'); dire('rencontre ok');

    // Partie au hasard
    const tire = hasard(graine);
    for (let i = 0; i < TOURS; i++) {
      const x = tire(2) ? A : B, sort = tire(10);
      for (const y of [A, B]) if (await y.question().count()) { await choisir(y, tire(2) === 1); }
      if (sort < 5) await marquer(x);
      else if (sort < 9) await x.reseau(['coupe', 'gel', 'sans-retour', 'ouvert'][sort - 5]);
      else { await x.page.close({ runBeforeUnload: false }); await x.ouvrir(); }
      await pause(tire(1200));
    }
    for (const x of [A, B]) { await x.reseau('coupe'); await x.reseau('ouvert'); }
    // Une question peut encore venir tant qu'un appareil n'est pas synchronisé : la reprise du lien prend plusieurs secondes.
    const limite = Date.now() + 60_000;
    for (let calme = 0; calme < 4 && Date.now() < limite; calme++) {
      await pause(700);
      for (const y of [A, B]) {
        if (await y.question().count()) { await choisir(y, tire(2) === 1); calme = 0; }
        else if (await y.page.locator('#synchro-choisir').isVisible()) { await y.page.locator('#synchro-choisir').click(); calme = 0; }
        else if (await y.page.locator('#statut-synchro').textContent() !== 'Synchronisé avec le compte') calme = 0;
      }
    }
    await pareils(`partie au hasard (GRAINE=${graine})`);
    const gardees = [JSON.stringify(await A.contenu()), ...await A.versions(), ...await B.versions()].join('\n');
    assert.deepEqual(marques.filter(m => !gardees.includes(m)), [], `${jeu} : actions perdues (GRAINE=${graine})`);
    assert.deepEqual([...A.erreurs, ...B.erreurs], []);
    dire(`partie au hasard ok (${marques.length} actions, GRAINE=${graine})`);
  } catch (erreur) {
    for (const x of [A, B]) console.error(`${jeu} ${x.nom} : ${await x.page?.locator('#statut-synchro').textContent().catch(() => '?')} | ${await x.titre().catch(() => '?')} | ${x.erreurs}`);
    throw erreur;
  } finally { await Promise.all([A.fermer(), B.fermer()]); }
}

const bilans = await Promise.allSettled(jeux.map(eprouver));
for (const [i, b] of bilans.entries()) if (b.status === 'rejected') console.error(`ÉCHEC ${jeux[i]} :\n${String(b.reason?.stack ?? b.reason).slice(0, 1500)}\n${/at .*synchro-deux-appareils.*/.exec(b.reason?.stack ?? '')?.[0] ?? ''}`);
if (bilans.some(b => b.status === 'rejected')) process.exit(1);
console.log('PASS synchronisation entre deux appareils simulés');
process.exit(0);
