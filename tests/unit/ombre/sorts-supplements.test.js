// Lot O5d (2) — Sorts des autres suppléments de L'Ombre du Seigneur Démon : Victimes (VIC), Secrets (SEC), Compagnon (CMP),
// Atlas vol. 2 (AT2), Arcanes (ARC). Extracteur `tools/ombre/extraire-sorts-phi.mjs` généralisé par livre (même format de
// fiche que Philosophie occulte), un fichier `ombre/donnees/sorts-<code>.js` par livre, tous ajoutés au catalogue commun
// `ombre/donnees/sorts.js`. Tradition mineure du Sang (ARC p. 132) ajoutée à `ombre/magie.js`. Pages imprimées
// (page PDF = page imprimée + 2). Tests d'acceptation écrits avant le code (Claude).
import { test } from 'node:test';
import { strict as assert } from 'node:assert';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { SORTS_LDB } from '../../../ombre/donnees/sorts-ldb.js';
import { SORTS_PHI } from '../../../ombre/donnees/sorts-phi.js';
import { SORTS_VIC } from '../../../ombre/donnees/sorts-vic.js';
import { SORTS_SEC } from '../../../ombre/donnees/sorts-sec.js';
import { SORTS_CMP } from '../../../ombre/donnees/sorts-cmp.js';
import { SORTS_AT2 } from '../../../ombre/donnees/sorts-at2.js';
import { SORTS_ARC } from '../../../ombre/donnees/sorts-arc.js';
import { SORTS } from '../../../ombre/donnees/sorts.js';
import { TRADITIONS, traditionDe } from '../../../ombre/magie.js';

const LIVRES = { VIC: SORTS_VIC, SEC: SORTS_SEC, CMP: SORTS_CMP, AT2: SORTS_AT2, ARC: SORTS_ARC };
const CLES = Object.keys(SORTS_LDB[0]);
const sort = (liste, nom) => liste.find(s => s.nom === nom);

test('nombre de sorts par livre : VIC 6, SEC 87, CMP 112, AT2 1, ARC 62 ; catalogue commun complet', () => {
  assert.deepEqual(Object.fromEntries(Object.entries(LIVRES).map(([k, l]) => [k, l.length])),
    { VIC: 6, SEC: 87, CMP: 112, AT2: 1, ARC: 62 });
  const total = SORTS_LDB.length + SORTS_PHI.length + Object.values(LIVRES).reduce((n, l) => n + l.length, 0);
  assert.equal(SORTS.length, total);
  assert.equal(new Set(SORTS.map(s => s.id)).size, total, 'ids uniques dans le catalogue commun');
});

test('chaque sort : même forme que le livre de base, source et préfixe d’id du livre, tradition connue ou voie', () => {
  for (const [code, liste] of Object.entries(LIVRES)) {
    for (const s of liste) {
      assert.deepEqual(Object.keys(s), CLES, `${code} ${s.nom}`);
      assert.equal(s.source.livre, code);
      assert.ok(s.id.startsWith(`${code.toLowerCase()}-`), s.id);
      assert.ok(s.tradition ? traditionDe(s.tradition) : s.voie, `${s.id} : ni tradition connue ni voie`);
      assert.ok(['attaque', 'utilitaire'].includes(s.type), s.id);
      assert.ok(Number.isInteger(s.rang) && s.rang >= 0 && s.rang <= 10, s.id);
      assert.ok(s.effet.length > 10, s.id);
      assert.notEqual(s.nom, s.nom.toUpperCase(), s.id);
      assert.equal(/Barritaud|@/.test(JSON.stringify(s)), false, `${s.id} : filigrane`);
      assert.equal(/[‐‑\u0000-\u0008]/.test(JSON.stringify(s)), false, `${s.id} : césure ou caractère de contrôle`);
      assert.equal(Object.values(s).some(v => typeof v === 'string' && /\n/.test(v)), false, `${s.id} : retour à la ligne`);
    }
  }
});

test('sorts témoins : premier sort de chaque livre, avec sa page', () => {
  const r = sort(SORTS_VIC, 'Récupérer une âme');
  assert.deepEqual([r.tradition, r.type, r.rang, r.source.page], ['necromancie', 'utilitaire', 2, 17]);
  const p = sort(SORTS_AT2, 'Peau d’éther');
  assert.deepEqual([p.tradition, p.type, p.rang, p.source.page], ['alteration', 'utilitaire', 1, 163]);
  const c = sort(SORTS_ARC, 'Canaliser la démence');
  assert.deepEqual([c.tradition, c.type, c.rang, c.source.page], ['combat', 'utilitaire', 2, 13]);
  // en-tête irrégulier : « CONVOCATION DE TOURMENTEUR » suivi de « INTERDIT » sur la même ligne, puis « UTILITAIRE 6 »
  const t = sort(SORTS_SEC, 'Convocation de tourmenteur');
  assert.deepEqual([t.tradition, t.type, t.rang], ['interdit', 'utilitaire', 6]);
});

test('sorts de voie : Consécration (prêtre, SEC p. 43), Esprit lié (chaman, CMP p. 15), trois sorts de gardien (CMP p. 18-19)', () => {
  const k = sort(SORTS_SEC, 'Consécration');
  assert.deepEqual([k.tradition, k.voie, k.type, k.rang, k.source.page], [null, 'pretre', 'utilitaire', 3, 43]);
  const e = sort(SORTS_CMP, 'Esprit lié');
  assert.deepEqual([e.tradition, e.voie, e.rang, e.source.page], [null, 'chaman', 1, 15]);
  assert.deepEqual(SORTS_CMP.filter(s => s.voie === 'gardien').map(s => s.nom).sort(),
    ['Frappe d’immobilisation', 'Gardien de la nature', 'Protection des terres']);
});

test('tradition mineure du Sang (ARC p. 132) : Intellect ou Volonté au choix (attribut null), six sorts', () => {
  const sang = traditionDe('sang');
  assert.ok(sang);
  assert.deepEqual([sang.libelle, sang.attribut, sang.livre, sang.page], ['Sang', null, 'ARC', 132]);
  assert.equal(TRADITIONS.length, 43);
  assert.deepEqual(SORTS_ARC.filter(s => s.tradition === 'sang').map(s => s.nom),
    ['Saignement', 'Restauration des humeurs', 'Sang en eau', 'Transfusion', 'Sang bouillonnant', 'Hémorragie']);
});

const CORPUS = process.env.OMBRE_LIVRES ? pathToFileURL(process.env.OMBRE_LIVRES.replace(/[\\/]?$/, '/'))
  : new URL('../../../tmp/ombre/livres-brut/', import.meta.url);
const PREFIXES = { VIC: '1174', SEC: 'OSD_03', CMP: 'OSD_05', AT2: 'OSD_07', ARC: 'OSD_08' };
const norm = s => s.normalize('NFKC').replace(/[’‘]/g, "'").replace(/[­\b]/g, '').replace(/[‐‑–-]\s+/g, '').replace(/[‐‑]/g, '-').replace(/[  \s]+/g, ' ').toLowerCase();

test('fidélité : nom, cible ou zone, durée et début de l’effet sur la page du sort (ou voisine)', { skip: !existsSync(CORPUS) && 'texte des livres absent (tmp/ombre)' }, () => {
  const manques = [];
  for (const [code, liste] of Object.entries(LIVRES)) {
    const fichier = readdirSync(CORPUS).find(f => f.startsWith(PREFIXES[code]));
    const parts = readFileSync(new URL(fichier, CORPUS), 'utf8').split(/=== PAGE PDF (\d+) ===\n/);
    const pages = {};
    for (let i = 1; i < parts.length; i += 2) pages[Number(parts[i]) - 2] = norm(parts[i + 1]);
    for (const s of liste) {
      const texte = [s.source.page - 1, s.source.page, s.source.page + 1].map(p => pages[p] ?? '').join(' ');
      // la fin de l'effet aussi doit être sur la page du sort ou sa voisine : un effet qui déborde sur la suite du livre est faux
      for (const a of [s.nom, s.cible, s.zone, s.duree, s.effet.slice(0, 60), s.effet.slice(-60), s.jet20?.slice(0, 60)].filter(Boolean)) {
        if (!texte.includes(norm(a))) manques.push(`${s.id} p. ${s.source.page} : ${a}`);
      }
    }
  }
  assert.deepEqual(manques.slice(0, 20), []);
});
