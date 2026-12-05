// Lot O5f (1) — Voies du livre de base de L'Ombre du Seigneur Démon (`ombre/donnees/voies-ldb.js`), extraites par
// `tools/ombre/extraire-voies.mjs` : 4 voies de novice (niveaux 1, 2, 5, 8 ; ch. 3, p. 53-58), 16 voies d'expert
// (niveaux 3, 6, 9 ; ch. 4, p. 59-76), 64 voies de maître (niveaux 7 et 10 ; ch. 5, p. 77-98). Chaque niveau : sa page,
// ses caractéristiques, ses entrées fixes (Attributs, Langues et professions, Magie…) et ses talents, texte du livre.
// Tests d'acceptation écrits avant le code (Claude).
import { test } from 'node:test';
import { strict as assert } from 'node:assert';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { VOIES_LDB } from '../../../ombre/donnees/voies-ldb.js';

const voie = nom => VOIES_LDB.find(v => v.nom === nom);
const niveau = (nom, n) => voie(nom).niveaux.find(x => x.niveau === n);
const ENTREES_FIXES = ['Attributs', 'Caractéristiques', 'Langues et professions', 'Magie'];

test('84 voies : 4 de novice, 16 d’expert, 64 de maître, avec leurs niveaux', () => {
  assert.equal(VOIES_LDB.length, 84);
  const parRang = r => VOIES_LDB.filter(v => v.rang === r);
  assert.deepEqual(parRang('novice').map(v => v.nom).sort(), ['Guerrier', 'Magicien', 'Prêtre', 'Roublard']);
  for (const v of parRang('novice')) assert.deepEqual(v.niveaux.map(n => n.niveau), [1, 2, 5, 8], v.nom);
  assert.equal(parRang('expert').length, 16);
  for (const v of parRang('expert')) assert.deepEqual(v.niveaux.map(n => n.niveau), [3, 6, 9], v.nom);
  assert.equal(parRang('maitre').length, 64);
  for (const v of parRang('maitre')) assert.deepEqual(v.niveaux.map(n => n.niveau), [7, 10], v.nom);
  assert.equal(new Set(VOIES_LDB.map(v => v.id)).size, 84);
});

test('Guerrier (p. 55) : Reprendre votre souffle au niveau 1, Prouesse martiale et Frappe puissante au niveau 2', () => {
  const n1 = niveau('Guerrier', 1);
  assert.equal(n1.page, 55);
  assert.match(n1.caracteristiques, /Santé \+5/);
  assert.ok(n1.talents.some(t => t.nom === 'Reprendre votre souffle' && /vitesse de guérison/.test(t.texte)));
  assert.ok(n1.entrees.some(e => e.nom === 'Attributs'));
  const n2 = niveau('Guerrier', 2);
  assert.deepEqual(n2.talents.map(t => t.nom), ['Prouesse martiale', 'Frappe puissante']);
  assert.match(n2.talents[0].texte, /1d6 dégâts supplémentaires/);
  assert.deepEqual(niveau('Guerrier', 5).talents.map(t => t.nom), ['Expert du combat']);
  assert.ok(niveau('Guerrier', 8).talents.some(t => t.nom === 'Maîtrise du combat'));
});

test('Sorcier (p. 75) : Conseil et Flammes ensorcelées au niveau 3 ; Balai volant au niveau 6 ; Lien durable au niveau 9', () => {
  assert.deepEqual(niveau('Sorcier', 3).talents.map(t => t.nom), ['Conseil', 'Flammes ensorcelées']);
  assert.deepEqual(niveau('Sorcier', 6).talents.map(t => t.nom), ['Balai volant']);
  assert.deepEqual(niveau('Sorcier', 9).talents.map(t => t.nom), ['Lien durable']);
  assert.equal(voie('Sorcier').rang, 'expert');
});

test('Roublard (p. 56) : talents collés sur une même ligne séparés ; « Niveau » avec majuscule reconnu', () => {
  assert.deepEqual(niveau('Roublard', 1).talents.map(t => t.nom), ['Habile récupération', 'Ruse']);
  assert.deepEqual(niveau('Roublard', 2).talents.map(t => t.nom), ['Saisir l’opportunité', 'Talent de roublard']);
  assert.deepEqual(niveau('Roublard', 5).talents.map(t => t.nom), ['Sales tours', 'Astuce du roublard']);
  assert.deepEqual(niveau('Roublard', 8).talents.map(t => t.nom), ['Talent de roublard']);
});

test('Paladin (p. 72) : Éclat sanctifié au niveau 9 (source de G-7) ; un niveau sans talent ne donne que Caractéristiques et Magie', () => {
  assert.ok(niveau('Paladin', 9).talents.some(t => t.nom === 'Éclat sanctifié' && /deux fois votre Puissance en mètres/.test(t.texte)));
  const vides = [];
  for (const v of VOIES_LDB) for (const n of v.niveaux) if (!n.talents.length && !n.entrees.some(e => e.nom === 'Magie')) vides.push(`${v.nom} ${n.niveau}`);
  assert.deepEqual(vides, []);
  assert.deepEqual(niveau('Sorcelieur', 3).talents, [], 'Sorcelieur 3 : Caractéristiques et Magie seulement (p. 74)');
  assert.deepEqual(niveau('Assassin', 9).talents.map(t => t.nom), ['Œil du tueur']);
  assert.ok(niveau('Magicien', 8).talents.some(t => t.nom === 'Récupération de sort supérieure'));
  for (const v of VOIES_LDB) for (const n of v.niveaux) for (const x of n.talents) assert.equal(/[+−]\s*\d/.test(x.nom), false, `${v.nom} ${n.niveau} : ${x.nom}`);
});

test('aucun talent ne porte le nom d’une entrée fixe ; chaque talent a un texte ; aucune page hors des chapitres 3 à 5', () => {
  for (const v of VOIES_LDB) for (const n of v.niveaux) {
    assert.ok(n.page >= 53 && n.page <= 98, `${v.nom} ${n.niveau} p. ${n.page}`);
    for (const t of n.talents) {
      assert.equal(ENTREES_FIXES.includes(t.nom), false, `${v.nom} ${n.niveau} : ${t.nom}`);
      assert.ok(t.texte.length > 10, `${v.nom} ${n.niveau} : ${t.nom}`);
      assert.equal(/Barritaud|@/.test(t.texte), false);
    }
  }
});

const CORPUS = process.env.OMBRE_LIVRES ? pathToFileURL(process.env.OMBRE_LIVRES.replace(/[\\/]?$/, '/'))
  : new URL('../../../tmp/ombre/livres-brut/', import.meta.url);
const fichier = existsSync(CORPUS) ? readdirSync(CORPUS).find(f => f.startsWith('1173')) : null;
const norm = s => s.normalize('NFKC').replace(/[’‘]/g, "'").replace(/[  \s]+/g, ' ').replace(/[‑–]/g, '-').toLowerCase();

test('fidélité : nom et début du texte de chaque talent sur la page du niveau (ou voisine)', { skip: !fichier && 'texte du livre absent (tmp/ombre)' }, () => {
  const parts = readFileSync(new URL(fichier, CORPUS), 'utf8').split(/=== PAGE PDF (\d+) ===\n/);
  const pages = {};
  for (let i = 1; i < parts.length; i += 2) pages[Number(parts[i]) - 2] = norm(parts[i + 1]);
  const manques = [];
  for (const v of VOIES_LDB) for (const n of v.niveaux) {
    const texte = [n.page - 1, n.page, n.page + 1].map(p => pages[p] ?? '').join(' ');
    // un point collé au mot suivant (« supérieure.Quand », p. 56) se lit comme un point suivi d'une espace
    const recolle = x => x.replace(/\.(?=\S)/g, '. ');
    for (const t of n.talents) if (!recolle(texte).includes(recolle(norm(`${t.nom}. ${t.texte}`.slice(0, 70))))) manques.push(`${v.nom} ${n.niveau} : ${t.nom}`);
  }
  assert.deepEqual(manques, []);
});
