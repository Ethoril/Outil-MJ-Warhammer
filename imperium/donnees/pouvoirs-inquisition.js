/**
 * Imperium Maledictum : catalogue des 20 pouvoirs psychiques de l'Inquisition Player's Guide
 * (p. 68-75) — pouvoirs mineurs (p. 68-69), Biomancie (p. 70), Divination (p. 71-72),
 * Pyromancie (p. 72-73), Télékinésie (p. 73-74) et Télépathie (p. 74-75), plus la table
 * « Discern Falsehoods » (p. 71). Module de données pur : 0 import, aucun accès au DOM.
 *
 * Chaque valeur de jeu est relevée telle qu'imprimée (page PDF = page imprimée, citée dans
 * `source`) : Warp Rating, Difficulté, Portée, Cible, Durée, astérisque `*` (pouvoir Overt,
 * p. 68), Sustained, dégâts de base et DR ajouté aux dégâts. Aucune valeur inventée, aucun
 * texte du livre recopié : `resume` est une paraphrase courte en français.
 *
 * Schéma d'une entrée (identique à pouvoirs-core-1.js et pouvoirs-core-2.js, lots I14-I15) :
 * - `id` : slug unique sans accents ; `nom` / `nomEn` : libellés français / anglais du livre.
 * - `discipline` : 'mineur' | 'biomancie' | 'divination' | 'pyromancie' | 'telekinesis' |
 *   'telepathie'.
 * - `specialisation` : pouvoirs mineurs uniquement — clé de discipline dont la spécialisation de
 *   Maîtrise psychique s'applique au test de Manifestation (IPG p. 68-69).
 * - `overt` : true si le pouvoir est marqué d'un astérisque `*` dans le livre (p. 68).
 * - `warpRating` : entier >= 1, Charge Warp de base gagnée à chaque manifestation.
 * - `difficulte` : vocabulaire de regles.js (p. 188) — Easy (+40) -> 'facile',
 *   Average (+20) -> 'accessible', Challenging (+0) -> 'intermediaire', Difficult (-10) ->
 *   'difficile', Hard (-20) -> 'ardu', Very Hard (-30) -> 'tres-ardu'.
 * - `portee` : 'soi' (Self), 'immediate', 'courte' (Short), 'moyenne' (Medium), 'longue',
 *   'extreme', 'special' (portée non standard : Immediate/1 metre per SL, Special,
 *   1 Zone per SL — portée imprimée précisée dans `resume`).
 * - `cible` / `duree` : résumés courts en français (DR = degré de réussite du test de
 *   manifestation, « SL » du livre anglais).
 * - `soutenu` : true si Duration: Sustained (p. 68).
 * - `degatsBase` : partie fixe imprimée des dégâts (null si aucun fixe) ; `ajouteDR` : true si
 *   le livre ajoute le DR (SL) aux dégâts. `ajouteBonusFM` : true si le livre
 *   ajoute aussi le bonus de Force mentale (FM, « Willpower Bonus ») aux dégâts.
 * - `etats` : ids d'états de regles.js appliqués le cas échéant (Deafened -> 'assourdi',
 *   Frightened -> 'effraye', Restrained -> 'entrave', Overburdened -> 'surcharge',
 *   Bleeding -> 'hemorragique', Ablaze -> 'enflamme').
 * - `source` : 'Inquisition Joueur p. <page imprimée>'.
 */
export const POUVOIRS_INQUISITION = Object.freeze([
  // --- Pouvoirs mineurs (p. 68-69) ---
  Object.freeze({
    id: 'manipulation-auditive', nom: 'Manipulation auditive', nomEn: 'Auditory Manipulation', discipline: 'mineur', specialisation: 'biomancie',
    overt: false, warpRating: 3, difficulte: 'difficile', portee: 'longue',
    cible: '1 créature', duree: 'Soutenu', soutenu: true,
    degatsBase: null, ajouteDR: false, etats: Object.freeze(['assourdi']),
    resume: 'Jusqu’au prochain tour, la cible à longue portée entend la série de sons de votre choix, et seule elle l’entend ; un bruit assourdissant lui impose un test d’Endurance (Résistance) difficile opposé, fin immédiate du pouvoir si elle gagne, sinon Assourdie jusqu’à la fin du pouvoir. La spécialisation de Biomancie s’applique au test de Manifestation.',
    source: 'Inquisition Joueur p. 68'
  }),
  Object.freeze({
    id: 'graine-de-code', nom: 'Graine de code', nomEn: 'Cipher Seed', discipline: 'mineur', specialisation: 'telepathie',
    overt: false, warpRating: 1, difficulte: 'facile', portee: 'immediate',
    cible: '1 créature', duree: 'Permanente', soutenu: false,
    degatsBase: null, ajouteDR: false, etats: Object.freeze([]),
    resume: 'Message de 5 mots par DR enfoui dans le subconscient d’une créature au contact capable de parole et vous ayant entendu parler ; la prochaine fois qu’elle se trouve au contact du destinataire choisi (un nom ou un type de créature), elle récite le message à voix haute sans s’en souvenir. La spécialisation de Télépathie s’applique au test de Manifestation.',
    source: 'Inquisition Joueur p. 68'
  }),
  Object.freeze({
    id: 'eclair-de-force', nom: 'Éclair de force', nomEn: 'Force Bolt', discipline: 'mineur', specialisation: 'telekinesis',
    overt: false, warpRating: 2, difficulte: 'difficile', portee: 'longue',
    cible: '1 créature ou objet', duree: 'Instantanée', soutenu: false,
    degatsBase: 6, ajouteBonusFM: true, ajouteDR: true, etats: Object.freeze([]),
    resume: 'Projectile de force télékinétique à longue portée : 6 + bonus de Force mentale (FM) + DR de dégâts, localisation au choix sur une créature. La spécialisation de Télékinésie s’applique au test de Manifestation.',
    source: 'Inquisition Joueur p. 69'
  }),
  Object.freeze({
    id: 'directive-d-immolation', nom: 'Directive d’immolation', nomEn: 'Immolation Directive', discipline: 'mineur', specialisation: 'pyromancie',
    overt: false, warpRating: 2, difficulte: 'intermediaire', portee: 'special',
    cible: '1 objet', duree: 'Permanente', soutenu: false,
    degatsBase: null, ajouteDR: false, etats: Object.freeze([]),
    resume: 'Objet d’encombrement 0 touché et doté d’un détonateur warp : quand la condition choisie se produit (à 1 mètre par DR près de la cible si elle dépend d’un événement ou d’un autre être), l’objet se désintègre sans endommager quoi que ce soit d’autre. Portée imprimée : Immediate/1 metre per SL. La spécialisation de Pyromancie s’applique au test de Manifestation.',
    source: 'Inquisition Joueur p. 69'
  }),
  Object.freeze({
    id: 'marque', nom: 'Marque', nomEn: 'Mark', discipline: 'mineur', specialisation: 'divination',
    overt: true, warpRating: 2, difficulte: 'accessible', portee: 'immediate',
    cible: '1 créature ou objet', duree: '1 jour par DR', soutenu: false,
    degatsBase: null, ajouteDR: false, etats: Object.freeze([]),
    resume: 'Symbole psychique indélébile posé au contact et durant 1 jour par DR ; visible des psykers et des psychiquement sensibles à portée moyenne à travers tout obstacle physique ; pose dissimulée possible via un test de Dextérité (Escamotage) intermédiaire. La spécialisation de Divination s’applique au test de Manifestation.',
    source: 'Inquisition Joueur p. 69'
  }),
  // --- Biomancie (p. 70) ---
  Object.freeze({
    id: 'panique-induite', nom: 'Panique induite', nomEn: 'Induce Panic', discipline: 'biomancie',
    overt: false, warpRating: 3, difficulte: 'ardu', portee: 'moyenne',
    cible: '1 créature', duree: 'Soutenu', soutenu: true,
    degatsBase: null, ajouteDR: false, etats: Object.freeze(['effraye']),
    resume: 'Test d’Endurance (Résistance) ardu opposé : si la cible gagne, le pouvoir cesse ; sinon elle devient Effrayée de toute créature visible (alliés compris) jusqu’au prochain tour et attaque au corps à corps, si elle commence son tour à portée immédiate d’une créature crainte, celle-ci étant tirée au sort s’il y en a plusieurs. Retest en fin de tour ; immunité d’une heure une fois la cible gagnante.',
    source: 'Inquisition Joueur p. 70'
  }),
  Object.freeze({
    id: 'ossification', nom: 'Ossification', nomEn: 'Ossify', discipline: 'biomancie',
    overt: false, warpRating: 3, difficulte: 'ardu', portee: 'moyenne',
    cible: '1 créature', duree: 'Soutenu', soutenu: true,
    degatsBase: null, ajouteDR: false, etats: Object.freeze(['surcharge', 'entrave']),
    resume: 'Test d’Endurance (Douleur) ardu opposé, sinon la cible voit ses articulations et muscles se raidir et devient Surchargée jusqu’au prochain tour. Retest en fin de tour, fin du pouvoir si la cible gagne ; victoire de plus de DR que son bonus d’Endurance (E) : aussi Entravée. Immunité d’une heure une fois la cible gagnante.',
    source: 'Inquisition Joueur p. 70'
  }),
  Object.freeze({
    id: 'secousse-stimulante', nom: 'Secousse stimulante', nomEn: 'Stimulating Jolt', discipline: 'biomancie',
    overt: true, warpRating: 3, difficulte: 'difficile', portee: 'immediate',
    cible: '1 créature', duree: '1 round par DR', soutenu: false,
    degatsBase: null, ajouteDR: false, etats: Object.freeze([]),
    resume: 'Pendant un nombre de rounds égal au DR, la cible au contact (soi inclus) ignore les effets des états Exténué et Inconscient sans les retirer ; si elle profite à nouveau du pouvoir avant de se reposer, elle subit 1d10 dégâts ignorant l’armure, sans réduction possible.',
    source: 'Inquisition Joueur p. 70'
  }),
  // --- Divination (p. 71-72) ---
  Object.freeze({
    id: 'discerner-les-mensonges', nom: 'Discerner les mensonges', nomEn: 'Discern Falsehoods', discipline: 'divination',
    overt: true, warpRating: 1, difficulte: 'intermediaire', portee: 'soi',
    cible: 'Votre zone', duree: 'Soutenu', soutenu: true,
    degatsBase: null, ajouteDR: false, etats: Object.freeze(['hemorragique']),
    resume: 'Jusqu’au prochain tour, révèle ce que dissimulent les paroles prononcées en personne dans votre zone — il faut les entendre (les enregistrements ne comptent pas) — selon la table du pouvoir (p. 71, paliers cumulatifs par DR) ; à la première détection d’un mensonge de la rencontre, le psyker saigne des oreilles et devient Hémorragique jusqu’à la fin du pouvoir.',
    source: 'Inquisition Joueur p. 71'
  }),
  Object.freeze({
    id: 'pisteur', nom: 'Pisteur', nomEn: 'Pathfinder', discipline: 'divination',
    overt: false, warpRating: 2, difficulte: 'intermediaire', portee: 'courte',
    cible: '1 créature', duree: 'Soutenu', soutenu: true,
    degatsBase: null, ajouteDR: false, etats: Object.freeze([]),
    resume: 'Jusqu’au prochain tour, perçoit la trace laissée dans l’Immaterium par une créature à courte portée (soi inclus) et chacune de ses positions des 1 minute par DR écoulées, même si la cible quitte votre zone.',
    source: 'Inquisition Joueur p. 72'
  }),
  Object.freeze({
    id: 'regard-penetrant', nom: 'Regard pénétrant', nomEn: 'Piercing Sight', discipline: 'divination',
    overt: true, warpRating: 3, difficulte: 'difficile', portee: 'soi',
    cible: 'Soi', duree: 'Soutenu', soutenu: true,
    degatsBase: null, ajouteDR: false, etats: Object.freeze([]),
    resume: 'Jusqu’au prochain tour, avantage aux tests de Vigilance, d’Intuition et de Linguistique (Chiffre) fondés sur la vue ; voit à travers les solides (1 mètre par DR), voit dans l’obscurité totale, et ses yeux éclairent sa zone (obscurité et pénombre annulées).',
    source: 'Inquisition Joueur p. 72'
  }),
  // --- Pyromancie (p. 72-73) ---
  Object.freeze({
    id: 'impregner-de-flamme', nom: 'Imprégner de flamme', nomEn: 'Impart Flame', discipline: 'pyromancie',
    overt: true, warpRating: 2, difficulte: 'intermediaire', portee: 'special',
    cible: '1 objet', duree: '1 heure par DR', soutenu: false,
    degatsBase: 3, ajouteBonusFM: true, ajouteDR: false, etats: Object.freeze(['enflamme']),
    resume: 'Objet d’encombrement 0 touché 1 minute, chargé 1 heure par DR (portée imprimée : Special) ; tant que vous le détectez à longue portée, une action libère la charge : flamme éclairante, explosion (3 + bonus de Force mentale (FM), zone Bruyante, Esquive opposée) ou éruption (Inflige Enflammé, se propage), l’explosion et l’éruption détruisant l’objet. Charger l’objet est Overt, pas le déclenchement.',
    source: 'Inquisition Joueur p. 72'
  }),
  Object.freeze({
    id: 'traverser-le-feu', nom: 'Traverser le feu', nomEn: 'Pass Through Fire', discipline: 'pyromancie',
    overt: true, warpRating: 2, difficulte: 'intermediaire', portee: 'special',
    cible: 'Spécial', duree: 'Instantanée', soutenu: false,
    degatsBase: null, ajouteDR: false, etats: Object.freeze([]),
    resume: 'Se téléporte d’un feu assez grand pour s’y tenir, à portée immédiate, vers un autre feu ressenti dans un nombre de zones égal au DR (portée imprimée : 1 Zone per SL) ; les dégâts subis en entrant dans les flammes sont réduits du double du bonus de Force mentale (FM).',
    source: 'Inquisition Joueur p. 73'
  }),
  Object.freeze({
    id: 'cercle-de-feu', nom: 'Cercle de feu', nomEn: 'Circle of Fire', discipline: 'pyromancie',
    overt: true, warpRating: 3, difficulte: 'difficile', portee: 'moyenne',
    cible: '1 zone', duree: 'Soutenu', soutenu: true,
    degatsBase: 3, ajouteBonusFM: true, ajouteDR: true, etats: Object.freeze([]),
    resume: 'Mur de flammes de 3 mètres de haut et 1 mètre d’épaisseur sur tout le pourtour d’une zone à portée moyenne, jusqu’au prochain tour : 3 + bonus de Force mentale (FM) + DR de dégâts pour chaque créature ou objet qui franchit le mur ; désavantage aux tests de Vigilance (Vue) et aux tirs à travers les flammes.',
    source: 'Inquisition Joueur p. 73'
  }),
  // --- Télékinésie (p. 73-74) ---
  Object.freeze({
    id: 'fardeau', nom: 'Fardeau', nomEn: 'Burden', discipline: 'telekinesis',
    overt: false, warpRating: 4, difficulte: 'tres-ardu', portee: 'moyenne',
    cible: 'Créatures (jusqu’au bonus de FM)', duree: 'Soutenu', soutenu: true,
    degatsBase: null, ajouteDR: false, etats: Object.freeze(['surcharge']),
    resume: 'Jusqu’au bonus de Force mentale (FM) de créatures à portée moyenne subissent chacune un test d’Athlétisme (Force) très ardu opposé, sinon elles deviennent Surchargées jusqu’au prochain tour ; retest à chaque fin de tour, immunité d’une heure après une victoire.',
    source: 'Inquisition Joueur p. 73'
  }),
  Object.freeze({
    id: 'lame-psychique', nom: 'Lame psychique', nomEn: 'Psychic Blade', discipline: 'telekinesis',
    overt: true, warpRating: 2, difficulte: 'accessible', portee: 'soi',
    cible: 'Soi', duree: 'Soutenu', soutenu: true,
    degatsBase: 3, ajouteBonusFM: true, ajouteDR: false, etats: Object.freeze([]),
    resume: 'Épée de force utilisable à une main jusqu’au prochain tour : dégâts 3 + bonus de Force mentale (FM), trait Pénétrant (X) avec X égal au DR de la manifestation ; l’épée disparaît si elle quitte la main, mettant fin au pouvoir immédiatement.',
    source: 'Inquisition Joueur p. 73'
  }),
  Object.freeze({
    id: 'amarre', nom: 'Amarre', nomEn: 'Tether', discipline: 'telekinesis',
    overt: false, warpRating: 3, difficulte: 'difficile', portee: 'moyenne',
    cible: '1 créature et 1 objet', duree: 'Soutenu', soutenu: true,
    degatsBase: null, ajouteDR: false, etats: Object.freeze([]),
    resume: 'Lie un objet et une créature à portée moyenne, déjà à portée immédiate l’un de l’autre : dès la fin du tour courant, ils doivent rester à portée immédiate l’un de l’autre ; s’en éloigner, ou les séparer pour un tiers, exige de gagner en action un test d’Athlétisme (Force) difficile opposé pour briser le lien.',
    source: 'Inquisition Joueur p. 74'
  }),
  // --- Télépathie (p. 74-75) ---
  Object.freeze({
    id: 'hallucination', nom: 'Hallucination', nomEn: 'Hallucinate', discipline: 'telepathie',
    overt: false, warpRating: 4, difficulte: 'tres-ardu', portee: 'moyenne',
    cible: '1 créature par bonus de FM', duree: 'Soutenu', soutenu: true,
    degatsBase: null, ajouteDR: false, etats: Object.freeze([]),
    resume: 'Jusqu’au bonus de Force mentale (FM) de créatures à portée moyenne subissent un test d’Intuition (Alentours) très ardu opposé ; les perdantes perçoivent jusqu’au prochain tour la même hallucination choisie (une zone à portée moyenne), modifiable chaque tour en y consacrant son action, sinon répétée à l’identique. Retest en fin de tour si elle paraît suspecte, immunité d’une heure.',
    source: 'Inquisition Joueur p. 74'
  }),
  Object.freeze({
    id: 'insinuation', nom: 'Insinuation', nomEn: 'Insinuate', discipline: 'telepathie',
    overt: false, warpRating: 3, difficulte: 'difficile', portee: 'courte',
    cible: '1 créature', duree: 'Soutenu', soutenu: true,
    degatsBase: null, ajouteDR: false, etats: Object.freeze([]),
    resume: 'Test de Discipline (Psychique) difficile opposé : la cible perdante vous considère comme un ami de confiance jusqu’au prochain tour ; que la cible gagne ou perde le test initial, elle ignore la tentative. Retest quand elle subit des dégâts et à chaque fin de tour (victoire : fin du pouvoir et souvenir de la manipulation), immunité d’une heure après une victoire.',
    source: 'Inquisition Joueur p. 75'
  }),
  Object.freeze({
    id: 'pacification', nom: 'Pacification', nomEn: 'Pacify', discipline: 'telepathie',
    overt: false, warpRating: 3, difficulte: 'difficile', portee: 'moyenne',
    cible: '1 créature par bonus de FM', duree: 'Instantanée', soutenu: false,
    degatsBase: null, ajouteDR: false, etats: Object.freeze([]),
    resume: 'Jusqu’au bonus de Force mentale (FM) de créatures à portée moyenne doivent gagner un test de Discipline (Psychique) difficile opposé (une cible consciente du pouvoir peut choisir de ne pas résister) ; chaque vaincue perd l’état Effrayé et cesse instantanément toute émotion ressentie.',
    source: 'Inquisition Joueur p. 75'
  })
]);

/**
 * Table « Discern Falsehoods » (p. 71) : paliers cumulatifs selon le DR du test de
 * Manifestation. `minDR`/`maxDR` : bornes du palier (maxDR null = « ou plus »), `effet` :
 * ce que le psyker sait, `source` : 'Inquisition Joueur p. 71'.
 */
export const TABLE_DISCERN_FALSEHOODS = Object.freeze([
  Object.freeze({ minDR: 1, maxDR: 2, effet: 'Quelqu’un dit un mensonge éhonté.', source: 'Inquisition Joueur p. 71' }),
  Object.freeze({ minDR: 3, maxDR: 4, effet: 'Quelqu’un dit quelque chose de techniquement vrai ou avec une intention trompeuse.', source: 'Inquisition Joueur p. 71' }),
  Object.freeze({ minDR: 5, maxDR: null, effet: 'Une idée générale de la motivation du locuteur pour dire un mensonge (cupidité, contrainte, malice, etc.).', source: 'Inquisition Joueur p. 71' })
]);
