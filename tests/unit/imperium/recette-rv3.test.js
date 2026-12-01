// Lot RV3 : corrections de règles de la recette v2 (RAPPORT-A V2-2, RAPPORT-B V2-5 à V2-8).
// Un test par point du lot, page du livre citée ; page PDF = page imprimée.
//   RV3-1 : Seuil Warp d'un psyker assermenté = double du bonus de FM (Core p. 115, rappel p. 163)
//   RV3-2 : manifestation teste la spécialisation de la discipline du pouvoir (Core p. 98, 321)
//   RV3-3 : abjuration consommée à la manifestation suivante, pas tout le round (Core p. 163)
//   RV3-4 : « Forger son âme » proposé APRÈS le tirage, pour une mutation tirée (Mutation p. 222,
//           Marque du Chaos IGG p. 50, paire de Mutations subtiles IPG p. 66 — Core p. 220, 224)
//   RV3-5 : état Aveuglé — tests de vue réussis seulement sur 01-05, Désavantage en Mêlée/Esquive (Core p. 356)
//   RV3-6 : rite binaire réservé à l'acteur courant (PL p. 122 : le rite se choisit à son propre tour)
import { test } from 'node:test';
import { strict as assert } from 'node:assert';
import * as P from '../../../imperium/psychique.js';
import * as C from '../../../imperium/corruption.js';
import * as R from '../../../imperium/rencontre.js';
import * as UIC from '../../../imperium/ui-corruption.js';
import { BESTIAIRE_CATALOGUE, POUVOIRS_CATALOGUE } from '../../../imperium/donnees/catalogue.js';
import { reserveDeDepart } from '../../../imperium/donnees-depart.js';
import { ajouterProfil } from '../../../imperium/profils.js';

/** Fournisseur de dés scriptés : un appel par dé, méta relevées ; dé manquant -> RangeError. */
function desScriptes({ d100 = [], lancer = [] } = {}) {
  const jets = [...d100], valeurs = [...lancer], appels = [];
  return {
    appels,
    d100(meta) {
      appels.push(meta);
      const e = jets.shift();
      if (e === undefined) throw new RangeError(`d100 non scripté demandé (${JSON.stringify(meta)})`);
      return typeof e === 'number' ? e : { jet: e.jet };
    },
    lancer(expression, meta) {
      appels.push(meta);
      if (/^[+-]?\d+$/.test(String(expression).trim())) return Number(expression);
      const e = valeurs.shift();
      if (!e) throw new RangeError(`lancer non scripté demandé (${expression})`);
      assert.equal(e[0], expression, 'expression de dé inattendue');
      return e[1];
    },
    restants: () => ({ d100: jets.length, lancer: valeurs.length })
  };
}

/** Applique fn à l'état sans jamais le mutanter : vérifie la pureté à chaque action. */
function pur(s, fn) {
  const snapshot = JSON.stringify(s);
  const r = fn(s);
  assert.equal(JSON.stringify(s), snapshot, 'l’état passé en paramètre ne doit pas être muté');
  return r;
}

const CARAC = { CC: 40, CT: 50, F: 30, E: 40, Ag: 60, Int: 40, Per: 60, FM: 51, Soc: 40 };
const profil = (id, extra = {}) => ({
  id, nom: id, kind: 'PJ', camp: 'pj', taille: 'moyenne', vitesse: 'normale',
  carac: { ...CARAC }, competences: {}, armure: 0, armes: [], resolution: 3, destinMax: 3, source: 'test RV3', ...extra
});

/** Réserve + rencontre + round 1 lancé (initiative distincte -> aucun dé d'initiative). */
function rencontre(profils, entrees) {
  let reserve = reserveDeDepart();
  for (const p of profils) reserve = ajouterProfil(reserve, p);
  let s = R.composerRencontre(reserve, entrees, { zones: [{ id: 'zone-1', nom: 'Zone 1', traits: [] }] });
  return pur(s, st => R.commencerRound(st));
}

const participant = (s, id) => s.participants.find(p => p.id === id);
const dernier = s => s.journal[s.journal.length - 1];
const textesJournal = s => s.journal.map(j => j.texte).join('\n');

// ---------------------------------------------------------------------------
// RV3-1 : Seuil Warp assermenté (Core p. 115 « double your Willpower Bonus », rappel p. 163)
// ---------------------------------------------------------------------------

test('RV3-1 : Seuil Warp d’un psyker assermenté = double du bonus de FM (p. 115, 163)', () => {
  const a = (fm, psyker) => ({ id: 'x', carac: { FM: fm }, psyker });
  assert.equal(P.seuilWarpDe(a(45, { assermente: true, seuilWarpBonus: 2 })), 10); // 2 x BFM 4 + 2, p. 115
  assert.equal(P.seuilWarpDe(a(45, { assermente: true, seuilWarpBonus: 0 })), 8); // 2 x BFM 4, p. 115
  assert.equal(P.seuilWarpDe(a(45, { assermente: false, seuilWarpBonus: 2 })), 6); // BFM 4 + 2, p. 163
  assert.equal(P.seuilWarpDe(a(51, null)), 5); // BFM 5, p. 163
});

test('RV3-1b : catalogue — le Seuil calculé égale la valeur imprimée du livre (pages citées)', () => {
  const seuil = id => P.seuilWarpDe(BESTIAIRE_CATALOGUE.find(p => p.id === id));
  assert.equal(seuil('astropath'), 12); // Core p. 320, FM 60 assermenté
  assert.equal(seuil('primaris-psyker'), 12); // Core p. 321, FM 60 assermenté
  assert.equal(seuil('rogue-psyker'), 5); // Core p. 346, FM 50 NON assermenté
  assert.equal(seuil('sanctioned-psyker'), 10); // Macharian p. 103, FM 50 assermenté
  assert.equal(seuil('imperial-navigator'), 12); // Mechanicus MJ p. 201, FM 60 assermenté
  assert.equal(seuil('le-murmureur'), 6); // Inquisition MJ p. 145, FM 60 NON assermenté
});

// ---------------------------------------------------------------------------
// RV3-2 : compétence de manifestation = spécialisation de la discipline (Core p. 98 ; primaris p. 321)
// ---------------------------------------------------------------------------

test('RV3-2 : manifestation teste la spécialisation de la discipline du pouvoir (p. 98, 321)', () => {
  const base = { id: 'psy', nom: 'Psy', carac: { FM: 60 }, psyker: { assermente: true, seuilWarpBonus: 0, pouvoirs: [] }, chargeWarp: 0, etats: [] };
  const barriere = POUVOIRS_CATALOGUE.find(p => p.id === 'psychic-barrier'); // discipline 'telekinesis', p. 181
  assert.equal(barriere.discipline, 'telekinesis');
  // avec la spécialisation (Télékinésie) 80 (primaris p. 321) -> seuil 80
  let des = desScriptes({ d100: [50] });
  let r = P.manifesterPouvoir({ acteur: { ...base, competences: { 'Maîtrise psychique': 70, 'Maîtrise psychique (Télékinésie)': 80 } }, pouvoir: barriere }, des);
  assert.equal(r.test.seuil, 80);
  assert.equal(des.appels[0].competence, 'Maîtrise psychique (Télékinésie)');
  // sans la spécialisation -> compétence de base (repli sur la compétence parente, p. 92)
  des = desScriptes({ d100: [50] });
  r = P.manifesterPouvoir({ acteur: { ...base, competences: { 'Maîtrise psychique': 70 } }, pouvoir: barriere }, des);
  assert.equal(r.test.seuil, 70);
  // pouvoir mineur : la spécialisation imprimée du pouvoir s'applique (p. 170 : Châtiment ->
  // Télépathie), et non la Maîtrise psychique de base (RV9-A)
  const chatiment = POUVOIRS_CATALOGUE.find(p => p.id === 'chatiment');
  assert.equal(chatiment.discipline, 'mineur');
  assert.equal(chatiment.specialisation, 'telepathie'); // p. 170
  // base 70 + Télépathie 80 -> seuil 80, compétence « Maîtrise psychique (Télépathie) »
  des = desScriptes({ d100: [50] });
  r = P.manifesterPouvoir({ acteur: { ...base, competences: { 'Maîtrise psychique': 70, 'Maîtrise psychique (Télépathie)': 80 } }, pouvoir: chatiment }, des);
  assert.equal(r.test.seuil, 80);
  assert.equal(des.appels[0].competence, 'Maîtrise psychique (Télépathie)');
  // base 70 + Télékinésie 80 (autre spécialisation) -> repli sur la compétence parente : 70
  des = desScriptes({ d100: [50] });
  r = P.manifesterPouvoir({ acteur: { ...base, competences: { 'Maîtrise psychique': 70, 'Maîtrise psychique (Télékinésie)': 80 } }, pouvoir: chatiment }, des);
  assert.equal(r.test.seuil, 70);
  assert.equal(des.appels[0].competence, 'Maîtrise psychique (Télépathie)');
});

// ---------------------------------------------------------------------------
// RV3-3 : abjuration consommée à la manifestation suivante (Core p. 163)
// ---------------------------------------------------------------------------

test('RV3-3 : l’abjuration ne réduit que la manifestation visée — consommée au premier test (p. 163)', () => {
  const psy = profil('psy', {
    carac: { ...CARAC, FM: 50, Ag: 70 }, competences: { 'Maîtrise psychique': 50 },
    psyker: { assermente: false, seuilWarpBonus: 0, pouvoirs: ['chatiment'] }
  });
  const abj = profil('abj', { kind: 'PNJ', camp: 'ennemi', carac: { ...CARAC, Ag: 30 }, competences: { 'Maîtrise psychique': 60 } });
  let s = rencontre([psy, abj], ['psy', 'abj']);
  assert.equal(R.acteurCourant(s).id, 'psy');
  // abjuration : jet 30 vs 60 -> DR +3, rangée pour le round (p. 163)
  s = pur(s, st => R.abjurerSorcier(st, { id: 'abj' }, desScriptes({ d100: [30] })));
  assert.equal(s.abjurationsEnCours.length, 1);
  assert.equal(s.abjurationsEnCours[0].dr, 3);
  const pouvoir = POUVOIRS_CATALOGUE.find(p => p.id === 'chatiment'); // mineur, Warp Rating 2
  // 1re manifestation visée par l'abjuration : DR +1 - 3 = -2 -> échec, abjuration consommée
  let s2 = pur(s, st => R.manifesterPouvoir(st, { id: 'psy', pouvoir, abjurations: [3] }, desScriptes({ d100: [40] })));
  assert.match(textesJournal(s2), /40 -> échec/);
  assert.deepEqual(s2.abjurationsEnCours, [], 'abjuration consommée à la manifestation suivante (p. 163)');
  // 2e manifestation du même round : plus aucune abjuration -> DR +1 -> succès
  const s3 = pur(s2, st => R.manifesterPouvoir(st, { id: 'psy', pouvoir, abjurations: [] }, desScriptes({ d100: [40] })));
  assert.match(textesJournal(s3), /40 -> succès/);
});

// ---------------------------------------------------------------------------
// RV3-4 : « Forger son âme » après le tirage, pour une mutation tirée (Mutation p. 222, Marque IGG p. 50, paire IPG p. 66)
// ---------------------------------------------------------------------------

const acteurSeuil = (extra = {}) => ({
  id: 'ac', nom: 'Acolyte', carac: { FM: 35, E: 40, Int: 30 }, competences: { Discipline: 50 },
  corruption: 12, mutations: [], malignites: [], perilsTech: [], ...extra
});

test('RV3-4a : échec -> dissolution d’abord ; mutation tirée + forgerAme absent -> enAttenteForgerAme (p. 220, 224)', () => {
  const des = desScriptes({ d100: [90, 30], lancer: [['1d10', 4]] });
  const r = C.resoudreTestSeuilCorruption({ acteur: acteurSeuil() }, des);
  assert.equal(r.enAttenteForgerAme, true);
  assert.equal(r.dissolution.type, 'mutation'); // 1d10 = 4 pair -> table Mutations p. 222
  assert.equal(r.dissolution.jetD100, 30);
  assert.equal(r.test.jet, 90);
  assert.equal(r.acteur.corruption, 12); // acteur inchangé tant que le choix n'est pas fait
  assert.deepEqual(r.acteur.mutations, []);
  assert.equal(r.acteurApres.corruption, 9); // perte de BFM 3 d'abord (p. 224)
  assert.deepEqual(r.acteurApres.mutations, ['bouche-supplementaire']); // 1d100 = 30, p. 222
  assert.equal(des.restants().d100, 0); // le 1d100 de table a bien été consommé avant la proposition
});

test('RV3-4b : forgerAme: true + mutation -> refusée (p. 220) : aucune perte, dissolution quand même tirée', () => {
  const des = desScriptes({ d100: [90, 30], lancer: [['1d10', 4]] });
  const r = C.resoudreTestSeuilCorruption({ acteur: acteurSeuil(), forgerAme: true }, des);
  assert.equal(r.forgerAme, true);
  assert.equal(r.enAttenteForgerAme, undefined);
  assert.equal(r.perteCorruption, 0); // p. 220 : on ne mutate pas, donc on ne perd aucune Corruption
  assert.equal(r.acteur.corruption, 12);
  assert.deepEqual(r.acteur.mutations, []);
  assert.equal(r.dissolution.type, 'mutation'); // le choix se fait APRÈS le tirage (p. 220)
  assert.equal(des.restants().d100, 0);
});

test('RV3-4c : forgerAme: true + MALIGNITÉ (1d10 impair) -> jamais proposée (p. 220 : une mutation seulement)', () => {
  const des = desScriptes({ d100: [90, 30], lancer: [['1d10', 3]] });
  const r = C.resoudreTestSeuilCorruption({ acteur: acteurSeuil(), forgerAme: true }, des);
  assert.equal(r.forgerAme, false);
  assert.equal(r.enAttenteForgerAme, undefined);
  assert.equal(r.dissolution.type, 'malignite'); // p. 224 : impair -> table Malignités p. 223
  assert.equal(r.acteur.corruption, 9);
  assert.equal(r.acteur.malignites.length, 1);
});

test('RV3-4d : marque du Chaos (option IGG p. 50) -> proposée aussi (p. 220 : c’est une mutation tirée, 1d10 pair)', () => {
  const des = desScriptes({ d100: [90, 30], lancer: [['1d10', 4]] });
  const r = C.resoudreTestSeuilCorruption({ acteur: acteurSeuil(), utiliserMarquesChaos: true, options: { marquesPhysiquesChaos: true } }, des);
  assert.equal(r.dissolution.type, 'marque-chaos');
  assert.equal(r.enAttenteForgerAme, true); // p. 220 + IGG p. 49-50 : la Marque se substitue à la Mutation -> choix proposé
  assert.equal(r.acteur.corruption, 12); // acteur inchangé tant que le choix n'est pas fait
  assert.deepEqual(r.acteurApres.marquesChaos, ['sabots-fendus']); // 1d100 = 30, IGG p. 50
});

test('RV3-4e : rencontre — proposition après le tirage, résolue par choisirForgerAme (1 Destin brûlé, p. 220)', () => {
  const psy = profil('psy', {
    carac: { ...CARAC, FM: 50, Ag: 70 }, competences: { Discipline: 40 },
    suivi: { corruption: 12, destin: 3, destinBrule: 0 }
  });
  let s = rencontre([psy], ['psy']);
  // échec (90 vs 40) -> dissolution : 1d10 = 4 pair -> mutation, 1d100 = 30 -> Bouche supplémentaire (p. 222)
  const des = () => desScriptes({ d100: [90, 30], lancer: [['1d10', 4]] });
  let s2 = pur(s, st => R.testerSeuilCorruption(st, { id: 'psy' }, des()));
  assert.equal(s2.enAttente?.type, 'forger-ame'); // choix proposé APRÈS le tirage (p. 220)
  assert.equal(s2.enAttente.dissolution.type, 'mutation');
  assert.equal(participant(s2, 'psy').corruption, 12); // rien appliqué tant que le choix n'est pas fait
  // refus : Forger son âme, 1 point de Destin brûlé (p. 220)
  let s3 = pur(s2, st => R.choisirForgerAme(st, { forger: true }));
  assert.equal(s3.enAttente, null);
  assert.equal(participant(s3, 'psy').destinBrule, 1);
  assert.equal(participant(s3, 'psy').destin, 2);
  assert.equal(participant(s3, 'psy').corruption, 12); // aucune perte de Corruption (p. 220)
  assert.deepEqual(participant(s3, 'psy').mutations, []);
  assert.match(textesJournal(s3), /Forger son âme/);
  assert.match(textesJournal(s3), /p\. 220/);
  // acceptation : la mutation tirée est appliquée (p. 224)
  const s2b = pur(s, st => R.testerSeuilCorruption(st, { id: 'psy' }, des()));
  const s3b = pur(s2b, st => R.choisirForgerAme(st, { forger: false }));
  assert.equal(s3b.enAttente, null);
  assert.equal(participant(s3b, 'psy').corruption, 7); // perte de BFM 5 (p. 224)
  assert.deepEqual(participant(s3b, 'psy').mutations, ['bouche-supplementaire']);
  assert.equal(participant(s3b, 'psy').destinBrule, 0); // aucun Destin brûlé
  // plus aucun Destin à brûler -> la dissolution est appliquée directement, sans proposition
  const psy2 = profil('psy2', {
    carac: { ...CARAC, FM: 50, Ag: 70 }, competences: { Discipline: 40 },
    suivi: { corruption: 12, destin: 0, destinBrule: 3 }
  });
  const sB = rencontre([psy2], ['psy2']);
  const sB2 = pur(sB, st => R.testerSeuilCorruption(st, { id: 'psy2' }, des()));
  assert.equal(sB2.enAttente, null);
  assert.equal(participant(sB2, 'psy2').corruption, 7);
  assert.deepEqual(participant(sB2, 'psy2').mutations, ['bouche-supplementaire']);
});

test('RV3-4f : interface — plus de case « Forger son âme » avant le jet, bloc .forger-ame après le tirage (p. 220)', () => {
  const psy = profil('psy', {
    carac: { ...CARAC, FM: 50, Ag: 70 }, competences: { Discipline: 40 },
    suivi: { corruption: 12, destin: 3, destinBrule: 0 }
  });
  const s = rencontre([psy], ['psy']);
  const html = UIC.rendrePanneauCorruption(s, {});
  assert.doesNotMatch(html, /seuil-forgerame/); // la case avant le jet est retirée
  assert.equal('forgerAme' in UIC.REQUETES_ZONES['test-seuil']({ id: 'psy' }).params, false);
  assert.equal(UIC.rendreForgerAme(s, {}), ''); // rien tant qu'aucune attente
  const des = desScriptes({ d100: [90, 30], lancer: [['1d10', 4]] });
  const s2 = pur(s, st => R.testerSeuilCorruption(st, { id: 'psy' }, des));
  const bloc = UIC.rendreForgerAme(s2, {});
  assert.match(bloc, /class="forger-ame"/);
  assert.match(bloc, /data-forger-ame="true"/);
  assert.match(bloc, /data-forger-ame="false"/);
  assert.match(bloc, /Bouche supplémentaire/); // la mutation tirée est nommée
  assert.match(bloc, /p\. 220/);
});

// ---------------------------------------------------------------------------
// RV3-5 : état Aveuglé (Core p. 356 : tests de vue réussis seulement sur 01-05 ;
//         Désavantage en Mêlée et Réflexes (Esquive))
// ---------------------------------------------------------------------------

function rencontreAveugle() {
  const tireur = profil('tireur', {
    carac: { ...CARAC, Ag: 70, E: 40 },
    competences: { 'Tir (Pistolet)': 80, Mêlée: 60, 'Vigilance (Vue)': 70, 'Réflexes (Esquive)': 50 },
    armes: ['pistolet-laser', 'epee']
  });
  const cible = profil('cible', { kind: 'PNJ', camp: 'ennemi', carac: { ...CARAC, Ag: 30, E: 60, F: 40 } });
  let s = rencontre([tireur, cible], ['tireur', 'cible']);
  return pur(s, st => R.appliquerEtat(st, { id: 'tireur', etat: 'aveugle' })); // p. 356, sans dé
}

test('RV3-5a : Aveuglé — un tir ne réussit que sur 01-05 (p. 356)', () => {
  const s = rencontreAveugle();
  assert.ok(participant(s, 'tireur').etats.some(e => e.id === 'aveugle'));
  // jet 25 (> 05) -> échec, aucune touche
  const s2 = pur(s, st => R.attaquerDistance(st, { id: 'tireur', cibleId: 'cible', armeId: 'pistolet-laser', modeDefense: 'aucune' }, desScriptes({ d100: [25] })));
  assert.match(textesJournal(s2), /25 : échec/);
  assert.match(textesJournal(s2), /rate/);
  assert.equal(participant(s2, 'cible').blessures, 0);
  // jet 03 (01-05) -> succès, touche (p. 356)
  const s3 = pur(s, st => R.attaquerDistance(st, { id: 'tireur', cibleId: 'cible', armeId: 'pistolet-laser', modeDefense: 'aucune' }, desScriptes({ d100: [3] })));
  assert.match(textesJournal(s3), /3 : succès/);
  assert.ok(participant(s3, 'cible').blessures > 0);
});

test('RV3-5b : Aveuglé — Désavantage aux tests de Mêlée et Réflexes (Esquive), vue sur 01-05 (p. 356)', () => {
  const s = rencontreAveugle();
  // test libre de Mêlée : Désavantage -> inversion imposée (28 -> 82), échec
  const s2 = pur(s, st => R.testLibre(st, { id: 'tireur', competence: 'Mêlée (Une main)', caracFallback: 'CC' }, desScriptes({ d100: [28] })));
  assert.equal(s2.dernierTest.ap.avantage.net, -1); // p. 356 : Désavantage
  assert.equal(s2.dernierTest.ap.jet, 82); // inversion imposée (p. 189)
  assert.equal(s2.dernierTest.ap.reussi, false);
  // test de vue : 25 -> échec, 04 -> succès (01-05 seulement, p. 356)
  const s3 = pur(s, st => R.testLibre(st, { id: 'tireur', competence: 'Vigilance (Vue)' }, desScriptes({ d100: [25] })));
  assert.equal(s3.dernierTest.ap.reussi, false);
  const s4 = pur(s, st => R.testLibre(st, { id: 'tireur', competence: 'Vigilance (Vue)' }, desScriptes({ d100: [4] })));
  assert.equal(s4.dernierTest.ap.reussi, true);
  // attaque de mêlée : le jet de l'aveuglé est inversé (28 -> 82) au journal.
  // RV3 : p. 356 (Désavantage en Mêlée) avec opposition ; en « aucune », l'Avantage « non opposé »
  // (p. 211) annule le Désavantage Aveuglé une pour une (p. 189) -> pas d'inversion
  const s5 = pur(s, st => R.attaquerMelee(st, { id: 'tireur', cibleId: 'cible', armeId: 'epee', modeDefense: 'opposition' }, desScriptes({ d100: [28, 50] })));
  assert.match(textesJournal(s5), /82 : échec/);
});

// ---------------------------------------------------------------------------
// RV3-6 : rite binaire réservé à l'acteur courant (PL p. 122 : le rite se choisit à son propre tour)
// ---------------------------------------------------------------------------

test('RV3-6 : la liste « Exécutant » du rite binaire ne propose que l’acteur courant (PL p. 122)', () => {
  const pj1 = profil('pj1', { carac: { ...CARAC, Ag: 70 } });
  const pj2 = profil('pj2', { carac: { ...CARAC, Ag: 30 } });
  const s = rencontre([pj1, pj2], ['pj1', 'pj2']);
  assert.equal(R.acteurCourant(s).id, 'pj1');
  const html = UIC.rendrePanneauCorruption(s, {});
  const bloc = html.match(/<select id="rite-id">([\s\S]*?)<\/select>/)[1];
  const valeurs = [...bloc.matchAll(/<option value="([^"]*)"/g)].map(m => m[1]);
  assert.deepEqual(valeurs, ['pj1']); // PL p. 122 : pas d'exécutant hors de son tour
  // le moteur continue de refuser tout autre exécutant que l'acteur courant
  const r = pur(s, st => R.executerRiteBinaire(st, { id: 'pj2' }, desScriptes({ d100: [50] })));
  assert.match(dernier(r).texte, /acteur courant/);
});

// Contre-vérification de RV3 (VERIF-RV3, écarts 1 et 2) : l'échec forcé par Aveuglé garde au mieux un DR -0
// (p. 188, 356), sinon un DR positif fait encore gagner un test opposé (p. 190) ou toucher en tir en mêlée (p. 314).
function desAveugle(d100) {
  const j = [...d100];
  return { d100() { const e = j.shift(); if (e === undefined) throw new RangeError('d100'); return e; }, lancer(x) { return /^\d+$/.test(x) ? Number(x) : 1; } };
}
const CARAC_AV = { CC: 40, CT: 50, F: 30, E: 40, Ag: 60, Int: 40, Per: 60, FM: 51, Soc: 40 };
const profilAv = (id, extra = {}) => ({ id, nom: id, kind: 'PJ', camp: 'pj', taille: 'moyenne', vitesse: 'normale', carac: { ...CARAC_AV },
  competences: {}, armure: 0, armes: [], resolution: 3, destinMax: 3, source: 'test', ...extra });

test('RV3-5c : Aveuglé + option Tir en mêlée — un jet de 30 sur Tir 80 ne touche pas (p. 314, 356)', () => {
  let reserve = reserveDeDepart();
  reserve = ajouterProfil(reserve, profilAv('tireur', { carac: { ...CARAC_AV, Ag: 70 }, competences: { 'Tir (Pistolet)': 80 }, armes: ['pistolet-laser'] }));
  reserve = ajouterProfil(reserve, profilAv('cible', { kind: 'PNJ', camp: 'ennemi', carac: { ...CARAC_AV, Ag: 30, E: 60 } }));
  reserve = ajouterProfil(reserve, profilAv('allie', { carac: { ...CARAC_AV, Ag: 20 } }));
  let s = R.composerRencontre(reserve, ['tireur', 'cible', 'allie'], { zones: [{ id: 'zone-1', nom: 'Zone 1', traits: [] }] });
  s = R.commencerRound(s);
  s = R.appliquerEtat(s, { id: 'tireur', etat: 'aveugle' });
  s = { ...s, options: { ...(s.options ?? {}), tirEnMelee: true } };
  s = R.engager(s, 'allie', 'cible');
  const r = R.attaquerDistance(s, { id: 'tireur', cibleId: 'cible', armeId: 'pistolet-laser', modeDefense: 'aucune' }, desAveugle([30, 50, 50, 50]));
  assert.equal(r.participants.find(p => p.id === 'cible').blessures, 0, 'la cible n’est pas touchée');
  assert.notEqual(r.enAttente?.type, 'tir-en-melee', 'pas de balle perdue : le tir est raté, pas dévié');
  assert.doesNotMatch(r.journal.slice(-4).map(j => j.texte).join('\n'), /échec DR \+[1-9]/, 'aucun échec affiché avec un DR positif');
});

test('RV3-5d : Aveuglé — une Vigilance (Vue) forcée en échec perd le test opposé contre une réussite (p. 190, 356)', () => {
  let reserve = reserveDeDepart();
  reserve = ajouterProfil(reserve, profilAv('guetteur', { carac: { ...CARAC_AV, Ag: 70 }, competences: { 'Vigilance (Vue)': 80 } }));
  reserve = ajouterProfil(reserve, profilAv('rodeur', { kind: 'PNJ', camp: 'ennemi', carac: { ...CARAC_AV, Ag: 30 }, competences: { 'Discrétion': 50 } }));
  let s = R.composerRencontre(reserve, ['guetteur', 'rodeur'], { zones: [{ id: 'zone-1', nom: 'Zone 1', traits: [] }] });
  s = R.commencerRound(s);
  s = R.appliquerEtat(s, { id: 'guetteur', etat: 'aveugle' });
  const r = R.testOppose(s, { idA: 'guetteur', competenceA: 'Vigilance (Vue)', caracFallbackA: 'Per', idB: 'rodeur', competenceB: 'Discrétion', caracFallbackB: 'Ag' }, desAveugle([30, 30]));
  const texte = r.journal.slice(-3).map(j => j.texte).join('\n');
  assert.doesNotMatch(texte, /guetteur (gagne|l’emporte|l'emporte)/i, texte);
  assert.match(texte, /rodeur/);
  assert.doesNotMatch(texte, /échec DR \+[1-9]/, 'aucun échec affiché avec un DR positif');
});
