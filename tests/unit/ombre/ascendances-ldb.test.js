// Lot O5g — Ascendances du livre de base de L'Ombre du Seigneur Démon (ch. 1, p. 11-22) : `ombre/donnees/ascendances-ldb.js`
// (valeurs de départ, traits, talent d'expert du niveau 4) et effets de leurs talents ajoutés à
// `ombre/donnees/effets-talents-ldb.js` sous la clé « ascendance/<id>/<nom> » (même moteur que les voies).
// Pages imprimées (page PDF − 2). Tests d'acceptation écrits avant le code (Claude).
import { test } from 'node:test';
import { strict as assert } from 'node:assert';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { ASCENDANCES_LDB } from '../../../ombre/donnees/ascendances-ldb.js';
import { EFFETS_TALENTS_LDB } from '../../../ombre/donnees/effets-talents-ldb.js';
import { normaliserProfil, creerReserve, ajouterProfil } from '../../../ombre/profils.js';
import { BESTIAIRE_LDB } from '../../../ombre/donnees/bestiaire-ldb.js';
import * as R from '../../../ombre/rencontre.js';

const asc = id => ASCENDANCES_LDB.find(a => a.id === id);
const eff = (id, nom) => EFFETS_TALENTS_LDB.find(x => x.cle === `ascendance/${id}/${nom}`);

test('six ascendances du livre de base, chacune avec sa page de création', () => {
  assert.deepEqual(ASCENDANCES_LDB.map(a => a.id), ['humain', 'automate', 'changelin', 'gobelin', 'nain', 'orc']);
  assert.deepEqual(ASCENDANCES_LDB.map(a => a.nom), ['Humain', 'Automate', 'Changelin', 'Gobelin', 'Nain', 'Orc']);
  assert.deepEqual(ASCENDANCES_LDB.map(a => a.page), [12, 13, 15, 17, 20, 22]);
});

test('valeurs de départ des attributs et caractéristiques (p. 12-22)', () => {
  const attr = id => asc(id).attributs;
  assert.deepEqual(attr('humain'), { force: 10, agilite: 10, intellect: 10, volonte: 10 });
  assert.deepEqual(attr('automate'), { force: 9, agilite: 8, intellect: 9, volonte: 9 });
  assert.deepEqual(attr('changelin'), { force: 9, agilite: 10, intellect: 10, volonte: 10 });
  assert.deepEqual(attr('gobelin'), { force: 8, agilite: 12, intellect: 10, volonte: 9 });
  assert.deepEqual(attr('nain'), { force: 10, agilite: 9, intellect: 10, volonte: 10 });
  assert.deepEqual(attr('orc'), { force: 11, agilite: 10, intellect: 9, volonte: 9 });
  // Vitesse, Gabarit (texte du livre), Corruption de départ
  assert.deepEqual(ASCENDANCES_LDB.map(a => a.vitesse), [10, 8, 10, 10, 8, 12]);
  assert.deepEqual(ASCENDANCES_LDB.map(a => a.gabarit), ['1/2 ou 1', '1', '1', '1/2', '1/2', '1']);
  assert.deepEqual(ASCENDANCES_LDB.map(a => a.corruption), [0, 0, 0, 0, 0, 1]);
  // Perception = Intellect + bonus ; Santé = Force + bonus ; Défense = Agilité, sauf l'automate (13)
  assert.deepEqual(ASCENDANCES_LDB.map(a => a.perceptionBonus), [0, 0, 1, 1, 1, 1]);
  assert.deepEqual(ASCENDANCES_LDB.map(a => a.santeBonus), [0, 0, 0, 0, 4, 0]);
  assert.deepEqual(ASCENDANCES_LDB.map(a => a.defenseFixe), [null, 13, null, null, null, null]);
  // humain : « Choisissez un attribut et augmentez-le de 1 point » (p. 12), contre-vérification du 05/12
  assert.deepEqual(ASCENDANCES_LDB.map(a => a.attributAuChoix), [1, 0, 0, 0, 0, 0]);
});

test('traits de chaque ascendance, texte du livre', () => {
  const noms = id => asc(id).traits.map(t => t.nom);
  assert.deepEqual(noms('humain'), []);
  assert.deepEqual(noms('automate'), ['Immunités', 'Clef', 'Corps mécanique']);
  assert.deepEqual(noms('changelin'), ['Immunités', 'Vulnérabilité au fer', 'Vision des ombres', 'Usurpation d’identité']);
  assert.deepEqual(noms('gobelin'), ['Immunités', 'Vulnérabilité au fer', 'Vision des ombres', 'Discret']);
  assert.deepEqual(noms('nain'), ['Vision des ténèbres', 'Créature honnie', 'Robuste constitution']);
  assert.deepEqual(noms('orc'), ['Vision des ombres']);
  assert.match(asc('nain').traits[2].texte, /Le poison vous inflige moitié moins de dégâts/);
});

test('niveau 4 : Santé gagnée et talent d’expert (ou un sort à la place)', () => {
  const n4 = id => asc(id).niveau4;
  assert.deepEqual(ASCENDANCES_LDB.map(a => a.niveau4.sante), [5, 5, 4, 4, 6, 6]);
  assert.deepEqual(ASCENDANCES_LDB.map(a => a.niveau4.talent.nom),
    ['Déterminé', 'Pousser les engrenages', 'Atout du métamorphe', 'Bondir à l’abri', 'Se secouer', 'Accès de fureur']);
  assert.equal(n4('gobelin').page, 18);
  assert.match(n4('orc').talent.texte, /prochain jet d’attaque avant la fin du prochain round avec 1 avantage/);
});

test('effets : chaque trait et talent d’ascendance a son entrée « ascendance/<id>/<nom> »', () => {
  for (const a of ASCENDANCES_LDB) {
    for (const t of [...a.traits, a.niveau4.talent]) {
      const e = eff(a.id, t.nom);
      assert.ok(e, `${a.id} : ${t.nom}`);
      assert.equal(e.voieId, `ascendance-${a.id}`);
      assert.equal(typeof e.automatise, 'boolean');
      if (!e.automatise) assert.ok(e.rappel, `${e.cle} : rappel attendu`);
    }
  }
  // immunités de l'automate (p. 13) : sans condition
  const imm = eff('automate', 'Immunités').effets.find(f => f.type === 'immunite');
  assert.deepEqual([...imm.degats].sort(), ['maladies', 'poison']);
  assert.deepEqual([...imm.afflictions].sort(), ['empoisonne', 'endormi', 'fatigue', 'malade']);
  assert.equal(imm.condition ?? null, null);
  // Robuste constitution (p. 20) : demi-dégâts du poison sans condition, 1 avantage aux tests contre empoisonné
  const rc = eff('nain', 'Robuste constitution').effets;
  assert.ok(rc.some(f => f.type === 'demi-degats' && f.sources.includes('poison') && !f.condition));
  assert.ok(rc.some(f => f.type === 'avantage' && f.n === 1 && f.sur === 'test' && f.condition));
  // Créature honnie, Accès de fureur, Atout du métamorphe : 1 avantage d'attaque à condition
  for (const [id, nom] of [['nain', 'Créature honnie'], ['orc', 'Accès de fureur'], ['changelin', 'Atout du métamorphe']]) {
    assert.ok(eff(id, nom).effets.some(f => f.type === 'avantage' && f.n === 1 && f.sur === 'attaque' && f.condition), nom);
  }
  // Se secouer (p. 20) : action, soin = vitesse de guérison, une fois par repos
  assert.ok(eff('nain', 'Se secouer').effets.some(f => f.type === 'action' && f.soin === 'vitesse-guerison' && f.utilisations === 'repos'));
});

test('profil : `ascendance` gardée, absente = null', () => {
  assert.equal(normaliserProfil({ nom: 'Brokk', kind: 'PJ', sante: 14, ascendance: 'nain' }).ascendance, 'nain');
  assert.equal(normaliserProfil({ nom: 'Aldric', kind: 'PJ', sante: 14 }).ascendance, null);
});

test('moteur : un nain divise par deux les dégâts du poison (Robuste constitution, p. 20)', () => {
  const GOB = { ...BESTIAIRE_LDB.find(c => c.nom === 'Gobelin'), id: 'gobelin' };
  let r = creerReserve();
  r = ajouterProfil(r, { id: 'brokk', nom: 'Brokk', kind: 'PJ', camp: 'pj', sante: 14, vitesse: 8, ascendance: 'nain',
    attributs: { force: 10, agilite: 9, intellect: 10, volonte: 10 }, talents: ['ascendance/nain/Robuste constitution'], attaques: [] });
  r = ajouterProfil(r, GOB);
  const des = { d20: () => 10, d6: () => 3, d3: () => 2, lancer: () => 6 };
  const s = R.commencerCombat(R.composerRencontre(r, [{ profilId: 'brokk' }, { profilId: 'gobelin' }]), des);
  const apres = R.lancerDegats(s, { cibleId: 'brokk', expression: '1d6', source: 'poison' }, des);
  assert.equal(R.participant(apres, 'brokk').degats, 3);
});

const CORPUS = process.env.OMBRE_LIVRES ? pathToFileURL(process.env.OMBRE_LIVRES.replace(/[\\/]?$/, '/'))
  : new URL('../../../tmp/ombre/livres-brut/', import.meta.url);
const fichier = existsSync(CORPUS) ? readdirSync(CORPUS).find(f => f.startsWith('1173')) : null;
const norm = s => s.normalize('NFKC').replace(/[’‘]/g, "'").replace(/-\s*\n\s*/g, '').replace(/[  \s]+/g, ' ').replace(/[‑–]/g, '-').toLowerCase();

test('fidélité : nom et texte de chaque trait et talent sur sa page (ou voisine)', { skip: !fichier && 'texte du livre absent (tmp/ombre)' }, () => {
  const parts = readFileSync(new URL(fichier, CORPUS), 'utf8').split(/=== PAGE PDF (\d+) ===\n/);
  const pages = {};
  for (let i = 1; i < parts.length; i += 2) pages[Number(parts[i]) - 2] = norm(parts[i + 1]);
  const manques = [];
  for (const a of ASCENDANCES_LDB) {
    for (const [t, page] of [...a.traits.map(t => [t, a.page]), [a.niveau4.talent, a.niveau4.page]]) {
      const texte = [page - 1, page, page + 1].map(p => pages[p] ?? '').join(' ');
      if (!texte.includes(norm(t.nom)) || !texte.includes(norm(t.texte).slice(0, 60))) manques.push(`${a.id} : ${t.nom}`);
    }
  }
  assert.deepEqual(manques, []);
});
