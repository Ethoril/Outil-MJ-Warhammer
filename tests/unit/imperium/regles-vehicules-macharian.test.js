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

test('crit aeronef 8-9 : chaque occupant teste Endurance (+0) ou subit 1d10 (p. 72)', () => {
  const occupants = [{ id: 'a', carac: { E: 50 } }, { id: 'b', carac: { E: 50 } }];
  const des = desScriptes({ d100: [10, 90], lancer: [['1d10', 8], ['1d2', 1], ['1d10', 4]] });
  const r = roulerCritiqueVehicule({ vehicule: { type: 'aeronef' }, occupants }, des);
  assert.equal(r.effet, 'equipage');
  assert.equal(r.detail.chaqueOccupant, true);
  assert.equal(r.detail.occupants.length, 2);
  assert.equal(r.detail.occupants[0].test.reussi, true); // jet 10 vs Endurance 50
  assert.equal(r.detail.occupants[0].degats, null);
  assert.equal(r.detail.occupants[1].test.reussi, false); // jet 90
  assert.equal(r.detail.occupants[1].degats, 4); // 1d10 = 4
  assert.deepEqual(des.restants(), { d100: 0, lancer: 0 });
});

test('crit aeronef 14-15 : toucheMoteur, malusControle -10 et -1 cran de vitesse (p. 72)', () => {
  const des = desScriptes({ d100: [30], lancer: [['1d10', 14]] });
  const r = roulerCritiqueVehicule({ vehicule: { type: 'aeronef', vitesse: 'normale' }, pilote: pilote50 }, des);
  assert.equal(r.effet, 'mobilite');
  assert.equal(r.vehicule.malusControle, -10); // stocke pour les futurs tests de controle
  assert.equal(r.vehicule.vitesse, 'lente'); // -1 cran
  assert.equal(r.vehicule.tombe, true); // p. 227 : un aeronef touche aux moteurs tombe
  assert.equal(r.horsDeControle, false); // vitesse lente, pas encore immobilise
  assert.equal(r.controle.requis, true);
  assert.equal(r.controle.reussi, true); // Pilotage 50, Difficile (-10), jet 30
  assert.deepEqual(des.restants(), { d100: 0, lancer: 0 });
});

test('crit aeronef 14-15 sous lente : hors de controle (p. 72)', () => {
  const des = desScriptes({ d100: [90], lancer: [['1d10', 15]] });
  const r = roulerCritiqueVehicule({ vehicule: { type: 'aeronef', vitesse: 'lente' }, pilote: pilote50 }, des);
  assert.equal(r.vehicule.vitesse, 'immobilise');
  assert.equal(r.horsDeControle, true); // sous lente -> hors de controle (p. 72)
  assert.equal(r.controle.reussi, false); // jet 90
});

test('crit chenilles 14-15 : ignore une fois par armoured-tracks, re-arme par reparation (p. 78-80)', () => {
  const des = desScriptes({ lancer: [['1d10', 14]] });
  const r = roulerCritiqueVehicule({ vehicule: { type: 'chenilles', traits: ['armoured-tracks'] }, pilote: pilote50 }, des);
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
  const des = desScriptes({ d100: [30, 90], lancer: [['1d10', 14]] });
  const r = roulerCritiqueVehicule({ vehicule: { type: 'marcheur', vitesse: 'lente' }, pilote: pilote50 }, des);
  assert.equal(r.vehicule.vitesse, 'immobilise');
  assert.equal(r.controle.reussi, true); // jet 30 vs seuil 40
  assert.equal(r.vehicule.renverse, true); // second test (chute) rate : jet 90
  assert.equal(r.detail.renverse, true);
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
  const des = desScriptes({ lancer: [['1d10', 11], ['1d10', 6], ['1d10', 5]] });
  const r = roulerCritiqueVehicule({ vehicule: { type: 'roues', armes: ['laser'], quirks: ['selfish-preservation'] } }, des);
  assert.equal(r.selfishPreservation, true); // 1d10 = 6
  assert.equal(r.effet, 'equipage'); // repli sur equipage
  assert.equal(r.detail.degatsEquipage, 5);
});

test('detruit : 1d10+10 et enflamme ; volatile-cargo frappe toute la Zone (p. 227, 80)', () => {
  const des = desScriptes({ lancer: [['1d10', 16], ['1d10', 7]] });
  const r = roulerCritiqueVehicule({ vehicule: { type: 'roues', traits: ['volatile-cargo'] } }, des);
  assert.equal(r.effet, 'detruit');
  assert.equal(r.vehicule.detruit, true);
  assert.equal(r.detail.degatsOccupants, 17); // 1d10+10
  assert.equal(r.detail.etat, 'enflamme');
  assert.equal(r.detail.zoneEntire, true); // p. 80 : toute la Zone
});

test('quirks protective (-1 degats, min 1) et tomb-vehicle (+1 degats) sur les occupants (p. 120)', () => {
  const desP = desScriptes({ lancer: [['1d10', 16], ['1d10', 7]] });
  const rP = roulerCritiqueVehicule({ vehicule: { type: 'roues', quirks: ['protective'] } }, desP);
  assert.equal(rP.detail.degatsOccupants, 16); // 17 - 1
  const desT = desScriptes({ lancer: [['1d10', 16], ['1d10', 7]] });
  const rT = roulerCritiqueVehicule({ vehicule: { type: 'roues', quirks: ['tomb-vehicle'] } }, desT);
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
  // Sluggish (p. 84) : +1 cran par tour, max rapide.
  const sluggish = { traits: ['sluggish'] };
  assert.equal(progressionSluggish(sluggish, 'lente'), 'normale');
  assert.equal(progressionSluggish(sluggish, 'normale'), 'rapide');
  assert.equal(progressionSluggish(sluggish, 'rapide'), 'rapide');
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

test('ejection hors de controle : test d\'Agilite, echec = ejecte avec degats (p. 84)', () => {
  const occupant = { id: 'p1', carac: { Ag: 50 } };
  const desOK = desScriptes({ d100: [30] });
  const rOK = testEjectionHorsDeControle({ occupant }, desOK);
  assert.equal(rOK.reussi, true);
  assert.equal(rOK.ejecte, false);
  assert.equal(rOK.degats, null);
  const desKO = desScriptes({ d100: [90], lancer: [['1d10+4', 9]] });
  const rKO = testEjectionHorsDeControle({ occupant }, desKO);
  assert.equal(rKO.ejecte, true);
  assert.equal(rKO.degats.expression, '1d10+4'); // |DR| = 4
  assert.equal(rKO.degats.valeur, 9);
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

test('abattreAeronef : test oppose de Pilotage, succes = hors de controle + crit aeronef (p. 69, 72)', () => {
  const des = desScriptes({ d100: [30, 80], lancer: [['1d10', 4]] });
  const r = abattreAeronef({
    vehiculeCible: { type: 'aeronef' },
    piloteCible: pilote50,
    attaquant: pilote50
  }, des);
  assert.equal(r.reussi, true); // attaquant DR 1 (seuil 40, jet 30) vs defense DR -4
  assert.equal(r.vehiculeCible.horsDeControle, true);
  assert.ok(r.critique);
  assert.equal(r.critique.effet, 'bossele'); // crit aeronef 1d10 = 4
  assert.equal(r.page, 69);
  assert.deepEqual(des.restants(), { d100: 0, lancer: 0 });
});

test('ecraserVehicule : Pilotage Difficile (-10) oppose, degats selon la taille (p. 70, 227)', () => {
  const des = desScriptes({ d100: [30, 80] });
  const r = ecraserVehicule({
    vehicule: { type: 'roues', taille: 'moyenne' },
    pilote: pilote50,
    cible: { id: 'ennemi', competences: { 'Réflexes (Esquive)': 40 } }
  }, des);
  assert.equal(r.reussi, true); // DR 1 vs -5
  assert.equal(r.degats.total, 11); // base 5 (moyenne, p. 227) + drNet 6
  assert.equal(r.degatsCible, 11); // cible a pied, pas d'armure de vehicule
  assert.equal(r.degats.spread, false);
  assert.equal(r.page, 70);
});

test('atterrissageUrgence : succes = pose en securite ; echec = crit aeronef + hors de controle (p. 70)', () => {
  const desOK = desScriptes({ d100: [30] });
  const rOK = atterrissageUrgence({ vehicule: { type: 'aeronef', horsDeControle: true }, pilote: pilote50 }, desOK);
  assert.equal(rOK.atterri, true);
  assert.equal(rOK.reussi, true);
  assert.equal(rOK.vehicule.vitesse, 'lente');
  assert.equal(rOK.vehicule.horsDeControle, false);
  assert.equal(rOK.critique, null);
  const desKO = desScriptes({ d100: [90], lancer: [['1d10', 16], ['1d10', 7]] });
  const rKO = atterrissageUrgence({ vehicule: { type: 'aeronef' }, pilote: pilote50 }, desKO);
  assert.equal(rKO.atterri, false);
  assert.equal(rKO.vehicule.horsDeControle, true);
  assert.equal(rKO.vehicule.detruit, true); // crit 16+
});

test('seRapprocher : Pilotage (+0) oppose, succes = meme Zone (p. 70)', () => {
  const des = desScriptes({ d100: [30, 80] });
  const r = seRapprocher({
    vehicule: { id: 'v1', type: 'roues' },
    pilote: pilote50,
    cible: { id: 'v2', type: 'chenilles', armureAvant: 4, armureCote: 4 },
    piloteCible: pilote50
  }, des);
  assert.equal(r.reussi, true);
  assert.equal(r.cible.dansLaMemeZoneQue, 'v1');
});

test('sauterSurVehicule : -10 passager / -20 conducteur, chute = |DR| (p. 70)', () => {
  const perso = { id: 'p', competences: { Athlétisme: 50 } };
  const desOK = desScriptes({ d100: [30] });
  const rOK = sauterSurVehicule({ personnage: perso, vehicule: { type: 'roues' }, conducteur: false }, desOK);
  assert.equal(rOK.reussi, true); // Difficile : seuil 40, jet 30
  assert.equal(rOK.chute, false);
  assert.equal(rOK.degatsChute, 0);
  const desKO = desScriptes({ d100: [50] });
  const rKO = sauterSurVehicule({ personnage: perso, vehicule: { type: 'roues' }, conducteur: true }, desKO);
  assert.equal(rKO.reussi, false); // Ardu : seuil 30, jet 50 -> DR -2
  assert.equal(rKO.chute, true);
  assert.equal(rKO.degatsChute, 2); // |DR|
});

test('prendreLeVolant : +0, ou oppose si le volant est tenu (p. 71)', () => {
  const nv = { id: 'nouveau', competences: { Pilotage: 50 } };
  const des1 = desScriptes({ d100: [30] });
  const r1 = prendreLeVolant({ vehicule: { type: 'roues' }, nouveauConducteur: nv }, des1);
  assert.equal(r1.reussi, true);
  assert.equal(r1.vehicule.conducteur, 'nouveau');
  const des2 = desScriptes({ d100: [30, 80] });
  const r2 = prendreLeVolant({ vehicule: { type: 'roues' }, nouveauConducteur: nv, opposePar: pilote50 }, des2);
  assert.equal(r2.reussi, true);
  assert.ok(r2.oppose);
});

test('faufilerVehicule : Pilotage Difficile (-10) (p. 71)', () => {
  const des = desScriptes({ d100: [30] });
  const r = faufilerVehicule({ vehicule: { type: 'roues' }, pilote: pilote50 }, des);
  assert.equal(r.reussi, true);
  assert.equal(r.faufile, true);
  assert.equal(r.test.difficulte, 'difficile');
});

test('utiliserArmeVehicule : arme montee selon mount-options, test selon l\'arme (p. 71, 75)', () => {
  const vehicule = { type: 'roues', traits: [{ id: 'mount-options', valeur: 3 }] };
  const arme = { id: 'laser', encombrement: 2, competence: 'Tir' };
  const tireur = { id: 't', competences: { Tir: 50 } };
  const des = desScriptes({ d100: [30] });
  const r = utiliserArmeVehicule({ vehicule, tireur, arme }, des);
  assert.equal(r.reussi, true);
  assert.equal(r.test.competence ?? r.test.kind, r.test.kind); // test de Tir
  // Arme trop encombrante pour le mount : refus explicite, aucun de.
  assert.throws(
    () => utiliserArmeVehicule({ vehicule, tireur, arme: { id: 'gros', encombrement: 4 } }, desScriptes()),
    /Mount Options/
  );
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
  assert.equal(estCritiqueTankbuster(100), true);
  assert.equal(estCritiqueTankbuster(11), false); // double : gere par la regle des doubles (p. 213)
  assert.equal(estCritiqueTankbuster(55), false);
  assert.equal(estCritiqueTankbuster(7), false);
});

test('Hothead : chaque passager teste Discipline (+0) ou est neutralise (p. 112)', () => {
  const passagers = [{ id: 'p1', competences: { 'Discipline (Sang-froid)': 55 }, carac: { FM: 50 } }];
  const rOK = testPassagersHothead({ passagers, jets: [10] });
  assert.equal(rOK[0].neutralise, false); // jet 10 vs seuil 55
  const rKO = testPassagersHothead({ passagers, jets: [90] });
  assert.equal(rKO[0].neutralise, true); // echec -> neutralise jusqu'a l'arret du vehicule
  assert.equal(rKO[0].test.difficulte, 'intermediaire');
});
