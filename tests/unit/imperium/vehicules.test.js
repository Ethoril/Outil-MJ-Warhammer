// Imperium Maledictum : moteur pur des montures, véhicules et Tech-thralls.
// Toutes les valeurs citees viennent des livres (page PDF = page imprimée, citée en commentaire) :
// montures Core p. 203 ; véhicules Core p. 225-227 (profils p. 225-226, table des coups critiques
// p. 227, éperonnage p. 227) ; réparation en combat PL (Mechanicus Joueur) p. 103 ;
// Tech-thralls PL p. 112-114 (instincts et entretien p. 113).
import { test } from 'node:test';
import { strict as assert } from 'node:assert';
import { readFileSync } from 'node:fs';
import {
  VITESSES_VEHICULE, TYPES_VEHICULE,
  DIFFICULTE_MANOEUVRE_EVASIVE, DEGATS_EPERONNAGE, TABLE_CRITIQUES_VEHICULE, consulterCritiqueVehicule,
  INSTINCTS_COMBAT, INSTINCTS_PRESERVATION,
  peutMonter, vitesseEffective, verifierChuteMonture,
  normaliserVehicule, attaquerVehicule, manoeuvreEvasive, eperonner, reparerVehiculeEnCombat,
  entretienTechThrall, changerInstinctTechThrall
} from '../../../imperium/vehicules.js';

/** Fournisseur de dés scriptés : un appel par dé ; dé manquant -> RangeError (comme dans cthulhu). */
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

/** Le module reste pur : un seul import (./regles.js) et aucun accès au DOM. */
test('module pur : importe uniquement ./regles.js et n\'accède pas au DOM', () => {
  const src = readFileSync(new URL('../../../imperium/vehicules.js', import.meta.url), 'utf8');
  const imports = [...src.matchAll(/^import\s[^;]*from\s+'([^']+)'/gm)].map(m => m[1]);
  assert.deepEqual(imports, ['./regles.js']);
  assert.doesNotMatch(src, /\b(document|window|localStorage)\b/);
});

// ---------------------------------------------------------------------------
// Constantes et tables
// ---------------------------------------------------------------------------

test('constantes : vitesses, types, difficultés de manœuvre évasive (p. 226-227)', () => {
  assert.deepEqual([...VITESSES_VEHICULE], ['immobilise', 'lente', 'normale', 'rapide', 'veloce']); // 'veloce' = Swift, 3 Zones (p. 226)
  assert.deepEqual([...TYPES_VEHICULE], ['roues', 'chenilles', 'marcheur', 'aeronef', 'antigrav']);
  // p. 227 : lente Difficile (-10), normale Intermédiaire (+0), rapide ou mieux Accessible (+20)
  assert.deepEqual({ ...DIFFICULTE_MANOEUVRE_EVASIVE }, {
    lente: 'difficile', normale: 'intermediaire', rapide: 'accessible', veloce: 'accessible'
  });
});

test('table des dégâts d\'éperonnage selon la taille du bélier (p. 227)', () => {
  assert.equal(DEGATS_EPERONNAGE.minuscule.fixe, 1); // Small or below : 1 fixe
  assert.equal(DEGATS_EPERONNAGE.petite.fixe, 1);
  assert.equal(DEGATS_EPERONNAGE.moyenne.base, 5); // Medium : 5+DR
  assert.equal(DEGATS_EPERONNAGE.grande.base, 10); // Large : 10+DR
  assert.equal(DEGATS_EPERONNAGE.enorme.base, 15);
  assert.equal(DEGATS_EPERONNAGE.monstrueuse.base, 20);
});

test('table des coups critiques véhicule : plages 2-3 à 16+, contrôles et effets (p. 227)', () => {
  const attendu = [
    [1, 'aucun'], [2, 'aucun'], [3, 'aucun'],
    [4, 'bossele'], [7, 'bossele'],
    [8, 'equipage'], [9, 'equipage'],
    [10, 'cargaison'],
    [11, 'arme'],
    [12, 'armureBrisee'], [13, 'armureBrisee'],
    [14, 'mobilite'], [15, 'mobilite'],
    [16, 'detruit'], [99, 'detruit']
  ];
  for (const [total, effet] of attendu) {
    assert.equal(consulterCritiqueVehicule(total).effet, effet, `total ${total}`);
  }
  const e = t => consulterCritiqueVehicule(t);
  assert.equal(e(2).controle, null);
  assert.equal(e(4).controle, null);
  assert.equal(e(8).controle, null); // 8-9 : test seulement si le conducteur a été touché
  assert.equal(e(8).controleSiConducteurTouche, 'intermediaire'); // Challenging (+0) si conducteur touché
  assert.equal(e(10).controle, 'accessible'); // Routine (+20)
  assert.equal(e(11).controle, 'accessible');
  assert.equal(e(12).controle, 'intermediaire'); // Challenging (+0)
  assert.equal(e(14).controle, 'difficile'); // Difficult (-10)
  assert.equal(e(16).controle, null);
});

test('instincts de Tech-thrall : 4 de combat et 4 de préservation, effets et seuils exacts (PL p. 113)', () => {
  // Table « Familiar Instincts » PL p. 113 : 4 instincts de combat, 4 de préservation.
  assert.deepEqual(INSTINCTS_COMBAT.map(i => i.id), ['melee', 'distance', 'traqueur', 'soutien']);
  assert.deepEqual(INSTINCTS_COMBAT.map(i => i.effet), [
    'Charge l’ennemi le plus proche ou défend son maître.',
    'Tire sur l’ennemi le plus proche et manœuvre pour garder la distance optimale.',
    'Se cache, attaque depuis la Discrétion et se désengage pour recommencer.',
    'Évite le combat et se consacre à aider les personnages (soins, réparations).'
  ]);
  assert.deepEqual(INSTINCTS_PRESERVATION.map(i => i.id), ['temeraire', 'brave', 'prudent', 'lache']);
  assert.deepEqual(INSTINCTS_PRESERVATION.map(i => i.effet), [
    'Combat jusqu’à la mort, sauf ordre de repli.',
    'Se replie une fois la moitié de ses blessures perdues.',
    'Se replie après avoir perdu un quart de ses blessures.',
    'Se replie s’il est menacé ou dès qu’il perd la moindre blessure.'
  ]);
  // Seuils de retraite : moitié (brave), quart (prudent), menacé ou moindre blessure (lache).
  assert.match(INSTINCTS_PRESERVATION.find(i => i.id === 'brave').effet, /moitié/);
  assert.match(INSTINCTS_PRESERVATION.find(i => i.id === 'prudent').effet, /quart/);
  assert.match(INSTINCTS_PRESERVATION.find(i => i.id === 'lache').effet, /menacé/);
});

// ---------------------------------------------------------------------------
// Montures (Core p. 203)
// ---------------------------------------------------------------------------

test('peutMonter : la monture doit faire au moins une taille de plus que le cavalier (p. 203)', () => {
  const cavalier = { id: 'c1', taille: 'moyenne' };
  assert.deepEqual(peutMonter(cavalier, { id: 'm1', taille: 'grande', vitesse: 'rapide' }), { ok: true });
  assert.equal(peutMonter(cavalier, { id: 'm2', taille: 'moyenne' }).ok, false); // même taille : refusé
  assert.equal(peutMonter(cavalier, { id: 'm3', taille: 'petite' }).ok, false);
  assert.equal(peutMonter({ id: 'c2', taille: 'petite' }, { id: 'm4', taille: 'enorme' }).ok, true); // deux tailles au-dessus
  assert.match(peutMonter(cavalier, { id: 'm5', taille: 'moyenne' }).erreur, /taille insuffisante/);
  assert.match(peutMonter(cavalier, { id: 'm6', taille: 'grande', monteePar: 'autre' }).erreur, /déjà montée/);
  assert.match(peutMonter(cavalier, { id: 'm7', taille: 'grande', disponible: false }).erreur, /indisponible/);
  assert.equal(peutMonter(cavalier, null).ok, false);
});

test('vitesseEffective : celle de la monture si monté, sinon celle du participant (p. 203)', () => {
  const monture = { id: 'm1', taille: 'grande', vitesse: 'rapide' };
  assert.equal(vitesseEffective({ id: 'c1', vitesse: 'normale', montureId: 'm1' }, monture), 'rapide');
  assert.equal(vitesseEffective({ id: 'c1', vitesse: 'normale', montureId: 'm2' }, monture), 'normale'); // pas sur cette monture
  assert.equal(vitesseEffective({ id: 'c1', vitesse: 'lente' }, monture), 'lente');
});

test('verifierChuteMonture, motif deplacee : sanglé = succès auto, sinon Athlétisme (Équitation) ou Rapport (Animaux) +0 (p. 203)', () => {
  const cavalier = { id: 'c1', taille: 'moyenne', competences: { Athlétisme: 50, Rapport: 30 } };
  // Sanglé à la monture : succès automatique, aucun dé.
  let des = desScriptes();
  let r = verifierChuteMonture({ cavalier, arnachageSanglage: true, motif: 'deplacee' }, des);
  assert.equal(r.reussi, true);
  assert.equal(r.automatique, true);
  assert.equal(r.aTerre, false);
  assert.deepEqual(des.restants(), { d100: 0, lancer: 0 });
  // Non sanglé : seuil = max(Athlétisme, Rapport) = 50, test Intermédiaire.
  des = desScriptes({ d100: [40] });
  r = verifierChuteMonture({ cavalier, motif: 'deplacee' }, des);
  assert.equal(r.reussi, true);
  assert.equal(r.aTerre, false);
  assert.equal(r.test.seuil, 50);
  des = desScriptes({ d100: [60] });
  r = verifierChuteMonture({ cavalier, motif: 'deplacee' }, des);
  assert.equal(r.reussi, false);
  assert.equal(r.aTerre, true); // échec : à terre dans la Zone (p. 203)
  // Seul Rapport (Animaux) est renseigné : repli sur la compétence parente.
  des = desScriptes({ d100: [55] });
  r = verifierChuteMonture({ cavalier: { competences: { 'Rapport (Animaux)': 60 } }, motif: 'deplacee' }, des);
  assert.equal(r.test.seuil, 60);
  assert.equal(r.reussi, true);
});

test('verifierChuteMonture, motif a-terre : sanglé = échec auto, sinon Réflexes +0 (p. 203)', () => {
  const cavalier = { id: 'c1', competences: { Réflexes: 40 } };
  let des = desScriptes();
  let r = verifierChuteMonture({ cavalier, arnachageSanglage: true, motif: 'a-terre' }, des);
  assert.equal(r.reussi, false);
  assert.equal(r.automatique, true);
  assert.equal(r.aTerre, true);
  assert.deepEqual(des.restants(), { d100: 0, lancer: 0 });
  des = desScriptes({ d100: [35] });
  r = verifierChuteMonture({ cavalier, motif: 'a-terre' }, des);
  assert.equal(r.reussi, true); // retombe sur ses pieds
  assert.equal(r.aTerre, false);
  des = desScriptes({ d100: [45] });
  r = verifierChuteMonture({ cavalier, motif: 'a-terre' }, des);
  assert.equal(r.reussi, false);
  assert.equal(r.aTerre, true);
  assert.throws(() => verifierChuteMonture({ cavalier, motif: 'inconnu' }, desScriptes()), /Motif/);
});

// ---------------------------------------------------------------------------
// Véhicules : normalisation et attaques (Core p. 225-227)
// ---------------------------------------------------------------------------

test('normaliserVehicule : champs facultatifs absents lus comme vides (p. 225-226)', () => {
  assert.deepEqual(normaliserVehicule({ id: 'v1', nom: 'Cargo Hauler', armureAvant: 10, armureCote: 6 }), {
    id: 'v1', nom: 'Cargo Hauler', type: 'roues',
    armureAvant: 10, armureCote: 6, armureAvantMax: 10, armureCoteMax: 6, vitesse: 'normale',
    equipageMin: 0, equipageIds: [], passagersMax: 0, passagersIds: [],
    taille: 'moyenne', traits: [], armes: [], armesEndommagees: [], armesDetruites: [],
    bossele: 0, horsDeControle: false, detruit: false, source: null
  });
  // Armure d'origine explicite (plafond de réparation, PL p. 103) quand elle diffère de l'actuelle.
  const v0 = normaliserVehicule({ id: 'v0', armureAvant: 4, armureCote: 2, armureAvantMax: 10, armureCoteMax: 6 });
  assert.equal(v0.armureAvantMax, 10);
  assert.equal(v0.armureCoteMax, 6);
  const v = normaliserVehicule({ id: 'v2', type: 'chenilles', vitesse: 'lente', equipageMin: 1, equipageIds: ['pilote'], passagersMax: 3, passagersIds: ['p1'], taille: 'grande', traits: ['robuste'], armes: [{ id: 'mitrailleuse' }], source: 'Core p. 226' });
  assert.equal(v.type, 'chenilles');
  assert.equal(v.vitesse, 'lente');
  assert.deepEqual(v.equipageIds, ['pilote']);
  assert.equal(v.passagersMax, 3);
  assert.equal(v.taille, 'grande');
  assert.equal(v.source, 'Core p. 226');
});

test('attaquerVehicule : armure bloque, aucune pénétration = aucun jet de critique (p. 226)', () => {
  const v = normaliserVehicule({ id: 'v1', armureAvant: 10, armureCote: 6 });
  const des = desScriptes();
  const r = attaquerVehicule({ vehicule: v, degatsEntrants: 8, face: 'avant' }, des);
  assert.equal(r.touche, false);
  assert.equal(r.armureEffective, 10);
  assert.equal(r.excedent, 0);
  assert.deepEqual(des.restants(), { d100: 0, lancer: 0 }); // aucun dé consommé
  assert.deepEqual(r.vehicule, v); // véhicule inchangé
});

test('attaquerVehicule : face avant ou cote, Penetrating réduit l\'armure, Ineffective la double (p. 124-125, 225)', () => {
  const v = normaliserVehicule({ id: 'v1', armureAvant: 10, armureCote: 3 });
  // Face cote : armure 3, dégats 8 -> excédent 5 ; jet 1 -> total 6 -> bossele (4-7).
  let des = desScriptes({ lancer: [['1d10', 1]] });
  let r = attaquerVehicule({ vehicule: v, degatsEntrants: 8, face: 'cote' }, des);
  assert.equal(r.face, 'cote');
  assert.equal(r.armureBase, 3);
  assert.equal(r.armureEffective, 3);
  assert.equal(r.excedent, 5);
  assert.equal(r.total, 6);
  assert.equal(r.effet, 'bossele');
  assert.equal(r.vehicule.bossele, 1);
  // Penetrating (4) contre armure avant 10 : armure effective 6, dégats 12 -> excédent 6, jet 1 -> total 7 -> bossele.
  des = desScriptes({ lancer: [['1d10', 1]] });
  r = attaquerVehicule({ vehicule: v, degatsEntrants: 12, face: 'avant', arme: { id: 'a', traits: [{ id: 'penetrating', valeur: 4 }] } }, des);
  assert.equal(r.armureEffective, 6);
  assert.equal(r.excedent, 6);
  assert.equal(r.total, 7);
  // Ineffective contre armure cote 3 : armure effective 6, dégats 5 -> bloqué.
  des = desScriptes();
  r = attaquerVehicule({ vehicule: v, degatsEntrants: 5, face: 'cote', arme: { id: 'a', traits: [{ id: 'ineffective' }] } }, des);
  assert.equal(r.touche, false);
  assert.equal(r.armureEffective, 6);
  assert.deepEqual(des.restants(), { d100: 0, lancer: 0 });
});

test('attaquerVehicule : Robuste (Rugged) lance 2x1d10 et garde le plus bas (p. 226)', () => {
  const v = normaliserVehicule({ id: 'v1', armureAvant: 5, traits: ['rugged'] });
  const des = desScriptes({ lancer: [['1d10', 9], ['1d10', 2]] });
  const r = attaquerVehicule({ vehicule: v, degatsEntrants: 8 }, des); // excédent 3
  assert.equal(r.jetCritique, 2); // min(9, 2)
  assert.equal(r.total, 5); // 2 + 3 -> bossele (4-7)
  assert.equal(r.effet, 'bossele');
  assert.deepEqual(des.restants(), { d100: 0, lancer: 0 });
});

test('attaquerVehicule : le critique bossele est cumulatif (+1 à tous les jets futurs, p. 227)', () => {
  const v = normaliserVehicule({ id: 'v1', armureAvant: 0, bossele: 2 });
  const des = desScriptes({ lancer: [['1d10', 1]] });
  const r = attaquerVehicule({ vehicule: v, degatsEntrants: 1 }, des); // excédent 1, total 1+1+2 = 4
  assert.equal(r.total, 4);
  assert.equal(r.effet, 'bossele');
  assert.equal(r.vehicule.bossele, 3); // 2 + 1
});

test('attaquerVehicule : 2-3 aucun effet (p. 227)', () => {
  const v = normaliserVehicule({ id: 'v1', armureAvant: 0 });
  const des = desScriptes({ lancer: [['1d10', 2]] });
  const r = attaquerVehicule({ vehicule: v, degatsEntrants: 1 }, des); // total 3
  assert.equal(r.effet, 'aucun');
  assert.equal(r.vehicule.bossele, 0);
  assert.equal(r.horsDeControle, false);
});

test('attaquerVehicule : 8-9 equipage touché, test de Pilotage +0 seulement si conducteur touché ; échec = hors de contrôle (p. 226-227)', () => {
  const v = normaliserVehicule({ id: 'v1', armureAvant: 0, armes: [{ id: 'mitrailleuse' }] });
  const pilote = { id: 'p1', competences: { Pilotage: 30 } };
  // Conducteur touché : test Intermédiaire, seuil 30, jet 50 -> échec -> hors de contrôle.
  let des = desScriptes({ d100: [50], lancer: [['1d10', 1]] });
  let r = attaquerVehicule({ vehicule: v, degatsEntrants: 8, arme: { id: 'a', traits: [] }, pilote, conducteurTouche: true }, des); // total 9
  assert.equal(r.effet, 'equipage');
  assert.equal(r.controle.requis, true);
  assert.equal(r.controle.difficulte, 'intermediaire');
  assert.equal(r.controle.reussi, false);
  assert.equal(r.horsDeControle, true);
  assert.equal(r.vehicule.horsDeControle, true);
  assert.equal(r.detail.equipageTouche, true);
  assert.equal(r.detail.degatsEquipage, null); // causé par une attaque : dégâts de l'arme, pas 1d10
  assert.equal(r.detail.ignoreArmureVehicule, false); // p. 227 : la victime peut ajouter l'armure du véhicule
  // Trait Open (p. 226) : la victime n'ajoute pas l'armure du véhicule.
  des = desScriptes({ lancer: [['1d10', 1]] });
  r = attaquerVehicule({ vehicule: normaliserVehicule({ id: 'v1b', armureAvant: 0, traits: ['open'] }), degatsEntrants: 8, arme: { id: 'a', traits: [] } }, des);
  assert.equal(r.effet, 'equipage');
  assert.equal(r.detail.ignoreArmureVehicule, true); // p. 226 : compartiment ouvert
  // La variante française « ouvert » est acceptée aussi (p. 226).
  des = desScriptes({ lancer: [['1d10', 1]] });
  r = attaquerVehicule({ vehicule: normaliserVehicule({ id: 'v1c', armureAvant: 0, traits: ['ouvert'] }), degatsEntrants: 8, arme: { id: 'a', traits: [] } }, des);
  assert.equal(r.detail.ignoreArmureVehicule, true);
  // Conducteur non touché : aucun test de contrôle, aucun d100 consommé.
  des = desScriptes({ lancer: [['1d10', 1]] });
  r = attaquerVehicule({ vehicule: v, degatsEntrants: 8, arme: { id: 'a', traits: [] }, pilote, conducteurTouche: false }, des);
  assert.equal(r.effet, 'equipage');
  assert.equal(r.controle.requis, false);
  assert.equal(r.horsDeControle, false);
  assert.deepEqual(des.restants(), { d100: 0, lancer: 0 });
  // Résultat hors attaque (pas d'arme) : la victime reçoit 1d10 dégâts (p. 227).
  des = desScriptes({ lancer: [['1d10', 1], ['1d10', 7]] });
  r = attaquerVehicule({ vehicule: v, degatsEntrants: 8, arme: null }, des);
  assert.equal(r.detail.degatsEquipage, 7);
});

test('attaquerVehicule : 10 cargaison (repli equipage sans trait cargo), test Routine +20 (p. 227)', () => {
  const v = normaliserVehicule({ id: 'v1', armureAvant: 0, traits: ['cargo'] });
  const pilote = { id: 'p1', competences: { Pilotage: 40 } };
  let des = desScriptes({ d100: [30], lancer: [['1d10', 1]] });
  let r = attaquerVehicule({ vehicule: v, degatsEntrants: 9, pilote }, des); // total 10
  assert.equal(r.effet, 'cargaison');
  assert.equal(r.detail.cargaisonTouchee, true);
  assert.equal(r.controle.difficulte, 'accessible'); // Routine (+20)
  assert.equal(r.controle.reussi, true); // seuil 40+20=60, jet 30
  assert.equal(r.horsDeControle, false);
  // La variante française « cargaison » est acceptée aussi (p. 226).
  des = desScriptes({ d100: [30], lancer: [['1d10', 1]] });
  r = attaquerVehicule({ vehicule: normaliserVehicule({ id: 'v1b', armureAvant: 0, traits: ['cargaison'] }), degatsEntrants: 9, pilote }, des);
  assert.equal(r.effet, 'cargaison');
  // Sans trait cargo : repli sur equipage (p. 227).
  des = desScriptes({ d100: [30], lancer: [['1d10', 1], ['1d10', 4]] });
  r = attaquerVehicule({ vehicule: normaliserVehicule({ id: 'v2', armureAvant: 0 }), degatsEntrants: 9, pilote, arme: null }, des);
  assert.equal(r.effet, 'equipage');
  assert.equal(r.detail.degatsEquipage, 4);
});

test('attaquerVehicule : repli 10/11 vers equipage = résultat 8-9, contrôle +0 seulement si conducteur touché (p. 227)', () => {
  const pilote = { id: 'p1', competences: { Pilotage: 30 } };
  // 10 sans cargaison, conducteur touché : test Intermédiaire (+0) exigé, jet 50 -> échec -> hors de contrôle.
  let des = desScriptes({ d100: [50], lancer: [['1d10', 1], ['1d10', 4]] });
  let r = attaquerVehicule({ vehicule: normaliserVehicule({ id: 'v1', armureAvant: 0 }), degatsEntrants: 9, pilote, conducteurTouche: true, arme: null }, des);
  assert.equal(r.effet, 'equipage'); // repli cargaison -> equipage (p. 227)
  assert.equal(r.controle.requis, true);
  assert.equal(r.controle.difficulte, 'intermediaire'); // comme 8-9, pas Routine (+20)
  assert.equal(r.controle.reussi, false);
  assert.equal(r.horsDeControle, true);
  // 11 sans arme disponible, conducteur touché : idem.
  des = desScriptes({ d100: [50], lancer: [['1d10', 1], ['1d10', 4]] });
  r = attaquerVehicule({ vehicule: normaliserVehicule({ id: 'v2', armureAvant: 0, armes: [] }), degatsEntrants: 10, pilote, conducteurTouche: true, arme: null }, des);
  assert.equal(r.effet, 'equipage');
  assert.equal(r.controle.difficulte, 'intermediaire');
  assert.equal(r.horsDeControle, true);
  // Conducteur non touché : aucun test de contrôle (comme 8-9, p. 227).
  des = desScriptes({ lancer: [['1d10', 1], ['1d10', 4]] });
  r = attaquerVehicule({ vehicule: normaliserVehicule({ id: 'v3', armureAvant: 0 }), degatsEntrants: 9, pilote, conducteurTouche: false, arme: null }, des);
  assert.equal(r.effet, 'equipage');
  assert.equal(r.controle.requis, false);
  assert.equal(r.horsDeControle, false);
  assert.deepEqual(des.restants(), { d100: 0, lancer: 0 });
});

test('attaquerVehicule : trait Manœuvrable = +1 DR à tous les tests de Pilotage, y compris le contrôle (p. 226)', () => {
  const pilote = { id: 'p1', competences: { Pilotage: 40 } };
  // 12-13 (contrôle Intermédiaire) : jet 41, seuil 40 -> DR 0 sans trait (échec), DR 1 avec Manœuvrable.
  let des = desScriptes({ d100: [41], lancer: [['1d10', 1], ['1d5', 2]] });
  let r = attaquerVehicule({ vehicule: normaliserVehicule({ id: 'v1', armureAvant: 0, traits: ['manoeuvrable'] }), degatsEntrants: 11, pilote }, des); // total 12
  assert.equal(r.effet, 'armureBrisee');
  assert.equal(r.controle.requis, true);
  assert.equal(r.controle.test.bonusDR, 1); // p. 226 : +1 DR à tous les tests de Pilotage
  assert.equal(r.controle.test.dr, 1);
  assert.equal(r.controle.reussi, true);
  assert.equal(r.horsDeControle, false);
  // Sans le trait : même jet 41 -> DR 0, échec -> hors de contrôle.
  des = desScriptes({ d100: [41], lancer: [['1d10', 1], ['1d5', 2]] });
  r = attaquerVehicule({ vehicule: normaliserVehicule({ id: 'v2', armureAvant: 0 }), degatsEntrants: 11, pilote }, des);
  assert.equal(r.controle.test.bonusDR, 0);
  assert.equal(r.controle.reussi, false);
  assert.equal(r.horsDeControle, true);
});

test('attaquerVehicule : 11 arme endommagée la 1re fois, détruite la 2e ; repli equipage sans arme (p. 227)', () => {
  const v = normaliserVehicule({ id: 'v1', armureAvant: 0, armes: [{ id: 'mitrailleuse' }] });
  const pilote = { id: 'p1', competences: { Pilotage: 40 } };
  let des = desScriptes({ d100: [30], lancer: [['1d10', 1]] });
  let r = attaquerVehicule({ vehicule: v, degatsEntrants: 10, pilote }, des); // total 11
  assert.equal(r.effet, 'arme');
  assert.deepEqual(r.detail, { arme: 'mitrailleuse', etat: 'endommagee' });
  assert.deepEqual(r.vehicule.armesEndommagees, ['mitrailleuse']);
  assert.deepEqual(r.vehicule.armesDetruites, []);
  // 2e résultat sur la même arme : détruite complètement.
  des = desScriptes({ d100: [30], lancer: [['1d10', 1]] });
  r = attaquerVehicule({ vehicule: r.vehicule, degatsEntrants: 10, pilote }, des);
  assert.deepEqual(r.detail, { arme: 'mitrailleuse', etat: 'detruite' });
  assert.deepEqual(r.vehicule.armesEndommagees, []);
  assert.deepEqual(r.vehicule.armesDetruites, ['mitrailleuse']);
  // Plus d'arme disponible : repli sur equipage (p. 227).
  des = desScriptes({ d100: [30], lancer: [['1d10', 1], ['1d10', 3]] });
  r = attaquerVehicule({ vehicule: r.vehicule, degatsEntrants: 10, pilote, arme: null }, des);
  assert.equal(r.effet, 'equipage');
  // Sans aucune arme montée : idem (repli equipage, 1d10 car hors attaque).
  des = desScriptes({ d100: [30], lancer: [['1d10', 1], ['1d10', 5]] });
  r = attaquerVehicule({ vehicule: normaliserVehicule({ id: 'v2', armureAvant: 0, armes: [] }), degatsEntrants: 10, pilote }, des);
  assert.equal(r.effet, 'equipage');
});

test('attaquerVehicule : 11, arme choisie au hasard ou désignée par armeCible (p. 227)', () => {
  const pilote = { id: 'p1', competences: { Pilotage: 40 } };
  const v = normaliserVehicule({ id: 'v1', armureAvant: 0, armes: [{ id: 'mitrailleuse' }, { id: 'laser' }] });
  // armeCible désigne l'arme : aucun dé de choix consommé.
  let des = desScriptes({ d100: [30], lancer: [['1d10', 1]] });
  let r = attaquerVehicule({ vehicule: v, degatsEntrants: 10, pilote, armeCible: 'laser' }, des); // total 11
  assert.deepEqual(r.detail, { arme: 'laser', etat: 'endommagee' });
  assert.deepEqual(des.restants(), { d100: 0, lancer: 0 });
  // Sans armeCible et 2 armes disponibles : tirage 1d2 (p. 227 : arme au hasard).
  des = desScriptes({ d100: [30], lancer: [['1d10', 1], ['1d2', 2]] });
  r = attaquerVehicule({ vehicule: v, degatsEntrants: 10, pilote }, des);
  assert.deepEqual(r.detail, { arme: 'laser', etat: 'endommagee' }); // 1d2 = 2 -> 2e arme
  des = desScriptes({ d100: [30], lancer: [['1d10', 1], ['1d2', 1]] });
  r = attaquerVehicule({ vehicule: v, degatsEntrants: 10, pilote }, des);
  assert.deepEqual(r.detail, { arme: 'mitrailleuse', etat: 'endommagee' }); // 1d2 = 1 -> 1re arme
});

test('attaquerVehicule : 12-13 armure brisée -1d5 sur la face touchée (p. 227)', () => {
  const v = normaliserVehicule({ id: 'v1', armureAvant: 10, armureCote: 6 });
  const pilote = { id: 'p1', competences: { Pilotage: 50 } };
  let des = desScriptes({ d100: [40], lancer: [['1d10', 10], ['1d5', 3]] });
  let r = attaquerVehicule({ vehicule: v, degatsEntrants: 12, face: 'avant', pilote }, des); // excédent 2, total 12
  assert.equal(r.effet, 'armureBrisee');
  assert.equal(r.controle.difficulte, 'intermediaire');
  assert.equal(r.vehicule.armureAvant, 7); // 10 - 1d5(3)
  assert.equal(r.vehicule.armureCote, 6);
  des = desScriptes({ d100: [40], lancer: [['1d10', 10], ['1d5', 2]] });
  r = attaquerVehicule({ vehicule: v, degatsEntrants: 8, face: 'cote', pilote }, des); // excédent 2, total 12
  assert.equal(r.vehicule.armureCote, 4);
  assert.equal(r.vehicule.armureAvant, 10);
});

test('attaquerVehicule : 14-15 mobilité -1 cran, immobilisé sous lente, aéronef compris (p. 227)', () => {
  const pilote = { id: 'p1', competences: { Pilotage: 50 } };
  // rapide -> normale ; test Difficile (-10) : seuil 40, jet 30 -> réussi.
  let v = normaliserVehicule({ id: 'v1', armureAvant: 0, vitesse: 'rapide' });
  let des = desScriptes({ d100: [30], lancer: [['1d10', 1]] });
  let r = attaquerVehicule({ vehicule: v, degatsEntrants: 14, pilote }, des); // total 15
  assert.equal(r.effet, 'mobilite');
  assert.equal(r.controle.difficulte, 'difficile');
  assert.equal(r.vehicule.vitesse, 'normale');
  // lente -> immobilisé (réduit sous « lente ») ; test raté -> hors de contrôle.
  v = normaliserVehicule({ id: 'v2', armureAvant: 0, vitesse: 'lente' });
  des = desScriptes({ d100: [60], lancer: [['1d10', 1]] });
  r = attaquerVehicule({ vehicule: v, degatsEntrants: 14, pilote }, des);
  assert.equal(r.vehicule.vitesse, 'immobilise');
  assert.equal(r.horsDeControle, true);
  // Aéronef touché : un cran de moins, sans note invisible (règle MRG p. 72 gardée, choix de David du 23/12/2026).
  v = normaliserVehicule({ id: 'v3', armureAvant: 0, vitesse: 'veloce', type: 'aeronef' });
  des = desScriptes({ d100: [30], lancer: [['1d10', 1]] });
  r = attaquerVehicule({ vehicule: v, degatsEntrants: 14, pilote }, des);
  assert.equal(r.vehicule.vitesse, 'rapide');
  assert.equal('tombe' in r.vehicule, false);
});

test('attaquerVehicule : 16+ détruit, 1d10+10 et enflammé pour les occupants (p. 227)', () => {
  const v = normaliserVehicule({ id: 'v1', armureAvant: 0 });
  const des = desScriptes({ lancer: [['1d10', 1], ['1d10', 8]] });
  const r = attaquerVehicule({ vehicule: v, degatsEntrants: 16 }, des); // excédent 16, total 17
  assert.equal(r.effet, 'detruit');
  assert.equal(r.controle.requis, false); // 16+ : aucun test de contrôle
  assert.equal(r.vehicule.detruit, true);
  assert.equal(r.detail.degatsOccupants, 18); // 1d10(8) + 10
  assert.equal(r.detail.etat, 'enflamme');
  assert.deepEqual(des.restants(), { d100: 0, lancer: 0 });
});

test('attaquerVehicule : aucune entrée mutée (pureté)', () => {
  const v = normaliserVehicule({ id: 'v1', armureAvant: 0, bossele: 1, armes: [{ id: 'mitrailleuse' }] });
  const snapshot = JSON.stringify(v);
  const des = desScriptes({ d100: [30], lancer: [['1d10', 1], ['1d5', 2]] }); // total 13 -> armureBrisee
  attaquerVehicule({ vehicule: v, degatsEntrants: 11, pilote: { competences: { Pilotage: 40 } } }, des);
  assert.equal(JSON.stringify(v), snapshot);
});

// ---------------------------------------------------------------------------
// Manœuvres évasives et éperonnage (p. 227)
// ---------------------------------------------------------------------------

test('manoeuvreEvasive : difficulté selon la vitesse, +1 DR si Manœuvrable, bonus = DR réussi (p. 226-227)', () => {
  const pilote = { id: 'p1', competences: { Pilotage: 50 } };
  // Lente -> Difficile (-10) : seuil 40, jet 30 -> DR 1.
  let des = desScriptes({ d100: [30] });
  let r = manoeuvreEvasive({ vehicule: { id: 'v1', vitesse: 'lente' }, pilote }, des);
  assert.equal(r.test.difficulte, 'difficile');
  assert.equal(r.reussi, true);
  assert.equal(r.bonusDR, 1); // soustrait aux tirs jusqu'au prochain tour (p. 227)
  // Normale -> Intermédiaire, jet 60 -> échec, aucun bonus.
  des = desScriptes({ d100: [60] });
  r = manoeuvreEvasive({ vehicule: { id: 'v2', vitesse: 'normale' }, pilote }, des);
  assert.equal(r.test.difficulte, 'intermediaire');
  assert.equal(r.reussi, false);
  assert.equal(r.bonusDR, 0);
  // Rapide -> Accessible (+20) ; Manœuvrable +1 DR (p. 226) : seuil 50+20=70, jet 50 -> DR 3.
  des = desScriptes({ d100: [50] });
  r = manoeuvreEvasive({ vehicule: { id: 'v3', vitesse: 'rapide', traits: ['manoeuvrable'] }, pilote }, des);
  assert.equal(r.test.difficulte, 'accessible');
  assert.equal(r.bonusDR, 3);
  // Véloce -> Accessible.
  des = desScriptes({ d100: [50] });
  r = manoeuvreEvasive({ vehicule: { id: 'v4', vitesse: 'veloce' }, pilote }, des);
  assert.equal(r.test.difficulte, 'accessible');
});

test('eperonner : Pilotage +0 opposé à Réflexes (Esquive) du piéton, dégâts = base + différence de DR du test opposé (p. 227, 211)', () => {
  const v = normaliserVehicule({ id: 'v1', taille: 'moyenne', armureAvant: 8, vitesse: 'rapide' });
  const pilote = { id: 'p1', competences: { Pilotage: 50 } };
  const cible = { id: 'c1', taille: 'moyenne', competences: { Réflexes: 40 } };
  const des = desScriptes({ d100: [30, 60] }); // attaque DR +2, défense DR -2 -> drNet +4
  const r = eperonner({ vehicule: v, pilote, cible }, des);
  assert.equal(r.modeDefense, 'esquive');
  assert.equal(r.reussi, true);
  assert.equal(r.oppose.gagnant, 'init');
  assert.equal(r.degats.drNet, 4); // p. 211 : différence de DR du test opposé
  assert.equal(r.degats.dr, 4);
  assert.equal(r.degats.total, 9); // moyenne : 5 + drNet 4
  assert.equal(r.degats.spread, false);
  assert.equal(r.cibleEstVehicule, false);
  assert.equal(r.degatsCible, 9);
  assert.equal(r.degatsAttaquant, null);
});

test('eperonner : drNet à deux succès (+4 vs +2) et à deux échecs (-1 vs -3) (p. 211, 227)', () => {
  const v = normaliserVehicule({ id: 'v1', taille: 'moyenne', armureAvant: 8 });
  const pilote = { id: 'p1', competences: { Pilotage: 50 } };
  const cible = { id: 'c1', competences: { Réflexes: 40 } };
  // Deux succès : attaque DR +4 (jet 10), défense DR +2 (jet 20) -> drNet +2.
  let des = desScriptes({ d100: [10, 20] });
  let r = eperonner({ vehicule: v, pilote, cible }, des);
  assert.equal(r.reussi, true);
  assert.equal(r.degats.drNet, 2);
  assert.equal(r.degats.total, 7); // 5 + 2
  // Deux échecs : attaque DR -1 (jet 60), défense DR -3 (jet 70) -> le bélier gagne avec drNet +2.
  des = desScriptes({ d100: [60, 70] });
  r = eperonner({ vehicule: v, pilote, cible }, des);
  assert.equal(r.reussi, true); // -1 > -3
  assert.equal(r.oppose.drNet, 2);
  assert.equal(r.degats.dr, 2); // un gagnant à DR négatif reçoit bien +2, pas 0
  assert.equal(r.degats.total, 7); // 5 + 2
});

test('eperonner : taille grande -> base 10 + DR et Spread (p. 227)', () => {
  const v = normaliserVehicule({ id: 'v1', taille: 'grande', armureAvant: 10 });
  const des = desScriptes({ d100: [30, 60] });
  const r = eperonner({ vehicule: v, pilote: { competences: { Pilotage: 50 } }, cible: { competences: { Réflexes: 40 } } }, des);
  assert.equal(r.degats.total, 14); // 10 + drNet 4
  assert.equal(r.degats.spread, true); // Large or greater -> Spread (p. 227)
});

test('eperonner : véhicule contre véhicule, les deux subissent les dégâts ; le bélier toujours contre son armure frontale (p. 227)', () => {
  const v = normaliserVehicule({ id: 'v1', taille: 'moyenne', armureAvant: 8 });
  const cible = normaliserVehicule({ id: 'v2', type: 'chenilles', armureAvant: 6, armureCote: 4, taille: 'grande' });
  cible.competences = { Pilotage: 40 };
  const des = desScriptes({ d100: [30, 60] });
  const r = eperonner({ vehicule: v, pilote: { competences: { Pilotage: 50 } }, cible, defenseMode: 'esquive' }, des);
  assert.equal(r.modeDefense, 'pilotage'); // cible véhicule -> opposé par Pilotage
  assert.equal(r.cibleEstVehicule, true);
  assert.equal(r.degats.total, 9); // 5 + drNet 4
  assert.equal(r.faceCible, 'avant');
  assert.equal(r.degatsCible, 3); // 9 - armureAvant 6 de la cible
  assert.equal(r.degatsAttaquant, 1); // 9 - armureAvant 8 du bélier, toujours contre l'avant (p. 227)
});

test('eperonner : éperonnage latéral, la cible est touchée de côté (armureCote), le bélier de face (p. 227)', () => {
  const v = normaliserVehicule({ id: 'v1', taille: 'moyenne', armureAvant: 8 });
  const cible = normaliserVehicule({ id: 'v2', type: 'chenilles', armureAvant: 6, armureCote: 4, taille: 'grande' });
  cible.competences = { Pilotage: 40 };
  const des = desScriptes({ d100: [30, 60] });
  const r = eperonner({ vehicule: v, pilote: { competences: { Pilotage: 50 } }, cible, faceCible: 'cote' }, des);
  assert.equal(r.faceCible, 'cote');
  assert.equal(r.degatsCible, 5); // 9 - armureCote 4 de la cible
  assert.equal(r.degatsAttaquant, 1); // 9 - armureAvant 8 du bélier
  assert.throws(() => eperonner({ vehicule: v, pilote: { competences: { Pilotage: 50 } }, cible, faceCible: 'arriere' }, desScriptes()), /Face/);
});

test('eperonner : piloteCible passé séparément pour le test de Pilotage opposé (p. 227)', () => {
  const v = normaliserVehicule({ id: 'v1', taille: 'moyenne', armureAvant: 8 });
  const cible = normaliserVehicule({ id: 'v2', type: 'chenilles', armureAvant: 6, taille: 'grande' }); // sans compétences
  const piloteCible = { id: 'p2', competences: { Pilotage: 55 } };
  const des = desScriptes({ d100: [30, 60] }); // attaque DR +2, défense seuil 55 jet 60 -> DR -1
  const r = eperonner({ vehicule: v, pilote: { competences: { Pilotage: 50 } }, cible, piloteCible }, des);
  assert.equal(r.modeDefense, 'pilotage');
  assert.equal(r.testDefense.seuil, 55); // repli sur piloteCible, pas sur la cible
  assert.equal(r.oppose.drNet, 3); // +2 - (-1)
  assert.equal(r.degats.total, 8); // 5 + 3
});

test('eperonner : trait Manœuvrable = +1 DR aux deux tests de Pilotage (p. 226)', () => {
  const v = normaliserVehicule({ id: 'v1', taille: 'moyenne', armureAvant: 8, traits: ['manoeuvrable'] });
  const cible = normaliserVehicule({ id: 'v2', type: 'chenilles', armureAvant: 6, taille: 'grande', traits: ['maneuverable'] });
  cible.competences = { Pilotage: 40 };
  const des = desScriptes({ d100: [41, 91] }); // attaque seuil 40 jet 41 -> DR 0+1, défense seuil 40 jet 91 -> DR -5+1
  const r = eperonner({ vehicule: v, pilote: { competences: { Pilotage: 40 } }, cible }, des);
  assert.equal(r.testAttaque.bonusDR, 1);
  assert.equal(r.testAttaque.dr, 1); // DR 0 + 1 de Manœuvrable
  assert.equal(r.testDefense.bonusDR, 1); // la cible véhicule aussi (p. 226 : tous les tests de Pilotage)
  assert.equal(r.testDefense.dr, -4); // -5 + 1
  assert.equal(r.oppose.drNet, 5); // 1 - (-4)
  assert.equal(r.degats.total, 10); // 5 + 5
});

test('eperonner : esquive réussie, aucun dégât (p. 227)', () => {
  const v = normaliserVehicule({ id: 'v1', taille: 'moyenne', armureAvant: 8 });
  const des = desScriptes({ d100: [70, 30] }); // attaque DR -2, défense DR 1
  const r = eperonner({ vehicule: v, pilote: { competences: { Pilotage: 50 } }, cible: { competences: { Réflexes: 40 } } }, des);
  assert.equal(r.reussi, false);
  assert.equal(r.touche, false);
  assert.equal(r.degats, null);
});

// ---------------------------------------------------------------------------
// Réparation en combat (PL p. 103)
// ---------------------------------------------------------------------------

test('reparerVehiculeEnCombat : Tech (Ingénierie) Très ardu (-30), succès = 2 réparations au choix (PL p. 103)', () => {
  const vehicule = normaliserVehicule({ id: 'v1', armureAvant: 4, armureAvantMax: 10, bossele: 2, armes: [{ id: 'mitrailleuse' }], armesEndommagees: ['mitrailleuse'], vitesse: 'lente' });
  const technicien = { id: 't1', competences: { Tech: 60 } }; // seuil 60 - 30 = 30
  let des = desScriptes({ d100: [25] });
  let r = reparerVehiculeEnCombat({ vehicule, technicien, choix: ['bossele', 'armure-avant'] }, des);
  assert.equal(r.reussi, true);
  assert.deepEqual(r.reparationsAppliquees, ['bossele', 'armure-avant']);
  assert.equal(r.vehicule.bossele, 1);
  assert.equal(r.vehicule.armureAvant, 5); // +1, sans dépasser l'armure d'origine 10 (PL p. 103)
  assert.equal(r.blessureReparateur, 0);
  // Réparer une arme + gagner un cran de vitesse.
  des = desScriptes({ d100: [25] });
  r = reparerVehiculeEnCombat({ vehicule, technicien, choix: ['arme', 'vitesse'] }, des);
  assert.deepEqual(r.reparationsAppliquees, ['arme', 'vitesse']);
  assert.deepEqual(r.vehicule.armesEndommagees, []);
  assert.equal(r.vehicule.vitesse, 'normale'); // une cran au-dessus de lente
});

test('reparerVehiculeEnCombat : armure plafonnée à l\'armure d\'origine, vitesse plafonnée à vitesseMax (PL p. 103)', () => {
  const technicien = { id: 't1', competences: { Tech: 60 } }; // seuil 60 - 30 = 30
  // armureAvant 3 (max 5) -> +1 ; armureCote 2 (max 6) -> +1.
  let des = desScriptes({ d100: [25] });
  let r = reparerVehiculeEnCombat({ vehicule: normaliserVehicule({ id: 'v1', armureAvant: 3, armureAvantMax: 5, armureCote: 2, armureCoteMax: 6 }), technicien, choix: ['armure-avant', 'armure-cote'] }, des);
  assert.deepEqual(r.reparationsAppliquees, ['armure-avant', 'armure-cote']);
  assert.equal(r.vehicule.armureAvant, 4);
  assert.equal(r.vehicule.armureCote, 3);
  // Déjà à l'armure d'origine : la réparation d'armure ne s'applique pas (PL p. 103).
  des = desScriptes({ d100: [25] });
  r = reparerVehiculeEnCombat({ vehicule: normaliserVehicule({ id: 'v2', armureAvant: 5, armureAvantMax: 5 }), technicien, choix: ['armure-avant'] }, des);
  assert.deepEqual(r.reparationsAppliquees, []);
  assert.equal(r.vehicule.armureAvant, 5);
  // Vitesse déjà à vitesseMax (vitesse d'origine) : le cran de vitesse ne s'applique pas (PL p. 103).
  des = desScriptes({ d100: [25] });
  r = reparerVehiculeEnCombat({ vehicule: normaliserVehicule({ id: 'v3', vitesse: 'veloce' }), technicien, choix: ['vitesse'], vitesseMax: 'veloce' }, des);
  assert.deepEqual(r.reparationsAppliquees, []);
  assert.equal(r.vehicule.vitesse, 'veloce');
});

test('reparerVehiculeEnCombat : échec, le réparateur subit une blessure ignorant l\'armure (PL p. 103)', () => {
  const vehicule = normaliserVehicule({ id: 'v1', bossele: 2 });
  const technicien = { id: 't1', competences: { Tech: 60 } };
  const des = desScriptes({ d100: [90] }); // seuil 30, jet 90 -> échec
  const r = reparerVehiculeEnCombat({ vehicule, technicien, choix: ['bossele'] }, des);
  assert.equal(r.reussi, false);
  assert.equal(r.reparationsAppliquees.length, 0);
  assert.equal(r.vehicule.bossele, 2); // inchangé
  assert.equal(r.blessureReparateur, 1);
});

// ---------------------------------------------------------------------------
// Tech-thralls (PL p. 112-114)
// ---------------------------------------------------------------------------

test('entretienTechThrall : 10 % du solde en Troupe, 20 % en Élite, déduit du grade de solde (PL p. 113)', () => {
  let r = entretienTechThrall('troupe', 1000);
  assert.equal(r.taux, 0.10);
  assert.equal(r.montant, 100);
  assert.equal(r.soldeRestant, 900);
  r = entretienTechThrall('elite', 1000);
  assert.equal(r.taux, 0.20);
  assert.equal(r.montant, 200);
  assert.equal(r.soldeRestant, 800);
  r = entretienTechThrall('chef', 1000); // rôle sans entretien défini : 0
  assert.equal(r.taux, 0);
  assert.equal(r.montant, 0);
});

test('changerInstinctTechThrall : Tech (Automates) Ardu (-20), succès libre, échec critique signalé (PL p. 113)', () => {
  const technicien = { id: 't1', competences: { Tech: 50 } }; // seuil 50 - 20 = 30
  const thrall = { id: 's1', instincts: { combat: 'melee', preservation: 'brave' } };
  // Succès : jet 20 -> DR 1, le nouvel instinct est appliqué.
  let des = desScriptes({ d100: [20] });
  let r = changerInstinctTechThrall({ technicien, techThrall: thrall, type: 'combat', nouvelInstinct: 'soutien' }, des);
  assert.equal(r.reussi, true);
  assert.equal(r.echecCritique, false);
  assert.equal(r.techThrall.instincts.combat, 'soutien');
  assert.equal(r.techThrall.instincts.preservation, 'brave'); // inchangé
  assert.equal(thrall.instincts.combat, 'melee'); // entrée non mutée
  // Succès sur un instinct de préservation.
  des = desScriptes({ d100: [20] });
  r = changerInstinctTechThrall({ technicien, techThrall: thrall, type: 'preservation', nouvelInstinct: 'lache' }, des);
  assert.equal(r.techThrall.instincts.preservation, 'lache');
  // Échec simple : jet 50 -> DR -2, l'instinct ne change pas, pas d'échec critique.
  des = desScriptes({ d100: [50] });
  r = changerInstinctTechThrall({ technicien, techThrall: thrall, type: 'combat', nouvelInstinct: 'distance' }, des);
  assert.equal(r.reussi, false);
  assert.equal(r.echecCritique, false);
  assert.equal(r.techThrall.instincts.combat, 'melee');
  // Échec simple : jet 97, toujours raté (p. 188 : 96-00 est un échec) mais PAS une maladresse
  // automatique (seuls 99-00 le sont, p. 188) -> pas d'échec critique (PL p. 113).
  des = desScriptes({ d100: [97] });
  r = changerInstinctTechThrall({ technicien, techThrall: thrall, type: 'combat', nouvelInstinct: 'distance' }, des);
  assert.equal(r.reussi, false);
  assert.equal(r.test.maladresseAuto, false);
  assert.equal(r.echecCritique, false);
  assert.equal(r.techThrall.instincts.combat, 'melee');
  // Maladresse automatique : jet 99 (p. 188) -> échec critique, le MJ choisit à l'insu du joueur (PL p. 113).
  des = desScriptes({ d100: [99] });
  r = changerInstinctTechThrall({ technicien, techThrall: thrall, type: 'combat', nouvelInstinct: 'distance' }, des);
  assert.equal(r.reussi, false);
  assert.equal(r.echecCritique, true);
  assert.equal(r.techThrall.instincts.combat, 'melee');
  // À seuil très élevé (Tech 90 -> seuil effectif 70), un 99 n'est pas un palier -5 (échec en -2)
  // mais reste une maladresse automatique : l'ancien test sur palier '-5' l'aurait manquée.
  const techHaut = { id: 't2', competences: { Tech: 90 } };
  des = desScriptes({ d100: [99] });
  r = changerInstinctTechThrall({ technicien: techHaut, techThrall: thrall, type: 'combat', nouvelInstinct: 'distance' }, des);
  assert.equal(r.reussi, false);
  assert.notEqual(r.test.palier.id, '-5'); // 7 - 9 = DR -2 -> palier -3
  assert.equal(r.test.maladresseAuto, true);
  assert.equal(r.echecCritique, true);
  // Instinct hors table ou type inconnu : refus explicite.
  assert.throws(() => changerInstinctTechThrall({ technicien, techThrall: thrall, type: 'combat', nouvelInstinct: 'lache' }, desScriptes()), /Instinct inconnu/);
  assert.throws(() => changerInstinctTechThrall({ technicien, techThrall: thrall, type: 'autre', nouvelInstinct: 'melee' }, desScriptes()), /Type d'instinct/);
});
