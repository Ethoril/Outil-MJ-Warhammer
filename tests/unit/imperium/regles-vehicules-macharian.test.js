// Imperium Maledictum : lot R4, supplement Macharian Requisition Guide (MRG).
// Valeurs verifiees contre le livre (page PDF = page imprimee, citee en commentaire) :
// tables de crit vehicule MRG p. 72-73 (roues = Core p. 227) ; actions de vehicule MRG p. 69-71 ;
// traits de vehicule MRG p. 74-85 ; armure directionnelle p. 62 ; mods d'armure p. 65 ;
// quirks & deficiencies MRG p. 118-120 ; talents MRG p. 112-113.
import { test } from 'node:test';
import { strict as assert } from 'node:assert';
import { readFileSync } from 'node:fs';
import {
  TABLES_CRITIQUES_VEHICULE, TABLE_CRITIQUES_VEHICULE, consulterCritiqueVehicule,
  attaquerVehicule, roulerCritiqueVehicule, reparerVehiculeEnCombat,
  manoeuvreEvasive, eperonner,
  TRAITS_VEHICULE_MRG, VARIANTES_TRAITS_VEHICULE, tousLesTraitsVehicule,
  avantagesHighGround, terrainsDifficilesIgnores, progressionSluggish,
  peutTransporterCargaison, encArmeMonteeMax, peutMonterArmeMontee,
  EQUIPEMENT_AUSPEX_SUITE, equipementAuspexSuite, testEjectionHorsDeControle,
  ACTIONS_VEHICULE_MRG,
  abattreAeronef, ecraserVehicule, atterrissageUrgence, seRapprocher,
  sauterSurVehicule, prendreLeVolant, faufilerVehicule, utiliserArmeVehicule,
  QUIRKS_DEFICIENCIES_VEHICULE, consulterQuirkDeficiency
} from '../../../imperium/vehicules.js';
import {
  calculerArmureEffective, encombrementModsArmure, modArmureEndommage,
  QUIRKS_DEFICIENCIES_ARMES, QUIRKS_DEFICIENCIES_ARMURES, QUIRKS_DEFICIENCIES_EQUIPEMENT,
  consulterQuirkDeficiency as consulterQuirkDeficiencyRegles,
  TALENTS_MRG, possedeTalent, estCritiqueTankbuster, testPassagersHothead
} from '../../../imperium/regles.js';

/** Fournisseur de dés scriptés : un appel par dé ; dé manquant -> RangeError. */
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
    },
    restants: () => ({ d100: jets.length, lancer: valeurs.length })
  };
}

const pilote50 = { id: 'pilote', competences: { Pilotage: 50 } };

// ---------------------------------------------------------------------------
// Purete du module
// ---------------------------------------------------------------------------

test('module pur : vehicules.js importe uniquement ./regles.js et n\'accède pas au DOM', () => {
  const src = readFileSync(new URL('../../../imperium/vehicules.js', import.meta.url), 'utf8');
  const imports = [...src.matchAll(/^import\s[^;]*from\s+'([^']+)'/gm)].map(m => m[1]);
  assert.deepEqual(imports, ['./regles.js']);
  assert.doesNotMatch(src, /\b(document|window|localStorage)\b/);
});

// ---------------------------------------------------------------------------
// Tables de coups critiques par type de vehicule (MRG p. 72-73)
// ---------------------------------------------------------------------------

test('tables de crit vehicule : 4 types + alias antigrav, roues = Core p. 227', () => {
  assert.deepEqual(Object.keys(TABLES_CRITIQUES_VEHICULE), ['roues', 'chenilles', 'marcheur', 'aeronef', 'antigrav']);
  assert.equal(TABLES_CRITIQUES_VEHICULE.roues, TABLE_CRITIQUES_VEHICULE); // Wheeled p. 73 = Core p. 227
  assert.equal(TABLES_CRITIQUES_VEHICULE.antigrav, TABLES_CRITIQUES_VEHICULE.aeronef); // antigrav = aeronef (p. 67)
});

test('consulterCritiqueVehicule : defaut roues (p. 227) et entrees propres a chaque type (p. 72-73)', () => {
  assert.equal(consulterCritiqueVehicule(2).effet, 'aucun');
  assert.equal(consulterCritiqueVehicule(5).effet, 'bossele');
  assert.equal(consulterCritiqueVehicule(16).effet, 'detruit');
  assert.equal(consulterCritiqueVehicule(99).effet, 'detruit');
  // Roues 14-15 : mobilite simple, pas de champ propre MRG.
  const roues14 = consulterCritiqueVehicule(14, 'roues');
  assert.equal(roues14.effet, 'mobilite');
  assert.equal(roues14.toucheMoteur, undefined);
  // Aeronef 14-15 (p. 72) : Engine/Wing Hit, -10 au controle, hors de controle sous lente.
  const aer14 = consulterCritiqueVehicule(14, 'aeronef');
  assert.equal(aer14.toucheMoteur, true);
  assert.equal(aer14.malusPiloteControle, -10);
  assert.equal(aer14.sousLenteHorsDeControle, true);
  assert.equal(aer14.page, 72);
  assert.equal(consulterCritiqueVehicule(14, 'antigrav'), aer14); // alias
  // Chenilles 14-15 (p. 72) : Engine/Wheels Hit, immobilise sous lente, sans malus de controle.
  const chen14 = consulterCritiqueVehicule(15, 'chenilles');
  assert.equal(chen14.toucheMoteur, true);
  assert.equal(chen14.malusPiloteControle, undefined);
  // 8-9 : roues equipage avec controle si conducteur touche (p. 227) ; aeronef chaque occupant (p. 72) ;
  // marcheur equipage sonne (p. 73).
  const roues8 = consulterCritiqueVehicule(8, 'roues');
  assert.equal(roues8.effet, 'equipage');
  assert.equal(roues8.controleSiConducteurTouche, 'intermediaire');
  assert.equal(consulterCritiqueVehicule(9, 'aeronef').chaqueOccupant, true);
  assert.equal(consulterCritiqueVehicule(8, 'marcheur').effet, 'equipageSonne');
  // 12-13 aeronef (p. 72) : danger mineur si vide ou toxique.
  assert.equal(consulterCritiqueVehicule(12, 'aeronef').dangerMineurSiVideOuToxique, true);
  // 14-15 marcheur (p. 73) : chute si immobilise.
  assert.equal(consulterCritiqueVehicule(14, 'marcheur').chuteSiImmobilise, true);
});

// ---------------------------------------------------------------------------
// Coups critiques selon le type (roulerCritiqueVehicule / attaquerVehicule)
// ---------------------------------------------------------------------------

test('crit aeronef 8-9 : chaque occupant teste Endurance (Résistance) (+0) ou subit 1d10 (p. 72)', () => {
  // Seuil lu via la compétence Endurance (Résistance), repli sur E (p. 92) : la compétence l'emporte sur la carac brute.
  const occupants = [
    { id: 'a', competences: { 'Endurance (Résistance)': 60 }, carac: { E: 30 } },
    { id: 'b', competences: { 'Endurance (Résistance)': 60 }, carac: { E: 30 } }
  ];
  // Aucun dé de choix d'occupant n'est consommé : chaque occupant teste (p. 72).
  const des = desScriptes({ d100: [50, 90], lancer: [['1d10', 8], ['1d10', 4]] });
  const r = roulerCritiqueVehicule({ vehicule: { type: 'aeronef' }, occupants }, des);
  assert.equal(r.effet, 'equipage');
  assert.equal(r.detail.chaqueOccupant, true);
  assert.equal(r.detail.occupants.length, 2);
  assert.equal(r.detail.occupants[0].test.seuil, 60); // compétence, pas carac.E (30)
  assert.equal(r.detail.occupants[0].test.reussi, true); // jet 50 vs seuil 60
  assert.equal(r.detail.occupants[0].degats, null);
  assert.equal(r.detail.occupants[1].test.reussi, false); // jet 90
  assert.equal(r.detail.occupants[1].degats, 4); // 1d10 = 4
  assert.deepEqual(des.restants(), { d100: 0, lancer: 0 }); // pas de 1dN de choix-occupant
});

test('crit aeronef 10/11 sans cargaison ni arme : repli sur l\'entrée equipage 8-9, chaque occupant teste (p. 72)', () => {
  const occupants = [{ id: 'a', competences: { 'Endurance (Résistance)': 60 }, carac: { E: 30 } }];
  // 1d10 = 10 (cargaison) -> repli equipage ; chaque occupant teste (entrée 8-9 du type aeronef).
  const des = desScriptes({ d100: [50], lancer: [['1d10', 10]] });
  const r = roulerCritiqueVehicule({ vehicule: { type: 'aeronef' }, occupants }, des);
  assert.equal(r.effet, 'equipage');
  assert.equal(r.detail.chaqueOccupant, true); // lu sur l'entrée equipage du type, pas sur l'entrée 10
  assert.equal(r.detail.occupants[0].test.seuil, 60);
  assert.equal(r.detail.occupants[0].test.reussi, true);
  assert.deepEqual(des.restants(), { d100: 0, lancer: 0 });
  // Repli 11 (arme) sans arme disponible : idem.
  const des11 = desScriptes({ d100: [90], lancer: [['1d10', 10], ['1d10', 5]] }); // K5 : 1d10 10 + bonus 1 = 11
  const r11 = roulerCritiqueVehicule({ vehicule: { type: 'aeronef', armes: [] }, bonus: 1, occupants }, des11);
  assert.equal(r11.effet, 'equipage');
  assert.equal(r11.detail.chaqueOccupant, true);
  assert.equal(r11.detail.occupants[0].test.reussi, false); // jet 90 vs seuil 60
  assert.equal(r11.detail.occupants[0].degats, 5); // 1d10 = 5
  assert.deepEqual(des11.restants(), { d100: 0, lancer: 0 });
});

test('crit aeronef 14-15 : toucheMoteur, malusControle -10 et -1 cran de vitesse (p. 72)', () => {
  const des = desScriptes({ d100: [30], lancer: [['1d10', 10]] }); // K5 : 10 + bonus 4 = 14
  const r = roulerCritiqueVehicule({ vehicule: { type: 'aeronef', vitesse: 'normale' }, bonus: 4, pilote: pilote50 }, des);
  assert.equal(r.effet, 'mobilite');
  assert.equal(r.vehicule.malusControle, -10); // stocke pour les futurs tests de controle
  assert.equal(r.vehicule.vitesse, 'lente'); // -1 cran
  assert.equal('tombe' in r.vehicule, false); // aucune note invisible (choix de David, 23/12/2026)
  assert.equal(r.horsDeControle, false); // vitesse lente, pas encore immobilise
  assert.equal(r.controle.requis, true);
  assert.equal(r.controle.reussi, true); // Pilotage 50, Difficile (-10), jet 30
  assert.deepEqual(des.restants(), { d100: 0, lancer: 0 });
});

test('crit aeronef 14-15 sous lente : hors de controle (p. 72)', () => {
  const des = desScriptes({ d100: [90], lancer: [['1d10', 10]] }); // K5 : 10 + bonus 5 = 15
  const r = roulerCritiqueVehicule({ vehicule: { type: 'aeronef', vitesse: 'lente' }, bonus: 5, pilote: pilote50 }, des);
  assert.equal(r.vehicule.vitesse, 'immobilise');
  assert.equal(r.horsDeControle, true); // sous lente -> hors de controle (p. 72)
  assert.equal(r.controle.reussi, false); // jet 90
});

test('crit chenilles 14-15 : ignore une fois par armoured-tracks, re-arme par reparation (p. 78-80)', () => {
  const des = desScriptes({ lancer: [['1d10', 10]] }); // K5 : 10 + bonus 4 = 14
  const r = roulerCritiqueVehicule({ vehicule: { type: 'chenilles', traits: ['armoured-tracks'] }, bonus: 4, pilote: pilote50 }, des);
  assert.equal(r.detail.chenillesBlindeesIgnore, true);
  assert.equal(r.effet, 'aucun'); // le Engine/Wheels Hit est ignore
  assert.equal(r.vehicule.chenillesBlindeesUtilisees, true); // consommation
  assert.equal(r.vehicule.vitesse, 'normale'); // pas de perte de vitesse
  assert.deepEqual(des.restants(), { d100: 0, lancer: 0 }); // aucun test de controle
  // Reparation en combat reussie : le trait est re-arme (PL p. 103 + MRG p. 78-80).
  const desRep = desScriptes({ d100: [20] });
  const rep = reparerVehiculeEnCombat(
    { vehicule: r.vehicule, technicien: { competences: { 'Tech (Ingénierie)': 60 } } },
    desRep
  );
  assert.equal(rep.reussi, true); // Tres ardu (-30) : seuil 30, jet 20
  assert.equal(rep.vehicule.chenillesBlindeesUtilisees, false);
});

test('crit marcheur 8-9 : equipage sonne, Endurance (+0) ou sonne mineur 3 rounds (p. 73)', () => {
  const des = desScriptes({ d100: [90], lancer: [['1d10', 8], ['1d1', 1]] });
  const r = roulerCritiqueVehicule({
    vehicule: { type: 'marcheur' },
    occupants: [{ id: 'a', carac: { E: 50 } }]
  }, des);
  assert.equal(r.effet, 'equipageSonne');
  assert.equal(r.detail.sonne, true); // jet 90 vs Endurance 50
  assert.equal(r.detail.etat, 'sonne');
  assert.equal(r.detail.niveau, 'mineur');
  assert.equal(r.detail.dureeRounds, 3);
  assert.deepEqual(des.restants(), { d100: 0, lancer: 0 });
});

test('crit marcheur 14-15 sous lente : test de Pilotage ou le marcheur chute (renverse, p. 73)', () => {
  const des = desScriptes({ d100: [30, 90], lancer: [['1d10', 10]] }); // K5 : 10 + bonus 4 = 14
  const r = roulerCritiqueVehicule({ vehicule: { type: 'marcheur', vitesse: 'lente' }, bonus: 4, pilote: pilote50 }, des);
  assert.equal(r.vehicule.vitesse, 'immobilise');
  assert.equal(r.controle.reussi, true); // jet 30 vs seuil 40
  assert.equal(r.vehicule.renverse, true); // second test (chute) rate : jet 90
  assert.equal(r.detail.renverse, true);
});

test('crit marcheur 14-15 : Manœuvrable donne +1 DR au test de chute (p. 226, 73)', () => {
  // Test de chute : seuil 50 (+0), jet 59 -> DR 0 sans bonus (échec, 59 > 50) ; avec Manœuvrable
  // +1 DR -> DR +1 -> réussite. Cas décisif pour le bonus.
  const des = desScriptes({ d100: [30, 59], lancer: [['1d10', 10]] }); // K5 : 10 + bonus 4 = 14
  const r = roulerCritiqueVehicule(
    { vehicule: { type: 'marcheur', vitesse: 'lente', traits: ['manoeuvrable'] }, bonus: 4, pilote: pilote50 },
    des
  );
  assert.equal(r.detail.testChute.bonusDR, 1); // p. 226 : +1 DR
  assert.equal(r.detail.testChute.reussi, true); // DR 0 + 1 = +1
  assert.ok(!r.vehicule.renverse); // pas de chute
  // Sans le trait, le même jet rate.
  const desSans = desScriptes({ d100: [30, 59], lancer: [['1d10', 10]] });
  const rSans = roulerCritiqueVehicule(
    { vehicule: { type: 'marcheur', vitesse: 'lente' }, bonus: 4, pilote: pilote50 },
    desSans
  );
  assert.equal(rSans.detail.testChute.bonusDR, 0);
  assert.equal(rSans.detail.testChute.reussi, false);
  assert.equal(rSans.vehicule.renverse, true);
});

test('trait frail : 2d10 en gardant le pire resultat (p. 84)', () => {
  const des = desScriptes({ lancer: [['1d10', 3], ['1d10', 9], ['1d10', 7]] });
  const r = roulerCritiqueVehicule({ vehicule: { type: 'roues', traits: ['frail'] } }, des);
  assert.equal(r.jetCritique, 9); // pire des deux
  assert.equal(r.total, 9);
  assert.equal(r.effet, 'equipage'); // 8-9 roues
  assert.equal(r.detail.degatsEquipage, 7); // 1d10 hors attaque (p. 227)
});

test('quirk bulwark : -1 au total du jet de crit, minimum 1 (p. 120)', () => {
  const des = desScriptes({ lancer: [['1d10', 2]] });
  const r = roulerCritiqueVehicule({ vehicule: { type: 'roues', quirks: ['bulwark'] } }, des);
  assert.equal(r.total, 1); // 2 - 1, borne a 1
  assert.equal(r.effet, 'aucun');
});

test('quirk selfish-preservation : cargaison/arme devient equipage sur 1d10 >= 6 (p. 120)', () => {
  const des = desScriptes({ lancer: [['1d10', 10], ['1d10', 6], ['1d10', 5]] }); // K5 : 10 + bonus 1 = 11
  const r = roulerCritiqueVehicule({ vehicule: { type: 'roues', armes: ['laser'], quirks: ['selfish-preservation'] }, bonus: 1 }, des);
  assert.equal(r.selfishPreservation, true); // 1d10 = 6
  assert.equal(r.effet, 'equipage'); // repli sur equipage
  assert.equal(r.detail.degatsEquipage, 5);
});

test('detruit : 1d10+10 et enflamme ; volatile-cargo frappe toute la Zone (p. 227, 80)', () => {
  const des = desScriptes({ lancer: [['1d10', 10], ['1d10', 7]] }); // K5 : 10 + bonus 6 = 16
  const r = roulerCritiqueVehicule({ vehicule: { type: 'roues', traits: ['volatile-cargo'] }, bonus: 6 }, des);
  assert.equal(r.effet, 'detruit');
  assert.equal(r.vehicule.detruit, true);
  assert.equal(r.detail.degatsOccupants, 17); // 1d10+10
  assert.equal(r.detail.etat, 'enflamme');
  assert.equal(r.detail.zoneEntiere, true); // p. 80 : toute la Zone
});

test('quirks protective (-1 degats, min 1) et tomb-vehicle (+1 degats) sur les occupants (p. 120)', () => {
  const desP = desScriptes({ lancer: [['1d10', 10], ['1d10', 7]] }); // K5 : 10 + bonus 6 = 16
  const rP = roulerCritiqueVehicule({ vehicule: { type: 'roues', quirks: ['protective'] }, bonus: 6 }, desP);
  assert.equal(rP.detail.degatsOccupants, 16); // 17 - 1
  const desT = desScriptes({ lancer: [['1d10', 10], ['1d10', 7]] });
  const rT = roulerCritiqueVehicule({ vehicule: { type: 'roues', quirks: ['tomb-vehicle'] }, bonus: 6 }, desT);
  assert.equal(rT.detail.degatsOccupants, 18); // 17 + 1
});

test('attaquerVehicule : l\'excedent de degats bonusse le jet de crit, table du type (p. 226-227)', () => {
  // Armure frontale 5, degats 8 -> excedent 3 ; 1d10 = 4 -> total 7 -> bossele (p. 227).
  const des = desScriptes({ lancer: [['1d10', 4]] });
  const r = attaquerVehicule({ vehicule: { type: 'roues', armureAvant: 5 }, degatsEntrants: 8, pilote: pilote50 }, des);
  assert.equal(r.touche, true);
  assert.equal(r.armureEffective, 5);
  assert.equal(r.excedent, 3);
  assert.equal(r.total, 7);
  assert.equal(r.effet, 'bossele');
  assert.equal(r.vehicule.bossele, 1);
  // Sans penetration : aucun jet de crit (p. 226).
  const des2 = desScriptes();
  const r2 = attaquerVehicule({ vehicule: { type: 'chenilles', armureAvant: 5 }, degatsEntrants: 5 }, des2);
  assert.equal(r2.touche, false);
  assert.equal(r2.jetCritique, null);
  assert.deepEqual(des2.restants(), { d100: 0, lancer: 0 });
});

// ---------------------------------------------------------------------------
// Traits de vehicule MRG (p. 74-85)
// ---------------------------------------------------------------------------

test('TRAITS_VEHICULE_MRG : 10 traits + variante open-passengers (p. 74-85)', () => {
  assert.deepEqual(Object.keys(TRAITS_VEHICULE_MRG), [
    'frail', 'armoured-tracks', 'volatile-cargo', 'sluggish', 'sturdy-tracks', 'sturdy-wheels',
    'high-ground', 'cargo-hauler', 'mount-options', 'auspex-suite'
  ]);
  assert.deepEqual(Object.keys(VARIANTES_TRAITS_VEHICULE), ['open-passengers']); // p. 84
  const tous = tousLesTraitsVehicule();
  assert.ok('frail' in tous && 'open-passengers' in tous && 'auspex-suite' in tous);
});

test('effets de traits : high-ground, sturdy, sluggish, cargo-hauler, mount-options, auspex (p. 74-85)', () => {
  // High Ground (p. 75, 81-82) : Avantage contre une cible en contrebas.
  assert.deepEqual(avantagesHighGround({ traits: ['high-ground'] }, { enContrebas: true }), ['avantage']);
  assert.deepEqual(avantagesHighGround({ traits: ['high-ground'] }, { enContrebas: false }), []);
  assert.deepEqual(avantagesHighGround({ traits: [] }, { enContrebas: true }), []);
  // Sturdy Tracks/Wheels (p. 78-80, 85) : terrains difficiles ignores.
  assert.equal(terrainsDifficilesIgnores({ traits: ['sturdy-wheels'] }), true);
  assert.equal(terrainsDifficilesIgnores({ traits: ['sturdy-tracks'] }), true);
  assert.equal(terrainsDifficilesIgnores({ traits: [] }), false);
  // Sluggish (p. 84) : +1 cran par tour, max rapide ; un véhicule immobilisé ne progresse pas.
  const sluggish = { traits: ['sluggish'] };
  assert.equal(progressionSluggish(sluggish, 'lente'), 'normale');
  assert.equal(progressionSluggish(sluggish, 'normale'), 'rapide');
  assert.equal(progressionSluggish(sluggish, 'rapide'), 'rapide');
  assert.equal(progressionSluggish(sluggish, 'immobilise'), 'immobilise'); // sous « lente » : inchangé (p. 227)
  assert.equal(progressionSluggish({ traits: [] }, 'lente'), 'lente');
  // Cargo Hauler (p. 74) : vehicule <= grande ou conteneur.
  const hauler = { traits: ['cargo-hauler'] };
  assert.equal(peutTransporterCargaison(hauler, { taille: 'grande' }), true);
  assert.equal(peutTransporterCargaison(hauler, { taille: 'enorme' }), false);
  assert.equal(peutTransporterCargaison(hauler, { type: 'conteneur' }), true);
  assert.equal(peutTransporterCargaison({ traits: [] }, { taille: 'petite' }), false);
  // Mount Options (p. 75, 82, 85) : Enc max d'une arme montee = valeur du trait.
  const mount = { traits: [{ id: 'mount-options', valeur: 3 }] };
  assert.equal(encArmeMonteeMax(mount), 3);
  assert.equal(peutMonterArmeMontee(mount, { encombrement: 3 }), true);
  assert.equal(peutMonterArmeMontee(mount, { encombrement: 4 }), false);
  assert.equal(encArmeMonteeMax({ traits: [] }), null);
  assert.equal(peutMonterArmeMontee({ traits: [] }, { encombrement: 1 }), false);
  // Auspex Suite (p. 85) : auspex extreme + multicompasse + vox caster.
  assert.deepEqual([...EQUIPEMENT_AUSPEX_SUITE], ['auspex-extreme', 'multicompasse', 'vox-caster']);
  assert.deepEqual(equipementAuspexSuite({ traits: ['auspex-suite'] }), [...EQUIPEMENT_AUSPEX_SUITE]);
  assert.deepEqual(equipementAuspexSuite({ traits: [] }), []);
});

test('ejection hors de controle : test de Réflexes (+0), echec = ejecte sans dégâts inventés (p. 226, 84)', () => {
  const occupant = { id: 'p1', competences: { Réflexes: 50 }, carac: { Ag: 40 } };
  const desOK = desScriptes({ d100: [30] });
  const rOK = testEjectionHorsDeControle({ occupant }, desOK);
  assert.equal(rOK.test.seuil, 50); // compétence Réflexes (repli Ag, p. 92)
  assert.equal(rOK.reussi, true);
  assert.equal(rOK.ejecte, false);
  assert.equal(rOK.degats, null);
  // Échec : projeté, mais le livre n'imprime aucun dégât à l'éjection (p. 226/84).
  const desKO = desScriptes({ d100: [90] });
  const rKO = testEjectionHorsDeControle({ occupant }, desKO);
  assert.equal(rKO.ejecte, true);
  assert.equal(rKO.degats, null); // aucun 1d10+|DR| inventé
  assert.deepEqual(desKO.restants(), { d100: 0, lancer: 0 });
  // Dégâts explicites fournis par le MJ (ex. crash, 1d10 p. 226) : pris en compte tels quels.
  const desCrash = desScriptes({ d100: [90], lancer: [['1d10', 6]] });
  const rCrash = testEjectionHorsDeControle({ occupant, degatsEjection: '1d10' }, desCrash);
  assert.equal(rCrash.degats.valeur, 6);
});

// ---------------------------------------------------------------------------
// Actions de vehicule MRG (p. 69-71)
// ---------------------------------------------------------------------------

test('ACTIONS_VEHICULE_MRG : 8 actions (p. 69-71), coquille de la p. 69 notee', () => {
  assert.deepEqual(ACTIONS_VEHICULE_MRG.map(a => a.id), [
    'abattre-aeronef', 'ecraser-vehicule', 'atterrissage-urgence', 'se-rapprocher',
    'sauter-sur-vehicule', 'prendre-le-volant', 'faufiler-vehicule', 'utiliser-arme-vehicule'
  ]);
  const abattre = ACTIONS_VEHICULE_MRG.find(a => a.id === 'abattre-aeronef');
  assert.match(abattre.noteCoquille, /p\. 69/);
  assert.equal(abattre.page, 69);
});

test('abattreAeronef : attaque à distance (Tir), succès = descente d\'1 Zone, crit seulement si le sol est touché (p. 69)', () => {
  const attaquant = { id: 'a', competences: { Tir: 50 }, carac: { CT: 40 } };
  // Succès (jet 30 vs seuil 50) sans toucher le sol : descente d'1 Zone, AUCUN crit, aucun dé de table.
  const des = desScriptes({ d100: [30] });
  const r = abattreAeronef({ vehiculeCible: { type: 'aeronef' }, attaquant }, des);
  assert.equal(r.reussi, true);
  assert.equal(r.test.kind, 'tir');
  assert.equal(r.test.seuil, 50); // compétence Tir (repli CT, p. 92)
  assert.equal(r.descendUneZone, true);
  assert.equal(r.toucheLeSol, false);
  assert.equal(r.critique, null);
  assert.equal(r.vehiculeCible.descendUneZone, true);
  assert.equal(r.vehiculeCible.horsDeControle, false); // jamais de hors de contrôle inventé
  assert.deepEqual(des.restants(), { d100: 0, lancer: 0 });
  // Succès alors que la cible n'est plus qu'à 1 Zone du sol : elle touche le sol -> crit Flyer (p. 69, 72).
  const desSol = desScriptes({ d100: [30], lancer: [['1d10', 4]] });
  const rSol = abattreAeronef({ vehiculeCible: { type: 'aeronef' }, attaquant, auSol: true }, desSol);
  assert.equal(rSol.toucheLeSol, true);
  assert.equal(rSol.critique.effet, 'bossele'); // 1d10 = 4 sur la table Flyer
  // Échec du tir : rien ne se passe.
  const desKO = desScriptes({ d100: [90] });
  const rKO = abattreAeronef({ vehiculeCible: { type: 'aeronef' }, attaquant }, desKO);
  assert.equal(rKO.reussi, false);
  assert.equal(rKO.descendUneZone, false);
  assert.equal(rKO.critique, null);
  // Restriction : cible non volante refusée (p. 69).
  assert.throws(() => abattreAeronef({ vehiculeCible: { type: 'roues' }, attaquant }, desScriptes()), /non volante/);
});

test('abattreAeronef : la table des crits reçoit le véhicule BRUT (quirks p. 120, malusControle p. 72)', () => {
  const attaquant = { id: 'a', competences: { Tir: 50 }, carac: { CT: 40 } };
  // Cible BRUTE avec quirk Bulwark (-1 au jet de crit, p. 120) et malusControle -10 déjà subi (p. 72).
  // K5 : un 1d10 ne dépasse pas 10 ; cinq « cabossé » (+5) portent le jet à 15 avant Bulwark.
  const vehiculeCible = { id: 'f1', type: 'aeronef', vitesse: 'normale', quirks: ['bulwark'], malusControle: -10, bossele: 5 };
  // Tir réussi (jet 30, seuil 50), cible au sol -> crit Flyer : 1d10 = 10 + 5, -1 Bulwark -> total 14 (14-15).
  // Test de contrôle Difficult (-10) : seuil = 50 + malusControle(-10) = 40, lu sur le véhicule BRUT.
  const des = desScriptes({ d100: [30, 30], lancer: [['1d10', 10]] });
  const r = abattreAeronef({ vehiculeCible, attaquant, piloteCible: pilote50, auSol: true }, des);
  assert.equal(r.toucheLeSol, true);
  assert.equal(r.critique.total, 14); // Bulwark appliqué : lu sur le brut, pas sur la copie normalisée
  assert.equal(r.critique.controle.requis, true); // 14-15 Flyer : Engine/Wing Hit (p. 72)
  assert.equal(r.critique.controle.test.seuil, 40); // malusControle -10 du brut pris en compte (p. 72)
  assert.deepEqual(r.critique.vehicule.quirks, ['bulwark']); // quirk préservé
  assert.equal(r.critique.vehicule.malusControle, -10); // stocké sur le véhicule (p. 72)
  assert.deepEqual(r.vehiculeCible.quirks, ['bulwark']); // propagé en sortie
  assert.deepEqual(des.restants(), { d100: 0, lancer: 0 });
});

test('ecraserVehicule : restrictions chenilles/marcheur et taille >= cible (p. 69)', () => {
  const pilote = pilote50;
  // Véhicule à roues : refusé (p. 69).
  assert.throws(
    () => ecraserVehicule({ vehicule: { type: 'roues', taille: 'grande' }, pilote, cible: { taille: 'moyenne' } }, desScriptes()),
    /chenilles ou marcheur/
  );
  // Taille inférieure à la cible : refusé (p. 69).
  assert.throws(
    () => ecraserVehicule({ vehicule: { type: 'chenilles', taille: 'moyenne' }, pilote, cible: { taille: 'grande' } }, desScriptes()),
    /Taille insuffisante/
  );
  assert.throws(
    () => ecraserVehicule({ vehicule: { type: 'marcheur', taille: 'petite' }, pilote, cible: { id: 'c', type: 'roues', armureAvant: 4, armureCote: 4, taille: 'moyenne' } }, desScriptes()),
    /Taille insuffisante/
  );
});

test('ecraserVehicule : Pilotage Difficile (-10) opposé à +0, piéton touché = blessure critique directe (p. 69-70)', () => {
  const des = desScriptes({ d100: [30, 80], lancer: [['1d10', 7]] });
  const r = ecraserVehicule({
    vehicule: { type: 'chenilles', taille: 'moyenne' },
    pilote: pilote50,
    cible: { id: 'ennemi', competences: { 'Réflexes (Esquive)': 40 } }
  }, des);
  assert.equal(r.reussi, true); // DR +1 vs -4
  assert.equal(r.testAttaque.difficulte, 'difficile'); // -10 : difficulté de l'action (p. 69)
  assert.equal(r.testDefense.difficulte, 'intermediaire'); // +0 pour la défense (p. 190)
  assert.equal(r.degats.total, 10); // base 5 (moyenne, table p. 227) + drNet 5
  assert.equal(r.degats.spread, false); // taille moyenne : pas de Spread (p. 69 : grande ou plus)
  // Piéton touché : blessure critique DIRECTE, sans dégâts normaux (p. 69).
  assert.equal(r.degatsCible, null);
  assert.equal(r.degatsAttaquant, null); // le véhicule écraseur ne subit rien (contrairement au bélier, p. 227)
  assert.equal(r.blessureCritique.jet, 7); // 1d10 seul pour la table des blessures
  assert.equal(r.blessureCritique.localisation, 'corps'); // localisation « as normal » (p. 211) : unités du jet 30 -> 0 -> corps
  assert.deepEqual(des.restants(), { d100: 0, lancer: 0 });
  // Taille grande ou plus : Spread (p. 69).
  const desG = desScriptes({ d100: [30, 80], lancer: [['1d10', 3]] });
  const rG = ecraserVehicule({
    vehicule: { type: 'marcheur', taille: 'grande' },
    pilote: pilote50,
    cible: { id: 'ennemi', competences: { 'Réflexes (Esquive)': 40 } }
  }, desG);
  assert.equal(rG.degats.spread, true);
  assert.equal(rG.degats.total, 15); // base 10 (grande) + drNet 5
  assert.equal(rG.blessureCritique.jet, 3);
});

test('ecraserVehicule : cible véhicule, +2 au crit par point de dégâts au-delà de l\'armure (p. 69)', () => {
  const cible = { id: 'c', type: 'roues', armureAvant: 4, armureCote: 4, taille: 'moyenne' };
  // Attaque : jet 30 (seuil 40, DR +1) vs défense Pilotage jet 90 (seuil 50, DR -4) -> drNet 5.
  // Dégâts = base 5 (moyenne) + 5 = 10 ; armure 4 -> excédent 6 -> bonus crit = 12 ; 1d10 = 2 -> total 14.
  const des = desScriptes({ d100: [30, 90, 30], lancer: [['1d10', 2]] });
  const r = ecraserVehicule({
    vehicule: { type: 'chenilles', taille: 'moyenne' },
    pilote: pilote50,
    cible, piloteCible: pilote50
  }, des);
  assert.equal(r.reussi, true);
  assert.equal(r.testDefense.difficulte, 'intermediaire'); // +0
  assert.equal(r.degatsCible, 6); // 10 - armure 4
  assert.equal(r.degatsAttaquant, null); // aucun dégât pour le véhicule écraseur (p. 69)
  assert.ok(r.critique);
  assert.equal(r.critique.total, 14); // 1d10 = 2 + bonus 12 (6 x 2, p. 69)
  assert.equal(r.critique.entree.effet, 'mobilite'); // 14-15 roues
  assert.deepEqual(des.restants(), { d100: 0, lancer: 0 });
});

test('ecraserVehicule : aucun jet de crit si l\'armure de la cible absorbe tous les dégâts (p. 68-69)', () => {
  // p. 68 : seule une attaque qui PÉNÈTRE l'armure provoque un jet sur la table des crits.
  // Taille moyenne = 5 + DR (p. 70/227) ; armure 8 -> aucun point au-delà -> critique null, aucun dé.
  const cible = { id: 'c', type: 'roues', armureAvant: 8, armureCote: 8, taille: 'moyenne' };
  // Attaque : jet 30 (seuil 40, DR +1) vs défense Pilotage jet 50 (seuil 50, DR 0) -> drNet +1, dégâts 6.
  const des = desScriptes({ d100: [30, 50], lancer: [] });
  const r = ecraserVehicule({
    vehicule: { type: 'chenilles', taille: 'moyenne' },
    pilote: pilote50,
    cible, piloteCible: pilote50
  }, des);
  assert.equal(r.reussi, true);
  assert.equal(r.touche, true); // l'écrasement a bien lieu (test opposé gagné)
  assert.equal(r.degats.total, 6); // base 5 (moyenne) + drNet 1
  assert.equal(r.degatsCible, 0); // 6 - armure 8 = 0 : l'armure absorbe tout
  assert.equal(r.critique, null); // aucun jet sur la table des crits (p. 68)
  assert.deepEqual(des.restants(), { d100: 0, lancer: 0 }); // aucun 1d10 de table consommé
});

test('ecraserVehicule : la table des crits reçoit la cible BRUTE (Armoured Tracks déjà consommé, p. 80)', () => {
  // Cible chenilles avec trait Armoured Tracks et chenillesBlindeesUtilisees = true (déjà consommé, p. 80) :
  // le Engine/Wheels Hit 14-15 NE doit PAS être ignoré, et le champ brut doit être préservé en sortie.
  const cible = {
    id: 'c', type: 'chenilles', armureAvant: 4, armureCote: 4, taille: 'moyenne',
    traits: ['armoured-tracks'], chenillesBlindeesUtilisees: true
  };
  // Attaque jet 30 (DR +1) vs défense jet 90 (DR -4) -> drNet +5 ; dégâts = 5 + 5 = 10 ; armure 4 -> excédent 6.
  // 1d10 = 2 + bonus 12 -> total 14 (14-15 chenilles, toucheMoteur) ; contrôle Difficult, seuil 50, jet 30.
  const des = desScriptes({ d100: [30, 90, 30], lancer: [['1d10', 2]] });
  const r = ecraserVehicule({
    vehicule: { type: 'chenilles', taille: 'moyenne' },
    pilote: pilote50,
    cible, piloteCible: pilote50
  }, des);
  assert.equal(r.degatsCible, 6);
  assert.equal(r.critique.total, 14);
  assert.equal(r.critique.effet, 'mobilite'); // PAS ignoré : chenillesBlindeesUtilisees lu sur la cible BRUTE (p. 80)
  assert.equal(r.critique.detail?.chenillesBlindeesIgnore, undefined);
  assert.equal(r.critique.vehicule.chenillesBlindeesUtilisees, true); // champ brut préservé
  assert.deepEqual(des.restants(), { d100: 0, lancer: 0 });
});

test('atterrissageUrgence : aéronef seul, succès = atterrissage lourd sans dégâts, échec = -1 Zone + table Flyer (+1d5/passager au sol) (p. 69)', () => {
  // Restriction : véhicule non volant refusé (p. 69).
  assert.throws(
    () => atterrissageUrgence({ vehicule: { type: 'roues' }, pilote: pilote50 }, desScriptes()),
    /aéronefs/
  );
  // Succès : posé, aucun dégât, aucun hors de contrôle, aucune vitesse forcée (p. 69).
  const desOK = desScriptes({ d100: [30] });
  const rOK = atterrissageUrgence({ vehicule: { type: 'aeronef', vitesse: 'rapide', horsDeControle: true }, pilote: pilote50 }, desOK);
  assert.equal(rOK.reussi, true);
  assert.equal(rOK.atterri, true);
  assert.equal(rOK.vehicule.horsDeControle, true); // inchangé : pas de hors de contrôle inventé ni retiré
  assert.equal(rOK.vehicule.vitesse, 'rapide'); // pas de vitesse 'lente' inventée
  assert.equal(rOK.critique, null);
  assert.deepEqual(desOK.restants(), { d100: 0, lancer: 0 });
  // Échec : descente d'1 Zone + crit Flyer avec le pilote (contrôle au seuil du pilote, pas 0).
  const desKO = desScriptes({ d100: [90, 30], lancer: [['1d10', 10]] }); // K5 : 10 + 4 « cabossé » = 14
  const rKO = atterrissageUrgence({ vehicule: { type: 'aeronef', vitesse: 'normale', bossele: 4 }, pilote: pilote50 }, desKO);
  assert.equal(rKO.reussi, false);
  assert.equal(rKO.atterri, false);
  assert.equal(rKO.descendUneZone, true);
  assert.ok(rKO.critique);
  assert.equal(rKO.critique.controle.requis, true); // 14-15 Flyer : test de contrôle Difficult (-10)
  assert.equal(rKO.critique.controle.test.seuil, 50); // seuil du pilote (et non 0)
  assert.equal(rKO.critique.controle.reussi, true); // jet 30 vs seuil 40
  assert.equal(rKO.degatsPassagers, null); // pas au sol
  // Échec alors que l'aéronef touche le sol : 1d5 dégâts pour tous les passagers en plus (p. 69).
  const desSol = desScriptes({ d100: [90], lancer: [['1d10', 10], ['1d10', 7], ['1d5', 3]] }); // K5 : 10 + 6 = 16
  const rSol = atterrissageUrgence(
    { vehicule: { type: 'aeronef', bossele: 6 }, pilote: pilote50, occupants: [{ id: 'p1' }, { id: 'p2' }], auSol: true },
    desSol
  );
  assert.equal(rSol.toucheLeSol, true);
  assert.equal(rSol.critique.effet, 'detruit'); // 16+
  assert.equal(rSol.degatsPassagers.expression, '1d5');
  assert.equal(rSol.degatsPassagers.valeur, 3);
  assert.deepEqual(rSol.degatsPassagers.passagers, ['p1', 'p2']);
});

test('atterrissageUrgence : la table Flyer reçoit le véhicule BRUT (quirks p. 120, malusControle p. 72)', () => {
  // Échec (jet 90, seuil 50) sur un aéronef BRUT portant quirk Bulwark et malusControle -10 déjà subi :
  // 1d10 = 10 + 5 « cabossé » (K5), -1 Bulwark -> total 14 (14-15 Flyer) ; contrôle Difficult au seuil 50 + (-10) = 40.
  const vehicule = { id: 'f', type: 'aeronef', vitesse: 'normale', quirks: ['bulwark'], malusControle: -10, bossele: 5 };
  const des = desScriptes({ d100: [90, 30], lancer: [['1d10', 10]] });
  const r = atterrissageUrgence({ vehicule, pilote: pilote50 }, des);
  assert.equal(r.reussi, false);
  assert.equal(r.descendUneZone, true);
  assert.equal(r.critique.total, 14); // Bulwark appliqué : lu sur le véhicule BRUT (p. 120)
  assert.equal(r.critique.controle.test.seuil, 40); // malusControle -10 du brut pris en compte (p. 72)
  assert.deepEqual(r.vehicule.quirks, ['bulwark']); // quirk préservé en sortie
  assert.equal(r.vehicule.malusControle, -10); // stocké (p. 72)
  assert.deepEqual(des.restants(), { d100: 0, lancer: 0 });
});

test('seRapprocher : Pilotage (+0) simple (pas d\'opposé), succès = portée immédiate avec la cible de la même Zone (p. 70)', () => {
  const des = desScriptes({ d100: [30] });
  const r = seRapprocher({
    vehicule: { id: 'v1', type: 'roues' },
    pilote: pilote50,
    cible: { id: 'v2', type: 'chenilles', armureAvant: 4, armureCote: 4 }
  }, des);
  assert.equal(r.reussi, true); // seuil 50, jet 30
  assert.equal(r.oppose, undefined); // aucun test opposé inventé (p. 70)
  assert.equal(r.vehicule.porteeCible, 'immediate'); // p. 70 : à portée immédiate de la cible
  assert.equal(r.vehicule.dansLaMemeZoneQue, 'v2');
  assert.deepEqual(des.restants(), { d100: 0, lancer: 0 });
  // Échec : le véhicule ne se rapproche pas.
  const desKO = desScriptes({ d100: [90] });
  const rKO = seRapprocher({
    vehicule: { id: 'v1', type: 'roues' },
    pilote: pilote50,
    cible: { id: 'v2', type: 'chenilles', armureAvant: 4, armureCote: 4 }
  }, desKO);
  assert.equal(rKO.reussi, false);
  assert.equal(rKO.vehicule.porteeCible, undefined);
  // Cible non véhicule refusée (p. 70).
  assert.throws(() => seRapprocher({ vehicule: { type: 'roues' }, pilote: pilote50, cible: { id: 'x' } }, desScriptes()), /non véhicule/);
});

test('sauterSurVehicule : Athlétisme repli F (p. 92), -10 passager / -20 conducteur, chute = |DR|, conducteur = hors de contrôle (p. 70)', () => {
  // Repli sur la Force (Athletics -> Str, p. 92) : pas de compétence Athlétisme, carac F 55.
  const perso = { id: 'p', carac: { F: 55, Ag: 30 } };
  const desOK = desScriptes({ d100: [30] });
  const rOK = sauterSurVehicule({ personnage: perso, vehicule: { type: 'roues' }, conducteur: false }, desOK);
  assert.equal(rOK.test.seuil, 55); // F, pas Ag (30)
  assert.equal(rOK.reussi, true); // Difficile : seuil 45, jet 30
  assert.equal(rOK.chute, false);
  assert.equal(rOK.degatsChute, 0);
  assert.equal(rOK.horsDeControle, false);
  const desKO = desScriptes({ d100: [50] });
  const rKO = sauterSurVehicule({ personnage: perso, vehicule: { type: 'roues' }, conducteur: true }, desKO);
  assert.equal(rKO.test.difficulte, 'ardu'); // -20 conducteur (p. 70)
  assert.equal(rKO.reussi, false); // Ardu : seuil 35, jet 50 -> DR -2
  assert.equal(rKO.chute, true);
  assert.equal(rKO.degatsChute, 2); // |DR|
  // p. 70 : le conducteur qui saute fait partir son véhicule hors de contrôle.
  assert.equal(rKO.horsDeControle, true);
  assert.equal(rKO.vehicule.horsDeControle, true);
});

test('sauterSurVehicule : cible pleine, test opposé DISTINCT Athlétisme (+0)/Réflexes (+0), échec = 1 round accroché (p. 70)', () => {
  const perso = { id: 'p', competences: { Athlétisme: 50 } };
  const cible = { id: 'v2', type: 'roues', passagersMax: 1, passagersIds: ['autre'] }; // pleine
  // Succès du saut (jet 30, seuil 40, -10) puis test opposé DISTINCT : Athlétisme (+0) jet 20
  // (seuil 50, DR +3) vs Réflexes jet 80 (seuil 0, DR -8) -> pousse dehors.
  // Le test de saut (-10/-20) n'est PAS réutilisé pour l'opposition (p. 70).
  const desOut = desScriptes({ d100: [30, 20, 80] });
  const rOut = sauterSurVehicule({ personnage: perso, vehicule: { type: 'roues' }, vehiculeCible: cible }, desOut);
  assert.equal(rOut.reussi, true);
  assert.equal(rOut.ciblePleine, true);
  assert.ok(rOut.testOpposition);
  assert.equal(rOut.test.difficulte, 'difficile'); // le saut reste à -10 (p. 70)
  assert.equal(rOut.testOpposition.difficulte, 'intermediaire'); // +0 pour l'opposition (p. 70, 190)
  assert.equal(rOut.testOpposition.seuil, 50);
  assert.equal(rOut.testOpposition.jetLance, 20); // jet propre, distinct du jet de saut (30)
  assert.equal(rOut.opposition.gagnant, 'init');
  assert.equal(rOut.pousseDehors, true);
  assert.equal(rOut.accroche, false);
  assert.deepEqual(desOut.restants(), { d100: 0, lancer: 0 });
  // Échec de l'opposition : accroché au flanc, 1 round de plus (p. 70).
  // Athlétisme (+0) jet 90 (seuil 50, DR -4) vs Réflexes jet 10 (seuil 60, DR +5) -> l'occupant gagne.
  const desAcc = desScriptes({ d100: [30, 90, 10] });
  const rAcc = sauterSurVehicule(
    { personnage: perso, vehicule: { type: 'roues' }, vehiculeCible: cible, occupantCible: { competences: { Réflexes: 60 } } },
    desAcc
  );
  assert.equal(rAcc.testOpposition.difficulte, 'intermediaire');
  assert.equal(rAcc.testOpposition.seuil, 50); // +0, pas le -10/-20 du saut
  assert.equal(rAcc.opposition.gagnant, 'adv');
  assert.equal(rAcc.pousseDehors, false);
  assert.equal(rAcc.accroche, true);
  assert.equal(rAcc.accrocheRounds, 1);
  // Cible avec de la place : pas d'opposition (p. 70).
  const desLibre = desScriptes({ d100: [30] });
  const rLibre = sauterSurVehicule(
    { personnage: perso, vehicule: { type: 'roues' }, vehiculeCible: { id: 'v3', type: 'roues', passagersMax: 4, passagersIds: ['autre'] } },
    desLibre
  );
  assert.equal(rLibre.ciblePleine, false);
  assert.equal(rLibre.opposition, null);
  assert.equal(rLibre.testOpposition, null);
  assert.deepEqual(desLibre.restants(), { d100: 0, lancer: 0 });
});

test('prendreLeVolant : +0, ou opposé si le volant est tenu ; échec sans opposant = hors de contrôle (p. 71)', () => {
  const nv = { id: 'nouveau', competences: { Pilotage: 50 } };
  const des1 = desScriptes({ d100: [30] });
  const r1 = prendreLeVolant({ vehicule: { type: 'roues' }, nouveauConducteur: nv }, des1);
  assert.equal(r1.reussi, true);
  assert.equal(r1.vehicule.conducteur, 'nouveau');
  assert.equal(r1.vehicule.horsDeControle, false);
  const des2 = desScriptes({ d100: [30, 80] });
  const r2 = prendreLeVolant({ vehicule: { type: 'roues' }, nouveauConducteur: nv, opposePar: pilote50 }, des2);
  assert.equal(r2.reussi, true);
  assert.ok(r2.oppose);
  // Échec sans opposant (conducteur incapable/absent) : le véhicule part hors de contrôle (p. 71).
  const desKO = desScriptes({ d100: [90] });
  const rKO = prendreLeVolant({ vehicule: { type: 'roues' }, nouveauConducteur: nv }, desKO);
  assert.equal(rKO.reussi, false);
  assert.equal(rKO.vehicule.horsDeControle, true);
  assert.equal(rKO.vehicule.conducteur, undefined);
});

test('faufilerVehicule : Pilotage Difficile (-10), Manœuvrable +1 DR (p. 71, 226)', () => {
  const des = desScriptes({ d100: [30] });
  const r = faufilerVehicule({ vehicule: { type: 'roues' }, pilote: pilote50 }, des);
  assert.equal(r.reussi, true);
  assert.equal(r.faufile, true);
  assert.equal(r.test.difficulte, 'difficile');
  // p. 226 : Manœuvrable +1 DR aux tests de Pilotage, donc aux actions MRG de Pilotage.
  const desM = desScriptes({ d100: [59] });
  const rM = faufilerVehicule({ vehicule: { type: 'roues', traits: ['manoeuvrable'] }, pilote: pilote50 }, desM);
  assert.equal(rM.test.bonusDR, 1);
  assert.equal(rM.reussi, true); // DR 0 + 1 = +1 (seuil 40, jet 59 -> sans bonus, échec)
  const desSans = desScriptes({ d100: [59] });
  const rSans = faufilerVehicule({ vehicule: { type: 'roues' }, pilote: pilote50 }, desSans);
  assert.equal(rSans.test.bonusDR, 0);
  assert.equal(rSans.reussi, false);
});

test('utiliserArmeVehicule : arme montée de série, tag de rôle équipage/passager, arme intacte, repli CT (p. 71, 92)', () => {
  // Arme montée de SÉRIE (présente dans vehicule.armes) : aucun trait mount-options requis (p. 71).
  const vehicule = {
    type: 'chenilles',
    armes: [{ id: 'bolter-lourd', tagRole: 'crew', competence: 'Tir' }, { id: 'mitrailleuse', tagRole: 'passenger' }],
    equipageIds: ['t1'],
    passagersIds: ['p1']
  };
  const tireur = { id: 't1', competences: { Tir: 50 }, carac: { CT: 30 } };
  const des = desScriptes({ d100: [30] });
  const r = utiliserArmeVehicule({ vehicule, tireur, arme: 'bolter-lourd' }, des);
  assert.equal(r.reussi, true); // Tir 50 (repli CT, p. 92), jet 30
  assert.equal(r.test.seuil, 50);
  assert.equal(r.test.kind, 'tir');
  assert.equal(r.role, 'equipage'); // déduit de equipageIds
  assert.equal(r.arme.id, 'bolter-lourd');
  // Tag de rôle : un passager ne peut pas utiliser l'arme « crew » (p. 71).
  assert.throws(
    () => utiliserArmeVehicule({ vehicule, tireur: { id: 'p1', competences: { Tir: 50 } }, arme: 'bolter-lourd' }, desScriptes()),
    /Tag de rôle/
  );
  // Rôle explicite passé par l'appelant.
  assert.throws(
    () => utiliserArmeVehicule({ vehicule, tireur, arme: 'mitrailleuse', role: 'equipage' }, desScriptes()),
    /Tag de rôle/
  );
  // Arme non montée sur ce véhicule : refus explicite (p. 71).
  assert.throws(
    () => utiliserArmeVehicule({ vehicule, tireur, arme: { id: 'laser', encombrement: 2 } }, desScriptes()),
    /non montée/
  );
  // Arme endommagée ou détruite : inutilisable (p. 72-73).
  const vEnd = { ...vehicule, armesEndommagees: ['bolter-lourd'] };
  assert.throws(() => utiliserArmeVehicule({ vehicule: vEnd, tireur, arme: 'bolter-lourd' }, desScriptes()), /endommagée ou détruite/);
  const vDet = { ...vehicule, armesDetruites: ['bolter-lourd'] };
  assert.throws(() => utiliserArmeVehicule({ vehicule: vDet, tireur, arme: 'bolter-lourd' }, desScriptes()), /endommagée ou détruite/);
  // Repli sur CT quand le tireur n'a pas la compétence Tir (p. 92 : Tir -> CT).
  const desCT = desScriptes({ d100: [20] });
  const rCT = utiliserArmeVehicule({ vehicule, tireur: { id: 't1', carac: { CT: 45 } }, arme: 'bolter-lourd' }, desCT);
  assert.equal(rCT.test.seuil, 45); // CT, pas Ag
});

// ---------------------------------------------------------------------------
// Manoeuvre evasive et eperonnage etendus (p. 227, MRG p. 120)
// ---------------------------------------------------------------------------

test('manoeuvreEvasive : quicksilver/wrathful +/-1 cran, malusControle -10, daring +1 DR (p. 120, 72)', () => {
  const base = { vitesse: 'normale' };
  const desQ = desScriptes({ d100: [30] });
  const rQ = manoeuvreEvasive({ vehicule: { ...base, quirks: ['quicksilver-machine'] }, pilote: pilote50 }, desQ);
  assert.equal(rQ.test.difficulte, 'accessible'); // intermediaire -1 cran
  const desW = desScriptes({ d100: [30] });
  const rW = manoeuvreEvasive({ vehicule: { ...base, quirks: ['wrathful'] }, pilote: pilote50 }, desW);
  assert.equal(rW.test.difficulte, 'difficile'); // intermediaire +1 cran
  const desM = desScriptes({ d100: [30] });
  const rM = manoeuvreEvasive({ vehicule: { ...base, malusControle: -10 }, pilote: pilote50 }, desM);
  assert.equal(rM.test.seuil, 40); // 50 - 10 (Engine/Wing Hit, p. 72)
  const desD = desScriptes({ d100: [30] });
  const rD = manoeuvreEvasive({ vehicule: { ...base, quirks: ['daring'] }, pilote: pilote50 }, desD);
  assert.equal(rD.test.bonusDR, 1); // Daring, p. 120
});

test('eperonner : meteoric-impact compte la taille un cran au-dessus (p. 120, 227)', () => {
  const des = desScriptes({ d100: [30, 80] });
  const r = eperonner({
    vehicule: { type: 'roues', taille: 'moyenne', armureAvant: 4, quirks: ['meteoric-impact'] },
    pilote: pilote50,
    cible: { id: 'ennemi', competences: { 'Réflexes (Esquive)': 40 } }
  }, des);
  assert.equal(r.reussi, true);
  assert.equal(r.degats.tailleBelier, 'moyenne'); // taille reelle du belier
  assert.equal(r.degats.spread, true); // taille effective 'grande' -> Spread (p. 227)
  assert.equal(r.degats.total, 16); // base grande 10 + drNet 6
});

// ---------------------------------------------------------------------------
// Quirks & Deficiencies des vehicules (MRG p. 120) et consultation 4 categories
// ---------------------------------------------------------------------------

test('QUIRKS_DEFICIENCIES_VEHICULE : 10 quirks + 10 deficiencies (p. 120)', () => {
  assert.deepEqual(QUIRKS_DEFICIENCIES_VEHICULE.quirks.map(q => q.id), [
    'spirit-of-navigation', 'resplendent', 'protective', 'quick-fix', 'daring',
    'quicksilver-machine', 'meteoric-impact', 'hunter', 'steady-machine', 'bulwark'
  ]);
  assert.deepEqual(QUIRKS_DEFICIENCIES_VEHICULE.deficiencies.map(q => q.id), [
    'unsettling-sonics', 'selfish-preservation', 'squalid-machine', 'abhorrent-enemy', 'tomb-vehicle',
    'trundling', 'withdraw', 'scarred', 'wrathful', 'appeasement'
  ]);
  for (const q of [...QUIRKS_DEFICIENCIES_VEHICULE.quirks, ...QUIRKS_DEFICIENCIES_VEHICULE.deficiencies]) {
    assert.equal(q.page, 120);
    assert.ok(q.nom && q.nomEn && q.resume);
  }
});

test('consulterQuirkDeficiency : 4 categories, vehicules ici, les autres deleguees a regles.js (p. 118-120)', () => {
  assert.equal(consulterQuirkDeficiency('vehicules', 'quirk', 10).id, 'bulwark');
  assert.equal(consulterQuirkDeficiency('vehicules', 'quirk', 1).id, 'spirit-of-navigation');
  assert.equal(consulterQuirkDeficiency('vehicules', 'deficiency', 2).id, 'selfish-preservation');
  // Delegation : armes p. 118.
  assert.equal(consulterQuirkDeficiency('armes', 'quirk', 1).id, QUIRKS_DEFICIENCIES_ARMES.quirks[0].id);
  assert.equal(consulterQuirkDeficiency('armures', 'deficiency', 10).id, QUIRKS_DEFICIENCIES_ARMURES.deficiencies[9].id);
  assert.equal(consulterQuirkDeficiency('equipement', 'quirk', 5).id, QUIRKS_DEFICIENCIES_EQUIPEMENT.quirks[4].id);
  // 80 entrees au total : 10+10 vehicules + 10+10 x3 dans regles.js.
  const total = QUIRKS_DEFICIENCIES_VEHICULE.quirks.length + QUIRKS_DEFICIENCIES_VEHICULE.deficiencies.length
    + QUIRKS_DEFICIENCIES_ARMES.quirks.length + QUIRKS_DEFICIENCIES_ARMES.deficiencies.length
    + QUIRKS_DEFICIENCIES_ARMURES.quirks.length + QUIRKS_DEFICIENCIES_ARMURES.deficiencies.length
    + QUIRKS_DEFICIENCIES_EQUIPEMENT.quirks.length + QUIRKS_DEFICIENCIES_EQUIPEMENT.deficiencies.length;
  assert.equal(total, 80);
  // Erreurs explicites.
  assert.throws(() => consulterQuirkDeficiency('vehicules', 'autre', 1), /Type de quirk/);
  assert.throws(() => consulterQuirkDeficiency('vehicules', 'quirk', 11), /1-10/);
  assert.throws(() => consulterQuirkDeficiency('vehicules', 'quirk', 0), /1-10/);
  assert.throws(() => consulterQuirkDeficiency('inconnu', 'quirk', 1), /Catégorie/);
});

// ---------------------------------------------------------------------------
// regles.js : armure directionnelle et mods d'armure (MRG p. 62, 65)
// ---------------------------------------------------------------------------

test('encombrementModsArmure : premier mod gratuit, +1 Enc par mod suivant (p. 65)', () => {
  assert.equal(encombrementModsArmure(0), 0);
  assert.equal(encombrementModsArmure(1), 0);
  assert.equal(encombrementModsArmure(2), 1);
  assert.equal(encombrementModsArmure(3), 2);
});

test('modArmureEndommage : jet de severite brut impair = mod endommage (p. 65)', () => {
  assert.equal(modArmureEndommage(3), true);
  assert.equal(modArmureEndommage(9), true);
  assert.equal(modArmureEndommage(4), false);
  assert.equal(modArmureEndommage(10), false);
});

test('calculerArmureEffective : armure directionnelle face/arriere (p. 62)', () => {
  assert.equal(calculerArmureEffective({ armureBase: 6, armureArriere: 3, face: 'arriere' }).armureEffective, 3);
  assert.equal(calculerArmureEffective({ armureBase: 6, armureArriere: 3, face: 'avant' }).armureEffective, 6);
  assert.equal(calculerArmureEffective({ armureBase: 6, armureArriere: 3 }).armureEffective, 6); // sans face : inchangé
  // Sans armureArriere precise, l'arriere retombe sur l'armure de base.
  assert.equal(calculerArmureEffective({ armureBase: 6, face: 'arriere' }).armureEffective, 6);
});

test('calculerArmureEffective : mods ceramique (+2 vs flamer/spread, loud) et additional-plating (+1) (p. 65)', () => {
  const vsFlamer = calculerArmureEffective({ armureBase: 4, modsArmure: ['ceramite'], traitsArme: ['flamer'] });
  assert.equal(vsFlamer.armureEffective, 6); // +2
  assert.deepEqual(vsFlamer.detail.traitsAjoutes, ['loud']); // la ceramique est bruyante
  const vsBolter = calculerArmureEffective({ armureBase: 4, modsArmure: ['ceramite'], traitsArme: ['bolter'] });
  assert.equal(vsBolter.armureEffective, 4); // +2 seulement vs flamer/spread
  const spread = calculerArmureEffective({ armureBase: 4, modsArmure: ['ceramique'], traitsArme: ['spread'] });
  assert.equal(spread.armureEffective, 6);
  const plating = calculerArmureEffective({ armureBase: 4, modsArmure: ['additional-plating'] });
  assert.equal(plating.armureEffective, 5); // +1
  assert.deepEqual(plating.detail.traitsAjoutes, ['loud']); // loud si l'armure n'est pas mesh
  const platingMesh = calculerArmureEffective({ armureBase: 4, modsArmure: ['additional-plating'], traitsArmure: ['mesh'] });
  assert.equal(platingMesh.armureEffective, 5);
  assert.deepEqual(platingMesh.detail.traitsAjoutes, []); // mesh : pas de loud
});

// ---------------------------------------------------------------------------
// regles.js : quirks & deficiencies armes/armures/equipement (MRG p. 118-120)
// ---------------------------------------------------------------------------

test('QUIRKS_DEFICIENCIES_ARMES/ARMURES/EQUIPEMENT : 10+10 chacun (p. 118-120)', () => {
  for (const table of [QUIRKS_DEFICIENCIES_ARMES, QUIRKS_DEFICIENCIES_ARMURES, QUIRKS_DEFICIENCIES_EQUIPEMENT]) {
    assert.equal(table.quirks.length, 10);
    assert.equal(table.deficiencies.length, 10);
  }
  assert.equal(QUIRKS_DEFICIENCIES_ARMES.quirks[0].id, 'blessing-of-abundance'); // p. 118
  assert.equal(QUIRKS_DEFICIENCIES_ARMES.quirks[0].page, 118);
  assert.equal(QUIRKS_DEFICIENCIES_EQUIPEMENT.deficiencies[0].id, 'loud'); // p. 120
  // Consultation via regles.js.
  assert.equal(consulterQuirkDeficiencyRegles('armes', 'quirk', 1).id, 'blessing-of-abundance');
  assert.equal(consulterQuirkDeficiencyRegles('armures', 'quirk', 1).id, QUIRKS_DEFICIENCIES_ARMURES.quirks[0].id);
  assert.equal(consulterQuirkDeficiencyRegles('equipement', 'deficiency', 10).id, QUIRKS_DEFICIENCIES_EQUIPEMENT.deficiencies[9].id);
  // La categorie 'vehicules' est refusee ici et pointe vers vehicules.js.
  assert.throws(() => consulterQuirkDeficiencyRegles('vehicules', 'quirk', 1), /vehicules\.js/);
  assert.throws(() => consulterQuirkDeficiencyRegles('armes', 'autre', 1), /Type de quirk/);
  assert.throws(() => consulterQuirkDeficiencyRegles('armes', 'quirk', 12), /1-10/);
});

// ---------------------------------------------------------------------------
// Talents MRG hors XP (p. 112-113)
// ---------------------------------------------------------------------------

test('TALENTS_MRG : 8 talents, sans champ XP (p. 112-113)', () => {
  assert.deepEqual(TALENTS_MRG.map(t => t.id), [
    'ace-pilot', 'drilled-maintenance', 'hothead', 'improvised-explosives-expert',
    'loyal-companion', 'one-of-the-crew', 'tankbuster', 'tome-keeper'
  ]);
  for (const t of TALENTS_MRG) {
    assert.deepEqual(Object.keys(t).sort(), ['id', 'nom', 'nomEn', 'prerequis', 'resume', 'source'].sort());
    assert.ok(!('xp' in t) && !('cout' in t)); // decision MJ : pas de cout en XP
    assert.match(t.source, /p\. 11[23]/);
  }
  assert.equal(possedeTalent(['ace-pilot'], 'ace-pilot'), true);
  assert.equal(possedeTalent([{ id: 'hothead' }], 'hothead'), true);
  assert.equal(possedeTalent([], 'hothead'), false);
  assert.equal(possedeTalent(null, 'hothead'), false);
});

test('Tankbuster : critique sur tout multiple de 10 en plus des doubles (p. 113)', () => {
  assert.equal(estCritiqueTankbuster(10), true);
  assert.equal(estCritiqueTankbuster(20), true);
  assert.equal(estCritiqueTankbuster(100), false); // 96-00 toujours un échec (Core p. 188) : jamais de critique Tankbuster
  assert.equal(estCritiqueTankbuster(11), false); // double : gere par la regle des doubles (p. 213)
  assert.equal(estCritiqueTankbuster(55), false);
  assert.equal(estCritiqueTankbuster(7), false);
});

test('Hothead : chaque passager teste Discipline (+0) ou est neutralise, meilleure des deux spécialisations (p. 112)', () => {
  const passagers = [{ id: 'p1', competences: { 'Discipline (Sang-froid)': 30, 'Discipline (Peur)': 55 }, carac: { FM: 50 } }];
  const rOK = testPassagersHothead({ passagers, jets: [50] });
  assert.equal(rOK[0].test.seuil, 55); // Math.max(Sang-froid 30, Peur 55), pas le premier ??
  assert.equal(rOK[0].neutralise, false); // jet 50 vs seuil 55
  const rKO = testPassagersHothead({ passagers, jets: [90] });
  assert.equal(rKO[0].neutralise, true); // echec -> neutralisé jusqu'à l'arrêt convenable du véhicule
  assert.equal(rKO[0].test.difficulte, 'intermediaire');
  // Repli : sans spécialisation, la compétence parente Discipline puis FM.
  const p2 = [{ id: 'p2', competences: { Discipline: 45 }, carac: { FM: 50 } }];
  assert.equal(testPassagersHothead({ passagers: p2, jets: [50] })[0].test.seuil, 45);
  const p3 = [{ id: 'p3', competences: {}, carac: { FM: 50 } }];
  assert.equal(testPassagersHothead({ passagers: p3, jets: [50] })[0].test.seuil, 50);
});

test('vocabulaire regles.js : états et termes canoniques (p. 356-357, 223), pas de coquilles relevées', () => {
  const src = readFileSync(new URL('../../../imperium/regles.js', import.meta.url), 'utf8');
  // États du livre (Blinded/Deafened/Stunned) = Aveuglé/Assourdi/Sonné dans ETATS.
  const explosifs = TALENTS_MRG.find(t => t.id === 'improvised-explosives-expert');
  assert.match(explosifs.resume, /Aveuglé\/Assourdi\/Sonné/);
  assert.doesNotMatch(explosifs.resume, /Sourd|Stupéfié/);
  // « de la Destin » -> « du Destin » (vocabulaire du dépôt) ; « Malignance » -> « Malignité » ;
  // « arrêt proper » -> « arrêt convenable » (suitable rest, p. 112).
  assert.doesNotMatch(src, /de la Destin/);
  assert.doesNotMatch(src, /Malignance/);
  assert.doesNotMatch(src, /arrêt proper/);
  const hothead = TALENTS_MRG.find(t => t.id === 'hothead');
  assert.match(hothead.resume, /arrêt convenable/);
  // Talents sans XP : aucun champ XP, et le résumé de loyal-companion ne prescrit pas d'XP.
  const loyal = TALENTS_MRG.find(t => t.id === 'loyal-companion');
  assert.doesNotMatch(loyal.resume, /XP/);
  // Tome Keeper (p. 113) : Common ou Scarce -> « Commune/Rare » (traduction du dépôt : Scarce = Rare).
  const tome = TALENTS_MRG.find(t => t.id === 'tome-keeper');
  assert.match(tome.resume, /Commune\/Rare/);
});

test('calculerArmureEffective : ceramique + additional-plating ne doublonnent pas le trait loud (p. 65)', () => {
  const lesDeux = calculerArmureEffective({ armureBase: 4, modsArmure: ['ceramite', 'additional-plating'], traitsArme: ['flamer'] });
  assert.equal(lesDeux.armureEffective, 7); // 4 + 2 (ceramique vs flamer) + 1 (plating)
  assert.deepEqual(lesDeux.detail.traitsAjoutes, ['loud']); // un seul « loud »
});
