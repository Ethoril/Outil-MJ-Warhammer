// Imperium Maledictum : catalogue d'armurerie Core Book (lot I16) — armes de mêlée p. 128,
// armes à distance p. 132-133, grenades et explosifs p. 136, munitions spéciales p. 133
// (texte p. 134) et modifications d'armes p. 137 (texte p. 137-138). Rien n'est inventé :
// chaque valeur de contrôle ci-dessous a été relevée à la main sur la page citée
// (page PDF = page imprimée, décalage 0).
import { test } from 'node:test';
import { strict as assert } from 'node:assert';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { ARMES_CORE, MUNITIONS_CORE, MODIFICATIONS_ARMES_CORE } from '../../../imperium/donnees/armes-core.js';
import { ARMES_DEPART } from '../../../imperium/donnees-depart.js';
import { normaliserArme, validerArme } from '../../../imperium/profils.js';
import { PORTEES } from '../../../imperium/regles.js';

const racine = join(dirname(fileURLToPath(import.meta.url)), '../../..');

/**
 * Relevé du livre pour chaque arme : [id, page, nomEn, specialisation, degatsBase,
 * ajouteBF, portee, chargeur, encombrement, cout, disponibilite, traits].
 * `type` se déduit de la page : p. 128 = 'melee', sinon 'tir'. traits : [[id] | [id, valeur]].
 * Disponibilité : traduction du livre — Common 'Commune', Scarce 'Rare', Rare 'Très rare',
 * Exotic 'Exotique' ; « — » = null. Dégâts « — » (lanceurs, grenades à effet) = 0.
 */
const LIVRE = [
  // --- Mêlée (p. 128) ---
  ['hache-a-chaine', 128, 'Chainaxe', 'Mêlée (Une main)', 3, true, 'immediate', null, 1, 600, 'Très rare', [['loud'], ['rend', 3]]],
  ['epee-tronconneuse', 128, 'Chainsword', 'Mêlée (Une main)', 3, true, 'immediate', null, 1, 500, 'Rare', [['loud'], ['rend', 2]]],
  ['eviscerateur', 128, 'Eviscerator', 'Mêlée (Deux mains)', 5, true, 'immediate', null, 3, 800, 'Très rare', [['heavy', 4], ['loud'], ['rend', 4], ['two-handed']]],
  ['baton-de-force', 128, 'Force Staff', 'Mêlée (Deux mains)', 1, true, 'immediate', null, 2, 7000, 'Exotique', [['defensive'], ['two-handed']]],
  ['epee-de-force', 128, 'Force Sword', 'Mêlée (Une main)', 2, true, 'immediate', null, 1, 8000, 'Exotique', []],
  ['hache', 128, 'Axe', 'Mêlée (Une main)', 2, true, 'immediate', null, 1, 80, 'Commune', [['rend', 1]]],
  ['gantelets-de-laiton', 128, 'Brass Knuckles', 'Mêlée (Mains nues)', 0, true, 'immediate', null, 0, 30, 'Commune', [['subtle']]],
  ['fleau', 128, 'Flail', 'Mêlée (Deux mains)', 3, true, 'immediate', null, 2, 200, 'Commune', [['heavy', 3], ['two-handed']]],
  ['arme-lourde', 128, 'Great Weapon', 'Mêlée (Deux mains)', 4, true, 'immediate', null, 2, 300, 'Rare', [['heavy', 4], ['two-handed']]],
  ['marteau', 128, 'Hammer', 'Mêlée (Une main)', 2, true, 'immediate', null, 1, 25, 'Commune', []],
  ['arme-improvisee-une-main', 128, 'Improvised (One-handed)', 'Mêlée (Une main)', 1, true, 'immediate', null, 1, null, null, [['ineffective']]],
  ['arme-improvisee-deux-mains', 128, 'Improvised (Two-handed)', 'Mêlée (Deux mains)', 2, true, 'immediate', null, 3, null, null, [['ineffective'], ['two-handed']]],
  ['couteau', 128, 'Knife', 'Mêlée (Une main)', 0, true, 'immediate', null, 0, 50, 'Commune', [['subtle'], ['thrown', 'courte']]],
  ['baton', 128, 'Staff', 'Mêlée (Deux mains)', 1, true, 'immediate', null, 2, 25, 'Commune', [['defensive'], ['two-handed']]],
  ['epee', 128, 'Sword', 'Mêlée (Une main)', 2, true, 'immediate', null, 1, 150, 'Commune', []],
  ['mains-nues', 128, 'Unarmed', 'Mêlée (Mains nues)', 0, true, 'immediate', null, 0, null, null, [['ineffective']]],
  ['fouet', 128, 'Whip', 'Mêlée (Une main)', 0, true, 'immediate', null, 1, 60, 'Rare', [['loud'], ['reach']]],
  ['flail-electrique', 128, 'Electro-Flail', 'Mêlée (Une main)', 0, true, 'immediate', null, 1, 500, 'Rare', [['loud'], ['reach'], ['inflict', 'sonne']]],
  ['electro-matraque', 128, 'Shock Maul', 'Mêlée (Une main)', 2, true, 'immediate', null, 1, 250, 'Rare', [['loud'], ['inflict', 'sonne']]],
  ['hache-de-pouvoir', 128, 'Power Axe', 'Mêlée (Deux mains)', 6, true, 'immediate', null, 2, 3400, 'Très rare', [['heavy', 4], ['penetrating', 6], ['two-handed']]],
  ['poing-de-pouvoir', 128, 'Power Fist', 'Mêlée (Mains nues)', 6, true, 'immediate', null, 2, 4000, 'Très rare', [['heavy', 4], ['penetrating', 6]]],
  ['couteau-de-pouvoir', 128, 'Power Knife', 'Mêlée (Une main)', 2, true, 'immediate', null, 1, 2000, 'Très rare', [['penetrating', 2], ['subtle'], ['thrown', 'courte']]],
  ['masse-de-pouvoir', 128, 'Power Maul', 'Mêlée (Une main)', 5, true, 'immediate', null, 1, 3000, 'Très rare', [['penetrating', 2]]],
  ['epee-energetique', 128, 'Power Sword', 'Mêlée (Une main)', 4, true, 'immediate', null, 1, 3000, 'Très rare', [['penetrating', 4]]],
  // --- Tir, bolter et flammes (p. 132) ---
  ['pistolet-bolter', 132, 'Bolt Pistol', 'Tir (Pistolet)', 8, false, 'moyenne', 2, 2, 4000, 'Très rare', [['burst'], ['close'], ['loud'], ['penetrating', 4], ['spread']]],
  ['bolter', 132, 'Boltgun', 'Tir (Arme longue)', 8, false, 'longue', 4, 3, 5000, 'Très rare', [['loud'], ['penetrating', 4], ['rapid-fire', 2], ['spread'], ['two-handed']]],
  ['bolter-lourd', 132, 'Heavy Bolter', 'Tir (Artillerie)', 10, false, 'longue', 6, 4, 9000, 'Très rare', [['heavy', 4], ['penetrating', 5], ['loud'], ['rapid-fire', 3], ['spread'], ['two-handed']]],
  ['flamme-a-main', 132, 'Hand Flamer', 'Tir (Pistolet)', 7, false, 'courte', 2, 1, 500, 'Très rare', [['close'], ['flamer'], ['inflict', 'enflamme'], ['loud']]],
  ['lance-flammes', 132, 'Flamer', 'Tir (Arme longue)', 8, false, 'moyenne', 4, 2, 1000, 'Rare', [['flamer'], ['inflict', 'enflamme'], ['loud'], ['two-handed']]],
  // --- Tir, armes las (p. 132) ---
  ['pistolet-laser', 132, 'Laspistol', 'Tir (Pistolet)', 5, false, 'moyenne', 4, 0, 400, 'Commune', [['burst'], ['close'], ['loud'], ['reliable']]],
  ['fusil-laser', 132, 'Lasgun', 'Tir (Arme longue)', 6, false, 'longue', 8, 2, 600, 'Commune', [['burst'], ['loud'], ['reliable'], ['two-handed']]],
  ['carabine-laser', 132, 'Las Carbine', 'Tir (Arme longue)', 5, false, 'moyenne', 6, 1, 800, 'Commune', [['loud'], ['rapid-fire', 2], ['reliable'], ['two-handed']]],
  ['las-long', 132, 'Long Las', 'Tir (Arme longue)', 6, false, 'extreme', 4, 2, 1000, 'Rare', [['burst'], ['loud'], ['penetrating', 1], ['reliable'], ['two-handed']]],
  ['pistolet-laser-hot-shot', 132, 'Hot-Shot Laspistol', 'Tir (Pistolet)', 8, false, 'moyenne', 2, 1, 900, 'Très rare', [['burst'], ['close'], ['loud'], ['penetrating', 2]]],
  ['fusil-laser-hot-shot', 132, 'Hot-Shot Lasgun', 'Tir (Arme longue)', 8, false, 'longue', 4, 3, 1000, 'Très rare', [['burst'], ['loud'], ['penetrating', 2], ['two-handed']]],
  ['canon-laser', 132, 'Lascannon', 'Tir (Artillerie)', 18, false, 'extreme', 5, 4, 8000, 'Très rare', [['heavy', 4], ['loud'], ['penetrating', 10], ['two-handed']]],
  // --- Tir, lanceurs (p. 132) ; dégâts « — » = 0, effets des munitions p. 136 ---
  ['lance-grenades', 132, 'Grenade Launcher', 'Tir (Artillerie)', 0, false, 'longue', 6, 2, 1000, 'Très rare', [['loud'], ['two-handed']]],
  ['lance-missiles', 132, 'Portable Missile Launcher', 'Tir (Artillerie)', 0, false, 'extreme', 1, 3, 2000, 'Très rare', [['heavy', 4], ['loud'], ['two-handed']]],
  // --- Tir, melta et plasma (p. 133) ---
  ['pistolet-inferno', 133, 'Inferno Pistol', 'Tir (Pistolet)', 16, false, 'courte', 3, 1, 8000, 'Exotique', [['close'], ['loud'], ['rend', 5]]],
  ['fusil-melta', 133, 'Meltagun', 'Tir (Arme longue)', 16, false, 'moyenne', 5, 2, 9000, 'Très rare', [['loud'], ['rend', 5], ['two-handed']]],
  ['pistolet-plasma', 133, 'Plasma Pistol', 'Tir (Pistolet)', 10, false, 'moyenne', 6, 1, 7000, 'Très rare', [['close'], ['loud'], ['penetrating', 6], ['supercharge', 4], ['unstable']]],
  ['fusil-plasma', 133, 'Plasma Gun', 'Tir (Arme longue)', 10, false, 'longue', 12, 2, 8000, 'Très rare', [['loud'], ['penetrating', 6], ['supercharge', 4], ['two-handed'], ['unstable']]],
  // --- Tir, projectiles solides (p. 133) ---
  ['pistolet-automatique', 133, 'Autopistol', 'Tir (Pistolet)', 5, false, 'moyenne', 3, 0, 400, 'Commune', [['close'], ['loud'], ['rapid-fire', 3]]],
  ['fusil-automatique', 133, 'Autogun', 'Tir (Arme longue)', 6, false, 'longue', 5, 2, 600, 'Commune', [['loud'], ['rapid-fire', 3], ['two-handed']]],
  ['canon-a-main', 133, 'Hand Cannon', 'Tir (Pistolet)', 8, false, 'moyenne', 4, 1, 550, 'Rare', [['close'], ['heavy', 4], ['loud'], ['penetrating', 2]]],
  ['mitrailleuse-lourde', 133, 'Heavy Stubber', 'Tir (Artillerie)', 8, false, 'extreme', 8, 3, 2000, 'Rare', [['heavy', 4], ['loud'], ['penetrating', 3], ['two-handed'], ['rapid-fire', 4]]],
  ['fusil-de-combat', 133, 'Shotgun (Combat)', 'Tir (Arme longue)', 6, false, 'moyenne', 12, 2, 600, 'Rare', [['inflict', 'a-terre'], ['loud'], ['spread'], ['two-handed']]],
  ['fusil-a-pompe', 133, 'Shotgun (Pump Action)', 'Tir (Arme longue)', 6, false, 'moyenne', 8, 1, 400, 'Commune', [['inflict', 'a-terre'], ['loud'], ['spread'], ['two-handed']]],
  ['fusil-de-sniper', 133, 'Sniper Rifle', 'Tir (Arme longue)', 8, false, 'extreme', 6, 2, 1000, 'Rare', [['loud'], ['two-handed']]],
  ['pistolet-automatique-lourd', 133, 'Stub Pistol', 'Tir (Pistolet)', 6, false, 'moyenne', 2, 0, 250, 'Commune', [['burst'], ['close'], ['loud']]],
  ['revolver-automatique', 133, 'Stub Revolver', 'Tir (Pistolet)', 6, false, 'moyenne', 6, 0, 200, 'Commune', [['close'], ['loud'], ['reliable']]],
  // --- Tir, armes spécialisées (p. 133) ---
  ['pistolet-a-aiguilles', 133, 'Needle Pistol', 'Tir (Pistolet)', 1, false, 'moyenne', 4, 1, 1500, 'Exotique', [['close'], ['inflict', 'empoisonne'], ['penetrating', 6], ['subtle']]],
  ['fusil-a-aiguilles', 133, 'Needle Rifle', 'Tir (Arme longue)', 1, false, 'longue', 6, 2, 1700, 'Exotique', [['inflict', 'empoisonne'], ['penetrating', 6], ['subtle'], ['two-handed']]],
  ['pistolet-a-toile', 133, 'Web Pistol', 'Tir (Pistolet)', 0, false, 'courte', 3, 1, 1300, 'Très rare', [['close'], ['inflict', 'entrave']]],
  ['toilleur', 133, 'Webber', 'Tir (Arme longue)', 0, false, 'moyenne', 6, 2, 1500, 'Très rare', [['inflict', 'entrave'], ['two-handed']]],
  // --- Grenades et explosifs (p. 136) ; dégâts « — » = 0 ---
  ['charge-explosive', 136, 'Blasting Charge', 'Tir (Lancer)', 10, false, 'moyenne', null, 0, 40, 'Commune', [['loud'], ['spread'], ['thrown', 'moyenne'], ['unstable']]],
  ['grenade-suffocante', 136, 'Choke Grenade', 'Tir (Lancer)', 0, false, 'moyenne', null, 0, 40, 'Rare', [['inflict', 'sonne'], ['thrown', 'moyenne'], ['unstable']]],
  ['charge-demolition', 136, 'Demolition Charge', 'Tech (Ingénierie)', 16, false, 'immediate', null, 2, 50, 'Commune', [['loud'], ['spread'], ['unstable']]],
  ['bombe-incendiaire', 136, 'Fire Bomb', 'Tir (Lancer)', 0, false, 'moyenne', null, 1, 10, 'Commune', [['blast'], ['loud'], ['inflict', 'enflamme'], ['thrown', 'moyenne'], ['unstable']]],
  ['grenade-fragmentation', 136, 'Frag Grenade', 'Tir (Lancer)', 6, false, 'moyenne', null, 0, 50, 'Commune', [['blast'], ['loud'], ['thrown', 'moyenne'], ['unstable']]],
  ['missile-frag', 136, 'Frag Missile', 'Tir (Artillerie)', 8, false, 'extreme', null, 1, 200, 'Rare', [['blast'], ['loud'], ['unstable']]],
  ['grenade-krak', 136, 'Krak Grenade', 'Tir (Lancer)', 12, false, 'moyenne', null, 0, 60, 'Rare', [['loud'], ['penetrating', 4], ['spread'], ['thrown', 'moyenne'], ['unstable']]],
  ['missile-krak', 136, 'Krak Missile', 'Tir (Artillerie)', 16, false, 'extreme', null, 1, 400, 'Rare', [['loud'], ['penetrating', 6], ['spread'], ['unstable']]],
  ['bombe-melta', 136, 'Melta Bomb', 'Tech (Ingénierie)', 16, false, 'immediate', null, 2, 1000, 'Exotique', [['rend', 12], ['unstable']]],
  ['grenade-photonique', 136, 'Photon Flash Grenade', 'Tir (Lancer)', 0, false, 'moyenne', null, 0, 200, 'Très rare', [['blast'], ['loud'], ['inflict', 'aveugle'], ['thrown', 'moyenne'], ['unstable']]],
  ['grenade-fumigene', 136, 'Smoke Grenade', 'Tir (Lancer)', 0, false, 'moyenne', null, 0, 30, 'Commune', [['blast'], ['thrown', 'moyenne'], ['unstable']]],
  ['grenade-a-toile', 136, 'Web Grenade', 'Tir (Lancer)', 0, false, 'moyenne', null, 0, 150, 'Très rare', [['loud'], ['blast'], ['inflict', 'entrave'], ['thrown', 'moyenne'], ['unstable']]]
];

/** Relevé des munitions spéciales (tableau p. 133) : [id, nomEn, degatsMod, multiplicateurCout, disponibilite, traits]. */
const LIVRE_MUNITIONS = [
  ['munitions-saignantes', 'Bleeder Rounds', 0, 2, 'Très rare', [['inflict', 'hemorragique']]],
  ['munitions-executeur', 'Executioner Rounds', 0, 2, 'Très rare', [['range', 'extreme']]],
  ['charge-las-hot-shot', 'Hot-Shot Las Pack', 2, 3, 'Rare', [['penetrating', 2]]],
  ['obus-inferno', 'Inferno Shells', 0, 2, 'Très rare', [['inflict', 'enflamme']]],
  ['balles-man-stopper', 'Man-Stopper Bullets', 0, 3, 'Rare', [['penetrating', 3]]],
  ['munitions-tox', 'Tox Rounds', 0, 3, 'Rare', [['inflict', 'empoisonne']]]
];

/** Relevé des modifications d'armes (tableau p. 137) : [id, nomEn, categorie, cout, disponibilite]. */
const LIVRE_MODS = [
  ['cartouche-exterminateur', 'Exterminator Cartridge', 'attache de combat', 100, 'Commune'],
  ['attache-melee', 'Melee Attachment', 'attache de combat', 50, 'Rare'],
  ['mono-lame', 'Mono-edge', 'attache de combat', 250, 'Très rare'],
  ['viseur-laser', 'Laser Sight', 'viseur', 50, 'Rare'],
  ['omnispex', 'Omnispex', 'viseur', 200, 'Très rare'],
  ['omniscope', 'Omniscope', 'viseur', 50, 'Commune'],
  ['reserve-munitions', 'Backpack Ammo Supply', 'attache de support', null, null],
  ['bipied', 'Bipod', 'attache de support', 30, 'Commune'],
  ['selecteur-de-tir', 'Fire Selector', 'attache de support', 140, 'Très rare'],
  ['silencieux', 'Silencer', 'attache de support', 400, 'Commune']
];

const enTuples = traits => traits.map(tr => (tr.valeur === undefined ? [tr.id] : [tr.id, tr.valeur]));
const pageDe = source => Number(source.match(/p\. (\d+)/)[1]);

test('exhaustivité : les 3 tableaux d’armes (24 + 31 + 12), 6 munitions et 10 modifications du livre sont tous présents, dans l’ordre', () => {
  const ids = Object.keys(ARMES_CORE);
  assert.deepEqual(ids, LIVRE.map(l => l[0]));
  assert.equal(ids.length, 67, '67 armes : 24 mêlée p. 128 + 31 tir p. 132-133 + 12 grenades p. 136');
  const parPage = { 128: 24, 132: 14, 133: 17, 136: 12 };
  for (const [page, attendu] of Object.entries(parPage)) {
    assert.equal(ids.filter(id => pageDe(ARMES_CORE[id].source) === Number(page)).length, attendu, `armes p. ${page}`);
  }
  assert.deepEqual(MUNITIONS_CORE.map(m => m.id), LIVRE_MUNITIONS.map(l => l[0]));
  assert.equal(MUNITIONS_CORE.length, 6, '6 munitions spéciales (tableau p. 133)');
  assert.deepEqual(MODIFICATIONS_ARMES_CORE.map(m => m.id), LIVRE_MODS.map(l => l[0]));
  assert.equal(MODIFICATIONS_ARMES_CORE.length, 10, '10 modifications (tableau p. 137)');
});

test('unicité des id, des noms et des noms anglais', () => {
  const ids = Object.keys(ARMES_CORE);
  assert.equal(new Set(ids).size, ids.length, 'id d’arme en double');
  const noms = ids.map(id => ARMES_CORE[id].nom);
  assert.equal(new Set(noms).size, noms.length, 'nom en double');
  const nomsEn = ids.map(id => ARMES_CORE[id].nomEn);
  assert.equal(new Set(nomsEn).size, nomsEn.length, 'nomEn en double');
  for (const id of ids) assert.match(id, /^[a-z0-9-]+$/, `slug sans accents attendu : ${id}`);
  assert.equal(new Set(MUNITIONS_CORE.map(m => m.id)).size, MUNITIONS_CORE.length, 'id de munition en double');
  assert.equal(new Set(MODIFICATIONS_ARMES_CORE.map(m => m.id)).size, MODIFICATIONS_ARMES_CORE.length, 'id de modification en double');
});

test('validité moteur : chaque arme passe normaliserArme + validerArme sans aucune erreur', () => {
  for (const id of Object.keys(ARMES_CORE)) {
    const arme = ARMES_CORE[id];
    const normalisee = normaliserArme(arme);
    assert.deepEqual(validerArme(normalisee), [], `${id} : erreurs de validation`);
    assert.ok(PORTEES.includes(normalisee.portee), `${id} : portée connue de regles.js`);
  }
});

test('chaque arme correspond au relevé page par page du livre (p. 128, 132-133, 136)', () => {
  for (const [id, page, nomEn, specialisation, degatsBase, ajouteBF, portee, chargeur, encombrement, cout, disponibilite, traits] of LIVRE) {
    const a = ARMES_CORE[id];
    assert.ok(a, `arme absente du catalogue : ${id} (${nomEn}, p. ${page})`);
    assert.equal(a.nomEn, nomEn, `${id} : nomEn`);
    assert.equal(a.type, page === 128 ? 'melee' : 'tir', `${id} : type`);
    assert.equal(a.specialisation, specialisation, `${id} : specialisation`);
    assert.equal(a.degatsBase, degatsBase, `${id} : degatsBase`);
    assert.equal(a.ajouteBF, ajouteBF, `${id} : ajouteBF`);
    assert.equal(a.portee, portee, `${id} : portee`);
    assert.equal(a.chargeur, chargeur, `${id} : chargeur`);
    assert.equal(a.encombrement, encombrement, `${id} : encombrement`);
    assert.equal(a.cout, cout, `${id} : cout`);
    assert.equal(a.disponibilite, disponibilite, `${id} : disponibilite`);
    assert.deepEqual(enTuples(a.traits), traits, `${id} : traits`);
    assert.equal(a.source, `Livre de base p. ${page}`, `${id} : source`);
  }
});

test('cohérences transverses : mêlée = portee immediate + bonus de F ; tir = dégâts fixes sans bonus de F', () => {
  for (const id of Object.keys(ARMES_CORE)) {
    const a = ARMES_CORE[id];
    if (a.type === 'melee') {
      assert.equal(a.portee, 'immediate', `${id} : mêlée au contact`);
      assert.equal(a.ajouteBF, true, `${id} : la mêlée ajoute le bonus de F (p. 128)`);
      assert.equal(a.chargeur, null, `${id} : pas de chargeur en mêlée`);
    } else {
      assert.equal(a.ajouteBF, false, `${id} : le tir n'ajoute pas le bonus de F (p. 132-133, 136)`);
    }
    assert.ok(Number.isInteger(a.degatsBase) && a.degatsBase >= 0, `${id} : degatsBase entier >= 0`);
    assert.ok(a.chargeur === null || (Number.isInteger(a.chargeur) && a.chargeur >= 1), `${id} : chargeur`);
    for (const tr of a.traits) assert.match(tr.id, /^[a-z-]+$/, `${id} : id de trait en slug`);
  }
  // Toutes les explosives ont le trait Unstable (p. 134).
  for (const id of Object.keys(ARMES_CORE).filter(id => pageDe(ARMES_CORE[id].source) === 136)) {
    assert.ok(ARMES_CORE[id].traits.some(tr => tr.id === 'unstable'), `${id} : explosif Unstable (p. 134)`);
  }
});

test('munitions spéciales : relevé du tableau p. 133 et schéma complet', () => {
  for (const [id, nomEn, degatsMod, multiplicateurCout, disponibilite, traits] of LIVRE_MUNITIONS) {
    const m = MUNITIONS_CORE.find(x => x.id === id);
    assert.ok(m, `munition absente : ${id} (${nomEn})`);
    assert.equal(m.nomEn, nomEn, `${id} : nomEn`);
    assert.equal(m.degatsMod, degatsMod, `${id} : degatsMod (colonne Dam du livre)`);
    assert.equal(m.multiplicateurCout, multiplicateurCout, `${id} : multiplicateurCout (colonne Cost xN)`);
    assert.equal(m.disponibilite, disponibilite, `${id} : disponibilite`);
    assert.deepEqual(enTuples(m.traits), traits, `${id} : traits`);
    assert.equal(m.source, 'Livre de base p. 133', `${id} : source`);
    assert.equal(typeof m.nom, 'string', `${id} : nom`);
    assert.ok(m.nom.length > 0 && !/[A-Z]{3,}/.test(m.nom), `${id} : nom français attendu`);
    assert.equal(typeof m.utiliseAvec, 'string', `${id} : utiliseAvec`);
    assert.ok(m.utiliseAvec.length > 0, `${id} : utiliseAvec`);
    assert.ok(m.resume.length >= 20, `${id} : resume`);
  }
});

test('modifications d’armes : relevé du tableau p. 137 et schéma complet', () => {
  const categories = ['attache de combat', 'viseur', 'attache de support'];
  for (const [id, nomEn, categorie, cout, disponibilite] of LIVRE_MODS) {
    const m = MODIFICATIONS_ARMES_CORE.find(x => x.id === id);
    assert.ok(m, `modification absente : ${id} (${nomEn})`);
    assert.equal(m.nomEn, nomEn, `${id} : nomEn`);
    assert.ok(categories.includes(m.categorie), `${id} : categorie (p. 137)`);
    assert.equal(m.cout, cout, `${id} : cout`);
    assert.equal(m.disponibilite, disponibilite, `${id} : disponibilite`);
    assert.equal(m.source, 'Livre de base p. 137', `${id} : source`);
    assert.equal(typeof m.nom, 'string', `${id} : nom`);
    assert.ok(m.nom.length > 0 && !/[A-Z]{3,}/.test(m.nom), `${id} : nom français attendu`);
    assert.equal(typeof m.utiliseAvec, 'string', `${id} : utiliseAvec`);
    assert.ok(m.utiliseAvec.length > 0, `${id} : utiliseAvec`);
    assert.ok(m.resume.length >= 20, `${id} : resume`);
  }
  // Répartition p. 137 : 3 combat, 3 viseurs, 4 support.
  assert.equal(MODIFICATIONS_ARMES_CORE.filter(m => m.categorie === 'attache de combat').length, 3);
  assert.equal(MODIFICATIONS_ARMES_CORE.filter(m => m.categorie === 'viseur').length, 3);
  assert.equal(MODIFICATIONS_ARMES_CORE.filter(m => m.categorie === 'attache de support').length, 4);
});

test('compatibilité avec les ids de ARMES_DEPART (donnees-depart.js inchangé)', () => {
  const communs = Object.keys(ARMES_CORE).filter(id => Object.hasOwn(ARMES_DEPART, id));
  assert.ok(communs.length >= 19, 'les armes communes aux deux catalogues sont relues avec les mêmes valeurs');
  for (const id of communs) {
    const a = ARMES_CORE[id];
    const d = ARMES_DEPART[id];
    for (const champ of ['type', 'specialisation', 'degatsBase', 'ajouteBF', 'portee', 'chargeur', 'traits']) {
      assert.deepEqual(a[champ], d[champ], `${id} : champ ${champ} identique à ARMES_DEPART`);
    }
  }
});

test('module pur : 0 import externe et gel des données', () => {
  const src = readFileSync(join(racine, 'imperium/donnees/armes-core.js'), 'utf8');
  assert.ok(!/^\s*import\s/m.test(src), 'aucun import autorisé dans ce module de données');
  assert.ok(!/^\s*export\s+default/m.test(src), 'une seule exportation nommée attendue');
  assert.ok(Object.isFrozen(ARMES_CORE), 'ARMES_CORE doit être gelé');
  for (const id of Object.keys(ARMES_CORE)) assert.ok(Object.isFrozen(ARMES_CORE[id]), `arme gelée : ${id}`);
  assert.ok(Object.isFrozen(MUNITIONS_CORE), 'MUNITIONS_CORE doit être gelé');
  for (const m of MUNITIONS_CORE) assert.ok(Object.isFrozen(m), `munition gelée : ${m.id}`);
  assert.ok(Object.isFrozen(MODIFICATIONS_ARMES_CORE), 'MODIFICATIONS_ARMES_CORE doit être gelé');
  for (const m of MODIFICATIONS_ARMES_CORE) assert.ok(Object.isFrozen(m), `modification gelée : ${m.id}`);
  // Les tableaux et objets `traits` sont gelés aussi.
  for (const id of Object.keys(ARMES_CORE)) {
    assert.ok(Object.isFrozen(ARMES_CORE[id].traits), `tableau traits gelé : ${id}`);
    for (const tr of ARMES_CORE[id].traits) assert.ok(Object.isFrozen(tr), `trait gelé : ${id}/${tr.id}`);
  }
  for (const m of MUNITIONS_CORE) {
    assert.ok(Object.isFrozen(m.traits), `tableau traits gelé : ${m.id}`);
    for (const tr of m.traits) assert.ok(Object.isFrozen(tr), `trait gelé : ${m.id}/${tr.id}`);
  }
});

test('resume en paraphrase française courte, sans recopier le texte anglais du livre', () => {
  // Heuristique : aucun extrait verbatim du livre (mots-outils anglais courants des blocs
  // d'équipement ; « test » est aussi un mot français, exclu de la liste).
  const extraitsInterdits = [/\bthe\b/i, /\band\b/i, /\byou\b/i, /\byour\b/i, /\bwithin\b/i, /\buntil\b/i, /\brange\b/i, /\bdamage\b/i, /\bmagazine\b/i, /\bavailability\b/i, /\bweapon\b/i, /\btarget\b/i, /\battack\b/i, /\bspecialisation\b/i];
  const entrees = [
    ...Object.values(ARMES_CORE).map(a => ({ id: a.id, champs: [a.nom, a.resume] })),
    ...MUNITIONS_CORE.map(m => ({ id: m.id, champs: [m.nom, m.resume, m.utiliseAvec] })),
    ...MODIFICATIONS_ARMES_CORE.map(m => ({ id: m.id, champs: [m.nom, m.resume, m.utiliseAvec] }))
  ];
  for (const e of entrees) {
    for (const champ of e.champs) {
      for (const motif of extraitsInterdits) {
        assert.ok(!motif.test(champ), `${e.id} : reprise probable du texte anglais (${motif}) dans : ${champ}`);
      }
      assert.ok(champ.length <= 400, `${e.id} : texte trop long`);
    }
  }
  for (const id of Object.keys(ARMES_CORE)) {
    assert.ok(ARMES_CORE[id].resume.length >= 20, `${id} : resume trop court`);
  }
});

test('coquilles internes du livre : note visible dans resume, aucune valeur inventée', () => {
  // Carabine laser : « Rapid Fire » sans rang imprimé p. 132 — rang 2 fixé par le MJ (27/12/2026), coquille notée.
  const carabine = ARMES_CORE['carabine-laser'];
  const rf = carabine.traits.find(tr => tr.id === 'rapid-fire');
  assert.ok(rf, 'carabine-laser : trait rapid-fire présent');
  assert.equal(rf.valeur, 2, 'carabine-laser : rang fixé par le MJ (coquille p. 132)');
  assert.match(carabine.resume, /sans rang/, 'carabine-laser : coquille notée dans resume');
  // Épée de force : « — » p. 128 = aucun trait.
  assert.deepEqual(enTuples(ARMES_CORE['epee-de-force'].traits), [], 'epee-de-force : aucun trait (— p. 128)');
  // Bombe melta : texte p. 135 prime sur le tableau p. 136 (Dispersion) — trait retiré, note dans resume.
  const bombe = ARMES_CORE['bombe-melta'];
  assert.ok(!bombe.traits.some(tr => tr.id === 'spread'), 'bombe-melta : Dispersion retiré (texte p. 135 prime)');
  assert.match(bombe.resume, /coquille interne/, 'bombe-melta : écart texte/tableau noté dans resume');
  // Cartouche exterminateur : texte p. 137 (toute arme) prime sur le tableau (Deux mains) — note dans resume.
  const cartouche = MODIFICATIONS_ARMES_CORE.find(m => m.id === 'cartouche-exterminateur');
  assert.match(cartouche.utiliseAvec, /Toute arme/, 'cartouche-exterminateur : texte p. 137 prime (toute arme)');
  assert.match(cartouche.resume, /coquille interne/, 'cartouche-exterminateur : écart texte/tableau noté dans resume');
  assert.match(cartouche.resume, /lance-flammes/, 'cartouche-exterminateur : assimilée au lance-flammes (p. 129, 132), pas au flamme à main');
  // Grenade suffocante : « entre ou commence son tour » (p. 135).
  assert.match(ARMES_CORE['grenade-suffocante'].resume, /commence son tour/, 'grenade-suffocante : entrée ou début de tour noté');
  // Double spécialisation Lancer + Artillerie notée sur les 5 grenades chargeables en lance-grenades (p. 136).
  for (const id of ['grenade-suffocante', 'grenade-fragmentation', 'grenade-krak', 'grenade-photonique', 'grenade-fumigene']) {
    assert.match(ARMES_CORE[id].resume, /lance-grenades/, `${id} : double spécialisation Lancer + Artillerie notée (p. 136)`);
  }
  // Le lance-grenades ne tire pas les missiles (réservés au lance-missiles, p. 134).
  assert.match(ARMES_CORE['lance-grenades'].resume, /réservés au lance-missiles/, 'lance-grenades : missiles exclus (p. 134)');
});

test('source couvre exactement les pages 128, 132, 133, 136 (armes), 133 (munitions), 137 (modifications)', () => {
  const pagesArmes = [...new Set(Object.values(ARMES_CORE).map(a => pageDe(a.source)))].sort((a, b) => a - b);
  assert.deepEqual(pagesArmes, [128, 132, 133, 136]);
  for (const m of MUNITIONS_CORE) assert.equal(pageDe(m.source), 133, `${m.id} : munitions relevées p. 133`);
  for (const m of MODIFICATIONS_ARMES_CORE) assert.equal(pageDe(m.source), 137, `${m.id} : modifications relevées p. 137`);
  for (const a of Object.values(ARMES_CORE)) {
    assert.match(a.source, /^Livre de base p\. (128|13[2367])$/, `${a.id} : source`);
  }
});
