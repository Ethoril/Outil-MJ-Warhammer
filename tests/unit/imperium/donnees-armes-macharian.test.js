// Imperium Maledictum : catalogue d'armurerie du Macharian Requisition Guide (lot R1) —
// armes de mêlée p. 45 (effets p. 46-49), armes à distance p. 51-52 (effets p. 50, 52-56),
// pistolet à fusée p. 59, grenades et explosifs p. 58 (effets p. 58-59), munitions spéciales
// p. 57 et modifications d'armes p. 60 (effets p. 60-61). Rien n'est inventé : chaque valeur
// de contrôle ci-dessous a été relevée à la main sur la page citée du livre (page PDF = page
// imprimée, décalage 0 ; tableaux lus ligne à ligne dans macharian.raw.txt).
import { test } from 'node:test';
import { strict as assert } from 'node:assert';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { ARMES_MACHARIAN, MUNITIONS_MACHARIAN, MODIFICATIONS_ARMES_MACHARIAN } from '../../../imperium/donnees/armes-macharian.js';
import { normaliserArme, validerArme } from '../../../imperium/profils.js';
import { PORTEES } from '../../../imperium/regles.js';

const racine = join(dirname(fileURLToPath(import.meta.url)), '../../..');

/**
 * Relevé du livre pour chaque profil d'arme : [id, page, nomEn, type, specialisation,
 * degatsBase, ajouteBF, portee, chargeur, encombrement, cout, coutChargeur, disponibilite,
 * traits]. traits : [[id] | [id, valeur]]. Disponibilité : traduction du livre —
 * Common 'Commune', Scarce 'Rare', Rare 'Très rare', Exotic 'Exotique', aucune imprimée = null.
 */
const LIVRE = [
  // --- Mêlée (tableau p. 45) ---
  ['tronconneuse-burnout-tranlo', 45, 'Tran’lo ’Burnout’ Chainsword', 'melee', 'Mêlée (Une main)', 3, true, 'immediate', null, 1, 650, null, 'Très rare', [['loud'], ['rend', 2]]],
  ['hallebarde-a-chaine-viridan-mk-ii', 45, 'Viridan Mk II Chain Halberd', 'melee', 'Mêlée (Deux mains)', 5, true, 'immediate', null, 4, 1200, null, 'Très rare', [['heavy', 4], ['loud'], ['reach'], ['rend', 4], ['two-handed']]],
  ['lame-de-combat-monde-mort', 45, 'Death World Combat Blade (One-handed)', 'melee', 'Mêlée (Une main)', 2, true, 'immediate', null, 1, 250, null, 'Rare', [['heavy', 3], ['penetrating', 1], ['reliable']]],
  ['lame-de-combat-monde-mort-deux-mains', 45, 'Death World Combat Blade (Two-handed)', 'melee', 'Mêlée (Deux mains)', 3, true, 'immediate', null, 1, 250, null, 'Rare', [['heavy', 3], ['penetrating', 2], ['reliable'], ['two-handed']]],
  ['lascutter-lourd', 45, 'Heavy Lascutter', 'melee', 'Mêlée (Deux mains)', 6, true, 'immediate', null, 3, 3000, null, 'Très rare', [['heavy', 4], ['loud'], ['penetrating', 4], ['two-handed']]],
  ['coupeur-de-roche-lourd', 45, 'Heavy Rock Cutter', 'melee', 'Mêlée (Deux mains)', 6, true, 'immediate', null, 5, 5000, null, 'Rare', [['heavy', 4], ['loud'], ['penetrating', 5], ['rend', 3], ['two-handed']]],
  ['foreuse-de-roche-lourde', 45, 'Heavy Rock Drill', 'melee', 'Mêlée (Deux mains)', 6, true, 'immediate', null, 5, 4000, null, 'Rare', [['heavy', 4], ['loud'], ['rend', 5], ['two-handed']]],
  ['scie-de-roche-lourde', 45, 'Heavy Rock Saw', 'melee', 'Mêlée (Deux mains)', 4, true, 'immediate', null, 3, 3500, null, 'Rare', [['bulky'], ['heavy', 4], ['loud'], ['rend', 4], ['two-handed']]],
  ['griffe-servo-mrg', 45, 'Servo Claw', 'melee', 'Mêlée (Mains nues)', 4, true, 'immediate', null, 1, 1000, null, 'Rare', [['heavy', 4], ['penetrating', 4]]],
  ['baton-d-office-mrg', 45, 'Staff of Office', 'melee', 'Mêlée (Deux mains)', 2, true, 'immediate', null, 2, 8000, null, 'Exotique', [['defensive'], ['ornamental'], ['two-handed']]],
  ['masse-de-pouvoir-de-conformite', 45, 'Compliance Pattern Power Maul', 'melee', 'Mêlée (Deux mains)', 5, true, 'immediate', null, 1, 5000, null, 'Très rare', [['heavy', 4], ['penetrating', 3], ['two-handed']]],
  ['epee-de-pouvoir-regimentaire-macharienne', 45, 'Macharian Regimental Power Sword', 'melee', 'Mêlée (Une main)', 4, true, 'immediate', null, 1, 10000, null, 'Exotique', [['master-crafted'], ['ornamental'], ['penetrating', 4]]],
  ['lame-ceremonielle-mortis-alpha', 45, 'Mortis Alpha Ceremonial Blade', 'melee', 'Mêlée (Deux mains)', 6, true, 'immediate', null, 2, 11000, null, 'Exotique', [['durable'], ['master-crafted'], ['ornamental'], ['penetrating', 4]]],
  ['gantelets-de-choc', 45, 'Shock Knuckles', 'melee', 'Mêlée (Mains nues)', 0, true, 'immediate', null, 0, 1000, null, 'Très rare', [['inflict', 'sonne'], ['loud'], ['subtle']]],
  ['baton-de-choc', 45, 'Shock Staff', 'melee', 'Mêlée (Deux mains)', 1, true, 'immediate', null, 2, 150, null, 'Rare', [['defensive'], ['inflict', 'sonne'], ['loud'], ['two-handed']]],
  // --- Tir, bolter (tableau p. 51) ---
  ['bolter-ajax', 51, 'Ajax Pattern Boltgun', 'tir', 'Tir (Arme longue)', 8, false, 'longue', 4, 3, 6500, 650, 'Exotique', [['loud'], ['penetrating', 4], ['rapid-fire', 2], ['reliable'], ['spread'], ['two-handed']]],
  ['pistolet-bolter-supremus', 51, 'Supremus Pattern Bolt Pistol', 'tir', 'Tir (Pistolet)', 8, false, 'moyenne', 4, 3, 5500, 550, 'Très rare', [['burst'], ['close'], ['loud'], ['penetrating', 4], ['reliable'], ['spread']]],
  // --- Tir, laser (tableau p. 51) ---
  ['fusil-laser-recon-accatran', 51, 'Accatran Pattern ’Spearhead’ Recon Lasgun', 'tir', 'Tir (Arme longue)', 5, false, 'longue', 8, 2, 700, 70, 'Très rare', [['loud'], ['rapid-fire', 1], ['reliable'], ['spread'], ['two-handed']]],
  ['fusil-laser-fury-eskutchax', 51, 'Eskutchax Pattern Mark III ’Fury’ Lasgun', 'tir', 'Tir (Arme longue)', 6, false, 'moyenne', 8, 2, 700, 70, 'Très rare', [['loud'], ['rapid-fire', 2], ['reliable'], ['two-handed']]],
  ['fusil-laser-helbore-lucius-mk-i', 51, 'Lucius Mk I Helbore Pattern Lasgun', 'tir', 'Tir (Arme longue)', 6, false, 'longue', 4, 2, 700, 70, 'Très rare', [['loud'], ['reliable'], ['supercharge', 3], ['two-handed']]],
  ['laser-de-mine', 51, 'Mining Laser', 'tir', 'Tir (Artillerie)', 18, false, 'longue', 8, 5, 6000, 600, 'Très rare', [['heavy', 5], ['loud'], ['penetrating', 8], ['two-handed'], ['unstable']]],
  // --- Tir, melta (tableau p. 51) ---
  ['multi-melta-mrg', 51, 'Multi-melta', 'tir', 'Tir (Artillerie)', 16, false, 'longue', 6, 3, 13500, 1350, 'Très rare', [['blast'], ['heavy', 4], ['loud'], ['rend', 5], ['two-handed']]],
  // --- Tir, projectiles solides (tableau p. 51) ---
  ['canon-automatique', 51, 'Autocannon', 'tir', 'Tir (Artillerie)', 10, false, 'extreme', 6, 3, 4500, 225, 'Très rare', [['heavy', 4], ['loud'], ['penetrating', 5], ['rapid-fire', 3], ['two-handed']]],
  ['fusil-automatique-charcaros', 51, 'Charcaros Pattern Autogun', 'tir', 'Tir (Arme longue)', 6, false, 'longue', 5, 2, 650, 30, 'Très rare', [['defensive'], ['loud'], ['rapid-fire', 3], ['two-handed']]],
  ['fusil-a-pompe-enforcer-desperion', 51, 'Desperion Enforcer Shotgun', 'tir', 'Tir (Arme longue)', 6, false, 'moyenne', 12, 3, 950, 15, 'Très rare', [['inflict', 'a-terre'], ['loud'], ['spread'], ['two-handed']]],
  ['fusil-automatique-deadstop-kallastin', 51, 'Kallastin Pattern ’Deadstop’ Mk III Autogun', 'tir', 'Tir (Arme longue)', 7, false, 'longue', 5, 2, 700, 30, 'Très rare', [['burst'], ['loud'], ['penetrating', 1], ['two-handed']]],
  ['fusil-a-pompe-shrine-sinbreaker', 51, 'Macharian ’Sinbreaker’ Shrine Shotgun', 'tir', 'Tir (Arme longue)', 6, false, 'moyenne', 10, 1, 600, 10, 'Rare', [['inflict', 'a-terre'], ['loud'], ['reliable'], ['spread'], ['two-handed']]],
  ['fusil-de-precision-osmodia', 51, 'Osmodia Pattern Sniper Rifle', 'tir', 'Tir (Arme longue)', 8, false, 'extreme', 6, 2, 1200, 50, 'Rare', [['reliable'], ['two-handed']]],
  ['riveteuse-rx-9', 51, 'RX-9 Rivet Gun', 'tir', 'Tir (Arme longue)', 12, false, 'courte', 10, 3, 1700, 30, 'Rare', [['heavy', 3], ['loud'], ['penetrating', 4], ['two-handed']]],
  ['riveteuse-forgestamp-rx-9', 51, 'RX-9 ’Forgestamp’ Pattern Rivet Gun', 'tir', 'Tir (Arme longue)', 12, false, 'courte', 10, 3, 3400, 60, 'Très rare', [['heavy', 4], ['inflict', 'enflamme'], ['loud'], ['penetrating', 2], ['rapid-fire', 2], ['two-handed']]],
  ['fusil-a-pompe-last-word-skarthius', 51, 'Skarthius Pattern ’Last Word’ Shotgun', 'tir', 'Tir (Arme longue)', 9, false, 'moyenne', 2, 2, 800, 15, 'Rare', [['close'], ['inflict', 'a-terre'], ['loud'], ['spread'], ['two-handed']]],
  ['fusil-automatique-mk-iv-skarthius', 51, 'Skarthius Pattern Mk IV Autogun', 'tir', 'Tir (Arme longue)', 5, false, 'longue', 7, 1, 700, 35, 'Rare', [['close'], ['loud'], ['rapid-fire', 3], ['two-handed']]],
  // --- Tir, armes spécialisées (tableau p. 52) ---
  ['canon-a-fluide-deluge-haute-pression', 52, 'Deluge Fluid Cannon (High Pressure)', 'tir', 'Tir (Artillerie)', 8, false, 'longue', 5, 4, 2500, null, 'Rare', [['flamer'], ['heavy', 4], ['ineffective'], ['two-handed']]],
  ['canon-a-fluide-deluge-haut-debit', 52, 'Deluge Fluid Cannon (High Volume)', 'tir', 'Tir (Artillerie)', 5, false, 'moyenne', 5, 4, 2500, null, 'Rare', [['flamer'], ['heavy', 4], ['ineffective'], ['inflict', 'sonne'], ['two-handed']]],
  ['canon-sismique-onde-longue', 52, 'Seismic Cannon (Long Wave Pattern)', 'tir', 'Tir (Artillerie)', 8, false, 'longue', 4, 5, 6000, 600, 'Rare', [['heavy', 5], ['loud'], ['penetrating', 10], ['two-handed']]],
  ['canon-sismique-onde-courte', 52, 'Seismic Cannon (Short Wave Pattern)', 'tir', 'Tir (Artillerie)', 12, false, 'courte', 4, 5, 6000, 600, 'Rare', [['heavy', 5], ['loud'], ['penetrating', 10], ['two-handed']]],
  ['soudeuse-a-orage', 52, 'Storm Welder', 'tir', 'Tir (Artillerie)', 10, false, 'moyenne', 9, 3, 1900, 150, 'Rare', [['rapid-fire', 3], ['spread'], ['two-handed'], ['unstable']]],
  // --- Tir, pistolet à fusée (texte p. 59) ---
  ['pistolet-a-fusee', 59, 'Flare Pistol', 'tir', 'Tir (Pistolet)', 4, false, 'longue', 1, 1, 150, null, null, [['loud']]],
  // --- Grenades et explosifs (tableau p. 58) ---
  ['charge-de-breche', 58, 'Breaching Charge', 'tir', 'Tech (Ingénierie)', 12, false, 'immediate', null, 1, 150, null, 'Rare', [['loud'], ['rend', 12], ['unstable']]],
  ['charge-incendiaire', 58, 'Incendiary Charge', 'tir', 'Tech (Ingénierie)', 6, false, 'immediate', null, 1, 100, null, 'Rare', [['blast'], ['inflict', 'enflamme'], ['loud'], ['spread'], ['unstable']]],
  ['fusee-de-secours', 58, 'Emergency Flare', 'tir', 'Tech (Ingénierie)', 4, false, 'immediate', null, 1, 30, null, 'Rare', [['ineffective'], ['inflict', 'enflamme']]],
  ['mines', 58, 'Mines', 'tir', 'Tech (Ingénierie)', 12, false, 'immediate', null, 1, 50, null, 'Commune', [['blast'], ['loud'], ['penetrating', 2], ['unstable']]],
  ['grenade-gaz-effroi', 58, 'Scare Gas Grenade', 'tir', 'Tir (Lancer)', 0, false, 'moyenne', null, 0, 200, null, 'Très rare', [['inflict', 'effraye'], ['loud'], ['thrown', 'moyenne'], ['unstable']]]
];

/** Relevé des munitions spéciales (tableau p. 57) : [id, nomEn, degatsMod, multiplicateurCout, disponibilite, utiliseAvec, traits]. */
const LIVRE_MUNITIONS = [
  ['munitions-amputator', 'Amputator Rounds', 0, 3, 'Très rare', 'Armes à projectiles solides', [['penetrating', 1]]],
  ['agent-web-cx-19', 'CX-19 Web Agent', 0, 2, 'Très rare', 'Armes à toile (toilleur et pistolet à toile)', [['inflict', 'entrave']]],
  ['munitions-promethium', 'Promethium Rounds', 0, 2, 'Rare', 'Armes à projectiles solides, sauf fusils à pompe', [['inflict', 'enflamme'], ['spread']]]
];

/** Relevé des modifications d'armes (tableau p. 60) : [id, nomEn, categorie, cout, disponibilite, utiliseAvec]. */
const LIVRE_MODS = [
  ['cristal-de-mise-au-point-marche-noir', 'Black Market Focusing Crystal', 'attache de combat', null, 'Très rare', 'Toute arme laser'],
  ['crosse-repliable', 'Collapsible Stock', 'attache de support', 100, 'Rare', 'Toute arme à distance avec le trait Deux mains'],
  ['poignee-avant', 'Foregrip', 'attache de support', 150, 'Très rare', 'Toute arme à distance avec le trait Deux mains et un encombrement de base de 2 ou moins'],
  ['infrascope', 'Infrascope', 'viseur', 200, 'Très rare', 'Toute arme à distance'],
  ['phosphor-lumen-stroboscopique', 'Strobing Phosphor-lumen', 'attache de combat', 80, 'Rare', 'Toute arme à distance avec le trait Deux mains'],
  ['suspensor', 'Suspensor', 'attache de support', 500, 'Exotique', 'Toute arme à distance']
];

const enTuples = traits => traits.map(tr => (tr.valeur === undefined ? [tr.id] : [tr.id, tr.valeur]));
const pageDe = source => Number(source.match(/p\. (\d+)/)[1]);

test('exhaustivité : 49 entrées MRG = 40 armes (43 profils jouables) + 3 munitions + 6 mods, dans l’ordre du livre', () => {
  const ids = Object.keys(ARMES_MACHARIAN);
  assert.deepEqual(ids, LIVRE.map(l => l[0]));
  assert.equal(ids.length, 43, '43 profils jouables : 15 mêlée p. 45 + 17 tir p. 51 + 5 spécialisés p. 52 + 1 pistolet à fusée p. 59 + 5 grenades p. 58');
  const parPage = { 45: 15, 51: 17, 52: 5, 58: 5, 59: 1 };
  for (const [page, attendu] of Object.entries(parPage)) {
    assert.equal(ids.filter(id => pageDe(ARMES_MACHARIAN[id].source) === Number(page)).length, attendu, `profils p. ${page}`);
  }
  assert.equal(MUNITIONS_MACHARIAN.length, 3, '3 munitions spéciales (tableau p. 57)');
  assert.deepEqual(MUNITIONS_MACHARIAN.map(m => m.id), LIVRE_MUNITIONS.map(l => l[0]));
  assert.equal(MODIFICATIONS_ARMES_MACHARIAN.length, 6, '6 modifications d’armes (tableau p. 60)');
  assert.deepEqual(MODIFICATIONS_ARMES_MACHARIAN.map(m => m.id), LIVRE_MODS.map(l => l[0]));
  assert.equal(ids.length + 3 + 6 - 3, 49, '49 entrées au total (40 armes + 3 munitions + 6 mods ; les 3 bimodes comptent pour 1 entrée)');
});

test('unicité des id, des noms et des noms anglais', () => {
  const ids = Object.keys(ARMES_MACHARIAN);
  assert.equal(new Set(ids).size, ids.length, 'id d’arme en double');
  const noms = ids.map(id => ARMES_MACHARIAN[id].nom);
  assert.equal(new Set(noms).size, noms.length, 'nom en double');
  const nomsEn = ids.map(id => ARMES_MACHARIAN[id].nomEn);
  assert.equal(new Set(nomsEn).size, nomsEn.length, 'nomEn en double');
  for (const id of ids) assert.match(id, /^[a-z0-9-]+$/, `slug sans accents attendu : ${id}`);
  assert.equal(new Set(MUNITIONS_MACHARIAN.map(m => m.id)).size, MUNITIONS_MACHARIAN.length, 'id de munition en double');
  assert.equal(new Set(MODIFICATIONS_ARMES_MACHARIAN.map(m => m.id)).size, MODIFICATIONS_ARMES_MACHARIAN.length, 'id de modification en double');
});

test('validité moteur : chaque profil d’arme passe normaliserArme + validerArme sans aucune erreur', () => {
  for (const id of Object.keys(ARMES_MACHARIAN)) {
    const arme = ARMES_MACHARIAN[id];
    const normalisee = normaliserArme(arme);
    assert.deepEqual(validerArme(normalisee), [], `${id} : erreurs de validation`);
    assert.ok(PORTEES.includes(normalisee.portee), `${id} : portée connue de regles.js`);
  }
});

test('chaque profil d’arme correspond au relevé page par page du livre (p. 45, 51, 52, 58, 59)', () => {
  for (const [id, page, nomEn, type, specialisation, degatsBase, ajouteBF, portee, chargeur, encombrement, cout, coutChargeur, disponibilite, traits] of LIVRE) {
    const a = ARMES_MACHARIAN[id];
    assert.ok(a, `arme absente du catalogue : ${id} (${nomEn}, p. ${page})`);
    assert.equal(a.nomEn, nomEn, `${id} : nomEn`);
    assert.equal(a.type, type, `${id} : type`);
    assert.equal(a.specialisation, specialisation, `${id} : specialisation`);
    assert.equal(a.degatsBase, degatsBase, `${id} : degatsBase`);
    assert.equal(a.ajouteBF, ajouteBF, `${id} : ajouteBF`);
    assert.equal(a.portee, portee, `${id} : portee`);
    assert.equal(a.chargeur, chargeur, `${id} : chargeur`);
    assert.equal(a.encombrement, encombrement, `${id} : encombrement`);
    assert.equal(a.cout, cout, `${id} : cout`);
    assert.equal(a.coutChargeur, coutChargeur, `${id} : coutChargeur (coût entre parenthèses du tableau)`);
    assert.equal(a.disponibilite, disponibilite, `${id} : disponibilite`);
    assert.deepEqual(enTuples(a.traits), traits, `${id} : traits`);
    assert.equal(a.source, `Macharian p. ${page}`, `${id} : source`);
  }
});

test('cohérences transverses : mêlée = portee immediate + bonus de F + chargeur null ; tir = dégâts fixes sans bonus de F', () => {
  for (const id of Object.keys(ARMES_MACHARIAN)) {
    const a = ARMES_MACHARIAN[id];
    if (a.type === 'melee') {
      assert.equal(a.portee, 'immediate', `${id} : mêlée au contact`);
      assert.equal(a.ajouteBF, true, `${id} : la mêlée ajoute le bonus de F (« X+StrB », p. 45)`);
      assert.equal(a.chargeur, null, `${id} : pas de chargeur en mêlée`);
    } else {
      assert.equal(a.ajouteBF, false, `${id} : le tir n’ajoute pas le bonus de F (p. 51-52, 58-59)`);
    }
    assert.ok(Number.isInteger(a.degatsBase) && a.degatsBase >= 0, `${id} : degatsBase entier >= 0`);
    assert.ok(a.chargeur === null || (Number.isInteger(a.chargeur) && a.chargeur >= 1), `${id} : chargeur`);
    for (const tr of a.traits) assert.match(tr.id, /^[a-z-]+$/, `${id} : id de trait en slug`);
  }
  // Les 5 grenades/explosifs posés ou lancés (p. 58) sont à usage unique : pas de chargeur.
  const grenades = Object.keys(ARMES_MACHARIAN).filter(id => pageDe(ARMES_MACHARIAN[id].source) === 58);
  assert.equal(grenades.length, 5, '5 grenades et explosifs p. 58');
  for (const id of grenades) {
    const a = ARMES_MACHARIAN[id];
    assert.equal(a.chargeur, null, `${id} : usage unique, pas de chargeur`);
  }
  // 4 explosifs sur 5 sont Unstable au tableau p. 58 (la Fusée de secours ne l'est pas).
  for (const id of ['charge-de-breche', 'charge-incendiaire', 'mines', 'grenade-gaz-effroi']) {
    assert.ok(ARMES_MACHARIAN[id].traits.some(tr => tr.id === 'unstable'), `${id} : explosif Unstable (p. 58)`);
  }
  assert.ok(!ARMES_MACHARIAN['fusee-de-secours'].traits.some(tr => tr.id === 'unstable'), 'fusee-de-secours : pas de trait Unstable au tableau p. 58');
  assert.ok(ARMES_MACHARIAN['grenade-gaz-effroi'].traits.some(tr => tr.id === 'thrown'), 'grenade-gaz-effroi : Thrown (Medium) p. 58');
});

test('munitions spéciales : relevé du tableau p. 57 et schéma complet', () => {
  for (const [id, nomEn, degatsMod, multiplicateurCout, disponibilite, utiliseAvec, traits] of LIVRE_MUNITIONS) {
    const m = MUNITIONS_MACHARIAN.find(x => x.id === id);
    assert.ok(m, `munition absente : ${id} (${nomEn})`);
    assert.equal(m.nomEn, nomEn, `${id} : nomEn`);
    assert.equal(m.degatsMod, degatsMod, `${id} : degatsMod (colonne Dam « +0 » du livre)`);
    assert.equal(m.multiplicateurCout, multiplicateurCout, `${id} : multiplicateurCout (colonne Cost xN)`);
    assert.equal(m.disponibilite, disponibilite, `${id} : disponibilite`);
    assert.equal(m.utiliseAvec, utiliseAvec, `${id} : utiliseAvec`);
    assert.deepEqual(enTuples(m.traits), traits, `${id} : traits`);
    assert.equal(m.source, 'Macharian p. 57', `${id} : source`);
    assert.equal(typeof m.nom, 'string', `${id} : nom`);
    assert.ok(m.nom.length > 0 && !/[A-Z]{3,}/.test(m.nom), `${id} : nom français attendu`);
    assert.ok(m.resume.length >= 20, `${id} : resume`);
  }
});

test('modifications d’armes : relevé du tableau p. 60 et schéma complet (catégories combat / viseur / support)', () => {
  for (const [id, nomEn, categorie, cout, disponibilite, utiliseAvec] of LIVRE_MODS) {
    const m = MODIFICATIONS_ARMES_MACHARIAN.find(x => x.id === id);
    assert.ok(m, `modification absente : ${id} (${nomEn})`);
    assert.equal(m.nomEn, nomEn, `${id} : nomEn`);
    assert.equal(m.categorie, categorie, `${id} : categorie`);
    assert.ok(['attache de combat', 'viseur', 'attache de support'].includes(categorie), `${id} : catégorie du livre (p. 60)`);
    assert.equal(m.cout, cout, `${id} : cout (« *See Entry » p. 60 = null, coût dans resume)`);
    assert.equal(m.disponibilite, disponibilite, `${id} : disponibilite`);
    assert.equal(m.utiliseAvec, utiliseAvec, `${id} : utiliseAvec`);
    assert.equal(m.source, 'Macharian p. 60', `${id} : source`);
    assert.equal(typeof m.nom, 'string', `${id} : nom`);
    assert.ok(m.nom.length > 0 && !/[A-Z]{3,}/.test(m.nom), `${id} : nom français attendu`);
    assert.ok(m.resume.length >= 20, `${id} : resume`);
  }
  // Black Market Focusing Crystal : coût nul, 20 % du coût de l'arme noté dans resume (p. 60).
  const cristal = MODIFICATIONS_ARMES_MACHARIAN.find(m => m.id === 'cristal-de-mise-au-point-marche-noir');
  assert.equal(cristal.cout, null, 'cristal : « *See Entry » p. 60, pas de coût fixe');
  assert.match(cristal.resume, /20 % du prix de base de l’arme/, 'cristal : 20 % du coût de l’arme dans resume (p. 60)');
});

test('coquilles MRG §3 tranchées : texte prioritaire, noteCoquille visible sur les 3 armes et le mod Phosphor-lumen', () => {
  // 1. Compliance Pattern Power Maul (p. 45/48) : Deux mains retenu contre « One-handed » du tableau.
  const maul = ARMES_MACHARIAN['masse-de-pouvoir-de-conformite'];
  assert.equal(maul.specialisation, 'Mêlée (Deux mains)', 'power maul : spécialisation Deux mains retenue (texte p. 48)');
  assert.ok(maul.traits.some(tr => tr.id === 'two-handed'), 'power maul : trait two-handed retenu (p. 45, 48)');
  assert.match(maul.noteCoquille, /Écart MRG p\. 45\/48/, 'power maul : noteCoquille avec écart et pages');
  assert.match(maul.resume, /Deux mains|p\. 48/, 'power maul : écart noté dans resume');
  // 2. Breaching Charge (p. 58) : pose sur test de Tech, traits du texte loud, rend (12), unstable, sans spread du tableau.
  const breche = ARMES_MACHARIAN['charge-de-breche'];
  assert.equal(breche.specialisation, 'Tech (Ingénierie)', 'breaching charge : pose sur test de Tech (Ingénierie) retenue (texte p. 58, jamais tirée) contre Artillerie du tableau');
  assert.deepEqual(enTuples(breche.traits), [['loud'], ['rend', 12], ['unstable']], 'breaching charge : traits du texte retenus (p. 58)');
  assert.ok(!breche.traits.some(tr => tr.id === 'spread'), 'breaching charge : spread du tableau retiré (texte p. 58)');
  assert.match(breche.noteCoquille, /Écart MRG p\. 58/, 'breaching charge : noteCoquille avec écart et page');
  assert.match(breche.noteCoquille, /Artillerie/, 'breaching charge : écart de spécialisation (Artillerie du tableau) noté');
  assert.match(breche.noteCoquille, /Spread/, 'breaching charge : écart de trait (Spread du tableau) noté');
  assert.match(breche.resume, /Artillerie/, 'breaching charge : écart Artillerie visible dans resume');
  assert.match(breche.resume, /Spread/, 'breaching charge : écart Spread visible dans resume');
  assert.match(breche.resume, /Bruyant, Déchirant \(12\), Instable/, 'breaching charge : traits traduits en français dans resume');
  assert.match(breche.resume, /Accessible \(\+20\)/, 'breaching charge : Routine (+20) traduit Accessible (+20) (p. 58)');
  // 3. Mining Laser (p. 51/85) : 18 dégâts de l'armurerie retenus contre 12 embarqué p. 85.
  const laser = ARMES_MACHARIAN['laser-de-mine'];
  assert.equal(laser.degatsBase, 18, 'mining laser : 18 dégâts retenus (armurerie p. 51)');
  assert.match(laser.noteCoquille, /Écart MRG p\. 51\/85/, 'mining laser : noteCoquille avec écart et pages');
  assert.match(laser.resume, /Écart MRG p\. 51\/85/, 'mining laser : écart visible dans resume');
  // 4. Strobing Phospor-lumen (tableau p. 60) contre Phosphor-lumen (texte p. 61).
  const phos = MODIFICATIONS_ARMES_MACHARIAN.find(m => m.id === 'phosphor-lumen-stroboscopique');
  assert.equal(phos.nomEn, 'Strobing Phosphor-lumen', 'phosphor-lumen : orthographe du texte p. 61 retenue');
  assert.match(phos.noteCoquille, /Écart MRG p\. 60\/61/, 'phosphor-lumen : noteCoquille avec écart et pages');
  assert.match(phos.resume, /Écart MRG p\. 60\/61/, 'phosphor-lumen : écart visible dans resume');
  // 5. Power Maul : écart également visible dans resume (coquille §3).
  assert.match(maul.resume, /Écart MRG p\. 45\/48/, 'power maul : écart visible dans resume');
});

test('armes bimodes : 3 groupes de 2 profils liés par groupeBimode (p. 45, 52)', () => {
  const groupes = {};
  for (const id of Object.keys(ARMES_MACHARIAN)) {
    const g = ARMES_MACHARIAN[id].groupeBimode;
    if (g) (groupes[g] = groupes[g] ?? []).push(id);
  }
  assert.deepEqual(Object.keys(groupes).sort(), ['canon-a-fluide-deluge', 'canon-sismique', 'lame-de-combat-monde-mort'], '3 groupes bimodes');
  for (const [g, ids] of Object.entries(groupes)) {
    assert.equal(ids.length, 2, `${g} : 2 profils`);
    for (const id of ids) assert.equal(ARMES_MACHARIAN[id].groupeBimode, g, `${id} : groupeBimode`);
  }
  // Lame de combat de monde mort : le profil deux mains gagne +1 dégât et Pénétrant +1 (texte p. 46).
  const une = ARMES_MACHARIAN['lame-de-combat-monde-mort'];
  const deux = ARMES_MACHARIAN['lame-de-combat-monde-mort-deux-mains'];
  assert.equal(deux.degatsBase, une.degatsBase + 1, 'lame 2M : +1 dégât (p. 46)');
  assert.equal(deux.traits.find(tr => tr.id === 'penetrating').valeur, une.traits.find(tr => tr.id === 'penetrating').valeur + 1, 'lame 2M : Pénétrant +1 (p. 46)');
});

test('variantes MRG fidèles : ids dédiés sans écraser Core (multi-melta, servo claw, heavy lascutter)', () => {
  assert.ok(ARMES_MACHARIAN['multi-melta-mrg'], 'multi-melta-mrg présent (variante MRG p. 51, 53)');
  assert.ok(ARMES_MACHARIAN['griffe-servo-mrg'], 'griffe-servo-mrg présent (variante MRG p. 45, 47)');
  assert.ok(ARMES_MACHARIAN['lascutter-lourd'], 'lascutter-lourd présent (distinct du Lascutter Core p. 148)');
  assert.match(ARMES_MACHARIAN['multi-melta-mrg'].resume, /Core p\. 323/, 'multi-melta : variante notée dans resume');
  assert.match(ARMES_MACHARIAN['griffe-servo-mrg'].resume, /Core p\. 323/, 'griffe servo : variante notée dans resume');
  assert.match(ARMES_MACHARIAN['lascutter-lourd'].resume, /Core p\. 148/, 'lascutter lourd : variante notée dans resume');
});

test('module pur : 0 import externe et gel profond des trois exportations', () => {
  const src = readFileSync(join(racine, 'imperium/donnees/armes-macharian.js'), 'utf8');
  assert.ok(!/^\s*import\s/m.test(src), 'aucun import autorisé dans ce module de données');
  assert.ok(!/^\s*export\s+default/m.test(src), 'pas d’export default attendu');
  assert.ok(Object.isFrozen(ARMES_MACHARIAN), 'ARMES_MACHARIAN doit être gelé');
  for (const id of Object.keys(ARMES_MACHARIAN)) assert.ok(Object.isFrozen(ARMES_MACHARIAN[id]), `arme gelée : ${id}`);
  assert.ok(Object.isFrozen(MUNITIONS_MACHARIAN), 'MUNITIONS_MACHARIAN doit être gelé');
  for (const m of MUNITIONS_MACHARIAN) assert.ok(Object.isFrozen(m), `munition gelée : ${m.id}`);
  assert.ok(Object.isFrozen(MODIFICATIONS_ARMES_MACHARIAN), 'MODIFICATIONS_ARMES_MACHARIAN doit être gelé');
  for (const m of MODIFICATIONS_ARMES_MACHARIAN) assert.ok(Object.isFrozen(m), `modification gelée : ${m.id}`);
  for (const id of Object.keys(ARMES_MACHARIAN)) {
    assert.ok(Object.isFrozen(ARMES_MACHARIAN[id].traits), `tableau traits gelé : ${id}`);
    for (const tr of ARMES_MACHARIAN[id].traits) assert.ok(Object.isFrozen(tr), `trait gelé : ${id}/${tr.id}`);
  }
  for (const m of MUNITIONS_MACHARIAN) {
    assert.ok(Object.isFrozen(m.traits), `tableau traits gelé : ${m.id}`);
    for (const tr of m.traits) assert.ok(Object.isFrozen(tr), `trait gelé : ${m.id}/${tr.id}`);
  }
});

test('resume en paraphrase française courte, sans recopier le texte anglais du livre', () => {
  // Heuristique : aucun extrait verbatim du livre (mots-outils anglais courants des blocs
  // d'équipement ; « test » est aussi un mot français, exclu de la liste).
  const extraitsInterdits = [/\bthe\b/i, /\band\b/i, /\byou\b/i, /\byour\b/i, /\bwithin\b/i, /\buntil\b/i, /\brange\b/i, /\bdamage\b/i, /\bmagazine\b/i, /\bavailability\b/i, /\bweapon\b/i, /\btarget\b/i, /\battack\b/i, /\bspecialisation\b/i];
  const entrees = [
    ...Object.values(ARMES_MACHARIAN).map(a => ({ id: a.id, champs: [a.nom, a.resume, a.noteCoquille ?? ''] })),
    ...MUNITIONS_MACHARIAN.map(m => ({ id: m.id, champs: [m.nom, m.resume, m.utiliseAvec] })),
    ...MODIFICATIONS_ARMES_MACHARIAN.map(m => ({ id: m.id, champs: [m.nom, m.resume, m.utiliseAvec, m.noteCoquille ?? ''] }))
  ];
  for (const e of entrees) {
    for (const champ of e.champs) {
      for (const motif of extraitsInterdits) {
        assert.ok(!motif.test(champ), `${e.id} : reprise probable du texte anglais (${motif}) dans : ${champ}`);
      }
      assert.ok(champ.length <= 400, `${e.id} : texte trop long`);
    }
  }
  for (const id of Object.keys(ARMES_MACHARIAN)) {
    assert.ok(ARMES_MACHARIAN[id].resume.length >= 20, `${id} : resume trop court`);
  }
  // Vocabulaire du dépôt : DR (pas DL), conditions de regles.js (Sonné, Effrayé, Aveuglé, Enflammé, À terre, Entravé).
  const tout = [
    ...Object.values(ARMES_MACHARIAN).map(a => a.resume),
    ...MUNITIONS_MACHARIAN.map(m => `${m.resume} ${m.utiliseAvec}`),
    ...MODIFICATIONS_ARMES_MACHARIAN.map(m => `${m.resume} ${m.utiliseAvec}`)
  ];
  for (const r of tout) {
    assert.doesNotMatch(r, /\bDL\b/, 'vocabulaire : DR et non DL');
    assert.doesNotMatch(r, /étourdi\b/, 'condition Sonné et non « étourdi »');
  }
});

test('source couvre exactement les pages 45, 51, 52, 58, 59 (armes), 57 (munitions) et 60 (mods)', () => {
  const pagesArmes = [...new Set(Object.values(ARMES_MACHARIAN).map(a => pageDe(a.source)))].sort((a, b) => a - b);
  assert.deepEqual(pagesArmes, [45, 51, 52, 58, 59]);
  for (const a of Object.values(ARMES_MACHARIAN)) {
    assert.match(a.source, /^Macharian p\. (45|51|52|58|59)$/, `${a.id} : source`);
  }
  for (const m of MUNITIONS_MACHARIAN) assert.equal(pageDe(m.source), 57, `${m.id} : munitions relevées p. 57`);
  for (const m of MODIFICATIONS_ARMES_MACHARIAN) assert.equal(pageDe(m.source), 60, `${m.id} : modifications relevées p. 60`);
});

test('corrections VERIF-R1 n° 1 : plus de collision d’id avec ARMES_MECHANICUS (baton-d-office-mrg)', () => {
  assert.ok(!('baton-d-office' in ARMES_MACHARIAN), 'baton-d-office renommé : le Rod of Office Mechanicus (p. 74) existe déjà dans armes-mechanicus.js');
  assert.ok(ARMES_MACHARIAN['baton-d-office-mrg'], 'baton-d-office-mrg présent (Staff of Office MRG p. 45, 8 000, Exotique)');
  assert.equal(ARMES_MACHARIAN['baton-d-office-mrg'].cout, 8000, 'baton-d-office-mrg : 8 000 (MRG p. 45), distinct des 3 000 du Mechanicus');
  assert.match(ARMES_MACHARIAN['baton-d-office-mrg'].resume, /Mechanicus Joueur p\. 74|Mechanicus p\. 74/, 'baton-d-office-mrg : variante notée dans resume');
});

test('corrections VERIF-R1 n° 2 : fusée de secours sans portée inventée (immediate, texte p. 58-59)', () => {
  const f = ARMES_MACHARIAN['fusee-de-secours'];
  assert.equal(f.portee, 'immediate', 'fusee-de-secours : objet Engineering au contact, aucune portée imprimée au tableau p. 58 ni dans le texte p. 59');
  assert.match(f.resume, /sans imprimer de portée ni de trait Lancer/, 'fusee-de-secours : le lancer mentionné au texte p. 59 est noté sans portée imprimée');
  assert.ok(!f.traits.some(tr => tr.id === 'thrown'), 'fusee-de-secours : pas de trait Lancer (non imprimé p. 58)');
});

test('corrections VERIF-R1 n° 3 : charge de brèche posée sur test de Tech, jamais tirée (texte p. 58)', () => {
  const b = ARMES_MACHARIAN['charge-de-breche'];
  assert.equal(b.specialisation, 'Tech (Ingénierie)', 'charge-de-breche : spécialisation Tech (Ingénierie), jamais tirée au lanceur (texte p. 58)');
  assert.match(b.resume, /porte ou Barrière \(p\. 204\)/, 'charge-de-breche : destruction des portes/Barrières p. 204 notée');
  assert.match(b.resume, /round suivant ou par détonateur \(p\. 144\)/, 'charge-de-breche : détonation round suivant ou détonateur p. 144 notée');
});

test('corrections VERIF-R1 n° 4 : règles de combat complètes dans les resume', () => {
  // Tronçonneuse Burnout (p. 46) : maladresse sur un jet de 88, 99 ou 00, pas à une table 1d10.
  const tronconneuse = ARMES_MACHARIAN['tronconneuse-burnout-tranlo'];
  assert.doesNotMatch(tronconneuse.resume, /table des maladresses/, 'tronconneuse : la maladresse se joue sur le jet de 88, 99 ou 00 (p. 46)');
  assert.match(tronconneuse.resume, /jet de 88, 99 ou 00/, 'tronconneuse : jet de 88, 99 ou 00 (p. 46)');
  // Grenade à gaz de panique (p. 59) : quiconque entre dans la zone subit le même test.
  const gaz = ARMES_MACHARIAN['grenade-gaz-effroi'];
  assert.match(gaz.resume, /quiconque entre dans la zone subit le même test/, 'grenade-gaz-effroi : entrée dans la zone = même test (p. 59)');
  assert.match(gaz.resume, /Endurance \(Résistance\)/, 'grenade-gaz-effroi : Endurance (Résistance) (p. 59)');
  assert.match(gaz.resume, /non létal/, 'grenade-gaz-effroi : non létal (p. 59)');
  // Mines (p. 59) : échec au désamorçage = détonation, personnage ou véhicule, danger majeur.
  const mines = ARMES_MACHARIAN['mines'];
  assert.match(mines.resume, /échec au désamorçage fait détoner la mine/, 'mines : échec au désamorçage fait détoner (p. 59)');
  assert.match(mines.resume, /personnage ou d’un véhicule/, 'mines : déclenchement par personnage ou véhicule (p. 59)');
  assert.match(mines.resume, /danger majeur une fois la première mine déclenchée/, 'mines : danger majeur après la première détonation (p. 59)');
  // Canon Déluge haut débit (p. 56) : réserve chimique 500 solars et ses règles.
  const deluge = ARMES_MACHARIAN['canon-a-fluide-deluge-haut-debit'];
  assert.match(deluge.resume, /500 solars la réserve chimique/, 'deluge haut débit : 500 solars la réserve (p. 56)');
  assert.match(deluge.resume, /Enflammé, Aveuglé, Empoisonné, À terre ou Sonné/, 'deluge haut débit : états infligés par la réserve chimique (p. 56)');
  assert.match(deluge.resume, /armure scellée protège/, 'deluge haut débit : armure scellée protège (p. 56)');
  assert.match(deluge.resume, /fluide corrosif rend l’arme Instable/, 'deluge haut débit : fluide corrosif = Instable (p. 56)');
  assert.match(deluge.resume, /inflige Sonné/, 'deluge haut débit : état Sonné (pas « étourdit »)');
  // Infrascope (p. 61) : +1 DR aux tests de Tir réussis uniquement.
  const infrascope = MODIFICATIONS_ARMES_MACHARIAN.find(m => m.id === 'infrascope');
  assert.match(infrascope.resume, /\+1 DR aux tests de Tir réussis/, 'infrascope : +1 DR aux tests de Tir réussis (p. 61)');
  assert.match(infrascope.resume, /ne transforme pas un échec en touche/, 'infrascope : un échec reste un échec (p. 61)');
});

test('corrections VERIF-R1 remarques : vocabulaire du dépôt, coquilles visibles, extraction PDF nettoyée', () => {
  const tout = [
    ...Object.values(ARMES_MACHARIAN).map(a => ({ id: a.id, champs: [a.nom, a.nomEn, a.resume, a.noteCoquille ?? ''] })),
    ...MUNITIONS_MACHARIAN.map(m => ({ id: m.id, champs: [m.nom, m.nomEn, m.resume, m.utiliseAvec] })),
    ...MODIFICATIONS_ARMES_MACHARIAN.map(m => ({ id: m.id, champs: [m.nom, m.nomEn, m.resume, m.utiliseAvec, m.noteCoquille ?? ''] }))
  ];
  for (const e of tout) {
    for (const champ of e.champs) {
      assert.doesNotMatch(champ, /`/, `${e.id} : backtick d’extraction PDF nettoyé`);
      assert.doesNotMatch(champ, /\(p\. \d+\) \(p\. \d+\)/, `${e.id} : double page nettoyée`);
      assert.doesNotMatch(champ, /solaires/, `${e.id} : « solars » (vocabulaire du dépôt)`);
      assert.doesNotMatch(champ, /braqué/, `${e.id} : « stabilisé » pour braced (p. 53)`);
      assert.doesNotMatch(champ, /non léthal/, `${e.id} : « non létal »`);
      assert.doesNotMatch(champ, /incendiaries/, `${e.id} : « incendiaires » (p. 57)`);
      assert.doesNotMatch(champ, /mains non armées/, `${e.id} : « mains inexpérimentées » pour untrained hands (p. 55)`);
      assert.doesNotMatch(champ, /Routine \(\+20\)/, `${e.id} : « Accessible (+20) » (vocabulaire regles.js)`);
    }
  }
  // id sans coquille d’extraction : accatran -> accatran (nomEn Accatran conservé, p. 51).
  assert.ok(ARMES_MACHARIAN['fusil-laser-recon-accatran'], 'id accatran corrigé en accatran');
  assert.ok(!ARMES_MACHARIAN['fusil-laser-recon-acatran'], 'ancien id acatran supprimé');
  assert.equal(ARMES_MACHARIAN['fusil-laser-recon-accatran'].nomEn, 'Accatran Pattern ’Spearhead’ Recon Lasgun', 'nomEn Accatran conservé (orthographe du livre p. 51)');
  // Vocabulaire ciblé.
  assert.match(ARMES_MACHARIAN['laser-de-mine'].resume, /stabilisé/, 'laser de mine : « stabilisé » (p. 53)');
  assert.match(ARMES_MACHARIAN['riveteuse-forgestamp-rx-9'].resume, /mains inexpérimentées/, 'riveteuse Forgestamp : mains inexpérimentées (p. 55)');
  assert.equal(MUNITIONS_MACHARIAN.find(m => m.id === 'agent-web-cx-19').nom, 'Agent de toile CX-19', 'munition : « Agent de toile » (p. 57)');
  assert.match(MUNITIONS_MACHARIAN.find(m => m.id === 'munitions-promethium').resume, /incendiaires/, 'munitions prométhium : « incendiaires » (p. 57)');
  assert.match(MODIFICATIONS_ARMES_MACHARIAN.find(m => m.id === 'crosse-repliable').resume, /Vigilance \(Vue\)/, 'crosse repliable : Vigilance (Vue) au repérage (p. 61)');
  assert.match(MODIFICATIONS_ARMES_MACHARIAN.find(m => m.id === 'poignee-avant').resume, /portée Immédiate ou Courte/, 'poignée avant : portée Immédiate ou Courte (Close or Short, p. 61)');
  assert.match(ARMES_MACHARIAN['pistolet-a-fusee'].resume, /30 solars/, 'pistolet à fusée : 30 solars (p. 59)');
});

test('corrections VERIF-R1 remarques : détails mineurs des textes p. 55-61 ajoutés aux resume', () => {
  // Riveteuses RX-9 (p. 55) : avantage aux tests de Tech appropriés, à la discrétion du MJ.
  for (const id of ['riveteuse-rx-9', 'riveteuse-forgestamp-rx-9']) {
    assert.match(ARMES_MACHARIAN[id].resume, /discrétion du MJ, avantage aux tests de Tech appropriés/, `${id} : avantage Tech à la discrétion du MJ (p. 55)`);
  }
  // Soudeuse à orage (p. 56) : recharge 2 h sur prise standard.
  assert.match(ARMES_MACHARIAN['soudeuse-a-orage'].resume, /recharge complète en 2 h sur prise standard/, 'soudeuse à orage : 2 h sur prise standard (p. 56)');
  // Pistolet à fusée (p. 59) : la fusée retombe au sol à la fin de la rencontre.
  assert.match(ARMES_MACHARIAN['pistolet-a-fusee'].resume, /retombe au sol à la fin de la rencontre/, 'pistolet à fusée : retombée à la fin de la rencontre (p. 59)');
  // Lame cérémonielle Mortis Alpha (p. 45) : spécialisation Deux mains sans trait Deux mains au tableau.
  const lame = ARMES_MACHARIAN['lame-ceremonielle-mortis-alpha'];
  assert.match(lame.noteCoquille ?? '', /Deux mains sans le trait Deux mains/, 'lame Mortis Alpha : écart du tableau p. 45 noté');
  // Bâton de choc (p. 45, 49) : allonge narrative sans trait Allonge au tableau.
  assert.match(ARMES_MACHARIAN['baton-de-choc'].resume, /allonge narrative p\. 49, sans trait Allonge au tableau p\. 45/, 'baton de choc : allonge narrative notée (p. 49)');
});
