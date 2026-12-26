// Imperium Maledictum : catalogue des pouvoirs psychiques Core tranche 2 (lot I15) — 30 pouvoirs
// des pages 177 à 184 du Core Book (Pyromancie p. 177-178, Télékinésie p. 179-181, Télépathie
// p. 182-184). Rien n'est inventé : chaque valeur de contrôle ci-dessous a été relevée à la main
// sur la page citée (page PDF = page imprimée, décalage 0).
import { test } from 'node:test';
import { strict as assert } from 'node:assert';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { POUVOIRS_CORE_2 } from '../../../imperium/donnees/pouvoirs-core-2.js';
import { DIFFICULTES, ETATS } from '../../../imperium/regles.js';

const racine = join(dirname(fileURLToPath(import.meta.url)), '../../..');

/**
 * Relevé du livre pour chaque pouvoir de p. 177-184 : page, nom anglais, discipline, astérisque
 * `*` (Overt, p. 166), Warp Rating, Difficulté (Easy +40 / Routine +20 / Challenging +0 /
 * Difficult -10 / Hard -20 / Very Hard -30, p. 188), Portée (Self / Immediate / Short / Medium /
 * Long / Special / 1 Mile per SL), cible, durée (Sustained = soutenu, p. 162), dégâts de base,
 * DR ajouté aux dégâts, états appliqués (ids de regles.js, p. 356-357).
 */
const LIVRE = [
  { id: 'cauterise', page: 177, nomEn: 'Cauterise', discipline: 'pyromancie', overt: true, warpRating: 3, difficulte: 'difficile', portee: 'immediate', cible: '1 créature', duree: 'Instantanée', soutenu: false, degatsBase: 4, ajouteDR: false, etats: [] },
  { id: 'command-flames', page: 177, nomEn: 'Command Flames', discipline: 'pyromancie', overt: false, warpRating: 3, difficulte: 'difficile', portee: 'longue', cible: 'Spécial', duree: 'Instantanée', soutenu: false, degatsBase: null, ajouteDR: false, etats: [] },
  { id: 'fire-storm', page: 177, nomEn: 'Fire Storm', discipline: 'pyromancie', overt: true, warpRating: 3, difficulte: 'ardu', portee: 'moyenne', cible: '1 zone', duree: 'Instantanée', soutenu: false, degatsBase: 6, ajouteDR: true, etats: ['enflamme'] },
  { id: 'inferno', page: 177, nomEn: 'Inferno', discipline: 'pyromancie', overt: true, warpRating: 3, difficulte: 'ardu', portee: 'longue', cible: 'Zones (jusqu’au DR)', duree: 'Soutenu', soutenu: true, degatsBase: null, ajouteDR: false, etats: ['enflamme'] },
  { id: 'molten-beam', page: 178, nomEn: 'Molten Beam', discipline: 'pyromancie', overt: true, warpRating: 3, difficulte: 'ardu', portee: 'longue', cible: '1 créature ou objet', duree: 'Instantanée', soutenu: false, degatsBase: 7, ajouteDR: true, etats: [] },
  { id: 'plasma-torch', page: 178, nomEn: 'Plasma Torch', discipline: 'pyromancie', overt: true, warpRating: 2, difficulte: 'intermediaire', portee: 'soi', cible: 'Soi', duree: 'Soutenu', soutenu: true, degatsBase: 4, ajouteDR: false, etats: ['enflamme'] },
  { id: 'pyrelight', page: 178, nomEn: 'Pyrelight', discipline: 'pyromancie', overt: true, warpRating: 3, difficulte: 'ardu', portee: 'special', cible: 'Soi', duree: 'Soutenu', soutenu: true, degatsBase: null, ajouteDR: false, etats: ['aveugle'] },
  { id: 'smouldercloud', page: 178, nomEn: 'Smouldercloud', discipline: 'pyromancie', overt: true, warpRating: 2, difficulte: 'intermediaire', portee: 'moyenne', cible: 'Zones (jusqu’au DR)', duree: 'Soutenu', soutenu: true, degatsBase: null, ajouteDR: false, etats: [] },
  { id: 'sunburst', page: 178, nomEn: 'Sunburst', discipline: 'pyromancie', overt: true, warpRating: 2, difficulte: 'intermediaire', portee: 'longue', cible: '1 zone', duree: 'Instantanée', soutenu: false, degatsBase: null, ajouteDR: false, etats: ['aveugle'] },
  { id: 'thermal-shroud', page: 178, nomEn: 'Thermal Shroud', discipline: 'pyromancie', overt: true, warpRating: 2, difficulte: 'accessible', portee: 'courte', cible: 'Alliés à portée', duree: 'Soutenu', soutenu: true, degatsBase: null, ajouteDR: false, etats: [] },
  { id: 'breach', page: 179, nomEn: 'Breach', discipline: 'telekinesis', overt: false, warpRating: 2, difficulte: 'intermediaire', portee: 'moyenne', cible: '1 objet', duree: 'Instantanée', soutenu: false, degatsBase: null, ajouteDR: false, etats: [] },
  { id: 'abjuration-mechanicum', page: 179, nomEn: 'Abjuration Mechanicum', discipline: 'telekinesis', overt: false, warpRating: 2, difficulte: 'accessible', portee: 'courte', cible: '1 machine', duree: 'Instantanée', soutenu: false, degatsBase: null, ajouteDR: false, etats: [] },
  { id: 'crush', page: 180, nomEn: 'Crush', discipline: 'telekinesis', overt: false, warpRating: 3, difficulte: 'ardu', portee: 'moyenne', cible: '1 créature', duree: 'Soutenu', soutenu: true, degatsBase: 3, ajouteDR: true, etats: ['entrave'] },
  { id: 'deflection', page: 180, nomEn: 'Deflection', discipline: 'telekinesis', overt: true, warpRating: 1, difficulte: 'facile', portee: 'soi', cible: 'Soi', duree: 'Soutenu', soutenu: true, degatsBase: null, ajouteDR: false, etats: [] },
  { id: 'gate-of-infinity', page: 180, nomEn: 'Gate of Infinity', discipline: 'telekinesis', overt: true, warpRating: 2, difficulte: 'intermediaire', portee: 'special', cible: 'Spécial', duree: 'Soutenu', soutenu: true, degatsBase: null, ajouteDR: false, etats: [] },
  { id: 'gravity-well', page: 180, nomEn: 'Gravity Well', discipline: 'telekinesis', overt: true, warpRating: 1, difficulte: 'facile', portee: 'soi', cible: 'Votre zone', duree: 'Soutenu', soutenu: true, degatsBase: null, ajouteDR: false, etats: [] },
  { id: 'impel', page: 181, nomEn: 'Impel', discipline: 'telekinesis', overt: false, warpRating: 2, difficulte: 'accessible', portee: 'courte', cible: '1 créature ou objet', duree: 'Instantanée', soutenu: false, degatsBase: null, ajouteDR: false, etats: ['a-terre'] },
  { id: 'psychic-barrier', page: 181, nomEn: 'Psychic Barrier', discipline: 'telekinesis', overt: false, warpRating: 3, difficulte: 'difficile', portee: 'moyenne', cible: '1 zone', duree: 'Soutenu', soutenu: true, degatsBase: null, ajouteDR: false, etats: [] },
  { id: 'psychic-maelstrom', page: 181, nomEn: 'Psychic Maelstrom', discipline: 'telekinesis', overt: true, warpRating: 2, difficulte: 'accessible', portee: 'soi', cible: 'Votre zone', duree: 'Soutenu', soutenu: true, degatsBase: null, ajouteDR: false, etats: ['a-terre'] },
  { id: 'vortex-of-doom', page: 181, nomEn: 'Vortex of Doom', discipline: 'telekinesis', overt: true, warpRating: 4, difficulte: 'tres-ardu', portee: 'moyenne', cible: '1 zone', duree: 'Soutenu', soutenu: true, degatsBase: null, ajouteDR: false, etats: ['sonne'] },
  { id: 'beacon', page: 182, nomEn: 'Beacon', discipline: 'telepathie', overt: false, warpRating: 3, difficulte: 'ardu', portee: 'moyenne', cible: '1 créature', duree: 'Soutenu', soutenu: true, degatsBase: null, ajouteDR: false, etats: [] },
  { id: 'compel', page: 182, nomEn: 'Compel', discipline: 'telepathie', overt: false, warpRating: 2, difficulte: 'accessible', portee: 'courte', cible: '1 créature', duree: 'Instantanée', soutenu: false, degatsBase: null, ajouteDR: false, etats: [] },
  { id: 'dominate', page: 182, nomEn: 'Dominate', discipline: 'telepathie', overt: false, warpRating: 3, difficulte: 'ardu', portee: 'moyenne', cible: '1 créature', duree: 'Soutenu', soutenu: true, degatsBase: null, ajouteDR: false, etats: [] },
  { id: 'erasure', page: 182, nomEn: 'Erasure', discipline: 'telepathie', overt: false, warpRating: 2, difficulte: 'accessible', portee: 'courte', cible: '1 créature', duree: 'Instantanée', soutenu: false, degatsBase: null, ajouteDR: false, etats: [] },
  { id: 'mental-interrogation', page: 183, nomEn: 'Mental Interrogation', discipline: 'telepathie', overt: false, warpRating: 2, difficulte: 'intermediaire', portee: 'courte', cible: '1 créature', duree: 'Soutenu', soutenu: true, degatsBase: null, ajouteDR: false, etats: [] },
  { id: 'nightshroud', page: 183, nomEn: 'Nightshroud', discipline: 'telepathie', overt: true, warpRating: 2, difficulte: 'intermediaire', portee: 'soi', cible: 'Votre zone', duree: 'Soutenu', soutenu: true, degatsBase: null, ajouteDR: false, etats: [] },
  { id: 'psychic-fortitude', page: 183, nomEn: 'Psychic Fortitude', discipline: 'telepathie', overt: false, warpRating: 3, difficulte: 'ardu', portee: 'courte', cible: 'Alliés (jusqu’au DR)', duree: 'Soutenu', soutenu: true, degatsBase: null, ajouteDR: false, etats: [] },
  { id: 'psychic-shriek', page: 184, nomEn: 'Psychic Shriek', discipline: 'telepathie', overt: true, warpRating: 3, difficulte: 'difficile', portee: 'moyenne', cible: '2 zones', duree: 'Instantanée', soutenu: false, degatsBase: null, ajouteDR: false, etats: [] },
  { id: 'telepathic-link', page: 184, nomEn: 'Telepathic Link', discipline: 'telepathie', overt: false, warpRating: 3, difficulte: 'ardu', portee: 'longue', cible: 'Alliés (jusqu’au DR)', duree: 'Soutenu', soutenu: true, degatsBase: null, ajouteDR: false, etats: [] },
  { id: 'terrifying-visions', page: 184, nomEn: 'Terrifying Visions', discipline: 'telepathie', overt: false, warpRating: 3, difficulte: 'ardu', portee: 'moyenne', cible: '1 créature', duree: 'Soutenu', soutenu: true, degatsBase: null, ajouteDR: false, etats: ['effraye'] }
];

const DISCIPLINES_VALides = ['pyromancie', 'telekinesis', 'telepathie'];
const PORTEES_VALides = ['soi', 'immediate', 'courte', 'moyenne', 'longue', 'extreme', 'special'];
const ETATS_CONNUS = new Set(ETATS.map(e => e.id));

test('exhaustivité p. 177-184 : les 30 pouvoirs relevés dans le livre sont tous présents, dans l’ordre', () => {
  assert.equal(POUVOIRS_CORE_2.length, 30, '30 pouvoirs avec un Warp Rating relevés sur p. 177-184');
  assert.deepEqual(POUVOIRS_CORE_2.map(p => p.id), LIVRE.map(p => p.id));
  const parDiscipline = { pyromancie: 10, telekinesis: 10, telepathie: 10 };
  for (const [discipline, attendu] of Object.entries(parDiscipline)) {
    assert.equal(POUVOIRS_CORE_2.filter(p => p.discipline === discipline).length, attendu, `discipline ${discipline}`);
  }
});

test('unicité des id et des noms anglais', () => {
  const ids = POUVOIRS_CORE_2.map(p => p.id);
  assert.equal(new Set(ids).size, ids.length, 'id en double');
  const nomsEn = POUVOIRS_CORE_2.map(p => p.nomEn);
  assert.equal(new Set(nomsEn).size, nomsEn.length, 'nomEn en double');
  for (const id of ids) assert.match(id, /^[a-z0-9-]+$/, `slug sans accents attendu : ${id}`);
});

test('schéma complet et typé de chaque entrée', () => {
  for (const p of POUVOIRS_CORE_2) {
    assert.equal(typeof p.nom, 'string', p.id);
    assert.ok(p.nom.length > 0 && !/[A-Z]{3,}/.test(p.nom), `nom français attendu : ${p.id}`);
    assert.equal(typeof p.nomEn, 'string', p.id);
    assert.ok(DISCIPLINES_VALides.includes(p.discipline), `${p.id} : discipline inconnue ${p.discipline}`);
    assert.equal(typeof p.overt, 'boolean', p.id);
    assert.ok(Number.isInteger(p.warpRating) && p.warpRating >= 1, `${p.id} : warpRating entier >= 1`);
    assert.ok(Object.hasOwn(DIFFICULTES, p.difficulte), `${p.id} : difficulte inconnue ${p.difficulte}`);
    assert.ok(PORTEES_VALides.includes(p.portee), `${p.id} : portee inconnue ${p.portee}`);
    assert.equal(typeof p.cible, 'string', p.id);
    assert.ok(p.cible.length > 0, p.id);
    assert.equal(typeof p.duree, 'string', p.id);
    assert.ok(p.duree.length > 0, p.id);
    assert.equal(typeof p.soutenu, 'boolean', p.id);
    assert.ok(p.degatsBase === null || (Number.isInteger(p.degatsBase) && p.degatsBase >= 0), `${p.id} : degatsBase`);
    assert.equal(typeof p.ajouteDR, 'boolean', p.id);
    assert.ok(Array.isArray(p.etats), p.id);
    for (const e of p.etats) assert.ok(ETATS_CONNUS.has(e), `${p.id} : état inconnu ${e}`);
    assert.equal(typeof p.resume, 'string', p.id);
    assert.ok(p.resume.length >= 20, `${p.id} : resume trop court`);
    assert.match(p.source, /^Livre de base p\. \d+$/, `${p.id} : source`);
  }
});

test('chaque pouvoir correspond au relevé page par page du livre (p. 177-184)', () => {
  const parId = new Map(POUVOIRS_CORE_2.map(p => [p.id, p]));
  for (const attendu of LIVRE) {
    const p = parId.get(attendu.id);
    assert.ok(p, `pouvoir absent du catalogue : ${attendu.id} (${attendu.nomEn}, p. ${attendu.page})`);
    assert.equal(p.nomEn, attendu.nomEn, `${attendu.id} : nomEn`);
    assert.equal(p.discipline, attendu.discipline, `${attendu.id} : discipline`);
    assert.equal(p.overt, attendu.overt, `${attendu.id} : overt (astérisque * du livre, p. 166)`);
    assert.equal(p.warpRating, attendu.warpRating, `${attendu.id} : warpRating`);
    assert.equal(p.difficulte, attendu.difficulte, `${attendu.id} : difficulte`);
    assert.equal(p.portee, attendu.portee, `${attendu.id} : portee`);
    assert.equal(p.cible, attendu.cible, `${attendu.id} : cible`);
    assert.equal(p.duree, attendu.duree, `${attendu.id} : duree`);
    assert.equal(p.soutenu, attendu.soutenu, `${attendu.id} : soutenu (Sustained, p. 162)`);
    assert.equal(p.degatsBase, attendu.degatsBase, `${attendu.id} : degatsBase`);
    assert.equal(p.ajouteDR, attendu.ajouteDR, `${attendu.id} : ajouteDR`);
    assert.deepEqual(p.etats, attendu.etats, `${attendu.id} : etats`);
    assert.equal(p.source, `Livre de base p. ${attendu.page}`, `${attendu.id} : source`);
  }
});

test('overt est cohérent avec l’astérisque * du livre et soutenu avec Sustained', () => {
  // Relevé des astérisques p. 177-184 : 16 pouvoirs Overt.
  const overtReleves = LIVRE.filter(p => p.overt).map(p => p.id);
  assert.equal(overtReleves.length, 16);
  assert.deepEqual(POUVOIRS_CORE_2.filter(p => p.overt).map(p => p.id).sort(), [...overtReleves].sort());
  const soutenusReleves = LIVRE.filter(p => p.soutenu).map(p => p.id);
  assert.deepEqual(POUVOIRS_CORE_2.filter(p => p.soutenu).map(p => p.id).sort(), [...soutenusReleves].sort());
  for (const p of POUVOIRS_CORE_2) {
    assert.equal(p.soutenu, p.duree === 'Soutenu', `${p.id} : soutenu cohérent avec la durée`);
  }
});

test('source couvre exactement les pages 177 à 184, sans trou ni page hors tranche', () => {
  const pages = POUVOIRS_CORE_2.map(p => Number(p.source.match(/p\. (\d+)/)[1]));
  for (const page of pages) assert.ok(page >= 177 && page <= 184, `page hors tranche : ${page}`);
  assert.deepEqual([...new Set(pages)].sort((a, b) => a - b), [177, 178, 179, 180, 181, 182, 183, 184]);
});

test('module pur : 0 import externe et gel des données', () => {
  const src = readFileSync(join(racine, 'imperium/donnees/pouvoirs-core-2.js'), 'utf8');
  assert.ok(!/^\s*import\s/m.test(src), 'aucun import autorisé dans ce module de données');
  assert.ok(!/^\s*export\s+default/m.test(src), 'une seule exportation nommée attendue');
  assert.ok(Object.isFrozen(POUVOIRS_CORE_2), 'POUVOIRS_CORE_2 doit être gelé');
  for (const p of POUVOIRS_CORE_2) assert.ok(Object.isFrozen(p), `entrée gelée : ${p.id}`);
});

test('resume en paraphrase française courte, sans recopier le texte anglais du livre', () => {
  // Heuristique : aucun extrait verbatim du livre (mots-outils anglais courants des blocs de
  // pouvoirs ; « test » est aussi un mot français, exclu de la liste).
  const extraitsInterdits = [/\bthe\b/i, /\band\b/i, /\byou\b/i, /\byour\b/i, /\bwithin\b/i, /\buntil\b/i, /\bwarp rating\b/i, /\bdifficulty\b/i, /\brange\b/i, /\btarget\b/i, /\bduration\b/i, /\bsustained\b/i, /\binstant\b/i];
  for (const p of POUVOIRS_CORE_2) {
    for (const motif of extraitsInterdits) {
      assert.ok(!motif.test(p.resume), `${p.id} : reprise probable du texte anglais dans le resume (${motif})`);
    }
    assert.ok(p.resume.length <= 400, `${p.id} : resume trop long`);
  }
});
