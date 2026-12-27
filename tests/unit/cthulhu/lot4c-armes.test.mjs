// Cthulhu 7e, lot 4c : prédiction de zone à très longue portée (défaut 15), panne/maladresse sur zone (défaut 16),
// et les cinq armes recalées de la p. 405 (Poing américain, Shuriken, Spray lacrymogène, Torche enflammée, Tronçonneuse).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as R from '../../../cthulhu/rencontre.js';
import { ajouterProfil } from '../../../cthulhu/profils.js';
import { reserveDeDepart } from '../../../cthulhu/donnees-depart.js';
import { planZone, planResolution, evaluerJetConBlessure, fournisseurStrict } from '../../../cthulhu/saisie-des.js';
import { ARMES_TABLE_XVII } from '../../../cthulhu/armes-table-xvii.js';
import { dessinDeLArme } from '../../../cthulhu/effets-carte.js';

const carac = (FOR, TAI, DEX, CON = 60) => ({ FOR, CON, TAI, DEX, APP: 60, INT: 70, POU: 65, EDU: 65 });
const comps = { 'Corps à corps': 60, Esquive: 50, 'Armes de poing': 60, Lancer: 60, 'Lance-flammes': 60, Explosif: 60, Tronçonneuses: 60 };

let RESERVE = reserveDeDepart();
for (const p of [
  { id: 'alice', nom: 'Alice', kind: 'PJ', chance: 60, carac: carac(50, 60, 80), competences: comps, armeMelee: 'poing', armeTir: 'baton-de-dynamite' },
  { id: 'bruno', nom: 'Bruno', kind: 'PNJ', carac: carac(50, 60, 50), competences: comps, armeMelee: 'poing' }
]) RESERVE = ajouterProfil(RESERVE, p);

const scene = ids => R.commencerRound(R.composerRencontre(RESERVE, ids));

// --- Défaut 15 ----------------------------------------------------------------------------------------------------------

test('défaut 15 · planZone à très longue portée : extrême hors 01 donne Arme (pas Empalement) ; critique 01 donne Empalement', () => {
  const s = scene(['alice', 'bruno']);
  // Très longue portée : 30 m sur portée de base 10 m (20 < 30 ≤ 40).
  const ext = R.tirer(s, { tireurId: 'alice', cibleId: 'bruno', distance: 30, portee: 10 }, fournisseurStrict({ d100: [5] }));
  const planExt = planZone(ext);
  assert.equal(planExt.champsDegats.length, 1);
  assert.equal(planExt.champsDegats[0].cle, 'arme');
  assert.doesNotMatch(planExt.champsDegats[0].libelle, /Empalement/);
  assert.match(planExt.champsDegats[0].libelle, /^Arme \(4D10\)/);
  // Résolution réelle : dégâts ordinaires (5, pas 40 + 5).
  assert.equal(R.participant(R.resoudreEnAttente(ext, fournisseurStrict({ lancers: [5] })), 'bruno').pv, 7);

  // Critique (01) à très longue portée : dégâts extrêmes (Empalement), sauf si zoneExtreme: false.
  const crit = R.tirer(s, { tireurId: 'alice', cibleId: 'bruno', distance: 30, portee: 10 }, fournisseurStrict({ d100: [1] }));
  const planCrit = planZone(crit);
  assert.equal(planCrit.champsDegats[0].cle, 'empalement');
  assert.match(planCrit.champsDegats[0].libelle, /^Empalement \(4D10\)/);
  const sansExt = R.choisirEnAttente(crit, { zoneExtreme: false });
  assert.equal(planZone(sansExt).champsDegats[0].cle, 'arme');
});

// --- Défaut 16 ----------------------------------------------------------------------------------------------------------

test('défaut 16 · maladresse dans la mêlée sur arme de zone ne pose pas allieTouche ignoré par resoudreZone', () => {
  let r = ajouterProfil(RESERVE, { id: 'cora', nom: 'Cora', kind: 'PJ', chance: 30, carac: carac(50, 60, 40), competences: comps, armeMelee: 'poing' });
  let s = R.commencerRound(R.composerRencontre(r, ['alice', 'cora', 'bruno']));
  s = { ...s, participants: s.participants.map(p => (p.id === 'alice' ? { ...p, competences: { ...p.competences, Lancer: 40 } } : p)) };
  // 96 < 99 : maladresse sans panne, dansMelee: true -> arme à rayon : pas d'allieTouche ignoré !
  const e = R.tirer(s, { tireurId: 'alice', cibleId: 'bruno', distance: 6, portee: 10, dansMelee: true }, fournisseurStrict({ d100: [96] }));
  assert.equal(e.enAttente.allieTouche, undefined, 'pas d’allieTouche posé sur une arme de zone');
  assert.doesNotMatch(e.journal.map(j => j.texte).join('\n'), /plus basse Chance.*serait touché/);
});

// --- Section C : Cinq armes p. 405 (catalogue, Poing américain, Shuriken, Torche enflammée) -----------------------------

const NOTE_RECALEE = /Ligne décalée dans le livre \(p\. 405\), recalée par l[’']outil avec l[’']accord du MJ/;

test('p. 405 · les cinq armes recalées sont au catalogue avec leur note de recalage', () => {
  for (const id of ['poing-americain', 'shuriken', 'spray-lacrymogene', 'torche-enflammee', 'tronconneuse']) {
    assert.ok(ARMES_TABLE_XVII[id], `${id} présent dans ARMES_TABLE_XVII`);
    assert.ok(RESERVE.armes[id], `${id} présent dans la réserve de départ`);
    assert.match(ARMES_TABLE_XVII[id].notes, NOTE_RECALEE, `${id} porte la note de recalage`);
  }
});

test('p. 405 · Poing américain : mêlée Corps à corps, 1D3+1+Imp, non empalante, joué en rencontre', () => {
  const r = ajouterProfil(RESERVE, {
    id: 'boxeur', nom: 'Boxeur', kind: 'PJ', chance: 50,
    carac: carac(90, 80, 75), // FOR+TAI=170 -> Impact +1D6
    competences: comps, armeMelee: 'poing-americain'
  });
  let s = R.commencerRound(R.composerRencontre(r, ['boxeur', 'bruno']));
  s = R.attaquerMelee(s, { attaquantId: 'boxeur', cibleId: 'bruno', mode: 'sansReaction' }, fournisseurStrict({ d100: [20] }));
  const plan = planResolution(s);
  assert.deepEqual(plan.champsDegats.map(c => [c.cle, c.expression]), [['arme', '1D3+1'], ['impact', '+1D6']]);
  const apres = R.resoudreEnAttente(s, fournisseurStrict({ lancers: [3, 2] })); // 3 + 2 = 5
  assert.equal(R.participant(apres, 'bruno').pv, 12 - 5);
  // Extrême : non empalante -> max 1D3+1 (4) + max +1D6 (6) = 10 fixes, aucun dé.
  const ext = R.attaquerMelee(R.commencerRound(R.composerRencontre(r, ['boxeur', 'bruno'])), { attaquantId: 'boxeur', cibleId: 'bruno', mode: 'sansReaction' }, fournisseurStrict({ d100: [5] }));
  assert.deepEqual(planResolution(ext).champsDegats, []);
  assert.equal(planResolution(ext).degatsFixes, 10);
});

test('p. 405 · Shuriken : Lancer, 1D3+Imp/2 (E), portée 20 m, sans décompte, pas +50 DEX, note Cadence 2, dessin thrown', () => {
  const a = ARMES_TABLE_XVII.shuriken;
  assert.ok(a, 'shuriken présent');
  assert.equal(a.type, 'feu');
  assert.equal(a.competence, 'Lancer');
  assert.equal(a.portee, 20);
  assert.equal(a.panne, 100);
  assert.equal(a.tirSansRecharge, true);
  assert.equal(a.aImpact, true);
  assert.equal(a.impactMoitie, true);
  assert.equal(a.empalante, true);
  assert.match(a.notes, /Cadence 2.*sans dé malus/i, 'lot 6 : deux attaques dans le round, sans dé malus (p. 404)');
  assert.deepEqual(dessinDeLArme(a), { weapon: 'thrown' });

  const r = ajouterProfil(RESERVE, {
    id: 'ninja', nom: 'Ninja', kind: 'PJ', chance: 50,
    carac: carac(90, 80, 70), // FOR+TAI=170 -> Impact +1D6
    competences: comps, armeMelee: 'poing', armeTir: 'shuriken', armeFeuPrete: true
  });
  let s = R.commencerRound(R.composerRencontre(r, ['ninja', 'bruno']));
  assert.equal(s.ordre.find(o => o.id === 'ninja').dex, 70, 'pas de +50 DEX pour Shuriken (Lancer)');
  const munitionsAvant = R.participant(s, 'ninja').munitions;
  // Tir normal à 15 m (≤ 20 m) : 1D3 + Imp/2.
  const e = R.tirer(s, { tireurId: 'ninja', cibleId: 'bruno', distance: 15 }, fournisseurStrict({ d100: [20] }));
  assert.equal(R.participant(e, 'ninja').munitions, munitionsAvant, 'sans décompte des projectiles');
  assert.deepEqual(planResolution(e).champsDegats.map(c => [c.cle, c.expression]), [['arme', '1D3'], ['impact', '+1D6']]);
  const apres = R.resoudreEnAttente(e, fournisseurStrict({ lancers: [2, 5] })); // 2 + floor(5/2) = 4
  assert.equal(R.participant(apres, 'bruno').pv, 12 - 4);
  // Tir extrême (empalante) : 3 max + 3 (6/2 Imp max) + 1D3 = 6 + 2 = 8 (grave -> CON).
  const ext = R.tirer(s, { tireurId: 'ninja', cibleId: 'bruno', distance: 15 }, fournisseurStrict({ d100: [5] }));
  assert.deepEqual(planResolution(ext).champsDegats.map(c => [c.cle, c.expression]), [['empalement', '1D3']]);
  const apresExt = R.resoudreEnAttente(ext, fournisseurStrict({ d100: [30], lancers: [2] }));
  assert.equal(R.participant(apresExt, 'bruno').pv, 12 - 8);
});

test('p. 405 · Torche enflammée : mêlée 1D6+Feu, sans Impact, natures feu, cible sans Chance prend feu d’office, dessin flamer', () => {
  const a = ARMES_TABLE_XVII['torche-enflammee'];
  assert.ok(a, 'torche-enflammee présente');
  assert.equal(a.type, 'melee');
  assert.equal(a.enflamme, true);
  assert.deepEqual(a.natures, ['feu']);
  assert.equal(a.aImpact, false);
  assert.deepEqual(dessinDeLArme(a), { weapon: 'flamer' });

  const r = ajouterProfil(RESERVE, {
    id: 'porteur', nom: 'Porteur', kind: 'PJ', chance: 50,
    carac: carac(90, 80, 80), // Impact +1D6, qui NE doit PAS s'ajouter
    competences: comps, armeMelee: 'torche-enflammee'
  });
  // Contre Bruno (PNJ sans Chance) : pas d'Impact, s'enflamme d'office, base = 1 (min 1D6).
  let s = R.commencerRound(R.composerRencontre(r, ['porteur', 'bruno']));
  s = R.attaquerMelee(s, { attaquantId: 'porteur', cibleId: 'bruno', mode: 'sansReaction' }, fournisseurStrict({ d100: [20] }));
  assert.deepEqual(planResolution(s).champsDegats.map(c => [c.cle, c.expression]), [['arme', '1D6']], 'sans Impact');
  const apres = R.resoudreEnAttente(s, fournisseurStrict({ lancers: [4] }));
  assert.equal(R.participant(apres, 'bruno').pv, 12 - 4);
  assert.equal(R.participant(apres, 'bruno').enFeu.base, 1);
  // Contre Alice (PJ avec Chance) : test de Chance prédit et consommé.
  let sPJ = R.commencerRound(R.composerRencontre(r, ['porteur', 'alice']));
  sPJ = R.attaquerMelee(sPJ, { attaquantId: 'porteur', cibleId: 'alice', mode: 'sansReaction' }, fournisseurStrict({ d100: [20] }));
  assert.equal(evaluerJetConBlessure(planResolution(sPJ), { arme: 3 }).jetChance, true);
  const apresPJ = R.resoudreEnAttente(sPJ, fournisseurStrict({ d100: [90], lancers: [3] }));
  assert.ok(R.participant(apresPJ, 'alice').enFeu, 'Alice rate sa Chance et prend feu');
  // Contre Loup-garou (immunisé sauf feu/argent) : blesse et enflamme.
  let sLoup = R.commencerRound(R.composerRencontre(r, ['porteur', 'loup-garou']));
  sLoup = R.attaquerMelee(sLoup, { attaquantId: 'porteur', cibleId: 'loup-garou', mode: 'sansReaction' }, fournisseurStrict({ d100: [20] }));
  const apresLoup = R.resoudreEnAttente(sLoup, fournisseurStrict({ lancers: [4] }));
  assert.equal(R.participant(apresLoup, 'loup-garou').pv, 12 - (4 - 1));
  assert.ok(R.participant(apresLoup, 'loup-garou').enFeu);
});

// --- Spray lacrymogène --------------------------------------------------------------------------------------------------

test('p. 405 · Spray lacrymogène : mêlée sans dégât ni « 0 dégât », test extrême DEX, temporairement aveuglé, sans effet, cible sans DEX', () => {
  const a = ARMES_TABLE_XVII['spray-lacrymogene'];
  assert.equal(a.type, 'melee');
  assert.equal(a.des, '');
  assert.equal(a.etourdit, true);
  assert.match(a.notes, /2 m.*25 doses/s);

  let r = ajouterProfil(RESERVE, { id: 'agent', nom: 'Agent', kind: 'PJ', chance: 50, carac: carac(50, 60, 80), competences: comps, armeMelee: 'spray-lacrymogene' });
  r = ajouterProfil(r, { id: 'statue', nom: 'Créature sans DEX', kind: 'CREATURE', carac: carac(60, 60, 0), competences: comps, armeMelee: 'poing' });

  // 1) Touche Bruno (DEX 50 -> seuil extrême 10) : aucune case de dégâts, test extrême DEX prédit.
  const base = R.attaquerMelee(R.commencerRound(R.composerRencontre(r, ['agent', 'bruno'])), { attaquantId: 'agent', cibleId: 'bruno', mode: 'sansReaction' }, fournisseurStrict({ d100: [20] }));
  const plan = planResolution(base);
  assert.equal(plan.touche, true);
  assert.equal(plan.jetDex, true, 'test extrême de DEX prédit');
  assert.deepEqual(plan.champsDegats.map(c => c.cle), ['etourdissement'], 'aucun champ de dégâts, seulement 1D6');

  // 1a) DEX extrême réussi (10 ≤ 10) : aucun effet, pas de 1D6, aucun « 0 dégât ».
  assert.equal(evaluerJetConBlessure(plan, { dex: 10 }).etourdissement, undefined, 'DEX extrême réussi : 1D6 non demandé');
  const evite = R.resoudreEnAttente(base, fournisseurStrict({ d100: [10] }));
  assert.equal(R.participant(evite, 'bruno').pv, 12);
  assert.equal(R.participant(evite, 'bruno').etourdi, undefined);
  assert.doesNotMatch(evite.journal.map(j => j.texte).join('\n'), /= 0\.|0 dégât|12 → 12 PV/);

  // 1b) DEX majeur mais pas extrême (15 > 10) : raté -> Étourd. 1D6 (3 rounds) + journal dit temporairement aveuglé, aucun « 0 dégât ».
  assert.equal(evaluerJetConBlessure(plan, { dex: 15 }).etourdissement, true);
  const aveugle = R.resoudreEnAttente(base, fournisseurStrict({ d100: [15], lancers: [3] }));
  assert.equal(R.participant(aveugle, 'bruno').pv, 12);
  assert.equal(R.participant(aveugle, 'bruno').etourdi.jusqua, aveugle.round + 3);
  assert.ok(R.participant(aveugle, 'bruno').marques.includes('stunned'));
  const jAveugle = aveugle.journal.map(j => j.texte).join('\n');
  assert.match(jAveugle, /temporairement aveuglé/);
  assert.doesNotMatch(jAveugle, /= 0\.|0 dégât|12 → 12 PV/);

  // 1c) Durée choisie par le Gardien (4 rounds) : d100 DEX seulement, pas de 1D6.
  const avecDuree = R.choisirEnAttente(base, { dureeEtourd: 4 });
  assert.deepEqual(planResolution(avecDuree).champsDegats, []);
  const resDuree = R.resoudreEnAttente(avecDuree, fournisseurStrict({ d100: [40] }));
  assert.equal(R.participant(resDuree, 'bruno').etourdi.jusqua, resDuree.round + 4);

  // 1d) Case MJ « sans effet sur cette cible » : 0 dé, aucun effet.
  const sansEffet = R.choisirEnAttente(base, { sansEffet: true });
  assert.equal(planResolution(sansEffet).jetDex, undefined);
  assert.deepEqual(planResolution(sansEffet).champsDegats, []);
  const resSans = R.resoudreEnAttente(sansEffet, fournisseurStrict());
  assert.equal(R.participant(resSans, 'bruno').etourdi, undefined);
  assert.match(resSans.journal.map(j => j.texte).join('\n'), /sans effet/);

  // 2) Cible sans DEX (DEX = 0) : pas de test de DEX ; le MJ tranche avec sansEffet.
  const sSansDex = R.attaquerMelee(R.commencerRound(R.composerRencontre(r, ['agent', 'statue'])), { attaquantId: 'agent', cibleId: 'statue', mode: 'sansReaction' }, fournisseurStrict({ d100: [20] }));
  assert.equal(planResolution(sSansDex).jetDex, undefined, 'cible sans DEX : aucun jet de DEX');
  assert.deepEqual(planResolution(sSansDex).champsDegats.map(c => c.cle), ['etourdissement']);
  const statueTouchee = R.resoudreEnAttente(sSansDex, fournisseurStrict({ lancers: [2] }));
  assert.equal(R.participant(statueTouchee, 'statue').etourdi.jusqua, statueTouchee.round + 2);
  assert.match(statueTouchee.journal.map(j => j.texte).join('\n'), /temporairement aveuglé/);
  const statueImmune = R.resoudreEnAttente(R.choisirEnAttente(sSansDex, { sansEffet: true }), fournisseurStrict());
  assert.equal(R.participant(statueImmune, 'statue').etourdi, undefined);

  // 3) Riposte (mode rendre) avec Spray lacrymogène : même règle, sansEffet transmis.
  let sRip = R.commencerRound(R.composerRencontre(r, ['agent', 'bruno']));
  sRip = R.passerTour(sRip); // tour de Bruno
  const rip = R.attaquerMelee(sRip, { attaquantId: 'bruno', cibleId: 'agent', mode: 'rendre' }, fournisseurStrict({ d100: [90, 20] }));
  assert.equal(planResolution(rip).jetDex, true);
  const resRip = R.resoudreEnAttente(rip, fournisseurStrict({ d100: [50], lancers: [2] }));
  assert.equal(R.participant(resRip, 'bruno').etourdi.jusqua, resRip.round + 2);
});

// --- Tronçonneuse -------------------------------------------------------------------------------------------------------

test('p. 405 · Tronçonneuse : (E), panne 95 moteur cale/chaîne bloque, maladresse rappel 2D8 + doublement au Gardien, blessure grave membre tranché', () => {
  const a = ARMES_TABLE_XVII.tronconneuse;
  assert.equal(a.competence, 'Tronçonneuses');
  assert.equal(a.des, '2D8');
  assert.equal(a.empalante, true);
  assert.equal(a.panne, 95);
  assert.deepEqual(dessinDeLArme(a), { weapon: 'chain' });

  const r = ajouterProfil(RESERVE, { id: 'bucheron', nom: 'Bûcheron', kind: 'PJ', chance: 60, carac: carac(60, 60, 80), competences: comps, armeMelee: 'tronconneuse' });
  const init = () => R.commencerRound(R.composerRencontre(r, ['bucheron', 'bruno']));

  // 1) Panne 95 (comp 60 -> pas maladresse) : échoue, journal dit moteur cale ou chaîne se bloque (note 4).
  const p = R.attaquerMelee(init(), { attaquantId: 'bucheron', cibleId: 'bruno', mode: 'sansReaction' }, fournisseurStrict({ d100: [95] }));
  assert.equal(p.enAttente.panne, true);
  assert.equal(R.coutChance(p, 'attaque'), null);
  const apresPanne = R.resoudreEnAttente(p, fournisseurStrict());
  assert.match(apresPanne.journal.map(j => j.texte).join('\n'), /le moteur cale ou la chaîne se bloque.*note 4/i);
  assert.doesNotMatch(apresPanne.journal.map(j => j.texte).join('\n'), /2D8 au porteur/);

  // 2) Maladresse (100) : journal rappelle 2D8 au porteur + risques de maladresse doublés au Gardien ; rien d'automatique sur 94 (comp 40).
  const m = R.attaquerMelee(init(), { attaquantId: 'bucheron', cibleId: 'bruno', mode: 'sansReaction' }, fournisseurStrict({ d100: [100] }));
  const jMal = R.resoudreEnAttente(m, fournisseurStrict()).journal.map(j => j.texte).join('\n');
  assert.match(jMal, /2D8 au porteur \(note 4, p\. 408\).*risques de maladresse sont doublés.*Gardien/s);
  // Rien d'automatique sur un 94 (même avec compétence 40) :
  const s40 = { ...init(), participants: init().participants.map(x => (x.id === 'bucheron' ? { ...x, competences: { ...x.competences, Tronçonneuses: 40 } } : x)) };
  const e94 = R.attaquerMelee(s40, { attaquantId: 'bucheron', cibleId: 'bruno', mode: 'esquiver' }, fournisseurStrict({ d100: [94, 90] }));
  assert.equal(e94.enAttente.attaque.niveau, R.NIVEAU.ECHEC, 'pas de doublement automatique du seuil de maladresse');
  assert.doesNotMatch(e94.journal.map(j => j.texte).join('\n'), /2D8 au porteur/);

  // 3) Blessure grave (8 ≥ 6 sur 12 PVmax) : journal dit « un membre est tranché (note 4) » ; blessure légère (4) : non.
  const grave = R.resoudreEnAttente(
    R.attaquerMelee(init(), { attaquantId: 'bucheron', cibleId: 'bruno', mode: 'sansReaction' }, fournisseurStrict({ d100: [20] })),
    fournisseurStrict({ d100: [30], lancers: [8] })
  );
  assert.match(grave.journal.map(j => j.texte).join('\n'), /un membre est tranché \(note 4/i);
  const legere = R.resoudreEnAttente(
    R.attaquerMelee(init(), { attaquantId: 'bucheron', cibleId: 'bruno', mode: 'sansReaction' }, fournisseurStrict({ d100: [20] })),
    fournisseurStrict({ lancers: [4] })
  );
  assert.doesNotMatch(legere.journal.map(j => j.texte).join('\n'), /membre est tranché/);
});
