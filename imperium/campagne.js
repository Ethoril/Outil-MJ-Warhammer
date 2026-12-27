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
 * - Macharian Requisition Guide (MRG) p. 15, 89-124 : Boons/Liabilities du Patron p. 109-112 ;
 *   Patron pré-tiré Auditor Apsilon Decantus p. 123-124 (table d10 p. 124) ; activités
 *   d'entre-missions p. 15, 113-114 (dont table des audits p. 114) ; Mercenaires (Hirelings)
 *   p. 97-103 (tarifs p. 97, loyauté -5..+5 p. 98) ; services voidship p. 89-92, Medicae p. 104-105,
 *   communications p. 107, recherche d'archives p. 108, légalité locale p. 117, complications
 *   véhicules p. 121. Tarifs en affichage seul (zéro calcul d'économie), activités sans XP.
 * - Inquisition Player's Guide (IPG) p. 25-37, 98-99, 116-138 : 3 Ordos Majoris et leurs
 *   tables d10 de Boons/Liabilities (p. 26-28), 7 Philosophies (p. 29-31, structure extensible
 *   à 14 dans le lot Q7), Boons/Liabilities IPG p. 32-36 (dont Duty Boon Autorité illimitée
 *   p. 25, encart « Les liens qui unissent » p. 32, table des modifications Jokaero d100
 *   p. 34), Réquisitions p. 98-99, Subtilité (option activable, désactivée par défaut)
 *   p. 116-124, événements et activités d'entre-missions p. 125-138. Talents et activités
 *   sans XP (décision MJ).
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
import { normaliserJet, normaliserLancer, prevoirTest as prevoirTestBrut, selectionnerOptionTest, apportTestEtendu, valeurCompetence } from './regles.js';

/**
 * Test de campagne (Core p. 189) : avec Avantage, le joueur peut inverser les dés « if it would be
 * more beneficial » ; l'inversion n'est proposée que si elle baisse le jet, elle est donc retenue
 * d'office (comme `meilleurTest` en rencontre). Le Désavantage reste imposé par `prevoirTest`.
 */
function prevoirTest(params) {
  const ap = prevoirTestBrut(params);
  return ap.choixRequis ? selectionnerOptionTest(ap, 'reverse') : ap;
}

// ---------------------------------------------------------------------------
// Dés injectés : un appel par dé, RangeError si le dé manque
// ---------------------------------------------------------------------------

function d100(des, meta) {
  if (!des || typeof des.d100 !== 'function') throw new RangeError(`Fournisseur de dés absent : d100(${JSON.stringify(meta)}) requis.`);
  const r = des.d100(meta);
  // normaliserJet (regles.js) accepte aussi la chaîne '00' (vaut 100).
  return normaliserJet(typeof r === 'number' || typeof r === 'string' ? r : r?.jet);
}

function lancerDes(des, expression, meta) {
  if (!des || typeof des.lancer !== 'function') throw new RangeError(`Fournisseur de dés absent : lancer(${expression}) requis.`);
  const v = des.lancer(expression, meta);
  if (!Number.isFinite(v)) throw new RangeError(`Dé manquant pour « ${expression} » (${JSON.stringify(meta)}).`);
  return normaliserLancer(v, expression); // RangeError si hors des bornes du dé (K5)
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
// Ordos Majoris et Philosophies de l'Inquisition (IPG p. 26-31)
// ---------------------------------------------------------------------------

/**
 * Les trois Ordos Majoris pouvant servir de Patron Inquisiteur (IPG p. 26-28). Chacun
 * porte `boonDevoir: 'limitless-authority'` (Duty Boon de tout Inquisiteur, IPG p. 25-28)
 * et ses 4 tables d10 : Boons puritain/radical et Liabilities puritain/radical
 * (`tablesBoons`/`tablesLiabilities`, entrées `{ min, max, id, nom, star? }` ; `star` =
 * astérisque du livre, le Boon/La Liability affecte alors l'Influence, IPG p. 25).
 */
export const ORDOS_INQUISITION = Object.freeze([
  Object.freeze({
    id: 'ordo-hereticus', nom: 'Ordo Hereticus', page: 26, boonDevoir: 'limitless-authority',
    resume: 'Section de l\'Inquisition dédiée à identifier et éliminer l\'hérésie (IPG p. 26).',
    tablesBoons: Object.freeze({
      puritain: Object.freeze([
        Object.freeze({ min: 1, max: 1, id: 'beacon-of-judgement', nom: 'Phare de jugement' }),
        Object.freeze({ min: 2, max: 2, id: 'clandestine-inquisition-training-facility', nom: 'Installation d\'entraînement clandestine de l\'Inquisition', star: true }),
        Object.freeze({ min: 3, max: 3, id: 'contact-network', nom: 'Réseau de contacts' }),
        Object.freeze({ min: 4, max: 4, id: 'data-vault-access', nom: 'Accès au datavault' }),
        Object.freeze({ min: 5, max: 5, id: 'fearsome-reputation', nom: 'Réputation terrifiante' }),
        Object.freeze({ min: 6, max: 6, id: 'sanctum-obscurus', nom: 'Sanctum obscur' }),
        Object.freeze({ min: 7, max: 7, id: 'sororitas-sanction', nom: 'Sanction des Sororitas' }),
        Object.freeze({ min: 8, max: 8, id: 'spy-network', nom: 'Réseau d\'espions' }),
        Object.freeze({ min: 9, max: 9, id: 'strategos-extremis', nom: 'Strategos extremis' }),
        Object.freeze({ min: 10, max: 10, id: 'witch-hunt', nom: 'Chasse aux sorcières' })
      ]),
      radical: Object.freeze([
        Object.freeze({ min: 1, max: 1, id: 'backchannel-contacts', nom: 'Contacts clandestins' }),
        Object.freeze({ min: 2, max: 2, id: 'cover-story', nom: 'Histoire de couverture' }),
        Object.freeze({ min: 3, max: 3, id: 'death-cult-agents', nom: 'Agents d\'un culte de la mort' }),
        Object.freeze({ min: 4, max: 4, id: 'dubious-allies', nom: 'Alliés douteux' }),
        Object.freeze({ min: 5, max: 5, id: 'hunting-hounds', nom: 'Chiens de chasse' }),
        Object.freeze({ min: 6, max: 6, id: 'plausible-deniability', nom: 'Déni plausible', star: true }),
        Object.freeze({ min: 7, max: 7, id: 'psychic-instruction', nom: 'Instruction psychique' }),
        Object.freeze({ min: 8, max: 8, id: 'sanctum-obscurus', nom: 'Sanctum obscur' }),
        Object.freeze({ min: 9, max: 9, id: 'spy-network', nom: 'Réseau d\'espions' }),
        Object.freeze({ min: 10, max: 10, id: 'tentative-alliance', nom: 'Alliance tactique' })
      ])
    }),
    tablesLiabilities: Object.freeze({
      puritain: Object.freeze([
        Object.freeze({ min: 1, max: 1, id: 'abrupt', nom: 'Abrupt', star: true }),
        Object.freeze({ min: 2, max: 2, id: 'be-ever-vigilant', nom: 'Soyez toujours vigilant' }),
        Object.freeze({ min: 3, max: 3, id: 'convoluted-communicae', nom: 'Communicae alambiqués' }),
        Object.freeze({ min: 4, max: 4, id: 'dogmatic', nom: 'Dogmatique' }),
        Object.freeze({ min: 5, max: 5, id: 'demands-discretion', nom: 'Exige la discrétion', star: true }),
        Object.freeze({ min: 6, max: 6, id: 'nemesis', nom: 'Némésis' }),
        Object.freeze({ min: 7, max: 7, id: 'paranoid', nom: 'Paranoïaque' }),
        Object.freeze({ min: 8, max: 8, id: 'pious-stipulations', nom: 'Stipulations pieuses' }),
        Object.freeze({ min: 9, max: 9, id: 'psyker-slayer', nom: 'Tueur de psykers', star: true }),
        Object.freeze({ min: 10, max: 10, id: 'sidereal-quests', nom: 'Quêtes sidérales' })
      ]),
      radical: Object.freeze([
        Object.freeze({ min: 1, max: 1, id: 'crisis-of-faith', nom: 'Crise de foi' }),
        Object.freeze({ min: 2, max: 2, id: 'enemy', nom: 'Ennemi', star: true }),
        Object.freeze({ min: 3, max: 3, id: 'enemy-operatives', nom: 'Opératifs ennemis' }),
        Object.freeze({ min: 4, max: 4, id: 'hidden-philosophy', nom: 'Philosophie cachée' }),
        Object.freeze({ min: 5, max: 5, id: 'known-meddler', nom: 'Mêlé-partout notoire' }),
        Object.freeze({ min: 6, max: 6, id: 'loose-cannon', nom: 'Tête brûlée', star: true }),
        Object.freeze({ min: 7, max: 7, id: 'sanction-denied', nom: 'Sanction refusée' }),
        Object.freeze({ min: 8, max: 8, id: 'unorthodox-beliefs', nom: 'Croyances hétérodoxes' }),
        Object.freeze({ min: 9, max: 9, id: 'wheels-within-wheels', nom: 'Rouages dans les rouages' }),
        Object.freeze({ min: 10, max: 10, id: 'witch-hunter', nom: 'Chasseur de sorcières' })
      ])
    })
  }),
  Object.freeze({
    id: 'ordo-malleus', nom: 'Ordo Malleus', page: 27, boonDevoir: 'limitless-authority',
    resume: 'Bras de l\'Inquisition consacré à éliminer les menaces démoniaques ; seuls ses membres peuvent appeler les Chevaliers Gris (IPG p. 27).',
    tablesBoons: Object.freeze({
      puritain: Object.freeze([
        Object.freeze({ min: 1, max: 1, id: 'ceremonialist', nom: 'Cérémonialiste', star: true }),
        Object.freeze({ min: 2, max: 2, id: 'cleansing-flame', nom: 'Flamme purificatrice' }),
        Object.freeze({ min: 3, max: 3, id: 'contact-network', nom: 'Réseau de contacts' }),
        Object.freeze({ min: 4, max: 4, id: 'daemonshield', nom: 'Bouclier anti-démons' }),
        Object.freeze({ min: 5, max: 5, id: 'data-vault-access', nom: 'Accès au datavault' }),
        Object.freeze({ min: 6, max: 6, id: 'grey-knights-sanction', nom: 'Sanction des Chevaliers Gris' }),
        Object.freeze({ min: 7, max: 7, id: 'psychic-protection', nom: 'Protection psychique' }),
        Object.freeze({ min: 8, max: 8, id: 'purification-rituals', nom: 'Rituels de purification' }),
        Object.freeze({ min: 9, max: 9, id: 'spy-network', nom: 'Réseau d\'espions' }),
        Object.freeze({ min: 10, max: 10, id: 'strategos-extremis', nom: 'Strategos extremis' })
      ]),
      radical: Object.freeze([
        Object.freeze({ min: 1, max: 1, id: 'blackmailer', nom: 'Maître chanteur' }),
        Object.freeze({ min: 2, max: 2, id: 'death-cult-agents', nom: 'Agents d\'un culte de la mort' }),
        Object.freeze({ min: 3, max: 3, id: 'dubious-allies', nom: 'Alliés douteux' }),
        Object.freeze({ min: 4, max: 4, id: 'forbidden-archive', nom: 'Archive interdite' }),
        Object.freeze({ min: 5, max: 5, id: 'hunting-hounds', nom: 'Chiens de chasse' }),
        Object.freeze({ min: 6, max: 6, id: 'null-sanctum', nom: 'Sanctum null' }),
        Object.freeze({ min: 7, max: 7, id: 'pall-in-the-warp', nom: 'Voile contre le Warp' }),
        Object.freeze({ min: 8, max: 8, id: 'psychic-instruction', nom: 'Instruction psychique' }),
        Object.freeze({ min: 9, max: 9, id: 'psyker-prep', nom: 'Préparation psyker', star: true }),
        Object.freeze({ min: 10, max: 10, id: 'witch-hunt', nom: 'Chasse aux sorcières' })
      ])
    }),
    tablesLiabilities: Object.freeze({
      puritain: Object.freeze([
        Object.freeze({ min: 1, max: 1, id: 'abrupt', nom: 'Abrupt', star: true }),
        Object.freeze({ min: 2, max: 2, id: 'be-ever-vigilant', nom: 'Soyez toujours vigilant' }),
        Object.freeze({ min: 3, max: 3, id: 'deadly-assignments', nom: 'Missions meurtrières' }),
        Object.freeze({ min: 4, max: 4, id: 'demands-discretion', nom: 'Exige la discrétion', star: true }),
        Object.freeze({ min: 5, max: 5, id: 'nemesis', nom: 'Némésis' }),
        Object.freeze({ min: 6, max: 6, id: 'paranoid', nom: 'Paranoïaque' }),
        Object.freeze({ min: 7, max: 7, id: 'psyker-slayer', nom: 'Tueur de psykers', star: true }),
        Object.freeze({ min: 8, max: 8, id: 'sidereal-quests', nom: 'Quêtes sidérales' }),
        Object.freeze({ min: 9, max: 9, id: 'wheels-within-wheels', nom: 'Rouages dans les rouages' }),
        Object.freeze({ min: 10, max: 10, id: 'witch-hunter', nom: 'Chasseur de sorcières' })
      ]),
      radical: Object.freeze([
        Object.freeze({ min: 1, max: 1, id: 'corrupt', nom: 'Corrompu' }),
        Object.freeze({ min: 2, max: 2, id: 'crisis-of-faith', nom: 'Crise de foi' }),
        Object.freeze({ min: 3, max: 3, id: 'enemy-operatives', nom: 'Opératifs ennemis' }),
        Object.freeze({ min: 4, max: 4, id: 'heretek-connection', nom: 'Connexion hérétique', star: true }),
        Object.freeze({ min: 5, max: 5, id: 'hidden-philosophy', nom: 'Philosophie cachée' }),
        Object.freeze({ min: 6, max: 6, id: 'lost-and-the-damned', nom: 'Perdu et damné' }),
        Object.freeze({ min: 7, max: 7, id: 'obsessive-objective', nom: 'Objectif obsessionnel' }),
        Object.freeze({ min: 8, max: 8, id: 'sanction-denied', nom: 'Sanction refusée' }),
        Object.freeze({ min: 9, max: 9, id: 'sleeper-agent', nom: 'Agent dormeur' }),
        Object.freeze({ min: 10, max: 10, id: 'unorthodox-beliefs', nom: 'Croyances hétérodoxes' })
      ])
    })
  }),
  Object.freeze({
    id: 'ordo-xenos', nom: 'Ordo Xenos', page: 28, boonDevoir: 'limitless-authority',
    resume: 'Chasseurs d\'aliens de l\'Inquisition, voués à la mono-domination de l\'Humanité ; ils peuvent appeler la Deathwatch (IPG p. 28).',
    tablesBoons: Object.freeze({
      puritain: Object.freeze([
        Object.freeze({ min: 1, max: 1, id: 'beacon-of-judgement', nom: 'Phare de jugement' }),
        Object.freeze({ min: 2, max: 2, id: 'clandestine-inquisition-training-facility', nom: 'Installation d\'entraînement clandestine de l\'Inquisition', star: true }),
        Object.freeze({ min: 3, max: 3, id: 'contact-network', nom: 'Réseau de contacts' }),
        Object.freeze({ min: 4, max: 4, id: 'cover-story', nom: 'Histoire de couverture' }),
        Object.freeze({ min: 5, max: 5, id: 'deathwatch-sanction', nom: 'Sanction de la Deathwatch' }),
        Object.freeze({ min: 6, max: 6, id: 'fearsome-reputation', nom: 'Réputation terrifiante' }),
        Object.freeze({ min: 7, max: 7, id: 'oracular', nom: 'Oraculaire', star: true }),
        Object.freeze({ min: 8, max: 8, id: 'sanctum-obscurus', nom: 'Sanctum obscur' }),
        Object.freeze({ min: 9, max: 9, id: 'spy-network', nom: 'Réseau d\'espions' }),
        Object.freeze({ min: 10, max: 10, id: 'strategos-extremis', nom: 'Strategos extremis' })
      ]),
      radical: Object.freeze([
        Object.freeze({ min: 1, max: 1, id: 'arms-of-the-alien', nom: 'Armes de l\'alien' }),
        Object.freeze({ min: 2, max: 2, id: 'backchannel-contacts', nom: 'Contacts clandestins' }),
        Object.freeze({ min: 3, max: 3, id: 'contrabandist', nom: 'Contrebandier', star: true }),
        Object.freeze({ min: 4, max: 4, id: 'dubious-allies', nom: 'Alliés douteux' }),
        Object.freeze({ min: 5, max: 5, id: 'forbidden-archive', nom: 'Archive interdite' }),
        Object.freeze({ min: 6, max: 6, id: 'hunting-hounds', nom: 'Chiens de chasse' }),
        Object.freeze({ min: 7, max: 7, id: 'jokaero-technician', nom: 'Technicien Jokaero' }),
        Object.freeze({ min: 8, max: 8, id: 'pall-in-the-warp', nom: 'Voile contre le Warp' }),
        Object.freeze({ min: 9, max: 9, id: 'plausible-deniability', nom: 'Déni plausible' }), // sans astérisque dans ce tableau (IPG p. 28)
        Object.freeze({ min: 10, max: 10, id: 'xenotechnician', nom: 'Xénotechnicien' })
      ])
    }),
    tablesLiabilities: Object.freeze({
      puritain: Object.freeze([
        Object.freeze({ min: 1, max: 1, id: 'abrupt', nom: 'Abrupt', star: true }),
        Object.freeze({ min: 2, max: 2, id: 'demands-discretion', nom: 'Exige la discrétion', star: true }),
        Object.freeze({ min: 3, max: 3, id: 'enemy', nom: 'Ennemi', star: true }),
        Object.freeze({ min: 4, max: 4, id: 'hallowed-ignorance', nom: 'Sainte ignorance' }),
        Object.freeze({ min: 5, max: 5, id: 'hidden-philosophy', nom: 'Philosophie cachée' }),
        Object.freeze({ min: 6, max: 6, id: 'nemesis', nom: 'Némésis' }),
        Object.freeze({ min: 7, max: 7, id: 'offended-the-omnissiah', nom: 'Omnimessie offensé', star: true }),
        Object.freeze({ min: 8, max: 8, id: 'paranoid', nom: 'Paranoïaque' }),
        Object.freeze({ min: 9, max: 9, id: 'rumoured-dead', nom: 'Présumé mort' }),
        Object.freeze({ min: 10, max: 10, id: 'unorthodox-beliefs', nom: 'Croyances hétérodoxes', star: true })
      ]),
      radical: Object.freeze([
        Object.freeze({ min: 1, max: 1, id: 'deadly-assignments', nom: 'Missions meurtrières' }),
        Object.freeze({ min: 2, max: 2, id: 'enemy-operatives', nom: 'Opératifs ennemis' }),
        Object.freeze({ min: 3, max: 3, id: 'heretek-connection', nom: 'Connexion hérétique', star: true }),
        Object.freeze({ min: 4, max: 4, id: 'impostor', nom: 'Imposteur' }),
        Object.freeze({ min: 5, max: 5, id: 'loose-cannon', nom: 'Tête brûlée', star: true }),
        Object.freeze({ min: 6, max: 6, id: 'meticulous-archivist', nom: 'Archiviste méticuleux' }),
        Object.freeze({ min: 7, max: 7, id: 'offended-the-omnissiah', nom: 'Omnimessie offensé', star: true }),
        Object.freeze({ min: 8, max: 8, id: 'sanction-denied', nom: 'Sanction refusée' }),
        Object.freeze({ min: 9, max: 9, id: 'sidereal-quests', nom: 'Quêtes sidérales' }),
        Object.freeze({ min: 10, max: 10, id: 'suspect', nom: 'Suspect' })
      ])
    })
  })
]);

/**
 * Les 12 tables d10 des Ordos (IPG p. 26-28), tirables : clé `<ordo>:<boons|liabilities>:<puritain|radical>`
 * -> `{ de: 'd10', ordo, sorte, axe, entrees, page }`.
 */
export const TABLES_ORDO = Object.freeze(Object.fromEntries(ORDOS_INQUISITION.flatMap(o =>
  [['boons', o.tablesBoons], ['liabilities', o.tablesLiabilities]].flatMap(([sorte, tables]) =>
    Object.entries(tables).map(([axe, entrees]) => [`${o.id}:${sorte}:${axe}`, Object.freeze({ de: 'd10', ordo: o.id, sorte, axe, entrees, page: o.page })])))));

/**
 * Tirage sur une table d10 d'Ordo (IPG p. 26-28) : `jet` fourni, sinon 1d10 demandé à `des`.
 * Renvoie `{ table, jet, entree }` ; l'entrée cite un Boon ou une Liability du catalogue.
 */
export function tirerTableOrdo(nomTable, { jet = null } = {}, des = null) {
  const t = TABLES_ORDO[nomTable];
  if (!t) throw new RangeError(`Table d'Ordo inconnue : ${nomTable}`);
  const j = (jet !== null && jet !== undefined) ? Math.trunc(Number(jet)) : lancerDes(des, '1d10', { motif: `table-ordo:${nomTable}` });
  const entree = t.entrees.find(e => j >= e.min && j <= e.max);
  if (!entree) throw new RangeError(`Aucune entrée pour le jet ${j} sur la table d'Ordo « ${nomTable} » (IPG p. ${t.page})`);
  return { table: nomTable, jet: j, entree };
}

/** Recherche un Ordo par id ; lève un RangeError si inconnu (IPG p. 26-28). */
export function consulterOrdo(ordoId) {
  const o = ORDOS_INQUISITION.find(o => o.id === ordoId);
  if (!o) throw new RangeError(`Ordo inconnu : ${ordoId}`);
  return o;
}

/**
 * Les sept Philosophies de l'Inquisition du secteur Macharien (IPG p. 29-31), avec leur
 * axe `puritain`/`radical` et leur plage `jet` sur la table d100 des Philosophies de
 * l'Inquisition (IGG p. 15). Les 7 Philosophies inédites de l'IGG (p. 17-29) sont dans
 * `PHILOSOPHIES_INQUISITION_IGG` ; les 14 ensemble dans `PHILOSOPHIES_INQUISITION_COMPLETES`.
 * Aucun bénéfice mécanique (IPG p. 25) : choix narratif.
 */
export const PHILOSOPHIES_INQUISITION = Object.freeze([
  Object.freeze({ id: 'amalathian', nom: 'Amalathien', nomEn: 'Amalathian', axe: 'puritain', jet: Object.freeze({ min: 1, max: 7 }), page: 30, resume: 'Préserver le statu quo : institutions impériales et Dieu-Emperor ne font qu\'un ; unité, tradition, résistance au changement (IPG p. 30).' }),
  Object.freeze({ id: 'isstvanian', nom: 'Isstvanien', nomEn: 'Isstvanian', axe: 'radical', jet: Object.freeze({ min: 15, max: 21 }), page: 30, resume: 'Le conflit rend l\'Humanité plus forte ; fomenter la guerre et la violence expose faiblesse et corruption (IPG p. 30).' }),
  Object.freeze({ id: 'monodominant', nom: 'Monodominant', nomEn: 'Monodominant', axe: 'puritain', jet: Object.freeze({ min: 29, max: 36 }), page: 30, resume: 'L\'Humanité ne survit que si tout ce qui la menace est éradiqué sans merci ; application stricte à la lettre (IPG p. 30-31).' }),
  Object.freeze({ id: 'oblationist', nom: 'Oblationniste', nomEn: 'Oblationist', axe: 'radical', jet: Object.freeze({ min: 37, max: 43 }), page: 31, resume: 'Employer les outils de l\'ennemi est damnation, mais l\'Imperium vaut un tel sacrifice ; secret absolu (IPG p. 31).' }),
  Object.freeze({ id: 'polypsykana', nom: 'Polypsykana', nomEn: 'Polypsykana', axe: 'radical', jet: Object.freeze({ min: 65, max: 71 }), page: 31, resume: 'L\'éveil psychique est un don : protéger, nourrir et explorer le potentiel psychique de l\'Humanité (IPG p. 31).' }),
  Object.freeze({ id: 'recongregator', nom: 'Recongregateur', nomEn: 'Recongregator', axe: 'radical', jet: Object.freeze({ min: 72, max: 78 }), page: 30, resume: 'Les institutions de l\'Imperium sont au-delà du salut : les abattre et les remplacer, typiquement les généraux successeurs de Macharius (IPG p. 30).' }),
  Object.freeze({ id: 'thorian', nom: 'Thorien', nomEn: 'Thorian', axe: 'puritain', jet: Object.freeze({ min: 86, max: 93 }), page: 31, resume: 'Le Dieu-Emperor reviendra parmi nous : chercher ou façonner le vaisseau parfait de Sa Volonté divine (IPG p. 31).' })
]);

/**
 * Les sept Philosophies inédites de l'Inquisition GM's Guide (IGG p. 17-29), avec leur
 * axe `puritain`/`radical` et leur plage `jet` sur la table d100 IGG p. 15.
 */
export const PHILOSOPHIES_INQUISITION_IGG = Object.freeze([
  Object.freeze({ id: 'horusian', nom: 'Horusien', axe: 'radical', jet: Object.freeze({ min: 8, max: 14 }), page: 17, resume: 'Branche xanthite : façonner un vaisseau/avatar digne d\'accueillir l\'âme du Dieu-Emperor, exploiter le Warp et les démons en secret (IGG p. 17).' }),
  Object.freeze({ id: 'libricar', nom: 'Libricar', axe: 'radical', jet: Object.freeze({ min: 22, max: 28 }), page: 19, resume: 'Statut quo à tout prix, mais purger la corruption des classes dirigeantes, quitte à sacrifier à tous les niveaux de société (IGG p. 19).' }),
  Object.freeze({ id: 'ocularian', nom: 'Ocularian', axe: 'radical', jet: Object.freeze({ min: 44, max: 50 }), page: 22, resume: 'La connaissance parfaite de l\'avenir est le plus grand pouvoir : divination, calcul des destins et secret absolu sur ce savoir futur (IGG p. 22).' }),
  Object.freeze({ id: 'phaenonite', nom: 'Phaenonite', axe: 'radical', jet: Object.freeze({ min: 51, max: 57 }), page: 23, resume: 'Excommunicate Traitoris : détruire l\'Imperium et les Puissances Ruineuses, refonder une Humanité immortelle, fusion de l\'homme et de la machine par le Warp (IGG p. 23).' }),
  Object.freeze({ id: 'plutonian', nom: 'Plutonien', axe: 'radical', jet: Object.freeze({ min: 58, max: 64 }), page: 24, resume: 'Possession démoniaque contrôlée avec les Exorcists pour créer des chasseurs de démons résistants au Warp (IGG p. 24).' }),
  Object.freeze({ id: 'seculos-attendous', nom: 'Seculos Attendous', axe: 'radical', jet: Object.freeze({ min: 79, max: 85 }), page: 27, resume: 'Le Ministorum corrompt lentement l\'Imperium : l\'infiltrer et le démanteler, retirer le Culte Impérial du pouvoir (IGG p. 27).' }),
  Object.freeze({ id: 'xanthism', nom: 'Xanthisme', axe: 'radical', jet: Object.freeze({ min: 94, max: 100 }), page: 29, resume: 'Le pouvoir du Warp est une arme : le plier à la volonté de l\'Humanité, capturer démons et artefacts du Chaos pour mieux les combattre (IGG p. 29).' })
]);

/**
 * Les quatorze Philosophies de l'Inquisition (IPG p. 29-31 + IGG p. 15-29), triées par
 * plage d100 : couverture 1..100 sans trou de la table IGG p. 15 (« 00 » vaut 100).
 */
export const PHILOSOPHIES_INQUISITION_COMPLETES = Object.freeze(
  [...PHILOSOPHIES_INQUISITION, ...PHILOSOPHIES_INQUISITION_IGG].sort((a, b) => a.jet.min - b.jet.min)
);

/** Recherche une Philosophie par id ; lève un RangeError si inconnue (IPG p. 29-31 ; IGG p. 15-29). */
export function consulterPhilosophie(philosophieId) {
  const p = PHILOSOPHIES_INQUISITION.find(p => p.id === philosophieId);
  if (!p) throw new RangeError(`Philosophie inconnue : ${philosophieId}`);
  return p;
}

/**
 * Consulte une des 14 Philosophies de l'Inquisition (IPG p. 29-31 + IGG p. 15-29) par id
 * ou par jet d100 de la table IGG p. 15 (01-07 Amalathian ... 94-00 Xanthism ; « 00 » vaut
 * 100). Lève un RangeError si l'id est inconnu ou si le jet tombe hors de 1..100.
 */
export function consulterPhilosophieInquisition(jetOuId) {
  if (typeof jetOuId === 'number' || (typeof jetOuId === 'string' && jetOuId.trim() !== '' && !Number.isNaN(Number(jetOuId)))) {
    const j = normaliserJet(jetOuId);
    const p = PHILOSOPHIES_INQUISITION_COMPLETES.find(p => j >= p.jet.min && j <= p.jet.max);
    if (!p) throw new RangeError(`Aucune Philosophie pour le jet ${j} (table d100 IGG p. 15)`);
    return p;
  }
  const p = PHILOSOPHIES_INQUISITION_COMPLETES.find(p => p.id === jetOuId);
  if (!p) throw new RangeError(`Philosophie inconnue : ${jetOuId}`);
  return p;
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
  Object.freeze({ id: 'talent-retention', nom: 'Rétention des talents', faction: ['ministorum', 'astra-militarum', 'flotte-imperiale'], influenceDelta: +1, choixMJ: true, resume: 'Le Patron recycle les morts et blessés en serviteurs (PL p. 44).', source: 'PL p. 44' }),
  // MRG p. 109-110
  Object.freeze({ id: 'appropriator', nom: 'Appropriateur', resume: 'Liens vers les marchés noirs du secteur : entre les missions, achat d\'armes et équipement impériaux avec 50 % de chances d\'être en stock quelle que soit la disponibilité (aucun ajustement d\'Influence).', source: 'MRG p. 109' }),
  Object.freeze({ id: 'deathly-congregation', nom: 'Congrégation mortuaire', resume: 'Jusqu\'à deux servo-crânes au choix fournis par le Patron au début de chaque mission (aucun ajustement d\'Influence).', source: 'MRG p. 109' }),
  Object.freeze({ id: 'guild-factor', nom: 'Facteur de guilde', resume: 'Le Patron influence les guildes du secteur (ralentir des travaux, vider des canalisations, transporter le groupe discrètement) ; chaque faveur exige un paiement en nature pour préserver le secret (aucun ajustement d\'Influence).', source: 'MRG p. 109' }),
  Object.freeze({ id: 'munitioneer', nom: 'Munitionnaire', faction: 'administratum', influenceDelta: +1, resume: 'Trois chargeurs complets pour une arme des spécialisations Tir (Arme longue) ou Tir (Pistolet), au choix avant chaque mission ; +1 Influence du Patron avec l\'Administratum.', source: 'MRG p. 110' }),
  // Departmento Munitorum = subdivision logistique de l'Adeptus Administratum (Core p. 18) :
  // FACTIONS_IMPERIUM ne distingue pas le Munitorum, le delta vise donc 'administratum'.
  Object.freeze({ id: 'patron-of-artisans', nom: 'Patron des artisans', faction: 'administratum', influenceDelta: +1, resume: 'Tout équipement fourni par un Boon du Patron commence avec une Singularité aléatoire (MRG p. 110, singularités p. 118-120) ; +1 Influence avec le Departmento Munitorum, branche de l\'Administratum (Core p. 18).', source: 'MRG p. 110' }),
  Object.freeze({ id: 'pattern-holder', nom: 'Porteur de schémas', resume: 'Au début de chaque mission, une arme à distance au choix peut perdre 2 dégâts de base et gagner au choix Rafale, Fiable, +1 chargeur ou +1 cran de portée (aucun ajustement d\'Influence).', source: 'MRG p. 110' }),
  Object.freeze({ id: 'personal-library', nom: 'Bibliothèque personnelle', resume: 'Entre les missions, accès à la bibliothèque du Patron pour entreprendre l\'effort « Étudier un livre » (MRG p. 15) avec un livre lié à une compétence au choix (aucun ajustement d\'Influence).', source: 'MRG p. 110' }),
  Object.freeze({ id: 'repair-bay', nom: 'Baie de réparation', resume: 'Accès à une aire d\'atterrissage, un dock de vaisseau ou un garage : coûts et temps des réparations et modifications des véhicules réduits de 50 % (aucun ajustement d\'Influence).', source: 'MRG p. 110' }),
  Object.freeze({ id: 'solars-as-abstraction', nom: 'Solaires comme abstraction', resume: 'Avant chaque mission, le grade de solde peut être abaissé à Pauvre pour la durée de la mission en échange d\'un objet reçu à la fin, d\'une valeur au plus égale à la solde non touchée et quelle que soit sa disponibilité (aucun ajustement d\'Influence).', source: 'MRG p. 110' }),
  Object.freeze({ id: 'supply-line-audit', nom: 'Audit de ligne d\'approvisionnement', faction: 'administratum', influenceDelta: +2, resume: 'Entre les missions, le Patron peut bloquer une cargaison destinée à une faction ou un groupe choisi ; à la prochaine mission, les ennemis qui en dépendent sont moins bien équipés ; +2 Influence du Patron avec l\'Administratum.', source: 'MRG p. 110' }),
  Object.freeze({ id: 'void-logistician', nom: 'Logisticien du vide', faction: 'flotte-imperiale', influenceDelta: +1, resume: 'Le Patron fournit un Arvus Lighter (MRG p. 77) et peut retenir un Pilote (MRG p. 102) si nul opérateur n\'est formé ; +1 Influence du Patron avec la Flotte impériale.', source: 'MRG p. 110' }),
  // Boons de référence sans delta, ajoutés pour la cohérence du Patron pré-tiré MRG p. 123-124.
  Object.freeze({ id: 'data-vault-access', nom: 'Accès au datavault', resume: 'Le Patron donne accès à tout dépôt de connaissances lié à sa faction (ex. registres de dîme de l\'Administratum) (aucun ajustement d\'Influence).', source: 'Core p. 31' }),
  Object.freeze({ id: 'tithe-inspection', nom: 'Inspection de la dîme', resume: 'Boon de devoir du Tithe Prefectus : une fois par mission, une « inspection » parfaitement légale d\'un lieu ou d\'une personne par la faction du Patron, à laquelle le groupe peut assister (aucun ajustement d\'Influence).', source: 'Core p. 18' }),
  // Boon de la table d10 de Decantus (MRG p. 124), sans astérisque : aucun ajustement d'Influence.
  Object.freeze({ id: 'administratum-censorium', nom: 'Censorium de l\'Administratum', resume: 'Base d\'opérations dans un des immenses Archiviums de l\'Imperium : informations sur presque tout lieu, organisation ou famille, dans la version officielle, souvent révisée (aucun ajustement d\'Influence).', source: 'Core p. 29' }),
  // Duty Boon de tout Patron Inquisiteur (IPG p. 25)
  Object.freeze({ id: 'limitless-authority', nom: 'Autorité illimitée', resume: 'Boon de devoir de tout Inquisiteur : en utilisant l\'Influence du Patron, on peut choisir d\'utiliser à la place son Influence avec l\'Inquisition (IPG p. 25).', source: 'IPG p. 25' }),
  // IPG p. 32-35
  Object.freeze({ id: 'adeptus-arbites-ties', nom: 'Liens avec l\'Adeptus Arbites', faction: 'administratum', influenceDelta: +1, resume: 'Liens profonds avec juges, arbitres et forteresses de précinct de l\'Adeptus Arbites : une fois par campagne, déployer une grande force d\'Arbites en mission (chute au rang 4 Ouvert, ou -1 Subtilité si déjà à 4 ou moins) ; +1 Influence du Patron avec l\'Administratum.', source: 'IPG p. 32' }),
  Object.freeze({ id: 'arms-of-the-alien', nom: 'Armes de l\'alien', especes: Object.freeze([
    Object.freeze({ id: 'aeldari', nom: 'Aeldari', armes: Object.freeze(['Pistolet shuriken', 'Fusil shuriken']) }),
    Object.freeze({ id: 'drukhari', nom: 'Drukhari', armes: Object.freeze(['Pistolet éclateur', 'Fusil éclateur']) }),
    Object.freeze({ id: 'ligues-de-votann', nom: 'Ligues de Votann', armes: Object.freeze(['Pistolet graviton', 'Fusil graviton']) }),
    Object.freeze({ id: 'kroot', nom: 'Kroot', armes: Object.freeze(['Pistolet kroot', 'Fusil kroot']) }),
    Object.freeze({ id: 'tau', nom: 'T\'au', armes: Object.freeze(['Pistolet à impulsion', 'Carabine à impulsion', 'Fusil à impulsion']) })
  ]), repeatable: true, resume: 'Collection d\'armes d\'une espèce xenos au choix (5 espèces, une arme à distance par personnage en début de mission si non équipé) ; prenable plusieurs fois, une espèce différente à chaque fois (IPG p. 32).', source: 'IPG p. 32' }),
  Object.freeze({ id: 'beacon-of-judgement', nom: 'Phare de jugement', resume: 'L\'Inquisiteur opère au grand jour : en utilisant l\'Autorité illimitée, l\'Influence du Patron avec l\'Inquisition est doublée dans les tests sociaux ; la Subtilité du groupe ne peut jamais être Discrète (plafond 7) (IPG p. 33).', source: 'IPG p. 33' }),
  Object.freeze({ id: 'chapter-ties', nom: 'Liens avec un Chapitre', resume: 'Liens avec un Chapitre de Space Marines du secteur : une fois par campagne, déployer des Space Marines (nombre décidé par le Chapitre) ; le groupe doit quitter la zone de opérations ; chute au rang 4 Ouvert, ou -1 Subtilité si déjà à 4 ou moins (IPG p. 33).', source: 'IPG p. 33' }),
  Object.freeze({ id: 'daemonshield', nom: 'Bouclier anti-démons', resume: 'Sigiles tracés sur l\'équipement : une fois par mission, Avantage à un test pour résister à la Corruption ou à un test opposé contre un psyker ou un démon (IPG p. 33).', source: 'IPG p. 33' }),
  Object.freeze({ id: 'death-cult-agents', nom: 'Agents d\'un culte de la mort', resume: 'Un assassin d\'un culte de la mort peut être dépêché une fois par mission contre une cible désignée (IPG p. 33).', source: 'IPG p. 33' }),
  Object.freeze({ id: 'deathwatch-sanction', nom: 'Sanction de la Deathwatch', resume: 'Une fois par campagne, le Patron peut requérir l\'aide d\'une kill team de la Deathwatch contre une menace xenos (preuves convaincantes exigées) ; un déploiement sans cause suffisante coûte au Patron de l\'Influence avec l\'Ordo Xenos et l\'acolyte jugé responsable risque la peine de mort (IPG p. 33).', source: 'IPG p. 33' }),
  Object.freeze({ id: 'dubious-allies', nom: 'Alliés douteux', resume: 'Le Patron fréquente des fréquentations douteuses (mercenaires xenos, anciens cultistes, psykers non sanctionnés) : il fournit des contacts et serviteurs d\'origines inhabituelles, sans éveiller les soupçons (sauf peut-être au sein de l\'Inquisition) (IPG p. 33).', source: 'IPG p. 33' }),
  Object.freeze({ id: 'grey-knights-sanction', nom: 'Sanction des Chevaliers Gris', resume: 'Une fois par campagne, appeler les Chevaliers Gris contre une menace démoniaque grave ; les témoins sont tués ou internés, l\'abus coûte de l\'Influence avec l\'Ordo Malleus et peut valoir la peine de mort (IPG p. 34).', source: 'IPG p. 34' }),
  Object.freeze({ id: 'hunting-hounds', nom: 'Chiens de chasse', resume: 'Un cyber-mastiff (ou familier similaire) prêté pour la durée d\'une mission, à coût d\'entretien réduit de moitié (IPG p. 34).', source: 'IPG p. 34' }),
  Object.freeze({ id: 'jokaero-technician', nom: 'Technicien Jokaero', tableModifications: 'jokaero', resume: 'Un armurier Jokaero dans la suite : avant chaque mission, un équipement déterminé au hasard gagne une Qualité déterminée au hasard sur TABLE_MODIFICATIONS_JOKAERO (d100, IPG p. 34).', source: 'IPG p. 34' }),
  Object.freeze({ id: 'officio-assassinorum-ties', nom: 'Liens avec l\'Officio Assassinorum', faction: 'administratum', influenceDelta: +1, resume: 'Liens avec l\'Officio Assassinorum : une fois par campagne, un assassin élimine une cible unique ; la disparition de la cible peut attirer la sécurité (baisse de Subtilité de -1 à -3) ; +1 Influence du Patron avec l\'Administratum.', source: 'IPG p. 34' }),
  Object.freeze({ id: 'ordo-tempestus-ties', nom: 'Liens avec l\'Ordo Tempestus', faction: 'astra-militarum', influenceDelta: +1, noteCoquille: 'Coquille imprimée « Astra Miliarum » (IPG p. 34) : la faction visée est l\'Astra Militarum.', resume: 'Liens avec des commandants de l\'Ordo Tempestus : une fois par campagne, déployer un bataillon de Scions Tempestus en mission (chute au rang 4 Ouvert, ou -1 Subtilité si déjà à 4 ou moins) ; +1 Influence du Patron avec l\'Astra Militarum.', source: 'IPG p. 34' }),
  Object.freeze({ id: 'pall-in-the-warp', nom: 'Voile contre le Warp', resume: 'Signature psychique inquiétante imprimée sur les serviteurs du Patron : les psykers opposés au groupe voient leur Résolution réduite de 1 (minimum 1) (IPG p. 35).', source: 'IPG p. 35' }),
  Object.freeze({ id: 'psychic-instruction', nom: 'Instruction psychique', sansXP: true, resume: 'Le Patron forme lui-même les psykers à son service : coût en XP des pouvoirs psychiques réduit de 20 entre les missions — hors calcul XP (décision MJ), IPG p. 35.', source: 'IPG p. 35' }),
  Object.freeze({ id: 'psyker-prep', nom: 'Préparation psyker', faction: 'astra-telepathica', influenceDelta: +1, resume: 'Un psyker puissant conduit des rituels pré-mission : au premier test de Manifestation de chaque mission, chaque allié gagne +1 DR ; +1 Influence du Patron avec l\'Astra Telepathica.', source: 'IPG p. 35' }),
  Object.freeze({ id: 'silent-trader', nom: 'Commerçant clandestin', resume: 'Liens avec le commerce clandestin : rapporter intacts des armes et artefacts xenos au Patron augmente temporairement d\'un cran le grade de solde du groupe (IPG p. 35).', source: 'IPG p. 35' }),
  Object.freeze({ id: 'sororitas-sanction', nom: 'Sanction des Sororitas', resume: 'Une fois par campagne, appeler l\'Adepta Sororitas contre une menace hérétique ; leur mésusage coûte de l\'Influence avec l\'Ordo Hereticus et le Ministorum (IPG p. 35).', source: 'IPG p. 35' }),
  // Boons Core de référence des fiches de Patrons Inquisiteurs pré-tirés et de leurs tables d10 (IGG p. 63-73) ; aucun delta d'Influence inventé.
  Object.freeze({ id: 'augmetics-bay', nom: 'Baie d\'augmétiques', resume: 'Base dans une installation d\'augmétiques : pas de test de disponibilité pour les augmétiques, chirurgies arrangeables gratuitement et de qualité (Core p. 30).', source: 'Core p. 30' }),
  Object.freeze({ id: 'contact-network', nom: 'Réseau de contacts', resume: 'Informateurs dans tout le secteur Macharien : Avantage aux tests de Rapport (Questionnement) dans la zone (Core p. 31).', source: 'Core p. 31' }),
  Object.freeze({ id: 'cleansing-flame', nom: 'Flamme purificatrice', resume: 'Passion de la purgation par le feu sacré : en début de mission, chaque personnage peut recevoir au choix, s\'il ne le possède pas déjà, un lance-flammes à main, un lance-flammes, un chargeur d\'obus Inferno, 3 bombes incendiaires ou une cartouche Exterminator (Core p. 31).', source: 'Core p. 31' }),
  Object.freeze({ id: 'cover-story', nom: 'Histoire de couverture', resume: 'Fausses identités fabriquées une fois par mission ; la nouvelle identité gagne +1 Influence avec une faction (Core p. 31).', source: 'Core p. 31' }),
  Object.freeze({ id: 'fearsome-reputation', nom: 'Réputation terrifiante', resume: 'Le seul nom du Patron inspire la terreur : ceux qui connaissent sa réputation doivent réussir un test Ardu (-20) de Discipline (Peur) ou être Effrayés (Core p. 32).', source: 'Core p. 32' }),
  Object.freeze({ id: 'forbidden-archive', nom: 'Archive interdite', resume: 'Accès à des connaissances étranges et hérétiques : Avantage aux tests de Lore (Interdit) (Core p. 32).', source: 'Core p. 32' }),
  Object.freeze({ id: 'forger', nom: 'Faussaire', resume: 'Création ou acquisition de faux papiers de n\'importe quel type, livrés en une semaine (Core p. 32).', source: 'Core p. 32' }),
  Object.freeze({ id: 'noble-blood', nom: 'Sang noble', resume: 'Writ d\'introduction donnant droit à une audience avec un membre de la noblesse, une fois par mission (Core p. 34).', source: 'Core p. 34' }),
  Object.freeze({ id: 'null-sanctum', nom: 'Sanctum null', resume: 'Base d\'opérations avec une prison-null immune aux pouvoirs psychiques et aux phénomènes du Warp (Core p. 34).', source: 'Core p. 34' }),
  Object.freeze({ id: 'psychic-protection', nom: 'Protection psychique', resume: 'En début de mission, le Patron protège le groupe contre les pouvoirs psychiques, personnellement ou via un psyker sanctionné à son service : Avantage aux tests de Discipline (Psychique) jusqu\'à un premier échec à un tel test ; d\'autres psykers peuvent détecter cette protection (Core p. 34).', source: 'Core p. 34' }),
  Object.freeze({ id: 'purification-rituals', nom: 'Rituels de purification', resume: 'Rituel avant chaque mission pour protéger le groupe du Warp : Avantage au premier test pour résister à la Corruption ; en fin de mission, un rituel de purification divise par deux les points de Corruption actuels (Core p. 34).', source: 'Core p. 34' }),
  Object.freeze({ id: 'sanctum-obscurus', nom: 'Sanctum obscur', resume: 'Planque secrète connue du seul groupe et du Patron, équipée pour les activités clandestines (Core p. 35).', source: 'Core p. 35' }),
  Object.freeze({ id: 'spy-network', nom: 'Réseau d\'espions', resume: 'Cohorte d\'informateurs infiltrés dans chaque faction impériale, pouvant renseigner sur leurs activités (Core p. 35).', source: 'Core p. 35' }),
  Object.freeze({ id: 'strategos-extremis', nom: 'Strategos extremis', resume: 'Expert tactique et stratège : une fois par mission, conseil du Patron en situation critique, ce qui peut faire gagner +1 Supériorité au groupe (Core p. 35).', source: 'Core p. 35' }),
  Object.freeze({ id: 'witch-hunt', nom: 'Chasse aux sorcières', resume: 'Une fois par mission, le Patron peut agiter une chasse à une ou plusieurs personnes suspectées d\'être des psykers (Core p. 36).', source: 'Core p. 36' }),
  Object.freeze({ id: 'xenotechnician', nom: 'Xénotechnicien', resume: 'Intérêt pour la technologie xenos interdite et pouvoir de conserver ces curiosités interdites sans être exécuté (Core p. 36).', source: 'Core p. 36' })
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
  Object.freeze({ id: 'motive-force-fanatic', nom: 'Fanatique de la Force Motrice', faction: null, influenceDelta: -2, choixMJ: true, resume: '-2 Influence avec la secte Electro-Priest opposée à celle du Patron.', source: 'PL p. 46' }),
  // MRG p. 111-112
  Object.freeze({ id: 'all-consuming-task', nom: 'Tâche dévorante', resume: 'Le Patron est tenu par une tâche jugée impossible par l\'Adeptus Terra : il réprimande les écarts hors mission, peut baisser le grade de solde d\'une mission ou imposer des tâches et punitions supplémentaires (aucun ajustement d\'Influence).', source: 'MRG p. 111' }),
  Object.freeze({ id: 'dubious-procurement', nom: 'Approvisionnement douteux', resume: 'Tout objet Très rare ou Exotique fourni par le Patron a 10 % de chances d\'être remarqué comme déplacé par les forces de l\'ordre ou d\'attirer une curiosité indésirable des Tech-Priests (aucun ajustement d\'Influence).', source: 'MRG p. 111' }),
  Object.freeze({ id: 'filed-in-triplicate', nom: 'Classé en triple exemplaire', resume: 'Le Patron voue un culte au modus operandi du Departmento Munitorum : en inter-mission, jusqu\'à trois tentatives pour réussir un test Difficile (-10) de Linguistique ou Logique afin de recevoir sa réquisition à temps avant la prochaine mission ; chaque échec rejette la paperasse (inexactitudes mineures ou informations manquantes) et oblige à la resoumettre (aucun ajustement d\'Influence).', source: 'MRG p. 111' }),
  Object.freeze({ id: 'meat-grinder', nom: 'Broyeur', resume: 'Réputation du Patron : tout Mercenaire, Contact ou autre PNJ travaillant avec le groupe exige le double de sa solde ou un supplément, sinon quitte immédiatement le groupe (aucun ajustement d\'Influence).', source: 'MRG p. 111' }),
  Object.freeze({ id: 'mistreatment-of-the-machine-spirit', nom: 'Mépris de l\'esprit-machine', faction: 'mechanicus', influenceDelta: -1, resume: 'Le Patron néglige l\'entretien des machines : les serviteurs du Mechanicus refusent de réparer son matériel et toute fourniture du Mechanicus a une disponibilité un cran plus rare ; -1 Influence avec le Mechanicus.', source: 'MRG p. 111' }),
  Object.freeze({ id: 'scraping-the-barrel', nom: 'Fond de tonneau gratté', resume: 'L\'équipement fourni par le Patron provient de surplus défectueux : tout équipement d\'un Boon du Patron gagne un Défaut aléatoire (MRG p. 111, défauts p. 118-120) (aucun ajustement d\'Influence).', source: 'MRG p. 111' }),
  Object.freeze({ id: 'smuggler', nom: 'Contrebandier', resume: 'Le Patron s\'enrichit par le commerce illicite et fait transporter ses marchandises par les opératifs : au début de chaque mission, une cache à livrer près du lieu de mission ; saisie et poursuites si découvert, solde retenue si non livrée (aucun ajustement d\'Influence).', source: 'MRG p. 112' }),
  Object.freeze({ id: 'unclean-provenance', nom: 'Provenance impure', resume: 'Équipement issu de stocks hérétiques imparfaitement reconsacrés : 1d100 secret par objet fourni, sur 1-5 l\'objet est souillé ; s\'il est encore là à la fin de la prochaine mission, Exposition mineure à la Corruption (aucun ajustement d\'Influence).', source: 'MRG p. 112' }),
  Object.freeze({ id: 'under-audit', nom: 'Sous audit', faction: 'administratum', influenceDelta: -1, resume: 'Le Patron et ses opérations sont sous enquête (contrôle de l\'Administratum ou enquête criminelle) : tests sociaux contre ces autorités en Désavantage ; -1 Influence avec l\'Administratum.', source: 'MRG p. 112' }),
  Object.freeze({ id: 'void-renegade', nom: 'Renégat du vide', faction: 'flotte-imperiale', influenceDelta: -2, resume: 'Le Patron travaille avec contrebandiers, rogue traders douteux et pirates : si l\'équipage d\'un vaisseau le reconnaît, passage facturé le double et pires quartiers à bord ; -2 Influence avec la Flotte impériale.', source: 'MRG p. 112' }),
  // IPG p. 35-36
  Object.freeze({ id: 'crisis-of-faith', nom: 'Crise de foi', resume: 'Un événement récent a ébranlé la foi du Patron : après chaque mission, il peut basculer de puritain à radical ou inversement (voir `declencherCriseDeFoi`) ; -1 Influence avec l\'Inquisition et +1 avec une faction au choix ; non reprenable (IPG p. 35).', source: 'IPG p. 35' }),
  Object.freeze({ id: 'deadly-assignments', nom: 'Missions meurtrières', resume: 'Le Patron envoie volontiers le groupe dans des missions à haut risque sans tout révéler des dangers (IPG p. 35).', source: 'IPG p. 35' }),
  Object.freeze({ id: 'enemy-operatives', nom: 'Opératifs ennemis', resume: 'Une équipe d\'opératifs ennemis (gang d\'infractionnistes, agents de culte, xenos) harcèle les plans du Patron : meurtre, sabotage, menaces (IPG p. 36).', source: 'IPG p. 36' }),
  Object.freeze({ id: 'heretek-connection', nom: 'Connexion hérétique', faction: 'mechanicus', influenceDelta: -1, resume: 'Le Patron équipe le groupe de matériel hors doctrine de Mars, parfois tech-hérétique (5 % de chance par équipement en début de mission) ; -1 Influence avec le Mechanicus (IPG p. 36).', source: 'IPG p. 36' }),
  Object.freeze({ id: 'hidden-philosophy', nom: 'Philosophie cachée', resume: 'Le Patron adhère secrètement à une autre Philosophie que celle affichée ; les missions exigent parfois des objectifs inhabituels (IPG p. 36).', source: 'IPG p. 36' }),
  Object.freeze({ id: 'lost-and-the-damned', nom: 'Perdu et damné', resume: 'Le Patron se considère irrémédiablement corrompu par le Warp et emploie les forces démoniaques à son avantage (IPG p. 36).', source: 'IPG p. 36' }),
  Object.freeze({ id: 'obsessive-objective', nom: 'Objectif obsessionnel', resume: 'Un objectif personnel ou une vendetta domine les buts du Patron, au détriment possible de la mission principale (IPG p. 36).', source: 'IPG p. 36' }),
  Object.freeze({ id: 'sanction-denied', nom: 'Sanction refusée', resume: 'Le Patron a trop souvent appelé les Chapitres Militants ou insulté leur honneur : leurs demandes sont refusées et l\'Influence avec eux tombe à 0 si le Patron est identifié (IPG p. 36).', source: 'IPG p. 36' }),
  Object.freeze({ id: 'sleeper-agent', nom: 'Agent dormeur', resume: 'Le Patron sert secrètement une autre puissance, à son insu ; le MJ peut révéler cette personnalité cachée à tout moment (IPG p. 36).', source: 'IPG p. 36' }),
  Object.freeze({ id: 'wheels-within-wheels', nom: 'Rouages dans les rouages', resume: 'Toile de mensonges si complexe que tout gain ou perte d\'Influence du Patron avec une faction est redirigé vers une autre faction (voir `factionRedirigee` dans `ajusterInfluencePatron`) ; l\'Influence personnelle n\'est pas touchée (IPG p. 36).', source: 'IPG p. 36' }),
  // Liabilities Core de référence des fiches de Patrons Inquisiteurs pré-tirés et de leurs tables d10 (IGG p. 63-73) ; aucun delta d'Influence inventé.
  Object.freeze({ id: 'convoluted-communicae', nom: 'Communicae alambiqués', resume: 'Le Patron ne communique avec ses acolytes que par messages codés et alambiqués (Core p. 37).', source: 'Core p. 37' }),
  Object.freeze({ id: 'corrupt', nom: 'Corrompu', resume: 'Le Patron sert secrètement une autre force que le Dieu-Emperor : simple intérêt personnel ou cupidité criminelle, ou bien pire, la proie des Puissances du Chaos (Core p. 37).', source: 'Core p. 37' }),
  Object.freeze({ id: 'demands-discretion', nom: 'Exige la discrétion', resume: 'Le Patron exige que son implication dans les missions reste privée ; il peut pénaliser ceux qui utilisent son Influence sans raison valable (Core p. 38).', source: 'Core p. 38' }),
  Object.freeze({ id: 'hallowed-ignorance', nom: 'Sainte ignorance', resume: 'Le Patron croit l\'ignorance vertueuse pour ses subordonnés et peut supprimer les informations qu\'il juge inutiles (Core p. 39).', source: 'Core p. 39' }),
  Object.freeze({ id: 'incessant-updates', nom: 'Mises à jour incessantes', resume: 'Le Patron exige des rapports constants et importuns sur l\'avancement des missions (Core p. 39).', source: 'Core p. 39' }),
  Object.freeze({ id: 'meticulous-archivist', nom: 'Archiviste méticuleux', resume: 'Le Patron consigne méticuleusement toutes les actions du groupe dans des archives (Core p. 39).', source: 'Core p. 39' }),
  Object.freeze({ id: 'obsolete-observer', nom: 'Observateur obsolète', resume: 'Un serviteur équipé d\'un pict-enregistreur documente les exploits du groupe, parfois en gênant la mission (Core p. 39).', source: 'Core p. 39' }),
  Object.freeze({ id: 'overextended', nom: 'Surdimensionné', resume: 'Le Patron est constamment occupé par de nombreux complots, missions et affectations et se rend rarement disponible : en pleine mission, obtenir de lui informations, équipement ou argent est presque impossible (Core p. 40).', source: 'Core p. 40' }),
  Object.freeze({ id: 'paranoid', nom: 'Paranoïaque', resume: 'Le Patron ne fait confiance à personne, y compris au groupe : rapports questionnés, surveillance, missions suicidaires possibles (Core p. 40).', source: 'Core p. 40' }),
  Object.freeze({ id: 'pious-stipulations', nom: 'Stipulations pieuses', resume: 'Le Patron impose des exigences de piété strictes qui compliquent les missions (Core p. 40).', source: 'Core p. 40' }),
  Object.freeze({ id: 'revisionist', nom: 'Révisionniste', resume: 'Le Patron falsifie les rapports et déforme la vérité pour vivre sa propre version de la réalité, qu\'il attend du groupe qu\'elle reste conforme (Core p. 40).', source: 'Core p. 40' }),
  Object.freeze({ id: 'strange-tastes', nom: 'Goûts bizarres', resume: 'Le Patron a des goûts étranges ou malsains qui embarrassent ses acolytes (Core p. 41).', source: 'Core p. 41' }),
  Object.freeze({ id: 'warped-visions', nom: 'Visions déformées', resume: 'Le Patron subit des visions (cauchemars nés du Warp ou préscience envoyée par l\'Empereur) qui envoient les acolytes sur de fausses pistes : indices et objectifs tirés de ses hallucinations spectrales, brouillant ses desseins (Core p. 41).', source: 'Core p. 41' }),
  Object.freeze({ id: 'witch-hunter', nom: 'Chasseur de sorcières', resume: 'Le Patron poursuit les psykers pour les livrer aux dîmes des Black Ships, voire exige la tête des psykers errants (Core p. 41).', source: 'Core p. 41' }),
  // Liabilities Core des tables d'Ordo (IPG p. 26-28) et de la table d10 de Decantus (MRG p. 124),
  // sans astérisque : aucun ajustement d'Influence.
  Object.freeze({ id: 'be-ever-vigilant', nom: 'Soyez toujours vigilant', resume: 'Le Patron tient le groupe en alerte : embuscades, exercices de combat, examens et autres épreuves surprises (Core p. 37).', source: 'Core p. 37' }),
  Object.freeze({ id: 'data-addict', nom: 'Accro aux données', resume: 'Le Patron a une soif maladive d\'informations : demandes écrasantes de détails souvent sans rapport avec la mission ; refuser ou échouer à les fournir nuit à son opinion du personnage et peut réduire la solde (Core p. 38).', source: 'Core p. 38' }),
  Object.freeze({ id: 'nemesis', nom: 'Némésis', resume: 'Le Patron a un ennemi juré hors des factions de l\'Imperium (hérétique, démon ou xenos) qui veut sa mort ; cette inimitié déborde sur le groupe, en mission comme entre les missions (Core p. 39).', source: 'Core p. 39' }),
  Object.freeze({ id: 'impostor', nom: 'Imposteur', resume: 'Le Patron n\'est pas celui qu\'il prétend être : il peut ne pas fournir les ressources promises, mais son Influence fonctionne encore… pour l\'instant (Core p. 39).', source: 'Core p. 39' }),
  Object.freeze({ id: 'rumoured-dead', nom: 'Présumé mort', resume: 'La mort du Patron se raconte partout : quand le groupe utilise son Influence, le MJ peut exiger un test de Rapport (Charme) de difficulté variable pour convaincre qu\'il est vivant (Core p. 40).', source: 'Core p. 40' }),
  Object.freeze({ id: 'shaky-authority', nom: 'Autorité chancelante', resume: 'L\'autorité du Patron est sans cesse contestée : à chaque usage de son Influence, lancer 1d10 ; sur un 0, son Influence positive est ignorée (Core p. 41).', source: 'Core p. 41' }),
  Object.freeze({ id: 'sidereal-quests', nom: 'Quêtes sidérales', resume: 'Sur chaque monde, le Patron doit une faveur et offre le groupe pour la rendre (garde du corps, négociations, courses) ; ces tâches prennent du temps, s\'y dérober vaut un nouvel ennemi et la colère du Patron (Core p. 41).', source: 'Core p. 41' }),
  Object.freeze({ id: 'tithe-obsessed', nom: 'Obsédé par la dîme', resume: 'Le Patron ne tolère aucun gâchis de ressources : la solde est retenue pour tout dommage collatéral injustifié (Core p. 41).', source: 'Core p. 41' }),
  // IGG p. 71 : Liability inédite de la fiche de Konstan Serranus, sans delta d'Influence.
  Object.freeze({ id: 'utter-purity', nom: 'Pureté absolue', resume: 'Le Patron exige une pureté sans compromis et punit sévèrement quiconque touche au Warp, aux psykers, aux xenos, aux mutants ou aux hérétiques (jusqu\'à l\'amputation, l\'exécution ou l\'arco-flagellation) ; aucun ajustement d\'Influence (IGG p. 71).', source: 'IGG p. 71' })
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

/**
 * Encart « Les liens qui unissent » (IPG p. 32) : si le Patron possède l'un des 4 Boons
 * Core suivants, il peut déployer un détachement plus important de cette force, une fois
 * par campagne, au prix d'une perte de -1 à -3 Subtilité (selon la taille du déploiement
 * et la solidité de l'alibi).
 */
export const THE_TIES_THAT_BIND = Object.freeze({
  id: 'the-ties-that-bind',
  nom: 'Les liens qui unissent',
  boons: Object.freeze(['deploy-devout', 'drop-squad', 'psyker-support', 'seconded-troopers']),
  frequence: 'une-fois-par-campagne',
  subtiliteMin: -1,
  subtiliteMax: -3,
  page: 32,
  resume: 'Déploiement élargi d\'une force d\'une faction liée (Déploiement de dévots p. 31, Drop Squad p. 32, Soutien psyker p. 34, Troupes prêtées p. 35 du Core) : une fois par campagne, au prix de -1 à -3 Subtilité (IPG p. 32).'
});

/**
 * Table des modifications Jokaero (d100, 4 tranches, IPG p. 34) : Qualité gagnée par un
 * équipement choisi avant chaque mission quand le Patron a le Boon Technicien Jokaero.
 * Alignement lu dans inquisition-joueur.raw.txt p. 34 (le numéro de page est collé à la
 * plage 26-50 dans l'extraction layout).
 */
export const TABLE_MODIFICATIONS_JOKAERO = Object.freeze([
  Object.freeze({ min: 1, max: 25, id: 'lightweight', nom: 'Léger', page: 34 }),
  Object.freeze({ min: 26, max: 50, id: 'master-crafted', nom: 'Maître-artisan', page: 34 }),
  Object.freeze({ min: 51, max: 75, id: 'ornamental', nom: 'Ornemental', page: 34 }),
  Object.freeze({ min: 76, max: 100, id: 'durable', nom: 'Durable', page: 34 })
]);

/** Consulte la table des modifications Jokaero : entrée couvrant le jet, ou RangeError (IPG p. 34). */
export function consulterModificationJokaero(jet) {
  const j = normaliserJet(jet);
  const trouvee = TABLE_MODIFICATIONS_JOKAERO.find(e => j >= e.min && j <= e.max);
  if (!trouvee) throw new RangeError(`Aucune modification Jokaero pour le jet ${j} (IPG p. 34)`);
  return trouvee;
}

// ---------------------------------------------------------------------------
// Table des événements entre missions (d100 Core p. 230-231 ; d100 PL p. 133)
// ---------------------------------------------------------------------------

/**
 * Tables d100 des événements d'entre-missions : `core` (Core p. 230-231), `mechanicus`
 * (table Adeptus Mechanicus, PL p. 133) et `inquisition` (IPG p. 126-127).
 * Chaque entrée : `{ min, max, id, nom, resume, page }`.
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
  ]),
  // Table Inquisition (IPG p. 126-127), 13 entrées couvrant 1..100.
  inquisition: Object.freeze([
    Object.freeze({ min: 1, max: 7, id: 'commercants-clandestins', nom: 'Commerçants clandestins', resume: 'Des rumeurs de marché suggèrent un dealer de biens xenos prohibés : jusqu\'au prochain inter-mission, le personnage peut chercher des biens exotiques xenos comme s\'ils étaient Rares ; un test de disponibilité échoué fait fuir le vendeur et peut entraîner des représailles.', page: 126 }),
    Object.freeze({ min: 8, max: 15, id: 'etrange-individu', nom: 'Étrange individu', resume: 'Un étranger à la posture étrangement inhumaine : le suivre lance une poursuite quasi impossible, test Ardu (-20) d\'Athlétisme (Course) ; réussite -> intel utile et nouvelles pistes, +1 DR aux tests d\'enquête sur la présence xenos à la prochaine mission.', page: 126 }),
    Object.freeze({ min: 16, max: 22, id: 'nuisance-indesirable', nom: 'Nuisance indésirable', resume: 'Des parasites xenos prospèrent là où le personnage passe son inter-mission : disponibilité des biens périssables et machines vulnérables réduite d\'un cran jusqu\'au prochain inter-mission.', page: 126 }),
    Object.freeze({ min: 23, max: 30, id: 'emergence-politique', nom: 'Émergence politique', resume: 'Une autorité rare (ex. Rogue Trader) est dans la région : test Intermédiaire (+0) de Rapport (Questionnement) ; réussite -> l\'Influence du personnage avec une faction au choix compte +1 jusqu\'au prochain inter-mission.', page: 126 }),
    Object.freeze({ min: 31, max: 37, id: 'tache-urgente', nom: 'Tâche urgente', resume: 'Missive directe de l\'Inquisiteur : test étendu Intermédiaire (+0) d\'une compétence au choix, trois tentatives ; 100 solaires par DR au prochain inter-mission. Coquille imprimée « Challenging (-0) » (IPG p. 126) lue « Challenging (+0) » = intermediaire.', noteCoquille: '« Challenging (-0) » imprimé (IPG p. 126) : lu « Challenging (+0) » (intermediaire), le texte de la règle prime.', page: 126 }),
    Object.freeze({ min: 38, max: 45, id: 'nuits-sans-sommeil', nom: 'Nuits sans sommeil', resume: 'Rêves hantés de possibles activités démoniaques : test Difficile (-10) de Discipline (Psychique) ; réussite -> +2 DR à un test au choix avant le prochain inter-mission, échec -> Exposition mineure à la Corruption.', page: 126 }),
    Object.freeze({ min: 46, max: 52, id: 'enquete-meticuleuse', nom: 'Enquête méticuleuse', resume: 'Rumeurs de démons : Désavantage aux tests d\'efforts durant cet inter-mission, mais +1 Influence temporaire avec l\'Inquisition et le Ministorum jusqu\'au prochain inter-mission.', page: 126 }),
    Object.freeze({ min: 53, max: 60, id: 'portents-du-warp', nom: 'Portents du Warp', resume: 'Lectures techno-arcanes suggérant un amincissement de l\'espace réel : jusqu\'au prochain inter-mission, toute source de Corruption inflige 1 Corruption supplémentaire.', page: 126 }),
    Object.freeze({ min: 61, max: 67, id: 'source-corrompue', nom: 'Source corrompue', resume: 'Provisions régionales contaminées : 1d10 x 50 solaires de vivres importés, sinon test Difficile (-10) d\'Endurance (Résistance) ou Endurance (Poison) ; échec à Endurance (Résistance) -> état Exténué à la prochaine mission, échec à Endurance (Poison) -> 1 Corruption (IPG p. 126).', page: 126 }),
    Object.freeze({ min: 68, max: 75, id: 'sabotage', nom: 'Sabotage', resume: 'Ralentissements de manufactorum et pénuries : prix des nouveaux achats +50 % jusqu\'au prochain inter-mission, sauf réquisition officielle (-1 Influence avec les pouvoirs locaux ou baisse de Subtilité).', page: 126 }),
    Object.freeze({ min: 76, max: 82, id: 'chasse-au-psyker', nom: 'Chasse au psyker', resume: 'Signes d\'activité psyker : test Intermédiaire (+0) de Présence (Intimidation), Difficile (-10) d\'Intuition (Alentours), ou chasse aux sorcières sans test (baisse de Subtilité) ; réussite -> capture du psyker rogue et +1 Influence temporaire avec l\'Astra Telepathica et l\'Inquisition.', page: 127 }),
    Object.freeze({ min: 83, max: 91, id: 'toile-de-mensonges', nom: 'Toile de mensonges', resume: 'Folle rumeur d\'hérésie : test Intermédiaire (+0) de Rapport (Questionnement) ; réussite -> +2 DR à un jet au choix jusqu\'au prochain inter-mission.', page: 127 }),
    Object.freeze({ min: 92, max: 100, id: 'peurs-semees', nom: 'Peurs semées', resume: 'Brûlages de sorcières et exécutions publiques récentes : jusqu\'au prochain inter-mission, afficher officiellement l\'autorité inquisitoriale donne +1 DR aux tests pertinents, mais tout test échoué subit -2 DR supplémentaires.', page: 127 })
  ])
});

/** Noms français des tables d'événements entre missions (Core p. 230-231, PL p. 133, IPG p. 126-127). */
export const LIBELLE_TABLE_EVENEMENTS = Object.freeze({ core: 'Livre de base', mechanicus: 'Mechanicus', inquisition: 'Inquisition' });

/** Consulte la table des événements : entrée couvrant le jet, ou RangeError. */
export function consulterEvenement(table, jet) {
  const entrees = TABLE_EVENEMENTS_ENTRE_MISSIONS[table];
  if (!entrees) throw new RangeError(`Table d'événements inconnue : ${table}`);
  const j = normaliserJet(jet);
  const trouvee = entrees.find(e => j >= e.min && j <= e.max);
  if (!trouvee) throw new RangeError(`Aucun événement pour le jet ${j} sur la table « ${LIBELLE_TABLE_EVENEMENTS[table] ?? table} »`);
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
  Object.freeze({ id: 'campagne-de-murmures', nom: 'Campagne de murmures', type: 'groupe', competence: 'Rapport (Charme)', carac: 'Soc', difficulte: 'ardu', etendu: true, resume: 'Test étendu Ardu (-20) de Rapport (Charme), 8 DR cumulés requis, un test par effort ; réussite -> +1 Influence du Patron avec la faction choisie, sinon sabotage -> -1 et d10 contre les tentatives passées.', source: 'Core p. 229' }),
  Object.freeze({ id: 'entrainement-au-combat', nom: 'Entraînement au combat', type: 'groupe', competence: null, carac: null, difficulte: null, resume: 'Le groupe s\'entraîne ; à la prochaine mission, un combat au choix démarre avec +1 Supériorité.', source: 'Core p. 229' }),
  Object.freeze({ id: 'bolster-defences', nom: 'Renforcer les défenses', type: 'groupe', competence: null, carac: null, difficulte: null, resume: '+1 Supériorité si la base est attaquée ou arraisonnée, cumulable jusqu\'à +3.', source: 'Core p. 229' }),
  // Efforts individuels, Core p. 231-234
  Object.freeze({ id: 'speculation', nom: 'Spéculation', type: 'individuelle', competence: null, carac: null, difficulte: null, resume: 'Investir des solaires en choisissant un risque de 1 à 20 ; au prochain inter-mission, 1d100 > risque -> gain de risque %, sinon tout est perdu.', source: 'Core p. 231-232' }),
  Object.freeze({ id: 'commission', nom: 'Commission', type: 'individuelle', competence: null, carac: null, difficulte: null, resume: 'Commander un équipement rare : localiser d\'abord un Tech-Priest (conseil d\'expert) puis payer le coût complet.', source: 'Core p. 232' }),
  Object.freeze({ id: 'consolider-influence', nom: 'Consolider l\'Influence', type: 'individuelle', competence: 'Rapport', carac: 'Soc', difficulte: 'intermediaire', resume: 'Test de Rapport Intermédiaire (+0) : réussite -> +1 Influence avec la faction (max +3) et -1 sur chacun des 3 contacts choisis ; maladresse -> -1 Influence avec l\'un d\'eux.', source: 'Core p. 232, 194' }),
  Object.freeze({ id: 'crafting', nom: 'Fabrication', type: 'individuelle', competence: 'Tech (Ingénierie)', carac: 'Int', difficulte: null, etendu: true, resume: 'Test Tech (Ingénierie) étendu, difficulté selon la disponibilité ; matériaux à 1/4 du prix ; un test par effort, test final à la fin.', source: 'Core p. 232-233' }),
  Object.freeze({ id: 'devout-worship', nom: 'Culte fervent', type: 'individuelle', competence: 'Lore (Théologie)', carac: 'Int', difficulte: 'intermediaire', resume: 'Test de Lore (Théologie) Intermédiaire (+0) : réussite -> +1 point de Destin jusqu\'à la fin de la prochaine mission.', source: 'Core p. 233' }),
  Object.freeze({ id: 'exhaustive-drilling', nom: 'Exercices épuisants', type: 'individuelle', competence: null, carac: null, difficulte: null, resume: 'Une arme au choix : les maladresses avec cette arme sont ignorées à la prochaine mission.', source: 'Core p. 233' }),
  Object.freeze({ id: 'medicae-in-extremis', nom: 'Medicae in extremis', type: 'individuelle', competence: null, carac: null, difficulte: null, resume: 'Soigner une blessure grave ; exige d\'abord un chirurgien compétent (conseil d\'expert), trois tests de traitement possibles.', source: 'Core p. 233-234' }),
  Object.freeze({ id: 'garner-reputation', nom: 'Se faire une réputation', type: 'individuelle', competence: 'Rapport (Charme)', carac: 'Soc', difficulte: 'intermediaire', resume: 'Test de Rapport (Charme) Intermédiaire (+0) auprès d\'une faction déjà rencontrée : réussite -> +1 Influence avec elle jusqu\'à la fin de la prochaine mission ; maladresse enregistrée, tentatives suivantes Difficile (-10), seconde maladresse -> -1 Influence.', source: 'Core p. 234' }),
  Object.freeze({ id: 'income', nom: 'Revenus', type: 'individuelle', competence: null, carac: null, difficulte: 'intermediaire', resume: 'Test Intermédiaire (+0) avec une compétence ou spécialisation ayant des avances : 100 solaires par DR (150 avec spécialisation).', source: 'Core p. 234' }),
  Object.freeze({ id: 'training-rites', nom: 'Rites d\'entraînement', type: 'individuelle', competence: null, carac: null, difficulte: 'intermediaire', resume: 'Test Intermédiaire (+0) avec une compétence ayant au moins une avance : réussite -> Avantage à son prochain usage pendant la prochaine mission.', source: 'Core p. 234' }),
  Object.freeze({ id: 'scout-surroundings', nom: 'Éclairer les environs', type: 'individuelle', competence: null, carac: null, difficulte: null, resume: 'Une zone au plus grande qu\'une ville : Avantage aux tests d\'Intelligence (Lore) et de Navigation la concernant à la prochaine mission.', source: 'Core p. 234' }),
  Object.freeze({ id: 'consult-savant', nom: 'Consulter un savant', type: 'individuelle', competence: 'Rapport (Questionnement)', carac: 'Soc', difficulte: 'intermediaire', resume: 'Test d\'Enquête Intermédiaire (+0), Difficile (-10) si expertise Restreinte, Ardu (-20) si hérétique : réussite -> +2 DR à un test pertinent avec cet expert à la prochaine mission.', source: 'Core p. 234' }),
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
  Object.freeze({ id: 'construire-vehicule', nom: 'Construire ou trouver un véhicule', type: 'groupe', competence: 'Tech (Ingénierie)', carac: 'Int', difficulte: 'intermediaire', etendu: true, resume: 'Test étendu Intermédiaire (+0) de Tech (Ingénierie) (construction) ou Rapport (Marchandage/Enquête) (fourniture), résultats cumulés ; 1000 solaires de matériaux par effort ; table de création selon les DR.', source: 'PL p. 139' }),
  Object.freeze({ id: 'fabrication-de-masse', nom: 'Fabrication de masse', type: 'groupe', competence: 'Tech (Ingénierie)', carac: 'Int', difficulte: null, etendu: true, resume: 'Test Tech (Ingénierie) étendu, difficulté selon la disponibilité ; table coûts/DR, les consommables créés sont doublés.', source: 'PL p. 140' }),
  Object.freeze({ id: 'reforger-radical', nom: 'Reforger radical', type: 'groupe', competence: 'Tech', carac: 'Int', difficulte: 'tres-ardu', resume: 'Test Tech Très ardu (-30) combiné à un test Tech (Augmétiques/Biologis/Interdit) Intermédiaire (+0) : reforge du sujet selon la table (échange d\'augmétiques, de talents ; plus d\'un talent -> exposition mineure à la Corruption).', source: 'PL p. 141' }),
  Object.freeze({ id: 'venerer-omnissiah', competenceRequise: true, etendu: true, nom: 'Vénérer l\'Omnimessie', type: 'groupe', competence: null, carac: null, difficulte: null, resume: 'Test étendu de groupe, 30 DR requis, 2 DR par participant (Discipline (Sang-froid), Linguistique (Cant Mechanicus), Lore (Théologie), Présence (Commandement), Rapport (Charme)) ; chaque réussite individuelle -> au choix Avantage, une avance ou +1 Influence temporaire Mechanicus ; 2 DR/participant -> +1 Influence du Patron avec le Mechanicus (max +3).', source: 'PL p. 142' }),
  // Efforts long terme Mechanicus, PL p. 143-145
  Object.freeze({ id: 'recherche-archeotech', nom: 'Recherche d\'archéotech', type: 'long-terme', competence: 'Logique (Investigation)', carac: 'Int', difficulte: 'ardu', resume: 'Premier effort : 3 jets sur la table des rumeurs (PL p. 143) ; puis test de Logique (Investigation) Ardu (-20) par inter-mission ; 20 DR cumulés -> une piste vers l\'archéotech.', source: 'PL p. 143-144' }),
  Object.freeze({ id: 'etablir-manufactorum', nom: 'Établir un manufactorum', type: 'long-terme', competence: 'Tech (Ingénierie)', carac: 'Int', difficulte: 'ardu', resume: 'Test Ardu (-20) de Logique (Évaluation), Présence (Commandement), Rapport (Charme) ou Tech (Ingénierie) ; 20 DR cumulés pour consacrer le manufactorum ; achèvement -> +1 Influence du Patron avec le Mechanicus et +1 avec une faction au choix, achats à moitié prix.', source: 'PL p. 145' }),
  // Efforts MRG, p. 15 et 113-114 (sans XP modélisé)
  Object.freeze({ id: 'study-book', nom: 'Étudier un livre', type: 'individuelle', competence: null, carac: null, difficulte: null, avantageUnique: true, resume: 'Lire un livre de bout en bout : Avantage sur un seul test lié à un sujet du livre, consommé au choix après la lecture ; l\'effort est répétable mais les Avantages identiques ne se cumulent pas (MRG p. 15). Sans test ; la réduction de coût XP du livre est hors moteur (pas d\'XP modélisé).', source: 'MRG p. 15' }),
  Object.freeze({ id: 'high-risk-income', nom: 'Revenus à haut risque', type: 'individuelle', competence: null, carac: null, difficulte: 'intermediaire', malusVolontaire: Object.freeze({ min: -40, max: -10, pas: 10, gainParDR: '100 solaires (affichage seul)' }), blessureCritiqueGarantie: true, resume: 'Comme Revenus (Core p. 234) avec une compétence ayant des avances, mais chaque -10 volontaire au test (jusqu\'à -40) rapporte +100 solaires par DR ; succès ou échec, une blessure critique est subie (table de localisation puis table des blessures critiques, Core p. 211, 358-361) (MRG p. 113-114).', source: 'MRG p. 113-114' }),
  Object.freeze({ id: 'independent-audit', nom: 'Audit indépendant', type: 'individuelle', competence: 'Logique', carac: 'Int', difficulte: 'intermediaire', prerequisInfluence: Object.freeze({ factionId: 'administratum', min: 4 }), tableResultats: 'audit-independant', resume: 'Auditer un site d\'une faction de l\'Adeptus Terra (manufactorum, archivium, bibliothèques, registres de la Flotte) : test de Logique (Évaluation ou Investigation) Intermédiaire (+0), le total de DR donne le palier, écrit au journal (MRG p. 114) ; prérequis : Influence personnelle ou du Patron d\'au moins +4 avec l\'Administratum.', source: 'MRG p. 114' }),
  Object.freeze({ id: 'modify-vehicle', nom: 'Modifier un véhicule', type: 'individuelle', competence: 'Tech (Ingénierie)', carac: 'Int', difficulte: 'intermediaire', modifications: Object.freeze([
    Object.freeze({ id: 'plaques-de-blindage', nom: 'Plaques de blindage', resume: '+2 Armure sur tout le véhicule, mais -1 cran de Vitesse sans amélioration du moteur (MRG p. 114).' }),
    Object.freeze({ id: 'point-d-ancrage', nom: 'Point d\'ancrage d\'arme', resume: 'Ajoute une arme et ses munitions en sacrifiant des places passagers : capacité Passagers réduite de l\'Encombrement de l\'arme, impossible si cet Encombrement dépasse les Passagers (MRG p. 114).' }),
    Object.freeze({ id: 'reglage-performance', nom: 'Réglage performance', resume: '+1 cran de Vitesse, mais -10 à tous les tests de Pilotage futurs sur ce véhicule, dont l\'esprit-machine devient capricieux (MRG p. 114).' })
  ]), resume: 'Choisir un véhicule et réussir un test de Tech (Ingénierie) Intermédiaire (+0) pour appliquer une des trois modifications (MRG p. 114).', source: 'MRG p. 114' }),
  Object.freeze({ id: 'vehicle-practice', nom: 'Pratique du véhicule', type: 'individuelle', competence: 'Pilotage', carac: 'Ag', difficulte: 'ardu', reserveDR: true, resume: 'Test de Pilotage Ardu (-20) avec la spécialisation idoine sur un véhicule précis : chaque DR réussi constitue une réserve de +1 DR, dépensable aux tests de Pilotage sur ce véhicule (ou un modèle proche) à la prochaine mission (MRG p. 114).', source: 'MRG p. 114' }),
  // Efforts de groupe Inquisition, IPG p. 127-128 (sans XP, décision MJ)
  Object.freeze({ id: 'prepare-hexagrammatic-wards', nom: 'Préparer des sceaux hexagrammatiques', type: 'groupe', competence: null, carac: null, difficulte: null, prerequisOrdo: 'ordo-malleus', resume: 'Sécuriser une région (segment de ruche, ville, centres de commandement d\'un front) jusqu\'au prochain inter-mission : manifestations psychiques exigeant un test Ardu (-20) de Discipline (Psychique) supplémentaire (échec -> état Exténué), phénomènes et périls du Warp à -30 (jamais permanents), démons à Désavantage et -2 à l\'Armure de Démon mineur ou assimilé (min 1) ; les sceaux doivent être ré-entretenus (IPG p. 127).', source: 'IPG p. 127' }),
  Object.freeze({ id: 'search-for-xenos-infiltration', nom: 'Rechercher une infiltration xenos', type: 'groupe', competence: 'Présence (Intimidation)', carac: 'Soc', difficulte: 'intermediaire', prerequisOrdo: 'ordo-xenos', resume: 'Test de groupe Intermédiaire (+0) de Présence (Intimidation), Rapport (Questionnement) ou Tech (Sécurité) : la moitié des réussites -> +1 DR pour obtenir un soutien populaire immédiat ; toutes les réussites -> le MJ fournit des indices sur la présence xenos (Avantage aux tests concernés) (IPG p. 128).', source: 'IPG p. 128' }),
  Object.freeze({ id: 'punish-dissent', nom: 'Punir la dissidence', type: 'groupe', competence: 'Présence (Interrogatoire)', carac: 'Soc', difficulte: 'intermediaire', prerequisOrdo: 'ordo-hereticus', resume: 'Test de groupe Intermédiaire (+0) de Présence (Interrogatoire) ou Présence (Intimidation) : +1 DR par participant ayant réussi, uniquement sur les tests de Présence réussis avant le prochain inter-mission ; les participants connus subissent un Désavantage durable aux tests de Rapport (Charme) avec les opprimés (IPG p. 128).', source: 'IPG p. 128' }),
  Object.freeze({ id: 'pool-knowledge', nom: 'Mettre en commun les connaissances', type: 'groupe', competence: 'Rapport (Questionnement)', carac: 'Soc', difficulte: 'difficile', prerequisPatronInquisition: true, resume: 'Chaque personnage teste Rapport (Questionnement) Difficile (-10) : pour chaque réussite, le groupe peut relancer deux tests à la prochaine mission grâce aux informations reçues (IPG p. 128).', source: 'IPG p. 128' }),
  // Efforts individuels Inquisition, IPG p. 129-132 (sans XP, décision MJ)
  Object.freeze({ id: 'condemn-nemesis', nom: 'Condamner un némésis', type: 'individuelle', competence: null, carac: null, difficulte: null, resume: 'Choisir un ennemi individuel précis : s\'il est rencontré avant le prochain inter-mission, +2 Supériorité immédiate, sinon +1 Supériorité plus tard ; cesse si l\'ennemi s\'adapte ou si l\'équipement spécialisé n\'est plus disponible (IPG p. 129).', source: 'IPG p. 129' }),
  Object.freeze({ id: 'cultivate-network', nom: 'Cultiver un réseau', type: 'individuelle', competence: 'Rapport (Questionnement)', carac: 'Soc', difficulte: 'intermediaire', resume: 'Test de Rapport (Questionnement) Intermédiaire (+0) : réussite -> +1 Influence avec une faction au choix (ou Influence 1 avec une nouvelle faction) à la prochaine mission ; échec à -3 DR ou plus -> les informateurs sont capturés, -1 Influence ou atteinte à la Subtilité (IPG p. 129).', source: 'IPG p. 129' }),
  Object.freeze({ id: 'erase-truth', nom: 'Effacer la vérité', type: 'individuelle', competence: 'Présence (Intimidation)', carac: 'Soc', difficulte: 'intermediaire', resume: 'Test Intermédiaire (+0) de couverture des traces (Présence (Intimidation), Discrétion (Furtivité) ou Tech (Sécurité) typiquement) : réussite -> Avantage aux tests pour nier toute implication et +1 DR pour faire accepter le faux récit (IPG p. 130).', source: 'IPG p. 130' }),
  Object.freeze({ id: 'familiar-training', nom: 'Entraînement du familier', type: 'individuelle', competence: 'Tech (Augmétiques)', carac: 'Int', difficulte: 'intermediaire', sansXP: true, resume: 'Au moins une fois toutes les deux missions, et une seule activité couvre tous les familiers du personnage à la fois : changer un Instinct de Combat ou de Préservation d\'un familier se fait sans test (le test Intermédiaire (+0) de Tech (Augmétiques) pour un Construct ou de Rapport (Animaux) pour une Bête ne sert qu\'au gain d\'XP du familier, hors outil) ; négligence -> -10 aux tests du familier. Aucun XP (décision MJ), IPG p. 130.', source: 'IPG p. 130' }),
  Object.freeze({ id: 'fortify-sanctity', nom: 'Fortifier la sainteté', type: 'individuelle', competence: null, carac: null, difficulte: null, resume: 'Réduire ses Blessures max jusqu\'au bonus d\'Endurance (BE) pour la prochaine mission : chaque point perdu permet de tenter d\'annuler une Exposition à la Corruption (test de Discipline (Sang-froid) ou Endurance (Douleur), Intermédiaire/Difficile/Très ardu selon l\'exposition) (IPG p. 130).', source: 'IPG p. 130' }),
  Object.freeze({ id: 'litanies-of-recollection', nom: 'Litanies de récollection', type: 'individuelle', competence: 'Logique (Investigation)', carac: 'Int', difficulte: 'ardu', resume: 'Test de Logique (Investigation) Ardu (-20) (ou autre compétence pertinente) : chaque DR positif -> le MJ confirme un lien entre deux indices, un indice manqué ou un nouvel indice (IPG p. 131).', source: 'IPG p. 131' }),
  Object.freeze({ id: 'mental-sanitisation', nom: 'Sanitation mentale', type: 'individuelle', competence: 'Discipline (Sang-froid)', carac: 'FM', difficulte: 'intermediaire', resume: 'Retirer 1 point de Corruption, puis test Intermédiaire (+0) de Endurance (Douleur) ou Discipline (Sang-froid) : réussite -> 1 point de Corruption supplémentaire retiré ; -2 Blessures max à la prochaine mission (IPG p. 131).', source: 'IPG p. 131' }),
  Object.freeze({ id: 'petition-for-guidance', nom: 'Pétition pour obtenir conseil', type: 'individuelle', competence: 'Rapport (Questionnement)', carac: 'Soc', difficulte: 'intermediaire', prerequisInfluence: Object.freeze({ factionId: 'inquisition', min: 2 }), resume: 'Prérequis : Influence >= 2 avec l\'Inquisition. Test de Rapport (Questionnement) Intermédiaire (+0) pour obtenir une audience d\'Inquisiteur (Ardu (-20) pour un autre membre gradé) : réussite -> jusqu\'à Influence-avec-l\'Inquisition questions posées au supérieur (IPG p. 131).', source: 'IPG p. 131' }),
  Object.freeze({ id: 'rejuvenat-treatment', nom: 'Traitement de rejuvenat', type: 'individuelle', competence: null, carac: null, difficulte: null, cout: '5 000 solaires (gratuit si Influence >= 3 avec l\'Inquisition ou une faction pertinente)', resume: 'Programme pharmaceutique : +2 Blessures max à la prochaine mission et +1d100 ans d\'espérance de vie (affichage seul, IPG p. 131).', source: 'IPG p. 131' }),
  Object.freeze({ id: 'secure-information-network', nom: 'Sécuriser le réseau d\'information', type: 'individuelle', competence: 'Rapport (Questionnement)', carac: 'Soc', difficulte: 'intermediaire', resume: 'Jusqu\'à 3 contacts d\'une même faction : test Intermédiaire (+0) de Rapport (Questionnement), Présence (Intimidation), Discrétion (Furtivité) ou Tech (Sécurité) ; tous les -2 DR -> -1 Influence avec l\'un de ces contacts ; réussite -> révélation de l\'Influence la plus haute de chaque contact, +1 par DR au-delà du premier (IPG p. 132).', source: 'IPG p. 132' }),
  // Efforts long terme Inquisition, IPG p. 132-138 (sans XP, décision MJ)
  Object.freeze({ id: 'craft-anointed-weapon', nom: 'Fabriquer une arme bénie', type: 'long-terme', competence: 'Tech (Ingénierie)', carac: 'Int', difficulte: 'intermediaire', prerequisOrdo: Object.freeze(['ordo-hereticus', 'ordo-malleus']), resume: 'Règles de Fabrication (Core p. 232) avec Corruption <= bonus de Force Mentale (BFM) : test final Intermédiaire (+0) pour bénir complètement l\'arme (compétence au choix du MJ) ; réussite -> effet d\'arme bénie (table d100 IPG p. 133), réussite impressionnante (+3 DR) -> effet au choix ; échec -> arme sans effet (IPG p. 133).', source: 'IPG p. 133' }),
  Object.freeze({ id: 'craft-daemonblade', nom: 'Fabriquer une lame démoniaque', type: 'long-terme', competence: 'Tech (Ingénierie)', carac: 'Int', difficulte: 'tres-ardu', prerequisOrdo: 'ordo-malleus', resume: 'Fabrication Très ardu (-30), au moins 10 DR, Lore (Interdit) utilisable ; chaque participant gagne 2 Corruption à l\'achèvement ; plus de 3 échecs -> un défaut de lame démoniaque (table d100 IPG p. 134) (IPG p. 134).', source: 'IPG p. 134' }),
  Object.freeze({ id: 'infiltrate-a-cult', nom: 'Infiltrer un culte', type: 'long-terme', competence: 'Rapport (Tromperie)', carac: 'Soc', difficulte: 'ardu', resume: 'Test Ardu (-20) d\'une compétence pertinente (Intuition (Humains), Présence (Commandement), Rapport (Tromperie)) à chaque inter-mission (un infiltrateur qui échoue gagne +1 Corruption) ; chaque réussite fait progresser un stade (acceptation par les membres de base/Intermédiaires/dirigeants, +1 Supériorité cumulé contre le culte) ; si tous échouent, un stade est perdu avec la dernière récompense, et chaque infiltrateur doit en plus réussir un test Intermédiaire (+0) de Rapport (Tromperie) sinon il est découvert et éjecté du culte (IPG p. 134-135).', source: 'IPG p. 134-135' }),
  Object.freeze({ id: 'learn-a-true-name', nom: 'Apprendre un vrai nom', type: 'long-terme', competence: 'Discipline (Psychique)', carac: 'FM', difficulte: 'ardu', prerequisOrdo: 'ordo-malleus', resume: 'Test Ardu (-20) (difficulté selon le tier du démon : Intermédiaire/Difficile/Ardu) : chaque réussite fait progresser un stade (immunisé à la Peur, +1 DR puis Avantage aux tests opposés, enfin Vrai Nom complet +3 DR pour lier/bannir/combattre) ; chaque test échoué -> +1 Corruption (IPG p. 135).', source: 'IPG p. 135' }),
  Object.freeze({ id: 'prepare-a-ritual-of-binding', nom: 'Préparer un rituel de sceau', type: 'long-terme', competence: 'Linguistique (Haut Gothique)', carac: 'Int', difficulte: 'intermediaire', prerequisOrdo: 'ordo-malleus', resume: 'Test Intermédiaire (+0) d\'une compétence choisie à chaque inter-mission, 20 DR cumulés requis ; paliers à 5/10/15/20 DR (Avantage à Discipline (Sang-froid), Avantage aux tests opposés contre les démons avec le réceptacle, zone sanctifiée, rituel lançable en mission) (IPG p. 136).', source: 'IPG p. 136' }),
  Object.freeze({ id: 'reinforce-anti-xenos-propaganda', nom: 'Renforcer la propagande anti-xenos', type: 'long-terme', competence: 'Présence (Intimidation)', carac: 'Soc', difficulte: 'intermediaire', prerequisOrdo: 'ordo-xenos', resume: 'Test Intermédiaire (+0) d\'une compétence choisie (ex. Présence (Intimidation), Linguistique (Gothique)) à chaque inter-mission ; stades : +5 Force Mentale (FM) des locaux contre les xenos, +1 DR puis +2 DR aux tests de renseignement sur les xenos, et Talent Haine (Xenos) pour les habitants (IPG p. 136-137).', source: 'IPG p. 136-137' }),
  Object.freeze({ id: 'research-cultist-network-ciphers', nom: 'Étudier les chiffres d\'un réseau culte', type: 'long-terme', competence: 'Linguistique (Chiffre)', carac: 'Int', difficulte: 'intermediaire', prerequisOrdo: 'ordo-hereticus', resume: 'Test Intermédiaire (+0) de Linguistique (Chiffre) (ou compétence approuvée par le MJ) à chaque inter-mission ; stades 1-4 : marqueurs d\'identité, cellule d\'origine, expéditeur, lexique complet (+2 DR pour s\'immiscer dans le réseau du culte) (IPG p. 137).', source: 'IPG p. 137' }),
  Object.freeze({ id: 'xenos-diplomacy', nom: 'Diplomatie xenos', type: 'long-terme', competence: 'Lore (Interdit)', carac: 'Int', difficulte: 'ardu', prerequisOrdo: 'ordo-xenos', resume: 'Test Ardu (-20) d\'une compétence pertinente (Lore (Interdit), Intuition (Groupe)) : chaque réussite fait progresser un stade de +1 Influence avec la faction xenos visée, trois fois au total, la dernière avec aide possible des PNJ xenos (IPG p. 138).', source: 'IPG p. 138' })
]);

/** Recherche une activité par id ; lève un RangeError si inconnue. */
export function consulterActivite(activiteId) {
  const a = ACTIVITES_ENTRE_MISSIONS.find(a => a.id === activiteId);
  if (!a) throw new RangeError(`Activité inconnue : ${activiteId}`);
  return a;
}

// ---------------------------------------------------------------------------
// Table des résultats de l'audit indépendant (MRG p. 114, 5 paliers de DR)
// ---------------------------------------------------------------------------

/**
 * Table des résultats de l'audit indépendant (MRG p. 114) : paliers de DR du test de
 * Logique (Évaluation ou Investigation) Intermédiaire (+0). `drMin`/`drMax` null = sans borne.
 * Tout audit réussi (1+ DR) rapporte une récompense au choix (réponse véridique, données collationnées, plan du site ou indulgence du Patron) ;
 * « Résultats exceptionnels » (5+ DR) en rapporte deux (MRG p. 114).
 */
export const TABLE_AUDIT_INDEPENDANT = Object.freeze([
  Object.freeze({ drMin: null, drMax: -1, id: 'ligne-franchie', nom: 'Ligne franchie', resume: 'Audit échoué : une autorité du site barre l\'accès aux archives et registres clés ; des agents du site peuvent être envoyés enquêter ou gêner le groupe plus tard.', page: 114 }),
  Object.freeze({ drMin: 0, drMax: 0, id: 'audit-incomplet', nom: 'Audit incomplet', resume: 'Audit échoué : les interlocuteurs se montrent peu coopératifs et heureux de voir partir le groupe ; regagner l\'accès au site sera plus difficile à l\'avenir.', page: 114 }),
  Object.freeze({ drMin: 1, drMax: 2, id: 'impropriete-mysterieuse', nom: 'Impropriété mystérieuse', resume: 'Audit réussi : le groupe a offensé quelqu\'un sans le savoir (-2 Influence personnelle avec la faction concernée jusqu\'à la fin de la prochaine mission), plus une récompense au choix (réponse véridique, données collationnées, plan du site ou indulgence du Patron).', page: 114 }),
  Object.freeze({ drMin: 3, drMax: 4, id: 'resultats-positifs', nom: 'Résultats positifs', resume: 'Audit réussi : la faction accueille plus volontiers le personnage à l\'avenir, plus une récompense au choix (réponse véridique, données collationnées, plan du site ou indulgence du Patron).', page: 114 }),
  Object.freeze({ drMin: 5, drMax: null, id: 'resultats-exceptionnels', nom: 'Résultats exceptionnels', resume: 'Audit réussi comme « Résultats positifs », plus deux récompenses au choix (réponse véridique, données collationnées, plan du site ou indulgence du Patron).', page: 114 })
]);

/** Récompenses au choix d'un audit réussi (MRG p. 114) : une seule, deux sur « Résultats exceptionnels » (5+ DR). */
export const RECOMPENSES_AUDIT_INDEPENDANT = Object.freeze([
  Object.freeze({ id: 'reponse-veridique', nom: 'Réponse véridique', resume: 'Une réponse véridique du MJ à une question précise intéressant la cible de l\'audit.', page: 114 }),
  Object.freeze({ id: 'donnees-collationnees', nom: 'Données collationnées', resume: 'Un ensemble parfaitement collationné d\'informations et de données exploitables plus tard.', page: 114 }),
  Object.freeze({ id: 'plan-du-site', nom: 'Plan du site', resume: 'Une vue d\'ensemble du site audité et de son personnel : +1 Supériorité à la prochaine mission s\'y déroulant.', page: 114 }),
  Object.freeze({ id: 'indulgence-patron', nom: 'Indulgence du Patron', resume: 'Apaiser la colère d\'un Patron très bureaucratique.', page: 114 })
]);

/** Consulte un palier de la table d'audit indépendant pour un total de DR ; RangeError si hors table. */
export function consulterAuditIndependant(dr) {
  const d = Math.trunc(Number(dr));
  if (!Number.isFinite(d)) throw new RangeError(`DR d'audit invalide : ${dr}`);
  const trouve = TABLE_AUDIT_INDEPENDANT.find(e => (e.drMin === null || d >= e.drMin) && (e.drMax === null || d <= e.drMax));
  if (!trouve) throw new RangeError(`Aucun palier d'audit pour ${d} DR (MRG p. 114)`);
  return trouve;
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
  for (const [f, d] of deltasInfluenceEntree(entree, factionPatron, choix)) {
    etat.influencePatron[f] = clampInfluence((etat.influencePatron[f] ?? 0) + d);
  }
}

/** Ajustements d'Influence d'un Boon/Liability, en paires `[factionId, delta]` (règles de `appliquerDeltaInfluence`). */
function deltasInfluenceEntree(entree, factionPatron, choix = {}) {
  if (entree.deltas) return Object.entries(entree.deltas);
  if (entree.siFactionPatron) {
    const regle = entree.siFactionPatron[factionPatron];
    if (!regle) return [];
    const cibles = Object.keys(regle);
    const choisie = choix[entree.id] && cibles.includes(choix[entree.id]) ? choix[entree.id] : cibles[0];
    return [[choisie, regle[choisie]]];
  }
  if (entree.influenceDelta == null) return [];
  const factions = Array.isArray(entree.faction) ? (entree.choixMJ ? [] : entree.faction) : (entree.faction ? [entree.faction] : []);
  return factions.map(f => [f, entree.influenceDelta]);
}

/**
 * Le Patron gagne en jeu un Boon et/ou une Liability (Crise de foi, IPG p. 35 ; résultat d'une table d10,
 * MRG p. 124, IPG p. 26-28) : ajout à la fiche, puis ajustement d'Influence de l'entrée comme à la création
 * du Patron (Core p. 29-41), journalisé par `ajusterInfluencePatron`. Une entrée déjà sur la fiche n'est ni
 * rajoutée ni rejouée. Sans journal propre : l'appelant écrit le sien.
 */
function gagnerBoonLiability(etat, { boon = null, liability = null, choix = {} } = {}, motif) {
  for (const [cle, id, catalogue] of [['boons', boon, BOONS_PATRON], ['liabilities', liability, LIABILITIES_PATRON]]) {
    if (!id) continue;
    const liste = etat.patron[cle] ?? [];
    if (liste.includes(String(id))) continue;
    etat = { ...etat, patron: { ...etat.patron, [cle]: [...liste, String(id)] } };
    const entree = catalogue.find(x => x.id === String(id));
    if (!entree) continue;
    for (const [f, d] of deltasInfluenceEntree(entree, etat.patron.faction, choix)) etat = ajusterInfluencePatron(etat, f, d, motif);
  }
  if (etat.subtilite?.actif === true && patronABoun(etat, 'beacon-of-judgement')) {
    etat = ajusterSubtilite(etat, 0, 'plafond-phare-de-jugement'); // p. 33, même plafond qu'à la création
  }
  return etat;
}

/**
 * Donne au Patron un Boon et/ou une Liability tirés sur une table d10 (Decantus, MRG p. 124 ; tables d'Ordo,
 * IPG p. 26-28) : entrées du catalogue seulement, ajustement d'Influence appliqué (Core p. 29-41), une ligne
 * de journal `patron-gain`. Renvoie un nouvel état.
 */
export function donnerAuPatron(campagne, { boon = null, liability = null, choix = {} } = {}) {
  if (!campagne.patron) throw new RangeError('Aucun Patron défini : créez-le d’abord (Core p. 17).');
  if (!boon && !liability) throw new RangeError('Aucun Avantage ni Handicap à donner au Patron.');
  if (boon) consulterBoon(String(boon));
  if (liability) consulterLiability(String(liability));
  const etat = gagnerBoonLiability(clone(campagne), { boon, liability, choix }, 'gain-patron');
  return { ...etat, journal: [...(etat.journal ?? []), { type: 'patron-gain', nouveauBoon: boon ?? null, nouvelleLiability: liability ?? null }] };
}

function normaliserPatron(donnees) {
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
  // Champs facultatifs Inquisition (IPG p. 25-31) : conservés uniquement s'ils sont fournis.
  if (donnees.ordo !== undefined && donnees.ordo !== null && String(donnees.ordo) !== '') {
    patron.ordo = String(donnees.ordo);
    consulterOrdo(patron.ordo); // lève un RangeError si l'Ordo est inconnu (IPG p. 26-28)
  }
  if (donnees.philosophie !== undefined && donnees.philosophie !== null && String(donnees.philosophie) !== '') {
    patron.philosophie = String(donnees.philosophie);
    const philo = PHILOSOPHIES_INQUISITION_COMPLETES.find(p => p.id === patron.philosophie);
    if (philo) patron.axe = philo.axe; // axe puritain/radical déduit de la Philosophie (IPG p. 29 ; IGG p. 15-29)
    else consulterPhilosophieInquisition(patron.philosophie); // lève un RangeError si inconnue
  }
  if (donnees.axe !== undefined && donnees.axe !== null && String(donnees.axe) !== '') {
    patron.axe = String(donnees.axe); // axe puritain/radical explicite (IPG p. 29)
  }
  return patron;
}

/**
 * Édition de la fiche en cours. Seuls les champs retouchés sont remplacés.
 * Les ajustements d’Influence à la création ne sont pas rejoués.
 */
export function modifierPatron(campagne, changements) {
  const ancien = campagne.patron;
  if (!ancien) throw new RangeError('Aucun Patron à modifier.');
  const champs = Object.keys(changements);
  if (!champs.length) return campagne;
  const donnees = { ...ancien, ...changements };
  if (Object.hasOwn(changements, 'philosophie')) delete donnees.axe;
  const normalise = normaliserPatron(donnees);
  const patron = { ...ancien };
  if (Object.hasOwn(changements, 'philosophie')) champs.push('axe');
  for (const champ of champs) {
    if (Object.hasOwn(normalise, champ)) patron[champ] = normalise[champ];
    else if (['ordo', 'philosophie', 'axe'].includes(champ)) delete patron[champ];
  }
  let etat = { ...campagne, patron };
  if (etat.subtilite?.actif && etat.subtilite.note > 7 && patronABoun(etat, 'beacon-of-judgement')) {
    etat = ajusterSubtilite(etat, 0, 'plafond-phare-de-jugement');
  }
  return { ...etat, journal: [...(etat.journal ?? []), { type: 'patron-modifie', nom: patron.nom, faction: patron.faction }] };
}

/**
 * Définit le Patron de la campagne et normalise
 * `{ nom, faction, devoir, motivation, comportement, solde, boons, liabilities, notes, source, choix? }`.
 * Initialise l'Influence du Patron à +2 avec sa propre faction (Core p. 42), puis applique
 * les ajustements d'Influence des Boons/Liabilities (et du Boon de devoir si `devoir` est une
 * sous-option Mechanicus connue) via `appliquerDeltaInfluence` ; `donnees.choix` =
 * `{ boonId: factionId }` résout les cibles au choix des règles conditionnelles (Core p. 32).
 * Champs facultatifs Inquisition (IPG p. 25-31) conservés si fournis : `ordo` (id d'un
 * Ordo Majoris, IPG p. 26-28) et `philosophie` (id d'une Philosophie, IPG p. 29-31) ; `axe`
 * (puritain/radical) est déduit de la Philosophie quand elle est connue.
 * Renvoie un nouvel état de campagne.
 */
export function definirPatron(campagne, donnees = {}) {
  const patron = normaliserPatron(donnees);
  const { nom, faction } = patron;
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
  // p. 33 : si le Patron obtient le Boon « Phare de jugement » alors que la Subtilité est
  // déjà active, la note est plafonnée à 7 (jamais Discrète).
  if (etat.subtilite?.actif === true && patronABoun(etat, 'beacon-of-judgement')) {
    etat = ajusterSubtilite(etat, 0, 'plafond-phare-de-jugement');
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
  // Rouages dans les rouages (IPG p. 36) : `options.factionRedirigee` redirige le delta
  // de l'Influence du Patron vers une autre faction (l'Influence personnelle n'est pas touchée).
  const cle = options?.factionRedirigee ? String(options.factionRedirigee) : factionId;
  if (options?.factionRedirigee) consulterFaction(cle);
  const avant = cible[cle] ?? 0;
  const apres = clampInfluence(avant + applique); // bornes -5..+5, Core p. 192
  const journal = [...(campagne.journal ?? []), { type, factionId, ...(options?.factionRedirigee ? { factionRedirigee: cle } : {}), delta: brut, applique, avant, apres, motif: String(motif ?? '') }];
  return { apres, cle, journal };
}

/**
 * Ajuste l'Influence du Patron avec une faction (bornée -5..+5, Core p. 192), consignée
 * dans le journal. `options.limiteMission` (Core p. 195) : plafonne une hausse à +1.
 * `options.factionRedirigee` (Rouages dans les rouages, IPG p. 36) : le delta s'applique
 * à cette autre faction au lieu de `factionId` (l'Influence personnelle n'est pas touchée).
 * Renvoie un nouvel état de campagne.
 */
export function ajusterInfluencePatron(campagne, factionId, delta, motif, options = {}) {
  const { apres, cle, journal } = ajuster(campagne, campagne.influencePatron ?? {}, factionId, delta, motif, options, 'influence-patron');
  return { ...clone(campagne), influencePatron: { ...(campagne.influencePatron ?? {}), [cle]: apres }, journal };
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
  // La redirection de faction (IPG p. 36) ne s'applique pas à l'Influence personnelle.
  const optionsPersonnelles = { ...(options ?? {}) };
  delete optionsPersonnelles.factionRedirigee;
  const { apres, journal } = ajuster(campagne, courant, factionId, delta, motif, optionsPersonnelles, 'influence-personnelle');
  // L'entrée de journal porte le personnage concerné (résolu en nom au rendu, ui-campagne.js).
  const entree = { ...(journal.at(-1) ?? {}), persoId: perso };
  return {
    ...clone(campagne),
    influencePersonnelle: { ...(campagne.influencePersonnelle ?? {}), [perso]: { ...courant, [factionId]: apres } },
    journal: [...journal.slice(0, -1), entree]
  };
}

/**
 * Modificateur de DR d'un test social (Core p. 42, 192) : chaque point d'Influence
 * applicable vaut +1 DR. `utiliserPatron` -> Influence du Patron avec la faction (Core p. 42,
 * 193) ; sinon Influence personnelle de `persoId` avec la faction. `contactId` optionnel :
 * l'Influence du Contact s'ajoute à celle de la faction (Core p. 193). `temporaire` :
 * Influence temporaire (Core p. 195), ex. pot-de-vin, jusqu'au prochain test social échoué
 * avec ce contact. `autoriteIllimitee` (Autorité illimitée, IPG p. 25) : utilise l'Influence
 * du Patron avec l'Inquisition au lieu de la faction cible, doublée si le Patron a le Boon
 * « Phare de jugement » (IPG p. 33). Si la Subtilité est active et au niveau Exposé
 * (IPG p. 117, 122), +1 DR supplémentaire sur toute Influence du Patron utilisée.
 * Retourne le modificateur (-5..+5 + temporaire).
 */
export function bonusDRInfluence(campagne, { persoId, factionId, utiliserPatron = false, temporaire = 0, contactId = null, autoriteIllimitee = false } = {}) {
  consulterFaction(factionId);
  let base;
  let doublement = 0;
  if (autoriteIllimitee) {
    // Autorité illimitée (IPG p. 25) : Influence du Patron avec l'Inquisition.
    base = campagne.influencePatron?.['inquisition'] ?? 0;
    // Phare de jugement (IPG p. 33) : cette Influence est doublée dans les tests sociaux.
    // Le doublement est un bonus au test, pas une note d'Influence : ni lui ni son total ne sont bornés à 5 (choix du MJ du 26/12/2026).
    if ((campagne.patron?.boons ?? []).includes('beacon-of-judgement')) doublement = clampInfluence(base);
  } else {
    base = utiliserPatron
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
  }
  // Subtilité active et Exposé (IPG p. 117, 122) : +1 DR sur les tests utilisant l'Influence du Patron.
  // Le +1 DR s'ajoute après le clamp de l'Influence (-5..+5, Core p. 192) : c'est un bonus au test,
  // pas une valeur d'Influence (il n'est donc pas écrêté à +5).
  let bonusExpose = 0;
  if ((utiliserPatron || autoriteIllimitee) && campagne.subtilite?.actif === true) {
    const niveau = consulterNiveauSubtilite(campagne.subtilite.note ?? 10);
    if (niveau.id === 'expose') bonusExpose = 1;
  }
  return clampInfluence(base) + doublement + bonusExpose + (Math.trunc(Number(temporaire) || 0));
}

// ---------------------------------------------------------------------------
// Contacts (Core p. 193-194 ; contacts machariens MJ p. 168-177)
// ---------------------------------------------------------------------------

/**
 * Ajoute un Contact (Core p. 193 ; IGG p. 123-124) : `{ id, nom, factionId, persoId, influence, role, source, secret?, verrouilleChantage? }`,
 * `influence` bornée -5..+5 et à +1 par défaut. `factionId: null` = Contact hors faction
 * (IGG p. 123 : « outside known Factions ») ; une faction chaîne inconnue lève toujours un
 * RangeError. Un `factionId` absent (`undefined`) est lu comme `null` (règle du projet :
 * un champ facultatif absent se lit comme vide). `secret` et `verrouilleChantage` sont
 * facultatifs et lus comme `false` si absents (IGG p. 124 : le chantage peut verrouiller
 * l'Influence au lieu de la dégrader).
 * Renvoie un nouvel état de campagne.
 */
export function ajouterContact(campagne, { nom, factionId, persoId, influence = 1, role = '', source = '', secret = false, verrouilleChantage = false } = {}) {
  const n = String(nom ?? '').trim();
  if (!n) throw new RangeError('Le Contact exige un nom.');
  let faction = null;
  if (factionId !== null && factionId !== undefined) {
    faction = String(factionId);
    consulterFaction(faction); // lève un RangeError si la faction est inconnue
  }
  const perso = String(persoId ?? '').trim();
  if (!perso) throw new RangeError('persoId requis pour un Contact.');
  const id = `contact-${(campagne.contacts ?? []).length + 1}`;
  const contact = { id, nom: n, factionId: faction, persoId: perso, influence: clampInfluence(influence), role: String(role ?? ''), source: String(source ?? ''), secret: Boolean(secret), verrouilleChantage: Boolean(verrouilleChantage) };
  return {
    ...clone(campagne),
    contacts: [...(campagne.contacts ?? []), contact],
    journal: [...(campagne.journal ?? []), { type: 'contact', contact: clone(contact) }]
  };
}

/**
 * Ajuste l'Influence d'un Contact (bornée -5..+5, Core p. 192-193), consigné dans le
 * journal. `options.forcer` contourne le verrouillage par chantage. Renvoie un nouvel
 * état de campagne.
 * IGG p. 124 : quand le Contact a été forcé par le chantage (`verrouilleChantage: true`),
 * son Influence est verrouillée à sa valeur actuelle au lieu de se dégrader — jusqu'à ce
 * que le Contact se libère (`forcer: true`).
 */
export function modifierInfluenceContact(campagne, contactId, delta, motif = '', options = {}) {
  const brut = Math.trunc(Number(delta) || 0);
  const forcer = options?.forcer === true;
  const original = (campagne.contacts ?? []).find(c => c.id === contactId);
  if (!original) throw new RangeError(`Contact inconnu : ${contactId}`);
  const verrouille = original.verrouilleChantage === true && brut < 0 && !forcer;
  const applique = verrouille ? 0 : brut;
  const contacts = (campagne.contacts ?? []).map(c => {
    if (c.id !== contactId) return c;
    return { ...c, influence: clampInfluence((c.influence ?? 0) + applique) };
  });
  const avant = original.influence ?? 0;
  const apres = contacts.find(c => c.id === contactId).influence;
  return {
    ...clone(campagne),
    contacts,
    journal: [...(campagne.journal ?? []), { type: 'contact-influence', contactId, delta: brut, applique, avant, apres, ...(verrouille ? { bloque: true } : {}), motif: String(motif ?? '') }]
  };
}

/**
 * Dégrade l'Influence d'un Contact laissé inactif (IGG p. 123 : un Contact négligé trop
 * longtemps devient complaisant ou détaché, sa loyauté se dégrade) : -1 d'Influence,
 * bornée -5..+5, consigné dans le journal. Un Contact dont l'Influence est verrouillée par
 * le chantage (`verrouilleChantage: true`, IGG p. 124) ne se dégrade pas. Renvoie un
 * nouvel état de campagne.
 * Note : le livre dit seulement que la loyauté se dégrade (IGG p. 123) ; le pas fixe
 * de -1 est un choix de l'outil, consigné dans le champ `note` de l'entrée de journal.
 */
export function degraderContactInactif(campagne, contactId, motif = 'contact-inactif') {
  const original = (campagne.contacts ?? []).find(c => c.id === contactId);
  if (!original) throw new RangeError(`Contact inconnu : ${contactId}`);
  const verrouille = original.verrouilleChantage === true;
  const brut = -1;
  const applique = verrouille ? 0 : brut;
  const contacts = (campagne.contacts ?? []).map(c => c.id === contactId ? { ...c, influence: clampInfluence((c.influence ?? 0) + applique) } : c);
  const avant = original.influence ?? 0;
  const apres = contacts.find(c => c.id === contactId).influence;
  return {
    ...clone(campagne),
    contacts,
    journal: [...(campagne.journal ?? []), { type: 'contact-inactif', contactId, delta: brut, applique, avant, apres, ...(verrouille ? { bloque: true } : {}), motif: String(motif ?? ''), note: 'IGG p. 123 dit seulement que la loyauté se dégrade ; le pas de -1 est un choix de l\'outil.' }]
  };
}

/**
 * Influence effective d'un Contact (IGG p. 123) : Influence personnelle du Contact +
 * Influence de sa faction si elle est présente (Influence personnelle du personnage propriétaire),
 * le tout borné -5..+5 (Core p. 192).
 * Note IGG p. 123 : l'Influence du Patron sert de niveau initial (baseline) d'un nouveau
 * Contact d'une faction existante, pas à l'Influence effective ; l'option `utiliserPatron`
 * ne fait que relire ce niveau côté Patron. Ex. +2 avec le Contact et -1 avec la faction ->
 * +1 effectif. Un Contact hors faction (`factionId: null`) n'a que son Influence personnelle.
 * Lève un RangeError si le Contact est inconnu. Renvoie
 * `{ contactId, influenceContact, factionId, influenceFaction, effective }`.
 */
export function influenceEffectiveContact(campagne, contactId, { utiliserPatron = false } = {}) {
  const contact = (campagne.contacts ?? []).find(c => c.id === contactId);
  if (!contact) throw new RangeError(`Contact inconnu : ${contactId}`);
  const influenceContact = Math.trunc(Number(contact.influence ?? 0));
  let influenceFaction = 0;
  if (contact.factionId) {
    consulterFaction(contact.factionId);
    influenceFaction = utiliserPatron
      ? Math.trunc(Number((campagne.influencePatron ?? {})[contact.factionId] ?? 0))
      : Math.trunc(Number(((campagne.influencePersonnelle ?? {})[contact.persoId] ?? {})[contact.factionId] ?? 0));
  }
  return {
    contactId,
    influenceContact,
    factionId: contact.factionId ?? null,
    influenceFaction,
    effective: clampInfluence(influenceContact + influenceFaction) // bornée -5..+5, Core p. 192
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
  const brut = valeurCompetence(c, competence);
  if (brut !== undefined && brut !== null && Number.isFinite(Number(brut))) return Number(brut);
  const m = String(competence).match(/^(.+)\s*\((.+)\)$/);
  if (m) {
    const parent = c[m[1].trim()];
    if (parent !== undefined && parent !== null && Number.isFinite(Number(parent))) return Number(parent);
  }
  return Number(participant?.carac?.[caracRepli]) || 0;
}

/** Activités dont le résultat change une Influence : la faction (et les contacts) se choisissent avant le jet. */
function exigerChoixActivite(activiteId, { persoId, factionId, contactIds, campagne }) {
  if (['garner-reputation', 'cultivate-network', 'independent-audit'].includes(activiteId)) {
    if (!persoId) throw new RangeError('Choisissez le participant : le résultat change son Influence.');
    if (!factionId) throw new RangeError('Choisissez la faction : le résultat change l’Influence du personnage avec elle.');
    consulterFaction(factionId);
  }
  if (activiteId === 'secure-information-network') {
    const choisis = (campagne.contacts ?? []).filter(c => (contactIds ?? []).includes(c.id));
    if (choisis.length < 1 || choisis.length > 3 || new Set(choisis.map(c => c.factionId)).size > 1) {
      throw new RangeError('Choisissez un à trois contacts d’une même faction (IPG p. 132).');
    }
  }
}

/**
 * Prérequis non rempli d'une activité (Influence, Ordo ou Patron de l'Inquisition), en français, sinon null.
 * Simple avertissement au journal : le MJ garde le dernier mot (Core p. 230).
 */
export function prerequisManquant(campagne, activite, persoId = null) {
  const besoin = activite?.prerequisInfluence;
  if (besoin) {
    const perso = campagne.influencePersonnelle?.[persoId]?.[besoin.factionId] ?? 0;
    // MRG p. 114 : « Personal or Patron Influence » ; IPG p. 131 : l'Influence du personnage
    const valeur = activite.id === 'independent-audit' ? Math.max(perso, campagne.influencePatron?.[besoin.factionId] ?? 0) : perso;
    if (valeur < besoin.min) return `Influence d’au moins +${besoin.min} avec ${consulterFaction(besoin.factionId).nom}`;
  }
  const ordos = [activite?.prerequisOrdo ?? []].flat();
  if (ordos.length && !ordos.includes(campagne.patron?.ordo)) return `présence de l’${ordos.map(o => consulterOrdo(o).nom).join(' ou de l’')}`;
  if (activite?.prerequisPatronInquisition && campagne.patron?.faction !== 'inquisition') return 'Patron de l’Inquisition';
  return null;
}

/** +delta d'Influence personnelle « jusqu'à la fin de la prochaine mission » : gardé dans `influenceMission`, rendu par `finirInfluenceDeMission`. */
function influenceJusquaFinDeMission(campagne, persoId, factionId, delta, motif) {
  const avant = campagne.influencePersonnelle?.[persoId]?.[factionId] ?? 0;
  const etat = ajusterInfluencePersonnelle(campagne, persoId, factionId, delta, motif);
  const applique = etat.influencePersonnelle[persoId][factionId] - avant; // les bornes -5..+5 (p. 192) peuvent l'écourter
  return applique ? { ...etat, influenceMission: [...(campagne.influenceMission ?? []), { persoId, factionId, delta: applique }] } : etat;
}

/** Fin de mission : retire les Influences qui ne duraient que jusque-là (Core p. 234, MRG p. 114). */
export function finirInfluenceDeMission(campagne) {
  let etat = campagne;
  for (const { persoId, factionId, delta } of campagne.influenceMission ?? []) {
    etat = ajusterInfluencePersonnelle(etat, persoId, factionId, -delta, 'fin-de-mission');
  }
  if (etat === campagne) return campagne;
  const { influenceMission: _finie, ...reste } = etat;
  return reste;
}

/** Influences que le livre chiffre pour une activité (choix du MJ du 26/12/2026 : l'outil les applique). */
function effetsInfluenceActivite(campagne, { activiteId, persoId, factionId, contactIds, resultat }) {
  if (activiteId === 'garner-reputation') {
    if (resultat.reussi) return influenceJusquaFinDeMission(campagne, persoId, factionId, 1, activiteId); // Core p. 234
    if (!resultat.maladresseAuto) return campagne;
    const deja = campagne.maladressesReputation ?? [];
    if (deja.some(m => m.persoId === persoId && m.factionId === factionId)) return ajusterInfluencePersonnelle(campagne, persoId, factionId, -1, activiteId);
    return { ...campagne, maladressesReputation: [...deja, { persoId, factionId }] };
  }
  // IPG p. 129 : +1 avec la faction choisie, pour la prochaine mission seulement ; l'échec à -3 DR ou plus est laissé au MJ (Influence ou Subtilité)
  if (activiteId === 'cultivate-network' && resultat.reussi) return influenceJusquaFinDeMission(campagne, persoId, factionId, 1, activiteId);
  // MRG p. 114 : « Impropriété mystérieuse », -2 jusqu'à la fin de la prochaine mission
  if (activiteId === 'independent-audit' && consulterAuditIndependant(resultat.dr).id === 'impropriete-mysterieuse') {
    return influenceJusquaFinDeMission(campagne, persoId, factionId, -2, activiteId);
  }
  // IPG p. 132 : -1 avec l'un des contacts choisis par tranche de -2 DR, réparti dans l'ordre de la liste
  if (activiteId === 'secure-information-network' && !resultat.reussi) {
    let etat = campagne;
    for (let i = 0; i < Math.floor(Math.abs(resultat.dr) / 2); i++) etat = modifierInfluenceContact(etat, contactIds[i % contactIds.length], -1, activiteId);
    return etat;
  }
  return campagne;
}

/**
 * Résous une activité d'entre-missions : teste la compétence associée via `prevoirTest`
 * (regles.js) avec un jet d100 fourni par `des`, et consigne le résultat dans le journal.
 * Une activité sans test (`competence` null, ex. entraînement de groupe) ne consomme
 * aucun dé et renvoie `resultat: null`.
 * Si `activiteId === 'consolider-influence'` (Core p. 232, 194) : réussite -> applique
 * `consoliderInfluence` ; maladresse (99-00 seulement, p. 188 : les doubles ne valent
 * qu'en Mêlée et au Tir, p. 213, choix du MJ du 26/12/2026) -> -1 Influence sur le premier contact concerné (premier `contactIds` choisi, ou
 * premier contact éligible sans `contactIds`). `participant` = profil `{ id?, competences, carac }`.
 * Renvoie `{ campagne, activite, resultat }` (campagne = nouvel état).
 */
export function resoudreActiviteEntreMissions(campagne, { activiteId, participant = null, competence = null, seuil = null, difficulte = null, bonusDR = 0, avantages = [], desavantages = [], factionId = null, contactIds = null } = {}, des = null) {
  const activite = consulterActivite(activiteId);
  const comp = competence ?? activite.competence ?? null;
  // Compétence au choix du joueur (Revenus, Rites d'entraînement, Core p. 234 ; Protocoles monofocus,
  // PL p. 138 ; Revenus à haut risque, MRG p. 113-114) : l'activité a une difficulté mais pas de
  // compétence propre ; sans compétence saisie, le test ne peut pas être joué.
  if (!comp && (activite.difficulte || activite.competenceRequise)) {
    throw new RangeError(`${activite.nom} : saisissez la compétence testée, au choix du joueur (${activite.source}).`);
  }
  // Core p. 234 : après une maladresse, courtiser la même faction devient Difficile (-10).
  const maladresseReputation = activiteId === 'garner-reputation' && (campagne.maladressesReputation ?? []).some(m => m.persoId === (participant?.id ?? participant?.nom ?? null) && m.factionId === factionId);
  const diff = difficulte ?? (maladresseReputation ? 'difficile' : null) ?? activite.difficulte ?? 'intermediaire';
  const seuilEffectif = (seuil !== null && seuil !== undefined && Number.isFinite(Number(seuil))) ? Number(seuil) : seuilParticipant(participant, comp, activite.carac);
  const persoId = participant?.id ?? participant?.nom ?? null;
  exigerChoixActivite(activiteId, { persoId, factionId, contactIds, campagne });
  const prerequis = prerequisManquant(campagne, activite, persoId);
  // Activités sans test : aucun dé tiré.
  const jet = comp ? d100(des, { motif: `activite-${activiteId}`, participant: persoId ?? undefined, competence: comp }) : null;
  const resultat = comp ? prevoirTest({ seuil: seuilEffectif, jet, difficulte: diff, avantages, desavantages, bonusDR }) : null;
  let etat = {
    ...clone(campagne),
    journal: [...(campagne.journal ?? []), {
      type: 'activite', activiteId, participant: persoId, competence: comp, seuil: seuilEffectif, resultat: resultat ? clone(resultat) : null,
      // test étendu (`etendu`, ex. Fabrication, Core p. 233) : au moins +1 sur un succès, au moins -1 sur un échec (Core p. 190)
      ...(activite.etendu && resultat ? { apportEtendu: apportTestEtendu(resultat) } : {}),
      ...(prerequis ? { prerequisManquant: prerequis } : {}),
      ...(activiteId === 'independent-audit' ? { palierAudit: `${consulterAuditIndependant(resultat.dr).nom} (MRG p. 114)` } : {})
    }]
  };
  etat = effetsInfluenceActivite(etat, { activiteId, persoId, factionId, contactIds, resultat });
  if (activiteId === 'consolider-influence') {
    if (!persoId) throw new RangeError('consolider-influence exige un participant (persoId).');
    if (!factionId) throw new RangeError('consolider-influence exige une factionId.');
    if (!resultat) throw new RangeError('consolider-influence exige un test de compétence (Core p. 232).');
    // p. 188 : maladresse = 99-00 ; les doubles ne comptent qu'en Mêlée et au Tir (p. 213).
    const maladresse = resultat.maladresseAuto;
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

// ---------------------------------------------------------------------------
// Traductions des champs libres du Patron (devoir, motivation, comportement)
// ---------------------------------------------------------------------------

/**
 * Noms français des valeurs anglaises imprimées des fiches de Patron pré-tirées :
 * devoirs (Core p. 18-26, ex. « Tithe Prefectus » p. 18), motivations (table d10 Core
 * p. 27 ; « Materiel » sur la fiche MRG p. 124) et comportements (table d10 Core p. 28).
 * Valeur du livre -> `{ nom, source }` ; toute autre valeur (saisie libre du formulaire)
 * est rendue telle quelle par `nomChampPatron`.
 */
export const TRADUCTIONS_CHAMPS_PATRON = Object.freeze({
  devoir: Object.freeze({
    'Tithe Prefectus': Object.freeze({ nom: 'Préfet de la dîme', source: 'Core p. 18' })
  }),
  motivation: Object.freeze({
    Conflict: Object.freeze({ nom: 'Conflit', source: 'Core p. 27' }),
    Information: Object.freeze({ nom: 'Information', source: 'Core p. 27' }),
    Material: Object.freeze({ nom: 'Matériel', source: 'Core p. 27' }),
    Materiel: Object.freeze({ nom: 'Matériel', source: 'MRG p. 124' }),
    Reputation: Object.freeze({ nom: 'Réputation', source: 'Core p. 27' }),
    Unity: Object.freeze({ nom: 'Unité', source: 'Core p. 27' })
  }),
  comportement: Object.freeze({
    Wrathful: Object.freeze({ nom: 'Impérieux', source: 'Core p. 28' }),
    Sombre: Object.freeze({ nom: 'Sombre', source: 'Core p. 28' }),
    Pragmatic: Object.freeze({ nom: 'Pragmatique', source: 'Core p. 28' }),
    Zealous: Object.freeze({ nom: 'Zélé', source: 'Core p. 28' }),
    Inscrutable: Object.freeze({ nom: 'Inscrutable', source: 'Core p. 28' })
  })
});

/**
 * Nom français d'un champ libre du Patron (`devoir`, `motivation`, `comportement`) :
 * traduction du livre si la valeur est connue, sinon `null` (la valeur saisie est
 * alors affichée telle quelle).
 */
export function nomChampPatron(champ, valeur) {
  const v = String(valeur ?? '');
  return TRADUCTIONS_CHAMPS_PATRON[champ]?.[v] ?? null;
}

// ---------------------------------------------------------------------------
// Patron pré-tiré : Auditor Apsilon Decantus (MRG p. 123-124)
// ---------------------------------------------------------------------------

/**
 * Fiche du Patron pré-tiré « Auditor Apsilon Decantus » (MRG p. 123-124) : Auditor Second
 * Grade de l'Adeptus Administratum, devoir Tithe Prefectus (Core p. 18), solde Standard
 * (100 solaires par jour standard terrien), motivation Materiel (Core p. 27), comportement
 * Sombre (Core p. 28).
 * - `ajustementsInfluence` : deltas propres à la fiche (MRG p. 124) appliqués après les
 *   règles générales : Known Meddler -1 avec deux factions (Mechanicus et Astra Militarum)
 *   et Enemy -2 avec la faction de l'ennemi (Adeptus Administratum, ennemis de Persepolis).
 * - `influenceResultante` : Influence du Patron lue sur la fiche (MRG p. 124) =
 *   +2 Administratum (base p. 42 + Supply Line Audit +2 - Enemy -2), -1 Mechanicus et
 *   -1 Astra Militarum (Known Meddler).
 * - `tableBonusLiens` : nom de la table d10 des Boons et Liabilities supplémentaires de la fiche (MRG p. 124).
 */
export const PATRON_APSILON_DECANTUS = Object.freeze({
  id: 'auditor-apsilon-decantus',
  nom: 'Auditor Apsilon Decantus',
  faction: 'administratum',
  devoir: 'Tithe Prefectus',
  motivation: 'Materiel',
  comportement: 'Sombre',
  solde: 'standard',
  boons: Object.freeze(['data-vault-access', 'supply-line-audit', 'tithe-inspection']),
  liabilities: Object.freeze(['all-consuming-task', 'known-meddler', 'enemy']),
  ajustementsInfluence: Object.freeze({ administratum: -2, mechanicus: -1, 'astra-militarum': -1 }),
  influenceResultante: Object.freeze({ administratum: 2, mechanicus: -1, 'astra-militarum': -1 }),
  tableBonusLiens: 'boons-liabilities-decantus',
  resume: 'Auditor Second Grade de l\'Administratum lancé dans le « Macharian Total Inventory Project » ; austère et tatillon, il traque la moindre incohérence des registres (MRG p. 123-124).',
  source: 'MRG p. 123-124'
});

/** Patrons pré-tirés disponibles (MRG p. 123-124). */
export const PATRONS_PREDEFINIS = Object.freeze([PATRON_APSILON_DECANTUS]);

/**
 * Table d10 des Boons et Liabilities supplémentaires de la fiche d'Apsilon Decantus (MRG p. 124) :
 * chaque entrée `{ min, max, boon, liability }` cite un Boon et une Liability de référence.
 */
export const TABLE_BOONS_LIABILITES_DECANTUS = Object.freeze([
  Object.freeze({ min: 1, max: 2, boon: Object.freeze({ id: 'administratum-censorium', nom: 'Censorium de l\'Administratum', source: 'Core p. 29' }), liability: Object.freeze({ id: 'data-addict', nom: 'Accro aux données', source: 'Core p. 38' }), page: 124 }),
  Object.freeze({ min: 3, max: 4, boon: Object.freeze({ id: 'administratum-training-facility', nom: 'Installation d\'entraînement de l\'Administratum', source: 'Core p. 29' }), liability: Object.freeze({ id: 'incessant-updates', nom: 'Mises à jour incessantes', source: 'Core p. 39' }), page: 124 }),
  Object.freeze({ min: 5, max: 6, boon: Object.freeze({ id: 'clerk-cadre', nom: 'Cadre de clercs', source: 'Core p. 31' }), liability: Object.freeze({ id: 'obsolete-observer', nom: 'Observateur obsolète', source: 'Core p. 39' }), page: 124 }),
  Object.freeze({ min: 7, max: 8, boon: Object.freeze({ id: 'munitorum-surplus', nom: 'Surplus du Munitorum', source: 'Core p. 33' }), liability: Object.freeze({ id: 'shaky-authority', nom: 'Autorité chancelante', source: 'Core p. 41' }), page: 124 }),
  Object.freeze({ min: 9, max: 10, boon: Object.freeze({ id: 'void-logistician', nom: 'Logisticien du vide', source: 'MRG p. 110' }), liability: Object.freeze({ id: 'tithe-obsessed', nom: 'Obsédé par la dîme', source: 'Core p. 41' }), page: 124 })
]);

/**
 * Définit un Patron pré-tiré sur la campagne : applique `definirPatron` avec la fiche, puis
 * les `ajustementsInfluence` explicites de la fiche (journalisés). Renvoie un nouvel état.
 */
export function definirPatronPredefini(campagne, patronId = PATRON_APSILON_DECANTUS.id) {
  const p = PATRONS_PREDEFINIS.find(x => x.id === patronId);
  if (!p) throw new RangeError(`Patron pré-défini inconnu : ${patronId}`);
  let etat = definirPatron(campagne, {
    nom: p.nom, faction: p.faction, devoir: p.devoir, motivation: p.motivation,
    comportement: p.comportement, solde: p.solde, boons: [...p.boons], liabilities: [...p.liabilities],
    source: p.source
  });
  for (const [factionId, delta] of Object.entries(p.ajustementsInfluence)) {
    etat = ajusterInfluencePatron(etat, factionId, delta, `patron-predefini:${p.id}`, {});
  }
  return etat;
}

// ---------------------------------------------------------------------------
// Mercenaires (Hirelings) et Loyauté -5..+5 (MRG p. 97-98, profils p. 99-103)
// ---------------------------------------------------------------------------

/**
 * Tarifs des 9 types de Mercenaires (MRG p. 97, par mission ou à chaque paiement du Patron ;
 * profils p. 99-103). Affichage seul : zéro calcul d'économie (décision MJ).
 */
export const TARIFS_HIRELINGS = Object.freeze([
  Object.freeze({ id: 'astropath', nom: 'Astropath', tarif: '5 000', profilPage: 99, page: 97 }),
  Object.freeze({ id: 'fence', nom: 'Receleur', tarif: '100 + %', profilPage: 99, page: 97 }),
  Object.freeze({ id: 'hired-muscle', nom: 'Homme de main', tarif: '500', profilPage: 100, page: 97 }),
  Object.freeze({ id: 'infiltrator', nom: 'Infiltrateur', tarif: '700', profilPage: 101, page: 97 }),
  Object.freeze({ id: 'local-guide', nom: 'Guide local', tarif: '100', profilPage: 101, page: 97 }),
  Object.freeze({ id: 'medicae-professional', nom: 'Professionnel de medicae', tarif: '600', profilPage: 102, page: 97 }),
  Object.freeze({ id: 'pilot', nom: 'Pilote', tarif: '500', profilPage: 102, page: 97 }),
  Object.freeze({ id: 'sanctioned-psyker', nom: 'Psyker sanctionné', tarif: '1 500', profilPage: 103, page: 97 }),
  Object.freeze({ id: 'scholar', nom: 'Érudit', tarif: '600', profilPage: 103, page: 97 })
]);

/** Recherche un type de Mercenaire par id ; lève un RangeError si inconnu. */
export function consulterTypeHireling(typeId) {
  const t = TARIFS_HIRELINGS.find(t => t.id === typeId);
  if (!t) throw new RangeError(`Type de mercenaire inconnu : ${typeId}`);
  return t;
}

/**
 * Table de Loyauté du Mercenaire (MRG p. 98) : 11 paliers de -5 à +5 décrivant le
 * comportement du Mercenaire envers les personnages.
 */
export const TABLE_LOYAUTE_HIRELING = Object.freeze([
  Object.freeze({ niveau: 5, comportement: 'Peut devenir un allié permanent des personnages.' }),
  Object.freeze({ niveau: 4, comportement: 'Grande confiance : peut accorder une remise sur ses futurs contrats.' }),
  Object.freeze({ niveau: 3, comportement: 'Ouvertement amical ; refusera rarement un ordre, sauf s\'il lui est directement nuisible.' }),
  Object.freeze({ niveau: 2, comportement: 'Sympathise avec les personnages et discute volontiers avec eux hors de son travail.' }),
  Object.freeze({ niveau: 1, comportement: 'Opinion positive, mais ne se décarcasse pas pour aider hors de sa mission.' }),
  Object.freeze({ niveau: 0, comportement: 'Ni positif ni négatif ; suit les ordres jugés raisonnables tant qu\'il est payé.' }),
  Object.freeze({ niveau: -1, comportement: 'Peu d\'estime pour les personnages, mais n\'entravera pas le contrat.' }),
  Object.freeze({ niveau: -2, comportement: 'N\'apprécie pas les personnages et cherchera à les éviter hors de son travail.' }),
  Object.freeze({ niveau: -3, comportement: 'Ouvertement hostile ; refusera les ordres hors de sa mission.' }),
  Object.freeze({ niveau: -4, comportement: 'Grande méfiance ; peut doubler ou tripler son tarif pour les contrats futurs.' }),
  Object.freeze({ niveau: -5, comportement: 'Grande méfiance ; peut trahir les personnages ou refuser de travailler avec eux.' })
]);

/**
 * Modificateurs de Loyauté suggérés (MRG p. 98) : `{ id, delta, motif }`. En interaction
 * constamment neutre avec un paiement suffisant et à temps, la Loyauté ne devrait pas
 * dépasser +2 ni descendre sous -2 (conseil au MJ, p. 98).
 */
export const MODIFICATEURS_LOYAUTE_HIRELING = Object.freeze([
  Object.freeze({ id: 'paiement-a-temps', delta: +1, motif: 'Paiement reçu à temps.' }),
  Object.freeze({ id: 'paiement-augmente', delta: +1, motif: 'Paiement augmenté, ou « pot-de-vin ».' }),
  Object.freeze({ id: 'vie-sauvee', delta: +2, motif: 'Les personnages ont sauvé la vie du mercenaire.' }),
  Object.freeze({ id: 'alignement-moral', delta: +1, motif: 'Les personnages ou leur Patron ont agi en accord avec ses valeurs.' }),
  Object.freeze({ id: 'paiement-en-retard', delta: -1, motif: 'Paiement non reçu à temps.' }),
  Object.freeze({ id: 'antagonisme', delta: -2, motif: 'Le mercenaire a été antagonisé.' }),
  Object.freeze({ id: 'remuneration-insuffisante', delta: -2, motif: 'Paiement insuffisant pour le travail fourni.' }),
  Object.freeze({ id: 'acte-contre-moral', delta: -2, motif: 'Les personnages ou leur Patron ont agi contre ses valeurs.' })
]);

/** Borne une Loyauté de Mercenaire strictement entre -5 et +5 (MRG p. 98). */
export function clampLoyaute(v) {
  const n = Math.trunc(Number(v) || 0);
  return Math.max(-5, Math.min(5, n));
}

/** Consulte le comportement d'un niveau de Loyauté ; RangeError hors de -5..+5 (MRG p. 98). */
export function consulterLoyauteHireling(niveau) {
  const n = Math.trunc(Number(niveau));
  if (!Number.isFinite(n) || n < -5 || n > 5) throw new RangeError(`Niveau de loyauté hors de -5..+5 : ${niveau}`);
  const e = TABLE_LOYAUTE_HIRELING.find(e => e.niveau === n);
  if (!e) throw new RangeError(`Niveau de loyauté inconnu : ${n}`);
  return e;
}

/**
 * Ajoute un Mercenaire (MRG p. 97-98) : `{ nom, type, factionId?, persoId?, loyaute?, role?, source? }`.
 * La Loyauté démarre à 0, ou alignée sur l'Influence du personnage (ou du Patron) avec la
 * faction liée au mercenaire quand `factionId` est fourni (ex. +2 Mechanicus -> Loyauté +2,
 * MRG p. 98) ; seules les Influences effectivement enregistrées participent à la comparaison,
 * une Influence négative n'étant pas écrasée par un 0 par défaut (ex. -1 -> Loyauté -1) ;
 * `loyaute` explicite prioritaire. Bornée -5..+5 et journalisée.
 * Le champ `hirelings` est facultatif : absent, il se lit comme `[]`. Renvoie un nouvel état.
 */
export function ajouterHireling(campagne, { nom, type, factionId = null, persoId = null, loyaute = null, role = '', source = '' } = {}) {
  const n = String(nom ?? '').trim();
  if (!n) throw new RangeError('Le mercenaire exige un nom.');
  consulterTypeHireling(type); // lève un RangeError si le type est inconnu
  let faction = null;
  if (factionId !== null && factionId !== undefined && String(factionId) !== '') {
    faction = String(factionId);
    consulterFaction(faction); // lève un RangeError si la faction est inconnue
  }
  let loyauteInitiale;
  if (loyaute !== null && loyaute !== undefined && Number.isFinite(Number(loyaute))) {
    loyauteInitiale = Number(loyaute);
  } else if (faction) {
    // MRG p. 98 : la Loyauté de départ peut suivre l'Influence du personnage ou du Patron
    // avec la faction liée au mercenaire (ex. +2 -> Loyauté +2). Seules les Influences
    // effectivement présentes participent : sans entrée enregistrée, on ne compare pas
    // contre un 0 fictif qui écraserait une Influence négative (ex. -1 -> Loyauté -1).
    const perso = String(persoId ?? '');
    const presentes = [
      (campagne.influencePatron ?? {})[faction],
      perso ? ((campagne.influencePersonnelle ?? {})[perso] ?? {})[faction] : undefined
    ].filter(v => v !== undefined && v !== null);
    loyauteInitiale = presentes.length ? Math.max(...presentes.map(Number)) : 0;
  } else {
    loyauteInitiale = 0; // départ à 0, MRG p. 98
  }
  const id = `hireling-${(campagne.hirelings ?? []).length + 1}`;
  const hireling = {
    id, nom: n, type, factionId: faction, persoId: String(persoId ?? '') || null,
    loyaute: clampLoyaute(loyauteInitiale), role: String(role ?? ''), source: String(source ?? '')
  };
  return {
    ...clone(campagne),
    hirelings: [...(campagne.hirelings ?? []), hireling],
    journal: [...(campagne.journal ?? []), { type: 'hireling', hireling: clone(hireling) }]
  };
}

/**
 * Ajuste la Loyauté d'un Mercenaire (bornée -5..+5, MRG p. 98), consignée dans le journal
 * avec le motif. Renvoie un nouvel état de campagne.
 */
export function ajusterLoyauteHireling(campagne, hirelingId, delta, motif = '') {
  const brut = Math.trunc(Number(delta) || 0);
  const courant = (campagne.hirelings ?? []).find(h => h.id === hirelingId);
  if (!courant) throw new RangeError(`Mercenaire inconnu : ${hirelingId}`);
  const avant = courant.loyaute ?? 0;
  const apres = clampLoyaute(avant + brut);
  const hirelings = (campagne.hirelings ?? []).map(h => h.id === hirelingId ? { ...h, loyaute: apres } : h);
  return {
    ...clone(campagne),
    hirelings,
    journal: [...(campagne.journal ?? []), { type: 'loyaute-hireling', hirelingId, delta: brut, avant, apres, motif: String(motif ?? '') }]
  };
}

// ---------------------------------------------------------------------------
// Services MRG : voidship (p. 89-92), Medicae (p. 104-105), communications (p. 107),
// recherche d'archives (p. 108), légalité locale (p. 117), complications véhicules (p. 121).
// Tarifs et coûts en affichage seul : zéro calcul d'économie.
// ---------------------------------------------------------------------------

/**
 * Table 1d10 des types de vaisseau et modificateur de transit (MRG p. 89) :
 * `{ min, max, id, nom, modifTransit, resume, page }`, de +20 (transport marchand) à -20
 * (cuirassé).
 */
export const TABLE_TYPES_VOIDSHIP = Object.freeze([
  Object.freeze({ min: 1, max: 1, id: 'transport-marchand', nom: 'Transport de flotte marchande', modifTransit: +20, resume: 'Le type de cargo le plus courant de l\'Imperium, en tailles variées.', page: 89 }),
  Object.freeze({ min: 2, max: 2, id: 'fretier-arme-marchand', nom: 'Fretier armé de flotte marchande', modifTransit: +15, resume: 'Même silhouette qu\'un transport, mais il sacrifie du fret à la puissance de feu.', page: 89 }),
  Object.freeze({ min: 3, max: 3, id: 'destroyer-flotte-imperiale', nom: 'Destroyer de la Flotte impériale', modifTransit: +10, resume: 'Vaisseaux d\'attaque rapides, conçus pour le combat et l\'escorte.', page: 89 }),
  Object.freeze({ min: 4, max: 4, id: 'vaisseau-missionnaire', nom: 'Vaisseau missionnaire du Ministorum', modifTransit: +5, resume: 'Transports de pèlerins entre mondes ou vers des champs de bataille lointains.', page: 89 }),
  Object.freeze({ min: 5, max: 5, id: 'fregate-flotte-imperiale', nom: 'Frégate de la Flotte impériale', modifTransit: 0, resume: 'Conçue pour la vitesse et la maniabilité, mais légère en armement ; idéale pour l\'éclairage et la patrouille.', page: 89 }),
  Object.freeze({ min: 6, max: 6, id: 'clipper-rapide-marchand', nom: 'Clipper rapide de flotte marchande', modifTransit: 0, resume: 'Dépouillé, désarmé et racé, mi-moteur mi-fret.', page: 89 }),
  Object.freeze({ min: 7, max: 7, id: 'vaisseau-noir-telepathica', nom: 'Vaisseau noir de l\'Astra Telepathica', modifTransit: -5, resume: 'Chargé de collecter et transporter les psykers, au final vers Terra.', page: 89 }),
  Object.freeze({ min: 8, max: 8, id: 'croiseur-flotte-imperiale', nom: 'Croiseur de la Flotte impériale', modifTransit: -10, resume: 'Vaisseau robuste à grand équipage, capable de nombreux rôles opérationnels.', page: 89 }),
  Object.freeze({ min: 9, max: 9, id: 'vaisseau-rogue-trader', nom: 'Vaisseau d\'un Rogue Trader', modifTransit: -15, resume: 'Vaisseau amiral ou opérationnel d\'un Rogue Trader ou des agents de sa dynastie.', page: 89 }),
  Object.freeze({ min: 10, max: 10, id: 'cuirasse-flotte-imperiale', nom: 'Cuirassé de la Flotte impériale', modifTransit: -20, resume: 'Lourdement armé et blindé, symbole de la domination de la Flotte impériale.', page: 89 })
]);

/**
 * Table des qualités de passage voidship (MRG p. 89) : `cout` en solaires pour un voyage
 * inter-systèmes ; diviser par 10 en intra-système (note p. 89, `coutIntraSystemeDivisePar`).
 */
export const TABLE_TARIFS_VOIDSHIP = Object.freeze([
  Object.freeze({ id: 'pauvre', nom: 'Pauvre', cout: 5000, coutIntraSystemeDivisePar: 10, exemples: 'Entrepont, fonds de cale, ponts de pèlerins sur cargos et espaces vides sur transporteurs de minerai.', page: 89 }),
  Object.freeze({ id: 'standard', nom: 'Standard', cout: 10000, coutIntraSystemeDivisePar: 10, exemples: 'Quartiers de passagers de masse sur vaisseaux marchands ou navette dédiée.', page: 89 }),
  Object.freeze({ id: 'bon', nom: 'Bon', cout: 50000, coutIntraSystemeDivisePar: 10, exemples: 'Suites multi-personnes sur transports de passagers ou chambres partagées sur cargos légers.', page: 89 }),
  Object.freeze({ id: 'excellent', nom: 'Excellent', cout: 100000, coutIntraSystemeDivisePar: 10, exemples: 'Chambres et suites privées et servies sur vaisseaux de Chartist Captain ou de la Flotte, pouvant inclure une place à la table du capitaine.', page: 89 })
]);

/**
 * Table d100 des rencontres de passagers à bord d\'un voidship (MRG p. 90) : 20 entrées
 * `{ min, max, id, nom, resume, page }` (alignement lu dans l\'extraction raw, p. 90).
 */
export const TABLE_RENCONTRES_PASSAGERS = Object.freeze([
  Object.freeze({ min: 1, max: 5, id: 'epaves-humaines', nom: 'Épaves humaines', resume: 'Mendiants et pickpockets installés dans les recoins rouillés sous les conduites de carburant et les cales.', page: 90 }),
  Object.freeze({ min: 6, max: 10, id: 'serviteurs-de-maintenance', nom: 'Serviteurs de maintenance', resume: 'Leur programmation étouffe toute pensée ; ils arpentent le vaisseau pour riveter, nettoyer et graisser les cloisons.', page: 90 }),
  Object.freeze({ min: 11, max: 15, id: 'voidsmen-ponts-inferieurs', nom: 'Voidsmen des ponts inférieurs', resume: 'Combinaisons tachées d\'huile, skinplants de lampe et cicatrices d\'accidents de machine : ils réparent les entrailles du vaisseau.', page: 90 }),
  Object.freeze({ min: 16, max: 20, id: 'regiment-penal', nom: 'Régiment pénal', resume: 'La cale grouille de guerriers en armure légère, combinaisons numérotées et colliers à lumières clignotantes, tenus à l\'écart par des officiers armés.', page: 90 }),
  Object.freeze({ min: 21, max: 25, id: 'pelerins-machariens', nom: 'Pèlerins machariens', resume: 'Pour eux, ce vaisseau n\'est qu\'une petite étape d\'un pèlerinage de plusieurs décennies ; ils chantent des hymnes et bénissent passagers et équipage.', page: 90 }),
  Object.freeze({ min: 26, max: 30, id: 'ingenieurs-voidsmen', nom: 'Ingénieurs voidsmen', resume: 'Un groupe d\'équipage en combinaison void ; c\'est leur tour de braver le vide pour les réparations externes.', page: 90 }),
  Object.freeze({ min: 31, max: 35, id: 'soldats-astra-militarum', nom: 'Soldats de l\'Astra Militarum', resume: 'Bien entraînés en présence de leurs officiers, turbulents en dehors ; les couloirs résonnent de bottes et d\'ordres.', page: 90 }),
  Object.freeze({ min: 36, max: 40, id: 'voidsmen-pont-principal', nom: 'Voidsmen du pont principal', resume: 'L\'équipage exécute des tâches ménagères, déplace du cargo, relève des jauges et relaie des messages vox.', page: 90 }),
  Object.freeze({ min: 41, max: 45, id: 'pilotes-de-cargaison', nom: 'Pilotes de cargaison', resume: 'La cale est chargée de conteneurs du Departmento Munitorum et d\'Arvus Lighters ; leurs pilotes partagent lho-sticks et recaff.', page: 90 }),
  Object.freeze({ min: 46, max: 50, id: 'armuriers', nom: 'Armuriers', resume: 'En uniforme impeccable de la Navy ou livrée du capitaine, ils patrouillent en évoquant leur dernier combat, une défense sanglante contre un abordage.', page: 90 }),
  Object.freeze({ min: 51, max: 55, id: 'tech-pretre', nom: 'Tech-Priest', resume: 'Le servant en robe rouge de l\'Omnimessie répand des onguents bénis et supervise la maintenance complexe du vaisseau.', page: 90 }),
  Object.freeze({ min: 56, max: 60, id: 'pretre-ministorum', nom: 'Prêtre du Ministorum', resume: 'Le vaisseau est sa cathédrale ; il entretient les reliquaires et prononce des sermons réguliers.', page: 90 }),
  Object.freeze({ min: 61, max: 65, id: 'commercants-silencieux', nom: 'Commerçants silencieux', resume: 'Marchands en combinaison void brodée supervisant une cache de cargaison étroitement gardée et soudoyant équipage et capitaine.', page: 90 }),
  Object.freeze({ min: 66, max: 70, id: 'rejetons-haut-nes', nom: 'Rejetons haut-nés', resume: 'Usant de leur liberté, ils voyagent en cabines de luxe et dînent avec le capitaine, parés des atours de leur monde natal.', page: 90 }),
  Object.freeze({ min: 71, max: 75, id: 'rogue-trader-et-suite', nom: 'Rogue Trader et sa suite', resume: 'Un flibustier fringant et ses associés sèment le désordre à bord, jouant et buvant avec les autres passagers.', page: 90 }),
  Object.freeze({ min: 76, max: 80, id: 'inspecteurs-administratum', nom: 'Inspecteurs logistiques de l\'Administratum', resume: 'Ils cherchent à rectifier un écart de dîme au prochain port, doigts tambourinant sur leurs dataslates, un serviteur scribe enregistrant chaque parole.', page: 90 }),
  Object.freeze({ min: 81, max: 85, id: 'officier-superieur', nom: 'Officier supérieur', resume: 'Un membre de l\'équipage de pont et une escorte d\'armuriers traversent les couloirs pour une affaire essentielle à la sécurité du vaisseau.', page: 90 }),
  Object.freeze({ min: 86, max: 90, id: 'sororitas', nom: 'Adepta Sororitas', resume: 'Un groupe de sœurs d\'un ordre saint portant la flamme de l\'Empereur vers la destination du vaisseau.', page: 90 }),
  Object.freeze({ min: 91, max: 95, id: 'capitaine', nom: 'Capitaine', resume: 'Escorte d\'armuriers, le capitaine guide un invité dans les couloirs en évoquant les histoires entremêlées du vaisseau et de sa famille.', page: 90 }),
  Object.freeze({ min: 96, max: 100, id: 'space-marine', nom: 'Space Marine', resume: 'L\'équipage murmure d\'un voyageur solitaire en armure énergétique isolé à bord ; un ange de mort marche parmi eux.', page: 90 })
]);

/**
 * Table d100 des rencontres de vaisseaux dans le vide (MRG p. 91) : 20 entrées
 * `{ min, max, id, nom, resume, page }` (alignement lu dans l\'extraction raw, p. 91).
 */
export const TABLE_RENCONTRES_VAISSEAUX = Object.freeze([
  Object.freeze({ min: 1, max: 5, id: 'orage-warp', nom: 'Orage Warp', resume: 'Un orage Warp se manifeste avant que le vaisseau ne puisse changer de route ; tirage sur la table des rencontres Warp (MRG p. 92) pendant que l\'équipage active le champ Geller.', page: 91 }),
  Object.freeze({ min: 6, max: 10, id: 'space-hulk', nom: 'Space hulk', resume: 'Un vaisseau d\'une taille inimaginable émerge du Warp : un amas de millénaires d\'épaves contenant des horreurs nées du Warp.', page: 91 }),
  Object.freeze({ min: 11, max: 15, id: 'eruption-solaire', nom: 'Éruption solaire', resume: 'Une gerbe de flamme radioactive annonce une éjection de particules électromagnétiques de l\'étoile la plus proche, qui immobilise le vaisseau quelque temps.', page: 91 }),
  Object.freeze({ min: 16, max: 20, id: 'freebooters-orks', nom: 'Freebooters orks', resume: 'La coque résonne d\'une grêle d\'obus lourds et grossiers : des chasseurs void orks surgissent derrière un amas d\'astéroïdes.', page: 91 }),
  Object.freeze({ min: 21, max: 25, id: 'corvette-inquisitoriale', nom: 'Corvette inquisitoriale', resume: 'Un vaisseau dépourvu de la décoration baroque habituelle apparaît ; aucune lumière ne brille sur sa coque noire et les scanners ne le détectent pas.', page: 91 }),
  Object.freeze({ min: 26, max: 30, id: 'corsaires-aeldari', nom: 'Corsaires aeldari', resume: 'Un vaisseau xenos profilé est détecté à la traîne, hors de portée des armes ; d\'autres suivront bientôt selon les archives.', page: 91 }),
  Object.freeze({ min: 31, max: 35, id: 'pirates-humains', nom: 'Pirates humains', resume: 'Des vaisseaux inconnus apparaissent aux scanners ; leurs appels vox répondent par un ultimatum : livrez votre cargaison ou elle sera prise de force.', page: 91 }),
  Object.freeze({ min: 36, max: 40, id: 'epave-habitee', nom: 'Épave habitée', resume: 'Un vaisseau à la dérive, endommagé, mais dont les scanners détectent des signes de vie ; souvent un repaire d\'horreurs xenos (Genestealers Purestrain, Core p. 349).', page: 91 }),
  Object.freeze({ min: 41, max: 45, id: 'poste-d-ecoute', nom: 'Poste d\'écoute', resume: 'Une petite station void surveille ce tronçon de sous-secteur et tout le trafic ; les vaisseaux inattendus sont arraisonnés et leur cargaison inspectée.', page: 91 }),
  Object.freeze({ min: 46, max: 50, id: 'rogue-trader', nom: 'Rogue Trader', resume: 'Un vaisseau profilé et robuste de retour des confins de l\'espace connu, avec les relevés de mondes nouvellement explorés.', page: 91 }),
  Object.freeze({ min: 51, max: 55, id: 'epave-a-derive', nom: 'Épave à la dérive', resume: 'Une coque fracturée de vaisseau ; un champ de débris et les corps de son équipage flottent dans le vide.', page: 91 }),
  Object.freeze({ min: 56, max: 60, id: 'parasite-du-void', nom: 'Parasite du void', resume: 'Une forme de vie xenos accrochée à la coque extérieure a été détectée ; à détruire avant qu\'elle ne menace l\'intégrité de la coque.', page: 91 }),
  Object.freeze({ min: 61, max: 65, id: 'signal-de-detresse', nom: 'Signal de détresse', resume: 'Un appel statique provient d\'un vaisseau, d\'une station ou d\'une colonie d\'astéroïde voisine ; leur état est inconnu et leur antenne endommagée.', page: 91 }),
  Object.freeze({ min: 66, max: 70, id: 'blocus-flotte-imperiale', nom: 'Blocus de la Flotte impériale', resume: 'De puissants croiseurs de classe Luna de la Flotte impériale se dirigent vers une planète voisine ; des messages vox ordonnent aux vaisseaux entrants de changer de route ou d\'être détruits.', page: 91 }),
  Object.freeze({ min: 71, max: 75, id: 'champ-d-asteroides', nom: 'Champ d\'astéroïdes', resume: 'Le vide devant est jonché de rochers dérivants, certains pas plus gros qu\'un humain, d\'autres immenses ; la navigation exige de la précision.', page: 91 }),
  Object.freeze({ min: 76, max: 80, id: 'capsule-de-sauvetage', nom: 'Capsule de sauvetage', resume: 'Les scanners alertent l\'équipage d\'une capsule de sauvetage voisine, avec un seul passager encore en vie, seul à connaître le sort de son vaisseau.', page: 91 }),
  Object.freeze({ min: 81, max: 85, id: 'vaisseau-pelerin', nom: 'Vaisseau pèlerin', resume: 'Les débris du vide ont érodé les reliefs de saints et prières gravés sur sa coque, sans entamer la foi de ceux qui voyagent à bord.', page: 91 }),
  Object.freeze({ min: 86, max: 90, id: 'poussiere-cosmique', nom: 'Poussière cosmique', resume: 'Un voile de poussière cosmique obscurcit la vue depuis les hublots ; les canaux vox coordonnent les petits vaisseaux dans ce brouillard.', page: 91 }),
  Object.freeze({ min: 91, max: 95, id: 'grele-de-meteorites', nom: 'Grêle de météorites', resume: 'Les boucliers du void scintillent tandis qu\'une pluie de petits corps célestes s\'y désintègre ; les petits vaisseaux sans boucliers sont meurtris.', page: 91 }),
  Object.freeze({ min: 96, max: 100, id: 'fretier', nom: 'Fretier', resume: 'Un vaisseau marchand affrété transporte les fruits d\'un monde forge vers une colonie ou une zone de guerre, sa coque meurtrie par des siècles de service.', page: 91 })
]);

/**
 * Table d100 des rencontres dans le Warp (MRG p. 92) : 20 entrées
 * `{ min, max, id, nom, resume, page }` (alignement lu dans l\'extraction raw, p. 92).
 */
export const TABLE_RENCONTRES_WARP = Object.freeze([
  Object.freeze({ min: 1, max: 5, id: 'orage-warp-aveuglant', nom: 'Orage Warp aveuglant', resume: 'Le Warp bout d\'énergie et le navigateur hurle qu\'il ne voit plus l\'Astronomican ; retour d\'urgence en réel, émergence en un lieu inconnu.', page: 92 }),
  Object.freeze({ min: 6, max: 10, id: 'manifestation-demoniaque', nom: 'Manifestation démoniaque', resume: 'Le champ Geller est percé et une énergie psychique jaillit dans les ponts, matérialisant des démons (Core p. 351-354).', page: 92 }),
  Object.freeze({ min: 11, max: 15, id: 'possession-equipage', nom: 'Possession de l\'équipage', resume: 'Une vague d\'énergie démoniaque permet aux démons de pénétrer l\'esprit de certains membres d\'équipage et de les pousser à une mutinerie frénétique.', page: 92 }),
  Object.freeze({ min: 16, max: 20, id: 'murmures-echoiques', nom: 'Murmures en écho', resume: 'Des voix étouffées résonnent dans les systèmes vox et l\'esprit de l\'équipage, annonçant d\'anciennes horreurs et de pires à venir ; test de Discipline ou état Sonné (ETATS « sonne », regles.js) pour tous.', page: 92 }),
  Object.freeze({ min: 21, max: 25, id: 'corruption-suinteuse', nom: 'Corruption suintante', resume: 'Des excroissances démoniaques poussent entre les ponts ; des panneaux éclatent, laissant s\'échapper une chair grouillante et puante.', page: 92 }),
  Object.freeze({ min: 26, max: 30, id: 'ruine-des-fideles', nom: 'Ruine des fidèles', resume: 'Les symboles sacrés à bord se brisent, ternissent ou fondent en riant de quatre voix ; nul n\'ose spéculer sur leur source.', page: 92 }),
  Object.freeze({ min: 31, max: 35, id: 'horreur-tortillante', nom: 'Horreur tortillante', resume: 'Une masse informe de bouches et de tentacules franchit le champ Geller et s\'accroche à la coque, que le champ tue lentement.', page: 92 }),
  Object.freeze({ min: 36, max: 40, id: 'pulse-psychique', nom: 'Pulse psychique', resume: 'Le champ Geller crépite : une pulsion d\'énergie psychique force tous les psykers à bord à réussir un test de Maîtrise psychique ou à tirer sur la table des phénomènes psychiques (Core p. 164).', page: 92 }),
  Object.freeze({ min: 41, max: 45, id: 'infini-tordu', nom: 'Infini tordu', resume: 'Le tissu du Warp se contracte et gonfle, raccourcissant ou allongeant le voyage : une semaine de passage peut être comprimée en quelques heures ou étirée sur des mois.', page: 92 }),
  Object.freeze({ min: 46, max: 50, id: 'coque-hemorragique', nom: 'Coque hémorragique', resume: 'Dans un gémissement de métal, des filets de sang sombre et épais coulent le long des murs et forment des rivières dans le vaisseau.', page: 92 }),
  Object.freeze({ min: 51, max: 55, id: 'ombre-dans-le-warp', nom: 'Ombre dans le Warp', resume: 'Le vaisseau traverse une région d\'un silence inexplicable ; le navigateur peine à voir l\'Astronomican et tout l\'équipage ressent la crainte profonde d\'être traqué.', page: 92 }),
  Object.freeze({ min: 56, max: 60, id: 'leviathan-warp', nom: 'Léviathan Warp', resume: 'Une créature d\'une taille inimaginable apparaît aux scanners, nageant parallèlement au vaisseau comme sur le sillage du champ Geller.', page: 92 }),
  Object.freeze({ min: 61, max: 65, id: 'acier-en-chair', nom: 'Acier changé en chair', resume: 'La vision de l\'équipage oscille entre le vaisseau normal et une version tordue dont toute la coque est de chair frémissante.', page: 92 }),
  Object.freeze({ min: 66, max: 70, id: 'gout-tordu', nom: 'Goût tordu', resume: 'Les énergies du Warp brouillent les signaux électrochimiques : chaque sensation gagne une saveur étrangère.', page: 92 }),
  Object.freeze({ min: 71, max: 75, id: 'chiens-spectraux', nom: 'Chiens spectraux', resume: 'Les couloirs résonnent de griffes qui courent et d\'aboiements lointains, sans aucune présence détectable ; les animaux à bord fuient ou meurent de terreur.', page: 92 }),
  Object.freeze({ min: 76, max: 80, id: 'vision-inversee', nom: 'Vision inversée', resume: 'L\'énergie psychique frappe le champ Geller et déforme la vision de ceux à bord en vagues de couleurs inversées, sauf pour les yeux augmétiques chanceux.', page: 92 }),
  Object.freeze({ min: 81, max: 85, id: 'vaisseau-fantome', nom: 'Vaisseau fantôme', resume: 'Les scanners détectent un autre vaisseau à proximité, mais aucune communication n\'est possible et nul ne le voit par les hublots.', page: 92 }),
  Object.freeze({ min: 86, max: 90, id: 'lueur-irreelle', nom: 'Lueur irréelle', resume: 'Les énergies du Warp empreignent certaines parties du pont d\'une aura lambente de couleurs changeantes, qui s\'efface à la sortie du Warp.', page: 92 }),
  Object.freeze({ min: 91, max: 95, id: 'charge-angoissante', nom: 'Charge angoissante', resume: 'Une charge statique recouvre le vaisseau ; l\'équipage hésite à toucher aux commandes et aux appareils, de peur des décharges douloureuses.', page: 92 }),
  Object.freeze({ min: 96, max: 100, id: 'tremblement-du-geller', nom: 'Tremblement du Geller', resume: 'Le vaisseau frémit quand son champ Geller vacille ; des filaments du Warp tendent vers lui mais sont tranchés quand le champ repart.', page: 92 })
]);

/**
 * Tables Medicae MRG (p. 104-105) : variante fidèle au MRG des soins de Core p. 156-157
 * (qui reste la table Core). 4 qualités (`pauvre`, `standard`, `bon`, `excellent`) x 7 actes :
 * `{ id, nom, cout, test: { competence, carac, difficulte }, issueTypique, delaiRetrait?, page }`.
 * Coûts en affichage seul. Libellés de difficulté du livre : Challenging (+0) -> 'intermediaire',
 * Routine (+20) -> 'accessible', Easy (+40) -> 'facile', Difficult (-10) -> 'difficile',
 * Hard (-20) -> 'ardu' (vocabulaire DIFFICULTES de regles.js, p. 188).
 */
export const TABLES_MEDICAE_MRG = Object.freeze({
  pauvre: Object.freeze([
    Object.freeze({ id: 'soigner-blessures', nom: 'Soigner les blessures', cout: '100', test: Object.freeze({ competence: 'Medicae', carac: 'Int', difficulte: 'intermediaire' }), issueTypique: 'Soigne 3 blessures (DR + 3).', page: 104 }),
    Object.freeze({ id: 'traiter-maladie', nom: 'Traiter une maladie', cout: '25-125', test: Object.freeze({ competence: 'Medicae', carac: 'Int', difficulte: 'intermediaire' }), issueTypique: 'Symptômes traités, mais un examen ultérieur peut être nécessaire (diagnostic puis prescription).', page: 104 }),
    Object.freeze({ id: 'soins-de-fortune', nom: 'Soins de fortune', cout: '100', test: Object.freeze({ competence: null, carac: null, difficulte: null, note: 'Colonne Traitement de la table des blessures critiques concernée (Core p. 358-361).' }), issueTypique: 'La blessure critique n\'est plus non traitée.', page: 104 }),
    Object.freeze({ id: 'os-casse-mineur', nom: 'Os cassé (mineur)', cout: '100', test: Object.freeze({ competence: 'Medicae', carac: 'Int', difficulte: 'difficile' }), issueTypique: 'La blessure critique est retirée.', page: 104 }),
    Object.freeze({ id: 'os-casse-majeur', nom: 'Os cassé (majeur)', cout: '200', test: Object.freeze({ competence: 'Medicae', carac: 'Int', difficulte: 'difficile' }), issueTypique: 'La blessure critique n\'est plus non traitée.', delaiRetrait: 'deux semaines', page: 104 }),
    Object.freeze({ id: 'amputation', nom: 'Amputation', cout: '200', test: Object.freeze({ competence: 'Medicae', carac: 'Int', difficulte: 'ardu' }), issueTypique: 'Amputation réalisée avec succès.', page: 104 }),
    Object.freeze({ id: 'installation-augmetique', nom: 'Installation d\'augmétique', cout: '300 + coût de l\'augmétique', test: Object.freeze({ competence: 'Tech (Augmétiques)', carac: 'Int', difficulte: 'ardu' }), issueTypique: 'Procédure réussie, mais la nouvelle bionique dysfonctionne parfois.', page: 104 })
  ]),
  standard: Object.freeze([
    Object.freeze({ id: 'soigner-blessures', nom: 'Soigner les blessures', cout: '200', test: Object.freeze({ competence: 'Medicae', carac: 'Int', difficulte: 'accessible' }), issueTypique: 'Soigne 6 blessures (DR + 6).', page: 105 }),
    Object.freeze({ id: 'traiter-maladie', nom: 'Traiter une maladie', cout: '50-250', test: Object.freeze({ competence: 'Medicae', carac: 'Int', difficulte: 'accessible' }), issueTypique: 'Symptômes traités, mais un examen ultérieur peut être nécessaire (diagnostic puis prescription).', page: 105 }),
    Object.freeze({ id: 'soins-de-fortune', nom: 'Soins de fortune', cout: '200', test: Object.freeze({ competence: null, carac: null, difficulte: null, note: 'Colonne Traitement de la table des blessures critiques concernée (Core p. 358-361).' }), issueTypique: 'La blessure critique n\'est plus non traitée.', page: 105 }),
    Object.freeze({ id: 'os-casse-mineur', nom: 'Os cassé (mineur)', cout: '200', test: Object.freeze({ competence: 'Medicae', carac: 'Int', difficulte: 'intermediaire' }), issueTypique: 'La blessure critique est retirée.', page: 105 }),
    Object.freeze({ id: 'os-casse-majeur', nom: 'Os cassé (majeur)', cout: '400', test: Object.freeze({ competence: 'Medicae', carac: 'Int', difficulte: 'intermediaire' }), issueTypique: 'La blessure critique n\'est plus non traitée.', delaiRetrait: 'deux semaines', page: 105 }),
    Object.freeze({ id: 'amputation', nom: 'Amputation', cout: '400', test: Object.freeze({ competence: 'Medicae', carac: 'Int', difficulte: 'difficile' }), issueTypique: 'Amputation réalisée avec succès.', page: 105 }),
    Object.freeze({ id: 'installation-augmetique', nom: 'Installation d\'augmétique', cout: '600 + coût de l\'augmétique', test: Object.freeze({ competence: 'Tech (Augmétiques)', carac: 'Int', difficulte: 'difficile' }), issueTypique: 'Procédure réussie, mais la nouvelle bionique démange constamment.', page: 105 })
  ]),
  bon: Object.freeze([
    Object.freeze({ id: 'soigner-blessures', nom: 'Soigner les blessures', cout: '600', test: Object.freeze({ competence: 'Medicae', carac: 'Int', difficulte: 'accessible' }), issueTypique: 'Soigne 9 blessures (DR + 6).', note: 'Coquille interne du livre (MRG p. 105) : la colonne Test imprime « soigne DR + 6 blessures » mais l\'issue typique imprimée est « soigne 9 blessures » ; les deux valeurs sont reportées telles quelles.', page: 105 }),
    Object.freeze({ id: 'traiter-maladie', nom: 'Traiter une maladie', cout: '150-750', test: Object.freeze({ competence: 'Medicae', carac: 'Int', difficulte: 'accessible' }), issueTypique: 'Le professionnel reconnaît et traite la plupart des maladies.', page: 105 }),
    Object.freeze({ id: 'soins-de-fortune', nom: 'Soins de fortune', cout: '600', test: Object.freeze({ competence: null, carac: null, difficulte: null, note: 'Colonne Traitement de la table des blessures critiques concernée (Core p. 358-361).' }), issueTypique: 'La blessure critique n\'est plus non traitée.', page: 105 }),
    Object.freeze({ id: 'os-casse-mineur', nom: 'Os cassé (mineur)', cout: '600', test: Object.freeze({ competence: 'Medicae', carac: 'Int', difficulte: 'accessible' }), issueTypique: 'La blessure critique est retirée.', page: 105 }),
    Object.freeze({ id: 'os-casse-majeur', nom: 'Os cassé (majeur)', cout: '1 200', test: Object.freeze({ competence: 'Medicae', carac: 'Int', difficulte: 'intermediaire' }), issueTypique: 'La blessure critique n\'est plus non traitée.', delaiRetrait: 'une semaine', page: 105 }),
    Object.freeze({ id: 'amputation', nom: 'Amputation', cout: '1 200', test: Object.freeze({ competence: 'Medicae', carac: 'Int', difficulte: 'intermediaire' }), issueTypique: 'Amputation réalisée avec succès.', page: 105 }),
    Object.freeze({ id: 'installation-augmetique', nom: 'Installation d\'augmétique', cout: '1 800 + coût de l\'augmétique', test: Object.freeze({ competence: 'Tech (Augmétiques)', carac: 'Int', difficulte: 'intermediaire' }), issueTypique: 'Procédure réussie.', page: 105 })
  ]),
  excellent: Object.freeze([
    Object.freeze({ id: 'soigner-blessures', nom: 'Soigner les blessures', cout: '1 200', test: Object.freeze({ competence: 'Medicae', carac: 'Int', difficulte: 'facile' }), issueTypique: 'Soigne 12 blessures (DR + 9).', page: 105 }),
    Object.freeze({ id: 'traiter-maladie', nom: 'Traiter une maladie', cout: '300-1 500', test: Object.freeze({ competence: 'Medicae', carac: 'Int', difficulte: 'facile' }), issueTypique: 'Le professionnel reconnaît et traite la plupart des maladies.', page: 105 }),
    Object.freeze({ id: 'soins-de-fortune', nom: 'Soins de fortune', cout: '1 200', test: Object.freeze({ competence: null, carac: null, difficulte: null, note: 'Colonne Traitement de la table des blessures critiques concernée (Core p. 358-361).' }), issueTypique: 'La blessure critique n\'est plus non traitée.', page: 105 }),
    Object.freeze({ id: 'os-casse-mineur', nom: 'Os cassé (mineur)', cout: '1 200', test: Object.freeze({ competence: 'Medicae', carac: 'Int', difficulte: 'facile' }), issueTypique: 'La blessure critique est retirée.', page: 105 }),
    Object.freeze({ id: 'os-casse-majeur', nom: 'Os cassé (majeur)', cout: '2 400', test: Object.freeze({ competence: 'Medicae', carac: 'Int', difficulte: 'facile' }), issueTypique: 'La blessure critique n\'est plus non traitée.', delaiRetrait: 'quelques jours', page: 105 }),
    Object.freeze({ id: 'amputation', nom: 'Amputation', cout: '2 400', test: Object.freeze({ competence: 'Medicae', carac: 'Int', difficulte: 'accessible' }), issueTypique: 'Amputation réalisée avec succès.', page: 105 }),
    Object.freeze({ id: 'installation-augmetique', nom: 'Installation d\'augmétique', cout: '3 600 + coût de l\'augmétique', test: Object.freeze({ competence: 'Tech (Augmétiques)', carac: 'Int', difficulte: 'accessible' }), issueTypique: 'Procédure réussie.', page: 105 })
  ])
});

/**
 * Table des services de communication (MRG p. 107) : 9 méthodes en 3 portées
 * (`portee` : 'planetes' | 'systeme' | 'inter-systemes'). Coûts en affichage seul (peuvent
 * représenter des efforts, faveurs ou pots-de-vin plutôt que des solaires, p. 107).
 * Alignement des coûts lu dans l\'extraction raw, p. 107.
 */
export const TABLE_SERVICES_COMMS = Object.freeze([
  Object.freeze({ id: 'chiffre', nom: 'Chiffre', portee: 'planetes', factions: Object.freeze(['administratum']), cout: 300, page: 107 }),
  Object.freeze({ id: 'relais-vox-locaux', nom: 'Relais vox locaux', portee: 'planetes', factions: Object.freeze(['mechanicus', 'astra-militarum']), cout: 100, page: 107 }),
  Object.freeze({ id: 'courrier-personnel', nom: 'Courrier personnel', portee: 'planetes', factions: Object.freeze(['administratum', 'infractionnistes']), cout: 50, page: 107 }),
  Object.freeze({ id: 'faisceau-serre-satellite', nom: 'Faisceau serré par satellite', portee: 'systeme', factions: Object.freeze(['mechanicus']), cout: 2000, page: 107 }),
  Object.freeze({ id: 'relais-vox-systeme', nom: 'Relais vox du système', portee: 'systeme', factions: Object.freeze(['flotte-imperiale', 'astra-militarum']), cout: 1000, page: 107 }),
  Object.freeze({ id: 'choeur-astropathique', nom: 'Chœur astropathique', portee: 'inter-systemes', factions: Object.freeze(['astra-telepathica']), cout: 6000, page: 107 }),
  Object.freeze({ id: 'astropath-personnel', nom: 'Astropath personnel', portee: 'inter-systemes', factions: Object.freeze(['astra-telepathica']), cout: 8000, page: 107 }),
  Object.freeze({ id: 'livraison-voidship', nom: 'Livraison par vaisseau (avec courrier)', portee: 'inter-systemes', factions: Object.freeze(['flotte-imperiale']), cout: 4000, page: 107 }),
  Object.freeze({ id: 'relais-voidship', nom: 'Relais par vaisseau (message diffusé)', portee: 'inter-systemes', factions: Object.freeze(['flotte-imperiale']), cout: 400, page: 107 })
]);

/**
 * Délai d'une recherche d'archives (MRG p. 108) : `1d10 - Influence du Patron - Influence
 * personnelle` jours ; si le total est <= 1, retour en « quelques heures » (`delaiMinimal`) ;
 * sur un 10 naturel au dé, relance bureaucratique de +1d10 jours (`relance`). Dés injectés
 * via `des` (`lancer('1d10')`), un appel par dé. Renvoie `{ jet, total, jours, delaiMinimal, relance }`.
 */
export function delaiRechercheArchive({ influencePatron = 0, influencePersonnelle = 0 } = {}, des = null) {
  const ip = Math.trunc(Number(influencePatron) || 0);
  const ipe = Math.trunc(Number(influencePersonnelle) || 0);
  const jet = lancerDes(des, '1d10', { motif: 'recherche-archive', influencePatron: ip, influencePersonnelle: ipe });
  if (!Number.isInteger(jet) || jet < 1 || jet > 10) throw new RangeError(`1d10 hors de 1..10 : ${jet} (MRG p. 108)`);
  const total = jet - ip - ipe;
  const delaiMinimal = total <= 1; // « quelques heures » si 1 ou moins, MRG p. 108
  let relance = 0;
  if (jet === 10) {
    // 10 naturel : retard bureaucratique, on relance 1d10 et on étend d'autant (MRG p. 108).
    relance = lancerDes(des, '1d10', { motif: 'recherche-archive-relance', jetInitial: jet });
    if (!Number.isInteger(relance) || relance < 1 || relance > 10) throw new RangeError(`1d10 de relance hors de 1..10 : ${relance} (MRG p. 108)`);
  }
  const jours = (delaiMinimal ? 0 : total) + relance;
  return { jet, influencePatron: ip, influencePersonnelle: ipe, total, delaiMinimal, relance, jours };
}

/**
 * Table de la légalité locale (MRG p. 117) : 4 paliers `{ id, nom, mondesTypiques, regles, page }`.
 */
export const TABLE_LEGALITE_LOCALE = Object.freeze([
  Object.freeze({ id: 'sanctifiee', nom: 'Sanctifiée', mondesTypiques: 'Mondes-reliques, niveaux supérieurs des ruches', regles: Object.freeze(['La plupart des niveaux et quartiers sont verrouillés, contrôles de sécurité réguliers et cargaisons minutieusement inspectées avec permis nombreux.', 'Comportement antisocial et parole hérétique ouverte attirent l\'attention et sont réprimés.', 'Stupéfiants et substances douteuses interdits en public hors rituels sanctionnés.', 'Port d\'armes interdit en public sauf armes cérémonielles.', 'Hébergement de hauts gradés de l\'Adeptus Terra et gardes du corps disponibles avec les permis ad hoc.']), page: 117 }),
  Object.freeze({ id: 'controlee', nom: 'Contrôlée', mondesTypiques: 'Mondes-forges, niveaux centraux des ruches', regles: Object.freeze(['Les autorités patrouillent régulièrement la plupart des niveaux et quartiers.', 'Le comportement antisocial attire l\'attention et est réprimé en cas de dommages visibles.', 'Certains stupéfiants et substances douteuses sont interdits.', 'Petites armes de poing et armes de mêlée discrètes généralement tolérées ; armes dissimulées problématiques, voire interdites.', 'Writs et autorisations exigés pour les armes lourdes.', 'Armes et équipement militaires attirent l\'attention si des civils non uniformés les manipulent.']), page: 117 }),
  Object.freeze({ id: 'permissive', nom: 'Permissive', mondesTypiques: 'Mondes agricoles, mondes féodaux, niveaux inférieurs des ruches', regles: Object.freeze(['Poste local ou forteresse de patrouille, rarement de ronde, mais peut être appelé pour enquêter.', 'Dans certains cas, la population doit se défendre jusqu\'à l\'arrivée des renforts officiels.', 'La plupart des armes n\'attirent pas l\'attention, sauf arsenaux pouvant rivaliser avec les institutions impériales locales.', 'La plupart des comportements étranges ou activités illégales sont ignorés.']), page: 117 }),
  Object.freeze({ id: 'sans-loi', nom: 'Sans loi', mondesTypiques: 'Mondes de mort, mondes féraux, sprawls de ruches', regles: Object.freeze(['Pratiquement aucune présence des autorités, qui peuvent être appelées d\'une caserne ou d\'une colonie voisine.', 'La police a mieux à faire que de réprimer comportements antisociaux et stupéfiants illégaux ailleurs.', 'Porter des armes ne soulève aucune question ; les désarmés peuvent paraître suspects.', 'Certaines zones sans loi exigent le port d\'une arme personnelle pour la sécurité.']), page: 117 })
]);

/**
 * Table 1d10 des complications environnementales en véhicule (MRG p. 121) :
 * `{ min, max, id, nom, resume, page }`.
 */
export const TABLE_COMPLICATIONS_VEHICULE = Object.freeze([
  Object.freeze({ min: 1, max: 1, id: 'route-brisee', nom: 'Route brisée', resume: 'Un éboulement rocheux ou une maçonnerie tombée couvre la route ; explosifs ou gros travaux pour dégager, bruyamment.', page: 121 }),
  Object.freeze({ min: 2, max: 2, id: 'secteur-envahi', nom: 'Secteur envahi ou surpeuplé', resume: 'Le véhicule doit traverser une zone densément végétalisée ou surpeuplée ; comment dégage-t-on la voie ?', page: 121 }),
  Object.freeze({ min: 3, max: 3, id: 'embuscade-checkpoint', nom: 'Embuscade ou checkpoint ennemi', resume: 'L\'ennemi a dressé une embuscade avec véhicules cassés et barricades pour enfermer les véhicules qui arrivent ; le groupe remarque-t-il à temps ? Peut-il ruser pour passer ?', page: 121 }),
  Object.freeze({ min: 4, max: 4, id: 'meteo-extreme', nom: 'Météo extrême ou conditions difficiles', resume: 'Pluie ou neige battante, retombées radioactives ou gaz nocifs : rester à l\'intérieur, visibilité très réduite (Danger ou Occulté).', page: 121 }),
  Object.freeze({ min: 5, max: 5, id: 'pont-long', nom: 'Pont long', resume: 'Un profond ravin ; l\'unique passage est un pont étroit, rendu instable par une bataille ou un désastre passés.', page: 121 }),
  Object.freeze({ min: 6, max: 6, id: 'patrouille-ennemie', nom: 'Patrouille ennemie', resume: 'Des ennemis surgissent sur de petits véhicules rapides ; assez de temps pour se cacher, ou en profiter pour frapper les premiers ? Combat ou fuite ?', page: 121 }),
  Object.freeze({ min: 7, max: 7, id: 'champ-de-mines', nom: 'Champ de mines', resume: 'Le terrain en avant est couvert d\'épaves et de cratères minés ; traversée prudente ou long détour ?', page: 121 }),
  Object.freeze({ min: 8, max: 8, id: 'survivants', nom: 'Survivants', resume: 'Un groupe de survivants en détresse demande de l\'aide ; peut-on leur faire confiance et se le permettre, au risque de compromettre la mission ?', page: 121 }),
  Object.freeze({ min: 9, max: 9, id: 'tireur-embusque', nom: 'Tireur embusqué', resume: 'Un sniper tire des coups de feu sur le véhicule et son équipage depuis la distance ; riposter, fuir, ou signaler la position du groupe ?', page: 121 }),
  Object.freeze({ min: 10, max: 10, id: 'long-tunnel', nom: 'Long tunnel', resume: 'La route mène à un long tunnel ou un profond ravin sombre : obscurité totale, terrain inconnu, qui sait ce qui s\'y cache.', page: 121 })
]);

/**
 * Registre des tables MRG à tirage de dés : `{ de: 'd10' | 'd100', entrees, page }`.
 * `consulterTableMRG(nomTable, jet)` consulte directement ; `tirerTableMRG` tire le dé
 * via `des` quand `jet` n'est pas fourni (un appel par dé).
 */
export const TABLES_MRG = Object.freeze({
  'types-voidship': Object.freeze({ de: 'd10', entrees: TABLE_TYPES_VOIDSHIP, page: 89 }),
  'rencontres-passagers': Object.freeze({ de: 'd100', entrees: TABLE_RENCONTRES_PASSAGERS, page: 90 }),
  'rencontres-vaisseaux': Object.freeze({ de: 'd100', entrees: TABLE_RENCONTRES_VAISSEAUX, page: 91 }),
  'rencontres-warp': Object.freeze({ de: 'd100', entrees: TABLE_RENCONTRES_WARP, page: 92 }),
  'complications-vehicule': Object.freeze({ de: 'd10', entrees: TABLE_COMPLICATIONS_VEHICULE, page: 121 }),
  'boons-liabilities-decantus': Object.freeze({ de: 'd10', entrees: TABLE_BOONS_LIABILITES_DECANTUS, page: 124 })
});

/** Tables de rencontres d'un voyage : le modificateur de transit du vaisseau s'y ajoute (MRG p. 88). */
export const TABLES_AVEC_TRANSIT = Object.freeze(['rencontres-passagers', 'rencontres-vaisseaux', 'rencontres-warp']);

/** Consulte une table MRG à tirage pour un jet donné ; RangeError si table inconnue ou jet hors entrées. */
export function consulterTableMRG(nomTable, jet) {
  const t = TABLES_MRG[nomTable];
  if (!t) throw new RangeError(`Table MRG inconnue : ${nomTable}`);
  const j = t.de === 'd10' ? Math.trunc(Number(jet)) : normaliserJet(jet);
  const entree = t.entrees.find(e => j >= e.min && j <= e.max);
  if (!entree) throw new RangeError(`Aucune entrée pour le jet ${j} sur la table MRG « ${nomTable} »`);
  return entree;
}

/**
 * Tirage pur sur une table MRG à dés (voidship p. 89-92, complications p. 121, table d10
 * de Decantus p. 124) : `jet` fourni directement, sinon le dé est demandé à `des`
 * (`lancer('1d10')` ou `d100(...)`, un appel par dé). Renvoie `{ table, jet, entree }`.
 */
export function tirerTableMRG(nomTable, { jet = null, modificateur = 0 } = {}, des = null) {
  const t = TABLES_MRG[nomTable];
  if (!t) throw new RangeError(`Table MRG inconnue : ${nomTable}`);
  const j = (jet !== null && jet !== undefined)
    ? (t.de === 'd10' ? Math.trunc(Number(jet)) : normaliserJet(jet))
    : (t.de === 'd10' ? lancerDes(des, '1d10', { motif: `table-mrg:${nomTable}` }) : d100(des, { motif: `table-mrg:${nomTable}` }));
  // p. 88 : le modificateur de transit du vaisseau s'ajoute au jet des trois tables de rencontres, qui vont de
  // 01 à 00 : un total au-delà est ramené à la première ou à la dernière entrée.
  const modif = TABLES_AVEC_TRANSIT.includes(nomTable) ? Math.trunc(Number(modificateur) || 0) : 0;
  const total = modif ? Math.max(1, Math.min(100, j + modif)) : j;
  return { table: nomTable, jet: j, ...(modif ? { modificateur: modif, total } : {}), entree: consulterTableMRG(nomTable, total) };
}


// ---------------------------------------------------------------------------
// Inquisition Player's Guide : Subtilité, Réquisitions et Crise de foi
// (IPG p. 25, 33, 35-36, 98-99, 116-124)
// ---------------------------------------------------------------------------

/**
 * Les 4 paliers de Subtilité (IPG p. 117) : `discret` 10-8, `suspect` 7-5, `ouvert` 4-2,
 * `expose` 1. La note de Subtilité est bornée 1..10 (IPG p. 118). `techniquesClandestines` /
 * `techniquesOstentatoires` = modificateurs des tests de dissimulation / d'intimidation
 * (p. 117, 119-122) ; `influencePatron` = effet de l'usage de l'Influence du Patron (p. 117).
 * Au niveau `expose`, la note est verrouillée à 1 jusqu'à la fin de la mission (p. 122).
 */
export const NIVEAUX_SUBTILITE = Object.freeze([
  Object.freeze({ min: 8, max: 10, id: 'discret', nom: 'Discret', nomLivre: 'Covert', page: 117, techniquesClandestines: '+1 DR', techniquesOstentatoires: 'Désavantage', influencePatron: '-1 Subtilité en utilisant l\'Influence du Patron', resume: 'Nul ne sait que des agents de l\'Inquisition opèrent dans la région ; le groupe agit dans l\'ombre (IPG p. 117, 119).' }),
  Object.freeze({ min: 5, max: 7, id: 'suspect', nom: 'Suspect', nomLivre: 'Suspicious', page: 117, techniquesClandestines: '-1 DR', techniquesOstentatoires: '+1 DR', influencePatron: '-1 Subtilité en utilisant l\'Influence du Patron', resume: 'Une partie perceptive de la population sait que l\'Inquisition opère dans la région et certains pensent le groupe être ses agents (IPG p. 117, 120).' }),
  Object.freeze({ min: 2, max: 4, id: 'ouvert', nom: 'Ouvert', nomLivre: 'Overt', page: 117, techniquesClandestines: 'Désavantage', techniquesOstentatoires: 'Avantage', influencePatron: 'Aucun effet', resume: 'Rumeurs abondantes : presque tout le monde sait que le groupe est constitué d\'agents de l\'Inquisition (IPG p. 117, 121).' }),
  Object.freeze({ min: 1, max: 1, id: 'expose', nom: 'Exposé', nomLivre: 'Exposed', page: 117, techniquesClandestines: 'Désavantage et -1 DR', techniquesOstentatoires: 'Avantage et +1 DR', influencePatron: '+1 DR sur les tests utilisant l\'Influence du Patron', verrou: true, resume: 'Tout le monde sait que le groupe est constitué d\'agents de l\'Inquisition ; la note reste à 1 quoi que fasse le groupe jusqu\'à la fin de la mission (IPG p. 117, 122).' })
]);

/**
 * Checklist d'ajustement de la Subtilité (IPG p. 117, 124) : à la fin de chaque rencontre,
 * le MJ répond à 3 questions ; chaque « oui » négatif vaut -1, le positif +1 (max +1,
 * les négatifs étant calculés d'abord, net borné -2..+1, p. 123-124).
 */
export const CHECKLIST_SUBTILITE = Object.freeze({
  questions: Object.freeze([
    Object.freeze({ id: 'temoins', effet: -1, page: 117, resume: 'Le groupe a-t-il été observé en train de faire quelque chose qui diminue la Subtilité (montrer la rosette, utiliser l\'Influence du Patron, révéler son allégeance à l\'Inquisition, technologie xenos avérée, pouvoirs psychiques ostentatoires, questions suspectes) ? -> -1 (IPG p. 117, 124).' }),
    Object.freeze({ id: 'preuves', effet: -1, page: 117, resume: 'Le groupe a-t-il laissé des preuves pertinentes qui diminuent la Subtilité (dégâts matériels, traces d\'effraction, munitions tirées, outils clandestins, cadavres, traces hérétiques/xenos/démoniaques) ? -> -1 (IPG p. 117, 124).' }),
    Object.freeze({ id: 'positif', effet: +1, page: 117, resume: 'Le groupe a-t-il fait quelque chose pour augmenter la Subtilité (supprimer l\'information, fabriquer des preuves trompeuses, influencer des témoins ou une autorité locale, éliminer furtivement ses ennemis) ? -> +1 (IPG p. 117, 124).' })
  ]),
  netMin: -2,
  netMax: 1,
  page: 117
});

/**
 * Active (ou désactive) l'option Subtilité sur la campagne : `campagne.subtilite =
 * { actif, note }`, note bornée 1..10 (IPG p. 118, défaut 10 = Discret). Si le Patron a le
 * Boon « Phare de jugement », la note est plafonnée à 7 à l'activation (jamais Discrète,
 * IPG p. 33). Option désactivée par défaut : tant que `campagne.subtilite?.actif !== true`,
 * aucun effet de Subtilité ne s'applique. Renvoie un nouvel état de campagne.
 */
export function activerSubtilite(campagne, { actif = true, note = campagne.subtilite?.note ?? 10 } = {}) {
  const n = Math.trunc(Number(note));
  if (!Number.isInteger(n) || n < 1 || n > 10) throw new RangeError(`Note de Subtilité hors de 1..10 : ${note} (IPG p. 118)`);
  // p. 33 : Phare de jugement, la Subtilité ne peut jamais être Discrète (plafond 7).
  const noteFinale = patronABoun(campagne, 'beacon-of-judgement') ? Math.min(n, 7) : n;
  const etat = { ...clone(campagne), subtilite: { actif: Boolean(actif), note: noteFinale } };
  etat.journal = [...(etat.journal ?? []), { type: 'subtilite', actif: Boolean(actif), note: noteFinale }];
  return etat;
}

/** Consulte le palier de Subtilité d'une note (1..10) ; RangeError hors de 1..10 (IPG p. 117-118). */
export function consulterNiveauSubtilite(note) {
  const n = Math.trunc(Number(note));
  if (!Number.isInteger(n) || n < 1 || n > 10) throw new RangeError(`Note de Subtilité hors de 1..10 : ${note} (IPG p. 118)`);
  const trouve = NIVEAUX_SUBTILITE.find(p => n >= p.min && n <= p.max);
  if (!trouve) throw new RangeError(`Aucun niveau de Subtilité pour la note ${n} (IPG p. 117)`);
  return trouve;
}

/** Le Patron possède-t-il ce Boon ? */
function patronABoun(campagne, boonId) {
  return (campagne.patron?.boons ?? []).includes(boonId);
}

/** IPG p. 33 : avec le Boon « Phare de jugement », la Subtilité est plafonnée à 7 (jamais Discrète). */
function plafonnerSubtilite(campagne, note) {
  return patronABoun(campagne, 'beacon-of-judgement') ? Math.min(note, 7) : note;
}

/**
 * Ajuste la note de Subtilité de `delta` (motif consigné dans le journal), bornée 1..10
 * (IPG p. 118). Si l'option est éteinte (`campagne.subtilite?.actif !== true`), aucun
 * effet : renvoie une copie inchangée. Verrou (IPG p. 122) : à 1 (Exposé), la note ne peut
 * plus monter jusqu'à la fin de la mission, sauf `forcer: true`. Plafond (IPG p. 33) : si le
 * Patron a le Boon « Phare de jugement », la note est plafonnée à 7 (jamais Discret).
 * Renvoie un nouvel état de campagne.
 */
export function ajusterSubtilite(campagne, delta, motif, { forcer = false } = {}) {
  const s = campagne.subtilite;
  if (s?.actif !== true) return campagne; // une commande vide ferait perdre le rétablissement
  const brut = Math.trunc(Number(delta) || 0);
  const avant = Math.trunc(Number(s.note ?? 10));
  let apres = Math.max(1, Math.min(10, avant + brut)); // bornée 1..10, IPG p. 118
  let verrou = false;
  // p. 122 : à 1 (Exposé), la Subtilité ne peut plus augmenter jusqu'à la fin de la mission.
  if (avant <= 1 && apres > 1 && !forcer) { apres = 1; verrou = true; }
  // p. 33 : Phare de jugement, la Subtilité ne peut jamais atteindre Discret (plafond 7).
  apres = plafonnerSubtilite(campagne, apres);
  const etat = { ...clone(campagne), subtilite: { ...s, note: apres } };
  etat.journal = [...(etat.journal ?? []), { type: 'subtilite', delta: brut, avant, apres, verrou, motif: String(motif ?? '') }];
  return etat;
}

/**
 * Applique la checklist de Subtilité (IPG p. 117, 123-124) : `{ temoins, preuves, positif }`
 * (booléens) ; les négatifs (-1 chacun) sont appliqués d'abord, puis le +1 maximum, pour un
 * net borné -2..+1. Si l'option est éteinte, aucun effet. Renvoie un nouvel état.
 */
export function appliquerChecklistSubtilite(campagne, { temoins = false, preuves = false, positif = false } = {}, motif = 'checklist-subtilite') {
  const s = campagne.subtilite;
  if (s?.actif !== true) return campagne; // une commande vide ferait perdre le rétablissement
  let net = (temoins ? -1 : 0) + (preuves ? -1 : 0) + (positif ? +1 : 0);
  net = Math.max(CHECKLIST_SUBTILITE.netMin, Math.min(CHECKLIST_SUBTILITE.netMax, net)); // -2..+1, p. 123-124
  return ajusterSubtilite(campagne, net, motif);
}

/**
 * Jauge la Subtilité (IPG p. 118) : test secret (par défaut Rapport (Questionnement) Intermédiaire
 * (+0), difficulté au choix du MJ) dont le jet d100 est fourni par `des`. Succès -> le MJ
 * révèle le niveau actuel ; échec -> fausse information (note présentée comme inchangée) ;
 * maladresse (99-00, p. 188) -> -1 Subtilité. Si l'option est éteinte, aucun dé n'est tiré
 * et aucun effet ne s'applique.
 * Renvoie `{ campagne, resultat, actif, niveau, fausseInformation, maladresse }`.
 */
export function jaugerSubtilite(campagne, { participant = null, competence = 'Rapport (Questionnement)', carac = 'Soc', seuil = null, difficulte = 'intermediaire', bonusDR = 0, avantages = [], desavantages = [] } = {}, des = null) {
  const s = campagne.subtilite;
  if (s?.actif !== true) {
    return { campagne, resultat: null, actif: false, niveau: null, fausseInformation: false, maladresse: false };
  }
  const persoId = participant?.id ?? participant?.nom ?? null;
  const seuilEffectif = (seuil !== null && seuil !== undefined && Number.isFinite(Number(seuil))) ? Number(seuil) : seuilParticipant(participant, competence, carac);
  const jet = d100(des, { motif: 'jauger-subtilite', participant: persoId ?? undefined, competence });
  const resultat = prevoirTest({ seuil: seuilEffectif, jet, difficulte, avantages, desavantages, bonusDR });
  const note = Math.trunc(Number(s.note ?? 10));
  const niveau = consulterNiveauSubtilite(note);
  // p. 188 : maladresse = 99-00 ; les doubles ne comptent qu'en Mêlée et au Tir (p. 213).
  const maladresse = resultat.maladresseAuto;
  let etat = {
    ...clone(campagne),
    journal: [...(campagne.journal ?? []), { type: 'jauger-subtilite', participant: persoId, competence, seuil: seuilEffectif, resultat: clone(resultat) }]
  };
  // p. 118 : une maladresse fait diminuer la Subtilité de -1.
  if (maladresse) etat = ajusterSubtilite(etat, -1, 'maladresse-jauger-subtilite');
  return {
    campagne: etat,
    resultat,
    actif: true,
    // succès -> niveau réel révélé ; échec -> fausse information (IPG p. 118).
    niveau: resultat.reussi ? { note, id: niveau.id, nom: niveau.nom } : null,
    fausseInformation: !resultat.reussi,
    maladresse
  };
}

/**
 * Réquisition inquisitionienne (IPG p. 98-99) : test de Rapport (compétence `competence`,
 * défaut 'Rapport') modifié par l'Influence — personnelle, ou du Patron (`utiliserPatron`),
 * ou via l'Autorité illimitée (`autoriteIllimitee`, IPG p. 25 : Influence du Patron avec
 * l'Inquisition, doublée avec le Phare de jugement p. 33). Le jet d100 est fourni par `des`.
 * Succès -> la ressource demandée (`ressource`) est accordée. Si la Subtilité est active :
 * -1 en Discret/Suspect sur usage de l'Influence du Patron (IPG p. 117) ; en échec sur
 * Influence personnelle, le risque de baisse de Subtilité est signalé (IPG p. 99).
 * Renvoie `{ campagne, resultat, bonusDR, ressourceAccordee, deltaSubtilite, risqueBaisseSubtilite }`.
 */
export function resoudreRequisitionInquisition(campagne, { participant = null, factionId = null, utiliserPatron = false, autoriteIllimitee = false, contactId = null, competence = 'Rapport', carac = 'Soc', seuil = null, difficulte = 'intermediaire', bonusDR = 0, avantages = [], desavantages = [], ressource = '' } = {}, des = null) {
  if (!factionId) throw new RangeError('Une réquisition exige une factionId (la cible).');
  consulterFaction(factionId);
  const persoId = participant?.id ?? participant?.nom ?? null;
  const seuilEffectif = (seuil !== null && seuil !== undefined && Number.isFinite(Number(seuil))) ? Number(seuil) : seuilParticipant(participant, competence, carac);
  const bonus = bonusDRInfluence(campagne, { persoId, factionId, utiliserPatron, contactId, autoriteIllimitee });
  const jet = d100(des, { motif: 'requisition-inquisition', participant: persoId ?? undefined, factionId, competence });
  const resultat = prevoirTest({ seuil: seuilEffectif, jet, difficulte, avantages, desavantages, bonusDR: bonus + (Math.trunc(Number(bonusDR) || 0)) });
  let etat = {
    ...clone(campagne),
    journal: [...(campagne.journal ?? []), { type: 'requisition', factionId, participant: persoId, ressource: String(ressource ?? ''), competence, seuil: seuilEffectif, bonusDR: bonus, resultat: clone(resultat) }]
  };
  const subtiliteActive = campagne.subtilite?.actif === true;
  const niveau = subtiliteActive ? consulterNiveauSubtilite(campagne.subtilite.note ?? 10) : null;
  let deltaSubtilite = 0;
  // IPG p. 117 : utiliser l'Influence du Patron en Discret/Suspect diminue la Subtilité de -1.
  if (subtiliteActive && (utiliserPatron || autoriteIllimitee) && (niveau.id === 'discret' || niveau.id === 'suspect')) {
    etat = ajusterSubtilite(etat, -1, 'requisition-influence-patron');
    deltaSubtilite = -1;
  }
  // IPG p. 99 : un échec sur Influence personnelle menace de diminuer la Subtilité
  // (signalé uniquement si l'option Subtilité est active).
  const risqueBaisseSubtilite = subtiliteActive && !utiliserPatron && !autoriteIllimitee && !resultat.reussi;
  if (risqueBaisseSubtilite) {
    etat = { ...etat, journal: [...etat.journal, { type: 'requisition-risque-subtilite', factionId, participant: persoId, motif: 'échec sur Influence personnelle : risque de baisse de Subtilité (IPG p. 99)' }] };
  }
  return { campagne: etat, resultat, bonusDR: bonus, ressourceAccordee: resultat.reussi, deltaSubtilite, risqueBaisseSubtilite };
}

/**
 * Crise de foi (IPG p. 35) : retire la Liability `crisis-of-faith` du Patron (non
 * répétable), remplace sa Philosophie par `nouvellePhilosophie` (obligatoire quand le
 * Patron a une Philosophie ; elle doit appartenir à `PHILOSOPHIES_INQUISITION` et être
 * de l'axe opposé — l'axe suit la Philosophie), ajoute le Boon et la Liability de
 * remplacement choisis (`nouveauBoon`, `nouvelleLiability`), applique -1 Influence du
 * Patron avec l'Inquisition et +1 avec `factionGain` (au choix). Renvoie un nouvel état.
 */
export function declencherCriseDeFoi(campagne, { nouveauBoon = null, nouvelleLiability = null, factionGain = null, nouvellePhilosophie = null } = {}) {
  const patron = campagne.patron;
  if (!patron) throw new RangeError('La crise de foi exige un Patron défini.');
  const libs = patron.liabilities ?? [];
  if (!libs.includes('crisis-of-faith')) {
    throw new RangeError('Crise de foi non répétable : le Handicap « Crise de foi » n\'est pas sur la fiche du Patron (IPG p. 35).');
  }
  // p. 35 : la Crise de foi ne peut pas être réattribuée (« cannot retake this Liability »).
  if (nouvelleLiability && String(nouvelleLiability) === 'crisis-of-faith') {
    throw new RangeError('Crise de foi non reprenable : le Handicap « Crise de foi » ne peut pas être réattribué (IPG p. 35).');
  }
  let etat = clone(campagne);
  etat.patron = { ...patron, boons: [...(patron.boons ?? [])], liabilities: libs.filter(l => l !== 'crisis-of-faith') };
  // p. 35 : la Philosophie passe de puritaine à radicale ou l'inverse — la nouvelle
  // Philosophie remplace l'ancienne et l'axe en découle.
  const philoActuelle = PHILOSOPHIES_INQUISITION_COMPLETES.find(p => p.id === etat.patron.philosophie);
  const axeActuel = etat.patron.axe ?? philoActuelle?.axe ?? null;
  const philoAvant = etat.patron.philosophie ?? null;
  if (philoAvant) {
    if (!nouvellePhilosophie) {
      throw new RangeError(`Crise de foi : le Patron a une Philosophie (« ${philoActuelle?.nom ?? philoAvant} ») — nouvellePhilosophie est obligatoire, une Philosophie de l'axe opposé (IPG p. 35).`);
    }
    const nouvelle = PHILOSOPHIES_INQUISITION_COMPLETES.find(p => p.id === nouvellePhilosophie);
    if (!nouvelle) {
      throw new RangeError(`Nouvelle Philosophie inconnue : ${nouvellePhilosophie} (une des quatorze Philosophies de l'Inquisition, IPG p. 29-31 ; IGG p. 15-29).`);
    }
    if (axeActuel === nouvelle.axe) {
      throw new RangeError(`La nouvelle Philosophie « ${nouvelle.nom} » est de l'axe « ${nouvelle.axe} », pas de l'axe opposé « ${axeActuel === 'puritain' ? 'radical' : 'puritain'} » (IPG p. 35).`);
    }
    etat.patron.philosophie = nouvelle.id;
    etat.patron.axe = nouvelle.axe;
  } else if (nouvellePhilosophie) {
    const nouvelle = PHILOSOPHIES_INQUISITION_COMPLETES.find(p => p.id === nouvellePhilosophie);
    if (!nouvelle) {
      throw new RangeError(`Nouvelle Philosophie inconnue : ${nouvellePhilosophie} (une des quatorze Philosophies de l'Inquisition, IPG p. 29-31 ; IGG p. 15-29).`);
    }
    if (axeActuel === nouvelle.axe) {
      throw new RangeError(`La nouvelle Philosophie « ${nouvelle.nom} » est de l'axe « ${nouvelle.axe} », pas de l'axe opposé (IPG p. 35).`);
    }
    etat.patron.philosophie = nouvelle.id;
    etat.patron.axe = nouvelle.axe;
  }
  if (!philoAvant && !nouvellePhilosophie) {
    // Sans Philosophy (ni ancienne ni nouvelle) : on bascule l'axe s'il est déterminé (IPG p. 35).
    if (axeActuel !== 'puritain' && axeActuel !== 'radical') {
      throw new RangeError('Axe de la Philosophie du Patron indéterminé (ni puritain ni radical) : impossible de basculer (IPG p. 35).');
    }
    etat.patron.axe = axeActuel === 'puritain' ? 'radical' : 'puritain';
  }
  // p. 35 : « add a new appropriately themed Boon and Liability » ; gagnés en jeu, ils ajustent l'Influence
  // comme à la création du Patron (Core p. 29-41). Le plafond du Phare de jugement (p. 33) suit.
  etat = gagnerBoonLiability(etat, { boon: nouveauBoon, liability: nouvelleLiability }, 'crise-de-foi');
  // -1 Influence avec l'Inquisition, +1 avec une faction au choix (IPG p. 35).
  etat = ajusterInfluencePatron(etat, 'inquisition', -1, 'crise-de-foi');
  if (factionGain) etat = ajusterInfluencePatron(etat, String(factionGain), +1, 'crise-de-foi');
  etat = { ...etat, journal: [...etat.journal, { type: 'crise-de-foi', axeAvant: axeActuel, axeApres: etat.patron.axe, philosophieAvant: philoAvant, philosophieApres: etat.patron.philosophie ?? null, nouveauBoon: nouveauBoon ?? null, nouvelleLiability: nouvelleLiability ?? null, factionGain: factionGain ?? null }] };
  return etat;
}

// ---------------------------------------------------------------------------
// Inquisition GM's Guide : 6 Patrons Inquisiteurs pré-tirés (IGG p. 62-73)
// ---------------------------------------------------------------------------

/**
 * Tables d10 « Additional Boons and Liabilities » des 6 Patrons Inquisiteurs pré-tirés
 * (IGG p. 63, 65, 67, 69, 71, 73) : 5 tranches `1-2..9-10`, chaque entrée cite un Boon et
 * une Liability de référence `{ min, max, boon: { id, nom, source }, liability: { id, nom, source, note? }, page }`.
 * Alignements lus dans inquisition-mj.raw.txt. Coquille imprimée : « Sanctum Obscuris »
 * (IGG p. 73) pour Sanctum Obscurus ; l'id retenu est `sanctum-obscurus`.
 */
export const TABLES_BOONS_LIABILITES_PATRONS_MJ = Object.freeze({
  'ksenia-baek': Object.freeze({ de: 'd10', page: 63, entrees: Object.freeze([
    Object.freeze({ min: 1, max: 2, boon: Object.freeze({ id: 'clandestine-inquisition-training-facility', nom: 'Installation d\'entraînement clandestine de l\'Inquisition', source: 'Core p. 30' }), liability: Object.freeze({ id: 'corrupt', nom: 'Corrompu', source: 'Core p. 37' }) }),
    Object.freeze({ min: 3, max: 4, boon: Object.freeze({ id: 'contact-network', nom: 'Réseau de contacts', source: 'Core p. 31' }), liability: Object.freeze({ id: 'overextended', nom: 'Surdimensionné', source: 'Core p. 40' }) }),
    Object.freeze({ min: 5, max: 6, boon: Object.freeze({ id: 'null-sanctum', nom: 'Sanctum null', source: 'Core p. 34' }), liability: Object.freeze({ id: 'strange-tastes', nom: 'Goûts bizarres', source: 'Core p. 41' }) }),
    Object.freeze({ min: 7, max: 8, boon: Object.freeze({ id: 'psychic-protection', nom: 'Protection psychique', source: 'Core p. 34' }), liability: Object.freeze({ id: 'suspect', nom: 'Suspect', source: 'Core p. 41', note: 'Cible : Inquisition (IGG p. 63).' }) }),
    Object.freeze({ min: 9, max: 10, boon: Object.freeze({ id: 'psyker-support', nom: 'Soutien psyker', source: 'Core p. 34' }), liability: Object.freeze({ id: 'warped-visions', nom: 'Visions déformées', source: 'Core p. 41' }) })
  ]) }),
  'aegidius-halikarn': Object.freeze({ de: 'd10', page: 65, entrees: Object.freeze([
    Object.freeze({ min: 1, max: 2, boon: Object.freeze({ id: 'clandestine-inquisition-training-facility', nom: 'Installation d\'entraînement clandestine de l\'Inquisition', source: 'Core p. 30' }), liability: Object.freeze({ id: 'corrupt', nom: 'Corrompu', source: 'Core p. 37' }) }),
    Object.freeze({ min: 3, max: 4, boon: Object.freeze({ id: 'cleansing-flame', nom: 'Flamme purificatrice', source: 'Core p. 31' }), liability: Object.freeze({ id: 'incessant-updates', nom: 'Mises à jour incessantes', source: 'Core p. 39' }) }),
    Object.freeze({ min: 5, max: 6, boon: Object.freeze({ id: 'cover-story', nom: 'Histoire de couverture', source: 'Core p. 31' }), liability: Object.freeze({ id: 'known-meddler', nom: 'Mêlé-partout notoire', source: 'Core p. 39' }) }),
    Object.freeze({ min: 7, max: 8, boon: Object.freeze({ id: 'plausible-deniability', nom: 'Déni plausible', source: 'Core p. 34' }), liability: Object.freeze({ id: 'revisionist', nom: 'Révisionniste', source: 'Core p. 40' }) }),
    Object.freeze({ min: 9, max: 10, boon: Object.freeze({ id: 'strategos-extremis', nom: 'Strategos extremis', source: 'Core p. 35' }), liability: Object.freeze({ id: 'suspect', nom: 'Suspect', source: 'Core p. 41' }) })
  ]) }),
  'sylvestrine-horst': Object.freeze({ de: 'd10', page: 67, entrees: Object.freeze([
    Object.freeze({ min: 1, max: 2, boon: Object.freeze({ id: 'clandestine-inquisition-training-facility', nom: 'Installation d\'entraînement clandestine de l\'Inquisition', source: 'Core p. 30' }), liability: Object.freeze({ id: 'crisis-of-faith', nom: 'Crise de foi', source: 'IPG p. 35' }) }),
    Object.freeze({ min: 3, max: 4, boon: Object.freeze({ id: 'deploy-devout', nom: 'Déploiement de dévots', source: 'Core p. 31' }), liability: Object.freeze({ id: 'incessant-updates', nom: 'Mises à jour incessantes', source: 'Core p. 39' }) }),
    Object.freeze({ min: 5, max: 6, boon: Object.freeze({ id: 'noble-blood', nom: 'Sang noble', source: 'Core p. 34' }), liability: Object.freeze({ id: 'meticulous-archivist', nom: 'Archiviste méticuleux', source: 'Core p. 39' }) }),
    Object.freeze({ min: 7, max: 8, boon: Object.freeze({ id: 'spy-network', nom: 'Réseau d\'espions', source: 'Core p. 35' }), liability: Object.freeze({ id: 'obsolete-observer', nom: 'Observateur obsolète', source: 'Core p. 39' }) }),
    Object.freeze({ min: 9, max: 10, boon: Object.freeze({ id: 'strategos-extremis', nom: 'Strategos extremis', source: 'Core p. 35' }), liability: Object.freeze({ id: 'pious-stipulations', nom: 'Stipulations pieuses', source: 'Core p. 40' }) })
  ]) }),
  'alis-raud': Object.freeze({ de: 'd10', page: 69, entrees: Object.freeze([
    Object.freeze({ min: 1, max: 2, boon: Object.freeze({ id: 'backchannel-contacts', nom: 'Contacts clandestins', source: 'Core p. 30' }), liability: Object.freeze({ id: 'abrupt', nom: 'Abrupt', source: 'Core p. 37' }) }),
    Object.freeze({ min: 3, max: 4, boon: Object.freeze({ id: 'blackmailer', nom: 'Maître chanteur', source: 'Core p. 30' }), liability: Object.freeze({ id: 'excommunicated', nom: 'Excommunié', source: 'Core p. 38' }) }),
    Object.freeze({ min: 5, max: 6, boon: Object.freeze({ id: 'cover-story', nom: 'Histoire de couverture', source: 'Core p. 31' }), liability: Object.freeze({ id: 'loose-cannon', nom: 'Tête brûlée', source: 'Core p. 39' }) }),
    Object.freeze({ min: 7, max: 8, boon: Object.freeze({ id: 'forger', nom: 'Faussaire', source: 'Core p. 32' }), liability: Object.freeze({ id: 'psyker-slayer', nom: 'Tueur de psykers', source: 'Core p. 40' }) }),
    Object.freeze({ min: 9, max: 10, boon: Object.freeze({ id: 'witch-hunt', nom: 'Chasse aux sorcières', source: 'Core p. 36' }), liability: Object.freeze({ id: 'saboteur', nom: 'Saboteur', source: 'Core p. 41' }) })
  ]) }),
  'konstan-serranus': Object.freeze({ de: 'd10', page: 71, entrees: Object.freeze([
    Object.freeze({ min: 1, max: 2, boon: Object.freeze({ id: 'adeptus-mechanicus-instruction', nom: 'Instruction de l\'Adeptus Mechanicus', source: 'Core p. 29' }), liability: Object.freeze({ id: 'abrupt', nom: 'Abrupt', source: 'Core p. 37' }) }),
    Object.freeze({ min: 3, max: 4, boon: Object.freeze({ id: 'cleansing-flame', nom: 'Flamme purificatrice', source: 'Core p. 31' }), liability: Object.freeze({ id: 'enemy', nom: 'Ennemi', source: 'Core p. 38', note: 'Inquisitor Eskender Thracius (IGG p. 72).' }) }),
    Object.freeze({ min: 5, max: 6, boon: Object.freeze({ id: 'ideologue-crusader', nom: 'Croisé idéologue', source: 'Core p. 32' }), liability: Object.freeze({ id: 'incessant-updates', nom: 'Mises à jour incessantes', source: 'Core p. 39' }) }),
    Object.freeze({ min: 7, max: 8, boon: Object.freeze({ id: 'purification-rituals', nom: 'Rituels de purification', source: 'Core p. 34' }), liability: Object.freeze({ id: 'paranoid', nom: 'Paranoïaque', source: 'Core p. 40' }) }),
    Object.freeze({ min: 9, max: 10, boon: Object.freeze({ id: 'strategos-extremis', nom: 'Strategos extremis', source: 'Core p. 35' }), liability: Object.freeze({ id: 'unorthodox-beliefs', nom: 'Croyances hétérodoxes', source: 'Core p. 41' }) })
  ]) }),
  'eskender-thracius': Object.freeze({ de: 'd10', page: 73, entrees: Object.freeze([
    Object.freeze({ min: 1, max: 2, boon: Object.freeze({ id: 'adeptus-mechanicus-instruction', nom: 'Instruction de l\'Adeptus Mechanicus', source: 'Core p. 29' }), liability: Object.freeze({ id: 'convoluted-communicae', nom: 'Communicae alambiqués', source: 'Core p. 37' }) }),
    Object.freeze({ min: 3, max: 4, boon: Object.freeze({ id: 'arms-of-the-alien', nom: 'Armes de l\'alien (Aeldari)', source: 'IPG p. 32' }), liability: Object.freeze({ id: 'enemy', nom: 'Ennemi', source: 'Core p. 38', note: 'Inquisitor Konstan Serranus (IGG p. 71).' }) }),
    Object.freeze({ min: 5, max: 6, boon: Object.freeze({ id: 'forbidden-archive', nom: 'Archive interdite', source: 'Core p. 32' }), liability: Object.freeze({ id: 'excommunicated', nom: 'Excommunié', source: 'Core p. 38' }) }),
    Object.freeze({ min: 7, max: 8, boon: Object.freeze({ id: 'sanctum-obscurus', nom: 'Sanctum obscur', source: 'Core p. 35', note: 'Coquille imprimée « Sanctum Obscuris » (IGG p. 73) : le texte de la règle prime, id `sanctum-obscurus`.' }), liability: Object.freeze({ id: 'offended-the-omnissiah', nom: 'Omnimessie offensé', source: 'Core p. 40' }) }),
    Object.freeze({ min: 9, max: 10, boon: Object.freeze({ id: 'tentative-alliance', nom: 'Alliance tactique', source: 'Core p. 36' }), liability: Object.freeze({ id: 'suspect', nom: 'Suspect', source: 'Core p. 41' }) })
  ]) })
});

/**
 * Les 6 Patrons Inquisiteurs pré-tirés du secteur Macharien (IGG p. 62-73) :
 * `{ id, nom, faction: 'inquisition', ordo, philosophie, comportement, solde, boons, liabilities, influencePatron, tableAdditionnelle, note?, source }`.
 * - `influencePatron` : Influence du Patron lue sur la fiche (IGG p. 63, 65, 67, 69, 71, 73),
 *   incluant le +2 avec l'Inquisition (Core p. 42) ;
 * - `tableAdditionnelle` : clé de la table d10 « Additional Boons and Liabilities » de la
 *   fiche dans TABLES_BOONS_LIABILITES_PATRONS_MJ.
 * Écart noté : la fiche de Ksenia Baek indique Ordo Hereticus (IGG p. 62-63) tandis que
 * l'encart Ordo Malleus de l'IPG p. 27 la cite comme exemple ; la fiche IGG prime.
 */
export const PATRONS_INQUISITION_MJ = Object.freeze([
  Object.freeze({
    id: 'ksenia-baek', nom: 'Ksenia Baek', faction: 'inquisition', ordo: 'ordo-hereticus',
    philosophie: 'thorian', comportement: 'Zealous', solde: 'standard',
    boons: Object.freeze(['limitless-authority', 'pall-in-the-warp', 'psychic-instruction']),
    liabilities: Object.freeze(['obsessive-objective', 'witch-hunter']),
    influencePatron: Object.freeze({ inquisition: 2, 'astra-telepathica': 1 }),
    tableAdditionnelle: 'ksenia-baek',
    note: 'Écart : l\'encart Ordo Malleus IPG p. 27 cite « Inquisitor Ksenia Baek », mais la fiche IGG p. 62-63 indique Ordo Hereticus ; la fiche IGG prime.',
    source: 'IGG p. 62-63'
  }),
  Object.freeze({
    id: 'aegidius-halikarn', nom: 'Aegidius Halikarn', faction: 'inquisition', ordo: 'ordo-hereticus',
    philosophie: 'recongregator', comportement: 'Inscrutable', solde: 'standard',
    boons: Object.freeze(['limitless-authority', 'fearsome-reputation', 'sanctum-obscurus']),
    liabilities: Object.freeze(['abrupt', 'demands-discretion', 'paranoid']),
    influencePatron: Object.freeze({ inquisition: 2, mechanicus: -1, ministorum: -1, administratum: -1, 'libre-marchand': -1 }),
    tableAdditionnelle: 'aegidius-halikarn',
    source: 'IGG p. 64-65'
  }),
  Object.freeze({
    id: 'sylvestrine-horst', nom: 'Sylvestrine Horst', faction: 'inquisition', ordo: 'ordo-hereticus',
    philosophie: 'amalathian', comportement: 'Zealous', solde: 'standard',
    boons: Object.freeze(['limitless-authority', 'contact-network', 'sanctum-obscurus']),
    liabilities: Object.freeze(['deadly-assignments', 'enemy-operatives']),
    influencePatron: Object.freeze({ inquisition: 2, ministorum: 2 }),
    tableAdditionnelle: 'sylvestrine-horst',
    source: 'IGG p. 66-67'
  }),
  Object.freeze({
    id: 'alis-raud', nom: 'Alis Raud', faction: 'inquisition', ordo: 'ordo-malleus',
    philosophie: 'xanthism', comportement: 'Pragmatic', solde: 'standard',
    boons: Object.freeze(['limitless-authority', 'daemonshield', 'spy-network']),
    liabilities: Object.freeze(['demands-discretion', 'known-meddler', 'obsessive-objective']),
    influencePatron: Object.freeze({ inquisition: 2, infractionnistes: 2, 'astra-telepathica': -1, 'flotte-imperiale': -1 }),
    tableAdditionnelle: 'alis-raud',
    source: 'IGG p. 68-69'
  }),
  Object.freeze({
    id: 'konstan-serranus', nom: 'Konstan Serranus', faction: 'inquisition', ordo: 'ordo-xenos',
    philosophie: 'monodominant', comportement: 'Wrathful', solde: 'standard',
    boons: Object.freeze(['limitless-authority', 'augmetics-bay', 'servitor-clade']),
    liabilities: Object.freeze(['dogmatic', 'obsolete-observer', 'utter-purity']),
    influencePatron: Object.freeze({ inquisition: 2, mechanicus: 2 }),
    tableAdditionnelle: 'konstan-serranus',
    source: 'IGG p. 70-71'
  }),
  Object.freeze({
    id: 'eskender-thracius', nom: 'Eskender Thracius', faction: 'inquisition', ordo: 'ordo-xenos',
    philosophie: 'isstvanian', comportement: 'Pragmatic', solde: 'standard',
    boons: Object.freeze(['limitless-authority', 'dubious-allies', 'xenotechnician']),
    liabilities: Object.freeze(['demands-discretion', 'hallowed-ignorance', 'heretek-connection']),
    influencePatron: Object.freeze({ inquisition: 2, mechanicus: -1, administratum: -1 }),
    tableAdditionnelle: 'eskender-thracius',
    source: 'IGG p. 72-73'
  })
]);

// ---------------------------------------------------------------------------
// Inquisition GM's Guide : 10 Contacts nommés (IGG p. 125-134)
// ---------------------------------------------------------------------------

/**
 * Les 10 Contacts nommés de l'Inquisition (IGG p. 125-134), présets structurés hors prose :
 * `{ id, nom, role, factionId, statblockBase, modifsProfil, compagnon?, source }`.
 * `factionId: null` = Contact hors faction (Lethic Arandir, IGG p. 131). `statblockBase` =
 * statblock de référence du Core ; `modifsProfil` = modifications structurées de ce
 * statblock (compétences retirées/ajoutées, traits, armes, pouvoirs).
 */
export const CONTACTS_INQUISITION_MJ = Object.freeze([
  Object.freeze({
    id: 'agira-chernov', nom: 'Agira Chernov', role: 'Clerc de l\'Administratum', factionId: 'administratum',
    statblockBase: 'Adept de l\'Administratum (Core p. 325)',
    modifsProfil: Object.freeze({ retirerCompetences: Object.freeze(['Intuition (Humains)']), ajouterCompetences: Object.freeze({ 'Linguistique (Chiffres)': 60, 'Lore (Interdit)': 70, 'Lore (Adeptus Terra)': 70 }) }),
    source: 'IGG p. 125'
  }),
  Object.freeze({
    id: 'celestina-visconti', nom: 'Celestina Visconti', role: 'Socialite', factionId: 'ministorum',
    statblockBase: 'Prêtre du Ministorum (Core p. 332)',
    modifsProfil: Object.freeze({}),
    compagnon: Object.freeze({ id: 'modesta', nom: 'Modesta', role: 'Servo-crâne assistant', statblockBase: 'Servo-crâne (Core p. 323)', note: 'Châssis fait du crâne d\'une ancienne peer ; la lame fichée dans son front est un couteau avec le trait Inflict (Empoisonné) et la modification Tranchant mono, retirable uniquement par Celestina (IGG p. 126).' }),
    source: 'IGG p. 126'
  }),
  Object.freeze({
    id: 'darius-dauphine', nom: 'Darius Dauphine', role: 'Gardien de prison', factionId: 'astra-militarum',
    statblockBase: 'Commissaire (Core p. 330)',
    modifsProfil: Object.freeze({ retirerTraits: Object.freeze(['Exécution sommaire']), ajouterTraits: Object.freeze(['Attaque de spécialiste Charge de démolition (Core p. 329)']) }),
    source: 'IGG p. 127'
  }),
  Object.freeze({
    id: 'hogarth-drevet', nom: 'Hogarth Drevet', role: 'Croyant impérial', factionId: 'ministorum',
    statblockBase: 'Dévot (Core p. 331)',
    modifsProfil: Object.freeze({ armes: Object.freeze([Object.freeze({ nom: 'Épée-tronçonneuse', competence: 'Mêlée (Une main)', seuil: 25, degats: '5 + différence de DR', traits: Object.freeze(['Bruyante', 'Rend (2)']) })]) }),
    source: 'IGG p. 128'
  }),
  Object.freeze({
    id: 'vesta-lorraine', nom: 'Vesta Lorraine', role: 'Marchande d\'art', factionId: 'libre-marchand',
    statblockBase: 'Marchand (Core p. 338)',
    modifsProfil: Object.freeze({ ajouterCompetences: Object.freeze({ 'Lore (Commerce silencieux)': 70, 'Tech (Ingénierie)': 60 }) }),
    source: 'IGG p. 129'
  }),
  Object.freeze({
    id: 'jerithin-hammer', nom: 'Jerithin Hammer', role: 'Chasseur de primes', factionId: 'infractionnistes',
    statblockBase: 'Chasseur de primes (Core p. 342)',
    modifsProfil: Object.freeze({ statblocksReseau: 'Gangster et Dreg (Core p. 340) pour son réseau d\'informateurs et de coureurs' }),
    source: 'IGG p. 130'
  }),
  Object.freeze({
    id: 'lethic-arandir', nom: 'Lethic Arandir', role: 'Chercheuse (psykers errants)', factionId: null,
    statblockBase: 'Psykers errants (Core p. 346)',
    modifsProfil: Object.freeze({ pouvoirs: 'Pouvoirs psychiques mineurs et de Divination du statblock (Core p. 346, 174-176)' }),
    source: 'IGG p. 131'
  }),
  Object.freeze({
    id: 'mizo-leskar', nom: 'Mizo Leskar', role: 'Astropath', factionId: 'astra-telepathica',
    statblockBase: 'Astropath (Core p. 320)',
    modifsProfil: Object.freeze({ pouvoirs: Object.freeze(['Discerner les mensonges', 'Pisteur', 'Vue perçante (IPG p. 71-72)']) }),
    source: 'IGG p. 132'
  }),
  Object.freeze({
    id: 'orhys-phi-07et', nom: 'Orhys-Phi-07et', role: 'Explorateur échoué', factionId: 'mechanicus',
    statblockBase: 'Tech-Prêtre (Core p. 324)',
    modifsProfil: Object.freeze({ note: 'Vaste réseau de communication avec d\'autres Explorateurs, Tech-Priests et datavaults du Mechanicus (IGG p. 133).' }),
    source: 'IGG p. 133'
  }),
  Object.freeze({
    id: 'zarin-varuna', nom: 'Zarin Varuna', role: 'Officier logistique', factionId: 'libre-marchand',
    statblockBase: 'Contrebandier (Core p. 341)',
    modifsProfil: Object.freeze({ ajouterCompetences: Object.freeze({ 'Intuition (Aeldari)': 70, 'Intuition (Votann)': 70, 'Linguistique (Aeldari)': 60, 'Linguistique (Votann)': 60, 'Lore (Aeldari)': 70, 'Lore (Votann)': 70 }), entourage: 'Trois hommes d\'armes (Core p. 337) : Nila Lensk, Laskor Rausch, Ekhter Viers, protégeant son Arvus Lighter.' }),
    source: 'IGG p. 134'
  })
]);

// ---------------------------------------------------------------------------
// Inquisition GM's Guide : Débriefing (p. 60) et 8 tables d10 MJ (p. 56-61)
// ---------------------------------------------------------------------------

/**
 * Bonus de Débriefing (IGG p. 60) : chaque preuve présentée au Patron pendant le
 * débriefing vaut +1 DR sur les tests de Sociabilité faits en conversation avec lui.
 * Renvoie un entier >= 0.
 */
export function calculerBonusDebriefing({ nbPreuves = 0 } = {}) {
  return Math.max(0, Math.trunc(Number(nbPreuves) || 0));
}

/**
 * Débriefing avec un Patron Inquisiteur (IGG p. 60) : test de justification (compétence
 * `competence`, carac de repli `carac`), difficulté au choix du MJ entre `intermediaire`
 * (Intermédiaire +0) et `tres-ardu` (Très ardu -30) — la plage imprimée « Challenging (+0)
 * à Very Hard (-30) » ; toute autre difficulté lève RangeError. Le bonus de débriefing
 * (+1 DR par preuve, `calculerBonusDebriefing`) s'ajoute à `bonusDR`. Le jet d100 est
 * fourni par `des` et le résultat consigné dans le journal (type 'debriefing').
 * Renvoie `{ campagne, resultat, bonusDR, nbPreuves }` (campagne = nouvel état).
 */
export function resoudreDebriefing(campagne, { participant = null, nbPreuves = 0, competence = 'Rapport', carac = 'Soc', seuil = null, difficulte = 'intermediaire', bonusDR = 0, avantages = [], desavantages = [] } = {}, des = null) {
  const DIFFS_DEBRIEFING = ['intermediaire', 'difficile', 'ardu', 'tres-ardu']; // IGG p. 60
  if (!DIFFS_DEBRIEFING.includes(difficulte)) throw new RangeError(`Difficulté de débriefing hors de intermediaire..tres-ardu : ${difficulte} (IGG p. 60)`);
  const persoId = participant?.id ?? participant?.nom ?? null;
  const nPreuves = Math.trunc(Number(nbPreuves) || 0);
  const seuilEffectif = (seuil !== null && seuil !== undefined && Number.isFinite(Number(seuil))) ? Number(seuil) : seuilParticipant(participant, competence, carac);
  const bonus = calculerBonusDebriefing({ nbPreuves: nPreuves }) + Math.trunc(Number(bonusDR) || 0);
  const jet = d100(des, { motif: 'debriefing', participant: persoId ?? undefined, competence, nbPreuves: nPreuves });
  const resultat = prevoirTest({ seuil: seuilEffectif, jet, difficulte, avantages, desavantages, bonusDR: bonus });
  const etat = {
    ...clone(campagne),
    journal: [...(campagne.journal ?? []), { type: 'debriefing', participant: persoId, competence, seuil: seuilEffectif, nbPreuves: nPreuves, bonusDR: bonus, resultat: clone(resultat) }]
  };
  return { campagne: etat, resultat, bonusDR: bonus, nbPreuves: nPreuves };
}

/**
 * Table d10 de construction d'une Rosette d'Inquisiteur (IGG p. 56) :
 * `{ min, max, id, nom, resume, page }`.
 */
export const TABLE_ROSETTE_CONSTRUCTION = Object.freeze([
  Object.freeze({ min: 1, max: 1, id: 'argent-electoo', nom: 'Argent et électoo', resume: 'Rosette d\'argent incrustée de circuits façon électoo ; quand l\'Inquisiteur engage ses capteurs génétiques, ses circuits scintillent.', page: 56 }),
  Object.freeze({ min: 2, max: 2, id: 'os-culture-adn', nom: 'Os de culture (ADN)', resume: 'Os de culture prélevé sur l\'ADN propre de l\'Inquisiteur, portant naturellement son marqueur génétique.', page: 56 }),
  Object.freeze({ min: 3, max: 3, id: 'marbre-noir', nom: 'Marbre noir', resume: 'Marbre noir taillé en icône de l\'Inquisition ; glacé en permanence mais réputé brûler la chair des impurs.', page: 56 }),
  Object.freeze({ min: 4, max: 4, id: 'os-seigneur-oublie', nom: 'Os de seigneur oublié', resume: 'Os d\'un Inquisitor Lord oublié de longue date, incrusté d\'argent poli formant un script illisible et le symbole de l\'Inquisition.', page: 56 }),
  Object.freeze({ min: 5, max: 5, id: 'plasteel-saint', nom: 'Plasteel d\'un saint', resume: 'Couches de plasteel endommagé ayant appartenu à un saint, récupéré sur un ancien champ de bataille.', page: 56 }),
  Object.freeze({ min: 6, max: 6, id: 'metal-inconnu-hologramme', nom: 'Métal inconnu et hologramme', resume: 'Dalle de métal inconnu très dense ; au verrouillage génétique, projette un hologramme miniature du visage de l\'Inquisiteur et de ses accréditations.', page: 56 }),
  Object.freeze({ min: 7, max: 7, id: 'verre-sablier-terra', nom: 'Sablier de verre de Terra', resume: 'Verre durci en sablier rempli de sable fin ; stries de Haut-Gothique gravées listant les Inquisiteurs passés et proclamant que le sable vient de Terra.', page: 56 }),
  Object.freeze({ min: 8, max: 8, id: 'ceramique-bataille', nom: 'Céramite de bataille', resume: 'Céramite usée par les batailles ; de minutieuses gravures relatent comment sa protection a sauvé ses précédents porteurs.', page: 56 }),
  Object.freeze({ min: 9, max: 9, id: 'rockcrete-cathedrum', nom: 'Rockcrete de cathedrum', resume: 'Rockcrete des ruines d\'un cathedrum (site d\'une bataille contre un ennemi de l\'Ordos), taillé en encensoir dont la chambre interne contient partiellement le liquide céphalorachidien de l\'Inquisiteur.', page: 56 }),
  Object.freeze({ min: 10, max: 10, id: 'sceaux-purete', nom: 'Sceaux de pureté', resume: 'Sceaux de pureté densément empilés et laqués pour fusionner ; le conglomérat de textes forme un hymne orthopraxique disjoint qui persiste dans l\'esprit.', page: 56 })
]);

/** Table d10 des fonctions de Rosette de l'Ordo Hereticus (IGG p. 57). `etats` = ids de `ETATS` (regles.js). */
export const TABLE_ROSETTE_HERETICUS = Object.freeze([
  Object.freeze({ min: 1, max: 2, id: 'focus-psychique', nom: 'Focus psychique', resume: 'Rosette imprégnée d\'énergie psychique autrefois sanctionnée : sert de Focus psychique et permet un test de Psyniscience avec Avantage une fois par jour.', page: 57 }),
  Object.freeze({ min: 3, max: 4, id: 'os-serviteur-vide', nom: 'Os de servant vide', resume: 'Incorpore les os d\'un servant vide de l\'Inquisition ; en dépensant un point de Destin, les psykers à portée Moyenne doivent réussir un test Difficile (-10) de Discipline (Sang-froid) ou être Sonné pendant 3 rounds.', etats: Object.freeze(['sonne']), page: 57 }),
  Object.freeze({ min: 5, max: 6, id: 'glyphes-dissipation', nom: 'Glyphes de dissipation', resume: 'Glyphes hexagrammiques archaïques accélérant la dissipation de l\'énergie psychique : une action suffit pour réduire de moitié la Charge Warp courante ; les glyphes retrouvent leur efficacité après une semaine.', page: 57 }),
  Object.freeze({ min: 7, max: 8, id: 'scanner-faute-ame', nom: 'Scanner faute-âme', resume: 'Technologie cryptique proche d\'un scanner faute-âme : une fois par jour, Avantage sur un test de Perception, Intuition ou Navigation pour traquer hérétiques, psykers fuyards ou mutants.', page: 57 }),
  Object.freeze({ min: 9, max: 10, id: 'psyocculum', nom: 'Psyocculum', resume: 'Enchevêtrée de matériaux psychoactifs proches d\'un psyocculum : de à peine détectables micro-vibrations quand elle approche d\'un démon ou d\'un psyker à portée Moyenne.', page: 57 })
]);

/** Table d10 des fonctions de Rosette de l'Ordo Malleus (IGG p. 57). */
export const TABLE_ROSETTE_MALLEUS = Object.freeze([
  Object.freeze({ min: 1, max: 2, id: 'cristal-alarme-warp', nom: 'Cristal d\'alarme Warp', resume: 'Structure cristalline psycho-active sensible qui vibre et tinte de façon menaçante quand le réel est brisé par un portail Warp ou une incursion démoniaque dans un rayon de 1 km.', page: 57 }),
  Object.freeze({ min: 3, max: 4, id: 'glyphes-anti-pouvoir', nom: 'Glyphes anti-pouvoir', resume: 'Glyphes hexagrammiques dissimulés : quand un pouvoir psychique cible le porteur, présenter la rosette impose un Désavantage au test de Maîtrise psychique ; les glyphes se consument alors brièvement et se restaurent après une heure de méditation et de dévotion.', page: 57 }),
  Object.freeze({ min: 5, max: 6, id: 'noyau-null', nom: 'Noyau de Null Rod', resume: 'Cœur proche d\'une Null Rod : utilisable en attaque de mêlée contre une cible ayant un Seuil Warp, l\'attaque gagne Rend (X) où X est la Charge Warp courante de la cible ; l\'effet demande une semaine pour recharger.', page: 57 }),
  Object.freeze({ min: 7, max: 8, id: 'aura-scrye', nom: 'Aura-scrye', resume: 'Miniature d\'aura-scrye, technologie rare fonctionnant comme un auspex (Core p. 145) mais conçue pour détecter les démons : fonctionne une heure avant de nécessiter 12 heures de recharge.', page: 57 }),
  Object.freeze({ min: 9, max: 10, id: 'geller-miniature', nom: 'Champ Geller miniaturisé', resume: 'Rosette véritablement ancienne bâtie autour d\'un générateur de champ Geller miniaturisé : activation en Action avec un test Très ardu (-30) de Tech pour protéger le porteur, pendant un nombre d\'heures égal au DR, des périls du Warp, phénomènes du Warp et pouvoirs psychiques, ou bien les chasser du Warp vers le monde réel ; un haut Magos du Mechanicus peut recharger l\'appareil.', page: 57 })
]);

/** Table d10 des fonctions de Rosette de l'Ordo Xenos (IGG p. 57). `etats` = ids de `ETATS` (regles.js). */
export const TABLE_ROSETTE_XENOS = Object.freeze([
  Object.freeze({ min: 1, max: 2, id: 'traduction-interdit', nom: 'Traduction (Interdit)', resume: 'Technologies de traduction archaïques câblées dans la rosette : leur utilisateur peut faire un test de Linguistique (Interdit) avec Avantage une fois par jour.', page: 57 }),
  Object.freeze({ min: 3, max: 4, id: 'scanners-provenance', nom: 'Scanners de provenance', resume: 'Système anachronique de scanners déterminant la provenance d\'une technologie : un test Difficile (-10) de Tech permet de dire si une espèce xenos a pu la construire.', page: 57 }),
  Object.freeze({ min: 5, max: 6, id: 'laspistolet-jokaero', nom: 'Laspistolet Jokaero', resume: 'Modifications Jokaero dont un digi-laser : la rosette fait office de laspistol dont le chargeur se régénère entièrement 24 heures après le tir, alimenté par une source Jokaero.', page: 57 }),
  Object.freeze({ min: 7, max: 8, id: 'cri-xenos', nom: 'Cri xenos', resume: 'Émission d\'un cri aigu débilitant audible d\'une seule espèce xenos choisie (Aeldari et Drukhari, Orques, T\'au ou Kroot) à portée Moyenne : les créatures touchées doivent réussir un test Difficile (-10) de Fortitude (Endurance) ou être Assourdi et Sonné pendant 3 rounds.', etats: Object.freeze(['assourdi', 'sonne']), page: 57 }),
  Object.freeze({ min: 9, max: 10, id: 'extracteur-bio', nom: 'Extracteur bio', resume: 'Extracteur d\'échantillons biologiques : un test Difficile (-10) de Tech identifie un échantillon, limité au catalogue d\'une bibliothèque d\'Ordo Xenos vieille de plusieurs siècles, les espèces récentes pouvant être inconnues.', page: 57 })
]);

/** Table d10 des fonctions de Rosette universelles (IGG p. 57). `etats` = ids de `ETATS` (regles.js). */
export const TABLE_ROSETTE_UNIVERSELLE = Object.freeze([
  Object.freeze({ min: 1, max: 2, id: 'bombe-melta', nom: 'Bombe melta', resume: 'Rosette piégée avec une bombe melta (Core p. 136) qui se déclenche si quelqu\'un que l\'Inquisiteur n\'a pas sanctionné la manipule.', page: 57 }),
  Object.freeze({ min: 3, max: 4, id: 'balise-detresse', nom: 'Balise de détresse', resume: 'Balise de détresse d\'urgence émettant un signal de guidage : elle diffuse sa position par des canaux vox codés lisibles seulement par l\'Inquisition, avec une portée s\'étendant à une planète entière.', page: 57 }),
  Object.freeze({ min: 5, max: 6, id: 'declencheur-urgence', nom: 'Déclencheur d\'urgence', resume: 'Déclencheur d\'urgence activable en Action gratuite, qui fait simultanément office de grenade fumigène, de brouilleur de signal et d\'étourdisseur (Core p. 136, 150).', page: 57 }),
  Object.freeze({ min: 7, max: 8, id: 'port-donnees', nom: 'Port de données', resume: 'Port de données dissimulé s\'interfaçant avec un cogitateur : fait office de combi-outil (Core p. 146) et confère +1 DR quand les accréditations de l\'Inquisiteur sont pertinentes et capables de passer outre aux exigences d\'accès.', page: 57 }),
  Object.freeze({ min: 9, max: 10, id: 'neurotoxine', nom: 'Bombe neurotoxique', resume: 'Rosette piégée avec une puissante bombe neurotoxique : au déclenchement (manipulation par un non-sanctionné), toute créature dans la même Zone que la rosette doit réussir un test Intermédiaire (+0) de Fortitude (Poison) ou subir l\'état Empoisonné (majeur).', etats: Object.freeze(['empoisonne']), page: 57 })
]);

/** Table d10 des moyens de communication alambiqués d'un Patron Inquisiteur (IGG p. 58). */
export const TABLE_COMMUNICAE_CONVOLUEES = Object.freeze([
  Object.freeze({ min: 1, max: 1, id: 'relais-astropathes', nom: 'Relais d\'astropathes', resume: 'Relais d\'astropathes et de psykers transmettant mentalement les ordres à un acolyte, le rendant inapte jusqu\'à ce qu\'il ait délivré le message pour le compte de l\'Inquisiteur.', page: 58 }),
  Object.freeze({ min: 2, max: 2, id: 'coursiers-infractionnistes', nom: 'Coursiers infractionnistes', resume: 'Coursiers infractionnistes bien payés, suffisamment menacés et blackmailés pour craindre la colère de l\'Inquisiteur.', page: 58 }),
  Object.freeze({ min: 3, max: 3, id: 'cyphres-livres-vox', nom: 'Cyphres de livres sur vox', resume: 'Cyphres de livres diffusés sur le système vox local : décoder chaque message exige le contenu d\'un archivium local particulier.', page: 58 }),
  Object.freeze({ min: 4, max: 4, id: 'sermons-precheurs', nom: 'Sermons des prédicateurs', resume: 'Messages encodés dans les sermons des prédicateurs locaux : assister à chaque office quotidien pour recevoir les nouveaux messages.', page: 58 }),
  Object.freeze({ min: 5, max: 5, id: 'douilles-munitions', nom: 'Douilles de munitions', resume: 'Ordres écrits cachés dans les douilles des cargaisons de munitions envoyées aux acolytes ; chaque balle est estampillée de la marque de l\'Inquisition.', page: 58 }),
  Object.freeze({ min: 6, max: 6, id: 'servo-cranes-pirates', nom: 'Servo-crânes piratés', resume: 'Servo-crânes locaux piratés et redirigés pour délivrer et récupérer les messages des personnages.', page: 58 }),
  Object.freeze({ min: 7, max: 7, id: 'polymorphine', nom: 'Polymorphine', resume: 'Polymorphine appliquée à l\'Inquisiteur ou à des messagers désignés pour donner des ordres sous les traits de la population locale, avec une chevalière ressemblant à sa rosette.', page: 58 }),
  Object.freeze({ min: 8, max: 8, id: 'oiseau-cyber-familier', nom: 'Cyber-familier oiseau', resume: 'Cyber-familier oiseau de proie aux ailes tranchantes et nombreux augmétiques, dont une seconde tête mécanique équipée d\'un projecteur hololithique relayant visuellement les ordres.', page: 58 }),
  Object.freeze({ min: 9, max: 9, id: 'vox-chiffres-tournants', nom: 'Canaux vox chiffrés tournants', resume: 'Canaux vox chiffrés à rotation d\'horaires : connaître les mathématiques et les cyphres pour utiliser le bon canal au bon créneau.', page: 58 }),
  Object.freeze({ min: 10, max: 10, id: 'serviteur-hymnes', nom: 'Serviteur aux hymnes', resume: 'Serviteur assigné aux personnages diffusant des hymnes impériaux pour les garder dans la foi ; en réalité il transmet des messages codés par interférences, perçus comme une cacophonie.', page: 58 })
]);

/** Table d10 des planques de l'Inquisition (IGG p. 60). */
export const TABLE_SAFEHOUSES_INQUISITION = Object.freeze([
  Object.freeze({ min: 1, max: 1, id: 'auberge', nom: 'Auberge', resume: 'Chambres sûres réservées dans une auberge ; l\'hôte et tenancier sont liés à l\'Inquisition par des paiements réguliers ou un chantage mortel.', page: 60 }),
  Object.freeze({ min: 2, max: 2, id: 'caserne-garde', nom: 'Caserne de la Garde impériale', resume: 'Caserne de l\'Astra Militarum abandonnée, à l\'écart des autres postes impériaux mais légèrement fortifiée, d\'où l\'on voit facilement quiconque approche.', page: 60 }),
  Object.freeze({ min: 3, max: 3, id: 'poste-arbites', nom: 'Poste Arbites abandonné', resume: 'Poste de guet Arbites ou Vigilite abandonné avec sa tour de garde ; des casiers contiennent de vieux uniformes et de l\'équipement hétéroclite.', page: 60 }),
  Object.freeze({ min: 4, max: 4, id: 'hangar-spatioport', nom: 'Hangar de spatioport', resume: 'Unité de hangar auxiliaire du spatioport local, assez grande pour abriter un Valkyrie ou véhicule similaire et proche des pôles de transport locaux et interplanétaires.', page: 60 }),
  Object.freeze({ min: 5, max: 5, id: 'sous-sol-bar-gang', nom: 'Sous-sol d\'un bar de gang', resume: 'Sous-sol d\'un bar miteux tenu par un gang infractionniste, avec entrée de service isolée ; le bar d\'au-dessus permet de récolter des informations et de consolider ses identités de couverture.', page: 60 }),
  Object.freeze({ min: 6, max: 6, id: 'aile-manoir-noble', nom: 'Aile d\'un manoir noble', resume: 'Aile vide du manoir d\'un noble, avec entrées et sorties secrètes ; le noble de la maison doit beaucoup au Patron malgré son aversion pour la présence des personnages.', page: 60 }),
  Object.freeze({ min: 7, max: 7, id: 'etages-spire-ruche', nom: 'Étages d\'une spire de ruche', resume: 'Étages supérieurs d\'une spire de ruche abandonnée : appartements poussiéreux, salles de réunion et plateformes d\'observation, avec un ascenseur caché menant à la ruche en contrebas.', page: 60 }),
  Object.freeze({ min: 8, max: 8, id: 'coin-manufactorum', nom: 'Coin d\'un manufactorum', resume: 'Coin inutilisé d\'un manufactorum mis de côté par un Tech-Priest pour l\'usage de l\'Inquisition ; outillage et matériaux en surplus, et l\'ambiance industrielle couvre les activités bruyantes.', page: 60 }),
  Object.freeze({ min: 9, max: 9, id: 'aile-archivium', nom: 'Aile d\'un archivium', resume: 'Aile peu fréquentée d\'un archivium de l\'Administratum, remplie d\'anciens registres de dîmes poussiéreux ; de bons termes avec l\'Administratum facilitent l\'accès aux informations des ailes adjacentes.', page: 60 }),
  Object.freeze({ min: 10, max: 10, id: 'cathedrum', nom: 'Petit cathedrum', resume: 'Petit cathedrum bien entretenu dont le culte impérial local est une couverture soigneusement montée ; les prêtres restent dévots et ont ordre de se tenir à l\'écart des personnages comme s\'ils étaient des saints.', page: 60 })
]);

/** Table d10 des lieux de rencontre étranges pour briefings et débriefings (IGG p. 61). */
export const TABLE_LIEUX_REUNION_ETRANGES = Object.freeze([
  Object.freeze({ min: 1, max: 1, id: 'cathedrum-passage-secret', nom: 'Cathedrum animé et passage secret', resume: 'Dans les chambres intérieures d\'un cathedrum toujours animé, le Patron arrive par un passage secret connu des seuls membres de sa faction philosophique.', page: 61 }),
  Object.freeze({ min: 2, max: 2, id: 'satellite-vox', nom: 'Satellite relais vox', resume: 'Satellite relais vox désaffecté en orbite ; les agents locaux de l\'Adeptus Mechanicus assurent le transport aller-retour.', page: 61 }),
  Object.freeze({ min: 3, max: 3, id: 'salle-controle-manufactorum', nom: 'Salle de contrôle d\'un manufactorum', resume: 'Salle de contrôle abandonnée d\'un manufactorum animé ; le bruit industriel constant couvre toute tentative d\'écoute.', page: 61 }),
  Object.freeze({ min: 4, max: 4, id: 'gare-ferroviaire', nom: 'Gare ferroviaire abandonnée', resume: 'Gare de transport ferroviaire abandonnée où le Patron possède une locomotive et une voiture pour véhiculer ses agents sur le réseau ferré.', page: 61 }),
  Object.freeze({ min: 5, max: 5, id: 'cellules-prefecture', nom: 'Cellules d\'une préfecture', resume: 'Cellules les plus profondes d\'une préfecture-forteresse Vigilite ou Arbites ; les Arbites peuvent embarquer les personnages depuis la rue pour les y conduire directement.', page: 61 }),
  Object.freeze({ min: 6, max: 6, id: 'morgue-administratum', nom: 'Morgue de l\'Administratum', resume: 'Section abandonnée d\'une morgue gérée par l\'Administratum, avec de nombreuses entrées de service et des chambres froides pour le stockage de cadavres et d\'équipement.', page: 61 }),
  Object.freeze({ min: 7, max: 7, id: 'cathedrum-oublie', nom: 'Cathedrum oublié', resume: 'Cathedrum oublié dans les niveaux inférieurs d\'une ruche, tenu par un culte impérial ésotérique mais discret qui accepte la présence du Patron sans poser de questions.', page: 61 }),
  Object.freeze({ min: 8, max: 8, id: 'bloc-hab-condamne', nom: 'Bloc hab condamné', resume: 'Bloc hab condamné si évidemment au bord de l\'effondrement que même les gangs s\'en tiennent à l\'écart ; il offre des zones de stockage pour véhicules et gros équipement.', page: 61 }),
  Object.freeze({ min: 9, max: 9, id: 'jardin-spire', nom: 'Jardin sous le dôme d\'une spire', resume: 'Jardin isolé rempli d\'espèces végétales exotiques sous le dôme du toit d\'une spire ; le Patron connaît une entrée secrète à la base de la spire et une petite aire d\'atterrissage.', page: 61 }),
  Object.freeze({ min: 10, max: 10, id: 'officine-chirurgeon', nom: 'Officine d\'un chirurgeon', resume: 'Arrière-salle d\'un chirurgeon d\'une ruelle fréquenté par les infractionnistes ; le Patron y a son propre bureau équipé de fournitures medicae abondantes mais douteuses et d\'instruments d\'interrogatoire.', page: 61 })
]);

/**
 * Registre des 8 tables d10 MJ de l'Inquisition GM's Guide (p. 56-61) :
 * `{ de: 'd10', entrees, page }`. `consulterTableInquisitionMJ(nomTable, jet)` consulte
 * directement ; `tirerTableInquisitionMJ` tire le dé via `des` quand `jet` n'est pas
 * fourni (un appel par dé).
 */
export const TABLES_INQUISITION_MJ = Object.freeze({
  rosetteConstruction: Object.freeze({ de: 'd10', entrees: TABLE_ROSETTE_CONSTRUCTION, page: 56 }),
  rosetteHereticus: Object.freeze({ de: 'd10', entrees: TABLE_ROSETTE_HERETICUS, page: 57 }),
  rosetteMalleus: Object.freeze({ de: 'd10', entrees: TABLE_ROSETTE_MALLEUS, page: 57 }),
  rosetteXenos: Object.freeze({ de: 'd10', entrees: TABLE_ROSETTE_XENOS, page: 57 }),
  rosetteUniverselle: Object.freeze({ de: 'd10', entrees: TABLE_ROSETTE_UNIVERSELLE, page: 57 }),
  convolutedCommunicae: Object.freeze({ de: 'd10', entrees: TABLE_COMMUNICAE_CONVOLUEES, page: 58 }),
  safehouses: Object.freeze({ de: 'd10', entrees: TABLE_SAFEHOUSES_INQUISITION, page: 60 }),
  strangeMeetingPlaces: Object.freeze({ de: 'd10', entrees: TABLE_LIEUX_REUNION_ETRANGES, page: 61 })
});

/** Consulte une table d10 MJ de l'Inquisition pour un jet donné ; RangeError si table inconnue ou jet hors entrées. */
export function consulterTableInquisitionMJ(nomTable, jet) {
  const t = TABLES_INQUISITION_MJ[nomTable];
  if (!t) throw new RangeError(`Table Inquisition MJ inconnue : ${nomTable}`);
  const j = Math.trunc(Number(jet));
  const entree = t.entrees.find(e => j >= e.min && j <= e.max);
  if (!entree) throw new RangeError(`Aucune entrée pour le jet ${j} sur la table Inquisition MJ « ${nomTable} »`);
  return entree;
}

/**
 * Tirage pur sur une table d10 MJ de l'Inquisition (IGG p. 56-61) : `jet` fourni
 * directement, sinon le dé est demandé à `des` (`lancer('1d10')`, un appel par dé).
 * Renvoie `{ table, jet, entree }`.
 */
export function tirerTableInquisitionMJ(nomTable, { jet = null } = {}, des = null) {
  const t = TABLES_INQUISITION_MJ[nomTable];
  if (!t) throw new RangeError(`Table Inquisition MJ inconnue : ${nomTable}`);
  const j = (jet !== null && jet !== undefined) ? Math.trunc(Number(jet)) : lancerDes(des, '1d10', { motif: `table-inquisition-mj:${nomTable}` });
  return { table: nomTable, jet: j, entree: consulterTableInquisitionMJ(nomTable, j) };
}
