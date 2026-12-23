// Lot Q4 — Moteurs Inquisition Joueur (IPG p. 62-67, 77-97, 101-110, 130) : Familiers en mode
// `familier-inquisition`, Psyber-Familier / Null / Psyk-out / Rouleaux consacrés, Mutations
// subtiles (p. 66 + coquilles), Tainted / Fortify Sanctity, 4 spécialisations, 22 talents sans XP,
// Icône du Juste et traits de combat IPG. Page PDF = page imprimée, citée en commentaire.
import { test } from 'node:test';
import { strict as assert } from 'node:assert';
import { readFileSync } from 'node:fs';
import {
  SPECIALISATIONS_INQUISITION, TALENTS_INQUISITION_JOUEUR, bonusFMUnwaveringWill,
  CHAMPS_FORCE, resoudreChampForce, critiquesMax,
  bonusDegatsTaintedMalefic, resoudreArmeGraviton, resoudreArmeXenophase, armureXenophase,
  resoudreArmeDaemonbane, modificateursCombatInquisition, malusProtectionsAntiWarp, imposeDesavantageManifestation
} from '../../../imperium/regles.js';
import { ARMES_INQUISITION } from '../../../imperium/donnees/armes-inquisition.js';
import { BESTIAIRE_CORE_1 } from '../../../imperium/donnees/bestiaire-core-1.js';
import { BESTIAIRE_CORE_4 } from '../../../imperium/donnees/bestiaire-core-4.js';
import {
  TABLE_MUTATIONS, TABLE_MALIGNITES, TABLE_MUTATIONS_SUBTILES, consulterMutationSubtile,
  resoudreExpositionCorruption, resoudreTestSeuilCorruption,
  resoudreTirageDaemonblade, corruptionArmeTainted, resoudreFortifySanctity
} from '../../../imperium/corruption.js';
import {
  seuilWarpDe, abjurerSorcier, modificateursAntiPsychiques, resoudrePsykOutGrenade, finRoundPsykOut,
  resoudreNullRodSurPsyker, soulGroundFinDeTour, appliquerWarpBuffer, purgerWarp, resoudrePerilsWarp
} from '../../../imperium/psychique.js';
import {
  INSTINCTS_COMBAT, INSTINCTS_PRESERVATION,
  TABLE_TAILLE_FAMILIER, calculerBlessuresFamilier, TABLE_INSTINCTS_FAMILIER,
  TABLE_MOBILITE_FAMILIER, OPTION_VOL_FAMILIER, TABLE_TRAVERS_FAMILIER,
  entretienFamilierInquisition, verifierEntretienImpayeFamilier, evaluerObeissanceFamilier,
  changerInstinctFamilierInquisition, appliquerGabaritFamilier
} from '../../../imperium/vehicules.js';

/** Fournisseur de dés scriptés : un appel par dé, avec relevé des motifs ; dé manquant -> RangeError. */
function desScriptes({ d100 = [], lancer = [] } = {}) {
  const jets = [...d100], valeurs = [...lancer], motifs = [];
  return {
    motifs,
    d100(meta) {
      motifs.push(meta?.motif);
      const e = jets.shift();
      if (e === undefined) throw new RangeError(`d100 non scripté demandé (${JSON.stringify(meta)})`);
      return typeof e === 'number' ? e : { jet: e.jet };
    },
    lancer(expression, meta) {
      motifs.push(meta?.motif);
      if (/^[+-]?\d+$/.test(String(expression).trim())) return Number(expression);
      const e = valeurs.shift();
      if (e === undefined) throw new RangeError(`lancer non scripté demandé (${expression})`);
      assert.equal(e[0], expression, 'expression de dé inattendue');
      return e[1];
    },
    restants: () => ({ d100: jets.length, lancer: valeurs.length })
  };
}

// ---------------------------------------------------------------------------
// Pureté des 4 modules : imports uniques et aucun accès au DOM
// ---------------------------------------------------------------------------

for (const [fichier, attendu] of [
  ['vehicules.js', ['./regles.js']],
  ['psychique.js', ['./regles.js']],
  ['corruption.js', ['./regles.js']],
  // Lot 7A : l'analyse des expressions de dés vient du module commun pur js/core/saisie-commune.js.
  ['regles.js', ['./tables-critiques.js', '../js/core/saisie-commune.js']]
]) {
  test(`module pur : imperium/${fichier} importe uniquement ${attendu.join(', ')} et n'accède pas au DOM`, () => {
    const src = readFileSync(new URL(`../../../imperium/${fichier}`, import.meta.url), 'utf8');
    const imports = [...src.matchAll(/^import\s[^;]*from\s+'([^']+)'/gm)].map(m => m[1]);
    assert.deepEqual(imports, attendu);
    assert.doesNotMatch(src, /\b(document|window|localStorage)\b/);
  });
}

// ---------------------------------------------------------------------------
// vehicules.js — 4 tables Familiers (IPG p. 109-110) et règles du mode familier-inquisition
// ---------------------------------------------------------------------------

test('TABLE_TAILLE_FAMILIER (p. 109) : 4 tailles, plages 1d10, multiplicateurs et modifs de max', () => {
  assert.equal(TABLE_TAILLE_FAMILIER.length, 4);
  assert.deepEqual(TABLE_TAILLE_FAMILIER.map(e => [e.min, e.max, e.id, e.multiplicateurCout]), [
    [1, 2, 'minuscule', 0.25],
    [3, 4, 'petite', 0.5],
    [5, 6, 'moyenne', 1],
    [7, 10, 'grande', 2]
  ]);
  assert.deepEqual(TABLE_TAILLE_FAMILIER.map(e => [e.modifFMax, e.modifEMax, e.modifAgMax]), [
    [-20, -20, 20], [-10, -10, 10], [0, 0, 0], [10, 10, -10]
  ]);
  assert.ok(TABLE_TAILLE_FAMILIER.every(e => e.page === 109));
});

test('calculerBlessuresFamilier (p. 109) : 2xBE, 2xBE+BFM, BF+2xBE+BFM, x2', () => {
  const carac = { F: 35, E: 42, FM: 38 }; // BF 3, BE 4, BFM 3
  assert.equal(calculerBlessuresFamilier('minuscule', carac), 8);
  assert.equal(calculerBlessuresFamilier('petite', carac), 11);
  assert.equal(calculerBlessuresFamilier('moyenne', carac), 14);
  assert.equal(calculerBlessuresFamilier('grande', carac), 28);
  assert.throws(() => calculerBlessuresFamilier('enorme', carac), RangeError);
});

test('TABLE_INSTINCTS_FAMILIER (p. 110) : 4 paires combat/préservation aux ids de INSTINCTS_*', () => {
  assert.equal(TABLE_INSTINCTS_FAMILIER.length, 4);
  const idsCombat = INSTINCTS_COMBAT.map(i => i.id);
  const idsPreservation = INSTINCTS_PRESERVATION.map(i => i.id);
  for (const e of TABLE_INSTINCTS_FAMILIER) {
    assert.ok(idsCombat.includes(e.combat), `instinct combat ${e.combat}`);
    assert.ok(idsPreservation.includes(e.preservation), `instinct preservation ${e.preservation}`);
    assert.equal(e.page, 110);
  }
  assert.deepEqual(TABLE_INSTINCTS_FAMILIER.map(e => [e.min, e.max, e.combat, e.preservation]), [
    [1, 2, 'melee', 'temeraire'],
    [3, 4, 'distance', 'brave'],
    [5, 6, 'traqueur', 'prudent'],
    [7, 10, 'soutien', 'lache']
  ]);
});

test('TABLE_MOBILITE_FAMILIER + OPTION_VOL_FAMILIER (p. 110) : 5 mobilités et 3 vitesses de vol', () => {
  assert.deepEqual(TABLE_MOBILITE_FAMILIER.map(e => [e.min, e.max, e.id]), [
    [1, 2, 'roues-ou-chenilles'],
    [3, 4, 'serpentin'],
    [5, 6, 'bipede'],
    [7, 8, 'quadrupede'],
    [9, 10, 'multipede']
  ]);
  assert.equal(TABLE_MOBILITE_FAMILIER[0].coutSupplementaire, 1500); // roues/chenilles +1 500 solars
  assert.deepEqual(OPTION_VOL_FAMILIER, { lente: 1000, normale: 2000, rapide: 3000, page: 110 });
});

test('TABLE_TRAVERS_FAMILIER (p. 110) : 10 travers, un par face du 1d10', () => {
  assert.equal(TABLE_TRAVERS_FAMILIER.length, 10);
  TABLE_TRAVERS_FAMILIER.forEach((e, i) => {
    assert.equal(e.min, i + 1);
    assert.equal(e.max, i + 1);
    assert.equal(e.page, 110);
  });
});

test('entretienFamilierInquisition (p. 101, 106, 109) : 10 % solde + 4/Talent x facteur taille, moitié si rite solaire', () => {
  const r1 = entretienFamilierInquisition({ taille: 'moyenne', soldePatron: 1000, nbTalents: 2 });
  assert.equal(r1.montant, 108); // (100 + 8) x 1
  assert.equal(r1.page, 101);
  const r2 = entretienFamilierInquisition({ taille: 'moyenne', soldePatron: 1000, nbTalents: 2, riteNourritureSolaire: true });
  assert.equal(r2.montant, 54); // moitié, p. 106
  const r3 = entretienFamilierInquisition({ taille: 'minuscule', soldePatron: 1000, nbTalents: 2 });
  assert.equal(r3.montant, 27); // x 0.25, p. 109
  assert.throws(() => entretienFamilierInquisition({ taille: 'enorme' }), RangeError);
});

test('verifierEntretienImpayeFamilier (p. 101) : Endurance +0 hebdo, 1er/2e/3e échec, succès remet à 0', () => {
  const f = { id: 'fam', carac: { E: 40 }, competences: { Endurance: 50 }, etats: [] };
  const r1 = verifierEntretienImpayeFamilier({ familier: f, echecsConsecutifs: 0 }, desScriptes({ d100: [90] }));
  assert.equal(r1.reussi, false);
  assert.equal(r1.echecsConsecutifsApres, 1);
  assert.equal(r1.etat, 'extenue');
  assert.equal(r1.niveau, 'mineur'); // 1er échec, p. 101
  assert.equal(r1.perdu, false);
  assert.ok(r1.familier.etats.some(e => e.id === 'extenue' && e.niveau === 'mineur'));
  const r2 = verifierEntretienImpayeFamilier({ familier: f, echecsConsecutifs: 1 }, desScriptes({ d100: [90] }));
  assert.equal(r2.niveau, 'majeur'); // 2e échec, p. 101
  const r3 = verifierEntretienImpayeFamilier({ familier: f, echecsConsecutifs: 2 }, desScriptes({ d100: [90] }));
  assert.equal(r3.perdu, true); // 3e échec : mort ou retrait, p. 101
  assert.equal(r3.etat, null);
  const r4 = verifierEntretienImpayeFamilier({ familier: f, echecsConsecutifs: 2 }, desScriptes({ d100: [30] }));
  assert.equal(r4.reussi, true);
  assert.equal(r4.echecsConsecutifsApres, 0); // succès remet le compteur à 0
  assert.equal(r4.perdu, false);
});

test('evaluerObeissanceFamilier (p. 101-103, 130) : Désavantage sans ordre sauf attaque conforme à l’instinct', () => {
  const f = { maitre: { carac: { Soc: 45 } } };
  const ordonne = evaluerObeissanceFamilier({ familier: f, ordonneParMaitre: true });
  assert.equal(ordonne.desavantage, false);
  assert.equal(ordonne.limiteFamiliers, 4); // max = BSoc du maître, p. 102
  const sansOrdre = evaluerObeissanceFamilier({ familier: f, ordonneParMaitre: false, conformeInstinct: false });
  assert.equal(sansOrdre.desavantage, true); // p. 101-102
  const attaqueInstinct = evaluerObeissanceFamilier({ familier: f, ordonneParMaitre: false, conformeInstinct: true });
  assert.equal(attaqueInstinct.desavantage, false); // attaque conforme à l'instinct : pas de Désavantage, p. 101-102
  assert.equal(evaluerObeissanceFamilier({ familier: f, missionsSansEntrainement: 2 }).malusSansEntrainement, -10); // p. 103, 130
  assert.equal(evaluerObeissanceFamilier({ familier: f, missionsSansEntrainement: 1 }).malusSansEntrainement, 0);
  assert.deepEqual(attaqueInstinct.decodage, { competence: 'Rapport (Animaux)', caracFallback: 'Soc', difficulte: 'difficile', modif: -10, page: 101 });
  // Repli `bonusSocMaitre` : champ déjà exprimé en BONUS (4 -> 4, pas bonusCarac(4) = 0), p. 102
  const f2 = { bonusSocMaitre: 4 };
  assert.equal(evaluerObeissanceFamilier({ familier: f2 }).limiteFamiliers, 4);
  assert.equal(evaluerObeissanceFamilier({ familier: { maitre: { carac: { Soc: 45 } } } }).limiteFamiliers, 4); // via carac -> bonusCarac
  assert.equal(evaluerObeissanceFamilier({ familier: {} }).limiteFamiliers, null);
});

test('changerInstinctFamilierInquisition (p. 101, 130) : un seul instinct à la fois, sans XP, sans mutation d’entrée', () => {
  const f = { id: 'fam', instincts: { combat: 'melee', preservation: 'temeraire' } };
  const r = changerInstinctFamilierInquisition(f, { type: 'combat', nouvelInstinct: 'distance' });
  assert.equal(r.reussi, true);
  assert.equal(r.unSeulInstinct, true);
  assert.equal(r.familier.instincts.combat, 'distance');
  assert.equal(r.familier.instincts.preservation, 'temeraire'); // l'autre instinct inchangé
  assert.equal(f.instincts.combat, 'melee'); // entrée non mutée
  assert.throws(() => changerInstinctFamilierInquisition(f, { type: 'vol', nouvelInstinct: 'distance' }), RangeError);
  assert.throws(() => changerInstinctFamilierInquisition(f, { type: 'combat', nouvelInstinct: 'invincible' }), RangeError);
});

test('appliquerGabaritFamilier (p. 101, 105, 107) : cyber et psyber strictement exclusifs, mode familier-inquisition', () => {
  const base = { id: 'fam', categorieFamilier: 'familier', modeFamilier: 'familier-inquisition', taille: 'moyenne', carac: { F: 30, E: 30, FM: 30 }, caracMax: { E: 50, FM: 50 }, coutBase: 10000 };
  const cyber = appliquerGabaritFamilier(base, 'cyber', { caracBonus: 'F' });
  assert.equal(cyber.categorieFamilier, 'cyber-familier');
  assert.equal(cyber.familier.modeFamilier, 'familier-inquisition'); // jamais `tech-thrall`
  assert.equal(cyber.familier.armure, 1); // p. 105 : +1 armure
  assert.equal(cyber.familier.carac.E, 35); // E +5
  assert.equal(cyber.familier.caracMax.E, 70); // E max +20
  assert.equal(cyber.familier.carac.F, 35); // +5 au choix
  assert.equal(cyber.coutProcedure, 10000); // coût de la procédure = coût de base, p. 105
  assert.equal(cyber.page, 105);
  assert.deepEqual(cyber.avancesCompetences, ['Endurance (Résistance)', 'Tech (Augmétiques)']); // p. 105 : seules avances de compétences listées
  assert.equal(base.carac.E, 30); // entrée non mutée
  assert.throws(() => appliquerGabaritFamilier(cyber.familier, 'psyber'), RangeError); // exclusifs, p. 101
  // p. 105 : le +5 au choix porte sur une caractéristique DISTINCTE de E
  assert.throws(() => appliquerGabaritFamilier(base, 'cyber', { caracBonus: 'E' }), RangeError);
  const psyber = appliquerGabaritFamilier(base, 'psyber', { caracBonus: 'Ag', maitre: { carac: { FM: 45 } } });
  assert.equal(psyber.categorieFamilier, 'psyber-familier');
  assert.equal(psyber.familier.carac.FM, 35); // FM +5, p. 107
  assert.equal(psyber.familier.caracMax.FM, 70); // FM max +20
  assert.equal(psyber.familier.carac.Ag, 5); // +5 au choix (Ag absent -> 0 + 5)
  assert.equal(psyber.familier.blessuresMax, 16); // moyenne BF3+2xBE6+BFM3 = 12, + BFM du maître (4), p. 107
  assert.deepEqual(psyber.avancesCompetences, ['Vigilance (Psyniscience)', 'Discipline (Psychique)', 'Maîtrise psychique']); // p. 107 : seules avances listées
  assert.equal(psyber.page, 107);
  assert.throws(() => appliquerGabaritFamilier(base, 'xeno'), RangeError);
  // p. 107 : le +5 au choix porte sur une caractéristique distincte de FM
  assert.throws(() => appliquerGabaritFamilier(base, 'psyber', { caracBonus: 'FM' }), RangeError);
  assert.throws(() => appliquerGabaritFamilier(base, 'psyber', { caracBonus: 'ZZ' }), RangeError);
});

// ---------------------------------------------------------------------------
// psychique.js — Seuil Warp étendu, Psyber, Null, Psyk-out, Rouleaux, Abjuration (IPG)
// ---------------------------------------------------------------------------

test('seuilWarpDe étendu (p. 107, 80, 91) : +BFM du Psyber-Familier, +objet, -malus ; absent = 0', () => {
  assert.equal(seuilWarpDe({ carac: { FM: 45 }, psyker: { seuilWarpBonus: 2 } }), 6); // p. 163, inchangé
  const avecPsyber = {
    carac: { FM: 45 }, psyker: { seuilWarpBonus: 2 },
    familier: { categorieFamilier: 'psyber-familier', carac: { FM: 38 } }
  };
  assert.equal(seuilWarpDe(avecPsyber), 9); // + BFM 3 du Psyber-Familier, p. 107
  assert.equal(seuilWarpDe({ ...avecPsyber, psyker: { seuilWarpBonus: 2, bonusSeuilWarpObjet: 4 } }), 13); // ex. Daemonblade familier +4, p. 80
  assert.equal(seuilWarpDe({ ...avecPsyber, psyker: { seuilWarpBonus: 2, bonusSeuilWarpObjet: 4 }, malusSeuilWarp: 2 }), 11); // ex. Psyk-out, malus +2 retranché (Seuil réduit de 2), p. 91
  assert.equal(seuilWarpDe({ carac: { FM: 40 } }), 4); // aucun champ facultatif -> 0 ajouté
});

test('abjurerSorcier (p. 163, 64, 108) : portée courte par défaut, Condemnor’s Boon rangs 2/3, Abhor the Witch +10 au seuil', () => {
  const acteur = { id: 'abj', carac: { FM: 40 }, competences: { 'Maîtrise psychique': 50 } };
  const base = abjurerSorcier(acteur, desScriptes({ d100: [40] }));
  assert.equal(base.portee, 'courte'); // p. 163
  assert.equal(base.bonusSeuil, 0);
  assert.equal(base.test.seuil, 50);
  assert.equal(base.reussi, true);
  assert.equal(base.page, 163);
  const r2 = abjurerSorcier(acteur, desScriptes({ d100: [40] }), { condemnorsBoon: 2 });
  assert.equal(r2.portee, 'moyenne'); // p. 64, rang 2
  const r3 = abjurerSorcier(acteur, desScriptes({ d100: [40] }), { condemnorsBoon: 3 });
  assert.equal(r3.portee, 'longue'); // p. 64, rang 3
  // Abhor the Witch (p. 108) : +10 au test = +10 au seuil (comme toute difficulté, p. 188), PAS +10 DR :
  // un jet de 55 (échoué sans) réussit avec, un jet de 92 contre 50 échoue même avec
  const sans = abjurerSorcier(acteur, desScriptes({ d100: [55] }));
  assert.equal(sans.reussi, false);
  assert.equal(sans.test.seuil, 50);
  const avec = abjurerSorcier(acteur, desScriptes({ d100: [55] }), { abhorTheWitch: true });
  assert.equal(avec.bonusSeuil, 10);
  assert.equal(avec.test.seuil, 60); // 50 + 10 au seuil, p. 108
  assert.equal(avec.reussi, true); // jet 55, seuil effectif 60 -> DR +1
  const tropLoin = abjurerSorcier(acteur, desScriptes({ d100: [92] }), { abhorTheWitch: true });
  assert.equal(tropLoin.reussi, false); // jet 92, seuil 60 -> DR -3 : le +10 au test ne sauve pas tout
  // Condemnor’s Boon rang 1 (p. 64) : Avantage au test -> jet 72 inversible, choix requis sans optionId
  const rang1 = abjurerSorcier(acteur, desScriptes({ d100: [72] }), { condemnorsBoon: 1 });
  assert.equal(rang1.enAttenteInversion, true);
  assert.equal(rang1.portee, 'courte');
});

test('modificateursAntiPsychiques (p. 78, 93, 95, 96, 108) : Null, Warded, Sceaux, Relais Warp, Emprunt des sens', () => {
  const aucun = modificateursAntiPsychiques({});
  assert.deepEqual(aucun.desavantagesManifestation, []);
  assert.equal(aucun.malusTestRelaisWarp, 0);
  assert.equal(aucun.malusSensEmprunt, 0);
  assert.equal(aucun.sceauxHexagrammiquesGrilles, false);
  assert.equal(aucun.zoneNullWeaponDangerMineur, false);
  const nullW = modificateursAntiPsychiques({ nullWeaponDansZoneCible: true });
  assert.deepEqual(nullW.desavantagesManifestation, ['null-weapon']); // p. 78
  assert.equal(nullW.zoneNullWeaponDangerMineur, true); // zone = danger mineur pour les démons, p. 78
  const tout = modificateursAntiPsychiques({
    nullWeaponACourtePortee: true, nullHoodPortee: true, wardedArmourPortee: true,
    sceauxHexagrammiquesActifs: true, relaisWarp: 'cite-ruche', emprunteSens: true
  });
  assert.deepEqual(tout.desavantagesManifestation, ['null-weapon', 'null-hood', 'warded-armour', 'sceaux-hexagrammiques']); // p. 78, 96, 93, 95
  assert.equal(tout.malusTestRelaisWarp, -10); // au-delà de la Longue portée en cité-ruche, p. 108 (malus au TEST, pas au Seuil)
  assert.equal(tout.sceauxHexagrammiquesGrilles, true); // p. 95 : après la 1re manifestation, le sceau est grillé
  assert.equal(modificateursAntiPsychiques({ relaisWarp: 'continent' }).malusTestRelaisWarp, -20); // p. 108
  assert.equal(modificateursAntiPsychiques({ relaisWarp: 'au-dela' }).malusTestRelaisWarp, -30); // p. 108 : « et ainsi de suite », -10 par cran au-delà du continent
  assert.equal(tout.malusSensEmprunt, -20); // Vigilance/Réflexes -20, p. 108
});

test('resoudrePsykOutGrenade (p. 91) : Maîtrise psychique -10 ou Sonné mineur, Seuil Warp -2 pendant 3 rounds (suivi)', () => {
  const cible = { id: 'c', carac: { FM: 40 }, competences: { 'Maîtrise psychique': 50 }, etats: [] };
  const ko = resoudrePsykOutGrenade({ cible }, desScriptes({ d100: [80] }));
  assert.equal(ko.reussi, false);
  assert.deepEqual(ko.etat, { id: 'sonne', niveau: 'mineur' }); // p. 91
  assert.ok(ko.cible.etats.some(e => e.id === 'sonne'));
  assert.equal(ko.cible.malusSeuilWarp, 2); // malus POSITIF de 2 retranché par seuilWarpDe, p. 91
  assert.equal(ko.malusSeuilWarp, 2);
  assert.equal(ko.cible.malusSeuilWarpRounds, 3); // durée suivie : 3 rounds restants, p. 91
  assert.equal(ko.dureeRounds, 3); // les effets durent 3 rounds, p. 91
  assert.equal(ko.page, 91);
  // Chaînage grenade -> seuilWarpDe : Seuil 4 -> 2 (réduit de 2), p. 91
  assert.equal(seuilWarpDe(cible), 4);
  assert.equal(seuilWarpDe(ko.cible), 2);
  // Suivi de la durée : après 3 fins de round, le malus retombe et le Seuil revient à 4, p. 91
  let c = ko.cible;
  const r1 = finRoundPsykOut(c);
  assert.equal(r1.roundsRestants, 2);
  assert.equal(r1.expire, false);
  assert.equal(seuilWarpDe(r1.cible), 2);
  const r2 = finRoundPsykOut(r1.cible);
  assert.equal(r2.roundsRestants, 1);
  const r3 = finRoundPsykOut(r2.cible);
  assert.equal(r3.roundsRestants, 0);
  assert.equal(r3.expire, true);
  assert.equal(r3.cible.malusSeuilWarp, 0);
  assert.equal(seuilWarpDe(r3.cible), 4); // effet terminé après 3 rounds, p. 91
  const ok = resoudrePsykOutGrenade({ cible }, desScriptes({ d100: [30] }));
  assert.equal(ok.etat, null);
  assert.equal(ok.cible.malusSeuilWarp, 2); // « de plus » : la réduction s’applique aussi en cas de succès, p. 91
  assert.equal(seuilWarpDe(ok.cible), 2);
});

test('resoudreNullRodSurPsyker (p. 79) : Rend (Charge Warp), 1re touche/jour = Maîtrise -10 ou Périls', () => {
  const cible = {
    id: 'p', carac: { FM: 45 }, psyker: { seuilWarpBonus: 2 },
    competences: { 'Maîtrise psychique': 50 }, chargeWarp: 7, corruption: 0, etats: [], soutenus: []
  };
  const r = resoudreNullRodSurPsyker({ cible, premiereFoisDuJour: true }, desScriptes({ d100: [90, 30] }));
  assert.equal(r.rend, 7); // Rend (X), X = Charge Warp actuelle, p. 79
  assert.equal(r.test.reussi, false); // Difficult (-10), p. 79
  assert.equal(r.perils.entree.id, 'rattled'); // 30 + 10 x (7-6) = 40, table p. 165
  assert.equal(r.cible.corruption, 1);
  assert.equal(r.cible.chargeWarp, 0); // p. 166
  const sans = resoudreNullRodSurPsyker({ cible, premiereFoisDuJour: false }, desScriptes({}));
  assert.equal(sans.rend, 7);
  assert.equal(sans.test, null);
  assert.equal(sans.perils, null);
});

test('soulGroundFinDeTour (p. 108) : -1 Charge Warp en fin de tour, jamais sous le plancher soutenu', () => {
  const r1 = soulGroundFinDeTour({ id: 'p', chargeWarp: 5, soutenus: [{ warpRating: 2 }] });
  assert.equal(r1.perte, 1);
  assert.equal(r1.acteur.chargeWarp, 4);
  assert.equal(r1.plancher, 2);
  const r2 = soulGroundFinDeTour({ id: 'p', chargeWarp: 2, soutenus: [{ warpRating: 2 }] });
  assert.equal(r2.perte, 0); // pas sous le plancher, p. 162 + 108
  assert.equal(r2.acteur.chargeWarp, 2);
});

test('appliquerWarpBuffer (p. 108, 166) : seuls les RÉSULTATS de la table frappent le familier, la procédure des Périls reste celle du maître', () => {
  const maitre = { id: 'm', chargeWarp: 8, soutenus: [{ id: 'p', warpRating: 2 }], perilsEnAttente: { excedent: 4 }, corruption: 0, etats: [] };
  const familier = { id: 'f', corruption: 0, etats: [] };
  // Sans `excedent` explicite : repli sur maitre.perilsEnAttente.excedent (4), p. 166
  const r = appliquerWarpBuffer({ maitre, familier }, desScriptes({ d100: [36] }));
  assert.equal(r.excedent, 4); // repli sur l'attente du maître, p. 166
  assert.equal(r.total, 76); // 36 + 10 x 4, p. 166
  assert.equal(r.entree.id, 'gibbering-wreck'); // 76-80, p. 165
  // p. 108 : seuls les résultats de la table vont au familier
  assert.equal(r.familier.corruption, 2); // Corruption de la table appliquée au familier, p. 166
  assert.ok(r.familier.etats.some(e => e.id === 'sonne' && e.niveau === 'mineur')); // état de la table au familier
  assert.equal(r.redirigeSurFamilier, true);
  assert.equal(r.page, 108);
  // p. 166 : la procédure des Périls s'applique au maître (Charge à 0, soutiens terminés, attente levée)
  assert.equal(r.maitre.chargeWarp, 0);
  assert.deepEqual(r.maitre.soutenus, []);
  assert.equal(r.maitre.perilsEnAttente, null);
  assert.equal(r.maitre.corruption, 0); // le maître ne subit pas la Corruption de la table
  // Le familier ne perd rien : pas de remise à 0 de sa Charge (il n'est pas le psyker en Périls)
  assert.equal(r.familier.chargeWarp, undefined);
  // Avec excedent explicite prioritaire sur l'attente
  const r2 = appliquerWarpBuffer({ maitre, familier, excedent: 2 }, desScriptes({ d100: [30] }));
  assert.equal(r2.excedent, 2);
  assert.equal(r2.total, 50); // 30 + 10 x 2, p. 166
  assert.equal(r2.entree.id, 'decharge-psychique'); // 46-50, p. 165
  assert.equal(r2.familier.corruption, 1);
  assert.equal(r2.maitre.chargeWarp, 0);
});

test('purgerWarp options IPG (p. 67, 95, 108) : Purgation Aide, Subtle Psyker, Rouleau consacré', () => {
  const acteur = () => ({
    id: 'p', carac: { FM: 45, E: 40 }, competences: { 'Discipline (Psychique)': 45 },
    chargeWarp: 5, soutenus: [], corruption: 0, etats: []
  });
  // Base (p. 163) : test 30 réussi DR +1 -> retrait BFM 4 + 1 = 5 ; Phénomènes 20 + 50 = 70
  const base = purgerWarp(acteur(), {}, desScriptes({ d100: [30, 20] }));
  assert.equal(base.retrait, 5);
  assert.equal(base.chargeWarp, 0);
  assert.equal(base.phenomenes[0].id, 'froid-glacial'); // 68-71, p. 164
  assert.equal(base.blessuresFamilier, 0);
  // Purgation Aide rang 1 (p. 108) : Avantage au test -> jet 72 inversible, en attente sans optionId
  const att = purgerWarp(acteur(), { purgationAide: 1 }, desScriptes({ d100: [72] }));
  assert.equal(att.enAttenteInversion, true);
  // ... avec optionId 'reverse' (27) : réussi, 1 blessure du familier par Charge dissipée
  const r1 = purgerWarp(acteur(), { purgationAide: 1, optionId: 'reverse' }, desScriptes({ d100: [72, 20] }));
  assert.equal(r1.enAttenteInversion, false);
  assert.equal(r1.reussi, true);
  assert.equal(r1.blessuresFamilier, r1.retrait); // p. 108
  // Purgation Aide rang 2 (p. 108) : Avantage aussi au jet de Phénomènes -> 90 devient 09, 09+50 = 59
  // (optionId 'keep' : le test de Purgation a aussi l'Avantage du rang 1, jet 30 conservé tel quel)
  const r2 = purgerWarp(acteur(), { purgationAide: 2, optionId: 'keep' }, desScriptes({ d100: [30, 90] }));
  assert.equal(r2.phenomenes[0].id, 'reflet-deforme'); // 59-62, p. 164
  assert.equal(r2.perils, null);
  // Subtle Psyker (p. 67) : -10 au jet de Phénomènes -> 20 + 50 - 10 = 60
  const r3 = purgerWarp(acteur(), { subtlePsyker: true }, desScriptes({ d100: [30, 20] }));
  assert.equal(r3.phenomenes[0].id, 'reflet-deforme'); // 59-62
  // Rouleau consacré hors combat (p. 95, 163) : relance choisie par le porteur (relancerScroll: true), rouleau consommé
  const r4 = purgerWarp({ ...acteur(), chargeWarp: 3 }, { horsCombat: true, consecratedScroll: true, relancerScroll: true }, desScriptes({ d100: [80, 30] }));
  assert.equal(r4.horsCombat, true);
  assert.equal(r4.retrait, 3);
  assert.equal(r4.relanceScroll.jet, 80); // premier jet, p. 95
  assert.equal(r4.relanceScroll.jetRelance, 30); // relance retenue, p. 95
  assert.equal(r4.phenomenes[0].id, 'givre'); // relance 30 -> 11-45, p. 164
  assert.equal(r4.scrollConsomme, true); // p. 95
  assert.equal(r4.blessuresFamilier, 0); // p. 163 : pas de test de Purgation hors combat -> pas de blessure du familier (p. 108)
  // p. 95 : UNE SEULE relance par rouleau — si elle a servi sur les Phénomènes, les Périls ne sont PAS relancés
  // (Purgation 30 -> DR +1, retrait 5 ; Phénomènes 80 relancé 90 -> 90 + 50 = 140 -> Périls ; jet de Périls 50 non relancé)
  const r5 = purgerWarp(acteur(), { consecratedScroll: true, relancerScroll: true }, desScriptes({ d100: [30, 80, 90, 50] }));
  assert.equal(r5.relanceScroll.jet, 80); // premier jet, p. 95
  assert.equal(r5.relanceScroll.jetRelance, 90); // relance retenue, p. 95
  assert.equal(r5.phenomenes[0].id, 'perils-du-warp'); // 126+, p. 164
  assert.equal(r5.perils.entree.id, 'decharge-psychique'); // jet 50 + 10 x 0 = 50, p. 165
  assert.equal(r5.perils.relanceScroll, null); // le rouleau est déjà consommé : pas de 2e relance, p. 95
  assert.equal(r5.scrollConsomme, true);
  assert.equal(r5.acteur.chargeWarp, 0); // p. 166 : Périls -> Charge Warp à 0
  // relanceScrollSur: 'perils' — la relance est réservée au jet de Périls désigné (p. 95)
  // (Purgation 30, Phénomènes 80 -> 130 -> Périls, jet de Périls 50 relancé 20 -> 20, 'rattled')
  const r6 = purgerWarp(acteur(), { consecratedScroll: true, relanceScrollSur: 'perils', relancerScroll: true }, desScriptes({ d100: [30, 80, 50, 20] }));
  assert.equal(r6.phenomenes[0].id, 'perils-du-warp');
  assert.equal(r6.relanceScroll, null); // la relance n'a pas servi sur les Phénomènes
  assert.equal(r6.perils.relanceScroll.jet, 50); // premier jet rendu, p. 95
  assert.equal(r6.perils.relanceScroll.jetRelance, 20); // relance du jet désigné, p. 95
  assert.equal(r6.perils.entree.id, 'rattled'); // 20 + 10 x 0, p. 165
  assert.equal(r6.scrollConsomme, true); // p. 95 : le rouleau est détruit
  // Si les Phénomènes ne mènent pas aux Périls, le rouleau n'est pas consommé (relance non utilisée)
  const r7 = purgerWarp(acteur(), { consecratedScroll: true, relanceScrollSur: 'perils' }, desScriptes({ d100: [30, 20] }));
  assert.equal(r7.phenomenes[0].id, 'froid-glacial'); // 20 + 50 = 70, p. 164
  assert.equal(r7.perils, null);
  assert.equal(r7.scrollConsomme, false); // p. 95 : pas de relance utilisée -> rouleau intact
  assert.throws(() => purgerWarp(acteur(), { consecratedScroll: true, relanceScrollSur: 'bidule' }, desScriptes({})), RangeError);
});

test('Rouleau consacré (p. 95) : la relance du jet désigné est AU CHOIX du porteur, après lecture du premier jet', () => {
  const acteur = () => ({
    id: 'p', carac: { FM: 45, E: 40 }, competences: { 'Discipline (Psychique)': 45 },
    chargeWarp: 5, soutenus: [], corruption: 0, etats: []
  });
  // --- Phénomènes (jet désigné par défaut, purgerWarp) ---
  // Sans relancerScroll : arrêt juste après le premier jet de Phénomènes, rien n'est appliqué
  const p1 = purgerWarp(acteur(), { consecratedScroll: true }, desScriptes({ d100: [30, 80] })); // Purgation 30, Phénomènes 80
  assert.deepEqual(Object.keys(p1).sort(), ['acteur', 'enAttenteRelanceScroll', 'jetScroll', 'motif']);
  assert.equal(p1.enAttenteRelanceScroll, true);
  assert.equal(p1.jetScroll, 80); // premier jet rendu, p. 95
  assert.equal(p1.motif, 'phenomenes');
  assert.equal(p1.acteur.chargeWarp, 5); // acteur inchangé : aucune Charge retirée, rien d'appliqué
  // Rejeu du même appel, mêmes dés, choix relancerScroll: true -> second jet retenu, rouleau consommé
  const p2 = purgerWarp(acteur(), { consecratedScroll: true, relancerScroll: true }, desScriptes({ d100: [30, 80, 30] }));
  assert.equal(p2.enAttenteRelanceScroll, undefined);
  assert.equal(p2.relanceScroll.jet, p1.jetScroll); // mêmes dés -> même premier jet (80)
  assert.equal(p2.relanceScroll.jetRelance, 30);
  assert.equal(p2.phenomenes[0].id, 'paranoia-montante'); // second jet retenu : 30 + 50 = 80 -> 77-81, p. 164
  assert.equal(p2.perils, null);
  assert.equal(p2.scrollConsomme, true); // p. 95 : le rouleau est détruit
  // ... choix relancerScroll: false -> premier jet retenu, rouleau intact
  const p3 = purgerWarp(acteur(), { consecratedScroll: true, relancerScroll: false }, desScriptes({ d100: [30, 80, 50] }));
  assert.equal(p3.relanceScroll, null); // p. 95 : premier jet gardé, pas de relance enregistrée
  assert.equal(p3.phenomenes[0].id, 'perils-du-warp'); // premier jet 80 retenu : 80 + 50 = 130, p. 164
  assert.equal(p3.perils.jet, 50); // mêmes dés -> le jet de Périls suit le même premier jet
  assert.equal(p3.perils.relanceScroll, null);
  assert.equal(p3.scrollConsomme, false); // p. 95 : rouleau intact
  // Hors combat : même attente après le premier jet de Phénomènes (p. 95, 163)
  const p4 = purgerWarp({ ...acteur(), chargeWarp: 3 }, { horsCombat: true, consecratedScroll: true }, desScriptes({ d100: [80] }));
  assert.equal(p4.enAttenteRelanceScroll, true);
  assert.equal(p4.jetScroll, 80);
  assert.equal(p4.motif, 'phenomenes');
  assert.equal(p4.acteur.chargeWarp, 3); // acteur inchangé, p. 163 : rien n'est retiré tant que le choix n'est pas fait
  // --- Périls désignés (relanceScrollSur: 'perils', purgerWarp) ---
  // Purgation 30, Phénomènes 80 -> 130 -> Périls ; sans relancerScroll : arrêt après le premier jet de Périls
  const q1 = purgerWarp(acteur(), { consecratedScroll: true, relanceScrollSur: 'perils' }, desScriptes({ d100: [30, 80, 50] }));
  assert.equal(q1.enAttenteRelanceScroll, true);
  assert.equal(q1.jetScroll, 50); // premier jet de Périls rendu, p. 95
  assert.equal(q1.motif, 'perils');
  assert.equal(q1.acteur.chargeWarp, 5); // acteur inchangé : rien n'est appliqué
  // Rejeu, mêmes dés, relancerScroll: true -> second jet retenu, rouleau consommé
  const q2 = purgerWarp(acteur(), { consecratedScroll: true, relanceScrollSur: 'perils', relancerScroll: true }, desScriptes({ d100: [30, 80, 50, 20] }));
  assert.equal(q2.enAttenteRelanceScroll, undefined);
  assert.equal(q2.perils.relanceScroll.jet, q1.jetScroll); // mêmes dés -> même premier jet (50)
  assert.equal(q2.perils.relanceScroll.jetRelance, 20);
  assert.equal(q2.perils.entree.id, 'rattled'); // second jet retenu : 20 + 10 x 0, p. 165
  assert.equal(q2.scrollConsomme, true); // p. 95 : le rouleau est détruit
  // ... relancerScroll: false -> premier jet de Périls retenu, rouleau intact
  const q3 = purgerWarp(acteur(), { consecratedScroll: true, relanceScrollSur: 'perils', relancerScroll: false }, desScriptes({ d100: [30, 80, 50] }));
  assert.equal(q3.perils.jet, q1.jetScroll); // mêmes dés -> même premier jet (50)
  assert.equal(q3.perils.relanceScroll, null);
  assert.equal(q3.perils.entree.id, 'decharge-psychique'); // 50 + 10 x 0, p. 165
  assert.equal(q3.scrollConsomme, false); // p. 95 : rouleau intact
  assert.equal(q3.acteur.chargeWarp, 0); // p. 166 : Périls appliqués normalement
  // --- Périls via resoudrePerilsWarp ---
  const s1 = resoudrePerilsWarp(acteur(), { consecratedScroll: true }, desScriptes({ d100: [50] }));
  assert.deepEqual(Object.keys(s1).sort(), ['acteur', 'enAttenteRelanceScroll', 'jetScroll', 'motif']);
  assert.equal(s1.enAttenteRelanceScroll, true);
  assert.equal(s1.jetScroll, 50); // premier jet rendu, p. 95
  assert.equal(s1.motif, 'perils');
  assert.equal(s1.acteur.chargeWarp, 5); // acteur inchangé : Corruption non appliquée, Charge non remise à 0
  assert.equal(s1.acteur.corruption, 0);
  const s2 = resoudrePerilsWarp(acteur(), { consecratedScroll: true, relancerScroll: true }, desScriptes({ d100: [50, 20] }));
  assert.equal(s2.relanceScroll.jet, s1.jetScroll); // mêmes dés -> même premier jet (50)
  assert.equal(s2.relanceScroll.jetRelance, 20);
  assert.equal(s2.jet, 20); // second jet retenu
  assert.equal(s2.total, 20);
  assert.equal(s2.entree.id, 'rattled'); // p. 165
  assert.equal(s2.scrollConsomme, true); // p. 95 : rouleau détruit
  assert.equal(s2.acteur.chargeWarp, 0); // p. 166
  assert.equal(s2.acteur.corruption, 1);
  const s3 = resoudrePerilsWarp(acteur(), { consecratedScroll: true, relancerScroll: false }, desScriptes({ d100: [50] }));
  assert.equal(s3.jet, s1.jetScroll); // mêmes dés -> même premier jet (50)
  assert.equal(s3.relanceScroll, null);
  assert.equal(s3.total, 50);
  assert.equal(s3.entree.id, 'decharge-psychique'); // 50, p. 165
  assert.equal(s3.scrollConsomme, false); // p. 95 : rouleau intact
  // Sans Rouleau consacré : jamais d'état d'attente, comportement inchangé (p. 163-166)
  const t1 = purgerWarp(acteur(), {}, desScriptes({ d100: [30, 20] }));
  assert.equal(t1.enAttenteRelanceScroll, undefined);
  assert.equal(t1.phenomenes[0].id, 'froid-glacial'); // 20 + 50 = 70, p. 164
  const t2 = resoudrePerilsWarp(acteur(), {}, desScriptes({ d100: [50] }));
  assert.equal(t2.enAttenteRelanceScroll, undefined);
  assert.equal(t2.relanceScroll, null);
  assert.equal(t2.scrollConsomme, false);
});

// ---------------------------------------------------------------------------
// corruption.js — Mutations subtiles (p. 66), Tainted Vessel, Tainted, Fortify Sanctity
// ---------------------------------------------------------------------------

test('TABLE_MUTATIONS_SUBTILES (p. 66) : 10 plages couvrant 1-100, ids canoniques, 2 coquilles avec note', () => {
  assert.equal(TABLE_MUTATIONS_SUBTILES.length, 10);
  let attendu = 1;
  for (const e of TABLE_MUTATIONS_SUBTILES) {
    assert.equal(e.min, attendu);
    assert.equal(e.page, 66);
    const tablePos = e.positifTable === 'mutations' ? TABLE_MUTATIONS : TABLE_MALIGNITES;
    const tableNeg = e.negatifTable === 'mutations' ? TABLE_MUTATIONS : TABLE_MALIGNITES;
    assert.ok(tablePos.some(t => t.id === e.positif), `positif ${e.positif} canonique`);
    assert.ok(tableNeg.some(t => t.id === e.negatif), `négatif ${e.negatif} canonique`);
    attendu = e.max + 1;
  }
  assert.equal(attendu, 101); // couverture complète 01-100
  const coquilles = TABLE_MUTATIONS_SUBTILES.filter(e => e.noteCoquille);
  assert.equal(coquilles.length, 2); // les 2 coquilles imprimées p. 66 tranchées avec note visible
  assert.ok(coquilles[0].noteCoquille.includes('fascination-morbide')); // 61-70 : imprimé 56-60, Core p. 223 = 51-55
  assert.ok(coquilles[1].noteCoquille.includes('sang-ardent')); // 71-80 : imprimé 21-25, Core p. 222 = 31-35
});

test('consulterMutationSubtile (p. 66) : renvoie les ids canoniques + noteCoquille éventuelle', () => {
  const r1 = consulterMutationSubtile(5);
  assert.equal(r1.positif, 'propheties-sombres');
  assert.equal(r1.positifTable, 'malignites');
  assert.equal(r1.negatif, 'gout-de-cendre');
  assert.equal(r1.negatifTable, 'malignites');
  assert.equal(r1.noteCoquille, null);
  assert.equal(r1.page, 66);
  const r65 = consulterMutationSubtile(65); // plage 61-70, coquille
  assert.equal(r65.positif, 'brute-boursouflee');
  assert.equal(r65.negatif, 'fascination-morbide');
  assert.ok(r65.noteCoquille.includes('fascination-morbide'));
  const r75 = consulterMutationSubtile(75); // plage 71-80, coquille
  assert.equal(r75.positif, 'regeneration-du-warp');
  assert.equal(r75.negatif, 'sang-ardent');
  assert.ok(r75.noteCoquille.includes('sang-ardent'));
  for (let v = 1; v <= 100; v++) assert.ok(consulterMutationSubtile(v)); // couverture 1-100
  assert.throws(() => consulterMutationSubtile(0), RangeError);
  assert.throws(() => consulterMutationSubtile(101), RangeError);
  // p. 66 : les deux colonnes sont deux listes indépendantes -> consultation par colonne
  const pos5 = consulterMutationSubtile(5, 'positif');
  assert.deepEqual([pos5.colonne, pos5.id, pos5.table, pos5.noteCoquille, pos5.page], ['positif', 'propheties-sombres', 'malignites', null, 66]);
  const neg5 = consulterMutationSubtile(5, 'negatif');
  assert.deepEqual([neg5.colonne, neg5.id, neg5.table], ['negatif', 'gout-de-cendre', 'malignites']);
  const neg65 = consulterMutationSubtile(65, 'negatif'); // plage 61-70, coquille
  assert.equal(neg65.id, 'fascination-morbide');
  assert.ok(neg65.noteCoquille.includes('fascination-morbide'));
  const pos75 = consulterMutationSubtile(75, 'positif'); // plage 71-80
  assert.equal(pos75.id, 'regeneration-du-warp');
  assert.equal(pos75.table, 'mutations');
  assert.throws(() => consulterMutationSubtile(5, 'bidule'), RangeError);
});

test('resoudreExpositionCorruption + inspiredDefiance (p. 65, 221) : Avantage si Discipline/Endurance, pas si Tech', () => {
  const acteur = { id: 'a', carac: { FM: 40 }, competences: { Discipline: 50, Tech: 50 }, corruption: 0 };
  // Sans le talent : jet 72 -> échec, gain mineur = 1, p. 221
  const sans = resoudreExpositionCorruption({ acteur, niveau: 'mineure' }, desScriptes({ d100: [72] }));
  assert.equal(sans.enAttenteInversion, false);
  assert.equal(sans.gain, 1);
  // Avec inspiredDefiance (p. 65) : Avantage -> jet 72 inversible (27), choix requis sans optionId
  const avec = resoudreExpositionCorruption({ acteur, niveau: 'mineure', inspiredDefiance: true }, desScriptes({ d100: [72] }));
  assert.equal(avec.enAttenteInversion, true);
  // Origine technologique (compétence Tech) : le talent ne s'applique pas, p. 65 (Fortitude/Discipline seulement)
  const tech = resoudreExpositionCorruption({ acteur, niveau: 'mineure', origine: 'technologique', inspiredDefiance: true }, desScriptes({ d100: [72] }));
  assert.equal(tech.enAttenteInversion, false);
});

test('resoudreTestSeuilCorruption : dissolution standard (p. 224), taintedVessel (p. 67), mutations subtiles (p. 66)', () => {
  const acteur = () => ({
    id: 'a', carac: { FM: 40, E: 30 }, competences: { Discipline: 20 },
    corruption: 8, mutations: [], malignites: [], perilsTech: []
  });
  // Chemin standard inchangé : échec 90, 1d10 = 4 (pair -> Mutation p. 222), 1d100 = 30
  const des = desScriptes({ d100: [90, 30], lancer: [['1d10', 4]] });
  // RV3 : forgerAme: false explicite — la dissolution s'applique directement (choix « Forger son âme » après le tirage, p. 220)
  const r0 = resoudreTestSeuilCorruption({ acteur: acteur(), forgerAme: false }, des);
  assert.equal(r0.resiste, false);
  assert.equal(r0.perteCorruption, 4); // BFM retiré, p. 224
  assert.equal(r0.acteur.corruption, 4);
  assert.equal(r0.dissolution.type, 'mutation');
  assert.equal(r0.dissolution.entree.id, 'bouche-supplementaire'); // 26-30, p. 222
  assert.deepEqual(r0.acteur.mutations, ['bouche-supplementaire']);
  assert.equal(r0.immuniseMutation, false);
  // Tainted Vessel (p. 67) : perte de Corruption oui, mais aucune mutation/malignité (aucun dé de table)
  const desT = desScriptes({ d100: [90] });
  const r1 = resoudreTestSeuilCorruption({ acteur: acteur(), taintedVessel: true }, desT);
  assert.equal(r1.dissolution, null);
  assert.equal(r1.immuniseMutation, true);
  assert.equal(r1.perteCorruption, 4);
  assert.equal(r1.acteur.corruption, 4);
  assert.equal(desT.restants().d100, 0); // aucun jet de table consommé
  // Subtle Mutation (p. 66) : DEUX 1d100 indépendants (un par colonne) — 65/65 -> brute-boursouflee + fascination-morbide (coquille notée)
  const r2 = resoudreTestSeuilCorruption({ acteur: acteur(), utiliserMutationsSubtiles: true }, desScriptes({ d100: [90, 65, 65] }));
  assert.equal(r2.dissolution.type, 'mutations-subtiles');
  assert.equal(r2.dissolution.jetD100Positif, 65);
  assert.equal(r2.dissolution.jetD100Negatif, 65);
  assert.equal(r2.dissolution.positif, 'brute-boursouflee');
  assert.equal(r2.dissolution.negatif, 'fascination-morbide');
  assert.ok(r2.dissolution.noteCoquille.includes('fascination-morbide'));
  assert.equal(r2.dissolution.page, 66);
  // RV9-B (p. 220 + IPG p. 66) : la paire est une mutation tirée -> forgerAme absent = attente,
  // l'acteur reste inchangé, la paire est portée par acteurApres
  assert.equal(r2.enAttenteForgerAme, true);
  assert.deepEqual(r2.acteur.mutations, []);
  assert.deepEqual(r2.acteur.malignites, []);
  assert.deepEqual(r2.acteurApres.mutations, ['brute-boursouflee']);
  assert.deepEqual(r2.acteurApres.malignites, ['fascination-morbide']);
  // Colonnes indépendantes : positif 30 (inhuman beauty) + négatif 75 (sang-ardent, coquille) -> deux ids de deux lignes différentes
  const r2b = resoudreTestSeuilCorruption({ acteur: acteur(), utiliserMutationsSubtiles: true }, desScriptes({ d100: [90, 30, 75] }));
  assert.equal(r2b.dissolution.positif, 'beaute-inhumaine'); // ligne 21-30
  assert.equal(r2b.dissolution.negatif, 'sang-ardent'); // ligne 71-80, coquille
  assert.ok(r2b.dissolution.noteCoquille.includes('sang-ardent'));
  assert.equal(r2b.enAttenteForgerAme, true); // p. 220 + IPG p. 66 : attente, acteur inchangé
  assert.deepEqual(r2b.acteurApres.mutations, ['beaute-inhumaine', 'sang-ardent']);
  assert.deepEqual(r2b.acteurApres.malignites, []);
  // Relance de la SEULE colonne en doublon (p. 66 + p. 224) : 'brute-boursouflee' déjà possédée ->
  // seule la colonne positive est relancée (65 -> 30), la colonne négative 75 est conservée telle quelle
  const a3 = { ...acteur(), mutations: ['brute-boursouflee'], malignites: ['fascination-morbide'] };
  const r3 = resoudreTestSeuilCorruption({ acteur: a3, utiliserMutationsSubtiles: true }, desScriptes({ d100: [90, 65, 30, 75] }));
  assert.equal(r3.dissolution.relancesPositif, 1); // colonne positive relancée une fois
  assert.equal(r3.dissolution.relancesNegatif, 0); // colonne négative non relancée (75 -> sang-ardent, non possédé)
  assert.equal(r3.dissolution.relances, 1);
  assert.equal(r3.dissolution.jetD100Positif, 30);
  assert.equal(r3.dissolution.jetD100Negatif, 75);
  assert.equal(r3.dissolution.positif, 'beaute-inhumaine');
  assert.equal(r3.dissolution.negatif, 'sang-ardent');
  // Doublon sur les deux colonnes : chaque colonne est relancée indépendamment (p. 66 + p. 224)
  const a4 = { ...acteur(), mutations: ['brute-boursouflee', 'fascination-morbide'] };
  const r4 = resoudreTestSeuilCorruption({ acteur: a4, utiliserMutationsSubtiles: true }, desScriptes({ d100: [90, 65, 71, 65, 5] }));
  assert.equal(r4.dissolution.relancesPositif, 1); // 65 -> doublon (brute-boursouflee) -> 71 -> regeneration-du-warp
  assert.equal(r4.dissolution.relancesNegatif, 1); // 65 -> doublon (fascination-morbide) -> 5 -> gout-de-cendre
  assert.equal(r4.dissolution.jetD100Positif, 71);
  assert.equal(r4.dissolution.jetD100Negatif, 5);
  assert.equal(r4.dissolution.positif, 'regeneration-du-warp');
  assert.equal(r4.dissolution.negatif, 'gout-de-cendre');
});

test('resoudreTirageDaemonblade (p. 80) : Discipline +0 à la dégainée, échec = +2 Corruption', () => {
  const acteur = { id: 'a', carac: { FM: 40 }, competences: { Discipline: 50 }, corruption: 3 };
  const ko = resoudreTirageDaemonblade({ acteur }, desScriptes({ d100: [90] }));
  assert.equal(ko.reussi, false);
  assert.equal(ko.gain, 2); // p. 80
  assert.equal(ko.corruptionApres, 5);
  assert.equal(ko.acteur.corruption, 5);
  assert.equal(ko.page, 80);
  const ok = resoudreTirageDaemonblade({ acteur }, desScriptes({ d100: [30] }));
  assert.equal(ok.reussi, true);
  assert.equal(ok.gain, 0);
  assert.equal(ok.corruptionApres, 3);
});

test('corruptionArmeTainted (p. 80) : +2 Corruption par Point de Destin dépensé/brûlé avec l’arme', () => {
  const acteur = { id: 'a', corruption: 3 };
  const r1 = corruptionArmeTainted(acteur, { depenseOuBruleDestin: true });
  assert.equal(r1.gain, 2);
  assert.equal(r1.corruptionApres, 5);
  assert.equal(r1.acteur.corruption, 5);
  assert.equal(acteur.corruption, 3); // entrée non mutée
  const r2 = corruptionArmeTainted(acteur, { depenseOuBruleDestin: false });
  assert.equal(r2.gain, 0);
  assert.equal(r2.page, 80);
});

test('resoudreFortifySanctity (p. 130) : difficultés selon gravité, max BE charges, succès annule l’exposition', () => {
  const acteur = { id: 'a', carac: { FM: 40, E: 35 }, competences: { 'Discipline (Sang-froid)': 50 } };
  const r1 = resoudreFortifySanctity({ acteur, niveau: 'mineure' }, desScriptes({ d100: [40] }));
  assert.equal(r1.difficulte, 'intermediaire'); // Challenging (+0), p. 130
  assert.equal(r1.reussi, true);
  assert.equal(r1.annuleExposition, true);
  assert.equal(r1.chargesMax, 3); // BE = 3 : autant d'expositions annulables que de blessures max réduites
  assert.equal(r1.page, 130);
  const r2 = resoudreFortifySanctity({ acteur, niveau: 'moderee' }, desScriptes({ d100: [40] }));
  assert.equal(r2.difficulte, 'difficile'); // Difficult (-10), p. 130
  const r3 = resoudreFortifySanctity({ acteur, niveau: 'majeure' }, desScriptes({ d100: [40] }));
  assert.equal(r3.difficulte, 'tres-ardu'); // Very Hard (-30), p. 130
  assert.equal(r3.reussi, false); // 40 contre seuil effectif 20 -> échec
  assert.equal(r3.annuleExposition, false);
  // Endurance (Douleur) : caractéristique de repli E (p. 92)
  const r4 = resoudreFortifySanctity({ acteur: { id: 'a', carac: { FM: 40, E: 35 }, competences: { 'Endurance (Douleur)': 35 } }, niveau: 'mineure', competence: 'Endurance (Douleur)' }, desScriptes({ d100: [30] }));
  assert.equal(r4.reussi, true);
  assert.equal(r4.test.seuil, 35);
  assert.throws(() => resoudreFortifySanctity({ acteur, niveau: 'enorme' }, desScriptes({})), RangeError);
});

// ---------------------------------------------------------------------------
// regles.js — Spécialisations (p. 62), 22 Talents sans XP (p. 63-67), combat IPG (p. 77-93)
// ---------------------------------------------------------------------------

test('SPECIALISATIONS_INQUISITION (p. 62) : 4 entrées sans XP', () => {
  assert.deepEqual(SPECIALISATIONS_INQUISITION.map(s => s.id), ['ordos-majeurs', 'xeno-argot', 'deguisement', 'usage-chimique']);
  for (const s of SPECIALISATIONS_INQUISITION) {
    assert.ok(!Object.keys(s).some(k => /xp/i.test(k)), `pas de champ XP sur ${s.id}`);
    assert.equal(s.source, 'IPG p. 62');
    assert.equal(typeof s.nomEn, 'string');
  }
  assert.equal(SPECIALISATIONS_INQUISITION[0].restreinte, true); // Ordos majeurs : (Various, Restricted), p. 62
  assert.equal(SPECIALISATIONS_INQUISITION[0].competence, 'Erudition'); // Lore (Int)
  assert.equal(SPECIALISATIONS_INQUISITION[2].opposePar, 'Intuition'); // Déguisement opposé par Intuition, p. 62
  assert.deepEqual(SPECIALISATIONS_INQUISITION[2].competences, ['Discrétion', 'Dextérité']); // Stealth/Dexterity (Ag)
});

test('TALENTS_INQUISITION_JOUEUR (p. 63-67) : exactement 22 entrées, ids exacts, aucun champ XP', () => {
  assert.deepEqual(TALENTS_INQUISITION_JOUEUR.map(t => t.id), [
    'amalathian-apprentice', 'apostle-of-the-lex', 'ballistic-forensics', 'blunt-force-authority',
    'clandestine', 'condemnors-boon', 'cult-infiltrator', 'cypherist',
    'familiar-bonded', 'gut-instinct', 'hardened-suspicion', 'inspired-defiance',
    'logical-liar', 'many-masks', 'security-augur', 'shadow-operative',
    'subtle-influencer', 'subtle-mutation', 'subtle-psyker', 'tainted-vessel',
    'unwavering-will', 'you-didnt-see-anything'
  ]);
  for (const t of TALENTS_INQUISITION_JOUEUR) {
    assert.ok(!Object.keys(t).some(k => /xp/i.test(k)), `pas de champ XP sur ${t.id}`);
    assert.equal(typeof t.nom, 'string');
    assert.equal(typeof t.nomEn, 'string');
    assert.equal(typeof t.resume, 'string');
    assert.match(t.source, /^IPG p\. 6[3-7]$/);
  }
  assert.equal(TALENTS_INQUISITION_JOUEUR.find(t => t.id === 'unwavering-will').source, 'IPG p. 67');
  assert.equal(TALENTS_INQUISITION_JOUEUR.find(t => t.id === 'subtle-mutation').source, 'IPG p. 66');
});

test('bonusFMUnwaveringWill (p. 67) : 1 Point de Destin, BFM doublé pour le reste de la rencontre', () => {
  assert.deepEqual(bonusFMUnwaveringWill({ carac: { FM: 45 } }), { bfm: 4, bfmDouble: 8, coutDestin: 1, page: 67 });
  assert.deepEqual(bonusFMUnwaveringWill({ carac: { FM: 28 } }), { bfm: 2, bfmDouble: 4, coutDestin: 1, page: 67 });
});

test('CHAMPS_FORCE (p. 92, 142) : icon-of-the-just 1d10+5 overload 15 type conversion ; refractor/conversion inchangés', () => {
  const icon = CHAMPS_FORCE['icon-of-the-just'];
  assert.equal(icon.protection, '1d10+5');
  assert.equal(icon.overload, 15);
  assert.equal(icon.type, 'conversion');
  assert.equal(icon.page, 92);
  // Flash aveuglant si >= 10 dégâts réduits (p. 92, comme conversion p. 142) ; 14 < overload 15
  const flash = resoudreChampForce({ champ: { id: 'icon-of-the-just', actif: true }, degatsEntrants: 14, lancer: () => 12 });
  assert.equal(flash.reduction, 12);
  assert.equal(flash.flashZone, true); // p. 92 : la Zone est aveuglée 1 round
  assert.equal(flash.degatsApresChamp, 2);
  assert.equal(flash.page, 92);
  assert.equal(flash.surcharge, false);
  // Surcharge à 15 dégâts entrants (p. 92) : dégâts annulés, champ hors service ; décision du MJ (27/11) :
  // un champ de type conversion qui annule ainsi 10 dégâts ou plus déclenche aussi son flash.
  const surcharge = resoudreChampForce({ champ: { id: 'icon-of-the-just', actif: true }, degatsEntrants: 15, lancer: () => 10 });
  assert.equal(surcharge.surcharge, true);
  assert.equal(surcharge.horsService, true);
  assert.equal(surcharge.flashZone, true);
  assert.equal(surcharge.page, 92);
  // Rétrocompatibilité : refractor inchangé (pas de flash), conversion flash à 10+ (p. 142) ; dégâts < overload
  const refr = resoudreChampForce({ champ: { id: 'refractor', actif: true }, degatsEntrants: 9, lancer: () => 5 });
  assert.equal(refr.reduction, 5);
  assert.equal(refr.degatsApresChamp, 4);
  assert.equal(refr.flashZone, false);
  assert.equal(refr.page, 142);
  const conv = resoudreChampForce({ champ: { id: 'conversion', actif: true }, degatsEntrants: 19, lancer: () => 12 });
  assert.equal(conv.reduction, 12);
  assert.equal(conv.degatsApresChamp, 7);
  assert.equal(conv.flashZone, true); // p. 142
  assert.equal(conv.page, 142);
  const convS = resoudreChampForce({ champ: { id: 'conversion', actif: true }, degatsEntrants: 20, lancer: () => 12 });
  assert.equal(convS.surcharge, true);
  assert.equal(convS.page, 142);
});

test('critiquesMax (p. 88, 109, 317) : option familier = BE malgré le rôle Troupe', () => {
  assert.equal(critiquesMax({ E: 45 }, 'troupe'), 0);
  assert.equal(critiquesMax({ E: 45 }, 'troupe', { familier: true }), 4); // p. 109
  assert.equal(critiquesMax({ E: 45 }, 'troupe', { techThrall: true }), 4); // PL p. 113, inchangé
  assert.equal(critiquesMax({ E: 45 }, 'elite'), 1);
  assert.equal(critiquesMax({ E: 45 }, 'pj'), 4);
});

test('bonusDegatsTaintedMalefic (p. 80, 84, 88) : +min(Corruption, BFM), doublé si Aetheric Hunger', () => {
  const acteur = { corruption: 7, carac: { FM: 45 } };
  assert.equal(bonusDegatsTaintedMalefic(acteur).bonus, 4); // min(7, 4)
  assert.equal(bonusDegatsTaintedMalefic(acteur, { aethericHunger: true }).bonus, 8); // quirk p. 80 : prime doublée
  assert.equal(bonusDegatsTaintedMalefic({ corruption: 2, carac: { FM: 45 } }).bonus, 2); // Corruption < BFM
  assert.equal(bonusDegatsTaintedMalefic({ carac: { FM: 45 } }).bonus, 0); // Corruption absente = 0
});

// Armes de l'Inquisition (lot 7B) : effets lus dans le champ `effets` des objets du catalogue, jamais
// dans un nom ; démons = champ `demon` (sans Seuil Warp, Core p. 353-354). Ids réels du catalogue.
const ARME = id => ARMES_INQUISITION[id];
const SANGUINAIRE = BESTIAIRE_CORE_4.find(p => p.id === 'sanguinaire'); // Core p. 351, « Medium Daemon (Khorne) »
const PRIMARIS = BESTIAIRE_CORE_1.find(p => p.id === 'primaris-psyker'); // Core p. 321, psyker
const ARBITRE = BESTIAIRE_CORE_1.find(p => p.id === 'arbitrator'); // Core p. 327

test('resoudreArmeGraviton (p. 83) : +armure en dégâts (inconditionnel), Endurance +0 seulement si la cible SUBIT des dégâts, -1/-2 DR armure/Heavy', () => {
  const cible = { competences: { Endurance: 50 }, carac: { E: 40 } };
  const r = resoudreArmeGraviton({ cible, armureCible: 4, degatsSubis: 3, jet: 90 });
  assert.equal(r.bonusDegats, 4); // +dégâts = armure de la cible, p. 83
  assert.equal(r.malusTest, -1); // armure -> -1 DR au test
  assert.equal(r.testRequis, true);
  assert.equal(r.aTerre, true); // échec -> à terre, p. 83
  assert.equal(resoudreArmeGraviton({ cible, armureCible: 4, armureLourde: true, degatsSubis: 3, jet: 90 }).malusTest, -2); // Heavy -> -2 DR
  assert.equal(resoudreArmeGraviton({ cible, armureCible: 4, degatsSubis: 3, jet: 30 }).aTerre, false);
  assert.equal(resoudreArmeGraviton({ cible, armureCible: 0, degatsSubis: 3, jet: 90 }).malusTest, 0); // sans armure : pas de malus
  // « Any creature that takes damage » : 0 dégât subi (après réductions) -> pas de test, bonus quand même
  const sansDegats = resoudreArmeGraviton({ cible, armureCible: 4, degatsSubis: 0, jet: 90 });
  assert.equal(sansDegats.bonusDegats, 4);
  assert.equal(sansDegats.testRequis, false);
  assert.equal(sansDegats.test, null);
  assert.equal(sansDegats.aTerre, false);
});

test('resoudreArmeXenophase / armureXenophase (p. 79, 81) : ignore au moins la moitié de armure/champ/pouvoir', () => {
  const r = resoudreArmeXenophase({ armure: 5, champForce: 4, pouvoirPsychique: 7 });
  assert.equal(r.armureRestante, 2);
  assert.equal(r.champForceRestant, 2);
  assert.equal(r.pouvoirPsychiqueRestant, 3);
  assert.equal(r.page, 79);
  assert.equal(armureXenophase({ armureTotale: 12, armureApresPenetrant: 8 }), 6); // moitié de 12
  assert.equal(armureXenophase({ armureTotale: 5, armureApresPenetrant: 1 }), 1); // Pénétrant (4) fait mieux
});

test('resoudreArmeDaemonbane (p. 77-78) : effets du catalogue — Nemesis, Marteau démoniaque, Bâton de vrai nom', () => {
  const psyker = { psyker: { assermente: false }, chargeWarp: 3 };
  const demon = { ...SANGUINAIRE }; // Discipline absente -> FM 40
  const nemesis = resoudreArmeDaemonbane({ attaquant: psyker, cible: demon, arme: ARME('marteau-nemesis-une-main'), jetDiscipline: 90 });
  assert.equal(nemesis.annuleBonusArmureDaemon, true); // p. 77-78
  assert.equal(nemesis.bonusDegatsWarp, 6); // 3 x 2 contre un démon, p. 78
  assert.equal(nemesis.testDisciplineRequis, true);
  assert.equal(nemesis.detruit, true);
  assert.equal(resoudreArmeDaemonbane({ attaquant: psyker, cible: demon, arme: ARME('marteau-nemesis-une-main'), jetDiscipline: 30 }).detruit, false);
  // l'ancien moteur exigeait `psyker === true` : un statut psyker objet (profils réels) ou le talent Psyker suffisent
  assert.equal(resoudreArmeDaemonbane({ attaquant: { talents: ['psyker'], chargeWarp: 2 }, cible: ARBITRE, arme: ARME('marteau-nemesis-une-main') }).bonusDegatsWarp, 2);
  assert.equal(resoudreArmeDaemonbane({ attaquant: { chargeWarp: 3 }, cible: demon, arme: ARME('marteau-nemesis-une-main') }).bonusDegatsWarp, 0); // non-psyker
  const marteau = resoudreArmeDaemonbane({ attaquant: psyker, cible: demon, arme: ARME('marteau-daemoniaque-une-main') });
  assert.equal(marteau.annuleBonusArmureDaemon, true); // p. 77
  assert.equal(marteau.bonusDegatsWarp, 0);
  assert.equal(marteau.testDisciplineRequis, false);
  assert.equal(resoudreArmeDaemonbane({ attaquant: psyker, cible: ARBITRE, arme: ARME('marteau-nemesis-une-main') }).annuleBonusArmureDaemon, false);
  assert.equal(resoudreArmeDaemonbane({ attaquant: psyker, cible: ARBITRE, arme: ARME('marteau-nemesis-une-main') }).bonusDegatsWarp, 3); // x1 hors démon
  // Bâton de vrai nom : test seulement si le nom du démon est gravé ; arme de force seulement avec l'effet
  const baton = ARME('baton-de-vrai-nom');
  assert.equal(resoudreArmeDaemonbane({ attaquant: psyker, cible: demon, arme: baton, jetDiscipline: 90 }).testDisciplineRequis, false);
  const grave = resoudreArmeDaemonbane({ attaquant: psyker, cible: demon, arme: baton, jetDiscipline: 90, vraiNomGrave: true });
  assert.equal(grave.detruit, true);
  assert.equal(grave.bonusDegatsWarp, 0); // p. 78 : « Some Truename Staves can be Force Weapons »
  const batonDeForce = { ...baton, effets: [...baton.effets, { id: 'arme-de-force', page: 78 }] };
  assert.equal(resoudreArmeDaemonbane({ attaquant: psyker, cible: demon, arme: batonDeForce }).bonusDegatsWarp, 6);
  // une arme sans `effets` n'a aucun effet, quel que soit son nom
  assert.equal(resoudreArmeDaemonbane({ attaquant: psyker, cible: demon, arme: { id: 'marteau-nemesis-une-main', nom: 'Marteau nemesis' } }).bonusDegatsWarp, 0);
});

test('modificateursCombatInquisition (p. 77-93) : lu dans `effets` (armes) et la munition choisie', () => {
  const att = { carac: { FM: 45, F: 40, Ag: 50 }, corruption: 7, chargeWarp: 0 };
  const m = (arme, cible = ARBITRE, extra = {}) => modificateursCombatInquisition({ arme: arme && ARMES_INQUISITION[arme], attaquant: att, cible, ...extra });
  assert.equal(m('fusil-shuriken').bonusDR, 1); // p. 84
  assert.equal(m('pistolet-shuriken-ipg').bonusDR, 1);
  assert.equal(m('lame-teleportee').ignoreDefensif, true); // p. 77
  assert.equal(m('epee-de-pouvoir-aeldari').caracDegats, 'Ag'); // p. 79 : la meilleure (BAg 5 > BF 4)
  assert.equal(m('epee-de-pouvoir-aeldari', ARBITRE, { caracDegats: 'F' }).caracDegats, 'F');
  assert.deepEqual(m('incinerateur', SANGUINAIRE).bonusDegats.map(b => [b.effet, b.valeur]), [['incinerateur', 4]]); // +BFM, p. 83
  assert.deepEqual(m('incinerateur', PRIMARIS).bonusDegats.map(b => b.valeur), [4]); // Seuil Warp
  assert.deepEqual(m('incinerateur').bonusDegats, []);
  assert.deepEqual(m('lame-corrompue').bonusDegats.map(b => [b.effet, b.valeur]), [['corrompue', 4]]); // min(7, BFM 4), p. 80
  assert.deepEqual(m('fusil-hell').bonusDegats.map(b => [b.effet, b.valeur]), [['malefique', 4]]); // p. 84
  assert.equal(m('pieu-de-pouvoir', PRIMARIS).enflammeSurTouche, true); // p. 79
  assert.equal(m('pieu-de-pouvoir', SANGUINAIRE).enflammeSurTouche, false); // un démon n'a pas de Seuil Warp
  assert.equal(m('pieu-de-pouvoir').enflammeSurTouche, false);
  assert.deepEqual(m('baton-null', { ...PRIMARIS, chargeWarp: 4 }).rend.map(r => r.valeur), [4]); // p. 79
  assert.equal(m('baton-null', PRIMARIS).perilsNull, true);
  assert.deepEqual(m('baton-null', SANGUINAIRE).rend, []);
  assert.equal(m('fusil-graviton').graviton, true);
  assert.equal(m('lame-xenophase').xenophase, true);
  assert.equal(m('psycannon').psycannon, true);
  // munitions (p. 88)
  const bolter = { id: 'bolter', famille: 'bolter' };
  const tirM = (munitionId, cible) => modificateursCombatInquisition({ arme: bolter, munitionId, attaquant: att, cible });
  assert.deepEqual(tirM('munitions-benites', SANGUINAIRE).bonusDegats.map(b => b.valeur), [4]);
  assert.deepEqual(tirM('munitions-benites', ARBITRE).bonusDegats, []);
  assert.equal(tirM('munitions-psybolt', PRIMARIS).doublerApresReductions, true);
  assert.equal(tirM('munitions-psybolt', SANGUINAIRE).doublerApresReductions, true);
  assert.equal(tirM('munitions-psybolt', ARBITRE).doublerApresReductions, false);
  assert.deepEqual(tirM('pieu-purgatus', SANGUINAIRE).rend.map(r => r.valeur), [4]); // Déchirant = BFM
  assert.deepEqual(tirM('pieu-argente', SANGUINAIRE).inflict.map(i => i.etat), ['sonne']);
  assert.deepEqual(tirM('pieu-argente', ARBITRE).inflict, []);
  assert.deepEqual(tirM('pieu-empoisonne', ARBITRE).inflict.map(i => i.etat), ['empoisonne']);
  assert.deepEqual(tirM('munitions-corrompues', ARBITRE).bonusDegats.map(b => b.valeur), [4]);
  // aucun effet : tout neutre
  const vide = modificateursCombatInquisition({ arme: { id: 'fusil-shuriken', nom: 'Fusil shuriken' }, attaquant: att, cible: SANGUINAIRE });
  assert.deepEqual([vide.bonusDR, vide.ignoreDefensif, vide.caracDegats, vide.bonusDegats, vide.doublerApresReductions, vide.rend, vide.inflict, vide.enflammeSurTouche, vide.perilsNull, vide.graviton, vide.xenophase, vide.psycannon],
    [0, false, null, [], false, [], [], false, false, false, false, false]);
});

test('malusProtectionsAntiWarp (p. 92-93) : démon ou créature à Seuil Warp contre le porteur, le plus fort ; Armure gravée démons seulement', () => {
  const porteur = protections => ({ protections });
  const psy = PRIMARIS;
  assert.equal(malusProtectionsAntiWarp(SANGUINAIRE, porteur(['crusader-storm-shield'])).malus, -10); // p. 92
  assert.equal(malusProtectionsAntiWarp(psy, porteur(['crusader-storm-shield'])).malus, -10); // Seuil Warp
  assert.equal(malusProtectionsAntiWarp(psy, porteur(['crusader-storm-shield', 'praesidium-protectiva'])).malus, -20); // le plus fort
  assert.equal(malusProtectionsAntiWarp(psy, porteur(['praesidium-protectiva', 'crusader-storm-shield'])).malus, -20); // quel que soit l'ordre, jamais cumulés
  assert.equal(malusProtectionsAntiWarp(SANGUINAIRE, porteur(['warded-armour', 'truesilver-weave'])).malus, -10);
  assert.equal(malusProtectionsAntiWarp(psy, porteur(['warded-armour'])).malus, 0); // démons seulement, p. 93
  assert.equal(malusProtectionsAntiWarp(SANGUINAIRE, { champForce: { id: 'icon-of-the-just' } }).malus, -20); // p. 92
  assert.equal(malusProtectionsAntiWarp(SANGUINAIRE, { bouclier: { id: 'praesidium-protectiva', rating: 6 } }).protectionId, 'praesidium-protectiva');
  assert.equal(malusProtectionsAntiWarp(ARBITRE, porteur(['icon-of-the-just'])).malus, 0); // attaquant ordinaire
  assert.equal(malusProtectionsAntiWarp(SANGUINAIRE, {}).malus, 0); // absent = rien
  assert.equal(imposeDesavantageManifestation(porteur(['warded-armour'])), true); // p. 93
  assert.equal(imposeDesavantageManifestation(porteur(['truesilver-weave'])), false);
});
