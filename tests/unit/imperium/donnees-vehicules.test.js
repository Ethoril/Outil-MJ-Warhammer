// Imperium Maledictum : catalogue des véhicules (lot I20) — Core Book p. 226 (Cargo Hauler,
// Motorbike) et Mechanicus Joueur p. 104-111 (Archaeopter + 3 patrons p. 105, Termite Terrax
// p. 106, Onager Dunecrawler p. 106-107 + 3 options p. 107, Ironstrider Ballistarius et Sydonian
// Dragoon p. 108-109, Skorpius Dunerider p. 110-111 et Disintegrator p. 111). Rien n'est inventé :
// chaque valeur de contrôle ci-dessous a été relevée à la main sur la page citée du livre
// (page PDF = page imprimée, décalage 0 ; statblocks lus dans core.raw.txt et
// mechanicus-joueur.raw.txt).
import { test } from 'node:test';
import { strict as assert } from 'node:assert';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { VEHICULES_CATALOGUE } from '../../../imperium/donnees/vehicules.js';
import { normaliserVehicule, estVehicule, VITESSES_VEHICULE, TYPES_VEHICULE } from '../../../imperium/vehicules.js';
import { TAILLES, PORTEES } from '../../../imperium/regles.js';

const racine = join(dirname(fileURLToPath(import.meta.url)), '../../..');

/**
 * Relevé du livre pour chaque véhicule :
 * [id, livre, page, nomEn, type, armureAvant, armureCote, vitesse, equipageMin, passagersMax,
 *  taille, cout, disponibilite, traits, armes, options, varianteDe].
 * traits : [[id] | [id, valeur]]. armes/options : liste de
 * [id, nomEn, type, specialisation, degatsBase, ajouteBF, portee, traits].
 * Vitesses : Slow 'lente', Normal 'normale', Fast 'rapide', Swift 'veloce' (p. 226).
 * Tailles : Medium 'moyenne', Large 'grande'. Types : Wheeled 'roues', Tracked 'chenilles',
 * Walker 'marcheur', Flyer 'aeronef'. Disponibilité : Exotic 'Exotique' (tableau des coûts p. 103).
 */
const LIVRE = [
  // --- Core Book p. 226 ---
  ['cargo-hauler', 'Livre de base', 226, 'Cargo Hauler', 'roues', 10, 6, 'lente', 1, 3, 'grande', null, null,
    [['cargo'], ['rugged'], ['sluggish']],
    [['cargo-hauler-mitrailleuse-lourde', 'Heavy Stubber (Passenger)', 'tir', 'Tir (Artillerie)', 8, false, 'extreme', [['loud'], ['penetrating', 3], ['rapid-fire', 4]]]],
    [], null],
  ['motorbike', 'Livre de base', 226, 'Motorbike', 'roues', 6, 3, 'veloce', 1, 1, 'moyenne', null, null,
    [['maneuverable'], ['open']], [], [], null],
  // --- Mechanicus Joueur p. 104 : Archaeopter de base ---
  ['archaeopter', 'Mechanicus Joueur', 104, 'Archaeopter', 'aeronef', 10, 8, 'veloce', 1, 2, 'grande', 95000000, 'Exotique',
    [['hardwired-crew-pilot'], ['maneuverable'], ['multi-spectrum-countermeasures'], ['secrets-of-mars']],
    [['archaeopter-mitrailleuse-lourde-cognis-jumelee', 'Twin Cognis Heavy Stubber (Pteraxii Pilot)', 'tir', 'Tir (Arme longue)', 10, false, 'extreme', [['loud'], ['secrets-of-mars'], ['penetrating', 3], ['rapid-fire', 8], ['reliable']]],
     ['archaeopter-mitrailleuse-lourde-cognis', 'Cognis Heavy Stubber (2x Crew)', 'tir', 'Tir (Arme longue)', 10, false, 'extreme', [['loud'], ['secrets-of-mars'], ['penetrating', 3], ['rapid-fire', 4], ['reliable']]]],
    [], null],
  // --- Mechanicus Joueur p. 105 : patrons de l'Archaeopter ---
  ['archaeopter-fusilave', 'Mechanicus Joueur', 105, 'Archaeopter Fusilave', 'aeronef', 10, 8, 'veloce', 1, 2, 'grande', 95000000, 'Exotique',
    [['hardwired-crew-pilot'], ['maneuverable'], ['multi-spectrum-countermeasures'], ['bombing-run'], ['secrets-of-mars']],
    [['archaeopter-fusilave-mitrailleuse-lourde-cognis-jumelee', 'Twin Cognis Heavy Stubber (Pteraxii Pilot)', 'tir', 'Tir (Arme longue)', 10, false, 'extreme', [['loud'], ['secrets-of-mars'], ['penetrating', 3], ['rapid-fire', 8], ['reliable']]],
     ['archaeopter-fusilave-mitrailleuse-lourde-cognis', 'Cognis Heavy Stubber (2x Crew)', 'tir', 'Tir (Arme longue)', 10, false, 'extreme', [['loud'], ['secrets-of-mars'], ['penetrating', 3], ['rapid-fire', 4], ['reliable']]],
     ['archaeopter-fusilave-bombe-tectomagnetique', 'Tectomagnic Bomb (Pteraxii Pilot)', 'tir', 'Tir (Artillerie)', 10, false, null, [['blast'], ['inflict', 'sonne'], ['loud'], ['secrets-of-mars'], ['unstable']]]],
    [], 'archaeopter'],
  ['archaeopter-stratoraptor', 'Mechanicus Joueur', 105, 'Archaeopter Stratoraptor', 'aeronef', 10, 8, 'veloce', 1, 2, 'grande', 95000000, 'Exotique',
    [['hardwired-crew-pilot'], ['maneuverable'], ['multi-spectrum-countermeasures'], ['secrets-of-mars']],
    [['archaeopter-stratoraptor-mitrailleuse-lourde-cognis-jumelee', 'Twin Cognis Heavy Stubber (Pteraxii Pilot)', 'tir', 'Tir (Arme longue)', 10, false, 'extreme', [['loud'], ['secrets-of-mars'], ['penetrating', 3], ['rapid-fire', 8], ['reliable']]],
     ['archaeopter-stratoraptor-mitrailleuse-lourde-cognis', 'Cognis Heavy Stubber (2x Crew)', 'tir', 'Tir (Arme longue)', 10, false, 'extreme', [['loud'], ['secrets-of-mars'], ['penetrating', 3], ['rapid-fire', 4], ['reliable']]],
     ['archaeopter-stratoraptor-canon-laser-cognis-jumele', 'Twin Cognis Lascannon (Pteraxii Pilot)', 'tir', 'Tir (Artillerie)', 18, false, 'extreme', [['burst'], ['loud'], ['penetrating', 10], ['secrets-of-mars']]],
     ['archaeopter-stratoraptor-blaster-phosphore-lourd', 'Heavy Phosphor Blaster (Pteraxii Pilot)', 'tir', 'Tir (Arme longue)', 10, false, 'longue', [['loud'], ['rend', 2], ['secrets-of-mars']]]],
    [], 'archaeopter'],
  ['archaeopter-transvector', 'Mechanicus Joueur', 105, 'Archaeopter Transvector', 'aeronef', 10, 8, 'veloce', 1, 11, 'grande', 95000000, 'Exotique',
    [['hardwired-crew-pilot'], ['maneuverable'], ['multi-spectrum-countermeasures'], ['secrets-of-mars']],
    [['archaeopter-transvector-mitrailleuse-lourde-cognis-jumelee', 'Twin Cognis Heavy Stubber (Pteraxii Pilot)', 'tir', 'Tir (Arme longue)', 10, false, 'extreme', [['loud'], ['secrets-of-mars'], ['penetrating', 3], ['rapid-fire', 8], ['reliable']]],
     ['archaeopter-transvector-mitrailleuse-lourde-cognis', 'Cognis Heavy Stubber (2x Crew)', 'tir', 'Tir (Arme longue)', 10, false, 'extreme', [['loud'], ['secrets-of-mars'], ['penetrating', 3], ['rapid-fire', 4], ['reliable']]]],
    [], 'archaeopter'],
  // --- Mechanicus Joueur p. 106 : Termite Terrax ---
  ['terrax-termite-assault-drill', 'Mechanicus Joueur', 106, 'Terrax Pattern Termite Assault Drill', 'chenilles', 12, 6, 'normale', 3, 12, 'grande', 7000000, 'Exotique',
    [['armoured-tracks'], ['sturdy-tracks'], ['tunneller'], ['termite-assault'], ['secrets-of-mars']],
    [['terrax-termite-foreuse-termite', 'Termite Drill (Pilot)', 'melee', '', 20, false, 'immediate', [['loud'], ['penetrating', 8], ['secrets-of-mars']]],
     ['terrax-termite-coupeur-melta', 'Terrax Melta Cutter (Crew)', 'tir', 'Tir (Arme longue)', 16, false, 'longue', [['loud'], ['rapid-fire', 5], ['rend', 5], ['secrets-of-mars']]]],
    [['terrax-termite-combi-bolters', 'Combi-Bolters (2x Crew)', 'tir', 'Tir (Arme longue)', 8, false, 'longue', [['loud'], ['penetrating', 4], ['rapid-fire', 4], ['spread'], ['secrets-of-mars']]],
     ['terrax-termite-lance-flammes-lourds', 'Heavy Flamers (2x Crew)', 'tir', 'Tir (Artillerie)', 10, false, 'moyenne', [['flamer'], ['inflict', 'enflamme'], ['loud'], ['secrets-of-mars']]],
     ['terrax-termite-chargeurs-volkite-jumeles', 'Twin Volkite Chargers (2x Crew)', 'tir', 'Tir (Arme longue)', 16, false, 'moyenne', [['loud'], ['rend', 5], ['secrets-of-mars']]]],
    null],
  // --- Mechanicus Joueur p. 107 : Onager Dunecrawler ---
  ['onager-dunecrawler', 'Mechanicus Joueur', 107, 'Onager Dunecrawler', 'marcheur', 16, 8, 'lente', 2, 0, 'grande', 4500000, 'Exotique',
    [['data-exload'], ['emanatus-force-field'], ['rugged'], ['unstable-power-source'], ['secrets-of-mars']],
    [['onager-dunecrawler-mitrailleuse-lourde', 'Heavy Stubber (Crew)', 'tir', 'Tir (Artillerie)', 8, false, 'extreme', [['loud'], ['penetrating', 3], ['rapid-fire', 4], ['secrets-of-mars']]]],
    [['onager-dunecrawler-beamer-eradication', 'Eradication Beamer (Crew)', 'tir', 'Tir (Artillerie)', 12, false, 'longue', [['loud'], ['heavy', 4], ['penetrating', 3], ['rend', 2], ['secrets-of-mars']]],
     ['onager-dunecrawler-lance-missiles-daedalus', 'Daedalus Missile Launcher (Crew)', 'tir', 'Tir (Artillerie)', 16, false, 'extreme', [['penetrating', 6], ['spread'], ['unstable'], ['secrets-of-mars']]],
     ['onager-dunecrawler-blaster-phosphore-lourd-jumele', 'Twin Onager Heavy Phosphor Blaster (Crew)', 'tir', 'Tir (Artillerie)', 16, false, 'extreme', [['loud'], ['penetrating', 3], ['rapid-fire', 4], ['secrets-of-mars']]]],
    null],
  // --- Mechanicus Joueur p. 109 : Ironstriders ---
  ['ironstrider-ballistarius', 'Mechanicus Joueur', 109, 'Ballistarii Pattern Ironstrider', 'marcheur', 6, 4, 'rapide', 1, 0, 'moyenne', 3300000, 'Exotique',
    [['high-ground'], ['illumination-protocol'], ['maneuverable'], ['open'], ['rugged'], ['secrets-of-mars']],
    [['ironstrider-ballistarius-serpenta-phosphore', 'Phosphor Serpenta (Crew)', 'tir', 'Tir (Pistolet)', 8, false, 'moyenne', [['close'], ['loud'], ['rend', 2], ['secrets-of-mars']]]],
    [['ironstrider-ballistarius-autocanon-cognis-jumele', 'Cognis Twin-Autocannon (Crew)', 'tir', 'Tir (Arme longue)', 10, false, 'extreme', [['loud'], ['penetrating', 4], ['rapid-fire', 4], ['secrets-of-mars']]],
     ['ironstrider-ballistarius-canon-laser-cognis', 'Cognis Lascannon (Crew)', 'tir', 'Tir (Artillerie)', 18, false, 'extreme', [['loud'], ['penetrating', 10], ['secrets-of-mars']]]],
    null],
  ['sydonian-dragoon', 'Mechanicus Joueur', 109, 'Sydonian Dragoon Pattern Ironstrider', 'marcheur', 6, 4, 'rapide', 1, 0, 'moyenne', 3300000, 'Exotique',
    [['dynamic-efficiency'], ['high-ground'], ['illumination-protocol'], ['maneuverable'], ['open'], ['rugged'], ['secrets-of-mars']],
    [['sydonian-dragoon-serpenta-phosphore', 'Phosphor Serpenta (Crew)', 'tir', 'Tir (Pistolet)', 8, false, 'moyenne', [['close'], ['loud'], ['rend', 2], ['secrets-of-mars']]]],
    [['sydonian-dragoon-jezzail-radium', 'Radium Jezzail (Crew)', 'tir', 'Tir (Arme longue)', 10, false, 'extreme', [['loud'], ['penetrating', 4], ['rapid-fire', 4], ['secrets-of-mars']]],
     ['sydonian-dragoon-lance-taser', 'Taser Lance (Crew)', 'melee', 'Mêlée (Deux mains)', 6, false, 'immediate', [['inflict', 'sonne'], ['loud'], ['penetrating', 4], ['secrets-of-mars']]]],
    null],
  // --- Mechanicus Joueur p. 111 : Skorpius ---
  ['skorpius-dunerider', 'Mechanicus Joueur', 111, 'Skorpius Dunerider', 'aeronef', 10, 6, 'veloce', 3, 12, 'grande', 5000000, 'Exotique',
    [['hardwired-crew-gunner'], ['hovercraft'], ['open-passengers'], ['suppression-protocol'], ['secrets-of-mars']],
    [['skorpius-dunerider-mitrailleuse-lourde-cognis-passagers', 'Cognis Heavy Stubber (2x Passenger)', 'tir', 'Tir (Arme longue)', 10, false, 'extreme', [['loud'], ['penetrating', 3], ['rapid-fire', 4], ['reliable'], ['secrets-of-mars']]],
     ['skorpius-dunerider-mitrailleuse-lourde-cognis-jumelee-serviteur', 'Twin Cognis Heavy Stubber (Servitor)', 'tir', 'Tir (Arme longue)', 10, false, 'extreme', [['loud'], ['penetrating', 3], ['rapid-fire', 8], ['reliable'], ['secrets-of-mars']]]],
    [], null],
  ['skorpius-disintegrator', 'Mechanicus Joueur', 111, 'Skorpius Disintegrator', 'aeronef', 12, 7, 'rapide', 4, 0, 'grande', 5000000, 'Exotique',
    [['hardwired-crew-gunner'], ['hovercraft'], ['secrets-of-mars']],
    [['skorpius-disintegrator-mitrailleuse-lourde-cognis-serviteur', 'Cognis Heavy Stubber (Servitor)', 'tir', 'Tir (Arme longue)', 10, false, 'extreme', [['loud'], ['penetrating', 3], ['rapid-fire', 4], ['reliable'], ['secrets-of-mars']]],
     ['skorpius-disintegrator-lance-missiles-disrupteur', 'Disruptor Missile Launcher (Crew)', 'tir', 'Tir (Artillerie)', 10, false, 'longue', [['loud'], ['secrets-of-mars']]],
     ['skorpius-disintegrator-mitrailleuse-lourde-cognis-equipage', 'Cognis Heavy Stubber (2x Crew)', 'tir', 'Tir (Arme longue)', 10, false, 'extreme', [['loud'], ['penetrating', 3], ['rapid-fire', 4], ['reliable'], ['secrets-of-mars']]]],
    [['skorpius-disintegrator-canon-energie-belleros', 'Belleros Energy Cannon (Servitor)', 'tir', 'Tir (Artillerie)', 8, false, 'longue', [['blast'], ['loud'], ['penetrating', 3], ['secrets-of-mars']]],
     ['skorpius-disintegrator-canon-ferrumite', 'Ferrumite Cannon (Servitor)', 'tir', 'Tir (Artillerie)', 18, false, 'extreme', [['inflict', 'enflamme'], ['loud'], ['penetrating', 4], ['reliable'], ['secrets-of-mars']]]],
    null]
];

const enTuples = traits => traits.map(tr => (tr.valeur === undefined ? [tr.id] : [tr.id, tr.valeur]));
const enTuplesArmes = armes => armes.map(a => [a.id, a.nomEn, a.type, a.specialisation, a.degatsBase, a.ajouteBF, a.portee, enTuples(a.traits)]);
const pageDe = source => Number(source.match(/p\. (\d+)/)[1]);

test('exhaustivité : les 12 fiches (Core p. 226 + PL p. 104-111) sont toutes présentes, dans l’ordre du livre', () => {
  assert.deepEqual(VEHICULES_CATALOGUE.map(v => v.id), LIVRE.map(l => l[0]));
  assert.equal(VEHICULES_CATALOGUE.length, 12, '12 véhicules : 2 Core p. 226 + 10 Mechanicus Joueur p. 104-111 (Archaeopter + 3 patrons, Termite, Onager, 2 Ironstriders, 2 Skorpius)');
  const parPage = { 226: 2, 104: 1, 105: 3, 106: 1, 107: 1, 109: 2, 111: 2 };
  for (const [page, attendu] of Object.entries(parPage)) {
    assert.equal(VEHICULES_CATALOGUE.filter(v => pageDe(v.source) === Number(page)).length, attendu, `véhicules p. ${page}`);
  }
  const parLivre = { 'Livre de base': 2, 'Mechanicus Joueur': 10 };
  for (const [livre, attendu] of Object.entries(parLivre)) {
    assert.equal(VEHICULES_CATALOGUE.filter(v => v.livre === livre).length, attendu, `véhicules du livre « ${livre} »`);
  }
});

test('unicité des id, des noms et des noms anglais', () => {
  const ids = VEHICULES_CATALOGUE.map(v => v.id);
  assert.equal(new Set(ids).size, ids.length, 'id de véhicule en double');
  const noms = VEHICULES_CATALOGUE.map(v => v.nom);
  assert.equal(new Set(noms).size, noms.length, 'nom en double');
  const nomsEn = VEHICULES_CATALOGUE.map(v => v.nomEn);
  assert.equal(new Set(nomsEn).size, nomsEn.length, 'nomEn en double');
  for (const id of ids) assert.match(id, /^[a-z0-9-]+$/, `slug sans accents attendu : ${id}`);
});

test('validité moteur : chaque fiche passe estVehicule(normaliserVehicule(v)) et le vocabulaire de vehicules.js/regles.js', () => {
  for (const v of VEHICULES_CATALOGUE) {
    const n = normaliserVehicule(v);
    assert.equal(estVehicule(n), true, `${v.id} : estVehicule(normaliserVehicule(v))`);
    assert.equal(n.id, v.id, `${v.id} : id conservé`);
    assert.equal(n.type, v.type, `${v.id} : type conservé`);
    assert.equal(n.armureAvant, v.armureAvant, `${v.id} : armureAvant conservée`);
    assert.equal(n.armureCote, v.armureCote, `${v.id} : armureCote conservée`);
    assert.equal(n.vitesse, v.vitesse, `${v.id} : vitesse conservée`);
    assert.equal(n.equipageMin, v.equipageMin, `${v.id} : equipageMin conservé`);
    assert.equal(n.passagersMax, v.passagersMax, `${v.id} : passagersMax conservé`);
    assert.equal(n.taille, v.taille, `${v.id} : taille conservée`);
    assert.deepEqual(n.traits, v.traits, `${v.id} : traits conservés`);
    assert.deepEqual(n.armes, v.armes, `${v.id} : armes conservées`);
    assert.ok(TYPES_VEHICULE.includes(v.type), `${v.id} : type dans TYPES_VEHICULE`);
    assert.ok(VITESSES_VEHICULE.includes(v.vitesse), `${v.id} : vitesse dans VITESSES_VEHICULE`);
    assert.ok(TAILLES.includes(v.taille), `${v.id} : taille dans TAILLES`);
    assert.ok(Number.isInteger(v.armureAvant) && v.armureAvant > 0, `${v.id} : armureAvant entière > 0`);
    assert.ok(Number.isInteger(v.armureCote) && v.armureCote > 0, `${v.id} : armureCote entière > 0`);
    assert.ok(Number.isInteger(v.equipageMin) && v.equipageMin >= 1, `${v.id} : équipage min au moins 1 (le conducteur, p. 226)`);
    assert.ok(Number.isInteger(v.passagersMax) && v.passagersMax >= 0, `${v.id} : passagersMax entier >= 0`);
  }
});

test('chaque fiche correspond au relevé page par page du livre (statistiques, traits, armes embarquées, options)', () => {
  for (const [id, livre, page, nomEn, type, armureAvant, armureCote, vitesse, equipageMin, passagersMax, taille, cout, disponibilite, traits, armes, options, varianteDe] of LIVRE) {
    const v = VEHICULES_CATALOGUE.find(x => x.id === id);
    assert.ok(v, `véhicule absent du catalogue : ${id} (${nomEn}, p. ${page})`);
    assert.equal(v.livre, livre, `${id} : livre`);
    assert.equal(v.page, page, `${id} : page`);
    assert.equal(v.source, `${livre} p. ${page}`, `${id} : source`);
    assert.equal(v.nomEn, nomEn, `${id} : nomEn`);
    assert.equal(v.type, type, `${id} : type`);
    assert.equal(v.armureAvant, armureAvant, `${id} : armureAvant`);
    assert.equal(v.armureCote, armureCote, `${id} : armureCote`);
    assert.equal(v.vitesse, vitesse, `${id} : vitesse`);
    assert.equal(v.equipageMin, equipageMin, `${id} : equipageMin`);
    assert.equal(v.passagersMax, passagersMax, `${id} : passagersMax`);
    assert.equal(v.taille, taille, `${id} : taille`);
    assert.equal(v.cout, cout, `${id} : cout (colonne Cost / tableau p. 103)`);
    assert.equal(v.disponibilite, disponibilite, `${id} : disponibilite`);
    assert.deepEqual(enTuples(v.traits), traits, `${id} : traits`);
    assert.deepEqual(enTuplesArmes(v.armes), armes, `${id} : armes embarquées`);
    assert.deepEqual(enTuplesArmes(v.options ?? []), options, `${id} : options d’armes`);
    assert.equal(v.varianteDe ?? null, varianteDe, `${id} : varianteDe`);
  }
});

test('armes embarquées et options : schéma arme cohérent, ids uniques par véhicule, portée du vocabulaire PORTEES', () => {
  for (const v of VEHICULES_CATALOGUE) {
    const toutes = [...v.armes, ...(v.options ?? [])];
    const ids = toutes.map(a => a.id);
    assert.equal(new Set(ids).size, ids.length, `${v.id} : id d’arme embarquée en double`);
    for (const a of toutes) {
      assert.match(a.id, /^[a-z0-9-]+$/, `${v.id} : slug d’arme : ${a.id}`);
      assert.ok(a.nom && a.nomEn, `${a.id} : nom et nomEn renseignés`);
      assert.ok(a.type === 'melee' || a.type === 'tir', `${a.id} : type melee/tir`);
      assert.ok(Number.isInteger(a.degatsBase) && a.degatsBase > 0, `${a.id} : degatsBase entier > 0`);
      if (a.type === 'melee') {
        assert.equal(a.portee, 'immediate', `${a.id} : mêlée au contact`);
      } else {
        assert.ok(a.portee === null || PORTEES.includes(a.portee), `${a.id} : portee dans PORTEES (null seule absent du livre)`);
      }
      assert.equal(a.ajouteBF, false, `${a.id} : dégâts imprimés en fixe (pas de bonus de F pour une arme embarquée)`);
      assert.equal(a.chargeur, null, `${a.id} : pas de chargeur pour une arme embarquée`);
      for (const tr of a.traits) assert.match(tr.id, /^[a-z-]+$/, `${a.id} : id de trait en slug`);
      assert.ok(a.resume.length >= 20, `${a.id} : resume`);
    }
    // Seule la bombe tectomagnétique (p. 105) n’a pas de portée imprimée : null + note dans le resume.
    const sansPortee = toutes.filter(a => a.portee === null);
    for (const a of sansPortee) assert.match(a.resume, /aucune portée imprimée/, `${a.id} : absence de portée notée (p. 105)`);
    assert.ok(sansPortee.every(a => a.id === 'archaeopter-fusilave-bombe-tectomagnetique'), 'seule la bombe tectomagnétique a une portée absente du livre (p. 105)');
  }
});

test('variantes : les 3 patrons de l’Archaeopter pointent vers la fiche de base (p. 104-105)', () => {
  const base = VEHICULES_CATALOGUE.find(v => v.id === 'archaeopter');
  const variantes = VEHICULES_CATALOGUE.filter(v => v.varianteDe === 'archaeopter');
  assert.deepEqual(variantes.map(v => v.id).sort(), ['archaeopter-fusilave', 'archaeopter-stratoraptor', 'archaeopter-transvector']);
  for (const v of variantes) {
    assert.equal(v.type, base.type, `${v.id} : même type`);
    assert.equal(v.armureAvant, base.armureAvant, `${v.id} : même armure avant`);
    assert.equal(v.armureCote, base.armureCote, `${v.id} : même armure côté`);
    assert.equal(v.vitesse, base.vitesse, `${v.id} : même vitesse`);
    assert.equal(v.equipageMin, base.equipageMin, `${v.id} : même équipage`);
    assert.equal(v.taille, base.taille, `${v.id} : même taille`);
    assert.equal(v.cout, 95000000, `${v.id} : coût du patron (tableau p. 103)`);
  }
  // Transvector : seule la capacité de passagers change (11 au lieu de 2, p. 105).
  const transvector = VEHICULES_CATALOGUE.find(v => v.id === 'archaeopter-transvector');
  assert.equal(transvector.passagersMax, 11, 'Transvector : 11 passagers (p. 105)');
  assert.equal(transvector.armes.length, base.armes.length, 'Transvector : armement de base inchangé (p. 105)');
  // Fusilave : ajoute le trait bombardement et la bombe tectomagnétique (p. 105).
  const fusilave = VEHICULES_CATALOGUE.find(v => v.id === 'archaeopter-fusilave');
  assert.ok(fusilave.traits.some(tr => tr.id === 'bombing-run'), 'Fusilave : trait bombing-run (p. 105)');
  assert.ok(fusilave.armes.some(a => a.id === 'archaeopter-fusilave-bombe-tectomagnetique'), 'Fusilave : bombe tectomagnétique (p. 105)');
  assert.equal(fusilave.passagersMax, 2, 'Fusilave : statistiques inchangées (p. 105)');
  // Stratoraptor : ajoute deux armes (p. 105).
  const stratoraptor = VEHICULES_CATALOGUE.find(v => v.id === 'archaeopter-stratoraptor');
  assert.equal(stratoraptor.armes.length, base.armes.length + 2, 'Stratoraptor : deux armes ajoutées (p. 105)');
});

test('trait secrets-of-mars (PL p. 103) présent sur chaque véhicule Mechanicus Joueur, absent du Core', () => {
  for (const v of VEHICULES_CATALOGUE) {
    const aSom = v.traits.some(tr => tr.id === 'secrets-of-mars');
    if (v.livre === 'Mechanicus Joueur') {
      assert.ok(aSom, `${v.id} : secrets-of-mars absent (règle générale p. 103)`);
      assert.equal(v.disponibilite, 'Exotique', `${v.id} : Exotic 'Exotique' (tableau des coûts p. 103)`);
      assert.ok(Number.isInteger(v.cout) && v.cout > 0, `${v.id} : coût imprimé (colonne Cost / tableau p. 103)`);
    } else {
      assert.ok(!aSom, `${v.id} : pas de secrets-of-mars dans le Core Book p. 226`);
      assert.equal(v.cout, null, `${v.id} : pas de coût imprimé p. 226`);
      assert.equal(v.disponibilite, null, `${v.id} : pas de disponibilité imprimée p. 226`);
    }
  }
  // Coûts du tableau p. 103 : Archaeopter (3 patrons) 95 000 000, Termite 7 000 000,
  // Onager 4 500 000, Ironstriders 3 300 000, Skorpius 5 000 000.
  const couts = Object.fromEntries(VEHICULES_CATALOGUE.filter(v => v.livre === 'Mechanicus Joueur').map(v => [v.id, v.cout]));
  assert.deepEqual(couts, {
    'archaeopter': 95000000, 'archaeopter-fusilave': 95000000, 'archaeopter-stratoraptor': 95000000, 'archaeopter-transvector': 95000000,
    'terrax-termite-assault-drill': 7000000, 'onager-dunecrawler': 4500000,
    'ironstrider-ballistarius': 3300000, 'sydonian-dragoon': 3300000,
    'skorpius-dunerider': 5000000, 'skorpius-disintegrator': 5000000
  });
});

test('secrets-of-mars (règle générale PL p. 103) sur chaque arme et option des véhicules Mechanicus Joueur, jamais dans le Core', () => {
  for (const v of VEHICULES_CATALOGUE) {
    for (const a of [...v.armes, ...(v.options ?? [])]) {
      const aSom = a.traits.some(tr => tr.id === 'secrets-of-mars');
      if (v.livre === 'Mechanicus Joueur') {
        assert.ok(aSom, `${v.id}/${a.id} : secrets-of-mars attendu sur chaque armement (règle générale p. 103, armements inclus)`);
      } else {
        assert.ok(!aSom, `${v.id}/${a.id} : pas de secrets-of-mars dans le Core Book p. 226`);
      }
    }
  }
});

test('résumés corrigés d’après les règles imprimées (vérification I20)', () => {
  const v = id => VEHICULES_CATALOGUE.find(x => x.id === id);
  // Onager Dunecrawler p. 107
  const onager = v('onager-dunecrawler');
  assert.match(onager.resume, /dernière cible attaquée/, 'Data Exload : condition de la dernière cible attaquée par le véhicule (p. 107)');
  assert.match(onager.resume, /subis par les alliés à portée Courte/, 'Emanatus Force Field : dégâts subis par les alliés à portée Courte (p. 107)');
  assert.match(onager.resume, /1d10/, 'Emanatus Force Field : réduction de 1d10 (p. 107)');
  assert.match(onager.resume, /Réflexes \(Esquive\) Intermédiaire \(\+0\)/, 'Unstable Power Source : test de Réflexes (Esquive) Intermédiaire (+0), pas Difficile (p. 107 ; regles.js p. 188)');
  assert.match(onager.resume, /couvert/, 'Unstable Power Source : créatures non abritées par un couvert (p. 107)');
  assert.ok(!/difficile/i.test(onager.resume), 'plus de test « difficile » erroné sur l’Onager');
  // Skorpius Dunerider p. 111
  const dunerider = v('skorpius-dunerider');
  assert.match(dunerider.resume, /Entravé/, 'Suppression Protocol mentionné dans le resume du véhicule (p. 111)');
  const twin = dunerider.armes.find(a => a.id === 'skorpius-dunerider-mitrailleuse-lourde-cognis-jumelee-serviteur');
  assert.match(twin.resume, /Entravé/, 'Inflict (Restrained) = Entravé, pas Entraîné (p. 111 ; regles.js p. 357)');
  assert.ok(!/Entraîné/.test(twin.resume), 'état « Entraîné » erroné retiré');
  // Termite Terrax p. 106
  const terrax = v('terrax-termite-assault-drill');
  assert.match(terrax.resume, /touche automatique/, 'Termite Assault : touche automatique de la foreuse (p. 106)');
  assert.match(terrax.resume, /bruyants à dispersion/, 'Termite Assault : 10 dégâts bruyants à dispersion (p. 106)');
  assert.ok(!/attaque de foreuse en immédiate/.test(terrax.resume), 'formulation « attaque en immédiate » retirée');
  assert.match(terrax.resume, /réarmé/, 'Armoured Tracks : effet réarmé après une réparation (p. 106)');
  // Coquille Core p. 226 notée
  const hauler = v('cargo-hauler');
  assert.ok(hauler.noteCoquille && /Solid Projectile/.test(hauler.noteCoquille), 'coquille « Ranged (Solid Projectile) » p. 226 notée (spécialisation absente de la liste p. 99)');
  // Skorpius Disintegrator p. 111
  const dis = v('skorpius-disintegrator');
  assert.ok(/mot parasite/.test(dis.noteCoquille) && /Loud/.test(dis.noteCoquille), 'noteCoquille affinée : « Cognis » mot parasite en trop devant « Loud » (p. 111)');
  // Blast (souffle) distingué de Spread (dispersion)
  const bombe = v('archaeopter-fusilave').armes.find(a => a.id === 'archaeopter-fusilave-bombe-tectomagnetique');
  assert.match(bombe.resume, /souffle/, 'Blast = souffle pour la bombe tectomagnétique (p. 105)');
  const belleros = dis.options.find(o => o.id === 'skorpius-disintegrator-canon-energie-belleros');
  assert.match(belleros.resume, /souffle/, 'Blast = souffle pour le canon Belleros (p. 111)');
  const combi = terrax.options.find(o => o.id === 'terrax-termite-combi-bolters');
  assert.match(combi.resume, /dispersion/, 'Spread = dispersion pour les combi-bolters (p. 106)');
});

test('options d’armes secondaires : Termite (3, p. 106), Onager (3, p. 107), Ironstriders (2 chacun, p. 109), Disintegrator (2, p. 111)', () => {
  const attendu = {
    'terrax-termite-assault-drill': 3, 'onager-dunecrawler': 3,
    'ironstrider-ballistarius': 2, 'sydonian-dragoon': 2, 'skorpius-disintegrator': 2
  };
  for (const v of VEHICULES_CATALOGUE) {
    assert.equal((v.options ?? []).length, attendu[v.id] ?? 0, `${v.id} : nombre d’options`);
  }
});

test('coquille du livre notée : « Cognis » imprimé comme trait sur la 3e arme du Skorpius Disintegrator (p. 111)', () => {
  const v = VEHICULES_CATALOGUE.find(x => x.id === 'skorpius-disintegrator');
  assert.ok(v.noteCoquille && /Cognis/.test(v.noteCoquille) && /mot parasite/.test(v.noteCoquille), 'noteCoquille présent avec la coquille p. 111 (« Cognis » mot parasite en trop devant « Loud »)');
  const arme = v.armes.find(a => a.id === 'skorpius-disintegrator-mitrailleuse-lourde-cognis-equipage');
  assert.match(arme.resume, /Coquille du livre/, 'coquille notée dans le resume de l’arme (p. 111)');
  assert.ok(arme.traits.some(tr => tr.id === 'secrets-of-mars'), 'Secrets of Mars retenu (règle générale p. 103)');
  assert.ok(!arme.traits.some(tr => tr.id === 'cognis'), 'aucun trait « cognis » inventé');
});

test('module pur : 0 import externe, pas d’export default, gel profond des données', () => {
  const src = readFileSync(join(racine, 'imperium/donnees/vehicules.js'), 'utf8');
  assert.ok(!/^\s*import\s/m.test(src), 'aucun import autorisé dans ce module de données');
  assert.ok(!/^\s*export\s+default/m.test(src), 'une seule exportation nommée attendue');
  assert.ok(Object.isFrozen(VEHICULES_CATALOGUE), 'VEHICULES_CATALOGUE doit être gelé');
  for (const v of VEHICULES_CATALOGUE) {
    assert.ok(Object.isFrozen(v), `véhicule gelé : ${v.id}`);
    assert.ok(Object.isFrozen(v.traits), `tableau traits gelé : ${v.id}`);
    for (const tr of v.traits) assert.ok(Object.isFrozen(tr), `trait gelé : ${v.id}/${tr.id}`);
    assert.ok(Object.isFrozen(v.armes), `tableau armes gelé : ${v.id}`);
    for (const a of v.armes) {
      assert.ok(Object.isFrozen(a), `arme gelée : ${v.id}/${a.id}`);
      assert.ok(Object.isFrozen(a.traits), `traits de l’arme gelés : ${a.id}`);
      for (const tr of a.traits) assert.ok(Object.isFrozen(tr), `trait d’arme gelé : ${a.id}/${tr.id}`);
    }
    for (const o of (v.options ?? [])) {
      assert.ok(Object.isFrozen(o), `option gelée : ${v.id}/${o.id}`);
      assert.ok(Object.isFrozen(o.traits), `traits d’option gelés : ${v.id}/${o.id}`);
      for (const tr of o.traits) assert.ok(Object.isFrozen(tr), `trait d’option gelé : ${v.id}/${o.id}/${tr.id}`);
    }
  }
});

test('resume en paraphrase française courte, sans recopier le texte anglais du livre', () => {
  // Heuristique : aucun extrait verbatim du livre (mots-outils anglais courants des blocs
  // de véhicules ; « test » est aussi un mot français, exclu de la liste).
  const extraitsInterdits = [/\bthe\b/i, /\band\b/i, /\byou\b/i, /\byour\b/i, /\bwithin\b/i, /\buntil\b/i, /\brange\b/i, /\bdamage\b/i, /\bcrew\b/i, /\bpassenger/i, /\bvehicle\b/i, /\bweapon\b/i, /\btarget\b/i, /\battack\b/i, /\barmour\b/i, /\bspeed\b/i, /\bsize\b/i, /\bavailability\b/i];
  const entrees = [];
  for (const v of VEHICULES_CATALOGUE) {
    entrees.push({ id: v.id, champs: [v.nom, v.resume, v.noteCoquille ?? ''] });
    for (const a of [...v.armes, ...(v.options ?? [])]) entrees.push({ id: `${v.id}/${a.id}`, champs: [a.nom, a.resume] });
  }
  for (const e of entrees) {
    for (const champ of e.champs) {
      for (const motif of extraitsInterdits) {
        assert.ok(!motif.test(champ), `${e.id} : reprise probable du texte anglais (${motif}) dans : ${champ}`);
      }
      assert.ok(champ.length <= 400, `${e.id} : texte trop long`);
    }
  }
  for (const v of VEHICULES_CATALOGUE) assert.ok(v.resume.length >= 20, `${v.id} : resume trop court`);
});
