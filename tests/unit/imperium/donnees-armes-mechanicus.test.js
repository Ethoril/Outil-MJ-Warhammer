// Imperium Maledictum : catalogue d'armurerie de l'Adeptus Mechanicus Player's Guide (lot I18) —
// armes de mêlée p. 74 (effets p. 75-77), armes à distance p. 78-79 (effets p. 80-81),
// munitions spéciales p. 82 et grenades p. 83 (effets p. 83-84). Rien n'est inventé :
// chaque valeur de contrôle ci-dessous a été relevée à la main sur la page citée du livre
// (page PDF = page imprimée, décalage 0 ; tableaux lus dans mechanicus-joueur.raw.txt).
import { test } from 'node:test';
import { strict as assert } from 'node:assert';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { ARMES_MECHANICUS, MUNITIONS_MECHANICUS } from '../../../imperium/donnees/armes-mechanicus.js';
import { normaliserArme, validerArme } from '../../../imperium/profils.js';
import { PORTEES } from '../../../imperium/regles.js';

const racine = join(dirname(fileURLToPath(import.meta.url)), '../../..');

/**
 * Relevé du livre pour chaque arme : [id, page, nomEn, type, specialisation, degatsBase,
 * ajouteBF, portee, chargeur, encombrement, cout, coutChargeur, disponibilite, traits].
 * traits : [[id] | [id, valeur]]. Disponibilité : traduction du livre (p. 73) —
 * Common 'Commune', Scarce 'Rare', Rare 'Très rare', Exotic 'Exotique'.
 * Toutes les armes de ces pages portent le trait secrets-of-mars (p. 72, notes p. 74, 79, 83).
 */
const LIVRE = [
  // --- Mêlée (p. 74) ---
  ['masse-d-arc', 74, 'Skitarii Cavalry Arc Maul', 'melee', 'Mêlée (Une main)', 4, true, 'immediate', null, 1, 5000, null, 'Très rare', [['inflict', 'sonne'], ['secrets-of-mars']]],
  ['sabre-de-cavalerie', 74, 'Skitarii Cavalry Sabre', 'melee', 'Mêlée (Une main)', 5, true, 'immediate', null, 1, 3000, null, 'Rare', [['penetrating', 3], ['secrets-of-mars']]],
  ['lance-taser-skitarii', 74, 'Skitarii Taser Lance', 'melee', 'Mêlée (Une main)', 4, true, 'immediate', null, 2, 5000, null, 'Très rare', [['heavy', 3], ['inflict', 'sonne'], ['reach'], ['secrets-of-mars']]],
  ['gantelets-electrostatiques', 74, 'Electrostatic Gauntlets', 'melee', 'Mêlée (Mains nues)', 6, true, 'immediate', null, 2, 4000, null, 'Exotique', [['inflict', 'sonne'], ['reach'], ['secrets-of-mars']]],
  ['baton-sangsue-electrique', 74, 'Electroleech Stave', 'melee', 'Mêlée (Deux mains)', 4, true, 'immediate', null, 3, 4000, null, 'Exotique', [['defensive'], ['inflict', 'sonne'], ['secrets-of-mars']]],
  ['hache-omnissienne', 74, 'Omnissian Axe (One-Handed)', 'melee', 'Mêlée (Une main)', 4, true, 'immediate', null, 1, 4000, null, 'Exotique', [['master-crafted'], ['ornamental'], ['penetrating', 4], ['secrets-of-mars']]],
  ['hache-omnissienne-deux-mains', 74, 'Omnissian Axe (Two-Handed)', 'melee', 'Mêlée (Deux mains)', 6, true, 'immediate', null, 3, 6000, null, 'Exotique', [['heavy', 3], ['master-crafted'], ['ornamental'], ['penetrating', 6], ['two-handed'], ['secrets-of-mars']]],
  ['glaive-omnissien', 74, 'Omnissian Glaive', 'melee', 'Mêlée (Deux mains)', 7, true, 'immediate', null, 3, 6000, null, 'Exotique', [['heavy', 5], ['master-crafted'], ['ornamental'], ['penetrating', 6], ['two-handed'], ['secrets-of-mars']]],
  ['baton-omnissien', 74, 'Omnissian Rod', 'melee', 'Mêlée (Deux mains)', 4, true, 'immediate', null, 3, 10000, null, 'Exotique', [['master-crafted'], ['ornamental'], ['penetrating', 5], ['two-handed'], ['secrets-of-mars']]],
  // --- Bâton omnissien, mode tir (texte p. 76 : « utilisable comme un fusil plasma », Livre de base p. 133) ---
  ['baton-omnissien-tir', 76, 'Omnissian Rod (Ranged Mode)', 'tir', 'Tir (Arme longue)', 10, false, 'longue', 12, 3, null, 550, 'Exotique', [['loud'], ['penetrating', 6], ['supercharge', 4], ['two-handed'], ['unstable'], ['secrets-of-mars']]],
  ['lame-transonique', 74, 'Transonic Blade', 'melee', 'Mêlée (Une main)', 3, true, 'immediate', null, 2, 5000, null, 'Très rare', [['secrets-of-mars']]],
  ['griffe-a-cordes', 74, 'Transonic Chordclaw', 'melee', 'Mêlée (Mains nues)', 3, true, 'immediate', null, 2, 5000, null, 'Très rare', [['secrets-of-mars']]],
  ['rasoir-transonique', 74, 'Transonic Razor', 'melee', 'Mêlée (Une main)', 2, true, 'immediate', null, 1, 4000, null, 'Très rare', [['lightweight'], ['secrets-of-mars']]],
  ['perceuse-de-breche', 74, 'Breacher', 'melee', 'Mêlée (Une main)', 5, true, 'immediate', null, 3, 7000, null, 'Rare', [['heavy', 2], ['loud'], ['rend', 4], ['secrets-of-mars']]],
  ['baton-de-commandement', 74, 'Control Stave', 'melee', 'Mêlée (Une main)', 3, true, 'immediate', null, 1, 2000, null, 'Exotique', [['defensive'], ['inflict', 'sonne'], ['ornamental'], ['secrets-of-mars']]],
  ['serres-de-pteraxii', 74, 'Pteraxii Talons', 'melee', 'Mêlée (Mains nues)', 3, true, 'immediate', null, 1, 2000, null, 'Très rare', [['inflict', 'hemorragique'], ['rend', 4], ['secrets-of-mars']]],
  ['baton-d-office', 74, 'Rod of Office', 'melee', 'Mêlée (Une main)', 2, true, 'immediate', null, 1, 3000, null, 'Exotique', [['defensive'], ['ornamental'], ['secrets-of-mars']]],
  ['bras-serviteur', 74, 'Servo Arm', 'melee', 'Mêlée (Mains nues)', 6, true, 'immediate', null, 2, 4000, null, 'Très rare', [['heavy', 4], ['loud'], ['penetrating'], ['reliable'], ['secrets-of-mars']]],
  ['aiguillon-taser', 74, 'Taser Goad', 'melee', 'Mêlée (Une main)', 2, true, 'immediate', null, 1, 900, null, 'Très rare', [['inflict', 'sonne'], ['loud'], ['defensive'], ['secrets-of-mars']]],
  ['vivisecteur', 74, 'Vivisector', 'melee', 'Mêlée (Mains nues)', 2, true, 'immediate', null, 1, 10000, null, 'Très rare', [['master-crafted'], ['secrets-of-mars']]],
  // --- Tir, armes à arc (p. 78) ---
  ['pistolet-a-arc', 78, 'Arc Pistol', 'tir', 'Tir (Pistolet)', 10, false, 'moyenne', 3, 2, 3000, 300, 'Très rare', [['burst'], ['close'], ['loud'], ['secrets-of-mars']]],
  ['fusil-a-arc', 78, 'Arc Rifle', 'tir', 'Tir (Arme longue)', 12, false, 'longue', 3, 3, 5000, 500, 'Très rare', [['burst'], ['loud'], ['two-handed'], ['secrets-of-mars']]],
  ['fusil-a-arc-lourd', 78, 'Heavy Arc Rifle', 'tir', 'Tir (Artillerie)', 18, false, 'longue', 5, 4, 8000, 800, 'Exotique', [['burst'], ['heavy', 4], ['loud'], ['two-handed'], ['secrets-of-mars']]],
  // --- Tir, armes à fléchettes (p. 78) ---
  ['pistolet-flechettes', 78, 'Flechette Blaster', 'tir', 'Tir (Pistolet)', 6, false, 'moyenne', 6, 1, 2500, 250, 'Rare', [['close'], ['loud'], ['rapid-fire', 3], ['reliable'], ['secrets-of-mars']]],
  ['carabine-flechettes', 78, 'Flechette Carbine', 'tir', 'Tir (Arme longue)', 6, false, 'moyenne', 8, 2, 4500, 450, 'Rare', [['loud'], ['rapid-fire', 4], ['reliable'], ['two-handed'], ['secrets-of-mars']]],
  // --- Tir, armes galvaniques (p. 78) ---
  ['carabine-galvanique', 78, 'Galvanic Carbine', 'tir', 'Tir (Arme longue)', 8, false, 'moyenne', 4, 2, 2000, 200, 'Très rare', [['loud'], ['penetrating', 2], ['two-handed'], ['secrets-of-mars']]],
  ['fusil-galvanique', 78, 'Galvanic Rifle', 'tir', 'Tir (Arme longue)', 8, false, 'longue', 4, 3, 4000, 400, 'Très rare', [['loud'], ['penetrating', 2], ['two-handed'], ['secrets-of-mars']]],
  // --- Tir, armes au phosphore (p. 78) ---
  ['carabine-phosphore', 78, 'Phosphor Blast Carbine', 'tir', 'Tir (Arme longue)', 8, false, 'moyenne', 5, 2, 4500, 450, 'Très rare', [['blast'], ['inflict', 'enflamme'], ['loud'], ['rend', 1], ['two-handed'], ['secrets-of-mars']]],
  ['pistolet-phosphore', 78, 'Phosphor Pistol', 'tir', 'Tir (Pistolet)', 7, false, 'moyenne', 4, 1, 2500, 250, 'Très rare', [['close'], ['inflict', 'enflamme'], ['loud'], ['rend', 1], ['secrets-of-mars']]],
  ['pistolet-serpent-phosphore', 78, 'Phosphor Serpenta', 'tir', 'Tir (Pistolet)', 8, false, 'moyenne', 5, 2, 3500, 350, 'Exotique', [['close'], ['heavy', 3], ['inflict', 'enflamme'], ['loud'], ['rend', 2], ['secrets-of-mars']]],
  ['torche-phosphore', 78, 'Phosphor Torch', 'tir', 'Tir (Arme longue)', 8, false, 'moyenne', 6, 3, 5500, 550, 'Très rare', [['flamer'], ['inflict', 'enflamme'], ['loud'], ['rend', 1], ['two-handed'], ['secrets-of-mars']]],
  // --- Tir, armes au radium (p. 79) ---
  ['carabine-radium', 79, 'Radium Carbine', 'tir', 'Tir (Arme longue)', 8, false, 'moyenne', 6, 2, 5000, 500, 'Très rare', [['inflict', 'empoisonne'], ['loud'], ['two-handed'], ['secrets-of-mars']]],
  ['jezzail-radium', 79, 'Radium Jezzail', 'tir', 'Tir (Artillerie)', 12, false, 'longue', 4, 2, 5000, 500, 'Très rare', [['heavy', 4], ['inflict', 'empoisonne'], ['loud'], ['penetrating', 3], ['two-handed'], ['secrets-of-mars']]],
  ['pistolet-radium', 79, 'Radium Pistol', 'tir', 'Tir (Pistolet)', 10, false, 'courte', 5, 2, 7000, 700, 'Exotique', [['close'], ['inflict', 'empoisonne'], ['loud'], ['secrets-of-mars']]],
  ['serpenta-radium', 79, 'Radium Serpenta', 'tir', 'Tir (Pistolet)', 10, false, 'moyenne', 6, 3, 9000, 900, 'Exotique', [['close'], ['heavy', 3], ['inflict', 'empoisonne'], ['loud'], ['secrets-of-mars']]],
  // --- Tir, armes à projectiles solides (p. 79) ---
  ['mitrailleuse-cognis', 79, 'Cognis Heavy Stubber', 'tir', 'Tir (Artillerie)', 10, false, 'extreme', 8, 3, 8000, 800, 'Très rare', [['heavy', 4], ['loud'], ['penetrating', 3], ['rapid-fire', 4], ['reliable'], ['two-handed'], ['secrets-of-mars']]],
  ['macrostubber', 79, 'Macrostubber', 'tir', 'Tir (Arme longue)', 10, false, 'moyenne', 8, 2, 6000, 600, 'Très rare', [['heavy', 4], ['loud'], ['penetrating', 3], ['reliable'], ['rapid-fire', 2], ['secrets-of-mars']]],
  ['carabine-stub', 79, 'Stubcarbine', 'tir', 'Tir (Pistolet)', 7, false, 'courte', 4, 2, 4000, 200, 'Très rare', [['close'], ['heavy', 3], ['loud'], ['penetrating', 3], ['rapid-fire', 4], ['secrets-of-mars']]],
  // --- Tir, armes spécialisées (p. 79) ---
  ['pistolet-eradication', 79, 'Eradication Pistol', 'tir', 'Tir (Pistolet)', 8, false, 'courte', 5, 2, 8000, 800, 'Exotique', [['close'], ['loud'], ['penetrating', 4], ['rend', 4], ['secrets-of-mars']]],
  ['rayon-eradication', 79, 'Eradication Ray', 'tir', 'Tir (Artillerie)', 10, false, 'moyenne', 6, 3, 10000, 1000, 'Exotique', [['heavy', 4], ['loud'], ['penetrating', 4], ['rend', 4], ['secrets-of-mars']]],
  ['pistolet-gamma', 79, 'Gamma Pistol', 'tir', 'Tir (Pistolet)', 9, false, 'courte', 5, 2, 7500, 750, 'Exotique', [['close'], ['inflict', 'empoisonne'], ['loud'], ['penetrating', 4], ['secrets-of-mars']]],
  ['lance-magnarail', 79, 'Magnarail Lance', 'tir', 'Tir (Artillerie)', 18, false, 'longue', 6, 3, 10000, 1000, 'Exotique', [['heavy', 4], ['loud'], ['penetrating', 5], ['supercharge', 6], ['two-handed'], ['secrets-of-mars']]],
  ['caliver-plasma', 79, 'Plasma Caliver', 'tir', 'Tir (Arme longue)', 10, false, 'longue', 10, 3, 10000, 1000, 'Exotique', [['burst'], ['loud'], ['penetrating', 6], ['supercharge', 4], ['two-handed'], ['secrets-of-mars']]],
  ['canon-transonique', 79, 'Transonic Cannon', 'tir', 'Tir (Arme longue)', 8, false, 'moyenne', 4, 3, 5500, 500, 'Exotique', [['flamer'], ['heavy', 4], ['inflict', 'hemorragique'], ['loud'], ['reliable'], ['secrets-of-mars']]],
  ['arquebus-transuranique', 79, 'Transuranic Arquebus', 'tir', 'Tir (Artillerie)', 8, false, 'extreme', 3, 4, 6500, 650, 'Exotique', [['heavy', 4], ['loud'], ['penetrating', 6], ['two-handed'], ['secrets-of-mars']]],
  ['blaster-volkite', 79, 'Volkite Blaster', 'tir', 'Tir (Artillerie)', 10, false, 'moyenne', 8, 3, 7500, 750, 'Exotique', [['heavy', 4], ['inflict', 'enflamme'], ['loud'], ['rend', 3], ['secrets-of-mars']]],
  // --- Grenades (p. 83) ---
  ['grenade-a-arc', 83, 'Arc Grenades', 'tir', 'Tir (Lancer)', 6, false, 'moyenne', null, 0, 800, null, 'Rare', [['blast'], ['inflict', 'sonne'], ['loud'], ['thrown', 'moyenne'], ['unstable'], ['secrets-of-mars']]],
  ['grenade-cant', 83, 'Cant Grenades', 'tir', 'Tir (Lancer)', 0, false, 'courte', null, 1, 1000, null, 'Très rare', [['inflict', 'assourdi'], ['loud'], ['thrown', 'courte'], ['unstable'], ['secrets-of-mars']]],
  ['grenade-haywire', 83, 'Haywire Grenades', 'tir', 'Tir (Lancer)', 0, false, 'courte', null, 0, 800, null, 'Rare', [['loud'], ['thrown', 'courte'], ['unstable'], ['secrets-of-mars']]],
  ['grenade-scrambler-mentale', 83, 'Mindscrambler Grenades', 'tir', 'Tir (Lancer)', 4, false, 'moyenne', null, 0, 1000, null, 'Exotique', [['blast'], ['inflict', 'entrave'], ['loud'], ['thrown', 'moyenne'], ['unstable'], ['secrets-of-mars']]]
];

/** Relevé des munitions spéciales (tableau p. 82) : [id, nomEn, degatsMod, multiplicateurCout, disponibilite, traits]. */
const LIVRE_MUNITIONS = [
  ['cartouche-gel-electroplasmique', 'Electroplasmic Gel Canister', 2, 2, 'Très rare', [['inflict', 'entrave'], ['secrets-of-mars']]],
  ['munitions-enrichies', 'Enriched Rounds', 4, 2, 'Rare', [['inflict', 'empoisonne'], ['secrets-of-mars']]],
  ['munitions-haywire', 'Haywire Rounds', 2, 3, 'Très rare', [['penetrating', 2], ['secrets-of-mars']]]
];

const enTuples = traits => traits.map(tr => (tr.valeur === undefined ? [tr.id] : [tr.id, tr.valeur]));
const pageDe = source => Number(source.match(/p\. (\d+)/)[1]);

test('exhaustivité : les tableaux mêlée p. 74, tir p. 78-79 et grenades p. 83 sont tous présents, dans l’ordre', () => {
  const ids = Object.keys(ARMES_MECHANICUS);
  assert.deepEqual(ids, LIVRE.map(l => l[0]));
  assert.equal(ids.length, 50, '50 armes : 19 mêlée p. 74 + 1 mode tir du bâton omnissien p. 76 + 26 tir p. 78-79 + 4 grenades p. 83');
  const parPage = { 74: 19, 76: 1, 78: 11, 79: 15, 83: 4 };
  for (const [page, attendu] of Object.entries(parPage)) {
    assert.equal(ids.filter(id => pageDe(ARMES_MECHANICUS[id].source) === Number(page)).length, attendu, `armes p. ${page}`);
  }
  assert.deepEqual(MUNITIONS_MECHANICUS.map(m => m.id), LIVRE_MUNITIONS.map(l => l[0]));
  assert.equal(MUNITIONS_MECHANICUS.length, 3, '3 munitions spéciales (tableau p. 82)');
});

test('unicité des id, des noms et des noms anglais', () => {
  const ids = Object.keys(ARMES_MECHANICUS);
  assert.equal(new Set(ids).size, ids.length, 'id d’arme en double');
  const noms = ids.map(id => ARMES_MECHANICUS[id].nom);
  assert.equal(new Set(noms).size, noms.length, 'nom en double');
  const nomsEn = ids.map(id => ARMES_MECHANICUS[id].nomEn);
  assert.equal(new Set(nomsEn).size, nomsEn.length, 'nomEn en double');
  for (const id of ids) assert.match(id, /^[a-z0-9-]+$/, `slug sans accents attendu : ${id}`);
  assert.equal(new Set(MUNITIONS_MECHANICUS.map(m => m.id)).size, MUNITIONS_MECHANICUS.length, 'id de munition en double');
});

test('validité moteur : chaque arme passe normaliserArme + validerArme sans aucune erreur', () => {
  for (const id of Object.keys(ARMES_MECHANICUS)) {
    const arme = ARMES_MECHANICUS[id];
    const normalisee = normaliserArme(arme);
    assert.deepEqual(validerArme(normalisee), [], `${id} : erreurs de validation`);
    assert.ok(PORTEES.includes(normalisee.portee), `${id} : portée connue de regles.js`);
  }
});

test('trait secrets-of-mars (p. 72) présent sur chaque arme et chaque munition (notes p. 74, 79, 83)', () => {
  for (const id of Object.keys(ARMES_MECHANICUS)) {
    assert.ok(ARMES_MECHANICUS[id].traits.some(tr => tr.id === 'secrets-of-mars'), `${id} : secrets-of-mars absent`);
  }
  for (const m of MUNITIONS_MECHANICUS) {
    assert.ok(m.traits.some(tr => tr.id === 'secrets-of-mars'), `${m.id} : secrets-of-mars absent (règle générale p. 72)`);
  }
});

test('chaque arme correspond au relevé page par page du livre (p. 74, 76, 78-79, 83)', () => {
  for (const [id, page, nomEn, type, specialisation, degatsBase, ajouteBF, portee, chargeur, encombrement, cout, coutChargeur, disponibilite, traits] of LIVRE) {
    const a = ARMES_MECHANICUS[id];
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
    assert.equal(a.source, `Mechanicus Joueur p. ${page}`, `${id} : source`);
  }
});

test('cohérences transverses : mêlée = portee immediate + bonus de F + chargeur null ; tir = dégâts fixes sans bonus de F', () => {
  for (const id of Object.keys(ARMES_MECHANICUS)) {
    const a = ARMES_MECHANICUS[id];
    if (a.type === 'melee') {
      assert.equal(a.portee, 'immediate', `${id} : mêlée au contact`);
      assert.equal(a.ajouteBF, true, `${id} : la mêlée ajoute le bonus de F (« X+StrB », p. 74)`);
      assert.equal(a.chargeur, null, `${id} : pas de chargeur en mêlée`);
    } else {
      assert.equal(a.ajouteBF, false, `${id} : le tir n’ajoute pas le bonus de F (p. 78-79, 83)`);
    }
    assert.ok(Number.isInteger(a.degatsBase) && a.degatsBase >= 0, `${id} : degatsBase entier >= 0`);
    assert.ok(a.chargeur === null || (Number.isInteger(a.chargeur) && a.chargeur >= 1), `${id} : chargeur`);
    for (const tr of a.traits) assert.match(tr.id, /^[a-z-]+$/, `${id} : id de trait en slug`);
  }
  // Les 4 grenades (p. 83) sont Unstable et Thrown.
  const grenades = Object.keys(ARMES_MECHANICUS).filter(id => pageDe(ARMES_MECHANICUS[id].source) === 83);
  assert.equal(grenades.length, 4, '4 grenades p. 83');
  for (const id of grenades) {
    const a = ARMES_MECHANICUS[id];
    assert.ok(a.traits.some(tr => tr.id === 'unstable'), `${id} : grenade Unstable (p. 83)`);
    assert.ok(a.traits.some(tr => tr.id === 'thrown'), `${id} : grenade Thrown (p. 83)`);
    assert.equal(a.chargeur, null, `${id} : usage unique, pas de chargeur`);
  }
});

test('munitions spéciales : relevé du tableau p. 82 et schéma complet', () => {
  for (const [id, nomEn, degatsMod, multiplicateurCout, disponibilite, traits] of LIVRE_MUNITIONS) {
    const m = MUNITIONS_MECHANICUS.find(x => x.id === id);
    assert.ok(m, `munition absente : ${id} (${nomEn})`);
    assert.equal(m.nomEn, nomEn, `${id} : nomEn`);
    assert.equal(m.degatsMod, degatsMod, `${id} : degatsMod (colonne Dam du livre)`);
    assert.equal(m.multiplicateurCout, multiplicateurCout, `${id} : multiplicateurCout (colonne Cost xN)`);
    assert.equal(m.disponibilite, disponibilite, `${id} : disponibilite`);
    assert.deepEqual(enTuples(m.traits), traits, `${id} : traits`);
    assert.equal(m.source, 'Mechanicus Joueur p. 82', `${id} : source`);
    assert.equal(typeof m.nom, 'string', `${id} : nom`);
    assert.ok(m.nom.length > 0 && !/[A-Z]{3,}/.test(m.nom), `${id} : nom français attendu`);
    assert.equal(typeof m.utiliseAvec, 'string', `${id} : utiliseAvec`);
    assert.ok(m.utiliseAvec.length > 0, `${id} : utiliseAvec`);
    assert.ok(m.resume.length >= 20, `${id} : resume`);
  }
});

test('module pur : 0 import externe et gel des données', () => {
  const src = readFileSync(join(racine, 'imperium/donnees/armes-mechanicus.js'), 'utf8');
  assert.ok(!/^\s*import\s/m.test(src), 'aucun import autorisé dans ce module de données');
  assert.ok(!/^\s*export\s+default/m.test(src), 'une seule exportation nommée attendue');
  assert.ok(Object.isFrozen(ARMES_MECHANICUS), 'ARMES_MECHANICUS doit être gelé');
  for (const id of Object.keys(ARMES_MECHANICUS)) assert.ok(Object.isFrozen(ARMES_MECHANICUS[id]), `arme gelée : ${id}`);
  assert.ok(Object.isFrozen(MUNITIONS_MECHANICUS), 'MUNITIONS_MECHANICUS doit être gelé');
  for (const m of MUNITIONS_MECHANICUS) assert.ok(Object.isFrozen(m), `munition gelée : ${m.id}`);
  for (const id of Object.keys(ARMES_MECHANICUS)) {
    assert.ok(Object.isFrozen(ARMES_MECHANICUS[id].traits), `tableau traits gelé : ${id}`);
    for (const tr of ARMES_MECHANICUS[id].traits) assert.ok(Object.isFrozen(tr), `trait gelé : ${id}/${tr.id}`);
  }
  for (const m of MUNITIONS_MECHANICUS) {
    assert.ok(Object.isFrozen(m.traits), `tableau traits gelé : ${m.id}`);
    for (const tr of m.traits) assert.ok(Object.isFrozen(tr), `trait gelé : ${m.id}/${tr.id}`);
  }
});

test('resume en paraphrase française courte, sans recopier le texte anglais du livre', () => {
  // Heuristique : aucun extrait verbatim du livre (mots-outils anglais courants des blocs
  // d'équipement ; « test » est aussi un mot français, exclu de la liste).
  const extraitsInterdits = [/\bthe\b/i, /\band\b/i, /\byou\b/i, /\byour\b/i, /\bwithin\b/i, /\buntil\b/i, /\brange\b/i, /\bdamage\b/i, /\bmagazine\b/i, /\bavailability\b/i, /\bweapon\b/i, /\btarget\b/i, /\battack\b/i, /\bspecialisation\b/i];
  const entrees = [
    ...Object.values(ARMES_MECHANICUS).map(a => ({ id: a.id, champs: [a.nom, a.resume] })),
    ...MUNITIONS_MECHANICUS.map(m => ({ id: m.id, champs: [m.nom, m.resume, m.utiliseAvec] }))
  ];
  for (const e of entrees) {
    for (const champ of e.champs) {
      for (const motif of extraitsInterdits) {
        assert.ok(!motif.test(champ), `${e.id} : reprise probable du texte anglais (${motif}) dans : ${champ}`);
      }
      assert.ok(champ.length <= 400, `${e.id} : texte trop long`);
    }
  }
  for (const id of Object.keys(ARMES_MECHANICUS)) {
    assert.ok(ARMES_MECHANICUS[id].resume.length >= 20, `${id} : resume trop court`);
  }
});

test('cas particuliers : bâton omnissien à deux profils utilisables en combat, coquille du Servo-Arm notée', () => {
  // Bâton omnissien (p. 74) : un profil de mêlée et un profil de tir (mode « fusil plasma », p. 76).
  const melee = ARMES_MECHANICUS['baton-omnissien'];
  const tir = ARMES_MECHANICUS['baton-omnissien-tir'];
  assert.equal(melee.type, 'melee', 'baton-omnissien : profil de mêlée (tableau p. 74)');
  assert.equal(tir.type, 'tir', 'baton-omnissien-tir : profil de tir (p. 76)');
  assert.match(melee.resume, /mode tir/, 'baton-omnissien : le mode tir est noté dans resume (p. 76)');
  assert.match(melee.resume, /défensif/i, 'baton-omnissien : mode bâton ajoute le trait défensif (p. 76)');
  assert.match(melee.resume, /allonge/i, 'baton-omnissien : mode fouet ajoute l’allonge (p. 76)');
  assert.match(melee.resume, /Sonné/, 'baton-omnissien : mode fouet ajoute Sonné (p. 76)');
  assert.match(tir.resume, /fusil plasma/, 'baton-omnissien-tir : profil du fusil plasma (Livre de base p. 133) noté');
  // Servo-Arm : « Penetrating » imprimé sans rang p. 74 — rang omis, non inventé, coquille notée.
  const servo = ARMES_MECHANICUS['bras-serviteur'];
  const pen = servo.traits.find(tr => tr.id === 'penetrating');
  assert.ok(pen, 'bras-serviteur : trait penetrating présent');
  assert.equal(pen.valeur, undefined, 'bras-serviteur : aucun rang inventé (coquille p. 74)');
  assert.match(servo.resume, /sans rang/, 'bras-serviteur : coquille notée dans resume');
});

test('source couvre exactement les pages 74, 76, 78, 79, 83 (armes) et 82 (munitions)', () => {
  const pagesArmes = [...new Set(Object.values(ARMES_MECHANICUS).map(a => pageDe(a.source)))].sort((a, b) => a - b);
  assert.deepEqual(pagesArmes, [74, 76, 78, 79, 83]);
  for (const a of Object.values(ARMES_MECHANICUS)) {
    assert.match(a.source, /^Mechanicus Joueur p\. (74|76|78|79|83)$/, `${a.id} : source`);
  }
  for (const m of MUNITIONS_MECHANICUS) assert.equal(pageDe(m.source), 82, `${m.id} : munitions relevées p. 82`);
});

test('corrections de la revue VERIF-I18 : règles et vocabulaire des resume conformes au livre', () => {
  const A = ARMES_MECHANICUS;
  // 1. « Transonic » est un type d'arme de mêlée (p. 76), pas un trait : le tableau p. 74 imprime « — » (0xad).
  for (const id of ['lame-transonique', 'griffe-a-cordes']) {
    assert.deepEqual(enTuples(A[id].traits), [['secrets-of-mars']], `${id} : seul secrets-of-mars, aucun trait inventé (p. 74)`);
  }
  assert.match(A['rasoir-transonique'].resume, /ignorent l’armure \(p\. 76\)/, 'rasoir-transonique : règle transonique notée (p. 76)');
  // 2. Disponibilité p. 82 : « Rare » imprimé = 'Très rare' dans le vocabulaire du dépôt (p. 73).
  assert.equal(MUNITIONS_MECHANICUS.find(m => m.id === 'cartouche-gel-electroplasmique').disponibilite, 'Très rare', 'gel électroplasmique : Rare imprimé p. 82 = Très rare');
  // 3. Grenade cant (p. 83) : test ardu d'Endurance, effets succès/échec, serviteurs Neutralisés.
  const cant = A['grenade-cant'].resume;
  assert.match(cant, /test ardu \(-20\) d’Endurance/, 'grenade-cant : test ardu (-20) d’Endurance (p. 83)');
  assert.match(cant, /interface sans fil ou noosphérique/, 'grenade-cant : interface visée (p. 83)');
  assert.match(cant, /succès → Désavantage aux tests de contrôle 1d10 rounds/, 'grenade-cant : succès → Désavantage 1d10 rounds (p. 83)');
  assert.match(cant, /échec → 1 Blessure ignorant l’armure et échec automatique des tests de contrôle 1d10 rounds/, 'grenade-cant : échec → Blessure + échec auto 1d10 rounds (p. 83)');
  assert.match(cant, /serviteurs mécaniques Neutralisés/, 'grenade-cant : serviteurs mécaniques Neutralisés (p. 83)');
  // 4. Carabine phosphore (p. 80) : tant qu'elle est enflammée, la cible ne bénéficie ni de la pénombre ni des ténèbres.
  assert.match(A['carabine-phosphore'].resume, /ne tire aucun bénéfice de la pénombre ou des ténèbres/, 'carabine-phosphore : sens corrigé (p. 80)');
  // 5. Règles de combat complétées dans les resume.
  assert.match(A['gantelets-electrostatiques'].resume, /sauf l’attaquant/, 'gantelets électrostatiques : décharge à demi-dégâts sauf l’attaquant (p. 75)');
  assert.match(A['gantelets-electrostatiques'].resume, /à mains nues/, 'gantelets électrostatiques : porteur à mains nues sans le talent (p. 75)');
  const haywire = MUNITIONS_MECHANICUS.find(m => m.id === 'munitions-haywire').resume;
  assert.match(haywire, /si la munition inflige des dégâts/, 'munitions haywire : déclencheur = dégâts infligés (p. 82)');
  assert.match(haywire, /augmétiques d’un personnage comprises/, 'munitions haywire : augmétiques d’un personnage comprises (p. 82)');
  assert.match(haywire, /coups critiques véhicules avec Avantage/, 'munitions haywire : Avantage sur la table des coups critiques véhicules (p. 82)');
  for (const id of ['masse-d-arc', 'sabre-de-cavalerie', 'lance-taser-skitarii']) {
    assert.match(A[id].resume, /dos de monture/, `${id} : monture visée (p. 75)`);
    assert.match(A[id].resume, /\+1 DR/, `${id} : bonus de cavalerie +1 DR (p. 75)`);
  }
  // 6. nomEn complétés (tableau p. 74, exemples p. 75).
  assert.equal(A['masse-d-arc'].nomEn, 'Skitarii Cavalry Arc Maul', 'masse-d-arc : nomEn p. 74-75');
  assert.equal(A['griffe-a-cordes'].nomEn, 'Transonic Chordclaw', 'griffe-a-cordes : nomEn p. 74');
  // Remarques mineures : détails et vocabulaire.
  assert.equal(A['baton-omnissien-tir'].encombrement, 3, 'baton-omnissien-tir : encombrement 3 du bâton (p. 74)');
  assert.match(A['baton-omnissien-tir'].resume, /encombrement 3 du bâton \(p\. 74\)/, 'baton-omnissien-tir : encombrement noté (p. 74)');
  for (const id of ['macrostubber', 'canon-transonique']) {
    assert.ok(!A[id].traits.some(tr => tr.id === 'two-handed'), `${id} : pas de trait two-handed au tableau p. 79`);
    assert.doesNotMatch(A[id].resume, /à deux mains/, `${id} : resume ne claim plus « à deux mains » (p. 79)`);
  }
  assert.doesNotMatch(A['canon-transonique'].resume, /ignore l’armure/, 'canon-transonique : la règle transonique p. 76 ne vise que les armes de mêlée');
  assert.match(A['fusil-a-arc-lourd'].resume, /Pénétrant \(3\)/, 'fusil à arc lourd : effet Arc rappelé (p. 80)');
  assert.match(A['serres-de-pteraxii'].resume, /mains restent libres/, 'serres de Pteraxii : mains libres en augmétique de pied (p. 77)');
  assert.match(A['vivisecteur'].resume, /une seule utilisable à la fois/, 'vivisecteur : un outil à la fois (p. 77)');
  assert.match(A['vivisecteur'].resume, /échangeables entre missions/, 'vivisecteur : modifiable entre missions (p. 77)');
  assert.match(A['vivisecteur'].resume, /table des maladresses/, 'vivisecteur : table des maladresses (p. 77)');
  assert.match(A['carabine-radium'].resume, /table des maladresses/, 'carabine au radium : table des maladresses (p. 81)');
  assert.match(MUNITIONS_MECHANICUS.find(m => m.id === 'munitions-enrichies').resume, /table des maladresses/, 'munitions enrichies : table des maladresses (p. 82)');
  assert.match(A['baton-sangsue-electrique'].resume, /bonus d’E/, 'bâton sangsue électrique : bonus d’E (p. 75)');
  assert.match(A['carabine-galvanique'].resume, /Sonné \(majeur\), ou Neutralisé/, 'carabine galvanique : Sonné (majeur) puis Neutralisé (p. 80)');
  assert.match(A['pistolet-a-arc'].resume, /Sonné \(mineur\) sur un coup critique/, 'pistolet à arc : Sonné (mineur) sur critique (p. 80)');
  assert.match(A['grenade-a-arc'].resume, /Sonné \(mineur\) 1 round/, 'grenade à arc : Sonné (mineur) 1 round (p. 83)');
  const gel = MUNITIONS_MECHANICUS.find(m => m.id === 'cartouche-gel-electroplasmique');
  assert.equal(gel.utiliseAvec, 'Armes au trait Lance-flammes', 'gel : trait lance-flammes francisé (p. 82)');
  assert.match(gel.resume, /coquille du livre/, 'gel : coquille tableau/texte p. 82 notée (texte suivi)');
  // Vocabulaire du dépôt dans tous les resume : DR (pas DL), Endurance, maladresse, Sonné, Neutralisé, mains nues.
  const tout = [...Object.values(A).map(a => a.resume), ...MUNITIONS_MECHANICUS.map(m => `${m.resume} ${m.utiliseAvec}`)];
  for (const r of tout) {
    assert.doesNotMatch(r, /\bDL\b/, 'vocabulaire : DR et non DL');
    assert.doesNotMatch(r, /Vigueur|raté|désarmé|incapacité/, 'vocabulaire obsolète');
    assert.doesNotMatch(r, /étourdi\b/, 'condition Sonné et non « étourdi »');
  }
});
