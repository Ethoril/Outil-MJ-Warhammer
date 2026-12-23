/**
 * Auras et zones portées par un pion, relevées dans les livres (dépôt de la carte :
 * `docs/RECENSEMENT-ZONES-G7-2026-12-04.md`, une citation vérifiée par ligne). Sert à préremplir la fenêtre « Auras ».
 *
 * - `rayonM` : rayon en mètres, seulement quand le livre donne un nombre fixe ; sinon `null`, et `rayonTexte` porte ce que
 *   dit le livre : le MJ saisit la valeur. Un diamètre du livre est divisé par deux et le texte le dit.
 * - `suit` : `true` quand le livre écrit que la zone se déplace avec son porteur ; `false` quand il la dit seulement centrée
 *   sur lui (choix du MJ, « reste sur place » par défaut : cadrage G-7, arbitrage 2 du 04/12/2026).
 * - `nature` : 'zone' | 'light' | 'darkness' (contrat de liaison §10.2) ; `obscures` 'partial' | 'total', ou `null` quand le
 *   livre ne tranche pas entre les deux : le MJ choisit.
 * - `rounds` : durée en rounds quand le livre donne un nombre fixe ; sinon `null` et `dureeTexte`.
 *
 * Écartés du recensement : effets sans zone (WH4-09, OSD-08), zone qu'on déplace par une Action (WH4-08), traînée de cases (OSD-23), lumière vue de quelques-uns
 * seulement (OSD-12), zone d'un navire (WH4-02), lignes de règle (WH4-R1, IM-R1).
 */
const ligne = (id, jeu, nom, source, nature, suit, rayonM, rayonTexte, rounds, dureeTexte, obscures = null) =>
  Object.freeze({ id, jeu, nom, source, nature, suit, rayonM, rayonTexte, rounds, dureeTexte, obscures });

const LDB = 'Livre de base', WOM = 'Winds of Magic', SEC = 'Secrets du Seigneur Démon', CMP = 'Compagnon du Seigneur Démon', PHI = 'Philosophie occulte';

export const AURAS_LIVRES = Object.freeze([
  // Warhammer 4e
  ligne('WH4-01', 'warhammer', 'Frisson du givre', `${LDB} p. 227`, 'zone', false, null, '(Sociabilité) mètres', null, '(Bonus de Sociabilité) Rounds'),
  ligne('WH4-03', 'warhammer', 'Starshine', `${WOM} p. 101`, 'light', true, null, 'AoE (Willpower yards)', null, 'Willpower Bonus minutes'),
  ligne('WH4-04', 'warhammer', 'Hush', `${WOM}, PDF p. 111`, 'zone', true, null, 'AoE (Willpower Bonus yards)', null, 'Willpower Bonus minutes'),
  ligne('WH4-05', 'warhammer', 'Rod of Corruption', 'Lustria p. 63', 'zone', false, 3, '3 yards', null, ''),
  ligne('WH4-06', 'warhammer', 'Silence', `${WOM} p. 27`, 'zone', false, null, 'AoE (Willpower Bonus yards)', null, 'Willpower Bonus minutes'),
  ligne('WH4-07', 'warhammer', 'Bouclier anti-flèches', `${LDB} p. 243`, 'zone', false, null, 'ZdE (Bonus de Force Mentale) mètres', null, '(Bonus de Force Mentale) Rounds'),
  // Imperium Maledictum : le livre raisonne en Zones abstraites, sans mesure en mètres
  ligne('IM-01', 'imperium', 'Nightshroud', 'Core Rulebook p. 183', 'darkness', true, null, 'Your Zone', null, 'Sustained'),
  // L'Ombre du Seigneur Démon
  ligne('OSD-01', 'ombre', 'Éclat sanctifié', `${LDB} p. 72`, 'light', true, null, 'deux fois la Puissance, en mètres', null, '1 min'),
  ligne('OSD-02', 'ombre', 'Éclat intérieur', `${LDB} p. 80`, 'light', true, null, 'Puissance, en mètres', null, '1 min'),
  ligne('OSD-03', 'ombre', 'Ténèbres (sur un objet porté)', `${LDB} p. 137`, 'darkness', true, 5, '5 m', null, '1 min', 'total'),
  ligne('OSD-04', 'ombre', 'Source de vie', `${LDB} p. 150`, 'zone', true, 2, '2 m', null, '1 min'),
  ligne('OSD-05', 'ombre', 'Festivité démentielle', `${SEC} p. 45`, 'zone', true, 1.5, '1,5 m', null, '1 min'),
  ligne('OSD-06', 'ombre', 'Présence fatale', `${CMP} p. 25`, 'zone', true, null, 'rang du sort plus 1, en mètres', 1, '1 round'),
  ligne('OSD-07', 'ombre', 'Coup pour coup', `${CMP} p. 94`, 'zone', true, 3, '3 m', null, '1 min'),
  ligne('OSD-09', 'ombre', 'Nuée de projectiles', `${PHI} p. 26`, 'darkness', true, null, 'votre espace', null, '1 h', 'partial'),
  ligne('OSD-10', 'ombre', 'Chant de séduction', `${PHI} p. 30`, 'zone', true, 20, '20 m', null, 'Concentration, jusqu’à 1 min'),
  ligne('OSD-11', 'ombre', 'Chœur céleste', `${PHI} p. 31`, 'light', true, 20, '20 m', null, 'Concentration, jusqu’à 1 h'),
  ligne('OSD-13', 'ombre', 'Couleurs dérangeantes (sur chaque cible)', `${PHI} p. 44`, 'light', true, 3, '3 m', null, '1 min'),
  ligne('OSD-14', 'ombre', 'Chant des perdus', `${PHI} p. 45`, 'zone', true, 5, '5 m', null, 'Concentration, jusqu’à 1 min'),
  ligne('OSD-15', 'ombre', 'Linceul funéraire (ombres)', `${PHI} p. 85`, 'darkness', false, null, 'votre espace', null, '1 min', 'partial'),
  ligne('OSD-15-cri', 'ombre', 'Linceul funéraire (cri strident)', `${PHI} p. 85`, 'zone', false, 3, '3 m', null, '1 min'),
  ligne('OSD-16', 'ombre', 'Esprits protégés', `${PHI} p. 112`, 'zone', true, 5, '5 m', null, '10 min'),
  ligne('OSD-17', 'ombre', 'Plier l’espace', `${PHI} p. 114`, 'zone', true, 10, '10 m', null, '1 min'),
  ligne('OSD-18', 'ombre', 'Icône des ténèbres', `${PHI} p. 174`, 'darkness', false, null, 'votre espace', null, 'rang du sort + 1 rounds'),
  ligne('OSD-19', 'ombre', 'Rassembler les ombres', `${PHI} p. 184`, 'darkness', true, null, 'votre espace', null, '1 + rang du sort rounds', 'total'),
  ligne('OSD-20', 'ombre', 'Corps enflammé (lumière)', `${PHI} p. 186`, 'light', false, 5, '5 m', null, 'Puissance rounds'),
  ligne('OSD-20-feu', 'ombre', 'Corps enflammé (feu au contact)', `${PHI} p. 186`, 'zone', false, 1, '1 m', null, 'Puissance rounds'),
  ligne('OSD-21', 'ombre', 'Forme ardente (génie des flammes)', `${LDB} p. 235`, 'light', false, 10, '10 m', null, ''),
  ligne('OSD-22', 'ombre', 'Aura enflammée (éfrit)', `${SEC} p. 127`, 'light', false, 10, '10 m', null, ''),
  ligne('OSD-24', 'ombre', 'Nuée de mouches (zéboul)', `${SEC} p. 132`, 'darkness', false, 2, '2 m', 1, '1 round', 'partial'),
  // L'Appel de Cthulhu 7e
  ligne('CoC-01', 'cthulhu', 'Cthugha (incendie)', 'Livre du Gardien p. 318', 'zone', false, null, '2D10 × 20 mètres de diamètre (saisir la moitié)', null, ''),
  ligne('CoC-02', 'cthulhu', 'Hastur', 'Livre du Gardien p. 324', 'zone', false, 20, '20 mètres', null, ''),
  ligne('CoC-03', 'cthulhu', 'Gnoph-Keh (blizzard)', 'Malleus Monstrorum p. 43', 'darkness', false, 100, 'cent mètres', null, '1 point de magie par heure'),
  ligne('CoC-04', 'cthulhu', 'Gnophkehs (blizzard)', 'Malleus Monstrorum p. 158', 'darkness', false, 15, 'environ trente mètres de diamètre, soit 15 de rayon', null, '')
]);

/** Auras du livre pour un jeu ('warhammer' | 'ombre' | 'cthulhu' | 'imperium'), par nom. */
export const aurasDuJeu = jeu => AURAS_LIVRES.filter(a => a.jeu === jeu).sort((a, b) => a.nom.localeCompare(b.nom, 'fr'));
