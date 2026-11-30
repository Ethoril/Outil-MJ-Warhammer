/**
 * Imperium Maledictum : catalogue du Macharian Requisition Guide (MRG), lot R2 —
 * armures et tenues industrielles (tableau p. 62, fiches p. 62-64), modifications d'armure
 * (tableau et fiches p. 65), augmetiques (tableau p. 13, fiches p. 13-14) et equipements
 * utiles en jeu (p. 15-23, 29-43 : livres, vetements, holsters, combinaisons spatiales,
 * serviteurs mecaniques, medicae, divers). 97 entrees au total, 0 bouclier/champ de force.
 * Module de donnees pur : 0 import, aucun acces au DOM.
 *
 * Chaque valeur de jeu est relevee telle qu'imprimee (page PDF = page imprimee, citee dans
 * `source`). Aucune valeur inventee, aucun texte du livre recopié : `resume` est une
 * paraphrase courte en français. Yards = mètres, même valeur sans conversion.
 * Les tableaux ont ete lus dans l'extraction raw du livre (macharian.raw.txt, une ligne
 * par entree) : l'extraction avec mise en page (macharian.txt) decale les colonnes des
 * tableaux sur la ligne voisine.
 *
 * Traduction des disponibilites (comme protections-core.js, lot I17) : Common 'Commune',
 * Scarce 'Rare', Rare 'Très rare', Exotic 'Exotique'.
 * Encombrement « X (Y) » du livre : `encombrementPorte` porte (X), `encombrement` porte a
 * la main (Y) ; absent du tableau = champ absent (lu comme vide).
 *
 * Hors outil (volontairement absents) : Curios et Origin Items (p. 8-12), Equipment Packs
 * (p. 24-26) et Food & Drink (p. 27-28).
 *
 * Schema :
 * - Armure (`ARMURES_MACHARIAN`, tableau p. 62) :
 *   `{ id, nom, nomEn, categorie: 'armure'|'tenue-industrielle', localisations, armure,
 *      armureArriere?, bouclierRating: null, traits, encombrementPorte, encombrement,
 *      cout, disponibilite, resume, source }`.
 *   - `localisations` : 'tete' | 'bras' | 'corps' | 'jambe' | 'toutes'
 *     (Head / Arms / Body / Legs / All du tableau).
 *   - `armureArriere` : armure du dos quand le tableau distingue front/arrière
 *     (Macharian Honour Guard Armour : 6 devant, 3 derrière, p. 62).
 *   - `traits` : `[{ id, valeur? }]`, ids anglais comme dans regles.js
 *     (ex. `{ id: 'heavy', valeur: 4 }`, `{ id: 'loud' }`).
 * - Modification d'armure (`MODIFICATIONS_ARMURES_MACHARIAN`, tableau p. 65) :
 *   `{ id, nom, nomEn, cout, disponibilite, resume, source }` ; `cout: null` quand le
 *   tableau imprime « *See Entry » (coût = moitié du prix de l'armure de base, p. 65).
 *   Règle générale p. 65 : la première modification d'une pièce d'armure est sans
 *   inconvénient, chaque suivante ajoute +1 encombrement ; sur un critique subi par la pièce,
 *   si le jet de sévérité (sans ajouts) est impair, la modification est endommagée.
 * - Augmetique (`AUGMETIQUES_MACHARIAN`, tableau p. 13, fiches p. 13-14) :
 *   `{ id, nom, nomEn, type: 'remplacement'|'implant', cout, disponibilite, resume, source }`.
 *   Coûts en sus des soins médicaux nécessaires à la pose (p. 156 du livre de base, p. 13).
 * - Equipement (`EQUIPEMENTS_MACHARIAN`, p. 15-43) :
 *   `{ id, nom, nomEn, categorie, cout, disponibilite, encombrement?, paliers?,
 *      profilVehicule?, noteCoquille?, resume, source }`.
 *   - `categorie` : 'livre' | 'vetement' | 'deguisement' | 'holster' | 'combinaison-vide'
 *     | 'serviteur-mecanique' | 'medicae' | 'divers'.
 *   - `paliers` : `[{ cout, disponibilite, variante? }]` pour les entrees à plusieurs
 *     éditions/prix imprimés (livres p. 15, Document Harness p. 18).
 *   - `profilVehicule` : `{ armureAvant, armureCote, vitesse, taille }` quand la fiche
 *     imprime « Armour: X/Y, Speed, Size » (p. 29-30) ; vitesses/tailles du vocabulaire
 *     de regles.js (VITESSES, TAILLES).
 *   - `noteCoquille` : note visible quand le livre se contredit (texte prime, p. 38/43).
 *   Règles communes : un serviteur mecanique agit quand un personnage dépense son Action
 *   et réussit un test de Tech (Ingénierie ou Sécurité) (p. 29) ; les livres se recherchent
 *   par un test de Logique (Investigation) ou Érudition Accessible (+20), et l'effort de
 *   temps libre « étudier un livre » donne un Avantage sur un test lié à un sujet du livre,
 *   réutilisable sans cumul (p. 15, hors XP).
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
const t = (id, valeur) => figer(valeur === undefined ? { id } : { id, valeur });
const palier = (cout, disponibilite, variante) => figer(variante === undefined ? { cout, disponibilite } : { cout, disponibilite, variante });

/** Armures et tenues industrielles du MRG, tableau p. 62 (fiches p. 62-64). */
export const ARMURES_MACHARIAN = Object.freeze([
  figer({
    id: 'armure-flak-darkshroud', nom: 'Armure flak « Darkshroud »', nomEn: "'Darkshroud' Flak Armour",
    categorie: 'armure', localisations: ['toutes'], armure: 3, bouclierRating: null, traits: [],
    encombrementPorte: 3, encombrement: 4, cout: 2000, disponibilite: 'Exotique',
    resume: 'Armure flak indétectable aux auspex et capteurs thermiques : détection par auspex (ou similaire) seulement si l’utilisateur de l’auspex réussit un test de Tech Ardu (-20) ; les armes à omnispex ou lunette thermique ne bénéficient pas de ces mods contre le porteur. Flak : +1 armure contre Dispersion/Explosion (p. 139). 2 000 solars, Exotique, enc 3 (4) (tableau p. 62).',
    source: 'Macharian p. 62'
  }),
  figer({
    id: 'greatcoat-flak-weave', nom: 'Grand manteau flak tissé', nomEn: 'Flak-weave Greatcoat',
    categorie: 'armure', localisations: ['bras', 'corps', 'jambe'], armure: 3, bouclierRating: null, traits: [],
    encombrementPorte: 2, encombrement: 3, cout: 1000, disponibilite: 'Rare',
    resume: 'Manteau officier en mêmes fibres ablatantes que la flak : +1 armure contre les dégâts Dispersion/Explosion (p. 139 du livre de base) ; un camouflage spécifique coûte +100 solars de plus (p. 19). 1 000 solars, Rare (Scarce) du tableau, enc 2 (3) (tableau p. 62).',
    source: 'Macharian p. 63'
  }),
  figer({
    id: 'armure-garde-honneur-macharius', nom: 'Armure de la Garde d’honneur macharienne', nomEn: 'Macharian Honour Guard Armour',
    categorie: 'armure', localisations: ['toutes'], armure: 6, armureArriere: 3, bouclierRating: null, traits: [t('heavy', 4)],
    encombrementPorte: 3, encombrement: 4, cout: 10000, disponibilite: 'Exotique',
    resume: 'Armure céramite de la garde de Macharius, plaques seulement à l’avant (6 devant, 3 derrière), avec visière-miroir renforcée intégrée (mod p. 65) : lourd (Heavy 4) ; le porteur gagne +1 DR pour impressionner ou s’imposer aux fidèles, et -1 DR face aux hérétiques, infractionistes ou ennemis de Macharius (p. 64). 10 000 solars, Exotique, enc 3 (4) (tableau p. 62).',
    source: 'Macharian p. 64'
  }),
  figer({
    id: 'armure-spatiale', nom: 'Armure spatiale de brèche', nomEn: 'Void Armour',
    categorie: 'armure', localisations: ['toutes'], armure: 5, bouclierRating: null, traits: [t('heavy', 4), t('loud')],
    encombrementPorte: 5, encombrement: 6, cout: 4000, disponibilite: 'Très rare',
    resume: 'Combinaison spatiale (p. 145 du livre de base) renforcée de plaques plasteel/céramite avec micro-propulseurs et bottes magnétiques intégrées (p. 148 du livre de base), conçue pour les abordages : armure 5, lourd (Heavy 4) et bruyant (Loud). 4 000 solars, Rare du tableau = Très rare, enc 5 (6) (tableau p. 62).',
    source: 'Macharian p. 64'
  }),
  figer({
    id: 'combinaison-protection-legere', nom: 'Combinaison de protection légère', nomEn: 'Light Protection Suit',
    categorie: 'tenue-industrielle', localisations: ['bras', 'corps', 'jambe'], armure: 2, bouclierRating: null, traits: [],
    encombrementPorte: 1, encombrement: 3, cout: 200, disponibilite: 'Commune',
    resume: 'Combinaison de travail en caoutchouc synthétique pour environnements relativement sûrs ; discrète (Subtle) en zone industrielle appropriée, lampe torche montée, et -2 aux dégâts des dangers mineurs, majeurs ou mortels en plus de l’armure (p. 63). 200 solars, Commune, enc 1 (3) (tableau p. 62).',
    source: 'Macharian p. 63'
  }),
  figer({
    id: 'combinaison-protection-moyenne', nom: 'Combinaison de protection moyenne', nomEn: 'Medium Protection Suit',
    categorie: 'tenue-industrielle', localisations: ['bras', 'corps', 'jambe'], armure: 3, bouclierRating: null, traits: [],
    encombrementPorte: 2, encombrement: 4, cout: 500, disponibilite: 'Commune',
    resume: 'Combinaison de travail standard des ouvriers du secteur, plus encombrante mais protégeant des dangers ordinairement mortels ; mêmes bonus que la version légère (discret en zone industrielle, lampe torche, -2 aux dégâts des dangers en plus de l’armure, p. 63). 500 solars, Commune, enc 2 (4) (tableau p. 62).',
    source: 'Macharian p. 63'
  }),
  figer({
    id: 'combinaison-protection-lourde', nom: 'Combinaison de protection lourde', nomEn: 'Heavy Protection Suit',
    categorie: 'tenue-industrielle', localisations: ['bras', 'corps', 'jambe'], armure: 4, bouclierRating: null, traits: [t('heavy', 4), t('loud')],
    encombrementPorte: 3, encombrement: 5, cout: 1000, disponibilite: 'Rare',
    resume: 'Combinaison rigide et massive pour les travaux les plus dangereux, permettant de rester longtemps en milieu normalement mortel ; lourd (Heavy 4) et bruyante (Loud), mêmes bonus (discret en zone industrielle, lampe torche, -2 aux dégâts des dangers en plus de l’armure, p. 63). 1 000 solars, Scarce du tableau = Rare, enc 3 (5) (tableau p. 62).',
    source: 'Macharian p. 63'
  })
]);

/** Modifications d'armure du MRG, tableau et fiches p. 65. */
export const MODIFICATIONS_ARMURES_MACHARIAN = Object.freeze([
  figer({
    id: 'blindage-supplementaire', nom: 'Blindage supplémentaire', nomEn: 'Additional Armour Plating',
    cout: null, disponibilite: 'Rare',
    resume: 'Plaques supplémentaires sur toute pièce d’armure : +1 armure, bloque toute autre modification sur la pièce, et ajoute le trait bruyant (Loud) à toute armure autre que le mesh ; coût = moitié du prix de l’armure de base (tableau « *See Entry », p. 65). Scarce du tableau = Rare.',
    source: 'Macharian p. 65'
  }),
  figer({
    id: 'casque-matrice-auspex', nom: 'Casque à matrice auspex', nomEn: 'Auspex Array Helmet',
    cout: 1200, disponibilite: 'Très rare',
    resume: 'Matrice auspex sur casque : Avantage contre les embuscades ; en Action, révèle émissions d’énergie, signes de vie et mouvements jusqu’à portée moyenne (comme l’auspex, p. 145 du livre de base), test de Tech possible pour analyser (p. 65). 1 200 solars, Rare du tableau = Très rare.',
    source: 'Macharian p. 65'
  }),
  figer({
    id: 'revetement-ceramite', nom: 'Revêtement et plaques céramite', nomEn: 'Ceramite Plating & Coating',
    cout: null, disponibilite: 'Très rare',
    resume: 'Céramite dispersant la chaleur : +2 armure contre les dégâts des armes à lance-flammes et à Dispersion, ajoute le trait bruyant (Loud) et bloque toute autre modification ; coût = moitié du prix de l’armure de base (tableau « *See Entry », p. 65). Rare du tableau = Très rare.',
    source: 'Macharian p. 65'
  }),
  figer({
    id: 'pict-enregistreur-embarque', nom: 'Pict-enregistreur embarqué', nomEn: 'Mounted Pict Recorder',
    cout: 1200, disponibilite: 'Très rare',
    resume: 'Pict-enregistreur + unité dorsale (alimentation et stockage) : enregistre 10 heures de ce qui est vu depuis l’avant de la pièce d’armure ; à brancher sur un cogitateur ou un écran pour relire (p. 65). 1 200 solars, Rare du tableau = Très rare.',
    source: 'Macharian p. 65'
  }),
  figer({
    id: 'viseur-miroir-renforce', nom: 'Viseur miroir renforcé', nomEn: 'Reinforced Mirror-visor',
    cout: 1000, disponibilite: 'Très rare',
    resume: 'Visière miroir des raids : Avantage contre les effets causant l’état Aveuglé (grenades photon, phosphore, p. 65). 1 000 solars, Rare du tableau = Très rare.',
    source: 'Macharian p. 65'
  })
]);

/** Augmetiques du MRG, tableau p. 13 (fiches p. 13-14). */
export const AUGMETIQUES_MACHARIAN = Object.freeze([
  figer({
    id: 'superchargeur-aortique', nom: 'Superchargeur aortique', nomEn: 'Aortic Supercharger',
    type: 'remplacement', cout: 3000, disponibilite: 'Très rare',
    resume: 'Renforcement augmétique du cœur poussant l’endurance au-delà des limites naturelles (dégradation circulatoire possible en cas d’abus) : une fois par session, réussite automatique d’un test pour éviter l’état Exténué (p. 13). 3 000 solars, Rare du tableau = Très rare.',
    source: 'Macharian p. 13'
  }),
  figer({
    id: 'organes-augmetiques', nom: 'Organes augmétiques', nomEn: 'Augmetic Organs',
    type: 'remplacement', cout: 10000, disponibilite: 'Exotique',
    resume: '+1 DR aux tests d’Endurance et +3+1d10 décennies de vie naturelle ; ne fonctionnent qu’environ 50 ans (à remplacer) et tout test de soin les concernant monte d’un cran de difficulté (p. 13). 10 000 solars, Exotique.',
    source: 'Macharian p. 13'
  }),
  figer({
    id: 'arme-implantee', nom: 'Arme implantée', nomEn: 'Implanted Weapon',
    type: 'remplacement', cout: 3000, disponibilite: 'Très rare',
    resume: 'Remplace un membre par une arme d’encombrement 3 max (coût de l’arme non inclus) : perd le trait Deux mains, pas de désavantage de mêlée/Réflexes (Esquive) après une Charge, Avantage au tir visé, la localisation touchée a pour armure l’encombrement de l’arme (pas d’autre armure dessus), encombrement de l’arme non compté (p. 13). 3 000 solars, Rare du tableau = Très rare.',
    source: 'Macharian p. 13'
  }),
  figer({
    id: 'compartiment-interne', nom: 'Compartiment interne', nomEn: 'Internal Compartment',
    type: 'implant', cout: 1500, disponibilite: 'Très rare',
    resume: 'Cachette dans la chair pouvant contenir un objet d’encombrement 0 pas plus grand que la zone du corps ; nombre max installable = moitié du bonus d’Endurance, arrondi inférieur (p. 14). 1 500 solars, Rare du tableau = Très rare.',
    source: 'Macharian p. 14'
  }),
  figer({
    id: 'prothese-simple', nom: 'Prothèse simple', nomEn: 'Simple Prosthesis',
    type: 'remplacement', cout: 200, disponibilite: 'Rare',
    resume: 'Prothèse de membre fonctionnelle comme son équivalent augmétique standard, mais sans +1 armure ni bonus de DR aux tests liés ; offerte gratuitement à la création (p. 14). 200 solars, Scarce du tableau = Rare.',
    source: 'Macharian p. 14'
  }),
  figer({
    id: 'implant-cutane', nom: 'Implant cutané', nomEn: 'Skinplant',
    type: 'implant', cout: 500, disponibilite: 'Très rare',
    resume: 'Microcristaux intradermiques visibles à la peau sur déclencheur (contact, lumière ou commande) : image, lumière tamisée ou chrono (p. 146 du livre de base) (p. 14). 500 solars, Rare du tableau = Très rare.',
    source: 'Macharian p. 14'
  }),
  figer({
    id: 'toxiphage', nom: 'Toxiphage', nomEn: 'Toxiphage',
    type: 'implant', cout: 5000, disponibilite: 'Très rare',
    resume: 'Détecte les poisons et libère des neutralisants dans le sang : une fois par jour, réussite automatique au premier test pour éviter l’état Empoisonné, avec avertissement silencieux si l’empoisonnement est sournois (p. 14). 5 000 solars, Rare du tableau = Très rare.',
    source: 'Macharian p. 14'
  })
]);

/** Equipements du MRG, p. 15-43 : livres, vetements, deguisements, holsters, combinaisons spatiales, serviteurs mecaniques, medicae et divers. */
export const EQUIPEMENTS_MACHARIAN = Object.freeze([
  // --- Livres, tableau p. 15 (fiches et compétences liées p. 16-17) ---
  figer({
    id: 'manuel-securite-monde-forge', nom: 'Manuel de sécurité du citoyen de monde-forge', nomEn: "Forge World Citizen's Safety Manual",
    categorie: 'livre', cout: 3, disponibilite: 'Commune',
    resume: 'Livret de prières et consignes de sécurité des manufactorums ; compétences liées : Intuition (Alentours), Érudition (Mondes-forges), Tech (Ingénierie) (p. 16). Recherche d’infos : test de Logique (Investigation) ou Érudition Accessible (+20) ; étude en temps libre : Avantage sur un test lié à un sujet (p. 15). 3 solars, Commune (tableau p. 15).',
    source: 'Macharian p. 15'
  }),
  figer({
    id: 'histoires-de-macharia', nom: 'Histoires de Macharia', nomEn: 'Histories of Macharia',
    categorie: 'livre',
    paliers: [palier(3, 'Commune'), palier(15, 'Rare'), palier(3000, 'Très rare'), palier(10000, 'Exotique')],
    resume: 'Volumes d’histoire du secteur (ex. vie de Lord Solar Macharius), éditions de plus en plus luxueuses ; compétences liées : Érudition (Secteur macharien), Présence (Commandement) (p. 16). Recherche et étude comme tout livre (p. 15). 4 paliers au tableau p. 15 : 3 Commune, 15 Rare, 3 000 Très rare, 10 000 Exotique.',
    source: 'Macharian p. 15'
  }),
  figer({
    id: 'texte-sacre', nom: 'Texte sacré', nomEn: 'Holy Text',
    categorie: 'livre',
    paliers: [palier(150, 'Rare'), palier(5000, 'Très rare'), palier(150000, 'Exotique')],
    resume: 'Textes de l’Adeptus Ministorum (ex. Sebastian Thor) ; compétences liées : Discipline (Sang-froid), Linguistique (Haut Gothique), Érudition (Théologie) (p. 16). Livre Très rare (Rare au tableau) = qualité maître artisan ou ornemental, Exotique = les deux (p. 122) ; icône sainte possible pour les Très rares ou Exotiques (p. 148). 3 paliers : 150 Rare, 5 000 Très rare, 150 000 Exotique (p. 15).',
    source: 'Macharian p. 15'
  }),
  figer({
    id: 'primer-infanterie', nom: 'Primer exaltant de l’infanterie impériale', nomEn: "Imperial Infantryman's Uplifting Primer",
    categorie: 'livre', cout: 5, disponibilite: 'Commune',
    resume: 'Livret de tout soldat de l’Astra Militarum (démontage du fusil laser, tactique, fautes à éviter) ; compétences liées : Discipline (Sang-froid), Érudition (Astra Militarum), Tir (Armes longues) (p. 16). Recherche et étude comme tout livre (p. 15). 5 solars, Commune (tableau p. 15).',
    source: 'Macharian p. 15'
  }),
  figer({
    id: 'manuel-munitorum', nom: 'Manuel du Munitorum impérial', nomEn: 'Imperial Munitorum Manual',
    categorie: 'livre', cout: 50, disponibilite: 'Très rare',
    resume: 'Guide de l’équipement fabriqué pour l’Astra Militarum, pour intendants et logisticiens ; compétences liées : Linguistique (Cypher), Logique (Évaluation), Érudition (Armes impériales) (p. 16). Recherche et étude comme tout livre (p. 15). 50 solars, Rare du tableau = Très rare.',
    source: 'Macharian p. 15'
  }),
  figer({
    id: 'liber-anatomicus-poche', nom: 'Liber Anatomicus (édition de poche)', nomEn: 'Liber Anatomicus (Pocket Edition)',
    categorie: 'livre', cout: 5, disponibilite: 'Rare',
    resume: 'Anatomie humaine, médecine de terrain et chirurgie de campagne, diffusé chez les médecins militaires de l’Astra Militarum ; compétences liées : Endurance (Douleur), Médicae (Humain) (p. 16). Recherche et étude comme tout livre (p. 15). 5 solars, Scarce du tableau = Rare.',
    source: 'Macharian p. 15'
  }),
  figer({
    id: 'litanie-du-sacrifice', nom: 'Litanie du Sacrifice', nomEn: 'Litany of Sacrifice',
    categorie: 'livre', cout: 4, disponibilite: 'Rare',
    resume: 'Scriptures et illustrations du martyre adressées aux fidèles ; compétences liées : Discipline (Sang-froid), Endurance (Douleur), Présence (Commandement) (p. 17). Recherche et étude comme tout livre (p. 15). 4 solars, Scarce du tableau = Rare.',
    source: 'Macharian p. 15'
  }),
  figer({
    id: 'litanie-des-chutes', nom: 'Litanie des Déchus', nomEn: 'Litany of the Fallen',
    categorie: 'livre', cout: 5, disponibilite: 'Rare',
    resume: 'Guide d’identification des hérétiques par leur comportement et leur apparence ; compétences liées : Intuition (Humain), Logique (Investigation), Présence (Interrogatoire) (p. 17). Recherche et étude comme tout livre (p. 15). 5 solars, Scarce du tableau = Rare.',
    source: 'Macharian p. 15'
  }),
  figer({
    id: 'tactica-imperialis', nom: 'Tactica Imperialis', nomEn: 'Tactica Imperialis',
    categorie: 'livre', cout: 10, disponibilite: 'Très rare',
    resume: 'Campagnes victorieuses de l’Imperium, manuel de formation des officiers ; compétences liées : Érudition (Tactique), Présence (Commandement) (p. 17). Recherche et étude comme tout livre (p. 15). 10 solars, Rare du tableau = Très rare.',
    source: 'Macharian p. 15'
  }),
  figer({
    id: 'cartes-topographiques', nom: 'Cartes topographiques', nomEn: 'Topographical Charts',
    categorie: 'livre', cout: 25, disponibilite: 'Très rare',
    resume: 'Levés topographiques d’une planète, souvent établis par les Scouts au prix du sang ; compétences liées : Navigation (Surface), Tir (Artillerie), Discrétion (Déplacement silencieux) (p. 17). Recherche et étude comme tout livre (p. 15). 25 solars, Rare du tableau = Très rare.',
    source: 'Macharian p. 15'
  }),
  figer({
    id: 'vaisseaux-du-vide', nom: 'Vaisseaux du vide en marche', nomEn: 'Voidships Rising',
    categorie: 'livre', cout: 10, disponibilite: 'Rare',
    resume: 'Aventures du capitaine de vaisseau du vide Darios Brackenhart, très populaire chez les familles dirigeantes de Persepolis ; compétences liées : Rapport (Charme), Rapport (Tromperie) (p. 17). Recherche et étude comme tout livre (p. 15). 10 solars, Scarce du tableau = Rare.',
    source: 'Macharian p. 15'
  }),
  figer({
    id: 'recherche-xenos', nom: 'Recherche xenos', nomEn: 'Xenos Research',
    categorie: 'livre',
    paliers: [palier(5000, 'Rare'), palier(150000, 'Exotique')],
    resume: 'Volumes interdits sur la physiologie et le comportement des xenos (ex. Liber Xenologis de Janus Draik), réservés aux Rogue Traders, Deathwatch et Inquisiteurs ; compétences liées : Intuition (Xenos), Érudition (Interdit — Xenos) (p. 17). Recherche et étude comme tout livre (p. 15). 2 paliers au tableau p. 15 : 5 000 Rare, 150 000 Exotique.',
    source: 'Macharian p. 15'
  }),
  // --- Vêtements et harnais, tableau CLOTHING p. 18 (fiches p. 19-21) ---
  figer({
    id: 'combinaison-desamorcage', nom: 'Combinaison de désamorçage', nomEn: 'Bomb Disposal Suit',
    categorie: 'vetement', cout: 600, disponibilite: 'Très rare',
    resume: 'Tissus balistiques superposés absorbant la pression d’une détonation et les éclats : +3 armure contre les dégâts des armes et explosifs à Dispersion/Explosion, et vitesse réduite d’un cran (p. 19). 600 solars, Rare du tableau = Très rare (tableau p. 18).',
    source: 'Macharian p. 19'
  }),
  figer({
    id: 'tenues-de-combat', nom: 'Fatigues et tenues de combat', nomEn: 'Combat Fatigues and Battle Dress',
    categorie: 'vetement', cout: 100, disponibilite: 'Commune',
    resume: 'Camouflages variés, parfois inadaptés : +1 DR à la Discrétion (Furtivité) en environnement adapté (agri, monde mort, feral, forge, ruche, sanctuaire, vide) ; camouflage totalement inadapté : -1 DR à la Discrétion (Furtivité) du porteur et avantage aux adversaires en Perception (Vue) pour le repérer ; camouflage spécifique : +100 solars (p. 19). 100 solars, Commune (tableau p. 18).',
    source: 'Macharian p. 19'
  }),
  figer({
    id: 'harnais-a-documents', nom: 'Harnais à documents', nomEn: 'Document Harness',
    categorie: 'vetement',
    paliers: [palier(30, 'Commune', 'Simple'), palier(100, 'Très rare', 'Bio Lock')],
    resume: 'Sacs en cuir traité pouvant se porter sous la plupart des armures : 4 encombrement de documents, livres ou parchemins pour 1 encombrement ; variante Bio Lock à bio-scanneur réservé au propriétaire (p. 20). 2 paliers au tableau p. 18 : Simple 30 Commune, Bio Lock 100 Rare = Très rare.',
    source: 'Macharian p. 20'
  }),
  figer({
    id: 'insignes-identite-service', nom: 'Insignes d’identité de service', nomEn: 'Service Identity Tags',
    categorie: 'vetement', cout: 2, disponibilite: 'Commune',
    resume: 'Plaques anticorrosion avec nom, grade, régiment et numéro du Munitorum (codes d’accès possibles pour les officiers) ; partie de l’uniforme, peuvent donner Avantage ou Désavantage socialement (p. 22). 2 solars, Commune (tableau p. 18).',
    source: 'Macharian p. 22'
  }),
  figer({
    id: 'vetement-climats-extremes', nom: 'Vêtement de climats extrêmes', nomEn: 'Extreme Weather Clothing',
    categorie: 'vetement', cout: 50, disponibilite: 'Commune',
    resume: 'Vêtements adaptés aux biomes hostiles (mondes morts), définis par les ressources locales : +1 DR aux tests d’Endurance contre les intempéries extrêmes pour lesquelles le vêtement est conçu (p. 20). 50 solars, Commune (tableau p. 18).',
    source: 'Macharian p. 20'
  }),
  figer({
    id: 'tenues-ignifugees', nom: 'Tenues ignifugées', nomEn: 'Flame Resistant Fatigues',
    categorie: 'vetement', cout: 100, disponibilite: 'Rare',
    resume: 'Tenues des unités déployées sur les mondes volcaniques : +2 armure contre les armes à lance-flammes et les dégâts des dangers mineurs ou majeurs liés aux flammes ou à la brûlure (p. 206 du livre de base), et +1 DR à l’Endurance contre la chaleur extrême (p. 20). 100 solars, Scarce du tableau = Rare (tableau p. 18).',
    source: 'Macharian p. 20'
  }),
  figer({
    id: 'grav-chute-mrg', nom: 'Parachute gravitique (édition Macharian)', nomEn: 'Grav Chute',
    categorie: 'vetement', cout: 500, disponibilite: 'Très rare',
    noteCoquille: 'Fiche MRG p. 18, 21 (500 solars, saut x5 + combo Grapnel), distincte de Grav Chute Livre de base p. 148, 151.',
    resume: 'Ceinture anti-grav de descente contrôlée en haute altitude ; au sol, saut jusqu’à 5 fois la distance normale (p. 203) au test de Pilotage (au lieu d’Athlétisme) ; avec un lance-grapnel, test de Pilotage Intermédiaire (+0) = vitesse rapide 1 tour, terrain difficile ignoré (p. 21). 500 solars, Rare = Très rare (p. 18). Fiche MRG p. 18, 21, distincte de Grav Chute Livre de base p. 148, 151.',
    source: 'Macharian p. 21'
  }),
  figer({
    id: 'ecran-thermique', nom: 'Écran thermique', nomEn: 'Heat Shroud',
    categorie: 'vetement', cout: 150, disponibilite: 'Rare',
    resume: 'Cape ou vêtement porté sur l’uniforme : dissimule des auspex thermiques, protège de l’exposition chaud/froid (p. 218-219 du livre de base) et réduit de 5 les dégâts de feu, de gel ou de dangers thermiques (p. 206) (p. 21). 150 solars, Scarce du tableau = Rare (tableau p. 18).',
    source: 'Macharian p. 21'
  }),
  // --- Déguisements « Macharian Clothing », tableau p. 19 (règles p. 18) ---
  figer({
    id: 'deguisement-marchand-asterion', nom: 'Déguisement de marchand d’Asterion (monde-ruche)', nomEn: 'Asterion Merchant (Hive World)',
    categorie: 'deguisement', cout: 100, disponibilite: 'Très rare',
    resume: 'Perruque poudrée, chaussures vernies et habit de parade des marchands d’Asterion ; déguisement adapté : +1 DR à la Discrétion dans l’environnement concerné et +1 DR aux tests opposés de vérification d’identité (p. 18). 100 solars, Rare du tableau = Très rare (tableau p. 19).',
    source: 'Macharian p. 19'
  }),
  figer({
    id: 'deguisement-ouvrier-crultan', nom: 'Déguisement d’ouvrier agricole crultan (monde agricole)', nomEn: 'Crultan Field Labourer (Agri World)',
    categorie: 'deguisement', cout: 5, disponibilite: 'Commune',
    resume: 'Gants usés, chapeau de paille et icône impériale des ouvriers agricoles d’un monde agricole ; +1 DR à la Discrétion et aux tests opposés de vérification d’identité en environnement adapté (p. 18). 5 solars, Commune (tableau p. 19).',
    source: 'Macharian p. 19'
  }),
  figer({
    id: 'deguisement-adepte-dao-teyras', nom: 'Déguisement d’adepte de l’Administratum de Dao Teyras (monde reconquis)', nomEn: 'Dao Teyran Adeptus Administratum Adept (Reclaimed World)',
    categorie: 'deguisement', cout: 10, disponibilite: 'Très rare',
    resume: 'Robes brun de boue des innombrables adeptes de Dao Teyras, toujours avec parchemin ou tablette ; +1 DR à la Discrétion et aux tests opposés de vérification d’identité en environnement adapté (p. 18). 10 solars, Rare du tableau = Très rare (tableau p. 19).',
    source: 'Macharian p. 19'
  }),
  figer({
    id: 'deguisement-citoyen-skarthius', nom: 'Déguisement de citoyen de la ruche Skarthius (monde-ruche)', nomEn: 'Hive Skarthius Citizen (Hive World)',
    categorie: 'deguisement', cout: 5, disponibilite: 'Commune',
    resume: 'Vêtements légers et ternes intégrant du « verre de cendre » cristallisé de Persepolis ; +1 DR à la Discrétion et aux tests opposés de vérification d’identité en environnement adapté (p. 18). 5 solars, Commune (tableau p. 19).',
    source: 'Macharian p. 19'
  }),
  figer({
    id: 'deguisement-chasseur-jotungarth', nom: 'Déguisement de chasseur jotungarth (monde reconquis)', nomEn: 'Jotungarth Hunter (Reclaimed World)',
    categorie: 'deguisement', cout: 25, disponibilite: 'Rare',
    resume: 'Fourrures superposées, lunettes et breloques en os de faune aquatique locale contre les vents glacés ; +1 DR à la Discrétion et aux tests opposés de vérification d’identité en environnement adapté (p. 18). 25 solars, Scarce du tableau = Rare (tableau p. 19).',
    source: 'Macharian p. 19'
  }),
  figer({
    id: 'deguisement-ouvrier-leonova', nom: 'Déguisement d’ouvrier léonovan (monde-ruche)', nomEn: 'Leonovan Worker (Hive World)',
    categorie: 'deguisement', cout: 10, disponibilite: 'Commune',
    resume: 'Combinaison de mineur au reflet prismatique (poussière de cristal), respirateur dehors des ruches ; +1 DR à la Discrétion et aux tests opposés de vérification d’identité en environnement adapté (p. 18). 10 solars, Commune (tableau p. 19).',
    source: 'Macharian p. 19'
  }),
  figer({
    id: 'deguisement-pelerin-macharien', nom: 'Déguisement de pèlerin macharien (monde sanctuaire)', nomEn: 'Macharian Pilgrim (Shrine World)',
    categorie: 'deguisement', cout: 5, disponibilite: 'Commune',
    resume: 'Guêtres de pèlerin couvertes de sceaux de pureté, litanies, reliquaires, icônes ou tomes exposés ; +1 DR à la Discrétion et aux tests opposés de vérification d’identité en environnement adapté (p. 18). 5 solars, Commune (tableau p. 19).',
    source: 'Macharian p. 19'
  }),
  figer({
    id: 'deguisement-guerrier-omyri', nom: 'Déguisement de guerrier omyri (monde mort)', nomEn: 'Omyri Warrior (Death World)',
    categorie: 'deguisement', cout: 15, disponibilite: 'Très rare',
    resume: 'Vêtements pratiques en peau de faune locale résistante aux acides du monde feral d’Omyr ; +1 DR à la Discrétion et aux tests opposés de vérification d’identité en environnement adapté (p. 18-19). 15 solars, Rare du tableau = Très rare (tableau p. 19).',
    source: 'Macharian p. 19'
  }),
  // --- Holsters & Slings, tableau p. 22 ---
  figer({
    id: 'holster-biocode', nom: 'Holster biocodé', nomEn: 'Biocoded Holster',
    categorie: 'holster', cout: 500, disponibilite: 'Très rare',
    resume: 'Holster à scanner biométrique réservé à son propriétaire ; pour l’ouvrir de force : 5 blessures et 3 armure (p. 22). 500 solars, Rare du tableau = Très rare (tableau p. 22).',
    source: 'Macharian p. 22'
  }),
  figer({
    id: 'harnais-munitions-militarum', nom: 'Harnais à munitions militarum', nomEn: 'Militarum Ammo Harness',
    categorie: 'holster', cout: 50, disponibilite: 'Commune',
    resume: 'Chargeurs, obus et cartouches à portée de main : chaque 2 chargeurs portés ajoutent +1 encombrement, mais recharger depuis le harnais devient une action gratuite (p. 22). 50 solars, Commune (tableau p. 22).',
    source: 'Macharian p. 22'
  }),
  figer({
    id: 'harnais-munitions-lanceur', nom: 'Harnais à munitions de lanceur', nomEn: 'Militarum Munitions Harness',
    categorie: 'holster', cout: 65, disponibilite: 'Commune',
    resume: 'Munitions spécialisées de lanceurs et grenades : chaque 2 grenades ou missiles portés ajoutent +1 encombrement, mais recharger et préparer une grenade ou un missile deviennent des actions gratuites (p. 22). 65 solars, Commune (tableau p. 22).',
    source: 'Macharian p. 22'
  }),
  figer({
    id: 'holster-fulgurant', nom: 'Holster fulgurant', nomEn: 'Quickdraw Holster',
    categorie: 'holster', cout: null, disponibilite: 'Très rare',
    resume: 'Dégainage accéléré (ressorts ou plaques électromagnétiques) : coût = moitié du prix de l’arme à distance à une main choisie (tableau « ½ Weapon Cost », caractère ½ mal extrait dans le raw) ; l’arme bénéficie du talent de dégainage rapide (p. 115 du livre de base), ou l’attaque compte comme une attaque surprise si le personnage a déjà le talent (p. 199) (p. 22). Rare du tableau = Très rare.',
    source: 'Macharian p. 22'
  }),
  figer({
    id: 'harnais-combat-vehicule', nom: 'Harnais de combat de véhicule', nomEn: 'Vehicle Combat Harness',
    categorie: 'holster', cout: 100, disponibilite: 'Rare',
    resume: 'Sangles maintenant équipage et passagers à leur siège : dégâts d’un crash de véhicule divisés par deux (arrondi supérieur) ; dans un véhicule ouvert, ignore les tests de Réflexes pour rester à bord d’un véhicule hors de contrôle (p. 22). 100 solars, Scarce du tableau = Rare (tableau p. 22).',
    source: 'Macharian p. 22'
  }),
  // --- Combinaisons spatiales, tableau p. 23 (variantes d'une combinaison spatiale standard, p. 145 du livre de base) ---
  figer({
    id: 'combinaison-aegis-umbral', nom: 'Combinaison spatiale « Aegis Umbral » de couverture', nomEn: "'Aegis Umbral' Covert Pattern",
    categorie: 'combinaison-vide', cout: 4000, disponibilite: 'Très rare',
    resume: 'Combinaison profilée conçue pour dissimuler le porteur aux capteurs augurs : confère les effets du synskin (p. 145 du livre de base : masque la signature thermique, +1 DR aux tests de Discrétion (Furtivité) si portée seule) ; encombrement 3 portée mais armure 1 seulement, bouteille d’air et casque encore requis (p. 23). 4 000 solars, Rare du tableau = Très rare (tableau p. 23).',
    source: 'Macharian p. 23'
  }),
  figer({
    id: 'combinaison-harjian', nom: 'Combinaison spatiale Harjian', nomEn: 'Harjian Pattern',
    categorie: 'combinaison-vide', cout: 2500, disponibilite: 'Très rare',
    resume: 'Rigidité accrue, rembourrage et micro-propulseurs renforcés pour les géantes gazeuses : +1 armure et vitesse rapide en gravité faible ou nulle (p. 23). 2 500 solars, Rare du tableau = Très rare (tableau p. 23).',
    source: 'Macharian p. 23'
  }),
  figer({
    id: 'combinaison-yix-ignorance', nom: 'Combinaison spatiale Yix « Ignorance »', nomEn: "Yix 'Ignorance' Pattern",
    categorie: 'combinaison-vide', cout: 3500, disponibilite: 'Très rare',
    resume: 'Auspex intégré détectant les anomalies du Warp, avec réaction réversible de la visière (type masque de soudeur) : Avantage au premier test de résistance à la Corruption d’une scène, puis désavantage aux tests de vision jusqu’à retrait ou annulation par test de Tech (Sécurité) Intermédiaire (+0) (p. 23). 3 500 solars, Rare du tableau = Très rare (tableau p. 23).',
    source: 'Macharian p. 23'
  }),
  // --- Serviteurs mécaniques, tableau p. 29 (fiches p. 29-33) ---
  figer({
    id: 'unite-breche', nom: 'Unité brèche', nomEn: 'Breacher Unit',
    categorie: 'serviteur-mecanique', cout: 8000, disponibilite: 'Très rare',
    profilVehicule: figer({ armureAvant: 8, armureCote: 5, vitesse: 'normale', taille: 'moyenne' }),
    resume: 'Châssis hauler blindé avec outil de brèche (scie circulaire motorisée ou impulsions sonores) fonctionnant comme un lascutter (p. 47) ; chenilles : ignore les pénalités de terrain difficile (p. 29). 8 000 solars, Rare du tableau = Très rare.',
    source: 'Macharian p. 29'
  }),
  figer({
    id: 'unite-cat', nom: 'Unité C.A.T.', nomEn: 'C.A.T. Unit',
    categorie: 'serviteur-mecanique', cout: 5000, disponibilite: 'Très rare',
    profilVehicule: figer({ armureAvant: 2, armureCote: 2, vitesse: 'lente', taille: 'petite' }),
    resume: 'Petit engin chenillé de 60-90 cm, sonde d’éclairage d’inconnu, difficile à détecter ; chenilles : ignore les pénalités de terrain difficile ; pict-enregistreur intégré (p. 150 du livre de base), auspex ou photo-viseurs en versions avancées (p. 29). 5 000 solars, Rare du tableau = Très rare.',
    source: 'Macharian p. 29'
  }),
  figer({
    id: 'vehicule-demolition-cyclops', nom: 'Véhicule de démolition Cyclops', nomEn: 'Cyclops Demolition Vehicle',
    categorie: 'serviteur-mecanique', cout: 3000, disponibilite: 'Très rare',
    profilVehicule: figer({ armureAvant: 5, armureCote: 4, vitesse: 'normale', taille: 'moyenne' }),
    resume: 'Petit tank télécommandé portant une charge explosive : chenilles ignorent le terrain difficile ; détonation = 30 dégâts à tout ce qui est dans sa zone ; s’il subit des dégâts externes, 1d100 ≤ 10 = détonation prématurée (p. 30). 3 000 solars, Rare du tableau = Très rare.',
    source: 'Macharian p. 30'
  }),
  figer({
    id: 'crane-interrogateur', nom: 'Crâne interrogateur de données', nomEn: 'Data Interrogator',
    categorie: 'serviteur-mecanique', cout: 4000, disponibilite: 'Très rare',
    resume: 'Crâne de magos bourré de méchadendrites pour forcer les serrures cogitatrices : programmation par test de Tech (Sécurité) Difficile (-10) ; verrouillé sur la machine visée, il exécute sa directive en 3+1d10 minutes (accélération : raccorder un auspex ou une tablette, dépenser une Action, test de Tech (Sécurité) Accessible (+20), -1 min par DR) (p. 31). 4 000 solars, Rare du tableau = Très rare.',
    source: 'Macharian p. 31'
  }),
  figer({
    id: 'crane-gheist', nom: 'Crâne gheist', nomEn: 'Gheist Skull',
    categorie: 'serviteur-mecanique', cout: 3000, disponibilite: 'Exotique',
    resume: 'Crâne d’un membre d’équipe défunt transformé en explosif téléguidé : sur Action d’un allié préprogrammé, il vole vers une cible désignée à longue portée et détonne à portée immédiate avec les stats d’une grenade krak, dégâts portés à 15 (p. 136 du livre de base) (p. 32). 3 000 solars, Exotique.',
    source: 'Macharian p. 32'
  }),
  figer({
    id: 'robot-manutention', nom: 'Robot de manutention', nomEn: 'Haulage Robot',
    categorie: 'serviteur-mecanique', cout: 5000, disponibilite: 'Très rare',
    profilVehicule: figer({ armureAvant: 5, armureCote: 4, vitesse: 'normale', taille: 'moyenne' }),
    resume: 'Chenillé de 2 m environ : ignore le terrain difficile et offre un couvert léger à portée immédiate ; porte 10 encombrement d’objets ou un corps inerte, ou un bras hydraulique (outils lourds, désamorçage) ; télécommande à portée moyenne, Action pour déplacer le robot ou son bras (p. 30). 5 000 solars, Rare du tableau = Très rare.',
    source: 'Macharian p. 30'
  }),
  figer({
    id: 'crane-messager', nom: 'Crâne messager', nomEn: 'Messenger Skull',
    categorie: 'serviteur-mecanique', cout: 4000, disponibilite: 'Très rare',
    resume: 'Servo-crâne avec enregistreur audio/vidéo et vox : vole à vitesse rapide au-dessus du terrain et cherche son destinataire dans une sphère limitée (niveau de ruche, vaisseau) ; déchiffrage d’un message non chiffré : test de Tech (Sécurité) Intermédiaire (+0) et 1 h de travail (plus si chiffré) (p. 32). 4 000 solars, Rare du tableau = Très rare.',
    source: 'Macharian p. 32'
  }),
  figer({
    id: 'crane-augure-mouvement', nom: 'Crâne augure de mouvement', nomEn: 'Motion-augur Skull',
    categorie: 'serviteur-mecanique', cout: 3000, disponibilite: 'Très rare',
    resume: 'Servo-crâne avec augure à déclenchement (p. 42) et haut-parleur (p. 148 du livre de base) : peut patrouiller jusqu’à 4 zones adjacentes (changement de zone tous les 3 rounds) ; programmation fine par test de Tech (Sécurité) Difficile (-10) (p. 32). 3 000 solars, Rare du tableau = Très rare.',
    source: 'Macharian p. 32'
  }),
  figer({
    id: 'nuncio-aquila', nom: 'Nuncio-Aquila', nomEn: 'Nuncio Aquila',
    categorie: 'serviteur-mecanique', cout: 3000, disponibilite: 'Très rare',
    profilVehicule: figer({ armureAvant: 2, armureCote: 2, vitesse: 'normale', taille: 'petite' }),
    resume: 'Drone lévitant à l’aquila de cuivre, souvent employé par les Arbites : ignore le terrain difficile et suit automatiquement le détenteur de sa télécommande vox ; équipé d’un haut-parleur amplificateur (p. 148 du livre de base) et donne +2 DR à son contrôleur en Présence (Intimidation) contre foules et citoyens (p. 30-31). 3 000 solars, Rare du tableau = Très rare.',
    source: 'Macharian p. 30'
  }),
  figer({
    id: 'servo-demineur', nom: 'Servo-démineur', nomEn: 'Servo-deminer',
    categorie: 'serviteur-mecanique', cout: 5000, disponibilite: 'Très rare',
    resume: 'Stat-block de servo-crâne modifié (p. 323 du livre de base) : armure 3, 5 blessures, 3 blessures critiques, Tech (Ingénierie) 50 ; auspex des métaux enterrés : Action pour détecter les explosifs, test de Tech (Ingénierie) Intermédiaire (+0) pour les pièges énergétiques ; peut se jeter dans une zone dangereuse pour la neutraliser, détruit (p. 33). 5 000 solars, Rare = Très rare.',
    source: 'Macharian p. 33'
  }),
  figer({
    id: 'crane-tome', nom: 'Crâne tome', nomEn: 'Tome Skull',
    categorie: 'serviteur-mecanique', cout: 3500, disponibilite: 'Très rare',
    resume: 'Pupitre volant portant un livre (p. 15) et donnant accès à son contenu aux auditeurs, parfois lu à voix haute ; recherche d’info : test de Logique (Investigation) ou Érudition (Académique) Accessible (+20) ; ne comprend que le bas et le haut gothique par défaut (p. 33). 3 500 solars, Rare du tableau = Très rare.',
    source: 'Macharian p. 33'
  }),
  figer({
    id: 'crane-augure-toxicum', nom: 'Crâne augure toxicum', nomEn: 'Toxicum-augur Skull',
    categorie: 'serviteur-mecanique', cout: 3500, disponibilite: 'Très rare',
    resume: 'Servo-crâne équipé d’un augure de salut (p. 41) détectant fumées toxiques, gaz, radiations, fuites de pression et autres dangers d’une zone ; peut avancer dans les zones adjacentes pour prévenir l’opérateur ; interprétation par test de Tech (Ingénierie) Accessible (+20) (p. 33). 3 500 solars, Rare du tableau = Très rare.',
    source: 'Macharian p. 33'
  }),
  // --- Medicae : appareils et cuves, tableau p. 34 (fiches p. 34-37) ---
  figer({
    id: 'injecteur-auto-coagulant', nom: 'Injecteur auto-coagulant', nomEn: 'Auto-coagulant Injector',
    categorie: 'medicae', cout: 75, disponibilite: 'Commune',
    resume: 'Dose unique à usage facile : test de Médicae Facile (+40) pour retirer tout état Hémorragique chez le receveur ; l’état revient dans les 3 h sans soins appropriés (p. 34). 75 solars, Commune (tableau p. 34).',
    source: 'Macharian p. 34'
  }),
  figer({
    id: 'sac-mortuaire', nom: 'Sac mortuaire', nomEn: 'Body Bag',
    categorie: 'medicae', cout: 10, disponibilite: 'Commune',
    resume: 'Sac synthétique étanche à l’air et à l’eau isolant le cadavre (et ses maladies/toxines) et freinant la décomposition accélérée pour le transport vers une installation de traitement (p. 34). 10 solars, Commune (tableau p. 34).',
    source: 'Macharian p. 34'
  }),
  figer({
    id: 'diagnostor-de-combat', nom: 'Diagnostor de combat', nomEn: 'Combat Diagnostor',
    categorie: 'medicae', cout: 2200, disponibilite: 'Exotique',
    resume: 'Comme un diagnostor (p. 146 du livre de base) mais au poignet, mains libres ; offre 2 armure au bras et s’intègre à l’armure de ce bras (armure du bras portée à 2, sans cumul) ; détruit si cette armure tombe à 0 (p. 35). 2 200 solars, Exotique (tableau p. 34).',
    source: 'Macharian p. 35'
  }),
  figer({
    id: 'cuve-suspension-biochimique', nom: 'Cuve de suspension biochimique', nomEn: 'Suspension Vat (Biochemical)',
    categorie: 'medicae', cout: 10000, disponibilite: 'Exotique',
    resume: 'Stase amniotique biochimique comptant comme soins de qualité excellente (p. 157 du livre de base) : traite blessures, blessures critiques et séquelles en quelques jours ; peut aussi conserver un corps plusieurs années avec surveillance quotidienne (p. 37). 10 000 solars, Exotique (tableau p. 34).',
    source: 'Macharian p. 37'
  }),
  figer({
    id: 'cuve-suspension-cryogenique', nom: 'Cuve de suspension cryogénique', nomEn: 'Suspension Vat (Cryogenic)',
    categorie: 'medicae', cout: 8000, disponibilite: 'Exotique',
    resume: 'Suspension cryogénique comptant comme soins de qualité excellente (p. 157 du livre de base) : traite blessures, blessures critiques et séquelles, mais le traitement prend plusieurs mois selon la gravité ; plus facile à trouver qu’une cuve biochimique ; conservation possible plusieurs années avec surveillance quotidienne (p. 37). 8 000 solars, Exotique (tableau p. 34).',
    source: 'Macharian p. 37'
  }),
  // --- Medicae Packs, tableau p. 35 (fiches p. 35-36), encombrement 1 ---
  figer({
    id: 'medipack-officio-medicae', nom: 'Medipack Officio Medicae', nomEn: 'Officio Medicae Medipack',
    categorie: 'medicae', cout: 600, disponibilite: 'Rare', encombrement: 1,
    resume: 'Medipack civil standard : +1 DR à tous les tests de Médicae ; contient 1 injecteur (p. 151 du livre de base), 1 dose de De-tox (p. 36) et 1 d’Hyper-coagulant (p. 36) (p. 35). 600 solars, Scarce du tableau = Rare, enc 1 (tableau p. 35).',
    source: 'Macharian p. 35'
  }),
  figer({
    id: 'medipack-militarum', nom: 'Medipack Militarum standard', nomEn: 'Militarum Issue Medipack',
    categorie: 'medicae', cout: 750, disponibilite: 'Très rare', encombrement: 1,
    resume: 'Medipack militaire avec articles bénis : +2 DR à tous les tests de Médicae ; contient spray inhibiteur de microfaune (p. 40), 1 injecteur, 1 Adrenaline (p. 36), 1 De-tox, 1 Hyper-coagulant et 1 Stimm (p. 37) (p. 35). 750 solars, Rare du tableau = Très rare, enc 1 (tableau p. 35).',
    source: 'Macharian p. 35'
  }),
  figer({
    id: 'medipack-hospitaller', nom: 'Medipack Hospitaller', nomEn: 'Hospitaller Medipack',
    categorie: 'medicae', cout: 1000, disponibilite: 'Exotique', encombrement: 1,
    resume: 'Medipack des Sœurs Hospitaller : +2 DR à tous les tests de Médicae et le soigné gagne +1 DR à tous ses tests d’Endurance pendant 1 h ; contient 1 injecteur, 2 Adrenaline, 1 De-tox, 1 Hyper-coagulant et 2 Stimm (p. 36). 1 000 solars, Exotique, enc 1 (tableau p. 35).',
    source: 'Macharian p. 36'
  }),
  // --- Medicae Drugs, tableau p. 36 (fiches p. 36-37), prix à la dose, encombrement 0 ---
  figer({
    id: 'shot-adrenaline', nom: 'Shot d’adrénaline', nomEn: 'Adrenaline Shot',
    categorie: 'medicae', cout: 10, disponibilite: 'Commune', encombrement: 0,
    resume: 'Administration par injecteur ou inhalateur (test de Médicae (Humain) Facile (+40), p. 36) : soigne immédiatement l’état Sonné et ignore l’état Exténué pendant 1 h (p. 36). 10 solars la dose, Commune, enc 0 (tableau p. 36).',
    source: 'Macharian p. 36'
  }),
  figer({
    id: 'de-tox', nom: 'De-tox', nomEn: 'De-tox',
    categorie: 'medicae', cout: 30, disponibilite: 'Commune', encombrement: 0,
    resume: 'Purge les drogues, toxines et poisons : soigne immédiatement l’état Empoisonné et les effets récents d’autres drogues ; test d’Endurance Intermédiaire (+0) ou Sonné 1d10 minutes (p. 36). 30 solars la dose, Commune, enc 0 (tableau p. 36).',
    source: 'Macharian p. 36'
  }),
  figer({
    id: 'hyper-coagulant', nom: 'Hyper-coagulant', nomEn: 'Hyper-coagulant',
    categorie: 'medicae', cout: 20, disponibilite: 'Commune', encombrement: 0,
    resume: 'Épaississants injectés près de la blessure : soigne immédiatement l’état Hémorragique ; l’état revient dans les 3 h sans soins appropriés (p. 36). 20 solars la dose, Commune, enc 0 (tableau p. 36).',
    source: 'Macharian p. 36'
  }),
  figer({
    id: 'meta-regulant', nom: 'Méta-régulant', nomEn: 'Meta-regulant',
    categorie: 'medicae', cout: 30, disponibilite: 'Rare', encombrement: 0,
    resume: 'Régule le métabolisme du patient : +2 DR aux tests de Médicae faits sur lui pendant 1 h, mais -2 DR à ses tests d’Endurance sur la même durée (p. 37). 30 solars la dose, Scarce du tableau = Rare, enc 0 (tableau p. 36).',
    source: 'Macharian p. 37'
  }),
  figer({
    id: 'stimm', nom: 'Stimm', nomEn: 'Stimm',
    categorie: 'medicae', cout: 40, disponibilite: 'Commune', encombrement: 0,
    resume: 'Masque la douleur en plein combat : ignore les effets des blessures critiques et des blessures pendant 1d10 rounds + bonus d’Endurance (p. 37). 40 solars la dose, Commune, enc 0 (tableau p. 36).',
    source: 'Macharian p. 37'
  }),
  // --- Divers / Miscellanea, tableau p. 38 (fiches p. 38-43) ---
  figer({
    id: 'formulaires-administratum', nom: 'Formulaires de l’Adeptus Administratum', nomEn: 'Adeptus Administratum Forms',
    categorie: 'divers', cout: 10, disponibilite: 'Commune', encombrement: 1,
    resume: 'Collection standard de formulaires pré-remplis (licences, réquisitions, demandes de données) pour gagner du temps avec les adeptes ou servir d’accessoire (p. 38). 10 solars, Commune, enc 1 (tableau p. 38).',
    source: 'Macharian p. 38'
  }),
  figer({
    id: 'kit-sceau-notaire', nom: 'Kit à sceau et notaire de l’Administratum', nomEn: 'Adeptus Administratum Seal and Notary Kit',
    categorie: 'divers', cout: 50, disponibilite: 'Très rare', encombrement: 1,
    resume: 'Kit standard pour sceller et authentifier les paperasses de l’Adeptus Administratum ; les versions de hauts gradés portent leurs codes et sceaux personnels (p. 38). 50 solars, Rare du tableau = Très rare, enc 1 (tableau p. 38).',
    source: 'Macharian p. 38'
  }),
  figer({
    id: 'sigil-administratum', nom: 'Sigil de fonction de l’Administratum', nomEn: 'Adeptus Administratum Sigil of Office',
    categorie: 'divers', cout: 250, disponibilite: 'Rare', encombrement: 0,
    resume: 'Insigne de rang de l’Adeptus Administratum, souvent avec codes et autorisations traçables : +1 DR aux tests de Sociabilité avec les personnages impressionnables (p. 38). 250 solars, Scarce du tableau = Rare, enc 0 (tableau p. 38).',
    source: 'Macharian p. 38'
  }),
  figer({
    id: 'archaeo-auspex', nom: 'Archaeo-auspex', nomEn: 'Archaeo-auspex',
    categorie: 'divers', cout: 2500, disponibilite: 'Très rare', encombrement: 1,
    resume: 'Auspex spécialisé dans les radiations archaïques et traces d’émissions pouvant indiquer de l’archéotech (au lieu de détecter mouvement et formes de vie) : en Action, révèle émissions d’énergie et radiations ; le MJ peut demander un test de Tech (Ingénierie) selon distance et force de la source (p. 38-39). 2 500 solars, Rare du tableau = Très rare, enc 1 (tableau p. 38).',
    source: 'Macharian p. 39'
  }),
  figer({
    id: 'kit-toilette-infanterie', nom: 'Kit de toilette d’infanterie', nomEn: "Infantryman's Grooming Kit",
    categorie: 'divers', cout: 10, disponibilite: 'Commune', encombrement: 0,
    resume: 'Brosse sèche, rasoirs, blaireau, brosse à dents, poudre dentifrice et savon blanc de l’Astra Militarum : +1 DR aux tests de Présence ou de Rapport face à quelqu’un de sensible à la présentation (p. 39). 10 solars, Commune, enc 0 (tableau p. 38).',
    source: 'Macharian p. 39'
  }),
  figer({
    id: 'balise-de-localisation', nom: 'Balise de localisation', nomEn: 'Locator Beacon',
    categorie: 'divers', cout: 2500, disponibilite: 'Très rare', encombrement: 2,
    resume: 'Émet un signal jusqu’à longue portée (extrême et au-delà si qualité maître artisan), alimentée pour des décennies : repère des lieux, transmet la position de perdus, marque des largages ou cibles ; test de Tech (Sécurité) Intermédiaire (+0) pour régler portée ou fréquence (p. 39). 2 500 solars, Rare du tableau = Très rare, enc 2 (tableau p. 38).',
    source: 'Macharian p. 39'
  }),
  figer({
    id: 'spray-inhibiteur-microfaune', nom: 'Spray inhibiteur de microfaune', nomEn: 'Microfauna Inhibitor Spray',
    categorie: 'divers', cout: 10, disponibilite: 'Commune', encombrement: 0,
    resume: 'Répulsif chimique contre la faune insectoïde : 5 applications topiques de 2 h chacune ; Avantage contre les dangers environnementaux liés aux infestations de microfaune, mais désavantage aux tests de Perception (odorat et goût) pendant la même durée (p. 40). 10 solars, Commune, enc 0 (tableau p. 38).',
    source: 'Macharian p. 40'
  }),
  figer({
    id: 'ruban-adhesif-munitorum', nom: 'Ruban adhésif Munitorum grade 5', nomEn: 'Munitorum Grade-5 Adhesion Tape',
    categorie: 'divers', cout: 10, disponibilite: 'Rare', encombrement: 0,
    resume: 'Ruban plastifié toile ~50 m : colmate, répare, fixe (y compris bandages de fortune) ; rompre = 2 dégâts ou test d’Athlétisme (Force) Difficile (-10) ; ne tient pas un objet d’encombrement 3 ou plus (p. 40). 10 solars, Scarce du tableau = Rare, enc 0 (tableau p. 38).',
    source: 'Macharian p. 40'
  }),
  figer({
    id: 'cogitateur-personnel', nom: 'Cogitateur personnel', nomEn: 'Personal Cogitator',
    categorie: 'divers', cout: 10000, disponibilite: 'Très rare', encombrement: 4,
    resume: 'Cogitateur portable mais lourd et lent au démarrage : calculs (5 DR sur un test de Tech Intermédiaire étendu, 1 test toutes les 5 min, difficulté supérieure pour les tâches complexes) et liaison courte portée avec auspex ou augure de topographie (p. 40). 10 000 solars, Rare du tableau = Très rare, enc 4 (tableau p. 38).',
    source: 'Macharian p. 40'
  }),
  figer({
    id: 'augure-de-salut', nom: 'Augure de salut', nomEn: 'Salvation Augur',
    categorie: 'divers', cout: 50, disponibilite: 'Rare', encombrement: 0,
    resume: 'Petit auspex au poignet, au nez ou sur les vêtements alertant sur un ou plusieurs dangers toxiques ou radiologiques (alarme sonore, couleur, vibration ou chaleur) sans test ; test de Tech Accessible (+20) avec un auspex (ou appareil similaire) raccordé pour connaître la nature exacte et la concentration du danger (p. 41). 50 solars, Scarce du tableau = Rare, enc 0 (tableau p. 38).',
    source: 'Macharian p. 41'
  }),
  figer({
    id: 'augure-de-topographie', nom: 'Augure de topographie', nomEn: 'Survey Augur',
    categorie: 'divers', cout: 1500, disponibilite: 'Très rare', encombrement: 1,
    resume: 'Scanner géophysique de prospection minière mesurant les densités de matériaux : test de Tech (Ingénierie ou Sécurité) Intermédiaire (+0) pour un scan détaillé sur portée moyenne, donnant Avantage aux attaques faites avec cette info contre la zone adjacente visée (ex. tirer à travers un mur, p. 41). 1 500 solars, Rare du tableau = Très rare, enc 1 (tableau p. 38).',
    source: 'Macharian p. 41'
  }),
  figer({
    id: 'table-hololithe-tactique', nom: 'Table hololithe tactique', nomEn: 'Tactical Hololith Table',
    categorie: 'divers', cout: 7500, disponibilite: 'Exotique', encombrement: 2,
    resume: 'Table tactique mobile à affichage 3D anti-gravité de la zone choisie ; pour planifier l’attaque ou la défense d’une zone, Avantage aux tests « connaître son champ de bataille » pour gagner la Supériorité avant la rencontre (p. 196 du livre de base) (p. 42). 7 500 solars, Exotique, enc 2 (tableau p. 38).',
    source: 'Macharian p. 42'
  }),
  figer({
    id: 'augure-a-declenchement', nom: 'Augure à déclenchement', nomEn: 'Trip-augur',
    categorie: 'divers', cout: 150, disponibilite: 'Très rare', encombrement: 0,
    resume: 'Disque paume à coller ou magnétiser sur une surface : détecte le mouvement et la présence des créatures dans la zone et envoie une rafale codée sur le canal vox choisi, assez fin pour dénombrer approximativement (p. 42). 150 solars, Rare du tableau = Très rare, enc 0 (tableau p. 38).',
    source: 'Macharian p. 42'
  }),
  figer({
    id: 'matrice-veriscant', nom: 'Matrice multilunettes Veriscant', nomEn: 'Veriscant Multi-lens Array',
    categorie: 'divers', cout: 5000, disponibilite: 'Très rare', encombrement: 1,
    resume: 'Lunettes d’enquêteur filtrant un large spectre de lumière et radiations : +1 DR aux tests de Perception (Vue), Intuition (Alentours) et Logique (Investigation), et ignore les pénalités des zones sombres ou mal éclairées quand portée (p. 42-43). 5 000 solars, Rare du tableau = Très rare, enc 1 (tableau p. 38).',
    source: 'Macharian p. 42'
  }),
  figer({
    id: 'kit-reparation-breche-vide', nom: 'Kit de réparation de brèche du vide', nomEn: 'Void Breach Kit',
    categorie: 'divers', cout: 250, disponibilite: 'Commune', encombrement: 1,
    resume: 'Composés à prise rapide pour colmater une brèche de coque jusqu’à taille humaine ; réparation temporaire (quelques jours, quelques heures en environnement dangereux) ; test de Dextérité Intermédiaire (+0), difficulté aggravée selon les circonstances (p. 43). 250 solars, Commune, enc 1 (tableau p. 38).',
    source: 'Macharian p. 43'
  }),
  figer({
    id: 'kit-entretien-armes', nom: 'Kit d’entretien d’armes', nomEn: 'Weapon Maintenance Kit',
    categorie: 'divers', cout: 50, disponibilite: 'Commune', encombrement: 1,
    resume: 'Nettoyants, huiles et cires bénis, chiffons, outils consacrés (et pics diamantins pour armes à chaîne, agents chimiques pour lance-flammes) : entre les missions, test de Tech (Ingénierie) Accessible (+20) par arme ; réussite = l’arme ignore la première maladresse subie ensuite (p. 43). 50 solars, Commune, enc 1 (tableau p. 38).',
    source: 'Macharian p. 43'
  }),
  figer({
    id: 'relais-capture-vid', nom: 'Relais de capture vid', nomEn: 'Vid Capture Relay',
    categorie: 'divers', cout: null, disponibilite: null, encombrement: null,
    noteCoquille: 'Coquille MRG p. 38/43 : absent du tableau Miscellanea ; coût, disponibilité et encombrement non imprimés (laissés vides).',
    resume: 'Petit appareil d’enregistrement portable : stocke 1 h de vidéo ou émet un flux en direct vers un récepteur relié (cogitateur, tablette) ; utilisé en reconnaissance, interrogatoires et propagande (p. 43). Coquille MRG p. 38/43 : absent du tableau Miscellanea ; coût, disponibilité et encombrement non imprimés (laissés vides).',
    source: 'Macharian p. 43'
  })
]);
