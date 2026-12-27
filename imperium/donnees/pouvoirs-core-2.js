/**
 * Imperium Maledictum : catalogue des pouvoirs psychiques du Core Book, tranche 2 —
 * Pyromancie (p. 177-178), Télékinésie (p. 179-181) et Télépathie (p. 182-184), soit les
 * 30 pouvoirs des pages 177 à 184. Module de données pur : 0 import, aucun accès au DOM.
 *
 * Chaque valeur de jeu est relevée telle qu'imprimée (page PDF = page imprimée, citée dans
 * `source`) : Warp Rating, Difficulté, Portée, Cible, Durée, astérisque `*` (pouvoir Overt,
 * p. 166), Sustained, dégâts de base et DR ajouté aux dégâts. Aucune valeur inventée, aucun
 * texte du livre recopié : `resume` est une paraphrase courte en français.
 *
 * Schéma d'une entrée (identique à pouvoirs-core-1.js, lot I14) :
 * - `id` : slug unique sans accents ; `nom` / `nomEn` : libellés français / anglais du livre.
 * - `discipline` : 'pyromancie' | 'telekinesis' | 'telepathie'.
 * - `overt` : true si le pouvoir est marqué d'un astérisque `*` dans le livre (p. 162, 166).
 * - `warpRating` : entier >= 1, Charge Warp de base gagnée à chaque manifestation (p. 166).
 * - `difficulte` : vocabulaire de regles.js (p. 188) — Easy (+40) -> 'facile',
 *   Routine (+20) -> 'accessible', Challenging (+0) -> 'intermediaire', Difficult (-10) ->
 *   'difficile', Hard (-20) -> 'ardu', Very Hard (-30) -> 'tres-ardu'.
 * - `portee` : 'soi' (Self), 'immediate', 'courte' (Short), 'moyenne' (Medium), 'longue',
 *   'extreme', 'special' (portée non standard, ex. Pyrelight / Gate of Infinity).
 * - `cible` / `duree` : résumés courts en français (DR = degré de réussite du test de
 *   manifestation, « SL » du livre anglais).
 * - `soutenu` : true si Duration: Sustained (p. 162).
 * - `degatsBase` : partie fixe imprimée des dégâts (null si aucun fixe) ; `ajouteDR` : true si
 *   le livre ajoute le DR (SL) aux dégâts. `ajouteBonusFM` : true si le livre
 *   ajoute aussi le bonus de Force mentale (FM, « Willpower Bonus ») aux dégâts.
 * - `degatsTexte` (facultatif) : dégâts sans partie fixe, en clair pour la Bibliothèque (ex. « bonus de FM »).
 * - `etats` : ids d'états de regles.js appliqués le cas échéant.
 * - `source` : 'Livre de base p. <page imprimée>'.
 */
export const POUVOIRS_CORE_2 = Object.freeze([
  // --- Pyromancie (p. 177-178) ---
  Object.freeze({
    id: 'cauterise', nom: 'Cautérisation', nomEn: 'Cauterise', discipline: 'pyromancie',
    overt: true, warpRating: 3, difficulte: 'difficile', portee: 'immediate',
    cible: '1 créature', duree: 'Instantanée', soutenu: false,
    degatsBase: 4, ajouteDR: false, degatsMoinsDR: true, etats: [], // p. 177 : « 4 minus the SL » (le DR se retranche)
    resume: 'Flash de chaleur modulée par la main au contact : retire Hémorragique, Effrayé, Sonné ou Inconscient à la cible, mais lui inflige 4 moins le DR de dégâts ignorant l’armure.',
    source: 'Livre de base p. 177'
  }),
  Object.freeze({
    id: 'command-flames', nom: 'Commandement des flammes', nomEn: 'Command Flames', discipline: 'pyromancie',
    overt: false, warpRating: 3, difficulte: 'difficile', portee: 'longue',
    cible: 'Spécial', duree: 'Instantanée', soutenu: false,
    degatsBase: null, ajouteDR: false, etats: [],
    resume: 'À longue portée, manipule les flammes en action gratuite un nombre de fois égal au DR : les éteindre, intensifier ou atténuer leur lumière, changer leur couleur, propager le feu à une zone voisine, donner un trait de danger mineur à une zone, ou leur faire prendre des formes jusqu’au prochain tour.',
    source: 'Livre de base p. 177'
  }),
  Object.freeze({
    id: 'fire-storm', nom: 'Tempête de feu', nomEn: 'Fire Storm', discipline: 'pyromancie',
    overt: true, warpRating: 3, difficulte: 'ardu', portee: 'moyenne',
    cible: '1 zone', duree: 'Instantanée', soutenu: false,
    degatsBase: 6, ajouteDR: true, etats: ['enflamme'],
    resume: 'Braisé stellaire instable qui explose dans une zone à moyenne portée : 6 + DR de dégâts et test d’Esquive ardu opposé, sinon la créature devient Enflammée jusqu’à ce qu’on l’éteigne ; les objets inflammables de la zone prennent feu (danger mineur à discrétion du MJ).',
    source: 'Livre de base p. 177'
  }),
  Object.freeze({
    id: 'inferno', nom: 'Inferno', nomEn: 'Inferno', discipline: 'pyromancie',
    overt: true, warpRating: 3, difficulte: 'ardu', portee: 'longue',
    cible: 'Zones (jusqu’au DR)', duree: 'Soutenu', soutenu: true,
    degatsBase: null, ajouteDR: false, etats: ['enflamme'],
    resume: 'Superchauffe l’air d’un nombre de zones à longue portée égal au DR, qui deviennent des dangers mineurs jusqu’au prochain tour ; une créature blessée par l’un de ces dangers doit réussir un test d’Esquive ardu ou devenir Enflammée. Le feu s’éteint quand le pouvoir cesse.',
    source: 'Livre de base p. 177'
  }),
  Object.freeze({
    id: 'molten-beam', nom: 'Faisceau en fusion', nomEn: 'Molten Beam', discipline: 'pyromancie',
    overt: true, warpRating: 3, difficulte: 'ardu', portee: 'longue',
    cible: '1 créature ou objet', duree: 'Instantanée', soutenu: false,
    degatsBase: 7, ajouteDR: true, etats: [],
    resume: 'Rayon de chaleur fusion émis des yeux ou des mains à longue portée : 7 + DR de dégâts sur la cible (localisation au choix sur une créature), puis l’armure de la localisation touchée perd définitivement une valeur égale au bonus de Force mentale.',
    source: 'Livre de base p. 178'
  }),
  Object.freeze({
    id: 'plasma-torch', nom: 'Torche à plasma', nomEn: 'Plasma Torch', discipline: 'pyromancie',
    overt: true, warpRating: 2, difficulte: 'intermediaire', portee: 'soi',
    cible: 'Soi', duree: 'Soutenu', soutenu: true,
    degatsBase: 4, ajouteBonusFM: true, ajouteDR: false, etats: ['enflamme'],
    resume: 'Jusqu’au prochain tour, la main est enveloppée d’un plasma inoffensif pour vous, qui éclaire votre zone et sert de torche à plasma ; en mêlée, la main inflige 4 + bonus de Force mentale (FM) de dégâts (Inflige (Enflammé), Bruyant, Rend (bonus de FM)).',
    source: 'Livre de base p. 178'
  }),
  Object.freeze({
    id: 'pyrelight', nom: 'Lueur pyrique', nomEn: 'Pyrelight', discipline: 'pyromancie',
    overt: true, warpRating: 3, difficulte: 'ardu', portee: 'special',
    cible: 'Soi', duree: 'Soutenu', soutenu: true,
    degatsBase: null, ajouteDR: false, etats: ['aveugle'],
    resume: 'Peau incandescente jusqu’au prochain tour (portée imprimée : Special) : lumière vive dans votre zone et faible dans les zones adjacentes ; en action gratuite, intensifiez-la pour que votre zone devienne un danger mineur et qu’une créature qui y entre pour la première fois du round ou y commence son tour réussisse un test d’Endurance ardu opposé ou soit Aveuglée jusqu’au prochain tour (sauf vous).',
    source: 'Livre de base p. 178'
  }),
  Object.freeze({
    id: 'smouldercloud', nom: 'Nuage de braises', nomEn: 'Smouldercloud', discipline: 'pyromancie',
    overt: true, warpRating: 2, difficulte: 'intermediaire', portee: 'moyenne',
    cible: 'Zones (jusqu’au DR)', duree: 'Soutenu', soutenu: true,
    degatsBase: null, ajouteDR: false, etats: [],
    resume: 'Un nombre de zones à moyenne portée égal au DR deviennent fortement voilées par fumée, suie ou vapeur jusqu’au prochain tour ; les créatures qui y terminent leur tour commencent à suffoquer (p. 218).',
    source: 'Livre de base p. 178'
  }),
  Object.freeze({
    id: 'sunburst', nom: 'Éclat de soleil', nomEn: 'Sunburst', discipline: 'pyromancie',
    overt: true, warpRating: 2, difficulte: 'intermediaire', portee: 'longue',
    cible: '1 zone', duree: 'Instantanée', soutenu: false,
    degatsBase: null, ajouteDR: false, etats: ['aveugle'],
    resume: 'Flash de lumière aveuglante dans une zone à longue portée : test d’Endurance intermédiaire opposé, sinon la créature est Aveuglée et retente le test à chaque fin de tour ; plus de 3 échecs d’affilée rendent la cécité permanente.',
    source: 'Livre de base p. 178'
  }),
  Object.freeze({
    id: 'thermal-shroud', nom: 'Voile thermique', nomEn: 'Thermal Shroud', discipline: 'pyromancie',
    overt: true, warpRating: 2, difficulte: 'accessible', portee: 'courte',
    cible: 'Alliés à portée', duree: 'Soutenu', soutenu: true,
    degatsBase: null, ajouteDR: false, etats: [],
    resume: 'Jusqu’au prochain tour, les dégâts de feu et de chaleur subis par vous et vos alliés à courte portée sont réduits du bonus de Force mentale + 1 par DR avant l’application de l’armure ; votre présence devient indétectable aux auspex thermiques.',
    source: 'Livre de base p. 178'
  }),
  // --- Télékinésie (p. 179-181) ---
  Object.freeze({
    id: 'breach', nom: 'Brèche', nomEn: 'Breach', discipline: 'telekinesis',
    overt: false, warpRating: 2, difficulte: 'intermediaire', portee: 'moyenne',
    cible: '1 objet', duree: 'Instantanée', soutenu: false,
    degatsBase: null, ajouteDR: false, etats: [],
    resume: 'Déchire violemment un objet grand ou plus petit à moyenne portée : destruction selon la table Brèche du livre (au DR) si le MJ juge l’objet destructible ; sur un équipement d’armure, sa valeur d’armure baisse définitivement de 1 par DR.',
    source: 'Livre de base p. 179'
  }),
  Object.freeze({
    id: 'abjuration-mechanicum', nom: 'Abjuration Mechanicum', nomEn: 'Abjuration Mechanicum', discipline: 'telekinesis',
    overt: false, warpRating: 2, difficulte: 'accessible', portee: 'courte',
    cible: '1 machine', duree: 'Instantanée', soutenu: false,
    degatsBase: null, ajouteDR: false, etats: [],
    resume: 'Sabote une machine (y compris de serviteurs) à courte portée selon le DR de la table du livre : de la panne momentanée à la destruction, jusqu’à la destruction catastrophique infligeant 4 dégâts à tout ce qui est au contact.',
    source: 'Livre de base p. 179'
  }),
  Object.freeze({
    id: 'crush', nom: 'Écrasement', nomEn: 'Crush', discipline: 'telekinesis',
    overt: false, warpRating: 3, difficulte: 'ardu', portee: 'moyenne',
    cible: '1 créature', duree: 'Soutenu', soutenu: true,
    degatsBase: 3, ajouteBonusFM: true, ajouteDR: true, etats: ['entrave'],
    resume: 'Pression psychokinétique sur une créature à moyenne portée : 3 + bonus de Force mentale + DR de dégâts et test d’Athlétisme (Force) ardu opposé, sinon elle est Entravée jusqu’à la fin du pouvoir ; elle retente le test à chaque fin de tour et libère le pouvoir en cas de réussite.',
    source: 'Livre de base p. 180'
  }),
  Object.freeze({
    id: 'deflection', nom: 'Déviation', nomEn: 'Deflection', discipline: 'telekinesis',
    overt: true, warpRating: 1, difficulte: 'facile', portee: 'soi',
    cible: 'Soi', duree: 'Soutenu', soutenu: true,
    degatsBase: null, ajouteDR: false, etats: [],
    resume: 'Jusqu’au prochain tour, toutes vos localisations gagnent une armure égale au DR, cumulable avec l’armure existante ; elle s’applique aux objets physiques (armes de mêlée, éclats, projectiles) mais pas aux armes à énergie.',
    source: 'Livre de base p. 180'
  }),
  Object.freeze({
    id: 'gate-of-infinity', nom: 'Porte de l’infini', nomEn: 'Gate of Infinity', discipline: 'telekinesis',
    overt: true, warpRating: 2, difficulte: 'intermediaire', portee: 'special',
    cible: 'Spécial', duree: 'Soutenu', soutenu: true,
    degatsBase: null, ajouteDR: false, etats: [],
    resume: 'Ouvre deux portails jumeaux reliés par le Warp : un point au contact et un second à 1 mille par DR, que vous pouvez voir, mémoriser ou décrire ; jusqu’au prochain tour, passer par un portail équivaut à entrer dans une zone adjacente. Portée imprimée : 1 Mile per SL.',
    source: 'Livre de base p. 180'
  }),
  Object.freeze({
    id: 'gravity-well', nom: 'Puits de gravité', nomEn: 'Gravity Well', discipline: 'telekinesis',
    overt: true, warpRating: 1, difficulte: 'facile', portee: 'soi',
    cible: 'Votre zone', duree: 'Soutenu', soutenu: true,
    degatsBase: null, ajouteDR: false, etats: [],
    resume: 'Jusqu’au prochain tour, votre zone devient terrain difficile pour les autres créatures ; elles ne peuvent en sortir qu’en réussissant un test d’Athlétisme (Force) facile opposé, et si vous changez de zone, celles de votre zone sont entraînées avec vous à moins de réussir le même test.',
    source: 'Livre de base p. 180'
  }),
  Object.freeze({
    id: 'impel', nom: 'Impulsion', nomEn: 'Impel', discipline: 'telekinesis',
    overt: false, warpRating: 2, difficulte: 'accessible', portee: 'courte',
    cible: '1 créature ou objet', duree: 'Instantanée', soutenu: false,
    degatsBase: null, ajouteDR: false, etats: ['a-terre'],
    resume: 'Projette un objet à courte portée dont l’encombrement est inférieur ou égal au DR dans une zone adjacente au choix ; sur une créature, test d’Athlétisme (Force) accessible opposé, sinon elle est poussée dans une zone adjacente au choix et mise À terre.',
    source: 'Livre de base p. 181'
  }),
  Object.freeze({
    id: 'psychic-barrier', nom: 'Barrière psychique', nomEn: 'Psychic Barrier', discipline: 'telekinesis',
    overt: false, warpRating: 3, difficulte: 'difficile', portee: 'moyenne',
    cible: '1 zone', duree: 'Soutenu', soutenu: true,
    degatsBase: null, ajouteDR: false, etats: [],
    resume: 'Mur ou bulle invisible autour d’une zone à moyenne portée jusqu’au prochain tour : le franchir en action exige de réussir un test d’Athlétisme (Force) difficile opposé ; les attaques à distance qui le traversent infligent 2 moins de dégâts par DR.',
    source: 'Livre de base p. 181'
  }),
  Object.freeze({
    id: 'psychic-maelstrom', nom: 'Maelström psychique', nomEn: 'Psychic Maelstrom', discipline: 'telekinesis',
    overt: true, warpRating: 2, difficulte: 'accessible', portee: 'soi',
    cible: 'Votre zone', duree: 'Soutenu', soutenu: true,
    degatsBase: null, ajouteDR: false, etats: ['a-terre'],
    resume: 'Tourbillon de force dans votre zone jusqu’au prochain tour : terrain difficile, toute créature qui y entre (1re fois du round) ou y commence son tour teste l’Athlétisme (Force) accessible opposé ou tombe À terre, les attaques dans ou à travers la zone ont un désavantage, et les objets non arrimés d’encombrement inférieur ou égal au DR sont projetés (ceux de 0 encombrement volent en tous sens).',
    source: 'Livre de base p. 181'
  }),
  Object.freeze({
    id: 'vortex-of-doom', nom: 'Tourbillon funeste', nomEn: 'Vortex of Doom', discipline: 'telekinesis',
    overt: true, warpRating: 4, difficulte: 'tres-ardu', portee: 'moyenne',
    cible: '1 zone', duree: 'Soutenu', soutenu: true,
    degatsBase: null, ajouteDR: false, etats: ['sonne'],
    resume: 'Brèche béante dans une zone à moyenne portée : terrain difficile, zone gangrenée par le Warp et danger mortel jusqu’au prochain tour ; une créature blessée par le pouvoir teste la Discipline (Psychique) très ardu opposé ou est Sonnée. À l’arrêt du pouvoir, si 1d10 ≥ bonus de FM, le vortex persiste jusqu’à ce qu’un psyker le ferme (test de Maîtrise psychique très ardu).',
    source: 'Livre de base p. 181'
  }),
  // --- Télépathie (p. 182-184) ---
  Object.freeze({
    id: 'beacon', nom: 'Balise', nomEn: 'Beacon', discipline: 'telepathie',
    overt: false, warpRating: 3, difficulte: 'ardu', portee: 'moyenne',
    cible: '1 créature', duree: 'Soutenu', soutenu: true,
    degatsBase: null, ajouteDR: false, etats: [],
    resume: 'Crochet télépathique dans l’esprit d’une créature à moyenne portée : jusqu’au prochain tour, vous connaissez sa position exacte dans un rayon d’autant de milles que le DR et avez l’avantage aux tests d’attaque contre elle.',
    source: 'Livre de base p. 182'
  }),
  Object.freeze({
    id: 'compel', nom: 'Injonction', nomEn: 'Compel', discipline: 'telepathie',
    overt: false, warpRating: 2, difficulte: 'accessible', portee: 'courte',
    cible: '1 créature', duree: 'Instantanée', soutenu: false,
    degatsBase: null, ajouteDR: false, etats: [],
    resume: 'Ordre psychique à une créature à courte portée : test de Discipline (Psychique) accessible opposé ; si vous gagnez, déclarez une action ou un déplacement que la cible devra exécuter en premier à son prochain tour ; elle sait que vous l’avez contrainte, que vous gagniez ou non.',
    source: 'Livre de base p. 182'
  }),
  Object.freeze({
    id: 'dominate', nom: 'Domination', nomEn: 'Dominate', discipline: 'telepathie',
    overt: false, warpRating: 3, difficulte: 'ardu', portee: 'moyenne',
    cible: '1 créature', duree: 'Soutenu', soutenu: true,
    degatsBase: null, ajouteDR: false, etats: [],
    resume: 'Soumission d’une créature à moyenne portée : test de Discipline (Psychique) ardu opposé, sinon elle est sous votre contrôle jusqu’au prochain tour et vous dictez tout son comportement ; elle retente le test quand elle subit des dégâts et à chaque fin de tour, et est immunisée une heure si elle gagne. Elle sait que vous avez tenté de la contrôler.',
    source: 'Livre de base p. 182'
  }),
  Object.freeze({
    id: 'erasure', nom: 'Effacement', nomEn: 'Erasure', discipline: 'telepathie',
    overt: false, warpRating: 2, difficulte: 'accessible', portee: 'courte',
    cible: '1 créature', duree: 'Instantanée', soutenu: false,
    degatsBase: null, ajouteDR: false, etats: [],
    resume: 'Excision chirurgicale d’un souvenir chez une créature à courte portée : test de Discipline (Psychique) accessible opposé ; si la cible échoue, vous retirez définitivement un souvenir d’une durée allant jusqu’à 10 x le bonus de Force mentale en minutes, laissant un trou qu’elle ne remarque que plus tard.',
    source: 'Livre de base p. 182'
  }),
  Object.freeze({
    id: 'mental-interrogation', nom: 'Interrogatoire mental', nomEn: 'Mental Interrogation', discipline: 'telepathie',
    overt: false, warpRating: 2, difficulte: 'intermediaire', portee: 'courte',
    cible: '1 créature', duree: 'Soutenu', soutenu: true,
    degatsBase: null, ajouteDR: false, etats: [],
    resume: 'Plongée dans l’esprit d’une créature à courte portée : test de Discipline (Psychique) intermédiaire opposé (désavantage si inconsciente, avantage si hostile) ; en cas de victoire, accès à son esprit selon la table du livre graduée par DR, avec une action gratuite par tour pour apprendre autant d’informations que le bonus d’Intelligence. Le pouvoir cesse si la cible sort de la courte portée.',
    source: 'Livre de base p. 183'
  }),
  Object.freeze({
    id: 'nightshroud', nom: 'Voile de nuit', nomEn: 'Nightshroud', discipline: 'telepathie',
    overt: true, warpRating: 2, difficulte: 'intermediaire', portee: 'soi',
    cible: 'Votre zone', duree: 'Soutenu', soutenu: true,
    degatsBase: null, ajouteDR: false, etats: [],
    resume: 'Ombres éthérées autour de vous : votre zone devient fortement voilée jusqu’au prochain tour ; vous et vos alliés y voyez normalement depuis l’intérieur. Une créature qui tente de percer l’illusion utilise son action pour un test de Discipline (Psychique) intermédiaire opposé : en cas de victoire, elle voit à travers la zone normalement pendant une heure.',
    source: 'Livre de base p. 183'
  }),
  Object.freeze({
    id: 'psychic-fortitude', nom: 'Fortitude psychique', nomEn: 'Psychic Fortitude', discipline: 'telepathie',
    overt: false, warpRating: 3, difficulte: 'ardu', portee: 'courte',
    cible: 'Alliés (jusqu’au DR)', duree: 'Soutenu', soutenu: true,
    degatsBase: null, ajouteDR: false, etats: [],
    resume: 'Jusqu’au prochain tour, un nombre d’alliés (vous excepté) à courte portée égal au DR utilisent votre score de Volonté au lieu du leur aux tests de Volonté et y ont l’avantage.',
    source: 'Livre de base p. 183'
  }),
  Object.freeze({
    id: 'psychic-shriek', nom: 'Cri psychique', nomEn: 'Psychic Shriek', discipline: 'telepathie',
    overt: true, warpRating: 3, difficulte: 'difficile', portee: 'moyenne',
    cible: '2 zones', duree: 'Instantanée', soutenu: false,
    degatsBase: null, ajouteDR: false, etats: [], // p. 184 : différence de DR du test opposé, pas le DR de la manifestation
    degatsTexte: 'bonus de FM + différence de DR', // p. 184 : « your Willpower Bonus plus the difference in SL »
    resume: 'Cri dévastateur dans le Warp visant une zone à moyenne portée et la vôtre : les créatures des deux zones (vous excepté) font un test de Discipline (Psychique) difficile opposé ; en cas de défaite, dégâts égaux au bonus de Force mentale + la différence de DR, ignorant l’armure, doublés contre démons et psykers, sans effet sur les êtres sans présence dans le Warp (Nécrons, Nulls).',
    source: 'Livre de base p. 184'
  }),
  Object.freeze({
    id: 'telepathic-link', nom: 'Lien télépathique', nomEn: 'Telepathic Link', discipline: 'telepathie',
    overt: false, warpRating: 3, difficulte: 'ardu', portee: 'longue',
    cible: 'Alliés (jusqu’au DR)', duree: 'Soutenu', soutenu: true,
    degatsBase: null, ajouteDR: false, etats: [],
    resume: 'Lien télépathique avec un nombre d’alliés à longue portée égal au DR, jusqu’au prochain tour : vous communiquez messages, émotions et idées instantanément à toute distance. Si vous et tous vos alliés d’un combat êtes liés, votre Supériorité ne peut être inférieure à 1.',
    source: 'Livre de base p. 184'
  }),
  Object.freeze({
    id: 'terrifying-visions', nom: 'Visions terrifiantes', nomEn: 'Terrifying Visions', discipline: 'telepathie',
    overt: false, warpRating: 3, difficulte: 'ardu', portee: 'moyenne',
    cible: '1 créature', duree: 'Soutenu', soutenu: true,
    degatsBase: null, ajouteDR: false, etats: ['effraye'],
    resume: 'Déverrouille les pires craintes d’une créature à moyenne portée : test de Discipline (Peur) ardu opposé, sinon elle devient Effrayée (majeur) jusqu’au prochain tour ; seule elle voit la source illusoire de sa peur, toujours à sa portée immédiate. Elle retente le test à chaque fin de tour et est immunisée une heure si elle gagne.',
    source: 'Livre de base p. 184'
  })
]);
