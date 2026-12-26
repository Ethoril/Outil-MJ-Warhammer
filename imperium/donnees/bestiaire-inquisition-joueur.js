/**
 * Imperium Maledictum : catalogue Inquisition, lot Q3 — Bestiaire des Familiers et
 * options du Guide du Joueur Inquisition (Inquisition Player's Guide) : 9 statblocks
 * p. 111-115 (tableau FAMILIARS p. 111), 11 augmetiques Cyber-Familier p. 105-106 et
 * 14 Talents de Familier (7 généraux p. 103-104, 7 Psyber p. 108), hors XP.
 * Module de donnees pur : 0 import, aucun acces au DOM.
 *
 * Chaque valeur de jeu est relevee telle qu'imprimee (page PDF = page imprimee, citee dans
 * `source`) : caractéristiques CC CT F E Ag Int Per FM Soc (WS BS Str Tgh Ag Int Per Wil Fel),
 * armure, blessures, blessures critiques, initiative, compétences, attaques, coûts.
 * Aucune valeur inventee, aucun texte du livre recopié : `traitsTexte`/`notes`/`resume`
 * sont des paraphrases courtes en français. Yards = mètres, même valeur.
 * Les statblocks et le tableau FAMILIARS ont ete lus dans l'extraction raw du livre
 * (inquisition-joueur.raw.txt, un champ par ligne) : dans le .txt avec mise en page,
 * les colonnes Cost/Avail de p. 111 sont decalees d'une ligne dès le Gyrinx.
 *
 * Schema d'un profil de Familier (champs facultatifs absents = lus comme vides) :
 * `{ id, nom, nomEn, dossier, modeFamilier: 'familier-inquisition',
 *    categorieFamilier: 'familier'|'cyber-familier'|'psyber-familier',
 *    kind: 'PNJ', role: 'troupe', camp, taille, vitesse, carac, competences, armure,
 *    armes, armesProfil, resolution, blessuresMaxFixe?, critiquesMaxFixe?, initiativeFixe?,
 *    cout, disponibilite, traitsTexte, notes, source }`.
 * - Mode distinct des Tech-thralls (decision MJ) : `modeFamilier` est posé et
 *   `techThrall` n'est jamais posé (lu comme false par normaliserProfil).
 * - p. 109 : un Familier a le rôle Troupe, pas de Destinée (destinMax null), une
 *   Résolution égale à celle de son maître (resolution null ici), et des blessures
 *   critiques égales à son bonus d'E -> `critiquesMaxFixe` = valeur imprimée
 *   (CW = BE malgré le rôle 'troupe'). Blessures et initiative imprimées = formule
 *   p. 88, elles ne sont donc pas re-imprimées en champ ...Fixe.
 * - p. 109 : tous les Familiers ont une attaque à mains nues (Mêlée (Mains nues),
 *   0 + BF dégâts, Inefficace) ; seuls les statblocks avec des attaques propres
 *   imprimées ont des entrées dans `armes`/`armesProfil`.
 * - `armes` : ids d'armes (ARMES_BESTIAIRE_INQUISITION_JOUEUR ci-dessous, ou armurerie
 *   de base ARMES_CORE pour l'autopistolet du Chérubim). `armesProfil` : attaques
 *   imprimées `{ id, competence, valeur, degatsBase, ajouteBF, portee, traits?, note? }` ;
 *   pour la mêlée, `degatsBase` est la partie hors bonus de F (le livre imprime
 *   « X + différence de DR » avec le bonus de F inclus, p. 316).
 * - Variantes fidèles au livre : le Pheromone Tracer IPG p. 106/112 (Avantage aux tests
 *   d'Intuition pertinents et Avantage +2 DR à Vigilance (Odorat) pour pister une cible)
 *   est distinct de celui du Guide Mechanicus p. 118 ; le Multi-Task Servitor/Servo-Skull
 *   p. 113-114 sont distincts du Serviteur/Servo-crâne du livre de base p. 323.
 * - Talents (`TALENTS_FAMILIERS_INQUISITION`) : `{ id, nom, nomEn,
 *    categorie: 'general'|'psyber', prerequis, etats?, resume, source }`, aucun champ XP
 *    (decision MJ : effets en jeu et référence courte, sans XP).
 * - Augmetiques Cyber (`AUGMETIQUES_CYBER_FAMILIER`) : `{ id, nom, nomEn, cout, resume,
 *    source }` ; coûts en affichage seul, zéro calcul d'économie.
 */
const t = (id, valeur) => (valeur === undefined ? { id } : { id, valeur });
const figer = o => {
  if (o && typeof o === 'object' && !Object.isFrozen(o)) {
    for (const v of Object.values(o)) figer(v);
    Object.freeze(o);
  }
  return o;
};

const LIVRE = 'Inquisition Joueur';
const src = p => `${LIVRE} p. ${p}`;

/**
 * Attaques propres aux statblocks p. 111-115, absentes de l'armurerie de base :
 * coup de crâne du servo-crâne (p. 114), griffe de serviteur multi-tâche (p. 113),
 * digi-laser du Jokaero (p. 113), morsures et becs/griffe des bêtes (p. 112, 114-115),
 * arme de main du Chérubim (p. 111).
 * Schéma d'arme de profils.js : `{ id, nom, nomEn, type, specialisation, degatsBase,
 * ajouteBF, portee, chargeur, traits, resume, source }`.
 */
export const ARMES_BESTIAIRE_INQUISITION_JOUEUR = Object.freeze({
  'skull-bash': figer({ id: 'skull-bash', nom: 'Coup de crâne', nomEn: 'Skull Bash', type: 'melee', specialisation: 'Mêlée (Mains nues)', degatsBase: 0, ajouteBF: false, portee: 'immediate', chargeur: null, traits: [t('ineffective')], resume: 'Coup de crâne du Multi-Task Servo-Skull : dégâts = DR seuls (0 fixe, sans bonus de F), Inefficace (p. 114).', source: src(114) }),
  'servo-claw': figer({ id: 'servo-claw', nom: 'Griffe servo', nomEn: 'Servo-Claw', type: 'melee', specialisation: 'Mêlée (Mains nues)', degatsBase: 2, ajouteBF: true, portee: 'immediate', chargeur: null, traits: [t('penetrating', 2)], resume: 'Griffe cybernétique du Multi-Task Servitor : 7 + DR imprimés (2 + bonus de F 5), Pénétrant (2) (p. 113).', source: src(113) }),
  'digi-laser': figer({ id: 'digi-laser', nom: 'Digi-laser', nomEn: 'Digi-Laser', type: 'tir', specialisation: 'Tir (Pistolet)', degatsBase: 5, ajouteBF: false, portee: 'moyenne', chargeur: null, traits: [t('burst'), t('close'), t('loud'), t('reliable'), t('subtle')], resume: 'Digi-arme renommée du Jokaero : 5 + DR, portée moyenne, Rafale, Rapprochée, Bruyante, Fiable, Discrète ; chargeur non imprimé (p. 113).', source: src(113) }),
  'sans-armes-jokaero': figer({ id: 'sans-armes-jokaero', nom: 'Sans armes (Jokaero)', nomEn: 'Unarmed', type: 'melee', specialisation: 'Mêlée (Mains nues)', degatsBase: 0, ajouteBF: true, portee: 'immediate', chargeur: null, traits: [t('ineffective')], resume: 'Attaque à mains nues imprimée du Jokaero : 2 + DR imprimés (0 + bonus de F 2), Inefficace (p. 113).', source: src(113) }),
  'arme-de-main-cherubim': figer({ id: 'arme-de-main-cherubim', nom: 'Arme de main (Chérubim)', nomEn: 'Hand Weapon', type: 'melee', specialisation: 'Mêlée (Une main)', degatsBase: 1, ajouteBF: true, portee: 'immediate', chargeur: null, traits: [], resume: 'Arme de main du Chérubim : 3 + DR imprimés (1 + bonus de F 2), sans trait imprimé (p. 111).', source: src(111) }),
  'morsure-cyber-mastiff': figer({ id: 'morsure-cyber-mastiff', nom: 'Morsure (Cyber-mastiff)', nomEn: 'Bite', type: 'melee', specialisation: 'Mêlée (Mains nues)', degatsBase: 0, ajouteBF: true, portee: 'immediate', chargeur: null, traits: [t('inflict', 'entrave')], resume: 'Morsure du Cyber-Mastiff : 3 + DR imprimés (0 + bonus de F 3), inflige l\'état Entravé (p. 112).', source: src(112) }),
  'morsure-ou-griffe-gyrinx': figer({ id: 'morsure-ou-griffe-gyrinx', nom: 'Morsure ou griffe (Gyrinx)', nomEn: 'Bite or Claw', type: 'melee', specialisation: 'Mêlée (Mains nues)', degatsBase: 0, ajouteBF: true, portee: 'immediate', chargeur: null, traits: [], resume: 'Morsure ou griffe du Gyrinx : 2 + DR imprimés (0 + bonus de F 2), sans trait imprimé (p. 112).', source: src(112) }),
  'bec-ou-griffes-psyber-eagle': figer({ id: 'bec-ou-griffes-psyber-eagle', nom: 'Bec ou griffes (Psyber-aigle)', nomEn: 'Beak or Claws', type: 'melee', specialisation: 'Mêlée (Mains nues)', degatsBase: 0, ajouteBF: true, portee: 'immediate', chargeur: null, traits: [], resume: 'Bec ou griffes du Psyber-Eagle : 2 + DR imprimés (0 + bonus de F 2), sans trait imprimé (p. 114).', source: src(114) }),
  'morsure-ou-griffe-razorwing': figer({ id: 'morsure-ou-griffe-razorwing', nom: 'Morsure ou griffe (Razorwing)', nomEn: 'Bite or Claw', type: 'melee', specialisation: 'Mêlée (Mains nues)', degatsBase: 1, ajouteBF: true, portee: 'immediate', chargeur: null, traits: [t('penetrating', 2), t('inflict', 'hemorragique')], resume: 'Morsure ou griffe du Razorwing : 3 + DR imprimés (1 + bonus de F 2), Pénétrant (2) et inflige l\'état Hémorragique (p. 115).', source: src(115) }),
  'morsure-ou-griffe-wyvach': figer({ id: 'morsure-ou-griffe-wyvach', nom: 'Morsure ou griffe (Wyvach)', nomEn: 'Bite or Claw', type: 'melee', specialisation: 'Mêlée (Mains nues)', degatsBase: 1, ajouteBF: true, portee: 'immediate', chargeur: null, traits: [t('penetrating', 2)], resume: 'Morsure ou griffe du Wyvach : 4 + DR imprimés (1 + bonus de F 3), Pénétrant (2) (p. 115).', source: src(115) })
});

/**
 * Les 9 statblocks du Bestiaire des Familiers, p. 111-115, dans l'ordre du livre.
 * Chacun passe `validerProfil(normaliserProfil(p)) === []` (test unitaire associé).
 */
export const BESTIAIRE_INQUISITION_JOUEUR = Object.freeze([
  {
    id: 'cherubim', nom: 'Chérubim', nomEn: 'Cherubim', dossier: 'Inquisition Joueur / Familiers',
    modeFamilier: 'familier-inquisition', categorieFamilier: 'cyber-familier',
    kind: 'PNJ', role: 'troupe', camp: 'ennemi', taille: 'petite', vitesse: 'normale',
    // p. 111 : CC 20 CT 20 F 20 E 20 Ag 30 Int 25 Per 35 FM 15 Soc 15 ; armure 2, blessures 7 (formule p. 88), critiques 2 = BE, initiative 6 = formule, vitesse « normale, vol », encombrement 4
    carac: { CC: 20, CT: 20, F: 20, E: 20, Ag: 30, Int: 25, Per: 35, FM: 15, Soc: 15 },
    competences: { Athlétisme: 25, 'Athlétisme (Force)': 30, Vigilance: 40, Dextérité: 35, Endurance: 25, 'Endurance (Résistance)': 30, Linguistique: 30, 'Linguistique (Lingua-Technis)': 35, Logique: 30, Médecine: 30, Mêlée: 25, Tir: 25, Réflexes: 35, Tech: 30, 'Tech (Augmétiques)': 35 }, // p. 111
    armure: 2, armes: ['arme-de-main-cherubim', 'pistolet-automatique'], resolution: null,
    critiquesMaxFixe: 2, // p. 111 : 2 blessures critiques imprimées (= bonus d'E 2, malgré le rôle Troupe, p. 109)
    cout: 15000, disponibilite: 'Rare', // tableau FAMILIARS p. 111 : 15 000 Solars, Scarce
    armesProfil: [
      { id: 'arme-de-main-cherubim', competence: 'Mêlée (Une main)', valeur: 25, degatsBase: 1, ajouteBF: true, portee: 'immediate' }, // p. 111 : 3 + DR imprimés = 1 + bonus de F 2
      { id: 'pistolet-automatique', competence: 'Tir (Pistolet)', valeur: 25, degatsBase: 5, ajouteBF: false, portee: 'moyenne' } // p. 111 : 5 + DR, moyenne, Rapprochée, Bruyante, Rafale (3) = autopistolet de base p. 133
    ],
    traitsTexte: 'Générateur antigrav : le Chérubim vole (vitesse normale, vol imprimés, p. 111). Instincts de familier : Soutien, Prudent (p. 110). Esprit machine : immunisé à l\'état effrayé et aux effets coercitifs mentaux (p. 111). Cyber-familier naturel : Endurance +5 (inclus ci-dessus) et +20 Endurance max, peut acheter les augmetiques cyber-familier (p. 111).',
    notes: 'Variante diminutive de serviteur élevé en cuve, ailes purement décoratives (p. 111). Coût 15 000 solars, Rare (tableau p. 111).',
    source: src(111)
  },
  {
    id: 'cyber-mastiff', nom: 'Cyber-mastiff', nomEn: 'Cyber-Mastiff', dossier: 'Inquisition Joueur / Familiers',
    modeFamilier: 'familier-inquisition', categorieFamilier: 'cyber-familier',
    kind: 'PNJ', role: 'troupe', camp: 'ennemi', taille: 'petite', vitesse: 'normale',
    // p. 112 : CC 30 CT 5 F 30 E 45 Ag 40 Int 10 Per 30 FM 10 Soc 10 ; armure 2, blessures 12 (formule), critiques 4 = BE, initiative 7 = formule, vitesse « normale (rapide en ligne droite) », encombrement 7
    carac: { CC: 30, CT: 5, F: 30, E: 45, Ag: 40, Int: 10, Per: 30, FM: 10, Soc: 10 },
    competences: { Athlétisme: 35, Vigilance: 35, 'Vigilance (Odorat)': 40, Endurance: 50, Mêlée: 35, Discrétion: 45, Tech: 15, 'Tech (Augmétiques)': 20 }, // p. 112
    armure: 2, armes: ['morsure-cyber-mastiff'], resolution: null,
    critiquesMaxFixe: 4, // p. 112 : 4 blessures critiques imprimées (= bonus d'E 4)
    cout: 10000, disponibilite: 'Très rare', // tableau FAMILIARS p. 111 : 10 000 Solars, Rare
    armesProfil: [
      { id: 'morsure-cyber-mastiff', competence: 'Mêlée (Mains nues)', valeur: 35, degatsBase: 0, ajouteBF: true, portee: 'immediate' } // p. 112 : 3 + DR imprimés = 0 + bonus de F 3, Inflict (Restrained)
    ],
    traitsTexte: 'Jambes augmétiques : +1 DR aux tests de Force pertinents (p. 112). Instincts de familier : Traqueur, Brave (p. 110). Pheromone Tracer (variante IPG p. 106/112, distincte du Guide Mechanicus p. 118) : Avantage aux tests d\'Intuition pertinents et Avantage +2 DR à Vigilance (Odorat) pour pister une cible précise (p. 112). Quadrupède : Avantage en Athlétisme (Course) et vitesse rapide en ligne droite (p. 112).',
    notes: 'Canidé sélectionné par le Mechanicus et augmenté : traque ses protégés et garde sa ténacité (p. 112). Coût 10 000 solars, Très rare (tableau p. 111).',
    source: src(112)
  },
  {
    id: 'gyrinx', nom: 'Gyrinx', nomEn: 'Gyrinx', dossier: 'Inquisition Joueur / Familiers',
    modeFamilier: 'familier-inquisition', categorieFamilier: 'psyber-familier',
    kind: 'PNJ', role: 'troupe', camp: 'ennemi', taille: 'moyenne', vitesse: 'rapide',
    // p. 112 : CC 20 CT 10 F 20 E 20 Ag 30 Int 15 Per 30 FM 30 Soc 20 ; armure 0, blessures 9 (formule), critiques 2 = BE, initiative 6 = formule, vitesse rapide, encombrement 4
    carac: { CC: 20, CT: 10, F: 20, E: 20, Ag: 30, Int: 15, Per: 30, FM: 30, Soc: 20 },
    competences: { Athlétisme: 25, 'Athlétisme (Escalade)': 30, 'Athlétisme (Course)': 30, Vigilance: 35, 'Vigilance (Psyniscience)': 40, Dextérité: 35, Discipline: 35, 'Discipline (Psychique)': 40, Intuition: 35, Mêlée: 30, Navigation: 20, 'Navigation (Warp)': 25, Présence: 35, 'Maîtrise psychique': 35, Rapport: 25, 'Rapport (Charme)': 30, Réflexes: 35, 'Réflexes (Équilibre)': 40, Discrétion: 35, 'Discrétion (Déplacement silencieux)': 40 }, // p. 112
    armure: 0, armes: ['morsure-ou-griffe-gyrinx'], resolution: null,
    critiquesMaxFixe: 2, // p. 112 : 2 blessures critiques imprimées (= bonus d'E 2)
    cout: 25000, disponibilite: 'Exotique', // tableau FAMILIARS p. 111 : 25 000 Solars, Exotic
    armesProfil: [
      { id: 'morsure-ou-griffe-gyrinx', competence: 'Mêlée (Mains nues)', valeur: 30, degatsBase: 0, ajouteBF: true, portee: 'immediate' } // p. 112 : 2 + DR imprimés = 0 + bonus de F 2
    ],
    traitsTexte: 'Instincts de familier : Traqueur, Prudent (p. 110). Psyber-familier naturel : Force Mentale +5 (inclus ci-dessus) et +20 FM max, bénéficie des avantages psyber-familier (p. 107) et peut acheter les talents psyber (p. 112).',
    notes: 'Félin d\'environ 1,2 m qui se lie fortement à son maître et en miroir les humeurs, excellent psyber-familier naturel (p. 112). Coût 25 000 solars, Exotique (tableau p. 111).',
    source: src(112)
  },
  {
    id: 'jokaero', nom: 'Jokaero', nomEn: 'Jokaero', dossier: 'Inquisition Joueur / Familiers',
    modeFamilier: 'familier-inquisition', categorieFamilier: 'familier',
    kind: 'PNJ', role: 'troupe', camp: 'ennemi', taille: 'moyenne', vitesse: 'normale',
    // p. 113 : CC 15 CT 20 F 20 E 20 Ag 20 Int 40 Per 30 FM 25 Soc 10 ; armure 0, blessures 8 (formule), critiques 2 = BE, initiative 5 = formule, vitesse normale, encombrement 4
    carac: { CC: 15, CT: 20, F: 20, E: 20, Ag: 20, Int: 40, Per: 30, FM: 25, Soc: 10 },
    competences: { Athlétisme: 25, 'Athlétisme (Escalade)': 30, Vigilance: 35, Dextérité: 25, 'Dextérité (Désamorçage)': 30, Intuition: 35, Logique: 45, 'Logique (Évaluation)': 50, Médecine: 45, Tir: 25, 'Tir (Pistolet)': 30, Tech: 45, 'Tech (Augmétiques)': 50, 'Tech (Ingénierie)': 50, 'Tech (Sécurité)': 50 }, // p. 113
    armure: 0, armes: ['sans-armes-jokaero', 'digi-laser'], resolution: null,
    critiquesMaxFixe: 2, // p. 113 : 2 blessures critiques imprimées (= bonus d'E 2)
    cout: 30000, disponibilite: 'Exotique', // tableau FAMILIARS p. 111 : 30 000 Solars, Exotic
    armesProfil: [
      { id: 'sans-armes-jokaero', competence: 'Mêlée', valeur: 15, degatsBase: 0, ajouteBF: true, portee: 'immediate' }, // p. 113 : 2 + DR imprimés = 0 + bonus de F 2, Inefficace
      { id: 'digi-laser', competence: 'Tir (Pistolet)', valeur: 30, degatsBase: 5, ajouteBF: false, portee: 'moyenne' } // p. 113 : 5 + DR, moyenne, Rafale, Rapprochée, Bruyante, Fiable, Discrète
    ],
    traitsTexte: 'Instincts de familier : Soutien, Prudent (p. 110). Ingénierie innée : le familier donne à l\'équipe les bénéfices du bonus de technicien Jokaero (p. 34) (p. 113).',
    notes: 'Humanoïde orange et costaud à la compréhension innée de la technologie et aux célèbres digi-armes (p. 113). Coût 30 000 solars, Exotique (tableau p. 111).',
    source: src(113)
  },
  {
    id: 'multi-task-servitor', nom: 'Serviteur multi-tâche', nomEn: 'Multi-Task Servitor', dossier: 'Inquisition Joueur / Familiers',
    modeFamilier: 'familier-inquisition', categorieFamilier: 'cyber-familier',
    kind: 'PNJ', role: 'troupe', camp: 'ennemi', taille: 'moyenne', vitesse: 'lente',
    // p. 113 : CC 25 CT 25 F 50 E 50 Ag 20 Int 10 Per 10 FM 10 Soc 10 ; armure 2, blessures 16 (formule), critiques 5 = BE, initiative 3 = formule, vitesse lente, encombrement 10
    carac: { CC: 25, CT: 25, F: 50, E: 50, Ag: 20, Int: 10, Per: 10, FM: 10, Soc: 10 },
    competences: { Athlétisme: 55, 'Athlétisme (Force)': 60, Vigilance: 15, Dextérité: 30, 'Endurance (Résistance)': 55, Linguistique: 15, 'Linguistique (Lingua-Technis)': 20, Logique: 15, Médecine: 15, Mêlée: 30, Tir: 30, Tech: 15, 'Tech (Augmétiques)': 20 }, // p. 113
    armure: 2, armes: ['servo-claw'], resolution: null,
    critiquesMaxFixe: 5, // p. 113 : 5 blessures critiques imprimées (= bonus d'E 5)
    cout: 12000, disponibilite: 'Rare', // tableau FAMILIARS p. 111 : 12 000 Solars, Scarce
    armesProfil: [
      { id: 'servo-claw', competence: 'Mêlée (Mains nues)', valeur: 30, degatsBase: 2, ajouteBF: true, portee: 'immediate' } // p. 113 : 7 + DR imprimés = 2 + bonus de F 5, Pénétrant (2)
    ],
    traitsTexte: 'Instincts de familier : Mêlée, Brave (p. 110). Esprit machine : immunisé à l\'état effrayé et aux effets coercitifs mentaux (p. 113). Cyber-familier naturel : Endurance +5 (inclus ci-dessus) et +20 Endurance max, peut acheter les augmetiques cyber-familier (p. 113).',
    notes: 'Serviteur avancé conservant ses fonctions cérébrales supérieures et ses savoirs d\'avant conversion, distinct du Serviteur du livre de base p. 323 (p. 113). Coût 12 000 solars, Rare (tableau p. 111).',
    source: src(113)
  },
  {
    id: 'multi-task-servo-skull', nom: 'Servo-crâne multi-tâche', nomEn: 'Multi-Task Servo-Skull', dossier: 'Inquisition Joueur / Familiers',
    modeFamilier: 'familier-inquisition', categorieFamilier: 'cyber-familier',
    kind: 'PNJ', role: 'troupe', camp: 'ennemi', taille: 'minuscule', vitesse: 'normale',
    // p. 114 : CC 15 CT 25 F 15 E 15 Ag 45 Int 25 Per 30 FM 15 Soc 15 ; armure 1, blessures 4 (formule), critiques 1 = BE, initiative 7 = formule, vitesse « normale, vol », encombrement 2
    carac: { CC: 15, CT: 25, F: 15, E: 15, Ag: 45, Int: 25, Per: 30, FM: 15, Soc: 15 },
    competences: { Vigilance: 35, Dextérité: 50, Endurance: 20, 'Endurance (Résistance)': 25, Linguistique: 30, 'Linguistique (Lingua-Technis)': 35, Logique: 30, Mêlée: 20, Tir: 30, Réflexes: 50, 'Réflexes (Esquive)': 60, Tech: 30 }, // p. 114
    armure: 1, armes: ['skull-bash'], resolution: null,
    critiquesMaxFixe: 1, // p. 114 : 1 blessure critique imprimée (= bonus d'E 1)
    cout: 5000, disponibilite: 'Rare', // tableau FAMILIARS p. 111 : 5 000 Solars, Scarce
    armesProfil: [
      { id: 'skull-bash', competence: 'Mêlée (Mains nues)', valeur: 20, degatsBase: 0, ajouteBF: false, portee: 'immediate' } // p. 114 : dégâts = DR seuls (0 fixe), Inefficace
    ],
    traitsTexte: 'Générateur antigrav : le servo-crâne vole (vitesse normale, vol imprimés, p. 114). Instincts de familier : Soutien, Lâche (p. 110). Esprit machine : immunisé à l\'état effrayé et aux effets coercitifs mentaux (p. 114). Cyber-familier naturel : Endurance +5 (inclus ci-dessus) et +20 Endurance max, peut acheter les augmetiques cyber-familier (p. 114).',
    notes: 'Servo-crâne au cerveau partiellement conservé, capable de tâches avancées, distinct du servo-crâne du livre de base p. 323 (p. 114). Coût 5 000 solars, Rare (tableau p. 111).',
    source: src(114)
  },
  {
    id: 'psyber-eagle', nom: 'Psyber-aigle', nomEn: 'Psyber-Eagle', dossier: 'Inquisition Joueur / Familiers',
    modeFamilier: 'familier-inquisition', categorieFamilier: 'psyber-familier',
    kind: 'PNJ', role: 'troupe', camp: 'ennemi', taille: 'petite', vitesse: 'normale',
    // p. 114 : CC 20 CT 10 F 20 E 20 Ag 25 Int 25 Per 30 FM 40 Soc 20 ; armure 0, blessures 10 (formule), critiques 2 = BE, initiative 5 = formule, vitesse « normale, vol », encombrement 4
    carac: { CC: 20, CT: 10, F: 20, E: 20, Ag: 25, Int: 25, Per: 30, FM: 40, Soc: 20 },
    competences: { Vigilance: 40, Discipline: 45, Intuition: 35, Navigation: 30, 'Navigation (Pistage)': 35, 'Maîtrise psychique': 45, Réflexes: 30, Discrétion: 30 }, // p. 114
    armure: 0, armes: ['bec-ou-griffes-psyber-eagle'], resolution: null,
    critiquesMaxFixe: 2, // p. 114 : 2 blessures critiques imprimées (= bonus d'E 2)
    cout: 10000, disponibilite: 'Rare', // tableau FAMILIARS p. 111 : 10 000 Solars, Scarce
    armesProfil: [
      { id: 'bec-ou-griffes-psyber-eagle', competence: 'Mêlée (Mains nues)', valeur: 20, degatsBase: 0, ajouteBF: true, portee: 'immediate' } // p. 114 : 2 + DR imprimés = 0 + bonus de F 2
    ],
    traitsTexte: 'Instincts de familier : Soutien, Prudent (p. 110). Rôdeur : en Navigation (Pistage), aucun test de Discrétion n\'est requis pour rester indétecté de la proie poursuivie (p. 114). Tampon Warp : le familier peut subir à la place de son maître les conséquences d\'un jet sur la table des Périls du Warp (p. 114, 165 du livre de base).',
    notes: 'Aigle génétiquement béni, peut représenter un psyber-corbeau ou une psyber-chouette (p. 111, 114). Coût 10 000 solars, Rare (tableau p. 111).',
    source: src(114)
  },
  {
    id: 'razorwing', nom: 'Razorwing', nomEn: 'Razorwing', dossier: 'Inquisition Joueur / Familiers',
    modeFamilier: 'familier-inquisition', categorieFamilier: 'familier',
    kind: 'PNJ', role: 'troupe', camp: 'ennemi', taille: 'moyenne', vitesse: 'normale',
    // p. 115 : CC 35 CT 15 F 20 E 20 Ag 40 Int 10 Per 35 FM 15 Soc 10 ; armure 1, blessures 7 (formule), critiques 2 = BE, initiative 7 = formule, vitesse « normale, vol », encombrement 4
    carac: { CC: 35, CT: 15, F: 20, E: 20, Ag: 40, Int: 10, Per: 35, FM: 15, Soc: 10 },
    competences: { Athlétisme: 30, Vigilance: 40, 'Vigilance (Vue)': 45, Mêlée: 40, 'Mêlée (Mains nues)': 45, Navigation: 15, 'Navigation (Pistage)': 20, Présence: 20, 'Présence (Intimidation)': 25, Réflexes: 45, Discrétion: 45, 'Discrétion (Déplacement silencieux)': 50 }, // p. 115
    armure: 1, armes: ['morsure-ou-griffe-razorwing'], resolution: null,
    critiquesMaxFixe: 2, // p. 115 : 2 blessures critiques imprimées (= bonus d'E 2)
    cout: 25000, disponibilite: 'Très rare', // tableau FAMILIARS p. 111 : 25 000 Solars, Rare
    armesProfil: [
      { id: 'morsure-ou-griffe-razorwing', competence: 'Mêlée (Mains nues)', valeur: 45, degatsBase: 1, ajouteBF: true, portee: 'immediate' } // p. 115 : 3 + DR imprimés = 1 + bonus de F 2, Pénétrant (2), Inflict (Bleeding)
    ],
    traitsTexte: 'Instincts de familier : Mêlée, Brave (p. 110).',
    notes: 'Grand rapace prédateur d\'envergure ~4 m plongeant sur ses proies ; bec et plumes d\'acier aux bords tranchants comme une lame mono-fil (p. 115). Coût 25 000 solars, Très rare (tableau p. 111).',
    source: src(115)
  },
  {
    id: 'wyvach', nom: 'Wyvach', nomEn: 'Wyvach', dossier: 'Inquisition Joueur / Familiers',
    modeFamilier: 'familier-inquisition', categorieFamilier: 'psyber-familier',
    kind: 'PNJ', role: 'troupe', camp: 'ennemi', taille: 'moyenne', vitesse: 'normale',
    // p. 115 : CC 30 CT 5 F 30 E 30 Ag 25 Int 15 Per 25 FM 30 Soc 10 ; armure 1, blessures 12 (formule), critiques 3 = BE, initiative 4 = formule, vitesse « normale, vol », encombrement 6
    carac: { CC: 30, CT: 5, F: 30, E: 30, Ag: 25, Int: 15, Per: 25, FM: 30, Soc: 10 },
    competences: { Athlétisme: 35, Vigilance: 30, 'Vigilance (Goût)': 35, 'Vigilance (Psyniscience)': 35, Discipline: 35, 'Discipline (Psychique)': 40, Intuition: 30, Mêlée: 35, 'Mêlée (Mains nues)': 40, Navigation: 20, 'Navigation (Pistage)': 25, 'Navigation (Warp)': 25, 'Présence (Intimidation)': 40, 'Maîtrise psychique': 35, Réflexes: 35, Discrétion: 35, 'Discrétion (Déplacement silencieux)': 45 }, // p. 115 ; coquille imprimée « Presence, (Intimidation) 40 » -> 'Présence (Intimidation)': 40
    armure: 1, armes: ['morsure-ou-griffe-wyvach'], resolution: null,
    critiquesMaxFixe: 3, // p. 115 : 3 blessures critiques imprimées (= bonus d'E 3)
    cout: 35000, disponibilite: 'Exotique', // tableau FAMILIARS p. 111 : 35 000 Solars, Exotic
    armesProfil: [
      { id: 'morsure-ou-griffe-wyvach', competence: 'Mêlée (Mains nues)', valeur: 40, degatsBase: 1, ajouteBF: true, portee: 'immediate' } // p. 115 : 4 + DR imprimés = 1 + bonus de F 3, Pénétrant (2)
    ],
    traitsTexte: 'Instincts de familier : Mêlée, Brave (p. 110). Psyber-familier naturel : Force Mentale +5 (inclus ci-dessus) et +20 FM max, bénéficie des avantages psyber-familier (p. 107) et peut acheter les talents psyber (p. 115).',
    notes: 'Reptile volant de la taille d\'un grand aigle, aussi empathique qu\'un Gyrinx, puissant psyber-familier (p. 115). Coquille imprimée p. 115 : « Presence, (Intimidation) 40 » lu comme la spécialisation Présence (Intimidation) à 40. Coût 35 000 solars, Exotique (tableau p. 111).',
    source: src(115)
  }
].map(figer));

/**
 * Les 11 augmetiques Cyber-Familier, p. 105-106 (titres et coûts imprimés entre
 * parenthèses) : réservées aux cyber-familiers, chacune compte dans la limite
 * d'augmetiques du familier (p. 105). Coûts en affichage seul.
 */
export const AUGMETIQUES_CYBER_FAMILIER = Object.freeze([
  figer({ id: 'auto-medicae-suite', nom: 'Suite auto-medicae', nomEn: 'Auto-Medicae Suite', cout: 3000, resume: 'Aide à un personnage avec une compétence Médecine plus élevée compte comme deux aides (Avantage + bonus +10) ; si le familier a la meilleure Médecine, Aider ne donne pas Avantage mais chaque aide après la première donne +10 (p. 105).', source: src(105) }),
  figer({ id: 'auxiliary-behavioural-cogitator', nom: 'Cogitateur comportemental auxiliaire', nomEn: 'Auxiliary Behavioural Cogitator', cout: 5000, resume: 'En action gratuite, le maître ordonne au familier de changer ses instincts de Combat ou de Préservation contre n\'importe lesquels (table p. 110) (p. 105).', source: src(105) }),
  figer({ id: 'chain-maw', nom: 'Gueule-chaîne', nomEn: 'Chain-Maw', cout: 1800, resume: 'Mâchoires remplacées par des structures d\'acier à pistons aux dents de tronçonneuse miniatures : l\'attaque de morsure gagne +2 dégâts et les traits Bruyante et Déchirant (2) ; interdit aux familiers de taille minuscule (p. 105).', source: src(105) }),
  figer({ id: 'data-archive', nom: 'Archive de données', nomEn: 'Data Archive', cout: 800, resume: 'Banques de mémoire sur un sujet choisi (spécialisation d\'Erudition) : tant que le maître y a accès, Avantage et +20 aux tests sur ce sujet ; achat multiple possible avec une nouvelle spécialisation à chaque fois (p. 106).', source: src(106) }),
  figer({ id: 'discreet-storage', nom: 'Stockage discret', nomEn: 'Discreet Storage', cout: 2000, resume: 'Organes déplacés créant une cavité dissimulée (arme digitale pour un minuscule, pistolet enc 1 pour un petit, fusil enc 2 pour un moyen, arme lourde enc 3 pour un grand) ; indétectable à un coup d\'œil, mais repérable automatiquement par un scanner auspex ou avec un test de Vigilance Intermédiaire (+0) ; second achat ajoutant un bouclier anti-détection, exigeant alors un test de Vigilance Très ardu (-30) à l\'inspection physique ou de Tech (Sécurité) Ardu (-20) au scanner (p. 106).', source: src(106) }),
  figer({ id: 'mounted-weapon', nom: 'Arme montée', nomEn: 'Mounted Weapon', cout: 1500, resume: 'Interface et monture pour une arme à distance (achetée séparément) avec assez de munitions pour 1 rechargement automatique ; encombrement de l\'arme limité à la moitié du bonus de F du familier (arrondi sup), pas d\'arme Lourde, trait Discret annulé ; arme choisie avant la mission (p. 106).', source: src(106) }),
  figer({ id: 'pheromone-tracer', nom: 'Traceur de phéromones', nomEn: 'Pheromone Tracer', cout: 5000, resume: 'Variante IPG (p. 106, aussi sur le Cyber-Mastiff p. 112, distincte du Guide Mechanicus p. 118) : alerte le maître sur certaines phéromones programmées (peur, agression...) avec Avantage aux tests d\'Intuition pertinents, stocke le profil de 20 individus suivables à grande distance avec Avantage et +2 DR à Vigilance (Odorat) (p. 106).', source: src(106) }),
  figer({ id: 'rite-of-quickening', nom: 'Rite d\'accélération', nomEn: 'Rite of Quickening', cout: 3000, resume: 'Fibres nerveuses synthétiques et matrices de cogitation : +1 au score d’Init. ; achat multiple possible jusqu\'au bonus d\'Agilité du familier, seule la première compte dans la limite d\'augmetiques (p. 106).', source: src(106) }),
  figer({ id: 'rite-of-solar-nourishment', nom: 'Rite de nourriture solaire', nomEn: 'Rite of Solar Nourishment', cout: 2500, resume: 'Panneaux photo-voltaïques sur la carrosserie : à la lumière du soleil, les coûts d\'entretien du familier sont réduits de moitié (p. 106).', source: src(106) }),
  figer({ id: 'silent-running', nom: 'Marche silencieuse', nomEn: 'Silent Running', cout: 6000, resume: 'Membres et implants rendus quasi silencieux : Avantage aux tests de Discrétion (p. 106).', source: src(106) }),
  figer({ id: 'surveillance-auspex', nom: 'Auspex de surveillance', nomEn: 'Surveillance Auspex', cout: 4000, resume: 'Capteurs reliés à un cogitateur enregistrant jusqu\'à 15 h d\'audio/vidéo granuleux : second achat possible (hors limite d\'augmetiques) améliorant la clarté et ajoutant les effets d\'un auspex et de longue-vue (p. 145, 149 du livre de base) (p. 106).', source: src(106) })
]);

/**
 * Les 14 Talents de Familier, hors XP (decision MJ) : 7 généraux p. 103-104 et
 * 7 Psyber p. 108. Schéma : `{ id, nom, nomEn, categorie, prerequis, etats?, resume, source }`.
 * Aucun champ XP n'est posé sur ces entrées.
 */
export const TALENTS_FAMILIERS_INQUISITION = Object.freeze([
  // --- Talents généraux, p. 103-104 ---
  figer({ id: 'entwined-fates', nom: 'Destinées liées', nomEn: 'Entwined Fates', categorie: 'general', prerequis: null, resume: 'Tant qu\'il reste en ligne de vue de son maître, le familier peut dépenser ou brûler les points de Destin de son maître (p. 103).', source: src(103) }),
  figer({ id: 'indomitable', nom: 'Indomptable', nomEn: 'Indomitable', categorie: 'general', prerequis: null, resume: 'Pris plusieurs fois, au maximum jusqu\'au bonus d\'Endurance du familier : il ignore les premières blessures critiques à hauteur du nombre de fois où le talent est pris (p. 103).', source: src(103) }),
  figer({ id: 'inflicting-attack', nom: 'Attaque afflictive', nomEn: 'Inflicting Attack', categorie: 'general', prerequis: 'pris à la création du familier, ou +500 solars pour un cyber-familier', etats: ['sonne', 'empoisonne', 'enflamme', 'hemorragique', 'entrave'], resume: 'Une attaque du familier inflige un état au choix : galvanique (sonné), venimeuse (empoisonné), thermique (enflammé), exsanguinante (hémorragique) ou toile (entravé) ; pour un cyber-familier, compte dans sa limite d\'augmetiques, prenable pour chaque attaque et deux fois pour la même (le maître choisit l\'effet avant la prochaine mission et peut le changer pendant un repos ou un temps libre) (p. 103).', source: src(103) }),
  figer({ id: 'judge-of-character', nom: 'Juge de caractère', nomEn: 'Judge of Character', categorie: 'general', prerequis: null, resume: 'À l\'achat, choisir un trait descriptif (menteur, riche, usager de drogues...) ; en présence d\'une personne possédant ce trait, le familier le signale subtilement à son maître (p. 103).', source: src(103) }),
  figer({ id: 'natural-implements', nom: 'Armes naturelles', nomEn: 'Natural Implements', categorie: 'general', prerequis: 'uniquement à la création du familier', resume: 'Le familier gagne une attaque : Mêlée (Mains nues), 2 + BF + DR de dégâts ; achat supplémentaire possible pour ajouter un trait à l\'attaque (Défensif, Allonge, Déchirant (1), Discret ou Lancer (courte)) (p. 103).', source: src(103) }),
  figer({ id: 'rite-of-fortification', nom: 'Rite de fortification', nomEn: 'Rite of Fortification', categorie: 'general', prerequis: 'dépenser 500 solars à chaque fois que le talent est pris', resume: 'Plaques d\'armure sous la peau ou boulonnées : +1 armure ; prenable jusqu\'au bonus de Force du familier, chaque achat après le premier applique -5 cumulatif à l\'Agilité (p. 104).', source: src(104) }),
  figer({ id: 'uncanny-bond', nom: 'Lien singulier', nomEn: 'Uncanny Bond', categorie: 'general', prerequis: null, resume: 'Quand le familier Aide son maître à un test, il compte comme une source d\'Avantage supplémentaire (p. 189 du livre de base) (p. 104).', source: src(104) }),
  // --- Talents Psyber, p. 108 ---
  figer({ id: 'abhor-the-witch', nom: 'Abhorre la sorcière', nomEn: 'Abhor the Witch', categorie: 'psyber', prerequis: null, resume: 'Le familier donne +10 à toutes les tentatives de son maître pour abjurer le sorcier (p. 163 du livre de base) (p. 108).', source: src(108) }),
  figer({ id: 'borrow-senses', nom: 'Emprunt des sens', nomEn: 'Borrow Senses', categorie: 'psyber', prerequis: null, resume: 'En action gratuite, le psyker perçoit par tous les sens du familier aussi longtemps qu\'il le souhaite, mais ses tests de Vigilance et de Réflexes subissent -20 tant qu\'il emprunte ces sens, et les tests de Vigilance où ces sens non humains sont pertinents subissent aussi -20 (p. 108).', source: src(108) }),
  figer({ id: 'castigating-echoes', nom: 'Échos cinglants', nomEn: 'Castigating Echoes', categorie: 'psyber', prerequis: 'le maître doit posséder le talent Châtiment psychique (livre de base p. 114)', resume: 'Quand le psyker remporte un test de FM opposé pour résister à un pouvoir psychique, il peut infliger à la place des blessures un état que les attaques ou capacités du familier pourraient infliger (p. 356 du livre de base) (p. 108).', source: src(108) }),
  figer({ id: 'purgation-aide', nom: 'Aide à la purgation', nomEn: 'Purgation Aide', categorie: 'psyber', prerequis: null, resume: 'Avantage aux tests de Purgation du maître (p. 163 du livre de base) ; le familier subit 1 blessure par Charge Warp dissipée de cette façon (p. 108). Second achat : étend l\'Avantage aux jets sur la table des Phénomènes psychiques avant d\'ajouter la Charge Warp (p. 108).', source: src(108) }),
  figer({ id: 'soul-ground', nom: 'Sol d\'âme', nomEn: 'Soul-Ground', categorie: 'psyber', prerequis: null, resume: 'À la fin de chaque tour, le maître du familier perd 1 Charge Warp ; la Charge Warp des pouvoirs soutenus ne peut être retirée tant que le pouvoir est actif (p. 108).', source: src(108) }),
  figer({ id: 'warp-buffer', nom: 'Tampon Warp', nomEn: 'Warp Buffer', categorie: 'psyber', prerequis: null, resume: 'Si le maître doit lancer sur la table des Périls du Warp (p. 165 du livre de base), le familier peut être désigné comme cible des résultats à sa place (p. 108).', source: src(108) }),
  figer({ id: 'warp-relay', nom: 'Relais Warp', nomEn: 'Warp Relay', categorie: 'psyber', prerequis: null, resume: 'Lors d\'un pouvoir psychique, le maître peut le lancer avec le familier comme point d\'origine ; au-delà de la longue portée, la difficulté du test de Maîtrise psychique augmente (-10 dans une cité-ruche, -20 à l\'échelle d\'un continent, etc.) (p. 108).', source: src(108) })
]);
