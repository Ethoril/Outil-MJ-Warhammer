/**
 * Imperium Maledictum : catalogue des pouvoirs psychiques du Core Book, tranche 1 —
 * pouvoirs mineurs (p. 166-171), Biomancie (p. 171-173) et Divination (p. 174-176), soit les
 * 41 pouvoirs des pages 166 à 176. Module de données pur : 0 import, aucun accès au DOM.
 *
 * Chaque valeur de jeu est relevée telle qu'imprimée (page PDF = page imprimée, citée dans
 * `source`) : Warp Rating, Difficulté, Portée, Cible, Durée, astérisque `*` (pouvoir Overt,
 * p. 166), Sustained, dégâts de base et DR ajouté aux dégâts. Aucune valeur inventée, aucun
 * texte du livre recopié : `resume` est une paraphrase courte en français.
 *
 * Schéma d'une entrée :
 * - `id` : slug unique sans accents ; `nom` / `nomEn` : libellés français / anglais du livre.
 * - `discipline` : 'mineur' | 'biomancie' | 'divination'.
 * - `specialisation` : pouvoirs mineurs uniquement — clé de discipline ('biomancie' | 'divination'
 *   | 'pyromancie' | 'telekinesis' | 'telepathie') dont la spécialisation de Maîtrise psychique
 *   s'applique au test de Manifestation (p. 166-171 : « la spécialisation de <discipline> s'applique
 *   au test de Manifestation »).
 * - `overt` : true si le pouvoir est marqué d'un astérisque `*` dans le livre (p. 162, 166).
 * - `warpRating` : entier >= 1, Charge Warp de base gagnée à chaque manifestation (p. 166).
 * - `difficulte` : vocabulaire de regles.js (p. 188) — Easy (+40) -> 'facile',
 *   Routine (+20) -> 'accessible', Challenging (+0) -> 'intermediaire', Difficult (-10) ->
 *   'difficile', Hard (-20) -> 'ardu', Very Hard (-30) -> 'tres-ardu'.
 * - `portee` : 'soi' (Self), 'immediate', 'courte' (Short), 'moyenne' (Medium), 'longue',
 *   'extreme', 'special' (portée non standard, ex. Dowsing / Scrying Gaze).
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
export const POUVOIRS_CORE_1 = Object.freeze([
  // --- Pouvoirs mineurs (p. 166-171) ---
  Object.freeze({
    id: 'convocation-de-la-vermine', nom: 'Convocation de la vermine', nomEn: 'Call Vermin', discipline: 'mineur', specialisation: 'telepathie',
    overt: false, warpRating: 2, difficulte: 'intermediaire', portee: 'moyenne',
    cible: 'Spécial (essaim dans 1 zone)', duree: 'Soutenu', soutenu: true,
    degatsBase: null, ajouteDR: false, etats: [],
    resume: 'Convocation d’un essaim de vermine dans une zone à portée moyenne, dirigé une fois par tour ; la zone de l’essaim devient terrain difficile (essaim rampant) ou légèrement voilée (essaim volant), et il peut être déplacé à longue portée.',
    source: 'Livre de base p. 166'
  }),
  Object.freeze({
    id: 'combustion', nom: 'Combustion', nomEn: 'Combustion', discipline: 'mineur', specialisation: 'pyromancie',
    overt: false, warpRating: 2, difficulte: 'accessible', portee: 'moyenne',
    cible: '1 objet', duree: 'Instantanée', soutenu: false,
    degatsBase: null, ajouteDR: false, etats: ['enflamme'],
    resume: 'Un objet inflammable à portée moyenne s’enflamme et brûle normalement ; s’il est tenu ou porté, le porteur doit le lâcher ou devenir Enflammé.',
    source: 'Livre de base p. 167'
  }),
  Object.freeze({
    id: 'presence-angoissante', nom: 'Présence angoissante', nomEn: 'Dread Presence', discipline: 'mineur', specialisation: 'telepathie',
    overt: true, warpRating: 2, difficulte: 'intermediaire', portee: 'soi',
    cible: 'Votre zone', duree: 'Soutenu', soutenu: true,
    degatsBase: null, ajouteDR: false, etats: ['effraye'],
    resume: 'La première fois par round qu’un ennemi entre dans votre zone ou y commence son tour, il doit réussir un test de Discipline (Peur) opposé à votre manifestation ou devenir Effrayé ; immunisé une heure s’il réussit.',
    source: 'Livre de base p. 167'
  }),
  Object.freeze({
    id: 'douleur-emoussee', nom: 'Douleur émoussée', nomEn: 'Dull Pain', discipline: 'mineur', specialisation: 'biomancie',
    overt: false, warpRating: 2, difficulte: 'accessible', portee: 'courte',
    cible: 'Créatures (jusqu’au DR)', duree: 'Soutenu', soutenu: true,
    degatsBase: null, ajouteDR: false, etats: [],
    resume: 'Jusqu’au prochain tour, les cibles ne sentent plus la douleur et gagnent 1 point d’armure sur toutes les localisations.',
    source: 'Livre de base p. 167'
  }),
  Object.freeze({
    id: 'levitation', nom: 'Lévitation', nomEn: 'Float', discipline: 'mineur', specialisation: 'telekinesis',
    overt: true, warpRating: 2, difficulte: 'accessible', portee: 'immediate',
    cible: 'Soi ou 1 objet', duree: 'Soutenu', soutenu: true,
    degatsBase: null, ajouteDR: false, etats: [],
    resume: 'Vous flottez sans pesanteur (vitesse lente dans toutes les directions, terrain difficile ignoré), ou bien un objet touché à portée immédiate perd 1 point d’encombrement par DR. Portée imprimée : Self/Immediate.',
    source: 'Livre de base p. 167'
  }),
  Object.freeze({
    id: 'ignition', nom: 'Ignition', nomEn: 'Ignite', discipline: 'mineur', specialisation: 'pyromancie',
    overt: true, warpRating: 1, difficulte: 'facile', portee: 'soi',
    cible: 'Soi', duree: 'Soutenu', soutenu: true,
    degatsBase: null, ajouteDR: false, etats: [],
    resume: 'Une petite flamme inextinguible apparaît dans l’une de vos mains jusqu’au prochain tour ; elle éclaire, brûle et enflamme comme une flamme normale sans vous brûler.',
    source: 'Livre de base p. 168'
  }),
  Object.freeze({
    id: 'mauvais-presage', nom: 'Mauvais présage', nomEn: 'Ill Omen', discipline: 'mineur', specialisation: 'divination',
    overt: false, warpRating: 2, difficulte: 'intermediaire', portee: 'moyenne',
    cible: '1 zone', duree: 'Soutenu', soutenu: true,
    degatsBase: null, ajouteDR: false, etats: [],
    resume: 'Un jet sur la table des phénomènes psychiques (p. 164) par DR ; vous choisissez un seul des résultats, qui apparaît dans une zone à portée moyenne jusqu’au début de votre prochain tour.',
    source: 'Livre de base p. 168'
  }),
  Object.freeze({
    id: 'malefice', nom: 'Maléfice', nomEn: 'Jinx', discipline: 'mineur', specialisation: 'divination',
    overt: false, warpRating: 2, difficulte: 'intermediaire', portee: 'moyenne',
    cible: '1 créature', duree: 'Instantanée', soutenu: false,
    degatsBase: null, ajouteDR: false, etats: [],
    resume: 'Le premier test de la cible dans l’heure qui suit est effectué avec un désavantage ; un second maléfice prolonge seulement la durée.',
    source: 'Livre de base p. 168'
  }),
  Object.freeze({
    id: 'chance', nom: 'Chance', nomEn: 'Luck', discipline: 'mineur', specialisation: 'divination',
    overt: false, warpRating: 1, difficulte: 'intermediaire', portee: 'soi',
    cible: 'Soi', duree: 'Instantanée', soutenu: false,
    degatsBase: null, ajouteDR: false, etats: [],
    resume: 'Manifestez juste avant un test pour le faire avec un avantage ; si la manifestation échoue, le test subit un désavantage. Une fois par round, inutilisable sur les tests de Maîtrise psychique.',
    source: 'Livre de base p. 168'
  }),
  Object.freeze({
    id: 'accalmie', nom: 'Accalmie', nomEn: 'Lull', discipline: 'mineur', specialisation: 'biomancie',
    overt: false, warpRating: 3, difficulte: 'difficile', portee: 'courte',
    cible: '1 créature', duree: 'Soutenu', soutenu: true,
    degatsBase: null, ajouteDR: false, etats: ['inconscient'],
    resume: 'Test d’Endurance opposé Difficile ou la cible tombe Inconsciente jusqu’au prochain tour ; elle a l’avantage si elle fait un effort soutenu ou combat, et le pouvoir cesse si elle subit des dégâts.',
    source: 'Livre de base p. 168'
  }),
  Object.freeze({
    id: 'nova', nom: 'Nova', nomEn: 'Nova', discipline: 'mineur', specialisation: 'pyromancie',
    overt: true, warpRating: 3, difficulte: 'difficile', portee: 'soi',
    cible: 'Votre zone', duree: 'Instantanée', soutenu: false,
    degatsBase: 4, ajouteBonusFM: true, ajouteDR: true, etats: ['a-terre'],
    resume: 'Anneau d’énergie ardente : chaque créature de votre zone, sauf vous, subit 4 + bonus de Force mentale + DR de dégâts et doit réussir un test d’Athlétisme (Force) opposé Accessible ou tomber À terre.',
    source: 'Livre de base p. 169'
  }),
  Object.freeze({
    id: 'sens-preternaturels', nom: 'Sens préternaturels', nomEn: 'Preternatural Senses', discipline: 'mineur', specialisation: 'biomancie',
    overt: false, warpRating: 2, difficulte: 'accessible', portee: 'soi',
    cible: 'Soi', duree: 'Soutenu', soutenu: true,
    degatsBase: null, ajouteDR: false, etats: [],
    resume: 'Jusqu’au prochain tour : pénalités des zones mal éclairées et sombres ignorées, vision de la chaleur des créatures à travers les murs à moyenne portée, avantage aux tests de Perception ; à 5 DR ou plus, ignore l’état Aveuglé.',
    source: 'Livre de base p. 169'
  }),
  Object.freeze({
    id: 'scrutation-psychique', nom: 'Scrutation psychique', nomEn: 'Psychic Scrutiny', discipline: 'mineur', specialisation: 'divination',
    overt: false, warpRating: 1, difficulte: 'facile', portee: 'courte',
    cible: '1 créature', duree: 'Instantanée', soutenu: false,
    degatsBase: null, ajouteDR: false, etats: [],
    resume: 'Révèle par DR des informations au choix sur une créature à courte portée : blessures actuelles et max, caractéristique la plus haute et la plus basse, caractéristique choisie, compétence la plus avancée (au choix du MJ), un talent ou Trait (au choix du MJ).',
    source: 'Livre de base p. 169'
  }),
  Object.freeze({
    id: 'statique-psychique', nom: 'Statique psychique', nomEn: 'Psychic Static', discipline: 'mineur', specialisation: 'telepathie',
    overt: false, warpRating: 1, difficulte: 'facile', portee: 'soi',
    cible: 'Soi', duree: 'Soutenu', soutenu: true,
    degatsBase: null, ajouteDR: false, etats: [],
    resume: 'Jusqu’au prochain tour, vous êtes imperceptible sauf à réussir un test de Vigilance (au choix) Facile opposé à votre manifestation ; subir des dégâts ou interagir révèle votre présence.',
    source: 'Livre de base p. 169'
  }),
  Object.freeze({
    id: 'regard-brulant', nom: 'Regard brûlant', nomEn: 'Scalding Glance', discipline: 'mineur', specialisation: 'pyromancie',
    overt: false, warpRating: 2, difficulte: 'intermediaire', portee: 'moyenne',
    cible: 'Spécial (liquide)', duree: 'Soutenu', soutenu: true,
    degatsBase: null, ajouteDR: false, etats: [],
    resume: 'Jusqu’à 20 gallons de liquide par DR à portée moyenne entrent en ébullition jusqu’au prochain tour ; un liquide confiné peut faire exploser son contenant, et le liquide d’un être vivant est exclu.',
    source: 'Livre de base p. 169'
  }),
  Object.freeze({
    id: 'sceller-les-plaies', nom: 'Sceller les plaies', nomEn: 'Seal Wounds', discipline: 'mineur', specialisation: 'biomancie',
    overt: true, warpRating: 2, difficulte: 'accessible', portee: 'immediate',
    cible: '1 créature', duree: 'Instantanée', soutenu: false,
    degatsBase: null, ajouteDR: false, etats: [],
    resume: 'Soigne la cible touchée de bonus de Force mentale + bonus d’Endurance de la cible + DR blessures et met fin à Hémorragique ; soignée à nouveau avant un repos, elle devient Exténuée.',
    source: 'Livre de base p. 170'
  }),
  Object.freeze({
    id: 'brulure', nom: 'Brûlure', nomEn: 'Sear', discipline: 'mineur', specialisation: 'pyromancie',
    overt: false, warpRating: 3, difficulte: 'difficile', portee: 'moyenne',
    cible: '1 objet', duree: 'Soutenu', soutenu: true,
    degatsBase: null, ajouteDR: false, etats: [],
    degatsTexte: 'bonus de FM', // p. 170 : « Damage equal to your Willpower Bonus »
    resume: 'Un objet d’encombrement inférieur ou égal au DR devient brûlant : dégâts égaux au bonus de Force mentale au contact, répétés à chaque fin de tour de la victime ; l’armure d’une armure portée n’atténue pas ces dégâts.',
    source: 'Livre de base p. 170'
  }),
  Object.freeze({
    id: 'chatiment', nom: 'Châtiment', nomEn: 'Smite', discipline: 'mineur', specialisation: 'telepathie',
    overt: true, warpRating: 2, difficulte: 'difficile', portee: 'moyenne',
    cible: '1 créature', duree: 'Instantanée', soutenu: false,
    degatsBase: 2, ajouteBonusFM: true, ajouteDR: true, etats: [],
    resume: 'Attaque psychique : 2 + bonus de Force mentale + DR de dégâts à une créature à portée moyenne, ignorant l’armure.',
    source: 'Livre de base p. 170'
  }),
  Object.freeze({
    id: 'vision-des-ames', nom: 'Vision des âmes', nomEn: 'Soulsight', discipline: 'mineur', specialisation: 'divination',
    overt: false, warpRating: 2, difficulte: 'intermediaire', portee: 'moyenne',
    cible: 'Soi', duree: 'Soutenu', soutenu: true,
    degatsBase: null, ajouteDR: false, etats: [],
    resume: 'Détecte les créatures vivantes à portée moyenne selon la table de Vision des âmes (par DR : nombre, espèce, zones, position exacte) ; avantage aux tests de Psyniscience pour détecter ou identifier démons et psykers.',
    source: 'Livre de base p. 170'
  }),
  Object.freeze({
    id: 'spasme', nom: 'Spasme', nomEn: 'Spasm', discipline: 'mineur', specialisation: 'biomancie',
    overt: false, warpRating: 2, difficulte: 'accessible', portee: 'courte',
    cible: '1 créature', duree: 'Soutenu', soutenu: true,
    degatsBase: null, ajouteDR: false, etats: [],
    resume: 'Test d’Endurance opposé Accessible ou la cible perd l’usage d’un membre au choix jusqu’au prochain tour (vitesse réduite si c’est une jambe, objet lâché, lutte relâchée) ; elle peut retenter le test à la fin de chaque tour.',
    source: 'Livre de base p. 171'
  }),
  Object.freeze({
    id: 'mains-spectrales', nom: 'Mains spectrales', nomEn: 'Spectral Hands', discipline: 'mineur', specialisation: 'telekinesis',
    overt: false, warpRating: 2, difficulte: 'accessible', portee: 'courte',
    cible: 'Spécial (objets)', duree: 'Soutenu', soutenu: true,
    degatsBase: null, ajouteDR: false, etats: [],
    resume: 'Manipule des objets d’encombrement total inférieur ou égal au DR comme des mains invisibles (déplacement grossier dans votre zone, attaque de mêlée : 1 dégât par point d’encombrement, arme Ineffective).',
    source: 'Livre de base p. 171'
  }),
  // --- Biomancie (p. 171-173) ---
  Object.freeze({
    id: 'affliction', nom: 'Affliction', nomEn: 'Affliction', discipline: 'biomancie',
    overt: false, warpRating: 3, difficulte: 'difficile', portee: 'courte',
    cible: '1 créature', duree: 'Soutenu', soutenu: true,
    degatsBase: null, ajouteDR: false, etats: ['aveugle', 'assourdi', 'extenue', 'empoisonne', 'sonne'],
    resume: 'Test d’Endurance opposé Difficile ou la cible gagne au choix Aveuglé, Assourdi, Exténué, Empoisonné ou Sonné jusqu’au prochain tour ; elle retente le test à chaque fin de tour et est immunisée une heure en cas de réussite.',
    source: 'Livre de base p. 171'
  }),
  Object.freeze({
    id: 'eclair-vital', nom: 'Éclair vital', nomEn: 'Bio-Lightning', discipline: 'biomancie',
    overt: true, warpRating: 3, difficulte: 'ardu', portee: 'moyenne',
    cible: '1 créature', duree: 'Instantanée', soutenu: false,
    degatsBase: 4, ajouteBonusFM: true, ajouteDR: true, etats: ['sonne'],
    resume: 'Arc électrique : 4 + bonus de Force mentale + DR de dégâts à la cible et aux créatures à portée immédiate de celle-ci ; test d’Endurance opposé Ardu ou Sonné jusqu’au prochain tour.',
    source: 'Livre de base p. 172'
  }),
  Object.freeze({
    id: 'purification', nom: 'Purification', nomEn: 'Cleanse', discipline: 'biomancie',
    overt: true, warpRating: 3, difficulte: 'difficile', portee: 'immediate',
    cible: '1 créature', duree: 'Instantanée', soutenu: false,
    degatsBase: null, ajouteDR: false, etats: [],
    resume: 'Purge la cible touchée : met fin aux états Empoisonné et Sonné ; contre une maladie, le DR s’ajoute à son prochain test de résistance.',
    source: 'Livre de base p. 172'
  }),
  Object.freeze({
    id: 'chair-ferrocrete', nom: 'Chair ferrocrète', nomEn: 'Ferrocrete Flesh', discipline: 'biomancie',
    overt: true, warpRating: 3, difficulte: 'intermediaire', portee: 'immediate',
    cible: '1 créature', duree: 'Soutenu', soutenu: true,
    degatsBase: null, ajouteDR: false, etats: [],
    resume: 'La cible touchée gagne une armure égale à son bonus d’Endurance jusqu’au prochain tour ; si ce bonus dépasse son bonus de Force, sa vitesse baisse d’un cran et ses tests d’Agilité sont à désavantage. Par une Action, elle peut gagner un test d’Endurance opposé à votre manifestation pour y mettre fin : Intermédiaire (+0 ; le livre imprime +20).',
    source: 'Livre de base p. 172'
  }),
  Object.freeze({
    id: 'hemorragie', nom: 'Hémorragie', nomEn: 'Haemorrhage', discipline: 'biomancie',
    overt: false, warpRating: 2, difficulte: 'intermediaire', portee: 'courte',
    cible: '1 créature', duree: 'Instantanée', soutenu: false,
    degatsBase: 2, ajouteDR: false, etats: ['hemorragique'],
    resume: 'Test d’Endurance opposé Intermédiaire ou la cible subit 2 dégâts ignorant l’armure et devient Hémorragique (majeur) jusqu’à soins.',
    source: 'Livre de base p. 172'
  }),
  Object.freeze({
    id: 'membre-de-fer', nom: 'Membre de fer', nomEn: 'Iron Limb', discipline: 'biomancie',
    overt: true, warpRating: 1, difficulte: 'facile', portee: 'soi',
    cible: 'Soi', duree: 'Soutenu', soutenu: true,
    degatsBase: null, ajouteDR: false, etats: [],
    resume: 'Jusqu’au prochain tour, avantage aux tests de Force et de Compétence d’arme ; quand vous utilisez votre bonus de Force (dégâts de mêlée, etc.), vous pouvez utiliser le DR à la place.',
    source: 'Livre de base p. 172'
  }),
  Object.freeze({
    id: 'sangsue-de-vie', nom: 'Sangsue de vie', nomEn: 'Life Leech', discipline: 'biomancie',
    overt: true, warpRating: 4, difficulte: 'tres-ardu', portee: 'moyenne',
    cible: '1 créature', duree: 'Soutenu', soutenu: true,
    degatsBase: 3, ajouteBonusFM: true, ajouteDR: false, etats: [],
    resume: 'Lien parasitaire : une fois par tour, 3 + bonus de Force mentale de dégâts ignorant l’armure, dont la moitié vous soigne ; test d’Endurance opposé Très ardu, retenté à chaque fin de tour, immunité d’une heure après réussite.',
    source: 'Livre de base p. 172'
  }),
  Object.freeze({
    id: 'emballement-metabolique', nom: 'Emballement métabolique', nomEn: 'Metabolic Overdrive', discipline: 'biomancie',
    overt: true, warpRating: 2, difficulte: 'intermediaire', portee: 'courte',
    cible: 'Créatures (jusqu’au DR)', duree: 'Soutenu', soutenu: true,
    degatsBase: null, ajouteDR: false, etats: [],
    resume: 'Jusqu’au prochain tour, chaque cible (jusqu’au DR) voit sa vitesse augmenter d’un cran et gagne un avantage aux tests de Réflexes.',
    source: 'Livre de base p. 173'
  }),
  Object.freeze({
    id: 'faconner-la-chair', nom: 'Façonner la chair', nomEn: 'Shape Flesh', discipline: 'biomancie',
    overt: true, warpRating: 1, difficulte: 'facile', portee: 'immediate',
    cible: '1 créature', duree: 'Permanente', soutenu: false,
    degatsBase: null, ajouteDR: false, etats: ['sonne'],
    resume: 'Remodelle en 10 minutes la chair d’une cible touchée selon la table de Façonner la chair (par DR : traits cosmétiques, carrure, ou altération drastique incluant blessures) ; cible non consentante : test d’Endurance opposé Facile ; alterations importantes : Sonné 1d5 rounds.',
    source: 'Livre de base p. 173'
  }),
  Object.freeze({
    id: 'fletrissement', nom: 'Flétrissement', nomEn: 'Wither', discipline: 'biomancie',
    overt: true, warpRating: 2, difficulte: 'accessible', portee: 'soi',
    cible: 'Votre zone', duree: 'Instantanée', soutenu: false,
    degatsBase: null, ajouteDR: false, etats: ['empoisonne'], // p. 173 : différence de DR du test d’Endurance opposé, pas le DR de la manifestation
    degatsTexte: 'différence de DR', // p. 173 : « Damage equal to the difference in SL »
    resume: 'Chaque créature de votre zone subit des dégâts égaux à la différence de DR du test d’Endurance opposé Accessible (ignorant l’armure) ; Empoisonné si les dégâts dépassent son bonus d’Endurance.',
    source: 'Livre de base p. 173'
  }),
  // --- Divination (p. 174-176) ---
  Object.freeze({
    id: 'brise-armure', nom: 'Brise-armure', nomEn: 'Armour Bane', discipline: 'divination',
    overt: false, warpRating: 2, difficulte: 'intermediaire', portee: 'courte',
    cible: '1 arme', duree: 'Soutenu', soutenu: true,
    degatsBase: null, ajouteDR: false, etats: [],
    resume: 'Jusqu’au prochain tour, l’arme choisie gagne le trait Penetrant (X) avec X égal au DR (le plus haut des deux Penetrant si elle en a déjà un).',
    source: 'Livre de base p. 174'
  }),
  Object.freeze({
    id: 'radiesthesie', nom: 'Radiesthésie', nomEn: 'Dowsing', discipline: 'divination',
    overt: false, warpRating: 3, difficulte: 'difficile', portee: 'special',
    cible: 'Spécial (objet, créature ou type recherché)', duree: 'Soutenu', soutenu: true,
    degatsBase: null, ajouteDR: false, etats: [],
    resume: 'Localise une cible déjà observée de visu : direction et distance si elle se trouve à 1 mile par DR ; pour un type d’objet, matériau ou espèce, simple présence à longue portée. Portée imprimée : Special.',
    source: 'Livre de base p. 174'
  }),
  Object.freeze({
    id: 'premonition', nom: 'Prémonition', nomEn: 'Forewarning', discipline: 'divination',
    overt: false, warpRating: 2, difficulte: 'accessible', portee: 'soi',
    cible: 'Soi', duree: 'Soutenu', soutenu: true,
    degatsBase: null, ajouteDR: false, etats: [],
    resume: 'Jusqu’au prochain tour, vous pouvez effectuer l’action Esquive en action gratuite à votre tour.',
    source: 'Livre de base p. 174'
  }),
  Object.freeze({
    id: 'timing-parfait', nom: 'Timing parfait', nomEn: 'Perfect Timing', discipline: 'divination',
    overt: false, warpRating: 2, difficulte: 'intermediaire', portee: 'courte',
    cible: 'Alliés (jusqu’au DR)', duree: 'Instantanée', soutenu: false,
    degatsBase: null, ajouteDR: false, etats: [],
    resume: 'Jusqu’au DR alliés à courte portée peuvent saisir l’initiative en action gratuite à la fin de leur prochain tour et gagnent un avantage à leur premier test d’ici là.',
    source: 'Livre de base p. 174'
  }),
  Object.freeze({
    id: 'prescience', nom: 'Prescience', nomEn: 'Prescience', discipline: 'divination',
    overt: false, warpRating: 1, difficulte: 'facile', portee: 'soi',
    cible: 'Soi', duree: 'Spéciale', soutenu: false,
    degatsBase: null, ajouteDR: false, etats: [],
    resume: 'En transe de 10 minutes pendant un repos, gagne des points de Prescience égaux au DR ; chaque point permet de relancer un test (un seul point par test), et les points non dépensés sont perdus à la prochaine manifestation. Durée imprimée : Special.',
    source: 'Livre de base p. 175'
  }),
  Object.freeze({
    id: 'psychometrie', nom: 'Psychométrie', nomEn: 'Psychometry', discipline: 'divination',
    overt: true, warpRating: 1, difficulte: 'facile', portee: 'immediate',
    cible: '1 objet ou zone', duree: '1 minute', soutenu: false,
    degatsBase: null, ajouteDR: false, etats: [],
    resume: 'Trance d’une minute sur un objet touché ou votre zone : révèle selon la table de Psychométrie (par DR) les émotions récentes, leur ancienneté, puis les souvenirs et les auteurs jusqu’à une question au MJ sur l’événement.',
    source: 'Livre de base p. 175'
  }),
  Object.freeze({
    id: 'interroger-le-warp', nom: 'Interroger le Warp', nomEn: 'Question the Warp', discipline: 'divination',
    overt: true, warpRating: 1, difficulte: 'intermediaire', portee: 'soi',
    cible: 'Soi', duree: '1 minute', soutenu: false,
    degatsBase: null, ajouteDR: false, etats: [],
    resume: 'Trance d’une minute et question au MJ (une seule fois par question) ; le MJ lance 1d10 : réponse vraie si le jet est strictement inférieur à bonus de Force mentale + DR (max 9), fausse sinon.',
    source: 'Livre de base p. 175'
  }),
  Object.freeze({
    id: 'regard-de-voyance', nom: 'Regard de voyance', nomEn: 'Scrying Gaze', discipline: 'divination',
    overt: true, warpRating: 1, difficulte: 'facile', portee: 'special',
    cible: '1 créature, objet ou lieu déjà observé', duree: '1 minute', soutenu: false,
    degatsBase: null, ajouteDR: false, etats: [],
    resume: 'Observe à n’importe quelle distance une cible déjà vue pendant une minute (vue et ouïe) ; à 4 DR ou plus, connaît sa direction et sa distance approximatives et voit aussi sa zone. Portée imprimée : Special.',
    source: 'Livre de base p. 176'
  }),
  Object.freeze({
    id: 'tordre-le-destin', nom: 'Tordre le destin', nomEn: 'Twist Fate', discipline: 'divination',
    overt: false, warpRating: 2, difficulte: 'accessible', portee: 'courte',
    cible: '1 créature', duree: 'Instantanée', soutenu: false,
    degatsBase: null, ajouteDR: false, etats: [],
    resume: 'En réaction à un test avec avantage ou désavantage d’une créature à courte portée, annule les deux ; si la manifestation échoue, tous vos tests subissent un désavantage jusqu’à ce que votre Charge Warp retombe à 0.',
    source: 'Livre de base p. 176'
  }),
  Object.freeze({
    id: 'sentinelle', nom: 'Sentinelle', nomEn: 'Watchward', discipline: 'divination',
    overt: false, warpRating: 2, difficulte: 'accessible', portee: 'soi',
    cible: 'Soi', duree: 'Soutenu', soutenu: true,
    degatsBase: null, ajouteDR: false, etats: [],
    resume: 'Jusqu’au prochain tour, détecte si vous êtes observé et, selon la table de Sentinelle (par DR) : qu’on vous observe, combien d’observateurs, par quel moyen, leur direction et distance, leur position exacte, leur apparence.',
    source: 'Livre de base p. 176'
  })
]);
