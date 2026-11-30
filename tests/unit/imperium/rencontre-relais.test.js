// Lot I27b : relais de la rencontre vers les moteurs purs (aucune formule de jeu ici) :
// abjuration Core p. 163, Daemonhost/invocation IGG p. 82/172, anti-psychique IPG p. 78-79/91/108,
// monture liee IGG p. 173, vehicules MRG p. 69-72/84, familiers PL p. 112-114 et IPG p. 101-103,
// et repli d'une rencontre au format v1 (sans vehicules/options/chargeWarp).
import { test } from 'node:test';
import { strict as assert } from 'node:assert';
import {
  composerRencontre, definirOptionsRegles, commencerRound, passerTour, choisirInversion,
  manifesterPouvoir, exposerCorruption, ajouterVehicule, embarquerVehicule, participant, enJeu,
  abjurerSorcier, opposerAttaqueDaemonhost, resoudreInvocationDemon,
  psykOutGrenade, nullRodSurPsyker, warpBuffer,
  testEjectionHorsDeControle, changerInstinctTechThrall, evaluerObeissanceFamilier, verifierEntretienImpayeFamilier
} from '../../../imperium/rencontre.js';
import { reserveDeDepart } from '../../../imperium/donnees-depart.js';
import { ajouterProfil } from '../../../imperium/profils.js';

/** Fournisseur de des scriptes : un appel par dé ; dé manquant -> RangeError. */
function desScriptes({ d100 = [], lancer = [] } = {}) {
  const jets = [...d100], valeurs = [...lancer];
  return {
    d100(meta) {
      const e = jets.shift();
      if (e === undefined) throw new RangeError(`d100 non scripté demandé (${JSON.stringify(meta)})`);
      return typeof e === 'number' ? e : { jet: e.jet };
    },
    lancer(expression) {
      if (/^[+-]?\d+$/.test(String(expression).trim())) return Number(expression);
      const e = valeurs.shift();
      if (!e) throw new RangeError(`lancer non scripté demandé (${expression})`);
      assert.equal(e[0], expression, 'expression de dé inattendue');
      return e[1];
    }
  };
}

/** Applique fn à l'état sans jamais le mutter : vérifie la pureté à chaque action. */
function pur(s, fn) {
  const snapshot = JSON.stringify(s);
  const r = fn(s);
  assert.equal(JSON.stringify(s), snapshot, 'l’état passé en paramètre ne doit pas être muté');
  return r;
}

const CARAC_BASE = { CC: 40, CT: 50, F: 30, E: 40, Ag: 60, Int: 40, Per: 60, FM: 51, Soc: 40 };

function profilBase(id, extra = {}) {
  return {
    id, nom: id, kind: 'PNJ', role: 'troupe', camp: 'ennemi',
    taille: 'moyenne', vitesse: 'normale',
    carac: { ...CARAC_BASE }, competences: {},
    armure: 0, armes: [], resolution: 3, destinMax: 3,
    source: 'profil de test I27b', ...extra
  };
}

/** Réserve avec un PJ psyker (Seuil Warp 5, corruption 3) ; rencontre d'un seul acteur. */
function rondePsy() {
  let reserve = reserveDeDepart();
  reserve = ajouterProfil(reserve, profilBase('psy', {
    kind: 'PJ', camp: 'pj',
    competences: { 'Maîtrise psychique': 50, 'Discipline (Psychique)': 50, Discipline: 40, Endurance: 50, Tir: 60, Mêlée: 60 },
    psyker: { assermente: true, seuilWarpBonus: 0 },
    suivi: { corruption: 3, blessures: 0, critiques: [], destin: 3, destinBrule: 0, etats: [] }
  }));
  let s = composerRencontre(reserve, ['psy']);
  // statut psyker porté par le participant (p. 163 : tout psyker a un Seuil Warp)
  s = { ...s, participants: s.participants.map(p => p.id === 'psy' ? { ...p, psyker: { assermente: true, seuilWarpBonus: 0 } } : p) };
  return commencerRound(s);
}

// ---------------------------------------------------------------------------
// Abjuration (Core p. 163) et attaques du Daemonhost (IGG p. 172)
// ---------------------------------------------------------------------------

test('abjurerSorcier : test de Maîtrise psychique Challenging, attente d’inversion puis rejoue (p. 163, 189)', () => {
  const s = rondePsy();
  // jet 20, seuil 50 -> DR +3, succès (p. 163)
  let r = pur(s, st => abjurerSorcier(st, { id: 'psy' }, desScriptes({ d100: [20] })));
  assert.equal(r.enAttente, null);
  assert.match(r.journal.at(-1).texte, /DR \+3.*p\. 163/);
  // Avantage (p. 189) : jet 72, inversion possible -> en attente, choisirInversion('reverse') rejoue (jet 27, DR +3)
  let r2 = pur(s, st => abjurerSorcier(st, { id: 'psy', avantages: ['avantage'] }, desScriptes({ d100: [72] })));
  assert.equal(r2.enAttente?.type, 'inversion');
  assert.equal(r2.enAttente.action, 'abjurerSorcier');
  r2 = pur(r2, st => choisirInversion(st, 'reverse', desScriptes({ d100: [] })));
  assert.equal(r2.enAttente, null);
  assert.match(r2.journal.at(-1).texte, /27 -> succès \(DR \+3.*p\. 163/);
});

test('abjurerSorcier : un AUTRE psyker peut abjurer pendant le tour du manifestant (Core p. 163)', () => {
  let reserve = reserveDeDepart();
  reserve = ajouterProfil(reserve, profilBase('psy', {
    kind: 'PJ', camp: 'pj', carac: { ...CARAC_BASE, Ag: 60 },
    competences: { 'Maîtrise psychique': 50 },
    psyker: { assermente: true, seuilWarpBonus: 0 }
  }));
  reserve = ajouterProfil(reserve, profilBase('psy2', {
    kind: 'PNJ', camp: 'ennemi', carac: { ...CARAC_BASE, Ag: 30 },
    competences: { 'Maîtrise psychique': 45 },
    psyker: { assermente: true, seuilWarpBonus: 0 }
  }));
  let s = composerRencontre(reserve, ['psy', 'psy2']);
  s = { ...s, participants: s.participants.map(p => ['psy', 'psy2'].includes(p.id) ? { ...p, psyker: { assermente: true, seuilWarpBonus: 0 } } : p) };
  s = commencerRound(s);
  assert.equal(s.ordre[0], 'psy'); // Ag 60 avant Ag 30 : c'est le tour du manifestant
  // p. 163 : tout psyker peut abjurer quand un autre psyker à Courte portée tente de manifester,
  // même s'il n'est pas l'acteur courant -> psy2 abjure pendant le tour de psy (jet 20, seuil 45 -> DR +2)
  const r = pur(s, st => abjurerSorcier(st, { id: 'psy2' }, desScriptes({ d100: [20] })));
  assert.equal(r.enAttente, null);
  assert.match(r.journal.at(-1).texte, /psy2 abjure.*DR \+2.*p\. 163/);
  // un participant hors de combat ne peut pas abjurer (p. 163)
  const s2 = { ...s, participants: s.participants.map(p => p.id === 'psy2' ? { ...p, etat: 'inconscient' } : p) };
  const r2 = pur(s2, st => abjurerSorcier(st, { id: 'psy2' }, desScriptes({ d100: [] })));
  assert.equal(r2.journal.at(-1).type, 'erreur');
  assert.match(r2.journal.at(-1).texte, /ne peut pas abjurer.*p\. 163/);
});

test('opposerAttaqueDaemonhost : abjuration contre Regard impie / Poigne du Warp (IGG p. 172, Core p. 163)', () => {
  const s = rondePsy();
  // DR attaque +2, abjuration DR +3 -> DR net -1 : attaque abjurée, 0 dégât (p. 163, 172)
  let r = pur(s, st => opposerAttaqueDaemonhost(st, { attaque: { id: 'regard-impie', dr: 2 }, abjurations: [3] }));
  assert.match(r.journal.at(-1).texte, /abjurée.*p\. 172/);
  // DR +2, abjuration DR +1 -> DR net +1 : touche, 3+1 = 4 dégâts, Effrayé (p. 172)
  r = pur(s, st => opposerAttaqueDaemonhost(st, { attaque: { id: 'regard-impie', dr: 2 }, abjurations: [1] }));
  assert.match(r.journal.at(-1).texte, /touche \(4 dégâts, Effrayé\).*p\. 172/);
  // sans abjuration, jet 80 vs seuil 60 -> DR -2 : ratée (p. 172)
  r = pur(s, st => opposerAttaqueDaemonhost(st, { attaque: { id: 'poigne-warp', jet: 80 } }));
  assert.match(r.journal.at(-1).texte, /ratée.*p\. 172/);
});

test('resoudreInvocationDemon : DR positifs ajoutés à la Corruption, 100+ = manifestation (IGG p. 82)', () => {
  let s = rondePsy();
  s = pur(s, st => definirOptionsRegles(st, { possessionDemoniaque: true }));
  // drAjoute 5 -> corruption 3+5 = 8, aucun dé consommé (p. 82)
  let r = pur(s, st => resoudreInvocationDemon(st, { id: 'psy', drAjoute: 5 }, desScriptes({ d100: [] })));
  assert.equal(participant(r, 'psy').corruption, 8);
  assert.match(r.journal.at(-1).texte, /p\. 82/);
  // drAjoute 92 -> 100 : le démon se manifeste (p. 82)
  r = pur(r, st => resoudreInvocationDemon(st, { id: 'psy', drAjoute: 92 }, desScriptes({ d100: [] })));
  assert.equal(participant(r, 'psy').corruption, 100);
  assert.match(r.journal.at(-1).texte, /se manifeste/);
  // option désactivée : aucun effet, aucun dé (p. 82)
  const r2 = pur(rondePsy(), st => resoudreInvocationDemon(st, { id: 'psy', drAjoute: 5 }, desScriptes({ d100: [] })));
  assert.equal(participant(r2, 'psy').corruption, 3);
  assert.match(r2.journal.at(-1).texte, /désactivée/);
});

// ---------------------------------------------------------------------------
// Anti-psychique (IPG p. 78-79, 91, 108)
// ---------------------------------------------------------------------------

test('psykOutGrenade : test Difficile, Sonné, Seuil Warp -2 pendant 3 rounds, décompte en fin de round (IPG p. 91)', () => {
  let s = rondePsy(); // un seul participant 'psy' (Seuil Warp 5)
  // jet 80 vs seuil 40 (50 -10) -> échec : Sonné (mineur), malusSeuilWarp +2, 3 rounds (p. 91)
  s = pur(s, st => psykOutGrenade(st, { zoneId: 'zone-1' }, desScriptes({ d100: [80] })));
  let p = participant(s, 'psy');
  assert.equal(p.malusSeuilWarp, 2);
  assert.equal(p.malusSeuilWarpRounds, 3);
  assert.ok(p.etats.some(e => e.id === 'sonne' && e.niveau === 'mineur'));
  assert.match(s.journal.at(-1).texte, /p\. 91/);
  // 3 fins de round -> expiration via finRoundPsykOut (p. 91)
  const desVide = desScriptes({ d100: [] });
  for (let i = 0; i < 3; i++) s = pur(s, st => passerTour(st, desVide));
  p = participant(s, 'psy');
  assert.equal(p.malusSeuilWarpRounds, 0);
  assert.equal(p.malusSeuilWarp, 0);
  assert.ok(s.journal.some(j => /expire/.test(j.texte) && /p\. 91/.test(j.texte)));
});

test('psykOutGrenade : seules les créatures AVEC un Seuil Warp sont visées (IPG p. 91, Core p. 163)', () => {
  let reserve = reserveDeDepart();
  reserve = ajouterProfil(reserve, profilBase('psy', {
    kind: 'PJ', camp: 'pj',
    competences: { 'Maîtrise psychique': 50 },
    psyker: { assermente: true, seuilWarpBonus: 0 },
    suivi: { corruption: 0, blessures: 0, critiques: [], destin: 3, destinBrule: 0, etats: [] }
  }));
  // garde ordinaire : FM 51 (bonus de FM 5) mais PAS de Seuil Warp (pas psyker, p. 163)
  reserve = ajouterProfil(reserve, profilBase('garde', { kind: 'PNJ', camp: 'ennemi', carac: { ...CARAC_BASE, Ag: 20 } }));
  let s = composerRencontre(reserve, ['psy', 'garde']);
  // le statut psyker vient du profil, recopié par composerRencontre (aucune injection à la main)
  assert.ok(participant(s, 'psy').psyker, 'psyker recopié du profil');
  assert.equal(participant(s, 'garde').psyker, null);
  s = commencerRound(s);
  // un seul d100 consommé : seul le psyker fait le test (jet 80 -> échec, Sonné, Seuil -2, p. 91)
  s = pur(s, st => psykOutGrenade(st, { zoneId: 'zone-1' }, desScriptes({ d100: [80] })));
  const psy = participant(s, 'psy');
  assert.equal(psy.malusSeuilWarp, 2);
  assert.ok(psy.etats.some(e => e.id === 'sonne'));
  const garde = participant(s, 'garde');
  assert.equal(garde.malusSeuilWarp, undefined); // aucun test, aucun malus pour un non-psyker (p. 91, 163)
  assert.equal(garde.etats.length, 0);
  assert.equal(s.journal.filter(j => /Grenade Psyk-out/.test(j.texte)).length, 1);
});

test('nullRodSurPsyker : Rend (X) = Charge Warp, 1re fois/jour test Difficile -> Périls (IPG p. 79, 165-166)', () => {
  let s = rondePsy();
  // RV3 : Seuil 10 = double du BFM 5 (assermenté, p. 115) ; charge 11 -> excedent 1
  s = { ...s, participants: s.participants.map(p => p.id === 'psy' ? { ...p, chargeWarp: 11 } : p) };
  // jet 80 vs 40 -> échec ; Périls : excedent = 11 - 10 = 1, 1d100=50 -> total 60 (p. 79, 166)
  const r = pur(s, st => nullRodSurPsyker(st, { cibleId: 'psy', premiereFoisDuJour: true }, desScriptes({ d100: [80, 50] })));
  // RV3 : Rend (X) = Charge Warp courante = 11 (IPG p. 79 ; charge relevée pour dépasser le Seuil 10, p. 115)
  assert.match(r.journal.at(-1).texte, /Rend \(11\).*total 60.*p\. 79/);
  // hors première fois de la journée : aucun test, aucun dé (p. 79)
  const r2 = pur(s, st => nullRodSurPsyker(st, { cibleId: 'psy' }, desScriptes({ d100: [] })));
  assert.match(r2.journal.at(-1).texte, /Rend \(11\)/); // RV3 : idem, p. 79
  assert.ok(!/Maîtrise psychique/.test(r2.journal.at(-1).texte));
});

test('manifesterPouvoir : modificateurs anti-psychiques transmis au moteur (IPG p. 78, 93, 95-96, 108)', () => {
  const s = rondePsy();
  const pouvoir = { id: 'smite', nom: 'Smite', warpRating: 3, difficulte: 'intermediaire' };
  // jet 28 (succès sans rien) ; arme Null dans la zone cible -> Désavantage forcé (28 -> 82), échec (p. 78)
  let r = pur(s, st => manifesterPouvoir(st, { id: 'psy', pouvoir, antiPsy: { nullWeaponDansZoneCible: true } }, desScriptes({ d100: [28] })));
  assert.match(r.journal.at(-1).texte, /échec/);
  // sans antiPsy, le même jet 28 est un succès (DR +2), Charge Warp +3 (p. 162)
  r = pur(s, st => manifesterPouvoir(st, { id: 'psy', pouvoir }, desScriptes({ d100: [28] })));
  assert.match(r.journal.at(-1).texte, /succès/);
  assert.equal(participant(r, 'psy').chargeWarp, 3);
});

test('manifesterPouvoir : relais Warp au-delà de la Longue portée = cran de difficulté, pas un ajustement de DR (IPG p. 108)', () => {
  const s = rondePsy();
  const pouvoir = { id: 'smite', nom: 'Smite', warpRating: 3, difficulte: 'intermediaire' };
  // jet 45 : sans relais, seuil 50 -> DR +1, succès, Charge Warp +3 (p. 162)
  let r = pur(s, st => manifesterPouvoir(st, { id: 'psy', pouvoir }, desScriptes({ d100: [45] })));
  assert.match(r.journal.at(-1).texte, /succès \(DR \+1\)/);
  assert.equal(participant(r, 'psy').chargeWarp, 3);
  // relais Warp en cité-ruche (au-delà de la Longue portée, p. 108) : la difficulté augmente de -10,
  // seuil effectif 40 -> jet 45 = échec marginal (DR +0), Charge Warp +0 — et non un DR de -9 (p. 187)
  r = pur(s, st => manifesterPouvoir(st, { id: 'psy', pouvoir, antiPsy: { relaisWarp: 'cite-ruche' } }, desScriptes({ d100: [45] })));
  assert.match(r.journal.at(-1).texte, /échec \(DR \+0\)/);
  assert.equal(participant(r, 'psy').chargeWarp, 0);
  // continent : cran -20, seuil effectif 30 ; jet 25 -> DR +1 succès (impossible avec un DR -20)
  r = pur(s, st => manifesterPouvoir(st, { id: 'psy', pouvoir, antiPsy: { relaisWarp: 'continent' } }, desScriptes({ d100: [25] })));
  assert.match(r.journal.at(-1).texte, /succès \(DR \+1\)/);
  assert.equal(participant(r, 'psy').chargeWarp, 3);
});

test('soulGroundFinDeTour : -1 Charge Warp en fin de tour (IPG p. 108)', () => {
  let s = rondePsy();
  s = { ...s, participants: s.participants.map(p => p.id === 'psy' ? { ...p, chargeWarp: 4, soulGround: true } : p) };
  s = pur(s, st => passerTour(st, desScriptes({ d100: [] }))); // charge 4 <= seuil 5 : aucun test de contrôle (p. 166)
  assert.equal(participant(s, 'psy').chargeWarp, 3);
  assert.ok(s.journal.some(j => /Soul-ground/.test(j.texte) && /p\. 108/.test(j.texte)));
  // sans le talent actif, aucun retrait
  let s2 = rondePsy();
  s2 = { ...s2, participants: s2.participants.map(p => p.id === 'psy' ? { ...p, chargeWarp: 4 } : p) };
  s2 = pur(s2, st => passerTour(st, desScriptes({ d100: [] })));
  assert.equal(participant(s2, 'psy').chargeWarp, 4);
});

test('warpBuffer : les résultats des Périls frappent le familier, la procédure reste celle du maître (IPG p. 108, 165-166)', () => {
  let reserve = reserveDeDepart();
  reserve = ajouterProfil(reserve, profilBase('psy', {
    kind: 'PJ', camp: 'pj',
    competences: { 'Maîtrise psychique': 50, Discipline: 40 },
    psyker: { assermente: true, seuilWarpBonus: 0 },
    suivi: { corruption: 3, blessures: 0, critiques: [], destin: 3, destinBrule: 0, etats: [] }
  }));
  reserve = ajouterProfil(reserve, profilBase('fam', { kind: 'PNJ', role: 'troupe', camp: 'pj', carac: { ...CARAC_BASE, FM: 20 } }));
  let s = composerRencontre(reserve, ['psy', 'fam']);
  s = commencerRound(s);
  // l'égalite d'initiative entre psy et fam (même Ag) laisserait une attente : on la désamorce ici
  s = { ...s, enAttente: null, participants: s.participants.map(p => p.id === 'psy' ? { ...p, chargeWarp: 9, perilsEnAttente: { excedent: 4 } } : p) };
  // 1d100=50 + 10x4 = 90 ; le maître garde la procédure (Charge Warp 0, attente levée, p. 166), le familier prend le résultat (p. 108)
  const r = pur(s, st => warpBuffer(st, { maitreId: 'psy', familierId: 'fam' }, desScriptes({ d100: [50] })));
  const m = participant(r, 'psy');
  assert.equal(m.chargeWarp, 0);
  assert.equal(m.perilsEnAttente, null);
  assert.match(r.journal.at(-1).texte, /= 90\) frappent fam.*p\. 108, 165-166/);
});

// ---------------------------------------------------------------------------
// Monture liee (IGG p. 173) et vehicules hors de contrôle (Core p. 226, MRG p. 69-72, 84)
// ---------------------------------------------------------------------------

test('exposerCorruption : immunité du cavalier lié à une monture liée (IGG p. 173)', () => {
  let reserve = reserveDeDepart();
  reserve = ajouterProfil(reserve, profilBase('psy', {
    kind: 'PJ', camp: 'pj',
    competences: { Discipline: 40 },
    suivi: { corruption: 3, blessures: 0, critiques: [], destin: 3, destinBrule: 0, etats: [] }
  }));
  reserve = ajouterProfil(reserve, profilBase('mont', { kind: 'PNJ', role: 'elite', camp: 'ennemi' }));
  let s = composerRencontre(reserve, ['psy', 'mont']);
  s = { ...s, participants: s.participants.map(p => p.id === 'psy'
    ? { ...p, montureId: 'mont', montureLieeId: 'mont', corruption: 5 }
    : p.id === 'mont' ? { ...p, montureLiee: true } : p) };
  // origine = la monture liée et corruption >= 2 -> immunisé : aucun gain, aucun test (IGG p. 173)
  let r = pur(s, st => exposerCorruption(st, { id: 'psy', niveau: 'mineure', origine: 'monture-liee' }, desScriptes({ d100: [] })));
  assert.equal(participant(r, 'psy').corruption, 5);
  assert.match(r.journal.at(-1).texte, /immunisé.*IGG p\. 173/);
  // autre origine : test normal (p. 221) ; Discipline 40, jet 80 -> échec, +1 Corruption (mineure = 1)
  r = pur(s, st => exposerCorruption(st, { id: 'psy', niveau: 'mineure', origine: 'temoignage' }, desScriptes({ d100: [80] })));
  assert.equal(participant(r, 'psy').corruption, 6);
});

test('exposerCorruption : immunité du personnage LIÉ à la monture, même non monté (IGG p. 173)', () => {
  let reserve = reserveDeDepart();
  reserve = ajouterProfil(reserve, profilBase('cav', {
    kind: 'PJ', camp: 'pj', carac: { ...CARAC_BASE, Ag: 20 },
    competences: { Discipline: 40 },
    suivi: { corruption: 5, blessures: 0, critiques: [], destin: 3, destinBrule: 0, etats: [] }
  }));
  reserve = ajouterProfil(reserve, profilBase('mont', { kind: 'PNJ', role: 'elite', camp: 'ennemi', carac: { ...CARAC_BASE, Ag: 40 } }));
  let s = composerRencontre(reserve, ['cav', 'mont']);
  // lié à la monture (montureLieeId) mais PAS monté (pas de montureId) : IGG p. 173 immunise quand même
  s = { ...s, participants: s.participants.map(p => p.id === 'cav'
    ? { ...p, montureLieeId: 'mont', corruption: 5 }
    : p.id === 'mont' ? { ...p, montureLiee: true } : p) };
  // origine = la monture elle-même (Source de Corruption, IGG p. 173) -> immunisé, aucun gain ni test
  let r = pur(s, st => exposerCorruption(st, { id: 'cav', niveau: 'mineure', origine: 'mont' }, desScriptes({ d100: [] })));
  assert.equal(participant(r, 'cav').corruption, 5);
  assert.match(r.journal.at(-1).texte, /immunisé.*IGG p\. 173/);
  // origine 'monture-liee' : la monture est résolue depuis le lien, même non monté
  r = pur(s, st => exposerCorruption(st, { id: 'cav', niveau: 'mineure', origine: 'monture-liee' }, desScriptes({ d100: [] })));
  assert.equal(participant(r, 'cav').corruption, 5);
  assert.match(r.journal.at(-1).texte, /immunisé.*IGG p\. 173/);
  // sans lien (montureLieeId absent) : pas d'immunité, test normal (p. 221), jet 80 -> échec, +1
  const s2 = { ...s, participants: s.participants.map(p => p.id === 'cav' ? { ...p, montureLieeId: null } : p) };
  r = pur(s2, st => exposerCorruption(st, { id: 'cav', niveau: 'mineure', origine: 'mont' }, desScriptes({ d100: [80] })));
  assert.equal(participant(r, 'cav').corruption, 6);
});

test('testEjectionHorsDeControle : échec -> projeté hors du véhicule, dégâts si fournis (p. 226, MRG p. 84)', () => {
  let s = rondePsy();
  s = pur(s, st => ajouterVehicule(st, { id: 'veh', nom: 'Chimère', type: 'chenilles', zoneId: 'zone-1', passagersMax: 4 }));
  s = pur(s, st => embarquerVehicule(st, { id: 'psy', vehiculeId: 'veh', poste: 'passager' }));
  // Réflexes (repli Ag 60), jet 80 -> échec : éjecté, 1d10 dégâts = 4 sur une localisation aléatoire (7 -> corps, p. 226)
  const r = pur(s, st => testEjectionHorsDeControle(st, { occupantId: 'psy', degatsEjection: '1d10' }, desScriptes({ d100: [80], lancer: [['1d10', 4], ['1d10', 7]] })));
  const p = participant(r, 'psy');
  assert.equal(p.vehiculeId, null);
  assert.equal(p.posteVehicule, null);
  assert.equal(p.blessures, 4);
  assert.equal(r.vehicules[0].passagersIds.length, 0);
  assert.ok(r.journal.some(j => /projeté hors du véhicule/.test(j.texte) && /p\. 226, MRG p\. 84/.test(j.texte)));
  assert.ok(r.journal.some(j => /4 dégâts d'éjection \(1d10 = 4, moins l'armure, localisation corps, p\. 226\)/.test(j.texte)));
  // succès : reste à bord, aucun dé de dégâts
  const r2 = pur(s, st => testEjectionHorsDeControle(st, { occupantId: 'psy', degatsEjection: '1d10' }, desScriptes({ d100: [10], lancer: [] })));
  assert.equal(participant(r2, 'psy').vehiculeId, 'veh');
  assert.equal(participant(r2, 'psy').blessures, 0);
});

// ---------------------------------------------------------------------------
// Familiers et Tech-thralls (PL p. 112-114, IPG p. 101-103)
// ---------------------------------------------------------------------------

test('changerInstinctTechThrall : Tech (Automates) Ardu, succès -> nouvel instinct (PL p. 113)', () => {
  let reserve = reserveDeDepart();
  reserve = ajouterProfil(reserve, profilBase('tech', {
    kind: 'PJ', camp: 'pj', carac: { ...CARAC_BASE, Ag: 90, Int: 50 },
    competences: { 'Tech (Automates)': 60, Tech: 60 }
  }));
  reserve = ajouterProfil(reserve, profilBase('thrall', { kind: 'PNJ', role: 'troupe', camp: 'pj', carac: { ...CARAC_BASE, Ag: 10 } }));
  let s = composerRencontre(reserve, ['tech', 'thrall']);
  s = commencerRound(s);
  assert.equal(s.ordre[0], 'tech'); // Ag 90 avant Ag 10
  // seuil 60-20 = 40, jet 20 -> succès, instinct 'distance' (PL p. 113)
  const r = pur(s, st => changerInstinctTechThrall(st, { technicienId: 'tech', techThrallId: 'thrall', type: 'combat', nouvelInstinct: 'distance' }, desScriptes({ d100: [20] })));
  assert.equal(participant(r, 'thrall').instincts.combat, 'distance');
  assert.match(r.journal.at(-1).texte, /succès.*PL p\. 113/);
  // instinct inconnu -> RangeError (table p. 113)
  assert.throws(() => changerInstinctTechThrall(s, { technicienId: 'tech', techThrallId: 'thrall', type: 'combat', nouvelInstinct: 'inconnu' }, desScriptes({})), RangeError);
});

test('evaluerObeissanceFamilier : Désavantage sans ordre, malus sans entraînement, limite de Soc (IPG p. 101-103)', () => {
  let reserve = reserveDeDepart();
  reserve = ajouterProfil(reserve, profilBase('psy', { kind: 'PJ', camp: 'pj', competences: { Discipline: 40 } }));
  reserve = ajouterProfil(reserve, profilBase('fam', { kind: 'PNJ', role: 'troupe', camp: 'pj' }));
  let s = composerRencontre(reserve, ['psy', 'fam']);
  s = { ...s, participants: s.participants.map(p => p.id === 'fam' ? { ...p, maitre: { carac: { Soc: 45 } } } : p) };
  // hors ordre du maître et hors instinct -> Désavantage ; 2 missions sans entraînement -> -10 (p. 101-103)
  const r = pur(s, st => evaluerObeissanceFamilier(st, { familierId: 'fam', ordonneParMaitre: false, missionsSansEntrainement: 2 }));
  assert.match(r.journal.at(-1).texte, /Désavantage/);
  assert.match(r.journal.at(-1).texte, /-10/);
  assert.match(r.journal.at(-1).texte, /Soc du maître \(4\)/); // bonus de Soc 45 -> 4 (p. 102)
  // sur ordre du maître, conforme à l'instinct : aucun Désavantage
  const r2 = pur(s, st => evaluerObeissanceFamilier(st, { familierId: 'fam', ordonneParMaitre: true, conformeInstinct: true }));
  assert.match(r2.journal.at(-1).texte, /aucun Désavantage/);
});

test('verifierEntretienImpayeFamilier : 3e échec consécutif -> familier retiré du service (IPG p. 101)', () => {
  let reserve = reserveDeDepart();
  reserve = ajouterProfil(reserve, profilBase('psy', { kind: 'PJ', camp: 'pj', competences: { Discipline: 40 } }));
  reserve = ajouterProfil(reserve, profilBase('fam', { kind: 'PNJ', role: 'troupe', camp: 'pj', carac: { ...CARAC_BASE, E: 40 } }));
  const s = composerRencontre(reserve, ['psy', 'fam']);
  // Endurance (repli E 40), jet 80 -> échec n°3 -> « meurt ou est retiré du service » (p. 101) :
  // état « retiré du service » via le chemin normal de changement d'état, hors de combat
  const r = pur(s, st => verifierEntretienImpayeFamilier(st, { familierId: 'fam', echecsConsecutifs: 2 }, desScriptes({ d100: [80] })));
  assert.equal(participant(r, 'fam').etat, 'retire-du-service');
  assert.equal(enJeu(participant(r, 'fam')), false);
  assert.match(r.journal.at(-1).texte, /3\/3.*retiré du service.*p\. 101/);
  // succès : compteur remis à 0 (p. 101)
  const r2 = pur(s, st => verifierEntretienImpayeFamilier(st, { familierId: 'fam' }, desScriptes({ d100: [10] })));
  assert.match(r2.journal.at(-1).texte, /succès.*p\. 101/);
});

// ---------------------------------------------------------------------------
// Repli v1 : rencontre sans vehicules, options ni chargeWarp (I27b)
// ---------------------------------------------------------------------------

test('repli v1 : rencontre sans vehicules, options ni chargeWarp fonctionne sans réécriture (I27b)', () => {
  const s = rondePsy();
  const v1 = { ...s, participants: s.participants.map(({ chargeWarp, ...p }) => p) };
  delete v1.vehicules;
  delete v1.options;
  let r = pur(v1, st => commencerRound(st));
  assert.equal(r.ordre[0], 'psy');
  // exposerCorruption lit state.options avec repli (null) : test normal (p. 221), Discipline 40, jet 80 -> échec, +1
  r = pur(r, st => exposerCorruption(st, { id: 'psy', niveau: 'mineure', origine: 'temoignage' }, desScriptes({ d100: [80] })));
  assert.equal(participant(r, 'psy').corruption, 4);
  // ajouterVehicule rebâtit la liste vide (repli ?? [], p. 225-226)
  r = pur(r, st => ajouterVehicule(st, { id: 'veh', nom: 'Chimère', zoneId: 'zone-1', passagersMax: 4 }));
  assert.equal(r.vehicules.length, 1);
  // fin de tour sans chargeWarp : lu comme 0, aucun test de contrôle (p. 166)
  r = pur(r, st => passerTour(st, desScriptes({ d100: [] })));
  assert.equal(participant(r, 'psy').chargeWarp, undefined); // champ absent = vide au point de lecture
});

test('testEjectionHorsDeControle : le coup d’éjection est réduit par l’armure de la localisation (Core p. 211, 226)', () => {
  let s = rondePsy();
  s = { ...s, participants: s.participants.map(p => p.id === 'psy' ? { ...p, armure: 2 } : p) };
  s = pur(s, st => ajouterVehicule(st, { id: 'veh', nom: 'Chimère', type: 'chenilles', zoneId: 'zone-1', passagersMax: 4 }));
  s = pur(s, st => embarquerVehicule(st, { id: 'psy', vehiculeId: 'veh', poste: 'passager' }));
  // jet 80 -> éjecté ; 1d10 = 4 sur le corps (7), armure 2 -> 2 blessures
  const r = pur(s, st => testEjectionHorsDeControle(st, { occupantId: 'psy', degatsEjection: '1d10' }, desScriptes({ d100: [80], lancer: [['1d10', 4], ['1d10', 7]] })));
  assert.equal(participant(r, 'psy').blessures, 2);
});

test('composerRencontre recopie Tech-thrall, familier d’Inquisition et monture liée du profil (PL p. 112, IPG p. 101, IGG p. 173)', () => {
  let reserve = reserveDeDepart();
  reserve = ajouterProfil(reserve, { id: 'fam', nom: 'Familier', kind: 'PNJ', camp: 'pj', role: 'troupe', taille: 'petite', vitesse: 'normale',
    carac: { CC: 30, CT: 30, F: 20, E: 20, Ag: 40, Int: 20, Per: 40, FM: 30, Soc: 10 }, competences: {}, armure: 0, armes: [], resolution: 1,
    modeFamilier: 'familier-inquisition', categorieFamilier: 'psyber-familier', source: 'profil de test' });
  reserve = ajouterProfil(reserve, { id: 'disque', nom: 'Disque', kind: 'PNJ', camp: 'ennemi', role: 'elite', taille: 'moyenne', vitesse: 'rapide',
    carac: { CC: 30, CT: 30, F: 30, E: 30, Ag: 40, Int: 10, Per: 30, FM: 30, Soc: 10 }, competences: {}, armure: 0, armes: [], resolution: 1,
    montureLiee: true, source: 'profil de test' });
  reserve = ajouterProfil(reserve, { id: 'thrall', nom: 'Serviteur', kind: 'PNJ', camp: 'pj', role: 'troupe', taille: 'moyenne', vitesse: 'normale',
    carac: { CC: 30, CT: 30, F: 30, E: 30, Ag: 20, Int: 10, Per: 20, FM: 20, Soc: 5 }, competences: {}, armure: 0, armes: [], resolution: 1,
    techThrall: true, source: 'profil de test' });
  const s = composerRencontre(reserve, ['fam', 'disque', 'thrall']);
  assert.equal(participant(s, 'fam').modeFamilier, 'familier-inquisition');
  assert.equal(participant(s, 'fam').categorieFamilier, 'psyber-familier');
  assert.equal(participant(s, 'disque').montureLiee, true);
  assert.equal(participant(s, 'thrall').techThrall, true);
  assert.equal(participant(s, 'thrall').modeFamilier, null);
});
