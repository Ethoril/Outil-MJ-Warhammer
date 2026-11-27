// Imperium Maledictum : catalogue d'armurerie du Guide du Joueur Inquisition (lot Q2) —
// armes de mêlée tableau p. 81 (fiches p. 77-80), armes à distance tableaux p. 86-87
// (fiches p. 82-85), munitions spéciales tableau p. 89 (texte p. 88), grenades et
// explosifs tableau p. 91 (fiches p. 89-91), 4 tables d100 p. 80, 90, 133, 134.
// Rien n'est inventé : chaque valeur de contrôle ci-dessous a été relevée à la main sur
// la page citée du livre (page PDF = page imprimée, décalage 0 ; tableaux lus ligne à
// ligne dans inquisition-joueur.raw.txt, les colonnes du .txt -layout étant décalées).
import { test } from 'node:test';
import { strict as assert } from 'node:assert';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { ARMES_INQUISITION, MUNITIONS_INQUISITION, TABLE_DAEMONBLADE_FEATURES, TABLE_EFFETS_HALLUCINOGENES, TABLE_ARMES_CONSACREES, TABLE_DEFAUTS_DAEMONBLADE } from '../../../imperium/donnees/armes-inquisition.js';
import { ARMES_CORE } from '../../../imperium/donnees/armes-core.js';
import { normaliserArme, validerArme } from '../../../imperium/profils.js';
import { PORTEES, ETATS } from '../../../imperium/regles.js';

const racine = join(dirname(fileURLToPath(import.meta.url)), '../../..');

/**
 * Relevé du livre pour chaque profil d'arme : [id, page, nomEn, type, specialisation,
 * degatsBase, ajouteBF, portee, chargeur, encombrement, cout, coutChargeur, disponibilite,
 * traits]. traits : [[id] | [id, valeur]]. Disponibilité : traduction du livre —
 * Common 'Commune', Scarce 'Rare', Rare 'Très rare', Exotic 'Exotique'.
 * Portée : Short 'courte', Medium 'moyenne', Long 'longue', Extreme 'extreme'.
 */
const LIVRE = [
  // --- Mêlée (tableau p. 81) ---
  ['lame-teleportee', 81, 'Blink-Blade', 'melee', 'Mêlée (Une main)', 3, true, 'immediate', null, 1, 8000, null, 'Exotique', [['penetrating', 2]]],
  ['griffe-venimeuse-scythienne', 81, 'Scythian Venom Talon', 'melee', 'Mêlée (Une main)', 2, true, 'immediate', null, 1, 5000, null, 'Exotique', [['inflict', 'hemorragique'], ['inflict', 'empoisonne']]],
  ['glaive-de-duel', 81, 'Duelling Glaive', 'melee', 'Mêlée (Deux mains)', 5, true, 'immediate', null, 2, 1000, null, 'Très rare', [['defensive'], ['reach'], ['two-handed']]],
  ['marteau-daemoniaque-une-main', 81, 'Daemonhammer (One-handed)', 'melee', 'Mêlée (Une main)', 5, true, 'immediate', null, 1, 150000, null, 'Exotique', []],
  ['marteau-daemoniaque-deux-mains', 81, 'Daemonhammer (Two-handed)', 'melee', 'Mêlée (Deux mains)', 6, true, 'immediate', null, 2, 200000, null, 'Exotique', [['heavy', 4], ['two-handed']]],
  ['marteau-nemesis-une-main', 81, 'Nemesis Daemonhammer (One-handed)', 'melee', 'Mêlée (Une main)', 5, true, 'immediate', null, 1, 250000, null, 'Exotique', [['penetrating', 5]]],
  ['marteau-nemesis-deux-mains', 81, 'Nemesis Daemonhammer (Two-handed)', 'melee', 'Mêlée (Deux mains)', 6, true, 'immediate', null, 2, 300000, null, 'Exotique', [['heavy', 4], ['penetrating', 6], ['two-handed']]],
  ['baton-de-vrai-nom', 81, 'Truename Staff', 'melee', 'Mêlée (Deux mains)', 2, true, 'immediate', null, 2, 200000, null, 'Exotique', [['defensive'], ['two-handed']]],
  ['baton-null', 81, 'Null Rod', 'melee', 'Mêlée (Deux mains)', 1, true, 'immediate', null, 2, 150000, null, 'Très rare', [['defensive'], ['two-handed']]],
  ['epee-de-pouvoir-aeldari', 81, 'Aeldari Power Sword', 'melee', 'Mêlée (Une main)', 4, true, 'immediate', null, 1, 150000, null, 'Exotique', [['penetrating', 4]]],
  ['lame-d-execution-ipg', 81, 'Executioner Greatblade', 'melee', 'Mêlée (Deux mains)', 5, true, 'immediate', null, 2, 150000, null, 'Exotique', [['defensive'], ['heavy', 4], ['two-handed'], ['penetrating', 4]]],
  ['pieu-de-pouvoir', 81, 'Power Stake', 'melee', 'Mêlée (Deux mains)', 4, true, 'immediate', null, 2, 10000, null, 'Très rare', [['two-handed'], ['penetrating', 4]]],
  ['lame-xenophase', 81, 'Xenophase Blade', 'melee', 'Mêlée (Une main)', 4, true, 'immediate', null, 1, 500000, null, 'Exotique', [['penetrating', 4]]],
  ['lame-daemoniaque', 81, 'Daemonblade', 'melee', 'Mêlée (Deux mains)', 5, true, 'immediate', null, 2, 1000000, null, 'Exotique', []],
  ['lame-corrompue', 81, 'Tainted Blade', 'melee', 'Mêlée (Une main)', 4, true, 'immediate', null, 1, 1000000, null, 'Exotique', [['rend', 4]]],
  // --- Tir, tableaux p. 86 ---
  ['psycannon', 86, 'Psycannon', 'tir', 'Tir (Artillerie)', 12, false, 'longue', 6, 3, 240000, 27000, 'Exotique', [['loud'], ['penetrating', 5], ['rapid-fire', 3], ['spread'], ['two-handed']]],
  ['condemnor-boltgun', 86, 'Condemnor Boltgun', 'tir', 'Tir (Arme longue)', 8, false, 'longue', 4, 2, 100000, 10000, 'Exotique', [['loud'], ['penetrating', 4], ['rapid-fire', 2], ['spread'], ['two-handed']]],
  ['condemnor-boltgun-arbalete', 86, 'Condemnor Boltgun (Stake)', 'tir', 'Tir (Arme longue)', 6, false, 'longue', 1, null, 100000, 10000, 'Exotique', [['penetrating', 4], ['two-handed']]],
  ['arbalete-a-main', 86, 'Handbow', 'tir', 'Tir (Pistolet)', 5, false, 'courte', 1, 0, 500, 50, 'Très rare', [['close'], ['penetrating', 2], ['subtle']]],
  ['arbalete-purgatus', 86, 'Purgatus Crossbow', 'tir', 'Tir (Arme longue)', 7, false, 'longue', 1, 1, 1900, 190, 'Exotique', [['penetrating', 4], ['reliable']]],
  ['arbalete-a-pieux', 86, 'Stake Crossbow', 'tir', 'Tir (Arme longue)', 6, false, 'longue', 1, 1, 700, 70, 'Très rare', [['penetrating', 2]]],
  ['incinerateur', 86, 'Incinerator', 'tir', 'Tir (Arme longue)', 9, false, 'moyenne', 4, 2, 4000, 200, 'Très rare', [['flamer'], ['inflict', 'enflamme'], ['loud'], ['two-handed']]],
  ['pistolet-graviton', 86, 'Graviton Pistol', 'tir', 'Tir (Pistolet)', 4, false, 'courte', 3, 0, 1000, 200, 'Exotique', [['spread'], ['close']]],
  ['fusil-graviton', 86, 'Graviton Gun', 'tir', 'Tir (Arme longue)', 5, false, 'longue', 5, 1, 1500, 300, 'Exotique', [['spread']]],
  ['canon-kroot', 86, 'Kroot Gun', 'tir', 'Tir (Artillerie)', 8, false, 'longue', 8, 3, 15000, 1000, 'Exotique', [['heavy', 4], ['loud'], ['penetrating', 2], ['rapid-fire', 4], ['two-handed']]],
  ['pistolet-kroot', 86, 'Kroot Pistol', 'tir', 'Tir (Pistolet)', 6, false, 'courte', 6, 0, 8000, 400, 'Exotique', [['close'], ['loud'], ['penetrating', 2]]],
  ['fusil-kroot-ipg', 86, 'Kroot Rifle', 'tir', 'Tir (Arme longue)', 7, false, 'longue', 4, 1, 10000, 500, 'Exotique', [['loud'], ['heavy', 4], ['penetrating', 2], ['rapid-fire', 2], ['two-handed']]],
  ['fusil-kroot-melee-ipg', 84, 'Kroot Rifle (Melee)', 'melee', 'Mêlée (Deux mains)', 2, true, 'immediate', null, 1, 10000, null, 'Exotique', [['defensive'], ['two-handed']]],
  ['fusil-de-sniper-kroot', 86, 'Kroot Sniper Rifle', 'tir', 'Tir (Arme longue)', 8, false, 'extreme', 6, 2, 12000, 800, 'Exotique', [['loud'], ['penetrating', 2], ['two-handed']]],
  // --- Tir, tableau p. 87 ---
  ['fusil-hell', 87, 'Hellrifle', 'tir', 'Tir (Arme longue)', 10, false, 'extreme', 6, 2, 10000, 1000, 'Exotique', [['loud'], ['rend', 4], ['two-handed']]],
  ['pistolet-pulse', 87, 'Pulse Pistol', 'tir', 'Tir (Pistolet)', 6, false, 'moyenne', 6, 0, 8000, 800, 'Exotique', [['close'], ['loud'], ['penetrating', 6], ['subtle']]],
  ['carabine-pulse', 87, 'Pulse Carbine', 'tir', 'Tir (Arme longue)', 7, false, 'longue', 4, 1, 10000, 1000, 'Exotique', [['close'], ['loud'], ['burst'], ['penetrating', 6]]],
  ['fusil-pulse', 87, 'Pulse Rifle', 'tir', 'Tir (Arme longue)', 7, false, 'extreme', 8, 1, 12000, 1000, 'Exotique', [['penetrating', 6], ['rapid-fire', 2], ['two-handed']]],
  ['pistolet-shuriken-ipg', 87, 'Shuriken Pistol', 'tir', 'Tir (Pistolet)', 6, false, 'moyenne', 4, 0, 8000, 800, 'Exotique', [['burst'], ['close'], ['penetrating', 4], ['reliable']]],
  ['fusil-shuriken', 87, 'Shuriken Rifle', 'tir', 'Tir (Arme longue)', 8, false, 'longue', 6, 1, 12000, 1200, 'Exotique', [['penetrating', 4], ['rapid-fire', 3], ['reliable'], ['two-handed']]],
  ['fusil-arbites', 87, 'Arbites Shotgun', 'tir', 'Tir (Arme longue)', 8, false, 'longue', 8, 1, 1000, 50, 'Très rare', [['inflict', 'a-terre'], ['loud'], ['reliable'], ['spread'], ['two-handed']]],
  ['pistolet-a-pompe', 87, 'Shotpistol', 'tir', 'Tir (Pistolet)', 7, false, 'moyenne', 4, 0, 800, 40, 'Très rare', [['close'], ['inflict', 'a-terre'], ['loud'], ['reliable'], ['spread']]],
  ['armes-digitales', 87, 'Digital Weapons', 'tir', 'Tir (Pistolet)', 0, false, 'courte', 1, 0, 50000, 5000, 'Exotique', [['close'], ['subtle']]],
  ['disrupteur-neuro', 87, 'Neuro Disruptor', 'tir', 'Tir (Pistolet)', 8, false, 'courte', 3, 2, 25000, 2500, 'Exotique', [['close'], ['inflict', 'sonne'], ['penetrating', 6]]],
  ['pistolet-splinter', 87, 'Splinter Pistol', 'tir', 'Tir (Pistolet)', 5, false, 'courte', 4, 0, 10000, 1000, 'Exotique', [['burst'], ['close'], ['inflict', 'empoisonne'], ['penetrating', 2]]],
  ['fusil-splinter-ipg', 87, 'Splinter Rifle', 'tir', 'Tir (Arme longue)', 6, false, 'longue', 6, 1, 15000, 1500, 'Exotique', [['inflict', 'empoisonne'], ['penetrating', 2], ['rapid-fire', 3], ['two-handed']]],
  // --- Grenades et explosifs (tableau p. 91), dégâts « — » = 0, chargeur null ---
  ['mine-cerebrale-empyrienne', 91, 'Empyrean Brain Mine', 'tir', 'Tech (Ingénierie)', 0, false, 'immediate', null, 1, 1000, null, 'Exotique', [['loud'], ['inflict', 'sonne'], ['unstable']]],
  ['grenade-hallucinogene', 91, 'Hallucinogen Grenade', 'tir', 'Tir (Lancer)', 0, false, 'moyenne', null, 0, 200, null, 'Exotique', [['blast'], ['loud'], ['unstable']]],
  ['grenade-psychotroke', 91, 'Psychotroke Grenade', 'tir', 'Tir (Lancer)', 0, false, 'moyenne', null, 0, 300, null, 'Exotique', [['blast'], ['loud'], ['unstable']]],
  ['grenade-psyk-out-ipg', 91, 'Psyk-out Grenade', 'tir', 'Tir (Lancer)', 0, false, 'moyenne', null, 0, 400, null, 'Exotique', [['blast'], ['inflict', 'sonne'], ['loud'], ['unstable']]],
  ['grenade-rad', 91, 'Rad Grenade', 'tir', 'Tir (Lancer)', 0, false, 'moyenne', null, 0, 400, null, 'Exotique', [['blast'], ['inflict', 'extenue'], ['loud'], ['unstable']]]
];

/** Relevé des munitions spéciales (tableau p. 89) : [id, nomEn, degatsMod, multiplicateurCout, disponibilite, utiliseAvec, traits]. */
const LIVRE_MUNITIONS = [
  ['munitions-benites', 'Blessed Rounds', 0, 2, 'Exotique', 'Toute arme bolter, arbalète ou arme à projectiles solides', []],
  ['pieu-empoisonne', 'Poison Stake', 0, 2, 'Exotique', 'Arbalètes', [['inflict', 'empoisonne']]],
  ['munitions-psybolt', 'Psybolt Rounds', 0, 3, 'Exotique', 'Armes bolter', []],
  ['pieu-purgatus', 'Purgatus Stake', 0, 2, 'Exotique', 'Arbalète Purgatus uniquement', [['rend', 'X']]],
  ['pieu-argente', 'Silver Stake', 0, 2, 'Exotique', 'Arbalètes', [['inflict', 'sonne']]],
  ['munitions-corrompues', 'Tainted Rounds', 0, 2, 'Exotique', 'Armes à projectiles solides ou bolter', []]
];

const enTuples = traits => traits.map(tr => (tr.valeur === undefined ? [tr.id] : [tr.id, tr.valeur]));
const pageDe = source => Number(source.match(/p\. (\d+)/)[1]);
const SPECIALISATIONS = ['Mêlée (Une main)', 'Mêlée (Deux mains)', 'Mêlée (Mains nues)', 'Tir (Pistolet)', 'Tir (Arme longue)', 'Tir (Lancer)', 'Tir (Artillerie)', 'Tech (Ingénierie)'];
const DISPONIBILITES = ['Commune', 'Rare', 'Très rare', 'Exotique', null];

test('exhaustivité : 54 entrées IPG = 44 armes (46 profils jouables) + 6 munitions + 4 tables, dans l’ordre du livre', () => {
  const ids = Object.keys(ARMES_INQUISITION);
  assert.deepEqual(ids, LIVRE.map(l => l[0]));
  assert.equal(ids.length, 46, '46 profils jouables : 15 mêlée p. 81 + 13 tir p. 86 + 12 tir p. 87 + 1 profil mêlée du fusil kroot p. 84 + 5 grenades p. 91');
  const parPage = { 81: 15, 86: 13, 87: 12, 84: 1, 91: 5 };
  for (const [page, attendu] of Object.entries(parPage)) {
    assert.equal(ids.filter(id => pageDe(ARMES_INQUISITION[id].source) === Number(page)).length, attendu, `profils p. ${page}`);
  }
  const nbBimodes = ids.filter(id => ARMES_INQUISITION[id].groupeBimode).length;
  assert.equal(nbBimodes, 4, '4 profils en 2 groupes bimodes (Bolter Condemnor, Fusil kroot)');
  assert.equal(ids.length - nbBimodes / 2, 44, '44 armes distinctes (46 profils - 2 profils bimodes excédentaires)');
  assert.equal(MUNITIONS_INQUISITION.length, 6, '6 munitions spéciales (tableau p. 89)');
  assert.deepEqual(MUNITIONS_INQUISITION.map(m => m.id), LIVRE_MUNITIONS.map(l => l[0]));
  const tables = [TABLE_DAEMONBLADE_FEATURES, TABLE_EFFETS_HALLUCINOGENES, TABLE_ARMES_CONSACREES, TABLE_DEFAUTS_DAEMONBLADE];
  assert.deepEqual(tables.map(t => t.length), [10, 10, 5, 5], '4 tables d100 : 10 + 10 + 5 + 5 plages');
  assert.equal(44 + 6 + 4, 54, '54 entrées IPG au total');
});

test('unicité des id, des noms et des noms anglais, y compris face à ARMES_CORE', () => {
  const ids = Object.keys(ARMES_INQUISITION);
  assert.equal(new Set(ids).size, ids.length, 'id d’arme en double');
  const noms = ids.map(id => ARMES_INQUISITION[id].nom);
  assert.equal(new Set(noms).size, noms.length, 'nom en double');
  const nomsEn = ids.map(id => ARMES_INQUISITION[id].nomEn);
  assert.equal(new Set(nomsEn).size, nomsEn.length, 'nomEn en double');
  for (const id of ids) assert.match(id, /^[a-z0-9-]+$/, `slug sans accents attendu : ${id}`);
  assert.equal(new Set(MUNITIONS_INQUISITION.map(m => m.id)).size, MUNITIONS_INQUISITION.length, 'id de munition en double');
  const idsCore = Object.keys(ARMES_CORE);
  for (const id of ids) assert.ok(!idsCore.includes(id), `collision d’id avec ARMES_CORE : ${id}`);
  for (const m of MUNITIONS_INQUISITION) assert.ok(!idsCore.includes(m.id), `collision d’id de munition avec ARMES_CORE : ${m.id}`);
});

test('validité moteur : chaque profil d’arme passe normaliserArme + validerArme sans aucune erreur', () => {
  for (const id of Object.keys(ARMES_INQUISITION)) {
    const arme = ARMES_INQUISITION[id];
    const normalisee = normaliserArme(arme);
    assert.deepEqual(validerArme(normalisee), [], `${id} : erreurs de validation`);
    assert.ok(PORTEES.includes(normalisee.portee), `${id} : portée connue de regles.js`);
  }
});

test('chaque profil d’arme correspond au relevé page par page du livre (p. 81, 84, 86, 87, 91)', () => {
  for (const [id, page, nomEn, type, specialisation, degatsBase, ajouteBF, portee, chargeur, encombrement, cout, coutChargeur, disponibilite, traits] of LIVRE) {
    const a = ARMES_INQUISITION[id];
    assert.ok(a, `arme absente du catalogue : ${id} (${nomEn}, p. ${page})`);
    assert.equal(a.nomEn, nomEn, `${id} : nomEn`);
    assert.equal(a.type, type, `${id} : type`);
    assert.equal(a.specialisation, specialisation, `${id} : specialisation`);
    assert.equal(a.degatsBase, degatsBase, `${id} : degatsBase (« — »/« * » = 0)`);
    assert.equal(a.ajouteBF, ajouteBF, `${id} : ajouteBF`);
    assert.equal(a.portee, portee, `${id} : portee`);
    assert.equal(a.chargeur, chargeur, `${id} : chargeur`);
    assert.equal(a.encombrement, encombrement, `${id} : encombrement (« - » p. 86 = null sur le profil Carreau)`);
    assert.equal(a.cout, cout, `${id} : cout`);
    assert.equal(a.coutChargeur, coutChargeur, `${id} : coutChargeur (coût entre parenthèses du tableau)`);
    assert.equal(a.disponibilite, disponibilite, `${id} : disponibilite`);
    assert.deepEqual(enTuples(a.traits), traits, `${id} : traits`);
    assert.equal(a.source, `Inquisition Joueur p. ${page}`, `${id} : source`);
  }
});

test('cohérences transverses : mêlée = portee immediate + bonus de F + chargeur null ; tir = dégâts fixes sans bonus de F', () => {
  for (const id of Object.keys(ARMES_INQUISITION)) {
    const a = ARMES_INQUISITION[id];
    assert.ok(SPECIALISATIONS.includes(a.specialisation), `${id} : spécialisation connue (armes-core.js)`);
    assert.ok(DISPONIBILITES.includes(a.disponibilite), `${id} : disponibilité alignée sur armes-core.js`);
    if (a.type === 'melee') {
      assert.equal(a.portee, 'immediate', `${id} : mêlée au contact`);
      assert.equal(a.ajouteBF, true, `${id} : la mêlée ajoute le bonus de F (« X+StrB », p. 81)`);
      assert.equal(a.chargeur, null, `${id} : pas de chargeur en mêlée`);
    } else {
      assert.equal(a.ajouteBF, false, `${id} : le tir n’ajoute pas le bonus de F (p. 86-87, 91)`);
    }
    assert.ok(Number.isInteger(a.degatsBase) && a.degatsBase >= 0, `${id} : degatsBase entier >= 0`);
    assert.ok(a.chargeur === null || (Number.isInteger(a.chargeur) && a.chargeur >= 1), `${id} : chargeur`);
    for (const tr of a.traits) assert.match(tr.id, /^[a-z-]+$/, `${id} : id de trait en slug`);
  }
  // Les 5 grenades et explosifs p. 91 sont à usage unique : pas de chargeur.
  const grenades = Object.keys(ARMES_INQUISITION).filter(id => pageDe(ARMES_INQUISITION[id].source) === 91);
  assert.equal(grenades.length, 5, '5 grenades et explosifs p. 91');
  for (const id of grenades) assert.equal(ARMES_INQUISITION[id].chargeur, null, `${id} : usage unique, pas de chargeur (p. 91)`);
  // La Mine cérébrale empyrienne se pose sur la cible : Tech (Ingénierie), portee immediate (p. 91).
  assert.equal(ARMES_INQUISITION['mine-cerebrale-empyrienne'].specialisation, 'Tech (Ingénierie)', 'mine : pose sur la cible (p. 89, 91)');
  assert.equal(ARMES_INQUISITION['mine-cerebrale-empyrienne'].portee, 'immediate', 'mine : portee immediate (p. 89, 91)');
  // Les 4 grenades lancées p. 91 : Tir (Lancer), portee moyenne, chargeables en lance-grenades (Artillerie) noté dans resume.
  for (const id of ['grenade-hallucinogene', 'grenade-psychotroke', 'grenade-psyk-out-ipg', 'grenade-rad']) {
    assert.equal(ARMES_INQUISITION[id].specialisation, 'Tir (Lancer)', `${id} : Thrown p. 91`);
    assert.equal(ARMES_INQUISITION[id].portee, 'moyenne', `${id} : portee moyenne (Thrown Medium)`);
    assert.match(ARMES_INQUISITION[id].resume, /lance-grenades/, `${id} : chargeable en lance-grenades (Ordnance, p. 91)`);
  }
});

test('munitions spéciales : relevé du tableau p. 89 et schéma complet', () => {
  for (const [id, nomEn, degatsMod, multiplicateurCout, disponibilite, utiliseAvec, traits] of LIVRE_MUNITIONS) {
    const m = MUNITIONS_INQUISITION.find(x => x.id === id);
    assert.ok(m, `munition absente : ${id} (${nomEn})`);
    assert.equal(m.nomEn, nomEn, `${id} : nomEn`);
    assert.equal(m.degatsMod, degatsMod, `${id} : degatsMod (« +X »/« +0 » p. 89 = 0, règle dans resume)`);
    assert.equal(m.multiplicateurCout, multiplicateurCout, `${id} : multiplicateurCout (colonne Cost xN)`);
    assert.equal(m.disponibilite, disponibilite, `${id} : disponibilite`);
    assert.equal(m.utiliseAvec, utiliseAvec, `${id} : utiliseAvec`);
    assert.deepEqual(enTuples(m.traits), traits, `${id} : traits`);
    assert.equal(m.source, 'Inquisition Joueur p. 89', `${id} : source`);
    assert.equal(typeof m.nom, 'string', `${id} : nom`);
    assert.ok(m.nom.length > 0 && !/[A-Z]{3,}/.test(m.nom), `${id} : nom français attendu`);
    assert.ok(m.resume.length >= 20, `${id} : resume`);
  }
});

test('coquilles IPG §3 tranchées : texte prioritaire, noteCoquille visible sur les 4 entrées concernées', () => {
  // 1. Tainted Rounds (p. 88/89) : texte retenu = projectiles solides ET bolters.
  const tainted = MUNITIONS_INQUISITION.find(m => m.id === 'munitions-corrompues');
  assert.equal(tainted.utiliseAvec, 'Armes à projectiles solides ou bolter', 'tainted rounds : texte p. 88 retenu contre le tableau p. 89 (solides hors fusils à pompe)');
  assert.match(tainted.noteCoquille, /Écart IPG p\. 88\/89/, 'tainted rounds : noteCoquille avec écart et pages');
  assert.match(tainted.noteCoquille, /texte retenu/, 'tainted rounds : texte retenu noté');
  assert.match(tainted.resume, /Écart IPG p\. 88\/89/, 'tainted rounds : écart visible dans resume');
  // 2. Purgatus Stake (p. 88/89) : texte retenu = Arbalète Purgatus uniquement.
  const purgatus = MUNITIONS_INQUISITION.find(m => m.id === 'pieu-purgatus');
  assert.equal(purgatus.utiliseAvec, 'Arbalète Purgatus uniquement', 'purgatus stake : texte p. 88 retenu contre le tableau p. 89 (arbalètes en général)');
  assert.match(purgatus.noteCoquille, /Écart IPG p\. 88\/89/, 'purgatus stake : noteCoquille avec écart et pages');
  assert.match(purgatus.noteCoquille, /texte retenu/, 'purgatus stake : texte retenu noté');
  assert.match(purgatus.resume, /Écart IPG p\. 88\/89/, 'purgatus stake : écart visible dans resume');
  // 3. Nemesis Daemonhammer 1M/2M (p. 77-78/81) : Pénétrant = bonus de dégâts de base (5 / 6).
  const nem1 = ARMES_INQUISITION['marteau-nemesis-une-main'];
  const nem2 = ARMES_INQUISITION['marteau-nemesis-deux-mains'];
  assert.deepEqual(enTuples(nem1.traits), [['penetrating', 5]], 'nemesis 1M : Pénétrant (5) retenu (règle p. 77-78) contre Pénétrant (2) du tableau p. 81');
  assert.deepEqual(enTuples(nem2.traits), [['heavy', 4], ['penetrating', 6], ['two-handed']], 'nemesis 2M : Pénétrant (6) retenu (règle p. 77-78) contre Pénétrant (2) du tableau p. 81');
  for (const [id, arme] of [['marteau-nemesis-une-main', nem1], ['marteau-nemesis-deux-mains', nem2]]) {
    assert.match(arme.noteCoquille, /Écart IPG p\. 77-78\/81/, `${id} : noteCoquille avec écart et pages`);
    assert.match(arme.noteCoquille, /texte retenu/, `${id} : texte retenu noté`);
    assert.match(arme.resume, /Écart IPG p\. 77-78\/81/, `${id} : écart visible dans resume`);
  }
  // 4. Pulse Rifle (p. 87) : disponibilité Exotique imprimée sur sa ligne ; le livre est juste, donc aucune note de coquille.
  const pulse = ARMES_INQUISITION['fusil-pulse'];
  assert.equal(pulse.disponibilite, 'Exotique', 'pulse rifle : Exotique imprimé sur sa ligne p. 87');
  assert.equal(pulse.noteCoquille, undefined, 'pulse rifle : aucune note de coquille');
  assert.doesNotMatch(pulse.resume, /raw\.txt/, 'pulse rifle : aucune trace de procédure interne dans resume');
});

test('armes bimodes : 2 groupes de 2 profils liés par groupeBimode (p. 82/86, p. 84/86)', () => {
  const groupes = {};
  for (const id of Object.keys(ARMES_INQUISITION)) {
    const g = ARMES_INQUISITION[id].groupeBimode;
    if (g) (groupes[g] = groupes[g] ?? []).push(id);
  }
  assert.deepEqual(Object.keys(groupes).sort(), ['condemnor-boltgun', 'fusil-kroot'], '2 groupes bimodes');
  for (const [g, ids] of Object.entries(groupes)) {
    assert.equal(ids.length, 2, `${g} : 2 profils`);
    for (const id of ids) assert.equal(ARMES_INQUISITION[id].groupeBimode, g, `${id} : groupeBimode`);
  }
  // Bolter Condemnor : le profil Carreau a un encombrement « - » lu null (p. 86).
  assert.equal(ARMES_INQUISITION['condemnor-boltgun-arbalete'].encombrement, null, 'profil Carreau : encombrement null (« - » p. 86)');
  assert.equal(ARMES_INQUISITION['condemnor-boltgun'].encombrement, 2, 'profil Bolter : encombrement 2 (p. 86)');
  // Fusil kroot : profil tir p. 86 + profil mêlée p. 84 (2+BF, Deux mains, Défensif).
  assert.equal(ARMES_INQUISITION['fusil-kroot-ipg'].type, 'tir', 'fusil kroot : profil tir (p. 86)');
  assert.equal(ARMES_INQUISITION['fusil-kroot-melee-ipg'].type, 'melee', 'fusil kroot : profil mêlée (p. 84)');
  assert.equal(ARMES_INQUISITION['fusil-kroot-melee-ipg'].degatsBase, 2, 'fusil kroot mêlée : 2+BF (p. 84)');
  assert.deepEqual(enTuples(ARMES_INQUISITION['fusil-kroot-melee-ipg'].traits), [['defensive'], ['two-handed']], 'fusil kroot mêlée : Défensif, Deux mains (p. 84)');
});

test('variantes IPG fidèles : ids dédiés en -ipg sans écraser les entrées Core homonymes', () => {
  for (const id of ['lame-d-execution-ipg', 'grenade-psyk-out-ipg', 'pistolet-shuriken-ipg', 'fusil-splinter-ipg', 'fusil-kroot-ipg']) {
    assert.ok(ARMES_INQUISITION[id], `variante présente : ${id}`);
    assert.match(ARMES_INQUISITION[id].resume, /Core p\. (320|348|349)/, `${id} : variante notée dans resume`);
  }
});

test('4 tables d100 : plages complètes 1..100 sans trou ni chevauchement, schéma min/max/nom/nomEn/effet/source', () => {
  const tables = [
    ['TABLE_DAEMONBLADE_FEATURES', TABLE_DAEMONBLADE_FEATURES, 80, true],
    ['TABLE_EFFETS_HALLUCINOGENES', TABLE_EFFETS_HALLUCINOGENES, 90, false],
    ['TABLE_ARMES_CONSACREES', TABLE_ARMES_CONSACREES, 133, false],
    ['TABLE_DEFAUTS_DAEMONBLADE', TABLE_DEFAUTS_DAEMONBLADE, 134, false]
  ];
  const idsEtats = ETATS.map(e => e.id);
  for (const [nom, table, page, avecQuirk] of tables) {
    assert.ok(table.length > 0, `${nom} : non vide`);
    const triee = [...table].sort((a, b) => a.min - b.min);
    assert.equal(triee[0].min, 1, `${nom} : première plage à 1`);
    assert.equal(triee[triee.length - 1].max, 100, `${nom} : dernière plage à 100`);
    for (let i = 0; i < triee.length; i++) {
      const e = triee[i];
      assert.ok(Number.isInteger(e.min) && Number.isInteger(e.max) && e.min <= e.max, `${nom} : plage valide ${e.min}-${e.max}`);
      if (i > 0) assert.equal(e.min, triee[i - 1].max + 1, `${nom} : pas de trou ni chevauchement entre ${triee[i - 1].max} et ${e.min}`);
      assert.equal(typeof e.nom, 'string', `${nom} : nom`);
      assert.ok(e.nom.length > 0 && !/[A-Z]{3,}/.test(e.nom), `${nom} : nom français attendu`);
      assert.equal(typeof e.nomEn, 'string', `${nom} : nomEn`);
      assert.ok(e.nomEn.length > 0, `${nom} : nomEn`);
      assert.equal(typeof e.effet, 'string', `${nom} : effet`);
      assert.ok(e.effet.length >= 20, `${nom} : effet (paraphrase)`);
      assert.equal(e.source, `Inquisition Joueur p. ${page}`, `${nom} : source p. ${page}`);
      if (avecQuirk) assert.equal(typeof e.quirk, 'string', `${nom} : quirk (colonne Quirks p. 80)`);
    }
    // Couverture complète de 1..100.
    const couverts = new Set();
    for (const e of table) for (let n = e.min; n <= e.max; n++) couverts.add(n);
    assert.equal(couverts.size, 100, `${nom} : couvre 1..100 sans trou`);
  }
  // Atouts p. 80 : 10 plages de 10 ; effets hallucinogènes p. 90 : etats valides de regles.js.
  assert.deepEqual(TABLE_DAEMONBLADE_FEATURES.map(e => [e.min, e.max]), [[1, 10], [11, 20], [21, 30], [31, 40], [41, 50], [51, 60], [61, 70], [71, 80], [81, 90], [91, 100]], 'atouts p. 80 : plages imprimées');
  assert.deepEqual(TABLE_EFFETS_HALLUCINOGENES.map(e => [e.min, e.max]), [[1, 10], [11, 20], [21, 30], [31, 40], [41, 50], [51, 60], [61, 70], [71, 80], [81, 90], [91, 100]], 'effets p. 90 : plages imprimées');
  assert.deepEqual(TABLE_ARMES_CONSACREES.map(e => [e.min, e.max]), [[1, 20], [21, 40], [41, 60], [61, 80], [81, 100]], 'armes consacrées p. 133 : plages imprimées');
  assert.deepEqual(TABLE_DEFAUTS_DAEMONBLADE.map(e => [e.min, e.max]), [[1, 20], [21, 40], [41, 60], [61, 80], [81, 100]], 'défauts p. 134 : plages imprimées');
  for (const e of TABLE_EFFETS_HALLUCINOGENES) {
    assert.ok(Array.isArray(e.etats), `hallucinogènes ${e.min}-${e.max} : etats est un tableau`);
    for (const et of e.etats) assert.ok(idsEtats.includes(et.id), `hallucinogènes ${e.min}-${e.max} : etat ${et.id} connu de regles.js`);
  }
});

test('module pur : 0 import externe et gel profond des cinq exportations', () => {
  const srcModule = readFileSync(join(racine, 'imperium/donnees/armes-inquisition.js'), 'utf8');
  assert.ok(!/^\s*import\s/m.test(srcModule), 'aucun import autorisé dans ce module de données');
  assert.ok(!/^\s*export\s+default/m.test(srcModule), 'pas d’export default attendu');
  const gelProfondeur = (o, chemin) => {
    assert.ok(Object.isFrozen(o), `gelé : ${chemin}`);
    for (const [k, v] of Object.entries(o)) {
      if (v !== null && typeof v === 'object') gelProfondeur(v, `${chemin}.${k}`);
    }
  };
  gelProfondeur(ARMES_INQUISITION, 'ARMES_INQUISITION');
  for (const id of Object.keys(ARMES_INQUISITION)) gelProfondeur(ARMES_INQUISITION[id].traits, `ARMES_INQUISITION.${id}.traits`);
  gelProfondeur(MUNITIONS_INQUISITION, 'MUNITIONS_INQUISITION');
  for (const m of MUNITIONS_INQUISITION) gelProfondeur(m.traits, `MUNITIONS_INQUISITION.${m.id}.traits`);
  gelProfondeur(TABLE_DAEMONBLADE_FEATURES, 'TABLE_DAEMONBLADE_FEATURES');
  gelProfondeur(TABLE_EFFETS_HALLUCINOGENES, 'TABLE_EFFETS_HALLUCINOGENES');
  for (const e of TABLE_EFFETS_HALLUCINOGENES) gelProfondeur(e.etats, `TABLE_EFFETS_HALLUCINOGENES[${e.min}].etats`);
  gelProfondeur(TABLE_ARMES_CONSACREES, 'TABLE_ARMES_CONSACREES');
  gelProfondeur(TABLE_DEFAUTS_DAEMONBLADE, 'TABLE_DEFAUTS_DAEMONBLADE');
});

test('disponibilités : les 8 armes imprimées « Rare » au livre passent en « Très rare » (Scarce = Rare, Rare = Très rare)', () => {
  // Vocabulaire du dépôt (armes-core.js ; core.raw.txt p. 128 : Chainsword Scarce = 'Rare', Chainaxe Rare = 'Très rare') :
  // le « Rare » imprimé dans l'IPG (p. 81, 86, 87) se traduit donc par 'Très rare'.
  const attendues = ['glaive-de-duel', 'baton-null', 'pieu-de-pouvoir', 'arbalete-a-main', 'arbalete-a-pieux', 'incinerateur', 'fusil-arbites', 'pistolet-a-pompe'];
  for (const id of attendues) assert.equal(ARMES_INQUISITION[id].disponibilite, 'Très rare', `${id} : Rare imprimé au livre = 'Très rare'`);
  // Aucune arme de l'armurerie IPG n'est en 'Rare' : ce rang est réservé au Scarce du livre, absent des tableaux p. 81, 86, 87, 91.
  for (const id of Object.keys(ARMES_INQUISITION)) assert.notEqual(ARMES_INQUISITION[id].disponibilite, 'Rare', `${id} : 'Rare' réservé au Scarce du livre`);
});

test('règle des armes Corrompues p. 80 : bonus de Corruption jusqu’au BFM et +2 Corruption par point de Destin dépensé ou brûlé', () => {
  for (const id of ['lame-daemoniaque', 'lame-corrompue']) {
    const r = ARMES_INQUISITION[id].resume;
    assert.match(r, /arme Corrompue/, `${id} : règle des armes Corrompues nommée (p. 80)`);
    assert.match(r, /Corruption du porteur jusqu'à son bonus de Force Mentale \(BFM\)/, `${id} : bonus de dégâts = Corruption jusqu'au BFM (p. 80)`);
    assert.match(r, /2 points de Corruption à chaque point de Destin dépensé ou brûlé/, `${id} : point de Destin dépensé ou brûlé (p. 80)`);
  }
});

test('grenades hallucinogène et psychotroke : test pour toute créature commençant son tour dans la zone ou y entrant (p. 89-90)', () => {
  for (const id of ['grenade-hallucinogene', 'grenade-psychotroke']) {
    assert.match(ARMES_INQUISITION[id].resume, /commence son tour dans la zone ou y entre pendant son tour/, `${id} : déclencheur de zone (p. 89-90)`);
  }
  assert.match(ARMES_INQUISITION['grenade-hallucinogene'].resume, /test d'Endurance \(Poison\) Difficile \(-10\)/, 'hallucinogène : Fortitude (Poison) = Endurance (Poison) (p. 89)');
});

test('règles de combat relevées dans les resume (p. 78, 82, 85)', () => {
  assert.match(ARMES_INQUISITION['marteau-nemesis-deux-mains'].resume, /aucun dé bonus à leur armure/, 'nemesis 2M : les démons ne bénéficient d’aucun dé bonus à leur armure (p. 78)');
  assert.match(ARMES_INQUISITION['psycannon'].resume, /bonus normaux des munitions psybolt/, 'psycannon : s’ajoute aux bonus normaux des munitions psybolt (p. 82)');
  assert.match(ARMES_INQUISITION['psycannon'].resume, /dégâts infligés doublés après réductions contre les démons et les psykers/, 'psycannon : dégâts psybolt doublés après réductions (p. 88)');
  assert.match(ARMES_INQUISITION['pistolet-a-pompe'].resume, /accepte toute munition à projectiles solides ou de fusil à pompe/, 'pistolet à pompe : toute munition solide ou de fusil à pompe (p. 85)');
  assert.match(ARMES_INQUISITION['armes-digitales'].resume, /reprend les dégâts .* et tous les autres traits/, 'armes digitales : reprend dégâts et tous les autres traits du pistolet imité (p. 85)');
});

test('armes consacrées p. 133 : Pénétrant (+2) et Déchirant (+2), bonus additifs et non valeurs fixes', () => {
  const implacable = TABLE_ARMES_CONSACREES.find(e => e.nom === 'Implacable');
  const castigateur = TABLE_ARMES_CONSACREES.find(e => e.nom === 'Castigateur');
  assert.match(implacable.effet, /Pénétrant \(\+2\)/, 'Implacable 01-20 : Penetrating (+2) additif (p. 133)');
  assert.doesNotMatch(implacable.effet, /Pénétrant \(2\)/, 'Implacable : pas la valeur fixe (2)');
  assert.match(castigateur.effet, /Déchirant \(\+2\)/, 'Castigateur 41-60 : Rend (+2) additif (p. 133)');
  assert.doesNotMatch(castigateur.effet, /\(2\) contre les démons/, 'Castigateur : pas la valeur fixe (2)');
});

test('détails secondaires des fiches : bâton null, mine cérébrale, gravitons (p. 78-79, 83, 89)', () => {
  const baton = ARMES_INQUISITION['baton-null'].resume;
  assert.match(baton, /visant la zone du porteur, un individu dans cette zone/, 'bâton null : Manifestation visant la zone ou un individu dedans (p. 78)');
  assert.match(baton, /créature à Seuil Warp, Déchirant \(X\)/, 'bâton null : Déchirant (X) contre une créature à Seuil Warp (p. 79)');
  const mine = ARMES_INQUISITION['mine-cerebrale-empyrienne'].resume;
  assert.match(mine, /déclenchement automatique quand un ennemi entre dans la zone/, 'mine : déclenchement auto à l’entrée en zone (p. 89)');
  assert.match(mine, /après une Lutte \(Entravé\)/, 'mine : fixation après Lutte/Entravé (p. 89)');
  for (const id of ['pistolet-graviton', 'fusil-graviton']) {
    assert.match(ARMES_INQUISITION[id].resume, /toute créature qui subit des dégâts/, `${id} : test d’Endurance seulement si la cible subit des dégâts (p. 83)`);
  }
});

test('vocabulaire français : aucun anglicisme ni coquille signalé(e) dans le module', () => {
  const srcModule = readFileSync(join(racine, 'imperium/donnees/armes-inquisition.js'), 'utf8');
  const interdits = [/Volonté/, /Inflict/, /Rend \(/, /wards/, /Combi-weapon/, /Dark Age/, /plasti-crystal/, /armure de puissance/, /test de Résistance/, /Aouts/, /se fourreau/, /charrenée/, /miasme teintée/, /À la dégaine/];
  for (const re of interdits) assert.ok(!re.test(srcModule), `terme à corriger encore présent : ${re}`);
});
