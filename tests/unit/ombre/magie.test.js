// Lot O3 — Magie de L'Ombre du Seigneur Démon (moteur pur, `ombre/magie.js`).
// Tests d'acceptation écrits avant le code (Claude). Pages du livre de base (page imprimée) :
// traditions et magie noire p. 111, utilisations p. 112, sort et cible non consentante p. 112,
// durées et Concentration p. 113 et p. 48-49, Sacrifice et non-cumul p. 115 ; Philosophie occulte p. 7.
import { test } from 'node:test';
import { strict as assert } from 'node:assert';
import { readFileSync } from 'node:fs';
import {
  TRADITIONS, traditionDe, utilisationsParRang, peutApprendre, creerReserve, lancerSort,
  sacrifierSort, regagnerApresRepos, seuilDuSort, corruptionDecouverte, corruptionApprentissage,
  avantagesContreFolie, debutConcentration, seConcentrer, perdreConcentration,
  appliquerSortSurCible, rayonAura
} from '../../../ombre/magie.js';

test('31 traditions du livre de base avec leur attribut ; magie noire : Interdit, Malédiction, Nécromancie (p. 111)', () => {
  // les 31 traditions du livre de base ; Philosophie occulte en ajoute 11 (sorts-phi.test.js)
  const TRADITIONS_LDB = TRADITIONS.filter(t => t.livre === 'LDB');
  assert.equal(TRADITIONS_LDB.length, 31);
  const int = TRADITIONS_LDB.filter(t => t.attribut === 'intellect').map(t => t.id).sort();
  const vol = TRADITIONS_LDB.filter(t => t.attribut === 'volonte').map(t => t.id).sort();
  assert.deepEqual(int, ['arcanique', 'combat', 'divination', 'enchantement', 'illusion', 'interdit', 'invocation', 'malediction',
    'necromancie', 'ombre', 'protection', 'runique', 'technomancie', 'telepathie', 'teleportation', 'temps'].sort());
  assert.deepEqual(vol, ['air', 'alteration', 'celeste', 'chant', 'chaos', 'destruction', 'eau', 'feu', 'nature', 'primordiale',
    'tempete', 'terre', 'theurgie', 'transformation', 'vie'].sort());
  assert.deepEqual(TRADITIONS_LDB.filter(t => t.magieNoire).map(t => t.id).sort(), ['interdit', 'malediction', 'necromancie']);
  for (const t of TRADITIONS_LDB) assert.equal(t.page, 111, t.id);
  assert.equal(traditionDe('feu').libelle, 'Feu');
  assert.equal(traditionDe('teleportation').libelle, 'Téléportation');
  assert.equal(traditionDe('inconnue'), null);
});

test('table des utilisations par Puissance et rang (p. 112 ; Philosophie occulte p. 7)', () => {
  const attendu = [
    [1], [2, 1], [3, 2, 1], [4, 2, 1, 1], [5, 2, 2, 1, 1], [6, 3, 2, 2, 1, 1], [7, 3, 2, 2, 2, 1, 1],
    [8, 3, 2, 2, 2, 1, 1, 1], [9, 3, 3, 2, 2, 2, 1, 1, 1], [10, 3, 3, 3, 2, 2, 1, 1, 1, 1], [11, 3, 3, 3, 3, 2, 1, 1, 1, 1, 1]
  ];
  for (let p = 0; p <= 10; p++) {
    for (let r = 0; r <= 10; r++) assert.equal(utilisationsParRang(p, r), attendu[p][r] ?? 0, `Puissance ${p}, rang ${r}`);
  }
  assert.throws(() => utilisationsParRang(11, 0), RangeError);
  assert.throws(() => utilisationsParRang(2, -1), RangeError);
});

test('apprendre : rang ≤ Puissance (p. 111)', () => {
  assert.equal(peutApprendre(2, 2), true);
  assert.equal(peutApprendre(2, 3), false);
});

test('réserve : exemple du livre, Puissance 2, deux sorts de rang 0, un de rang 1, un de rang 2 → 3, 3, 2, 1 (p. 112)', () => {
  const sorts = [{ id: 'a', rang: 0 }, { id: 'b', rang: 0 }, { id: 'c', rang: 1 }, { id: 'd', rang: 2 }];
  assert.deepEqual(creerReserve(sorts, 2), { a: 3, b: 3, c: 2, d: 1 });
});

test('lancer : dépense une utilisation ; plus d’utilisation, plus de lancement ; sort inconnu refusé (p. 112)', () => {
  let r = creerReserve([{ id: 'd', rang: 2 }], 2);
  const l1 = lancerSort(r, 'd');
  assert.equal(l1.ok, true);
  assert.deepEqual(l1.reserve, { d: 0 });
  assert.deepEqual(r, { d: 1 }, 'réserve reçue inchangée');
  assert.equal(lancerSort(l1.reserve, 'd').raison, 'plus-d-utilisation');
  assert.equal(lancerSort(r, 'x').raison, 'sort-inconnu');
});

test('Sacrifice : dépense l’utilisation du sort sacrifié (p. 115)', () => {
  const r = creerReserve([{ id: 'a', rang: 0 }, { id: 'b', rang: 1 }], 1);
  const s = sacrifierSort(r, 'b');
  assert.equal(s.ok, true);
  assert.deepEqual(s.reserve, { a: 2, b: 0 });
  assert.equal(sacrifierSort(s.reserve, 'b').raison, 'plus-d-utilisation');
});

test('repos : toutes les utilisations reviennent (p. 112)', () => {
  const sorts = [{ id: 'a', rang: 0 }, { id: 'b', rang: 1 }];
  assert.deepEqual(regagnerApresRepos(sorts, 1), { a: 2, b: 1 });
});

test('seuil : sort d’attaque contre la Défense ou un attribut ; utilitaire sur cible non consentante contre l’Agilité ; sinon aucun jet (p. 112, p. 114)', () => {
  const cible = { defense: 15, force: 12, agilite: 13, intellect: 9, volonte: 11, perception: 10 };
  assert.deepEqual(seuilDuSort({ type: 'attaque', contre: 'defense' }, cible), { jet: true, seuil: 15 });
  assert.deepEqual(seuilDuSort({ type: 'attaque', contre: 'force' }, cible), { jet: true, seuil: 12 });
  assert.deepEqual(seuilDuSort({ type: 'utilitaire' }, cible, { consentante: false }), { jet: true, seuil: 13 });
  assert.deepEqual(seuilDuSort({ type: 'utilitaire' }, cible, { consentante: true }), { jet: false, seuil: null });
  assert.deepEqual(seuilDuSort({ type: 'utilitaire' }, cible), { jet: false, seuil: null }, 'par défaut, la cible est consentante');
  assert.deepEqual(seuilDuSort({ type: 'attaque', contre: 'defense' }, { }), { jet: true, seuil: null }, 'Défense absente : vide');
});

test('magie noire : 1 Corruption à la découverte ; à l’apprentissage, 1 si le d6 est inférieur au total de sorts noirs appris (p. 111)', () => {
  assert.equal(corruptionDecouverte('necromancie'), 1);
  assert.equal(corruptionDecouverte('feu'), 0);
  assert.equal(corruptionApprentissage(2, 3), 1);
  assert.equal(corruptionApprentissage(3, 3), 0);
  assert.equal(avantagesContreFolie(['necromancie', 'feu', 'interdit', 'interdit']), 3, 'un avantage par sort de magie noire appris');
  assert.equal(avantagesContreFolie(undefined), 0);
});

test('Concentration : 1 round, prolongée jusqu’à la fin du prochain round, dans sa durée maximale (p. 48, p. 113)', () => {
  const e = debutConcentration({ debutRound: 2, maxRounds: 6 });
  assert.equal(e.finRound, 3, '« dure normalement 1 round »');
  const e2 = seConcentrer(e, 3);
  assert.equal(e2.finRound, 4);
  assert.equal(e.finRound, 3, 'effet reçu inchangé');
  const loin = seConcentrer({ ...e, finRound: 7 }, 7);
  assert.equal(loin.finRound, 8, 'plafond : debutRound + maxRounds');
  const plafond = seConcentrer({ ...e, finRound: 8 }, 8);
  assert.equal(plafond.finRound, 8);
  assert.equal(seConcentrer({ ...e, finRound: 5 }, 3).finRound, 5, 'se concentrer ne raccourcit pas l’effet');
});

test('Concentration perdue sur un test de Volonté raté après dégâts ou Folie (p. 49)', () => {
  const e = debutConcentration({ debutRound: 1, maxRounds: 6 });
  assert.equal(perdreConcentration(e, { volonteReussie: true }).finie, false);
  const p = perdreConcentration(e, { volonteReussie: false });
  assert.equal(p.finie, true);
});

test('un même sort ne se cumule pas sur une cible : le plus récent remplace l’ancien ; sorts différents cumulés (p. 115)', () => {
  const actifs = [{ sortId: 'contrainte', lanceur: 'a', debutRound: 1 }, { sortId: 'benir', lanceur: 'b', debutRound: 1 }];
  const r = appliquerSortSurCible(actifs, { sortId: 'contrainte', lanceur: 'c', debutRound: 3 });
  assert.equal(r.length, 2);
  assert.deepEqual(r.find(x => x.sortId === 'contrainte'), { sortId: 'contrainte', lanceur: 'c', debutRound: 3 });
  assert.equal(actifs[0].lanceur, 'a', 'liste reçue inchangée');
  assert.equal(appliquerSortSurCible(undefined, { sortId: 'x' }).length, 1);
});

test('aura d’un sort ou d’un talent : rayon fixe, ou formule sur la Puissance (Éclat sanctifié p. 72 : deux fois la Puissance) ; absente = pas d’aura', () => {
  assert.equal(rayonAura({ rayonM: 5 }, { puissance: 3 }), 5);
  assert.equal(rayonAura({ rayonM: { facteurPuissance: 2 } }, { puissance: 3 }), 6);
  assert.equal(rayonAura({ rayonM: { facteurPuissance: 1, plus: 1 } }, { puissance: 2 }), 3);
  assert.equal(rayonAura({ rayonM: { rangPlus: 1 } }, { rang: 2 }), 3, 'rang du sort + 1 (Présence fatale)');
  assert.equal(rayonAura(null, { puissance: 3 }), null);
  assert.equal(rayonAura({ rayonM: null }, { puissance: 3 }), null, 'rayon non donné par le livre : vide');
});

test('contre-vérification O3 : immunité « — », Concentration sans plafond et perdue pour de bon, entrées invalides refusées', () => {
  assert.deepEqual(seuilDuSort({ type: 'attaque', contre: 'intellect' }, { defense: 15, intellect: null }), { jet: false, seuil: null, immunise: true });
  assert.deepEqual(seuilDuSort({ type: 'utilitaire' }, { agilite: null }, { consentante: false }), { jet: false, seuil: null, immunise: true });
  const libre = debutConcentration({ debutRound: 1 });
  assert.equal(seConcentrer(libre, 9).finRound, 10, 'sans durée maximale, pas de plafond');
  const perdue = perdreConcentration(libre, { volonteReussie: false });
  assert.equal(perdreConcentration(perdue, { volonteReussie: true }).finie, true);
  assert.equal(seConcentrer(perdue, 1).finRound, perdue.finRound);
  assert.throws(() => corruptionApprentissage(undefined, 2), RangeError);
  assert.throws(() => utilisationsParRang(2, ''), RangeError);
  assert.throws(() => creerReserve([{ id: 'a' }], 2), RangeError);
});

test('module pur : seuls imports permis, ./regles.js et ./tour.js', () => {
  const src = readFileSync(new URL('../../../ombre/magie.js', import.meta.url), 'utf8');
  const imports = [...src.matchAll(/^\s*import\s[^;]*?from\s+['"]([^'"]+)['"]/gm)].map(m => m[1]);
  for (const i of imports) assert.ok(['./regles.js', './tour.js'].includes(i), i);
  assert.equal(/Math\.random|document\.|window\./.test(src), false);
});
