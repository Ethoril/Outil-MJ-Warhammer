// Lot 10 — décisions de Jouer, avant et après réorganisation des panneaux. Lancer sous timeout 120.
// Chaque attente est produite par le moteur puis importée dans un contexte vierge, hors réseau externe.
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { expect } from 'playwright/test';
import { launchBrowser } from './helpers/browser.mjs';
import { blockExternalNetwork, startStaticServer } from './helpers/static-server.mjs';
import { ajouterProfil } from '../imperium/profils.js';
import { etatDeDepart, FORMAT_FICHIER, VERSION_FICHIER } from '../imperium/seance.js';
import { fournisseurStrict } from '../imperium/saisie-des.js';
import * as R from '../imperium/rencontre.js';

const des = (d100 = [], lancers = []) => fournisseurStrict({ d100, lancers });
const enJSON = valeur => JSON.parse(JSON.stringify(valeur));
const contenu = etatDeDepart();
const carac = { CC: 40, CT: 50, F: 30, E: 40, Ag: 60, Int: 40, Per: 60, FM: 51, Soc: 40 };
const pj = {
  kind: 'PJ', camp: 'pj', taille: 'moyenne', vitesse: 'normale', armure: 0,
  resolution: 3, destinMax: 3, source: 'Test des attentes'
};
contenu.reserve = ajouterProfil(contenu.reserve, {
  ...pj, id: 'psy', nom: 'Psyker', carac, armes: ['pistolet-laser', 'fusil-automatique'],
  competences: { Tir: 60, 'Discipline (Psychique)': 50, Discipline: 40 },
  psyker: { assermente: true, seuilWarpBonus: 0, pouvoirs: ['smite'] }
});
for (const n of [1, 2]) {
  contenu.reserve = ajouterProfil(contenu.reserve, {
    ...pj, id: 'allie' + n, nom: 'Allié ' + n, carac: { ...carac, Per: 10, Ag: n * 10 },
    competences: {}, armes: ['epee']
  });
}

function scenarios() {
  const round = (ids, options) => R.commencerRound(R.composerRencontre(contenu.reserve, ids, options));
  const initiative = round(['ganger', 'ganger']);
  const egalite = R.testOppose(R.resoudreEgaliteInitiative(initiative, 'ganger'), {
    idA: 'ganger', competenceA: 'Mêlée', idB: 'ganger-2', competenceB: 'Mêlée'
  }, des([50, 50]));
  const tir = { id: 'psy', cibleId: 'ganger', modeDefense: 'aucune' };
  const inversion = R.attaquerDistance(round(['psy', 'ganger']), {
    ...tir, armeId: 'fusil-automatique', mode: 'rapide-degats'
  }, des([72]));
  let melee = round(['psy', 'ganger', 'allie1', 'allie2'], { optionsRegles: { tirEnMelee: true } });
  for (const id of ['allie1', 'allie2']) melee = R.engager(melee, id, 'ganger');
  const balle = R.attaquerDistance(melee, { ...tir, armeId: 'pistolet-laser' }, des([60]));
  const psy = round(['psy']);
  const avecPsy = patch => ({ ...psy, participants: [{ ...psy.participants[0], ...patch }] });
  const rouleau = R.purgerWarp(avecPsy({ chargeWarp: 3, rouleauConsacre: true }),
    { id: 'psy', consecratedScroll: true }, des([20, 31]));
  const mutation = R.testerSeuilCorruption(avecPsy({ corruption: 12, destin: 3, destinBrule: 0 }),
    { id: 'psy', competence: 'Discipline', caracFallback: 'FM' }, des([90, 3], [4]));

  // Le choix cible, les éventuels nouveaux jets et la fonction pure sont indépendants du rendu.
  return [
    ['inversion', inversion, 'reverse', [], R.choisirInversion],
    ['egalite-init', initiative, 'ganger-2', [], R.resoudreEgaliteInitiative],
    ['egalite', egalite, 'relancer', [30, 70], R.trancherEgalite],
    ['tir-en-melee', balle, 'allie2', [], R.choisirTirEnMelee],
    ['relance-scroll', rouleau, true, [50], (s, relancer, d) => R.relancerScroll(s, { id: 'psy', relancer }, d)],
    ['forger-ame', mutation, true, [], (s, forger) => R.choisirForgerAme(s, { forger })]
  ];
}

async function exporter(page) {
  const menu = page.locator('summary', { hasText: 'Fichiers' });
  await menu.click();
  const [fichier] = await Promise.all([page.waitForEvent('download'), page.locator('[data-action="exporter"]').click()]);
  await menu.click();
  return JSON.parse(await readFile(await fichier.path(), 'utf8')).contenu.rencontre;
}

async function verifierAttente(page, type) {
  const boutons = page.locator(`#panneau-jouer button[data-${type}]`);
  await expect(boutons).toHaveCount(type === 'egalite' ? 3 : 2);
  for (const bouton of await boutons.all()) {
    await expect(bouton).toBeVisible();
    await expect(bouton).toBeEnabled();
    await expect(bouton).toHaveAccessibleName(/\S/);
    assert.equal(await bouton.evaluate(b => !!b.closest('details')), false, 'Décision hors des volets repliables');
  }
}

async function verifier(page, origine, [type, rencontre, choix, jets, resoudre]) {
  assert.equal(rencontre.enAttente?.type, type);
  const avant = enJSON(rencontre);
  const apres = enJSON(resoudre(enJSON(rencontre), choix, des(jets)));
  assert.equal(apres.enAttente, null);
  assert.ok(apres.journal.length > avant.journal.length);
  assert.ok(!apres.journal.slice(avant.journal.length).some(l => l.type === 'erreur'));

  await page.goto(origine + '/imperium/');
  await expect(page.locator('body[data-pret="1"]')).toHaveCount(1);
  const fichier = { jeu: 'imperium', format: FORMAT_FICHIER, formatVersion: VERSION_FICHIER, contenu: { ...contenu, rencontre } };
  await page.locator('#fichier-import').setInputFiles({
    name: type + '.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(fichier))
  });
  await expect(page.locator('#message')).toContainText('Sauvegarde chargée');
  await page.locator('#onglet-jouer').click();
  await verifierAttente(page, type);
  await page.reload();
  await expect(page.locator('body[data-pret="1"]')).toHaveCount(1);
  await verifierAttente(page, type);
  assert.deepEqual(await exporter(page), avant, 'Reprise de ' + type);

  const champs = page.locator(`[data-zone-des="${type}"] input[data-champ-des]`);
  await expect(champs).toHaveCount(jets.length);
  for (const [i, jet] of jets.entries()) await champs.nth(i).fill(String(jet));
  await page.locator(`button[data-${type}="${choix}"]`).click();
  // La comparaison porte aussi sur les ressources consommées et toutes les lignes du journal.
  assert.deepEqual(await exporter(page), apres, 'Résolution de ' + type);
  await page.locator('#annuler').click();
  await verifierAttente(page, type);
  assert.deepEqual(await exporter(page), avant, 'Annulation de ' + type);
  await page.locator('#retablir').click();
  assert.deepEqual(await exporter(page), apres, 'Rétablissement de ' + type);
}

const cas = scenarios();
const serveur = await startStaticServer();
try {
  const browser = await launchBrowser();
  try {
    for (const scenario of cas) {
      const contexte = await browser.newContext({ serviceWorkers: 'block' });
      try {
        await blockExternalNetwork(contexte, serveur.port);
        const page = await contexte.newPage();
        const erreurs = [];
        page.on('pageerror', e => erreurs.push(e.message));
        await verifier(page, serveur.origin, scenario);
        assert.deepEqual(erreurs, []);
        console.log('PASS — ' + scenario[0] + ' (reprise, décision, annuler, rétablir)');
      } finally {
        await contexte.close();
      }
    }
  } finally {
    await browser.close();
  }
} finally {
  await serveur.close();
}
