// Lot Q6 — Moteurs Inquisition MJ (IGG p. 50, 78-83, 172-173) : options activables éteintes
// par défaut (possessionDemoniaque, marquesPhysiquesChaos), table des Marques physiques du
// Chaos (p. 50, coquille Pincer), Possession démoniaque (p. 79-82), Liaison & Savoir interdit
// (p. 78, 83), effets Warp directs & Daemonhost (p. 83, 172), monture liée Bound Mount (p. 173).
// Page PDF = page imprimée, citée en commentaire ; paraphrases en français, aucune citation.
import { test } from 'node:test';
import { strict as assert } from 'node:assert';
import { readFileSync } from 'node:fs';
import { OPTIONS_REGLES_DEFAUT, TAILLES } from '../../../imperium/regles.js';
import {
  OPTIONS_INQUISITION_DEFAUT, TABLE_MARQUES_CHAOS, consulterMarqueChaos,
  PALIERS_POSSESSION, palierPossessionDe, resoudreTestSeuilCorruption,
  initierPossession, resisterPossession, dechainementDemon,
  resoudreExorcisme, resoudreInvocationDemon,
  SEUILS_LIEN_DEMON, resoudreLienDemon,
  SEVERITE_SAVOIR_INTERDIT, CONSEQUENCES_SAVOIR_INTERDIT
} from '../../../imperium/corruption.js';
import {
  declencherEffetWarpDirect, opposerAttaqueDaemonhost
} from '../../../imperium/psychique.js';
import { peutMonter, estImmuniseCorruptionMontureLiee } from '../../../imperium/vehicules.js';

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
    competences: { 'Discipline': 50, 'Endurance': 45, 'Discipline (Sang-froid)': 50, 'Endurance (Résistance)': 45 },
    corruption: 0, mutations: [], malignites: [], perilsTech: [], augmetiques: [],
    ...extra
  };
}

// ---------------------------------------------------------------------------
// Pureté des modules : import unique ./regles.js, aucun accès au DOM
// ---------------------------------------------------------------------------

for (const fichier of ['corruption.js', 'psychique.js', 'vehicules.js']) {
  test(`module pur : imperium/${fichier} importe uniquement ./regles.js et n'accède pas au DOM`, () => {
    const src = readFileSync(new URL(`../../../imperium/${fichier}`, import.meta.url), 'utf8');
    const imports = [...src.matchAll(/^import\s[^;]*from\s+'([^']+)'/gm)].map(m => m[1]);
    assert.deepEqual(imports, ['./regles.js']);
    assert.doesNotMatch(src, /\b(document|window|localStorage)\b/);
  });
}

// ---------------------------------------------------------------------------
// Options Inquisition : OPTIONS_REGLES_DEFAUT repris, 2 options éteintes par défaut
// ---------------------------------------------------------------------------

test('OPTIONS_INQUISITION_DEFAUT = OPTIONS_REGLES_DEFAUT + possessionDemoniaque/marquesPhysiquesChaos à false', () => {
  assert.deepEqual({ ...OPTIONS_REGLES_DEFAUT }, { tirEnMelee: false, resistanceEtats: false });
  assert.deepEqual({ ...OPTIONS_INQUISITION_DEFAUT }, {
    tirEnMelee: false, resistanceEtats: false,
    possessionDemoniaque: false, marquesPhysiquesChaos: false
  });
  assert.ok(Object.isFrozen(OPTIONS_INQUISITION_DEFAUT));
});

// ---------------------------------------------------------------------------
// TABLE_MARQUES_CHAOS (IGG p. 50) : 20 plages couvrant 1..100 + coquille Pincer visible
// ---------------------------------------------------------------------------

test('TABLE_MARQUES_CHAOS (p. 50) : 20 plages 01-05 .. 96-100 couvrant 1..100 sans trou', () => {
  assert.equal(TABLE_MARQUES_CHAOS.length, 20);
  let attendu = 1;
  for (const plage of TABLE_MARQUES_CHAOS) {
    assert.equal(plage.min, attendu, `trou avant ${plage.id}`);
    assert.equal(plage.max, attendu + 4, `plage ${plage.id} hors format 5`);
    assert.equal(plage.page, 50);
    attendu += 5;
  }
  assert.equal(attendu, 101);
  for (let jet = 1; jet <= 100; jet++) {
    const m = consulterMarqueChaos(jet);
    assert.ok(m && jet >= m.min && jet <= m.max, `jet ${jet} sans marque`);
  }
});

test('TABLE_MARQUES_CHAOS : coquille p. 50 tranchée, 46-50 Pincer retient 4 + deltaDR avec noteCoquille', () => {
  const pince = consulterMarqueChaos(46);
  assert.equal(pince.id, 'pince');
  assert.equal(pince.min, 46);
  assert.equal(pince.max, 50);
  assert.ok(pince.noteCoquille, 'noteCoquille visible requise');
  assert.match(pince.noteCoquille, /IGG p\. 50/);
  assert.match(pince.noteCoquille, /4 \+ SL/);
  assert.match(pince.noteCoquille, /4 \+ ΔDR/);
  assert.match(pince.resume, /4 \+ ΔDR/);
  assert.equal(consulterMarqueChaos(1).noteCoquille, undefined);
});

test('TABLE_MARQUES_CHAOS : compétences en vocabulaire outil — Vigilance (Goût/Odorat), pas Intuition (p. 50)', () => {
  const langue = consulterMarqueChaos(61); // 61-65 Langue de serpent
  const museau = consulterMarqueChaos(66); // 66-70 Museau
  assert.match(langue.resume, /Vigilance \(Goût\)/);
  assert.match(museau.resume, /Vigilance \(Odorat\)/);
  assert.doesNotMatch(langue.resume, /Intuition/);
  assert.doesNotMatch(museau.resume, /Intuition/);
});

// ---------------------------------------------------------------------------
// resoudreTestSeuilCorruption : Marques du Chaos optionnelles (IGG p. 50) et limite de
// l'âme levée sous possession (IGG p. 80), options éteintes par défaut
// ---------------------------------------------------------------------------

test('seuil Corruption, option marques éteinte : aucune marque tirée, aucun dé de marque consommé', () => {
  const des = desScriptes({ d100: [90, 10], lancer: [['1d10', 4]] }); // test échoue, 1d10 pair -> mutation, 1d100 mutation
  const r = resoudreTestSeuilCorruption(
    { acteur: acteur({ corruption: 10 }), utiliserMarquesChaos: true, options: { ...OPTIONS_INQUISITION_DEFAUT } },
    des
  );
  assert.equal(r.resiste, false);
  assert.equal(r.dissolution.type, 'mutation');
  assert.equal(r.dissolution.marqueChaos, undefined);
  assert.equal(r.acteur.marquesChaos, undefined);
  assert.deepEqual(des.motifs, ['test-seuil-corruption', 'dissolution-type', 'table-mutation']);
  assert.equal(r.palierPossession, null);
});

test('seuil Corruption, option marques activée + utiliserMarquesChaos, 1d10 pair : la table p. 50 REMPLACE celle des Mutations, un seul tirage (p. 224)', () => {
  const des = desScriptes({ d100: [90, 3, 48], lancer: [['1d10', 4]] }); // pair -> marque ; 03 -> bec déjà possédé, relance -> 48 pince
  const r = resoudreTestSeuilCorruption(
    {
      acteur: acteur({ corruption: 10, marquesChaos: ['bec'] }), // 01-05 déjà possédé -> relance (p. 224)
      utiliserMarquesChaos: true,
      options: { ...OPTIONS_INQUISITION_DEFAUT, marquesPhysiquesChaos: true }
    },
    des
  );
  assert.equal(r.dissolution.type, 'marque-chaos'); // la marque remplace la mutation, pas un second résultat
  assert.equal(r.dissolution.entree.id, 'pince'); // 48 -> 46-50, après relance du doublon 03 (bec)
  assert.equal(r.dissolution.relances, 1);
  assert.equal(r.dissolution.noteCoquille, TABLE_MARQUES_CHAOS[9].noteCoquille); // coquille visible (p. 50)
  assert.equal(r.dissolution.page, 50);
  // RV9-B (p. 220 + IGG p. 49-50) : la Marque est une mutation tirée -> « Forger son âme » proposé,
  // acteur inchangé tant que le MJ n'a pas choisi ; la marque est portée par acteurApres
  assert.equal(r.enAttenteForgerAme, true);
  assert.deepEqual(r.acteur.marquesChaos, ['bec']);
  assert.deepEqual(r.acteurApres.mutations, []); // aucune mutation ajoutée en plus
  assert.deepEqual(r.acteurApres.marquesChaos, ['bec', 'pince']);
  assert.deepEqual(des.motifs, ['test-seuil-corruption', 'dissolution-type', 'table-marques-chaos', 'table-marques-chaos']);
});

test('seuil Corruption, option marques activée + utiliserMarquesChaos, 1d10 impair : Malignité (p. 223), aucune marque', () => {
  const des = desScriptes({ d100: [90, 20], lancer: [['1d10', 3]] }); // impair -> malignité, pas de tirage de marque
  const r = resoudreTestSeuilCorruption(
    {
      acteur: acteur({ corruption: 10 }),
      utiliserMarquesChaos: true,
      options: { ...OPTIONS_INQUISITION_DEFAUT, marquesPhysiquesChaos: true }
    },
    des
  );
  assert.equal(r.dissolution.type, 'malignite');
  assert.equal(r.dissolution.page, 223);
  assert.equal(r.acteur.marquesChaos, undefined);
  assert.deepEqual(des.motifs, ['test-seuil-corruption', 'dissolution-type', 'table-malignite']);
});

test('seuil Corruption, option marques activée mais utiliserMarquesChaos absent : aucune marque, mutation standard (p. 222)', () => {
  const des = desScriptes({ d100: [90, 10], lancer: [['1d10', 4]] });
  const r = resoudreTestSeuilCorruption(
    { acteur: acteur({ corruption: 10 }), options: { ...OPTIONS_INQUISITION_DEFAUT, marquesPhysiquesChaos: true } },
    des
  );
  assert.equal(r.dissolution.type, 'mutation');
  assert.equal(r.dissolution.marqueChaos, undefined);
  assert.equal(r.acteur.marquesChaos, undefined);
  assert.deepEqual(des.motifs, ['test-seuil-corruption', 'dissolution-type', 'table-mutation']);
});

test('limite de l\'âme (p. 224) levée sous possession (IGG p. 80) : progenitureChaos false + palier mis à jour', () => {
  const mut5 = ['m1', 'm2', 'm3', 'm4', 'm5']; // 5 mutations > BE 4 -> limite atteinte hors possession
  const des = desScriptes({ d100: [90, 20], lancer: [['1d10', 3]] }); // échec, impair -> malignité
  const r = resoudreTestSeuilCorruption(
    {
      acteur: acteur({ corruption: 40, mutations: mut5, possession: { actif: true } }),
      options: { ...OPTIONS_INQUISITION_DEFAUT, possessionDemoniaque: true }
    },
    des
  );
  assert.equal(r.progenitureChaos, false); // IGG p. 80 : limite levée
  assert.equal(r.palierPossession, 'portail'); // 40 - BFM 3 = 37 -> 31-60 (p. 81)
  assert.equal(r.acteur.possession.palier, 'portail');
  assert.equal(r.acteur.possession.actif, true);
});

test('limite de l\'âme conservée sans l\'option ou sans possession active (p. 224)', () => {
  const mut5 = ['m1', 'm2', 'm3', 'm4', 'm5'];
  const des1 = desScriptes({ d100: [90, 20], lancer: [['1d10', 3]] });
  const r1 = resoudreTestSeuilCorruption({ acteur: acteur({ corruption: 40, mutations: mut5 }) }, des1);
  assert.equal(r1.progenitureChaos, true); // 5 mutations > BE 4, pas de possession
  assert.equal(r1.palierPossession, null);
  const des2 = desScriptes({ d100: [90, 20], lancer: [['1d10', 3]] });
  const r2 = resoudreTestSeuilCorruption(
    {
      acteur: acteur({ corruption: 40, mutations: mut5 }), // option activée mais pas possédé
      options: { ...OPTIONS_INQUISITION_DEFAUT, possessionDemoniaque: true }
    },
    des2
  );
  assert.equal(r2.progenitureChaos, true);
  assert.equal(r2.palierPossession, null);
});

// ---------------------------------------------------------------------------
// Possession démoniaque (IGG p. 79-82) : paliers, initiation, résistance
// ---------------------------------------------------------------------------

const OPT_POSSESSION = { ...OPTIONS_INQUISITION_DEFAUT, possessionDemoniaque: true };

test('PALIERS_POSSESSION (p. 81) : 4 paliers 01-30 / 31-60 / 61-99 / 100+ avec difficultés et modifSeuil', () => {
  assert.deepEqual(PALIERS_POSSESSION.map(p => [p.min, p.max, p.id, p.difficulte, p.modifSeuil]), [
    [1, 30, 'marionnette', 'difficile', -10],
    [31, 60, 'portail', 'ardu', -20],
    [61, 99, 'receptacle', 'tres-ardu', -30],
    [100, Infinity, 'elu', 'impossible', null]
  ]);
  assert.equal(palierPossessionDe(0), null);
  assert.equal(palierPossessionDe(1).id, 'marionnette');
  assert.equal(palierPossessionDe(30).id, 'marionnette');
  assert.equal(palierPossessionDe(31).id, 'portail');
  assert.equal(palierPossessionDe(60).id, 'portail');
  assert.equal(palierPossessionDe(61).id, 'receptacle');
  assert.equal(palierPossessionDe(70).id, 'receptacle'); // Daemonhost : 70 Corruption (p. 82)
  assert.equal(palierPossessionDe(99).id, 'receptacle');
  assert.equal(palierPossessionDe(100).id, 'elu');
  assert.equal(palierPossessionDe(150).id, 'elu');
});

test('initierPossession, option éteinte : aucun effet, aucun dé consommé', () => {
  const des = desScriptes({});
  const r = initierPossession({ acteur: acteur(), demon: 'demon-x', options: { ...OPTIONS_INQUISITION_DEFAUT } }, des);
  assert.equal(r.actif, false);
  assert.equal(r.gain, 0);
  assert.equal(r.acteur.corruption, 0);
  assert.deepEqual(des.motifs, []);
});

test('initierPossession : veto Destin (p. 79), Pariah (p. 79) et tainted-vessel même démon (IPG p. 67) refusent sans dé', () => {
  const opts = OPT_POSSESSION;
  const r1 = initierPossession({ acteur: acteur(), demon: 'demon-x', options: opts, bruleDestin: true }, desScriptes({}));
  assert.equal(r1.refusee, true);
  assert.equal(r1.raison, 'brule-destin');
  const r2 = initierPossession({ acteur: acteur({ pariah: true }), demon: 'demon-x', options: opts }, desScriptes({}));
  assert.equal(r2.raison, 'pariah-blank');
  const r3 = initierPossession(
    { acteur: acteur({ talents: ['tainted-vessel'], possession: { demonId: 'demon-x' } }), demon: 'demon-x', options: opts },
    desScriptes({})
  );
  assert.equal(r3.raison, 'tainted-vessel-meme-demon');
  assert.equal(r3.gain, 0);
});

test('initierPossession : succès -> +2d10 Corruption immédiate (p. 81) et possession active avec palier', () => {
  const des = desScriptes({ lancer: [['2d10', 11]] });
  const r = initierPossession({ acteur: acteur(), demon: { id: 'demon-x' }, options: OPT_POSSESSION }, des);
  assert.equal(r.gain, 11);
  assert.equal(r.corruptionApres, 11);
  assert.equal(r.palier, 'marionnette');
  assert.equal(r.acteur.possession.actif, true);
  assert.equal(r.acteur.possession.demonId, 'demon-x');
  assert.equal(r.acteur.corruption, 11);
  assert.deepEqual(des.motifs, ['possession-initiale']);
});

test('resisterPossession, option éteinte ou non possédé : aucun dé consommé', () => {
  const a = acteur({ corruption: 10, possession: { actif: true } });
  const r1 = resisterPossession({ acteur: a, options: { ...OPTIONS_INQUISITION_DEFAUT } }, desScriptes({}));
  assert.equal(r1.actif, false);
  assert.equal(r1.raison, 'option-possession-desactivee');
  const r2 = resisterPossession({ acteur: acteur({ corruption: 10 }), options: OPT_POSSESSION }, desScriptes({}));
  assert.equal(r2.raison, 'non-possede');
});

test('resisterPossession, palier elu (p. 82) : impossible, contrôle total, caracs du démon à +2 Corruption', () => {
  const r = resisterPossession(
    { acteur: acteur({ corruption: 100, possession: { actif: true } }), options: OPT_POSSESSION },
    desScriptes({})
  );
  assert.equal(r.palier, 'elu');
  assert.equal(r.impossible, true);
  assert.equal(r.controleDemon, true);
  assert.equal(r.coutCaracDemon, 2);
  assert.equal(r.test, null);
});

test('resisterPossession, marionnette (p. 81) : +2 DR offert contre 2 Corruption, -1 Corruption par +DR', () => {
  const a = acteur({ corruption: 10, possession: { actif: true } });
  const des = desScriptes({ d100: [45] }); // Discipline (Sang-froid) 50, Intermédiaire : succès
  const r = resisterPossession({ acteur: a, options: OPT_POSSESSION }, des);
  assert.equal(r.palier, 'marionnette');
  assert.equal(r.reussi, true);
  assert.equal(r.bonusOffertParDemon, 2);
  assert.equal(r.gainCorruption, Math.max(0, 2 - Math.max(0, r.test.dr)));
  assert.equal(r.acteur.corruption, 10 + r.gainCorruption);
  assert.deepEqual(des.motifs, ['resister-possession']);
  const des2 = desScriptes({ d100: [90] }); // échec -> 2 Corruption pleins
  const r2 = resisterPossession({ acteur: a, options: OPT_POSSESSION }, des2);
  assert.equal(r2.reussi, false);
  assert.equal(r2.gainCorruption, 2);
});

test('resisterPossession, portail (p. 81) : échec -> contrôle 1d5 + |DR| rounds/min et |DR| Corruption', () => {
  const a = acteur({ corruption: 40, possession: { actif: true } });
  const des = desScriptes({ d100: [90], lancer: [['1d5', 3]] }); // ardu -20, seuil 50 -> 30 ; 90 échoue
  const r = resisterPossession({ acteur: a, options: OPT_POSSESSION }, des);
  assert.equal(r.palier, 'portail');
  assert.equal(r.reussi, false);
  assert.equal(r.controleDemon, true);
  const drAbs = Math.abs(Math.min(0, r.test.dr));
  assert.equal(r.gainCorruption, drAbs);
  assert.equal(r.dureeControle.valeur, 3 + drAbs);
  assert.equal(r.dureeControle.unite, 'rounds/min');
  assert.equal(r.acteur.corruption, 40 + drAbs);
});

test('resisterPossession, receptacle (p. 82) : Endurance (Résistance) tres-ardu, BFM tentatives/jour, succès = 1d5 + DR', () => {
  const a = acteur({ corruption: 70, possession: { actif: true } });
  const des = desScriptes({ d100: [10], lancer: [['1d5', 2]] }); // tres-ardu -30, seuil 45 -> 15 ; 10 réussit
  const r = resisterPossession({ acteur: a, options: OPT_POSSESSION }, des);
  assert.equal(r.palier, 'receptacle');
  assert.equal(r.reussi, true);
  assert.equal(r.tentativesMax, 3); // BFM 3
  assert.equal(r.tentativesRestantes, 2);
  assert.equal(r.dureeControle.valeur, 2 + Math.max(0, r.test.dr));
  assert.equal(r.acteur.possession.tentativesResistance, 1);
  const r2 = resisterPossession(
    { acteur: acteur({ corruption: 70, possession: { actif: true, tentativesResistance: 3 } }), options: OPT_POSSESSION },
    desScriptes({})
  );
  assert.equal(r2.bloque, true);
  assert.equal(r2.raison, 'tentatives-epuisees');
});

// ---------------------------------------------------------------------------
// Unleash the Daemon (IGG p. 81-82), Exorcisme et Invocation (p. 82)
// ---------------------------------------------------------------------------

test('dechainementDemon, option éteinte : aucun effet, aucun dé ; choix invalide -> RangeError', () => {
  const r = dechainementDemon({ acteur: acteur({ corruption: 10, possession: { actif: true } }), options: { ...OPTIONS_INQUISITION_DEFAUT } }, desScriptes({}));
  assert.equal(r.actif, false);
  assert.equal(r.raison, 'option-possession-desactivee');
  assert.throws(() => dechainementDemon({ acteur: acteur({ possession: { actif: true } }), choix: 'vol', options: OPT_POSSESSION }, desScriptes({})), RangeError);
});

test('dechainementDemon, marionnette, succès (p. 81) : +2 DR, +1d5 Corruption, palier MAJ', () => {
  const a = acteur({ corruption: 10, possession: { actif: true } });
  const des = desScriptes({ d100: [30], lancer: [['1d5', 4]] }); // difficile -10, seuil 50 -> 40 ; 30 réussit
  const r = dechainementDemon({ acteur: a, choix: 'bonus-competence', options: OPT_POSSESSION }, des);
  assert.equal(r.reussi, true);
  assert.deepEqual(r.benefice, { type: 'bonus-competence', bonusDR: 2 });
  assert.equal(r.gainCorruption, 4);
  assert.equal(r.acteur.corruption, 14);
  assert.equal(r.acteur.possession.palier, 'marionnette');
  assert.deepEqual(des.motifs, ['dechainement-demon', 'dechainement-demon']);
});

test('dechainementDemon, portail, échec (p. 81) : boon 1 Action/1 min puis contrôle 1d5 + |DR| et |DR| Corruption', () => {
  const a = acteur({ corruption: 40, possession: { actif: true } });
  const des = desScriptes({ d100: [90], lancer: [['1d5', 4], ['1d5', 2]] }); // ardu -20, seuil 30 ; 90 échoue
  const r = dechainementDemon({ acteur: a, choix: 'talent', options: OPT_POSSESSION }, des);
  assert.equal(r.reussi, false);
  assert.equal(r.controleDemon, true);
  assert.equal(r.benefice.type, 'talent');
  assert.equal(r.benefice.dureeHeures, 3 + 4); // BFM 3 + dizaine(40) = 4 (p. 81)
  assert.equal(r.benefice.dureeLimitee, '1 action / 1 minute');
  const drAbs = Math.abs(Math.min(0, r.test.dr));
  assert.equal(r.gainCorruption, 4 + drAbs);
  assert.equal(r.dureeControle.valeur, 2 + drAbs);
  assert.equal(r.acteur.corruption, 40 + 4 + drAbs);
});

test('dechainementDemon, elu (p. 82) : automatique, aucun dé de test ; soin = BFM + dizaine(Corruption) blessures', () => {
  const a = acteur({ corruption: 100, possession: { actif: true } });
  const des = desScriptes({ lancer: [['1d5', 2]] });
  const r = dechainementDemon({ acteur: a, choix: 'soin', options: OPT_POSSESSION }, des);
  assert.equal(r.automatique, true);
  assert.equal(r.reussi, true);
  assert.deepEqual(r.benefice, { type: 'soin', blessures: 3 + 10 }); // BFM 3 + dizaine(100)
  assert.equal(r.gainCorruption, 2);
  assert.deepEqual(des.motifs, ['dechainement-demon']);
});

test('resoudreExorcisme (p. 82) : SL accumulés >= Corruption totale -> exorcisé + tainted-vessel gratuit (IPG p. 67)', () => {
  const a = acteur({ corruption: 40, possession: { actif: true }, talents: [] });
  const rOff = resoudreExorcisme({ acteur: a, drAjoute: 50, options: { ...OPTIONS_INQUISITION_DEFAUT } }, desScriptes({}));
  assert.equal(rOff.exorcise, false);
  assert.equal(rOff.raison, 'option-possession-desactivee');
  const des = desScriptes({});
  const r = resoudreExorcisme({ acteur: a, progression: 30, drAjoute: 15, options: OPT_POSSESSION }, des);
  assert.equal(r.exorcise, true);
  assert.equal(r.progressionTotale, 45);
  assert.equal(r.cibleCorruption, 40);
  assert.equal(r.palier, 'portail');
  assert.ok(r.acteur.talents.includes('tainted-vessel'));
  assert.equal(r.acteur.possession.actif, false);
  assert.deepEqual(des.motifs, []); // drAjoute fourni -> aucun dé
  const des2 = desScriptes({ d100: [90] }); // jet via dés, ardu -20, seuil 30 ; 90 échoue, DR -8
  const r2 = resoudreExorcisme({ acteur: a, progression: 0, options: OPT_POSSESSION }, des2);
  assert.equal(r2.exorcise, false);
  // Core p. 190 : « a failure always subtracts at least one SL » ; « if the total SL ever falls below 0, you fail »
  assert.equal(r2.apport, r2.test.dr);
  assert.ok(r2.progressionTotale < 0);
  assert.equal(r2.echoue, true);
  assert.deepEqual(des2.motifs, ['exorcisme']);
});

test('resoudreExorcisme, palier elu (p. 81-82) : « Impossible », refusé sans aucun test même avec DR fourni', () => {
  const a = acteur({ corruption: 105, possession: { actif: true, demonId: 'demon-x' } });
  const des = desScriptes({});
  const r = resoudreExorcisme({ acteur: a, progression: 90, drAjoute: 50, options: OPT_POSSESSION }, des);
  assert.equal(r.exorcise, false);
  assert.equal(r.impossible, true);
  assert.equal(r.palier, 'elu');
  assert.equal(r.test, null);
  assert.deepEqual(des.motifs, []); // aucun dé consommé
  const des2 = desScriptes({});
  const r2 = resoudreExorcisme({ acteur: a, options: OPT_POSSESSION }, des2); // sans drAjoute : idem, pas de 1d100
  assert.equal(r2.impossible, true);
  assert.deepEqual(des2.motifs, []);
});

test('exorcisme réussi (p. 82) : le démon est ajouté à demonsExorcises, la possession suivante enregistre le nouveau démon (IPG p. 67)', () => {
  const a = acteur({ corruption: 40, possession: { actif: true, demonId: 'demon-a' }, talents: [] });
  const r = resoudreExorcisme({ acteur: a, drAjoute: 45, options: OPT_POSSESSION }, desScriptes({}));
  assert.equal(r.exorcise, true);
  assert.deepEqual(r.acteur.possession.demonsExorcises, ['demon-a']);
  assert.equal(r.acteur.possession.demonId, 'demon-a');
  assert.equal(r.acteur.possession.actif, false);
  assert.ok(r.acteur.talents.includes('tainted-vessel'));
  // nouvelle possession par un autre démon : demonId remplacé, puis exorcisé -> les deux sont enregistrés
  const a2 = { ...r.acteur, corruption: 40, possession: { ...r.acteur.possession, actif: true } };
  const r2 = initierPossession({ acteur: a2, demon: 'demon-b', options: OPT_POSSESSION }, desScriptes({ lancer: [['2d10', 5]] }));
  assert.equal(r2.acteur.possession.demonId, 'demon-b'); // le nouveau démon remplace l'ancien
  const r3 = resoudreExorcisme({ acteur: { ...r2.acteur, corruption: 45 }, drAjoute: 50, options: OPT_POSSESSION }, desScriptes({}));
  assert.equal(r3.exorcise, true);
  assert.deepEqual(r3.acteur.possession.demonsExorcises, ['demon-a', 'demon-b']);
  // Vase souillé : immunisé contre une nouvelle possession par le même démon (IPG p. 67)
  const r4 = initierPossession(
    { acteur: { ...r3.acteur, possession: { ...r3.acteur.possession, actif: false } }, demon: 'demon-b', options: OPT_POSSESSION },
    desScriptes({})
  );
  assert.equal(r4.refusee, true);
  assert.equal(r4.raison, 'tainted-vessel-meme-demon');
  assert.equal(r4.gain, 0);
  const r5 = initierPossession(
    { acteur: { ...r3.acteur, possession: { ...r3.acteur.possession, actif: false } }, demon: 'demon-c', options: OPT_POSSESSION },
    desScriptes({ lancer: [['2d10', 3]] })
  );
  assert.equal(r5.refusee, false); // un autre démon peut posséder
  assert.equal(r5.gain, 3);
});

test('resoudreInvocationDemon (p. 82) : DR positifs ajoutés à la Corruption jusqu\'à 100+', () => {
  const a = acteur({ corruption: 50 });
  const rOff = resoudreInvocationDemon({ acteur: a, drAjoute: 60, options: { ...OPTIONS_INQUISITION_DEFAUT } }, desScriptes({}));
  assert.equal(rOff.actif, false);
  const r1 = resoudreInvocationDemon({ acteur: a, drAjoute: 30, options: OPT_POSSESSION }, desScriptes({}));
  assert.equal(r1.corruptionApres, 80);
  assert.equal(r1.manifeste, false);
  const r2 = resoudreInvocationDemon({ acteur: a, drAjoute: 60, options: OPT_POSSESSION }, desScriptes({}));
  assert.equal(r2.corruptionApres, 110);
  assert.equal(r2.manifeste, true); // 100+ -> le démon se manifeste (p. 82)
  const r3 = resoudreInvocationDemon({ acteur: a, drAjoute: -5, options: OPT_POSSESSION }, desScriptes({}));
  assert.equal(r3.gain, 0); // seuls les DR positifs comptent
  const des = desScriptes({ d100: [20] });
  const r4 = resoudreInvocationDemon({ acteur: a, options: OPT_POSSESSION }, des);
  assert.equal(r4.test.dr, r4.gain);
  assert.deepEqual(des.motifs, ['invocation-demon']);
});

// ---------------------------------------------------------------------------
// Liaison de démons (IGG p. 83) et Savoir interdit (IGG p. 78)
// ---------------------------------------------------------------------------

test('SEUILS_LIEN_DEMON (p. 83) : troupe 25 mineure, elite 50 moderee, chef 75 majeure', () => {
  assert.deepEqual({ ...SEUILS_LIEN_DEMON.troupe }, { seuil: 25, exposition: 'mineure', page: 83 });
  assert.deepEqual({ ...SEUILS_LIEN_DEMON.elite }, { seuil: 50, exposition: 'moderee', page: 83 });
  assert.deepEqual({ ...SEUILS_LIEN_DEMON.chef }, { seuil: 75, exposition: 'majeure', page: 83 });
});

test('resoudreLienDemon (p. 83) : seuil atteint -> lié, Corruption initiale = seuil ; maladresse -> risque Phénomènes/Périls', () => {
  assert.throws(() => resoudreLienDemon({ roleDemon: 'boss', options: OPT_POSSESSION }), RangeError);
  const rOff = resoudreLienDemon({ roleDemon: 'troupe', progression: 30, options: { ...OPTIONS_INQUISITION_DEFAUT } });
  assert.equal(rOff.actif, false);
  assert.equal(rOff.lie, false);
  const r1 = resoudreLienDemon({ roleDemon: 'troupe', progression: 20, drAjoute: 5, options: OPT_POSSESSION });
  assert.equal(r1.lie, true);
  assert.equal(r1.corruptionInitiale, 25); // Daemonhost lié : Corruption = seuil atteint (p. 83)
  assert.equal(r1.exposition, 'mineure');
  assert.equal(r1.risquePhenomenesOuPerils, false);
  const r2 = resoudreLienDemon({ roleDemon: 'elite', progression: 30, drAjoute: 10, options: OPT_POSSESSION });
  assert.equal(r2.lie, false);
  assert.equal(r2.corruptionInitiale, null);
  assert.equal(r2.exposition, 'moderee');
  const r3 = resoudreLienDemon({ roleDemon: 'chef', progression: 70, drAjoute: 5, maladresse: true, options: OPT_POSSESSION });
  assert.equal(r3.lie, true);
  assert.equal(r3.corruptionInitiale, 75);
  assert.equal(r3.exposition, 'majeure');
  assert.equal(r3.risquePhenomenesOuPerils, true); // p. 83 : Phenomenes (p. 164) ou Perils (p. 165)
});

test('Savoir interdit (p. 78) : 3 Ordos x mineure/majeure + conséquences sociétales, négatives et positives (Supériorité)', () => {
  for (const ordo of ['hereticus', 'malleus', 'xenos']) {
    assert.ok(SEVERITE_SAVOIR_INTERDIT[ordo].mineure.resume);
    assert.ok(SEVERITE_SAVOIR_INTERDIT[ordo].majeure.resume);
    assert.equal(SEVERITE_SAVOIR_INTERDIT[ordo].mineure.page, 78);
  }
  assert.equal(CONSEQUENCES_SAVOIR_INTERDIT.societales.length, 2);
  assert.equal(CONSEQUENCES_SAVOIR_INTERDIT.negatives.length, 6);
  assert.equal(CONSEQUENCES_SAVOIR_INTERDIT.positifs.length, 3);
  for (const p of CONSEQUENCES_SAVOIR_INTERDIT.positifs) {
    assert.equal(p.superiorite, true); // p. 78 : Supériorité contre les ennemis concernés
    assert.equal(p.page, 78);
  }
  assert.equal(CONSEQUENCES_SAVOIR_INTERDIT.page, 78);
});

test('Savoir interdit (p. 78) : chaque conséquence négative/positive porte son Ordo (colonnes de la table)', () => {
  // colonne Hereticus : 2 négatifs + 1 positif ; Malleus : 2 + 1 ; Xenos : 2 + 1 (p. 78)
  assert.deepEqual(CONSEQUENCES_SAVOIR_INTERDIT.negatives.map(c => c.ordo), ['hereticus', 'hereticus', 'malleus', 'malleus', 'xenos', 'xenos']);
  assert.deepEqual(CONSEQUENCES_SAVOIR_INTERDIT.positifs.map(c => c.ordo), ['hereticus', 'malleus', 'xenos']);
  for (const c of [...CONSEQUENCES_SAVOIR_INTERDIT.negatives, ...CONSEQUENCES_SAVOIR_INTERDIT.positifs]) {
    assert.ok(['hereticus', 'malleus', 'xenos'].includes(c.ordo), `ordo manquant pour ${c.id}`);
    assert.equal(c.page, 78);
  }
  // la Supériorité contre les cultes ne vaut que pour l'Hereticus (colonne p. 78)
  const cultes = CONSEQUENCES_SAVOIR_INTERDIT.positifs.find(p => p.id === 'cultes-identifies');
  assert.equal(cultes.ordo, 'hereticus');
  assert.equal(cultes.superiorite, true);
});

// ---------------------------------------------------------------------------
// Effets Warp directs (IGG p. 83, 172) et attaques de Daemonhost (IGG p. 172)
// ---------------------------------------------------------------------------

test('declencherEffetWarpDirect, phenomenes (p. 172 Conduit to the Warp / p. 83 Binding) : 1d100 motif phenomenes-psychiques', () => {
  const des = desScriptes({ d100: [42] }); // 42 -> givre (11-45, p. 164), aucun dé supplémentaire
  const r = declencherEffetWarpDirect({ acteur: acteur(), table: 'phenomenes' }, des);
  assert.equal(r.table, 'phenomenes');
  assert.equal(r.jet, 42);
  assert.equal(r.phenomenes.length, 1);
  assert.equal(r.phenomenes[0].id, 'givre');
  assert.equal(r.page, 164);
  assert.deepEqual(des.motifs, ['phenomenes-psychiques']);
});

test('declencherEffetWarpDirect, perils (p. 172 mort du Daemonhost / p. 83) : 1d100 + 10 x excedent, Corruption appliquée', () => {
  const des = desScriptes({ d100: [30] });
  const r = declencherEffetWarpDirect({ acteur: acteur({ chargeWarp: 9, soutenus: [{ id: 'x' }] }), table: 'perils', excedent: 2 }, des);
  assert.equal(r.table, 'perils');
  assert.equal(r.jet, 30);
  assert.equal(r.total, 50); // p. 166 : +10 par point d'excedent
  assert.equal(r.entree.id, 'decharge-psychique'); // 46-50 (p. 165)
  assert.equal(r.acteur.corruption, 1); // Corruption de la table (p. 166)
  assert.equal(r.acteur.chargeWarp, 0);
  assert.deepEqual(r.acteur.soutenus, []);
  assert.deepEqual(des.motifs, ['perils-warp']);
  assert.throws(() => declencherEffetWarpDirect({ acteur: acteur(), table: 'nope' }, desScriptes({})), RangeError);
});

test('opposerAttaqueDaemonhost (p. 172) : Deny the Witch! (Core p. 163), -1 DR cumulé dès la 2e tentative', () => {
  const r1 = opposerAttaqueDaemonhost({ attaque: { id: 'regard-impie', dr: 4 }, abjurations: [3] });
  assert.equal(r1.attaque.degatsBase, 3); // Unholy Gaze : 3 + DR (p. 172)
  assert.equal(r1.drNet, 1);
  assert.equal(r1.touche, true);
  assert.equal(r1.degats, 4);
  assert.equal(r1.abjure, false);
  assert.equal(r1.ratee, false);
  assert.equal(r1.etatSubi.id, 'effraye');
  const r2 = opposerAttaqueDaemonhost({ attaque: { id: 'regard-impie', dr: 4 }, abjurations: [5] });
  assert.equal(r2.drNet, -1);
  assert.equal(r2.abjure, true); // l'abjuration a fait échouer une attaque qui aurait touché
  assert.equal(r2.ratee, false);
  assert.equal(r2.touche, false);
  assert.equal(r2.degats, 0);
  assert.equal(r2.etatSubi, null);
  const r3 = opposerAttaqueDaemonhost({ attaque: { id: 'poigne-warp', dr: 4 }, abjurations: [2, 3] });
  assert.equal(r3.attaque.degatsBase, 5); // Warp Grasp : 5 + DR (p. 172)
  assert.equal(r3.abjurations[1].penalite, 1); // Core p. 163 : -1 DR dès la 2e tentative
  assert.equal(r3.reduction, 4); // 2 + max(0, 3 - 1)
  assert.equal(r3.drNet, 0);
  assert.equal(r3.touche, true); // p. 187 : un ajustement à 0 reste une réussite marginale -> l'attaque touche
  assert.equal(r3.abjure, false);
  assert.equal(r3.degats, 5); // 5 + 0
  assert.equal(r3.etatSubi.id, 'a-terre');
  const r4 = opposerAttaqueDaemonhost({ attaque: { id: 'poigne-warp', jet: 30, seuil: 60 } }); // DR lu depuis le jet
  assert.equal(r4.attaque.portee, 'immediate');
  assert.equal(r4.drNet, 3);
  assert.equal(r4.touche, true);
  assert.equal(r4.abjure, false);
  assert.equal(r4.degats, 8); // 5 + 3
});

test('opposerAttaqueDaemonhost (p. 172, 187) : attaque ratée de elle-même = « ratée », pas « abjurée » ; DR 0 sans abjuration = touche marginale', () => {
  const ratee = opposerAttaqueDaemonhost({ attaque: { id: 'regard-impie', dr: -2 }, abjurations: [] });
  assert.equal(ratee.ratee, true);
  assert.equal(ratee.abjure, false); // aucune abjuration : ce n'est pas une abjuration
  assert.equal(ratee.touche, false);
  assert.equal(ratee.degats, 0);
  assert.equal(ratee.etatSubi, null);
  const marginale = opposerAttaqueDaemonhost({ attaque: { id: 'regard-impie', dr: 0 }, abjurations: [] });
  assert.equal(marginale.drNet, 0);
  assert.equal(marginale.touche, true); // p. 187 : DR 0 = réussite marginale
  assert.equal(marginale.abjure, false);
  assert.equal(marginale.ratee, false);
  assert.equal(marginale.degats, 3); // 3 + 0
  assert.equal(marginale.etatSubi.id, 'effraye');
});

// ---------------------------------------------------------------------------
// Monture liée Bound Mount (IGG p. 173, ex. Disque de Tzeentch taille moyenne, vol)
// ---------------------------------------------------------------------------

test('peutMonter : monture liée accepte un cavalier de même taille (IGG p. 173), pas une monture ordinaire (p. 203)', () => {
  const cavalier = { id: 'c1', taille: 'moyenne' };
  const disque = { id: 'disque', taille: 'moyenne', montureLiee: true, traits: [] };
  assert.deepEqual(peutMonter(cavalier, disque), { ok: true }); // tMonture >= tCavalier (p. 173)
  const disqueTrait = { id: 'disque2', taille: 'moyenne', traits: [{ id: 'bound-mount' }] };
  assert.deepEqual(peutMonter(cavalier, disqueTrait), { ok: true }); // trait 'bound-mount'
  const ordinaire = { id: 'cheval', taille: 'moyenne', traits: [] };
  const rOrd = peutMonter(cavalier, ordinaire);
  assert.equal(rOrd.ok, false); // p. 203 : tMonture >= tCavalier + 1
  assert.match(rOrd.erreur, /p\. 203/);
  const grande = { id: 'grande', taille: 'grande', traits: [] };
  assert.deepEqual(peutMonter(cavalier, grande), { ok: true });
  const petiteLiee = { id: 'p', taille: 'petite', montureLiee: true };
  const rPetite = peutMonter(cavalier, petiteLiee);
  assert.equal(rPetite.ok, false);
  assert.match(rPetite.erreur, /IGG p\. 173/);
});

test('estImmuniseCorruptionMontureLiee (p. 173) : lié à la monture + au moins 2 Corruption', () => {
  const monture = { id: 'disque', taille: 'moyenne', montureLiee: true };
  assert.equal(estImmuniseCorruptionMontureLiee({ id: 'c1', montureLieeId: 'disque', corruption: 2 }, monture), true);
  assert.equal(estImmuniseCorruptionMontureLiee({ id: 'c1', monturesLiees: ['disque'], corruption: 5 }, monture), true);
  assert.equal(estImmuniseCorruptionMontureLiee({ id: 'c1', montureLieeId: 'disque', corruption: 1 }, monture), false); // < 2
  assert.equal(estImmuniseCorruptionMontureLiee({ id: 'c1', corruption: 9 }, monture), false); // non lié
  assert.equal(estImmuniseCorruptionMontureLiee({ id: 'c1', montureLieeId: 'disque', corruption: 9 }, { id: 'autre', taille: 'grande' }), false); // monture non liée
});

test('Daemonhost : une attaque à DR 0 (réussite marginale) annulée par l’abjuration est abjurée, pas ratée (Core p. 163, 187)', () => {
  const r = opposerAttaqueDaemonhost({ attaque: { id: 'regard-impie', dr: 0 }, abjurations: [1] });
  assert.equal(r.touche, false);
  assert.equal(r.abjure, true);
  assert.equal(r.ratee, false);
  assert.equal(r.degats, 0);
});
