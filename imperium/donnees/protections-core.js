/**
 * Imperium Maledictum : catalogue des protections et de l'equipement du Core Book, lot I17 —
 * armures et boucliers (tableau p. 141, regles p. 138-142), champs de force (tableau p. 142),
 * equipements utiles en combat/jeu (p. 143-151) et augmetiques (p. 152-154).
 * Module de donnees pur : 0 import, aucun acces au DOM.
 *
 * Chaque valeur de jeu est relevee telle qu'imprimee (page PDF = page imprimee, citee dans
 * `source`). Aucune valeur inventee, aucun texte du livre recopié : `resume` est une
 * paraphrase courte en français. Yards = mètres, même valeur sans conversion.
 *
 * Schema :
 * - Armure (`ARMURES_CORE`, tableau p. 141) :
 *   `{ id, nom, nomEn, localisations, armure, bouclierRating, traits, cout?, disponibilite?, resume, source }`.
 *   - `localisations` : 'tete' (Head) | 'bras' (Arms) | 'corps' (Body) | 'jambe' (Legs) |
 *     'toutes' (All) ; « Special » du livre (boucliers tenus en main) se lit comme un
 *     tableau vide, la protection du bouclier passant par `bouclierRating`.
 *   - `armure` : valeur d'armure du livre, ou null pour les boucliers (colonne « - »).
 *   - `bouclierRating` : rating du trait Shield (X) pour les 3 boucliers, null sinon.
 *   - `traits` : `[{ id, valeur? }]`, ids anglais comme dans regles.js
 *     (ex. `{ id: 'heavy', valeur: 3 }`, `{ id: 'subtle' }`, `{ id: 'loud' }`).
 *   - `cout` (solars) et `disponibilite` sont facultatifs : une absence du livre se lit comme
 *     vide. Traduction de la disponibilité : Common 'Commune', Scarce 'Rare',
 *     Rare 'Très rare', Exotic 'Exotique'.
 * - Champ de force (`CHAMPS_FORCE_CORE`, tableau p. 142) :
 *   `{ id, nom, nomEn, protection, overload, cout, disponibilite, resume, source }` ;
 *   `protection` est l'expression de des du livre, `overload` le seuil de surcharge.
 * - Augmetique (`AUGMETIQUES_CORE`, tableaux p. 152-153) :
 *   `{ id, nom, nomEn, type: 'remplacement'|'implant', resume, source }`.
 * - Equipement (`EQUIPEMENTS_CORE`, p. 143-151) : `{ id, nom, nomEn, resume, source }`.
 *
 * Note sur la p. 141 : le tableau des armures est mal aligne dans l'extraction texte de
 * `core.txt` (cellules reparties sur deux lignes). Les valeurs ont ete reconstituees en
 * recoupant les colonnes (Name/Locations/Armour/Enc/Cost/Availability/Traits) ; les trois
 * traits Shield (1), Shield (2) et Shield (4) releves dans le tableau sont attribues aux
 * trois boucliers (Scrap-shield, Combat Shield, Boarding Shield), conformement au texte
 * p. 142 qui oppose les simples plaques de plastek recuperees aux boucliers de breche
 * renforces des Navis Imperialis. Les coûts des Flak Gauntlets, Flak Vest et Flak Jacket
 * ne sont pas lisibles dans l'extraction (champ vide) : `cout` absent, lu comme vide.
 * Regles generales : l'armure flak ajoute +1 armure contre les explosions et grenades
 * Blast/Spread (p. 139) ; le nombre d'augmetiques d'un personnage ne depasse pas son bonus
 * de Constitution (p. 152) ; un seul champ de force actif a la fois (p. 142).
 */
const figer = o => Object.freeze(o);
const t = (id, valeur) => (valeur === undefined ? { id } : { id, valeur });

/** Armures et boucliers du Core Book, tableau p. 141 (types Basic, Flak, Mesh, Carapace, Power). */
export const ARMURES_CORE = Object.freeze([
  // --- Basic (p. 141) ---
  figer({ id: 'robes-legieres', nom: 'Robes ou cuirs légers', nomEn: 'Robes/Light Leathers', localisations: ['bras', 'corps', 'jambe'], armure: 1, bouclierRating: null, traits: [t('subtle')], cout: 10, disponibilite: 'Commune', resume: 'Robes ou cuirs fins : armure 1 sur bras, corps et jambes, discret (Subtle), 10 solars, Commune (p. 141).', source: 'Livre de base p. 141' }),
  figer({ id: 'cuirs-lourds', nom: 'Cuirs lourds', nomEn: 'Heavy Leathers', localisations: ['bras', 'corps', 'jambe'], armure: 2, bouclierRating: null, traits: [t('subtle')], cout: 60, disponibilite: 'Commune', resume: 'Cuirs épais : armure 2 sur bras, corps et jambes, discret (Subtle), 60 solars, Commune (p. 141).', source: 'Livre de base p. 141' }),
  figer({ id: 'bodyglove-arme', nom: 'Bodyglove armé', nomEn: 'Armoured Bodyglove', localisations: ['bras', 'corps', 'jambe'], armure: 2, bouclierRating: null, traits: [t('heavy', 3)], cout: 1200, disponibilite: 'Très rare', resume: 'Bodyglove blindé couvrant bras, corps et jambes : armure 2, lourd (Heavy 3), 1 200 solars, Très rare (p. 141).', source: 'Livre de base p. 141' }),
  figer({ id: 'greatcoat-arme', nom: 'Greatcoat armé', nomEn: 'Armoured Greatcoat', localisations: ['bras', 'corps', 'jambe'], armure: 2, bouclierRating: null, traits: [], cout: 500, disponibilite: 'Rare', resume: 'Long manteau blindé couvrant bras, corps et jambes : armure 2, 500 solars, Rare (p. 141).', source: 'Livre de base p. 141' }),
  figer({ id: 'plaque-de-recup', nom: 'Plaque de récupération', nomEn: 'Scrap-plate', localisations: ['corps'], armure: 3, bouclierRating: null, traits: [], cout: 300, disponibilite: 'Commune', resume: 'Plaque de plastek de récupération sur le corps : armure 3, 300 solars, Commune (p. 141).', source: 'Livre de base p. 141' }),
  figer({ id: 'bouclier-de-recup', nom: 'Bouclier de récupération', nomEn: 'Scrap-shield', localisations: [], armure: null, bouclierRating: 1, traits: [], cout: 300, disponibilite: 'Commune', resume: 'Simple plaque de plastek récupérée tenue en main : rating 1, 300 solars, Commune (p. 141-142).', source: 'Livre de base p. 141' }),
  figer({ id: 'bouclier-de-combat', nom: 'Bouclier de combat', nomEn: 'Combat Shield', localisations: [], armure: null, bouclierRating: 2, traits: [], cout: 5000, disponibilite: 'Rare', resume: 'Bouclier de combat standard tenu en main : rating 2, 5 000 solars, Rare (p. 141-142).', source: 'Livre de base p. 141' }),
  figer({ id: 'bouclier-de-breche', nom: 'Bouclier de brèche', nomEn: 'Boarding Shield', localisations: [], armure: null, bouclierRating: 4, traits: [t('loud')], cout: 100, disponibilite: 'Très rare', resume: 'Bouclier de brèche renforcé des Navis Imperialis, tenu en main et bruyant (Loud) : rating 4, 100 solars, Très rare (p. 141-142).', source: 'Livre de base p. 141' }),
  figer({ id: 'gilet-peau-xenos', nom: 'Gilet en peau xenos', nomEn: 'Xenos Hide Vest', localisations: ['corps'], armure: 6, bouclierRating: null, traits: [], cout: 500, disponibilite: 'Très rare', resume: 'Gilet taillé dans des peaux de bêtes xenos importées : armure 6 sur le corps, 500 solars, Très rare (p. 141).', source: 'Livre de base p. 141' }),
  // --- Flak (p. 141) : +1 armure contre explosions et grenades Blast/Spread (p. 139) ---
  figer({ id: 'bottes-flak', nom: 'Bottes pare-éclats', nomEn: 'Flak Boots', localisations: ['jambe'], armure: 2, bouclierRating: null, traits: [], cout: 800, disponibilite: 'Très rare', resume: 'Bottes pare-éclats : armure 2 sur les jambes, +1 contre explosions et grenades Blast/Spread (p. 139), 800 solars, Très rare (p. 141).', source: 'Livre de base p. 141' }),
  figer({ id: 'casque-flak', nom: 'Casque pare-éclats', nomEn: 'Flak Helmet', localisations: ['tete'], armure: 2, bouclierRating: null, traits: [], cout: 150, disponibilite: 'Exotique', resume: 'Casque pare-éclats : armure 2 sur la tête, +1 contre explosions et grenades Blast/Spread (p. 139), 150 solars, Exotique (p. 141).', source: 'Livre de base p. 141' }),
  figer({ id: 'gantelets-flak', nom: 'Gantelets pare-éclats', nomEn: 'Flak Gauntlets', localisations: ['bras'], armure: 2, bouclierRating: null, traits: [], disponibilite: 'Très rare', resume: 'Gantelets pare-éclats : armure 2 sur les bras, +1 contre explosions et grenades Blast/Spread (p. 139), Très rare (p. 141).', source: 'Livre de base p. 141' }),
  figer({ id: 'gilet-flak', nom: 'Gilet pare-éclats', nomEn: 'Flak Vest', localisations: ['corps'], armure: 3, bouclierRating: null, traits: [], disponibilite: 'Très rare', resume: 'Gilet pare-éclats : armure 3 sur le corps, +1 contre explosions et grenades Blast/Spread (p. 139), Très rare (p. 141).', source: 'Livre de base p. 141' }),
  figer({ id: 'veste-flak', nom: 'Veste pare-éclats', nomEn: 'Flak Jacket', localisations: ['bras', 'corps'], armure: 3, bouclierRating: null, traits: [t('heavy', 4), t('loud')], disponibilite: 'Très rare', resume: 'Veste pare-éclats bras et corps : armure 3, lourd (Heavy 4) et bruyante (Loud), +1 contre explosions et grenades Blast/Spread (p. 139), Très rare (p. 141).', source: 'Livre de base p. 141' }),
  figer({ id: 'armure-flak-militarum', nom: 'Armure pare-éclats de l’Astra Militarum', nomEn: 'Astra Militarum Flak Armour', localisations: ['toutes'], armure: 4, bouclierRating: null, traits: [t('loud')], cout: 1000, disponibilite: 'Exotique', resume: 'Armure pare-éclats complète de l’Astra Militarum, toutes localisations : armure 4, +1 contre explosions et grenades Blast/Spread (p. 139), bruyante (Loud), 1 000 solars, Exotique (p. 141).', source: 'Livre de base p. 141' }),
  // --- Mesh (p. 141) : encombrement toujours inférieur à l'armure traditionnelle (p. 140) ---
  figer({ id: 'bottes-mesh', nom: 'Bottes mesh', nomEn: 'Mesh Boots', localisations: ['jambe'], armure: 3, bouclierRating: null, traits: [], cout: 600, resume: 'Bottes en anneaux thermoplas interlaces : armure 3 sur les jambes, 600 solars (p. 141).', source: 'Livre de base p. 141' }),
  figer({ id: 'capuchon-mesh', nom: 'Capuchon mesh', nomEn: 'Mesh Cowl', localisations: ['tete'], armure: 3, bouclierRating: null, traits: [], cout: 800, resume: 'Capuchon en anneaux thermoplas : armure 3 sur la tête, 800 solars (p. 141).', source: 'Livre de base p. 141' }),
  figer({ id: 'gantelets-mesh', nom: 'Gantelets mesh', nomEn: 'Mesh Gauntlets', localisations: ['bras'], armure: 3, bouclierRating: null, traits: [], cout: 600, resume: 'Gantelets en anneaux thermoplas : armure 3 sur les bras, 600 solars (p. 141).', source: 'Livre de base p. 141' }),
  figer({ id: 'gilet-mesh', nom: 'Gilet mesh', nomEn: 'Mesh Vest', localisations: ['corps'], armure: 4, bouclierRating: null, traits: [], cout: 500, resume: 'Gilet en anneaux thermoplas : armure 4 sur le corps, 500 solars (p. 141).', source: 'Livre de base p. 141' }),
  figer({ id: 'mesh-xenos', nom: 'Mesh xenos', nomEn: 'Xenos Mesh', localisations: ['bras', 'corps', 'jambe'], armure: 4, bouclierRating: null, traits: [], cout: 5000, resume: 'Mesh d’origine xenos, bras, corps et jambes : armure 4, 5 000 solars (p. 141).', source: 'Livre de base p. 141' }),
  // --- Carapace (p. 141) : plaques lourdes, souvent Heavy (p. 140) ---
  figer({ id: 'casque-carapace', nom: 'Casque carapace', nomEn: 'Carapace Helm', localisations: ['tete'], armure: 5, bouclierRating: null, traits: [], cout: 400, resume: 'Casque en plaques de plasteel/ceramite : armure 5 sur la tête, 400 solars (p. 141).', source: 'Livre de base p. 141' }),
  figer({ id: 'gantelets-carapace', nom: 'Gantelets carapace', nomEn: 'Carapace Gauntlets', localisations: ['bras'], armure: 5, bouclierRating: null, traits: [], cout: 300, resume: 'Gantelets en plaques lourdes : armure 5 sur les bras, 300 solars (p. 141).', source: 'Livre de base p. 141' }),
  figer({ id: 'jambieres-carapace', nom: 'Jambières carapace', nomEn: 'Carapace Greaves', localisations: ['jambe'], armure: 5, bouclierRating: null, traits: [], cout: 300, resume: 'Jambières en plaques lourdes : armure 5 sur les jambes, 300 solars (p. 141).', source: 'Livre de base p. 141' }),
  figer({ id: 'cuirasse-carapace', nom: 'Cuirasse carapace', nomEn: 'Carapace Chestplate', localisations: ['corps'], armure: 6, bouclierRating: null, traits: [], cout: 800, resume: 'Cuirasse en plaques de plasteel : armure 6 sur le corps, 800 solars (p. 141).', source: 'Livre de base p. 141' }),
  figer({ id: 'carapace-enforcer', nom: 'Carapace d’Enforcer', nomEn: 'Enforcer Carapace', localisations: ['toutes'], armure: 5, bouclierRating: null, traits: [], cout: 1800, resume: 'Armure carapace complète d’Enforcer, toutes localisations : armure 5, 1 800 solars (p. 141).', source: 'Livre de base p. 141' }),
  figer({ id: 'carapace-tempestus', nom: 'Carapace Tempestus', nomEn: 'Tempestus Carapace', localisations: ['toutes'], armure: 6, bouclierRating: null, traits: [], cout: 4000, resume: 'Armure carapace complète de Scions Tempestus, toutes localisations : armure 6, 4 000 solars (p. 141).', source: 'Livre de base p. 141' }),
  // --- Power (p. 141) ---
  figer({ id: 'armure-de-puissance-legere', nom: 'Armure de puissance légère', nomEn: 'Light Power Armour', localisations: ['toutes'], armure: 8, bouclierRating: null, traits: [], cout: 500000, resume: 'Armure de puissance légère, toutes localisations : armure 8 ; tant qu’elle est active, encombrement 0 et +10 Force, et un critique non blessant est ignoré (p. 140-141), 500 000 solars (p. 141).', source: 'Livre de base p. 141' }),
  figer({ id: 'armure-de-puissance', nom: 'Armure de puissance', nomEn: 'Power Armour', localisations: ['toutes'], armure: 10, bouclierRating: null, traits: [], cout: 1000000, resume: 'Armure de puissance, toutes localisations : armure 10 ; tant qu’elle est active, encombrement 0 et +10 Force, et un critique non blessant est ignoré (p. 140-141), 1 000 000 solars (p. 141).', source: 'Livre de base p. 141' })
]);

/** Champs de force du Core Book, tableau p. 142. */
export const CHAMPS_FORCE_CORE = Object.freeze([
  figer({ id: 'champ-refracteur', nom: 'Champ réfracteur', nomEn: 'Refractor Field', protection: '1d10', overload: 10, cout: 1000, disponibilite: 'Exotique', resume: 'À chaque attaque subie, lancer 1d10 et réduire les dégâts d’autant avant l’armure ; si les dégâts atteignent 10 (Overload), ils sont annulés mais le champ s’effondre jusqu’à réparation (p. 142). Tant qu’il est actif, il fait échouer la plupart des tests de Discrétion ; 1 000 solars, Exotique (p. 142).', source: 'Livre de base p. 142' }),
  figer({ id: 'champ-de-conversion', nom: 'Champ de conversion', nomEn: 'Conversion Field', protection: '2d10', overload: 20, cout: 6000, disponibilite: 'Exotique', resume: 'À chaque attaque subie, lancer 2d10 et réduire les dégâts d’autant avant l’armure ; si les dégâts atteignent 20 (Overload), ils sont annulés mais le champ s’effondre jusqu’à réparation (p. 142). S’il réduit 10+ dégâts d’une même attaque, il embrase toute la zone (état aveugle 1 round, p. 142) ; 6 000 solars, Exotique (p. 142).', source: 'Livre de base p. 142' })
]);

/** Augmetiques du Core Book : remplacements p. 152, implants p. 153 (Adeptus Mechanicus). */
export const AUGMETIQUES_CORE = Object.freeze([
  // --- Remplacements (tableau p. 152) ---
  figer({ id: 'bras-augmetique', nom: 'Bras augmétique', nomEn: 'Augmetic Arm', type: 'remplacement', resume: 'Remplace un bras : +1 armure sur la localisation, +1 SL aux tests de Force du bras et +1 dégât en mêlée avec ce bras ; avec deux bras augmétiques, +2 SL et +2 dégâts à deux mains (p. 152).', source: 'Livre de base p. 152' }),
  figer({ id: 'coeur-augmetique', nom: 'Cœur augmétique', nomEn: 'Augmetic Heart', type: 'remplacement', resume: 'Remplace le cœur : en Action, test de Fortitude Challenging (+0) pour retirer un saignement mineur, Hard (-20) pour un saignement majeur (p. 153).', source: 'Livre de base p. 152' }),
  figer({ id: 'jambe-augmetique', nom: 'Jambe augmétique', nomEn: 'Augmetic Leg', type: 'remplacement', resume: 'Remplace une jambe : +1 armure sur la localisation et +1 SL aux tests de Force de la jambe (p. 153).', source: 'Livre de base p. 152' }),
  figer({ id: 'systeme-respiratoire-augmetique', nom: 'Système respiratoire augmétique', nomEn: 'Augmetic Respiratory System', type: 'remplacement', resume: 'Remplace les poumons : +2 SL aux tests de Fortitude contre les toxines et gaz empoisonnés en suspension (p. 153).', source: 'Livre de base p. 152' }),
  figer({ id: 'organes-sensoriels-augmetiques', nom: 'Organes sensoriels augmétiques', nomEn: 'Augmetic Sensory Organs', type: 'remplacement', resume: 'Remplace yeux, nez ou oreilles : +1 SL aux tests du sens concerné, +2 SL avec deux yeux ou deux oreilles augmétiques (p. 153).', source: 'Livre de base p. 152' }),
  figer({ id: 'chenilles-augmetiques', nom: 'Chenilles ou roues augmétiques', nomEn: 'Augmetic Tracks/Wheels', type: 'remplacement', resume: 'Remplace les deux jambes : +1 armure, vitesse Rapide dans les zones dégagées (les zones encombrées peuvent compter comme terrain difficile), blessures selon les règles mécaniques des jambes (p. 153).', source: 'Livre de base p. 152' }),
  // --- Implants (tableau p. 153, réservés à l’Adeptus Mechanicus, p. 153) ---
  figer({ id: 'champ-augure', nom: 'Champ augure', nomEn: 'Augur Array', type: 'implant', resume: 'Implant cortical réservé à l’Adeptus Mechanicus : les sens gagnent les effets d’un auspex dans un rayon moyen et +5 Perception (p. 153-154).', source: 'Livre de base p. 153' }),
  figer({ id: 'mechadendrite-balistique', nom: 'Méchadendrite balistique', nomEn: 'Ballistic Mechadendrite', type: 'implant', resume: 'Méchadendrite réservée à l’Adeptus Mechanicus, armée d’un pistolet laser ne nécessitant aucun rechargement (p. 153-154).', source: 'Livre de base p. 153' }),
  figer({ id: 'interface-biomecanique', nom: 'Interface biomécanique', nomEn: 'Biomechanical Interface', type: 'implant', resume: 'Implant réservé à l’Adeptus Mechanicus : permet de commander cogitateurs, machines et serviteurs équipés, +1 SL aux tests de Tech correspondants (p. 153-154).', source: 'Livre de base p. 153' }),
  figer({ id: 'amelioration-logi-calcul', nom: 'Amélioration logi-calcul', nomEn: 'Calculus Logi Upgrade', type: 'implant', resume: 'Implant réservé à l’Adeptus Mechanicus : +1 SL aux tests de Logique (Mathématiques) et +5 Intelligence (p. 153-154).', source: 'Livre de base p. 153' }),
  figer({ id: 'mechadendrite-manipulatrice', nom: 'Méchadendrite manipulatrice', nomEn: 'Manipulator Mechadendrite', type: 'implant', resume: 'Méchadendrite réservée à l’Adeptus Mechanicus pour soulever : +2 SL aux tests de Force, -1 SL à la Dexterité, utilisable comme arme de mêlée improvisée à deux mains (p. 153-154).', source: 'Livre de base p. 153' }),
  figer({ id: 'mechadendrite-medicale', nom: 'Méchadendrite médicale', nomEn: 'Medicae Mechadendrite', type: 'implant', resume: 'Méchadendrite réservée à l’Adeptus Mechanicus : compte comme une trousse de chirurgien sans limite d’usage (p. 153-154).', source: 'Livre de base p. 153' }),
  figer({ id: 'mechadendrite-optique', nom: 'Méchadendrite optique', nomEn: 'Optical Mechadendrite', type: 'implant', resume: 'Méchadendrite réservée à l’Adeptus Mechanicus, plus longue : +1 SL à la vue, ignore les zones mal éclairées et sombres grâce à une lampe intégrée, permet de voir dans les recoins (p. 153-154).', source: 'Livre de base p. 153' }),
  figer({ id: 'mechadendrite-utilitaire', nom: 'Méchadendrite utilitaire', nomEn: 'Utility Mechadendrite', type: 'implant', resume: 'Forme la plus courante, réservée à l’Adeptus Mechanicus : compte comme un combi-tool de qualité standard (+2 SL aux tests de Tech), arme de mêlée improvisée à une main (p. 153-154).', source: 'Livre de base p. 153' }),
  figer({ id: 'implant-vocal', nom: 'Implant vocal', nomEn: 'Vocal Implant', type: 'implant', resume: 'Implant réservé à l’Adeptus Mechanicus : la voix et les sons produits portent jusqu’à 100 mètres (p. 153-154).', source: 'Livre de base p. 153' })
]);

/** Equipements utiles en combat/jeu du Core Book, p. 143-151. */
export const EQUIPEMENTS_CORE = Object.freeze([
  // --- Vêtements et équipement personnel (tableau p. 143) ---
  figer({ id: 'sac-a-dos-sangle', nom: 'Sac à dos ou sangle', nomEn: 'Backpack/Slings', resume: 'Porté, augmente l’encombrement maximum de 4 (p. 143).', source: 'Livre de base p. 143' }),
  figer({ id: 'cape-cameleoline', nom: 'Cape caméléoline', nomEn: 'Cameleoline Cloak', resume: 'Cape à fibres mimétiques changeant de couleur : immobile pendant son tour, +2 SL aux tests de Discrétion jusqu’à ce qu’on bouge ou fasse du bruit (p. 143).', source: 'Livre de base p. 143' }),
  figer({ id: 'collier-explosif', nom: 'Collier explosif', nomEn: 'Explosive Collar', resume: 'Collier à grenade intégrée (détonation à distance) : posé sur une cible inconsciente ou incapacité, retiré par un test de Tech très ardu avec désavantage (p. 143-144).', source: 'Livre de base p. 143' }),
  figer({ id: 'bouchons-filtrants', nom: 'Bouchons filtrants', nomEn: 'Filtration Plugs', resume: 'Par les narines : +2 SL aux tests de Fortitude contre les gaz nocifs, tant qu’on ne respire pas par la bouche (p. 143-144).', source: 'Livre de base p. 143' }),
  figer({ id: 'photo-viseurs', nom: 'Photo-viseurs ou photo-contacts', nomEn: 'Photo-Visors/Contacts', resume: 'Amplifient la lumière ambiante : ignorent les pénalités des zones mal éclairées et sombres, Avantage contre les effets aveuglants (p. 143-144).', source: 'Livre de base p. 143' }),
  figer({ id: 'recycleur', nom: 'Recycleur', nomEn: 'Rebreather', resume: 'Réserve d’air d’environ une heure : ignore les pénalités d’air toxique et permet de respirer sous l’eau ; recharges à 20 solars (p. 143-144).', source: 'Livre de base p. 143' }),
  figer({ id: 'masque-a-gaz', nom: 'Respirateur ou masque à gaz', nomEn: 'Respirator/Gas Mask', resume: 'Couvre la majeure partie du visage : réussite automatique contre les pathogènes aériens, mais désavantage aux tests de Perception (Sight) (p. 143-144).', source: 'Livre de base p. 143' }),
  figer({ id: 'kit-de-survie', nom: 'Kit de survie', nomEn: 'Survival Gear', resume: 'Tente, sac de couchage, cantine, corde, allume-feu, pastilles de purification, etc. : utile avec Fortitude (Endurance) contre l’exposition (p. 143-144).', source: 'Livre de base p. 143' }),
  figer({ id: 'synskin', nom: 'Synskin', nomEn: 'Synskin', resume: 'Combinaison ajustée non réfléchissante et masquant la chaleur : compte comme un bodyglove armé (p. 141), +1 SL à la Discrétion (Hide) si portée seule (p. 145).', source: 'Livre de base p. 143' }),
  figer({ id: 'combinaison-vide', nom: 'Combinaison spatiale', nomEn: 'Void Suit', resume: 'Ignore le vide et les pathogènes aériens (recycleur intégré de 10 heures, recharge 3 heures), micro-propulseurs et bottes magnétiques ; armure 2 sur toutes les localisations (p. 145).', source: 'Livre de base p. 143' }),
  figer({ id: 'detonateur', nom: 'Détonateur', nomEn: 'Remote Detonator', resume: 'Déclenche à distance une explosion retardée (p. 134) sur un explosif équipé, par exemple un collier explosif (p. 144).', source: 'Livre de base p. 144' }),
  // --- Outils (p. 145-151) ---
  figer({ id: 'auspex', nom: 'Auspex ou scanner', nomEn: 'Auspex/Scanner', resume: 'En Action, révèle énergie, signes de vie, mouvement et autres données dans un rayon moyen, y compris les créatures cachées (p. 145).', source: 'Livre de base p. 145' }),
  figer({ id: 'plume-auto', nom: 'Plume automatique', nomEn: 'Auto-Quill', resume: 'Transcrit la parole ou copie des écrits sur du parchemin sans test, tant qu’on la porte sur soi (p. 145).', source: 'Livre de base p. 145' }),
  figer({ id: 'trousse-de-chirurgien', nom: 'Trousse de chirurgien', nomEn: "Chirurgeon's Kit", resume: 'Petit matériel de soin : requis pour soigner de nombreuses blessures critiques et certains états, 5 utilisations ; retire un saignement (non critique) par un test de Medicae facile (+40) (p. 145).', source: 'Livre de base p. 145' }),
  figer({ id: 'chrono', nom: 'Chrono', nomEn: 'Chrono', resume: 'Montre le temps et s’ajuste au fuseau local (p. 146).', source: 'Livre de base p. 146' }),
  figer({ id: 'harnais-d-escalade', nom: 'Harnais d’escalade', nomEn: 'Climbing Harness', resume: 'Corde de 50 mètres supportant un poids moyen : Action pour l’installer, arrêt automatique en cas de chute (p. 146).', source: 'Livre de base p. 146' }),
  figer({ id: 'outil-combine', nom: 'Outil combiné', nomEn: 'Combi-Tool', resume: 'Sondes, lames et crochets pour entretenir les machines et apaiser les esprits machines (p. 146).', source: 'Livre de base p. 146' }),
  figer({ id: 'sangsue-comm', nom: 'Sangsue de communications', nomEn: 'Comm Leech', resume: 'Intercepte les signaux électroniques jusqu’à 3 miles par un test de Tech Challenging (+0), en lisant un message de quelques minutes égal au SL (p. 146).', source: 'Livre de base p. 146' }),
  figer({ id: 'tablette', nom: 'Tablette de données', nomEn: 'Dataslate', resume: 'Stocke et affiche textes, images et vidéos ; interface avec la plupart des machines par un test de Tech Routine (+20), verrouillage biométrique contourné par un test de Tech ardu (-20) (p. 146).', source: 'Livre de base p. 146' }),
  figer({ id: 'diagnostor', nom: 'Diagnostor', nomEn: 'Diagnostor', resume: 'Scanner médical portable : révèle la plupart des maladies humaines connues, avec Medicae et Perception (p. 146).', source: 'Livre de base p. 146' }),
  figer({ id: 'kit-de-deguisement', nom: 'Kit de déguisement', nomEn: 'Disguise Kit', resume: 'Maquillage, prothèses et teintures : 10 minutes pour changer d’apparence sans test, test de Dextérité exigé pour imiter une faction ou une personne précise (p. 147).', source: 'Livre de base p. 147' }),
  figer({ id: 'tarot-de-l-empereur', nom: 'Tarot de l’Empereur', nomEn: "Emperor's Tarot", resume: 'Lecture d’une heure, test de Discipline Difficile (-10) non modifiable par la Destinée : réussite à +2 SL ou plus = 1 point de Destinée récupéré, échec à -2 SL ou moins = 1 point de Destinée brûlé ; une fois par session (p. 147).', source: 'Livre de base p. 147' }),
  figer({ id: 'instruments-de-divination', nom: 'Instruments de divination', nomEn: 'Instruments of Divination', resume: 'Outils des psykers pour scruter l’avenir : sable bénit, dés runiques, etc. (p. 147).', source: 'Livre de base p. 147' }),
  figer({ id: 'outil-de-tranchee', nom: 'Outil de tranchée', nomEn: 'Entrenching Tool', resume: 'Lame pliable pour creuser et déplacer terre et sable ; arme de mêlée improvisée à une main, ou hache si affûtée (p. 148).', source: 'Livre de base p. 148' }),
  figer({ id: 'kit-d-excruciation', nom: 'Kit d’excruciation', nomEn: 'Excruciator Kit', resume: 'Chems, aiguilles et sondes neurales : avec Présence (Interrogation), obtient des informations d’un prisonnier récalcitrant (p. 148).', source: 'Livre de base p. 148' }),
  figer({ id: 'globe-lumineux', nom: 'Globe lumineux ou veilleuse', nomEn: 'Glow-Globe/Stablight', resume: 'Supprime les traits de zone mal éclairée et sombre ; brille 5 heures puis se recharge en 2 heures, ou presque aussitôt sur une prise standard (p. 148).', source: 'Livre de base p. 148' }),
  figer({ id: 'lance-grapin', nom: 'Lance-grapnel', nomEn: 'Grapnel Launcher', resume: 'Harnais + grappin magnétique : portée 50 mètres, hisse deux créatures moyennes à 5 mètres par round, Action et test de Tir (Pistols) Routine (+20) (p. 148).', source: 'Livre de base p. 148' }),
  figer({ id: 'parachute-gravitique', nom: 'Parachute gravitique', nomEn: 'Grav Chute', resume: 'Porté autour du torse, à base de petites unités anti-grav : tant qu’il est actif, une créature de taille moyenne ignore les dégâts de chute pendant 10 minutes ; il faut ensuite 10 heures de recharge sur une alimentation standard (p. 148), 2 000 solars, Rare, encombrement 2 (p. 151).', source: 'Livre de base p. 148' }),
  figer({ id: 'icone-sainte', nom: 'Icône sainte', nomEn: 'Holy Icon', resume: 'Aquila ou relique de sainteté : un personnage d’assez grande foi ajoute +1 SL aux tests de Discipline (Peur) (p. 148).', source: 'Livre de base p. 148' }),
  figer({ id: 'lascutter', nom: 'Lascutter', nomEn: 'Lascutter', resume: 'Faisceau de coupe court : avec Tech (Ingénierie), coupe portes, cloisons et passages ; en arme, arme improvisée à une main avec Inflige (Enflammé), Loud et Rend (3) (p. 148).', source: 'Livre de base p. 148' }),
  figer({ id: 'haut-parleur', nom: 'Haut-parleur amplificateur', nomEn: 'Laud Hailer', resume: 'Amplifie la voix : on entend ce qu’on produit jusqu’à 100 mètres (p. 148).', source: 'Livre de base p. 148' }),
  figer({ id: 'bottes-magnetiques', nom: 'Bottes magnétiques', nomEn: 'Mag Boots', resume: 'En Action, se collent à une surface ferromagnétique : ignorent l’absence de gravité mais vitesse réduite à lente, test de Dextérité ou Athlétisme Challenging (+0) pour marcher au mur/plafond (p. 148-149).', source: 'Livre de base p. 148' }),
  figer({ id: 'longue-vue', nom: 'Longue-vue', nomEn: 'Magnoculars', resume: 'Avec Perception (Sight), détecte des objets à longue portée ou plus loin (p. 149).', source: 'Livre de base p. 149' }),
  figer({ id: 'menottes', nom: 'Menottes', nomEn: 'Manacles', resume: 'En Action sur une cible non résistante (ou Restrained (Minor), Stunned, Unconscious) : cible Incapacitated ; retrait par un test très ardu (-30) avec désavantage si on tente sur soi, destructibles par 10 dégâts (p. 149).', source: 'Livre de base p. 149' }),
  figer({ id: 'perle-vox', nom: 'Perle micro ou perle vox', nomEn: 'Micro-Bead/Vox Bead', resume: 'Écouteur dans l’oreille : communication sur le même canal vox dans un rayon d’un mile, même là où crier attirerait l’attention (p. 149).', source: 'Livre de base p. 149' }),
  figer({ id: 'servo-crane-monotache', nom: 'Servo-crâne monotâche', nomEn: 'Monotask Servo-Skull', resume: 'Crâne de serviteur volant au niveau des yeux, avec au choix illuminateur, haut-parleur, +10 Medicae à portée immédiate, scanner (auspex à courte portée) ou outil combiné (p. 149).', source: 'Livre de base p. 149' }),
  figer({ id: 'multicompasse', nom: 'Multicompasse', nomEn: 'Multicompass', resume: 'Capteurs et gyroscopes indiquant le nord axial et magnétique : avec Navigation (Surface) et les tests d’orientation sur terrain inconnu (p. 149).', source: 'Livre de base p. 149' }),
  figer({ id: 'passe-partout', nom: 'Passe-partout', nomEn: 'Multikey', resume: 'Sondes, crochets et rossignols intégrés : avec Dextérité (Lock Picking), contourne les serrures de conception impériale (p. 150).', source: 'Livre de base p. 150' }),
  figer({ id: 'pict-enregistreur', nom: 'Pict-enregistreur', nomEn: 'Pict Recorder', resume: 'Capture des centaines d’images et environ 10 heures de vidéo, lisibles ensuite ; Action à chaque round d’utilisation (p. 150).', source: 'Livre de base p. 150' }),
  figer({ id: 'focus-psy', nom: 'Focus psy', nomEn: 'Psy Focus', resume: 'Bibelot de psyker : +1 SL aux tests de Maîtrise psychique, un seul focus actif à la fois (p. 150).', source: 'Livre de base p. 150' }),
  figer({ id: 'alarme-screamer', nom: 'Alarme « Screamer »', nomEn: 'Screamer', resume: 'Alarme sonore réglée par un test de Tech (Security) Routine (+20) : surveille sa zone ou une zone adjacente (son, mouvement ou pression) et alerte à longue portée ; le SL du réglage pénalise la Discrétion des intrus (p. 150).', source: 'Livre de base p. 150' }),
  figer({ id: 'huiles-sacrees', nom: 'Huiles bénites', nomEn: 'Sacred Unguents', resume: '5 utilisations : en Action, test de Tech (Ingénierie) Challenging (+0) pour enduire un objet technologique impérial, qui relance alors son prochain test raté (p. 150).', source: 'Livre de base p. 150' }),
  figer({ id: 'brouilleur', nom: 'Brouilleur de signaux', nomEn: 'Signal Jammer', resume: 'En Action libre, coupe les transmissions vox et données dans un rayon d’un mile, 2 heures sur batterie (p. 150).', source: 'Livre de base p. 150' }),
  figer({ id: 'stummer', nom: 'Stummer', nomEn: 'Stummer', resume: 'En Action libre, augmente de trois crans la difficulté des tests de Perception (ouïe) des sons imprévus dans sa zone, 20 minutes sur batterie ; les effets ne se cumulent pas (p. 150-151).', source: 'Livre de base p. 150' }),
  figer({ id: 'vox-emetteur', nom: 'Vox-émetteur', nomEn: 'Vox-Caster', resume: 'Poste de communication standard : transmet jusqu’à 100 miles, même vers des vaisseaux en orbite basse (p. 151).', source: 'Livre de base p. 151' }),
  figer({ id: 'kit-d-ecriture', nom: 'Kit d’écriture', nomEn: 'Writing Kit', resume: 'Parchemin, plumes et encre pour noter l’information hors de portée des fouineurs de données et des sangsues de comm (p. 151).', source: 'Livre de base p. 151' }),
  figer({ id: 'inhalateur', nom: 'Inhalateur ou injecteur', nomEn: 'Inhaler/Injector', resume: 'Administration rapide d’un chem ou d’un remède (p. 151).', source: 'Livre de base p. 151' }),
  figer({ id: 'jeu-de-regicide', nom: 'Jeu de regicide', nomEn: 'Regicide Set', resume: 'Petit jeu de plateau stratégique (p. 151).', source: 'Livre de base p. 151' })
]);
