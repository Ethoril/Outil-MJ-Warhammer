/**
 * Imperium Maledictum : moteur pur de Campagne (Patrons, Influence, Contacts, Entre-missions).
 * - Patrons : Core Book chap. II p. 17-44 (factions p. 17, devoirs p. 18-26, motivations p. 27,
 *   comportements et solde p. 28, Boons/Liabilities p. 29-41, Influence du Patron +2 p. 42) ;
 *   sous-options Mechanicus PL (Player's Guide) p. 31-47 (devoirs p. 32-40, Boons p. 41-44,
 *   Liabilities p. 45-47) ; Triumvirat de Fer en Patrons MJ (GM's Guide) p. 50-60.
 * - Influence & Contacts : Core p. 192-195 (bornes -5..+5 p. 192, Contacts p. 193,
 *   consolidation/érosion p. 194, Influence temporaire et +1 max par mission p. 195) ;
 *   contacts machariens MJ p. 168-177.
 * - Entre-missions : Core chap. VIII p. 228-234 (événements p. 230-231, efforts de groupe p. 229,
 *   efforts individuels p. 231-234, consolider l'Influence p. 232) ; PL p. 132-145 (table
 *   des événements p. 133, efforts individuels p. 134-138, de groupe p. 138-142, long terme p. 143-145).
 *
 * Module pur : aucun accès au DOM, aucun hasard non injectable (les dés passent par le
 * fournisseur injecté `des = { d100(meta) -> entier | { jet }, lancer(expression, meta) -> entier }`,
 * un appel par dé ; un dé manquant lève un RangeError).
 *
 * Seul import autorisé : ./regles.js. Interface et messages en français ; page du PDF = page
 * imprimée citée en commentaire ; aucun texte de livre recopié (paraphrase courte + page).
 * Yards = mètres, même valeur sans conversion. Aucune donnée d'entrée n'est mutée : les
 * fonctions d'état renvoient un nouvel état de campagne. Un champ facultatif absent se lit
 * comme vide au point de lecture. L'état est 100 % sérialisable en JSON.
 */
import { normaliserJet, prevoirTest } from './regles.js';

// ---------------------------------------------------------------------------
// Dés injectés : un appel par dé, RangeError si le dé manque
// ---------------------------------------------------------------------------

function d100(des, meta) {
  if (!des || typeof des.d100 !== 'function') throw new RangeError(`Fournisseur de dés absent : d100(${JSON.stringify(meta)}) requis.`);
  const r = des.d100(meta);
  // normaliserJet (regles.js) accepte aussi la chaîne '00' (vaut 100).
  return normaliserJet(typeof r === 'number' || typeof r === 'string' ? r : r?.jet);
}

const clone = v => JSON.parse(JSON.stringify(v));

// ---------------------------------------------------------------------------
// Factions de l'Imperium (table d100 du Patron, Core p. 17 ; descriptifs p. 18-26)
// ---------------------------------------------------------------------------

/**
 * Les neuf Factions jouables en Patron, avec leur plage sur la table d100 de la faction
 * du Patron (Core p. 17). `sousOptions` de l'Adeptus Mechanicus : devoirs supplémentaires
 * du PL p. 32-40 (plus Forge Lord et Magos Biologis, Core p. 20).
 */
export const FACTIONS_IMPERIUM = Object.freeze([
  Object.freeze({ id: 'administratum', nom: 'Adeptus Administratum', jet: { min: 1, max: 10 }, page: 17, resume: 'Bureaucratie tentaculaire de l\'Imperium, collecte des dîmes et administration.' }),
  Object.freeze({ id: 'astra-telepathica', nom: 'Adeptus Astra Telepathica', jet: { min: 11, max: 15 }, page: 17, resume: 'Capture et maîtrise des psykers, communication astropathique.' }),
  Object.freeze({ id: 'mechanicus', nom: 'Adeptus Mechanicus', jet: { min: 16, max: 30 }, page: 17, resume: 'Culte de la Machine, forge worlds et technologie sacrée.', sousOptions: Object.freeze([
    Object.freeze({ id: 'forge-lord', nom: 'Forge Lord', boonDuty: 'manufactorum-master', page: 20, resume: 'Artisan Magos à la tête d\'un manufactorum ou d\'un monde forge.' }),
    Object.freeze({ id: 'magos-biologis', nom: 'Magos Biologis', boonDuty: 'ameliorator', page: 20, resume: 'Genetor maître des modifications biologiques et augmétiques.' }),
    Object.freeze({ id: 'cybernetica-dominus', nom: 'Cybernetica Dominus', boonDuty: 'kastelan-guardian', page: 33, resume: 'Custode des automata de la Legio Cybernetica.' }),
    Object.freeze({ id: 'explorator-majoris', nom: 'Explorator Majoris', boonDuty: 'explorator-transport', page: 34, resume: 'Commandant d\'une flotte d\'exploration.' }),
    Object.freeze({ id: 'fabricator-locum', nom: 'Fabricator Locum', boonDuty: 'conclave-of-expertise', page: 35, resume: 'Second du Fabricator-General d\'un monde forge.' }),
    Object.freeze({ id: 'invictus-acquisitor', nom: 'Invictus Acquisitor', boonDuty: 'data-trawler', page: 36, resume: 'Chasseur de données et d\'archives interdites.' }),
    Object.freeze({ id: 'lexico-arcanus', nom: 'Lexico Arcanus', boonDuty: 'predictive-matrix', page: 37, resume: 'Logi aux implants mnésiques décuplés, maître des prédictions.' }),
    Object.freeze({ id: 'master-of-skitarii', nom: 'Master of Skitarii', boonDuty: 'skitarii-squad-requisition', page: 38, resume: 'Vétéran des Skitarii, maître de la doctrine de combat.' }),
    Object.freeze({ id: 'tech-priest-dominus', nom: 'Tech-Priest Dominus', boonDuty: 'battle-congregation-ties', page: 39, resume: 'Général théocrate, stratège de la macroclade.' }),
    Object.freeze({ id: 'technoarcheologist', nom: 'Technoarcheologist', boonDuty: 'master-of-reclamation', page: 40, resume: 'Récupérateur d\'archéotech et de fragments de STC.' })
  ]) }),
  Object.freeze({ id: 'ministorum', nom: 'Adeptus Ministorum', jet: { min: 31, max: 39 }, page: 17, resume: 'Église impériale, Culte de l\'Empereur.' }),
  Object.freeze({ id: 'astra-militarum', nom: 'Astra Militarum', jet: { min: 40, max: 54 }, page: 17, resume: 'Armées de la Garde impériale.' }),
  Object.freeze({ id: 'flotte-imperiale', nom: 'Flotte impériale', jet: { min: 55, max: 64 }, page: 17, resume: 'Navis Imperialis, puissance spatiale de l\'Imperium.' }),
  Object.freeze({ id: 'infractionnistes', nom: 'Infractionnistes', jet: { min: 65, max: 74 }, page: 17, resume: 'Criminels, contrebandiers et gangs du secteur.' }),
  Object.freeze({ id: 'inquisition', nom: 'Inquisition', jet: { min: 75, max: 94 }, page: 17, resume: 'Police secrète traquant hérésie et sorcellerie.' }),
  Object.freeze({ id: 'libre-marchand', nom: 'Dynastie de Libre-Marchand', jet: { min: 95, max: 100 }, page: 17, resume: 'Rogue Trader, explorateur et commerçant affranchi.' })
]);

/**
 * Le Triumvirat de Fer (Ferric Triumvirate), trois sommités du Mechanicus du secteur
 * Macharien pouvant servir de Patrons (MJ p. 50-51, profils p. 54-59).
 */
export const TRIUMVIRAT_FER = Object.freeze([
  Object.freeze({ id: 'obsidian-5-penta', nom: 'Triumvir Obsidian 5-Penta', faction: 'mechanicus', page: 54, resume: 'Dogmatique, pourfendeur d\'hérétiques, fondateur de la Macharia Vectorii et allié de l\'Inquisition.' }),
  Object.freeze({ id: 'lathe-axis-438', nom: 'Triumvir Lathe Axis-438', faction: 'mechanicus', page: 56, resume: 'Exploratrice, averse à la politique, liée aux maisons de Libres-Marchands et à la Flotte impériale, et secrètement aux consortiums d\'infractionnistes.' }),
  Object.freeze({ id: 'tolmet-quartic-9', nom: 'Triumvir Tolmet Quartic-9', faction: 'mechanicus', page: 58, resume: 'Stratège skitarii, partisan de l\'unité avec les autres factions impériales.' })
]);

/** Recherche une faction par id ; lève un RangeError si inconnue. */
export function consulterFaction(factionId) {
  const f = FACTIONS_IMPERIUM.find(f => f.id === factionId);
  if (!f) throw new RangeError(`Faction inconnue : ${factionId}`);
  return f;
}

// ---------------------------------------------------------------------------
// Boons et Liabilities du Patron (Core p. 29-41 ; PL p. 41-47)
// ---------------------------------------------------------------------------
// Catalogue compact : `{ id, nom, faction?, influenceDelta?, deltas?, siFactionPatron?, resume, source }`.
// `faction` : id de faction unique quand le livre ne vise qu'une faction ; tableau d'ids
// quand le livre liste plusieurs factions fixes ; null quand le choix revient au MJ
// (entrée marquée `choixMJ: true`) ou à une circonstance narrative (ex. planète du Patron).
// `influenceDelta` n'est appliqué par le moteur que pour une `faction` unique ou un tableau
// non `choixMJ`. `deltas` : objet `{ factionId: delta }` pour les deltas multi-signes d'un
// coup (ex. +1 avec trois factions et -1 avec une quatrième, PL p. 42). `siFactionPatron` :
// règle conditionnelle `{ factionPatron: { factionCible: delta } }` (Core p. 32) ; plusieurs
// cibles = au choix, résolues par `donnees.choix[boonId]` dans `definirPatron`, sinon la
// première listée. Les entrées sans aucun de ces champs n'ont aucun effet d'Influence.

/**
 * Boons du Patron (Core p. 29-36 ; PL p. 41-44). Sont retenus ici les Boons porteurs
 * d'un ajustement d'Influence (marqués d'un astérisque dans les livres) et les Boons de
 * devoir des sous-options Mechanicus.
 */
export const BOONS_PATRON = Object.freeze([
  // Core p. 29
  Object.freeze({ id: 'administratum-training-facility', nom: 'Installation d\'entraînement de l\'Administratum', faction: 'administratum', influenceDelta: +1, resume: 'Accès à une installation de formation ; coût en XP réduit de 20 pour les spécialisations listées.', source: 'Core p. 29' }),
  Object.freeze({ id: 'adeptus-mechanicus-instruction', nom: 'Instruction de l\'Adeptus Mechanicus', faction: 'mechanicus', influenceDelta: +1, resume: 'Le Patron fait former vos Tech-Adepts ; coût en XP réduit de 20 en Logique, Lore et Tech.', source: 'Core p. 29' }),
  Object.freeze({ id: 'ministorum-training-facility', nom: 'Installation d\'entraînement du Ministorum', faction: 'ministorum', influenceDelta: +1, resume: 'Accès à une installation de formation ; coût en XP réduit de 20 pour les spécialisations listées.', source: 'Core p. 29' }),
  // Core p. 30
  Object.freeze({ id: 'air-support', nom: 'Appui aérien', faction: 'flotte-imperiale', influenceDelta: +1, resume: 'Transport planétaire de bonne qualité et une frappe aérienne par mission.', source: 'Core p. 30' }),
  Object.freeze({ id: 'blackmailer', nom: 'Maître chanteur', faction: 'infractionnistes', influenceDelta: +1, resume: 'Le Patron détient des secrets compromettants ; +1 Supériorité face à une cible par mission.', source: 'Core p. 30' }),
  Object.freeze({ id: 'ameliorator', nom: 'Ameliorator', resume: 'Modifications d\'armes et augmétiques gratuites, exigées quand l\'occasion se présente (aucun ajustement d\'Influence).', source: 'Core p. 30' }),
  Object.freeze({ id: 'ancient-servants', nom: 'Serviteurs anciens', faction: ['mechanicus', 'administratum'], influenceDelta: +1, choixMJ: true, resume: 'Un servo-crâne monotâche par personnage.', source: 'Core p. 30' }),
  Object.freeze({ id: 'astropathic-communication', nom: 'Communication astropathique', faction: 'astra-telepathica', influenceDelta: +1, resume: 'Un astropath au service du Patron permet de communiquer dans le vide.', source: 'Core p. 30' }),
  Object.freeze({ id: 'cartographica-contacts', nom: 'Contacts de la Cartographica', faction: ['flotte-imperiale', 'libre-marchand'], influenceDelta: +1, choixMJ: true, resume: 'Cartes du vide et voyages à coût réduit, voire gratuits.', source: 'Core p. 30' }),
  Object.freeze({ id: 'ceremonialist', nom: 'Cérémonialiste', faction: 'ministorum', influenceDelta: +1, resume: 'Une cérémonie organisée par mission (défilé pieux, prière obligatoire).', source: 'Core p. 30' }),
  Object.freeze({ id: 'clandestine-inquisition-training-facility', nom: 'Installation d\'entraînement clandestine de l\'Inquisition', faction: 'inquisition', influenceDelta: +1, resume: 'Accès à une installation de formation ; coût en XP réduit de 20 pour les spécialisations listées.', source: 'Core p. 30' }),
  Object.freeze({ id: 'backchannel-contacts', nom: 'Contacts clandestins', resume: 'Un allié secret dans une faction choisie par le MJ confère +3 Influence auprès de sa faction.', source: 'Core p. 30' }),
  // Core p. 31
  Object.freeze({ id: 'clerk-cadre', nom: 'Cadre de clercs', faction: 'administratum', influenceDelta: +1, resume: 'Deux adepts de l\'Administratum déployés pour une journée par mission.', source: 'Core p. 31' }),
  Object.freeze({ id: 'contrabandist', nom: 'Contrebandier', faction: 'infractionnistes', influenceDelta: +1, resume: 'N\'importe quel équipement du chap. 5 à moitié prix avant la mission.', source: 'Core p. 31' }),
  Object.freeze({ id: 'conveyance-commander', nom: 'Commandant des transports', faction: 'flotte-imperiale', influenceDelta: +1, resume: 'Transport de bonne qualité gratuit et registres d\'expédition sur demande.', source: 'Core p. 31' }),
  Object.freeze({ id: 'deploy-devout', nom: 'Déploiement de dévots', faction: 'ministorum', influenceDelta: +1, resume: 'Un nombre de dévots fanatiques égal au nombre de personnages, déployés pour une journée par mission.', source: 'Core p. 31' }),
  // Core p. 32
  Object.freeze({ id: 'drop-squad', nom: 'Drop Squad', faction: 'flotte-imperiale', influenceDelta: +1, resume: 'Un nombre de soldats de la Flotte (Navis Imperialis) égal au nombre de personnages déployés pour une journée.', source: 'Core p. 32' }),
  Object.freeze({ id: 'gang-backup', nom: 'Renfort de gang', faction: 'infractionnistes', influenceDelta: +1, resume: 'Des gangers infractionnistes déployés pour une journée par mission.', source: 'Core p. 32' }),
  Object.freeze({ id: 'ideologue-crusader', nom: 'Croisé idéologue', siFactionPatron: { 'astra-militarum': { ministorum: +1 }, 'flotte-imperiale': { ministorum: +1 }, 'libre-marchand': { ministorum: +1 }, 'ministorum': { 'astra-militarum': +1, 'flotte-imperiale': +1 } }, resume: 'Avantage pour rallier à la foi ; +1 Influence du Patron avec le Ministorum si le Patron sert la Garde, la Flotte ou un Libre-Marchand, et avec la Garde ou la Flotte (au choix) s\'il sert le Ministorum.', source: 'Core p. 32' }),
  // Core p. 33
  Object.freeze({ id: 'machine-spirit-maintenance', nom: 'Maintenance des esprits-machines', faction: 'mechanicus', influenceDelta: +1, resume: 'Une inspection rituelle de machine par mission, ouvrant l\'accès à un lieu.', source: 'Core p. 33' }),
  Object.freeze({ id: 'munitorum-surplus', nom: 'Surplus du Munitorum', faction: 'astra-militarum', influenceDelta: +1, resume: 'Surplus de l\'Astra Militarum : un équipement au choix en début de mission.', source: 'Core p. 33' }),
  // Core p. 34
  Object.freeze({ id: 'plausible-deniability', nom: 'Déni plausible', faction: 'infractionnistes', influenceDelta: +1, resume: 'Des agents du Patron commettent un crime de votre choix pour vous couvrir.', source: 'Core p. 34' }),
  Object.freeze({ id: 'oracular', nom: 'Oraculaire', faction: 'astra-telepathica', influenceDelta: +1, resume: 'Présages du Patron via tarot impérial ; une pouvoir psychique de divination par mission.', source: 'Core p. 34' }),
  Object.freeze({ id: 'psyker-support', nom: 'Soutien psyker', faction: 'astra-telepathica', influenceDelta: +1, resume: 'Un psyker sanctionné, Primaris Psyker, déployé pour une journée par mission.', source: 'Core p. 34' }),
  Object.freeze({ id: 'planetary-domination', nom: 'Domination planétaire', resume: 'Le Patron règne sur un monde : +1 Influence avec toutes les factions sur cette planète.', source: 'Core p. 34' }),
  Object.freeze({ id: 'recruitment-drive', nom: 'Levée en masse', faction: ['astra-militarum', 'administratum', 'flotte-imperiale'], influenceDelta: +1, choixMJ: true, resume: 'Une levée de recrues forcées interrompt la zone par mission.', source: 'Core p. 34' }),
  // Core p. 35
  Object.freeze({ id: 'servitor-clade', nom: 'Clade de serviteurs', faction: 'mechanicus', influenceDelta: +1, resume: 'Un serviteur asservi à chaque personnage pour une journée par mission.', source: 'Core p. 35' }),
  Object.freeze({ id: 'registered-trader', nom: 'Commerçant enregistré', faction: ['administratum', 'flotte-imperiale', 'libre-marchand'], influenceDelta: +1, choixMJ: true, resume: 'Licence de commerce dans le secteur ; remise selon l\'Influence du Patron.', source: 'Core p. 35' }),
  Object.freeze({ id: 'summon-sermoniser', nom: 'Prêche sur convocation', faction: 'ministorum', influenceDelta: +1, resume: 'Un prêtre du Ministorum déployé pour une journée par mission.', source: 'Core p. 35' }),
  Object.freeze({ id: 'seconded-troopers', nom: 'Troupes prêtées', faction: 'astra-militarum', influenceDelta: +1, resume: 'Une escouade de la Garde déployée pour une journée par mission.', source: 'Core p. 35' }),
  // Core p. 36
  Object.freeze({ id: 'voidport-peerage', nom: 'Pairie de spatioport', faction: 'flotte-imperiale', influenceDelta: +1, resume: 'Autorité sur un ou plusieurs spatioports : registres, inspection, verrouillage, transport à -50%.', source: 'Core p. 36' }),
  Object.freeze({ id: 'voidsman-training-facility', nom: 'Installation d\'entraînement des voidsmen', faction: 'flotte-imperiale', influenceDelta: +1, resume: 'Accès à une installation de formation de la Flotte ; coût en XP réduit de 20.', source: 'Core p. 36' }),
  Object.freeze({ id: 'tentative-alliance', nom: 'Alliance tactique', resume: '+1 Influence temporaire du Patron avec une faction choisie avant chaque mission.', source: 'Core p. 36' }),
  // Boons de devoir Mechanicus (Core p. 20 ; PL p. 33-44)
  Object.freeze({ id: 'manufactorum-master', nom: 'Maître du manufactorum', resume: 'Boon de devoir du Forge Lord : un équipement Commun ou Courant d\'un type choisi à chaque mission (Core p. 20, 33).', source: 'Core p. 20' }),
  Object.freeze({ id: 'kastelan-guardian', nom: 'Gardien Kastelan', resume: 'Boon de devoir du Cybernetica Dominus : un robot Kastelan déployé pour une journée par mission (PL p. 33).', source: 'PL p. 33' }),
  Object.freeze({ id: 'explorator-transport', nom: 'Transport d\'explorateur', faction: 'mechanicus', influenceDelta: +1, resume: 'Boon de devoir de l\'Explorator Majoris : une place sur un vaisseau entre mondes (PL p. 34, 42).', source: 'PL p. 34' }),
  Object.freeze({ id: 'conclave-of-expertise', nom: 'Conclave d\'expertise', faction: 'mechanicus', influenceDelta: +1, resume: 'Boon de devoir du Fabricator Locum : conseil expert une fois par mission, +2 DR aux tests guidés (PL p. 35, 42).', source: 'PL p. 35' }),
  Object.freeze({ id: 'data-trawler', nom: 'Data-trawler', resume: 'Boon de devoir de l\'Invictus Acquisitor : accès complet à une source de données par mission (PL p. 36, 42).', source: 'PL p. 36' }),
  Object.freeze({ id: 'predictive-matrix', nom: 'Matrice prédictive', resume: 'Boon de devoir du Lexico Arcanus : rejouer un résultat défavorable une fois par mission (PL p. 37, 43).', source: 'PL p. 37' }),
  Object.freeze({ id: 'skitarii-squad-requisition', nom: 'Réquisition d\'escouade Skitarii', resume: 'Boon de devoir du Master of Skitarii : des Skitarii déployés pour la mission (PL p. 38, 44).', source: 'PL p. 38' }),
  Object.freeze({ id: 'battle-congregation-ties', nom: 'Liens de congrégation de bataille', faction: 'mechanicus', influenceDelta: +1, resume: 'Boon de devoir du Tech-Priest Dominus : une congrégation de bataille déployable une fois par campagne (PL p. 39, 41).', source: 'PL p. 39' }),
  Object.freeze({ id: 'master-of-reclamation', nom: 'Maître de la réclamation', resume: 'Boon de devoir du Technoarcheologist : avantage aux tests de disponibilité d\'outils et serviteur porte-faix (PL p. 40, 43).', source: 'PL p. 40' }),
  // PL p. 41-44
  Object.freeze({ id: 'arms-of-the-omnissiah', nom: 'Armes de l\'Omnimessie', faction: 'mechanicus', influenceDelta: +1, resume: 'Forge-temples produisant armes et armures spécialisées ; Avantage aux tests de disponibilité (PL p. 41).', source: 'PL p. 41' }),
  Object.freeze({ id: 'code-of-civility', nom: 'Code de civilité', faction: ['administratum', 'astra-telepathica', 'libre-marchand'], influenceDelta: +2, choixMJ: true, resume: 'Conseil du Patron sur les interactions aristocratiques ; +2 DR au prochain test social contre un noble (PL p. 42).', source: 'PL p. 42' }),
  Object.freeze({ id: 'cult-of-conveyance', nom: 'Culte de la Conveyance', faction: 'mechanicus', influenceDelta: +1, resume: 'Manufactorums produisant des véhicules ; Avantage aux tests de disponibilité de véhicules (PL p. 42).', source: 'PL p. 42' }),
  Object.freeze({ id: 'ideologue-dominus', nom: 'Ideologue Dominus', deltas: { ministorum: +1, 'astra-militarum': +1, 'flotte-imperiale': +1, mechanicus: -1 }, resume: 'Croisades du Patron : +1 Influence avec le Ministorum, l\'Astra Militarum et la Flotte, mais -1 avec le Mechanicus (PL p. 42).', source: 'PL p. 42' }),
  Object.freeze({ id: 'lector-dogmatis', nom: 'Lector-Dogmatis', faction: 'mechanicus', influenceDelta: +1, resume: 'Avantage pour rallier les fidèles du Culte de Mars à la guerre sainte (PL p. 43).', source: 'PL p. 43' }),
  Object.freeze({ id: 'talent-retention', nom: 'Rétention des talents', faction: ['ministorum', 'astra-militarum', 'flotte-imperiale'], influenceDelta: +1, choixMJ: true, resume: 'Le Patron recycle les morts et blessés en serviteurs (PL p. 44).', source: 'PL p. 44' })
]);

/**
 * Liabilities du Patron (Core p. 37-41 ; PL p. 45-47) portant un ajustement d'Influence.
 */
export const LIABILITIES_PATRON = Object.freeze([
  // Core p. 37
  Object.freeze({ id: 'abrupt', nom: 'Abrupt', faction: null, influenceDelta: -1, choixMJ: true, resume: '-1 Influence avec trois factions au choix du MJ.', source: 'Core p. 37' }),
  Object.freeze({ id: 'argumentative', nom: 'Argumentatif', faction: null, influenceDelta: -1, choixMJ: true, resume: '-1 Influence avec une faction choisie par le MJ à chaque mission.', source: 'Core p. 37' }),
  Object.freeze({ id: 'craven', nom: 'Lâche', faction: 'astra-militarum', influenceDelta: -2, resume: 'Histoire de lâcheté honteuse ; -2 Influence avec l\'Astra Militarum.', source: 'Core p. 37' }),
  Object.freeze({ id: 'dangerous-debt', nom: 'Dette dangereuse', faction: null, influenceDelta: -2, choixMJ: true, resume: '-2 Influence avec la faction du créancier tant que la dette n\'est pas payée.', source: 'Core p. 37' }),
  Object.freeze({ id: 'blackmailed', nom: 'Fait chanter', faction: null, influenceDelta: -2, choixMJ: true, resume: '-2 Influence avec la faction du maître chanteur.', source: 'Core p. 37' }),
  // Core p. 38
  Object.freeze({ id: 'dealbreaker', nom: 'Rompteur de contrat', faction: null, influenceDelta: -2, choixMJ: true, resume: '-2 Influence avec la faction du contrat rompu.', source: 'Core p. 38' }),
  Object.freeze({ id: 'draconian', nom: 'Draconien', faction: 'infractionnistes', influenceDelta: -2, resume: 'Traitements sévères des hors-la-loi ; -2 Influence avec les Infractionnistes.', source: 'Core p. 38' }),
  Object.freeze({ id: 'enemy', nom: 'Ennemi', faction: null, influenceDelta: -2, choixMJ: true, resume: '-2 Influence avec la faction de l\'ennemi juré.', source: 'Core p. 38' }),
  Object.freeze({ id: 'dogmatic', nom: 'Dogmatique', resume: 'Aucune tolérance pour la moindre déviation au Credo impérial ; punitions typiques (solde retenue, flagellation) sans ajustement d\'Influence.', source: 'Core p. 38' }),
  Object.freeze({ id: 'excommunicated', nom: 'Excommunié', faction: ['astra-telepathica', 'mechanicus', 'administratum', 'astra-militarum', 'ministorum', 'inquisition', 'flotte-imperiale'], influenceDelta: -3, resume: 'Accusé de crimes contre l\'Imperium, voire déclaré Excommunicate Traitoris par l\'Inquisition ; -3 Influence avec sept factions impériales.', source: 'Core p. 38' }),
  // Core p. 39
  Object.freeze({ id: 'loose-cannon', nom: 'Tête brûlée', faction: 'administratum', influenceDelta: -2, resume: 'Mépris affiché du Lex Imperialis ; -2 Influence avec l\'Administratum.', source: 'Core p. 39' }),
  Object.freeze({ id: 'known-meddler', nom: 'Mêlé-partout notoire', faction: null, influenceDelta: -1, choixMJ: true, resume: '-1 Influence avec deux factions au choix du MJ.', source: 'Core p. 39' }),
  // Core p. 40
  Object.freeze({ id: 'offended-the-omnissiah', nom: 'Omnimessie offensé', faction: 'mechanicus', influenceDelta: -2, resume: '-2 Influence avec le Mechanicus pour une offense à ses Tech-Priests.', source: 'Core p. 40' }),
  Object.freeze({ id: 'psyker-slayer', nom: 'Tueur de psykers', faction: 'astra-telepathica', influenceDelta: -2, resume: 'Culte semi-hérétique contre les psykers non sanctionnés ; -2 Influence avec l\'Astra Telepathica.', source: 'Core p. 40' }),
  // Core p. 41
  Object.freeze({ id: 'saboteur', nom: 'Saboteur', faction: null, influenceDelta: -1, choixMJ: true, resume: '-1 Influence avec deux factions rivales que le Patron sabote.', source: 'Core p. 41' }),
  Object.freeze({ id: 'suspect', nom: 'Suspect', faction: null, influenceDelta: -2, choixMJ: true, resume: '-2 Influence avec une faction qui le suspecte, typiquement l\'Inquisition.', source: 'Core p. 41' }),
  Object.freeze({ id: 'unorthodox-beliefs', nom: 'Croyances hétérodoxes', faction: 'ministorum', influenceDelta: -2, resume: '-2 Influence avec le Ministorum.', source: 'Core p. 41' }),
  // PL p. 45-46
  Object.freeze({ id: 'deteriorated-cognition', nom: 'Cognition dégradée', resume: 'Facultés cognitives dégradées (âge, implant défectueux) : informations oubliées ou contradictoires, sans ajustement d\'Influence.', source: 'PL p. 45' }),
  Object.freeze({ id: 'emotionless-calculator', nom: 'Calculateur sans émotions', faction: null, influenceDelta: -1, choixMJ: true, resume: '-1 Influence avec deux factions au choix du MJ, par Rite de la Pensée Pure.', source: 'PL p. 45' }),
  Object.freeze({ id: 'harvester', nom: 'Moissonneur', faction: null, influenceDelta: -1, choixMJ: true, resume: '-1 Influence avec une faction loyale dont le Patron prélève les sujets.', source: 'PL p. 45' }),
  Object.freeze({ id: 'motive-force-fanatic', nom: 'Fanatique de la Force Motrice', faction: null, influenceDelta: -2, choixMJ: true, resume: '-2 Influence avec la secte Electro-Priest opposée à celle du Patron.', source: 'PL p. 46' })
]);

/** Recherche un Boon par id ; lève un RangeError si inconnu. */
export function consulterBoon(boonId) {
  const b = BOONS_PATRON.find(b => b.id === boonId);
  if (!b) throw new RangeError(`Boon inconnu : ${boonId}`);
  return b;
}

/** Recherche une Liability par id ; lève un RangeError si inconnu. */
export function consulterLiability(liabilityId) {
  const l = LIABILITIES_PATRON.find(l => l.id === liabilityId);
  if (!l) throw new RangeError(`Liability inconnue : ${liabilityId}`);
  return l;
}

// ---------------------------------------------------------------------------
// Table des événements entre missions (d100 Core p. 230-231 ; d100 PL p. 133)
// ---------------------------------------------------------------------------

/**
 * Tables d100 des événements d'entre-missions : `core` (Core p. 230-231) et `mechanicus`
 * (table Adeptus Mechanicus, PL p. 133). Chaque entrée : `{ min, max, id, nom, resume, page }`.
 */
export const TABLE_EVENEMENTS_ENTRE_MISSIONS = Object.freeze({
  core: Object.freeze([
    Object.freeze({ min: 1, max: 5, id: 'arrete', nom: 'Arrêté', resume: 'Un membre du groupe est accusé d\'un crime grave ; disculpation par un test de Lore Accessible (+20) ou deux efforts supplémentaires, sinon le Patron intervient et -1 Influence avec la faction emprisonneuse.', page: 230 }),
    Object.freeze({ min: 6, max: 14, id: 'rencontre-fortuite', nom: 'Rencontre fortuite', resume: 'Un individu détenant un savoir étrange ; le prochain effort de conseil d\'expert compte comme ayant déjà localisé un expert.', page: 230 }),
    Object.freeze({ min: 15, max: 19, id: 'dispute', nom: 'Dispute', resume: 'Rencontre malencontreuse avec une autre faction ; l\'individu garde une rancune durable.', page: 230 }),
    Object.freeze({ min: 20, max: 25, id: 'mort-dans-l-ombre', nom: 'Mort dans l\'ombre', resume: 'Un PNJ allié frôle la mort et requiert un effort pour être sauvé, sinon rancune ou décès.', page: 230 }),
    Object.freeze({ min: 26, max: 29, id: 'poursuivi', nom: 'Poursuivi', resume: 'Le groupe est suivi ; prochaine mission avec l\'état Exténué.', page: 230 }),
    Object.freeze({ min: 30, max: 32, id: 'emeutes', nom: 'Émeutes', resume: 'Émeutes dans la population ; -2 DR à tous les tests d\'efforts durant l\'inter-mission.', page: 230 }),
    Object.freeze({ min: 33, max: 37, id: 'contagion', nom: 'Contagion', resume: 'Épidémie ; test de Résistance Difficile (-10) ou maladie (état Empoisonné) à la prochaine mission.', page: 230 }),
    Object.freeze({ min: 38, max: 45, id: 'repression', nom: 'Répression', resume: 'Verrouillage par les autorités ; Désavantage aux tests d\'activité illicite et d\'efforts.', page: 230 }),
    Object.freeze({ min: 46, max: 49, id: 'esprit-machine-deplaisant', nom: 'Esprit-machine mécontent', resume: 'Un équipement coûteux tombe en panne et résiste aux réparations.', page: 230 }),
    Object.freeze({ min: 50, max: 53, id: 'faveurs-rendues', nom: 'Faveurs rendues', resume: 'Quelqu\'un du passé renvoie l\'ascenseur et aidera dans un prochain effort ou mission.', page: 230 }),
    Object.freeze({ min: 54, max: 57, id: 'vision-premonitoire', nom: 'Vision prémonitoire', resume: 'Prochaine mission avec un point de Destin supplémentaire (non récupérable).', page: 230 }),
    Object.freeze({ min: 58, max: 62, id: 'cadeau-inattendu', nom: 'Cadeau inattendu', resume: 'Un équipement Commun utile offert par un bienfaiteur inconnu.', page: 231 }),
    Object.freeze({ min: 63, max: 63, id: 'patron-en-difficulte', nom: 'Patron en difficulté', resume: 'Une seule fois par inter-mission : le Patron subit un revers (-1 Influence avec une faction concernée s\'il est humilié).', page: 231 }),
    Object.freeze({ min: 64, max: 74, id: 'chasseur-de-primes', nom: 'Chasseur de primes', resume: 'Une prime est mise sur la tête du groupe ; un chasseur de primes surgira dans une future mission.', page: 231 }),
    Object.freeze({ min: 75, max: 79, id: 'obligations', nom: 'Obligations', resume: 'Un ancien créancier réclame un service substantiel, possiblement base d\'une future mission.', page: 231 }),
    Object.freeze({ min: 80, max: 85, id: 'opportunite-inesperee', nom: 'Opportunité inespérée', resume: 'Gains faciles : un effort de Revenus réussi rapporte le double durant cet inter-mission.', page: 231 }),
    Object.freeze({ min: 86, max: 91, id: 'celebration-de-victoire', nom: 'Célébration de victoire', resume: 'Grande célébration ; les participants ignorent le prochain état Exténué subi.', page: 231 }),
    Object.freeze({ min: 92, max: 95, id: 'dime-ecrasante', nom: 'Dîme écrasante', resume: 'Perte de 50% de la richesse accumulée non investie, ou remise d\'une arme Commune ou Rare par personnage.', page: 231 }),
    Object.freeze({ min: 96, max: 100, id: 'visiteur-tres-important', nom: 'Visiteur très important', resume: 'Test social Très ardu (-30) : succès -> +1 Influence avec sa faction (max +2), échec -> -1.', page: 231 })
  ]),
  mechanicus: Object.freeze([
    Object.freeze({ min: 1, max: 6, id: 'sabotage', nom: 'Sabotage', resume: 'Serviteurs défectueux ; disponibilités du marché divisées par deux (arrondi au supérieur) jusqu\'au prochain inter-mission.', page: 133 }),
    Object.freeze({ min: 7, max: 12, id: 'scrapcode', nom: 'Scrapcode', resume: 'Rumeurs d\'infestation de code ; un effort de purification rituelle sinon -2 DR à tous les tests de Sociabilité à la prochaine aventure.', page: 133 }),
    Object.freeze({ min: 13, max: 18, id: 'rumeur-binarique', nom: 'Rumeur binarique', resume: 'Fluctuations aetheriques : pas d\'effort de consolidation d\'Influence durant cet inter-mission.', page: 133 }),
    Object.freeze({ min: 19, max: 25, id: 'volonte-du-triumvirat', nom: 'Volonté du Triumvirat', resume: 'Mission de loyauté sous forme d\'effort long terme ; une augmétique offerte à l\'issue.', page: 133 }),
    Object.freeze({ min: 26, max: 32, id: 'confusion-machine', nom: 'Confusion machine', resume: 'Test Tech (Ingénierie) étendu Ardu (-20), 6 succès requis ; réussite -> +1 Influence du Patron avec le Mechanicus.', page: 133 }),
    Object.freeze({ min: 33, max: 39, id: 'la-chair-est-faible', nom: 'La chair est faible', resume: 'Un effort pour entretenir son corps, sinon Désavantage aux tests de F et E jusqu\'au prochain inter-mission.', page: 133 }),
    Object.freeze({ min: 40, max: 46, id: 'l-oeil-de-vos-superieurs', nom: 'L\'œil de vos supérieurs', resume: 'Influence personnelle avec le Mechanicus doublée jusqu\'au prochain inter-mission.', page: 133 }),
    Object.freeze({ min: 47, max: 53, id: 'raisonnement-schismatique', nom: 'Raisonnement schismatique', resume: 'Dispute théologique entre Tech-Priests ; il devient trivial de provoquer une émeute en y prenant part.', page: 133 }),
    Object.freeze({ min: 54, max: 60, id: 'sous-routines-mises-a-jour', nom: 'Sous-routines mises à jour', resume: 'Une augmétique améliorée au choix ; d10 : 1-7 -> +1 DR avec, 8+ -> bonus mais défaillance permanente plus tard.', page: 133 }),
    Object.freeze({ min: 61, max: 66, id: 'leve-de-recrutement', nom: 'Levée de recrutement', resume: 'Skitarii en maraude ; test de Discrétion Intermédiaire (+0) réussi sinon un effort perdu.', page: 133 }),
    Object.freeze({ min: 67, max: 73, id: 'allies-de-confiance', nom: 'Alliés de confiance', resume: 'Tâches pour un allié du Patron ; un effort permet d\'augmenter d\'un grade la solde jusqu\'au prochain inter-mission.', page: 133 }),
    Object.freeze({ min: 74, max: 80, id: 'tresor-d-heretique', nom: 'Trésor d\'hérétique', resume: 'Inventaire d\'un cache d\'équipement hérétique ; un personnage peut en détourner un (jusqu\'à 3000 solaires) pour 1 point de Corruption.', page: 133 }),
    Object.freeze({ min: 81, max: 87, id: 'delegation-de-chevaliers', nom: 'Délégation de chevaliers', resume: 'Une délégation de Maison de Chevaliers ; un effort pour gagner un allié du Patron.', page: 133 }),
    Object.freeze({ min: 88, max: 96, id: 'supplements-biochimiques', nom: 'Suppléments biochimiques', resume: '2d10 stims de combat expérimentaux : +1 DR en CC/CT pendant 1d10 rounds, puis Désavantage d\'autant.', page: 133 }),
    Object.freeze({ min: 97, max: 100, id: 'benediction-de-l-omnissiah', nom: 'Bénédiction de l\'Omnimessie', resume: 'Reconsécration d\'une machine ; un effort de contemplation permet d\'acquérir le Talent Foi (Culte de Mars) pour 50 XP.', page: 133 })
  ])
});

/** Consulte la table des événements : entrée couvrant le jet, ou RangeError. */
export function consulterEvenement(table, jet) {
  const entrees = TABLE_EVENEMENTS_ENTRE_MISSIONS[table];
  if (!entrees) throw new RangeError(`Table d'événements inconnue : ${table}`);
  const j = normaliserJet(jet);
  const trouvee = entrees.find(e => j >= e.min && j <= e.max);
  if (!trouvee) throw new RangeError(`Aucun événement pour le jet ${j} sur la table « ${table} »`);
  return trouvee;
}

// ---------------------------------------------------------------------------
// Activités (efforts) d'entre-missions (Core p. 229-234 ; PL p. 134-145)
// ---------------------------------------------------------------------------

/**
 * Efforts d'entre-missions : de groupe et individuels (Core p. 229-234) et Mechanicus
 * (individuels PL p. 134-138, de groupe PL p. 138-142, long terme PL p. 143-145).
 * Chaque entrée : `{ id, nom, type, competence?, carac?, difficulte?, resume, source }`.
 * `type` : 'groupe' | 'individuelle' | 'long-terme'. `difficulte` = id de DIFFICULTES
 * (regles.js). `carac` = caractéristique de repli si le participant n'a pas la compétence.
 */
export const ACTIVITES_ENTRE_MISSIONS = Object.freeze([
  // Efforts de groupe, Core p. 229
  Object.freeze({ id: 'campagne-de-murmures', nom: 'Campagne de murmures', type: 'groupe', competence: 'Rapport (Charme)', carac: 'Soc', difficulte: 'ardu', resume: 'Test étendu Ardu (-20) de Rapport (Charme), 8 DR cumulés requis, un test par effort ; réussite -> +1 Influence du Patron avec la faction choisie, sinon sabotage -> -1 et d10 contre les tentatives passées.', source: 'Core p. 229' }),
  Object.freeze({ id: 'entrainement-au-combat', nom: 'Entraînement au combat', type: 'groupe', competence: null, carac: null, difficulte: null, resume: 'Le groupe s\'entraîne ; à la prochaine mission, un combat au choix démarre avec +1 Supériorité.', source: 'Core p. 229' }),
  Object.freeze({ id: 'bolster-defences', nom: 'Renforcer les défenses', type: 'groupe', competence: null, carac: null, difficulte: null, resume: '+1 Supériorité si la base est attaquée ou arraisonnée, cumulable jusqu\'à +3.', source: 'Core p. 229' }),
  // Efforts individuels, Core p. 231-234
  Object.freeze({ id: 'speculation', nom: 'Spéculation', type: 'individuelle', competence: null, carac: null, difficulte: null, resume: 'Investir des solaires en choisissant un risque de 1 à 20 ; au prochain inter-mission, 1d100 > risque -> gain de risque %, sinon tout est perdu.', source: 'Core p. 231-232' }),
  Object.freeze({ id: 'commission', nom: 'Commission', type: 'individuelle', competence: null, carac: null, difficulte: null, resume: 'Commander un équipement rare : localiser d\'abord un Tech-Priest (conseil d\'expert) puis payer le coût complet.', source: 'Core p. 232' }),
  Object.freeze({ id: 'consolider-influence', nom: 'Consolider l\'Influence', type: 'individuelle', competence: 'Rapport', carac: 'Soc', difficulte: 'intermediaire', resume: 'Test de Rapport Intermédiaire (+0) : réussite -> +1 Influence avec la faction (max +3) et -1 sur chacun des 3 contacts choisis ; maladresse -> -1 Influence avec l\'un d\'eux.', source: 'Core p. 232, 194' }),
  Object.freeze({ id: 'crafting', nom: 'Fabrication', type: 'individuelle', competence: 'Tech (Ingénierie)', carac: 'Int', difficulte: null, resume: 'Test Tech (Ingénierie) étendu, difficulté selon la disponibilité ; matériaux à 1/4 du prix ; un test par effort, test final à la fin.', source: 'Core p. 232-233' }),
  Object.freeze({ id: 'devout-worship', nom: 'Culte fervent', type: 'individuelle', competence: 'Lore (Théologie)', carac: 'Int', difficulte: 'intermediaire', resume: 'Test de Lore (Théologie) Intermédiaire (+0) : réussite -> +1 point de Destin jusqu\'à la fin de la prochaine mission.', source: 'Core p. 233' }),
  Object.freeze({ id: 'exhaustive-drilling', nom: 'Exercices épuisants', type: 'individuelle', competence: null, carac: null, difficulte: null, resume: 'Une arme au choix : les maladresses avec cette arme sont ignorées à la prochaine mission.', source: 'Core p. 233' }),
  Object.freeze({ id: 'medicae-in-extremis', nom: 'Medicae in extremis', type: 'individuelle', competence: null, carac: null, difficulte: null, resume: 'Soigner une blessure grave ; exige d\'abord un chirurgien compétent (conseil d\'expert), trois tests de traitement possibles.', source: 'Core p. 233-234' }),
  Object.freeze({ id: 'garner-reputation', nom: 'Se faire une réputation', type: 'individuelle', competence: 'Rapport (Charme)', carac: 'Soc', difficulte: 'intermediaire', resume: 'Test de Rapport (Charme) Intermédiaire (+0) auprès d\'une faction déjà rencontrée : réussite -> +1 Influence avec elle jusqu\'à la fin de la prochaine mission ; maladresse enregistrée, tentatives suivantes Difficile (-10), seconde maladresse -> -1 Influence.', source: 'Core p. 234' }),
  Object.freeze({ id: 'income', nom: 'Revenus', type: 'individuelle', competence: null, carac: null, difficulte: 'intermediaire', resume: 'Test Intermédiaire (+0) avec une compétence ou spécialisation ayant des avances : 100 solaires par DR (150 avec spécialisation).', source: 'Core p. 234' }),
  Object.freeze({ id: 'training-rites', nom: 'Rites d\'entraînement', type: 'individuelle', competence: null, carac: null, difficulte: 'intermediaire', resume: 'Test Intermédiaire (+0) avec une compétence ayant au moins une avance : réussite -> Avantage à son prochain usage pendant la prochaine mission.', source: 'Core p. 234' }),
  Object.freeze({ id: 'scout-surroundings', nom: 'Éclairer les environs', type: 'individuelle', competence: null, carac: null, difficulte: null, resume: 'Une zone au plus grande qu\'une ville : Avantage aux tests d\'Intelligence (Lore) et de Navigation la concernant à la prochaine mission.', source: 'Core p. 234' }),
  Object.freeze({ id: 'consult-savant', nom: 'Consulter un savant', type: 'individuelle', competence: 'Rapport (Enquête)', carac: 'Soc', difficulte: 'intermediaire', resume: 'Test d\'Enquête Intermédiaire (+0), Difficile (-10) si expertise Restreinte, Ardu (-20) si hérétique : réussite -> +2 DR à un test pertinent avec cet expert à la prochaine mission.', source: 'Core p. 234' }),
  // Efforts individuels Mechanicus, PL p. 134-138
  Object.freeze({ id: 'creer-arme-combi', nom: 'Créer une arme combinée', type: 'individuelle', competence: 'Tech (Ingénierie)', carac: 'Int', difficulte: 'intermediaire', resume: 'Combiner deux armes ; matériaux à 300 solaires ou moitié du plus cher ; résultat selon les DR (défauts selon table).', source: 'PL p. 134-135' }),
  Object.freeze({ id: 'ameliorer-serviteur', nom: 'Améliorer un serviteur', type: 'individuelle', competence: 'Tech (Automates)', carac: 'Int', difficulte: 'ardu', resume: 'Test Tech (Automates) Ardu (-20) ; les DR sont cumulables et dépensés en modifications, avec un défaut par modification.', source: 'PL p. 135-136' }),
  Object.freeze({ id: 'ameliorations-experimentales', nom: 'Améliorations expérimentales', type: 'individuelle', competence: 'Tech (Augmétiques)', carac: 'Int', difficulte: 'intermediaire', resume: 'Test Tech (Augmétiques) Intermédiaire (+0) : réussite -> bonus de DR de l\'augmétique doublé ; double -> l\'augmétique cesse de fonctionner.', source: 'PL p. 136' }),
  Object.freeze({ id: 'ameliorer-arme', nom: 'Améliorer une arme', type: 'individuelle', competence: 'Tech (Ingénierie)', carac: 'Int', difficulte: 'ardu', resume: 'Test Tech (Ingénierie) Ardu (-20) ; un trait ajouté par succès, chacun exigeant un test de Lore (Cult Mechanicus) réussi.', source: 'PL p. 136-137' }),
  Object.freeze({ id: 'maintenir-systemes', nom: 'Maintenir les systèmes', type: 'individuelle', competence: 'Tech (Ingénierie)', carac: 'Int', difficulte: 'intermediaire', resume: 'Test Tech (Ingénierie) Intermédiaire (+0) : première panne d\'équipement évitée ; +1 DR -> équipement d\'un autre personnage aussi entretenu.', source: 'PL p. 138' }),
  Object.freeze({ id: 'protocoles-monofocus', nom: 'Protocoles monofocus', type: 'individuelle', competence: null, carac: null, difficulte: 'ardu', resume: 'Une arme au choix, test avec sa compétence d\'attaque Ardu (-20) ou Tech (Augmétiques/Biologis) Intermédiaire (+0) : +1 DR avec cette arme, -1 DR avec les autres, jusqu\'au prochain inter-mission.', source: 'PL p. 138' }),
  Object.freeze({ id: 'presenter-recherche', nom: 'Présenter des recherches', type: 'individuelle', competence: 'Tech', carac: 'Int', difficulte: 'tres-ardu', resume: 'Test Tech Très ardu (-30) d\'une spécialité au choix : réussite -> +1 Influence temporaire avec le Mechanicus ou un nouveau contact Mechanicus à +1.', source: 'PL p. 138' }),
  Object.freeze({ id: 'sanctifier-vehicule', nom: 'Sanctifier un véhicule', type: 'individuelle', competence: 'Tech (Ingénierie)', carac: 'Int', difficulte: 'intermediaire', resume: 'Réparer un véhicule : test Tech (Ingénierie) Intermédiaire (+0), coût 10% du prix ou 2000 solaires par réparation (le moins cher) ; +1 DR au Pilotage et aux armes du véhicule à la prochaine mission.', source: 'PL p. 138' }),
  // Efforts de groupe Mechanicus, PL p. 138-142
  Object.freeze({ id: 'analyse-de-bataille', nom: 'Analyse de bataille', type: 'groupe', competence: 'Vigilance (Vue)', carac: 'Per', difficulte: 'difficile', resume: 'Chaque participant teste Vigilance (Vue) Difficile (-10) : réussite -> +1 DR contre le même groupe et en Discrétion pour l\'éviter ; le groupe gagne +1 Supériorité contre lui.', source: 'PL p. 138-139' }),
  Object.freeze({ id: 'construire-vehicule', nom: 'Construire ou trouver un véhicule', type: 'groupe', competence: 'Tech (Ingénierie)', carac: 'Int', difficulte: 'intermediaire', resume: 'Test étendu Intermédiaire (+0) de Tech (Ingénierie) (construction) ou Rapport (Marchandage/Enquête) (fourniture), résultats cumulés ; 1000 solaires de matériaux par effort ; table de création selon les DR.', source: 'PL p. 139' }),
  Object.freeze({ id: 'fabrication-de-masse', nom: 'Fabrication de masse', type: 'groupe', competence: 'Tech (Ingénierie)', carac: 'Int', difficulte: null, resume: 'Test Tech (Ingénierie) étendu, difficulté selon la disponibilité ; table coûts/DR, les consommables créés sont doublés.', source: 'PL p. 140' }),
  Object.freeze({ id: 'reforger-radical', nom: 'Reforger radical', type: 'groupe', competence: 'Tech', carac: 'Int', difficulte: 'tres-ardu', resume: 'Test Tech Très ardu (-30) combiné à un test Tech (Augmétiques/Biologis/Interdit) Intermédiaire (+0) : reforge du sujet selon la table (échange d\'augmétiques, de talents ; plus d\'un talent -> exposition mineure à la Corruption).', source: 'PL p. 141' }),
  Object.freeze({ id: 'venerer-omnissiah', nom: 'Vénérer l\'Omnimessie', type: 'groupe', competence: null, carac: null, difficulte: null, resume: 'Test étendu de groupe, 30 DR requis, 2 DR par participant (Discipline (Sang-froid), Linguistique (Cant Mechanicus), Lore (Théologie), Présence (Commandement), Rapport (Charme)) ; chaque réussite individuelle -> au choix Avantage, une avance ou +1 Influence temporaire Mechanicus ; 2 DR/participant -> +1 Influence du Patron avec le Mechanicus (max +3).', source: 'PL p. 142' }),
  // Efforts long terme Mechanicus, PL p. 143-145
  Object.freeze({ id: 'recherche-archeotech', nom: 'Recherche d\'archéotech', type: 'long-terme', competence: 'Logique (Investigation)', carac: 'Int', difficulte: 'ardu', resume: 'Premier effort : 3 jets sur la table des rumeurs (PL p. 143) ; puis test de Logique (Investigation) Ardu (-20) par inter-mission ; 20 DR cumulés -> une piste vers l\'archéotech.', source: 'PL p. 143-144' }),
  Object.freeze({ id: 'etablir-manufactorum', nom: 'Établir un manufactorum', type: 'long-terme', competence: 'Tech (Ingénierie)', carac: 'Int', difficulte: 'ardu', resume: 'Test Ardu (-20) de Logique (Évaluation), Présence (Commandement), Rapport (Charme) ou Tech (Ingénierie) ; 20 DR cumulés pour consacrer le manufactorum ; achèvement -> +1 Influence du Patron avec le Mechanicus et +1 avec une faction au choix, achats à moitié prix.', source: 'PL p. 145' })
]);

/** Recherche une activité par id ; lève un RangeError si inconnue. */
export function consulterActivite(activiteId) {
  const a = ACTIVITES_ENTRE_MISSIONS.find(a => a.id === activiteId);
  if (!a) throw new RangeError(`Activité inconnue : ${activiteId}`);
  return a;
}

// ---------------------------------------------------------------------------
// État de campagne
// ---------------------------------------------------------------------------

/**
 * État initial d'une campagne, 100 % sérialisable JSON et facultatif :
 * `{ version: 1, patron: null, influencePatron: {}, influencePersonnelle: {}, contacts: [], evenements: [], journal: [] }`.
 */
export function creerCampagne() {
  return { version: 1, patron: null, influencePatron: {}, influencePersonnelle: {}, contacts: [], evenements: [], journal: [] };
}

/** Borne une valeur d'Influence strictement entre -5 et +5 (Core p. 192). */
export function clampInfluence(v) {
  const n = Math.trunc(Number(v) || 0);
  return Math.max(-5, Math.min(5, n));
}

const idsDepuis = (liste) => (liste ?? []).map(x => (typeof x === 'string' ? x : x?.id)).filter(Boolean);

/**
 * Applique les ajustements d'Influence d'un Boon/Liability à `etat.influencePatron`.
 * - `deltas` : objet `{ factionId: delta }`, deltas multi-signes appliqués tels quels
 *   (ex. +1 avec trois factions et -1 avec une quatrième, PL p. 42) ;
 * - `siFactionPatron` : règle conditionnelle `{ factionPatron: { factionCible: delta } }`
 *   (Core p. 32) ; plusieurs cibles = au choix, la cible est `choix[entree.id]` si fournie
 *   et listée, sinon la première listée ;
 * - `faction` unique + `influenceDelta` : ajustement direct ; `faction` tableau non
 *   `choixMJ` : ajustement sur chaque faction listée ; `choixMJ` ou `faction` null : laissé au MJ.
 */
function appliquerDeltaInfluence(etat, entree, factionPatron, choix = {}) {
  const ajuste = (f, d) => { etat.influencePatron[f] = clampInfluence((etat.influencePatron[f] ?? 0) + d); };
  if (entree.deltas) {
    for (const [f, d] of Object.entries(entree.deltas)) ajuste(f, d);
    return;
  }
  if (entree.siFactionPatron) {
    const regle = entree.siFactionPatron[factionPatron];
    if (!regle) return;
    const cibles = Object.keys(regle);
    const choisie = choix[entree.id] && cibles.includes(choix[entree.id]) ? choix[entree.id] : cibles[0];
    ajuste(choisie, regle[choisie]);
    return;
  }
  if (entree.influenceDelta == null) return;
  const factions = Array.isArray(entree.faction) ? (entree.choixMJ ? [] : entree.faction) : (entree.faction ? [entree.faction] : []);
  for (const f of factions) ajuste(f, entree.influenceDelta);
}

/**
 * Définit le Patron de la campagne et normalise
 * `{ nom, faction, devoir, motivation, comportement, solde, boons, liabilities, notes, source, choix? }`.
 * Initialise l'Influence du Patron à +2 avec sa propre faction (Core p. 42), puis applique
 * les ajustements d'Influence des Boons/Liabilities (et du Boon de devoir si `devoir` est une
 * sous-option Mechanicus connue) via `appliquerDeltaInfluence` ; `donnees.choix` =
 * `{ boonId: factionId }` résout les cibles au choix des règles conditionnelles (Core p. 32).
 * Renvoie un nouvel état de campagne.
 */
export function definirPatron(campagne, donnees = {}) {
  const nom = String(donnees.nom ?? '').trim();
  const faction = String(donnees.faction ?? '').trim();
  if (!nom) throw new RangeError('Le Patron exige un nom.');
  consulterFaction(faction); // lève un RangeError si la faction est inconnue
  const patron = {
    nom,
    faction,
    devoir: String(donnees.devoir ?? ''),
    motivation: String(donnees.motivation ?? ''),
    comportement: String(donnees.comportement ?? ''),
    solde: String(donnees.solde ?? 'standard'), // grade de solde Standard par défaut, Core p. 28
    boons: idsDepuis(donnees.boons),
    liabilities: idsDepuis(donnees.liabilities),
    notes: String(donnees.notes ?? ''),
    source: String(donnees.source ?? '')
  };
  // Boon de devoir des sous-options Mechanicus (PL p. 32-40).
  const sousOption = FACTIONS_IMPERIUM.find(f => f.id === faction)?.sousOptions?.find(s => s.id === patron.devoir);
  const boonsEffectifs = sousOption?.boonDuty && !patron.boons.includes(sousOption.boonDuty)
    ? [...patron.boons, sousOption.boonDuty]
    : patron.boons;
  let etat = clone(campagne);
  etat.patron = patron;
  etat.influencePatron = { [faction]: clampInfluence(2) }; // +2 Influence avec sa faction, Core p. 42
  const choix = donnees.choix ?? {};
  for (const boonId of boonsEffectifs) {
    const b = BOONS_PATRON.find(x => x.id === boonId);
    if (!b) continue;
    appliquerDeltaInfluence(etat, b, faction, choix);
  }
  for (const liabilityId of patron.liabilities) {
    const l = LIABILITIES_PATRON.find(x => x.id === liabilityId);
    if (!l) continue;
    appliquerDeltaInfluence(etat, l, faction, choix);
  }
  etat.journal = [...(etat.journal ?? []), { type: 'patron', nom, faction, influencePatron: clone(etat.influencePatron) }];
  return etat;
}

// ---------------------------------------------------------------------------
// Influence (Core p. 192-195)
// ---------------------------------------------------------------------------

function ajuster(campagne, cible, factionId, delta, motif, options, type) {
  consulterFaction(factionId);
  const brut = Math.trunc(Number(delta) || 0);
  // p. 195 : durant une mission, l'Influence ne peut normalement monter que d'un niveau,
  // mais peut chuter bien plus (contrôle optionnel `limiteMission`).
  const applique = options?.limiteMission && brut > 0 ? Math.min(brut, 1) : brut;
  const avant = cible[factionId] ?? 0;
  const apres = clampInfluence(avant + applique); // bornes -5..+5, Core p. 192
  const journal = [...(campagne.journal ?? []), { type, factionId, delta: brut, applique, avant, apres, motif: String(motif ?? '') }];
  return { apres, journal };
}

/**
 * Ajuste l'Influence du Patron avec une faction (bornée -5..+5, Core p. 192), consignée
 * dans le journal. `options.limiteMission` (Core p. 195) : plafonne une hausse à +1.
 * Renvoie un nouvel état de campagne.
 */
export function ajusterInfluencePatron(campagne, factionId, delta, motif, options = {}) {
  const { apres, journal } = ajuster(campagne, campagne.influencePatron ?? {}, factionId, delta, motif, options, 'influence-patron');
  return { ...clone(campagne), influencePatron: { ...(campagne.influencePatron ?? {}), [factionId]: apres }, journal };
}

/**
 * Ajuste l'Influence personnelle d'un personnage avec une faction (bornée -5..+5,
 * Core p. 192-193), consignée dans le journal. `options.limiteMission` (Core p. 195) :
 * plafonne une hausse à +1. Renvoie un nouvel état de campagne.
 */
export function ajusterInfluencePersonnelle(campagne, persoId, factionId, delta, motif, options = {}) {
  const perso = String(persoId ?? '');
  if (!perso) throw new RangeError('persoId requis pour une Influence personnelle.');
  const courant = campagne.influencePersonnelle?.[perso] ?? {};
  const { apres, journal } = ajuster(campagne, courant, factionId, delta, motif, options, 'influence-personnelle');
  return {
    ...clone(campagne),
    influencePersonnelle: { ...(campagne.influencePersonnelle ?? {}), [perso]: { ...courant, [factionId]: apres } },
    journal
  };
}

/**
 * Modificateur de DR d'un test social (Core p. 42, 192) : chaque point d'Influence
 * applicable vaut +1 DR. `utiliserPatron` -> Influence du Patron avec la faction (Core p. 42,
 * 193) ; sinon Influence personnelle de `persoId` avec la faction. `contactId` optionnel :
 * l'Influence du Contact s'ajoute à celle de la faction (Core p. 193). `temporaire` :
 * Influence temporaire (Core p. 195), ex. pot-de-vin, jusqu'au prochain test social échoué
 * avec ce contact. Retourne le modificateur (-5..+5 + temporaire).
 */
export function bonusDRInfluence(campagne, { persoId, factionId, utiliserPatron = false, temporaire = 0, contactId = null } = {}) {
  consulterFaction(factionId);
  let base = utiliserPatron
    ? (campagne.influencePatron?.[factionId] ?? 0)
    : (campagne.influencePersonnelle?.[persoId]?.[factionId] ?? 0);
  if (contactId) {
    const contact = (campagne.contacts ?? []).find(c => c.id === contactId);
    if (!contact) throw new RangeError(`Contact inconnu : ${contactId}`);
    // Core p. 193 : le Contact doit appartenir à la faction et au personnage concernés.
    if (contact.factionId !== factionId) throw new RangeError(`Le contact « ${contactId} » n'appartient pas à la faction « ${factionId} » (Core p. 193).`);
    const persoDemande = String(persoId ?? '');
    if (persoDemande && contact.persoId !== persoDemande) throw new RangeError(`Le contact « ${contactId} » n'appartient pas au personnage « ${persoDemande} » (Core p. 193).`);
    base += contact.influence ?? 0; // Core p. 193 : Influence du Contact + Influence de la faction
  }
  return clampInfluence(base) + (Math.trunc(Number(temporaire) || 0));
}

// ---------------------------------------------------------------------------
// Contacts (Core p. 193-194 ; contacts machariens MJ p. 168-177)
// ---------------------------------------------------------------------------

/**
 * Ajoute un Contact (Core p. 193) : `{ id, nom, factionId, persoId, influence, role, source }`,
 * `influence` bornée -5..+5 et à +1 par défaut. Renvoie un nouvel état de campagne.
 */
export function ajouterContact(campagne, { nom, factionId, persoId, influence = 1, role = '', source = '' } = {}) {
  const n = String(nom ?? '').trim();
  if (!n) throw new RangeError('Le Contact exige un nom.');
  consulterFaction(factionId);
  const perso = String(persoId ?? '').trim();
  if (!perso) throw new RangeError('persoId requis pour un Contact.');
  const id = `contact-${(campagne.contacts ?? []).length + 1}`;
  const contact = { id, nom: n, factionId, persoId: perso, influence: clampInfluence(influence), role: String(role ?? ''), source: String(source ?? '') };
  return {
    ...clone(campagne),
    contacts: [...(campagne.contacts ?? []), contact],
    journal: [...(campagne.journal ?? []), { type: 'contact', contact: clone(contact) }]
  };
}

/**
 * Ajuste l'Influence d'un Contact (bornée -5..+5, Core p. 192-193), consigné dans le
 * journal. Renvoie un nouvel état de campagne.
 */
export function modifierInfluenceContact(campagne, contactId, delta, motif = '') {
  const brut = Math.trunc(Number(delta) || 0);
  const contacts = (campagne.contacts ?? []).map(c => {
    if (c.id !== contactId) return c;
    const apres = clampInfluence((c.influence ?? 0) + brut);
    return { ...c, influence: apres };
  });
  if (!contacts.some(c => c.id === contactId)) throw new RangeError(`Contact inconnu : ${contactId}`);
  const avant = campagne.contacts.find(c => c.id === contactId).influence ?? 0;
  const apres = contacts.find(c => c.id === contactId).influence;
  return {
    ...clone(campagne),
    contacts,
    journal: [...(campagne.journal ?? []), { type: 'contact-influence', contactId, delta: brut, avant, apres, motif: String(motif ?? '') }]
  };
}

/**
 * Consolider l'Influence (Core p. 194, 232) : exige exactement 3 Contacts différents du
 * personnage à +1 ou plus dans la même faction (les `contactIds` choisis, ou les 3 premiers
 * éligibles) ; réussite -> +1 Influence avec la faction et -1 sur chacun des 3 contacts
 * choisis. Core p. 232 : refuse (RangeError) si l'Influence personnelle avec la faction est
 * déjà à +3 ou plus (pas d'augmentation au-delà de +3 par ce biais). Renvoie un nouvel état.
 */
export function consoliderInfluence(campagne, { persoId, factionId, contactIds = null } = {}) {
  const perso = String(persoId ?? '');
  if (!perso) throw new RangeError('persoId requis pour consolider.');
  consulterFaction(factionId);
  const eligibles = (campagne.contacts ?? []).filter(c => c.persoId === perso && c.factionId === factionId && (c.influence ?? 0) >= 1);
  const avant = ((campagne.influencePersonnelle ?? {})[perso] ?? {})[factionId] ?? 0;
  // p. 232 : pas d'augmentation de l'Influence personnelle au-delà de +3 par ce biais.
  if (avant >= 3) {
    throw new RangeError(`Influence personnelle déjà à +${avant} avec « ${factionId} » : la consolidation ne peut pas dépasser +3 (Core p. 232).`);
  }
  let choisis;
  if (contactIds != null) {
    const distincts = [...new Set(contactIds)];
    if (distincts.length !== 3 || contactIds.length !== 3) {
      throw new RangeError(`Consolider l'Influence exige exactement 3 contacts différents (Core p. 194, 232) ; ${distincts.length} distinct(s) fourni(s).`);
    }
    const invalides = distincts.filter(id => !eligibles.some(c => c.id === id));
    if (invalides.length > 0) {
      throw new RangeError(`Contacts non éligibles (hors personnage, faction ou +1) : ${invalides.join(', ')} (Core p. 194, 232).`);
    }
    choisis = distincts;
  } else {
    if (eligibles.length < 3) {
      throw new RangeError(`Consolider l'Influence exige 3 contacts à +1 ou plus dans la faction « ${factionId} » (Core p. 194, 232) ; ${eligibles.length} éligibles.`);
    }
    choisis = eligibles.slice(0, 3).map(c => c.id);
  }
  let etat = clone(campagne);
  const courant = (etat.influencePersonnelle ?? {})[perso] ?? {};
  // avant < 3, donc apres <= +3 (p. 232).
  const apresFaction = clampInfluence((courant[factionId] ?? 0) + 1);
  etat.influencePersonnelle = { ...(etat.influencePersonnelle ?? {}), [perso]: { ...courant, [factionId]: apresFaction } };
  etat.contacts = (etat.contacts ?? []).map(c => choisis.includes(c.id) ? { ...c, influence: clampInfluence((c.influence ?? 0) - 1) } : c);
  etat.journal = [...(etat.journal ?? []), { type: 'consolider-influence', persoId: perso, factionId, contacts: [...choisis], factionAvant: courant[factionId] ?? 0, factionApres: apresFaction }];
  return etat;
}

/**
 * Érosion des Contacts (Core p. 194) : par tranche de 3 Contacts à -1 ou moins dans la même
 * faction, l'Influence du personnage avec cette faction baisse automatiquement de -1 (à la
 * fin de la mission en cours) et chacun des 3 contacts de la tranche regagne +1. Renvoie un
 * nouvel état de campagne ; le journal porte `erosion: true` quand l'érosion s'applique.
 */
export function verifierErosionContacts(campagne, { persoId, factionId } = {}) {
  const perso = String(persoId ?? '');
  if (!perso) throw new RangeError('persoId requis pour vérifier l\'érosion.');
  consulterFaction(factionId);
  const negatifs = (campagne.contacts ?? []).filter(c => c.persoId === perso && c.factionId === factionId && (c.influence ?? 0) <= -1);
  // p. 194 : une perte de -1 par tranche de 3 contacts négatifs, +1 sur ces 3 contacts.
  const tranches = Math.floor(negatifs.length / 3);
  if (tranches === 0) {
    return { ...clone(campagne), journal: [...(campagne.journal ?? []), { type: 'erosion', persoId: perso, factionId, erosion: false, negatifs: negatifs.length }] };
  }
  const remontes = negatifs.slice(0, tranches * 3);
  let etat = clone(campagne);
  const courant = (etat.influencePersonnelle ?? {})[perso] ?? {};
  const avant = courant[factionId] ?? 0;
  const apres = clampInfluence(avant - tranches); // baisse automatique, Core p. 194
  etat.influencePersonnelle = { ...(etat.influencePersonnelle ?? {}), [perso]: { ...courant, [factionId]: apres } };
  etat.contacts = (etat.contacts ?? []).map(c => remontes.some(n => n.id === c.id) ? { ...c, influence: clampInfluence((c.influence ?? 0) + 1) } : c);
  etat.journal = [...(etat.journal ?? []), { type: 'erosion', persoId: perso, factionId, erosion: true, tranches, contacts: remontes.map(c => c.id), factionAvant: avant, factionApres: apres }];
  return etat;
}

// ---------------------------------------------------------------------------
// Entre-missions : événements et activités (Core p. 228-234 ; PL p. 132-145)
// ---------------------------------------------------------------------------

/**
 * Tire un événement d'entre-missions (Core p. 230-231, table 'core' ; PL p. 133, table
 * 'mechanicus'). `jet` fourni directement, sinon un d100 est demandé à `des`. L'événement
 * est consigné dans `evenements` et le journal. Renvoie un nouvel état de campagne.
 */
export function tirerEvenementEntreMissions(campagne, { table = 'core', jet = null } = {}, des = null) {
  const j = jet !== null && jet !== undefined ? normaliserJet(jet) : d100(des, { motif: 'evenement-entre-missions', table });
  const entree = consulterEvenement(table, j);
  const evenement = { table, jet: j, id: entree.id, nom: entree.nom };
  return {
    ...clone(campagne),
    evenements: [...(campagne.evenements ?? []), evenement],
    journal: [...(campagne.journal ?? []), { type: 'evenement', ...evenement }]
  };
}

/** Seuil d'une compétence sur un profil participant (compétence, parent, puis carac de repli). */
function seuilParticipant(participant, competence, caracRepli) {
  if (!competence) return 0;
  const c = participant?.competences ?? {};
  const brut = c[competence];
  if (brut !== undefined && brut !== null && Number.isFinite(Number(brut))) return Number(brut);
  const m = String(competence).match(/^(.+)\s*\((.+)\)$/);
  if (m) {
    const parent = c[m[1].trim()];
    if (parent !== undefined && parent !== null && Number.isFinite(Number(parent))) return Number(parent);
  }
  return Number(participant?.carac?.[caracRepli]) || 0;
}

/**
 * Résous une activité d'entre-missions : teste la compétence associée via `prevoirTest`
 * (regles.js) avec un jet d100 fourni par `des`, et consigne le résultat dans le journal.
 * Une activité sans test (`competence` null, ex. entraînement de groupe) ne consomme
 * aucun dé et renvoie `resultat: null`.
 * Si `activiteId === 'consolider-influence'` (Core p. 232, 194) : réussite -> applique
 * `consoliderInfluence` ; maladresse (99-00, ou double 11/22/.../99/100 en échec, p. 188,
 * 213) -> -1 Influence sur le premier contact concerné (premier `contactIds` choisi, ou
 * premier contact éligible sans `contactIds`). `participant` = profil `{ id?, competences, carac }`.
 * Renvoie `{ campagne, activite, resultat }` (campagne = nouvel état).
 */
export function resoudreActiviteEntreMissions(campagne, { activiteId, participant = null, competence = null, seuil = null, difficulte = null, bonusDR = 0, avantages = [], desavantages = [], factionId = null, contactIds = null } = {}, des = null) {
  const activite = consulterActivite(activiteId);
  const comp = competence ?? activite.competence ?? null;
  const diff = difficulte ?? activite.difficulte ?? 'intermediaire';
  const seuilEffectif = (seuil !== null && seuil !== undefined && Number.isFinite(Number(seuil))) ? Number(seuil) : seuilParticipant(participant, comp, activite.carac);
  const persoId = participant?.id ?? participant?.nom ?? null;
  // Activités sans test : aucun dé tiré.
  const jet = comp ? d100(des, { motif: `activite-${activiteId}`, participant: persoId ?? undefined, competence: comp }) : null;
  const resultat = comp ? prevoirTest({ seuil: seuilEffectif, jet, difficulte: diff, avantages, desavantages, bonusDR }) : null;
  let etat = {
    ...clone(campagne),
    journal: [...(campagne.journal ?? []), { type: 'activite', activiteId, participant: persoId, competence: comp, seuil: seuilEffectif, resultat: resultat ? clone(resultat) : null }]
  };
  if (activiteId === 'consolider-influence') {
    if (!persoId) throw new RangeError('consolider-influence exige un participant (persoId).');
    if (!factionId) throw new RangeError('consolider-influence exige une factionId.');
    if (!resultat) throw new RangeError('consolider-influence exige un test de compétence (Core p. 232).');
    // p. 188, 213 : maladresse = 99-00 (maladresseAuto), ou double (11, 22, ... 99, 100) en échec.
    const maladresse = resultat.maladresseAuto || (!resultat.reussi && (resultat.jet === 100 || resultat.jet % 11 === 0));
    if (resultat.reussi) {
      etat = consoliderInfluence(etat, { persoId, factionId, contactIds });
    } else if (maladresse) {
      // p. 232 : une maladresse réduit de -1 l'Influence du premier contact concerné
      // (premier choisi, ou premier éligible quand aucun contactIds n'est fourni).
      const eligibles = (etat.contacts ?? []).filter(c => c.persoId === persoId && c.factionId === factionId && (c.influence ?? 0) >= 1).map(c => c.id);
      const cibles = Array.isArray(contactIds) && contactIds.length > 0 ? contactIds : eligibles;
      if (cibles.length > 0) etat = modifierInfluenceContact(etat, cibles[0], -1, 'maladresse-consolider-influence');
    }
  }
  return { campagne: etat, activite, resultat };
}
