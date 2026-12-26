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
 *      cout, disponibilite, chems?, resume, source }` ; `initiation` pour les 5 augmetiques
 *   d'initiation (p. 94-95), qui ne comptent pas dans la limite d'augmetiques (p. 95) ;
 *   `chems` (Injector Rig p. 98-99) : `[{ id, effets, duree? }]`.
 * - Equipement / modification (`EQUIPEMENTS_ET_MODS_MECHANICUS`, p. 86-91) :
 *   `{ id, nom, nomEn, categorie: 'equipement'|'outil-servo-harnais'|'modification',
 *      type? (modifications, imprimé p. 90 : 'armure'|'viseur'|'attache de combat'|'attache de support'),
 *      secretsDeMars: true, cout?, disponibilite?, encombrement?, encombrementTransporte?,
 *      limbSlots?, coutSupplementaire?, compatibilite?, profilArme?, variantes?, resume, source }` ;
 *   `variantes` (Guardian Skull p. 86-87) : `[{ id, effet }]` (gun/dissector/injector-skull).
 *   - `profilArme` (p. 87) : `{ type: 'melee', specialisation, degatsBase, ajouteBF,
 *     traits }` comme dans armes-core.js.
 * - Artefact MJ (`ARTEFACTS_MECHANICUS_MJ`, p. 29-36) :
 *   `{ id, nom, nomEn, categorie: 'protection'|'augmetique'|'objet'|'modification',
 *      expositionCorruption: [{ valeur, niveau, condition, frequence }], profilMecanique?,
 *      resume, source }`.
 *   - `expositionCorruption` : expositions de Corruption du livre (p. 29 et 32 MJ :
 *     mineure = 1, moderee = 2, majeure = 4, niveaux d'`EXPOSITIONS_CORRUPTION`), declenchees
 *     une fois par jour ; `condition` dit qui est touché (interagir/porter/utiliser...).
 *     p. 32 MJ : les artefacts xenos ne causent de Corruption qu'aux Tech-Priests et
 *     Tech-Adepts ; les 3 artefacts du Chaos p. 30 touchent tous les personnages.
 */
const figer = o => {
  if (Object.isFrozen(o)) return o;
  for (const k of Object.keys(o)) {
    const v = o[k];
    if (Array.isArray(v)) o[k] = Object.freeze(v.map(x => (x !== null && typeof x === 'object' ? figer(x) : x)));
    else if (v !== null && typeof v === 'object') o[k] = figer(v);
  }
  return Object.freeze(o);
};
const t = (id, valeur) => Object.freeze(valeur === undefined ? { id } : { id, valeur });

/** Exposition a la Corruption (p. 29/32 MJ) : valeur 1 mineure, 2 moderee, 4 majeure, une fois par jour. */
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
    expositionCorruption: [expo(2, 'moderee', 'interagir, porter ou utiliser (tous personnages)')],
    resume: 'Casque baroque au vert-de-gris indelebile : photo-viseurs + respirateur (p. 144 du livre de base) + auspex integre (p. 145) ; +3 DR aux tests de Perception (vue, ouie, odorat), permet Perception (Psyniscience) sans talent ; armure 2, enc 0 (2) ; test de Tech (Augmetiques ou Interdit) Difficile (-10) pour comprendre (p. 30 MJ).',
    source: 'Guide MJ Mechanicus p. 30'
  }),
  figer({
    id: 'casque-vox-kakophoniste', nom: 'Casque vox du Kakophoniste', nomEn: "Kakophonist's Vox Helm",
    categorie: 'protection', origine: 'mj', localisations: ['tete'], armure: 4, bouclierRating: null,
    encombrement: 2, encombrementTransporte: 3, traits: [],
    expositionCorruption: [expo(1, 'mineure', 'interagir ou utiliser (tous personnages)'), expo(2, 'moderee', 'porter (tous personnages)')],
    profilMecanique: figer({
      type: 'casque',
      arme: figer({ degatsBase: 8, ajouteBF: false, portee: 'courte', cible: 'toutes les autres créatures à portée Courte (sauf le porteur)', traits: [t('inflict', 'assourdi'), t('penetrating', 5)] }),
      zoneMoyenne: 'toutes les créatures à portée Moyenne : Discipline (Peur) Difficile (-10) ou état Effrayé'
    }),
    resume: 'Casque biomécanique soudé à la chair, quasi impossible à retirer (Endurance (Douleur) Très ardu (-30)) ; réaction, 1 fois par rencontre : 8 dégâts, Assourdi, Pénétrant (5) à toutes les autres créatures à portée Courte (sauf le porteur) ; à portée Moyenne, toutes les créatures : Discipline (Peur) Difficile (-10) ou état Effrayé ; porté : talent Voix dérangeante, armure 4, enc 2 (3) (p. 30 MJ).',
    source: 'Guide MJ Mechanicus p. 30'
  }),
  figer({
    id: 'raiment-starmist', nom: 'Raiment Starmist', nomEn: 'Starmist Raiment',
    categorie: 'protection', origine: 'mj', localisations: ['toutes'], armure: 3, bouclierRating: null,
    encombrement: 1, encombrementTransporte: 2, traits: [t('subtle')],
    expositionCorruption: [expo(1, 'mineure', 'interagir ou utiliser (Tech-Priests et Tech-Adepts uniquement, p. 32 MJ)')],
    resume: 'Holo-combinaison aeldari tissée d\'argent liquide projetant des images d\'étoiles anciennes : armure 3 partout, discret (Subtle), enc 1 (2) ; Action ou réaction : réaction supplémentaire par round et désavantage aux adversaires en mêlée et tir ; non-Aeldari : désavantage en Perception (Vue) et Intuition (Alentours) ; Corruption réservée aux Tech-Priests et Tech-Adepts (p. 33 MJ).',
    source: 'Guide MJ Mechanicus p. 33'
  }),
  figer({
    id: 'bouclier-bastion', nom: 'Bouclier Bastion', nomEn: 'Bastion Shield',
    categorie: 'protection', origine: 'mj', localisations: [], armure: null, bouclierRating: null,
    encombrement: 0, encombrementTransporte: null, traits: [],
    champDeForce: figer({ protection: '1d10', overload: 10 }),
    expositionCorruption: [expo(1, 'mineure', 'interagir ou utiliser (Tech-Priests et Tech-Adepts uniquement, p. 32 MJ)')],
    resume: 'Crête runique et héraldique projetant un dôme de champs de force entrelacés : champ de force de protection 1d10, surcharge 10, encombrement 0 (comme p. 142 du livre de base) ; tant qu\'il est actif, les armes de tir visant le porteur ou un allié dans la même zone ne bénéficient pas des traits Pénétrant ni Déchirant ; n\'expose à la Corruption que les Tech-Priests et Tech-Adepts (p. 35 MJ).',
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
    resume: 'Amulette Cog Mechanicum, symbole sacré du Culte : champ de force couvrant tout le corps une fois activée, rating de bouclier 3, projection imparfaite laissant deviner le point faible ; dure 1 heure sans risque de grillage, recharge en quelques heures sur source puissante ; les Tech-Adepts la rechargent en route (plus d\'1 heure) sur une bobine potentia ; 5 000 solars, Très rare (p. 84).',
    source: 'Guide Mechanicus p. 84'
  }),
  figer({
    id: 'raiments-benis', nom: 'Raiments bénis', nomEn: 'Blessed Raiments',
    categorie: 'armure', origine: 'joueur', localisations: ['bras', 'corps', 'jambe'], armure: 2, bouclierRating: null,
    encombrement: 3, encombrementTransporte: 4, traits: [t('durable'), t('subtle')], secretsDeMars: true,
    cout: 1000, disponibilite: 'Exotique',
    resume: 'Robes de Skitarii traitées avec une révérence supérieure, imbibées de micro-sphères de plomb qui sapent l\'énergie des impacts contre les menaces physiques et énergétiques, au prix d\'un poids nettement plus élevé, portées par-dessus la plaque de guerre skitarii ; armure 2, durable (Durable) et discret (Subtle), encombrement 3 (4), 1 000 solars, Exotique (p. 84-85).',
    source: 'Guide Mechanicus p. 84'
  }),
  figer({
    id: 'ecaille-de-dragon', nom: 'Écailles de dragon', nomEn: 'Dragon Scale',
    categorie: 'armure', origine: 'joueur', localisations: ['toutes'], armure: 8, bouclierRating: null,
    encombrement: 8, encombrementTransporte: 10, traits: [t('durable'), t('heavy', 4), t('ornamental')], secretsDeMars: true,
    cout: 500000, disponibilite: 'Exotique',
    resume: 'Armure de puissance Mechanicus forgée par un maître Artificier, alimentée par la bobine potentia du porteur : activée, encombrement 0 et +10 Force, critique non blessant ignoré ; bobine endommagée, désactivée ou vidée = bonus perdus ; armure 8, durable (Durable), lourd (Heavy 4), ornemental (Ornamental), enc 8 (10), 500 000 solars, Exotique (p. 84-85).',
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
    resume: 'Robes rouges des dunes martiennes ourlees d\'or des engrenages de l\'Omnissiah, protégeant de la poussière les bionics portées dessous et faciles à customiser pour des membres ou augmétiques supplémentaires ; armure 1, discret (Subtle), encombrement 1 (2), 100 solars, Commune (p. 84-85).',
    source: 'Guide Mechanicus p. 84'
  }),
  figer({
    id: 'armure-de-bataille-sicarienne', nom: 'Armure de bataille sicarienne', nomEn: 'Sicarian Battle Armour',
    categorie: 'armure', origine: 'joueur', localisations: ['toutes'], armure: 4, bouclierRating: null,
    encombrement: 2, encombrementTransporte: 3, traits: [t('durable')], secretsDeMars: true,
    cout: 3000, disponibilite: 'Exotique',
    resume: 'Alliage multicouche aegium, léger et flexible, dispersant l\'énergie des impacts sur tout le corps, destiné aux Sicariens (Ruststalkers et Infiltrators) qui doivent fermer rapidement et discrètement ; armure 4, durable (Durable), encombrement 2 (3), 3 000 solars, Exotique (p. 84-85).',
    source: 'Guide Mechanicus p. 84'
  }),
  figer({
    id: 'plaque-de-guerre-skitarii', nom: 'Plaque de guerre skitarii', nomEn: 'Skitarii War Plate',
    categorie: 'armure', origine: 'joueur', localisations: ['toutes'], armure: 6, bouclierRating: null,
    encombrement: 3, encombrementTransporte: 4, traits: [t('heavy', 3)], secretsDeMars: true,
    cout: 3000, disponibilite: 'Exotique',
    resume: 'Armure conçue pour être portée des années, un environnement complet : cellules recombinantes sous les plaques recyclent l\'humidité du porteur en gel protecteur contre les radiations et autres dangers ; sigle du monde-forge et numéro de section sur les robes ; armure 6, lourd (Heavy 3), encombrement 3 (4), 3 000 solars, Exotique (p. 84-85).',
    source: 'Guide Mechanicus p. 84'
  }),
  ...ARTEFACTS_PROTECTION_MJ
]);

/** Augmetiques du Guide du Joueur : tableau p. 94 (27 entrees) + data-tethers p. 94 (section p. 97-98). */
export const AUGMETIQUES_MECHANICUS = Object.freeze([
  figer({ id: 'oeil-d-achille', nom: 'Œil d’Achille', nomEn: 'Achillan Eye', type: 'implant', secretsDeMars: true, cout: 10000, disponibilite: 'Exotique', resume: 'Version avancée des augmétiques des Serberys, montée sur un court membre : les cibles visées ne bénéficient du couvert que si elles y sont entièrement à l\'abri, et l\'on peut relancer les jets de sévérité d\'un critique (p. 96).', source: 'Guide Mechanicus p. 94' }),
  figer({ id: 'coeur-antigrav', nom: 'Cœur antigrav', nomEn: 'Antigrav Core', type: 'implant', secretsDeMars: true, cout: 20000, disponibilite: 'Exotique', resume: 'Flotte en permanence 1 à 2 mètres au-dessus du sol (sauf désactivation volontaire), ignore le terrain difficile et ajoute +2 DR aux tests d\'Athlétisme (Escalade) en réduisant fonctionnellement le poids du porteur (p. 96).', source: 'Guide Mechanicus p. 94' }),
  figer({ id: 'implant-autosanguin', nom: 'Implant autosanguin', nomEn: 'Autosanguine Implant', type: 'implant', secretsDeMars: true, cout: 10000, disponibilite: 'Exotique', resume: 'Sang remplacé par un liquide synthétique aux nanomachines réparant instantanément les vaisseaux déchirés : récupère de l\'état Hémorragique un round après l\'avoir subi, Avantage aux tests d\'Endurance contre les contaminations du sang (poisons injectés, armes infectieuses), et récupère 1 Blessure par jour tant que l\'implant est actif (p. 96).', source: 'Guide Mechanicus p. 94' }),
  figer({ id: 'cortex-binaire', nom: 'Cortex binaire', nomEn: 'Binary Cortex', type: 'implant', secretsDeMars: true, cout: 15000, disponibilite: 'Exotique', resume: 'Second cerveau de Tech-Adept relié au porteur (Int 40, 6 spécialisations) : vaut action Aide sur les tests de compétences d\'Intelligence où il avait au moins 1 Progression ; maladresse sur un tel test = Sonné 1 round ; critique à la tête (25 % de toucher le cortex) : seules coup étourdissant, lacération, commotion cérébrale et crâne fracturé l\'atteignent, chacune le détruisant aussitôt (p. 96-97).', source: 'Guide Mechanicus p. 94' }),
  figer({ id: 'circuits-craniens', nom: 'Circuits crâniens', nomEn: 'Cranial Circuitry (Initiation)', type: 'implant', initiation: true, secretsDeMars: true, cout: 1000, disponibilite: 'Rare', resume: 'Maille de processeurs et d\'implants corticaux places dans la matiere cerebrale ou boulonnes sur le crane : socle et connectivite de toutes les augmetiques mentales ulterieures ; ne compte pas dans la limite d\'augmetiques (p. 94-95).', source: 'Guide Mechanicus p. 94' }),
  figer({ id: 'manteau-cybernetique', nom: 'Manteau cybernétique', nomEn: 'Cyber Mantle (Initiation)', type: 'implant', initiation: true, secretsDeMars: true, cout: 2000, disponibilite: 'Rare', resume: 'Extension des circuits craniens le long de la colonne vertebrale, ancre de la plupart des augmetiques corporelles (mechadendrites, capteurs) ; ne compte pas dans la limite d\'augmetiques (p. 94-95).', source: 'Guide Mechanicus p. 94' }),
  figer({ id: 'matrice-electoo', nom: 'Matrice electoo', nomEn: 'Electoo Matrix', type: 'implant', secretsDeMars: true, cout: 3000, disponibilite: 'Rare', resume: 'Réseau de câbles sous-cutanés transformant le porteur en conducteur vivant de la Force Motrice : perçoit les courants électriques, y compris les signaux bioélectriques des créatures vivantes, à courte portée ; tant qu\'il est aveuglé, aucun désavantage en mêlée et aux tests de Réflexes (Esquive) (p. 98).', source: 'Guide Mechanicus p. 94' }),
  figer({ id: 'electoos', nom: 'Electoos', nomEn: 'Electoos (Initiation)', type: 'implant', initiation: true, secretsDeMars: true, cout: 200, disponibilite: 'Rare', resume: 'Tatouage d\'encres synthetiques sous-cutanees reagissant aux conditions electriques, aux ultraviolets directs ou a un impact sur la zone : identification des cohortes skitarii et autres usages ; ne compte pas dans la limite d\'augmetiques (p. 94-95).', source: 'Guide Mechanicus p. 94' }),
  figer({ id: 'greffes-electro', nom: 'Greffes électro', nomEn: 'Electro-Grafts (Initiation)', type: 'implant', initiation: true, secretsDeMars: true, cout: 250, disponibilite: 'Rare', resume: 'Faisceau sous-cutane de capteurs, ports et cables percevant directement les courants alimentant un cogitateur : sixieme sens vers l\'esprit machine ; ne compte pas dans la limite d\'augmetiques (p. 94-95).', source: 'Guide Mechanicus p. 94' }),
  figer({ id: 'oeil-de-serberys', nom: 'Œil de Serberys', nomEn: 'Eye of Serberys', type: 'implant', secretsDeMars: true, cout: 10000, disponibilite: 'Exotique', resume: 'Reduit de 3 l\'armure que la cible obtient du couvert procure par d\'autres personnages (gardes du corps, subordonnes) ; Viser ou Chercher contre une cible donne Avantage aux tests pour la suivre tant qu\'on ne la perd pas de vue plus de quelques minutes (p. 98).', source: 'Guide Mechanicus p. 94' }),
  figer({ id: 'echappement-d-encens', nom: 'Échappement d’encens', nomEn: 'Incense Exhaust', type: 'implant', secretsDeMars: true, cout: 1000, disponibilite: 'Rare', resume: 'Action pour repandre une fumee sacree melangee d\'effluves et d\'huiles benites : la zone devient legerement voilee ; on peut continuer chaque tour sans action ou couper sans action, la fumee se dissipe apres 1d5 rounds (p. 98).', source: 'Guide Mechanicus p. 94' }),
  figer({
    id: 'grille-d-injection', nom: 'Grille d’injection', nomEn: 'Injector Rig', type: 'implant', secretsDeMars: true, cout: 1500, disponibilite: 'Exotique',
    chems: [
      figer({ id: 'FZ-392', effets: '+1 BF et immunisé à l\'état Effrayé', duree: '1d10 rounds' }),
      figer({ id: 'SL-203', effets: '+1 BAg et +1 BPer, vitesse rapide', duree: '1d10 rounds' }),
      figer({ id: 'SM-163', effets: 'ignore les effets des blessures critiques et des Blessures', duree: '1d10 + BE rounds' }),
      figer({ id: 'DT-474', effets: 'retire l\'état Empoisonné (y compris du double chem) et les effets récents d\'autres drogues ; test d\'Endurance (Poison) Intermédiaire (+0) ou Sonné 1d10 minutes' })
    ],
    resume: 'Fioles et injecteurs hypodermiques : action gratuite pour injecter un chem sur soi ou une cible à portée immédiate (5 doses par chem, 150 solars la dose, Rare) ; deux chems actifs = Empoisonné (mineur) jusqu\'à la fin des deux ; critique : 20 % d\'endommager la grille (Empoisonné majeur 1d5 rounds) ; effets des 4 chems FZ-392, SL-203, SM-163, DT-474 dans `chems` (p. 98-99).', source: 'Guide Mechanicus p. 94'
  }),
  figer({ id: 'ruche-de-mechadendrites', nom: 'Ruche de méchadendrites', nomEn: 'Mechadendrite Hive', type: 'implant', secretsDeMars: true, cout: 3000, disponibilite: 'Très rare', resume: 'Jusqu\'a 4 mechadendrites combinees en une seule augmetique, payees individuellement en plus du cœur de la ruche ; arme de melee avec le profil de l\'eviscerateur (p. 128 du livre de base) si au moins deux membres sont libres et fonctionnels (p. 99).', source: 'Guide Mechanicus p. 94' }),
  figer({ id: 'stabilisateurs-de-mechadendrites', nom: 'Stabilisateurs de méchadendrites', nomEn: 'Mechadendrite Stabilisers', type: 'implant', secretsDeMars: true, cout: 4000, disponibilite: 'Très rare', resume: 'Paire de pinces à capteurs gyroscopiques compensant les variations de gravité : aucun désavantage dû au vide (vaisseau qui tangue, gravité nulle) ; Action pour se coller à une surface ferromagnétique (ignore gravité nulle ou faible) ; en gravité normale, test d\'Athlétisme (Escalade) ou Réflexes (Acrobaties) Intermédiaire (+0) pour marcher sur murs et plafonds métalliques ou s\'y ancrer (p. 99).', source: 'Guide Mechanicus p. 94' }),
  figer({ id: 'generateur-neurostatique-augmetique', nom: 'Générateur neurostatique (augmétique)', nomEn: 'Neurostatic Generator*', type: 'implant', secretsDeMars: true, cout: 2500, disponibilite: 'Exotique', resume: 'Fiche p. 91 (modification de casque pouvant aussi se porter en augmétique) : réglé sur une espèce connue, les créatures de cette espèce qui attaquent en mêlée ou à distance dans la même zone subissent -2 DR (p. 91).', source: 'Guide Mechanicus p. 94' }),
  figer({ id: 'bobines-potentia', nom: 'Bobines potentia', nomEn: 'Potentia Coils (Initiation)', type: 'implant', initiation: true, secretsDeMars: true, cout: 1000, disponibilite: 'Rare', resume: 'Reliees au manteau cybernetique, stockent l\'energie alimentant toutes les autres augmetiques et les armes personnelles ; ne comptent pas dans la limite d\'augmetiques (p. 94-95).', source: 'Guide Mechanicus p. 94' }),
  figer({ id: 'serres-de-pteraxii', nom: 'Serres de Pteraxii', nomEn: 'Pteraxii Talons*', type: 'implant', secretsDeMars: true, cout: 2000, disponibilite: 'Très rare', resume: 'Serres acerees des Pteraxii Sterylizors adaptees en arme de poing aux pieds : mains libres pour d\'autres armes (fiche p. 77).', source: 'Guide Mechanicus p. 94' }),
  figer({ id: 'pack-ailes-pteraxii-augmetique', nom: 'Pack à ailes de Pteraxii (augmétique)', nomEn: 'Pteraxii Wing-pack*', type: 'implant', secretsDeMars: true, cout: 4000, disponibilite: 'Exotique', resume: 'Pack a ailes de Pteraxii installe comme augmetique apres modification des omoplates : Avantage a tous les tests de Pilotage ou d\'Athletisme lies a l\'usage des ailes (fiche p. 88).', source: 'Guide Mechanicus p. 94' }),
  figer({ id: 'rite-de-la-pure-pensee', nom: 'Rite de la pure pensée', nomEn: 'Rite of Pure Thought', type: 'implant', secretsDeMars: true, cout: 12000, disponibilite: 'Exotique', resume: 'Hémisphère droit du cerveau remplacé par un cogitateur : immunisé à l\'état Effrayé, Avantage aux tests de Logique et de Discipline (Sang-froid), désavantage aux tests de Rapport (Charme) ; change inévitablement la personnalité et le comportement (p. 100).', source: 'Guide Mechanicus p. 94' }),
  figer({ id: 'canister-du-sanctus', nom: 'Canister du Sanctus', nomEn: 'Sanctus Canister', type: 'implant', secretsDeMars: true, cout: 12000, disponibilite: 'Exotique', resume: 'Cylindres pulsants inspirant la dévotion : Avantage aux tests de Présence pour affecter, inspirer ou commander des membres du Culte de la Machine ; prolonge la durée de vie naturelle de d5 + 2 décennies (si retiré ou inactif, retour au vieillissement naturel) (p. 100).', source: 'Guide Mechanicus p. 94' }),
  figer({ id: 'implant-de-lames-de-secutor', nom: 'Implant de lames de Secutor', nomEn: 'Secutor-Class Blade Implant', type: 'implant', secretsDeMars: true, cout: 5000, disponibilite: 'Exotique', resume: 'Des dizaines de lames rétractables cachées dans les poignets, paumes et avant-bras : compte comme toujours armé d\'un couteau (p. 128 du livre de base) avec les traits discret (Subtle) et Pénétrant (2), mais sans Lancer (courte) (p. 100).', source: 'Guide Mechanicus p. 94' }),
  figer({ id: 'servo-bras-augmetique', nom: 'Servo-bras (augmétique)', nomEn: 'Servo Arm*', type: 'implant', secretsDeMars: true, cout: 4000, disponibilite: 'Très rare', resume: 'Méchadendrites bien plus puissantes et solides, emblématiques des Enginseers et Techmarines : principalement pour les réparations de terrain ; Avantage pour agripper un adversaire ou aux tests d\'Athlétisme (Force) (fiche p. 77).', source: 'Guide Mechanicus p. 94' }),
  figer({ id: 'jambes-de-pattern-sicarien', nom: 'Jambes de pattern sicarien', nomEn: 'Sicarian Pattern Legs', type: 'implant', secretsDeMars: true, cout: 4000, disponibilite: 'Exotique', resume: 'Paire obligatoire comptant pour 2 augmétiques (coût indiqué pour la paire) : sabots digitigrades à gyroscopes, +1 armure sur les jambes, +1 DR aux tests de Force utilisant les jambes (la paire), ignore le terrain difficile (p. 101).', source: 'Guide Mechanicus p. 94' }),
  figer({ id: 'coeur-radium-de-vanguard', nom: 'Cœur radium de Vanguard', nomEn: 'Vanguard Radium Core', type: 'implant', secretsDeMars: true, cout: 6000, disponibilite: 'Exotique', resume: 'Les non-Mechanicus partageant la zone avec le porteur subissent l\'etat empoisonne (mineur) ; l\'effet ne se cumule pas avec lui-meme ni avec le trait Saturation rad de PNJ (p. 101).', source: 'Guide Mechanicus p. 94' }),
  figer({ id: 'unite-de-deflagration-voltagheist', nom: 'Unité de déflagration voltagheist', nomEn: 'Voltagheist Blast Unit', type: 'implant', secretsDeMars: true, cout: 7000, disponibilite: 'Exotique', resume: 'Action : depense n\'importe quel nombre de charges de Force Motrice pour infliger 1 degat par charge (ignorant l\'armure) a chaque autre personnage a courte portee ; la cible peut depenser sa reaction pour esquiver comme face a une grenade (p. 101).', source: 'Guide Mechanicus p. 94' }),
  figer({ id: 'champ-voltagheist', nom: 'Champ de force voltagheist', nomEn: 'Voltagheist Field', type: 'implant', secretsDeMars: true, cout: 5000, disponibilite: 'Exotique', resume: 'Reaction : depense des charges de Force Motrice pour gagner +1 armure par charge contre cette attaque ; si le porteur reussit une attaque avec des gantelets electrostatiques ou un bâton sangsue electrique (p. 75), +2 armure par charge jusqu\'au debut de son prochain tour (p. 101).', source: 'Guide Mechanicus p. 94' }),
  figer({ id: 'bras-arme', nom: 'Bras-arme', nomEn: 'Weapon Arm', type: 'implant', secretsDeMars: true, cout: 2000, disponibilite: 'Très rare', resume: 'Remplace un bras par une arme (+ coût de l\'arme) : Avantage aux attaques et tâches liées ; encombrement et trait Lourd (Heavy) de l\'arme montée toujours pris en compte ; pas d\'arme à deux mains hors du bras-arme ; si l\'arme à énergie impériale est branchée sur la bobine potentia et que sa source est affectée (vidée ou à recharger), test d\'Endurance Accessible (+20) sinon Exténué (mineur) (p. 101).', source: 'Guide Mechanicus p. 94' }),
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
  figer({ id: 'galette-doctrinale', nom: 'Galette doctrinale', nomEn: 'Doctrina Wafer', categorie: 'equipement', secretsDeMars: true, cout: 4000, disponibilite: 'Exotique', encombrement: 0, encombrementTransporte: null, resume: 'Galette programmable de biomatière et d\'électronique contrôlant des robots (ex. Kastelan) : test de Tech (Automata) Intermédiaire (+0) pour programmer une routine, insérée dans la fente derrière la plaque de poitrine d\'un robot, ensuite non modifiable (p. 86).', source: 'Guide Mechanicus p. 86' }),
  figer({
    id: 'crane-gardien', nom: 'Crâne gardien', nomEn: 'Guardian Skull', categorie: 'equipement', secretsDeMars: true, cout: 5000, disponibilite: 'Rare', encombrement: 0, encombrementTransporte: 1,
    variantes: [
      figer({ id: 'gun-skull', effet: '+1 dégât par DR de l\'attaque du commandant' }),
      figer({ id: 'dissector-skull', effet: '+1 DR pour opérer la matière biologique ; scalpel mono-lame intégré' }),
      figer({ id: 'injector-skull', effet: 'utilise la compétence du commandant pour se faufiler sans bruit et attaquer avec l\'aiguille silencieuse ; charge chimique interchangeable' })
    ],
    resume: 'Servo-crâne armé d\'une arme de tir d\'encombrement 1 (ex. carabine laser) ou d\'aiguilles d\'injection pneumatiques ; compte comme servo-crâne monotâche (p. 149 du livre de base) avec au choix l\'une des 3 variantes de `variantes` (p. 86-87).', source: 'Guide Mechanicus p. 86'
  }),
  figer({ id: 'crane-infoslave', nom: 'Crâne infoslave', nomEn: 'Infoslave Skull', categorie: 'equipement', secretsDeMars: true, cout: 5000, disponibilite: 'Rare', encombrement: 0, encombrementTransporte: 1, resume: 'Compte comme un servo-crâne (p. 323 du livre de base) equipe simultanement d\'un auspex (p. 145), d\'une sangsue de comm (p. 146) et d\'un pict-enregistreur (p. 150), et informe son utilisateur de ce qu\'il remarque ; en combat, le contrôleur peut demander une Action liee a ces outils en action gratuite (p. 86-87).', source: 'Guide Mechanicus p. 86' }),
  figer({ id: 'omnispex', nom: 'Omnispex', nomEn: 'Omnispex', categorie: 'equipement', secretsDeMars: true, cout: 2000, disponibilite: 'Très rare', encombrement: 1, encombrementTransporte: null, resume: 'Scanner manuel : en Action, révèle à portée Moyenne émissions de chaleur, signes de vie, mouvements et autres données, pouvant révéler les créatures cachées (le MJ peut exiger un test de Tech) ; retire le désavantage de tir dans une zone sombre ou mal éclairée lors de l\'action Viser, et peut servir de longue-vue (p. 148 du livre de base) (p. 87).', source: 'Guide Mechanicus p. 86' }),
  figer({ id: 'opus-machina', nom: 'Opus Machina', nomEn: 'Opus Machina', categorie: 'equipement', secretsDeMars: true, cout: 300, disponibilite: 'Très rare', encombrement: 0, encombrementTransporte: null, resume: 'Symbole sacré du Culte (crâne et roue dentée), offert à tout adepte fidèle et souvent modifié au fil de la vie, contenant parfois clés cypher, messages secrets, stockage de données ou champs réfracteurs ; compte comme icône sainte (p. 148 du livre de base) pour les Mechanicus : +1 DR aux tests de Discipline (Peur) (p. 88).', source: 'Guide Mechanicus p. 86' }),
  figer({ id: 'pack-ailes-pteraxii', nom: 'Pack à ailes de Pteraxii', nomEn: 'Pteraxii Wing-pack', categorie: 'equipement', secretsDeMars: true, cout: 2500, disponibilite: 'Exotique', encombrement: 2, encombrementTransporte: 3, resume: 'Réacteurs et larges ailes à surfaces de vie réactives pour un vol contrôlé en milieu dégagé : test de Pilotage pour obtenir une vitesse Vol (normale) jusqu\'à la fin du tour, ou planer sur plusieurs tours en descendant ; utilisable aussi comme augmétique après modification des omoplates (p. 88).', source: 'Guide Mechanicus p. 86' }),
  figer({ id: 'harnais-servo', nom: 'Harnais servo', nomEn: 'Servo Harness', categorie: 'equipement', secretsDeMars: true, cout: 5000, disponibilite: 'Rare', encombrement: 2, encombrementTransporte: 3, resume: 'Harnais dorsal cybernétique avec grande source d\'énergie permettant d\'utiliser jusqu\'à 4 outils simultanément, toujours prêts à l\'emploi (pas besoin de les saisir) ; si la source est endommagée, tous les outils cessent de fonctionner ; encombrement de base 2 (3) quel que soit le nombre d\'outils (p. 88-89).', source: 'Guide Mechanicus p. 86' }),
  // --- Armes de servo-crânes, p. 87 ---
  figer({ id: 'scalpel-mono-lame', nom: 'Scalpel mono-lame', nomEn: 'Mono-Blade Scalpel', categorie: 'equipement', secretsDeMars: true, cout: 400, disponibilite: 'Très rare', encombrement: 0, encombrementTransporte: null, profilArme: figer({ type: 'melee', specialisation: 'Mêlée (Une main)', degatsBase: 1, ajouteBF: true, traits: [t('penetrating', 2)] }), resume: 'Lame mono-moléculaire équipant notamment le crâne dissector : arme de mêlée une main, dégâts 1 + BF, Pénétrant (2), encombrement 0, 400 solars, Très rare (p. 87).', source: 'Guide Mechanicus p. 87' }),
  figer({ id: 'aiguille-silencieuse', nom: 'Aiguille silencieuse', nomEn: 'Silent Needle', categorie: 'equipement', secretsDeMars: true, cout: 600, disponibilite: 'Très rare', encombrement: 0, encombrementTransporte: null, profilArme: figer({ type: 'melee', specialisation: 'Mêlée (Une main)', degatsBase: 1, ajouteBF: true, traits: [t('inflict', 'empoisonne')] }), resume: 'Aiguilles d\'injection du crâne injecteur, utilisant la compétence du commandant pour se faufiler et frapper sans bruit : arme de mêlée une main, dégâts 1 + BF, inflige l\'état Empoisonné (1 dégât au début du tour, ignorant l\'armure), encombrement 0, 600 solars, Très rare (p. 87).', source: 'Guide Mechanicus p. 87' }),
  // --- Outils de harnais servo, tableau p. 89 ---
  figer({ id: 'outil-servo-plume-auto', nom: 'Plume automatique (outil servo)', nomEn: 'Auto-Quill (Servo Harness Tool)', categorie: 'outil-servo-harnais', secretsDeMars: true, limbSlots: 1, coutSupplementaire: 1150, resume: 'Outil de harnais servo : plume automatique (p. 145 du livre de base), 1 emplacement de membre, +1 150 solars de raccordement (p. 89).', source: 'Guide Mechanicus p. 89' }),
  figer({ id: 'outil-servo-outil-combine', nom: 'Outil combiné (outil servo)', nomEn: 'Combi-Tool (Servo Harness Tool)', categorie: 'outil-servo-harnais', secretsDeMars: true, limbSlots: 1, coutSupplementaire: 1300, resume: 'Outil de harnais servo : outil combiné (p. 146 du livre de base), 1 emplacement, +1 300 solars (p. 89).', source: 'Guide Mechanicus p. 89' }),
  figer({ id: 'outil-servo-lance-grapin', nom: 'Lance-grapin (outil servo)', nomEn: 'Grapnel Launcher (Servo Harness Tool)', categorie: 'outil-servo-harnais', secretsDeMars: true, limbSlots: 1, coutSupplementaire: 1550, resume: 'Outil de harnais servo : lance-grapin (p. 148 du livre de base), 1 emplacement, +1 550 solars (p. 89).', source: 'Guide Mechanicus p. 89' }),
  figer({ id: 'outil-servo-lascutter', nom: 'Lascutter (outil servo)', nomEn: 'Lascutter (Servo Harness Tool)', categorie: 'outil-servo-harnais', secretsDeMars: true, limbSlots: 1, coutSupplementaire: 1170, resume: 'Outil de harnais servo : lascutter (p. 148 du livre de base), 1 emplacement, +1 170 solars (p. 89).', source: 'Guide Mechanicus p. 89' }),
  figer({ id: 'outil-servo-haut-parleur', nom: 'Haut-parleur amplificateur (outil servo)', nomEn: 'Laud Hailer (Servo Harness Tool)', categorie: 'outil-servo-harnais', secretsDeMars: true, limbSlots: 1, coutSupplementaire: 1100, resume: 'Outil de harnais servo : haut-parleur amplificateur (p. 148 du livre de base), 1 emplacement, +1 100 solars (p. 89).', source: 'Guide Mechanicus p. 89' }),
  figer({ id: 'outil-servo-passe-partout', nom: 'Passe-partout (outil servo)', nomEn: 'Multikey (Servo Harness Tool)', categorie: 'outil-servo-harnais', secretsDeMars: true, limbSlots: 1, coutSupplementaire: 1200, resume: 'Outil de harnais servo : passe-partout (p. 150 du livre de base), 1 emplacement, +1 200 solars (p. 89).', source: 'Guide Mechanicus p. 89' }),
  figer({ id: 'outil-servo-pict-enregistreur', nom: 'Pict-enregistreur (outil servo)', nomEn: 'Pict Recorder (Servo Harness Tool)', categorie: 'outil-servo-harnais', secretsDeMars: true, limbSlots: 1, coutSupplementaire: 1200, resume: 'Outil de harnais servo : pict-enregistreur (p. 150 du livre de base), 1 emplacement, +1 200 solars (p. 89).', source: 'Guide Mechanicus p. 89' }),
  figer({ id: 'outil-servo-brouilleur', nom: 'Brouilleur de signaux (outil servo)', nomEn: 'Signal Jammer (Servo Harness Tool)', categorie: 'outil-servo-harnais', secretsDeMars: true, limbSlots: 1, coutSupplementaire: 1250, resume: 'Outil de harnais servo : brouilleur de signaux (p. 150 du livre de base), 1 emplacement, +1 250 solars (p. 89).', source: 'Guide Mechanicus p. 89' }),
  figer({ id: 'outil-servo-mechadendrite', nom: 'Méchadendrite (outil servo)', nomEn: 'Mechadendrite (Any)', categorie: 'outil-servo-harnais', secretsDeMars: true, limbSlots: 1, coutSupplementaire: 1000, resume: 'Outil de harnais servo : n\'importe quelle méchadendrite (p. 154 du livre de base), 1 emplacement, +1 000 solars (p. 89).', source: 'Guide Mechanicus p. 89' }),
  figer({ id: 'outil-servo-arme-supplementaire', nom: 'Arme supplémentaire (outil servo)', nomEn: 'Additional Weapon (Servo Harness Tool)', categorie: 'outil-servo-harnais', secretsDeMars: true, limbSlots: 1, coutSupplementaire: null, resume: 'Bras implante avec interface neurale supplémentaire permettant de manier et attaquer avec une arme à une main supplementaire (combinaison de deux armes, p. 214 du livre de base ; le talent Ambidextre annule la pénalité de main secondaire), 1 emplacement, coût de l\'arme + 200 solars (p. 89).', source: 'Guide Mechanicus p. 89' }),
  figer({ id: 'outil-servo-quadrupede', nom: 'Quadrupède (outil servo)', nomEn: 'Quadruped (Servo Harness Tool)', categorie: 'outil-servo-harnais', secretsDeMars: true, limbSlots: 2, coutSupplementaire: 1000, resume: 'Deux des quatre membres du harnais font office de jambes : Avantage en Athlétisme (Escalade) et Réflexes (Équilibre). Comme des bottes magnétiques : en Action, collage à une surface ferromagnétique (gravité nulle ou faible ignorée), vitesse lente ; en gravité normale, test Intermédiaire (+0) d’Athlétisme (Escalade) ou Réflexes (Acrobaties) pour marcher sur murs et plafonds métalliques (p. 89).', source: 'Guide Mechanicus p. 89' }),
  figer({ id: 'outil-servo-propulseurs', nom: 'Propulseurs de manœuvre (outil servo)', nomEn: 'Manoeuvring Thrusters (Servo Harness Tool)', categorie: 'outil-servo-harnais', secretsDeMars: true, limbSlots: 1, coutSupplementaire: 1000, resume: 'Petit jeu de propulseurs pour manœuvrer en faible gravité : +2 DR aux tests de Réflexes (Équilibre) et d\'Athlétisme (Escalade), 1 emplacement, +1 000 solars (p. 89).', source: 'Guide Mechanicus p. 89' }),
  figer({ id: 'outil-servo-bras-servo', nom: 'Servo-bras (outil servo)', nomEn: 'Servo-Arm (Servo Harness Tool)', categorie: 'outil-servo-harnais', secretsDeMars: true, limbSlots: 2, coutSupplementaire: 1000, resume: 'Outil de harnais servo : servo-bras (fiche p. 77), 2 emplacements, +1 000 solars (p. 89).', source: 'Guide Mechanicus p. 89' }),
  // --- Modifications d'armes et d'armures, tableau p. 90 (fiches p. 90-91) ---
  figer({ id: 'plaquage-adamantin', type: 'armure', nom: 'Plaquage adamantin', nomEn: 'Adamantine Plating', categorie: 'modification', secretsDeMars: true, cout: 1000, disponibilite: 'Rare', compatibilite: 'bras et jambes augmétiques', resume: 'Placage d\'adamantium réservé aux membres bioniques : +1 armure sur la localisation, mais compte comme une augmétique supplémentaire dans la limite du bonus d\'Endurance ; le reflet du métal peut donner Avantage en Présence et désavantage en Discrétion selon le MJ (p. 90).', source: 'Guide Mechanicus p. 90' }),
  figer({ id: 'generateur-neurostatique', type: 'armure', nom: 'Générateur neurostatique', nomEn: 'Neurostatic Generator', categorie: 'modification', secretsDeMars: true, cout: 2500, disponibilite: 'Exotique', compatibilite: 'casques', resume: 'Se règle sur une espèce connue : les créatures de cette espèce qui attaquent en mêlée ou à distance dans la même zone que le porteur subissent -2 DR (p. 90-91).', source: 'Guide Mechanicus p. 90' }),
  figer({ id: 'rayage-helicoidal-de-phase', type: 'attache de combat', nom: 'Rayage hélicoïdal de phase', nomEn: 'Phase Helix Rifling', categorie: 'modification', secretsDeMars: true, cout: 500, disponibilite: 'Très rare', compatibilite: 'armes de tir à projectiles solides', resume: 'Hélice progressive mystérieuse qui augmente la portee effective de l\'arme d\'un cran, bien adaptee aux munitions volatiles (p. 90-91).', source: 'Guide Mechanicus p. 90' }),
  figer({ id: 'optiques-de-poursuite-rapide', type: 'viseur', nom: 'Optiques de poursuite rapide', nomEn: 'Rapid Tracking Optics', categorie: 'modification', secretsDeMars: true, cout: 1000, disponibilite: 'Rare', compatibilite: 'toutes les armes de tir', resume: 'Viser ou Surveiller avec l\'arme équipée donne Avantage à la prochaine attaque ; exige un augmétique oculaire ou un autre moyen technologique de vue pour se connecter (p. 90-91).', source: 'Guide Mechanicus p. 90' }),
  figer({ id: 'ventilation-thermique', type: 'attache de support', nom: 'Ventilation thermique', nomEn: 'Vent Shielding', categorie: 'modification', secretsDeMars: true, cout: 300, disponibilite: 'Rare', compatibilite: 'armes de tir Arc, Galvanique, Gamma, Eradication, Las, Plasma et Volkite', resume: 'Dissipe d\'urgence la chaleur d\'une arme à énergie vers la zone immédiate : sur une arme au trait Instable, seule une maladresse de 8+ provoque l\'autodestruction (p. 90-91).', source: 'Guide Mechanicus p. 90' })
]);

/** Artefacts heretiques et xenos du Guide du MJ, p. 29-36, avec leur exposition a la Corruption. */
export const ARTEFACTS_MECHANICUS_MJ = Object.freeze([
  ...ARTEFACTS_PROTECTION_MJ,
  figer({
    id: 'tendons-du-creuset-du-warp', nom: 'Tendons du creuset du Warp', nomEn: 'Warp-Crucible Tendrils',
    categorie: 'augmetique',
    expositionCorruption: [expo(2, 'moderee', 'installée, interagie ou utilisée (tous personnages)')],
    resume: 'Méchadendrites impregnées d\'energies du Warp, se fixant comme une méchadendrite (p. 154 du livre de base) : le porteur a toujours une vitesse Rapide et, une fois par round, peut accomplir en action gratuite toute Action faite avec une autre méchadendrite (sauf balistique) ; test de Tech (Augmetiques ou Interdit) Difficile (-10) pour comprendre ses effets après quelques heures d\'étude (p. 30 MJ).',
    source: 'Guide MJ Mechanicus p. 30'
  }),
  figer({
    id: 'aile-de-faolchu', nom: 'Aile de Faolchú', nomEn: "Faolchú's Wing",
    categorie: 'objet',
    expositionCorruption: [expo(1, 'mineure', 'interagir ou utiliser (Tech-Priests et Tech-Adepts uniquement, p. 32 MJ)')],
    profilMecanique: figer({ duree: '3 minutes', recharge: '1 jour standard terran', mouvement: 'Normal, Vol (rapide, Vol pour les Aeldari)' }),
    resume: 'Broche dorée en plume de faucon, symbole de deuil aeldari : activée au toucher, mouvement Normal + Vol (rapide + Vol pour les Aeldari) jusqu\'à 3 minutes, recharge 1 jour standard terran ; portée, désavantage en Discipline et Rapport (aura de deuil persistant le reste de la journée même après retrait) ; Corruption réservée aux Tech-Priests et Tech-Adepts (p. 33 MJ).',
    source: 'Guide MJ Mechanicus p. 33'
  }),
  figer({
    id: 'manteau-des-anciens', nom: 'Manteau des Anciens', nomEn: 'Mantle of Elders',
    categorie: 'augmetique',
    expositionCorruption: [expo(2, 'moderee', 'interagir ou utiliser (Tech-Priests et Tech-Adepts uniquement, p. 32 MJ)')],
    profilMecanique: figer({ equivalent: 'amelioration-logi-calcul', bonus: '1 Superiorité (Connais ton ennemi) au prochain combat après analyse stratégique' }),
    resume: 'Manteau runique à neuro-ports se connectant au système nerveux, capable de calculs stratégiques avancés en synergie avec le porteur : compte comme une amélioration logi-calcul (p. 154 du livre de base) ; après analyse stratégique d\'ennemis déjà rencontrés avant une mission, +1 Superiorité au prochain combat ; n\'expose à la Corruption que les Tech-Priests et Tech-Adepts (p. 34 MJ).',
    source: 'Guide MJ Mechanicus p. 34'
  }),
  figer({
    id: 'unite-de-projection-d-images-solides', nom: 'Unité de projection d’images solides', nomEn: 'Solid-Image Projection Unit',
    categorie: 'objet',
    expositionCorruption: [expo(1, 'mineure', 'interagir ou utiliser (Tech-Priests et Tech-Adepts uniquement, p. 32 MJ)')],
    profilMecanique: figer({ duree: '1d5 rounds', recharge: '8 heures', effet: 'couverture moyenne pour les alliés dans la zone' }),
    resume: 'Projecteur de « lumière lourde » créant images illusoires et scènes trompant même capteurs et scanners : en Action, projette dans une zone unique, donnant le couvert moyen (p. 204 du livre de base) aux alliés de la zone, les hostiles en étant exclus ; dure 1d5 rounds, recharge 8 heures ; n\'expose à la Corruption que les Tech-Priests et Tech-Adepts (p. 36 MJ).',
    source: 'Guide MJ Mechanicus p. 36'
  }),
  figer({
    id: 'projecteur-thermoneutronique', nom: 'Projecteur thermoneutronique', nomEn: 'Thermoneutronic Projector',
    categorie: 'modification',
    expositionCorruption: [expo(2, 'moderee', 'interagir ou utiliser (Tech-Priests et Tech-Adepts uniquement, p. 32 MJ)')],
    profilMecanique: figer({ trait: t('rend', 3), compatibilite: 'armes de type Flamme', installation: '1 heure et test de Tech (Ingénierie) Ardu (-20)' }),
    resume: 'Modification d\'arme se fixant sur une arme à Flamme en 1 heure et un test de Tech (Ingénierie) Ardu (-20) : l\'arme gagne le trait Déchirant (3), la chaleur dégagée pouvant brûler jusqu\'aux armures les plus lourdes ; n\'expose à la Corruption que les Tech-Priests et Tech-Adepts (p. 36 MJ).',
    source: 'Guide MJ Mechanicus p. 36'
  })
]);
