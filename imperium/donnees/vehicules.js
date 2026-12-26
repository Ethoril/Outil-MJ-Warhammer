/**
 * Imperium Maledictum : catalogue des véhicules du Livre de base (Core Book p. 226 :
 * Cargo Hauler, Motorbike) et de l'Adeptus Mechanicus Player's Guide (Mechanicus Joueur
 * p. 104-111 : Archaeopter + 3 patrons p. 105, Terrax Pattern Termite Assault Drill p. 106,
 * Onager Dunecrawler p. 106-107 + 3 options d'armes secondaires p. 107, Ironstrider
 * Ballistarius et Sydonian Dragoon p. 108-109, Skorpius Dunerider p. 110-111 et Skorpius
 * Disintegrator p. 111).
 * Module de données pur : 0 import, aucun accès au DOM.
 *
 * Chaque valeur de jeu est relevée telle qu'imprimée (page PDF = page imprimée, citée dans
 * `source` ; statblocks lus dans les extractions raw des livres) : armures avant/côté,
 * vitesse, équipage, passagers, taille, traits, armes embarquées, options d'armement,
 * coût (solars) et disponibilité. Aucune valeur inventée, aucun texte du livre recopié :
 * `resume` est une paraphrase courte en français. Yards = mètres, même valeur sans conversion.
 *
 * Schéma d'une fiche, compatible avec `normaliserVehicule` (imperium/vehicules.js, lot I12) :
 * `{ id, nom, nomEn, livre, page, source, type, armureAvant, armureCote, vitesse, equipageMin,
 *    passagersMax, taille, cout, disponibilite, traits, armes, options?, varianteDe?,
 *    noteCoquille?, resume }`.
 * - `type` : vocabulaire de `TYPES_VEHICULE` (vehicules.js) — Wheeled 'roues', Tracked
 *   'chenilles', Walker 'marcheur', Flyer 'aeronef' (les Skorpius « Flyer (Hovercraft) » sont
 *   des 'aeronef' avec le trait `hovercraft`, PL p. 111 ; les antigrav sont des aéronefs, PL p. 103).
 * - `vitesse` : vocabulaire de `VITESSES_VEHICULE` — Slow 'lente', Normal 'normale',
 *   Fast 'rapide', Swift 'veloce' (p. 226 : Swift traverse jusqu'à 3 Zones avec son déplacement).
 * - `taille` : vocabulaire de `TAILLES` (regles.js) — Medium 'moyenne', Large 'grande'.
 * - `traits` : `[{ id, valeur? }]`, ids anglais comme dans regles.js/armes-core.js.
 * - `armes` : armes embarquées, même schéma qu'une arme du catalogue
 *   `{ id, nom, nomEn, type: 'melee'|'tir', specialisation, degatsBase, ajouteBF, portee,
 *   chargeur, traits, resume }` (portée du vocabulaire de `PORTEES` regles.js ; mêlée = 'immediate').
 * - `options` : armes secondaires au choix (une seule retenue en jeu, ex. « Choose one » p. 106-107).
 * - `varianteDe` : id de la fiche de base pour les patrons/variantes (Archaeopter p. 105).
 * - `cout` (solars) et `disponibilite` : colonne Cost des profils et tableau des coûts p. 103
 *   pour le Mechanicus Joueur (Exotic 'Exotique' ; pour les membres de l'Adeptus Mechanicus,
 *   considérer Rare 'Très rare', texte p. 103) ; absents du Core Book p. 226 = null.
 * - Trait « Secrets of Mars » (PL p. 103) : tous les véhicules de ce roster portent
 *   `secrets-of-mars` — Désavantage hors faction Adeptus Mechanicus ou sans la connaissance
 *   interdite pour piloter, manier, réparer ou modifier le véhicule.
 *
 * Coquilles internes du livre relevées (note dans `noteCoquille` et `resume`) : la troisième
 * arme du Skorpius Disintegrator (p. 111) imprime « Cognis » en trop dans sa liste de traits,
 * devant « Loud » (Secrets of Mars imprimé en fin de ligne, retenu) ; la mitrailleuse lourde
 * du Cargo Hauler (p. 226) imprime « Ranged (Solid Projectile) », spécialisation absente de la
 * liste p. 99 (« Tir (Artillerie) » / Ordnance retenu d'après p. 133).
 */
const figer = o => {
  if (Array.isArray(o.traits)) o.traits = Object.freeze(o.traits.map(tr => Object.freeze(tr)));
  if (Array.isArray(o.armes)) o.armes = Object.freeze(o.armes.map(a => figer(a)));
  if (Array.isArray(o.options)) o.options = Object.freeze(o.options.map(a => figer(a)));
  return Object.freeze(o);
};
const t = (id, valeur) => (valeur === undefined ? { id } : { id, valeur });
/** Trait « Secrets of Mars » (PL p. 103), porté par tous les véhicules de ce roster. */
const som = () => t('secrets-of-mars');
/** Arme embarquée de véhicule (schéma arme du catalogue, sans coût ni disponibilité). */
const arme = (id, nom, nomEn, type, specialisation, degatsBase, ajouteBF, portee, traits, resume) =>
  ({ id, nom, nomEn, type, specialisation, degatsBase, ajouteBF, portee, chargeur: null, traits, resume });

/** Catalogue complet : Core Book p. 226 puis Mechanicus Joueur p. 104-111. */
export const VEHICULES_CATALOGUE = Object.freeze([
  // --- Core Book p. 226 ---
  figer({
    id: 'cargo-hauler', nom: 'Porteur de cargaison', nomEn: 'Cargo Hauler', livre: 'Livre de base', page: 226, source: 'Livre de base p. 226',
    type: 'roues', armureAvant: 10, armureCote: 6, vitesse: 'lente', equipageMin: 1, passagersMax: 3, taille: 'grande',
    cout: null, disponibilite: null,
    traits: [t('cargo'), t('rugged'), t('sluggish')],
    armes: [
      arme('cargo-hauler-mitrailleuse-lourde', 'Mitrailleuse lourde (passager)', 'Heavy Stubber (Passenger)', 'tir', 'Tir (Artillerie)', 8, false, 'extreme', [t('loud'), t('penetrating', 3), t('rapid-fire', 4)], 'Mitrailleuse lourde montée en sabord pour un passager : 8 dégâts, portée extrême, bruyante, perforante (3), rafales (4) (p. 226).')
    ],
    noteCoquille: 'Coquille Livre de base p. 226 : la mitrailleuse lourde (passager) imprime « Ranged (Solid Projectile) », spécialisation absente de la liste p. 99 ; « Tir (Artillerie) » (Ordnance) retenu d’après p. 133.',
    resume: 'Camion blindé à roues : armure 10/6, équipage 1, 3 passagers, taille grande ; lent au démarrage (vitesse augmentant d’un cran à chaque tour où il a été déplacé, jusqu’à rapide), soute de 200 encombrement ou 8 personnes, robuste (deux jets de critique, garder le bas) (p. 226).'
  }),
  figer({
    id: 'motorbike', nom: 'Moto', nomEn: 'Motorbike', livre: 'Livre de base', page: 226, source: 'Livre de base p. 226',
    type: 'roues', armureAvant: 6, armureCote: 3, vitesse: 'veloce', equipageMin: 1, passagersMax: 1, taille: 'moyenne',
    cout: null, disponibilite: null,
    traits: [t('maneuverable'), t('open')],
    armes: [],
    resume: 'Moto à roues : armure 6/3, très véloce (jusqu’à 3 Zones par déplacement), équipage 1, 1 passager, taille moyenne ; maniable (+1 DR aux tests de Pilotage), compartiments ouverts (occupants ciblables, pas d’armure du véhicule sur un critique équipage, test de Réflexes Intermédiaire (+0) à la perte de contrôle sinon éjection, opposition possible en mêlée) (p. 226).'
  }),

  // --- Mechanicus Joueur p. 104 : Archaeopter de base ---
  figer({
    id: 'archaeopter', nom: 'Archéoptère', nomEn: 'Archaeopter', livre: 'Mechanicus Joueur', page: 104, source: 'Mechanicus Joueur p. 104',
    type: 'aeronef', armureAvant: 10, armureCote: 8, vitesse: 'veloce', equipageMin: 1, passagersMax: 2, taille: 'grande',
    cout: 95000000, disponibilite: 'Exotique',
    traits: [t('hardwired-crew-pilot'), t('maneuverable'), t('multi-spectrum-countermeasures'), som()],
    armes: [
      arme('archaeopter-mitrailleuse-lourde-cognis-jumelee', 'Mitrailleuse lourde cognis jumelée (pilote Pteraxii)', 'Twin Cognis Heavy Stubber (Pteraxii Pilot)', 'tir', 'Tir (Arme longue)', 10, false, 'extreme', [t('loud'), som(), t('penetrating', 3), t('rapid-fire', 8), t('reliable')], 'Deux mitrailleuses lourdes cognis jumelées servies par le pilote Pteraxii : 10 dégâts, portée extrême, rafales (8) (p. 104).'),
      arme('archaeopter-mitrailleuse-lourde-cognis', 'Mitrailleuse lourde cognis (2x équipage)', 'Cognis Heavy Stubber (2x Crew)', 'tir', 'Tir (Arme longue)', 10, false, 'extreme', [t('loud'), som(), t('penetrating', 3), t('rapid-fire', 4), t('reliable')], 'Mitrailleuse lourde cognis servie par deux membres d’équipage : 10 dégâts, portée extrême, rafales (4) (p. 104).')
    ],
    resume: 'Aéronef Mechanicus : armure 10/8, véloce, équipage 1, 2 passagers, taille grande, 95 000 000 solars, Exotique (p. 103) ; pilote Pteraxii câblé (CT 35, Pilotage (Aéronautique) 55, repris par un Mechanicus), maniable, contre-mesures multi-spectrales (tour du pilote ou Réaction : Zone Légèrement obscurcie, -1 DR aux tirs contre lui, 2 rounds) ; patron au choix p. 105 (p. 104).'
  }),
  // --- Mechanicus Joueur p. 105 : patrons de l'Archaeopter ---
  figer({
    id: 'archaeopter-fusilave', nom: 'Archéoptère Fusilave', nomEn: 'Archaeopter Fusilave', livre: 'Mechanicus Joueur', page: 105, source: 'Mechanicus Joueur p. 105',
    type: 'aeronef', armureAvant: 10, armureCote: 8, vitesse: 'veloce', equipageMin: 1, passagersMax: 2, taille: 'grande',
    cout: 95000000, disponibilite: 'Exotique', varianteDe: 'archaeopter',
    traits: [t('hardwired-crew-pilot'), t('maneuverable'), t('multi-spectrum-countermeasures'), t('bombing-run'), som()],
    armes: [
      arme('archaeopter-fusilave-mitrailleuse-lourde-cognis-jumelee', 'Mitrailleuse lourde cognis jumelée (pilote Pteraxii)', 'Twin Cognis Heavy Stubber (Pteraxii Pilot)', 'tir', 'Tir (Arme longue)', 10, false, 'extreme', [t('loud'), som(), t('penetrating', 3), t('rapid-fire', 8), t('reliable')], 'Deux mitrailleuses lourdes cognis jumelées servies par le pilote Pteraxii (p. 104).'),
      arme('archaeopter-fusilave-mitrailleuse-lourde-cognis', 'Mitrailleuse lourde cognis (2x équipage)', 'Cognis Heavy Stubber (2x Crew)', 'tir', 'Tir (Arme longue)', 10, false, 'extreme', [t('loud'), som(), t('penetrating', 3), t('rapid-fire', 4), t('reliable')], 'Mitrailleuse lourde cognis servie par deux membres d’équipage (p. 104).'),
      arme('archaeopter-fusilave-bombe-tectomagnetique', 'Bombe tectomagnétique (pilote Pteraxii)', 'Tectomagnic Bomb (Pteraxii Pilot)', 'tir', 'Tir (Artillerie)', 10, false, null, [t('blast'), t('inflict', 'sonne'), t('loud'), som(), t('unstable')], 'Bombe tectomagnétique larguée en passant au-dessus d’une Zone (aucune portée imprimée) : 10 dégâts, souffle, Sonné, bruyant, instable ; réservée à la manœuvre de bombardement (p. 105).')
    ],
    resume: 'Patron Fusilave : statistiques identiques à l’Archéoptère de base (p. 104) ; manœuvre de bombardement (réaction en entrant dans une Zone ou en la traversant : attaque de bombes tectomagnétiques contre toute Zone traversée ce tour, l’aéronef et les autres aéronefs sont immunisés) (p. 105).'
  }),
  figer({
    id: 'archaeopter-stratoraptor', nom: 'Archéoptère Stratoraptor', nomEn: 'Archaeopter Stratoraptor', livre: 'Mechanicus Joueur', page: 105, source: 'Mechanicus Joueur p. 105',
    type: 'aeronef', armureAvant: 10, armureCote: 8, vitesse: 'veloce', equipageMin: 1, passagersMax: 2, taille: 'grande',
    cout: 95000000, disponibilite: 'Exotique', varianteDe: 'archaeopter',
    traits: [t('hardwired-crew-pilot'), t('maneuverable'), t('multi-spectrum-countermeasures'), som()],
    armes: [
      arme('archaeopter-stratoraptor-mitrailleuse-lourde-cognis-jumelee', 'Mitrailleuse lourde cognis jumelée (pilote Pteraxii)', 'Twin Cognis Heavy Stubber (Pteraxii Pilot)', 'tir', 'Tir (Arme longue)', 10, false, 'extreme', [t('loud'), som(), t('penetrating', 3), t('rapid-fire', 8), t('reliable')], 'Deux mitrailleuses lourdes cognis jumelées servies par le pilote Pteraxii (p. 104).'),
      arme('archaeopter-stratoraptor-mitrailleuse-lourde-cognis', 'Mitrailleuse lourde cognis (2x équipage)', 'Cognis Heavy Stubber (2x Crew)', 'tir', 'Tir (Arme longue)', 10, false, 'extreme', [t('loud'), som(), t('penetrating', 3), t('rapid-fire', 4), t('reliable')], 'Mitrailleuse lourde cognis servie par deux membres d’équipage (p. 104).'),
      arme('archaeopter-stratoraptor-canon-laser-cognis-jumele', 'Canon laser cognis jumelé (pilote Pteraxii)', 'Twin Cognis Lascannon (Pteraxii Pilot)', 'tir', 'Tir (Artillerie)', 18, false, 'extreme', [t('burst'), t('loud'), t('penetrating', 10), som()], 'Deux canons laser cognis jumelés : 18 dégâts, portée extrême, rafale, perforant (10) (p. 105).'),
      arme('archaeopter-stratoraptor-blaster-phosphore-lourd', 'Blaster au phosphore lourd (pilote Pteraxii)', 'Heavy Phosphor Blaster (Pteraxii Pilot)', 'tir', 'Tir (Arme longue)', 10, false, 'longue', [t('loud'), t('rend', 2), som()], 'Blaster au phosphore lourd : 10 dégâts, longue portée, déchirant (2) (p. 105).')
    ],
    resume: 'Patron Stratoraptor : statistiques identiques à l’Archéoptère de base (p. 104), armement de chasse complété par deux canons laser cognis jumelés (18 dégâts, perforant 10) et un blaster au phosphore lourd (p. 105).'
  }),
  figer({
    id: 'archaeopter-transvector', nom: 'Archéoptère Transvector', nomEn: 'Archaeopter Transvector', livre: 'Mechanicus Joueur', page: 105, source: 'Mechanicus Joueur p. 105',
    type: 'aeronef', armureAvant: 10, armureCote: 8, vitesse: 'veloce', equipageMin: 1, passagersMax: 11, taille: 'grande',
    cout: 95000000, disponibilite: 'Exotique', varianteDe: 'archaeopter',
    traits: [t('hardwired-crew-pilot'), t('maneuverable'), t('multi-spectrum-countermeasures'), som()],
    armes: [
      arme('archaeopter-transvector-mitrailleuse-lourde-cognis-jumelee', 'Mitrailleuse lourde cognis jumelée (pilote Pteraxii)', 'Twin Cognis Heavy Stubber (Pteraxii Pilot)', 'tir', 'Tir (Arme longue)', 10, false, 'extreme', [t('loud'), som(), t('penetrating', 3), t('rapid-fire', 8), t('reliable')], 'Deux mitrailleuses lourdes cognis jumelées servies par le pilote Pteraxii (p. 104).'),
      arme('archaeopter-transvector-mitrailleuse-lourde-cognis', 'Mitrailleuse lourde cognis (2x équipage)', 'Cognis Heavy Stubber (2x Crew)', 'tir', 'Tir (Arme longue)', 10, false, 'extreme', [t('loud'), som(), t('penetrating', 3), t('rapid-fire', 4), t('reliable')], 'Mitrailleuse lourde cognis servie par deux membres d’équipage (p. 104).')
    ],
    resume: 'Patron Transvector : seule statistique modifiée, capacité de passagers portée à 11 (reconnaissance atmosphérique et insertion de troupes) ; armement de base de l’Archéoptère (p. 104-105).'
  }),

  // --- Mechanicus Joueur p. 106 : Terrax Pattern Termite Assault Drill ---
  figer({
    id: 'terrax-termite-assault-drill', nom: 'Termite Terrax', nomEn: 'Terrax Pattern Termite Assault Drill', livre: 'Mechanicus Joueur', page: 106, source: 'Mechanicus Joueur p. 106',
    type: 'chenilles', armureAvant: 12, armureCote: 6, vitesse: 'normale', equipageMin: 3, passagersMax: 12, taille: 'grande',
    cout: 7000000, disponibilite: 'Exotique',
    traits: [t('armoured-tracks'), t('sturdy-tracks'), t('tunneller'), t('termite-assault'), som()],
    armes: [
      arme('terrax-termite-foreuse-termite', 'Foreuse termite (pilote)', 'Termite Drill (Pilot)', 'melee', '', 20, false, 'immediate', [t('loud'), t('penetrating', 8), som()], 'Foreuse de forage en mêlée : 20 dégâts, perforant (8) ; attaque gratuite contre toute cible subissant un éperonnage, réservée à l’éperonnage et à l’assaut termite (p. 106).'),
      arme('terrax-termite-coupeur-melta', 'Coupeur melta Terrax (équipage)', 'Terrax Melta Cutter (Crew)', 'tir', 'Tir (Arme longue)', 16, false, 'longue', [t('loud'), t('rapid-fire', 5), t('rend', 5), som()], 'Coupeur melta : 16 dégâts, longue portée, rafales (5), déchirant (5) (p. 106).')
    ],
    options: [
      arme('terrax-termite-combi-bolters', 'Combi-bolters (2x équipage)', 'Combi-Bolters (2x Crew)', 'tir', 'Tir (Arme longue)', 8, false, 'longue', [t('loud'), t('penetrating', 4), t('rapid-fire', 4), t('spread'), som()], 'Option d’arme secondaire : 8 dégâts, longue portée, perforant (4), rafales (4), dispersion (p. 106).'),
      arme('terrax-termite-lance-flammes-lourds', 'Lance-flammes lourds (2x équipage)', 'Heavy Flamers (2x Crew)', 'tir', 'Tir (Artillerie)', 10, false, 'moyenne', [t('flamer'), t('inflict', 'enflamme'), t('loud'), som()], 'Option d’arme secondaire : 10 dégâts, moyenne portée, lance-flammes, enflamme (p. 106).'),
      arme('terrax-termite-chargeurs-volkite-jumeles', 'Chargeurs volkite jumelés (2x équipage)', 'Twin Volkite Chargers (2x Crew)', 'tir', 'Tir (Arme longue)', 16, false, 'moyenne', [t('loud'), t('rend', 5), som()], 'Option d’arme secondaire : 16 dégâts, moyenne portée, déchirant (5) (p. 106).')
    ],
    resume: 'Forage chenillé : armure 12/6, normale, équipage 3, 12 passagers, grande taille, 7 000 000 solars, Exotique (p. 103) ; chenilles blindées (ignore le premier critique moteur, réarmé après réparation), tout-terrain, forage souterrain (lent en matière dure), émergence explosive (10 dégâts bruyants à dispersion, touche automatique de la foreuse à portée Immédiate), arme au choix (p. 106).'
  }),

  // --- Mechanicus Joueur p. 106-107 : Onager Dunecrawler ---
  figer({
    id: 'onager-dunecrawler', nom: 'Dunecrawler Onager', nomEn: 'Onager Dunecrawler', livre: 'Mechanicus Joueur', page: 107, source: 'Mechanicus Joueur p. 107',
    type: 'marcheur', armureAvant: 16, armureCote: 8, vitesse: 'lente', equipageMin: 2, passagersMax: 0, taille: 'grande',
    cout: 4500000, disponibilite: 'Exotique',
    traits: [t('data-exload'), t('emanatus-force-field'), t('rugged'), t('unstable-power-source'), som()],
    armes: [
      arme('onager-dunecrawler-mitrailleuse-lourde', 'Mitrailleuse lourde (équipage)', 'Heavy Stubber (Crew)', 'tir', 'Tir (Artillerie)', 8, false, 'extreme', [t('loud'), t('penetrating', 3), t('rapid-fire', 4), som()], 'Mitrailleuse lourde : 8 dégâts, portée extrême, perforant (3), rafales (4) (p. 107).')
    ],
    options: [
      arme('onager-dunecrawler-beamer-eradication', 'Canon à faisceau d’éradication (équipage)', 'Eradication Beamer (Crew)', 'tir', 'Tir (Artillerie)', 12, false, 'longue', [t('loud'), t('heavy', 4), t('penetrating', 3), t('rend', 2), som()], 'Option d’arme secondaire : 12 dégâts, longue portée, lourd (4), perforant (3), déchirant (2) (p. 107).'),
      arme('onager-dunecrawler-lance-missiles-daedalus', 'Lance-missiles Daedalus (équipage)', 'Daedalus Missile Launcher (Crew)', 'tir', 'Tir (Artillerie)', 16, false, 'extreme', [t('penetrating', 6), t('spread'), t('unstable'), som()], 'Option d’arme secondaire : 16 dégâts, portée extrême, perforant (6), dispersion, instable (p. 107).'),
      arme('onager-dunecrawler-blaster-phosphore-lourd-jumele', 'Blaster au phosphore lourd jumelé Onager (équipage)', 'Twin Onager Heavy Phosphor Blaster (Crew)', 'tir', 'Tir (Artillerie)', 16, false, 'extreme', [t('loud'), t('penetrating', 3), t('rapid-fire', 4), som()], 'Option d’arme secondaire : 16 dégâts, portée extrême, perforant (3), rafales (4) (p. 107).')
    ],
    resume: 'Siège : armure 16/8, lent, équipage 2, 0 passager ; exchargement de données (+1 DR aux alliés de sa Zone sur sa dernière cible attaquée), champ Emanatus (-1d10 aux dégâts à distance subis par les alliés à portée Courte), robuste, source instable (destruction : test de Réflexes (Esquive) Intermédiaire (+0) des créatures de sa Zone hors couvert, 8 dégâts si échec), arme au choix (p. 107).'
  }),

  // --- Mechanicus Joueur p. 108-109 : Ironstrider Ballistarius et Sydonian Dragoon ---
  figer({
    id: 'ironstrider-ballistarius', nom: 'Ironstrider Ballistarius', nomEn: 'Ballistarii Pattern Ironstrider', livre: 'Mechanicus Joueur', page: 109, source: 'Mechanicus Joueur p. 109',
    type: 'marcheur', armureAvant: 6, armureCote: 4, vitesse: 'rapide', equipageMin: 1, passagersMax: 0, taille: 'moyenne',
    cout: 3300000, disponibilite: 'Exotique',
    traits: [t('high-ground'), t('illumination-protocol'), t('maneuverable'), t('open'), t('rugged'), som()],
    armes: [
      arme('ironstrider-ballistarius-serpenta-phosphore', 'Serpenta au phosphore (équipage)', 'Phosphor Serpenta (Crew)', 'tir', 'Tir (Pistolet)', 8, false, 'moyenne', [t('close'), t('loud'), t('rend', 2), som()], 'Serpenta au phosphore : 8 dégâts, moyenne portée, contact, déchirant (2) (p. 109).')
    ],
    options: [
      arme('ironstrider-ballistarius-autocanon-cognis-jumele', 'Autocanon cognis jumelé (équipage)', 'Cognis Twin-Autocannon (Crew)', 'tir', 'Tir (Arme longue)', 10, false, 'extreme', [t('loud'), t('penetrating', 4), t('rapid-fire', 4), som()], 'Option d’arme au choix : 10 dégâts, portée extrême, perforant (4), rafales (4) (p. 109).'),
      arme('ironstrider-ballistarius-canon-laser-cognis', 'Canon laser cognis (équipage)', 'Cognis Lascannon (Crew)', 'tir', 'Tir (Artillerie)', 18, false, 'extreme', [t('loud'), t('penetrating', 10), som()], 'Option d’arme au choix : 18 dégâts, portée extrême, perforant (10) (p. 109).')
    ],
    resume: 'Marcheur bipède plateforme de tir : armure 6/4, rapide, équipage 1, 0 passager, taille moyenne, 3 300 000 solars, Exotique (p. 103) ; hauteur (Avantage contre les ennemis en contrebas), protocole d’illumination (cible touchée par le Serpenta privée de Pénombre, Obscurci et Noir total), maniable, ouvert, robuste ; Serpenta au phosphore fixe plus une arme au choix (p. 108-109).'
  }),
  figer({
    id: 'sydonian-dragoon', nom: 'Dragoon Sydonien', nomEn: 'Sydonian Dragoon Pattern Ironstrider', livre: 'Mechanicus Joueur', page: 109, source: 'Mechanicus Joueur p. 109',
    type: 'marcheur', armureAvant: 6, armureCote: 4, vitesse: 'rapide', equipageMin: 1, passagersMax: 0, taille: 'moyenne',
    cout: 3300000, disponibilite: 'Exotique',
    traits: [t('dynamic-efficiency'), t('high-ground'), t('illumination-protocol'), t('maneuverable'), t('open'), t('rugged'), som()],
    armes: [
      arme('sydonian-dragoon-serpenta-phosphore', 'Serpenta au phosphore (équipage)', 'Phosphor Serpenta (Crew)', 'tir', 'Tir (Pistolet)', 8, false, 'moyenne', [t('close'), t('loud'), t('rend', 2), som()], 'Serpenta au phosphore : 8 dégâts, moyenne portée, contact, déchirant (2) (p. 109).')
    ],
    options: [
      arme('sydonian-dragoon-jezzail-radium', 'Jezzail au radium (équipage)', 'Radium Jezzail (Crew)', 'tir', 'Tir (Arme longue)', 10, false, 'extreme', [t('loud'), t('penetrating', 4), t('rapid-fire', 4), som()], 'Option d’arme au choix : 10 dégâts, portée extrême, perforant (4), rafales (4) (p. 109).'),
      arme('sydonian-dragoon-lance-taser', 'Lance taser (équipage)', 'Taser Lance (Crew)', 'melee', 'Mêlée (Deux mains)', 6, false, 'immediate', [t('inflict', 'sonne'), t('loud'), t('penetrating', 4), som()], 'Option d’arme au choix, mêlée à deux mains : 6 + DR dégâts (le livre imprime « 6 + SL »), Sonné, perforant (4) (p. 109).')
    ],
    resume: 'Marcheur bipède de cavalerie : armure 6/4, rapide, équipage 1, 0 passager, taille moyenne, 3 300 000 solars, Exotique (p. 103) ; efficacité dynamique (Réaction pour désengager), hauteur, protocole d’illumination (cible touchée par le Serpenta ou le Jezzail privée de Pénombre, Obscurci et Noir total), maniable, ouvert, robuste ; Serpenta au phosphore fixe plus une arme au choix (p. 108-109).'
  }),

  // --- Mechanicus Joueur p. 110-111 : Skorpius Dunerider et Disintegrator ---
  figer({
    id: 'skorpius-dunerider', nom: 'Skorpius Dunerider', nomEn: 'Skorpius Dunerider', livre: 'Mechanicus Joueur', page: 111, source: 'Mechanicus Joueur p. 111',
    type: 'aeronef', armureAvant: 10, armureCote: 6, vitesse: 'veloce', equipageMin: 3, passagersMax: 12, taille: 'grande',
    cout: 5000000, disponibilite: 'Exotique',
    traits: [t('hardwired-crew-gunner'), t('hovercraft'), t('open-passengers'), t('suppression-protocol'), som()],
    armes: [
      arme('skorpius-dunerider-mitrailleuse-lourde-cognis-passagers', 'Mitrailleuse lourde cognis (2x passager)', 'Cognis Heavy Stubber (2x Passenger)', 'tir', 'Tir (Arme longue)', 10, false, 'extreme', [t('loud'), t('penetrating', 3), t('rapid-fire', 4), t('reliable'), som()], 'Mitrailleuse lourde cognis servie par deux passagers : 10 dégâts, portée extrême, perforant (3), rafales (4) (p. 111).'),
      arme('skorpius-dunerider-mitrailleuse-lourde-cognis-jumelee-serviteur', 'Mitrailleuse lourde cognis jumelée (serviteur)', 'Twin Cognis Heavy Stubber (Servitor)', 'tir', 'Tir (Arme longue)', 10, false, 'extreme', [t('loud'), t('penetrating', 3), t('rapid-fire', 8), t('reliable'), som()], 'Deux mitrailleuses lourdes cognis jumelées servies par le serviteur artilleur : 10 dégâts, portée extrême, rafales (8) ; protocole de suppression : -1 DR pour infliger Entravé (p. 111).')
    ],
    resume: 'Transport de troupes sur coussin d’air (aéronef à max 10 pieds, ignorant le terrain difficile et l’eau) : armure 10/6, véloce, équipage 3, 12 passagers, taille grande, 5 000 000 solars, Exotique (p. 103) ; serviteur câblé (CT 35, Pilotage (Militaire) 55, repris par un Mechanicus), passagers ouverts, protocole de suppression (-1 DR pour Entravé avec la mitrailleuse jumelée) (p. 110-111).'
  }),
  figer({
    id: 'skorpius-disintegrator', nom: 'Skorpius Disintegrator', nomEn: 'Skorpius Disintegrator', livre: 'Mechanicus Joueur', page: 111, source: 'Mechanicus Joueur p. 111',
    type: 'aeronef', armureAvant: 12, armureCote: 7, vitesse: 'rapide', equipageMin: 4, passagersMax: 0, taille: 'grande',
    cout: 5000000, disponibilite: 'Exotique',
    traits: [t('hardwired-crew-gunner'), t('hovercraft'), som()],
    armes: [
      arme('skorpius-disintegrator-mitrailleuse-lourde-cognis-serviteur', 'Mitrailleuse lourde cognis (serviteur)', 'Cognis Heavy Stubber (Servitor)', 'tir', 'Tir (Arme longue)', 10, false, 'extreme', [t('loud'), t('penetrating', 3), t('rapid-fire', 4), t('reliable'), som()], 'Mitrailleuse lourde cognis servie par le serviteur artilleur : 10 dégâts, portée extrême, perforant (3), rafales (4) (p. 111).'),
      arme('skorpius-disintegrator-lance-missiles-disrupteur', 'Lance-missiles disrupteur (équipage)', 'Disruptor Missile Launcher (Crew)', 'tir', 'Tir (Artillerie)', 10, false, 'longue', [t('loud'), som()], 'Lance-missiles disrupteur : 10 dégâts, longue portée, bruyant (p. 111).'),
      arme('skorpius-disintegrator-mitrailleuse-lourde-cognis-equipage', 'Mitrailleuse lourde cognis (2x équipage)', 'Cognis Heavy Stubber (2x Crew)', 'tir', 'Tir (Arme longue)', 10, false, 'extreme', [t('loud'), t('penetrating', 3), t('rapid-fire', 4), t('reliable'), som()], 'Mitrailleuse lourde cognis servie par deux membres d’équipage : 10 dégâts, portée extrême, perforant (3), rafales (4) (p. 111). Coquille du livre : « Cognis », mot parasite en trop imprimé dans la liste des traits devant « Loud » ; Secrets of Mars est imprimé en fin de ligne et retenu (p. 103, 111).')
    ],
    options: [
      arme('skorpius-disintegrator-canon-energie-belleros', 'Canon à énergie Belleros (serviteur)', 'Belleros Energy Cannon (Servitor)', 'tir', 'Tir (Artillerie)', 8, false, 'longue', [t('blast'), t('loud'), t('penetrating', 3), som()], 'Option d’arme au choix : 8 dégâts, longue portée, souffle, perforant (3) (p. 111).'),
      arme('skorpius-disintegrator-canon-ferrumite', 'Canon ferrumite (serviteur)', 'Ferrumite Cannon (Servitor)', 'tir', 'Tir (Artillerie)', 18, false, 'extreme', [t('inflict', 'enflamme'), t('loud'), t('penetrating', 4), t('reliable'), som()], 'Option d’arme au choix : 18 dégâts, portée extrême, enflamme, perforant (4) (p. 111).')
    ],
    noteCoquille: 'Coquille PL p. 111 : la liste des traits de la mitrailleuse lourde cognis (2x équipage) imprime « Cognis », mot parasite en trop devant « Loud » ; « Secrets of Mars » est imprimé en fin de ligne et retenu (règle générale p. 103), aucune valeur inventée.',
    resume: 'Char de bataille sur coussin d’air (aéronef à max 10 pieds du sol, ignorant le terrain difficile et traversant l’eau) : armure 12/7, rapide, équipage 4, 0 passager, grande taille, 5 000 000 solars, Exotique (p. 103) ; serviteur artilleur câblé (CT 35, Pilotage (Militaire) 55, repris par un Mechanicus), deux mitrailleuses cognis et un lance-missiles disrupteur, plus une arme au choix (p. 110-111).'
  })
]);
