// Lot O6a — Rencontre de L'Ombre du Seigneur Démon (moteur pur, `ombre/rencontre.js`) : composer, round,
// attaques, dégâts, afflictions, tests, fin de round. Tests d'acceptation écrits avant le code (Claude).
// Pages du livre de base (page imprimée). Profils de test tirés des livres (Gobelin p. 236, Mégère p. 246).
import { test } from 'node:test';
import { strict as assert } from 'node:assert';
import { readFileSync } from 'node:fs';
import { creerReserve, ajouterProfil } from '../../../ombre/profils.js';
import { BESTIAIRE_LDB } from '../../../ombre/donnees/bestiaire-ldb.js';
import {
  VERSION_RENCONTRE, composerRencontre, participant, commencerCombat, choisirTour, finirTour, passerPhase,
  attaquer, appliquerDegatsDirects, lancerDegats, poserAffliction, retirerAffliction, testAttribut, finirRound, desavantagesAttaque
} from '../../../ombre/rencontre.js';

const GOBELIN = BESTIAIRE_LDB.find(c => c.nom === 'Gobelin');
const MEGERE = BESTIAIRE_LDB.find(c => c.nom === 'Mégère');
const ALDRIC = { id: 'aldric', nom: 'Aldric', kind: 'PJ', camp: 'pj', sante: 14, vitesse: 10, gabarit: '1',
  attributs: { force: 14, agilite: 11, intellect: 10, volonte: 9 }, armure: 'mailles', corruption: 0, folie: 0,
  attaques: [{ nom: 'Épée', type: 'melee', bonus: 4, avantages: 0, degats: '1d6 + 2' }] };

function reserve() {
  let r = creerReserve();
  r = ajouterProfil(r, ALDRIC);
  r = ajouterProfil(r, { ...GOBELIN, id: 'gobelin' });
  r = ajouterProfil(r, { ...MEGERE, id: 'megere' });
  return r;
}

/** Fournisseur de dés scripté : files de valeurs par type ; un dé non prévu lève une RangeError. */
function des({ d20 = [], d6 = [], d3 = [], lancer = [] } = {}) {
  const f = { d20: [...d20], d6: [...d6], d3: [...d3], lancer: [...lancer] };
  const tirer = (k, meta) => { if (!f[k].length) throw new RangeError(`dé ${k} manquant (${JSON.stringify(meta)})`); return f[k].shift(); };
  return { d20: m => tirer('d20', m), d6: m => tirer('d6', m), d3: m => tirer('d3', m), lancer: (e, m) => tirer('lancer', { e, ...m }) };
}

const base = () => composerRencontre(reserve(), [{ profilId: 'aldric' }, { profilId: 'gobelin', nombre: 2 }]);

test('composer : participants copiés du profil, numérotés, sans dégâts ni affliction ; aucun round avant le combat', () => {
  const s = base();
  assert.equal(s.version, VERSION_RENCONTRE);
  assert.deepEqual(s.participants.map(p => p.nom), ['Aldric', 'Gobelin 1', 'Gobelin 2']);
  const g = s.participants[1];
  assert.equal(g.camp, 'ennemi');
  assert.equal(g.degats, 0);
  assert.equal(g.sante, 8);
  assert.equal(g.defense, 14);
  assert.deepEqual(g.afflictions, []);
  assert.equal(g.etat, 'actif');
  assert.equal(s.participants[0].defense, 15, 'Mailles 15 (p. 101)');
  assert.equal(new Set(s.participants.map(p => p.id)).size, 3, 'ids uniques');
  assert.equal(s.round, null);
  assert.deepEqual(s.journal, []);
});

test('commencer : effets de fin de round résolus avant le premier round, dont le tirage de l’Adversaire épique (p. 46, p. 247)', () => {
  const s0 = composerRencontre(reserve(), [{ profilId: 'aldric' }, { profilId: 'megere' }]);
  const s = commencerCombat(s0, des({ d3: [2] }));
  assert.equal(s.round.numero, 1);
  assert.equal(s.round.phase, 'rapide-pj');
  const meg = s.participants.find(p => p.profilId === 'megere');
  assert.equal(s.round.actionsEpiques[meg.id], 3);
  assert.ok(s.journal.some(l => /Adversaire épique/.test(l.texte)));
  assert.throws(() => commencerCombat(s0, des()), RangeError, 'le d3 manquant se signale');
});

test('surprise : les surpris ne jouent pas au premier round (p. 46)', () => {
  const s0 = base();
  const gob = s0.participants[1].id;
  const s = passerPhase(commencerCombat(s0, des(), { surpris: [gob] }));
  assert.equal(choisirTour(s, { id: gob, type: 'rapide' }).ok, false);
});

test('tour : choisir, devenir l’actif, finir ; refus expliqué hors de sa phase (p. 46)', () => {
  const s = commencerCombat(base(), des());
  const pj = s.participants[0].id;
  const r = choisirTour(s, { id: pj, type: 'rapide' });
  assert.equal(r.ok, true);
  assert.equal(r.etat.actif, pj);
  assert.equal(finirTour(r.etat, { id: pj }).actif, null);
  const refus = choisirTour(s, { id: s.participants[1].id, type: 'rapide' });
  assert.equal(refus.ok, false);
  assert.equal(refus.raison, 'pas-sa-phase');
  assert.equal(refus.etat, s, 'état inchangé');
});

test('attaque de mêlée qui touche : jet contre la Défense, dégâts lancés, cumulés ; dernière attaque notée pour la carte', () => {
  const s = commencerCombat(base(), des());
  const [pj, g1] = s.participants.map(p => p.id);
  const r = attaquer(s, { attaquantId: pj, cibleId: g1, attaque: 0 }, des({ d20: [12], lancer: [8] }));
  const cible = participant(r, g1);
  assert.equal(cible.degats, 8, '« 1d6 + 2 » lancé comme une expression : 8, la Santé du gobelin');
  assert.equal(cible.etat, 'mort', 'PNJ neutralisé : mort par défaut (p. 217)');
  assert.deepEqual(r.derniereAttaque, { attaquantId: pj, cibleId: g1, issue: 'hit', degats: 8 });
  assert.ok(r.journal.some(l => /Aldric/.test(l.texte) && /Gobelin 1/.test(l.texte)));
  assert.equal(participant(s, g1).degats, 0, 'état reçu inchangé');
});

test('attaque ratée : rien n’est appliqué, issue miss', () => {
  const s = commencerCombat(base(), des());
  const [pj, g1] = s.participants.map(p => p.id);
  const r = attaquer(s, { attaquantId: pj, cibleId: g1, attaque: 0 }, des({ d20: [5] }));
  assert.equal(participant(r, g1).degats, 0);
  assert.equal(r.derniereAttaque.issue, 'miss');
});

test('Jet d’attaque 20+ : issue critical et effet supplémentaire au journal (p. 114, p. 217)', () => {
  const s = commencerCombat(base(), des());
  const [pj, g1] = s.participants.map(p => p.id);
  const r = attaquer(s, { attaquantId: pj, cibleId: g1, attaque: 0 }, des({ d20: [19], lancer: [1] }));
  assert.equal(r.derniereAttaque.issue, 'critical', '19 + 4 = 23 ≥ 20 et ≥ 14 + 5');
});

test('avantages et désavantages de l’attaque : afflictions, à terre à portée, abri, obscurcissement, créature terrifiante (p. 41-42, 51-52, 216)', () => {
  const s = commencerCombat(base(), des());
  const [pj, g1] = s.participants.map(p => p.id);
  const affaibli = poserAffliction(s, { id: pj, affliction: 'affaibli' });
  assert.deepEqual(desavantagesAttaque(affaibli, { attaquantId: pj, cibleId: g1, attaque: 0 }), { avantages: 0, desavantages: 1 });
  const aTerre = poserAffliction(s, { id: g1, affliction: 'a-terre' });
  assert.deepEqual(desavantagesAttaque(aTerre, { attaquantId: pj, cibleId: g1, attaque: 0, aPortee: true }), { avantages: 1, desavantages: 0 });
  assert.deepEqual(desavantagesAttaque(s, { attaquantId: pj, cibleId: g1, attaque: 0, abri: 'majeur', obscurcissement: 'partiel' }), { avantages: 0, desavantages: 3 });
  const m = commencerCombat(composerRencontre(reserve(), [{ profilId: 'aldric' }, { profilId: 'megere' }]), des({ d3: [1] }));
  const [a, meg] = m.participants.map(p => p.id);
  assert.deepEqual(desavantagesAttaque(m, { attaquantId: a, cibleId: meg, attaque: 0 }), { avantages: 0, desavantages: 1 }, 'terrifiante');
  const d = attaquer(affaibli, { attaquantId: pj, cibleId: g1, attaque: 0 }, des({ d20: [10], d6: [4] }));
  assert.equal(d.derniereAttaque.issue, 'miss', '10 + 4 − 4 = 10 < 14 : le d6 de désavantage a été demandé et retranché');
});

test('abri total : l’attaque est impossible (p. 51)', () => {
  const s = commencerCombat(base(), des());
  const [pj, g1] = s.participants.map(p => p.id);
  const r = attaquer(s, { attaquantId: pj, cibleId: g1, attaque: 0, abri: 'total' }, des());
  assert.equal(r.derniereAttaque, null);
  assert.equal(r.journal.at(-1).type, 'erreur');
  assert.match(r.journal.at(-1).texte, /abri total/i);
});

test('PJ neutralisé : à terre, hors de combat ; en fin de round, jet de destinée (p. 40)', () => {
  let s = commencerCombat(base(), des());
  const pj = s.participants[0].id;
  s = appliquerDegatsDirects(s, { id: pj, montant: 14 - 1 });
  s = appliquerDegatsDirects(s, { id: pj, montant: 1 });
  const p = participant(s, pj);
  assert.equal(p.etat, 'hors-de-combat');
  assert.ok(p.afflictions.includes('a-terre'));
  assert.ok(p.afflictions.includes('vulnerable'), 'hors de combat = vulnérable (p. 40)');
  while (s.round.phase !== 'fin-de-round') s = passerPhase(s);
  const f = finirRound(s, des({ d6: [1] }));
  assert.equal(participant(f, pj).etat, 'agonise');
  assert.equal(f.round.numero, 2);
  assert.equal(f.round.phase, 'rapide-pj');
});

test('agonie puis 6 au jet de destinée : de nouveau hors de combat, plus inconscient (p. 40)', () => {
  let s = commencerCombat(base(), des());
  const pj = s.participants[0].id;
  s = appliquerDegatsDirects(appliquerDegatsDirects(s, { id: pj, montant: 13 }), { id: pj, montant: 1 });
  while (s.round.phase !== 'fin-de-round') s = passerPhase(s);
  s = finirRound(s, des({ d6: [1] }));
  while (s.round.phase !== 'fin-de-round') s = passerPhase(s);
  s = finirRound(s, des({ d6: [6] }));
  assert.equal(participant(s, pj).etat, 'hors-de-combat');
  assert.equal(participant(s, pj).afflictions.includes('inconscient'), false);
});

test('effrayé : 3 désavantages seulement quand la source de l’effroi est en vue (p. 41)', () => {
  const s = poserAffliction(commencerCombat(base(), des()), { id: 'aldric', affliction: 'effraye' });
  const [pj, g1] = s.participants.map(p => p.id);
  assert.deepEqual(desavantagesAttaque(s, { attaquantId: pj, cibleId: g1, attaque: 0 }), { avantages: 0, desavantages: 1 });
  assert.deepEqual(desavantagesAttaque(s, { attaquantId: pj, cibleId: g1, attaque: 0, sourceEffroiEnVue: true }), { avantages: 0, desavantages: 3 });
});

test('une seule source ≥ Santé tue même un PJ (p. 39)', () => {
  const s = commencerCombat(base(), des());
  const pj = s.participants[0].id;
  assert.equal(participant(appliquerDegatsDirects(s, { id: pj, montant: 14 }), pj).etat, 'mort');
});

test('afflictions : poser, ne pas doubler l’effet, retirer une à une (p. 42)', () => {
  let s = commencerCombat(base(), des());
  const g1 = s.participants[1].id;
  s = poserAffliction(s, { id: g1, affliction: 'empoisonne' });
  s = poserAffliction(s, { id: g1, affliction: 'empoisonne' });
  assert.deepEqual(participant(s, g1).afflictions, ['empoisonne', 'empoisonne']);
  s = retirerAffliction(s, { id: g1, affliction: 'empoisonne' });
  assert.deepEqual(participant(s, g1).afflictions, ['empoisonne']);
  assert.throws(() => poserAffliction(s, { id: g1, affliction: 'sidere' }), RangeError);
});

test('immunité : une affliction dont la créature est immunisée n’est pas posée (Gobelin : charmé, p. 236)', () => {
  const s = commencerCombat(base(), des());
  const g1 = s.participants[1].id;
  const r = poserAffliction(s, { id: g1, affliction: 'charme' });
  assert.deepEqual(participant(r, g1).afflictions, []);
  assert.ok(r.journal.some(l => /immunisé/.test(l.texte)));
});

test('PNJ épargné sur décision du MJ : inconscient au lieu de mort (p. 40)', () => {
  const s = commencerCombat(base(), des());
  const g1 = s.participants[1].id;
  const r = appliquerDegatsDirects(s, { id: g1, montant: 5 });
  const e = appliquerDegatsDirects(r, { id: g1, montant: 3, pnjSurvit: true });
  assert.equal(participant(e, g1).etat, 'inconscient');
  assert.ok(participant(e, g1).afflictions.includes('inconscient'));
});

test('dégâts lancés : PNJ épargné sur décision du MJ (p. 40, p. 217)', () => {
  const s = commencerCombat(base(), des());
  const g1 = s.participants[1].id;
  const { sante } = participant(s, g1);
  const r = appliquerDegatsDirects(s, { id: g1, montant: sante - 1 });
  assert.equal(participant(lancerDegats(r, { cibleId: g1, expression: '1' }, des({ lancer: [1] })), g1).etat, 'mort');
  assert.equal(participant(lancerDegats(r, { cibleId: g1, expression: '1', pnjSurvit: true }, des({ lancer: [1] })), g1).etat, 'inconscient');
});

test('test d’attribut : seuil 10, désavantages des afflictions, échec automatique (p. 31, p. 41-42)', () => {
  let s = commencerCombat(base(), des());
  const pj = s.participants[0].id;
  const r = testAttribut(s, { id: pj, attribut: 'force' }, des({ d20: [6] }));
  assert.equal(r.dernierTest.total, 10);
  assert.equal(r.dernierTest.reussi, true);
  s = poserAffliction(s, { id: pj, affliction: 'surpris' });
  const e = testAttribut(s, { id: pj, attribut: 'force' }, des({ d20: [20] }));
  assert.equal(e.dernierTest.reussi, false);
});

test('fin de round : nouveau round, tours remis à zéro, tirage épique pour le round suivant (p. 46, p. 247)', () => {
  let s = commencerCombat(composerRencontre(reserve(), [{ profilId: 'aldric' }, { profilId: 'megere' }]), des({ d3: [1] }));
  const meg = s.participants[1].id;
  while (s.round.phase !== 'fin-de-round') s = passerPhase(s);
  const f = finirRound(s, des({ d3: [3] }));
  assert.equal(f.round.numero, 2);
  assert.equal(f.round.actionsEpiques[meg], 4);
});

test('module pur : imports limités aux modules du jeu', () => {
  const src = readFileSync(new URL('../../../ombre/rencontre.js', import.meta.url), 'utf8');
  const imports = [...src.matchAll(/^\s*import\s[^;]*?from\s+['"]([^'"]+)['"]/gm)].map(m => m[1]);
  for (const i of imports) assert.ok(['./regles.js', './tour.js', './magie.js', './profils.js', './rechargement.js'].includes(i), i);
  assert.equal(/Math\.random|document\.|window\./.test(src), false);
});
