// Lot RV9 : deux points restés ouverts après la 4.3.0.
//   RV9-A : spécialisation des 26 pouvoirs mineurs — chaque pouvoir mineur se termine par
//     « la spécialisation de <discipline> s'applique au test de Manifestation » (Livre de base
//     p. 166-171, 21 pouvoirs ; Inquisition Joueur p. 68-69, 5 pouvoirs) ; la manifestation se
//     teste alors à « Maîtrise psychique (<Discipline>) », priorité : competence explicite >
//     specialisation > discipline (repli compétence parente puis caractéristique, p. 92).
//   RV9-B : « Forger son âme » (brûler 1 Destin, p. 220) vaut aussi pour une Marque du Chaos
//     tirée à la place d'une Mutation (option IGG p. 49-50, 1d10 pair) et pour la paire de
//     Mutations subtiles (talent IPG p. 66 : on tire les deux, la paire est indivisible) ;
//     jamais pour une Malignité (1d10 impair), un Péril de la Technologie ou un Réceptacle
//     souillé. Refus = acteur inchangé, aucune perte de Corruption (p. 220).
// Page PDF = page imprimée, citée dans chaque assertion.
import { test } from 'node:test';
import { strict as assert } from 'node:assert';
import * as P from '../../../imperium/psychique.js';
import * as C from '../../../imperium/corruption.js';
import * as R from '../../../imperium/rencontre.js';
import * as UIC from '../../../imperium/ui-corruption.js';
import { POUVOIRS_CATALOGUE } from '../../../imperium/donnees/catalogue.js';
import { POUVOIRS_CORE_1 } from '../../../imperium/donnees/pouvoirs-core-1.js';
import { POUVOIRS_CORE_2 } from '../../../imperium/donnees/pouvoirs-core-2.js';
import { POUVOIRS_INQUISITION } from '../../../imperium/donnees/pouvoirs-inquisition.js';
import { reserveDeDepart } from '../../../imperium/donnees-depart.js';
import { ajouterProfil } from '../../../imperium/profils.js';
import { rendreBibliotheque } from '../../../imperium/ui-bibliotheque.js';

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
  carac: { ...CARAC }, competences: {}, armure: 0, armes: [], resolution: 3, destinMax: 3, source: 'test RV9', ...extra
});

/** Réserve + rencontre + round 1 lancé (initiative distincte -> aucun dé d'initiative). */
function rencontre(profils, entrees) {
  let reserve = reserveDeDepart();
  for (const p of profils) reserve = ajouterProfil(reserve, p);
  let s = R.composerRencontre(reserve, entrees, { zones: [{ id: 'zone-1', nom: 'Zone 1', traits: [] }] });
  return pur(s, st => R.commencerRound(st));
}

const participant = (s, id) => s.participants.find(p => p.id === id);
const textesJournal = s => s.journal.map(j => j.texte).join('\n');

// ---------------------------------------------------------------------------
// RV9-A1 : les 26 pouvoirs mineurs ont la spécialisation imprimée dans le livre
// ---------------------------------------------------------------------------

/** Relevé page par page (extraction raw) : id -> [spécialisation, page imprimée]. */
const SPEC_MINEURS = [
  // Livre de base p. 166-171 (21 pouvoirs mineurs)
  ['convocation-de-la-vermine', 'telepathie', 167],
  ['combustion', 'pyromancie', 167],
  ['presence-angoissante', 'telepathie', 167],
  ['douleur-emoussee', 'biomancie', 167],
  ['levitation', 'telekinesis', 167],
  ['ignition', 'pyromancie', 168],
  ['mauvais-presage', 'divination', 168],
  ['malefice', 'divination', 168],
  ['chance', 'divination', 168],
  ['accalmie', 'biomancie', 168],
  ['nova', 'pyromancie', 169],
  ['sens-preternaturels', 'biomancie', 169],
  ['scrutation-psychique', 'divination', 169],
  ['statique-psychique', 'telepathie', 169],
  ['regard-brulant', 'pyromancie', 169],
  ['sceller-les-plaies', 'biomancie', 170],
  ['brulure', 'pyromancie', 170],
  ['chatiment', 'telepathie', 170],
  ['vision-des-ames', 'divination', 170],
  ['spasme', 'biomancie', 171],
  ['mains-spectrales', 'telekinesis', 171],
  // Inquisition Joueur p. 68-69 (5 pouvoirs mineurs)
  ['manipulation-auditive', 'biomancie', 68],
  ['graine-de-code', 'telepathie', 69],
  ['eclair-de-force', 'telekinesis', 69],
  ['directive-d-immolation', 'pyromancie', 69],
  ['marque', 'divination', 69]
];

test('RV9-A1 : les 26 pouvoirs mineurs ont la spécialisation du livre, avec sa page (p. 166-171, 68-69)', () => {
  assert.equal(SPEC_MINEURS.length, 26);
  const parId = new Map(POUVOIRS_CATALOGUE.map(p => [p.id, p]));
  for (const [id, spec, page] of SPEC_MINEURS) {
    const p = parId.get(id);
    assert.ok(p, `pouvoir mineur absent du catalogue : ${id}`);
    assert.equal(p.discipline, 'mineur', `${id} : discipline mineur attendue`);
    assert.equal(p.specialisation, spec, `${id} : spécialisation ${spec} imprimée p. ${page}`);
  }
  // 21 dans le Core tranche 1, 5 dans l’Inquisition Joueur
  assert.equal(POUVOIRS_CORE_1.filter(p => p.discipline === 'mineur').length, 21);
  assert.equal(POUVOIRS_INQUISITION.filter(p => p.discipline === 'mineur').length, 5);
  assert.equal(POUVOIRS_CATALOGUE.filter(p => p.discipline === 'mineur' && p.specialisation).length, 26);
});

test('RV9-A2 : aucun pouvoir des cinq disciplines ne reçoit le champ specialisation', () => {
  for (const p of [...POUVOIRS_CORE_1, ...POUVOIRS_CORE_2, ...POUVOIRS_INQUISITION]) {
    if (p.discipline !== 'mineur') assert.ok(!('specialisation' in p), `${p.id} : pas de champ specialisation hors pouvoirs mineurs`);
  }
});

// ---------------------------------------------------------------------------
// RV9-A3 : manifestation d’un pouvoir mineur = Maîtrise psychique (<Spécialisation>)
// ---------------------------------------------------------------------------

test('RV9-A3 : manifesterPouvoir lit specialisation avant discipline (repli p. 92), competence explicite prioritaire', () => {
  const base = { id: 'psy', nom: 'Psy', carac: { FM: 60 }, psyker: { assermente: true, seuilWarpBonus: 0, pouvoirs: [] }, chargeWarp: 0, etats: [] };
  const chatiment = POUVOIRS_CATALOGUE.find(p => p.id === 'chatiment'); // mineur, spécialisation télépathie p. 170
  assert.equal(chatiment.specialisation, 'telepathie');
  // base 70 + Télépathie 80 -> seuil 80, compétence « Maîtrise psychique (Télépathie) »
  let des = desScriptes({ d100: [50] });
  let r = P.manifesterPouvoir({ acteur: { ...base, competences: { 'Maîtrise psychique': 70, 'Maîtrise psychique (Télépathie)': 80 } }, pouvoir: chatiment }, des);
  assert.equal(r.test.seuil, 80);
  assert.equal(des.appels[0].competence, 'Maîtrise psychique (Télépathie)');
  // seulement la base 70 -> repli sur la compétence parente -> 70
  des = desScriptes({ d100: [50] });
  r = P.manifesterPouvoir({ acteur: { ...base, competences: { 'Maîtrise psychique': 70 } }, pouvoir: chatiment }, des);
  assert.equal(r.test.seuil, 70);
  assert.equal(des.appels[0].competence, 'Maîtrise psychique (Télépathie)');
  // base 70 + Télékinésie 80 (autre spécialisation) -> la spécialisation du pouvoir prime : 70
  des = desScriptes({ d100: [50] });
  r = P.manifesterPouvoir({ acteur: { ...base, competences: { 'Maîtrise psychique': 70, 'Maîtrise psychique (Télékinésie)': 80 } }, pouvoir: chatiment }, des);
  assert.equal(r.test.seuil, 70);
  // pouvoir IPG (Éclair de force, Télékinésie p. 69) : base 70 + Télékinésie 80 -> 80
  const eclair = POUVOIRS_CATALOGUE.find(p => p.id === 'eclair-de-force');
  assert.equal(eclair.specialisation, 'telekinesis');
  des = desScriptes({ d100: [50] });
  r = P.manifesterPouvoir({ acteur: { ...base, competences: { 'Maîtrise psychique': 70, 'Maîtrise psychique (Télékinésie)': 80 } }, pouvoir: eclair }, des);
  assert.equal(r.test.seuil, 80);
  assert.equal(des.appels[0].competence, 'Maîtrise psychique (Télékinésie)');
  des = desScriptes({ d100: [50] });
  r = P.manifesterPouvoir({ acteur: { ...base, competences: { 'Maîtrise psychique': 70 } }, pouvoir: eclair }, des);
  assert.equal(r.test.seuil, 70);
  // compétence explicite du pouvoir : garde la priorité sur specialisation
  des = desScriptes({ d100: [50] });
  r = P.manifesterPouvoir({
    acteur: { ...base, competences: { 'Discipline': 55, 'Maîtrise psychique': 70, 'Maîtrise psychique (Télépathie)': 80 } },
    pouvoir: { ...chatiment, competence: 'Discipline' }
  }, des);
  assert.equal(r.test.seuil, 55);
  assert.equal(des.appels[0].competence, 'Discipline');
  // pouvoir de discipline inchangé : spécialisation de la discipline (p. 98), pas le champ specialisation
  const barriere = POUVOIRS_CATALOGUE.find(p => p.id === 'psychic-barrier');
  assert.equal(barriere.discipline, 'telekinesis');
  assert.ok(!('specialisation' in barriere));
  des = desScriptes({ d100: [50] });
  r = P.manifesterPouvoir({ acteur: { ...base, competences: { 'Maîtrise psychique': 70, 'Maîtrise psychique (Télékinésie)': 80 } }, pouvoir: barriere }, des);
  assert.equal(r.test.seuil, 80);
  assert.equal(des.appels[0].competence, 'Maîtrise psychique (Télékinésie)');
});

// ---------------------------------------------------------------------------
// RV9-A4 : Bibliothèque — « Spécialisation <Discipline> (test de Manifestation) » à côté de « Discipline Mineur »
// ---------------------------------------------------------------------------

test('RV9-A4 : onglet Pouvoirs — la spécialisation des 26 pouvoirs mineurs est affichée (test de Manifestation)', () => {
  const etat = { reserve: reserveDeDepart(), rencontre: null, campagne: null };
  const html = rendreBibliotheque(etat, { biblio: { onglet: 'pouvoirs' } });
  assert.ok(html.includes('Discipline Mineur'), '« Discipline Mineur » affiché');
  assert.ok(html.includes('Spécialisation Télépathie (test de Manifestation)'), 'Châtiment p. 170 : spécialisation Télépathie');
  assert.ok(html.includes('Spécialisation Télékinésie (test de Manifestation)'), 'Lévitation p. 167 / Éclair de force p. 69');
  assert.ok(html.includes('Spécialisation Pyromancie (test de Manifestation)'), 'Combustion p. 167');
  assert.ok(html.includes('Spécialisation Biomancie (test de Manifestation)'), 'Douleur émoussée p. 167');
  assert.ok(html.includes('Spécialisation Divination (test de Manifestation)'), 'Maléfice p. 168');
  assert.equal((html.match(/Spécialisation [A-ZÉÈÊÀÎ][a-zéèê postaleé]* \(test de Manifestation\)/g) ?? []).length, 26,
    'exactement 26 lignes « Spécialisation … (test de Manifestation) » (un par pouvoir mineur)');
});

// ---------------------------------------------------------------------------
// RV9-B : « Forger son âme » (p. 220) pour Marque du Chaos (IGG p. 50) et Mutations subtiles (IPG p. 66)
// ---------------------------------------------------------------------------

const acteurSeuil = (extra = {}) => ({
  id: 'ac', nom: 'Acolyte', carac: { FM: 35, E: 40, Int: 30 }, competences: { Discipline: 50 },
  corruption: 12, mutations: [], malignites: [], marquesChaos: [], perilsTech: [], ...extra
});

test('RV9-B1 : Marque du Chaos (option IGG p. 50, 1d10 pair) — forgerAme absent -> attente, acteur inchangé, acteurApres porte la marque', () => {
  const des = desScriptes({ d100: [90, 30], lancer: [['1d10', 4]] }); // 1d10 = 4 pair -> table des Marques p. 50 ; 30 -> sabots-fendus
  const r = C.resoudreTestSeuilCorruption(
    { acteur: acteurSeuil(), utiliserMarquesChaos: true, options: { marquesPhysiquesChaos: true } },
    des
  );
  assert.equal(r.dissolution.type, 'marque-chaos');
  assert.equal(r.dissolution.entree.id, 'sabots-fendus'); // 26-30, IGG p. 50
  assert.equal(r.dissolution.page, 50);
  assert.equal(r.enAttenteForgerAme, true, 'p. 220 : la marque est une mutation tirée -> choix proposé après le tirage (IGG p. 50)');
  assert.equal(r.acteur.corruption, 12, 'acteur inchangé tant que le choix n’est pas fait');
  assert.deepEqual(r.acteur.marquesChaos, []);
  assert.deepEqual(r.acteurApres.marquesChaos, ['sabots-fendus']);
  assert.equal(r.acteurApres.corruption, 9); // perte de BFM 3 (p. 224)
  assert.equal(des.restants().d100, 0);
});

test('RV9-B2 : Marque du Chaos — forgerAme: true -> refusée (acteur inchangé, perteCorruption 0, dissolution quand même tirée)', () => {
  const des = desScriptes({ d100: [90, 30], lancer: [['1d10', 4]] });
  const r = C.resoudreTestSeuilCorruption(
    { acteur: acteurSeuil(), forgerAme: true, utiliserMarquesChaos: true, options: { marquesPhysiquesChaos: true } },
    des
  );
  assert.equal(r.forgerAme, true);
  assert.equal(r.enAttenteForgerAme, undefined);
  assert.equal(r.perteCorruption, 0); // p. 220 : on ne mute pas, aucune perte de Corruption
  assert.equal(r.acteur.corruption, 12);
  assert.deepEqual(r.acteur.marquesChaos, []);
  assert.equal(r.dissolution.type, 'marque-chaos'); // le choix se fait APRÈS le tirage (p. 220)
  assert.equal(des.restants().d100, 0);
});

test('RV9-B3 : Marque du Chaos — forgerAme: false -> la marque est appliquée (perte de BFM, p. 224)', () => {
  const des = desScriptes({ d100: [90, 30], lancer: [['1d10', 4]] });
  const r = C.resoudreTestSeuilCorruption(
    { acteur: acteurSeuil(), forgerAme: false, utiliserMarquesChaos: true, options: { marquesPhysiquesChaos: true } },
    des
  );
  assert.equal(r.enAttenteForgerAme, undefined);
  assert.equal(r.forgerAme, false);
  assert.deepEqual(r.acteur.marquesChaos, ['sabots-fendus']);
  assert.equal(r.acteur.corruption, 9); // 12 - BFM 3 (p. 224)
  assert.equal(r.perteCorruption, 3);
});

test('RV9-B4 : Mutations subtiles (IPG p. 66) — paire indivisible : attente, refus de la paire entière ou application des deux', () => {
  const des = () => desScriptes({ d100: [90, 65, 65] }); // deux 1d100 : 65 -> brute-boursouflee (positive) + fascination-morbide (négative)
  // forgerAme absent -> attente, acteur inchangé
  let r = C.resoudreTestSeuilCorruption({ acteur: acteurSeuil(), utiliserMutationsSubtiles: true }, des());
  assert.equal(r.dissolution.type, 'mutations-subtiles');
  assert.equal(r.enAttenteForgerAme, true, 'p. 220 + IPG p. 66 : la paire est une mutation tirée -> choix proposé');
  assert.deepEqual(r.acteur.mutations, []);
  assert.deepEqual(r.acteur.malignites, []);
  assert.equal(r.acteur.corruption, 12);
  assert.deepEqual(r.acteurApres.mutations, ['brute-boursouflee']);
  assert.deepEqual(r.acteurApres.malignites, ['fascination-morbide']);
  assert.equal(r.acteurApres.corruption, 9);
  // forgerAme: true -> la paire ENTIÈRE est refusée (p. 66 : « il faut tirer les deux » ; p. 220 : on ne mute pas)
  r = C.resoudreTestSeuilCorruption({ acteur: acteurSeuil(), forgerAme: true, utiliserMutationsSubtiles: true }, des());
  assert.equal(r.forgerAme, true);
  assert.equal(r.enAttenteForgerAme, undefined);
  assert.equal(r.perteCorruption, 0);
  assert.deepEqual(r.acteur, acteurSeuil(), 'acteur strictement inchangé : ni la positive ni la négative (p. 220, 66)');
  assert.equal(r.dissolution.type, 'mutations-subtiles'); // la paire reste tirée et rapportée (p. 220)
  // forgerAme: false -> les deux sont appliquées
  r = C.resoudreTestSeuilCorruption({ acteur: acteurSeuil(), forgerAme: false, utiliserMutationsSubtiles: true }, des());
  assert.equal(r.enAttenteForgerAme, undefined);
  assert.deepEqual(r.acteur.mutations, ['brute-boursouflee']);
  assert.deepEqual(r.acteur.malignites, ['fascination-morbide']);
  assert.equal(r.acteur.corruption, 9);
});

test('RV9-B5 : Malignité (1d10 impair, p. 223) et Péril de la Technologie (PL p. 128) — jamais proposés', () => {
  // Malignité, forgerAme absent : appliquée directement, aucune attente (p. 220 ne vise qu’une mutation tirée)
  let r = C.resoudreTestSeuilCorruption({ acteur: acteurSeuil() }, desScriptes({ d100: [90, 30], lancer: [['1d10', 3]] }));
  assert.equal(r.dissolution.type, 'malignite');
  assert.equal(r.enAttenteForgerAme, undefined);
  assert.equal(r.acteur.malignites.length, 1);
  // Malignité, forgerAme: true : toujours pas de refus (p. 220)
  r = C.resoudreTestSeuilCorruption({ acteur: acteurSeuil(), forgerAme: true }, desScriptes({ d100: [90, 30], lancer: [['1d10', 3]] }));
  assert.equal(r.forgerAme, false);
  assert.equal(r.enAttenteForgerAme, undefined);
  assert.equal(r.acteur.malignites.length, 1);
  // Péril de la Technologie, forgerAme absent puis true : jamais proposé (PL p. 127-128)
  r = C.resoudreTestSeuilCorruption({ acteur: acteurSeuil(), origine: 'technologique' }, desScriptes({ d100: [90, 96] }));
  assert.equal(r.dissolution.type, 'peril-tech');
  assert.equal(r.enAttenteForgerAme, undefined);
  assert.deepEqual(r.acteur.perilsTech, ['esprit-de-fer']); // 96-00, PL p. 128
  r = C.resoudreTestSeuilCorruption({ acteur: acteurSeuil(), origine: 'technologique', forgerAme: true }, desScriptes({ d100: [90, 96] }));
  assert.equal(r.forgerAme, false);
  assert.equal(r.enAttenteForgerAme, undefined);
  assert.deepEqual(r.acteur.perilsTech, ['esprit-de-fer']);
});

test('RV9-B6 : nomDissolution — nom français lisible d’une dissolution (mutation, marque, paire subtile)', () => {
  assert.equal(C.nomDissolution(null), null);
  // Mutation p. 222
  let r = C.resoudreTestSeuilCorruption({ acteur: acteurSeuil(), forgerAme: false }, desScriptes({ d100: [90, 30], lancer: [['1d10', 4]] }));
  assert.equal(r.dissolution.type, 'mutation');
  assert.equal(C.nomDissolution(r.dissolution), 'Bouche supplémentaire'); // 26-30, p. 222
  // Marque du Chaos IGG p. 50
  r = C.resoudreTestSeuilCorruption(
    { acteur: acteurSeuil(), forgerAme: false, utiliserMarquesChaos: true, options: { marquesPhysiquesChaos: true } },
    desScriptes({ d100: [90, 30], lancer: [['1d10', 4]] })
  );
  assert.equal(C.nomDissolution(r.dissolution), 'Sabots fendus'); // 26-30, IGG p. 50
  // Mutations subtiles IPG p. 66 : « <positive> et <négative> », ids résolus dans les tables p. 222-223
  r = C.resoudreTestSeuilCorruption({ acteur: acteurSeuil(), forgerAme: false, utiliserMutationsSubtiles: true }, desScriptes({ d100: [90, 65, 65] }));
  assert.equal(C.nomDissolution(r.dissolution), 'Brute boursouflée et Fascination morbide');
  // Péril de la Technologie PL p. 128
  r = C.resoudreTestSeuilCorruption({ acteur: acteurSeuil(), origine: 'technologique', forgerAme: false }, desScriptes({ d100: [90, 96] }));
  assert.equal(C.nomDissolution(r.dissolution), 'Esprit de fer');
});

// ---------------------------------------------------------------------------
// RV9-C : rencontre — testerSeuilCorruption / choisirForgerAme avec nomDissolution et les bons objets
// ---------------------------------------------------------------------------

const psySeuil = () => profil('psy', {
  carac: { ...CARAC, FM: 50, Ag: 70 }, competences: { Discipline: 40 },
  suivi: { corruption: 12, destin: 3, destinBrule: 0, mutations: [], malignites: [], perilsTech: [] }
});

test('RV9-C1 : rencontre, Marque du Chaos — attente nommée, choisirForgerAme true (1 Destin brûlé, rien ajouté) / false (marque ajoutée)', () => {
  let s = rencontre([psySeuil()], ['psy']);
  s = { ...s, options: { ...(s.options ?? {}), marquesPhysiquesChaos: true } }; // option IGG p. 50
  const des = () => desScriptes({ d100: [90, 30], lancer: [['1d10', 4]] }); // 1d100 = 30 -> sabots-fendus (IGG p. 50)
  const s2 = pur(s, st => R.testerSeuilCorruption(st, { id: 'psy', utiliserMarquesChaos: true }, des()));
  assert.equal(s2.enAttente?.type, 'forger-ame');
  assert.equal(s2.enAttente.dissolution.type, 'marque-chaos');
  assert.equal(participant(s2, 'psy').corruption, 12, 'rien appliqué tant que le choix n’est pas fait');
  assert.match(textesJournal(s2), /Sabots fendus/); // nomDissolution, plus jamais « marque-chaos » brut
  assert.match(textesJournal(s2), /la Marque du Chaos/);
  assert.doesNotMatch(textesJournal(s2), /marque-chaos/);
  assert.match(textesJournal(s2), /Sabots fendus \(IGG p\. 50\)/); // page citée avec son livre
  // refus : 1 Destin brûlé, aucune marque, aucune perte de Corruption (p. 220)
  const s3 = pur(s2, st => R.choisirForgerAme(st, { forger: true }));
  assert.equal(s3.enAttente, null);
  assert.equal(participant(s3, 'psy').destinBrule, 1);
  assert.equal(participant(s3, 'psy').destin, 2);
  assert.equal(participant(s3, 'psy').corruption, 12);
  assert.deepEqual(participant(s3, 'psy').marquesChaos ?? [], []);
  assert.match(textesJournal(s3), /Forger son âme/);
  assert.match(textesJournal(s3), /brûle 1 point de Destin/);
  assert.match(textesJournal(s3), /p\. 220/);
  assert.match(textesJournal(s3), /Marque du Chaos/);
  // acceptation : la marque est appliquée (p. 224, IGG p. 50)
  const s2b = pur(s, st => R.testerSeuilCorruption(st, { id: 'psy', utiliserMarquesChaos: true }, des()));
  const s3b = pur(s2b, st => R.choisirForgerAme(st, { forger: false }));
  assert.deepEqual(participant(s3b, 'psy').marquesChaos, ['sabots-fendus']);
  assert.equal(participant(s3b, 'psy').corruption, 7); // perte de BFM 5 (p. 224)
  assert.equal(participant(s3b, 'psy').destinBrule, 0);
  assert.match(textesJournal(s3b), /Marque du Chaos/);
  assert.match(textesJournal(s3b), /Sabots fendus/);
});

test('RV9-C2 : rencontre, paire de Mutations subtiles (IPG p. 66) — refus de la paire entière pour 1 Destin, sinon les deux ajoutées', () => {
  let s = rencontre([psySeuil()], ['psy']);
  const des = () => desScriptes({ d100: [90, 65, 65] }); // 65/65 -> brute-boursouflee + fascination-morbide
  const s2 = pur(s, st => R.testerSeuilCorruption(st, { id: 'psy', utiliserMutationsSubtiles: true }, des()));
  assert.equal(s2.enAttente?.type, 'forger-ame');
  assert.equal(s2.enAttente.dissolution.type, 'mutations-subtiles');
  assert.match(textesJournal(s2), /Brute boursouflée et Fascination morbide/); // nomDissolution
  assert.match(textesJournal(s2), /les deux Mutations subtiles/);
  assert.doesNotMatch(textesJournal(s2), /mutations-subtiles/);
  assert.match(textesJournal(s2), /Fascination morbide \(IPG p\. 66\)/); // page citée avec son livre
  // refus : 1 Destin brûlé, ni la positive ni la négative, aucune perte (p. 220, 66)
  const s3 = pur(s2, st => R.choisirForgerAme(st, { forger: true }));
  assert.equal(participant(s3, 'psy').destinBrule, 1);
  assert.equal(participant(s3, 'psy').corruption, 12);
  assert.deepEqual(participant(s3, 'psy').mutations, []);
  assert.deepEqual(participant(s3, 'psy').malignites, []);
  assert.match(textesJournal(s3), /Forger son âme/);
  assert.match(textesJournal(s3), /p\. 220/);
  assert.match(textesJournal(s3), /Mutations subtiles/);
  // acceptation : les deux sont ajoutées
  const s2b = pur(s, st => R.testerSeuilCorruption(st, { id: 'psy', utiliserMutationsSubtiles: true }, des()));
  const s3b = pur(s2b, st => R.choisirForgerAme(st, { forger: false }));
  assert.deepEqual(participant(s3b, 'psy').mutations, ['brute-boursouflee']);
  assert.deepEqual(participant(s3b, 'psy').malignites, ['fascination-morbide']);
  assert.equal(participant(s3b, 'psy').corruption, 7);
  assert.equal(participant(s3b, 'psy').destinBrule, 0);
  assert.match(textesJournal(s3b), /deux mutations/i);
});

test('RV9-C3 : rencontre, Mutation standard — journal « la mutation » avec le nom tiré (p. 222, 224)', () => {
  const s = rencontre([psySeuil()], ['psy']);
  const des = () => desScriptes({ d100: [90, 30], lancer: [['1d10', 4]] }); // 30 -> bouche-supplementaire (p. 222)
  const s2 = pur(s, st => R.testerSeuilCorruption(st, { id: 'psy' }, des()));
  assert.equal(s2.enAttente?.type, 'forger-ame');
  assert.match(textesJournal(s2), /Dissolution : Bouche supplémentaire \(p\. 222\)/);
  assert.match(textesJournal(s2), /la mutation/);
  const s3 = pur(s2, st => R.choisirForgerAme(st, { forger: true }));
  assert.equal(participant(s3, 'psy').destinBrule, 1);
  assert.equal(participant(s3, 'psy').corruption, 12);
  assert.deepEqual(participant(s3, 'psy').mutations, []);
  assert.match(textesJournal(s3), /mutation « Bouche supplémentaire »/);
  const s2b = pur(s, st => R.testerSeuilCorruption(st, { id: 'psy' }, des()));
  const s3b = pur(s2b, st => R.choisirForgerAme(st, { forger: false }));
  assert.deepEqual(participant(s3b, 'psy').mutations, ['bouche-supplementaire']);
  assert.match(textesJournal(s3b), /développe la mutation « Bouche supplémentaire » \(p\. 224\)/);
});

// ---------------------------------------------------------------------------
// RV9-D : interface — rendreForgerAme nomme ce qui a été tiré avec sa page, boutons par type
// ---------------------------------------------------------------------------

test('RV9-D : bloc .forger-ame pour les trois types (mutation p. 222, Marque IGG p. 50, paire IPG p. 66)', () => {
  const s = rencontre([psySeuil()], ['psy']);
  assert.equal(UIC.rendreForgerAme(s, {}), '', 'rien tant qu’aucune attente');
  // Mutation (p. 222)
  let s2 = pur(s, st => R.testerSeuilCorruption(st, { id: 'psy' }, desScriptes({ d100: [90, 30], lancer: [['1d10', 4]] })));
  let bloc = UIC.rendreForgerAme(s2, {});
  assert.match(bloc, /class="forger-ame"/);
  assert.match(bloc, /data-forger-ame="true"/);
  assert.match(bloc, /data-forger-ame="false"/);
  assert.match(bloc, /mutation « Bouche supplémentaire » tirée/);
  assert.match(bloc, /p\. 222/);
  assert.match(bloc, /Forger son âme \(brûler 1 Destin, p\. 220\)/);
  assert.match(bloc, /Développer la mutation \(p\. 224\)/);
  // Marque du Chaos (IGG p. 50)
  let sm = { ...s, options: { ...(s.options ?? {}), marquesPhysiquesChaos: true } };
  sm = pur(sm, st => R.testerSeuilCorruption(st, { id: 'psy', utiliserMarquesChaos: true }, desScriptes({ d100: [90, 30], lancer: [['1d10', 4]] })));
  bloc = UIC.rendreForgerAme(sm, {});
  assert.match(bloc, /Marque du Chaos « Sabots fendus »/);
  assert.match(bloc, /IGG p\. 50/);
  assert.match(bloc, /Forger son âme \(brûler 1 Destin, p\. 220\)/);
  assert.match(bloc, /Développer la Marque du Chaos/);
  // Mutations subtiles (IPG p. 66) : « X » et « Y » tirées — les refuser toutes deux
  const ssub = pur(s, st => R.testerSeuilCorruption(st, { id: 'psy', utiliserMutationsSubtiles: true }, desScriptes({ d100: [90, 65, 65] })));
  bloc = UIC.rendreForgerAme(ssub, {});
  assert.match(bloc, /Mutations subtiles « Brute boursouflée » et « Fascination morbide » tirées — les refuser toutes deux en brûlant/);
  assert.equal(bloc.match(/les refuser toutes deux/g).length, 1); // phrase non répétée
  assert.match(bloc, /IPG p\. 66/);
  assert.match(bloc, /Forger son âme \(brûler 1 Destin, p\. 220\)/);
  assert.match(bloc, /Développer les deux mutations/);
});
