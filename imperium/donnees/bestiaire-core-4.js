/**
 * Imperium Maledictum : bestiaire du Core Book, tranche 4 (p. 347-354) — 11 statblocks :
 * menaces xenos (p. 348-349 : Aeldari Ranger, Drukhari Kabalite Warrior, Purestrain
 * Genestealer, Kroot Mercenary) et démons du Chaos (p. 351-354 : Nurgling, Bloodletter,
 * Plaguebearer, Daemonette, Pink Horror, Blue Horror, Brimstone Horror).
 * Module de données pur : 0 import, aucun accès au DOM.
 *
 * Chaque valeur de jeu est relevée telle qu'imprimée (page PDF = page imprimée, citée dans
 * `source`) : caractéristiques CC CT F E Ag Int Per FM Soc (WS BS Str Tgh Ag Int Per Wil Fel),
 * armure, blessures, blessures critiques, initiative, vitesse, résolution, compétences,
 * attaques et pouvoirs psychiques démoniaques. Aucune valeur inventée, aucun texte du livre
 * recopié : `traitsTexte`/`notes`/`resume` sont des paraphrases courtes en français.
 * Yards = mètres, même valeur.
 *
 * Schéma d'un profil (champs facultatifs absents = lus comme vides), identique à la tranche 1 :
 * `{ id, nom, nomEn, dossier, kind: 'PNJ', role, camp: 'ennemi', taille, vitesse,
 *    carac, competences, armure, armes, armesProfil?, resolution,
 *    blessuresMaxFixe?, critiquesMaxFixe?, initiativeFixe?, psyker?, demon?, armureDes?, traitsTexte, notes, source }`.
 * - `role` : 'troupe' | 'elite' (Troop / Elite, p. 317).
 * - `taille` : 'moyenne' (Medium) ou 'petite' (Small, p. 201).
 * - `vitesse` : 'normale' | 'lente' (Slow) | 'rapide' (Fast), p. 202.
 * - Piège du Core Book (formule PJ p. 88) : si le statblock imprime des blessures ou une
 *   initiative différentes de la formule, le champ `...Fixe` reprend la valeur imprimée
 *   (ex. Genesteler p. 349 : initiative 10 imprimée au lieu de 9 ; Kroot p. 349 : 11 blessures
 *   imprimées au lieu de 13 ; Démonette p. 352 : initiative 16 imprimée au lieu de 12, le +4
 *   du trait Vivacité argentée étant déjà inclus ; Horreur bleue p. 354 : 12 blessures
 *   imprimées au lieu de 11).
 * - Armure des démons : le livre imprime une armure en dés (« 2 + 1d5 », p. 351) ; le schéma
 *   ne stockant qu'un nombre, seule la partie fixe imprimée est portée dans `armure` (0 quand
 *   l'armure n'est que « 1d5 ») et le jet de dé est décrit dans `traitsTexte` (trait Démon
 *   mineur) et rappelé dans `notes`.
 * - `armes` : ids d'armes du catalogue ARMES_BESTIAIRE_CORE_4 ci-dessous (armes xenos et
 *   démoniaques absentes de l'armurerie de base ARMES_CORE).
 * - `armesProfil` : attaques imprimées du statblock `{ id, competence, valeur, degatsBase,
 *   ajouteBF, portee, traits?, warpRating? }` ; pour la mêlée, `degatsBase` est la partie hors
 *   bonus de F (le livre imprime « X + différence de DR » avec le bonus de F inclus, p. 316).
 * - `psyker` (Horreurs de Tzeentch) : `{ assermente: false, seuilWarpBonus: null, pouvoirs: ['chatiment'] }`
 *   — le livre imprime « Psyker : connaît Châtiment ; en tant que démon, pas de Seuil Warp » (p. 353-354) ;
 *   l'attaque Châtiment du statblock (dégâts imprimés propres à chaque Horreur) est dans `armesProfil`.
 * `demon: true` : ligne de type « Daemon » du statblock (pas de Seuil Warp, Core p. 353-354 ; IPG p. 77-93).
 * `armureDes` : dé du trait Démon mineur (« roll 1d5 + N to determine its Armour »), lancé à chaque attaque qui
 * touche et ajouté à la partie fixe `armure` (Core p. 351-354).
 */
const t = (id, valeur) => (valeur === undefined ? { id } : { id, valeur });
const figer = o => {
  if (o && typeof o === 'object' && !Object.isFrozen(o)) {
    for (const v of Object.values(o)) figer(v);
    Object.freeze(o);
  }
  return o;
};

const LIVRE = 'Livre de base';
const src = p => `${LIVRE} p. ${p}`;

/**
 * Armes propres aux statblocks de p. 348-354, absentes de l'armurerie de base (ARMES_CORE) :
 * armes xenos (fusil long aeldari, pistolet shuriken, fusil splinter, couteau kabalite, fusil
 * kroot et ses lames, griffes du genesteler) et armes démoniaques (griffes maladives du nurgling,
 * lame des enfers, épée de peste, griffes perforantes de la démonette, flammes coruscantes et
 * griffes démoniaques des horreurs).
 * Schéma d'arme de profils.js : `{ id, nom, type, specialisation, degatsBase, ajouteBF,
 * portee, chargeur, traits, source }` (+ `nomEn`, `resume` en paraphrase courte).
 * `chargeur` : non imprimé dans les statblocks -> null.
 */
export const ARMES_BESTIAIRE_CORE_4 = Object.freeze({
  'fusil-long-aeldari': figer({ id: 'fusil-long-aeldari', nom: 'Fusil long aeldari', nomEn: 'Ranger Long Rifle', type: 'tir', specialisation: 'Tir (Arme longue)', degatsBase: 9, ajouteBF: false, portee: 'extreme', chargeur: null, traits: [t('loud'), t('penetrating', 2), t('two-handed')], resume: 'Fusil de précision aeldari à deux mains : 9 + DR, portée extrême, bruyant, Pénétrant (2), Deux mains ; chargeur non imprimé (p. 348).', source: src(348) }),
  'pistolet-shuriken': figer({ id: 'pistolet-shuriken', nom: 'Pistolet shuriken', nomEn: 'Shuriken Pistol', type: 'tir', specialisation: 'Tir (Pistolet)', degatsBase: 6, ajouteBF: false, portee: 'moyenne', chargeur: null, traits: [t('close'), t('penetrating', 4)], resume: 'Pistolet à disques mono-moleculaires du ranger aeldari : 6 + DR, portée moyenne, Contact, Pénétrant (4) ; chargeur non imprimé (p. 348).', source: src(348) }),
  'fusil-splinter': figer({ id: 'fusil-splinter', nom: 'Fusil splinter', nomEn: 'Splinter Rifle', type: 'tir', specialisation: 'Tir (Arme longue)', degatsBase: 4, ajouteBF: false, portee: 'longue', chargeur: null, traits: [t('inflict', 'empoisonne'), t('penetrating', 3), t('two-handed')], resume: 'Fusil à éclats toxiques drukhari à deux mains : 4 + DR, portée longue, inflige l’état Empoisonné, Pénétrant (3) ; chargeur non imprimé (p. 348).', source: src(348) }),
  'couteau-kabalite': figer({ id: 'couteau-kabalite', nom: 'Couteau kabalite', nomEn: 'Knife', type: 'melee', specialisation: 'Mêlée (Une main)', degatsBase: 0, ajouteBF: true, portee: 'immediate', chargeur: null, traits: [t('penetrating', 1), t('subtle'), t('thrown', 'courte')], resume: 'Couteau de combat drukhari : 4 + DR pour F 40 (0 + bonus de F 4), Pénétrant (1), Discret, Lancer (courte) (p. 348).', source: src(348) }),
  'fusil-kroot': figer({ id: 'fusil-kroot', nom: 'Fusil kroot', nomEn: 'Kroot Rifle', type: 'tir', specialisation: 'Tir (Arme longue)', degatsBase: 7, ajouteBF: false, portee: 'longue', chargeur: null, traits: [t('heavy', 4), t('loud'), t('two-handed')], resume: 'Long fusil à projectiles solides du kroot, garni de lames : 7 + DR en tir, portée longue, Lourde (4), Bruyant, Deux mains ; chargeur non imprimé (p. 349).', source: src(349) }),
  'lames-de-fusil-kroot': figer({ id: 'lames-de-fusil-kroot', nom: 'Lames de fusil kroot', nomEn: 'Kroot Rifle (Blades)', type: 'melee', specialisation: 'Mêlée (Deux mains)', degatsBase: 2, ajouteBF: true, portee: 'immediate', chargeur: null, traits: [t('two-handed')], resume: 'Lames fixées sur le fusil kroot, maniées à deux mains : 6 + DR pour F 40 (2 + bonus de F 4), Deux mains (p. 349).', source: src(349) }),
  'griffes-et-ergots': figer({ id: 'griffes-et-ergots', nom: 'Griffes et ergots', nomEn: 'Claws and Talons', type: 'melee', specialisation: 'Mêlée (Mains nues)', degatsBase: 0, ajouteBF: true, portee: 'immediate', chargeur: null, traits: [t('penetrating', 2), t('rend', 2)], resume: 'Griffes et ergots du genesteler : 5 + DR pour F 50 (0 + bonus de F 5), Pénétrant (2), Déchirant (2) (p. 349).', source: src(349) }),
  'griffes-et-dents-maladives': figer({ id: 'griffes-et-dents-maladives', nom: 'Griffes et dents maladives', nomEn: 'Diseased Claws and Teeth', type: 'melee', specialisation: 'Mêlée (Mains nues)', degatsBase: 0, ajouteBF: true, portee: 'immediate', chargeur: null, traits: [t('inflict', 'empoisonne'), t('penetrating', 2)], resume: 'Griffes et crocs infectés du nurgling : 1 + DR pour F 10 (0 + bonus de F 1), inflige l’état Empoisonné, Pénétrant (2) (p. 351).', source: src(351) }),
  'lame-des-enfers': figer({ id: 'lame-des-enfers', nom: 'Lame des enfers', nomEn: 'Hellblade', type: 'melee', specialisation: 'Mêlée (Deux mains)', degatsBase: 4, ajouteBF: true, portee: 'immediate', chargeur: null, traits: [t('penetrating', 3)], resume: 'Lame noire du sanguinaire, imprégnée d’énergie du Warp, à deux mains : 10 + DR pour F 60 (4 + bonus de F 6), Pénétrant (3) (p. 351).', source: src(351) }),
  'epee-de-peste': figer({ id: 'epee-de-peste', nom: 'Épée de peste', nomEn: 'Plaguesword', type: 'melee', specialisation: 'Mêlée (Une main)', degatsBase: 3, ajouteBF: true, portee: 'immediate', chargeur: null, traits: [t('inflict', 'empoisonne')], resume: 'Lame rongée et couverte de bave toxique du portepeste : 8 + DR pour F 50 (3 + bonus de F 5), inflige l’état Empoisonné (p. 352).', source: src(352) }),
  'griffes-perforantes': figer({ id: 'griffes-perforantes', nom: 'Griffes perforantes', nomEn: 'Piercing Claws', type: 'melee', specialisation: 'Mêlée (Mains nues)', degatsBase: 1, ajouteBF: true, portee: 'immediate', chargeur: null, traits: [t('penetrating', 2)], resume: 'Griffes de la démonette : 4 + DR pour F 30 (1 + bonus de F 3), Pénétrant (2) (p. 352).', source: src(352) }),
  'flammes-coruscantes': figer({ id: 'flammes-coruscantes', nom: 'Flammes coruscantes', nomEn: 'Coruscating Flames', type: 'tir', specialisation: 'Tir (Lancer)', degatsBase: 6, ajouteBF: false, portee: 'moyenne', chargeur: null, traits: [t('inflict', 'enflamme')], resume: 'Gerbe d’énergie sorcière lancée par les horreurs de Tzeentch : 6 + DR, portée moyenne, inflige l’état Enflammé (p. 353-354).', source: src('353-354') }),
  'griffes-demoniaques': figer({ id: 'griffes-demoniaques', nom: 'Griffes démoniaques', nomEn: 'Daemonic Claws', type: 'melee', specialisation: 'Mêlée (Mains nues)', degatsBase: 0, ajouteBF: true, portee: 'immediate', chargeur: null, traits: [], resume: 'Griffes des horreurs de Tzeentch : dégâts imprimés propres à chaque statblock, tous égaux au bonus de F (0 + bonus de F, p. 353-354).', source: src('353-354') })
});

/**
 * Les 11 statblocks de p. 347-354, dans l’ordre du livre. Chaque profil passe
 * `validerProfil(normaliserProfil(p)) === []` (test unitaire associé).
 */
export const BESTIAIRE_CORE_4 = Object.freeze([
  {
    id: 'aeldari-ranger', nom: 'Ranger aeldari', nomEn: 'Aeldari Ranger', dossier: 'Livre de base / Xenos',
    kind: 'PNJ', role: 'elite', camp: 'ennemi', taille: 'moyenne', vitesse: 'rapide',
    // p. 348 : CC 30 CT 60 F 30 E 30 Ag 50 Int 40 Per 40 FM 50 Soc 20 ; armure 4, blessures 14, critiques 1, initiative 9, vitesse rapide, résolution 2
    carac: { CC: 30, CT: 60, F: 30, E: 30, Ag: 50, Int: 40, Per: 40, FM: 50, Soc: 20 },
    competences: { Athlétisme: 40, Vigilance: 50, 'Vigilance (Vue)': 60, 'Vigilance (Psyniscience)': 60, Endurance: 40, Intuition: 50, Mêlée: 40, Navigation: 50, 'Navigation (Surface)': 60, Tir: 60, 'Tir (Arme longue)': 80, Réflexes: 70, Discrétion: 70 }, // p. 348
    armure: 4, armes: ['fusil-long-aeldari', 'pistolet-shuriken'], resolution: 2,
    armesProfil: [
      { id: 'fusil-long-aeldari', competence: 'Tir (Arme longue)', valeur: 70, degatsBase: 9, ajouteBF: false, portee: 'extreme' }, // p. 348
      { id: 'pistolet-shuriken', competence: 'Tir (Pistolet)', valeur: 60, degatsBase: 6, ajouteBF: false, portee: 'moyenne' } // p. 348
    ],
    capacites: ['tireur-apres-viser'],
    traitsTexte: 'Cape caméléoline : avantage aux tests de Discrétion s’il ne s’est pas déplacé pendant son tour (p. 348). Sensibilité psychique : peut utiliser Psyniscience, mais subit un désavantage à tous les tests de résistance aux pouvoirs psychiques (p. 348). Tireur d’élite : +1 DR à son test d’attaque à distance quand il utilise l’action Viser (p. 348).',
    notes: 'Possessions : une armure de mailles aeldari (p. 348). Coquille du livre : le fusil long est imprimé avec Tir (Arme longue) 70 dans le bloc d’attaques alors que la compétence imprimée est 80 (p. 348).',
    source: src(348)
  },
  {
    id: 'drukhari-kabalite-warrior', nom: 'Guerrier kabalite drukhari', nomEn: 'Drukhari Kabalite Warrior', dossier: 'Livre de base / Xenos',
    kind: 'PNJ', role: 'elite', camp: 'ennemi', taille: 'moyenne', vitesse: 'rapide',
    // p. 348 : CC 55 CT 40 F 40 E 30 Ag 40 Int 30 Per 40 FM 40 Soc 20 ; armure 5, blessures 14, critiques 1, initiative 8, vitesse rapide, résolution 2
    carac: { CC: 55, CT: 40, F: 40, E: 30, Ag: 40, Int: 30, Per: 40, FM: 40, Soc: 20 },
    competences: { Athlétisme: 50, 'Endurance (Douleur)': 40, Intuition: 50, Mêlée: 60, 'Mêlée (Une main)': 75, Présence: 50, 'Présence (Interrogatoire)': 60, Tir: 60, Réflexes: 50, 'Rapport (Tromperie)': 30 }, // p. 348
    armure: 5, armes: ['fusil-splinter', 'couteau-kabalite'], resolution: 2,
    armesProfil: [
      { id: 'fusil-splinter', competence: 'Tir (Arme longue)', valeur: 50, degatsBase: 4, ajouteBF: false, portee: 'longue' }, // p. 348
      { id: 'couteau-kabalite', competence: 'Mêlée (Une main)', valeur: 50, degatsBase: 0, ajouteBF: true, portee: 'immediate' } // 4 + DR imprimés = 0 + bonus de F 4, p. 348
    ],
    traitsTexte: 'Maître d’armes : à chaque attaque de mêlée avec une arme tranchante, gagne le trait Pénétrant (+1) (p. 348). Puissance tirée de la douleur : quand il tue un individu, lancer 1d10, tous les drukhari présents gagnent l’effet tiré jusqu’à la fin de la rencontre (une fois par effet et par rencontre) : 1-2 endurcis à la souffrance (avantage aux tests d’Endurance), 3-4 impatients d’écorcher (+1 DR aux attaques de mêlée lors d’une charge), 5-6 fureur écorcheuse (+2 au trait Déchirant de leurs armes tranchantes de mêlée), 7-8 manteau d’agonie (+1 armure), 9-0 enhardis par le carnage (avantage aux tests de Discipline) (p. 348).',
    notes: 'Possessions : une armure kabalite, une collection de trophées de bataille horrifiques (p. 348). Coquille du livre : le fusil splinter et le couteau sont imprimés à 50 dans le bloc d’attaques alors que les compétences imprimées sont Tir 60 et Mêlée (Une main) 75 (p. 348).',
    source: src(348)
  },
  {
    id: 'genesteler-pur', nom: 'Genesteler pur', nomEn: 'Purestrain Genestealer', dossier: 'Livre de base / Xenos',
    kind: 'PNJ', role: 'elite', camp: 'ennemi', taille: 'moyenne', vitesse: 'rapide',
    // p. 349 : CC 60 CT 10 F 50 E 60 Ag 60 Int 10 Per 30 FM 30 Soc 10 ; armure 2, blessures 20, critiques 1, initiative 10 imprimée (formule Per 30 + Ag 60 -> 9 : initiativeFixe), vitesse rapide, résolution 2
    carac: { CC: 60, CT: 10, F: 50, E: 60, Ag: 60, Int: 10, Per: 30, FM: 30, Soc: 10 },
    competences: { Athlétisme: 60, Vigilance: 50, Intuition: 50, Mêlée: 70, Réflexes: 70 }, // p. 349
    armure: 2, armes: ['griffes-et-ergots'], resolution: 2,
    initiativeFixe: 10, // initiative 10 imprimée p. 349 (au lieu de 9 = bonus Per 3 + bonus Ag 6, p. 88)
    armesProfil: [
      { id: 'griffes-et-ergots', competence: 'Mêlée (Mains nues)', valeur: 70, degatsBase: 0, ajouteBF: true, portee: 'immediate' } // 5 + DR imprimés = 0 + bonus de F 5, p. 349
    ],
    traitsTexte: 'Esprit-ruche : +1 résolution quand il est connecté à l’esprit-ruche tyranide (p. 349).',
    notes: 'Possessions : aucune (p. 349). Nom imprimé « Purestrain Genestealer » (p. 349).',
    source: src(349)
  },
  {
    id: 'kroot-mercenaire', nom: 'Kroot mercenaire', nomEn: 'Kroot Mercenary', dossier: 'Livre de base / Xenos',
    kind: 'PNJ', role: 'elite', camp: 'ennemi', taille: 'moyenne', vitesse: 'normale',
    // p. 349 : CC 40 CT 40 F 40 E 30 Ag 40 Int 25 Per 40 FM 35 Soc 20 ; armure 1, blessures 11 imprimées (formule p. 88 : 4+2x3+3 = 13 -> blessuresMaxFixe), critiques 1, initiative 8, vitesse normale, résolution 2
    carac: { CC: 40, CT: 40, F: 40, E: 30, Ag: 40, Int: 25, Per: 40, FM: 35, Soc: 20 },
    competences: { Athlétisme: 50, Vigilance: 50, Endurance: 40, Intuition: 50, Linguistique: 40, Mêlée: 50, 'Navigation (Surface)': 40, Tir: 50, Discrétion: 50 }, // p. 349
    armure: 1, armes: ['fusil-kroot', 'lames-de-fusil-kroot'], resolution: 2,
    blessuresMaxFixe: 11, // 11 blessures imprimées p. 349 (au lieu de 13 = bonus F 4 + 2 x bonus E 3 + bonus FM 3, p. 88)
    armesProfil: [
      { id: 'fusil-kroot', competence: 'Tir (Arme longue)', valeur: 50, degatsBase: 7, ajouteBF: false, portee: 'longue' }, // p. 349
      { id: 'lames-de-fusil-kroot', competence: 'Mêlée (Deux mains)', valeur: 50, degatsBase: 2, ajouteBF: true, portee: 'immediate' } // 6 + DR imprimés = 2 + bonus de F 4, p. 349
    ],
    traitsTexte: 'Embuscade : peut tenter un test de Discrétion lors de son déplacement si sa zone offre un couvert (p. 349). Chasseur discret : +1 armure grâce au couvert (p. 349).',
    notes: 'Possessions : haillons de cuir léger, 20 solars (p. 349).',
    source: src(349)
  },
  {
    id: 'nurgling', nom: 'Nurgling', nomEn: 'Nurgling', dossier: 'Livre de base / Démons du Chaos',
    demon: true, // Core p. 351 : type « Small Daemon (Nurgle), Troop »
    armureDes: '1d5', // trait Démon mineur, Core p. 351 : « roll 1d5 to determine its Armour » ; partie fixe dans `armure`
    kind: 'PNJ', role: 'troupe', camp: 'ennemi', taille: 'petite', vitesse: 'normale',
    // p. 351 : CC 20 CT 10 F 10 E 20 Ag 20 Int 10 Per 20 FM 20 Soc 10 ; armure « 1d5 » (partie fixe 0), blessures 7, critiques 0, initiative 4, vitesse normale, résolution 1 ; taille Petite (Small)
    carac: { CC: 20, CT: 10, F: 10, E: 20, Ag: 20, Int: 10, Per: 20, FM: 20, Soc: 10 },
    competences: { Mêlée: 30 }, // p. 351
    armure: 0, armes: ['griffes-et-dents-maladives'], resolution: 1,
    armesProfil: [
      { id: 'griffes-et-dents-maladives', competence: 'Mêlée (Mains nues)', valeur: 30, degatsBase: 0, ajouteBF: true, portee: 'immediate' } // 1 + DR imprimés = 0 + bonus de F 1, p. 351
    ],
    traitsTexte: 'Résilience dégoûtante : quand il subirait une ou plusieurs blessures, peut faire un test Intermédiaire (+0) d’Endurance ; en cas de réussite, réduit les blessures subies du nombre de DR (p. 351). Démon mineur : à chaque attaque subie, lancer 1d5 pour déterminer son armure (p. 351). Fauteurs de troubles : peut imposer un désavantage à tout personnage engagé avec lui, en réaction (p. 351). Source de corruption : le voir est une exposition mineure, test Intermédiaire (+0) de Discipline (Psychique) pour résister à 1 point de Corruption, chaque DR réduit les points gagnés de 1 ; le contact physique est une exposition modérée, test Intermédiaire (+0) d’Endurance pour résister à 2 points de Corruption, chaque DR réduit les points gagnés de 1 (p. 351).',
    notes: 'Possessions : aucune (p. 351). Armure imprimée « 1d5 » (p. 351) : pas de partie fixe, le champ armure vaut 0 et le 1d5 est lancé à chaque attaque (trait Démon mineur). Titre de section « Nurgling Swarm » (essaim de nurlings), statblock imprimé « Nurgling » (p. 351).',
    source: src(351)
  },
  {
    id: 'sanguinaire', nom: 'Sanguinaire', nomEn: 'Bloodletter', dossier: 'Livre de base / Démons du Chaos',
    demon: true, // Core p. 351 : type « Medium Daemon (Khorne), Elite »
    armureDes: '1d5', // trait Démon mineur, Core p. 351 : « roll 1d5 + 2 to determine its Armour » ; partie fixe dans `armure`
    kind: 'PNJ', role: 'elite', camp: 'ennemi', taille: 'moyenne', vitesse: 'normale',
    // p. 351 : CC 70 CT 10 F 60 E 50 Ag 40 Int 10 Per 40 FM 40 Soc 10 ; armure « 2 + 1d5 » (partie fixe 2), blessures 20, critiques 1, initiative 8, vitesse normale, résolution 3
    carac: { CC: 70, CT: 10, F: 60, E: 50, Ag: 40, Int: 10, Per: 40, FM: 40, Soc: 10 },
    competences: { Mêlée: 80 }, // p. 351
    armure: 2, armes: ['lame-des-enfers'], resolution: 3,
    armesProfil: [
      { id: 'lame-des-enfers', competence: 'Mêlée (Deux mains)', valeur: 80, degatsBase: 4, ajouteBF: true, portee: 'immediate' } // 10 + DR imprimés = 4 + bonus de F 6, p. 351
    ],
    traitsTexte: 'Démon mineur : à chaque attaque subie, lancer 1d5 + 2 pour déterminer son armure (p. 351). Source de corruption : le voir est une exposition mineure (1 point de Corruption, test Intermédiaire (+0) de Discipline (Psychique), -1 point par DR), le toucher une exposition modérée (2 points, test Intermédiaire (+0) d’Endurance, -1 point par DR) (p. 351). Férocité inarrêtable : s’il charge ou est chargé, avantage aux tests d’attaque et +1 Force jusqu’à ce qu’il inflige une blessure (p. 351).',
    notes: 'Possessions : aucune (p. 351). Armure imprimée « 2 + 1d5 » (p. 351) : partie fixe 2 dans le champ armure, le 1d5 est lancé à chaque attaque (trait Démon mineur).',
    source: src(351)
  },
  {
    id: 'portepeste', nom: 'Portepeste', nomEn: 'Plaguebearer', dossier: 'Livre de base / Démons du Chaos',
    demon: true, // Core p. 352 : type « Medium Daemon (Nurgle), Elite »
    armureDes: '1d5', // trait Démon mineur, Core p. 352 : « roll 1d5 + 3 to determine its Armour » ; partie fixe dans `armure`
    kind: 'PNJ', role: 'elite', camp: 'ennemi', taille: 'moyenne', vitesse: 'lente',
    // p. 352 : CC 30 CT 10 F 50 E 70 Ag 10 Int 20 Per 20 FM 40 Soc 20 ; armure « 3 + 1d5 » (partie fixe 3), blessures 23, critiques 1, initiative 3, vitesse lente, résolution 3
    carac: { CC: 30, CT: 10, F: 50, E: 70, Ag: 10, Int: 20, Per: 20, FM: 40, Soc: 20 },
    competences: { Endurance: 80, Médecine: 30, Mêlée: 40 }, // p. 352
    armure: 3, armes: ['epee-de-peste'], resolution: 3,
    armesProfil: [
      { id: 'epee-de-peste', competence: 'Mêlée (Une main)', valeur: 40, degatsBase: 3, ajouteBF: true, portee: 'immediate' } // 8 + DR imprimés = 3 + bonus de F 5, p. 352
    ],
    traitsTexte: 'Résilience dégoûtante : mêmes règles que le nurgling (test Intermédiaire (+0) d’Endurance pour réduire les blessures subies du nombre de DR) (p. 352). Démon mineur : à chaque attaque subie, lancer 1d5 + 3 pour déterminer son armure (p. 352). Source de corruption : comme le nurgling (exposition mineure à la vue, modérée au contact) (p. 352).',
    notes: 'Possessions : aucune (p. 352). Armure imprimée « 3 + 1d5 » (p. 352) : partie fixe 3 dans le champ armure, le 1d5 est lancé à chaque attaque (trait Démon mineur).',
    source: src(352)
  },
  {
    id: 'demonette', nom: 'Démonette', nomEn: 'Daemonette', dossier: 'Livre de base / Démons du Chaos',
    demon: true, // Core p. 352 : type « Medium Daemon (Slaanesh), Elite »
    armureDes: '1d5', // trait Démon mineur, Core p. 352 : « roll 1 + 1d5 to determine its Armour » ; partie fixe dans `armure`
    kind: 'PNJ', role: 'elite', camp: 'ennemi', taille: 'moyenne', vitesse: 'rapide',
    // p. 352 : CC 40 CT 10 F 30 E 30 Ag 60 Int 40 Per 60 FM 40 Soc 60 ; armure « 1 + 1d5 » (partie fixe 1), blessures 13, critiques 1, initiative 16 imprimée (formule Per 60 + Ag 60 -> 12, +4 du trait inclus : initiativeFixe), vitesse rapide, résolution 3
    carac: { CC: 40, CT: 10, F: 30, E: 30, Ag: 60, Int: 40, Per: 60, FM: 40, Soc: 60 },
    competences: { Athlétisme: 40, Vigilance: 70, 'Vigilance (Vue)': 80, 'Vigilance (Odorat)': 80, 'Vigilance (Ouïe)': 80, 'Vigilance (Goût)': 80, 'Vigilance (Toucher)': 80, Endurance: 40, 'Endurance (Douleur)': 50, Linguistique: 50, 'Linguistique (Interdit)': 60, Mêlée: 50, 'Mêlée (Mains nues)': 60, Présence: 70, Rapport: 70, 'Rapport (Charme)': 80, 'Rapport (Tromperie)': 80, Réflexes: 70 }, // p. 352
    armure: 1, armes: ['griffes-perforantes'], resolution: 3,
    initiativeFixe: 16, // initiative 16 imprimée p. 352 (12 = bonus Per 6 + bonus Ag 6, +4 du trait Vivacité argentée inclus, p. 88)
    armesProfil: [
      { id: 'griffes-perforantes', competence: 'Mêlée (Mains nues)', valeur: 60, degatsBase: 1, ajouteBF: true, portee: 'immediate' } // 4 + DR imprimés = 1 + bonus de F 3, p. 352
    ],
    traitsTexte: 'Démon mineur : à chaque attaque subie, lancer 1 + 1d5 pour déterminer son armure (p. 352). Vivacité argentée : vitesse rapide et +4 au jet qui détermine son ordre d’action, déjà inclus dans la valeur imprimée 16 (p. 352). Source de corruption : comme le nurgling (exposition mineure à la vue, modérée au contact) (p. 352).',
    notes: 'Possessions : aucune (p. 352). Armure imprimée « 1 + 1d5 » (p. 352) : partie fixe 1 dans le champ armure, le 1d5 est lancé à chaque attaque (trait Démon mineur).',
    source: src(352)
  },
  {
    id: 'horreur-rose', nom: 'Horreur rose', nomEn: 'Pink Horror', dossier: 'Livre de base / Démons du Chaos',
    demon: true, // Core p. 353 : type « Medium Daemon (Tzeentch), Elite »
    armureDes: '1d5', // trait Démon mineur, Core p. 353 : « roll 1d5 +2 to determine its Armour » ; partie fixe dans `armure`
    formeEphemere: true, // trait Forme éphémère, Core p. 353 : immunisée aux traits Pénétrant et Déchirant
    kind: 'PNJ', role: 'elite', camp: 'ennemi', taille: 'moyenne', vitesse: 'normale',
    // p. 353 : CC 40 CT 40 F 30 E 30 Ag 30 Int 70 Per 30 FM 70 Soc 20 ; armure « 2 + 1d5 » (partie fixe 2), blessures 16, critiques 1, initiative 6, vitesse normale, résolution 3
    carac: { CC: 40, CT: 40, F: 30, E: 30, Ag: 30, Int: 70, Per: 30, FM: 70, Soc: 20 },
    competences: { Vigilance: 40, Intuition: 40, Linguistique: 80, Erudition: 80, 'Maîtrise psychique': 80, Tir: 50 }, // p. 353
    armure: 2, armes: ['flammes-coruscantes', 'griffes-demoniaques'], resolution: 3,
    psyker: { assermente: false, seuilWarpBonus: null, pouvoirs: ['chatiment'] }, // p. 353 : connaît Châtiment (Smite) ; démon = pas de Seuil Warp
    armesProfil: [
      { id: 'flammes-coruscantes', competence: 'Tir (Lancer)', valeur: 50, degatsBase: 6, ajouteBF: false, portee: 'moyenne' }, // p. 353
      { id: 'griffes-demoniaques', competence: 'Mêlée (Mains nues)', valeur: 40, degatsBase: 0, ajouteBF: true, portee: 'immediate' }, // 3 + DR imprimés = 0 + bonus de F 3, p. 353
      { id: 'chatiment', competence: 'Maîtrise psychique', valeur: 80, degatsBase: 9, ajouteBF: false, portee: 'moyenne', traits: [t('ignore-armure')], warpRating: 2, note: 'Châtiment : 9 + DR, ignore l’armure, Warp Rating 2 (p. 353)' }
    ],
    capacites: ['nier-sorcier'],
    traitsTexte: 'Nier le sorcier : quand un psyker à portée Moyenne manifeste un pouvoir, peut utiliser sa réaction pour tenter de le perturber, test de FM au même niveau de difficulté que le pouvoir ; en cas de réussite, soustrait ses DR à ceux du psyker, ce qui peut faire échouer le pouvoir (p. 353). Forme éphémère : immunisée aux traits d’arme Pénétrant et Déchirant (p. 353). Démon mineur : à chaque attaque subie, lancer 1d5 + 2 pour déterminer son armure (p. 353). Psyker : connaît le pouvoir Châtiment ; en tant que démon, pas de Seuil Warp (p. 353). Source de corruption : comme le nurgling (exposition mineure à la vue, modérée au contact) (p. 353). Division : quand elle mourrait, se scinde en 2 horreurs bleues (p. 353).',
    notes: 'Possessions : aucune (p. 353). Armure imprimée « 2 + 1d5 » (p. 353) : partie fixe 2 dans le champ armure, le 1d5 est lancé à chaque attaque (trait Démon mineur).',
    source: src(353)
  },
  {
    id: 'horreur-bleue', nom: 'Horreur bleue', nomEn: 'Blue Horror', dossier: 'Livre de base / Démons du Chaos',
    demon: true, // Core p. 354 : type « Medium Daemon (Tzeentch), Elite »
    armureDes: '1d5', // trait Démon mineur, Core p. 354 : « roll 1d5 +1 to determine its Armour » ; partie fixe dans `armure`
    formeEphemere: true, // trait Forme éphémère, Core p. 354 : immunisée aux traits Pénétrant et Déchirant
    kind: 'PNJ', role: 'elite', camp: 'ennemi', taille: 'moyenne', vitesse: 'normale',
    // p. 354 : CC 30 CT 30 F 20 E 20 Ag 20 Int 50 Per 20 FM 50 Soc 20 ; armure « 1 + 1d5 » (partie fixe 1), blessures 12 imprimées (formule p. 88 : 2+2x2+5 = 11 -> blessuresMaxFixe), critiques 1, initiative 4, vitesse normale, résolution 2
    carac: { CC: 30, CT: 30, F: 20, E: 20, Ag: 20, Int: 50, Per: 20, FM: 50, Soc: 20 },
    competences: { Vigilance: 30, Intuition: 30, Linguistique: 60, Erudition: 60, 'Maîtrise psychique': 60, Tir: 40 }, // p. 354
    armure: 1, armes: ['flammes-coruscantes', 'griffes-demoniaques'], resolution: 2,
    blessuresMaxFixe: 12, // 12 blessures imprimées p. 354 (au lieu de 11 = bonus F 2 + 2 x bonus E 2 + bonus FM 5, p. 88)
    psyker: { assermente: false, seuilWarpBonus: null, pouvoirs: ['chatiment'] }, // p. 354 : connaît Châtiment ; démon = pas de Seuil Warp
    armesProfil: [
      { id: 'flammes-coruscantes', competence: 'Tir (Lancer)', valeur: 40, degatsBase: 6, ajouteBF: false, portee: 'moyenne' }, // p. 354
      { id: 'griffes-demoniaques', competence: 'Mêlée (Mains nues)', valeur: 30, degatsBase: 0, ajouteBF: true, portee: 'immediate' }, // 2 + DR imprimés = 0 + bonus de F 2, p. 354
      { id: 'chatiment', competence: 'Maîtrise psychique', valeur: 60, degatsBase: 7, ajouteBF: false, portee: 'moyenne', traits: [t('ignore-armure')], warpRating: 2, note: 'Châtiment : 7 + DR, ignore l’armure, Warp Rating 2 (p. 354)' }
    ],
    capacites: ['nier-sorcier'],
    traitsTexte: 'Nier le sorcier : mêmes règles que l’horreur rose (réaction pour perturber un pouvoir manifesté à portée Moyenne, test de FM, soustraction des DR) (p. 354). Forme éphémère : immunisée aux traits Pénétrant et Déchirant (p. 354). Démon mineur : à chaque attaque subie, lancer 1d5 + 1 pour déterminer son armure (p. 354). Psyker : connaît le pouvoir Châtiment ; en tant que démon, pas de Seuil Warp (p. 354). Source de corruption : comme le nurgling (exposition mineure à la vue, modérée au contact) (p. 354). Division : quand elle mourrait, se scinde en 2 horreurs de soufre (p. 354).',
    notes: 'Possessions : aucune (p. 354). Armure imprimée « 1 + 1d5 » (p. 354) : partie fixe 1 dans le champ armure, le 1d5 est lancé à chaque attaque (trait Démon mineur).',
    source: src(354)
  },
  {
    id: 'horreur-de-soufre', nom: 'Horreur de soufre', nomEn: 'Brimstone Horror', dossier: 'Livre de base / Démons du Chaos',
    demon: true, // Core p. 354 : type « Small Daemon (Tzeentch), Troop »
    armureDes: '1d5', // trait Démon mineur, Core p. 354 : « roll 1d5 to determine its Armour » ; partie fixe dans `armure`
    formeEphemere: true, // trait Forme éphémère, Core p. 354 : immunisée aux traits Pénétrant et Déchirant
    kind: 'PNJ', role: 'troupe', camp: 'ennemi', taille: 'petite', vitesse: 'normale',
    // p. 354 : CC 20 CT 20 F 10 E 10 Ag 10 Int 30 Per 10 FM 30 Soc 10 ; armure « 1d5 » (partie fixe 0), blessures 6, critiques 0, initiative 2, vitesse normale, résolution 1 ; taille Petite (Small)
    carac: { CC: 20, CT: 20, F: 10, E: 10, Ag: 10, Int: 30, Per: 10, FM: 30, Soc: 10 },
    competences: { Vigilance: 20, Intuition: 20, Linguistique: 40, Erudition: 40, 'Maîtrise psychique': 40, Tir: 30 }, // p. 354
    armure: 0, armes: ['flammes-coruscantes', 'griffes-demoniaques'], resolution: 1,
    psyker: { assermente: false, seuilWarpBonus: null, pouvoirs: ['chatiment'] }, // p. 354 : connaît Châtiment ; démon = pas de Seuil Warp
    armesProfil: [
      { id: 'flammes-coruscantes', competence: 'Tir (Lancer)', valeur: 30, degatsBase: 6, ajouteBF: false, portee: 'moyenne' }, // p. 354
      { id: 'griffes-demoniaques', competence: 'Mêlée (Mains nues)', valeur: 20, degatsBase: 0, ajouteBF: true, portee: 'immediate' }, // 1 + DR imprimés = 0 + bonus de F 1, p. 354
      { id: 'chatiment', competence: 'Maîtrise psychique', valeur: 40, degatsBase: 5, ajouteBF: false, portee: 'moyenne', traits: [t('ignore-armure')], warpRating: 2, note: 'Châtiment : 5 + DR, ignore l’armure, Warp Rating 2 (p. 354)' }
    ],
    capacites: ['nier-sorcier'],
    traitsTexte: 'Nier le sorcier : mêmes règles que l’horreur rose (p. 354). Forme éphémère : immunisée aux traits Pénétrant et Déchirant (p. 354). Démon mineur : à chaque attaque subie, lancer 1d5 pour déterminer son armure (p. 354). Psyker : connaît le pouvoir Châtiment ; en tant que démon, pas de Seuil Warp (p. 354). Source de corruption : comme le nurgling (exposition mineure à la vue, modérée au contact) (p. 354).',
    notes: 'Possessions : aucune (p. 354). Armure imprimée « 1d5 » (p. 354) : pas de partie fixe, le champ armure vaut 0 et le 1d5 est lancé à chaque attaque (trait Démon mineur).',
    source: src(354)
  }
].map(figer));
