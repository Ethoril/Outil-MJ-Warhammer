// Jouer au clavier, sur une fenêtre étroite. Exécuter sous timeout 120.
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { expect } from 'playwright/test';
import { launchBrowser } from './helpers/browser.mjs';
import { blockExternalNetwork, startStaticServer } from './helpers/static-server.mjs';
import { au } from './helpers/ecran-jeu.mjs';
import { etatDeDepart, FORMAT_FICHIER, VERSION_FICHIER } from '../imperium/seance.js';
import { ajouterProfil } from '../imperium/profils.js';
import { instancierVehicule } from '../imperium/ui-vehicules-montures.js';
import { participantsPourLaCarte } from '../imperium/projection-carte.js';
import * as R from '../imperium/rencontre.js';

function exemple() {
  const etat = etatDeDepart();
  etat.reserve = ajouterProfil(etat.reserve, {
    id: 'oracle', nom: 'Oracle', kind: 'PJ', camp: 'pj', taille: 'moyenne', vitesse: 'normale',
    armure: 0, resolution: 3, destinMax: 3, source: 'Test des domaines', initiativeFixe: 99,
    carac: { CC: 40, CT: 40, F: 30, E: 40, Ag: 60, Int: 40, Per: 60, FM: 50, Soc: 40 },
    armes: ['pistolet-laser'], competences: { 'Discipline (Psychique)': 50 },
    psyker: { assermente: true, seuilWarpBonus: 0, pouvoirs: ['smite'] }
  });
  let r = R.composerRencontre(etat.reserve, ['oracle', 'ganger', 'ganger'], {
    zones: [{ id: 'bas', nom: 'Quai', traits: [] }, { id: 'haut', nom: 'Pont', traits: [] }],
    optionsRegles: { tirEnMelee: true }
  });
  r.participants[2].corruption = 3;
  for (let i = 0; i < 2; i++) r = R.ajouterVehicule(r, instancierVehicule(r, 'cargo-hauler', 'bas'));
  r = R.embarquerVehicule(r, { id: 'oracle', vehiculeId: 'cargo-hauler-2', poste: 'conducteur' });
  r = R.commencerRound(r);
  if (r.enAttente) r = R.resoudreEgaliteInitiative(r, 'ganger');
  etat.rencontre = r;
  return etat;
}

async function exporter(page) {
  const menu = page.locator('details.fichiers > summary');
  await menu.click();
  const [f] = await Promise.all([page.waitForEvent('download'), page.locator('[data-action="exporter"]').click()]);
  await menu.click();
  return JSON.parse(await readFile(await f.path(), 'utf8')).contenu;
}

async function verifier(page) {
  const el = sel => page.locator(sel);
  const etat = exemple();
  const fichier = { jeu: 'imperium', format: FORMAT_FICHIER, formatVersion: VERSION_FICHIER, contenu: etat };
  await el('#fichier-import').setInputFiles({
    name: 'domaines.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(fichier))
  });
  await expect(el('#message')).toContainText('Sauvegarde chargée');
  await el('#onglet-jouer').click();
  const avant = await exporter(page);
  await expect(el('#action h3')).toContainText('Oracle');
  await expect(el('#opt-jouer-tirEnMelee')).toBeChecked();
  const acces = domaine => el(`.suggestions [data-ouvrir="${domaine}"]`);
  const tous = await au(page, '.acces-domaines summary');
  await tous.focus();
  await page.keyboard.press('Enter');
  await page.keyboard.press('Tab');
  await expect(el('.acces-domaines details [data-ouvrir="psychique"]')).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(el('details[data-domaine="psychique"] > summary')).toBeFocused();
  await acces('psychique').press('Enter');
  await expect(el('#psy-pouvoir')).toBeFocused();
  await el('#psy-bonusdr').fill('2');
  await (await au(page, '#tir-cible')).selectOption('ganger-2');
  await expect(acces('corruption')).toContainText('Ganger 2');
  await (await au(page, '.suggestions [data-ouvrir="corruption"]')).press('Enter');
  await expect(el('.jauge-corruption[data-participant="ganger-2"]')).toBeFocused();
  await (await au(page, '#tir-cible')).selectOption('ganger');
  await expect(acces('corruption')).toHaveCount(0);
  await (await au(page, '#corr-cible-expo')).selectOption('ganger');
  await expect(acces('corruption')).toContainText('Ganger');
  await (await au(page, '.suggestions [data-ouvrir="vehicules"]')).press('Enter');
  const veh = n => el(`fieldset[data-vehicule-id="cargo-hauler-${n}"]`);
  const de = n => el(`#des-attaque-cargo-hauler-${n} [data-champ-des]`).first();
  await expect(veh(2).locator('.veh-deplacer-zone')).toBeFocused();
  for (const n of [1, 2]) await veh(n).locator('.veh-degats').fill('15');
  await de(1).fill('3');
  await veh(2).locator('.veh-attaquer').press('Enter');
  await expect(de(2)).toBeFocused();
  await expect(el('#refus-de')).toContainText('aucune valeur saisie');
  await expect(de(2)).toBeInViewport();
  // Saisir d'abord le deuxième dé ne remplit jamais le premier.
  const second = el('#des-attaque-cargo-hauler-2 [data-champ-des]').nth(1);
  await second.fill('2');
  assert.equal(await de(2).inputValue(), '', 'Premier dé encore obligatoire');
  await de(2).fill('6');
  await veh(2).locator('.veh-action').selectOption('se-rapprocher');
  await de(2).focus();
  await veh(2).locator('xpath=ancestor::details[1]/summary').press('Enter');
  await el('.acces-domaines details [data-ouvrir="vehicules"]').press('Enter');
  await expect(de(2)).toBeFocused();
  assert.deepEqual(await exporter(page), avant, 'Naviguer et refuser un dé vide ne change rien au jeu');
  await el('#onglet-campagne').click();
  await el('#onglet-jouer').click();
  await expect(el('#psy-bonusdr')).toHaveValue('2');
  await expect(veh(2).locator('.veh-action')).toHaveValue('se-rapprocher');
  await expect(second).toHaveValue('2');
  await expect(de(1)).toHaveValue('3');
  await expect(de(2)).toHaveValue('6');
  assert.equal(await el('#carte-action').evaluate(e => e.scrollWidth <= e.clientWidth + 1), true, 'Action sans défilement horizontal');
  console.log('PASS — clavier, cible, saisies, refus et deux véhicules distincts à 390 px');

  await (await au(page, '#oppose-a')).selectOption('ganger');
  await el('#oppose-b').selectOption('ganger-2');
  for (const c of await el('#des-oppose input').all()) await c.fill('50');
  await el('#oppose-lancer').press('Enter');
  await expect(el('#decision')).toBeFocused();
  await expect(el('#decision')).toBeInViewport();
  await expect(el('#egalite')).toBeVisible();
  await expect(el('[data-egalite="b"]')).toContainText('Ganger 2');
  await expect(el('.acces-domaines')).toHaveCount(0);
  await expect(el('#zone-p-oracle')).toBeDisabled();
  await el('[data-egalite="relancer"]').press('Enter');
  await expect(el('#des-egalite input').first()).toBeFocused();
  await el('[data-egalite="a"]').press('Enter');
  await expect(el('#action')).toBeFocused();
  await expect(de(1)).toHaveValue('3');
  await expect(de(2)).toHaveValue('6');
  await (await au(page, '#des-attaque-cargo-hauler-1 [data-champ-des]')).nth(1).fill('3');
  // Équipage touché par une attaque : les Dégâts sont ceux du coup (Core p. 227), aucun 1d10 à saisir.
  await expect(el('#des-attaque-cargo-hauler-1 [data-cle="equipage-touche"]')).toHaveCount(0);
  await veh(1).locator('.veh-attaquer').click();
  await expect(el('#journal')).toContainText('15 dégâts');
  await expect(de(1)).toHaveValue('');
  await expect(de(2)).toHaveValue('6');
  console.log('PASS — priorité à la décision, refus au clavier et consommation du seul dé joué');

  await el('#onglet-bibliotheque').click();
  await el('[data-biblio-texte]').fill('vanguard');
  await el('[data-biblio-texte]').press('Tab');
  const renfort = 'skitarii-vanguard';
  await el('#biblio-zone-' + renfort).selectOption('haut');
  await el(`[data-action="ajouter-rencontre"][data-profil="${renfort}"]`).click();
  await expect(el('#message')).toContainText('Renfort');
  const apres = await exporter(page);
  const r = apres.rencontre;
  assert.equal(r.participants.find(p => p.id === renfort).zoneId, 'haut');
  assert.equal(R.acteurCourant(r).id, 'oracle');
  const initiatives = r.ordre.map(id => r.participants.find(p => p.id === id).initiative);
  assert.ok(r.ordre.includes(renfort) && initiatives.every((v, i) => !i || v <= initiatives[i - 1]));
  assert.deepEqual(participantsPourLaCarte(apres).map(p => p.id), r.participants.map(p => p.id));
  await el('#onglet-jouer').click();
  await el('[data-action="terminer-rencontre"]').click();
  const fin = await exporter(page);
  assert.equal(fin.rencontre, null);
  assert.deepEqual(fin.campagne, avant.campagne);
  console.log('PASS — zone et rang du renfort, projection sans véhicule, retour à la campagne');
}

const serveur = await startStaticServer();
try {
  const browser = await launchBrowser();
  try {
    const contexte = await browser.newContext({ serviceWorkers: 'block', viewport: { width: 390, height: 760 } });
    await blockExternalNetwork(contexte, serveur.port);
    const page = await contexte.newPage();
    const erreurs = [];
    page.on('pageerror', e => erreurs.push(e.message));
    await page.goto(serveur.origin + '/imperium/');
    await expect(page.locator('body[data-pret="1"]')).toHaveCount(1);
    await verifier(page);
    assert.deepEqual(erreurs, []);
  } finally { await browser.close(); }
} finally { await serveur.close(); }
