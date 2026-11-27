// Imperium Maledictum : catalogue des protections du Core Book (lot I17) — armures et boucliers
// (tableau p. 141), champs de force (tableau p. 142), équipements utiles en combat/jeu (p. 143-151)
// et augmétiques (tableaux p. 152-153). Rien n'est inventé : chaque valeur de contrôle ci-dessous
// a été relevée à la main sur la page citée du livre, tableaux lus dans l'extraction raw
// (core.raw.txt, une ligne par entrée ; page PDF = page imprimée, décalage 0).
import { test } from 'node:test';
import { strict as assert } from 'node:assert';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { ARMURES_CORE, CHAMPS_FORCE_CORE, AUGMETIQUES_CORE, EQUIPEMENTS_CORE } from '../../../imperium/donnees/protections-core.js';

const racine = join(dirname(fileURLToPath(import.meta.url)), '../../..');

/**
 * Relevé du livre pour chaque armure (tableau p. 141, lu dans core.raw.txt) :
 * [id, nomEn, localisations, armure, bouclierRating, traits, cout, disponibilite].
 * traits : [[id] | [id, valeur]].
 * Disponibilité : Common 'Commune', Scarce 'Rare', Rare 'Très rare', Exotic 'Exotique'.
 * Localisations : Head 'tete', Arms 'bras', Body 'corps', Legs 'jambe', All 'toutes',
 * Special (boucliers) = tableau vide ; leur colonne Traits Shield (X) est portée par bouclierRating.
 */
const LIVRE_ARMURES = [
  ['robes-legieres', 'Robes/Light Leathers', ['bras', 'corps', 'jambe'], 1, null, [['subtle']], 10, 'Commune'],
  ['cuirs-lourds', 'Heavy Leathers', ['bras', 'corps', 'jambe'], 2, null, [], 60, 'Commune'],
  ['bodyglove-arme', 'Armoured Bodyglove', ['bras', 'corps', 'jambe'], 2, null, [['subtle']], 1200, 'Très rare'],
  ['greatcoat-arme', 'Armoured Greatcoat', ['bras', 'corps', 'jambe'], 2, null, [['subtle']], 500, 'Très rare'],
  ['plaque-de-recup', 'Scrap-plate', ['corps'], 3, null, [['heavy', 3]], 300, 'Très rare'],
  ['bouclier-de-recup', 'Scrap-shield', [], null, 1, [], 50, 'Commune'],
  ['bouclier-de-combat', 'Combat Shield', [], null, 2, [], 300, 'Commune'],
  ['bouclier-de-breche', 'Boarding Shield', [], null, 4, [], 800, 'Très rare'],
  ['gilet-peau-xenos', 'Xenos Hide Vest', ['corps'], 6, null, [], 5000, 'Exotique'],
  ['bottes-flak', 'Flak Boots', ['jambe'], 2, null, [], 100, 'Commune'],
  ['casque-flak', 'Flak Helmet', ['tete'], 2, null, [], 150, 'Commune'],
  ['gantelets-flak', 'Flak Gauntlets', ['bras'], 2, null, [], 100, 'Commune'],
  ['gilet-flak', 'Flak Vest', ['corps'], 3, null, [], 500, 'Commune'],
  ['veste-flak', 'Flak Jacket', ['bras', 'corps'], 3, null, [], 800, 'Rare'],
  ['armure-flak-militarum', 'Astra Militarum Flak Armour', ['toutes'], 4, null, [['loud']], 1000, 'Très rare'],
  ['bottes-mesh', 'Mesh Boots', ['jambe'], 3, null, [], 600, 'Très rare'],
  ['capuchon-mesh', 'Mesh Cowl', ['tete'], 3, null, [], 800, 'Très rare'],
  ['gantelets-mesh', 'Mesh Gauntlets', ['bras'], 3, null, [], 600, 'Très rare'],
  ['gilet-mesh', 'Mesh Vest', ['corps'], 4, null, [], 500, 'Très rare'],
  ['mesh-xenos', 'Xenos Mesh', ['bras', 'corps', 'jambe'], 4, null, [], 5000, 'Exotique'],
  ['casque-carapace', 'Carapace Helm', ['tete'], 5, null, [], 400, 'Très rare'],
  ['gantelets-carapace', 'Carapace Gauntlets', ['bras'], 5, null, [], 300, 'Très rare'],
  ['jambieres-carapace', 'Carapace Greaves', ['jambe'], 5, null, [], 300, 'Très rare'],
  ['cuirasse-carapace', 'Carapace Chestplate', ['corps'], 6, null, [['heavy', 4], ['loud']], 800, 'Très rare'],
  ['carapace-enforcer', 'Enforcer Carapace', ['toutes'], 5, null, [['heavy', 4], ['loud']], 1800, 'Très rare'],
  ['carapace-tempestus', 'Tempestus Carapace', ['toutes'], 6, null, [['heavy', 4], ['loud']], 4000, 'Exotique'],
  ['armure-de-puissance-legere', 'Light Power Armour', ['toutes'], 8, null, [['loud']], 500000, 'Exotique'],
  ['armure-de-puissance', 'Power Armour', ['toutes'], 10, null, [['loud']], 1000000, 'Exotique']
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
  ['bottes-magnetiques', 'Mag Boots', 149],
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

test('chaque armure correspond au relevé ligne par ligne du tableau p. 141 (core.raw.txt)', () => {
  const parId = new Map(ARMURES_CORE.map(a => [a.id, a]));
  for (const [id, nomEn, localisations, armure, bouclierRating, traits, cout, disponibilite] of LIVRE_ARMURES) {
    const a = parId.get(id);
    assert.ok(a, `armure absente du catalogue : ${id} (${nomEn}, p. 141)`);
    assert.equal(a.nomEn, nomEn, `${id} : nomEn`);
    assert.deepEqual(a.localisations, localisations, `${id} : localisations`);
    assert.equal(a.armure, armure, `${id} : armure`);
    assert.equal(a.bouclierRating, bouclierRating, `${id} : bouclierRating`);
    assert.deepEqual(a.traits, traits.map(([tid, v]) => (v === undefined ? { id: tid } : { id: tid, valeur: v })), `${id} : traits`);
    assert.equal(a.cout, cout, `${id} : cout`);
    assert.equal(a.disponibilite, disponibilite, `${id} : disponibilite`);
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

test('champ de conversion p. 142 : le flash aveugle toute la zone SAUF le porteur, et la réparation est un test de Tech très ardu de 8 h', () => {
  const conversion = CHAMPS_FORCE_CORE.find(c => c.id === 'champ-de-conversion');
  assert.match(conversion.resume, /sauf le porteur/, 'le porteur n’est pas aveuglé par son propre champ (p. 142)');
  assert.match(conversion.resume, /aveugle 1 round/, 'état aveugle pendant 1 round pour les créatures de la zone (p. 142)');
  for (const c of CHAMPS_FORCE_CORE) {
    assert.match(c.resume, /très ardu \(-30\)/, `${c.id} : réparation = test de Tech très ardu (-30) (p. 142)`);
    assert.match(c.resume, /8 h/, `${c.id} : au moins 8 h de travail pour réparer (p. 142)`);
  }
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

test('règles communes des méchadendrites présentes dans chaque résumé (Action, 1d10 < nb sur critique au corps, p. 154)', () => {
  const mechadendrites = AUGMETIQUES_CORE.filter(a => a.id.startsWith('mechadendrite-'));
  assert.equal(mechadendrites.length, 5);
  for (const m of mechadendrites) {
    assert.match(m.resume, /Action pour l’utiliser/, `${m.id} : utilisation = Action (p. 154)`);
    assert.match(m.resume, /1d10 < nb de méchadendrites/, `${m.id} : critique au corps, 1d10 < nb de méchadendrites = l’une est endommagée (p. 154)`);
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
  assert.match(grav.resume, /Très rare/, 'Grav Chute : Rare du tableau p. 151 = « Très rare » dans le vocabulaire du dépôt');
  assert.doesNotMatch(grav.resume, /[^e] Rare,/, 'Grav Chute : plus de « Rare » brut du tableau anglais');
});

test('collier explosif p. 143-144 : désavantage seulement si le porteur tente de le retirer, détonation mortelle, pose de 1 minute', () => {
  const collier = EQUIPEMENTS_CORE.find(e => e.id === 'collier-explosif');
  assert.match(collier.resume, /tue automatiquement le porteur/, 'la détonation tue automatiquement le porteur (p. 144)');
  assert.match(collier.resume, /1 minute/, 'la pose exige au moins 1 minute sur une cible inconsciente ou neutralisée (p. 144)');
  assert.match(collier.resume, /très ardu \(-30\)/, 'retrait : test de Tech (Ingénierie) très ardu (-30) (p. 144)');
  assert.match(collier.resume, /désavantage si c’est le porteur/, 'le désavantage ne s’applique que si le porteur tente de le retirer lui-même (p. 144)');
});

test('tarot de l’Empereur p. 147 : échec à -2 DR ou moins = perte, seule une maladresse brûle un point de Destinée', () => {
  const tarot = EQUIPEMENTS_CORE.find(e => e.id === 'tarot-de-l-empereur');
  assert.match(tarot.resume, /échec à -2 DR ou moins = 1 point de Destinée perdu/, 'un échec à -2 DR ou moins fait perdre 1 point de Destin (p. 147)');
  assert.match(tarot.resume, /maladresse = 1 point de Destinée brûlé/, 'seule une maladresse fait brûler 1 point de Destin (p. 147)');
  assert.doesNotMatch(tarot.resume, /échec à -2 DR ou moins = 1 point de Destinée brûlé/, 'l’échec ne brûle pas : il fait perdre (p. 147)');
  assert.match(tarot.resume, /récupéré/, 'réussite à +2 DR ou plus = 1 point de Destinée récupéré (p. 147)');
  assert.match(tarot.resume, /une fois par session/, 'une seule lecture par session (p. 147)');
  assert.match(tarot.resume, /autre personnage volontaire/, 'lecture possible pour un autre personnage volontaire (p. 147)');
  assert.match(tarot.resume, /toute sa Destinée est brûlée/, 'sans effet si toute la Destinée du personnage lu est brûlée (p. 147)');
});

test('bottes magnétiques p. 148-149 : Athlétisme (Escalade) ou Réflexes (Acrobaties), gravité nulle ou faible ignorée', () => {
  const bottes = EQUIPEMENTS_CORE.find(e => e.id === 'bottes-magnetiques');
  assert.equal(pageDe(bottes.source), 149, 'règles des bottes magnétiques p. 149');
  assert.match(bottes.resume, /Athlétisme \(Escalade\)/, 'test d’Athlétisme (Escalade) (p. 149)');
  assert.match(bottes.resume, /Réflexes \(Acrobaties\)/, 'ou test de Réflexes (Acrobaties) (p. 149)');
  assert.doesNotMatch(bottes.resume, /Dextérité ou Athlétisme/, 'plus de compétence erronée (p. 149)');
  assert.match(bottes.resume, /gravité nulle ou faible/, 'ignore les effets d’une gravité nulle ou faible (p. 149)');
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
