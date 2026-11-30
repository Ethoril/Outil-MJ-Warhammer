// Imperium Maledictum : catalogue du Macharian Requisition Guide (lot R2) — armures et tenues
// industrielles (tableau p. 62, fiches p. 62-64), modifications d'armure (p. 65), augmetiques
// (tableau p. 13, fiches p. 13-14) et equipements (p. 15-23, 29-43). Rien n'est inventé : chaque
// valeur de contrôle ci-dessous a été relevée à la main sur la page citée du livre, tableaux lus
// dans l'extraction raw (macharian.raw.txt, une ligne par entrée ; page PDF = page imprimée,
// décalage 0 — l'extraction avec mise en page décale les colonnes sur la ligne voisine).
// Disponibilité : Common 'Commune', Scarce 'Rare', Rare 'Très rare', Exotic 'Exotique'.
import { test } from 'node:test';
import { strict as assert } from 'node:assert';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { ARMURES_MACHARIAN, MODIFICATIONS_ARMURES_MACHARIAN, AUGMETIQUES_MACHARIAN, EQUIPEMENTS_MACHARIAN } from '../../../imperium/donnees/protections-macharian.js';

const racine = join(dirname(fileURLToPath(import.meta.url)), '../../..');

/**
 * Relevé du tableau p. 62 (macharian.raw.txt) : [id, nomEn, categorie, localisations, armure,
 * armureArriere, traits, encombrementPorte, encombrement, cout, disponibilite, page fiche].
 * « 3 (4) » du tableau = encombrementPorte 3, encombrement 4 ; « 6 (front), 3 (back) » =
 * armure 6, armureArriere 3. traits : [[id] | [id, valeur]].
 */
const LIVRE_ARMURES = [
  ['armure-flak-darkshroud', "'Darkshroud' Flak Armour", 'armure', ['toutes'], 3, null, [], 3, 4, 2000, 'Exotique', 62],
  ['greatcoat-flak-weave', 'Flak-weave Greatcoat', 'armure', ['bras', 'corps', 'jambe'], 3, null, [], 2, 3, 1000, 'Rare', 63],
  ['armure-garde-honneur-macharius', 'Macharian Honour Guard Armour', 'armure', ['toutes'], 6, 3, [['heavy', 4]], 3, 4, 10000, 'Exotique', 64],
  ['armure-spatiale', 'Void Armour', 'armure', ['toutes'], 5, null, [['heavy', 4], ['loud']], 5, 6, 4000, 'Très rare', 64],
  ['combinaison-protection-legere', 'Light Protection Suit', 'tenue-industrielle', ['bras', 'corps', 'jambe'], 2, null, [], 1, 3, 200, 'Commune', 63],
  ['combinaison-protection-moyenne', 'Medium Protection Suit', 'tenue-industrielle', ['bras', 'corps', 'jambe'], 3, null, [], 2, 4, 500, 'Commune', 63],
  ['combinaison-protection-lourde', 'Heavy Protection Suit', 'tenue-industrielle', ['bras', 'corps', 'jambe'], 4, null, [['heavy', 4], ['loud']], 3, 5, 1000, 'Rare', 63]
];

/** Relevé du tableau p. 65 : [id, nomEn, cout, disponibilite, page]. « *See Entry » = cout null. */
const LIVRE_MODS = [
  ['blindage-supplementaire', 'Additional Armour Plating', null, 'Rare', 65],
  ['casque-matrice-auspex', 'Auspex Array Helmet', 1200, 'Très rare', 65],
  ['revetement-ceramite', 'Ceramite Plating & Coating', null, 'Très rare', 65],
  ['pict-enregistreur-embarque', 'Mounted Pict Recorder', 1200, 'Très rare', 65],
  ['viseur-miroir-renforce', 'Reinforced Mirror-visor', 1000, 'Très rare', 65]
];

/** Relevé du tableau p. 13 : [id, nomEn, type, cout, disponibilite, page fiche]. */
const LIVRE_AUGMETIQUES = [
  ['superchargeur-aortique', 'Aortic Supercharger', 'remplacement', 3000, 'Très rare', 13],
  ['organes-augmetiques', 'Augmetic Organs', 'remplacement', 10000, 'Exotique', 13],
  ['arme-implantee', 'Implanted Weapon', 'remplacement', 3000, 'Très rare', 13],
  ['compartiment-interne', 'Internal Compartment', 'implant', 1500, 'Très rare', 14],
  ['prothese-simple', 'Simple Prosthesis', 'remplacement', 200, 'Rare', 14],
  ['implant-cutane', 'Skinplant', 'implant', 500, 'Très rare', 14],
  ['toxiphage', 'Toxiphage', 'implant', 5000, 'Très rare', 14]
];

/**
 * Relevé des tableaux p. 15, 18, 19, 22, 23, 29, 34, 35, 36, 38 et de la fiche p. 43 :
 * [id, nomEn, categorie, cout, disponibilite, encombrement, nbPaliers, page].
 * cout/disponibilite null = paliers (plusieurs prix imprimés) ou valeur non imprimée ;
 * encombrement null = colonne Enc absente du tableau ; nbPaliers null = pas de champ paliers.
 */
const LIVRE_EQUIPEMENTS = [
  // livres, tableau p. 15
  ['manuel-securite-monde-forge', "Forge World Citizen's Safety Manual", 'livre', 3, 'Commune', null, null, 15],
  ['histoires-de-macharia', 'Histories of Macharia', 'livre', null, null, null, 4, 15],
  ['texte-sacre', 'Holy Text', 'livre', null, null, null, 3, 15],
  ['primer-infanterie', "Imperial Infantryman's Uplifting Primer", 'livre', 5, 'Commune', null, null, 15],
  ['manuel-munitorum', 'Imperial Munitorum Manual', 'livre', 50, 'Très rare', null, null, 15],
  ['liber-anatomicus-poche', 'Liber Anatomicus (Pocket Edition)', 'livre', 5, 'Rare', null, null, 15],
  ['litanie-du-sacrifice', 'Litany of Sacrifice', 'livre', 4, 'Rare', null, null, 15],
  ['litanie-des-chutes', 'Litany of the Fallen', 'livre', 5, 'Rare', null, null, 15],
  ['tactica-imperialis', 'Tactica Imperialis', 'livre', 10, 'Très rare', null, null, 15],
  ['cartes-topographiques', 'Topographical Charts', 'livre', 25, 'Très rare', null, null, 15],
  ['vaisseaux-du-vide', 'Voidships Rising', 'livre', 10, 'Rare', null, null, 15],
  ['recherche-xenos', 'Xenos Research', 'livre', null, null, null, 2, 15],
  // vêtements et harnais, tableau p. 18
  ['combinaison-desamorcage', 'Bomb Disposal Suit', 'vetement', 600, 'Très rare', null, null, 19],
  ['tenues-de-combat', 'Combat Fatigues and Battle Dress', 'vetement', 100, 'Commune', null, null, 19],
  ['harnais-a-documents', 'Document Harness', 'vetement', null, null, null, 2, 20],
  ['insignes-identite-service', 'Service Identity Tags', 'vetement', 2, 'Commune', null, null, 22],
  ['vetement-climats-extremes', 'Extreme Weather Clothing', 'vetement', 50, 'Commune', null, null, 20],
  ['tenues-ignifugees', 'Flame Resistant Fatigues', 'vetement', 100, 'Rare', null, null, 20],
  ['grav-chute-mrg', 'Grav Chute', 'vetement', 500, 'Très rare', null, null, 21],
  ['ecran-thermique', 'Heat Shroud', 'vetement', 150, 'Rare', null, null, 21],
  // déguisements Macharian Clothing, tableau p. 19
  ['deguisement-marchand-asterion', 'Asterion Merchant (Hive World)', 'deguisement', 100, 'Très rare', null, null, 19],
  ['deguisement-ouvrier-crultan', 'Crultan Field Labourer (Agri World)', 'deguisement', 5, 'Commune', null, null, 19],
  ['deguisement-adepte-dao-teyras', 'Dao Teyran Adeptus Administratum Adept (Reclaimed World)', 'deguisement', 10, 'Très rare', null, null, 19],
  ['deguisement-citoyen-skarthius', 'Hive Skarthius Citizen (Hive World)', 'deguisement', 5, 'Commune', null, null, 19],
  ['deguisement-chasseur-jotungarth', 'Jotungarth Hunter (Reclaimed World)', 'deguisement', 25, 'Rare', null, null, 19],
  ['deguisement-ouvrier-leonova', 'Leonovan Worker (Hive World)', 'deguisement', 10, 'Commune', null, null, 19],
  ['deguisement-pelerin-macharien', 'Macharian Pilgrim (Shrine World)', 'deguisement', 5, 'Commune', null, null, 19],
  ['deguisement-guerrier-omyri', 'Omyri Warrior (Death World)', 'deguisement', 15, 'Très rare', null, null, 19],
  // holsters & slings, tableau p. 22
  ['holster-biocode', 'Biocoded Holster', 'holster', 500, 'Très rare', null, null, 22],
  ['harnais-munitions-militarum', 'Militarum Ammo Harness', 'holster', 50, 'Commune', null, null, 22],
  ['harnais-munitions-lanceur', 'Militarum Munitions Harness', 'holster', 65, 'Commune', null, null, 22],
  ['holster-fulgurant', 'Quickdraw Holster', 'holster', null, 'Très rare', null, null, 22],
  ['harnais-combat-vehicule', 'Vehicle Combat Harness', 'holster', 100, 'Rare', null, null, 22],
  // combinaisons spatiales, tableau p. 23
  ['combinaison-aegis-umbral', "'Aegis Umbral' Covert Pattern", 'combinaison-vide', 4000, 'Très rare', null, null, 23],
  ['combinaison-harjian', 'Harjian Pattern', 'combinaison-vide', 2500, 'Très rare', null, null, 23],
  ['combinaison-yix-ignorance', "Yix 'Ignorance' Pattern", 'combinaison-vide', 3500, 'Très rare', null, null, 23],
  // serviteurs mécaniques, tableau p. 29
  ['unite-breche', 'Breacher Unit', 'serviteur-mecanique', 8000, 'Très rare', null, null, 29],
  ['unite-cat', 'C.A.T. Unit', 'serviteur-mecanique', 5000, 'Très rare', null, null, 29],
  ['vehicule-demolition-cyclops', 'Cyclops Demolition Vehicle', 'serviteur-mecanique', 3000, 'Très rare', null, null, 30],
  ['crane-interrogateur', 'Data Interrogator', 'serviteur-mecanique', 4000, 'Très rare', null, null, 31],
  ['crane-gheist', 'Gheist Skull', 'serviteur-mecanique', 3000, 'Exotique', null, null, 32],
  ['robot-manutention', 'Haulage Robot', 'serviteur-mecanique', 5000, 'Très rare', null, null, 30],
  ['crane-messager', 'Messenger Skull', 'serviteur-mecanique', 4000, 'Très rare', null, null, 32],
  ['crane-augure-mouvement', 'Motion-augur Skull', 'serviteur-mecanique', 3000, 'Très rare', null, null, 32],
  ['nuncio-aquila', 'Nuncio Aquila', 'serviteur-mecanique', 3000, 'Très rare', null, null, 30],
  ['servo-demineur', 'Servo-deminer', 'serviteur-mecanique', 5000, 'Très rare', null, null, 33],
  ['crane-tome', 'Tome Skull', 'serviteur-mecanique', 3500, 'Très rare', null, null, 33],
  ['crane-augure-toxicum', 'Toxicum-augur Skull', 'serviteur-mecanique', 3500, 'Très rare', null, null, 33],
  // medicae : appareils et cuves, tableau p. 34
  ['injecteur-auto-coagulant', 'Auto-coagulant Injector', 'medicae', 75, 'Commune', null, null, 34],
  ['sac-mortuaire', 'Body Bag', 'medicae', 10, 'Commune', null, null, 34],
  ['diagnostor-de-combat', 'Combat Diagnostor', 'medicae', 2200, 'Exotique', null, null, 35],
  ['cuve-suspension-biochimique', 'Suspension Vat (Biochemical)', 'medicae', 10000, 'Exotique', null, null, 37],
  ['cuve-suspension-cryogenique', 'Suspension Vat (Cryogenic)', 'medicae', 8000, 'Exotique', null, null, 37],
  // medicae packs, tableau p. 35 (enc 1)
  ['medipack-officio-medicae', 'Officio Medicae Medipack', 'medicae', 600, 'Rare', 1, null, 35],
  ['medipack-militarum', 'Militarum Issue Medipack', 'medicae', 750, 'Très rare', 1, null, 35],
  ['medipack-hospitaller', 'Hospitaller Medipack', 'medicae', 1000, 'Exotique', 1, null, 36],
  // medicae drugs, tableau p. 36 (enc 0, prix à la dose)
  ['shot-adrenaline', 'Adrenaline Shot', 'medicae', 10, 'Commune', 0, null, 36],
  ['de-tox', 'De-tox', 'medicae', 30, 'Commune', 0, null, 36],
  ['hyper-coagulant', 'Hyper-coagulant', 'medicae', 20, 'Commune', 0, null, 36],
  ['meta-regulant', 'Meta-regulant', 'medicae', 30, 'Rare', 0, null, 37],
  ['stimm', 'Stimm', 'medicae', 40, 'Commune', 0, null, 37],
  // divers / Miscellanea, tableau p. 38 + fiche p. 43
  ['formulaires-administratum', 'Adeptus Administratum Forms', 'divers', 10, 'Commune', 1, null, 38],
  ['kit-sceau-notaire', 'Adeptus Administratum Seal and Notary Kit', 'divers', 50, 'Très rare', 1, null, 38],
  ['sigil-administratum', 'Adeptus Administratum Sigil of Office', 'divers', 250, 'Rare', 0, null, 38],
  ['archaeo-auspex', 'Archaeo-auspex', 'divers', 2500, 'Très rare', 1, null, 39],
  ['kit-toilette-infanterie', "Infantryman's Grooming Kit", 'divers', 10, 'Commune', 0, null, 39],
  ['balise-de-localisation', 'Locator Beacon', 'divers', 2500, 'Très rare', 2, null, 39],
  ['spray-inhibiteur-microfaune', 'Microfauna Inhibitor Spray', 'divers', 10, 'Commune', 0, null, 40],
  ['ruban-adhesif-munitorum', 'Munitorum Grade-5 Adhesion Tape', 'divers', 10, 'Rare', 0, null, 40],
  ['cogitateur-personnel', 'Personal Cogitator', 'divers', 10000, 'Très rare', 4, null, 40],
  ['augure-de-salut', 'Salvation Augur', 'divers', 50, 'Rare', 0, null, 41],
  ['augure-de-topographie', 'Survey Augur', 'divers', 1500, 'Très rare', 1, null, 41],
  ['table-hololithe-tactique', 'Tactical Hololith Table', 'divers', 7500, 'Exotique', 2, null, 42],
  ['augure-a-declenchement', 'Trip-augur', 'divers', 150, 'Très rare', 0, null, 42],
  ['matrice-veriscant', 'Veriscant Multi-lens Array', 'divers', 5000, 'Très rare', 1, null, 42],
  ['kit-reparation-breche-vide', 'Void Breach Kit', 'divers', 250, 'Commune', 1, null, 43],
  ['kit-entretien-armes', 'Weapon Maintenance Kit', 'divers', 50, 'Commune', 1, null, 43],
  ['relais-capture-vid', 'Vid Capture Relay', 'divers', null, null, null, null, 43]
];

/** Profils véhicules imprimés « Armour: X/Y, Speed, Size » (p. 29-30) : [id, armureAvant, armureCote, vitesse, taille]. */
const LIVRE_PROFILS_VEHICULE = [
  ['unite-breche', 8, 5, 'normale', 'moyenne'],
  ['unite-cat', 2, 2, 'lente', 'petite'],
  ['vehicule-demolition-cyclops', 5, 4, 'normale', 'moyenne'],
  ['robot-manutention', 5, 4, 'normale', 'moyenne'],
  ['nuncio-aquila', 2, 2, 'normale', 'petite']
];

const LOCALISATIONS_VALIDES = ['tete', 'bras', 'corps', 'jambe', 'toutes'];
const TRAITS_CONNUS = ['subtle', 'heavy', 'loud', 'shield', 'defensive', 'durable', 'ornamental'];
const DISPONIBILITES_VALIDES = ['Commune', 'Rare', 'Très rare', 'Exotique'];
const CATEGORIES_EQUIP = ['livre', 'vetement', 'deguisement', 'holster', 'combinaison-vide', 'serviteur-mecanique', 'medicae', 'divers'];
const pageDe = source => Number(source.match(/p\. (\d+)/)[1]);
const toutes = () => [...ARMURES_MACHARIAN, ...MODIFICATIONS_ARMURES_MACHARIAN, ...AUGMETIQUES_MACHARIAN, ...EQUIPEMENTS_MACHARIAN];

test('exhaustivité : 97 entrées = 7 armures + 5 mods + 7 augmétiques + 78 équipements', () => {
  assert.equal(ARMURES_MACHARIAN.length, 7, 'tableau p. 62 : 4 armures + 3 tenues industrielles');
  assert.equal(MODIFICATIONS_ARMURES_MACHARIAN.length, 5, 'tableau p. 65');
  assert.equal(AUGMETIQUES_MACHARIAN.length, 7, 'tableau p. 13');
  assert.equal(EQUIPEMENTS_MACHARIAN.length, 78, 'p. 15-43 : 12 livres + 24 vêtements/harnais/combinaisons + 12 serviteurs + 13 medicae + 17 divers');
  assert.equal(toutes().length, 97);
  const cats = {};
  for (const e of EQUIPEMENTS_MACHARIAN) cats[e.categorie] = (cats[e.categorie] || 0) + 1;
  assert.deepEqual(cats, { livre: 12, vetement: 8, deguisement: 8, holster: 5, 'combinaison-vide': 3, 'serviteur-mecanique': 12, medicae: 13, divers: 17 });
});

test('chaque armure correspond au relevé ligne par ligne du tableau p. 62 (macharian.raw.txt)', () => {
  assert.deepEqual(ARMURES_MACHARIAN.map(a => a.id), LIVRE_ARMURES.map(a => a[0]));
  const parId = new Map(ARMURES_MACHARIAN.map(a => [a.id, a]));
  for (const [id, nomEn, categorie, localisations, armure, armureArriere, traits, encPorte, enc, cout, disponibilite, page] of LIVRE_ARMURES) {
    const a = parId.get(id);
    assert.ok(a, `armure absente : ${id} (${nomEn})`);
    assert.equal(a.nomEn, nomEn, `${id} : nomEn`);
    assert.equal(a.categorie, categorie, `${id} : categorie`);
    assert.deepEqual(a.localisations, localisations, `${id} : localisations (All/Arms, Body, Legs)`);
    assert.equal(a.armure, armure, `${id} : armure`);
    if (armureArriere === null) assert.ok(!('armureArriere' in a), `${id} : pas d'armureArriere imprimée`);
    else assert.equal(a.armureArriere, armureArriere, `${id} : armure arrière (6 devant, 3 derrière)`);
    assert.equal(a.bouclierRating, null, `${id} : aucun bouclier dans le MRG`);
    assert.deepEqual(a.traits, traits.map(([tid, v]) => (v === undefined ? { id: tid } : { id: tid, valeur: v })), `${id} : traits`);
    assert.equal(a.encombrementPorte, encPorte, `${id} : encombrement porté (X de « X (Y) »)`);
    assert.equal(a.encombrement, enc, `${id} : encombrement à la main (Y de « X (Y) »)`);
    assert.equal(a.cout, cout, `${id} : cout`);
    assert.equal(a.disponibilite, disponibilite, `${id} : disponibilite`);
    assert.equal(pageDe(a.source), page, `${id} : page source`);
  }
  assert.equal(ARMURES_MACHARIAN.filter(a => a.categorie === 'armure').length, 4);
  assert.equal(ARMURES_MACHARIAN.filter(a => a.categorie === 'tenue-industrielle').length, 3);
});

test('Macharian Honour Guard Armour p. 62 : directionnelle, armure 6 devant et 3 derrière, Heavy (4)', () => {
  const hg = ARMURES_MACHARIAN.find(a => a.id === 'armure-garde-honneur-macharius');
  assert.equal(hg.armure, 6, '« 6 (front) » du tableau p. 62');
  assert.equal(hg.armureArriere, 3, '« 3 (back) » du tableau p. 62');
  assert.deepEqual(hg.traits, [{ id: 'heavy', valeur: 4 }]);
  assert.equal(hg.cout, 10000);
  assert.equal(hg.disponibilite, 'Exotique');
  assert.match(hg.resume, /6 devant, 3 derrière/, 'resume fidèle au texte de la fiche p. 64');
});

test('chaque modification d’armure correspond au tableau p. 65, coûts « *See Entry » laissés null', () => {
  assert.deepEqual(MODIFICATIONS_ARMURES_MACHARIAN.map(m => m.id), LIVRE_MODS.map(m => m[0]));
  const parId = new Map(MODIFICATIONS_ARMURES_MACHARIAN.map(m => [m.id, m]));
  for (const [id, nomEn, cout, disponibilite, page] of LIVRE_MODS) {
    const m = parId.get(id);
    assert.ok(m, `mod absente : ${id}`);
    assert.equal(m.nomEn, nomEn, `${id} : nomEn`);
    assert.equal(m.cout, cout, `${id} : cout (« *See Entry » = null, non inventé)`);
    assert.equal(m.disponibilite, disponibilite, `${id} : disponibilite`);
    assert.equal(pageDe(m.source), page, `${id} : page source`);
  }
  for (const id of ['blindage-supplementaire', 'revetement-ceramite']) {
    const m = parId.get(id);
    assert.equal(m.cout, null, `${id} : « *See Entry » du tableau p. 65`);
    assert.match(m.resume, /moitié du prix de l’armure/, `${id} : coût = moitié du prix de l’armure de base (p. 65)`);
  }
});

test('chaque augmétique correspond au tableau p. 13 et à sa fiche p. 13-14', () => {
  assert.deepEqual(AUGMETIQUES_MACHARIAN.map(a => a.id), LIVRE_AUGMETIQUES.map(a => a[0]));
  const parId = new Map(AUGMETIQUES_MACHARIAN.map(a => [a.id, a]));
  for (const [id, nomEn, type, cout, disponibilite, page] of LIVRE_AUGMETIQUES) {
    const a = parId.get(id);
    assert.ok(a, `augmétique absente : ${id}`);
    assert.equal(a.nomEn, nomEn, `${id} : nomEn`);
    assert.ok(type === 'remplacement' || type === 'implant', `${id} : type`);
    assert.equal(a.type, type, `${id} : type`);
    assert.equal(a.cout, cout, `${id} : cout`);
    assert.equal(a.disponibilite, disponibilite, `${id} : disponibilite`);
    assert.equal(pageDe(a.source), page, `${id} : page source`);
  }
  assert.equal(AUGMETIQUES_MACHARIAN.filter(a => a.type === 'remplacement').length, 4);
  assert.equal(AUGMETIQUES_MACHARIAN.filter(a => a.type === 'implant').length, 3);
});

test('chacun des 78 équipements correspond au relevé des tableaux p. 15-38 et de la fiche p. 43', () => {
  assert.deepEqual(EQUIPEMENTS_MACHARIAN.map(e => e.id), LIVRE_EQUIPEMENTS.map(e => e[0]));
  const parId = new Map(EQUIPEMENTS_MACHARIAN.map(e => [e.id, e]));
  for (const [id, nomEn, categorie, cout, disponibilite, encombrement, nbPaliers, page] of LIVRE_EQUIPEMENTS) {
    const e = parId.get(id);
    assert.ok(e, `équipement absent : ${id} (${nomEn})`);
    assert.equal(e.nomEn, nomEn, `${id} : nomEn`);
    assert.equal(e.categorie, categorie, `${id} : categorie`);
    assert.equal(e.cout == null, cout === null, `${id} : cout (absent lu comme vide)`);
    assert.ok(e.cout === undefined || e.cout === cout, `${id} : cout`);
    assert.equal(e.disponibilite == null, disponibilite === null, `${id} : disponibilite (absente lue comme vide)`);
    assert.ok(e.disponibilite === undefined || e.disponibilite === disponibilite, `${id} : disponibilite`);
    if (encombrement === null) assert.ok(!('encombrement' in e) || e.encombrement === null, `${id} : pas de colonne Enc au tableau`);
    else assert.equal(e.encombrement, encombrement, `${id} : encombrement (colonne Enc)`);
    if (nbPaliers === null) assert.ok(!('paliers' in e), `${id} : pas de paliers`);
    else assert.ok(Array.isArray(e.paliers) && e.paliers.length === nbPaliers, `${id} : ${nbPaliers} paliers imprimés`);
    assert.equal(pageDe(e.source), page, `${id} : page source`);
  }
});

test('paliers des livres p. 15 et du Document Harness p. 18 : coûts et disponibilités exacts', () => {
  const parId = new Map(EQUIPEMENTS_MACHARIAN.map(e => [e.id, e]));
  assert.deepEqual(parId.get('histoires-de-macharia').paliers.map(p => [p.cout, p.disponibilite]), [[3, 'Commune'], [15, 'Rare'], [3000, 'Très rare'], [10000, 'Exotique']]);
  assert.deepEqual(parId.get('texte-sacre').paliers.map(p => [p.cout, p.disponibilite]), [[150, 'Rare'], [5000, 'Très rare'], [150000, 'Exotique']]);
  assert.deepEqual(parId.get('recherche-xenos').paliers.map(p => [p.cout, p.disponibilite]), [[5000, 'Rare'], [150000, 'Exotique']]);
  assert.deepEqual(parId.get('harnais-a-documents').paliers.map(p => [p.cout, p.disponibilite, p.variante]), [[30, 'Commune', 'Simple'], [100, 'Très rare', 'Bio Lock']]);
});

test('profils véhicule des serviteurs mécaniques dont la fiche imprime Armour/Vitesse/Taille (p. 29-30)', () => {
  const parId = new Map(EQUIPEMENTS_MACHARIAN.map(e => [e.id, e]));
  for (const [id, avant, cote, vitesse, taille] of LIVRE_PROFILS_VEHICULE) {
    const e = parId.get(id);
    assert.ok(e.profilVehicule, `${id} : profilVehicule attendu`);
    assert.deepEqual(e.profilVehicule, { armureAvant: avant, armureCote: cote, vitesse, taille }, `${id} : « Armour ${avant}/${cote}, Speed, Size »`);
    assert.ok(['lente', 'normale', 'rapide'].includes(e.profilVehicule.vitesse), `${id} : vitesse du vocabulaire regles.js`);
    assert.ok(['minuscule', 'petite', 'moyenne', 'grande', 'enorme', 'monstrueuse'].includes(e.profilVehicule.taille), `${id} : taille du vocabulaire regles.js`);
  }
  assert.equal(EQUIPEMENTS_MACHARIAN.filter(e => e.profilVehicule).length, 5, 'seuls 5 serviteurs ont un profil imprimé');
  const breacher = parId.get('unite-breche');
  assert.match(breacher.resume, /lascutter \(p\. 47\)/, 'outil de brèche = lascutter (renvoi p. 47, fiche p. 29)');
});

test('Grav Chute MRG : fiche distincte de celle du livre de base, id grav-chute-mrg, 500 solars, Très rare, note visible', () => {
  const grav = EQUIPEMENTS_MACHARIAN.filter(e => e.nomEn === 'Grav Chute');
  assert.equal(grav.length, 1, 'une seule Grav Chute dans le MRG (l’autre est dans protections-core.js, lot I17)');
  const g = grav[0];
  assert.equal(g.id, 'grav-chute-mrg');
  assert.equal(g.cout, 500, 'tableau CLOTHING p. 18');
  assert.equal(g.disponibilite, 'Très rare', 'Rare du tableau = Très rare');
  assert.match(g.noteCoquille, /Fiche MRG p\. 18, 21.*distincte de Grav Chute Livre de base p\. 148, 151/, 'note visible de la décision MJ (deux fiches distinctes)');
  assert.match(g.resume, /5 fois la distance normale/, 'saut x5 via test de Pilotage (p. 21, renvoi p. 203 du livre de base)');
  assert.match(g.resume, /Pilotage/, 'test de Pilotage au lieu d’Athlétisme (p. 21)');
  assert.match(g.resume, /lance-grapnel/i, 'combo Grapnel Launcher (p. 21)');
  assert.match(g.resume, /vitesse rapide 1 tour/, 'combo : vitesse rapide 1 tour (p. 21)');
  assert.match(g.resume, /terrain difficile ignoré/, 'combo : ignore le terrain difficile (p. 21)');
  // la fiche du Core (lot I17) reste distincte : ids différents entre modules
  assert.notEqual(g.id, 'parachute-gravitique');
});

test('Vid Capture Relay p. 43 : coquille MRG, absent du tableau p. 38, coût/dispo/encombrement non inventés + note visible', () => {
  const vid = EQUIPEMENTS_MACHARIAN.find(e => e.id === 'relais-capture-vid');
  assert.ok(vid, 'fiche p. 43 présente');
  assert.equal(vid.cout, null, 'non imprimé au tableau p. 38');
  assert.equal(vid.disponibilite, null, 'non imprimé au tableau p. 38');
  assert.equal(vid.encombrement, null, 'non imprimé au tableau p. 38');
  assert.match(vid.noteCoquille, /Coquille MRG p\. 38\/43/, 'note visible de la coquille');
  assert.match(vid.noteCoquille, /absent du tableau Miscellanea/, 'absence au tableau p. 38 signalée');
  assert.match(vid.resume, /Coquille MRG p\. 38\/43/, 'note reprise dans le resume');
  assert.match(vid.resume, /1 h de vidéo|flux en direct/, 'effet de la fiche p. 43');
});

test('Quickdraw Holster p. 22 : cellule « ½ Weapon Cost » du tableau, moitié du prix de l’arme dans le resume', () => {
  const q = EQUIPEMENTS_MACHARIAN.find(e => e.id === 'holster-fulgurant');
  assert.equal(q.cout, null, '« ½ Weapon Cost » du tableau p. 22 (caractère ½ mal extrait dans le raw) = coût non chiffré, non inventé');
  assert.equal(q.disponibilite, 'Très rare', 'Rare du tableau = Très rare');
  assert.match(q.resume, /½ Weapon Cost/, 'cellule du tableau citée telle quelle (½ mal extrait, pas « — »)');
  assert.match(q.resume, /moitié du prix de l’arme/, 'prix = moitié du prix de l’arme à une main (p. 22)');
});

test('hors outil : aucun Curio/Origin Item (p. 8-12), Equipment Pack (p. 24-26) ni Food & Drink (p. 27-28)', () => {
  for (const e of toutes()) {
    assert.doesNotMatch(e.nomEn, /curio|origin item|ration|food|drink|\bpack\b/i, `${e.id} : hors périmètre du lot R2`);
    assert.doesNotMatch(e.resume, /Equipment Pack|Ration Pack|Food Supplement/i, `${e.id} : pas de contenu des sections exclues`);
  }
  for (const e of EQUIPEMENTS_MACHARIAN) assert.ok(pageDe(e.source) >= 13 && pageDe(e.source) <= 43, `${e.id} : source dans p. 13-43`);
  for (const a of ARMURES_MACHARIAN) assert.ok(pageDe(a.source) >= 62 && pageDe(a.source) <= 64, `${a.id} : source dans p. 62-64`);
  for (const m of MODIFICATIONS_ARMURES_MACHARIAN) assert.equal(pageDe(m.source), 65, `${m.id} : source p. 65`);
  for (const a of AUGMETIQUES_MACHARIAN) assert.ok(pageDe(a.source) === 13 || pageDe(a.source) === 14, `${a.id} : source dans p. 13-14`);
});

test('unicité des id et des nomEn sur les quatre catalogues', () => {
  const t = toutes();
  const ids = t.map(e => e.id);
  assert.equal(new Set(ids).size, ids.length, 'id en double');
  const nomsEn = t.map(e => e.nomEn);
  assert.equal(new Set(nomsEn).size, nomsEn.length, 'nomEn en double');
  for (const id of ids) assert.match(id, /^[a-z0-9-]+$/, `slug sans accents attendu : ${id}`);
});

test('schéma complet et typé de chaque entrée', () => {
  for (const a of ARMURES_MACHARIAN) {
    assert.equal(typeof a.nom, 'string', a.id);
    assert.ok(a.nom.length > 0 && !/[A-Z]{3,}/.test(a.nom), `${a.id} : nom français attendu`);
    assert.equal(typeof a.nomEn, 'string', a.id);
    assert.ok(['armure', 'tenue-industrielle'].includes(a.categorie), `${a.id} : categorie`);
    assert.ok(Array.isArray(a.localisations), `${a.id} : localisations`);
    for (const l of a.localisations) assert.ok(LOCALISATIONS_VALIDES.includes(l), `${a.id} : localisation inconnue ${l}`);
    assert.ok(Number.isInteger(a.armure) && a.armure >= 0, `${a.id} : armure`);
    assert.ok(!('armureArriere' in a) || Number.isInteger(a.armureArriere), `${a.id} : armureArriere`);
    assert.equal(a.bouclierRating, null, `${a.id} : pas de bouclierRating dans le MRG`);
    assert.ok(Array.isArray(a.traits), `${a.id} : traits`);
    for (const tr of a.traits) {
      assert.ok(TRAITS_CONNUS.includes(tr.id), `${a.id} : trait inconnu ${tr.id}`);
      assert.ok(tr.valeur === undefined || Number.isInteger(tr.valeur), `${a.id} : valeur de trait`);
    }
    assert.ok(Number.isInteger(a.encombrementPorte) && a.encombrementPorte >= 0, `${a.id} : encombrementPorte`);
    assert.ok(Number.isInteger(a.encombrement) && a.encombrement >= a.encombrementPorte, `${a.id} : encombrement >= encombrementPorte (« X (Y) »)`);
    assert.ok(Number.isInteger(a.cout) && a.cout >= 0, `${a.id} : cout`);
    assert.ok(DISPONIBILITES_VALIDES.includes(a.disponibilite), `${a.id} : disponibilite`);
    assert.equal(typeof a.resume, 'string', a.id);
    assert.ok(a.resume.length >= 20, `${a.id} : resume trop court`);
    assert.match(a.source, /^Macharian p\. \d+$/, `${a.id} : source`);
  }
  for (const m of MODIFICATIONS_ARMURES_MACHARIAN) {
    assert.equal(typeof m.nom, 'string', m.id);
    assert.equal(typeof m.nomEn, 'string', m.id);
    assert.ok(m.cout === null || (Number.isInteger(m.cout) && m.cout >= 0), `${m.id} : cout`);
    assert.ok(DISPONIBILITES_VALIDES.includes(m.disponibilite), `${m.id} : disponibilite`);
    assert.ok(m.resume.length >= 20, `${m.id} : resume`);
    assert.match(m.source, /^Macharian p\. 65$/, `${m.id} : source`);
  }
  for (const a of AUGMETIQUES_MACHARIAN) {
    assert.ok(a.type === 'remplacement' || a.type === 'implant', `${a.id} : type`);
    assert.ok(Number.isInteger(a.cout) && a.cout >= 0, `${a.id} : cout`);
    assert.ok(DISPONIBILITES_VALIDES.includes(a.disponibilite), `${a.id} : disponibilite`);
    assert.ok(a.resume.length >= 20, `${a.id} : resume`);
    assert.match(a.source, /^Macharian p\. (13|14)$/, `${a.id} : source`);
  }
  for (const e of EQUIPEMENTS_MACHARIAN) {
    assert.equal(typeof e.nom, 'string', e.id);
    assert.ok(e.nom.length > 0 && !/[A-Z]{3,}/.test(e.nom), `${e.id} : nom français attendu`);
    assert.equal(typeof e.nomEn, 'string', e.id);
    assert.ok(CATEGORIES_EQUIP.includes(e.categorie), `${e.id} : categorie`);
    assert.ok(e.cout == null || (Number.isInteger(e.cout) && e.cout >= 0), `${e.id} : cout`);
    assert.ok(e.disponibilite == null || DISPONIBILITES_VALIDES.includes(e.disponibilite), `${e.id} : disponibilite`);
    if ('encombrement' in e) assert.ok(e.encombrement === null || (Number.isInteger(e.encombrement) && e.encombrement >= 0), `${e.id} : encombrement`);
    if ('paliers' in e) for (const p of e.paliers) {
      assert.ok(Number.isInteger(p.cout) && p.cout >= 0, `${e.id} : cout du palier`);
      assert.ok(DISPONIBILITES_VALIDES.includes(p.disponibilite), `${e.id} : disponibilite du palier`);
    }
    assert.ok(e.resume.length >= 20, `${e.id} : resume`);
    assert.match(e.source, /^Macharian p\. \d+$/, `${e.id} : source`);
  }
});

test('module pur : 0 import, pas d’export default, gel profond de toutes les entrées', () => {
  const src = readFileSync(join(racine, 'imperium/donnees/protections-macharian.js'), 'utf8');
  assert.ok(!/^\s*import\s/m.test(src), 'aucun import autorisé dans ce module de données');
  assert.ok(!/^\s*export\s+default/m.test(src), 'des exportations nommées attendues, pas de default');
  const profond = o => Object.isFrozen(o) && Object.values(o).every(v => v === null || typeof v !== 'object' || profond(v));
  for (const [nom, catalogue] of [['ARMURES_MACHARIAN', ARMURES_MACHARIAN], ['MODIFICATIONS_ARMURES_MACHARIAN', MODIFICATIONS_ARMURES_MACHARIAN], ['AUGMETIQUES_MACHARIAN', AUGMETIQUES_MACHARIAN], ['EQUIPEMENTS_MACHARIAN', EQUIPEMENTS_MACHARIAN]]) {
    assert.ok(Object.isFrozen(catalogue), `${nom} doit être gelé`);
    for (const e of catalogue) assert.ok(profond(e), `${nom} : entrée gelée en profondeur ${e.id}`);
  }
});

test('resumes en paraphrase française courte, sans recopier le texte anglais du livre', () => {
  const extraitsInterdits = [/\bthe\b/i, /\band\b/i, /\byou\b/i, /\byour\b/i, /\bwithin\b/i, /\buntil\b/i, /\bdamage\b/i, /\bavailability\b/i, /\bweapon\b/i, /\btarget\b/i, /\battack\b/i, /\brange\b/i, /\bshield\b/i, /\bfield\b/i];
  for (const e of toutes()) {
    for (const champ of [e.nom, e.resume]) {
      // un jeton de cellule de tableau cité tel quel (ex. « ½ Weapon Cost » p. 22) n'est pas de la prose copiée
      const prose = champ.replace(/½ Weapon Cost/g, '½');
      for (const motif of extraitsInterdits) {
        assert.ok(!motif.test(prose), `${e.id} : reprise probable du texte anglais (${motif}) dans : ${champ}`);
      }
      assert.ok(champ.length <= 400, `${e.id} : texte trop long`);
    }
  }
});

test('précache sw.js : la ligne ./imperium/donnees/protections-macharian.js est listée', () => {
  const sw = readFileSync(join(racine, 'sw.js'), 'utf8');
  assert.ok(sw.includes("'./imperium/donnees/protections-macharian.js',"), 'ligne de précache présente à côté des autres ./imperium/…');
});

test('corrections de la vérification R2 : sujets des règles fidèles aux pages citées du livre', () => {
  const parId = new Map(EQUIPEMENTS_MACHARIAN.map(e => [e.id, e]));
  const armures = new Map(ARMURES_MACHARIAN.map(a => [a.id, a]));
  const mods = new Map(MODIFICATIONS_ARMURES_MACHARIAN.map(m => [m.id, m]));
  const augs = new Map(AUGMETIQUES_MACHARIAN.map(a => [a.id, a]));

  // p. 62 : le test de Tech Ardu (-20) est celui de l'utilisateur de l'auspex, pas du porteur de l'armure
  const darkshroud = armures.get('armure-flak-darkshroud');
  assert.match(darkshroud.resume, /l’utilisateur de l’auspex réussit un test de Tech Ardu \(-20\)/, '« if the wielder passes a Hard (-20) Tech Test » = l’utilisateur de l’auspex (p. 62)');
  assert.doesNotMatch(darkshroud.resume, /porteur réussit/, 'le test ne porte pas sur le porteur');

  // p. 19 : camouflage inadapté = -1 DR à la Discrétion du porteur, Avantage aux adversaires (Perception Vue)
  const fatigues = parId.get('tenues-de-combat');
  assert.match(fatigues.resume, /-1 DR à la Discrétion \(Furtivité\) du porteur/, '« Stealth Tests at -1 SL » se applique au porteur (p. 19)');
  assert.match(fatigues.resume, /avantage aux adversaires en Perception \(Vue\) pour le repérer/, '« opposed characters have Advantage in spotting » (p. 19)');
  assert.doesNotMatch(fatigues.resume, /désavantage à la Perception/, 'les adversaires ont l’avantage, pas un désavantage');

  // p. 36 : Stunned = Sonné (regles.js), pas Assourdi (Deafened)
  assert.match(parId.get('shot-adrenaline').resume, /soigne immédiatement l’état Sonné/, 'Adrenaline Shot soigne Sonné (p. 36)');
  assert.doesNotMatch(parId.get('shot-adrenaline').resume, /Assourdi/);
  assert.match(parId.get('de-tox').resume, /Sonné 1d10 minutes/, 'De-tox : test d’Endurance Intermédiaire (+0) ou Sonné 1d10 min (p. 36, cf. DT-474)');
  assert.doesNotMatch(parId.get('de-tox').resume, /Assourdi/);

  // p. 15 : « Rare Availability » du livre = Très rare (5 000 solars), pas le palier Scarce = Rare à 150 solars
  const holy = parId.get('texte-sacre');
  assert.match(holy.resume, /Livre Très rare \(Rare au tableau\) = qualité maître artisan ou ornemental, Exotique = les deux/, '« Books listed with Rare Availability » = Rare anglais = Très rare (p. 15, qualités p. 122)');
  assert.match(holy.resume, /icône sainte possible pour les Très rares ou Exotiques/, 'règle commune p. 15 : icône sainte pour Rare ou Exotic (p. 148)');
  assert.doesNotMatch(holy.resume, /Livre Rare =/, 'le palier « Rare » français (150 solars, Scarce) n’est pas visé');

  // p. 20 : +2 armure seulement contre les dangers mineurs ou majeurs liés au feu (pas les dangers mortels)
  const frf = parId.get('tenues-ignifugees');
  assert.match(frf.resume, /armes à lance-flammes/, 'Flamer = lance-flammes');
  assert.match(frf.resume, /dangers mineurs ou majeurs liés aux flammes ou à la brûlure/, '« Minor or Major Hazards » seulement (p. 20, renvoi p. 206)');
  assert.doesNotMatch(frf.resume, /Flamer/);

  // p. 23 + livre de base p. 145 : la combinaison confère les effets du synskin
  const aegis = parId.get('combinaison-aegis-umbral');
  assert.match(aegis.resume, /confère les effets du synskin/, '« grants the benefits of Synskin » (p. 23, renvoi p. 145)');
  assert.match(aegis.resume, /masque la signature thermique/, 'synskin : dissipe/masque la chaleur (p. 145)');
  assert.match(aegis.resume, /\+1 DR aux tests de Discrétion \(Furtivité\) si portée seule/, 'synskin : +1 DR en Discrétion (Furtivité) si seule (p. 145)');

  // p. 37 + livre de base p. 157 : les cuves traitent blessures, blessures critiques et séquelles (Injuries), pas les états
  for (const id of ['cuve-suspension-biochimique', 'cuve-suspension-cryogenique']) {
    assert.match(parId.get(id).resume, /blessures, blessures critiques et séquelles/, '« Wounds, Critical Wounds, and Injuries » = séquelles, pas états (p. 37, p. 157)');
    assert.doesNotMatch(parId.get(id).resume, /et états/, 'la cuve ne traite pas les états (Conditions)');
    assert.match(parId.get(id).resume, /soins de qualité excellente/, '« Excellent Quality Medical Care » (p. 157)');
  }

  // p. 65 : le blindage supplémentaire s'applique à toute pièce d'armure (sauf mesh pour le trait bruyant)
  assert.match(mods.get('blindage-supplementaire').resume, /toute pièce d’armure/, '« Armour pieces modified » = toute pièce (p. 65)');
  assert.match(mods.get('blindage-supplementaire').resume, /autre que le mesh/, '« any armour that is not Mesh gains the Loud Trait » (p. 65)');

  // p. 14 : prothèse simple sans bonus de DR aux tests liés
  assert.match(augs.get('prothese-simple').resume, /sans \+1 armure ni bonus de DR aux tests liés/, '« no bonus SL to related Tests » (p. 14)');

  // p. 41 : test de Tech Accessible (+20) en raccordant un auspex (ou similaire)
  assert.match(parId.get('augure-de-salut').resume, /auspex \(ou appareil similaire\) raccordé/, '« attach an Auspex or similar device » (p. 41)');

  // p. 31 : accélération du crâne interrogateur = Action + test de Tech (Sécurité) Accessible (+20)
  assert.match(parId.get('crane-interrogateur').resume, /dépenser une Action, test de Tech \(Sécurité\) Accessible \(\+20\)/, '« spending an Action to perform a Routine (+20) Tech (Security) Test » (p. 31)');

  // p. 32 : la fiche du crâne messager est en p. 32 (pas 32-33)
  assert.doesNotMatch(parId.get('crane-messager').resume, /32-33/);
  assert.match(parId.get('crane-messager').resume, /\(p\. 32\)/);

  // p. 63 : -2 aux dégâts des dangers en plus de l'armure (tenues industrielles)
  for (const id of ['combinaison-protection-legere', 'combinaison-protection-moyenne', 'combinaison-protection-lourde'])
    assert.match(armures.get(id).resume, /en plus de l’armure/, '« in addition to what the regular armour value would reduce » (p. 63)');

  // p. 38 : nomEn = titre complet de la fiche (« Adminstratum » du tableau est une coquille)
  assert.equal(parId.get('kit-sceau-notaire').nomEn, 'Adeptus Administratum Seal and Notary Kit', 'titre de la fiche p. 38 (tableau : « Adminstratum », coquille)');

  // p. 43 : « first Fumble » = première maladresse
  assert.match(parId.get('kit-entretien-armes').resume, /première maladresse/, 'Fumble = maladresse');
  assert.doesNotMatch(parId.get('kit-entretien-armes').resume, /échec critique/);
});

test('vocabulaire du dépôt : anglicismes et coquilles FR retirés du module', () => {
  const src = readFileSync(join(racine, 'imperium/donnees/protections-macharian.js'), 'utf8');
  for (const mot of ['Lore', 'Fortitude', 'Camaraderie', 'Médicale', 'Linguistiques', 'Haut Gothic', 'Gothic', 'battle dress', 'trooper', 'lasgun', 'quartermasters', 'medics', 'laborers', 'drawback', 'downtime', 'échec critique', 'de excellente', '6 front', 'Flamer', 'Assourdi', 'bonus de caractéristique'])
    assert.ok(!src.includes(mot), `anglicisme ou coquille restant dans le module : ${mot}`);
  // vocabulaire attendu : Endurance, Médicale→Médicae, Sociabilité, Érudition, Linguistique (Haut Gothique), lance-flammes, Sonné
  for (const mot of ['Endurance (Douleur)', 'Médicae', 'Sociabilité', 'Érudition (', 'Linguistique (Haut Gothique)', 'lance-flammes', 'Sonné'])
    assert.ok(src.includes(mot), `vocabulaire du dépôt attendu dans le module : ${mot}`);
});
