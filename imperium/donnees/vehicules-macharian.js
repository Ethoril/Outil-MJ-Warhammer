/**
 * Imperium Maledictum : catalogue des véhicules du Macharian Requisition Guide (MRG) :
 * tableau des coûts p. 71 (17 châssis) et statblocks p. 74-85 (aéronefs p. 74-77,
 * chenillés p. 78-80, marcheurs p. 81-82, roues p. 84-85), soit 17 châssis + 6 variantes
 * = 23 fiches.
 * Module de données pur : 0 import, aucun accès au DOM.
 *
 * Chaque valeur de jeu est relevée telle qu'imprimée (page PDF = page imprimée, citée dans
 * `source` ; statblocks et tableau des coûts lus dans macharian.raw.txt) : armures avant/côté,
 * vitesse, équipage, passagers, taille, traits, armes embarquées, coût (solars) et
 * disponibilité (tableau p. 71). Aucune valeur inventée, aucun texte du livre recopié :
 * `resume` est une paraphrase courte en français. Yards = mètres, même valeur sans conversion.
 *
 * Schéma d'une fiche, compatible avec `normaliserVehicule` (imperium/vehicules.js, lot I12,
 * schéma I20) :
 * `{ id, nom, nomEn, livre: 'Macharian Requisition Guide', page, source, type, armureAvant,
 *    armureCote, vitesse, equipageMin, passagersMax, taille, cout, disponibilite, traits,
 *    armes, varianteDe?, noteCoquille?, resume }`.
 * - `type` : vocabulaire de `TYPES_VEHICULE` (vehicules.js) — Wheeled 'roues', Tracked
 *   'chenilles', Walker 'marcheur', Flyer 'aeronef' (p. 74-85 : tous les Flyer MRG, dont le
 *   Jet Bike, sont des 'aeronef').
 * - `vitesse` : vocabulaire de `VITESSES_VEHICULE` — Slow 'lente', Medium 'normale',
 *   Fast 'rapide', Swift 'veloce'.
 * - `taille` : vocabulaire de `TAILLES` (regles.js) — Medium 'moyenne', Large 'grande',
 *   Enormous 'enorme'.
 * - `disponibilite` : traduction du tableau p. 71 — Common 'Commune', Scarce 'Rare',
 *   Rare 'Très rare', Exotic 'Exotique'.
 * - `traits` : `[{ id, valeur? }]`, ids anglais comme dans regles.js/vehicules.js.
 * - `armes` : armes embarquées, même schéma qu'une arme du catalogue
 *   `{ id, nom, nomEn, type: 'melee'|'tir', specialisation, degatsBase, ajouteBF, portee,
 *   chargeur, traits, resume }` (portée du vocabulaire de `PORTEES` regles.js ; mêlée =
 *   'immediate' ; spécialisations de tir : Long Guns → 'Tir (Arme longue)', Ordnance →
 *   'Tir (Artillerie)' (p. 99 du Livre de base). Coquilles MRG : Bolt, Launcher, Las et
 *   Solid Projectile imprimés p. 74 et 85 sont absents de la liste p. 99 ; Bolt est rangé en
 *   'Tir (Arme longue)', Launcher/Las/Solid Projectile en 'Tir (Artillerie)' d’après p. 133,
 *   et notés dans le `resume` de l’arme concernée.
 * - `varianteDe` : id de la fiche de base pour les 6 variantes.
 * - `cout`/`disponibilite` : colonne Cost/Avail du tableau p. 71 (affichage seul) ; les
 *   variantes sans ligne propre au tableau reprennent le coût de leur châssis, sauf la
 *   variante close du Sentinel (+10 %, p. 82).
 *
 * Coquilles internes du MRG relevées (texte prioritaire + note visible dans `noteCoquille`
 * et `resume`) :
 * - Sentinel « Enclosed Variant » (p. 82) : le Sentinel de base affiche 6/4, Fast, Open,
 *   mais le texte de la variante indique « augmente à 5/4 », « abaisse la vitesse à Medium »
 *   et « +10 % sur le coût » — le texte est retenu : armure 5/4, vitesse 'normale', sans
 *   trait open, coût 242 000.
 * - Ridgerunner « Mining Laser » (p. 85) : 12 dégâts retenus sur l'arme embarquée, contre
 *   18 pour le Mining Laser de l'armurerie MRG p. 51 (12 retenu ici, écart noté).
 * - Spécialisations de tir hors liste p. 99 du Livre de base : « Bolt » et « Launcher » du
 *   Valkyrie Sky Talon (p. 74), « Las » du laser minier et « Solid Projectile » de la
 *   mitrailleuse lourde du Ridgerunner (p. 85) — notées dans le `resume` des armes.
 */
const t = (id, valeur, niveau) => (valeur === undefined ? { id } : niveau === undefined ? { id, valeur } : { id, valeur, niveau }); // niveau : « majeur » d'un Inflict (état), absent = mineur
const figer = o => {
  if (o && typeof o === 'object' && !Object.isFrozen(o)) {
    for (const v of Object.values(o)) figer(v);
    Object.freeze(o);
  }
  return o;
};
const LIVRE = 'Macharian Requisition Guide';
const src = p => `Macharian p. ${p}`;
/** Arme embarquée de véhicule (schéma arme du catalogue, sans coût ni disponibilité). */
const arme = (id, nom, nomEn, type, specialisation, degatsBase, ajouteBF, portee, traits, resume) =>
  ({ id, nom, nomEn, type, specialisation, degatsBase, ajouteBF, portee, chargeur: null, traits, resume });

/** Catalogue complet : 17 châssis du tableau p. 71 + 6 variantes, dans l'ordre des pages 74-85. */
export const VEHICULES_MACHARIAN = Object.freeze([
  // --- Aéronefs (Flyer) ---
  // p. 74 : Valkyrie
  figer({
    id: 'valkyrie', nom: 'Valkyrie', nomEn: 'Valkyrie', livre: LIVRE, page: 74, source: src(74),
    type: 'aeronef', armureAvant: 12, armureCote: 8, vitesse: 'veloce', equipageMin: 4, passagersMax: 12, taille: 'grande',
    cout: 30000000, disponibilite: 'Rare', // tableau p. 71 : 30,000,000 Scarce
    traits: [t('rugged')],
    armes: [
      arme('valkyrie-multi-laser', 'Multi-laser (équipage)', 'Multi-Laser (Crew)', 'tir', 'Tir (Arme longue)', 8, false, 'extreme', [t('loud'), t('penetrating', 4), t('rapid-fire', 5)], 'Multi-laser : 8 dégâts, portée extrême, bruyant, perforant (4), Tir rapide (5) (p. 74).'),
      arme('valkyrie-bolter-lourd', 'Bolter lourd (équipage)', 'Heavy Bolter (Crew)', 'tir', 'Tir (Arme longue)', 10, false, 'longue', [t('loud'), t('penetrating', 5), t('rapid-fire', 3), t('spread')], 'Bolter lourd : 10 dégâts, longue portée, bruyant, perforant (5), Tir rapide (3), dispersion (p. 74).'),
      arme('valkyrie-missiles-hellstrike', 'Missiles hellstrike (équipage)', 'Hellstrike Missiles (Crew)', 'tir', 'Tir (Artillerie)', 16, false, 'extreme', [t('blast'), t('burst'), t('loud'), t('penetrating', 6)], 'Missiles hellstrike : 16 dégâts, portée extrême, souffle, rafale, bruyants, perforants (6) (p. 74).')
    ],
    resume: 'Transport de troupes aéroporté fortement armé : armure 12/8, véloce, équipage 4, 12 passagers, taille grande, 30 000 000 solars, Rare (tableau p. 71 : Scarce) ; robuste (deux jets de critique, garder le bas) ; armé d’un multi-laser, d’un bolter lourd et de missiles hellstrike (p. 74).'
  }),
  // p. 74 : Valkyrie Sky Talon (ligne propre du tableau p. 71)
  figer({
    id: 'valkyrie-sky-talon', nom: 'Valkyrie Sky Talon', nomEn: 'Valkyrie Sky Talon', livre: LIVRE, page: 74, source: src(74),
    type: 'aeronef', armureAvant: 12, armureCote: 8, vitesse: 'veloce', equipageMin: 2, passagersMax: 0, taille: 'grande',
    cout: 35000000, disponibilite: 'Très rare', // tableau p. 71 : 35,000,000 Rare
    traits: [t('cargo-hauler'), t('rugged')],
    armes: [
      arme('valkyrie-sky-talon-bolter-lourd', 'Bolter lourd (équipage)', 'Heavy Bolter (Crew)', 'tir', 'Tir (Arme longue)', 10, false, 'longue', [t('loud'), t('penetrating', 5), t('rapid-fire', 3), t('spread')], 'Bolter lourd : 10 dégâts, longue portée, bruyant, perforant (5), Tir rapide (3), dispersion (p. 74). Coquille p. 74 : spécialisation « Bolt » absente de la liste p. 99 du Livre de base, Tir (Arme longue) retenu.'),
      arme('valkyrie-sky-talon-missiles-hellstrike', 'Missiles hellstrike (équipage)', 'Hellstrike Missiles (Crew)', 'tir', 'Tir (Artillerie)', 16, false, 'extreme', [t('blast'), t('burst'), t('loud'), t('penetrating', 6)], 'Missiles hellstrike : 16 dégâts, portée extrême, souffle, rafale, bruyants, perforants (6) (p. 74). Coquille p. 74 : spécialisation « Launcher » absente de la liste p. 99 du Livre de base, Tir (Artillerie) retenu.')
    ],
    resume: 'Variante Sky Talon de la Valkyrie, ligne propre du tableau p. 71 (35 000 000, Rare) : armure 12/8, véloce, équipage 2, 0 passager, taille grande, 35 000 000 solars, Très rare ; porte-chargeur (peut sangler et larguer un véhicule de taille grande ou moins, ou un conteneur standard), robuste ; bolter lourd et missiles hellstrike (p. 74). Coquille p. 74 : « Ranged (Bolt) » et « Ranged (Launcher) » hors de la liste des spécialisations p. 99 du Livre de base.'
  }),
  // p. 75 : Jet Bike
  figer({
    id: 'jet-bike', nom: 'Motojet', nomEn: 'Jet Bike', livre: LIVRE, page: 75, source: src(75),
    type: 'aeronef', armureAvant: 6, armureCote: 5, vitesse: 'veloce', equipageMin: 1, passagersMax: 0, taille: 'moyenne',
    cout: 80000, disponibilite: 'Exotique', // tableau p. 71 : 80,000 Exotic
    traits: [t('high-ground'), t('maneuverable'), t('mount-options', 2), t('open')], // p. 75 : arme à distance d'encombrement 2
    armes: [],
    resume: 'Jet bike antigrav artisanal : armure 6/5, véloce, équipage 1, 0 passager, taille moyenne, 80 000 solars, Exotique (tableau p. 71) ; hauteur (avantage contre les ennemis en contrebas), maniable (+1 DR aux tests de Pilotage), peut recevoir une arme à distance d’encombrement 2, cockpit ouvert (pilote ciblable, pas d’armure du véhicule sur un critique équipage, test de Réflexes Intermédiaire (+0) à la perte de contrôle sinon éjection, opposition possible en mêlée) (p. 75).'
  }),
  // p. 76 : Landspeeder
  figer({
    id: 'landspeeder', nom: 'Patineur terrestre', nomEn: 'Landspeeder', livre: LIVRE, page: 76, source: src(76),
    type: 'aeronef', armureAvant: 6, armureCote: 6, vitesse: 'rapide', equipageMin: 1, passagersMax: 3, taille: 'moyenne',
    cout: 180000, disponibilite: 'Exotique', // tableau p. 71 : 180,000 Exotic
    traits: [t('maneuverable'), t('open')],
    armes: [],
    resume: 'Véhicule terrestre antigrav : armure 6/6, rapide, équipage 1, 3 passagers, taille moyenne, 180 000 solars, Exotique (tableau p. 71) ; maniable, compartiments ouverts (occupants ciblables, pas d’armure du véhicule sur un critique équipage, test de Réflexes Intermédiaire (+0) à la perte de contrôle sinon éjection, opposition possible en mêlée) (p. 76).'
  }),
  // p. 77 : profil de l'Aquila Lander (texte et variante Wings of Faith p. 76)
  figer({
    id: 'aquila-lander', nom: 'Transbordeur Aquila', nomEn: 'Aquila Lander', livre: LIVRE, page: 77, source: src(77),
    type: 'aeronef', armureAvant: 15, armureCote: 12, vitesse: 'rapide', equipageMin: 1, passagersMax: 7, taille: 'grande',
    cout: 90000000, disponibilite: 'Très rare', // tableau p. 71 : 90,000,000 Rare
    traits: [t('cargo'), t('maneuverable'), t('rugged')],
    armes: [
      arme('aquila-lander-bolter-lourd', 'Bolter lourd (équipage)', 'Heavy Bolter (Crew)', 'tir', 'Tir (Arme longue)', 10, false, 'longue', [t('loud'), t('penetrating', 5), t('rapid-fire', 3), t('spread')], 'Bolter lourd en nez d’appareil : 10 dégâts, longue portée, bruyant, perforant (5), Tir rapide (3), dispersion (p. 77).')
    ],
    resume: 'Nef surface-orbite (profil p. 77 ; texte et variante « Wings of Faith » p. 76) : armure 15/12, rapide, équipage 1, 7 passagers, taille grande, 90 000 000 solars, Très rare (tableau p. 71) ; soute de 250 encombrement ou 7 personnes, maniable, robuste ; bolter lourd en nez (p. 77).'
  }),
  // p. 76 : variante 'Wings of Faith' de l’Aquila Lander (mêmes statistiques, texte p. 76)
  figer({
    id: 'aquila-wings-of-faith', nom: 'Transbordeur Aquila « Ailes de la Foi »', nomEn: "Aquila Lander 'Wings of Faith'", livre: LIVRE, page: 76, source: src(76),
    type: 'aeronef', armureAvant: 15, armureCote: 12, vitesse: 'rapide', equipageMin: 1, passagersMax: 7, taille: 'grande',
    cout: 90000000, disponibilite: 'Très rare', // pas de ligne propre au tableau p. 71 : coût du châssis
    traits: [t('cargo'), t('maneuverable'), t('rugged')],
    armes: [
      arme('aquila-wings-of-faith-bolter-lourd', 'Bolter lourd (équipage)', 'Heavy Bolter (Crew)', 'tir', 'Tir (Arme longue)', 10, false, 'longue', [t('loud'), t('penetrating', 5), t('rapid-fire', 3), t('spread')], 'Bolter lourd en nez d’appareil : 10 dégâts, longue portée, bruyant, perforant (5), Tir rapide (3), dispersion (p. 76).')
    ],
    varianteDe: 'aquila-lander',
    resume: 'Variante « Wings of Faith » : mêmes statistiques que l’Aquila Lander (p. 76), coût du châssis (pas de ligne au tableau p. 71) ; autonomie réduite d’environ 30 % et flammes aux évents d’ailes : tout personnage immédiatement sur les côtés ou à l’arrière d’un Lander en marche est traité comme touché par un lance-flammes de main (p. 76).'
  }),
  // p. 77 : Arvus Lighter
  figer({
    id: 'arvus-lighter', nom: 'Lighter Arvus', nomEn: 'Arvus Lighter', livre: LIVRE, page: 77, source: src(77),
    type: 'aeronef', armureAvant: 14, armureCote: 10, vitesse: 'rapide', equipageMin: 1, passagersMax: 12, taille: 'grande',
    cout: 50000000, disponibilite: 'Rare', // tableau p. 71 : 50,000,000 Scarce
    traits: [t('cargo'), t('rugged')],
    armes: [],
    resume: 'Navette utilitaire surface-orbite désarmée : armure 14/10, rapide, équipage 1, 12 passagers, taille grande, 50 000 000 solars, Rare (tableau p. 71) ; soute de 300 encombrement ou 12 personnes, robuste (p. 77).'
  }),
  // p. 77 : variante 'Little Grox' de l’Arvus Lighter
  figer({
    id: 'arvus-little-grox', nom: 'Lighter Arvus « Petit Grox »', nomEn: "Arvus Lighter 'Little Grox'", livre: LIVRE, page: 77, source: src(77),
    type: 'aeronef', armureAvant: 14, armureCote: 10, vitesse: 'rapide', equipageMin: 1, passagersMax: 0, taille: 'grande',
    cout: 50000000, disponibilite: 'Rare', // pas de ligne propre au tableau p. 71 : coût du châssis
    traits: [t('cargo'), t('rugged')],
    armes: [],
    varianteDe: 'arvus-lighter',
    resume: 'Variante « Little Grox » : sièges passagers, une bonne partie de l’armure et les systèmes de sécurité retirés ; soute +100 encombrement, passagers ramenés à 0 (p. 77). La réduction d’armure n’est pas chiffrée par le texte : armure de base 14/10 conservée. Coût du châssis (pas de ligne au tableau p. 71) (p. 77).'
  }),

  // --- Chenillés (Tracked) ---
  // p. 78 : Chimera
  figer({
    id: 'chimera', nom: 'Chimère', nomEn: 'Chimera', livre: LIVRE, page: 78, source: src(78),
    type: 'chenilles', armureAvant: 14, armureCote: 8, vitesse: 'rapide', equipageMin: 3, passagersMax: 12, taille: 'grande',
    cout: 4200000, disponibilite: 'Rare', // tableau p. 71 : 4,200,000 Scarce
    traits: [t('armoured-tracks'), t('rugged'), t('sturdy-tracks')],
    armes: [
      arme('chimera-bolter-lourd', 'Bolter lourd (équipage)', 'Heavy Bolter (Crew)', 'tir', 'Tir (Arme longue)', 10, false, 'longue', [t('loud'), t('penetrating', 5), t('rapid-fire', 3), t('spread')], 'Bolter lourd : 10 dégâts, longue portée, bruyant, perforant (5), Tir rapide (3), dispersion (p. 78).'),
      arme('chimera-multi-laser', 'Multi-laser (équipage)', 'Multi-Laser (Crew)', 'tir', 'Tir (Arme longue)', 8, false, 'extreme', [t('loud'), t('penetrating', 4), t('rapid-fire', 5)], 'Multi-laser : 8 dégâts, portée extrême, bruyant, perforant (4), Tir rapide (5) (p. 78).'),
      arme('chimera-batterie-lasguns', 'Batterie de fusils laser (6x passager)', 'Lasgun Battery (6x Passenger)', 'tir', 'Tir (Arme longue)', 6, false, 'longue', [t('burst'), t('loud'), t('reliable')], 'Tirs de sabord des passagers : 6 dégâts, longue portée, rafale, bruyants, fiables (p. 78).')
    ],
    resume: 'Transport de troupes chenillé : armure 14/8, rapide, équipage 3, 12 passagers, taille grande, 4 200 000 solars, Rare (tableau p. 71) ; chenilles blindées (ignore le premier critique moteur, réarmé après réparation), robuste, chenilles tout-terrain ; bolter lourd, multi-laser et batterie de lasguns des passagers, armes de l’équipage remplaçables par toute arme Lourde (p. 78).'
  }),
  // p. 79 : Crassus
  figer({
    id: 'crassus', nom: 'Crassus', nomEn: 'Crassus', livre: LIVRE, page: 79, source: src(79),
    type: 'chenilles', armureAvant: 16, armureCote: 14, vitesse: 'normale', equipageMin: 4, passagersMax: 20, taille: 'enorme',
    cout: 5000000, disponibilite: 'Très rare', // tableau p. 71 : 5,000,000 Rare
    traits: [t('armoured-tracks'), t('rugged'), t('sturdy-tracks')],
    armes: [
      arme('crassus-bolters-lourds', 'Bolters lourds (4x équipage)', 'Heavy Bolters (4x Crew)', 'tir', 'Tir (Artillerie)', 10, false, 'longue', [t('heavy', 4), t('penetrating', 5), t('loud'), t('rapid-fire', 3), t('spread')], 'Quatre bolters lourds : 10 dégâts, longue portée, lourds (4), perforants (5), bruyants, Tir rapide (3), dispersion (p. 79).')
    ],
    resume: 'Transport de troupes surblindé : armure 16/14, vitesse normale, équipage 4, 20 passagers, taille énorme, 5 000 000 solars, Très rare (tableau p. 71) ; chenilles blindées, robuste, tout-terrain ; peut monter jusqu’à quatre armes lourdes, dont quatre bolters lourds (p. 79).'
  }),
  // p. 80 : Hellhound (texte de la variante Bane Wolf p. 79)
  figer({
    id: 'hellhound', nom: 'Chien des enfers', nomEn: 'Hellhound', livre: LIVRE, page: 80, source: src(80),
    type: 'chenilles', armureAvant: 14, armureCote: 8, vitesse: 'rapide', equipageMin: 3, passagersMax: 0, taille: 'grande',
    cout: 4500000, disponibilite: 'Très rare', // tableau p. 71 : 4,500,000 Rare
    traits: [t('armoured-tracks'), t('rugged'), t('sturdy-tracks'), t('volatile-cargo')],
    armes: [
      arme('hellhound-bolter-lourd', 'Bolter lourd (équipage)', 'Heavy Bolter (Crew)', 'tir', 'Tir (Arme longue)', 10, false, 'longue', [t('loud'), t('penetrating', 5), t('rapid-fire', 3), t('spread')], 'Bolter lourd de caisse : 10 dégâts, longue portée, bruyant, perforant (5), Tir rapide (3), dispersion (p. 80).'),
      arme('hellhound-canon-inferno', 'Canon inferno (équipage)', 'Inferno Cannon (Crew)', 'tir', 'Tir (Arme longue)', 12, false, 'moyenne', [t('flamer'), t('inflict', 'enflamme', 'majeur'), t('loud'), t('penetrating', 2)], 'Canon inferno de tourelle : 12 dégâts, moyenne portée, lance-flammes, enflamme (majeur), bruyant, perforant (2) (p. 80).')
    ],
    resume: 'Char d’assaut rapproché : armure 14/8, rapide, équipage 3, 0 passager, taille grande, 4 500 000 solars, Très rare (tableau p. 71) ; chenilles blindées, robuste, tout-terrain, cargaison volatile (sur un critique « détruit », l’explosion touche toute la zone) ; bolter lourd et canon inferno (p. 80).'
  }),
  // p. 79 : variante 'Bane Wolf' du Hellhound
  figer({
    id: 'hellhound-bane-wolf', nom: 'Chien des enfers « Bane Wolf »', nomEn: "Hellhound 'Bane Wolf'", livre: LIVRE, page: 79, source: src(79),
    type: 'chenilles', armureAvant: 14, armureCote: 8, vitesse: 'rapide', equipageMin: 3, passagersMax: 0, taille: 'grande',
    cout: 4500000, disponibilite: 'Très rare', // pas de ligne propre au tableau p. 71 : coût du châssis
    traits: [t('armoured-tracks'), t('rugged'), t('sturdy-tracks'), t('volatile-cargo')],
    armes: [
      arme('hellhound-bane-wolf-canon-chimique', 'Canon chimique (équipage)', 'Chem-Cannon (Crew)', 'tir', 'Tir (Arme longue)', 12, false, 'moyenne', [t('flamer'), t('inflict', 'empoisonne', 'majeur'), t('loud'), t('penetrating', 2)], 'Canon chimique : même profil que le canon inferno (12 dégâts, moyenne portée, lance-flammes, bruyant, perforant (2)) mais empoisonne (majeur) au lieu d’enflammer (p. 79-80).'),
      arme('hellhound-bane-wolf-multi-melta', 'Multi-melta (équipage)', 'Multi-melta (Crew)', 'tir', 'Tir (Artillerie)', 16, false, 'longue', [t('blast'), t('heavy', 4), t('loud'), t('rend', 5), t('two-handed')], 'Multi-melta : 16 dégâts, longue portée, souffle, lourd (4), bruyant, déchirant (5), deux mains (profil de l’armurerie p. 51, renvoyé p. 79 et 53).')
    ],
    varianteDe: 'hellhound',
    resume: 'Variante « Bane Wolf » : mêmes statistiques que le Hellhound (p. 80), coût du châssis (pas de ligne au tableau p. 71) ; remplace le canon inferno par un canon chimique (même profil mais Empoisonné au lieu d’Enflammé) et le bolter lourd par un multi-melta (p. 79, profil p. 51).'
  }),
  // p. 80 : Taurox
  figer({
    id: 'taurox', nom: 'Taurox', nomEn: 'Taurox', livre: LIVRE, page: 80, source: src(80),
    type: 'chenilles', armureAvant: 12, armureCote: 8, vitesse: 'veloce', equipageMin: 2, passagersMax: 10, taille: 'grande',
    cout: 3500000, disponibilite: 'Très rare', // tableau p. 71 : 3,500,000 Rare
    traits: [t('maneuverable'), t('rugged'), t('sturdy-tracks')],
    armes: [
      arme('taurox-autocanons-jumeles', 'Autocanons jumelés (équipage)', 'Paired Autocannons (Crew)', 'tir', 'Tir (Arme longue)', 10, false, 'extreme', [t('loud'), t('penetrating', 4), t('rapid-fire', 2)], 'Autocanons jumelés de caisse : 10 dégâts, portée extrême, bruyants, perforants (4), Tir rapide (2) (p. 80).')
    ],
    resume: 'Transport chenillé rapide : armure 12/8, véloce, équipage 2, 10 passagers, taille grande, 3 500 000 solars, Très rare (tableau p. 71) ; maniable, robuste, chenilles tout-terrain ; autocanons jumelés (p. 80).'
  }),

  // --- Marcheurs (Walker) ---
  // p. 81 : Strider
  figer({
    id: 'strider', nom: 'Marcheur', nomEn: 'Strider', livre: LIVRE, page: 81, source: src(81),
    type: 'marcheur', armureAvant: 5, armureCote: 4, vitesse: 'rapide', equipageMin: 1, passagersMax: 1, taille: 'moyenne',
    cout: 110000, disponibilite: 'Rare', // tableau p. 71 : 110,000 Scarce
    traits: [t('high-ground'), t('maneuverable'), t('open')],
    armes: [],
    resume: 'Marcheur bipède : armure 5/4, rapide, équipage 1, 1 passager, taille moyenne, 110 000 solars, Rare (tableau p. 71) ; hauteur, maniable, compartiments ouverts (occupants ciblables, pas d’armure du véhicule sur un critique équipage, test de Réflexes Intermédiaire (+0) à la perte de contrôle sinon éjection, opposition possible en mêlée) (p. 81).'
  }),
  // p. 81 : variante Marshstrider du Strider
  figer({
    id: 'strider-marshstrider', nom: 'Marcheur « Marshstrider »', nomEn: "Strider 'Marshstrider'", livre: LIVRE, page: 81, source: src(81),
    type: 'marcheur', armureAvant: 2, armureCote: 2, vitesse: 'rapide', equipageMin: 1, passagersMax: 0, taille: 'moyenne',
    cout: 110000, disponibilite: 'Rare', // pas de ligne propre au tableau p. 71 : coût du châssis
    traits: [t('high-ground'), t('maneuverable'), t('open'), t('cargo')],
    armes: [],
    varianteDe: 'strider',
    resume: 'Variante « Marshstrider » (mondes marécageux) : armure 2/2, 0 passager, soute de 50 encombrement (p. 81) ; reste du profil identique au Strider (p. 81), coût du châssis (pas de ligne au tableau p. 71). Trait cargo (soute) ; marcheur : ses critiques suivent la table des marcheurs, sans résultat « cargaison » (MRG p. 73).'
  }),
  // p. 81 : variante Vigilite Compliance Platform du Strider
  figer({
    id: 'strider-compliance-platform', nom: 'Marcheur « Plateforme de conformité Vigilite »', nomEn: "Strider 'Vigilite Compliance Platform'", livre: LIVRE, page: 81, source: src(81),
    type: 'marcheur', armureAvant: 5, armureCote: 4, vitesse: 'normale', equipageMin: 1, passagersMax: 1, taille: 'moyenne',
    cout: 110000, disponibilite: 'Rare', // pas de ligne propre au tableau p. 71 : coût du châssis
    traits: [t('high-ground'), t('maneuverable'), t('mount-options', 3), t('open')], // p. 81 : « can mount a single Encumbrance 3 weapon »
    armes: [],
    varianteDe: 'strider',
    resume: 'Variante « Vigilite Compliance Platform » : projecteurs puissants, haut-parleur géant et plateforme de détention pour deux infractionnistes ; peut monter une arme d’encombrement 3 pour disperser les foules (mitrailleuse lourde préférée des Vigilites) ; le poids abaisse la vitesse à normale (p. 81). Coût du châssis (pas de ligne au tableau p. 71).'
  }),
  // p. 82 : Sentinel
  figer({
    id: 'sentinel', nom: 'Sentinelle', nomEn: 'Sentinel', livre: LIVRE, page: 82, source: src(82),
    type: 'marcheur', armureAvant: 6, armureCote: 4, vitesse: 'rapide', equipageMin: 2, passagersMax: 0, taille: 'moyenne',
    cout: 220000, disponibilite: 'Très rare', // tableau p. 71 : 220,000 Rare
    traits: [t('high-ground'), t('maneuverable'), t('mount-options', 3), t('open'), t('rugged')], // p. 82 : arme à distance d'encombrement 3
    armes: [],
    resume: 'Marcheur bipède tout-terrain : armure 6/4, rapide, équipage 2, 0 passager, taille moyenne, 220 000 solars, Très rare (tableau p. 71) ; hauteur, maniable, peut recevoir une arme à distance d’encombrement 3 et une tronçonneuse de sentinelle (avec allonge) ou un élévateur, compartiments ouverts, robuste (p. 82).'
  }),
  // p. 82 : variante Enclosed du Sentinel — coquille : le texte prime (armure 5/4, vitesse normale, +10 %)
  figer({
    id: 'sentinel-enclosed', nom: 'Sentinelle « Variante close »', nomEn: "Sentinel 'Enclosed Variant'", livre: LIVRE, page: 82, source: src(82),
    type: 'marcheur', armureAvant: 5, armureCote: 4, vitesse: 'normale', equipageMin: 2, passagersMax: 0, taille: 'moyenne',
    cout: 242000, disponibilite: 'Très rare', // p. 82 : +10 % sur le coût de base (220 000 x 1,10)
    traits: [t('high-ground'), t('maneuverable'), t('mount-options', 3), t('rugged')], // open retiré (p. 82)
    armes: [],
    varianteDe: 'sentinel',
    noteCoquille: 'Coquille MRG p. 82 : le Sentinel de base affiche 6/4 mais le texte Enclosed indique « augmente à 5/4 » (5/4 retenu selon le texte).',
    resume: 'Variante close : cabine blindée protégeant des environnements dangereux et des tirs ; retire le trait Open, armure portée à 5/4, vitesse abaissée à normale, coût +10 % (242 000 solars) (p. 82). Coquille MRG p. 82 : le Sentinel de base affiche 6/4 mais le texte Enclosed indique « augmente à 5/4 » (5/4 retenu selon le texte).'
  }),

  // --- Roues (Wheeled) ---
  // p. 84 : Cargo-8
  figer({
    id: 'cargo-8', nom: 'Cargo-8', nomEn: 'Cargo-8', livre: LIVRE, page: 84, source: src(84),
    type: 'roues', armureAvant: 10, armureCote: 8, vitesse: 'lente', equipageMin: 2, passagersMax: 8, taille: 'grande',
    cout: 100000, disponibilite: 'Commune', // tableau p. 71 : 100,000 Common
    traits: [t('cargo'), t('rugged'), t('sluggish')],
    armes: [
      arme('cargo-8-autocanons-jumeles', 'Autocanons jumelés (équipage)', 'Paired Autocannons (Crew)', 'tir', 'Tir (Arme longue)', 10, false, 'extreme', [t('loud'), t('penetrating', 4), t('rapid-fire', 2)], 'Autocanons jumelés : 10 dégâts, portée extrême, bruyants, perforants (4), Tir rapide (2) (p. 84).')
    ],
    resume: 'Camion huit-roues : armure 10/8, lent au départ (vitesse qui monte d’un cran à chaque tour où il a été déplacé, jusqu’à rapide), équipage 2, 8 passagers, taille grande, 100 000 solars, Commune (tableau p. 71) ; soute de 200 encombrement ou 8 personnes (idem pour chaque conteneur tracté, jusqu’à quatre), robuste, lent (p. 84).'
  }),
  // p. 84 : Goliath Truck
  figer({
    id: 'goliath-truck', nom: 'Camion Goliath', nomEn: 'Goliath Truck', livre: LIVRE, page: 84, source: src(84),
    type: 'roues', armureAvant: 12, armureCote: 8, vitesse: 'normale', equipageMin: 2, passagersMax: 8, taille: 'grande',
    cout: 1500000, disponibilite: 'Rare', // tableau p. 71 : 1,500,000 Scarce
    traits: [t('rugged'), t('open-passengers')], // p. 84 : « Open (Passengers) » — variante du moteur : seul un PASSAGER touché n'ajoute pas l'armure du véhicule (l'équipage, si)
    armes: [
      arme('goliath-truck-mitrailleuse-lourde', 'Mitrailleuse lourde (passager)', 'Heavy Stubber (Passenger)', 'tir', 'Tir (Arme longue)', 8, false, 'extreme', [t('loud'), t('penetrating', 3), t('rapid-fire', 4)], 'Mitrailleuse lourde : 8 dégâts, portée extrême, bruyante, perforante (3), Tir rapide (4) (p. 84).'),
      arme('goliath-truck-autocanons-jumeles', 'Autocanons jumelés (équipage)', 'Twin-Autocannons (Crew)', 'tir', 'Tir (Arme longue)', 10, false, 'extreme', [t('loud'), t('penetrating', 4), t('rapid-fire', 4)], 'Autocanons jumelés : 10 dégâts, portée extrême, bruyants, perforants (4), Tir rapide (4) (p. 84).')
    ],
    resume: 'Véhicule de transport tout-terrain très protégé (permasteel, étanchéité) : armure 12/8, vitesse normale, équipage 2, 8 passagers, taille grande, 1 500 000 solars, Rare (tableau p. 71) ; robuste, compartiment passagers ouvert (équipage et passagers ciblables directement, pas d’armure du véhicule sur un critique équipage/passagers pour un passager, test de Réflexes Intermédiaire (+0) à la perte de contrôle sinon éjection, opposition possible en mêlée) ; mitrailleuse lourde et autocanons jumelés (p. 84).'
  }),
  // p. 84 : Ground Car
  figer({
    id: 'ground-car', nom: 'Voiture terrestre', nomEn: 'Ground Car', livre: LIVRE, page: 84, source: src(84),
    type: 'roues', armureAvant: 5, armureCote: 5, vitesse: 'rapide', equipageMin: 1, passagersMax: 6, taille: 'grande',
    cout: 50000, disponibilite: 'Rare', // tableau p. 71 : 50,000 Scarce
    traits: [t('cargo'), t('frail')],
    armes: [],
    resume: 'Voiture civile : armure 5/5, rapide, équipage 1, 6 passagers, taille grande, 50 000 solars, Rare (tableau p. 71) ; soute de 30 encombrement ou 3 passagers supplémentaires dans la gêne, frêle (sur un critique, deux jets et garder le pire) ; une arme montée réduit les passagers de 3, limitée aux armes Lourde (3) ou moins (p. 84).'
  }),
  // p. 85 : Quad Bike
  figer({
    id: 'quadbike', nom: 'Quad', nomEn: 'Quad Bike', livre: LIVRE, page: 85, source: src(85),
    type: 'roues', armureAvant: 5, armureCote: 4, vitesse: 'rapide', equipageMin: 1, passagersMax: 1, taille: 'moyenne',
    cout: 3000, disponibilite: 'Commune', // tableau p. 71 : 3,000 Common
    traits: [t('maneuverable'), t('mount-options', 3), t('rugged')], // p. 85 : arme à distance d'encombrement 3
    armes: [],
    resume: 'Quad tout-terrain : armure 5/4, rapide, équipage 1, 1 passager, taille moyenne, 3 000 solars, Commune (tableau p. 71) ; maniable, peut recevoir une arme à distance d’encombrement 3, robuste (p. 85).'
  }),
  // p. 85 : Ridgerunner — écart noté sur le laser minier (12 dégâts p. 85 contre 18 en armurerie p. 51)
  figer({
    id: 'ridgerunner', nom: 'Ridgerunner', nomEn: 'Ridgerunner', livre: LIVRE, page: 85, source: src(85),
    type: 'roues', armureAvant: 7, armureCote: 5, vitesse: 'rapide', equipageMin: 3, passagersMax: 2, taille: 'grande',
    cout: 120000, disponibilite: 'Rare', // tableau p. 71 : 120,000 Scarce
    traits: [t('auspex-suite'), t('rugged'), t('sturdy-wheels')],
    armes: [
      arme('ridgerunner-mitrailleuse-lourde', 'Mitrailleuse lourde (équipage)', 'Heavy Stubber (Crew)', 'tir', 'Tir (Artillerie)', 8, false, 'extreme', [t('loud'), t('penetrating', 3), t('rapid-fire', 4)], 'Mitrailleuse lourde : 8 dégâts, portée extrême, bruyante, perforante (3), Tir rapide (4) ; spécialisation « Solid Projectile » absente de la liste p. 99 du Livre de base, Tir (Artillerie) retenu d’après p. 133 (p. 85).'),
      arme('ridgerunner-laser-minier', 'Laser minier (passager)', 'Mining Laser (Passenger)', 'tir', 'Tir (Artillerie)', 12, false, 'longue', [t('loud'), t('penetrating', 8)], 'Laser minier embarqué : 12 dégâts, longue portée, bruyant, perforant (8) (p. 85). Coquille p. 85 : spécialisation « Las » absente de la liste p. 99 du Livre de base, Tir (Artillerie) retenu. Écart MRG p. 51/85 : 12 dégâts sur le Ridgerunner p. 85 contre 18 en armurerie p. 51 (12 retenu ici).')
    ],
    noteCoquille: 'Écart MRG p. 51/85 : 12 dégâts sur le Ridgerunner p. 85 contre 18 en armurerie p. 51 (12 retenu ici).',
    resume: 'Buggy d’exploration rapide et solide : armure 7/5, rapide, équipage 3, 2 passagers, taille grande, 120 000 solars, Rare (tableau p. 71) ; suite auspex (auspex portée extrême, multicompasse, vox), robuste, roues tout-terrain ; mitrailleuse lourde et laser minier (p. 85). Écart MRG p. 51/85 : 12 dégâts sur le Ridgerunner p. 85 contre 18 en armurerie p. 51 (12 retenu ici).'
  })
]);
