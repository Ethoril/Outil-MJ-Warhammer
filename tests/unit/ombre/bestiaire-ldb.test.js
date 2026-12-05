// Lot O5b — Bestiaire du livre de base de L'Ombre du Seigneur Démon (`ombre/donnees/bestiaire-ldb.js`),
// produit par l'extracteur `tools/ombre/extraire-creatures.mjs` depuis le texte du livre.
// Tests d'acceptation écrits avant le code (Claude). Pages imprimées (page PDF = page imprimée + 2).
// Rien d'inventé : un champ absent de la fiche reste vide.
import { test } from 'node:test';
import { strict as assert } from 'node:assert';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { BESTIAIRE_LDB } from '../../../ombre/donnees/bestiaire-ldb.js';
import { normaliserProfil, validerProfil } from '../../../ombre/profils.js';

const parNom = nom => BESTIAIRE_LDB.find(c => c.nom === nom);

test('130 fiches de créatures et de personnages, de la p. 218 à la p. 274, chacune avec sa page', () => {
  assert.equal(BESTIAIRE_LDB.length, 130);
  for (const c of BESTIAIRE_LDB) {
    assert.equal(c.source?.livre, 'LDB', c.nom);
    assert.ok(c.source.page >= 218 && c.source.page <= 274, `${c.nom} p. ${c.source.page}`);
    assert.equal(c.kind, 'CREATURE');
  }
  const noms = BESTIAIRE_LDB.map(c => c.nom);
  assert.equal(new Set(noms.map((n, i) => `${n}@${BESTIAIRE_LDB[i].source.page}`)).size, noms.length, 'pas de doublon');
});

test('chaque fiche est un profil valide (module des profils, lot O4)', () => {
  for (const c of BESTIAIRE_LDB) assert.deepEqual(validerProfil(normaliserProfil(c)), [], c.nom);
});

test('Gobelin (p. 236)', () => {
  const g = parNom('Gobelin');
  assert.equal(g.source.page, 236);
  assert.equal(g.difficulte, 1);
  assert.equal(g.descripteur, 'Fée');
  assert.equal(g.effroi, null);
  assert.equal(g.gabarit, '1/2');
  assert.equal(g.perception, 12);
  assert.deepEqual(g.sens, ['vision des ombres']);
  assert.equal(g.defense, 14);
  assert.equal(g.sante, 8);
  assert.equal(g.folie, 1);
  assert.equal(g.corruption, 1);
  assert.deepEqual(g.attributs, { force: 8, agilite: 13, intellect: 11, volonte: 9 });
  assert.equal(g.vitesse, 10);
  assert.deepEqual(g.immunites, { degats: ['maladies'], afflictions: ['charme', 'malade'] });
  assert.ok(g.traits.some(t => t.nom === 'Vulnérabilité au fer' && t.texte.startsWith('Un gobelin est affaibli')));
  assert.deepEqual(g.attaques.map(a => [a.nom, a.type, a.portee, a.bonus, a.avantages, a.degats]),
    [['Lance', 'melee', null, 3, 0, '1d6'], ['Arc', 'distance', 'longue', 3, 0, '1d6']]);
  assert.ok(g.actionsSpeciales.some(a => a.nom === 'Bondir à l’abri'));
});

test('Mégère (p. 246-247) : effroi, Folie « — », attaques spéciales, magie, fin du round, Adversaire épique', () => {
  const m = parNom('Mégère');
  assert.equal(m.source.page, 246);
  assert.equal(m.difficulte, 500);
  assert.equal(m.descripteur, 'Fée (diable)');
  assert.equal(m.effroi, 'terrifiant');
  assert.equal(m.gabarit, '1');
  assert.equal(m.folie, null);
  assert.equal(m.corruption, 5);
  assert.equal(m.vitesse, 8);
  assert.deepEqual(m.immunites.afflictions, ['endormi', 'charme', 'etourdi', 'malade', 'stupefait'], '« sidéré » lu comme stupéfait (arbitrage du MJ)');
  assert.deepEqual(m.attaques.map(a => [a.nom, a.bonus, a.avantages, a.degats]), [['Griffes', 5, 3, '4d6']]);
  assert.deepEqual(m.attaquesSpeciales.map(a => a.nom), ['Double attaque', 'Mauvais œil', 'Sommeil maudit', 'Feu ensorcelé']);
  assert.deepEqual(m.actionsSpeciales.map(a => a.nom), ['Apparence altérée', 'Nuage de fumée']);
  assert.equal(m.magie.puissance, 4);
  assert.equal(m.magie.sorts.length, 13);
  assert.deepEqual(m.magie.sorts[0], { tradition: 'malediction', nom: 'maléfice', utilisations: 5 });
  assert.ok(m.magie.sorts.some(s => s.tradition === 'interdit' && s.nom === 'odieuse défécation' && s.utilisations === 2));
  assert.deepEqual(m.finDuRound.map(a => a.nom), ['Récupération épique', 'Adversaire épique']);
  assert.equal(m.adversaireEpique, true);
  assert.equal(m.traits.some(t => /^Mère de l/.test(t.nom) || /hantent les terres/.test(t.texte)), false, 'la prose de la fiche suivante ne déborde pas');
});

test('Mère de l’effroi (p. 247) : déplacement spécial, talent d’attaque', () => {
  const m = parNom('Mère de l’effroi');
  assert.equal(m.effroi, 'effrayant');
  assert.equal(m.descripteur, 'Monstre');
  assert.deepEqual(m.deplacements, ['volant (papillonne)']);
  assert.equal(m.attaques[0].degats, '2d6 plus Poison');
  assert.ok(m.attaques[0].talents?.some(t => t.nom === 'Poison'), 'talent d’attaque rattaché à l’attaque');
});

test('Le Rire dans le Puits (p. 274) : Folie et Corruption absentes de la fiche restent vides ; 20+', () => {
  const r = parNom('Le Rire dans le Puits');
  assert.equal(r.source.page, 274);
  assert.equal(r.folie, null);
  assert.equal(r.corruption, null);
  assert.equal(r.attaques[0].extra20, 'baiser déshydratant');
  assert.equal(r.attaques[0].degats, '2d6');
  assert.ok(r.immunites.afflictions.includes('stupefait'));
});

test('Amphisbène (p. 218) : Deux têtes', () => {
  assert.equal(parNom('Amphisbène').deuxTetes, true);
});

// Fidélité au livre : relit le texte extrait quand il est présent sur le poste du MJ (tmp/ n'est pas versionné).
// Dossier du texte : variable OMBRE_LIVRES (un worktree n'a pas de tmp/), sinon tmp/ombre/livres-brut du dépôt.
const CORPUS = process.env.OMBRE_LIVRES ? pathToFileURL(process.env.OMBRE_LIVRES.replace(/[\/]?$/, '/'))
  : new URL('../../../tmp/ombre/livres-brut/', import.meta.url);
const fichierLdb = existsSync(CORPUS) ? readdirSync(CORPUS).find(f => f.startsWith('1173')) : null;
const norm = s => s.normalize('NFKC').replace(/[’‘]/g, "'").replace(/[  \s]+/g, ' ').replace(/[‑–]/g, '-').toLowerCase();

test('fidélité : nom, Difficulté, Défense, Santé et textes des traits se retrouvent sur la page de la fiche (ou les deux suivantes)', { skip: !fichierLdb && 'texte du livre absent (tmp/ombre)' }, () => {
  const parts = readFileSync(new URL(fichierLdb, CORPUS), 'utf8').split(/=== PAGE PDF (\d+) ===\n/);
  const pages = {};
  for (let i = 1; i < parts.length; i += 2) pages[Number(parts[i]) - 2] = norm(parts[i + 1]);
  const manques = [];
  for (const c of BESTIAIRE_LDB) {
    // une fiche peut se poursuivre en haut de la colonne ou de la page suivante, jusqu'à deux pages plus loin (Démon moyen p. 228-230)
    const texte = (pages[c.source.page] ?? '') + ' ' + (pages[c.source.page + 1] ?? '') + ' ' + (pages[c.source.page + 2] ?? '');
    const attendus = [c.nom, `difficulté ${c.difficulte}`, `santé ${c.sante}`];
    if (c.defense !== null) attendus.push(`défense ${c.defense}`);
    for (const t of [...c.traits, ...c.attaquesSpeciales, ...c.actionsSpeciales, ...c.finDuRound]) attendus.push(`${t.nom}. ${t.texte}`.slice(0, 80));
    for (const a of attendus) if (!texte.includes(norm(String(a)))) manques.push(`${c.nom} p. ${c.source.page} : ${a}`);
  }
  assert.deepEqual(manques, []);
});
