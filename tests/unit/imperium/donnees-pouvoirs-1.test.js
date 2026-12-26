// Imperium Maledictum : catalogue des pouvoirs psychiques Core tranche 1 (lot I14) — 41 pouvoirs
// des pages 166 à 176 du Core Book (pouvoirs mineurs p. 166-171, Biomancie p. 171-173, Divination
// p. 174-176). Rien n'est inventé : chaque valeur de contrôle ci-dessous a été relevée à la main
// sur la page citée (page PDF = page imprimée, décalage 0).
import { test } from 'node:test';
import { strict as assert } from 'node:assert';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { POUVOIRS_CORE_1 } from '../../../imperium/donnees/pouvoirs-core-1.js';
import { DIFFICULTES, ETATS } from '../../../imperium/regles.js';

const racine = join(dirname(fileURLToPath(import.meta.url)), '../../..');

/**
 * Relevé du livre pour chaque pouvoir de p. 166-176 : page, nom anglais, discipline, astérisque
 * `*` (Overt, p. 166), Warp Rating, Difficulté (Easy +40 / Routine +20 / Challenging +0 /
 * Difficult -10 / Hard -20 / Very Hard -30, p. 188), Portée (Self / Immediate / Short / Medium /
 * Special), cible, durée (Sustained = soutenu, p. 162), dégâts de base, DR ajouté aux dégâts,
 * états appliqués (ids de regles.js, p. 356-357).
 */
const LIVRE = [
  { id: 'convocation-de-la-vermine', page: 166, nomEn: 'Call Vermin', discipline: 'mineur', overt: false, warpRating: 2, difficulte: 'intermediaire', portee: 'moyenne', cible: 'Spécial (essaim dans 1 zone)', duree: 'Soutenu', soutenu: true, degatsBase: null, ajouteDR: false, etats: [] },
  { id: 'combustion', page: 167, nomEn: 'Combustion', discipline: 'mineur', overt: false, warpRating: 2, difficulte: 'accessible', portee: 'moyenne', cible: '1 objet', duree: 'Instantanée', soutenu: false, degatsBase: null, ajouteDR: false, etats: ['enflamme'] },
  { id: 'presence-angoissante', page: 167, nomEn: 'Dread Presence', discipline: 'mineur', overt: true, warpRating: 2, difficulte: 'intermediaire', portee: 'soi', cible: 'Votre zone', duree: 'Soutenu', soutenu: true, degatsBase: null, ajouteDR: false, etats: ['effraye'] },
  { id: 'douleur-emoussee', page: 167, nomEn: 'Dull Pain', discipline: 'mineur', overt: false, warpRating: 2, difficulte: 'accessible', portee: 'courte', cible: 'Créatures (jusqu’au DR)', duree: 'Soutenu', soutenu: true, degatsBase: null, ajouteDR: false, etats: [] },
  { id: 'levitation', page: 167, nomEn: 'Float', discipline: 'mineur', overt: true, warpRating: 2, difficulte: 'accessible', portee: 'immediate', cible: 'Soi ou 1 objet', duree: 'Soutenu', soutenu: true, degatsBase: null, ajouteDR: false, etats: [] },
  { id: 'ignition', page: 168, nomEn: 'Ignite', discipline: 'mineur', overt: true, warpRating: 1, difficulte: 'facile', portee: 'soi', cible: 'Soi', duree: 'Soutenu', soutenu: true, degatsBase: null, ajouteDR: false, etats: [] },
  { id: 'mauvais-presage', page: 168, nomEn: 'Ill Omen', discipline: 'mineur', overt: false, warpRating: 2, difficulte: 'intermediaire', portee: 'moyenne', cible: '1 zone', duree: 'Soutenu', soutenu: true, degatsBase: null, ajouteDR: false, etats: [] },
  { id: 'malefice', page: 168, nomEn: 'Jinx', discipline: 'mineur', overt: false, warpRating: 2, difficulte: 'intermediaire', portee: 'moyenne', cible: '1 créature', duree: 'Instantanée', soutenu: false, degatsBase: null, ajouteDR: false, etats: [] },
  { id: 'chance', page: 168, nomEn: 'Luck', discipline: 'mineur', overt: false, warpRating: 1, difficulte: 'intermediaire', portee: 'soi', cible: 'Soi', duree: 'Instantanée', soutenu: false, degatsBase: null, ajouteDR: false, etats: [] },
  { id: 'accalmie', page: 168, nomEn: 'Lull', discipline: 'mineur', overt: false, warpRating: 3, difficulte: 'difficile', portee: 'courte', cible: '1 créature', duree: 'Soutenu', soutenu: true, degatsBase: null, ajouteDR: false, etats: ['inconscient'] },
  { id: 'nova', page: 169, nomEn: 'Nova', discipline: 'mineur', overt: true, warpRating: 3, difficulte: 'difficile', portee: 'soi', cible: 'Votre zone', duree: 'Instantanée', soutenu: false, degatsBase: 4, ajouteDR: true, etats: ['a-terre'] },
  { id: 'sens-preternaturels', page: 169, nomEn: 'Preternatural Senses', discipline: 'mineur', overt: false, warpRating: 2, difficulte: 'accessible', portee: 'soi', cible: 'Soi', duree: 'Soutenu', soutenu: true, degatsBase: null, ajouteDR: false, etats: [] },
  { id: 'scrutation-psychique', page: 169, nomEn: 'Psychic Scrutiny', discipline: 'mineur', overt: false, warpRating: 1, difficulte: 'facile', portee: 'courte', cible: '1 créature', duree: 'Instantanée', soutenu: false, degatsBase: null, ajouteDR: false, etats: [] },
  { id: 'statique-psychique', page: 169, nomEn: 'Psychic Static', discipline: 'mineur', overt: false, warpRating: 1, difficulte: 'facile', portee: 'soi', cible: 'Soi', duree: 'Soutenu', soutenu: true, degatsBase: null, ajouteDR: false, etats: [] },
  { id: 'regard-brulant', page: 169, nomEn: 'Scalding Glance', discipline: 'mineur', overt: false, warpRating: 2, difficulte: 'intermediaire', portee: 'moyenne', cible: 'Spécial (liquide)', duree: 'Soutenu', soutenu: true, degatsBase: null, ajouteDR: false, etats: [] },
  { id: 'sceller-les-plaies', page: 170, nomEn: 'Seal Wounds', discipline: 'mineur', overt: true, warpRating: 2, difficulte: 'accessible', portee: 'immediate', cible: '1 créature', duree: 'Instantanée', soutenu: false, degatsBase: null, ajouteDR: false, etats: [] },
  { id: 'brulure', page: 170, nomEn: 'Sear', discipline: 'mineur', overt: false, warpRating: 3, difficulte: 'difficile', portee: 'moyenne', cible: '1 objet', duree: 'Soutenu', soutenu: true, degatsBase: null, ajouteDR: false, etats: [] },
  { id: 'chatiment', page: 170, nomEn: 'Smite', discipline: 'mineur', overt: true, warpRating: 2, difficulte: 'difficile', portee: 'moyenne', cible: '1 créature', duree: 'Instantanée', soutenu: false, degatsBase: 2, ajouteDR: true, etats: [] },
  { id: 'vision-des-ames', page: 170, nomEn: 'Soulsight', discipline: 'mineur', overt: false, warpRating: 2, difficulte: 'intermediaire', portee: 'moyenne', cible: 'Soi', duree: 'Soutenu', soutenu: true, degatsBase: null, ajouteDR: false, etats: [] },
  { id: 'spasme', page: 171, nomEn: 'Spasm', discipline: 'mineur', overt: false, warpRating: 2, difficulte: 'accessible', portee: 'courte', cible: '1 créature', duree: 'Soutenu', soutenu: true, degatsBase: null, ajouteDR: false, etats: [] },
  { id: 'mains-spectrales', page: 171, nomEn: 'Spectral Hands', discipline: 'mineur', overt: false, warpRating: 2, difficulte: 'accessible', portee: 'courte', cible: 'Spécial (objets)', duree: 'Soutenu', soutenu: true, degatsBase: null, ajouteDR: false, etats: [] },
  { id: 'affliction', page: 171, nomEn: 'Affliction', discipline: 'biomancie', overt: false, warpRating: 3, difficulte: 'difficile', portee: 'courte', cible: '1 créature', duree: 'Soutenu', soutenu: true, degatsBase: null, ajouteDR: false, etats: ['aveugle', 'assourdi', 'extenue', 'empoisonne', 'sonne'] },
  { id: 'eclair-vital', page: 172, nomEn: 'Bio-Lightning', discipline: 'biomancie', overt: true, warpRating: 3, difficulte: 'ardu', portee: 'moyenne', cible: '1 créature', duree: 'Instantanée', soutenu: false, degatsBase: 4, ajouteDR: true, etats: ['sonne'] },
  { id: 'purification', page: 172, nomEn: 'Cleanse', discipline: 'biomancie', overt: true, warpRating: 3, difficulte: 'difficile', portee: 'immediate', cible: '1 créature', duree: 'Instantanée', soutenu: false, degatsBase: null, ajouteDR: false, etats: [] },
  { id: 'chair-ferrocrete', page: 172, nomEn: 'Ferrocrete Flesh', discipline: 'biomancie', overt: true, warpRating: 3, difficulte: 'intermediaire', portee: 'immediate', cible: '1 créature', duree: 'Soutenu', soutenu: true, degatsBase: null, ajouteDR: false, etats: [] },
  { id: 'hemorragie', page: 172, nomEn: 'Haemorrhage', discipline: 'biomancie', overt: false, warpRating: 2, difficulte: 'intermediaire', portee: 'courte', cible: '1 créature', duree: 'Instantanée', soutenu: false, degatsBase: 2, ajouteDR: false, etats: ['hemorragique'] },
  { id: 'membre-de-fer', page: 172, nomEn: 'Iron Limb', discipline: 'biomancie', overt: true, warpRating: 1, difficulte: 'facile', portee: 'soi', cible: 'Soi', duree: 'Soutenu', soutenu: true, degatsBase: null, ajouteDR: false, etats: [] },
  { id: 'sangsue-de-vie', page: 172, nomEn: 'Life Leech', discipline: 'biomancie', overt: true, warpRating: 4, difficulte: 'tres-ardu', portee: 'moyenne', cible: '1 créature', duree: 'Soutenu', soutenu: true, degatsBase: 3, ajouteDR: false, etats: [] },
  { id: 'emballement-metabolique', page: 173, nomEn: 'Metabolic Overdrive', discipline: 'biomancie', overt: true, warpRating: 2, difficulte: 'intermediaire', portee: 'courte', cible: 'Créatures (jusqu’au DR)', duree: 'Soutenu', soutenu: true, degatsBase: null, ajouteDR: false, etats: [] },
  { id: 'faconner-la-chair', page: 173, nomEn: 'Shape Flesh', discipline: 'biomancie', overt: true, warpRating: 1, difficulte: 'facile', portee: 'immediate', cible: '1 créature', duree: 'Permanente', soutenu: false, degatsBase: null, ajouteDR: false, etats: ['sonne'] },
  { id: 'fletrissement', page: 173, nomEn: 'Wither', discipline: 'biomancie', overt: true, warpRating: 2, difficulte: 'accessible', portee: 'soi', cible: 'Votre zone', duree: 'Instantanée', soutenu: false, degatsBase: null, ajouteDR: false, etats: ['empoisonne'] },
  { id: 'brise-armure', page: 174, nomEn: 'Armour Bane', discipline: 'divination', overt: false, warpRating: 2, difficulte: 'intermediaire', portee: 'courte', cible: '1 arme', duree: 'Soutenu', soutenu: true, degatsBase: null, ajouteDR: false, etats: [] },
  { id: 'radiesthesie', page: 174, nomEn: 'Dowsing', discipline: 'divination', overt: false, warpRating: 3, difficulte: 'difficile', portee: 'special', cible: 'Spécial (objet, créature ou type recherché)', duree: 'Soutenu', soutenu: true, degatsBase: null, ajouteDR: false, etats: [] },
  { id: 'premonition', page: 174, nomEn: 'Forewarning', discipline: 'divination', overt: false, warpRating: 2, difficulte: 'accessible', portee: 'soi', cible: 'Soi', duree: 'Soutenu', soutenu: true, degatsBase: null, ajouteDR: false, etats: [] },
  { id: 'timing-parfait', page: 174, nomEn: 'Perfect Timing', discipline: 'divination', overt: false, warpRating: 2, difficulte: 'intermediaire', portee: 'courte', cible: 'Alliés (jusqu’au DR)', duree: 'Instantanée', soutenu: false, degatsBase: null, ajouteDR: false, etats: [] },
  { id: 'prescience', page: 175, nomEn: 'Prescience', discipline: 'divination', overt: false, warpRating: 1, difficulte: 'facile', portee: 'soi', cible: 'Soi', duree: 'Spéciale', soutenu: false, degatsBase: null, ajouteDR: false, etats: [] },
  { id: 'psychometrie', page: 175, nomEn: 'Psychometry', discipline: 'divination', overt: true, warpRating: 1, difficulte: 'facile', portee: 'immediate', cible: '1 objet ou zone', duree: '1 minute', soutenu: false, degatsBase: null, ajouteDR: false, etats: [] },
  { id: 'interroger-le-warp', page: 175, nomEn: 'Question the Warp', discipline: 'divination', overt: true, warpRating: 1, difficulte: 'intermediaire', portee: 'soi', cible: 'Soi', duree: '1 minute', soutenu: false, degatsBase: null, ajouteDR: false, etats: [] },
  { id: 'regard-de-voyance', page: 176, nomEn: 'Scrying Gaze', discipline: 'divination', overt: true, warpRating: 1, difficulte: 'facile', portee: 'special', cible: '1 créature, objet ou lieu déjà observé', duree: '1 minute', soutenu: false, degatsBase: null, ajouteDR: false, etats: [] },
  { id: 'tordre-le-destin', page: 176, nomEn: 'Twist Fate', discipline: 'divination', overt: false, warpRating: 2, difficulte: 'accessible', portee: 'courte', cible: '1 créature', duree: 'Instantanée', soutenu: false, degatsBase: null, ajouteDR: false, etats: [] },
  { id: 'sentinelle', page: 176, nomEn: 'Watchward', discipline: 'divination', overt: false, warpRating: 2, difficulte: 'accessible', portee: 'soi', cible: 'Soi', duree: 'Soutenu', soutenu: true, degatsBase: null, ajouteDR: false, etats: [] }
];

const DISCIPLINES_VALides = ['mineur', 'biomancie', 'divination'];
const PORTEES_VALides = ['soi', 'immediate', 'courte', 'moyenne', 'longue', 'extreme', 'special'];
const ETATS_CONNUS = new Set(ETATS.map(e => e.id));

test('exhaustivité p. 166-176 : les 41 pouvoirs relevés dans le livre sont tous présents, dans l’ordre', () => {
  assert.equal(POUVOIRS_CORE_1.length, 41, '41 pouvoirs avec un Warp Rating relevés sur p. 166-176');
  assert.deepEqual(POUVOIRS_CORE_1.map(p => p.id), LIVRE.map(p => p.id));
  const parDiscipline = { mineur: 21, biomancie: 10, divination: 10 };
  for (const [discipline, attendu] of Object.entries(parDiscipline)) {
    assert.equal(POUVOIRS_CORE_1.filter(p => p.discipline === discipline).length, attendu, `discipline ${discipline}`);
  }
});

test('unicité des id et des noms anglais', () => {
  const ids = POUVOIRS_CORE_1.map(p => p.id);
  assert.equal(new Set(ids).size, ids.length, 'id en double');
  const nomsEn = POUVOIRS_CORE_1.map(p => p.nomEn);
  assert.equal(new Set(nomsEn).size, nomsEn.length, 'nomEn en double');
  for (const id of ids) assert.match(id, /^[a-z0-9-]+$/, `slug sans accents attendu : ${id}`);
});

test('schéma complet et typé de chaque entrée', () => {
  for (const p of POUVOIRS_CORE_1) {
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

test('chaque pouvoir correspond au relevé page par page du livre (p. 166-176)', () => {
  const parId = new Map(POUVOIRS_CORE_1.map(p => [p.id, p]));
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
  // Relevé des astérisques p. 166-176 : 17 pouvoirs Overt.
  const overtReleves = LIVRE.filter(p => p.overt).map(p => p.id);
  assert.equal(overtReleves.length, 17);
  assert.deepEqual(POUVOIRS_CORE_1.filter(p => p.overt).map(p => p.id).sort(), [...overtReleves].sort());
  const soutenusReleves = LIVRE.filter(p => p.soutenu).map(p => p.id);
  assert.deepEqual(POUVOIRS_CORE_1.filter(p => p.soutenu).map(p => p.id).sort(), [...soutenusReleves].sort());
  for (const p of POUVOIRS_CORE_1) {
    assert.equal(p.soutenu, p.duree === 'Soutenu', `${p.id} : soutenu cohérent avec la durée`);
  }
});

test('source couvre exactement les pages 166 à 176, sans trou ni page hors tranche', () => {
  const pages = POUVOIRS_CORE_1.map(p => Number(p.source.match(/p\. (\d+)/)[1]));
  for (const page of pages) assert.ok(page >= 166 && page <= 176, `page hors tranche : ${page}`);
  assert.deepEqual([...new Set(pages)].sort((a, b) => a - b), [166, 167, 168, 169, 170, 171, 172, 173, 174, 175, 176]);
});

test('module pur : 0 import externe et gel des données', () => {
  const src = readFileSync(join(racine, 'imperium/donnees/pouvoirs-core-1.js'), 'utf8');
  assert.ok(!/^\s*import\s/m.test(src), 'aucun import autorisé dans ce module de données');
  assert.ok(!/^\s*export\s+default/m.test(src), 'une seule exportation nommée attendue');
  assert.ok(Object.isFrozen(POUVOIRS_CORE_1), 'POUVOIRS_CORE_1 doit être gelé');
  for (const p of POUVOIRS_CORE_1) assert.ok(Object.isFrozen(p), `entrée gelée : ${p.id}`);
});

test('resume en paraphrase française courte, sans recopier le texte anglais du livre', () => {
  // Heuristique : aucun extrait verbatim du livre (mots-outils anglais courants des blocs de
  // pouvoirs ; « test » est aussi un mot français, exclu de la liste).
  const extraitsInterdits = [/\bthe\b/i, /\band\b/i, /\byou\b/i, /\byour\b/i, /\bwithin\b/i, /\buntil\b/i, /\bwarp rating\b/i, /\bdifficulty\b/i, /\brange\b/i, /\btarget\b/i, /\bduration\b/i, /\bsustained\b/i, /\binstant\b/i];
  for (const p of POUVOIRS_CORE_1) {
    for (const motif of extraitsInterdits) {
      assert.ok(!motif.test(p.resume), `${p.id} : reprise probable du texte anglais dans le resume (${motif})`);
    }
    assert.ok(p.resume.length <= 400, `${p.id} : resume trop long`);
  }
});
