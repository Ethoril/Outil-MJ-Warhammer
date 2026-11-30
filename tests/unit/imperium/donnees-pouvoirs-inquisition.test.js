// Imperium Maledictum : catalogue des 20 pouvoirs psychiques de l'Inquisition Player's Guide
// (p. 68-75) et table « Discern Falsehoods » (p. 71). Rien n'est inventé : chaque valeur de
// contrôle ci-dessous a été relevée à la main sur la page citée (page PDF = page imprimée,
// décalage 0).
import { test } from 'node:test';
import { strict as assert } from 'node:assert';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { POUVOIRS_INQUISITION, TABLE_DISCERN_FALSEHOODS } from '../../../imperium/donnees/pouvoirs-inquisition.js';
import { POUVOIRS_CORE_1 } from '../../../imperium/donnees/pouvoirs-core-1.js';
import { POUVOIRS_CORE_2 } from '../../../imperium/donnees/pouvoirs-core-2.js';
import { DIFFICULTES, ETATS } from '../../../imperium/regles.js';

const racine = join(dirname(fileURLToPath(import.meta.url)), '../../..');

/**
 * Relevé du livre pour chaque pouvoir de p. 68-75 : page, nom anglais, discipline, astérisque
 * `*` (Overt, p. 68), Warp Rating, Difficulté (Easy +40 / Average +20 / Challenging +0 /
 * Difficult -10 / Hard -20 / Very Hard -30, p. 188 du Core), Portée (Self / Immediate / Short /
 * Medium / Long / Special / Immediate-1 metre per SL / 1 Zone per SL), cible, durée
 * (Sustained = soutenu), dégâts de base, DR ajouté aux dégâts, états appliqués (ids de
 * regles.js, p. 356-357 du Core : Deafened, Frightened, Restrained, Overburdened, Bleeding).
 */
const LIVRE = [
  { id: 'manipulation-auditive', page: 68, nomEn: 'Auditory Manipulation', discipline: 'mineur', overt: false, warpRating: 3, difficulte: 'difficile', portee: 'longue', cible: '1 créature', duree: 'Soutenu', soutenu: true, degatsBase: null, ajouteDR: false, etats: ['assourdi'] },
  { id: 'graine-de-code', page: 68, nomEn: 'Cipher Seed', discipline: 'mineur', overt: false, warpRating: 1, difficulte: 'facile', portee: 'immediate', cible: '1 créature', duree: 'Permanente', soutenu: false, degatsBase: null, ajouteDR: false, etats: [] },
  { id: 'eclair-de-force', page: 69, nomEn: 'Force Bolt', discipline: 'mineur', overt: false, warpRating: 2, difficulte: 'difficile', portee: 'longue', cible: '1 créature ou objet', duree: 'Instantanée', soutenu: false, degatsBase: 6, ajouteDR: true, etats: [] },
  { id: 'directive-d-immolation', page: 69, nomEn: 'Immolation Directive', discipline: 'mineur', overt: false, warpRating: 2, difficulte: 'intermediaire', portee: 'special', cible: '1 objet', duree: 'Permanente', soutenu: false, degatsBase: null, ajouteDR: false, etats: [] },
  { id: 'marque', page: 69, nomEn: 'Mark', discipline: 'mineur', overt: true, warpRating: 2, difficulte: 'accessible', portee: 'immediate', cible: '1 créature ou objet', duree: '1 jour par DR', soutenu: false, degatsBase: null, ajouteDR: false, etats: [] },
  { id: 'panique-induite', page: 70, nomEn: 'Induce Panic', discipline: 'biomancie', overt: false, warpRating: 3, difficulte: 'ardu', portee: 'moyenne', cible: '1 créature', duree: 'Soutenu', soutenu: true, degatsBase: null, ajouteDR: false, etats: ['effraye'] },
  { id: 'ossification', page: 70, nomEn: 'Ossify', discipline: 'biomancie', overt: false, warpRating: 3, difficulte: 'ardu', portee: 'moyenne', cible: '1 créature', duree: 'Soutenu', soutenu: true, degatsBase: null, ajouteDR: false, etats: ['surcharge', 'entrave'] },
  { id: 'secousse-stimulante', page: 70, nomEn: 'Stimulating Jolt', discipline: 'biomancie', overt: true, warpRating: 3, difficulte: 'difficile', portee: 'immediate', cible: '1 créature', duree: '1 round par DR', soutenu: false, degatsBase: null, ajouteDR: false, etats: [] },
  { id: 'discerner-les-mensonges', page: 71, nomEn: 'Discern Falsehoods', discipline: 'divination', overt: true, warpRating: 1, difficulte: 'intermediaire', portee: 'soi', cible: 'Votre zone', duree: 'Soutenu', soutenu: true, degatsBase: null, ajouteDR: false, etats: ['hemorragique'] },
  { id: 'pisteur', page: 72, nomEn: 'Pathfinder', discipline: 'divination', overt: false, warpRating: 2, difficulte: 'intermediaire', portee: 'courte', cible: '1 créature', duree: 'Soutenu', soutenu: true, degatsBase: null, ajouteDR: false, etats: [] },
  { id: 'regard-penetrant', page: 72, nomEn: 'Piercing Sight', discipline: 'divination', overt: true, warpRating: 3, difficulte: 'difficile', portee: 'soi', cible: 'Soi', duree: 'Soutenu', soutenu: true, degatsBase: null, ajouteDR: false, etats: [] },
  { id: 'impregner-de-flamme', page: 72, nomEn: 'Impart Flame', discipline: 'pyromancie', overt: true, warpRating: 2, difficulte: 'intermediaire', portee: 'special', cible: '1 objet', duree: '1 heure par DR', soutenu: false, degatsBase: 3, ajouteDR: false, etats: ['enflamme'] },
  { id: 'traverser-le-feu', page: 73, nomEn: 'Pass Through Fire', discipline: 'pyromancie', overt: true, warpRating: 2, difficulte: 'intermediaire', portee: 'special', cible: 'Spécial', duree: 'Instantanée', soutenu: false, degatsBase: null, ajouteDR: false, etats: [] },
  { id: 'cercle-de-feu', page: 73, nomEn: 'Circle of Fire', discipline: 'pyromancie', overt: true, warpRating: 3, difficulte: 'difficile', portee: 'moyenne', cible: '1 zone', duree: 'Soutenu', soutenu: true, degatsBase: 3, ajouteDR: true, etats: [] },
  { id: 'fardeau', page: 73, nomEn: 'Burden', discipline: 'telekinesis', overt: false, warpRating: 4, difficulte: 'tres-ardu', portee: 'moyenne', cible: 'Créatures (jusqu’au bonus de FM)', duree: 'Soutenu', soutenu: true, degatsBase: null, ajouteDR: false, etats: ['surcharge'] },
  { id: 'lame-psychique', page: 73, nomEn: 'Psychic Blade', discipline: 'telekinesis', overt: true, warpRating: 2, difficulte: 'accessible', portee: 'soi', cible: 'Soi', duree: 'Soutenu', soutenu: true, degatsBase: 3, ajouteDR: false, etats: [] },
  { id: 'amarre', page: 74, nomEn: 'Tether', discipline: 'telekinesis', overt: false, warpRating: 3, difficulte: 'difficile', portee: 'moyenne', cible: '1 créature et 1 objet', duree: 'Soutenu', soutenu: true, degatsBase: null, ajouteDR: false, etats: [] },
  { id: 'hallucination', page: 74, nomEn: 'Hallucinate', discipline: 'telepathie', overt: false, warpRating: 4, difficulte: 'tres-ardu', portee: 'moyenne', cible: '1 créature par bonus de FM', duree: 'Soutenu', soutenu: true, degatsBase: null, ajouteDR: false, etats: [] },
  { id: 'insinuation', page: 75, nomEn: 'Insinuate', discipline: 'telepathie', overt: false, warpRating: 3, difficulte: 'difficile', portee: 'courte', cible: '1 créature', duree: 'Soutenu', soutenu: true, degatsBase: null, ajouteDR: false, etats: [] },
  { id: 'pacification', page: 75, nomEn: 'Pacify', discipline: 'telepathie', overt: false, warpRating: 3, difficulte: 'difficile', portee: 'moyenne', cible: '1 créature par bonus de FM', duree: 'Instantanée', soutenu: false, degatsBase: null, ajouteDR: false, etats: [] }
];

/** Relevé de la table « Discern Falsehoods » (p. 71) : paliers cumulatifs par DR. */
const TABLE_LIVRE = [
  { minDR: 1, maxDR: 2 },
  { minDR: 3, maxDR: 4 },
  { minDR: 5, maxDR: null }
];

const DISCIPLINES_VALides = ['mineur', 'biomancie', 'divination', 'pyromancie', 'telekinesis', 'telepathie'];
const PORTEES_VALides = ['soi', 'immediate', 'courte', 'moyenne', 'longue', 'extreme', 'special'];
const ETATS_CONNUS = new Set(ETATS.map(e => e.id));

test('exhaustivité p. 68-75 : les 20 pouvoirs relevés dans le livre sont tous présents, dans l’ordre', () => {
  assert.equal(POUVOIRS_INQUISITION.length, 20, '20 pouvoirs relevés sur p. 68-75');
  assert.deepEqual(POUVOIRS_INQUISITION.map(p => p.id), LIVRE.map(p => p.id));
  const parDiscipline = { mineur: 5, biomancie: 3, divination: 3, pyromancie: 3, telekinesis: 3, telepathie: 3 };
  for (const [discipline, attendu] of Object.entries(parDiscipline)) {
    assert.equal(POUVOIRS_INQUISITION.filter(p => p.discipline === discipline).length, attendu, `discipline ${discipline}`);
  }
});

test('unicité des id et des noms anglais, y compris face au Core (POUVOIRS_CORE_1/2)', () => {
  const ids = POUVOIRS_INQUISITION.map(p => p.id);
  assert.equal(new Set(ids).size, ids.length, 'id en double dans le catalogue Inquisition');
  const nomsEn = POUVOIRS_INQUISITION.map(p => p.nomEn);
  assert.equal(new Set(nomsEn).size, nomsEn.length, 'nomEn en double');
  const idsCore = new Set([...POUVOIRS_CORE_1, ...POUVOIRS_CORE_2].map(p => p.id));
  const nomsEnCore = new Set([...POUVOIRS_CORE_1, ...POUVOIRS_CORE_2].map(p => p.nomEn));
  for (const p of POUVOIRS_INQUISITION) {
    assert.ok(!idsCore.has(p.id), `id déjà pris par le Core : ${p.id}`);
    assert.ok(!nomsEnCore.has(p.nomEn), `nomEn déjà pris par le Core : ${p.nomEn}`);
    assert.match(p.id, /^[a-z0-9-]+$/, `slug sans accents attendu : ${p.id}`);
  }
});

test('schéma complet et typé de chaque entrée', () => {
  for (const p of POUVOIRS_INQUISITION) {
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
    assert.match(p.source, /^Inquisition Joueur p\. \d+$/, `${p.id} : source`);
  }
});

test('chaque pouvoir correspond au relevé page par page du livre (p. 68-75)', () => {
  const parId = new Map(POUVOIRS_INQUISITION.map(p => [p.id, p]));
  for (const attendu of LIVRE) {
    const p = parId.get(attendu.id);
    assert.ok(p, `pouvoir absent du catalogue : ${attendu.id} (${attendu.nomEn}, p. ${attendu.page})`);
    assert.equal(p.nomEn, attendu.nomEn, `${attendu.id} : nomEn`);
    assert.equal(p.discipline, attendu.discipline, `${attendu.id} : discipline`);
    assert.equal(p.overt, attendu.overt, `${attendu.id} : overt (astérisque * du livre, p. 68)`);
    assert.equal(p.warpRating, attendu.warpRating, `${attendu.id} : warpRating`);
    assert.equal(p.difficulte, attendu.difficulte, `${attendu.id} : difficulte`);
    assert.equal(p.portee, attendu.portee, `${attendu.id} : portee`);
    assert.equal(p.cible, attendu.cible, `${attendu.id} : cible`);
    assert.equal(p.duree, attendu.duree, `${attendu.id} : duree`);
    assert.equal(p.soutenu, attendu.soutenu, `${attendu.id} : soutenu (Sustained, p. 68)`);
    assert.equal(p.degatsBase, attendu.degatsBase, `${attendu.id} : degatsBase`);
    assert.equal(p.ajouteDR, attendu.ajouteDR, `${attendu.id} : ajouteDR`);
    assert.deepEqual(p.etats, attendu.etats, `${attendu.id} : etats`);
    assert.equal(p.source, `Inquisition Joueur p. ${attendu.page}`, `${attendu.id} : source`);
  }
});

test('overt est cohérent avec l’astérisque * du livre et soutenu avec Sustained', () => {
  // Relevé des astérisques p. 68-75 : 8 pouvoirs Overt (Mark, Stimulating Jolt,
  // Discern Falsehoods, Piercing Sight, Impart Flame, Pass Through Fire, Circle of Fire,
  // Psychic Blade).
  const overtReleves = LIVRE.filter(p => p.overt).map(p => p.id);
  assert.equal(overtReleves.length, 8);
  assert.deepEqual(POUVOIRS_INQUISITION.filter(p => p.overt).map(p => p.id).sort(), [...overtReleves].sort());
  const soutenusReleves = LIVRE.filter(p => p.soutenu).map(p => p.id);
  assert.deepEqual(POUVOIRS_INQUISITION.filter(p => p.soutenu).map(p => p.id).sort(), [...soutenusReleves].sort());
  for (const p of POUVOIRS_INQUISITION) {
    assert.equal(p.soutenu, p.duree === 'Soutenu', `${p.id} : soutenu cohérent avec la durée`);
  }
});

test('les pouvoirs mineurs citent dans resume la spécialisation de Manifestation (p. 68-69)', () => {
  const specialisations = {
    'manipulation-auditive': 'Biomancie',
    'graine-de-code': 'Télépathie',
    'eclair-de-force': 'Télékinésie',
    'directive-d-immolation': 'Pyromancie',
    'marque': 'Divination'
  };
  for (const [id, spec] of Object.entries(specialisations)) {
    const p = POUVOIRS_INQUISITION.find(x => x.id === id);
    assert.ok(p, `pouvoir mineur absent : ${id}`);
    assert.ok(p.resume.includes(`spécialisation de ${spec}`), `${id} : spécialisation ${spec} attendue dans le resume`);
  }
});

test('les portées non standard (p. 69, 72, 73) sont en portee special avec la portée imprimée dans resume', () => {
  const attendues = {
    'directive-d-immolation': 'Immediate/1 metre per SL',
    'impregner-de-flamme': 'Special',
    'traverser-le-feu': '1 Zone per SL'
  };
  for (const [id, porteeImprimee] of Object.entries(attendues)) {
    const p = POUVOIRS_INQUISITION.find(x => x.id === id);
    assert.ok(p, `pouvoir absent : ${id}`);
    assert.equal(p.portee, 'special', `${id} : portee special attendue`);
    assert.ok(p.resume.includes(porteeImprimee), `${id} : portée imprimée « ${porteeImprimee} » attendue dans le resume`);
  }
});

test('source couvre exactement les pages 68 à 75, sans trou ni page hors tranche', () => {
  const pages = POUVOIRS_INQUISITION.map(p => Number(p.source.match(/p\. (\d+)/)[1]));
  for (const page of pages) assert.ok(page >= 68 && page <= 75, `page hors tranche : ${page}`);
  assert.deepEqual([...new Set(pages)].sort((a, b) => a - b), [68, 69, 70, 71, 72, 73, 74, 75]);
});

test('TABLE_DISCERN_FALSEHOODS correspond à la table du livre (p. 71, 3 paliers cumulatifs)', () => {
  assert.equal(TABLE_DISCERN_FALSEHOODS.length, 3, '3 paliers : +1 à +2, +3 à +4, +5 ou plus');
  assert.deepEqual(TABLE_DISCERN_FALSEHOODS.map(t => ({ minDR: t.minDR, maxDR: t.maxDR })), TABLE_LIVRE);
  for (const palier of TABLE_DISCERN_FALSEHOODS) {
    assert.ok(Number.isInteger(palier.minDR) && palier.minDR >= 1, 'minDR entier >= 1');
    assert.ok(palier.maxDR === null || (Number.isInteger(palier.maxDR) && palier.maxDR >= palier.minDR), 'maxDR null (« ou plus ») ou >= minDR');
    assert.equal(typeof palier.effet, 'string');
    assert.ok(palier.effet.length >= 20, 'effet : paraphrase française attendue');
    assert.equal(palier.source, 'Inquisition Joueur p. 71', 'source');
  }
  // Paliers cumulatifs et continus : chaque DR de 1 à 5+ tombe dans exactement un palier.
  for (let dr = 1; dr <= 9; dr++) {
    const trouves = TABLE_DISCERN_FALSEHOODS.filter(t => dr >= t.minDR && (t.maxDR === null || dr <= t.maxDR));
    assert.equal(trouves.length, 1, `DR ${dr} : exactement un palier`);
  }
});

test('module pur : 0 import externe et gel profond des collections, entrées et sous-tableaux', () => {
  const src = readFileSync(join(racine, 'imperium/donnees/pouvoirs-inquisition.js'), 'utf8');
  assert.ok(!/^\s*import\s/m.test(src), 'aucun import autorisé dans ce module de données');
  assert.ok(!/^\s*export\s+default/m.test(src), 'des exportations nommées attendues');
  assert.ok(Object.isFrozen(POUVOIRS_INQUISITION), 'POUVOIRS_INQUISITION doit être gelé');
  assert.ok(Object.isFrozen(TABLE_DISCERN_FALSEHOODS), 'TABLE_DISCERN_FALSEHOODS doit être gelée');
  for (const p of POUVOIRS_INQUISITION) {
    assert.ok(Object.isFrozen(p), `entrée gelée : ${p.id}`);
    assert.ok(Object.isFrozen(p.etats), `sous-tableau etats gelé : ${p.id}`);
  }
  for (const palier of TABLE_DISCERN_FALSEHOODS) assert.ok(Object.isFrozen(palier), 'palier de la table gelé');
});

test('resume en paraphrase française courte, sans recopier le texte anglais du livre', () => {
  // Heuristique : aucun extrait verbatim du livre (mots-outils anglais courants des blocs de
  // pouvoirs ; « test » est aussi un mot français, exclu de la liste).
  const extraitsInterdits = [/\bthe\b/i, /\band\b/i, /\byou\b/i, /\byour\b/i, /\bwithin\b/i, /\buntil\b/i, /\bwarp rating\b/i, /\bdifficulty\b/i, /\brange\b/i, /\btarget\b/i, /\bduration\b/i, /\bsustained\b/i, /\binstant\b/i];
  for (const p of POUVOIRS_INQUISITION) {
    for (const motif of extraitsInterdits) {
      assert.ok(!motif.test(p.resume), `${p.id} : reprise probable du texte anglais dans le resume (${motif})`);
    }
    assert.ok(p.resume.length <= 400, `${p.id} : resume trop long`);
  }
  for (const palier of TABLE_DISCERN_FALSEHOODS) {
    for (const motif of extraitsInterdits) {
      assert.ok(!motif.test(palier.effet), `palier DR ${palier.minDR} : reprise probable du texte anglais (${motif})`);
    }
  }
});

test('p. 70 : le paragraphe de retest + Entravé + immunité appartient à Ossification, pas à Panique induite (colonne de droite)', () => {
  const panique = POUVOIRS_INQUISITION.find(p => p.id === 'panique-induite');
  const ossification = POUVOIRS_INQUISITION.find(p => p.id === 'ossification');
  assert.deepEqual(panique.etats, ['effraye'], 'panique-induite : Frightened seul (pas Restrained)');
  assert.deepEqual(ossification.etats, ['surcharge', 'entrave'], 'ossification : Overburdened + Restrained');
  assert.ok(!/entrav/i.test(panique.resume), 'panique-induite : aucune mention d’Entravé dans le resume');
  assert.ok(/retest en fin de tour/i.test(panique.resume) && /immunité d’une heure/i.test(panique.resume), 'panique-induite : retest fin de tour + immunité 1 h conservés');
  assert.ok(/retest en fin de tour/i.test(ossification.resume) && /fin du pouvoir si la cible gagne/i.test(ossification.resume), 'ossification : retest fin de tour mettant fin au pouvoir si la cible gagne');
  assert.ok(/plus de DR que son bonus d’Endurance \(E\)/.test(ossification.resume) && /Entravée/.test(ossification.resume), 'ossification : Entravé si victoire de plus de DR que le bonus d’E');
  assert.ok(/immunité d’une heure/i.test(ossification.resume), 'ossification : immunité d’une heure');
});

test('remarques mineures du livre reprises dans les resume (p. 68-75)', () => {
  const res = id => POUVOIRS_INQUISITION.find(p => p.id === id).resume;
  // p. 68 : seule la cible entend, test d’Endurance (Résistance), fin immédiate si elle gagne.
  assert.ok(/seule elle l’entend/.test(res('manipulation-auditive')), 'manipulation-auditive : seule la cible entend les sons');
  assert.ok(/Endurance \(Résistance\)/.test(res('manipulation-auditive')) && /fin immédiate du pouvoir si elle gagne/.test(res('manipulation-auditive')), 'manipulation-auditive : test d’Endurance (Résistance) et fin immédiate si la cible gagne');
  // p. 68-69 : la cible doit aussi entendre le message.
  assert.ok(/vous ayant entendu parler/.test(res('graine-de-code')), 'graine-de-code : la cible doit entendre le message');
  // p. 70 : cible d’attaque tirée au sort, test d’Endurance (Résistance).
  assert.ok(/tirée au sort/.test(res('panique-induite')) && /Endurance \(Résistance\)/.test(res('panique-induite')), 'panique-induite : cible tirée au sort + Endurance (Résistance)');
  // p. 71 : entendre les paroles, première détection de la rencontre.
  assert.ok(/il faut les entendre/.test(res('discerner-les-mensonges')) && /mensonge de la rencontre/.test(res('discerner-les-mensonges')), 'discerner-les-mensonges : entendre les paroles + 1re détection de la rencontre');
  // p. 72 : explosion/éruption détruit l’objet, activation tant que détecté à longue portée.
  assert.ok(/tant que vous le détectez à longue portée/.test(res('impregner-de-flamme')) && /détruisant l’objet/.test(res('impregner-de-flamme')), 'impregner-de-flamme : activation tant que détecté + destruction de l’objet');
  // p. 74 : effet dès la fin du tour courant, même test pour un tiers qui sépare.
  assert.ok(/dès la fin du tour courant/.test(res('amarre')) && /tiers/.test(res('amarre')), 'amarre : effet dès la fin du tour courant + test du tiers');
  // p. 75 : la cible ignore la tentative même si elle gagne le test initial.
  assert.ok(/gagne ou perde le test initial, elle ignore la tentative/.test(res('insinuation')), 'insinuation : tentative ignorée même en cas de victoire initiale');
});

test('vocabulaire français (regles.js) : Force mentale (FM), Endurance (E), Vigilance, sans franglais', () => {
  const src = readFileSync(join(racine, 'imperium/donnees/pouvoirs-inquisition.js'), 'utf8');
  for (const motif of [/Volonté/, /Robustesse/, /Perception/, /harmager/, /Penetrant/, /psychiste/]) {
    assert.ok(!motif.test(src), `terme à bannir encore présent dans le module : ${motif}`);
  }
  for (const p of POUVOIRS_INQUISITION) {
    assert.ok(!/TABLE_DISCERN_FALSEHOODS/.test(p.resume), `${p.id} : le nom JS de la table ne doit pas paraître dans le resume`);
    if (/bonus de/.test(p.resume)) {
      assert.ok(/bonus de Force mentale \(FM\)/.test(p.resume), `${p.id} : « bonus de Force mentale (FM) » attendu dans le resume`);
    }
  }
  assert.ok(/Vigilance/.test(POUVOIRS_INQUISITION.find(p => p.id === 'regard-penetrant').resume), 'regard-penetrant : Vigilance');
  assert.ok(/Vigilance \(Vue\)/.test(POUVOIRS_INQUISITION.find(p => p.id === 'cercle-de-feu').resume), 'cercle-de-feu : Vigilance (Vue)');
  assert.ok(/Pénétrant/.test(POUVOIRS_INQUISITION.find(p => p.id === 'lame-psychique').resume), 'lame-psychique : trait Pénétrant');
  assert.ok(/sans endommager/.test(POUVOIRS_INQUISITION.find(p => p.id === 'directive-d-immolation').resume), 'directive-d-immolation : sans endommager');
  assert.ok(/psyker/.test(POUVOIRS_INQUISITION.find(p => p.id === 'discerner-les-mensonges').resume), 'discerner-les-mensonges : psyker');
});
