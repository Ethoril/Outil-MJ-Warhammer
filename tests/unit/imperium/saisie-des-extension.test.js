// Lot I28 : sondage (sondeAction) des actions etendues ajoutees par I27/I27b dans
// imperium/rencontre.js : psychique, corruption, possession, montures, vehicules MRG,
// anti-psychique et familiers. Le sondage ne fait qu'executer le moteur sur copie avec des
// des factices : aucune regle, aucun seuil ni formule ici. Tous les libelles sont en
// francais et aucun champ sonde ne doit retombe sur le libelle brut (l'expression du de).
import { test } from 'node:test';
import { strict as assert } from 'node:assert';
import { sondeAction, fournisseurStrict } from '../../../imperium/saisie-des.js';
import {
  composerRencontre, commencerRound, definirOptionsRegles, passerTour,
  manifesterPouvoir, purgerWarp, relancerScroll, choisirInversion, choisirTirEnMelee,
  dechainerDemon,
  appliquerEtat, deplacerZone, monterSurCreature, retirerEtat,
  ajouterVehicule, embarquerVehicule, attaquerMelee, attaquerDistance, engager,
  testOppose, trancherEgalite, participant
} from '../../../imperium/rencontre.js';
import { reserveDeDepart } from '../../../imperium/donnees-depart.js';
import { ajouterProfil } from '../../../imperium/profils.js';

const ZONES2 = [{ id: 'zone-1', nom: 'Zone 1', traits: [] }, { id: 'zone-2', nom: 'Zone 2', traits: [] }];
const CARAC = { CC: 40, CT: 50, F: 30, E: 40, Ag: 60, Int: 40, Per: 60, FM: 51, Soc: 40 };
const POUVOIR_SMITE = { id: 'smite', nom: 'Smite', warpRating: 3, difficulte: 'intermediaire' };

function profilPsy() {
  return {
    id: 'psy', nom: 'Psyker', kind: 'PJ', camp: 'pj', taille: 'moyenne', vitesse: 'normale',
    carac: { ...CARAC },
    competences: {
      Tir: 60, Mêlée: 60, 'Maîtrise psychique': 50, 'Discipline (Psychique)': 50, Discipline: 40,
      'Discipline (Sang-froid)': 40, Endurance: 50, Tech: 60, Pilotage: 50, Athlétisme: 40,
      'Tech (Ingénierie)': 60, Discrétion: 40, Perception: 60
    },
    armure: 2, armes: ['epee', 'pistolet-laser'], resolution: 3, destinMax: 3,
    psyker: { assermente: true, seuilWarpBonus: 0, pouvoirs: ['smite'] },
    suivi: { corruption: 3, blessures: 0, critiques: [], destin: 3, destinBrule: 0, etats: [] },
    source: 'profil de test I28'
  };
}

function profilCible(id, extra = {}) {
  return {
    id, nom: id, kind: 'PNJ', role: 'troupe', camp: 'ennemi',
    taille: 'moyenne', vitesse: 'normale',
    carac: { CC: 35, CT: 35, F: 30, E: 40, Ag: 40, Int: 50, Per: 30, FM: 30, Soc: 20 },
    competences: { Mêlée: 40, Tir: 40, 'Réflexes (Esquive)': 40, Endurance: 50, Athlétisme: 40 },
    armure: 0, armes: ['couteau'], resolution: 1, ...extra, source: 'profil de test I28'
  };
}

function reserveBase() {
  let r = reserveDeDepart();
  r = ajouterProfil(r, profilPsy());
  r = ajouterProfil(r, profilCible('cible'));
  return r;
}

function rencontreBase(entrees = ['psy', 'cible'], opts = {}) {
  return commencerRound(composerRencontre(reserveBase(), entrees, { zones: ZONES2, ...opts }));
}

/** Applique fn a l'etat sans jamais le muter : verifie la purete a chaque sondage. */
function sansMutation(s, fn) {
  const avant = JSON.stringify(s);
  const r = fn(s);
  assert.equal(JSON.stringify(s), avant, 'la rencontre source ne doit jamais etre mutée');
  return r;
}

/**
 * Exige un libelle francais explicite pour chaque champ sonde : le detail du libelle ne doit
 * jamais retomber sur l'expression brute du de (sinon le motif n'a pas de libelle dans
 * LIBELLES_MOTIF).
 */
function exigeLibelles(champs) {
  for (const c of champs) {
    const suffixe = ` (${c.des})`;
    assert.ok(c.libelle.endsWith(suffixe), `libellé sans expression : ${c.libelle}`);
    const sansExpr = c.libelle.slice(0, c.libelle.length - suffixe.length);
    const detail = sansExpr.includes(' — ') ? sansExpr.split(' — ').pop() : sansExpr;
    assert.notEqual(detail, c.des, `libellé brut pour la cle ${c.cle} : ${c.libelle}`);
  }
}

const cleBase = c => c.cle.split('#')[0].split(':')[0];

// --- Psychique (Core p. 161-166) ---------------------------------------------------------------

test('sondeAction I27 : manifesterPouvoir decouvre la Poussee Warp puis les Perils en aval (p. 162)', () => {
  const s = rencontreBase(['psy']);
  const params = { id: 'psy', pouvoir: POUVOIR_SMITE, pousser: true };
  // La Poussée donne un Avantage (p. 162) : sans optionId, le jet factice 50 (inversible en 05)
  // ouvre une attente d'inversion -> un seul champ listé
  const p0 = sansMutation(s, st => sondeAction(st, { action: 'manifesterPouvoir', params }));
  assert.equal(p0.pretends, false);
  assert.equal(p0.erreur, undefined);
  assert.equal(p0.champs.length, 1);
  assert.equal(cleBase(p0.champs[0]), 'manifestation');
  assert.match(p0.champs[0].libelle, /Manifestation psychique/);
  exigeLibelles(p0.champs);

  // optionId 'keep' : pas d'attente, le sondage découvre le 1d10 poussee-warp en aval
  const paramsKeep = { ...params, optionId: 'keep' };
  const p1 = sansMutation(s, st => sondeAction(st, { action: 'manifesterPouvoir', params: paramsKeep }, { d100: [20] }));
  assert.equal(p1.pretends, false);
  assert.equal(p1.champs.length, 2);
  assert.equal(cleBase(p1.champs[1]), 'poussee-warp');
  assert.equal(p1.champs[1].des, '1d10');
  assert.match(p1.champs[1].libelle, /Poussée Warp/);
  exigeLibelles(p1.champs);

  // Tout saisi : prêt à exécuter, et l'exécution réelle passe avec fournisseurStrict
  const p2 = sansMutation(s, st => sondeAction(st, { action: 'manifesterPouvoir', params: paramsKeep }, { d100: [20], lancers: [5] }));
  assert.equal(p2.pretends, true);
  const apres = manifesterPouvoir(s, paramsKeep, fournisseurStrict({ d100: [20], lancers: [5] }));
  assert.equal(participant(apres, 'psy').chargeWarp, 3 + 5); // WR 3 + Poussée 5 (p. 162)

  // Échec + maladresse (jet 100, double) avec Poussée : Périls du Warp immédiats (1d100, p. 162, 165)
  const p3 = sansMutation(s, st => sondeAction(st, { action: 'manifesterPouvoir', params: paramsKeep }, { d100: [100] }));
  assert.equal(p3.pretends, false);
  assert.ok(p3.champs.some(c => cleBase(c) === 'poussee-warp' && c.des === '1d10'));
  assert.ok(p3.champs.some(c => cleBase(c) === 'perils-warp' && c.des === 'd100'), 'Périls du Warp découverts en aval');
  assert.match(p3.champs.find(c => cleBase(c) === 'perils-warp').libelle, /Périls du Warp/);
  exigeLibelles(p3.champs);
});

test('sondeAction I27 : purgerWarp decouvre les Phenomenes ; relancerScroll ne redemande pas le d100 rejoue (p. 95, 163-164)', () => {
  const mk = () => {
    const s = rencontreBase(['psy']);
    return { ...s, participants: s.participants.map(p => (p.id === 'psy' ? { ...p, chargeWarp: 3, rouleauConsacre: true } : p)) };
  };
  // Sans saisie : purgation (d100) puis phenemenes-psychiques (d100, +10 par Charge retirée)
  const p0 = sansMutation(mk(), st => sondeAction(st, { action: 'purgerWarp', params: { id: 'psy' } }));
  assert.equal(p0.champs.length, 2);
  assert.equal(cleBase(p0.champs[0]), 'purgation');
  assert.equal(cleBase(p0.champs[1]), 'phenomenes-psychiques');
  assert.match(p0.champs[0].libelle, /Purgation/);
  assert.match(p0.champs[1].libelle, /Phénomènes psychiques/);
  exigeLibelles(p0.champs);

  // Rouleau consacré : les deux d100 saisis, attente relance-scroll, prêt (aucun dé manquant)
  const params = { id: 'psy', consecratedScroll: true };
  const p1 = sansMutation(mk(), st => sondeAction(st, { action: 'purgerWarp', params }, { d100: [20, 31] }));
  assert.equal(p1.pretends, true);
  assert.equal(p1.apercuInversion, null);
  const sAttente = purgerWarp(mk(), params, fournisseurStrict({ d100: [20, 31] }));
  assert.equal(sAttente.enAttente?.type, 'relance-scroll');

  // relancer:false rejoue les jets enregistrés : AUCUN dé redemandé (le d100 du Rouleau n'est pas re-saisi)
  const p2 = sansMutation(sAttente, st => sondeAction(st, { action: 'relancerScroll', id: 'psy', relancer: false }));
  assert.equal(p2.erreur, undefined);
  assert.equal(p2.champs.length, 0);
  assert.equal(p2.pretends, true);

  // relancer:true ne relance que le jet désigné : un seul d100 (phenomenes, relanceScroll)
  const p3 = sansMutation(sAttente, st => sondeAction(st, { action: 'relancerScroll', id: 'psy', relancer: true }));
  assert.equal(p3.champs.length, 1);
  assert.equal(cleBase(p3.champs[0]), 'phenomenes-psychiques');
  assert.equal(p3.champs[0].type, 'd100');
  assert.ok(!p3.champs.some(c => cleBase(c) === 'purgation'), "la purgation n'est pas redemandée");
  exigeLibelles(p3.champs);
  const p4 = sansMutation(sAttente, st => sondeAction(st, { action: 'relancerScroll', id: 'psy', relancer: true }, { d100: [45] }));
  assert.equal(p4.pretends, true);
  const apres = relancerScroll(sAttente, { id: 'psy', relancer: true }, fournisseurStrict({ d100: [45] }));
  assert.equal(apres.enAttente, null);
});

// --- Corruption & Mechanicus (Core p. 220-224, PL p. 125-131) ------------------------------------

test('sondeAction I27 : exposerCorruption sonde la resistance (p. 221)', () => {
  const s = rencontreBase(['psy']);
  const p0 = sansMutation(s, st => sondeAction(st, { action: 'exposerCorruption', params: { id: 'psy', niveau: 'mineure' } }));
  assert.equal(p0.champs.length, 1);
  assert.equal(cleBase(p0.champs[0]), 'resistance-corruption');
  assert.match(p0.champs[0].libelle, /Résistance à la Corruption/);
  exigeLibelles(p0.champs);
  const p1 = sansMutation(s, st => sondeAction(st, { action: 'exposerCorruption', params: { id: 'psy', niveau: 'mineure' } }, { d100: [80] }));
  assert.equal(p1.pretends, true);
});

test('sondeAction I27 : testerSeuilCorruption decouvre la Dissolution et sa table (p. 221, 224)', () => {
  const mk = () => {
    const s = rencontreBase(['psy']);
    return { ...s, participants: s.participants.map(p => (p.id === 'psy' ? { ...p, corruption: 12 } : p)) };
  };
  // Succès : un seul d100, prêt
  const p0 = sansMutation(mk(), st => sondeAction(st, { action: 'testerSeuilCorruption', params: { id: 'psy', competence: 'Discipline', caracFallback: 'FM' } }, { d100: [20] }));
  assert.equal(p0.pretends, true);
  assert.equal(p0.champs.length, 1);
  assert.equal(cleBase(p0.champs[0]), 'test-seuil-corruption');

  // Échec : 1d10 dissolution-type puis 1d100 sur la table (malignite si impair, p. 224)
  const p1 = sansMutation(mk(), st => sondeAction(st, { action: 'testerSeuilCorruption', params: { id: 'psy', competence: 'Discipline', caracFallback: 'FM' } }, { d100: [80], lancers: [1] }));
  assert.equal(p1.pretends, false);
  assert.deepEqual(p1.champs.map(cleBase), ['test-seuil-corruption', 'dissolution-type', 'table-malignite']);
  assert.deepEqual(p1.champs.map(c => c.des), ['d100', '1d10', 'd100']);
  assert.match(p1.champs[1].libelle, /Dissolution/);
  assert.match(p1.champs[2].libelle, /Malignités/);
  exigeLibelles(p1.champs);
  const p2 = sansMutation(mk(), st => sondeAction(st, { action: 'testerSeuilCorruption', params: { id: 'psy', competence: 'Discipline', caracFallback: 'FM' } }, { d100: [80, 60], lancers: [1] }));
  assert.equal(p2.pretends, true);
});

test('sondeAction I27 : plafond generique — la relance de doublon (p. 224) ne peut pas empiler 100 champs', () => {
  // L'acteur possède déjà l'entrée 46-50 de la table des Malignités : avec le jet factice 50
  // d'un d100 manquant, tirerTableSansDoublon relance jusqu'à épuisement de la table.
  const mk = () => {
    const s = rencontreBase(['psy']);
    return { ...s, participants: s.participants.map(p => (p.id === 'psy' ? { ...p, corruption: 12, malignites: ['absences'] } : p)) };
  };
  const p = sansMutation(mk(), st => sondeAction(st, { action: 'testerSeuilCorruption', params: { id: 'psy', competence: 'Discipline', caracFallback: 'FM' } }));
  assert.equal(p.pretends, false);
  // Le jet factice ne se répète pas pour un même motif (50 puis 51) : une seule relance listée,
  // aucune fausse erreur « Table épuisée » (le livre dit seulement de relancer un doublon, p. 224).
  assert.equal(p.champs.filter(c => cleBase(c) === 'table-malignite').length, 2);
  assert.equal(p.erreur, undefined);
  exigeLibelles(p.champs);
});

test('sondeAction I27 : rite binaire et Tech Fumble (PL p. 125), noosphère et duel noosphérique (PL p. 131)', () => {
  const s = rencontreBase(['psy', 'cible']);
  // Rite binaire réussi : un seul d100
  const p0 = sansMutation(s, st => sondeAction(st, { action: 'executerRiteBinaire', params: { id: 'psy', competence: 'Tech' } }, { d100: [30] }));
  assert.equal(p0.pretends, true);
  assert.equal(cleBase(p0.champs[0]), 'rite-binaire');
  // Maladresse (100, double) : Tech Fumble 1d100 en aval (PL p. 125)
  const p1 = sansMutation(s, st => sondeAction(st, { action: 'executerRiteBinaire', params: { id: 'psy', competence: 'Tech' } }, { d100: [100] }));
  assert.deepEqual(p1.champs.map(cleBase), ['rite-binaire', 'tech-fumble']);
  assert.match(p1.champs[1].libelle, /Maladresse technologique/);
  exigeLibelles(p1.champs);

  // Noosphère sans data-tether : aucun dé (PL p. 97, 131) ; avec : un d100
  const p2 = sansMutation(s, st => sondeAction(st, { action: 'connecterNoosphere', params: { id: 'psy' } }));
  assert.equal(p2.champs.length, 0);
  assert.equal(p2.pretends, true);
  const avecTether = { ...s, participants: s.participants.map(p => (p.id === 'psy' ? { ...p, augmetiques: ['data-tether-noospherique'] } : p)) };
  const p3 = sansMutation(avecTether, st => sondeAction(st, { action: 'connecterNoosphere', params: { id: 'psy' } }));
  assert.equal(p3.champs.length, 1);
  assert.equal(cleBase(p3.champs[0]), 'connexion-noosphere');
  assert.match(p3.champs[0].libelle, /noosphérique/);
  exigeLibelles(p3.champs);

  // Duel noosphérique sans connexion : aucun dé, refus du moteur (PL p. 131 : « each with noospheric access »)
  const p4sans = sansMutation(s, st => sondeAction(st, { action: 'duelNoospherique', params: { idA: 'psy', idB: 'cible', competenceA: 'Tech', competenceB: 'Tech', caracFallbackA: 'Int', caracFallbackB: 'Int' } }));
  assert.equal(p4sans.champs.length, 0);
  // Duel noosphérique entre connectés : deux d100 (attaquant / défenseur, PL p. 131)
  const connectes = { ...s, participants: s.participants.map(p => ({ ...p, connecteNoosphere: true })) };
  const p4 = sansMutation(connectes, st => sondeAction(st, { action: 'duelNoospherique', params: { idA: 'psy', idB: 'cible', competenceA: 'Tech', competenceB: 'Tech', caracFallbackA: 'Int', caracFallbackB: 'Int' } }));
  assert.equal(p4.champs.length, 2);
  assert.ok(p4.champs.every(c => cleBase(c) === 'duel-noospherique'));
  assert.match(p4.champs[0].libelle, /attaquant/);
  assert.match(p4.champs[1].libelle, /défenseur/);
  exigeLibelles(p4.champs);
  const p5 = sansMutation(connectes, st => sondeAction(st, { action: 'duelNoospherique', params: { idA: 'psy', idB: 'cible', competenceA: 'Tech', competenceB: 'Tech', caracFallbackA: 'Int', caracFallbackB: 'Int' } }, { d100: [20, 80] }));
  assert.equal(p5.pretends, true);
});

// --- Possession demoniaque & Lame de demon (IGG p. 79-83, IPG p. 67, 80, 130) --------------------

test('sondeAction I27 : possession — initier (2d10), resister, dechainer, exorciser, daemonblade, fortify', () => {
  let r = reserveBase();
  r = ajouterProfil(r, profilCible('possede', { camp: 'ennemi', competences: { 'Discipline (Sang-froid)': 40 } }));
  const mk = () => commencerRound(composerRencontre(r, ['psy', 'possede'], { zones: ZONES2, optionsRegles: { possessionDemoniaque: true } }));

  // Initier : 2d10 possession-initiale (IGG p. 81)
  const p0 = sansMutation(mk(), st => sondeAction(st, { action: 'initierPossession', params: { id: 'possede', demon: { id: 'd1', nom: 'Démon' } } }));
  assert.equal(p0.champs.length, 1);
  assert.equal(p0.champs[0].des, '2d10');
  assert.equal(cleBase(p0.champs[0]), 'possession-initiale');
  assert.match(p0.champs[0].libelle, /Possession initiale/);
  exigeLibelles(p0.champs);
  const p0b = sansMutation(mk(), st => sondeAction(st, { action: 'initierPossession', params: { id: 'possede', demon: { id: 'd1' } } }, { lancers: [7] }));
  assert.equal(p0b.pretends, true);

  // Résister (palier Portail) : d100 resister-possession ; échec -> 1d5 controle-demon (IGG p. 81-82)
  let s = mk();
  s = { ...s, participants: s.participants.map(p => (p.id === 'possede' ? { ...p, corruption: 40, possession: { actif: true, palier: 'portail', demonId: 'd1' } } : p)) };
  const p1 = sansMutation(s, st => sondeAction(st, { action: 'resisterPossession', params: { id: 'possede' } }, { d100: [80] }));
  assert.ok(p1.champs.some(c => cleBase(c) === 'resister-possession' && c.des === 'd100'));
  assert.ok(p1.champs.some(c => cleBase(c) === 'controle-demon' && c.des === '1d5'), 'durée du contrôle du démon découverte');
  assert.match(p1.champs.find(c => cleBase(c) === 'controle-demon').libelle, /Contrôle du démon/);
  exigeLibelles(p1.champs);

  // Déchaîner : d100 dechainement-demon puis 1d5 (choix « soin », IGG p. 81)
  const p2 = sansMutation(s, st => sondeAction(st, { action: 'dechainerDemon', params: { id: 'possede', choix: 'soin' } }, { d100: [30] }));
  assert.equal(cleBase(p2.champs[0]), 'dechainement-demon');
  assert.equal(p2.champs[0].des, 'd100');
  assert.ok(p2.champs.some(c => cleBase(c) === 'dechainement-demon' && c.des === '1d5'), '1d5 du déchaînement découvert');
  exigeLibelles(p2.champs);

  // Exorciser : d100 exorcisme si aucun DR fourni (IGG p. 82)
  const p3 = sansMutation(s, st => sondeAction(st, { action: 'exorciserDemon', params: { id: 'possede' } }));
  assert.equal(p3.champs.length, 1);
  assert.equal(cleBase(p3.champs[0]), 'exorcisme');
  assert.match(p3.champs[0].libelle, /Exorcisme/);

  // Lame de démon (IPG p. 80) et Fortify Sanctity (IPG p. 130) : un d100 chacun
  const p4 = sansMutation(mk(), st => sondeAction(st, { action: 'tirerDaemonblade', params: { id: 'psy' } }));
  assert.equal(cleBase(p4.champs[0]), 'tirage-daemonblade');
  const p5 = sansMutation(mk(), st => sondeAction(st, { action: 'fortifySanctity', params: { id: 'psy', niveau: 'mineure' } }));
  assert.equal(cleBase(p5.champs[0]), 'fortify-sanctity');
  assert.match(p5.champs[0].libelle, /sainteté/);
  exigeLibelles([...p4.champs, ...p5.champs]);
});

// --- Montures (p. 203) et option resistanceEtats (p. 314) ----------------------------------------

test('sondeAction I27 : deplacerZone sonde la chute du cavalier (deplacee), appliquerEtat sonde a-terre et resistance-etat (p. 203, 314)', () => {
  let r = reserveBase();
  r = ajouterProfil(r, {
    id: 'destrier', nom: 'Destrier', kind: 'PNJ', role: 'troupe', camp: 'pj',
    taille: 'grande', vitesse: 'rapide',
    carac: { CC: 45, CT: 35, F: 50, E: 50, Ag: 50, Int: 20, Per: 10, FM: 20, Soc: 20 },
    competences: {}, armure: 0, armes: [], resolution: 1, source: 'test I28'
  });
  let s = commencerRound(composerRencontre(r, ['psy', 'destrier'], { zones: ZONES2 }));
  s = monterSurCreature(s, { id: 'psy', montureId: 'destrier' });

  // La monture déplacée contre son gré -> test de chute du cavalier (motif deplacee, p. 203)
  const p0 = sansMutation(s, st => sondeAction(st, { action: 'deplacerZone', id: 'destrier', zoneId: 'zone-1' }));
  assert.equal(p0.erreur, undefined);
  assert.equal(p0.champs.length, 1);
  assert.equal(cleBase(p0.champs[0]), 'deplacee');
  assert.match(p0.champs[0].libelle, /monture déplacée/);
  exigeLibelles(p0.champs);
  const p0b = sansMutation(s, st => sondeAction(st, { action: 'deplacerZone', id: 'destrier', zoneId: 'zone-1' }, { d100: [80] }));
  assert.equal(p0b.pretends, true);

  // Monture mise à terre -> test de Réflexes du cavalier (motif a-terre, p. 203)
  const p1 = sansMutation(s, st => sondeAction(st, { action: 'appliquerEtat', params: { id: 'destrier', etat: 'a-terre' } }));
  assert.equal(p1.champs.length, 1);
  assert.equal(cleBase(p1.champs[0]), 'a-terre');
  assert.match(p1.champs[0].libelle, /monture à terre/);
  exigeLibelles(p1.champs);

  // Option p. 314 : résistance à la condition (resistance-etat, d100)
  const sOpt = definirOptionsRegles(rencontreBase(), { resistanceEtats: true });
  const p2 = sansMutation(sOpt, st => sondeAction(st, { action: 'appliquerEtat', params: { id: 'cible', etat: 'enflamme', niveau: 'mineur' } }));
  assert.equal(p2.champs.length, 1);
  assert.equal(cleBase(p2.champs[0]), 'resistance-etat');
  assert.match(p2.champs[0].libelle, /Résistance à la condition enflamme/);
  exigeLibelles(p2.champs);
  const p2b = sansMutation(sOpt, st => sondeAction(st, { action: 'appliquerEtat', params: { id: 'cible', etat: 'enflamme', niveau: 'mineur' } }, { d100: [30] }));
  assert.equal(p2b.pretends, true);
});

// --- Vehicules (Core p. 225-227, MRG p. 69-73) ---------------------------------------------------

function reserveVehicules() {
  let r = reserveBase();
  // Ag/Per distincts pour éviter toute égalité d'Initiative (p. 198)
  r = ajouterProfil(r, profilCible('ennemi2', { carac: { CC: 35, CT: 35, F: 30, E: 40, Ag: 35, Int: 20, Per: 10, FM: 30, Soc: 20 } }));
  r = ajouterProfil(r, profilCible('mecano', { camp: 'pj', carac: { CC: 35, CT: 35, F: 30, E: 40, Ag: 45, Int: 50, Per: 50, FM: 30, Soc: 20 }, competences: { 'Tech (Ingénierie)': 60 } }));
  return r;
}

function rencontreVehicules() {
  let s = commencerRound(composerRencontre(reserveVehicules(), ['psy', 'cible', 'ennemi2', 'mecano'], { zones: ZONES2 }));
  s = ajouterVehicule(s, {
    id: 'v1', nom: 'Chimère', type: 'chenilles', armureAvant: 5, armureCote: 4,
    vitesse: 'normale', taille: 'grande', equipageMin: 1, passagersMax: 4, armes: ['mitrailleuse'], bossele: 1
  });
  s = ajouterVehicule(s, { id: 'v2', nom: 'Valkyrie', type: 'aeronef', armureAvant: 3, armureCote: 2, vitesse: 'rapide', taille: 'enorme', equipageMin: 1, passagersMax: 6 });
  s = embarquerVehicule(s, { id: 'psy', vehiculeId: 'v1', poste: 'conducteur' });
  s = embarquerVehicule(s, { id: 'mecano', vehiculeId: 'v1', poste: 'passager' });
  s = embarquerVehicule(s, { id: 'ennemi2', vehiculeId: 'v2', poste: 'conducteur' });
  return s;
}

test('sondeAction I27 : attaquerVehicule decouvre le critique 1d10, le controle et l\'armure brisee (p. 226-227)', () => {
  const s = rencontreVehicules();
  // 7 dégâts de mêlée vs armure 5 -> pénétration, critique de véhicule (1d10)
  const p0 = sansMutation(s, st => sondeAction(st, { action: 'attaquerVehicule', params: { vehiculeId: 'v1', degats: 7, type: 'melee' } }));
  assert.equal(p0.champs.length, 1);
  assert.equal(p0.champs[0].des, '1d10');
  assert.equal(cleBase(p0.champs[0]), 'critique-vehicule');
  assert.match(p0.champs[0].libelle, /Critique de véhicule/);
  exigeLibelles(p0.champs);
  // 1d10=9 + excédent 2 + cabossé 1 = 12 -> armure brisée : d100 controle + 1d5 armure-brisee
  const p1 = sansMutation(s, st => sondeAction(st, { action: 'attaquerVehicule', params: { vehiculeId: 'v1', degats: 7, type: 'melee' } }, { lancers: [9] }));
  assert.deepEqual(p1.champs.map(cleBase), ['critique-vehicule', 'controle-vehicule', 'armure-brisee']);
  assert.deepEqual(p1.champs.map(c => c.des), ['1d10', 'd100', '1d5']);
  assert.match(p1.champs[1].libelle, /Contrôle du véhicule/);
  assert.match(p1.champs[2].libelle, /Armure brisée/);
  exigeLibelles(p1.champs);
  const p2 = sansMutation(s, st => sondeAction(st, { action: 'attaquerVehicule', params: { vehiculeId: 'v1', degats: 7, type: 'melee' } }, { d100: [30], lancers: [9, 3] }));
  assert.equal(p2.pretends, true);
});

test('sondeAction I27 : manoeuvreEvasiveVehicule, eperonnerVehicule (Spread p. 125), reparerVehicule (PL p. 103), critiqueVehicule', () => {
  const s = rencontreVehicules();
  // Manœuvre évasive : un d100 Pilotage (p. 226-227)
  const p0 = sansMutation(s, st => sondeAction(st, { action: 'manoeuvreEvasiveVehicule', params: { vehiculeId: 'v1' } }));
  assert.equal(p0.champs.length, 1);
  assert.equal(cleBase(p0.champs[0]), 'manoeuvre-evasive');
  assert.match(p0.champs[0].libelle, /Manœuvre évasive/);
  const p0b = sansMutation(s, st => sondeAction(st, { action: 'manoeuvreEvasiveVehicule', params: { vehiculeId: 'v1' } }, { d100: [30] }));
  assert.equal(p0b.pretends, true);

  // Éperonnage d'une cible à pied, taille grande -> Spread : esquive + localisation (p. 227, 125)
  const p1 = sansMutation(s, st => sondeAction(st, { action: 'eperonnerVehicule', params: { vehiculeId: 'v1', cibleId: 'cible', victimesSpreadIds: ['ennemi2'] } }, { d100: [20, 40, 80] }));
  assert.ok(p1.champs.some(c => cleBase(c) === 'eperonner' && c.des === 'd100'));
  assert.ok(p1.champs.some(c => cleBase(c) === 'eperonner-defense' && c.des === 'd100'));
  assert.ok(p1.champs.some(c => cleBase(c) === 'spread-esquive' && c.des === 'd100'), 'esquive du Spread découverte');
  assert.ok(p1.champs.some(c => cleBase(c) === 'localisation-spread' && c.des === '1d10'), 'localisation du Spread découverte');
  assert.match(p1.champs.find(c => cleBase(c) === 'spread-esquive').libelle, /Esquive de la dispersion/);
  exigeLibelles(p1.champs);
  const p1b = sansMutation(s, st => sondeAction(st, { action: 'eperonnerVehicule', params: { vehiculeId: 'v1', cibleId: 'cible', victimesSpreadIds: ['ennemi2'] } }, { d100: [20, 40, 80], lancers: [5] }));
  assert.equal(p1b.pretends, true);

  // Réparation en combat : d100 Tech (Ingénierie) (PL p. 103)
  const p2 = sansMutation(s, st => sondeAction(st, { action: 'reparerVehicule', params: { vehiculeId: 'v1', technicienId: 'mecano', choix: ['bossele'] } }));
  assert.equal(p2.champs.length, 1);
  assert.equal(cleBase(p2.champs[0]), 'reparation-combat');
  assert.match(p2.champs[0].libelle, /Réparation en combat/);
  const p2b = sansMutation(s, st => sondeAction(st, { action: 'reparerVehicule', params: { vehiculeId: 'v1', technicienId: 'mecano', choix: ['bossele'] } }, { d100: [30] }));
  assert.equal(p2b.pretends, true);

  // Critique de véhicule direct : 1d10 (p. 226-227, MRG p. 72-73)
  const p3 = sansMutation(s, st => sondeAction(st, { action: 'critiqueVehicule', params: { vehiculeId: 'v1', bonus: 0 } }, { lancers: [2] }));
  assert.equal(p3.pretends, true);
  assert.equal(p3.champs.length, 1);
  assert.equal(cleBase(p3.champs[0]), 'critique-vehicule');
  exigeLibelles(p3.champs);
});

test('sondeAction I27 : actionVehicule relaie les 8 actions MRG (p. 69-71) et decouvre leurs des', () => {
  const s = rencontreVehicules();
  const sonde = (params, saisies = {}) => sansMutation(s, st => sondeAction(st, { action: 'actionVehicule', params }, saisies));

  // se-rapprocher : d100 Pilotage (p. 70)
  const p0 = sonde({ vehiculeId: 'v1', action: 'se-rapprocher', cibleVehiculeId: 'v2' });
  assert.equal(p0.champs.length, 1);
  assert.equal(cleBase(p0.champs[0]), 'se-rapprocher');
  // faufiler : d100 Pilotage (p. 71)
  const p1 = sonde({ vehiculeId: 'v1', action: 'faufiler-vehicule' });
  assert.equal(cleBase(p1.champs[0]), 'faufiler-vehicule');
  // utiliser-arme-vehicule : d100 Tir (p. 71)
  const p2 = sonde({ vehiculeId: 'v1', action: 'utiliser-arme-vehicule', tireurId: 'psy', armeId: 'mitrailleuse', role: 'equipage' });
  assert.equal(cleBase(p2.champs[0]), 'utiliser-arme-vehicule');
  // abattre-aeronef : d100 Tir (p. 69)
  const p3 = sonde({ vehiculeId: 'v1', action: 'abattre-aeronef', cibleVehiculeId: 'v2', attaquantId: 'psy' });
  assert.equal(cleBase(p3.champs[0]), 'abattre-aeronef');
  // prendre-le-volant : d100 Pilotage (p. 71)
  const p4 = sonde({ vehiculeId: 'v1', action: 'prendre-le-volant', nouveauConducteurId: 'mecano' });
  assert.equal(cleBase(p4.champs[0]), 'prendre-le-volant');
  exigeLibelles([...p0.champs, ...p1.champs, ...p2.champs, ...p3.champs, ...p4.champs]);

  // sauter-sur-vehicule, échec -> chute : 1d10 localisation-chute-saut (p. 70)
  const p5 = sonde({ vehiculeId: 'v1', action: 'sauter-sur-vehicule', personnageId: 'cible', cibleVehiculeId: 'v2' }, { d100: [80] });
  assert.ok(p5.champs.some(c => cleBase(c) === 'sauter-sur-vehicule' && c.des === 'd100'));
  assert.ok(p5.champs.some(c => cleBase(c) === 'localisation-chute-saut' && c.des === '1d10'), 'localisation de la chute découverte');
  assert.match(p5.champs.find(c => cleBase(c) === 'localisation-chute-saut').libelle, /chute du saut/);
  exigeLibelles(p5.champs);

  // ecraser-vehicule : attaque + défense, touche -> blessure critique 1d10 (p. 69-70)
  const p6 = sonde({ vehiculeId: 'v1', action: 'ecraser-vehicule', cibleId: 'cible' }, { d100: [20, 40] });
  assert.ok(p6.champs.some(c => cleBase(c) === 'ecraser-vehicule'));
  assert.ok(p6.champs.some(c => cleBase(c) === 'ecraser-vehicule-defense'));
  assert.ok(p6.champs.some(c => cleBase(c) === 'ecraser-blessure-critique' && c.des === '1d10'), "blessure critique de l'écrasement découverte");
  exigeLibelles(p6.champs);

  // atterrissage-urgence (aéronef, au sol) : d100 Pilotage + 1d10 critique + 1d5 contact du sol (p. 69)
  const p7 = sonde({ vehiculeId: 'v2', action: 'atterrissage-urgence', auSol: true }, { d100: [80] });
  assert.ok(p7.champs.some(c => cleBase(c) === 'atterrissage-urgence' && c.des === 'd100'));
  assert.ok(p7.champs.some(c => cleBase(c) === 'critique-vehicule' && c.des === '1d10'));
  assert.ok(p7.champs.some(c => cleBase(c) === 'atterrissage-urgence-sol' && c.des === '1d5'), 'contact du sol découvert');
  assert.match(p7.champs.find(c => cleBase(c) === 'atterrissage-urgence-sol').libelle, /contact du sol/);
  exigeLibelles(p7.champs);
});

// --- Relais I27b : anti-psychique (IPG p. 78-79, 91, 108), invocation (IGG p. 82), familiers ------

test('sondeAction I27b : abjurerSorcier, psykOutGrenade, nullRodSurPsyker, warpBuffer, invocation, ejection, instinct, entretien', () => {
  let r = reserveBase();
  r = ajouterProfil(r, profilCible('fam', { camp: 'pj', nom: 'Familier', carac: { CC: 30, CT: 30, F: 25, E: 30, Ag: 50, Int: 20, Per: 40, FM: 20, Soc: 30 } }));
  r = ajouterProfil(r, profilCible('thrall', { camp: 'pj', nom: 'Tech-thrall', carac: { CC: 40, CT: 40, F: 45, E: 45, Ag: 30, Int: 40, Per: 20, FM: 20, Soc: 10 } }));
  const mk = (opts = {}) => commencerRound(composerRencontre(r, ['psy', 'cible', 'fam', 'thrall'], { zones: ZONES2, ...opts }));

  // Abjuration du sorcier : d100 Maîtrise psychique (p. 163)
  const p0 = sansMutation(mk(), st => sondeAction(st, { action: 'abjurerSorcier', params: { id: 'psy' } }));
  assert.equal(p0.champs.length, 1);
  assert.equal(cleBase(p0.champs[0]), 'abjurer-sorcier');
  assert.match(p0.champs[0].libelle, /Abjuration/);
  const p0b = sansMutation(mk(), st => sondeAction(st, { action: 'abjurerSorcier', params: { id: 'psy' } }, { d100: [20] }));
  assert.equal(p0b.pretends, true);

  // Grenade Psyk-out : d100 Maîtrise psychique par psyker de la zone (p. 91)
  const p1 = sansMutation(mk(), st => sondeAction(st, { action: 'psykOutGrenade', params: { zoneId: 'zone-1' } }));
  assert.ok(p1.champs.length >= 1);
  assert.ok(p1.champs.every(c => cleBase(c) === 'psyk-out'));
  assert.match(p1.champs[0].libelle, /Psyk-out/);
  exigeLibelles(p1.champs);

  // Bâton de Null, 1re fois du jour : d100 Maîtrise psychique puis Périls du Warp (p. 79, 165-166)
  const charge6 = { ...mk(), participants: mk().participants.map(p => (p.id === 'psy' ? { ...p, chargeWarp: 6 } : p)) };
  const p2 = sansMutation(charge6, st => sondeAction(st, { action: 'nullRodSurPsyker', params: { cibleId: 'psy', premiereFoisDuJour: true } }, { d100: [80] }));
  assert.deepEqual(p2.champs.map(cleBase), ['null-rod', 'perils-warp']);
  assert.match(p2.champs[0].libelle, /Bâton de Null/);
  exigeLibelles(p2.champs);

  // Warp Buffer : le 1d100 des Périls frappe le familier (p. 108, 165-166)
  const p3 = sansMutation(mk(), st => sondeAction(st, { action: 'warpBuffer', params: { maitreId: 'psy', familierId: 'fam' } }));
  assert.equal(p3.champs.length, 1);
  assert.equal(cleBase(p3.champs[0]), 'perils-warp');

  // Invocation de démon (option activée) : d100 invocation-demon (IGG p. 82)
  const p4 = sansMutation(mk({ optionsRegles: { possessionDemoniaque: true } }), st => sondeAction(st, { action: 'resoudreInvocationDemon', params: { id: 'psy' } }));
  assert.equal(p4.champs.length, 1);
  assert.equal(cleBase(p4.champs[0]), 'invocation-demon');
  assert.match(p4.champs[0].libelle, /Invocation de démon/);

  // Éjection hors de contrôle : d100 Réflexes, échec -> dégâts d'éjection (p. 226, MRG p. 84)
  const p5 = sansMutation(mk(), st => sondeAction(st, { action: 'testEjectionHorsDeControle', params: { occupantId: 'psy', degatsEjection: '1d10' } }, { d100: [80] }));
  // I27b : le coup d'éjection frappe une localisation aléatoire (1d10, p. 226)
  assert.deepEqual(p5.champs.map(cleBase), ['ejection-hors-de-controle', 'ejection-hors-de-controle-degats', 'localisation-ejection']);
  assert.deepEqual(p5.champs.map(c => c.des), ['d100', '1d10', '1d10']);
  assert.match(p5.champs[2].libelle, /Localisation \(éjection/);
  assert.match(p5.champs[1].libelle, /dégâts/);
  exigeLibelles(p5.champs);

  // Instinct du Tech-thrall (PL p. 113) et entretien du familier (IPG p. 101) : un d100 chacun
  const p6 = sansMutation(mk(), st => sondeAction(st, { action: 'changerInstinctTechThrall', params: { technicienId: 'psy', techThrallId: 'thrall', type: 'combat', nouvelInstinct: 'melee' } }));
  assert.equal(cleBase(p6.champs[0]), 'changer-instinct');
  const p7 = sansMutation(mk(), st => sondeAction(st, { action: 'verifierEntretienImpayeFamilier', params: { familierId: 'fam' } }));
  assert.equal(cleBase(p7.champs[0]), 'entretien-familier');
  assert.match(p7.champs[0].libelle, /Entretien/);
  exigeLibelles([...p6.champs, ...p7.champs]);
});

// --- Champ de force (p. 142), tir en mêlée (p. 314), égalité (p. 190) -----------------------------

test('sondeAction I27 : attaque contre un porteur de champ de force decouvre le 1d10 du champ (p. 142)', () => {
  let r = reserveBase();
  r = ajouterProfil(r, profilCible('champ', {
    camp: 'ennemi',
    champForce: { id: 'refractor', nom: 'Champ réfracteur', protection: '1d10', overload: 10, actif: true, horsService: false }
  }));
  const s = commencerRound(composerRencontre(r, ['psy', 'champ'], { zones: ZONES2 }));
  const params = { id: 'psy', cibleId: 'champ', armeId: 'epee', modeDefense: 'aucune' };
  // Jet 45 (DR +1, 7 dégâts < Surcharge 10) : le champ actif réduit avant l'armure -> 1d10 (p. 142)
  const p0 = sansMutation(s, st => sondeAction(st, { action: 'attaquerMelee', params }, { d100: [45] }));
  assert.equal(p0.champs.length, 2);
  assert.equal(cleBase(p0.champs[0]), 'attaque-melee');
  assert.equal(cleBase(p0.champs[1]), 'champ-force');
  assert.equal(p0.champs[1].des, '1d10');
  assert.match(p0.champs[1].libelle, /Champ de force/);
  exigeLibelles(p0.champs);
  const p1 = sansMutation(s, st => sondeAction(st, { action: 'attaquerMelee', params }, { d100: [45], lancers: [4] }));
  assert.equal(p1.pretends, true);
});

test('sondeAction I27 : choisirTirEnMelee sonde la suite de l\'attaque (p. 314)', () => {
  let r = reserveBase();
  // ennemi2 'elite' (pas de mort subite du rôle, p. 317) et Ag/Per distincts (p. 198)
  r = ajouterProfil(r, profilCible('ennemi2', { role: 'elite', carac: { CC: 35, CT: 35, F: 30, E: 40, Ag: 35, Int: 20, Per: 10, FM: 30, Soc: 20 } }));
  let s = commencerRound(composerRencontre(r, ['psy', 'cible', 'ennemi2'], { zones: ZONES2, optionsRegles: { tirEnMelee: true } }));
  s = engager(s, 'psy', 'cible');
  s = engager(s, 'ennemi2', 'cible');
  // ennemi2 proche de ses blessures max : la balle perdue va découvrir le d100 Endurance (Douleur)
  s = { ...s, participants: s.participants.map(p => (p.id === 'ennemi2' ? { ...p, blessures: p.blessuresMax - 1 } : p)) };
  const sAttente = attaquerDistance(s, { id: 'psy', cibleId: 'cible', armeId: 'pistolet-laser', modeDefense: 'aucune' }, fournisseurStrict({ d100: [60] }));
  assert.equal(sAttente.enAttente?.type, 'tir-en-melee');
  const p0 = sansMutation(sAttente, st => sondeAction(st, { action: 'choisirTirEnMelee', cibleId: 'ennemi2' }));
  assert.equal(p0.erreur, undefined);
  assert.ok(p0.champs.some(c => cleBase(c) === 'blessures-max'), 'd100 Endurance (Douleur) découvert en aval');
  exigeLibelles(p0.champs);
  const p1 = sansMutation(sAttente, st => sondeAction(st, { action: 'choisirTirEnMelee', cibleId: 'ennemi2' }, { d100: [70], lancers: [3] }));
  assert.equal(p1.pretends, true);
  const apres = choisirTirEnMelee(sAttente, 'ennemi2', fournisseurStrict({ d100: [70], lancers: [3] }));
  assert.equal(apres.enAttente, null);
});

test('sondeAction I27 : trancherEgalite « relancer » sonde les relances (p. 190)', () => {
  let r = reserveBase();
  r = ajouterProfil(r, profilCible('cible2', { competences: { Discrétion: 40 } }));
  const s = commencerRound(composerRencontre(r, ['psy', 'cible2'], { zones: ZONES2 }));
  // Jets identiques, même compétence -> DR identiques -> égalité parfaite (p. 190)
  const sEgalite = testOppose(s, { idA: 'psy', competenceA: 'Discrétion', idB: 'cible2', competenceB: 'Discrétion' }, fournisseurStrict({ d100: [50, 50] }));
  assert.equal(sEgalite.enAttente?.type, 'egalite');
  const p0 = sansMutation(sEgalite, st => sondeAction(st, { action: 'trancherEgalite', decision: 'relancer' }));
  assert.equal(p0.champs.length, 2);
  assert.ok(p0.champs.every(c => cleBase(c) === 'egalite-relancer' && c.des === 'd100'));
  assert.match(p0.champs[0].libelle, /Relance d’égalité/);
  exigeLibelles(p0.champs);
  const p1 = sansMutation(sEgalite, st => sondeAction(st, { action: 'trancherEgalite', decision: 'relancer' }, { d100: [30, 40] }));
  assert.equal(p1.pretends, true);
  const apres = trancherEgalite(sEgalite, 'relancer', fournisseurStrict({ d100: [30, 40] }));
  assert.equal(apres.enAttente, null);
});

// --- choisirInversion rejoue les actions I27/I27b sans redemander le d100 résolu (p. 189) ---------

test('sondeAction I27 : choisirInversion sur manifesterPouvoir ne redemande pas la manifestation, découvre la Poussée (p. 162, 189)', () => {
  const s = rencontreBase(['psy']);
  const params = { id: 'psy', pouvoir: POUVOIR_SMITE, pousser: true, avantages: ['avantage-test'] };
  // 72 inversible en 27 (Avantage) -> attente d'inversion ouverte par le moteur
  const sAttente = manifesterPouvoir(s, params, fournisseurStrict({ d100: [72] }));
  assert.equal(sAttente.enAttente?.type, 'inversion');
  assert.equal(sAttente.enAttente.action, 'manifesterPouvoir');

  // Le sondage du choix 'reverse' ne redemande PAS le d100 manifestation (rejoué à 27) :
  // il découvre seulement le 1d10 de la Poussée Warp en aval
  const p0 = sansMutation(sAttente, st => sondeAction(st, { action: 'choisirInversion', optionId: 'test:reverse' }));
  assert.equal(p0.erreur, undefined);
  assert.equal(p0.apercuInversion, null);
  assert.equal(p0.champs.length, 1);
  assert.equal(cleBase(p0.champs[0]), 'poussee-warp');
  assert.ok(!p0.champs.some(c => cleBase(c) === 'manifestation'), "la manifestation n'est pas redemandée");
  exigeLibelles(p0.champs);
  const p1 = sansMutation(sAttente, st => sondeAction(st, { action: 'choisirInversion', optionId: 'test:reverse' }, { lancers: [4] }));
  assert.equal(p1.pretends, true);
  const apres = choisirInversion(sAttente, 'test:reverse', fournisseurStrict({ lancers: [4] }));
  assert.equal(apres.enAttente, null);
  assert.equal(participant(apres, 'psy').chargeWarp, 3 + 4);
});

test('sondeAction I27 : choisirInversion sur verifierWarp (ouverte par passerTour) ne redemande pas le contrôle (p. 166, 189)', () => {
  const mk = () => {
    const s = rencontreBase(['psy']);
    // RV3 : Seuil 10 (assermenté, double du BFM 5, p. 115) -> charge 13 pour dépasser
    return { ...s, participants: s.participants.map(p => (p.id === 'psy' ? { ...p, chargeWarp: 13 } : p)) };
  };
  const sAttente = passerTour(mk(), fournisseurStrict({ d100: [72] }), { avantages: ['avantage-test'] });
  assert.equal(sAttente.enAttente?.type, 'inversion');
  assert.equal(sAttente.enAttente.action, 'verifierWarp');
  // 'keep' : le d100 controle-warp est rejoué tel quel, aucun dé en aval (Périls en attente au tour suivant)
  const p0 = sansMutation(sAttente, st => sondeAction(st, { action: 'choisirInversion', optionId: 'test:keep' }));
  assert.equal(p0.erreur, undefined);
  assert.equal(p0.champs.length, 0);
  assert.equal(p0.pretends, true);
  assert.ok(!p0.champs.some(c => cleBase(c) === 'controle-warp'));
});

test('sondeAction I27 : choisirInversion sur dechainementDemon (attente) ne redemande pas le d100, découvre le 1d5 (IGG p. 81-82, 189)', () => {
  let r = reserveBase();
  r = ajouterProfil(r, profilCible('possede', { camp: 'ennemi', competences: { 'Discipline (Sang-froid)': 40 } }));
  let s = commencerRound(composerRencontre(r, ['psy', 'possede'], { zones: ZONES2, optionsRegles: { possessionDemoniaque: true } }));
  s = { ...s, participants: s.participants.map(p => (p.id === 'possede' ? { ...p, corruption: 7, possession: { actif: true, palier: 'marionnette', demonId: 'd1' } } : p)) };
  const params = { id: 'possede', choix: 'soin', avantages: ['avantage-test'] };
  const s2 = dechainerDemon(s, params, fournisseurStrict({ d100: [72] }));
  assert.equal(s2.enAttente?.type, 'inversion');
  assert.equal(s2.enAttente.action, 'dechainementDemon');
  // 'reverse' : jet rejoué à 27 (succès) -> seul le 1d5 dechainement-demon est demandé en aval
  const p0 = sansMutation(s2, st => sondeAction(st, { action: 'choisirInversion', optionId: 'test:reverse' }));
  assert.equal(p0.champs.length, 1);
  assert.equal(p0.champs[0].des, '1d5');
  assert.equal(cleBase(p0.champs[0]), 'dechainement-demon');
  assert.ok(!p0.champs.some(c => c.type === 'd100'), 'aucun d100 redemandé');
  exigeLibelles(p0.champs);
  const p1 = sansMutation(s2, st => sondeAction(st, { action: 'choisirInversion', optionId: 'test:reverse' }, { lancers: [3] }));
  assert.equal(p1.pretends, true);
});

// --- Format de retour strict ------------------------------------------------------------------------

test('sondeAction I27 : format de retour conserve { champs, apercuInversion, pretends, erreur? }', () => {
  const s = rencontreBase(['psy']);
  const p = sansMutation(s, st => sondeAction(st, { action: 'manifesterPouvoir', params: { id: 'psy', pouvoir: POUVOIR_SMITE } }));
  assert.deepEqual(Object.keys(p).sort(), ['apercuInversion', 'champs', 'pretends']);
  assert.ok(Array.isArray(p.champs));
  for (const c of p.champs) {
    assert.deepEqual(Object.keys(c).sort(), ['cle', 'des', 'libelle', 'type']);
  }
  const pErr = sansMutation(s, st => sondeAction(st, { action: 'actionInconnue' }));
  assert.deepEqual(Object.keys(pErr).sort(), ['apercuInversion', 'champs', 'erreur', 'pretends']);
  assert.match(pErr.erreur, /Action inconnue pour le sondage/);
});
