// Lot O4 — Profils de L'Ombre du Seigneur Démon (module pur, `ombre/profils.js`) : PJ saisis,
// PNJ et créatures du bestiaire. Tests d'acceptation écrits avant le code (Claude).
// Fiches de test tirées des livres : Gobelin (livre de base p. 236), Boucher aveugle (L'Appel du
// Nécromancien p. 3). Format de la fiche de créature : livre de base p. 215-218.
import { test } from 'node:test';
import { strict as assert } from 'node:assert';
import { readFileSync } from 'node:fs';
import {
  VERSION_RESERVE, KINDS, CAMPS, GABARITS, creerReserve, idDepuisNom, normaliserProfil, validerProfil,
  ajouterProfil, modifierProfil, supprimerProfil, trouverProfil, gabaritNombre, tailleEnCases, allonge,
  valeursDerivees
} from '../../../ombre/profils.js';

const GOBELIN = Object.freeze({
  nom: 'Gobelin', kind: 'CREATURE', camp: 'ennemi', difficulte: 1, descripteur: 'Fée', gabarit: '1/2',
  perception: 12, sens: ['vision des ombres'], defense: 14, armure: 'cuir-souple', sante: 8, folie: 1, corruption: 1,
  attributs: { force: 8, agilite: 13, intellect: 11, volonte: 9 }, vitesse: 10,
  immunites: { degats: ['maladies'], afflictions: ['charme', 'malade'] },
  traits: [{ nom: 'Vulnérabilité au fer', texte: 'Un gobelin est affaibli tant qu’il est en contact avec du fer.' }],
  attaques: [
    { nom: 'Lance', type: 'melee', bonus: 3, avantages: 0, degats: '1d6' },
    { nom: 'Arc', type: 'distance', portee: 'longue', bonus: 3, avantages: 0, degats: '1d6' }
  ],
  source: { livre: 'LDB', page: 236 }
});

const BOUCHER = Object.freeze({
  nom: 'Boucher aveugle', kind: 'CREATURE', camp: 'ennemi', difficulte: 100, descripteur: 'Mort-vivant', effroi: 'terrifiant',
  gabarit: '2', perception: 6, sens: ['aveugle'], defense: 15, sante: 45, folie: null, corruption: null,
  attributs: { force: 15, agilite: 9, intellect: 6, volonte: 9 }, vitesse: 12,
  attaques: [{ nom: 'Hachoir', type: 'melee', bonus: 5, avantages: 2, degats: '3d6', extra20: 'plus 3d6' }],
  source: { livre: 'ADN', page: 3 }
});

test('constantes : version, genres, camps, Gabarits du livre (1/8 à 4 et plus, p. 37)', () => {
  assert.equal(VERSION_RESERVE, 1);
  assert.deepEqual([...KINDS], ['PJ', 'PNJ', 'CREATURE']);
  assert.deepEqual([...CAMPS], ['pj', 'allie', 'ennemi', 'neutre']);
  for (const g of ['1/8', '1/4', '1/2', '1', '2', '3', '4']) assert.ok(GABARITS.includes(g), g);
});

test('Gabarit : valeur, cases sur la carte (1 case = 1 m, au moins 1) et allonge = Gabarit arrondi au supérieur (p. 37)', () => {
  assert.equal(gabaritNombre('1/2'), 0.5);
  assert.equal(gabaritNombre('1/8'), 0.125);
  assert.equal(gabaritNombre('3'), 3);
  assert.equal(gabaritNombre(undefined), 1, 'absent : Gabarit 1, celui d’un humain');
  assert.equal(tailleEnCases('1/2'), 1);
  assert.equal(tailleEnCases('2'), 2);
  assert.equal(allonge('1/2'), 1);
  assert.equal(allonge('1'), 1);
  assert.equal(allonge('2'), 2);
});

test('normaliser : champs facultatifs absents lus comme vides, sans réécrire les données reçues', () => {
  const brut = { nom: '  Villageois ', kind: 'PNJ', sante: 10, attributs: { force: 10, agilite: 10, intellect: 10, volonte: 11 }, vitesse: 10 };
  const avant = JSON.stringify(brut);
  const p = normaliserProfil(brut);
  assert.equal(JSON.stringify(brut), avant);
  assert.equal(p.nom, 'Villageois');
  assert.equal(p.camp, 'ennemi');
  assert.equal(p.gabarit, '1');
  assert.equal(p.folie, null);
  assert.equal(p.corruption, null);
  assert.equal(p.perception, null);
  assert.equal(p.defense, null);
  assert.equal(p.difficulte, null);
  assert.deepEqual(p.attaques, []);
  assert.deepEqual(p.traits, []);
  assert.deepEqual(p.talents, []);
  assert.deepEqual(p.afflictions ?? [], []);
  assert.equal(p.magie, null);
  assert.equal(p.adversaireEpique, false);
  assert.equal(p.deuxTetes, false);
});

test('valider : le Gobelin et le Boucher aveugle du livre sont des profils valides', () => {
  assert.deepEqual(validerProfil(normaliserProfil(GOBELIN)), []);
  assert.deepEqual(validerProfil(normaliserProfil(BOUCHER)), []);
});

test('valider : nom, Santé entière > 0, Gabarit du livre, attributs entiers ou absents (« — »), genre et camp connus', () => {
  const ok = normaliserProfil(GOBELIN);
  const erreurs = (changements) => validerProfil({ ...ok, ...changements });
  assert.ok(erreurs({ nom: '' }).length > 0);
  assert.ok(erreurs({ sante: 0 }).length > 0);
  assert.ok(erreurs({ sante: 7.5 }).length > 0);
  assert.ok(erreurs({ gabarit: '5/2' }).length > 0);
  assert.ok(erreurs({ kind: 'PNJX' }).length > 0);
  assert.ok(erreurs({ camp: 'rouge' }).length > 0);
  assert.ok(erreurs({ attributs: { force: 'x', agilite: 13, intellect: 11, volonte: 9 } }).length > 0);
  assert.deepEqual(erreurs({ attributs: { force: 8, agilite: 13, intellect: null, volonte: null } }), [], '« — » : attribut absent (p. 217)');
  for (const e of erreurs({ sante: 0 })) assert.equal(typeof e, 'string');
});

test('dérivées du Gobelin : modificateurs, Défense lue sur la fiche, guérison, seuil blessé, cases, allonge', () => {
  const d = valeursDerivees(normaliserProfil(GOBELIN));
  assert.deepEqual(d.modificateurs, { force: -2, agilite: 3, intellect: 1, volonte: -1 });
  assert.equal(d.defense, 14);
  assert.equal(d.perception, 12);
  assert.equal(d.vitesseGuerison, 2);
  assert.equal(d.seuilBlesse, 4);
  assert.equal(d.tailleCases, 1);
  assert.equal(d.allonge, 1);
});

test('dérivées d’un PJ saisi sans Défense ni Perception : Défense = Agilité ou armure (p. 34, p. 101), Perception = Intellect (p. 34)', () => {
  const pj = normaliserProfil({ nom: 'Aldric', kind: 'PJ', camp: 'pj', sante: 14, vitesse: 10,
    attributs: { force: 14, agilite: 11, intellect: 10, volonte: 9 }, armure: 'mailles', bouclier: 1 });
  const d = valeursDerivees(pj);
  assert.equal(d.defense, 16, 'Mailles 15 + petit bouclier');
  assert.equal(d.perception, 10);
  assert.equal(d.seuilBlesse, 7);
  const nu = valeursDerivees(normaliserProfil({ ...pj, armure: null, bouclier: 0 }));
  assert.equal(nu.defense, 11);
});

test('dérivées du Boucher aveugle : Gabarit 2 sur 2 cases, allonge 2, Folie et Corruption vides', () => {
  const p = normaliserProfil(BOUCHER);
  const d = valeursDerivees(p);
  assert.equal(d.tailleCases, 2);
  assert.equal(d.allonge, 2);
  assert.equal(d.seuilBlesse, 23);
  assert.equal(p.folie, null);
});

test('réserve : ajouter (id tiré du nom, sans doublon), retrouver, modifier, supprimer, sans muter la réserve reçue', () => {
  const r0 = creerReserve();
  assert.deepEqual(r0, { version: 1, profils: [] });
  const r1 = ajouterProfil(r0, GOBELIN);
  assert.equal(r0.profils.length, 0);
  const r2 = ajouterProfil(r1, GOBELIN);
  assert.deepEqual(r2.profils.map(p => p.id), ['gobelin', 'gobelin-2']);
  assert.equal(trouverProfil(r2, 'gobelin-2').nom, 'Gobelin');
  assert.equal(trouverProfil(r2, 'absent'), null);
  const r3 = modifierProfil(r2, 'gobelin-2', { nom: 'Gobelin chef' });
  assert.equal(trouverProfil(r3, 'gobelin-2').nom, 'Gobelin chef');
  assert.equal(trouverProfil(r2, 'gobelin-2').nom, 'Gobelin');
  assert.deepEqual(supprimerProfil(r3, 'gobelin').profils.map(p => p.id), ['gobelin-2']);
  assert.throws(() => ajouterProfil(r0, { nom: '' }), /nom/i);
  assert.equal(idDepuisNom('Mère de l’effroi'), 'mere-de-l-effroi');
});

test('contre-vérification O4 : allonge d’une attaque gardée, magie fusionnée, aura copiée, armure et id contrôlés', () => {
  const p = normaliserProfil({ ...GOBELIN, attaques: [{ nom: 'Pique', type: 'melee', bonus: 2, degats: '2d6', allonge: 1, talent: 'Poison' }] });
  assert.equal(p.attaques[0].allonge, 1);
  assert.equal(p.attaques[0].talent, 'Poison');
  const r = ajouterProfil(creerReserve(), { ...GOBELIN, id: 'm', magie: { puissance: 2, sorts: [{ id: 'a', rang: 0 }] } });
  assert.deepEqual(trouverProfil(modifierProfil(r, 'm', { magie: { puissance: 3 } }), 'm').magie, { puissance: 3, sorts: [{ id: 'a', rang: 0 }] });
  const aura = { rayonM: 5 };
  const pa = normaliserProfil({ ...GOBELIN, aura });
  aura.rayonM = 9;
  assert.equal(pa.aura.rayonM, 5);
  assert.ok(validerProfil(normaliserProfil({ ...GOBELIN, armure: 'cuir' })).length > 0);
  assert.equal(ajouterProfil(creerReserve(), { ...GOBELIN, id: '' }).profils[0].id, 'gobelin');
  assert.deepEqual(validerProfil(normaliserProfil({ ...GOBELIN, gabarit: '16' })), [], 'Gabarit entier au-delà de 10 admis');
  assert.equal(normaliserProfil(null).nom, '');
  assert.equal(idDepuisNom('Gobelin', null), 'gobelin');
});

test('module pur : seuls imports permis, ./regles.js et ./magie.js', () => {
  const src = readFileSync(new URL('../../../ombre/profils.js', import.meta.url), 'utf8');
  const imports = [...src.matchAll(/^\s*import\s[^;]*?from\s+['"]([^'"]+)['"]/gm)].map(m => m[1]);
  for (const i of imports) assert.ok(['./regles.js', './magie.js'].includes(i), i);
  assert.equal(/Math\.random|document\.|window\./.test(src), false);
});
