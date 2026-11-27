// Imperium Maledictum : catalogue Adeptus Mechanicus (lot I19) — armures et protections du
// Guide du Joueur (tableau p. 84, fiches p. 84-85), equipements, outils de harnais servo et
// modifications (p. 86-91), augmetiques (tableau p. 94, data-tethers p. 97-98, fiches p. 95-101)
// et artefacts heretiques/xenos du Guide du MJ (p. 29-36). Rien n'est inventé : chaque valeur
// de contrôle ci-dessous a été relevée à la main sur la page citée du livre, tableaux lus dans
// l'extraction raw (mechanicus-joueur.raw.txt / mechanicus-mj.raw.txt, une ligne par entrée ;
// page PDF = page imprimée, décalage 0).
import { test } from 'node:test';
import { strict as assert } from 'node:assert';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { ARMURES_MECHANICUS, AUGMETIQUES_MECHANICUS, EQUIPEMENTS_ET_MODS_MECHANICUS, ARTEFACTS_MECHANICUS_MJ } from '../../../imperium/donnees/protections-mechanicus.js';

const racine = join(dirname(fileURLToPath(import.meta.url)), '../../..');

/**
 * Relevé du tableau armures p. 84 (lu dans mechanicus-joueur.raw.txt) :
 * [id, nomEn, localisations, armure, bouclierRating, encombrement, encombrementTransporte, traits, cout, disponibilite].
 * traits : [[id] | [id, valeur]]. Enc « X (Y) » : X portée, Y transportée.
 * Disponibilité : Common 'Commune', Scarce 'Rare', Rare 'Très rare', Exotic 'Exotique'.
 * Shield (3) de l'Amulette de parade est porté par bouclierRating (convention protections-core.js).
 */
const LIVRE_ARMURES_PL = [
  ['amulette-de-parade', 'Amulet of Warding', ['toutes'], null, 3, 0, null, [['ornamental'], ['subtle']], 5000, 'Très rare'],
  ['raiments-benis', 'Blessed Raiments', ['bras', 'corps', 'jambe'], 2, null, 3, 4, [['durable'], ['subtle']], 1000, 'Exotique'],
  ['ecaille-de-dragon', 'Dragon Scale', ['toutes'], 8, null, 8, 10, [['durable'], ['heavy', 4], ['ornamental']], 500000, 'Exotique'],
  ['manteau-du-gnosticarque', 'Mantle of the Gnosticarch', ['bras', 'corps', 'jambe'], 2, null, 2, 3, [], 400, 'Très rare'],
  ['robes-mechanicus', 'Mechanicus Robes', ['bras', 'corps', 'jambe'], 1, null, 1, 2, [['subtle']], 100, 'Commune'],
  ['armure-de-bataille-sicarienne', 'Sicarian Battle Armour', ['toutes'], 4, null, 2, 3, [['durable']], 3000, 'Exotique'],
  ['plaque-de-guerre-skitarii', 'Skitarii War Plate', ['toutes'], 6, null, 3, 4, [['heavy', 3]], 3000, 'Exotique']
];

/** Pièces protectrices du Guide MJ p. 30-35 : [id, nomEn, page, localisations, armure, enc, encTransporte, expositions (valeur)]. */
const LIVRE_ARMURES_MJ = [
  ['couronne-panoptique-voyant-warp', "Warp Seer's Panopticrown", 30, ['tete'], 2, 0, 2, [2]],
  ['casque-vox-kakophoniste', "Kakophonist's Vox Helm", 30, ['tete'], 4, 2, 3, [1, 2]],
  ['raiment-starmist', 'Starmist Raiment', 33, ['toutes'], 3, 1, 2, [1]],
  ['bouclier-bastion', 'Bastion Shield', 35, [], null, 0, null, [1]]
];

/** Relevé du tableau des augmétiques p. 94 (27 entrées) + data-tethers p. 94 (4 entrées, section p. 97) :
 * [id, nomEn, type, initiation, cout, disponibilite]. */
const LIVRE_AUGMETIQUES = [
  ['oeil-d-achille', 'Achillan Eye', 'implant', false, 10000, 'Exotique'],
  ['coeur-antigrav', 'Antigrav Core', 'implant', false, 20000, 'Exotique'],
  ['implant-autosanguin', 'Autosanguine Implant', 'implant', false, 10000, 'Exotique'],
  ['cortex-binaire', 'Binary Cortex', 'implant', false, 15000, 'Exotique'],
  ['circuits-craniens', 'Cranial Circuitry (Initiation)', 'implant', true, 1000, 'Rare'],
  ['manteau-cybernetique', 'Cyber Mantle (Initiation)', 'implant', true, 2000, 'Rare'],
  ['matrice-electoo', 'Electoo Matrix', 'implant', false, 3000, 'Rare'],
  ['electoos', 'Electoos (Initiation)', 'implant', true, 200, 'Rare'],
  ['greffes-electro', 'Electro-Grafts (Initiation)', 'implant', true, 250, 'Rare'],
  ['oeil-de-serberys', 'Eye of Serberys', 'implant', false, 10000, 'Exotique'],
  ['echappement-d-encens', 'Incense Exhaust', 'implant', false, 1000, 'Rare'],
  ['grille-d-injection', 'Injector Rig', 'implant', false, 1500, 'Exotique'],
  ['ruche-de-mechadendrites', 'Mechadendrite Hive', 'implant', false, 3000, 'Très rare'],
  ['stabilisateurs-de-mechadendrites', 'Mechadendrite Stabilisers', 'implant', false, 4000, 'Très rare'],
  ['generateur-neurostatique-augmetique', 'Neurostatic Generator*', 'implant', false, 2500, 'Exotique'],
  ['bobines-potentia', 'Potentia Coils (Initiation)', 'implant', true, 1000, 'Rare'],
  ['serres-de-pteraxii', 'Pteraxii Talons*', 'implant', false, 2000, 'Très rare'],
  ['pack-ailes-pteraxii-augmetique', 'Pteraxii Wing-pack*', 'implant', false, 4000, 'Exotique'],
  ['rite-de-la-pure-pensee', 'Rite of Pure Thought', 'implant', false, 12000, 'Exotique'],
  ['canister-du-sanctus', 'Sanctus Canister', 'implant', false, 12000, 'Exotique'],
  ['implant-de-lames-de-secutor', 'Secutor-Class Blade Implant', 'implant', false, 5000, 'Exotique'],
  ['servo-bras-augmetique', 'Servo Arm*', 'implant', false, 4000, 'Très rare'],
  ['jambes-de-pattern-sicarien', 'Sicarian Pattern Legs', 'implant', false, 4000, 'Exotique'],
  ['coeur-radium-de-vanguard', 'Vanguard Radium Core', 'implant', false, 6000, 'Exotique'],
  ['unite-de-deflagration-voltagheist', 'Voltagheist Blast Unit', 'implant', false, 7000, 'Exotique'],
  ['champ-voltagheist', 'Voltagheist Field', 'implant', false, 5000, 'Exotique'],
  ['bras-arme', 'Weapon Arm', 'implant', false, 2000, 'Très rare'],
  ['lien-de-sphere-de-bataille', 'Battle-sphere Uplink', 'data-tether', false, 6000, 'Exotique'],
  ['lien-de-donnees', 'Data-tether', 'data-tether', false, 3000, 'Rare'],
  ['datapointe', 'Dataspike', 'data-tether', false, 5000, 'Exotique'],
  ['lien-de-donnees-noospherique', 'Noospheric data-tether', 'data-tether', false, 5000, 'Exotique']
];

/** Relevé de l'équipement supplémentaire p. 86 : [id, nomEn, cout, disponibilite, encombrement, encombrementTransporte]. */
const LIVRE_EQUIPEMENTS = [
  ['encensoir', 'Censer', 150, 'Commune', 1, null],
  ['galette-doctrinale', 'Doctrina Wafer', 4000, 'Exotique', 0, null],
  ['crane-gardien', 'Guardian Skull', 5000, 'Rare', 0, 1],
  ['crane-infoslave', 'Infoslave Skull', 5000, 'Rare', 0, 1],
  ['omnispex', 'Omnispex', 2000, 'Très rare', 1, null],
  ['opus-machina', 'Opus Machina', 300, 'Très rare', 0, null],
  ['pack-ailes-pteraxii', 'Pteraxii Wing-pack', 2500, 'Exotique', 2, 3],
  ['harnais-servo', 'Servo Harness', 5000, 'Rare', 2, 3]
];

/** Armes de servo-crânes p. 87 : [id, nomEn, cout, traits]. */
const LIVRE_ARMES_SKULL = [
  ['scalpel-mono-lame', 'Mono-Blade Scalpel', 400, [['penetrating', 2]]],
  ['aiguille-silencieuse', 'Silent Needle', 600, [['inflict', 'empoisonne']]]
];

/** Outils de harnais servo, tableau p. 89 : [id, nomEn, limbSlots, coutSupplementaire]. */
const LIVRE_OUTILS_SERVO = [
  ['outil-servo-plume-auto', 'Auto-Quill (Servo Harness Tool)', 1, 1150],
  ['outil-servo-outil-combine', 'Combi-Tool (Servo Harness Tool)', 1, 1300],
  ['outil-servo-lance-grapin', 'Grapnel Launcher (Servo Harness Tool)', 1, 1550],
  ['outil-servo-lascutter', 'Lascutter (Servo Harness Tool)', 1, 1170],
  ['outil-servo-haut-parleur', 'Laud Hailer (Servo Harness Tool)', 1, 1100],
  ['outil-servo-passe-partout', 'Multikey (Servo Harness Tool)', 1, 1200],
  ['outil-servo-pict-enregistreur', 'Pict Recorder (Servo Harness Tool)', 1, 1200],
  ['outil-servo-brouilleur', 'Signal Jammer (Servo Harness Tool)', 1, 1250],
  ['outil-servo-mechadendrite', 'Mechadendrite (Any)', 1, 1000],
  ['outil-servo-arme-supplementaire', 'Additional Weapon (Servo Harness Tool)', 1, null],
  ['outil-servo-quadrupede', 'Quadruped (Servo Harness Tool)', 2, 1000],
  ['outil-servo-propulseurs', 'Manoeuvring Thrusters (Servo Harness Tool)', 1, 1000],
  ['outil-servo-bras-servo', 'Servo-Arm (Servo Harness Tool)', 2, 1000]
];

/** Modifications d'armes/armures, tableau p. 90 : [id, nomEn, cout, disponibilite]. */
const LIVRE_MODS = [
  ['plaquage-adamantin', 'Adamantine Plating', 1000, 'Rare'],
  ['generateur-neurostatique', 'Neurostatic Generator', 2500, 'Exotique'],
  ['rayage-helicoidal-de-phase', 'Phase Helix Rifling', 500, 'Très rare'],
  ['optiques-de-poursuite-rapide', 'Rapid Tracking Optics', 1000, 'Rare'],
  ['ventilation-thermique', 'Vent Shielding', 300, 'Rare']
];

/** Artefacts MJ p. 29-36 (ordre du module : les 4 protections d'abord, puis les autres) : [id, nomEn, categorie, page, expositions (valeurs)]. */
const LIVRE_ARTEFACTS = [
  ['couronne-panoptique-voyant-warp', "Warp Seer's Panopticrown", 'protection', 30, [2]],
  ['casque-vox-kakophoniste', "Kakophonist's Vox Helm", 'protection', 30, [1, 2]],
  ['raiment-starmist', 'Starmist Raiment', 'protection', 33, [1]],
  ['bouclier-bastion', 'Bastion Shield', 'protection', 35, [1]],
  ['tendons-du-creuset-du-warp', 'Warp-Crucible Tendrils', 'augmetique', 30, [2]],
  ['aile-de-faolchu', "Faolchú's Wing", 'objet', 33, [1]],
  ['manteau-des-anciens', 'Mantle of Elders', 'augmetique', 34, [2]],
  ['unite-de-projection-d-images-solides', 'Solid-Image Projection Unit', 'objet', 36, [1]],
  ['projecteur-thermoneutronique', 'Thermoneutronic Projector', 'modification', 36, [2]]
];

const TOUTES = [...ARMURES_MECHANICUS, ...AUGMETIQUES_MECHANICUS, ...EQUIPEMENTS_ET_MODS_MECHANICUS, ...ARTEFACTS_MECHANICUS_MJ];
const pageDe = source => Number(source.match(/p\. (\d+)$/)[1]);

test('exhaustivité p. 84 : les 7 armures du tableau joueur, de Amulet of Warding à Skitarii War Plate', () => {
  const pl = ARMURES_MECHANICUS.filter(a => a.origine === 'joueur');
  assert.equal(pl.length, 7, '7 armures relevées dans le tableau p. 84');
  assert.deepEqual(pl.map(a => a.id), LIVRE_ARMURES_PL.map(a => a[0]));
  for (const a of pl) assert.equal(a.source, 'Guide Mechanicus p. 84', `${a.id} : source p. 84`);
});

test('chaque armure joueur correspond au relevé ligne par ligne du tableau p. 84 (raw)', () => {
  const parId = new Map(ARMURES_MECHANICUS.map(a => [a.id, a]));
  for (const [id, nomEn, localisations, armure, bouclierRating, enc, encT, traits, cout, disponibilite] of LIVRE_ARMURES_PL) {
    const a = parId.get(id);
    assert.ok(a, `armure absente du catalogue : ${id} (${nomEn}, p. 84)`);
    assert.equal(a.nomEn, nomEn, `${id} : nomEn`);
    assert.deepEqual(a.localisations, localisations, `${id} : localisations`);
    assert.equal(a.armure, armure, `${id} : armure`);
    assert.equal(a.bouclierRating, bouclierRating, `${id} : bouclierRating (Shield (3) de l'Amulette)`);
    assert.equal(a.encombrement, enc, `${id} : encombrement porté`);
    assert.equal(a.encombrementTransporte, encT, `${id} : encombrement transporté (entre parenthèses)`);
    assert.deepEqual(a.traits, traits.map(([tid, v]) => (v === undefined ? { id: tid } : { id: tid, valeur: v })), `${id} : traits`);
    assert.equal(a.cout, cout, `${id} : cout`);
    assert.equal(a.disponibilite, disponibilite, `${id} : disponibilite`);
    assert.equal(a.secretsDeMars, true, `${id} : trait Secrets de Mars (note p. 84, trait p. 72)`);
  }
});

test('pièces protectrices MJ p. 30-35 présentes dans ARMURES_MECHANICUS, mêmes objets que ARTEFACTS_MECHANICUS_MJ', () => {
  const mj = ARMURES_MECHANICUS.filter(a => a.origine === 'mj');
  assert.equal(mj.length, 4, '4 pièces protectrices MJ (p. 30, 30, 33, 35)');
  assert.deepEqual(mj.map(a => a.id), LIVRE_ARMURES_MJ.map(a => a[0]));
  const artefactsParId = new Map(ARTEFACTS_MECHANICUS_MJ.map(a => [a.id, a]));
  for (const [id, nomEn, page, localisations, armure, enc, encT, expositions] of LIVRE_ARMURES_MJ) {
    const a = mj.find(x => x.id === id);
    assert.equal(a.nomEn, nomEn, `${id} : nomEn`);
    assert.equal(a.source, `Guide MJ Mechanicus p. ${page}`, `${id} : source`);
    assert.deepEqual(a.localisations, localisations, `${id} : localisations`);
    assert.equal(a.armure, armure, `${id} : armure`);
    assert.equal(a.encombrement, enc, `${id} : encombrement`);
    assert.equal(a.encombrementTransporte, encT, `${id} : encombrement transporté`);
    assert.deepEqual(a.expositionCorruption.map(e => e.valeur), expositions, `${id} : expositions de Corruption`);
    assert.ok(artefactsParId.get(id) === a, `${id} : même objet partagé avec ARTEFACTS_MECHANICUS_MJ (pas de doublon)`);
  }
  const bastion = mj.find(a => a.id === 'bouclier-bastion');
  assert.deepEqual(bastion.champDeForce, { protection: '1d10', overload: 10 }, 'Bastion Shield : champ de force 1d10, surcharge 10, enc 0 (p. 35 MJ)');
  assert.equal(bastion.encombrement, 0, 'Bastion Shield : encombrement 0 (p. 35 MJ)');
});

test('exhaustivité p. 94 : les 27 augmétiques du tableau + les 4 data-tethers, coûts et disponibilités exacts', () => {
  assert.equal(AUGMETIQUES_MECHANICUS.length, 31, '27 augmétiques + 4 data-tethers (tableau p. 94)');
  assert.deepEqual(AUGMETIQUES_MECHANICUS.map(a => a.id), LIVRE_AUGMETIQUES.map(a => a[0]));
  for (const [id, nomEn, type, initiation, cout, disponibilite] of LIVRE_AUGMETIQUES) {
    const a = AUGMETIQUES_MECHANICUS.find(x => x.id === id);
    assert.ok(a, `augmétique absente : ${id} (${nomEn})`);
    assert.equal(a.nomEn, nomEn, `${id} : nomEn`);
    assert.equal(a.type, type, `${id} : type`);
    assert.equal(a.initiation === true, initiation, `${id} : initiation (p. 94-95 ; champ absent = non initiation)`);
    assert.equal(a.cout, cout, `${id} : cout (solars)`);
    assert.equal(a.disponibilite, disponibilite, `${id} : disponibilite`);
    assert.equal(a.secretsDeMars, true, `${id} : Secrets de Mars (p. 72)`);
  }
  assert.equal(AUGMETIQUES_MECHANICUS.filter(a => a.initiation).length, 5, '5 augmétiques d\'initiation (p. 94-95)');
  assert.equal(AUGMETIQUES_MECHANICUS.filter(a => a.type === 'data-tether').length, 4, '4 data-tethers (p. 94, section p. 97)');
});

test('Noospheric data-tether p. 97 : présent, 5 000 solars Exotique, accès à la noosphère', () => {
  const ndt = AUGMETIQUES_MECHANICUS.find(a => a.id === 'lien-de-donnees-noospherique');
  assert.ok(ndt, 'Noospheric data-tether présent');
  assert.equal(ndt.nomEn, 'Noospheric data-tether');
  assert.equal(ndt.cout, 5000, 'coût du tableau p. 94');
  assert.equal(ndt.disponibilite, 'Exotique');
  assert.equal(pageDe(ndt.source), 97, 'fiche de la section Data-tethers p. 97');
  assert.match(ndt.resume, /noosph/i, 'accès à la noosphère (p. 97-98)');
  const eos = AUGMETIQUES_MECHANICUS.find(a => a.id === 'oeil-de-serberys');
  assert.ok(eos, 'Eye of Serberys présent (p. 98)');
  assert.equal(eos.cout, 10000);
  assert.equal(eos.disponibilite, 'Exotique');
});

test('exhaustivité p. 86-91 : équipements (tableau p. 86), armes de servo-crânes (p. 87), outils servo (p. 89), modifications (p. 90)', () => {
  const equip = EQUIPEMENTS_ET_MODS_MECHANICUS.filter(e => e.categorie === 'equipement');
  assert.equal(equip.length, 10, '8 équipements du tableau p. 86 + 2 armes de servo-crânes p. 87');
  assert.equal(EQUIPEMENTS_ET_MODS_MECHANICUS.filter(e => e.categorie === 'outil-servo-harnais').length, 13, '13 outils du tableau p. 89');
  assert.equal(EQUIPEMENTS_ET_MODS_MECHANICUS.filter(e => e.categorie === 'modification').length, 5, '5 modifications du tableau p. 90');
  assert.equal(EQUIPEMENTS_ET_MODS_MECHANICUS.length, 28);
  for (const [id, nomEn, cout, disponibilite, enc, encT] of LIVRE_EQUIPEMENTS) {
    const e = equip.find(x => x.id === id);
    assert.ok(e, `équipement absent : ${id} (${nomEn}, p. 86)`);
    assert.equal(e.nomEn, nomEn, `${id} : nomEn`);
    assert.equal(e.cout, cout, `${id} : cout`);
    assert.equal(e.disponibilite, disponibilite, `${id} : disponibilite`);
    assert.equal(e.encombrement, enc, `${id} : encombrement`);
    assert.equal(e.encombrementTransporte, encT, `${id} : encombrement transporté (entre parenthèses)`);
    assert.equal(e.source, 'Guide Mechanicus p. 86', `${id} : source`);
  }
  for (const [id, nomEn, cout, traits] of LIVRE_ARMES_SKULL) {
    const e = equip.find(x => x.id === id);
    assert.ok(e, `arme de servo-crâne absente : ${id} (${nomEn}, p. 87)`);
    assert.equal(e.nomEn, nomEn, `${id} : nomEn`);
    assert.equal(e.cout, cout, `${id} : cout`);
    assert.equal(e.disponibilite, 'Très rare', `${id} : Avail Rare du livre = « Très rare »`);
    assert.equal(e.encombrement, 0, `${id} : Enc 0`);
    assert.equal(e.profilArme.type, 'melee', `${id} : Melee Mundane Weapon`);
    assert.equal(e.profilArme.specialisation, 'Mêlée (Une main)', `${id} : One-handed`);
    assert.equal(e.profilArme.degatsBase, 1, `${id} : DAM 1`);
    assert.equal(e.profilArme.ajouteBF, true, `${id} : DAM 1 + StrB`);
    assert.deepEqual(e.profilArme.traits, traits.map(([tid, v]) => (v === undefined ? { id: tid } : { id: tid, valeur: v })), `${id} : traits`);
    assert.equal(e.source, 'Guide Mechanicus p. 87', `${id} : source`);
  }
  const outils = EQUIPEMENTS_ET_MODS_MECHANICUS.filter(e => e.categorie === 'outil-servo-harnais');
  for (const [id, nomEn, slots, coutSup] of LIVRE_OUTILS_SERVO) {
    const o = outils.find(x => x.id === id);
    assert.ok(o, `outil servo absent : ${id} (${nomEn}, p. 89)`);
    assert.equal(o.nomEn, nomEn, `${id} : nomEn`);
    assert.equal(o.limbSlots, slots, `${id} : Limb Slots`);
    assert.equal(o.coutSupplementaire, coutSup, `${id} : coût de raccordement (+X)`);
    assert.equal(o.source, 'Guide Mechanicus p. 89', `${id} : source`);
  }
  const mods = EQUIPEMENTS_ET_MODS_MECHANICUS.filter(e => e.categorie === 'modification');
  for (const [id, nomEn, cout, disponibilite] of LIVRE_MODS) {
    const m = mods.find(x => x.id === id);
    assert.ok(m, `modification absente : ${id} (${nomEn}, p. 90)`);
    assert.equal(m.nomEn, nomEn, `${id} : nomEn`);
    assert.equal(m.cout, cout, `${id} : cout`);
    assert.equal(m.disponibilite, disponibilite, `${id} : disponibilite`);
    assert.equal(m.source, 'Guide Mechanicus p. 90', `${id} : source`);
    assert.ok(m.compatibilite, `${id} : colonne Used With renseignée`);
  }
  const vent = mods.find(m => m.id === 'ventilation-thermique');
  assert.match(vent.compatibilite, /Arc, Galvanique, Gamma, Eradication, Las, Plasma et Volkite/, 'Vent Shielding : armes energy du tableau p. 90');
  const adamantin = mods.find(m => m.id === 'plaquage-adamantin');
  assert.match(adamantin.compatibilite, /bras et jambes augmétiques/, 'Adamantine Plating : membres bioniques (p. 90)');
});

test('exhaustivité MJ p. 29-36 : les 9 artefacts hérétiques/xenos avec leur exposition à la Corruption', () => {
  assert.equal(ARTEFACTS_MECHANICUS_MJ.length, 9, '9 artefacts relevés p. 30-36');
  assert.deepEqual(ARTEFACTS_MECHANICUS_MJ.map(a => a.id), LIVRE_ARTEFACTS.map(a => a[0]));
  for (const [id, nomEn, categorie, page, expositions] of LIVRE_ARTEFACTS) {
    const a = ARTEFACTS_MECHANICUS_MJ.find(x => x.id === id);
    assert.ok(a, `artefact absent : ${id} (${nomEn}, p. ${page} MJ)`);
    assert.equal(a.nomEn, nomEn, `${id} : nomEn`);
    assert.equal(a.categorie, categorie, `${id} : categorie`);
    assert.equal(a.source, `Guide MJ Mechanicus p. ${page}`, `${id} : source`);
    assert.deepEqual(a.expositionCorruption.map(e => e.valeur), expositions, `${id} : expositions (mineure 1 / moderee 2, p. 29 et 32 MJ)`);
    for (const e of a.expositionCorruption) {
      assert.equal(e.frequence, 'une fois par jour', `${id} : déclenchement quotidien (p. ${page} MJ)`);
      assert.ok(['mineure', 'moderee', 'majeure'].includes(e.niveau), `${id} : niveau (EXPOSITIONS_CORRUPTION de corruption.js : mineure | moderee | majeure)`);
      assert.ok(e.condition, `${id} : condition renseignée`);
    }
  }
  const helm = ARTEFACTS_MECHANICUS_MJ.find(a => a.id === 'casque-vox-kakophoniste');
  assert.equal(helm.expositionCorruption.length, 2, 'Kakophonist\'s Vox Helm : mineure (interagir/utiliser) + moderee (porter), p. 30 MJ');
  assert.deepEqual(helm.profilMecanique.arme, { degatsBase: 8, ajouteBF: false, portee: 'courte', cible: 'toutes les autres créatures à portée Courte (sauf le porteur)', traits: [{ id: 'inflict', valeur: 'assourdi' }, { id: 'penetrating', valeur: 5 }] }, 'profil 8 dégâts, Assourdi, Pénétrant (5), toutes les autres créatures à portée Courte sauf le porteur (p. 30 MJ)');
  assert.match(helm.profilMecanique.zoneMoyenne, /Discipline \(Peur\) Difficile \(-10\) ou état Effrayé/, 'toutes les créatures à portée Moyenne : Discipline (Peur) Difficile (-10) ou Effrayé (p. 30 MJ)');
  const thermo = ARTEFACTS_MECHANICUS_MJ.find(a => a.id === 'projecteur-thermoneutronique');
  assert.deepEqual(thermo.profilMecanique.trait, { id: 'rend', valeur: 3 }, 'Thermoneutronic Projector : Déchirant (3) sur arme à Flamme (p. 36 MJ)');
});

test('unicité des id et des noms anglais (les 4 protections MJ partagées comptent une seule fois)', () => {
  const vus = new Map();
  for (const e of TOUTES) {
    if (vus.has(e.id)) assert.ok(vus.get(e.id) === e, `${e.id} : doublon d'id sur des objets différents`);
    else vus.set(e.id, e);
  }
  assert.equal(vus.size, 75, '75 entrées distinctes (79 lignes, les 4 protections MJ étant partagées)');
  const nomsEn = TOUTES.map(e => e.nomEn);
  assert.equal(new Set(nomsEn).size, 75, 'nomEn en double');
  for (const id of vus.keys()) assert.match(id, /^[a-z0-9-]+$/, `slug sans accents attendu : ${id}`);
});

test('source renseignée partout, dans les plages du brief (joueur p. 84-101, MJ p. 29-36)', () => {
  for (const e of TOUTES) {
    assert.match(e.source, /^Guide (MJ )?Mechanicus p\. \d+$/, `${e.id} : source`);
    const p = pageDe(e.source);
    if (e.source.startsWith('Guide MJ')) assert.ok(p >= 29 && p <= 36, `${e.id} : page MJ dans p. 29-36`);
    else assert.ok(p >= 84 && p <= 101, `${e.id} : page joueur dans p. 84-101`);
    assert.equal(typeof e.resume, 'string', `${e.id} : resume`);
    assert.ok(e.resume.length >= 20, `${e.id} : resume trop court`);
    assert.equal(typeof e.nom, 'string', `${e.id} : nom`);
    assert.ok(e.nom.length > 0, `${e.id} : nom vide`);
  }
});

test('schéma typé des entrées et données gelées', () => {
  const LOCALISATIONS_VALIDES = ['tete', 'bras', 'corps', 'jambe', 'toutes'];
  const DISPONIBILITES_VALIDES = ['Commune', 'Rare', 'Très rare', 'Exotique'];
  for (const a of ARMURES_MECHANICUS) {
    assert.ok(Array.isArray(a.localisations), `${a.id} : localisations`);
    for (const l of a.localisations) assert.ok(LOCALISATIONS_VALIDES.includes(l), `${a.id} : localisation inconnue ${l}`);
    assert.ok(a.armure === null || (Number.isInteger(a.armure) && a.armure >= 0), `${a.id} : armure`);
    assert.ok(a.bouclierRating === null || (Number.isInteger(a.bouclierRating) && a.bouclierRating >= 1), `${a.id} : bouclierRating`);
    assert.ok(Number.isInteger(a.encombrement) && a.encombrement >= 0, `${a.id} : encombrement`);
    assert.ok(a.encombrementTransporte === null || Number.isInteger(a.encombrementTransporte), `${a.id} : encombrementTransporte`);
    assert.ok(Array.isArray(a.traits), `${a.id} : traits`);
    if ('cout' in a) assert.ok(Number.isInteger(a.cout) && a.cout >= 0, `${a.id} : cout`);
    if ('disponibilite' in a) assert.ok(DISPONIBILITES_VALIDES.includes(a.disponibilite), `${a.id} : disponibilite`);
    if ('expositionCorruption' in a) assert.ok(Array.isArray(a.expositionCorruption) && a.expositionCorruption.length > 0, `${a.id} : expositionCorruption`);
  }
  for (const a of AUGMETIQUES_MECHANICUS) {
    assert.ok(a.type === 'implant' || a.type === 'data-tether', `${a.id} : type`);
    assert.ok(Number.isInteger(a.cout) && a.cout >= 0, `${a.id} : cout`);
    assert.ok(DISPONIBILITES_VALIDES.includes(a.disponibilite), `${a.id} : disponibilite`);
  }
  for (const e of EQUIPEMENTS_ET_MODS_MECHANICUS) {
    assert.ok(['equipement', 'outil-servo-harnais', 'modification'].includes(e.categorie), `${e.id} : categorie`);
    if (e.categorie === 'outil-servo-harnais') {
      assert.ok(Number.isInteger(e.limbSlots) && e.limbSlots >= 1, `${e.id} : limbSlots`);
      assert.ok(e.coutSupplementaire === null || (Number.isInteger(e.coutSupplementaire) && e.coutSupplementaire > 0), `${e.id} : coutSupplementaire`);
    }
    if (e.categorie === 'modification') assert.ok(DISPONIBILITES_VALIDES.includes(e.disponibilite), `${e.id} : disponibilite`);
  }
  for (const [nom, catalogue] of [['ARMURES_MECHANICUS', ARMURES_MECHANICUS], ['AUGMETIQUES_MECHANICUS', AUGMETIQUES_MECHANICUS], ['EQUIPEMENTS_ET_MODS_MECHANICUS', EQUIPEMENTS_ET_MODS_MECHANICUS], ['ARTEFACTS_MECHANICUS_MJ', ARTEFACTS_MECHANICUS_MJ]]) {
    assert.ok(Object.isFrozen(catalogue), `${nom} doit être gelé`);
    for (const e of catalogue) assert.ok(Object.isFrozen(e), `${nom} : entrée gelée ${e.id}`);
  }
});

test('module pur : 0 import, pas d\'export default', () => {
  const src = readFileSync(join(racine, 'imperium/donnees/protections-mechanicus.js'), 'utf8');
  assert.ok(!/^\s*import\s/m.test(src), 'aucun import autorisé dans ce module de données');
  assert.ok(!/^\s*export\s+default/m.test(src), 'pas d\'export default attendu');
});

test('resumes en paraphrase française courte, sans recopier le texte anglais du livre', () => {
  const extraitsInterdits = [/\bthe\b/i, /\band\b/i, /\byou\b/i, /\byour\b/i, /\bwithin\b/i, /\buntil\b/i, /\bdamage\b/i, /\bavailability\b/i, /\bweapon\b/i, /\btarget\b/i, /\battack\b/i, /\brange\b/i, /\bshield\b/i, /\bfield\b/i];
  for (const e of TOUTES) {
    for (const champ of [e.nom, e.resume]) {
      for (const motif of extraitsInterdits) {
        assert.ok(!motif.test(champ), `${e.id} : reprise probable du texte anglais (${motif}) dans : ${champ}`);
      }
      assert.ok(champ.length <= 400, `${e.id} : texte trop long`);
    }
  }
});

test('fix revue : règles de l’Autosanguine Implant sur implant-autosanguin, pas sur Œil d’Achille (p. 96)', () => {
  const oeil = AUGMETIQUES_MECHANICUS.find(a => a.id === 'oeil-d-achille');
  assert.doesNotMatch(oeil.resume, /Hémorragique|contamination|1 Blessure par jour/i, 'plus aucun effet sanguin sur l’œil d’Achille (colonne de gauche p. 96)');
  assert.match(oeil.resume, /peut relancer les jets de sévérité d'un critique/, 'relance facultative des jets de sévérité d’un critique (p. 96)');
  const auto = AUGMETIQUES_MECHANICUS.find(a => a.id === 'implant-autosanguin');
  assert.match(auto.resume, /récupère de l'état Hémorragique un round après l'avoir subi/, 'guérit d’Hémorragique 1 round après l’avoir subi (p. 96, haut de colonne)');
  assert.match(auto.resume, /Avantage aux tests d'Endurance contre les contaminations du sang/, 'Avantage Endurance contre les contaminations du sang (poisons injectés, armes infectieuses) (p. 96)');
  assert.match(auto.resume, /1 Blessure par jour/, 'récupère 1 Blessure/jour tant qu’actif (p. 96)');
});

test('fix revue : Cortex binaire — Aide restreint aux Progression, 4 blessures critiques précises chacune destructrice (p. 96-97)', () => {
  const c = AUGMETIQUES_MECHANICUS.find(a => a.id === 'cortex-binaire');
  assert.match(c.resume, /au moins 1 Progression/, 'action Aide seulement sur les tests de compétences d’Intelligence où le second cerveau avait au moins 1 Progression (p. 96)');
  assert.match(c.resume, /25 %/, 'critique à la tête : 25 % de toucher le cortex (p. 96)');
  for (const b of ['coup étourdissant', 'lacération', 'commotion cérébrale', 'crâne fracturé']) assert.match(c.resume, new RegExp(b), `blessure critique précise : ${b} (p. 96)`);
  assert.match(c.resume, /chacune le détruisant aussitôt/, 'chacune de ces 4 blessures le détruit immédiatement (p. 96)');
  assert.doesNotMatch(c.resume, /4 blessures crâniennes/, 'erreur « détruit par 4 blessures crâniennes » retirée');
});

test('fix revue : Bras-arme — test d’Endurance quand l’arme est branchée sur la bobine potentia et sa source affectée (p. 101)', () => {
  const b = AUGMETIQUES_MECHANICUS.find(a => a.id === 'bras-arme');
  assert.match(b.resume, /branchée sur la bobine potentia/i, 'condition : arme branchée sur la bobine potentia (p. 101)');
  assert.match(b.resume, /source est affectée \(vidée ou à recharger\)/, 'quand sa source est vidée ou à recharger (p. 101)');
  assert.match(b.resume, /Endurance Accessible \(\+20\)/, 'test d’Endurance Accessible (+20) (p. 101)');
  assert.match(b.resume, /Exténué \(mineur\)/, 'sinon état Exténué (mineur) (p. 101)');
  assert.match(b.resume, /pas d'arme à deux mains hors du bras-arme/i, 'pas d’arme à deux mains en dehors du bras-arme (p. 101)');
  assert.match(b.resume, /encombrement et trait Lourd \(Heavy\) de l'arme montée/, 'encombrement et Heavy de l’arme montée toujours pris en compte (p. 101)');
});

test('fix revue : Crâne gardien — les 3 variantes gun-skull, dissector-skull et injector-skull (p. 86-87)', () => {
  const c = EQUIPEMENTS_ET_MODS_MECHANICUS.find(e => e.id === 'crane-gardien');
  assert.deepEqual(c.variantes.map(v => v.id), ['gun-skull', 'dissector-skull', 'injector-skull'], '3 variantes (p. 86-87)');
  const inj = c.variantes.find(v => v.id === 'injector-skull');
  assert.match(inj.effet, /compétence du commandant/, 'injector-skull utilise la compétence du commandant pour se faufiler (p. 87)');
  assert.match(inj.effet, /aiguille silencieuse/, 'injector-skull attaque avec l’aiguille silencieuse (p. 87)');
  assert.match(inj.effet, /charge chimique interchangeable/i, 'charge chimique interchangeable (p. 87)');
});

test('fix revue : Casque vox kakophoniste — zone Courte « toutes les autres créatures sauf le porteur », Peur à Moyenne (p. 30 MJ)', () => {
  const h = ARTEFACTS_MECHANICUS_MJ.find(a => a.id === 'casque-vox-kakophoniste');
  assert.match(h.profilMecanique.arme.cible, /toutes les autres créatures à portée Courte \(sauf le porteur\)/, 'dégâts soniques à toutes les autres créatures à portée Courte, sauf le porteur (p. 30 MJ)');
  assert.match(h.profilMecanique.zoneMoyenne, /toutes les créatures à portée Moyenne/, 'test de Discipline (Peur) pour toutes les créatures à portée Moyenne (p. 30 MJ)');
  assert.match(h.resume, /sauf le porteur/, '« sauf le porteur » repris dans le résumé (p. 30 MJ)');
});

test('fix revue : artefacts xenos — Corruption réservée aux Tech-Priests/Tech-Adepts ; niveau « moderee » (p. 32 MJ, corruption.js)', () => {
  const XENOS = ['raiment-starmist', 'bouclier-bastion', 'aile-de-faolchu', 'manteau-des-anciens', 'unite-de-projection-d-images-solides', 'projecteur-thermoneutronique'];
  const CHAOS = ['couronne-panoptique-voyant-warp', 'casque-vox-kakophoniste', 'tendons-du-creuset-du-warp'];
  for (const id of XENOS) {
    const a = ARTEFACTS_MECHANICUS_MJ.find(x => x.id === id);
    for (const e of a.expositionCorruption) assert.match(e.condition, /Tech-Priests et Tech-Adepts uniquement/, `${id} : exposition xenos réservée aux Tech-Priests et Tech-Adepts (p. 32-36 MJ)`);
    assert.match(a.resume, /Tech-Priests et Tech-Adepts/, `${id} : le résumé mentionne la cible xenos`);
  }
  for (const id of CHAOS) {
    const a = ARTEFACTS_MECHANICUS_MJ.find(x => x.id === id);
    for (const e of a.expositionCorruption) assert.doesNotMatch(e.condition, /Tech-Priests et Tech-Adepts uniquement/, `${id} : artefact du Chaos p. 30, tous personnages`);
  }
  const expos2 = ARTEFACTS_MECHANICUS_MJ.flatMap(a => a.expositionCorruption.filter(e => e.valeur === 2));
  assert.equal(expos2.length, 5, '5 expositions de valeur 2 (moderee)');
  for (const e of expos2) assert.equal(e.niveau, 'moderee', 'niveau « moderee » conforme à EXPOSITIONS_CORRUPTION (corruption.js)');
});

test('fix revue : Grille d’injection — effets mécaniques des 4 chems renseignés, plus de renvoi au livre (p. 98-99)', () => {
  const g = AUGMETIQUES_MECHANICUS.find(a => a.id === 'grille-d-injection');
  assert.deepEqual(g.chems.map(c => c.id), ['FZ-392', 'SL-203', 'SM-163', 'DT-474'], 'les 4 chems (p. 99)');
  const fz = g.chems.find(c => c.id === 'FZ-392');
  assert.match(fz.effets, /\+1 BF/, 'FZ-392 : +1 BF (p. 99)');
  assert.match(fz.effets, /Effrayé/, 'FZ-392 : immunisé Effrayé (p. 99)');
  assert.equal(fz.duree, '1d10 rounds', 'FZ-392 : 1d10 rounds (p. 99)');
  const sl = g.chems.find(c => c.id === 'SL-203');
  assert.match(sl.effets, /\+1 BAg et \+1 BPer/, 'SL-203 : +1 BAg et +1 BPer (p. 99)');
  assert.match(sl.effets, /vitesse rapide/, 'SL-203 : vitesse rapide (p. 99)');
  assert.equal(sl.duree, '1d10 rounds', 'SL-203 : 1d10 rounds (p. 99)');
  const sm = g.chems.find(c => c.id === 'SM-163');
  assert.match(sm.effets, /blessures critiques et des Blessures/, 'SM-163 : ignore blessures critiques et Blessures (p. 99)');
  assert.equal(sm.duree, '1d10 + BE rounds', 'SM-163 : 1d10 + BE rounds (p. 99)');
  const dt = g.chems.find(c => c.id === 'DT-474');
  assert.match(dt.effets, /retire l'état Empoisonné/, 'DT-474 : retire Empoisonné, y compris du double chem (p. 99)');
  assert.match(dt.effets, /Endurance \(Poison\) Intermédiaire \(\+0\)/, 'DT-474 : test d’Endurance (Poison) Intermédiaire (+0) (p. 99)');
  assert.match(dt.effets, /Sonné 1d10 minutes/, 'DT-474 : ou Sonné 1d10 minutes (p. 99)');
  assert.match(g.resume, /deux chems actifs = Empoisonné \(mineur\) jusqu'à la fin des deux/, 'double chem = Empoisonné (mineur) jusqu’à la fin des deux chems (p. 99)');
});

test('fix revue : vocabulaire conforme à regles.js dans tous les resumes (DR, difficultés, Endurance, états, maladresse, pas d’anglicismes)', () => {
  const interdits = [/\bSR\b/, /Fortitude/, /Constitution/, /apeur/, /saignant/, /désastre/, /difficile \(\+0\)/, /routine \(\+20\)/, /Esquive \(Reflexes\)/, /Discipline \(Calme\)/, /\bDozens\b/, /interfacing/, /\btoken\b/, /\bFast\b/, /Holo-suit/, /\bWafer\b/, /\bslots?\b/, /iconicues/, /Reactorurs/, /cesses/];
  for (const e of TOUTES) {
    assert.ok(!interdits.some(m => m.test(e.resume)), `${e.id} : vocabulaire à corriger dans : ${e.resume}`);
    const sansParentheses = e.resume.replace(/\([^)]*\)/g, '');
    for (const mot of [/\bSubtle\b/, /\bDurable\b/, /\bHeavy\b/, /\bOrnamental\b/, /\bPenetrant\b/]) assert.ok(!mot.test(sansParentheses), `${e.id} : trait anglais nu (${mot}) hors parenthèses dans : ${e.resume}`);
  }
});

test('fix revue : gel profond — localisations, traits, t(), expositionCorruption et sous-objets gelés (aligné sur armes-core.js)', () => {
  const walk = (o, path) => {
    assert.ok(Object.isFrozen(o), `${path} doit être gelé`);
    for (const k of Object.keys(o)) if (o[k] !== null && typeof o[k] === 'object') walk(o[k], `${path}.${k}`);
  };
  for (const [nom, catalogue] of [['ARMURES_MECHANICUS', ARMURES_MECHANICUS], ['AUGMETIQUES_MECHANICUS', AUGMETIQUES_MECHANICUS], ['EQUIPEMENTS_ET_MODS_MECHANICUS', EQUIPEMENTS_ET_MODS_MECHANICUS], ['ARTEFACTS_MECHANICUS_MJ', ARTEFACTS_MECHANICUS_MJ]]) walk(catalogue, nom);
});
