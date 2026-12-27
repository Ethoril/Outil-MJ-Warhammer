// Lot O7 — L'Ombre du Seigneur Démon sur la carte : projection participant → pion par le protocole commun
// (js/core/map-link-protocol.js, version 3), sur le modèle d'Imperium. Décisions du MJ (04/12/2026) : 1 case = 1 m ;
// `health` wounded dès 1 dégât, critical dès « blessé » (moitié de la Santé, p. 34) ; vision en cases de 1 m (vision des
// ténèbres 20, aveugle 100, sinon celle de la carte). Sept marqueurs ajoutés à la carte pour les afflictions (lot O0).
// Tests d'acceptation écrits avant le code (Claude).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { MARQUEURS_CARTE, MAP_LINK_VERSION } from '../../../js/core/map-link-protocol.js';
import { creerReserve, ajouterProfil } from '../../../ombre/profils.js';
import { BESTIAIRE_LDB } from '../../../ombre/donnees/bestiaire-ldb.js';
import * as R from '../../../ombre/rencontre.js';
import { refCarteDe, etatPionDe, attaqueDeLaRencontre, creerLiaisonCarte, MARQUEUR_DE_L_AFFLICTION } from '../../../ombre/projection-carte.js';
import { validerMessage } from '../../fixtures/liaison-carte-exemples.mjs';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../../..');
const cr = nom => ({ ...BESTIAIRE_LDB.find(c => c.nom.toLowerCase() === nom.toLowerCase()) });
const ALDRIC = { id: 'aldric', nom: 'Aldric', kind: 'PJ', camp: 'pj', sante: 14, vitesse: 10, gabarit: '1', folie: 0, corruption: 0,
  attributs: { force: 15, agilite: 11, intellect: 10, volonte: 9 }, armure: 'harnois', image: 'maps/tokens/joueurs/aldric.webp',
  attaques: [{ nom: 'Épée', type: 'melee', bonus: 4, avantages: 0, degats: '1d6 + 2' }] };
const des = ({ d20 = [], lancer = [], d3 = [] } = {}) => ({
  d20: () => { if (!d20.length) throw new RangeError('d20'); return d20.shift(); }, d6: () => { throw new RangeError('d6'); },
  d3: () => { if (!d3.length) throw new RangeError('d3'); return d3.shift(); },
  lancer: () => { if (!lancer.length) throw new RangeError('lancer'); return lancer.shift(); } });

function rencontre(profils) {
  let r = creerReserve();
  for (const p of profils) r = ajouterProfil(r, p);
  return R.commencerCombat(R.composerRencontre(r, profils.map(p => ({ profilId: p.id }))), des({ d3: [1, 1, 1] }));
}
const etatValide = etat => validerMessage({ v: 3, type: 'token.state', seq: 1, at: 1_764_000_000_000, from: 'outil-mj', payload: etat });

test('ref : pj:<profil> pour un PJ, p:<id> pour une créature', () => {
  const s = rencontre([ALDRIC, { ...cr('Gobelin'), id: 'gobelin' }]);
  assert.deepEqual(s.participants.map(refCarteDe), ['pj:aldric', 'p:gobelin']);
});

test('pion d’un PJ : nom, camp, image, 1 case, Vitesse en cases de 1 m avec le malus d’armure lourde, Sprinter = double (p. 37, 49, 100)', () => {
  const s = rencontre([ALDRIC]);
  const e = etatPionDe(R.participant(s, 'aldric'));
  assert.equal(e.ref, 'pj:aldric');
  assert.equal(e.label, 'Aldric');
  assert.equal(e.camp, 'pj');
  assert.equal(e.kind, 'pc');
  assert.equal(e.visionSource, true);
  assert.equal(e.imageUrl, 'maps/tokens/joueurs/aldric.webp');
  assert.equal(e.sizeCells, 1);
  assert.equal(e.speedCells, 8, 'Vitesse 10, harnois −2 (p. 100)');
  assert.equal(e.runCells, 16);
  assert.deepEqual(e.hp, { current: 14, max: 14 });
  assert.equal(e.health, 'unharmed');
  assert.equal(e.dead, false);
  assert.deepEqual(etatValide(e), []);
});

test('Gabarit et vision : Gabarit 1/2 sur 1 case, Gabarit 2 sur 2 ; vision des ténèbres 20 cases, aveugle 100, sinon celle de la carte (p. 37, 217)', () => {
  const s = rencontre([{ ...cr('Gobelin'), id: 'gobelin' }, { ...cr('Troll'), id: 'troll' }]);
  const gob = etatPionDe(R.participant(s, 'gobelin'));
  assert.equal(gob.sizeCells, 1);
  assert.equal(gob.visionDim, null, 'vision des ombres : la carte garde la sienne');
  const t = R.participant(s, 'troll');
  assert.equal(etatPionDe(t).sizeCells, Math.max(1, Math.ceil(Number(eval(t.gabarit)))));
  const tenebres = etatPionDe({ ...R.participant(s, 'gobelin'), sens: ['vision des ténèbres'] });
  assert.equal(tenebres.visionDim, 20);
  assert.equal(etatPionDe({ ...R.participant(s, 'gobelin'), sens: ['aveugle'] }).visionDim, 100);
});

test('santé : wounded dès 1 dégât, critical dès « blessé », mort = dead (p. 34, 40)', () => {
  let s = rencontre([ALDRIC]);
  s = R.appliquerDegatsDirects(s, { id: 'aldric', montant: 1 });
  assert.equal(etatPionDe(R.participant(s, 'aldric')).health, 'wounded');
  s = R.appliquerDegatsDirects(s, { id: 'aldric', montant: 6 });
  const e = etatPionDe(R.participant(s, 'aldric'));
  assert.equal(e.health, 'critical');
  assert.deepEqual(e.hp, { current: 7, max: 14 });
  const mort = etatPionDe(R.participant(R.appliquerDegatsDirects(s, { id: 'aldric', montant: 14 }), 'aldric'));
  assert.equal(mort.dead, true);
  assert.deepEqual(etatValide(mort), []);
});

test('afflictions → marqueurs : les 19 afflictions ont un marqueur connu de la carte, doublons fusionnés (p. 41-42)', () => {
  assert.equal(Object.keys(MARQUEUR_DE_L_AFFLICTION).length, 19);
  for (const m of Object.values(MARQUEUR_DE_L_AFFLICTION)) assert.ok(MARQUEURS_CARTE.includes(m), m);
  assert.equal(MARQUEUR_DE_L_AFFLICTION['a-terre'], 'prone');
  assert.equal(MARQUEUR_DE_L_AFFLICTION.affaibli, 'weakened');
  assert.equal(MARQUEUR_DE_L_AFFLICTION.stupefait, 'dazed');
  assert.equal(MARQUEUR_DE_L_AFFLICTION.vulnerable, 'defenseless');
  let s = rencontre([ALDRIC]);
  for (const a of ['empoisonne', 'empoisonne', 'affaibli', 'a-terre']) s = R.poserAffliction(s, { id: 'aldric', affliction: a });
  const e = etatPionDe(R.participant(s, 'aldric'));
  assert.deepEqual([...e.markers].sort(), ['poisoned', 'prone', 'weakened']);
  assert.deepEqual(etatValide(e), []);
});

test('fx.attack : l’issue de la dernière attaque, damage = dégâts subis sur un coup qui porte (contrat §9.3)', () => {
  const avant = rencontre([ALDRIC, { ...cr('Gobelin'), id: 'gobelin' }]);
  const touche = R.attaquer(avant, { attaquantId: 'aldric', cibleId: 'gobelin', attaque: 0 }, des({ d20: [12], lancer: [3] }));
  assert.deepEqual(attaqueDeLaRencontre(avant, touche), { attackerId: 'aldric', targetId: 'gobelin', outcome: 'hit', damage: 3 });
  const rate = R.attaquer(avant, { attaquantId: 'aldric', cibleId: 'gobelin', attaque: 0 }, des({ d20: [2] }));
  assert.deepEqual(attaqueDeLaRencontre(avant, rate), { attackerId: 'aldric', targetId: 'gobelin', outcome: 'miss' });
  assert.equal(attaqueDeLaRencontre(touche, touche), null, 'rien de nouveau : rien n’est envoyé');
});

test('liaison : hello, instantané et pions conformes au contrat, participant actif en mj.turn, trait d’attaque', () => {
  const envoyes = [];
  const reserve = ajouterProfil(ajouterProfil(creerReserve(), ALDRIC), { ...cr('Gobelin'), id: 'gobelin' });
  const avant = R.commencerCombat(R.composerRencontre(reserve, [{ profilId: 'aldric' }, { profilId: 'gobelin' }]), des());
  let etat = { reserve, rencontre: R.choisirTour(avant, { id: 'aldric', type: 'rapide' }).etat };
  const lien = creerLiaisonCarte({ channel: { postMessage: m => envoyes.push(m), close() {} }, getEtat: () => etat, now: () => 1000 });
  lien.onMessage({ v: MAP_LINK_VERSION, type: 'map.hello', seq: 1, at: 0, from: 'map', payload: {} });
  assert.equal(lien.status(), 'connected');
  const precedente = etat.rencontre;
  etat = { reserve, rencontre: R.attaquer(precedente, { attaquantId: 'aldric', cibleId: 'gobelin', attaque: 0 }, des({ d20: [12], lancer: [3] })) };
  lien.apresAction(precedente, etat.rencontre);
  lien.refresh();
  for (const m of envoyes) assert.deepEqual(validerMessage(m), [], `${m.type} conforme au contrat`);
  assert.ok(envoyes.some(m => m.type === 'mj.turn' && m.payload.ref === 'pj:aldric'));
  assert.ok(envoyes.some(m => m.type === 'fx.attack' && m.payload.attackerRef === 'pj:aldric' && m.payload.targetRef === 'p:gobelin' && m.payload.outcome === 'hit'));
  lien.close();
});

function fermeture(entree) {
  const vus = new Set(), file = [join(ROOT, entree)];
  while (file.length) {
    const fichier = file.pop();
    const source = readFileSync(fichier, 'utf8');
    const specs = [...source.matchAll(/(?:import|export)\s[^'"]*?from\s*['"]([^'"]+)['"]|import\s*\(\s*['"]([^'"]+)['"]\s*\)|import\s*['"]([^'"]+)['"]/g)]
      .map(m => m[1] ?? m[2] ?? m[3]).filter(spec => spec.startsWith('.'));
    for (const spec of specs) {
      const cible = resolve(dirname(fichier), spec);
      assert.ok(existsSync(cible), `import introuvable : ${spec}`);
      const cle = relative(ROOT, cible).replaceAll('\\', '/');
      if (!vus.has(cle)) { vus.add(cle); file.push(cible); }
    }
  }
  return [...vus].sort();
}

test('la projection ne charge que ombre/ et les modules communs du chapeau', () => {
  const source = readFileSync(join(ROOT, 'tests/unit/chapeau/modules-communs.test.mjs'), 'utf8');
  const communs = [...source.match(/MODULES_COMMUNS\s*=\s*Object\.freeze\(\[([\s\S]*?)\]\);/)[1].matchAll(/'([^']+)'/g)].map(m => m[1]);
  const dehors = fermeture('ombre/projection-carte.js').filter(c => !c.startsWith('ombre/') && !communs.includes(c));
  assert.deepEqual(dehors, []);
});
