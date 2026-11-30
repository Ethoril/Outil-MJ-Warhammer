// Imperium Maledictum : moteur Corruption (lot I11) — expositions et seuil (Core p. 220-221),
// Dissolution, Mutations (p. 222), Malignités (p. 223), Limite de l'âme (p. 224), Absolution (p. 225),
// Rites binaires et Tech Fumbles (PL p. 122-125), Corruption technologique (PL p. 126-127),
// Périls de la Technologie (PL p. 128), Noosphère (PL p. 97, 129-131).
// Toutes les valeurs sont relues des pages citées (page PDF = page imprimée) ; paraphrases en français.
import { test } from 'node:test';
import { strict as assert } from 'node:assert';
import {
  EXPOSITIONS_CORRUPTION,
  TABLE_MUTATIONS, TABLE_MALIGNITES, TABLE_TECH_FUMBLES, TABLE_PERILS_TECHNOLOGIE,
  consulterMutation, consulterMalignite, consulterTechFumble, consulterPerilTechnologie,
  seuilCorruptionDe, niveauExpositionEffectif, resoudreExpositionCorruption,
  resoudreTestSeuilCorruption, appliquerAbsolution,
  resoudreRiteBinaire, aDataTetherNoospherique, connexionNoosphere, duelNoospherique
} from '../../../imperium/corruption.js';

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

/** Acteur d'exemple : FM 35 (BFM 3), E 40 (BE 4) -> seuil de Corruption 7 (p. 221). */
function acteur(extra = {}) {
  return {
    id: 'ac', nom: 'Acolyte test',
    carac: { FM: 35, E: 40, Int: 30 },
    competences: { 'Discipline': 50, 'Endurance': 45, 'Tech': 55, 'Discipline (Sang-froid)': 45 },
    corruption: 0, mutations: [], malignites: [], perilsTech: [], augmetiques: [],
    ...extra
  };
}

// ---------------------------------------------------------------------------
// Constantes et tables (p. 221-223, PL p. 125, 128)
// ---------------------------------------------------------------------------

test('EXPOSITIONS_CORRUPTION (p. 221 ; PL p. 127) : mineure 1, moderee 2, majeure 4', () => {
  assert.deepEqual({ ...EXPOSITIONS_CORRUPTION }, { mineure: 1, moderee: 2, majeure: 4 });
});

/** Vérifie qu'une table couvre 1..100 sans trou ni recouvrement et que chaque jet 1..100 tombe dans une entrée. */
function assertCouverture(table, page) {
  assert.ok(table.length > 0);
  assert.equal(table[0].min, 1, 'la table commence à 1');
  assert.equal(table[table.length - 1].max, 100, 'la table finit à 100');
  for (let i = 0; i < table.length; i++) {
    const e = table[i];
    assert.equal(e.page, page);
    assert.ok(Number.isInteger(e.min) && Number.isInteger(e.max) && e.min <= e.max, `plage valide : ${e.id}`);
    if (i > 0) assert.equal(e.min, table[i - 1].max + 1, `pas de trou ni recouvrement avant ${e.id}`);
    assert.equal(typeof e.id, 'string');
    assert.equal(typeof e.nom, 'string');
    assert.equal(typeof e.resume, 'string');
    assert.ok(e.resume.length > 0);
  }
}

test('TABLE_MUTATIONS (p. 222) : 20 plages de 01-05 a 96-00, couverture complete de 1..100', () => {
  assertCouverture(TABLE_MUTATIONS, 222);
  assert.deepEqual(TABLE_MUTATIONS.map(e => `${e.min}-${e.max}:${e.id}`), [
    '1-5:marque-de-sorciere', '6-10:corps-deperissant', '11-15:tentacule-cinglant',
    '16-20:beaute-inhumaine', '21-25:peau-de-fer', '26-30:bouche-supplementaire',
    '31-35:sang-ardent', '36-40:ombre-vivante', '41-45:brute-boursouflee',
    '46-50:oeil-supplementaire', '51-55:cornes-torsadees', '56-60:visage-demoniaque',
    '61-65:jambes-digitigrades', '66-70:plumes', '71-75:griffes-du-warp',
    '76-80:irregularite-photonique', '81-85:plaie-purulente', '86-90:langue-ballante',
    '91-95:chair-metal', '96-100:regeneration-du-warp'
  ]);
  for (let j = 1; j <= 100; j++) {
    const e = consulterMutation(j);
    assert.ok(j >= e.min && j <= e.max, `jet ${j} -> ${e.id}`);
  }
  assert.equal(consulterMutation(1).id, 'marque-de-sorciere');
  assert.equal(consulterMutation(100).id, 'regeneration-du-warp');
  assert.throws(() => consulterMutation(0), RangeError);
  assert.throws(() => consulterMutation(101), RangeError);
});

test('TABLE_MALIGNITES (p. 223) : 20 plages de 01-05 a 96-00, couverture complete de 1..100', () => {
  assertCouverture(TABLE_MALIGNITES, 223);
  assert.deepEqual(TABLE_MALIGNITES.map(e => `${e.min}-${e.max}:${e.id}`), [
    '1-5:coeur-noir', '6-10:envies-affreuses', '11-15:obsession-devorante',
    '16-20:malchanceux', '21-25:nausee-irrationnelle', '26-30:paranoia-inebranlable',
    '31-35:murmures-sombres', '36-40:souvenirs-fantomes', '41-45:peur-irrationnelle',
    '46-50:absences', '51-55:fascination-morbide', '56-60:rouages-dans-les-rouages',
    '61-65:demangeaison-inextirpable', '66-70:sens-du-warp', '71-75:les-yeux',
    '76-80:regard-du-vide', '81-85:gout-de-cendre', '86-90:propheties-sombres',
    '91-95:patron-du-warp', '96-100:eveil-psychique'
  ]);
  for (let j = 1; j <= 100; j++) {
    const e = consulterMalignite(j);
    assert.ok(j >= e.min && j <= e.max, `jet ${j} -> ${e.id}`);
  }
  assert.equal(consulterMalignite(50).id, 'absences');
  assert.equal(consulterMalignite(96).id, 'eveil-psychique');
  assert.throws(() => consulterMalignite(0), RangeError);
});

test('TABLE_TECH_FUMBLES (PL p. 125) : 14 plages de 1-7 a 96-00, couverture complete de 1..100', () => {
  assertCouverture(TABLE_TECH_FUMBLES, 125);
  assert.deepEqual(TABLE_TECH_FUMBLES.map(e => `${e.min}-${e.max}:${e.id}`), [
    '1-7:crissement-binharic', '8-14:defaut-augmetique', '15-21:foi-ebranlee',
    '22-29:redemarrage-systeme', '30-36:fumee-de-deplaisir', '37-44:decharge-de-la-force-motrice',
    '45-52:force-motrice-immobilisee', '53-60:surchauffe-violente', '61-66:etincelles',
    '67-71:arret-augmetique', '72-80:fumee-toxique', '81-90:la-chair-est-faible',
    '91-95:effondrement-du-systeme', '96-100:defaillance-en-cascade'
  ]);
  for (let j = 1; j <= 100; j++) {
    const e = consulterTechFumble(j);
    assert.ok(j >= e.min && j <= e.max, `jet ${j} -> ${e.id}`);
  }
  assert.equal(consulterTechFumble(1).id, 'crissement-binharic');
  assert.equal(consulterTechFumble(90).id, 'la-chair-est-faible'); // 81-90 : Exposition mineure a la Corruption (p. 127)
  assert.equal(consulterTechFumble(100).id, 'defaillance-en-cascade');
  assert.throws(() => consulterTechFumble(0), RangeError);
});

test('TABLE_PERILS_TECHNOLOGIE (PL p. 128) : 20 plages de 01-05 a 96-00, couverture complete de 1..100', () => {
  assertCouverture(TABLE_PERILS_TECHNOLOGIE, 128);
  // Extraction PDF décalée d'une ligne : chaque étiquette de plage est accolée au nom de l'entrée suivante
  assert.deepEqual(TABLE_PERILS_TECHNOLOGIE.map(e => `${e.min}-${e.max}:${e.id}`), [
    '1-5:binaires-contamines', '6-10:raison-circulaire', '11-15:voix-des-morts',
    '16-20:pourriture-des-donnees', '21-25:donnees-tentatrices', '26-30:programmation-dominante',
    '31-35:sequence-de-verrouillage', '36-40:fantome-augmetique', '41-45:addiction-aux-donnees',
    '46-50:charge-meurtriere', '51-55:arret-aleatoire', '56-60:traces-xenotech',
    '61-65:paroles-des-morts', '66-70:saturation-radioactive', '71-75:la-chair-est-faible',
    '76-80:aveugle-a-la-corruption', '81-85:discours-deraille', '86-90:rejet-augmetique',
    '91-95:chair-depensable', '96-100:esprit-de-fer'
  ]);
  for (let j = 1; j <= 100; j++) {
    const e = consulterPerilTechnologie(j);
    assert.ok(j >= e.min && j <= e.max, `jet ${j} -> ${e.id}`);
  }
  assert.equal(consulterPerilTechnologie(3).id, 'binaires-contamines');
  assert.equal(consulterPerilTechnologie(100).id, 'esprit-de-fer');
  assert.throws(() => consulterPerilTechnologie(101), RangeError);
});

// ---------------------------------------------------------------------------
// Seuil de Corruption et réduction Tech-Adept (p. 221 ; PL p. 126-127)
// ---------------------------------------------------------------------------

test('seuilCorruptionDe = bonus de FM + bonus de E (p. 221)', () => {
  assert.equal(seuilCorruptionDe(acteur()), 7); // FM 35 -> 3, E 40 -> 4
  assert.equal(seuilCorruptionDe(acteur({ carac: { FM: 20, E: 20 } })), 4);
  assert.equal(seuilCorruptionDe(acteur({ carac: {} })), 0); // champs absents lus comme vides
});

test('niveauExpositionEffectif (PL p. 126) : >= 2 augmétiques reduit d\'un cran, sauf origine technologique (PL p. 126-127)', () => {
  // Tech-Adept avec au moins 2 augmétiques : majeure -> moderee -> mineure -> aucune
  assert.equal(niveauExpositionEffectif('majeure', { origine: 'ordinaire', nbAugmetiques: 2 }), 'moderee');
  assert.equal(niveauExpositionEffectif('moderee', { origine: 'ordinaire', nbAugmetiques: 3 }), 'mineure');
  assert.equal(niveauExpositionEffectif('mineure', { origine: 'ordinaire', nbAugmetiques: 2 }), 'aucune');
  assert.equal(niveauExpositionEffectif('aucune', { origine: 'ordinaire', nbAugmetiques: 5 }), 'aucune');
  // moins de 2 augmétiques : aucune réduction
  assert.equal(niveauExpositionEffectif('majeure', { origine: 'ordinaire', nbAugmetiques: 1 }), 'majeure');
  assert.equal(niveauExpositionEffectif('majeure', { origine: 'ordinaire', nbAugmetiques: 0 }), 'majeure');
  assert.equal(niveauExpositionEffectif('majeure', { origine: 'ordinaire' }), 'majeure');
  // origine technologique : jamais de réduction, même avec 5 augmétiques (PL p. 126-127)
  assert.equal(niveauExpositionEffectif('majeure', { origine: 'technologique', nbAugmetiques: 5 }), 'majeure');
  assert.equal(niveauExpositionEffectif('mineure', { origine: 'technologique', nbAugmetiques: 2 }), 'mineure');
  assert.throws(() => niveauExpositionEffectif('excessive', {}), RangeError);
});

// ---------------------------------------------------------------------------
// Exposition à la Corruption (p. 221 ; PL p. 126-127)
// ---------------------------------------------------------------------------

test('resoudreExpositionCorruption : echec -> gain integral ; succes -> gain reduit du DR (min 0, p. 221)', () => {
  // Discipline 50, jet 90 -> DR -4, echec : gain integral de l'exposition moderee (2)
  const echec = resoudreExpositionCorruption({ acteur: acteur(), niveau: 'moderee' }, desScriptes({ d100: [90] }));
  assert.equal(echec.gain, 2);
  assert.equal(echec.corruptionApres, 2);
  assert.equal(echec.depasseSeuil, false); // 2 <= seuil 7
  assert.equal(echec.test.reussi, false);
  assert.equal(echec.niveauEffectif, 'moderee');
  // Discipline 50, jet 41 -> DR +1, succes : gain = max(0, 2 - 1) = 1 (p. 221)
  const succes = resoudreExpositionCorruption({ acteur: acteur(), niveau: 'moderee' }, desScriptes({ d100: [41] }));
  assert.equal(succes.gain, 1);
  assert.equal(succes.test.dr, 1);
  assert.equal(succes.test.reussi, true);
  // DR superieur au gain : mineure avec DR +4 -> gain 0 (min 0, p. 221)
  const reduit = resoudreExpositionCorruption({ acteur: acteur(), niveau: 'mineure' }, desScriptes({ d100: [10] }));
  assert.equal(reduit.test.dr, 4);
  assert.equal(reduit.gain, 0);
  assert.equal(reduit.corruptionApres, 0);
});

test('resoudreExpositionCorruption : depasseSeuil quand corruptionApres > BFM + BE (p. 221)', () => {
  // corruption 5 + majeure (4) en echec = 9 > seuil 7 -> danger de succomber
  const r = resoudreExpositionCorruption({ acteur: acteur({ corruption: 5 }), niveau: 'majeure' }, desScriptes({ d100: [90] }));
  assert.equal(r.gain, 4);
  assert.equal(r.corruptionApres, 9);
  assert.equal(r.depasseSeuil, true);
});

test('resoudreExpositionCorruption : Tech-Adept >= 2 augmetiques, exposition mineure reduite a aucune -> gain 0 sans test (PL p. 126)', () => {
  const des = desScriptes({ d100: [42] });
  const r = resoudreExpositionCorruption(
    { acteur: acteur(), niveau: 'mineure', origine: 'ordinaire', nbAugmetiques: 2 },
    des
  );
  assert.equal(r.niveauEffectif, 'aucune');
  assert.equal(r.gain, 0);
  assert.equal(r.test, null);
  assert.equal(des.restants().d100, 1, 'aucun d100 consommé : pas de test de résistance (PL p. 126)');
});

test('resoudreExpositionCorruption : origine technologique jamais reduite, test de Tech (PL p. 126-127)', () => {
  // majeure + 5 augmétiques + origine technologique -> toujours majeure ; Tech 55, jet 30 -> DR +2
  const r = resoudreExpositionCorruption(
    { acteur: acteur(), niveau: 'majeure', origine: 'technologique', nbAugmetiques: 5, competenceResistance: 'Tech', caracFallback: 'Int' },
    desScriptes({ d100: [30] })
  );
  assert.equal(r.niveauEffectif, 'majeure');
  assert.equal(r.page, 126);
  assert.equal(r.test.reussi, true);
  assert.equal(r.gain, Math.max(0, 4 - 2)); // 2
});

test('resoudreExpositionCorruption : origine technologique sans competenceResistance -> test de Tech, repli Int (PL p. 126)', () => {
  const r = resoudreExpositionCorruption(
    { acteur: acteur(), niveau: 'moderee', origine: 'technologique' },
    desScriptes({ d100: [30] })
  );
  assert.equal(r.test.seuil, 55); // compétence Tech, pas Discipline 50
  assert.equal(r.test.reussi, true);
  assert.equal(r.gain, 0); // 2 - DR +2, min 0 (p. 221)
});

test('resoudreExpositionCorruption : competence Endurance sans caracFallback -> repli sur E (p. 92)', () => {
  const a = acteur({ competences: { 'Discipline': 50 } }); // compétence Endurance absente
  const r = resoudreExpositionCorruption(
    { acteur: a, niveau: 'mineure', competenceResistance: 'Endurance' },
    desScriptes({ d100: [90] })
  );
  assert.equal(r.test.seuil, 40); // caractéristique E, pas FM 35
});

test('resoudreExpositionCorruption : Avantage inversible -> enAttenteInversion, puis optionId accepte (p. 189)', () => {
  const enAttente = resoudreExpositionCorruption(
    { acteur: acteur(), niveau: 'majeure', avantages: ['faveur'] },
    desScriptes({ d100: [72] }) // 72 -> inverse 27, choix requis (p. 189)
  );
  assert.equal(enAttente.enAttenteInversion, true);
  assert.ok(enAttente.apercu.choixRequis);
  const choisi = resoudreExpositionCorruption(
    { acteur: acteur(), niveau: 'majeure', avantages: ['faveur'], optionId: 'reverse' },
    desScriptes({ d100: [72] })
  );
  assert.equal(choisi.enAttenteInversion, false);
  assert.equal(choisi.test.jet, 27); // jet inversé retenu
  assert.equal(choisi.test.reussi, true);
  assert.equal(choisi.gain, Math.max(0, 4 - choisi.test.dr));
});

// ---------------------------------------------------------------------------
// Test de seuil, Dissolution et Limite de l'âme (p. 220-224 ; PL p. 127-128)
// ---------------------------------------------------------------------------

test('resoudreTestSeuilCorruption : succes -> resiste, a retester au prochain gain (p. 221)', () => {
  // Discipline 50, jet 20 -> DR +3, succes ; corruption 10 > seuil 7 -> depasseSeuil signale
  const r = resoudreTestSeuilCorruption({ acteur: acteur({ corruption: 10 }) }, desScriptes({ d100: [20] }));
  assert.equal(r.resiste, true);
  assert.equal(r.dissolution, null);
  assert.equal(r.acteur.corruption, 10); // aucune perte en cas de succès
  assert.equal(r.depasseSeuil, true);
  assert.equal(r.progenitureChaos, false);
});

test('resoudreTestSeuilCorruption : echec + Forger son ame (Brûler 1 Destin, p. 220) -> ni mutation ni perte de Corruption', () => {
  // RV3 : p. 220, le choix se fait APRÈS le tirage — la Dissolution (1d10 + 1d100) est tirée et rapportée
  const des = desScriptes({ d100: [80, 3], lancer: [['1d10', 4]] });
  const r = resoudreTestSeuilCorruption(
    { acteur: acteur({ corruption: 10 }), forgerAme: true },
    des
  );
  assert.equal(r.resiste, false);
  assert.equal(r.forgerAme, true);
  assert.equal(r.dissolution.type, 'mutation'); // 4 est pair, p. 224
  assert.equal(r.dissolution.jetD10, 4);
  assert.equal(r.dissolution.jetD100, 3);
  assert.equal(r.dissolution.entree.id, 'marque-de-sorciere'); // 01-05, p. 222
  assert.equal(r.perteCorruption, 0); // p. 220 : on ne mutate pas, donc on ne perd aucune Corruption
  assert.equal(r.acteur.corruption, 10);
  assert.deepEqual(r.acteur.mutations, []); // la mutation tirée est refusée, acteur inchangé (p. 220)
  assert.equal(des.restants().lancer, 0, 'le 1d10 de la Dissolution est consommé avant le choix (p. 220)');
  assert.equal(des.restants().d100, 0);
});

test('resoudreTestSeuilCorruption : echec, 1d10 pair -> Mutation (p. 224), perte de BFM puis 1d100 (p. 222)', () => {
  const des = desScriptes({ d100: [80, 3], lancer: [['1d10', 4]] });
  // RV3 : forgerAme: false explicite, la dissolution s'applique directement (choix « Forger son âme » après le tirage, p. 220)
  const r = resoudreTestSeuilCorruption({ acteur: acteur({ corruption: 10 }), forgerAme: false }, des);
  assert.equal(r.resiste, false);
  assert.equal(r.perteCorruption, 3); // BFM 3 (p. 224 : on retire d'abord le bonus de FM)
  assert.equal(r.acteur.corruption, 7); // min 0
  assert.equal(r.dissolution.type, 'mutation'); // 4 est pair -> table Mutations p. 222
  assert.equal(r.dissolution.jetD10, 4);
  assert.equal(r.dissolution.jetD100, 3);
  assert.equal(r.dissolution.entree.id, 'marque-de-sorciere'); // 01-05, p. 222
  assert.equal(r.dissolution.page, 222);
  assert.deepEqual(r.acteur.mutations, ['marque-de-sorciere']);
  assert.equal(r.depasseSeuil, false); // après Dissolution : 10 - BFM 3 = 7 <= seuil 7 (p. 221, 224)
  assert.deepEqual(des.motifs, ['test-seuil-corruption', 'dissolution-type', 'table-mutation']);
});

test('resoudreTestSeuilCorruption : echec, 1d10 impair -> Malignite (p. 224, table p. 223)', () => {
  const r = resoudreTestSeuilCorruption(
    { acteur: acteur({ corruption: 5 }) },
    desScriptes({ d100: [80, 96], lancer: [['1d10', 7]] })
  );
  assert.equal(r.dissolution.type, 'malignite'); // 7 est impair -> table Malignities p. 223
  assert.equal(r.dissolution.entree.id, 'eveil-psychique'); // 96-00, p. 223
  assert.equal(r.dissolution.page, 223);
  assert.deepEqual(r.acteur.malignites, ['eveil-psychique']);
  assert.deepEqual(r.acteur.mutations, []);
  assert.equal(r.acteur.corruption, 2); // 5 - BFM 3
  assert.equal(r.depasseSeuil, false); // 2 <= seuil 7 après Dissolution (p. 221, 224)
});

test('resoudreTestSeuilCorruption : depasseSeuil réévalué après Dissolution (retrait du BFM, p. 224)', () => {
  // corruption 12 - BFM 3 = 9 > seuil 7 -> toujours au-delà du seuil après Dissolution
  // RV3 : forgerAme: false explicite (choix « Forger son âme » après le tirage, p. 220)
  const r = resoudreTestSeuilCorruption(
    { acteur: acteur({ corruption: 12 }), forgerAme: false },
    desScriptes({ d100: [80, 3], lancer: [['1d10', 4]] })
  );
  assert.equal(r.perteCorruption, 3);
  assert.equal(r.acteur.corruption, 9);
  assert.equal(r.depasseSeuil, true); // 9 > 7 (p. 221)
  // corruption 10 - BFM 3 = 7 <= seuil 7 -> le seuil n'est plus dépassé
  const r2 = resoudreTestSeuilCorruption(
    { acteur: acteur({ corruption: 10 }), forgerAme: false }, // RV3 : idem, p. 220
    desScriptes({ d100: [80, 3], lancer: [['1d10', 4]] })
  );
  assert.equal(r2.acteur.corruption, 7);
  assert.equal(r2.depasseSeuil, false); // 7 <= 7 (p. 221)
});

test('resoudreTestSeuilCorruption : relance d\'un resultat deja possede (p. 224)', () => {
  // l'acteur possède déjà la mutation 01-05 ; le premier 1d100 (4) tombe dessus -> on relance
  // RV3 : forgerAme: false explicite (p. 220)
  const r = resoudreTestSeuilCorruption(
    { acteur: acteur({ corruption: 8, mutations: ['marque-de-sorciere'] }), forgerAme: false },
    desScriptes({ d100: [80, 4, 50], lancer: [['1d10', 2]] })
  );
  assert.equal(r.dissolution.relances, 1);
  assert.equal(r.dissolution.jetD100, 50);
  assert.equal(r.dissolution.entree.id, 'oeil-supplementaire'); // 46-50, p. 222
  assert.deepEqual(r.acteur.mutations, ['marque-de-sorciere', 'oeil-supplementaire']);
});

test('resoudreTestSeuilCorruption : dissolution technologique (test de Tech, PL p. 127) -> Peril de la Technologie (PL p. 128), sans 1d10', () => {
  const des = desScriptes({ d100: [70, 96] });
  const r = resoudreTestSeuilCorruption(
    { acteur: acteur({ corruption: 8 }), competence: 'Tech', caracFallback: 'Int' },
    des
  );
  assert.equal(r.test.reussi, false); // Tech 55, jet 70 -> DR -2
  assert.equal(r.dissolution.type, 'peril-tech');
  assert.equal(r.dissolution.jetD100, 96);
  assert.equal(r.dissolution.entree.id, 'esprit-de-fer'); // 96-00, PL p. 128
  assert.equal(r.dissolution.page, 128);
  assert.deepEqual(r.acteur.perilsTech, ['esprit-de-fer']);
  assert.equal(r.acteur.corruption, 5); // 8 - BFM 3 (PL p. 127 : bonus de FM d'abord)
  assert.equal(des.restants().lancer, 0, 'aucun 1d10 : 1d100 direct sur la table PL p. 128');
  assert.deepEqual(des.motifs, ['test-seuil-corruption', 'table-peril-technologie']);
});

test('resoudreTestSeuilCorruption : origine technologique sans competence -> test de Tech, repli Int (PL p. 127)', () => {
  const r = resoudreTestSeuilCorruption(
    { acteur: acteur({ corruption: 8 }), origine: 'technologique' },
    desScriptes({ d100: [70, 96] })
  );
  assert.equal(r.test.seuil, 55); // compétence Tech, pas Discipline 50
  assert.equal(r.test.reussi, false); // jet 70 -> DR -2
  assert.equal(r.dissolution.type, 'peril-tech');
  assert.equal(r.dissolution.entree.id, 'esprit-de-fer'); // 96-00, PL p. 128
});

test('resoudreTestSeuilCorruption : competence Endurance sans caracFallback -> repli sur E (p. 92)', () => {
  const a = acteur({ corruption: 8, competences: { 'Discipline': 50 } }); // compétence Endurance absente
  const r = resoudreTestSeuilCorruption(
    { acteur: a, competence: 'Endurance' },
    desScriptes({ d100: [80, 3], lancer: [['1d10', 4]] })
  );
  assert.equal(r.test.seuil, 40); // caractéristique E, pas FM 35
  assert.equal(r.dissolution.type, 'mutation');
});

test('resoudreTestSeuilCorruption : Limite de l\'ame (p. 224) -> progenitureChaos (Chaos Spawn p. 345)', () => {
  // E 20 -> BE 2 : plus de 2 mutations -> l'âme sombre ; 3e mutation ajoutée par la dissolution
  // RV3 : forgerAme: false explicite (p. 220)
  const r = resoudreTestSeuilCorruption(
    { acteur: acteur({ carac: { FM: 20, E: 20, Int: 30 }, corruption: 8, mutations: ['m1', 'm2'] }), forgerAme: false },
    desScriptes({ d100: [80, 30], lancer: [['1d10', 6]] })
  );
  assert.equal(r.dissolution.entree.id, 'bouche-supplementaire'); // 26-30, p. 222
  assert.equal(r.acteur.mutations.length, 3);
  assert.equal(r.progenitureChaos, true); // 3 > BE 2 (p. 224)
  // et au-delà du bonus de FM pour les malignités : FM 20 -> BFM 2, 3 malignités -> progeniture
  const r2 = resoudreTestSeuilCorruption(
    { acteur: acteur({ carac: { FM: 20, E: 40, Int: 30 }, corruption: 8, malignites: ['x1', 'x2'] }) },
    desScriptes({ d100: [80, 40], lancer: [['1d10', 9]] })
  );
  assert.equal(r2.dissolution.type, 'malignite');
  assert.equal(r2.acteur.malignites.length, 3);
  assert.equal(r2.progenitureChaos, true); // 3 > BFM 2 (p. 224)
  // sous la limite : aucune progeniture
  const r3 = resoudreTestSeuilCorruption(
    { acteur: acteur({ corruption: 8 }) },
    desScriptes({ d100: [80, 40], lancer: [['1d10', 9]] })
  );
  assert.equal(r3.progenitureChaos, false);
});

test('resoudreTestSeuilCorruption : Avantage inversible -> enAttenteInversion (p. 189)', () => {
  const enAttente = resoudreTestSeuilCorruption(
    { acteur: acteur({ corruption: 10 }), avantages: ['faveur'] },
    desScriptes({ d100: [72] })
  );
  assert.equal(enAttente.enAttenteInversion, true);
  assert.ok(enAttente.apercu.choixRequis);
  const choisi = resoudreTestSeuilCorruption(
    { acteur: acteur({ corruption: 10 }), avantages: ['faveur'], optionId: 'reverse' },
    desScriptes({ d100: [72] })
  );
  assert.equal(choisi.enAttenteInversion, false);
  assert.equal(choisi.test.jet, 27);
  assert.equal(choisi.resiste, true); // 27 <= 50 : réussite après inversion
});

// ---------------------------------------------------------------------------
// Absolution (p. 225)
// ---------------------------------------------------------------------------

test('appliquerAbsolution (p. 225) : reduit la Corruption du montant, sans passer sous 0', () => {
  assert.deepEqual(appliquerAbsolution({ corruption: 5, montant: 3 }), { avant: 5, montant: 3, apres: 2, page: 225 });
  assert.equal(appliquerAbsolution({ corruption: 2, montant: 10 }).apres, 0); // min 0
  assert.equal(appliquerAbsolution({ corruption: 4, montant: 0 }).apres, 4);
  assert.equal(appliquerAbsolution({}).apres, 0); // champs absents lus comme vides
});

// ---------------------------------------------------------------------------
// Rites binaires et Tech Fumbles (PL p. 122-125)
// ---------------------------------------------------------------------------

test('resoudreRiteBinaire : succes sans maladresse -> pas de Tech Fumble (PL p. 122, 125)', () => {
  const r = resoudreRiteBinaire({ acteur: acteur() }, desScriptes({ d100: [30] })); // Tech 55, jet 30 -> DR +2
  assert.equal(r.test.reussi, true);
  assert.equal(r.maladresse, false);
  assert.equal(r.fumble, null);
  assert.equal(r.risqueExpositionCorruption, false);
});

test('resoudreRiteBinaire : 99-00 -> maladresse -> Tech Fumble sur nouveau 1d100 (PL p. 125)', () => {
  const des = desScriptes({ d100: [99, 37] });
  const r = resoudreRiteBinaire({ acteur: acteur() }, des);
  assert.equal(r.maladresse, true); // p. 188 : 99-00 toujours une maladresse
  assert.equal(r.fumble.jets.length, 1);
  assert.equal(r.fumble.jetRetenu, 37);
  assert.equal(r.fumble.entree.id, 'decharge-de-la-force-motrice'); // 37-44, PL p. 125
  assert.equal(r.fumble.doubleJet, false);
  assert.deepEqual(des.motifs, ['rite-binaire', 'tech-fumble']);
});

test('resoudreRiteBinaire : double en echec (66) -> maladresse (p. 213) -> Tech Fumble', () => {
  const r = resoudreRiteBinaire({ acteur: acteur() }, desScriptes({ d100: [66, 90] }));
  assert.equal(r.test.reussi, false); // Tech 55, 66 -> DR -1
  assert.equal(r.maladresse, true); // 66 est un double en échec
  assert.equal(r.fumble.entree.id, 'la-chair-est-faible'); // 81-90, PL p. 125
  assert.equal(r.risqueExpositionCorruption, true); // 81-90 = Exposition mineure a la Corruption, même sur objet impérial (PL p. 125, 127)
});

test('resoudreRiteBinaire : objet xenos sans maladresse -> risque d\'Exposition signale des la manipulation (PL p. 125, 126)', () => {
  const r = resoudreRiteBinaire(
    { acteur: acteur(), origineObjet: 'xenos' },
    desScriptes({ d100: [30] }) // Tech 55, jet 30 -> DR +2, réussite sans maladresse
  );
  assert.equal(r.test.reussi, true);
  assert.equal(r.maladresse, false);
  assert.equal(r.fumble, null); // pas de jet sur la table des Tech Fumbles sans maladresse
  assert.equal(r.risqueExpositionCorruption, true); // PL p. 125 : travailler avec de telles machines compte souvent comme une Exposition (p. 126)
});

test('resoudreRiteBinaire : objet xenos -> deux 1d100, on retient le plus eleve + risque d\'Exposition (PL p. 125)', () => {
  const r = resoudreRiteBinaire(
    { acteur: acteur(), origineObjet: 'xenos' },
    desScriptes({ d100: [100, 20, 85] })
  );
  assert.equal(r.maladresse, true); // 100 -> maladresse
  assert.equal(r.fumble.doubleJet, true);
  assert.deepEqual(r.fumble.jets, [20, 85]);
  assert.equal(r.fumble.jetRetenu, 85); // le plus élevé des deux (PL p. 125)
  assert.equal(r.fumble.entree.id, 'la-chair-est-faible'); // 81-90
  assert.equal(r.risqueExpositionCorruption, true); // PL p. 125 : aussi une Exposition a la Corruption (p. 126)
});

test('resoudreRiteBinaire : objet du Chaos -> idem ; objet imperium sans maladresse -> rien', () => {
  const chaos = resoudreRiteBinaire(
    { acteur: acteur(), origineObjet: 'chaos' },
    desScriptes({ d100: [66, 50, 60] }) // 66 : double en échec -> maladresse ; fumbles 50 puis 60 -> retient 60
  );
  assert.equal(chaos.maladresse, true);
  assert.equal(chaos.fumble.jetRetenu, 60);
  assert.equal(chaos.fumble.entree.id, 'surchauffe-violente'); // 53-60, PL p. 125
  assert.equal(chaos.risqueExpositionCorruption, true);
  // objet ordinary, test réussi (55 <= 55) : pas de maladresse, pas de risque signalé
  const ok = resoudreRiteBinaire(
    { acteur: acteur(), origineObjet: 'imperium' },
    desScriptes({ d100: [55] })
  );
  assert.equal(ok.test.reussi, true);
  assert.equal(ok.maladresse, false);
  assert.equal(ok.fumble, null);
  assert.equal(ok.risqueExpositionCorruption, false);
});

test('resoudreRiteBinaire : Avantage inversible -> enAttenteInversion (p. 189)', () => {
  const enAttente = resoudreRiteBinaire(
    { acteur: acteur(), avantages: ['rite-binaire'] },
    desScriptes({ d100: [72] })
  );
  assert.equal(enAttente.enAttenteInversion, true);
  assert.ok(enAttente.apercu.choixRequis);
});

// ---------------------------------------------------------------------------
// Noosphère (PL p. 97, 129-131)
// ---------------------------------------------------------------------------

test('aDataTetherNoospherique : detecte le data-tether noospherique (PL p. 97)', () => {
  assert.equal(aDataTetherNoospherique(acteur()), null);
  assert.equal(aDataTetherNoospherique(acteur({ augmetiques: ['cranial-circuit'] })), null);
  assert.equal(aDataTetherNoospherique(acteur({ augmetiques: ['noospheric-data-tether'] })), 'noospheric-data-tether');
  assert.equal(aDataTetherNoospherique(acteur({ augmetiques: [{ id: 'dt-1', nom: 'Data-tether noosphérique' }] }))?.id, 'dt-1');
});

test('connexionNoosphere : sans data-tether noospherique -> connexion refusee, aucun test (PL p. 131, regle dure p. 97)', () => {
  const des = desScriptes({ d100: [10] });
  const r = connexionNoosphere({ acteur: acteur() }, des);
  assert.equal(r.ok, false);
  assert.equal(r.connecte, false);
  assert.equal(r.raison, 'data-tether-noospherique-absent');
  assert.equal(r.test, null);
  assert.equal(des.restants().d100, 1, 'aucun d100 consommé');
});

test('connexionNoosphere : test Intermédiaire (+0) de Discipline (Sang-froid) (PL p. 131)', () => {
  const a = acteur({ augmetiques: ['noospheric-data-tether'] });
  const ok = connexionNoosphere({ acteur: a }, desScriptes({ d100: [20] })); // Sang-froid 45, jet 20 -> DR +2
  assert.equal(ok.ok, true);
  assert.equal(ok.connecte, true);
  assert.equal(ok.test.reussi, true);
  assert.equal(ok.page, 131);
  // echec : la noosphere rejette la connexion, on peut reessayer plus tard (PL p. 131)
  const ko = connexionNoosphere({ acteur: a }, desScriptes({ d100: [80] }));
  assert.equal(ko.ok, true);
  assert.equal(ko.connecte, false);
  assert.equal(ko.test.reussi, false);
});

test('duelNoospherique (PL p. 131) : test oppose, l\'echec inflige |drNet| blessures ignorant l\'armure', () => {
  const att = acteur({ id: 'att', competences: { 'Tech': 60 } });
  const def = acteur({ id: 'def', competences: { 'Tech': 40 } });
  // att jet 20 -> DR +4 ; def jet 50 -> DR -1 (echec) : att gagne, drNet 5
  const r = duelNoospherique({ attaquant: att, defenseur: def }, desScriptes({ d100: [20, 50] }));
  assert.equal(r.gagnant, 'attaquant');
  assert.equal(r.drNet, 5);
  assert.equal(r.attaquant.blessures, 0); // reussi
  assert.equal(r.defenseur.reussi, false);
  assert.equal(r.defenseur.blessures, 5); // |drNet|, en ignorant l'armure (PL p. 131)
  assert.equal(r.defenseur.ignoreArmure, true);
  assert.equal(r.defenseur.maladresse, false);
  assert.equal(r.defenseur.risqueCorruptionTechnologique, false);
  assert.equal(r.page, 131);
});

test('duelNoospherique : l\'attaquant qui echoue subit |drNet| blessures', () => {
  const att = acteur({ id: 'att', competences: { 'Tech': 60 } });
  const def = acteur({ id: 'def', competences: { 'Tech': 40 } });
  // att jet 90 -> DR -3 (echec) ; def jet 30 -> DR +1 : def gagne, drNet signé -4
  const r = duelNoospherique({ attaquant: att, defenseur: def }, desScriptes({ d100: [90, 30] }));
  assert.equal(r.gagnant, 'defenseur');
  assert.equal(r.drNet, -4); // drNet signé (init - adv, p. 190) ; blessures = |drNet|
  assert.equal(r.attaquant.blessures, 4);
  assert.equal(r.attaquant.ignoreArmure, true);
  assert.equal(r.defenseur.blessures, 0);
});

test('duelNoospherique : maladresse (99) -> risque de Corruption technologique (PL p. 131, p. 126)', () => {
  const att = acteur({ id: 'att', competences: { 'Tech': 60 } });
  const def = acteur({ id: 'def', competences: { 'Tech': 40 } });
  const r = duelNoospherique({ attaquant: att, defenseur: def }, desScriptes({ d100: [99, 30] }));
  assert.equal(r.gagnant, 'defenseur');
  assert.equal(r.attaquant.maladresse, true); // 99-00, p. 188
  assert.equal(r.attaquant.risqueCorruptionTechnologique, true); // PL p. 131
  assert.equal(r.attaquant.blessures, 4); // |drNet| = |-3 - (+1)| = 4, armure ignorée
});

test('duelNoospherique : egalite parfaite laissée au MJ (p. 190)', () => {
  const att = acteur({ id: 'att', competences: { 'Tech': 50 } });
  const def = acteur({ id: 'def', competences: { 'Tech': 50 } });
  const r = duelNoospherique({ attaquant: att, defenseur: def }, desScriptes({ d100: [30, 30] }));
  assert.equal(r.gagnant, null);
  assert.equal(r.perdant, null);
  assert.equal(r.egaliteParfaite, true);
  assert.equal(r.drNet, 0);
  assert.equal(r.attaquant.blessures, 0);
  assert.equal(r.defenseur.blessures, 0);
  assert.equal(r.attaquant.ignoreArmure, false);
  assert.equal(r.defenseur.ignoreArmure, false);
});

test('duelNoospherique : les deux réussissent (+4 vs +1) -> seul le perdant du test opposé subit |drNet| blessures (PL p. 131)', () => {
  const att = acteur({ id: 'att', competences: { 'Tech': 60 } });
  const def = acteur({ id: 'def', competences: { 'Tech': 40 } });
  // att jet 20 -> DR +4 (réussi) ; def jet 39 -> DR +1 (réussi aussi) : att gagne le test opposé, drNet 3
  const r = duelNoospherique({ attaquant: att, defenseur: def }, desScriptes({ d100: [20, 39] }));
  assert.equal(r.gagnant, 'attaquant');
  assert.equal(r.perdant, 'defenseur');
  assert.equal(r.drNet, 3);
  assert.equal(r.attaquant.reussi, true);
  assert.equal(r.defenseur.reussi, true); // le perdant a pourtant réussi son test
  assert.equal(r.attaquant.blessures, 0);
  assert.equal(r.defenseur.blessures, 3); // |drNet|, armure ignorée (PL p. 131)
  assert.equal(r.defenseur.ignoreArmure, true);
});

test('duelNoospherique : les deux ratent (-1 vs -3) -> seul le perdant (-3) subit |drNet| blessures (PL p. 131)', () => {
  const att = acteur({ id: 'att', competences: { 'Tech': 60 } });
  const def = acteur({ id: 'def', competences: { 'Tech': 40 } });
  // att jet 71 -> DR -1 (échec) ; def jet 73 -> DR -3 (échec) : -1 bat -3, att gagne, drNet 2
  const r = duelNoospherique({ attaquant: att, defenseur: def }, desScriptes({ d100: [71, 73] }));
  assert.equal(r.gagnant, 'attaquant'); // on peut gagner le test opposé en ratant son jet
  assert.equal(r.perdant, 'defenseur');
  assert.equal(r.drNet, 2);
  assert.equal(r.attaquant.reussi, false);
  assert.equal(r.defenseur.reussi, false);
  assert.equal(r.attaquant.blessures, 0); // le gagnant ne subit rien, même en ayant raté
  assert.equal(r.defenseur.blessures, 2); // |drNet| = |-1 - (-3)|, armure ignorée
  assert.equal(r.defenseur.ignoreArmure, true);
});

test('duelNoospherique : Avantage inversible -> enAttenteInversion (p. 189)', () => {
  const att = acteur({ id: 'att', competences: { 'Tech': 60 } });
  const def = acteur({ id: 'def', competences: { 'Tech': 40 } });
  const r = duelNoospherique(
    { attaquant: att, defenseur: def, avantagesA: ['noosphere'] },
    desScriptes({ d100: [72, 30] })
  );
  assert.equal(r.enAttenteInversion, true);
  assert.ok(r.apercuA.choixRequis);
});
