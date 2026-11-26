// Imperium Maledictum : catalogue des protections du Core Book (lot I17) — armures et boucliers
// (tableau p. 141), champs de force (tableau p. 142), équipements utiles en combat/jeu (p. 143-151)
// et augmétiques (tableaux p. 152-153). Rien n'est inventé : chaque valeur de contrôle ci-dessous
// a été relevée à la main sur la page citée (page PDF = page imprimée, décalage 0).
import { test } from 'node:test';
import { strict as assert } from 'node:assert';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { ARMURES_CORE, CHAMPS_FORCE_CORE, AUGMETIQUES_CORE, EQUIPEMENTS_CORE } from '../../../imperium/donnees/protections-core.js';

const racine = join(dirname(fileURLToPath(import.meta.url)), '../../..');

/**
 * Relevé du livre pour chaque armure (tableau p. 141) :
 * [id, nomEn, localisations, armure, bouclierRating, traits, cout, disponibilite].
 * traits : [[id] | [id, valeur]] ; « — » du livre (pas de coût/disponibilité lisible) = null.
 * Disponibilité : Common 'Commune', Scarce 'Rare', Rare 'Très rare', Exotic 'Exotique'.
 * Localisations : Head 'tete', Arms 'bras', Body 'corps', Legs 'jambe', All 'toutes',
 * Special (boucliers) = tableau vide.
 */
const LIVRE_ARMURES = [
  ['robes-legieres', 'Robes/Light Leathers', ['bras', 'corps', 'jambe'], 1, null, [['subtle']], 10, 'Commune'],
  ['cuirs-lourds', 'Heavy Leathers', ['bras', 'corps', 'jambe'], 2, null, [['subtle']], 60, 'Commune'],
  ['bodyglove-arme', 'Armoured Bodyglove', ['bras', 'corps', 'jambe'], 2, null, [['heavy', 3]], 1200, 'Très rare'],
  ['greatcoat-arme', 'Armoured Greatcoat', ['bras', 'corps', 'jambe'], 2, null, [], 500, 'Rare'],
  ['plaque-de-recup', 'Scrap-plate', ['corps'], 3, null, [], 300, 'Commune'],
  ['bouclier-de-recup', 'Scrap-shield', [], null, 1, [], 300, 'Commune'],
  ['bouclier-de-combat', 'Combat Shield', [], null, 2, [], 5000, 'Rare'],
  ['bouclier-de-breche', 'Boarding Shield', [], null, 4, [['loud']], 100, 'Très rare'],
  ['gilet-peau-xenos', 'Xenos Hide Vest', ['corps'], 6, null, [], 500, 'Très rare'],
  ['bottes-flak', 'Flak Boots', ['jambe'], 2, null, [], 800, 'Très rare'],
  ['casque-flak', 'Flak Helmet', ['tete'], 2, null, [], 150, 'Exotique'],
  ['gantelets-flak', 'Flak Gauntlets', ['bras'], 2, null, [], null, 'Très rare'],
  ['gilet-flak', 'Flak Vest', ['corps'], 3, null, [], null, 'Très rare'],
  ['veste-flak', 'Flak Jacket', ['bras', 'corps'], 3, null, [['heavy', 4], ['loud']], null, 'Très rare'],
  ['armure-flak-militarum', 'Astra Militarum Flak Armour', ['toutes'], 4, null, [['loud']], 1000, 'Exotique'],
  ['bottes-mesh', 'Mesh Boots', ['jambe'], 3, null, [], 600, null],
  ['capuchon-mesh', 'Mesh Cowl', ['tete'], 3, null, [], 800, null],
  ['gantelets-mesh', 'Mesh Gauntlets', ['bras'], 3, null, [], 600, null],
  ['gilet-mesh', 'Mesh Vest', ['corps'], 4, null, [], 500, null],
  ['mesh-xenos', 'Xenos Mesh', ['bras', 'corps', 'jambe'], 4, null, [], 5000, null],
  ['casque-carapace', 'Carapace Helm', ['tete'], 5, null, [], 400, null],
  ['gantelets-carapace', 'Carapace Gauntlets', ['bras'], 5, null, [], 300, null],
  ['jambieres-carapace', 'Carapace Greaves', ['jambe'], 5, null, [], 300, null],
  ['cuirasse-carapace', 'Carapace Chestplate', ['corps'], 6, null, [], 800, null],
  ['carapace-enforcer', 'Enforcer Carapace', ['toutes'], 5, null, [], 1800, null],
  ['carapace-tempestus', 'Tempestus Carapace', ['toutes'], 6, null, [], 4000, null],
  ['armure-de-puissance-legere', 'Light Power Armour', ['toutes'], 8, null, [], 500000, null],
  ['armure-de-puissance', 'Power Armour', ['toutes'], 10, null, [], 1000000, null]
];

/** Relevé du tableau des champs de force p. 142 : [id, nomEn, protection, overload, cout, disponibilite]. */
const LIVRE_CHAMPS = [
  ['champ-refracteur', 'Refractor Field', '1d10', 10, 1000, 'Exotique'],
  ['champ-de-conversion', 'Conversion Field', '2d10', 20, 6000, 'Exotique']
];

/** Relevé des augmétiques p. 152-153 : [id, nomEn, type, page]. */
const LIVRE_AUGMETIQUES = [
  ['bras-augmetique', 'Augmetic Arm', 'remplacement', 152],
  ['coeur-augmetique', 'Augmetic Heart', 'remplacement', 152],
  ['jambe-augmetique', 'Augmetic Leg', 'remplacement', 152],
  ['systeme-respiratoire-augmetique', 'Augmetic Respiratory System', 'remplacement', 152],
  ['organes-sensoriels-augmetiques', 'Augmetic Sensory Organs', 'remplacement', 152],
  ['chenilles-augmetiques', 'Augmetic Tracks/Wheels', 'remplacement', 152],
  ['champ-augure', 'Augur Array', 'implant', 153],
  ['mechadendrite-balistique', 'Ballistic Mechadendrite', 'implant', 153],
  ['interface-biomecanique', 'Biomechanical Interface', 'implant', 153],
  ['amelioration-logi-calcul', 'Calculus Logi Upgrade', 'implant', 153],
  ['mechadendrite-manipulatrice', 'Manipulator Mechadendrite', 'implant', 153],
  ['mechadendrite-medicale', 'Medicae Mechadendrite', 'implant', 153],
  ['mechadendrite-optique', 'Optical Mechadendrite', 'implant', 153],
  ['mechadendrite-utilitaire', 'Utility Mechadendrite', 'implant', 153],
  ['implant-vocal', 'Vocal Implant', 'implant', 153]
];

/** Relevé des équipements p. 143-151 : [id, nomEn, page]. */
const LIVRE_EQUIPEMENTS = [
  ['sac-a-dos-sangle', 'Backpack/Slings', 143],
  ['cape-cameleoline', 'Cameleoline Cloak', 143],
  ['collier-explosif', 'Explosive Collar', 143],
  ['bouchons-filtrants', 'Filtration Plugs', 143],
  ['photo-viseurs', 'Photo-Visors/Contacts', 143],
  ['recycleur', 'Rebreather', 143],
  ['masque-a-gaz', 'Respirator/Gas Mask', 143],
  ['kit-de-survie', 'Survival Gear', 143],
  ['synskin', 'Synskin', 143],
  ['combinaison-vide', 'Void Suit', 143],
  ['detonateur', 'Remote Detonator', 144],
  ['auspex', 'Auspex/Scanner', 145],
  ['plume-auto', 'Auto-Quill', 145],
  ['trousse-de-chirurgien', "Chirurgeon's Kit", 145],
  ['chrono', 'Chrono', 146],
  ['harnais-d-escalade', 'Climbing Harness', 146],
  ['outil-combine', 'Combi-Tool', 146],
  ['sangsue-comm', 'Comm Leech', 146],
  ['tablette', 'Dataslate', 146],
  ['diagnostor', 'Diagnostor', 146],
  ['kit-de-deguisement', 'Disguise Kit', 147],
  ['tarot-de-l-empereur', "Emperor's Tarot", 147],
  ['instruments-de-divination', 'Instruments of Divination', 147],
  ['outil-de-tranchee', 'Entrenching Tool', 148],
  ['kit-d-excruciation', 'Excruciator Kit', 148],
  ['globe-lumineux', 'Glow-Globe/Stablight', 148],
  ['lance-grapin', 'Grapnel Launcher', 148],
  ['parachute-gravitique', 'Grav Chute', 148],
  ['icone-sainte', 'Holy Icon', 148],
  ['lascutter', 'Lascutter', 148],
  ['haut-parleur', 'Laud Hailer', 148],
  ['bottes-magnetiques', 'Mag Boots', 148],
  ['longue-vue', 'Magnoculars', 149],
  ['menottes', 'Manacles', 149],
  ['perle-vox', 'Micro-Bead/Vox Bead', 149],
  ['servo-crane-monotache', 'Monotask Servo-Skull', 149],
  ['multicompasse', 'Multicompass', 149],
  ['passe-partout', 'Multikey', 150],
  ['pict-enregistreur', 'Pict Recorder', 150],
  ['focus-psy', 'Psy Focus', 150],
  ['alarme-screamer', 'Screamer', 150],
  ['huiles-sacrees', 'Sacred Unguents', 150],
  ['brouilleur', 'Signal Jammer', 150],
  ['stummer', 'Stummer', 150],
  ['vox-emetteur', 'Vox-Caster', 151],
  ['kit-d-ecriture', 'Writing Kit', 151],
  ['inhalateur', 'Inhaler/Injector', 151],
  ['jeu-de-regicide', 'Regicide Set', 151]
];

const LOCALISATIONS_VALIDES = ['tete', 'bras', 'corps', 'jambe', 'toutes'];
const TRAITS_CONNUS = ['subtle', 'heavy', 'loud', 'shield', 'defensive', 'durable', 'ornamental'];
const DISPONIBILITES_VALIDES = ['Commune', 'Rare', 'Très rare', 'Exotique'];
const pageDe = source => Number(source.match(/p\. (\d+)$/)[1]);

test('exhaustivité p. 141 : les 28 armures et boucliers du tableau, de Robes/Light Leathers à Power Armour, plus les 3 boucliers', () => {
  assert.equal(ARMURES_CORE.length, 28, '28 entrées relevées dans le tableau p. 141');
  assert.deepEqual(ARMURES_CORE.map(a => a.id), LIVRE_ARMURES.map(a => a[0]));
  const boucliers = ARMURES_CORE.filter(a => a.bouclierRating !== null);
  assert.deepEqual(boucliers.map(b => b.id), ['bouclier-de-recup', 'bouclier-de-combat', 'bouclier-de-breche']);
  assert.deepEqual(boucliers.map(b => b.bouclierRating), [1, 2, 4], 'ratings Shield (1)/(2)/(4) du tableau p. 141');
  for (const b of boucliers) {
    assert.equal(b.armure, null, `${b.id} : colonne Armour « - » du livre`);
    assert.deepEqual(b.localisations, [], `${b.id} : « Special » du livre, non localisé`);
  }
  assert.equal(ARMURES_CORE.filter(a => a.bouclierRating === null).length, 25);
});

test('chaque armure correspond au relevé ligne par ligne du tableau p. 141', () => {
  const parId = new Map(ARMURES_CORE.map(a => [a.id, a]));
  for (const [id, nomEn, localisations, armure, bouclierRating, traits, cout, disponibilite] of LIVRE_ARMURES) {
    const a = parId.get(id);
    assert.ok(a, `armure absente du catalogue : ${id} (${nomEn}, p. 141)`);
    assert.equal(a.nomEn, nomEn, `${id} : nomEn`);
    assert.deepEqual(a.localisations, localisations, `${id} : localisations`);
    assert.equal(a.armure, armure, `${id} : armure`);
    assert.equal(a.bouclierRating, bouclierRating, `${id} : bouclierRating`);
    assert.deepEqual(a.traits, traits.map(([tid, v]) => (v === undefined ? { id: tid } : { id: tid, valeur: v })), `${id} : traits`);
    if (cout === null) assert.ok(!('cout' in a) || a.cout === null || a.cout === undefined, `${id} : cout absent (lu comme vide)`);
    else assert.equal(a.cout, cout, `${id} : cout`);
    if (disponibilite === null) assert.ok(!('disponibilite' in a) || a.disponibilite === null || a.disponibilite === undefined, `${id} : disponibilite absente (lue comme vide)`);
    else assert.equal(a.disponibilite, disponibilite, `${id} : disponibilite`);
    assert.equal(a.source, 'Livre de base p. 141', `${id} : source`);
  }
});

test('exhaustivité p. 142 : les deux champs de force avec Protection et Overload exacts', () => {
  assert.equal(CHAMPS_FORCE_CORE.length, 2);
  assert.deepEqual(CHAMPS_FORCE_CORE.map(c => c.id), LIVRE_CHAMPS.map(c => c[0]));
  for (const [id, nomEn, protection, overload, cout, disponibilite] of LIVRE_CHAMPS) {
    const c = CHAMPS_FORCE_CORE.find(x => x.id === id);
    assert.equal(c.nomEn, nomEn, `${id} : nomEn`);
    assert.equal(c.protection, protection, `${id} : protection (dés du livre)`);
    assert.equal(c.overload, overload, `${id} : overload`);
    assert.equal(c.cout, cout, `${id} : cout`);
    assert.equal(c.disponibilite, disponibilite, `${id} : disponibilite`);
    assert.equal(c.source, 'Livre de base p. 142', `${id} : source`);
    assert.match(c.protection, /^\d+d\d+$/, `${id} : expression de dés`);
    assert.ok(Number.isInteger(c.overload) && c.overload > 0, `${id} : overload entier positif`);
  }
  // cohérence avec le moteur (regles.js CHAMPS_FORCE, p. 142)
  assert.equal(CHAMPS_FORCE_CORE.find(c => c.id === 'champ-refracteur').protection, '1d10');
  assert.equal(CHAMPS_FORCE_CORE.find(c => c.id === 'champ-refracteur').overload, 10);
  assert.equal(CHAMPS_FORCE_CORE.find(c => c.id === 'champ-de-conversion').protection, '2d10');
  assert.equal(CHAMPS_FORCE_CORE.find(c => c.id === 'champ-de-conversion').overload, 20);
});

test('exhaustivité p. 152-154 : les 15 augmétiques (6 remplacements p. 152, 9 implants p. 153)', () => {
  assert.equal(AUGMETIQUES_CORE.length, 15);
  assert.deepEqual(AUGMETIQUES_CORE.map(a => a.id), LIVRE_AUGMETIQUES.map(a => a[0]));
  assert.equal(AUGMETIQUES_CORE.filter(a => a.type === 'remplacement').length, 6, 'tableau « Augmetic Replacements » p. 152');
  assert.equal(AUGMETIQUES_CORE.filter(a => a.type === 'implant').length, 9, 'tableau « Augmetics » p. 153');
  for (const [id, nomEn, type, page] of LIVRE_AUGMETIQUES) {
    const a = AUGMETIQUES_CORE.find(x => x.id === id);
    assert.ok(a, `augmétique absente : ${id} (${nomEn})`);
    assert.equal(a.nomEn, nomEn, `${id} : nomEn`);
    assert.ok(type === 'remplacement' || type === 'implant', `${id} : type`);
    assert.equal(a.type, type, `${id} : type`);
    assert.equal(pageDe(a.source), page, `${id} : page source`);
  }
});

test('exhaustivité p. 143-151 : les équipements relevés, Grav Chute fidèle au Core Book (p. 148, 151)', () => {
  assert.equal(EQUIPEMENTS_CORE.length, LIVRE_EQUIPEMENTS.length, 'tous les équipements relevés p. 143-151');
  assert.deepEqual(EQUIPEMENTS_CORE.map(e => e.id), LIVRE_EQUIPEMENTS.map(e => e[0]));
  for (const [id, nomEn, page] of LIVRE_EQUIPEMENTS) {
    const e = EQUIPEMENTS_CORE.find(x => x.id === id);
    assert.ok(e, `équipement absent : ${id} (${nomEn})`);
    assert.equal(e.nomEn, nomEn, `${id} : nomEn`);
    assert.equal(pageDe(e.source), page, `${id} : page source`);
  }
  const grav = EQUIPEMENTS_CORE.find(e => e.id === 'parachute-gravitique');
  assert.equal(grav.nomEn, 'Grav Chute');
  assert.equal(pageDe(grav.source), 148, 'Grav Chute : fiche p. 148 (coût p. 151)');
  assert.match(grav.resume, /10 minutes/, 'Grav Chute : ignore les dégâts de chute pendant 10 minutes (p. 148)');
  assert.match(grav.resume, /10 heures/, 'Grav Chute : recharge de 10 heures sur alimentation standard (p. 148)');
  assert.match(grav.resume, /2 000 solars/, 'Grav Chute : coût du tableau p. 151');
});

test('unicité des id et des noms anglais sur les quatre catalogues', () => {
  const toutes = [...ARMURES_CORE, ...CHAMPS_FORCE_CORE, ...AUGMETIQUES_CORE, ...EQUIPEMENTS_CORE];
  const ids = toutes.map(e => e.id);
  assert.equal(new Set(ids).size, ids.length, 'id en double');
  const nomsEn = toutes.map(e => e.nomEn);
  assert.equal(new Set(nomsEn).size, nomsEn.length, 'nomEn en double');
  for (const id of ids) assert.match(id, /^[a-z0-9-]+$/, `slug sans accents attendu : ${id}`);
});

test('schéma complet et typé de chaque entrée', () => {
  for (const a of ARMURES_CORE) {
    assert.equal(typeof a.nom, 'string', a.id);
    assert.ok(a.nom.length > 0 && !/[A-Z]{3,}/.test(a.nom), `${a.id} : nom français attendu`);
    assert.equal(typeof a.nomEn, 'string', a.id);
    assert.ok(Array.isArray(a.localisations) && a.localisations.length >= 0, `${a.id} : localisations`);
    for (const l of a.localisations) assert.ok(LOCALISATIONS_VALIDES.includes(l), `${a.id} : localisation inconnue ${l}`);
    assert.ok(a.armure === null || (Number.isInteger(a.armure) && a.armure >= 0), `${a.id} : armure`);
    assert.ok(a.bouclierRating === null || (Number.isInteger(a.bouclierRating) && a.bouclierRating >= 1), `${a.id} : bouclierRating`);
    assert.ok(Array.isArray(a.traits), `${a.id} : traits`);
    for (const tr of a.traits) {
      assert.ok(TRAITS_CONNUS.includes(tr.id), `${a.id} : trait inconnu ${tr.id}`);
      assert.ok(tr.valeur === undefined || Number.isInteger(tr.valeur), `${a.id} : valeur de trait`);
    }
    if ('cout' in a) assert.ok(a.cout === null || (Number.isInteger(a.cout) && a.cout >= 0), `${a.id} : cout`);
    if ('disponibilite' in a) assert.ok(a.disponibilite === null || DISPONIBILITES_VALIDES.includes(a.disponibilite), `${a.id} : disponibilite`);
    assert.equal(typeof a.resume, 'string', a.id);
    assert.ok(a.resume.length >= 20, `${a.id} : resume trop court`);
    assert.match(a.source, /^Livre de base p\. \d+$/, `${a.id} : source`);
  }
  for (const c of CHAMPS_FORCE_CORE) {
    assert.match(c.protection, /^\d+d\d+$/, `${c.id} : protection`);
    assert.ok(Number.isInteger(c.overload) && c.overload > 0, `${c.id} : overload`);
  }
  for (const a of AUGMETIQUES_CORE) {
    assert.ok(a.type === 'remplacement' || a.type === 'implant', `${a.id} : type`);
    assert.equal(typeof a.resume, 'string', a.id);
    assert.ok(a.resume.length >= 20, `${a.id} : resume trop court`);
    assert.match(a.source, /^Livre de base p\. (152|153)$/, `${a.id} : source`);
  }
  for (const e of EQUIPEMENTS_CORE) {
    assert.equal(typeof e.nom, 'string', e.id);
    assert.equal(typeof e.nomEn, 'string', e.id);
    assert.equal(typeof e.resume, 'string', e.id);
    assert.ok(e.resume.length >= 20, `${e.id} : resume trop court`);
    const p = pageDe(e.source);
    assert.ok(p >= 143 && p <= 151, `${e.id} : source dans p. 143-151`);
  }
});

test('pages source : armures et champs p. 141-142, augmétiques p. 152-153, équipements p. 143-151', () => {
  for (const a of ARMURES_CORE) assert.ok([141, 142].includes(pageDe(a.source)), `${a.id} : source`);
  for (const c of CHAMPS_FORCE_CORE) assert.equal(pageDe(c.source), 142, `${c.id} : source`);
});

test("module pur : 0 import, pas d'export default, données gelées", () => {
  const src = readFileSync(join(racine, 'imperium/donnees/protections-core.js'), 'utf8');
  assert.ok(!/^\s*import\s/m.test(src), 'aucun import autorisé dans ce module de données');
  assert.ok(!/^\s*export\s+default/m.test(src), 'une seule exportation nommée attendue');
  for (const [nom, catalogue] of [['ARMURES_CORE', ARMURES_CORE], ['CHAMPS_FORCE_CORE', CHAMPS_FORCE_CORE], ['AUGMETIQUES_CORE', AUGMETIQUES_CORE], ['EQUIPEMENTS_CORE', EQUIPEMENTS_CORE]]) {
    assert.ok(Object.isFrozen(catalogue), `${nom} doit être gelé`);
    for (const e of catalogue) assert.ok(Object.isFrozen(e), `${nom} : entrée gelée ${e.id}`);
  }
});

test('resumes en paraphrase française courte, sans recopier le texte anglais du livre', () => {
  const extraitsInterdits = [/\bthe\b/i, /\band\b/i, /\byou\b/i, /\byour\b/i, /\bwithin\b/i, /\buntil\b/i, /\bdamage\b/i, /\bavailability\b/i, /\bweapon\b/i, /\btarget\b/i, /\battack\b/i, /\brange\b/i, /\bshield\b/i, /\bfield\b/i];
  const toutes = [...ARMURES_CORE, ...CHAMPS_FORCE_CORE, ...AUGMETIQUES_CORE, ...EQUIPEMENTS_CORE];
  for (const e of toutes) {
    for (const champ of [e.nom, e.resume]) {
      for (const motif of extraitsInterdits) {
        assert.ok(!motif.test(champ), `${e.id} : reprise probable du texte anglais (${motif}) dans : ${champ}`);
      }
      assert.ok(champ.length <= 400, `${e.id} : texte trop long`);
    }
  }
});
