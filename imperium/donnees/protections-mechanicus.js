/**
 * Imperium Maledictum : catalogue Adeptus Mechanicus, lot I19 — protections, equipements,
 * modifications et augmetiques du Guide du Joueur (Adeptus Mechanicus Player's Guide,
 * p. 84-101) et artefacts heretiques/xenos du Guide du MJ (p. 29-36).
 * Module de donnees pur : 0 import, aucun acces au DOM.
 *
 * Chaque valeur de jeu est relevee telle qu'imprimee (page PDF = page imprimee, citee dans
 * `source`). Aucune valeur inventee, aucun texte du livre recopié : `resume` est une
 * paraphrase courte en français. Yards = mètres, même valeur sans conversion.
 * Les tableaux ont ete lus dans l'extraction raw du livre (mechanicus-joueur.raw.txt et
 * mechanicus-mj.raw.txt, une ligne par entree).
 *
 * Trait Secrets de Mars (p. 72) : toutes les armes, armures, equipements et augmetiques du
 * chapitre joueur portent ce trait (notes des tableaux p. 84, 86, 90) — porte par le champ
 * booleen `secretsDeMars` sur chaque entree joueur.
 *
 * Disponibilite (traduction, comme dans protections-core.js) : Common 'Commune',
 * Scarce 'Rare', Rare 'Très rare', Exotic 'Exotique'.
 * Encumbrance « X (Y) » du livre : `encombrement` porte (X), `encombrementTransporte` porte a
 * la main (Y) ; absent = champ absent (lu comme vide).
 *
 * Schema :
 * - Armure (`ARMURES_MECHANICUS`, tableau joueur p. 84 + pieces protectrices MJ p. 30-35) :
 *   `{ id, nom, nomEn, origine: 'joueur'|'mj', categorie, localisations, armure,
 *      bouclierRating, encombrement, encombrementTransporte, champDeForce?, traits,
 *      secretsDeMars?, cout?, disponibilite?, expositionCorruption?, profilMecanique?,
 *      resume, source }`.
 *   - `localisations` : 'tete' | 'bras' | 'corps' | 'jambe' | 'toutes'.
 *   - `armure` : valeur du livre, null pour l'amulette (colonne « - ») et le bouclier Bastion.
 *   - `bouclierRating` : rating du trait Bouclier (X) de l'Amulette de parade, null sinon.
 *   - `champDeForce` : `{ protection, overload }` pour le Bouclier Bastion (p. 35 MJ).
 *   - `traits` : `[{ id, valeur? }]`, ids anglais comme dans regles.js.
 *   - Les 4 pieces protectrices MJ (origine 'mj') sont les MEMES objets que les entrees
 *     'protection' d'ARTEFACTS_MECHANICUS_MJ (pas de doublon d'id).
 * - Augmetique (`AUGMETIQUES_MECHANICUS`, tableau p. 94 + data-tethers p. 94/97-98) :
 *   `{ id, nom, nomEn, type: 'implant'|'data-tether', initiation?, secretsDeMars: true,
 *      cout, disponibilite, resume, source }` ; `initiation` pour les 5 augmetiques
 *   d'initiation (p. 94-95), qui ne comptent pas dans la limite d'augmetiques (p. 95).
 * - Equipement / modification (`EQUIPEMENTS_ET_MODS_MECHANICUS`, p. 86-91) :
 *   `{ id, nom, nomEn, categorie: 'equipement'|'outil-servo-harnais'|'modification',
 *      secretsDeMars: true, cout?, disponibilite?, encombrement?, encombrementTransporte?,
 *      limbSlots?, coutSupplementaire?, compatibilite?, profilArme?, resume, source }`.
 *   - `profilArme` (p. 87) : `{ type: 'melee', specialisation, degatsBase, ajouteBF,
 *     traits }` comme dans armes-core.js.
 * - Artefact MJ (`ARTEFACTS_MECHANICUS_MJ`, p. 29-36) :
 *   `{ id, nom, nomEn, categorie: 'protection'|'augmetique'|'objet'|'modification',
 *      expositionCorruption: [{ valeur, niveau, condition, frequence }], profilMecanique?,
 *      resume, source }`.
 *   - `expositionCorruption` : expositions de Corruption du livre (p. 29 et 32 :
 *     mineure = 1, moyenne = 2, majeure = 4), declenchees une fois par jour ; `condition`
 *     dit qui est touche (interagir/porter/utiliser...).
 */
const figer = o => Object.freeze(o);
const t = (id, valeur) => (valeur === undefined ? { id } : { id, valeur });

/** Exposition a la Corruption (p. 29/32 MJ) : valeur 1 mineure, 2 moyenne, 4 majeure, une fois par jour. */
const expo = (valeur, niveau, condition) => figer({ valeur, niveau, condition, frequence: 'une fois par jour' });

/* ------------------------------------------------------------------ *
 * Artefacts MJ p. 30-36 (les 4 pieces protectrices sont partagees avec
 * ARMURES_MECHANICUS, definies ici pour eviter tout doublon d'id).
 * ------------------------------------------------------------------ */
const ARTEFACTS_PROTECTION_MJ = [
  figer({
    id: 'couronne-panoptique-voyant-warp', nom: 'Couronne panoptique du Voyant du Warp', nomEn: "Warp Seer's Panopticrown",
    categorie: 'protection', origine: 'mj', localisations: ['tete'], armure: 2, bouclierRating: null,
    encombrement: 0, encombrementTransporte: 2, traits: [],
    expositionCorruption: [expo(2, 'moyenne', 'interagir, porter ou utiliser')],
    resume: 'Casque baroque au vert-de-gris indelebile : photo-viseurs + respirateur (p. 144 du livre de base) + auspex integre (p. 145) ; +3 SR aux tests de Perception (vue, ouie, odorat), permet Perception (Psyniscience) sans talent ; armure 2, enc 0 (2) ; test de Tech (Augmetiques ou Interdit) difficile (-10) pour comprendre (p. 30 MJ).',
    source: 'Guide MJ Mechanicus p. 30'
  }),
  figer({
    id: 'casque-vox-kakophoniste', nom: 'Casque vox du Kakophoniste', nomEn: "Kakophonist's Vox Helm",
    categorie: 'protection', origine: 'mj', localisations: ['tete'], armure: 4, bouclierRating: null,
    encombrement: 2, encombrementTransporte: 3, traits: [],
    expositionCorruption: [expo(1, 'mineure', 'interagir ou utiliser'), expo(2, 'moyenne', 'porter')],
    profilMecanique: figer({ type: 'casque', arme: figer({ degatsBase: 8, ajouteBF: false, portee: 'courte', traits: [t('inflict', 'assourdi'), t('penetrating', 5)] }) }),
    resume: 'Casque biomecanique soude a la chair, quasi impossible a retirer (Fortitude (Douleur) tres ardu -30) ; reaction, 1 fois par rencontre : 8 degats, Assourdi, Penetrant (5) a courte portee, et test de Discipline (Peur) difficile (-10) ou etat apeure a moyenne portee ; porte : talent Voix derangeante (p. 106 du livre de base), armure 4, enc 2 (3) (p. 30 MJ).',
    source: 'Guide MJ Mechanicus p. 30'
  }),
  figer({
    id: 'raiment-starmist', nom: 'Raiment Starmist', nomEn: 'Starmist Raiment',
    categorie: 'protection', origine: 'mj', localisations: ['toutes'], armure: 3, bouclierRating: null,
    encombrement: 1, encombrementTransporte: 2, traits: [t('subtle')],
    expositionCorruption: [expo(1, 'mineure', 'interagir ou utiliser')],
    resume: 'Holo-suit aeldari tisse d\'argent liquide projetant images d\'etoiles anciennes : armure 3 partout, Subtle, enc 1 (2) ; Action ou reaction pour activer : reaction supplementaire par round et desavantage aux adversaires en melee et tir ; non-Aeldari : desavantage en Perception (Vue) et Intuition (Alentours) (p. 33 MJ).',
    source: 'Guide MJ Mechanicus p. 33'
  }),
  figer({
    id: 'bouclier-bastion', nom: 'Bouclier Bastion', nomEn: 'Bastion Shield',
    categorie: 'protection', origine: 'mj', localisations: [], armure: null, bouclierRating: null,
    encombrement: 0, encombrementTransporte: null, traits: [],
    champDeForce: figer({ protection: '1d10', overload: 10 }),
    expositionCorruption: [expo(1, 'mineure', 'interagir ou utiliser')],
    resume: 'Crete runique et heraldique projetant un dome de champs de force entrelaces : champ de force de protection 1d10, surcharge 10, encombrement 0 (comme p. 142 du livre de base) ; tant qu\'il est actif, les armes de tir visant le porteur ou un allie dans la meme zone ne beneficient pas des traits Penetrant ni Dechirant (p. 35 MJ).',
    source: 'Guide MJ Mechanicus p. 35'
  })
];

/** Armures et protections du Guide du Joueur, tableau p. 84 (fiches p. 84-85). */
export const ARMURES_MECHANICUS = Object.freeze([
  figer({
    id: 'amulette-de-parade', nom: 'Amulette de parade', nomEn: 'Amulet of Warding',
    categorie: 'armure', origine: 'joueur', localisations: ['toutes'], armure: null, bouclierRating: 3,
    encombrement: 0, encombrementTransporte: null, traits: [t('ornamental'), t('subtle')], secretsDeMars: true,
    cout: 5000, disponibilite: 'Très rare',
    resume: 'Amulette Cog Mechanicum, symbole sacre du Culte de la Machine : champ de force couvrant tout le corps une fois activee, rating de bouclier 3, mais la projection imparfaite laisse deviner le point faible ; dure une heure sans grillage, recharge de quelques heures sur source puissante (bobine potentia en route pour les Tech-Adepts) ; 5 000 solars, Très rare (p. 84).',
    source: 'Guide Mechanicus p. 84'
  }),
  figer({
    id: 'raiments-benis', nom: 'Raiments bénis', nomEn: 'Blessed Raiments',
    categorie: 'armure', origine: 'joueur', localisations: ['bras', 'corps', 'jambe'], armure: 2, bouclierRating: null,
    encombrement: 3, encombrementTransporte: 4, traits: [t('durable'), t('subtle')], secretsDeMars: true,
    cout: 1000, disponibilite: 'Exotique',
    resume: 'Robes de Skitarii traitees avec une reverence superieure, imbibees de micro-spheres de plomb qui sapent l\'energie des impacts contre les menaces physiques et energetiques, au prix d\'un poids nettement plus eleve, portees par-dessus la plaque de guerre skitarii ; armure 2, Durable et Subtle, encombrement 3 (4), 1 000 solars, Exotique (p. 84-85).',
    source: 'Guide Mechanicus p. 84'
  }),
  figer({
    id: 'ecaille-de-dragon', nom: 'Écailles de dragon', nomEn: 'Dragon Scale',
    categorie: 'armure', origine: 'joueur', localisations: ['toutes'], armure: 8, bouclierRating: null,
    encombrement: 8, encombrementTransporte: 10, traits: [t('durable'), t('heavy', 4), t('ornamental')], secretsDeMars: true,
    cout: 500000, disponibilite: 'Exotique',
    resume: 'Armure de puissance Mechanicus forgee par un maitre Artificier, alimentee par la bobine potentia du porteur : activee, encombrement 0 et +10 Force, critique non blessant ignore ; bobine endommagee, desactivee ou videe = bonus perdus ; armure 8, Durable, Heavy (4), Ornamental, enc 8 (10), 500 000 solars, Exotique (p. 84-85).',
    source: 'Guide Mechanicus p. 84'
  }),
  figer({
    id: 'manteau-du-gnosticarque', nom: 'Manteau du Gnosticarque', nomEn: 'Mantle of the Gnosticarch',
    categorie: 'armure', origine: 'joueur', localisations: ['bras', 'corps', 'jambe'], armure: 2, bouclierRating: null,
    encombrement: 2, encombrementTransporte: 3, traits: [], secretsDeMars: true,
    cout: 400, disponibilite: 'Très rare',
    resume: 'Version renforcee des robes Mechanicus : fils d\'hypo-ceramique dans le tissu, revetement de thermoplastiques et polymeres terraniques resistant a la chaleur volcanique, au froid excoriant, aux rayons radioactifs, a l\'air acide et aux reacteurs a plasma, et reduisant l\'impact des coups ; armure 2, encombrement 2 (3), 400 solars, Très rare (p. 84-85).',
    source: 'Guide Mechanicus p. 84'
  }),
  figer({
    id: 'robes-mechanicus', nom: 'Robes du Mechanicus', nomEn: 'Mechanicus Robes',
    categorie: 'armure', origine: 'joueur', localisations: ['bras', 'corps', 'jambe'], armure: 1, bouclierRating: null,
    encombrement: 1, encombrementTransporte: 2, traits: [t('subtle')], secretsDeMars: true,
    cout: 100, disponibilite: 'Commune',
    resume: 'Robes rouges des dunes martiennes ourlees d\'or des engrenages de l\'Omnissiah, protégeant de la poussiere les bionics portees dessous et faciles a customiser pour des membres ou augmetiques supplementaires ; armure 1, Subtle, encombrement 1 (2), 100 solars, Commune (p. 84-85).',
    source: 'Guide Mechanicus p. 84'
  }),
  figer({
    id: 'armure-de-bataille-sicarienne', nom: 'Armure de bataille sicarienne', nomEn: 'Sicarian Battle Armour',
    categorie: 'armure', origine: 'joueur', localisations: ['toutes'], armure: 4, bouclierRating: null,
    encombrement: 2, encombrementTransporte: 3, traits: [t('durable')], secretsDeMars: true,
    cout: 3000, disponibilite: 'Exotique',
    resume: 'Alliage multicouche aegium, leger et flexible, dispersant l\'energie des impacts sur tout le corps, destine aux Sicariens (Ruststalkers et Infiltrators) qui doivent fermer rapidement et discretement ; armure 4, Durable, encombrement 2 (3), 3 000 solars, Exotique (p. 84-85).',
    source: 'Guide Mechanicus p. 84'
  }),
  figer({
    id: 'plaque-de-guerre-skitarii', nom: 'Plaque de guerre skitarii', nomEn: 'Skitarii War Plate',
    categorie: 'armure', origine: 'joueur', localisations: ['toutes'], armure: 6, bouclierRating: null,
    encombrement: 3, encombrementTransporte: 4, traits: [t('heavy', 3)], secretsDeMars: true,
    cout: 3000, disponibilite: 'Exotique',
    resume: 'Armure concue pour etre portee des annees, un environnement complet : cellules recombinantes sous les plaques recyclent l\'humidite du porteur en gel protecteur contre les radiations et autres dangers ; sigle du monde-forge et numero de section sur les robes ; armure 6, Heavy (3), encombrement 3 (4), 3 000 solars, Exotique (p. 84-85).',
    source: 'Guide Mechanicus p. 84'
  }),
  ...ARTEFACTS_PROTECTION_MJ
]);

/** Augmetiques du Guide du Joueur : tableau p. 94 (27 entrees) + data-tethers p. 94 (section p. 97-98). */
export const AUGMETIQUES_MECHANICUS = Object.freeze([
  figer({ id: 'oeil-d-achille', nom: 'Œil d’Achille', nomEn: 'Achillan Eye', type: 'implant', secretsDeMars: true, cout: 10000, disponibilite: 'Exotique', resume: 'Version avancee des augmetiques des Serberys, montee sur un court membre : les cibles visees ne beneficient du couvert que si elles y sont entierement a l\'abri, et les jets de severite d\'un critique sont relances ; recupere de l\'etat saignant un round apres l\'avoir subi, Avantage en Endurance contre les contaminations du sang, recupere 1 blessure par jour tant qu\'il est actif (p. 96).', source: 'Guide Mechanicus p. 94' }),
  figer({ id: 'coeur-antigrav', nom: 'Cœur antigrav', nomEn: 'Antigrav Core', type: 'implant', secretsDeMars: true, cout: 20000, disponibilite: 'Exotique', resume: 'Flotte en permanence 1 a 2 mètres au-dessus du sol (sauf desactivation volontaire), ignore le terrain difficile et ajoute +2 SR aux tests d\'Athletisme (Escalade) en reduisant fonctionnellement le poids du porteur (p. 96).', source: 'Guide Mechanicus p. 94' }),
  figer({ id: 'implant-autosanguin', nom: 'Implant autosanguin', nomEn: 'Autosanguine Implant', type: 'implant', secretsDeMars: true, cout: 10000, disponibilite: 'Exotique', resume: 'Sang remplace par un liquide synthetique dote de nanomachines reparant instantanement les vaisseaux dechires : quasi-immunite aux pertes de sang et aux toxines sanguines (p. 96).', source: 'Guide Mechanicus p. 94' }),
  figer({ id: 'cortex-binaire', nom: 'Cortex binaire', nomEn: 'Binary Cortex', type: 'implant', secretsDeMars: true, cout: 15000, disponibilite: 'Exotique', resume: 'Cerveau d\'un second Tech-Adept dans un boitier relie au porteur : partage perception, calcul et conversation ; la seconde conscience (Int 40, 6 specialisations) compte comme l\'action Aide sur les tests d\'Intelligence, mais une maladresse rend sonne 1 round ; critique a la tete : 25% de toucher le cortex, detruit par 4 blessures craniennes (p. 96-97).', source: 'Guide Mechanicus p. 94' }),
  figer({ id: 'circuits-craniens', nom: 'Circuits crâniens', nomEn: 'Cranial Circuitry (Initiation)', type: 'implant', initiation: true, secretsDeMars: true, cout: 1000, disponibilite: 'Rare', resume: 'Maille de processeurs et d\'implants corticaux places dans la matiere cerebrale ou boulonnes sur le crane : socle et connectivite de toutes les augmetiques mentales ulterieures ; ne compte pas dans la limite d\'augmetiques (p. 94-95).', source: 'Guide Mechanicus p. 94' }),
  figer({ id: 'manteau-cybernetique', nom: 'Manteau cybernétique', nomEn: 'Cyber Mantle (Initiation)', type: 'implant', initiation: true, secretsDeMars: true, cout: 2000, disponibilite: 'Rare', resume: 'Extension des circuits craniens le long de la colonne vertebrale, ancre de la plupart des augmetiques corporelles (mechadendrites, capteurs) ; ne compte pas dans la limite d\'augmetiques (p. 94-95).', source: 'Guide Mechanicus p. 94' }),
  figer({ id: 'matrice-electoo', nom: 'Matrice electoo', nomEn: 'Electoo Matrix', type: 'implant', secretsDeMars: true, cout: 3000, disponibilite: 'Rare', resume: 'Reseau de cables sous-cutane transformant le porteur en conducteur vivant de la Force Motrice : perçoit les courants electriques, y compris les signaux bioelectriques des creatures vivantes, a courte portee ; tant qu\'il est aveugle, aucun desavantage en melee et en Esquive (Reflexes) (p. 98).', source: 'Guide Mechanicus p. 94' }),
  figer({ id: 'electoos', nom: 'Electoos', nomEn: 'Electoos (Initiation)', type: 'implant', initiation: true, secretsDeMars: true, cout: 200, disponibilite: 'Rare', resume: 'Tatouage d\'encres synthetiques sous-cutanees reagissant aux conditions electriques, aux ultraviolets directs ou a un impact sur la zone : identification des cohortes skitarii et autres usages ; ne compte pas dans la limite d\'augmetiques (p. 94-95).', source: 'Guide Mechanicus p. 94' }),
  figer({ id: 'greffes-electro', nom: 'Greffes électro', nomEn: 'Electro-Grafts (Initiation)', type: 'implant', initiation: true, secretsDeMars: true, cout: 250, disponibilite: 'Rare', resume: 'Faisceau sous-cutane de capteurs, ports et cables percevant directement les courants alimentant un cogitateur : sixieme sens vers l\'esprit machine ; ne compte pas dans la limite d\'augmetiques (p. 94-95).', source: 'Guide Mechanicus p. 94' }),
  figer({ id: 'oeil-de-serberys', nom: 'Œil de Serberys', nomEn: 'Eye of Serberys', type: 'implant', secretsDeMars: true, cout: 10000, disponibilite: 'Exotique', resume: 'Reduit de 3 l\'armure que la cible obtient du couvert procure par d\'autres personnages (gardes du corps, subordonnes) ; Viser ou Chercher contre une cible donne Avantage aux tests pour la suivre tant qu\'on ne la perd pas de vue plus de quelques minutes (p. 98).', source: 'Guide Mechanicus p. 94' }),
  figer({ id: 'echappement-d-encens', nom: 'Échappement d’encens', nomEn: 'Incense Exhaust', type: 'implant', secretsDeMars: true, cout: 1000, disponibilite: 'Rare', resume: 'Action pour repandre une fumee sacree melangee d\'effluves et d\'huiles benites : la zone devient legerement voilee ; on peut continuer chaque tour sans action ou couper sans action, la fumee se dissipe apres 1d5 rounds (p. 98).', source: 'Guide Mechanicus p. 94' }),
  figer({ id: 'grille-d-injection', nom: 'Grille d’injection', nomEn: 'Injector Rig', type: 'implant', secretsDeMars: true, cout: 1500, disponibilite: 'Exotique', resume: 'Fioles et injecteurs hypodermiques profonds : action gratuite pour injecter un chem sur soi ou une cible a portee immediate (5 doses par chem, recharge 150 solars la dose, Rare) ; deux chems actifs = empoisonne (mineur) ; critique : 20% d\'endommager la grille (empoisonne majeur 1d5 rounds) ; les 4 chems FZ-392, SL-203, SM-163 et DT-474 sont detailles p. 99 (p. 98-99).', source: 'Guide Mechanicus p. 94' }),
  figer({ id: 'ruche-de-mechadendrites', nom: 'Ruche de méchadendrites', nomEn: 'Mechadendrite Hive', type: 'implant', secretsDeMars: true, cout: 3000, disponibilite: 'Très rare', resume: 'Jusqu\'a 4 mechadendrites combinees en une seule augmetique, payees individuellement en plus du cœur de la ruche ; arme de melee avec le profil de l\'eviscerateur (p. 128 du livre de base) si au moins deux membres sont libres et fonctionnels (p. 99).', source: 'Guide Mechanicus p. 94' }),
  figer({ id: 'stabilisateurs-de-mechadendrites', nom: 'Stabilisateurs de méchadendrites', nomEn: 'Mechadendrite Stabilisers', type: 'implant', secretsDeMars: true, cout: 4000, disponibilite: 'Très rare', resume: 'Paire de pinces a capteurs gyroscopiques compensant les variations de gravite : aucun desavantage du au vide (vaisseau qui tangue, gravite nulle) ; Action pour se coller a une surface ferromagnetique (ignore gravite nulle ou faible) ; en gravite normale, test d\'Athletisme (Escalade) ou Réflexes (Acrobaties) difficile (+0) pour marcher sur murs et plafonds metalliques ou s\'y ancrer (p. 99).', source: 'Guide Mechanicus p. 94' }),
  figer({ id: 'generateur-neurostatique-augmetique', nom: 'Générateur neurostatique (augmétique)', nomEn: 'Neurostatic Generator*', type: 'implant', secretsDeMars: true, cout: 2500, disponibilite: 'Exotique', resume: 'Fiche p. 91 (modification de casque pouvant aussi se porter en augmetique) : regle sur une espece connue, les creatures de cette espece qui attaquent en melee ou a distance dans la meme zone subissent -2 SR (p. 91).', source: 'Guide Mechanicus p. 94' }),
  figer({ id: 'bobines-potentia', nom: 'Bobines potentia', nomEn: 'Potentia Coils (Initiation)', type: 'implant', initiation: true, secretsDeMars: true, cout: 1000, disponibilite: 'Rare', resume: 'Reliees au manteau cybernetique, stockent l\'energie alimentant toutes les autres augmetiques et les armes personnelles ; ne comptent pas dans la limite d\'augmetiques (p. 94-95).', source: 'Guide Mechanicus p. 94' }),
  figer({ id: 'serres-de-pteraxii', nom: 'Serres de Pteraxii', nomEn: 'Pteraxii Talons*', type: 'implant', secretsDeMars: true, cout: 2000, disponibilite: 'Très rare', resume: 'Serres acerees des Pteraxii Sterylizors adaptees en arme de poing aux pieds : mains libres pour d\'autres armes (fiche p. 77).', source: 'Guide Mechanicus p. 94' }),
  figer({ id: 'pack-ailes-pteraxii-augmetique', nom: 'Pack à ailes de Pteraxii (augmétique)', nomEn: 'Pteraxii Wing-pack*', type: 'implant', secretsDeMars: true, cout: 4000, disponibilite: 'Exotique', resume: 'Pack a ailes de Pteraxii installe comme augmetique apres modification des omoplates : Avantage a tous les tests de Pilotage ou d\'Athletisme lies a l\'usage des ailes (fiche p. 88).', source: 'Guide Mechanicus p. 94' }),
  figer({ id: 'rite-de-la-pure-pensee', nom: 'Rite de la pure pensée', nomEn: 'Rite of Pure Thought', type: 'implant', secretsDeMars: true, cout: 12000, disponibilite: 'Exotique', resume: 'Hemisphere droit du cerveau remplace par un cogitateur : immunise a l\'etat apeure, Avantage aux tests de Logique et de Discipline (Calme), desavantage aux tests de Rapport (Charme) ; change inevitablement la personnalite et le comportement (p. 100).', source: 'Guide Mechanicus p. 94' }),
  figer({ id: 'canister-du-sanctus', nom: 'Canister du Sanctus', nomEn: 'Sanctus Canister', type: 'implant', secretsDeMars: true, cout: 12000, disponibilite: 'Exotique', resume: 'Cylindres pulsants inspirant la devotion : Avantage aux tests de Presence pour affecter, inspirer ou commander des membres du Culte de la Machine ; prolonge la duree de vie naturelle de d5 + 2 decennies (p. 100).', source: 'Guide Mechanicus p. 94' }),
  figer({ id: 'implant-de-lames-de-secutor', nom: 'Implant de lames de Secutor', nomEn: 'Secutor-Class Blade Implant', type: 'implant', secretsDeMars: true, cout: 5000, disponibilite: 'Exotique', resume: 'Dozens de lames retractables cachees dans les poignets, paumes et avant-bras : compte comme toujours arme d\'un couteau (p. 128 du livre de base) avec Subtle et Penetrant (2), mais sans Lancer (courte) (p. 100).', source: 'Guide Mechanicus p. 94' }),
  figer({ id: 'servo-bras-augmetique', nom: 'Servo-bras (augmétique)', nomEn: 'Servo Arm*', type: 'implant', secretsDeMars: true, cout: 4000, disponibilite: 'Très rare', resume: 'Mechadendrites bien plus puissantes et solides, iconicues des Enginseers et Techmarines : principalement pour les reparations de terrain ; Avantage pour agripper un adversaire ou aux tests d\'Athletisme (Force) (fiche p. 77).', source: 'Guide Mechanicus p. 94' }),
  figer({ id: 'jambes-de-pattern-sicarien', nom: 'Jambes de pattern sicarien', nomEn: 'Sicarian Pattern Legs', type: 'implant', secretsDeMars: true, cout: 4000, disponibilite: 'Exotique', resume: 'Paire obligatoire comptant pour 2 augmetiques (cout indique pour la paire) : sabots digitigrades a gyroscopes, +1 armure sur les jambes, +1 SR aux tests de Force utilisant les jambes (la paire), ignore le terrain difficile (p. 101).', source: 'Guide Mechanicus p. 94' }),
  figer({ id: 'coeur-radium-de-vanguard', nom: 'Cœur radium de Vanguard', nomEn: 'Vanguard Radium Core', type: 'implant', secretsDeMars: true, cout: 6000, disponibilite: 'Exotique', resume: 'Les non-Mechanicus partageant la zone avec le porteur subissent l\'etat empoisonne (mineur) ; l\'effet ne se cumule pas avec lui-meme ni avec le trait Saturation rad de PNJ (p. 101).', source: 'Guide Mechanicus p. 94' }),
  figer({ id: 'unite-de-deflagration-voltagheist', nom: 'Unité de déflagration voltagheist', nomEn: 'Voltagheist Blast Unit', type: 'implant', secretsDeMars: true, cout: 7000, disponibilite: 'Exotique', resume: 'Action : depense n\'importe quel nombre de charges de Force Motrice pour infliger 1 degat par charge (ignorant l\'armure) a chaque autre personnage a courte portee ; la cible peut depenser sa reaction pour esquiver comme face a une grenade (p. 101).', source: 'Guide Mechanicus p. 94' }),
  figer({ id: 'champ-voltagheist', nom: 'Champ de force voltagheist', nomEn: 'Voltagheist Field', type: 'implant', secretsDeMars: true, cout: 5000, disponibilite: 'Exotique', resume: 'Reaction : depense des charges de Force Motrice pour gagner +1 armure par charge contre cette attaque ; si le porteur reussit une attaque avec des gantelets electrostatiques ou un bâton sangsue electrique (p. 75), +2 armure par charge jusqu\'au debut de son prochain tour (p. 101).', source: 'Guide Mechanicus p. 94' }),
  figer({ id: 'bras-arme', nom: 'Bras-arme', nomEn: 'Weapon Arm', type: 'implant', secretsDeMars: true, cout: 2000, disponibilite: 'Très rare', resume: 'Remplace un bras par une arme de melee ou de tir au cout de l\'arme choisie : Avantage aux attaques et taches liees ; pas d\'arme a deux mains ; arme a energie imperiale branchable sur la bobine potentia, sinon test d\'Endurance (Epuisement) routine (+20) contre fatigue (mineur) (p. 101).', source: 'Guide Mechanicus p. 94' }),
  // --- Data-tethers (tableau p. 94, section p. 97-98) ---
  figer({ id: 'lien-de-sphere-de-bataille', nom: 'Lien de sphère de bataille', nomEn: 'Battle-sphere Uplink', type: 'data-tether', secretsDeMars: true, cout: 6000, disponibilite: 'Exotique', resume: 'Acces a la sphere de bataille de la macroclade (noosphere restreinte) : mouvements et statut des troupes, positions ennemies connues et cartes du champ de bataille ; Avantage en Perception, Intuition (Alentours), Logique (Investigation) et Navigation (Surface, Piste, Vide) pour ces informations (p. 97).', source: 'Guide Mechanicus p. 97' }),
  figer({ id: 'lien-de-donnees', nom: 'Lien de données', nomEn: 'Data-tether', type: 'data-tether', secretsDeMars: true, cout: 3000, disponibilite: 'Rare', resume: 'Formes standard de lien de donnees (plugs filaires, micro-mechadendrites) : exigent un contact physique avec l\'unite de contrôle ou le cogitateur pour produire un effet (p. 97).', source: 'Guide Mechanicus p. 97' }),
  figer({ id: 'datapointe', nom: 'Datapointe', nomEn: 'Dataspike', type: 'data-tether', secretsDeMars: true, cout: 5000, disponibilite: 'Exotique', resume: 'Pointe au bout d\'un cable epais ou d\'une mechadendrite, employee par les Tech-Priests Cybernetica pour se brancher de force dans machines et serviteurs, y compris ennemis : Avantage aux tests de Tech pour ecraser ou consulter fonctions et memoires d\'une machine ou passer ses securites (p. 98).', source: 'Guide Mechanicus p. 97' }),
  figer({ id: 'lien-de-donnees-noospherique', nom: 'Lien de données noosphérique', nomEn: 'Noospheric data-tether', type: 'data-tether', secretsDeMars: true, cout: 5000, disponibilite: 'Exotique', resume: 'Seul lien permettant de percevoir et d\'utiliser la noosphere (rites binharics, p. 121) : le porteur approche la perception du Dieu Machine ; installation entouree de rites de sanctification et de secret, propres a chaque monde-forge (p. 97-98).', source: 'Guide Mechanicus p. 97' })
]);

/** Equipements (p. 86-88), armes de servo-crânes (p. 87), outils de harnais servo (p. 89) et modifications (p. 90-91). */
export const EQUIPEMENTS_ET_MODS_MECHANICUS = Object.freeze([
  // --- Equipement supplementaire, tableau p. 86 ---
  figer({ id: 'encensoir', nom: 'Encensoir', nomEn: 'Censer', categorie: 'equipement', secretsDeMars: true, cout: 150, disponibilite: 'Commune', encombrement: 1, encombrementTransporte: null, resume: 'Fait brûler des pastilles d\'encens béni, d\'huile et de metal dans des moules anciens graves d\'equations sacrees ; un encensoir allumé rend sa zone legerement voilee (p. 86).', source: 'Guide Mechanicus p. 86' }),
  figer({ id: 'galette-doctrinale', nom: 'Galette doctrinale', nomEn: 'Doctrina Wafer', categorie: 'equipement', secretsDeMars: true, cout: 4000, disponibilite: 'Exotique', encombrement: 0, encombrementTransporte: null, resume: 'Wafer programmable de biomatière et d\'electronique contrôlant des robots (ex. Kastelan) : test de Tech (Automata) difficile (+0) pour programmer une routine, inseree dans la fente derriere la plaque de poitrine d\'un robot, ensuite non modifiable (p. 86).', source: 'Guide Mechanicus p. 86' }),
  figer({ id: 'crane-gardien', nom: 'Crâne gardien', nomEn: 'Guardian Skull', categorie: 'equipement', secretsDeMars: true, cout: 5000, disponibilite: 'Rare', encombrement: 0, encombrementTransporte: 1, resume: 'Servo-crâne armé d\'une arme de tir d\'encombrement 1 (ex. carabine laser) ou d\'aiguilles d\'injection pneumatiques ; compte comme servo-crâne monotâche (p. 149 du livre de base) avec au choix : gun-skull (+1 degat par SR de l\'attaque du commandant) ou dissector-skull (+1 SR pour operer la matiere biologique, scalpel mono-lame integre) (p. 86).', source: 'Guide Mechanicus p. 86' }),
  figer({ id: 'crane-infoslave', nom: 'Crâne infoslave', nomEn: 'Infoslave Skull', categorie: 'equipement', secretsDeMars: true, cout: 5000, disponibilite: 'Rare', encombrement: 0, encombrementTransporte: 1, resume: 'Compte comme un servo-crâne (p. 323 du livre de base) equipe simultanement d\'un auspex (p. 145), d\'une sangsue de comm (p. 146) et d\'un pict-enregistreur (p. 150), et informe son utilisateur de ce qu\'il remarque ; en combat, le contrôleur peut demander une Action liee a ces outils en action gratuite (p. 86-87).', source: 'Guide Mechanicus p. 86' }),
  figer({ id: 'omnispex', nom: 'Omnispex', nomEn: 'Omnispex', categorie: 'equipement', secretsDeMars: true, cout: 2000, disponibilite: 'Très rare', encombrement: 1, encombrementTransporte: null, resume: 'Scanner manuel detectant emissions de chaleur, signatures de donnees et formes biologiques a moyenne portee, revelant les creatures cachees ; retire le desavantage de tir dans une zone sombre ou mal eclairee lors de l\'action Viser, et peut servir de longue-vue (p. 148 du livre de base) (p. 87).', source: 'Guide Mechanicus p. 86' }),
  figer({ id: 'opus-machina', nom: 'Opus Machina', nomEn: 'Opus Machina', categorie: 'equipement', secretsDeMars: true, cout: 300, disponibilite: 'Très rare', encombrement: 0, encombrementTransporte: null, resume: 'Symbole sacre du Culte (crâne et roue dentée), offert a tout adepte fidele et souvent modifie au fil de la vie, contenant parfois cles cypher, messages secrets, stockage de donnees ou champs refracteurs ; compte comme icône sainte (p. 148 du livre de base) pour les Mechanicus : +1 SR aux tests de Discipline (Peur) (p. 88).', source: 'Guide Mechanicus p. 86' }),
  figer({ id: 'pack-ailes-pteraxii', nom: 'Pack à ailes de Pteraxii', nomEn: 'Pteraxii Wing-pack', categorie: 'equipement', secretsDeMars: true, cout: 2500, disponibilite: 'Exotique', encombrement: 2, encombrementTransporte: 3, resume: 'Reactorurs et larges ailes a surfaces de vie reactives pour un vol contrôle en milieu degage : test de Pilotage pour obtenir une vitesse Vol (normal) jusqu\'a la fin du tour, ou planer sur plusieurs tours en descendant ; utilisable aussi comme augmétique apres modification des omoplates (p. 88).', source: 'Guide Mechanicus p. 86' }),
  figer({ id: 'harnais-servo', nom: 'Harnais servo', nomEn: 'Servo Harness', categorie: 'equipement', secretsDeMars: true, cout: 5000, disponibilite: 'Rare', encombrement: 2, encombrementTransporte: 3, resume: 'Harnais dorsal cybernetique avec grande source d\'energie permettant d\'utiliser jusqu\'a 4 outils simultanement, toujours prêts a l\'emploi (pas besoin de les saisir) ; si la source est endommagee, tous les outils cesses de fonctionner ; encombrement de base 2 (3) quel que soit le nombre d\'outils (p. 88-89).', source: 'Guide Mechanicus p. 86' }),
  // --- Armes de servo-crânes, p. 87 ---
  figer({ id: 'scalpel-mono-lame', nom: 'Scalpel mono-lame', nomEn: 'Mono-Blade Scalpel', categorie: 'equipement', secretsDeMars: true, cout: 400, disponibilite: 'Très rare', encombrement: 0, encombrementTransporte: null, profilArme: figer({ type: 'melee', specialisation: 'Mêlée (Une main)', degatsBase: 1, ajouteBF: true, traits: [t('penetrating', 2)] }), resume: 'Lame mono-moléculaire équipe notamment le crâne dissector : arme de mêlée une main, dégâts 1 + BF, Penetrant (2), encombrement 0, 400 solars, Très rare (p. 87).', source: 'Guide Mechanicus p. 87' }),
  figer({ id: 'aiguille-silencieuse', nom: 'Aiguille silencieuse', nomEn: 'Silent Needle', categorie: 'equipement', secretsDeMars: true, cout: 600, disponibilite: 'Très rare', encombrement: 0, encombrementTransporte: null, profilArme: figer({ type: 'melee', specialisation: 'Mêlée (Une main)', degatsBase: 1, ajouteBF: true, traits: [t('inflict', 'empoisonne')] }), resume: 'Aiguilles d\'injection du crâne injecteur, utilisant la compétence du commandant pour se faufiler et frapper sans bruit : arme de mêlée une main, dégâts 1 + BF, inflige empoisonne (1 degat au debut du tour, ignorant l\'armure), encombrement 0, 600 solars, Très rare (p. 87).', source: 'Guide Mechanicus p. 87' }),
  // --- Outils de harnais servo, tableau p. 89 ---
  figer({ id: 'outil-servo-plume-auto', nom: 'Plume automatique (outil servo)', nomEn: 'Auto-Quill (Servo Harness Tool)', categorie: 'outil-servo-harnais', secretsDeMars: true, limbSlots: 1, coutSupplementaire: 1150, resume: 'Outil de harnais servo : plume automatique (p. 145 du livre de base), 1 slot de membre, +1 150 solars de raccordement (p. 89).', source: 'Guide Mechanicus p. 89' }),
  figer({ id: 'outil-servo-outil-combine', nom: 'Outil combiné (outil servo)', nomEn: 'Combi-Tool (Servo Harness Tool)', categorie: 'outil-servo-harnais', secretsDeMars: true, limbSlots: 1, coutSupplementaire: 1300, resume: 'Outil de harnais servo : outil combiné (p. 146 du livre de base), 1 slot, +1 300 solars (p. 89).', source: 'Guide Mechanicus p. 89' }),
  figer({ id: 'outil-servo-lance-grapin', nom: 'Lance-grapin (outil servo)', nomEn: 'Grapnel Launcher (Servo Harness Tool)', categorie: 'outil-servo-harnais', secretsDeMars: true, limbSlots: 1, coutSupplementaire: 1550, resume: 'Outil de harnais servo : lance-grapin (p. 148 du livre de base), 1 slot, +1 550 solars (p. 89).', source: 'Guide Mechanicus p. 89' }),
  figer({ id: 'outil-servo-lascutter', nom: 'Lascutter (outil servo)', nomEn: 'Lascutter (Servo Harness Tool)', categorie: 'outil-servo-harnais', secretsDeMars: true, limbSlots: 1, coutSupplementaire: 1170, resume: 'Outil de harnais servo : lascutter (p. 148 du livre de base), 1 slot, +1 170 solars (p. 89).', source: 'Guide Mechanicus p. 89' }),
  figer({ id: 'outil-servo-haut-parleur', nom: 'Haut-parleur amplificateur (outil servo)', nomEn: 'Laud Hailer (Servo Harness Tool)', categorie: 'outil-servo-harnais', secretsDeMars: true, limbSlots: 1, coutSupplementaire: 1100, resume: 'Outil de harnais servo : haut-parleur amplificateur (p. 148 du livre de base), 1 slot, +1 100 solars (p. 89).', source: 'Guide Mechanicus p. 89' }),
  figer({ id: 'outil-servo-passe-partout', nom: 'Passe-partout (outil servo)', nomEn: 'Multikey (Servo Harness Tool)', categorie: 'outil-servo-harnais', secretsDeMars: true, limbSlots: 1, coutSupplementaire: 1200, resume: 'Outil de harnais servo : passe-partout (p. 150 du livre de base), 1 slot, +1 200 solars (p. 89).', source: 'Guide Mechanicus p. 89' }),
  figer({ id: 'outil-servo-pict-enregistreur', nom: 'Pict-enregistreur (outil servo)', nomEn: 'Pict Recorder (Servo Harness Tool)', categorie: 'outil-servo-harnais', secretsDeMars: true, limbSlots: 1, coutSupplementaire: 1200, resume: 'Outil de harnais servo : pict-enregistreur (p. 150 du livre de base), 1 slot, +1 200 solars (p. 89).', source: 'Guide Mechanicus p. 89' }),
  figer({ id: 'outil-servo-brouilleur', nom: 'Brouilleur de signaux (outil servo)', nomEn: 'Signal Jammer (Servo Harness Tool)', categorie: 'outil-servo-harnais', secretsDeMars: true, limbSlots: 1, coutSupplementaire: 1250, resume: 'Outil de harnais servo : brouilleur de signaux (p. 150 du livre de base), 1 slot, +1 250 solars (p. 89).', source: 'Guide Mechanicus p. 89' }),
  figer({ id: 'outil-servo-mechadendrite', nom: 'Méchadendrite (outil servo)', nomEn: 'Mechadendrite, Any (Servo Harness Tool)', categorie: 'outil-servo-harnais', secretsDeMars: true, limbSlots: 1, coutSupplementaire: 1000, resume: 'Outil de harnais servo : n\'importe quelle méchadendrite (p. 154 du livre de base), 1 slot, +1 000 solars (p. 89).', source: 'Guide Mechanicus p. 89' }),
  figer({ id: 'outil-servo-arme-supplementaire', nom: 'Arme supplémentaire (outil servo)', nomEn: 'Additional Weapon (Servo Harness Tool)', categorie: 'outil-servo-harnais', secretsDeMars: true, limbSlots: 1, coutSupplementaire: null, resume: 'Bras implante avec interface neurale supplémentaire permettant de manier et attaquer avec une arme à une main supplementaire (combinaison de deux armes, p. 214 du livre de base ; le talent Ambidextre annule la pénalité de main secondaire), 1 slot, coût de l\'arme + 200 solars (p. 89).', source: 'Guide Mechanicus p. 89' }),
  figer({ id: 'outil-servo-quadrupede', nom: 'Quadrupède (outil servo)', nomEn: 'Quadruped (Servo Harness Tool)', categorie: 'outil-servo-harnais', secretsDeMars: true, limbSlots: 2, coutSupplementaire: 1000, resume: 'Deux des quatre membres du harnais dedies servant de jambes supplémentaires : Avantage en Athlétisme (Escalade) et Réflexes (Equilibre), et fonctionnent comme des bottes magnétiques (collage à une surface ferromagnétique en Action, vitesse lente) (p. 89), 2 slots, +1 000 solars.', source: 'Guide Mechanicus p. 89' }),
  figer({ id: 'outil-servo-propulseurs', nom: 'Propulseurs de manœuvre (outil servo)', nomEn: 'Manoeuvring Thrusters (Servo Harness Tool)', categorie: 'outil-servo-harnais', secretsDeMars: true, limbSlots: 1, coutSupplementaire: 1000, resume: 'Petit jeu de propulseurs pour manœuvrer en faible gravité : +2 SR aux tests de Réflexes (Equilibre) et d\'Athlétisme (Escalade), 1 slot, +1 000 solars (p. 89).', source: 'Guide Mechanicus p. 89' }),
  figer({ id: 'outil-servo-bras-servo', nom: 'Servo-bras (outil servo)', nomEn: 'Servo-Arm (Servo Harness Tool)', categorie: 'outil-servo-harnais', secretsDeMars: true, limbSlots: 2, coutSupplementaire: 1000, resume: 'Outil de harnais servo : servo-bras (fiche p. 77), 2 slots, +1 000 solars (p. 89).', source: 'Guide Mechanicus p. 89' }),
  // --- Modifications d'armes et d'armures, tableau p. 90 (fiches p. 90-91) ---
  figer({ id: 'plaquage-adamantin', nom: 'Plaquage adamantin', nomEn: 'Adamantine Plating', categorie: 'modification', secretsDeMars: true, cout: 1000, disponibilite: 'Rare', compatibilite: 'bras et jambes augmétiques', resume: 'Placage d\'adamantium reserve aux membres bioniques : +1 armure sur la localisation, mais compte comme une augmétique supplémentaire dans la limite du bonus de Constitution ; le reflet du metal peut donner Avantage en Présence et desavantage en Discrétion selon le MJ (p. 90).', source: 'Guide Mechanicus p. 90' }),
  figer({ id: 'generateur-neurostatique', nom: 'Générateur neurostatique', nomEn: 'Neurostatic Generator', categorie: 'modification', secretsDeMars: true, cout: 2500, disponibilite: 'Exotique', compatibilite: 'casques', resume: 'Se règle sur une espèce connue : les créatures de cette espèce qui attaquent en mêlée ou à distance dans la même zone que le porteur subissent -2 SR (p. 90-91).', source: 'Guide Mechanicus p. 90' }),
  figer({ id: 'rayage-helicoidal-de-phase', nom: 'Rayage hélicoïdal de phase', nomEn: 'Phase Helix Rifling', categorie: 'modification', secretsDeMars: true, cout: 500, disponibilite: 'Très rare', compatibilite: 'armes de tir à projectiles solides', resume: 'Hélice progressive mystérieuse qui augmente la portee effective de l\'arme d\'un cran, bien adaptee aux munitions volatiles (p. 90-91).', source: 'Guide Mechanicus p. 90' }),
  figer({ id: 'optiques-de-poursuite-rapide', nom: 'Optiques de poursuite rapide', nomEn: 'Rapid Tracking Optics', categorie: 'modification', secretsDeMars: true, cout: 1000, disponibilite: 'Rare', compatibilite: 'toutes les armes de tir', resume: 'Viser ou Surveiller avec l\'arme équipée donne Avantage à la prochaine attaque ; exige un augmétique oculaire ou un autre moyen technologique de vue pour se connecter (p. 90-91).', source: 'Guide Mechanicus p. 90' }),
  figer({ id: 'ventilation-thermique', nom: 'Ventilation thermique', nomEn: 'Vent Shielding', categorie: 'modification', secretsDeMars: true, cout: 300, disponibilite: 'Rare', compatibilite: 'armes de tir Arc, Galvanique, Gamma, Eradication, Las, Plasma et Volkite', resume: 'Dissipe d\'urgence la chaleur d\'une arme à energie vers la zone immediate : sur une arme au trait Instable, seul un résultat de désastre de 8+ provoque l\'autodestruction (p. 90-91).', source: 'Guide Mechanicus p. 90' })
]);

/** Artefacts heretiques et xenos du Guide du MJ, p. 29-36, avec leur exposition a la Corruption. */
export const ARTEFACTS_MECHANICUS_MJ = Object.freeze([
  ...ARTEFACTS_PROTECTION_MJ,
  figer({
    id: 'tendons-du-creuset-du-warp', nom: 'Tendons du creuset du Warp', nomEn: 'Warp-Crucible Tendrils',
    categorie: 'augmetique',
    expositionCorruption: [expo(2, 'moyenne', 'installée, interagie ou utilisée')],
    resume: 'Méchadendrites impregnées d\'energies du Warp, se fixant comme une méchadendrite (p. 154 du livre de base) : le porteur a toujours une vitesse Rapide et, une fois par round, peut accomplir en action gratuite toute Action faite avec une autre méchadendrite (sauf balistique) ; test de Tech (Augmetiques ou Interdit) difficile (-10) pour comprendre ses effets apres quelques heures d\'etude (p. 30 MJ).',
    source: 'Guide MJ Mechanicus p. 30'
  }),
  figer({
    id: 'aile-de-faolchu', nom: 'Aile de Faolchú', nomEn: "Faolchú's Wing",
    categorie: 'objet',
    expositionCorruption: [expo(1, 'mineure', 'interagir ou utiliser')],
    profilMecanique: figer({ duree: '3 minutes', recharge: '1 jour standard terran', mouvement: 'Normal, Vol (Fast, Vol pour les Aeldari)' }),
    resume: 'Broche dorée en forme de plume de faucon, token de deuil aeldari : activée au toucher, profil de mouvement Normal + Vol (Fast + Vol pour les Aeldari) jusqu\'à 3 minutes, recharge d\'un jour standard terran ; tant qu\'elle est portée, désavantage aux tests de Discipline et de Rapport (aura de deuil), et l\'effet persiste le reste de la journée même après retrait (p. 33 MJ).',
    source: 'Guide MJ Mechanicus p. 33'
  }),
  figer({
    id: 'manteau-des-anciens', nom: 'Manteau des Anciens', nomEn: 'Mantle of Elders',
    categorie: 'augmetique',
    expositionCorruption: [expo(2, 'moyenne', 'interagir ou utiliser')],
    profilMecanique: figer({ equivalent: 'amelioration-logi-calcul', bonus: '1 Superiorité (Connais ton ennemi) au prochain combat après analyse stratégique' }),
    resume: 'Manteau runique à neuro-ports interfacing le système nerveux, capable de calculs stratégiques avances en synergie avec le porteur : compte comme une amélioration logi-calcul (p. 154 du livre de base) ; après analyse stratégique d\'ennemis déjà rencontrés avant une mission, +1 Superiorité au prochain combat (p. 34 MJ).',
    source: 'Guide MJ Mechanicus p. 34'
  }),
  figer({
    id: 'unite-de-projection-d-images-solides', nom: 'Unité de projection d’images solides', nomEn: 'Solid-Image Projection Unit',
    categorie: 'objet',
    expositionCorruption: [expo(1, 'mineure', 'interagir ou utiliser')],
    profilMecanique: figer({ duree: '1d5 rounds', recharge: '8 heures', effet: 'couverture moyenne pour les alliés dans la zone' }),
    resume: 'Projecteur de « lumière lourde » créant images illusoires et scenes trompant même capteurs et scanners : en Action, projette dans une zone unique, donnant le couvert moyen (p. 204 du livre de base) aux alliés de la zone, les hostiles en étant exclus ; dure 1d5 rounds, recharge 8 heures (p. 36 MJ).',
    source: 'Guide MJ Mechanicus p. 36'
  }),
  figer({
    id: 'projecteur-thermoneuronique', nom: 'Projecteur thermoneuronique', nomEn: 'Thermoneutronic Projector',
    categorie: 'modification',
    expositionCorruption: [expo(2, 'moyenne', 'interagir ou utiliser')],
    profilMecanique: figer({ trait: t('rend', 3), compatibilite: 'armes de type Flamme', installation: '1 heure et test de Tech (Ingénierie) ardu (-20)' }),
    resume: 'Modification d\'arme se fixant sur une arme à Flamme en 1 heure et un test de Tech (Ingénierie) ardu (-20) : l\'arme gagne le trait Déchirant (3), la chaleur dégagée pouvant brûler jusqu\'aux armures les plus lourdes (p. 36 MJ).',
    source: 'Guide MJ Mechanicus p. 36'
  })
]);
