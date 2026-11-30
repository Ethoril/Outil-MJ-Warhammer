/**
 * Imperium Maledictum : bestiaire de l'Adeptus Mechanicus GM's Guide (Guide Mechanicus MJ) —
 * 14 statblocks : Menaces du Secteur (Tech-Spawn p. 181, Salvager Hearthkyn p. 183,
 * Mercenaire vasarii p. 190) et Annexe PNJ (Heretek p. 200, Navigator impérial et Tech-adepte
 * p. 201, Électro-prêtre et Enginseer p. 202, Lexmécanicien et Transmécanicien p. 203,
 * Artisan et Génétor p. 204, Logis et Magos p. 205).
 * Module de données pur : 0 import, aucun accès au DOM.
 *
 * Chaque valeur de jeu est relevée telle qu'imprimée (page PDF = page imprimée, citée dans
 * `source`) : caractéristiques CC CT F E Ag Int Per FM Soc (WS BS Str Tgh Ag Int Per Wil Fel),
 * armure, blessures, blessures critiques, initiative, vitesse, résolution, compétences,
 * attaques et pouvoirs psychiques. Aucune valeur inventée, aucun texte du livre recopié :
 * `traitsTexte`/`notes`/`resume` sont des paraphrases courtes en français. Yards = mètres, même valeur.
 *
 * Schéma d'un profil (champs facultatifs absents = lus comme vides), identique à bestiaire-core-1.js :
 * `{ id, nom, nomEn, dossier, kind: 'PNJ', role, camp: 'ennemi', taille, vitesse,
 *    carac, competences, armure, champForce?, armes, armesProfil?, resolution, destinMax?,
 *    blessuresMaxFixe?, critiquesMaxFixe?, initiativeFixe?, psyker?, traitsTexte, notes, source }`.
 * - `role` : 'troupe' | 'elite' | 'chef' (Troop / Elite / Leader).
 * - `taille` : 'moyenne' (Medium) pour les 14 profils.
 * - `vitesse` : 'normale', sauf le Mercenaire vasarii 'rapide' (Fast, p. 190).
 * - Formules p. 88 : pour les 14 statblocks, blessures, critiques et initiative imprimées
 *   correspondent à la formule (aucun champ `...Fixe` renseigné).
 * - Armures aléatoires imprimées : Tech-Spawn « 1 + 1d5 » (p. 181, Possessions : aucune) → armure 1
 *   retenue et note dans `notes`, le 1d5 est lancé à chaque attaque subie ; Navigator « 1+1d10 »
 *   (p. 201, champ réfracteur en Possessions) → armure 1 retenue et `champForce` renseigné
 *   (protection 1d10, surcharge 10, p. 142), le 1d10 est lancé à chaque attaque subie.
 * - `armes` : ids d'armes des catalogues ARMES_CORE, ARMES_MECHANICUS, ARMES_BESTIAIRE_CORE_1,
 *   ou ARMES_BESTIAIRE_MECHANICUS_MJ ci-dessous pour les attaques propres à ces statblocks.
 * - `armesProfil` : attaques imprimées `{ id, competence, valeur, degatsBase, ajouteBF, portee,
 *   traits?, warpRating?, note? }` ; pour la mêlée, `degatsBase` est la partie hors bonus de F
 *   (le livre imprime « X + SL » avec le bonus de F inclus, p. 316).
 * - `psyker` : `{ assermente, seuilWarpBonus, pouvoirs }` (p. 161-163) ; le Seuil Warp imprimé
 *   (12 = 2 x bonus de FM 6, Navigator p. 201) = 2 × bonus de FM (assermenté, p. 115) + `seuilWarpBonus` ;
 *   `pouvoirs` = ids des catalogues pouvoirs-core-1.js / pouvoirs-core-2.js.
 */
const t = (id, valeur) => (valeur === undefined ? { id } : { id, valeur });
const figer = o => {
  if (o && typeof o === 'object' && !Object.isFrozen(o)) {
    for (const v of Object.values(o)) figer(v);
    Object.freeze(o);
  }
  return o;
};

const LIVRE = 'Mechanicus MJ';
const src = p => `${LIVRE} p. ${p}`;

/**
 * Armes propres aux statblocks de ce bestiaire, absentes des armureries existantes
 * (ARMES_CORE, ARMES_MECHANICUS, ARMES_BESTIAIRE_CORE_1) : attaques du Tech-Spawn (p. 181),
 * armes kin (p. 183), armes du Mercenaire vasarii (p. 190) et armements ésotériques de
 * l'Heretek (p. 200).
 * Schéma d'arme de profils.js : `{ id, nom, type, specialisation, degatsBase, ajouteBF,
 * portee, chargeur, traits, source }` (+ `nomEn`, `resume` en paraphrase courte).
 * `chargeur` : non imprimé dans les statblocks -> null. Mêlée : dégâts imprimés = base + bonus de F.
 */
export const ARMES_BESTIAIRE_MECHANICUS_MJ = Object.freeze({
  'ballistiques-tech-spawn': figer({ id: 'ballistiques-tech-spawn', nom: 'Ballistiques de Tech-Spawn', nomEn: 'Tech-Spawn Ballistics', type: 'tir', specialisation: 'Tir (Arme longue)', degatsBase: 6, ajouteBF: false, portee: 'longue', chargeur: null, traits: [t('loud'), t('rapid-fire', 3)], resume: 'Tir de ferraille démoniaque : 6 + DR, longue portée, bruyant, Tir rapide (3) (p. 181).', source: src(181) }),
  'griffes-tech-spawn': figer({ id: 'griffes-tech-spawn', nom: 'Griffes de Tech-Spawn', nomEn: 'Tech-Spawn Claws', type: 'melee', specialisation: 'Mêlée (Mains nues)', degatsBase: 0, ajouteBF: true, portee: 'immediate', chargeur: null, traits: [t('inflict', 'hemorragique'), t('penetrating', 2)], resume: 'Griffes de la créature : 7 + DR imprimés pour F 70 (0 + bonus de F 7), saignement et Pénétrant (2) (p. 181).', source: src(181) }),
  'tronconneuses-infernales': figer({ id: 'tronconneuses-infernales', nom: 'Tronçonneuses infernales', nomEn: 'Infernal Chainsaws', type: 'melee', specialisation: 'Mêlée (Mains nues)', degatsBase: 3, ajouteBF: true, portee: 'immediate', chargeur: null, traits: [t('loud'), t('rend', 2)], resume: 'Membres en tronçonneuses (mutation 3-4 p. 181) : 10 + DR imprimés pour F 70 (3 + bonus de F 7), bruyant, Déchirant (2) (p. 181).', source: src(181) }),
  'flammes-de-forge': figer({ id: 'flammes-de-forge', nom: 'Flammes de forge', nomEn: 'Forge Flames', type: 'tir', specialisation: 'Tir (Lancer)', degatsBase: 6, ajouteBF: false, portee: 'moyenne', chargeur: null, traits: [t('inflict', 'enflamme')], resume: 'Poumons démoniaques (mutation 5-6 p. 181) : souffle de flammes, 6 + DR, portée moyenne, enflamme la cible (p. 181).', source: src(181) }),
  'bolter-autoch': figer({ id: 'bolter-autoch', nom: 'Bolter autoch', nomEn: 'Autoch-Pattern Bolter', type: 'tir', specialisation: 'Tir (Arme longue)', degatsBase: 8, ajouteBF: false, portee: 'longue', chargeur: null, traits: [t('loud'), t('penetrating', 4), t('rapid-fire', 2), t('reliable'), t('spread'), t('two-handed')], resume: 'Bolter autoch des salvagers kin : 8 + DR, longue portée, Pénétrant (4), Tir rapide (2), fiable, dispersion, deux mains ; chargeur non imprimé (p. 183).', source: src(183) }),
  'pistolet-ion': figer({ id: 'pistolet-ion', nom: 'Pistolet ionique', nomEn: 'Ion Pistol', type: 'tir', specialisation: 'Tir (Pistolet)', degatsBase: 7, ajouteBF: false, portee: 'moyenne', chargeur: null, traits: [t('rend', 2), t('supercharge', 4)], resume: 'Pistolet à ions xenos des salvagers : 7 + DR, portée moyenne, Déchirant (2), Supercharge (4) ; chargeur non imprimé (p. 183).', source: src(183) }),
  'hache-plasma': figer({ id: 'hache-plasma', nom: 'Hache à plasma', nomEn: 'Plasma Axe', type: 'melee', specialisation: 'Mêlée (Une main)', degatsBase: 3, ajouteBF: true, portee: 'immediate', chargeur: null, traits: [t('penetrating', 3), t('rend', 1)], resume: 'Hache à plasma des salvagers : 7 + DR imprimés pour F 40 (3 + bonus de F 4), Pénétrant (3), Déchirant (1) (p. 183).', source: src(183) }),
  'couteau-plasma': figer({ id: 'couteau-plasma', nom: 'Couteau à plasma', nomEn: 'Plasma Knife', type: 'melee', specialisation: 'Mêlée (Une main)', degatsBase: 0, ajouteBF: true, portee: 'immediate', chargeur: null, traits: [t('penetrating', 3)], resume: 'Couteau à plasma des salvagers : 4 + DR imprimés pour F 40 (0 + bonus de F 4), Pénétrant (3) (p. 183).', source: src(183) }),
  'fusil-a-pompe-infernal': figer({ id: 'fusil-a-pompe-infernal', nom: 'Fusil à pompe (cartouches infernales)', nomEn: 'Combat Shotgun (Inferno Shells)', type: 'tir', specialisation: 'Tir (Arme longue)', degatsBase: 6, ajouteBF: false, portee: 'moyenne', chargeur: null, traits: [t('inflict', 'enflamme'), t('inflict', 'a-terre'), t('loud'), t('spread'), t('two-handed')], resume: 'Fusil à pompe des Vasarii chargé en cartouches infernales : 6 + DR, portée moyenne, enflamme et met à terre, bruyant, dispersion, deux mains ; chargeur non imprimé (p. 190).', source: src(190) }),
  'lame-chantante': figer({ id: 'lame-chantante', nom: 'Lame chantante', nomEn: 'Singing Blade', type: 'melee', specialisation: 'Mêlée (Une main)', degatsBase: 4, ajouteBF: true, portee: 'immediate', chargeur: null, traits: [t('loud'), t('penetrating', 4), t('rend', 2)], resume: 'Lame vibrante des Vasarii : 9 + DR imprimés pour F 50 (4 + bonus de F 5), bruyante, Pénétrant (4), Déchirant (2) (p. 190).', source: src(190) }),
  'globule-acide-biologique': figer({ id: 'globule-acide-biologique', nom: 'Globule d’acide biologique', nomEn: 'Bio-Acid Globule', type: 'melee', specialisation: 'Mêlée (Mains nues)', degatsBase: 0, ajouteBF: true, portee: 'immediate', chargeur: null, traits: [t('close'), t('rend', 3), t('subtle')], resume: 'Augmétique caché des Vasarii : 5 + DR imprimés pour F 50 (0 + bonus de F 5), Rapprochée, Déchirant (3), discret ; la zone devient un danger mineur 3 rounds, une fois par 24 h (p. 190).', source: src(190) }),
  'lash-prehensile': figer({ id: 'lash-prehensile', nom: 'Fouet préhensile', nomEn: 'Prehensile Lash', type: 'melee', specialisation: 'Mêlée (Une main)', degatsBase: 0, ajouteBF: true, portee: 'immediate', chargeur: null, traits: [t('inflict', 'entrave'), t('reach'), t('subtle')], resume: 'Augmétique caché des Vasarii : 5 + DR imprimés pour F 50 (0 + bonus de F 5), entrave, allonge, discret (p. 190).', source: src(190) }),
  'griffes-retractables': figer({ id: 'griffes-retractables', nom: 'Griffes rétractables', nomEn: 'Retractable Claws', type: 'melee', specialisation: 'Mêlée (Mains nues)', degatsBase: 0, ajouteBF: true, portee: 'immediate', chargeur: null, traits: [t('rend', 1), t('subtle')], resume: 'Augmétique caché des Vasarii : 5 + DR imprimés pour F 50 (0 + bonus de F 5), Déchirant (1), discret (p. 190).', source: src(190) }),
  'arme-esoterique-distance': figer({ id: 'arme-esoterique-distance', nom: 'Armement ésotérique (tir)', nomEn: 'Esoteric Weaponry (Ranged)', type: 'tir', specialisation: 'Tir (Arme longue)', degatsBase: 9, ajouteBF: false, portee: 'longue', chargeur: null, traits: [t('loud'), t('supercharge', 2), t('unstable')], resume: 'Arme ésotérique de l’Heretek : 9 + DR, longue portée, bruyante, Supercharge (2), instable ; chargeur non imprimé (p. 200).', source: src(200) }),
  'arme-esoterique-melee': figer({ id: 'arme-esoterique-melee', nom: 'Armement ésotérique (mêlée)', nomEn: 'Esoteric Weaponry (Melee)', type: 'melee', specialisation: 'Mêlée (Deux mains)', degatsBase: 2, ajouteBF: true, portee: 'immediate', chargeur: null, traits: [t('two-handed'), t('unstable')], resume: 'Arme ésotérique de l’Heretek : 6 + DR imprimés pour F 40 (2 + bonus de F 4), deux mains, instable (p. 200).', source: src(200) })
});

/**
 * Les 14 statblocks du Guide Mechanicus MJ (p. 181, 183, 190, 200-205), dans l’ordre du livre.
 * Chaque profil passe `validerProfil(normaliserProfil(p)) === []` (test unitaire associé).
 */
export const BESTIAIRE_MECHANICUS_MJ = Object.freeze([
  {
    id: 'tech-spawn', nom: 'Rejeton technologique', nomEn: 'Tech-Spawn', dossier: 'Mechanicus MJ / Menaces du Secteur',
    kind: 'PNJ', role: 'elite', camp: 'ennemi', taille: 'moyenne', vitesse: 'normale',
    // p. 181 : CC 50 CT 50 F 70 E 70 Ag 40 Int 20 Per 20 FM 40 Soc 20 ; armure « 1 + 1d5 » (1 retenu, note), blessures 25, critiques 1, initiative 6, vitesse normale, résolution 3
    carac: { CC: 50, CT: 50, F: 70, E: 70, Ag: 40, Int: 20, Per: 20, FM: 40, Soc: 20 },
    competences: { 'Athlétisme (Force)': 80, 'Vigilance (Psyniscience)': 40, 'Intuition (Alentours)': 25, 'Présence (Intimidation)': 60, 'Tech (Sécurité)': 40 }, // p. 181
    armure: 1, armes: ['ballistiques-tech-spawn', 'griffes-tech-spawn', 'tronconneuses-infernales', 'flammes-de-forge'], resolution: 3,
    armesProfil: [
      { id: 'ballistiques-tech-spawn', competence: 'Tir (Arme longue)', valeur: 50, degatsBase: 6, ajouteBF: false, portee: 'longue' }, // p. 181
      { id: 'griffes-tech-spawn', competence: 'Mêlée (Mains nues)', valeur: 50, degatsBase: 0, ajouteBF: true, portee: 'immediate' }, // 7 + SL imprimés = 0 + bonus de F 7, p. 181
      { id: 'tronconneuses-infernales', competence: 'Mêlée (Mains nues)', valeur: 50, degatsBase: 3, ajouteBF: true, portee: 'immediate' }, // 10 + SL imprimés = 3 + bonus de F 7, p. 181
      { id: 'flammes-de-forge', competence: 'Tir (Lancer)', valeur: 50, degatsBase: 6, ajouteBF: false, portee: 'moyenne' } // p. 181
    ],
    traitsTexte: 'Forme de ferraille : à l’invocation, 1d10 ou au choix détermine la mutation (1-2 : tests de Tech à proximité à Désavantage ; 3-4 : membres en tronçonneuses infernales ; 5-6 : poumons crachant des flammes de forge ; 7-8 : vitesse Rapide ; 9-0 : quand blessé par une attaque, inflige Empoisonné à toutes les créatures à courte portée) (p. 181). Démon mineur : à chaque attaque subie, son armure est de 1d5+1 (p. 181). Source de Corruption : voir le Tech-Spawn = exposition mineure, test Intermédiaire (+0) de Discipline (Psychique) contre 1 point de Corruption, chaque DR réduit le gain de 1 ; contact physique = exposition modérée, test Intermédiaire (+0) d’Endurance contre 2 points, chaque DR réduit d’autant (p. 181).',
    notes: 'Armure imprimée « 1 + 1d5 » (p. 181) : valeur fixe 1 retenue, le 1d5 est lancé à chaque attaque subie (trait Démon mineur, p. 181). Possessions : aucune (p. 181).',
    source: src(181)
  },
  {
    id: 'salvager-hearthkyn', nom: 'Salvager Hearthkyn', nomEn: 'Hearthkyn Salvager', dossier: 'Mechanicus MJ / Menaces du Secteur',
    kind: 'PNJ', role: 'elite', camp: 'ennemi', taille: 'moyenne', vitesse: 'normale',
    // p. 183 : CC 40 CT 40 F 40 E 60 Ag 40 Int 50 Per 30 FM 40 Soc 40 ; armure 4, blessures 20, critiques 1, initiative 7, vitesse normale, résolution 3
    carac: { CC: 40, CT: 40, F: 40, E: 60, Ag: 40, Int: 50, Per: 30, FM: 40, Soc: 40 },
    competences: { Dextérité: 50, Endurance: 65, 'Logique (Évaluation)': 60, Navigation: 60, Mêlée: 50, Tir: 50, 'Rapport (Tromperie)': 50, Tech: 60 }, // p. 183
    armure: 4, armes: ['bolter-autoch', 'pistolet-ion', 'hache-plasma', 'couteau-plasma'], resolution: 3,
    armesProfil: [
      { id: 'bolter-autoch', competence: 'Tir (Arme longue)', valeur: 50, degatsBase: 8, ajouteBF: false, portee: 'longue' }, // p. 183
      { id: 'pistolet-ion', competence: 'Tir (Pistolet)', valeur: 50, degatsBase: 7, ajouteBF: false, portee: 'moyenne' }, // p. 183
      { id: 'hache-plasma', competence: 'Mêlée (Une main)', valeur: 50, degatsBase: 3, ajouteBF: true, portee: 'immediate' }, // 7 + SL imprimés = 3 + bonus de F 4, p. 183
      { id: 'couteau-plasma', competence: 'Mêlée (Une main)', valeur: 50, degatsBase: 0, ajouteBF: true, portee: 'immediate' } // 4 + SL imprimés = 0 + bonus de F 4, p. 183
    ],
    traitsTexte: 'Équipage endurci de Kirv : chaque salvager a deux compétences supplémentaires parmi une liste (Dextérité (Désamorçage) 50, Intuition (Humains) 40, Linguistique (Haut Gothique) 60, Erudition (Secteur) 60, Médecine (Kin) 60, Navigation (Pistage) 70, Pilotage (Vaisseau mineur) 50, Rapport (Marchandage) 50, Discrétion (Déplacement silencieux) 50, Tech (Ingénierie) 70, Tech (Sécurité) 70) (p. 183). Garde du butin : +2 à la Résolution quand il défend une ressource revendiquée par les Kin (p. 183).',
    notes: 'Possessions : icône ancestrale, combi-outil, armure de Hearthkyn scellée pour le vide, acte de revendication (p. 183).',
    source: src(183)
  },
  {
    id: 'vasarii-mercenary', nom: 'Mercenaire vasarii', nomEn: 'Vasarii Mercenary', dossier: 'Mechanicus MJ / Menaces du Secteur',
    kind: 'PNJ', role: 'chef', camp: 'ennemi', taille: 'moyenne', vitesse: 'rapide',
    // p. 190 : CC 60 CT 50 F 50 E 50 Ag 60 Int 60 Per 50 FM 60 Soc 40 ; armure 4, blessures 21, critiques 5 (chef = bonus d’E), initiative 11, vitesse rapide, résolution 3
    carac: { CC: 60, CT: 50, F: 50, E: 50, Ag: 60, Int: 60, Per: 50, FM: 60, Soc: 40 },
    competences: { Athlétisme: 55, Discipline: 70, Endurance: 60, Erudition: 65, Médecine: 70, 'Médecine (Interdit, Abhumain)': 80, Mêlée: 70, 'Mêlée (Mains nues)': 75, 'Mêlée (Une main)': 80, Tir: 60, 'Rapport (Tromperie)': 50, 'Réflexes (Esquive)': 70, Discrétion: 65, Tech: 65, 'Tech (Augmétiques)': 70, 'Tech (Ingénierie)': 70 }, // p. 190
    armure: 4, armes: ['fusil-a-pompe-infernal', 'lame-chantante', 'globule-acide-biologique', 'lash-prehensile', 'griffes-retractables'], resolution: 3,
    armesProfil: [
      { id: 'fusil-a-pompe-infernal', competence: 'Tir (Arme longue)', valeur: 60, degatsBase: 6, ajouteBF: false, portee: 'moyenne' }, // p. 190
      { id: 'lame-chantante', competence: 'Mêlée (Une main)', valeur: 80, degatsBase: 4, ajouteBF: true, portee: 'immediate' }, // 9 + SL imprimés = 4 + bonus de F 5, p. 190
      { id: 'globule-acide-biologique', competence: 'Mêlée (Mains nues)', valeur: 75, degatsBase: 0, ajouteBF: true, portee: 'immediate' }, // 5 + SL imprimés = 0 + bonus de F 5, p. 190
      { id: 'lash-prehensile', competence: 'Mêlée (Une main)', valeur: 80, degatsBase: 0, ajouteBF: true, portee: 'immediate' }, // 5 + SL imprimés = 0 + bonus de F 5, p. 190
      { id: 'griffes-retractables', competence: 'Mêlée (Mains nues)', valeur: 75, degatsBase: 0, ajouteBF: true, portee: 'immediate' } // 5 + SL imprimés = 0 + bonus de F 5, p. 190
    ],
    traitsTexte: 'Conçu pour endurer : récupère 1 blessure au début de son tour et ignore le premier coup critique subi à chaque rencontre (p. 190). Chair versatile : en action, test ardu (-20) d’Endurance pour retirer un état Hémorragique ou Exténué de soi-même (p. 190). Deux coups d’avance : après le premier round de mêlée contre un adversaire, Avantage à tous les tests de Mêlée contre lui jusqu’à la fin du combat (p. 190).',
    notes: 'Possessions : auspex, cape caméléoline, combi-outil, vox-caster (p. 190). Globule d’acide biologique : la zone devient un danger mineur pendant 3 rounds, utilisable une fois par 24 h (p. 190).',
    source: src(190)
  },
  {
    id: 'heretek', nom: 'Hérétek', nomEn: 'Heretek', dossier: 'Mechanicus MJ / Annexe PNJ',
    kind: 'PNJ', role: 'elite', camp: 'ennemi', taille: 'moyenne', vitesse: 'normale',
    // p. 200 : CC 40 CT 40 F 40 E 50 Ag 40 Int 60 Per 50 FM 40 Soc 20 ; armure 2, blessures 18, critiques 1, initiative 9, vitesse normale, résolution 2
    carac: { CC: 40, CT: 40, F: 40, E: 50, Ag: 40, Int: 60, Per: 50, FM: 40, Soc: 20 },
    competences: { Endurance: 60, Logique: 70, Erudition: 70, Médecine: 70, Pilotage: 45, Tech: 70, 'Tech (Augmétiques)': 80, 'Tech (Ingénierie)': 80 }, // p. 200
    armure: 2, armes: ['arme-esoterique-distance', 'arme-esoterique-melee'], resolution: 2,
    armesProfil: [
      { id: 'arme-esoterique-distance', competence: 'Tir (Arme longue)', valeur: 40, degatsBase: 9, ajouteBF: false, portee: 'longue' }, // p. 200
      { id: 'arme-esoterique-melee', competence: 'Mêlée (Deux mains)', valeur: 40, degatsBase: 2, ajouteBF: true, portee: 'immediate' } // 6 + SL imprimés = 2 + bonus de F 4, p. 200
    ],
    traitsTexte: 'Sens bioniques : +1 DR à tous les tests de Vigilance (p. 200). Cœur bionique : en action, test Intermédiaire (+0) d’Endurance (Résistance) pour retirer un état Hémorragique de soi-même (p. 200). Méchadendrites hérétiques : combi-outil, lampe torche et armements ésotériques (mêlée et tir) (p. 200). Sabotage : en action, test Intermédiaire (+0) de Tech (spécialisation au choix) en s’interfaçant à un appareil ; succès = appareil désactivé 1 round, +1 round par DR (p. 200). Source de Corruption : contact physique = exposition mineure pour un personnage de l’Adeptus Mechanicus, test Intermédiaire (+0) d’Endurance contre 1 point de Corruption, chaque DR réduit le gain de 1 (p. 200). Spécialisations d’Heretek (p. 200) : investigateur archéotech (Avantage aux tests de Tech interagissant avec l’archéotech, armes Fiables), invocateur de scrapcode (appareils sabotés agissant aléatoirement), xéno-technicien (Avantage aux tests de Tech interagissant avec la technologie xenos choisie, armes Pénétrant (4)), forgeron du Warp (Avantage aux tests de Tech interagissant avec la technologie corrompue par le Warp, appareils sabotés = source de corruption mineure).',
    notes: 'Possessions : robes en haillons, auspex, combi-outil, dataslate de schémas hérétiques, 100 solars (p. 200). La Tétrade de l’Arkifane (p. 181) possède les spécialisations Invocateur de scrapcode et Forgeron du Warp (p. 200).',
    source: src(200)
  },
  {
    id: 'imperial-navigator', nom: 'Navigator impérial', nomEn: 'Imperial Navigator', dossier: 'Mechanicus MJ / Annexe PNJ',
    kind: 'PNJ', role: 'elite', camp: 'ennemi', taille: 'moyenne', vitesse: 'normale',
    // p. 201 : CC 30 CT 30 F 30 E 30 Ag 55 Int 55 Per 60 FM 60 Soc 30 ; armure « 1+1d10 » (1 retenu, note), blessures 15, critiques 1, initiative 11, vitesse normale, résolution 2
    carac: { CC: 30, CT: 30, F: 30, E: 30, Ag: 55, Int: 55, Per: 60, FM: 60, Soc: 30 },
    competences: { 'Vigilance (Psyniscience)': 70, Discipline: 70, 'Discipline (Psychique)': 80, 'Navigation (Warp)': 75, 'Maîtrise psychique': 70, 'Maîtrise psychique (Divination)': 75 }, // p. 201
    armure: 1, champForce: { id: 'champ-refracteur', nom: 'Champ réfracteur', protection: '1d10', overload: 10, actif: true, horsService: false }, // p. 201 (Possessions), p. 142
    armes: ['pistolet-laser', 'baton-de-force'], resolution: 2,
    psyker: { assermente: true, seuilWarpBonus: 0, pouvoirs: ['vision-des-ames', 'chatiment', 'radiesthesie', 'premonition', 'regard-de-voyance', 'beacon', 'nightshroud', 'terrifying-visions'] }, // Seuil Warp 12 = 2 x bonus de FM 6 (p. 201, 163)
    armesProfil: [
      { id: 'pistolet-laser', competence: 'Tir (Pistolet)', valeur: 30, degatsBase: 5, ajouteBF: false, portee: 'moyenne' }, // p. 201
      { id: 'baton-de-force', competence: 'Mêlée (Deux mains)', valeur: 30, degatsBase: 1, ajouteBF: true, portee: 'immediate', note: '4 + DR + Charge Warp imprimés (1 + bonus de F 3 + Charge Warp)' }, // p. 201
      { id: 'chatiment', competence: 'Maîtrise psychique', valeur: 70, degatsBase: 8, ajouteBF: false, portee: 'moyenne', traits: [t('ignore-armure')], warpRating: 2, note: 'Châtiment : 8 + DR, ignore l’armure, Warp Rating 2 (p. 201)' }
    ],
    traitsTexte: 'Psyker abhumain : son troisième œil lui confère des pouvoirs psychiques et un Seuil Warp égal au double de son bonus de FM (12, p. 201). Pouvoirs mineurs : Vision des âmes, Châtiment ; Divination : Radiesthésie, Prémonition, Regard de voyance ; Télépathie : Balise, Voile de nuit, Visions terrifiantes (p. 201). Regard sans paupières : en exposant son œil pinéal, il manifeste ses pouvoirs avec Avantage au prix d’un Warp Rating doublé (p. 201). Sens du Warp : en action, il détecte tout phénomène psychique ou du Warp à longue portée et sa position par rapport à l’Astronomican (p. 201). Seuil Warp 12 (p. 201).',
    notes: 'Armure imprimée « 1+1d10 » (p. 201) : armure de base 1 retenue et champ réfracteur actif (protection 1d10, surcharge 10, p. 142 ; le 1d10 est lancé à chaque attaque subie). Possessions : robes de maison Navis Nobilite, chrono, champ réfracteur, 500 solars (p. 201).',
    source: src(201)
  },
  {
    id: 'tech-adept', nom: 'Tech-adepte', nomEn: 'Tech-Adept', dossier: 'Mechanicus MJ / Annexe PNJ',
    kind: 'PNJ', role: 'troupe', camp: 'ennemi', taille: 'moyenne', vitesse: 'normale',
    // p. 201 : CC 30 CT 30 F 30 E 35 Ag 30 Int 45 Per 30 FM 30 Soc 20 ; armure 1, blessures 12, critiques 0, initiative 6, vitesse normale, résolution 1
    carac: { CC: 30, CT: 30, F: 30, E: 35, Ag: 30, Int: 45, Per: 30, FM: 30, Soc: 20 },
    competences: { Logique: 50, Médecine: 50, Pilotage: 35, Tech: 55 }, // p. 201
    armure: 1, armes: ['pistolet-laser', 'mechadendrite-d-utilite'], resolution: 1,
    armesProfil: [
      { id: 'pistolet-laser', competence: 'Tir (Pistolet)', valeur: 30, degatsBase: 5, ajouteBF: false, portee: 'moyenne' }, // p. 201
      { id: 'mechadendrite-d-utilite', competence: 'Mêlée (Une main)', valeur: 30, degatsBase: 1, ajouteBF: true, portee: 'immediate' } // 4 + SL imprimés = 1 + bonus de F 3, p. 201
    ],
    traitsTexte: 'Initié augmenté : jusqu’à 3 augmétiques installés parmi la liste (bras, jambe, organes sensoriels, système respiratoire, méchadendrite utilitaire) (p. 201).',
    notes: 'Possessions : robes de l’Adeptus Mechanicus, 50 solars (p. 201). Liste des 5 augmétiques imprimée p. 201 : bras augmétique (+1 DR aux tests de F en utilisant ce bras, +1 dégâts en mêlée, +1 armure), jambe augmétique (+1 DR aux tests de F en utilisant cette jambe, +1 armure), système respiratoire (+2 DR aux tests d’Endurance), organes sensoriels (+1 DR aux tests de Vigilance), méchadendrite utilitaire (combi-outil et arme de mêlée) (p. 201).',
    source: src(201)
  },
  {
    id: 'electro-priest', nom: 'Électro-prêtre', nomEn: 'Electro-Priest', dossier: 'Mechanicus MJ / Annexe PNJ',
    kind: 'PNJ', role: 'elite', camp: 'ennemi', taille: 'moyenne', vitesse: 'normale',
    // p. 202 : CC 40 CT 20 F 40 E 40 Ag 50 Int 40 Per 50 FM 50 Soc 50 ; armure 1, blessures 17, critiques 1, initiative 10, vitesse normale, résolution 2
    carac: { CC: 40, CT: 20, F: 40, E: 40, Ag: 50, Int: 40, Per: 50, FM: 50, Soc: 50 },
    competences: { Athlétisme: 50, Discipline: 60, Endurance: 50, Erudition: 50, Présence: 55, 'Réflexes (Acrobatie)': 60, 'Réflexes (Esquive)': 60, Tech: 50 }, // p. 202
    armure: 1, armes: ['gantelets-electrostatiques', 'baton-sangsue-electrique'], resolution: 2,
    armesProfil: [
      { id: 'gantelets-electrostatiques', competence: 'Mêlée (Mains nues)', valeur: 40, degatsBase: 6, ajouteBF: true, portee: 'immediate' }, // 10 + SL imprimés = 6 + bonus de F 4 (Corpuscarii), p. 202
      { id: 'baton-sangsue-electrique', competence: 'Mêlée (Deux mains)', valeur: 40, degatsBase: 4, ajouteBF: true, portee: 'immediate' } // 8 + SL imprimés = 4 + bonus de F 4 (Fulgurites), p. 202
    ],
    traitsTexte: 'Matrice électoo : immunisé à l’état Aveuglé (p. 202). Dévoué de la Force Motrice : appartient à la secte Corpuscarii ou Fulgurite et gagne le trait et l’attaque correspondants (p. 202). Extraction de la Force Motrice (Fulgurite) : +3 armure quand il tue un ennemi ou réussit un succès critique, jusqu’à la fin de la rencontre (p. 202). Déchaînement de la Force Motrice (Corpuscarii) : devient un danger mineur jusqu’à la fin de son prochain tour quand il tue un ennemi ou réussit un succès critique (n’affecte que ses ennemis) (p. 202).',
    notes: 'Possessions : robes d’électro-prêtre, combi-outil, 100 solars (p. 202). Armes de secte : gantelets électrostatiques (Corpuscarii) et bâton sangsue électrique (Fulgurites), profils du Guide Mechanicus p. 74.',
    source: src(202)
  },
  {
    id: 'enginseer', nom: 'Technaugure', nomEn: 'Enginseer', dossier: 'Mechanicus MJ / Annexe PNJ',
    kind: 'PNJ', role: 'elite', camp: 'ennemi', taille: 'moyenne', vitesse: 'normale',
    // p. 202 : CC 35 CT 40 F 45 E 50 Ag 45 Int 60 Per 40 FM 40 Soc 25 ; armure 2, blessures 18, critiques 1, initiative 8, vitesse normale, résolution 2
    carac: { CC: 35, CT: 40, F: 45, E: 50, Ag: 45, Int: 60, Per: 40, FM: 40, Soc: 25 },
    competences: { Logique: 70, 'Logique (Enquête)': 75, Erudition: 70, Pilotage: 55, Tech: 70, 'Tech (Ingénierie)': 80, 'Tech (Sécurité)': 80 }, // p. 202
    armure: 2, armes: ['pistolet-eradication', 'hache-omnissienne-deux-mains'], resolution: 2,
    armesProfil: [
      { id: 'pistolet-eradication', competence: 'Tir (Pistolet)', valeur: 40, degatsBase: 8, ajouteBF: false, portee: 'courte' }, // p. 202
      { id: 'hache-omnissienne-deux-mains', competence: 'Mêlée (Deux mains)', valeur: 35, degatsBase: 6, ajouteBF: true, portee: 'immediate' } // 10 + SL imprimés = 6 + bonus de F 4, p. 202
    ],
    traitsTexte: 'Adepte augmenté : jusqu’à 5 augmétiques installés parmi la liste des Tech-adeptes augmentés (p. 202, liste p. 202). Bénédiction de l’Omnissiah : en action, test Intermédiaire (+0) de Tech (Ingénierie) pour réparer sommairement une machine, retirer un coup critique d’un véhicule ou accorder l’Avantage au prochain test effectué avec la machine (p. 202).',
    notes: 'Possessions : robes de l’Adeptus Mechanicus, auspex, combi-outil, 100 solars (p. 202). Hache omnissienne à deux mains : profil du Guide Mechanicus p. 74 (10 + DR = 6 + bonus de F 4 pour F 45) (p. 202).',
    source: src(202)
  },
  {
    id: 'lexmechanic', nom: 'Lexmécanicien', nomEn: 'Lexmechanic', dossier: 'Mechanicus MJ / Annexe PNJ',
    kind: 'PNJ', role: 'elite', camp: 'ennemi', taille: 'moyenne', vitesse: 'normale',
    // p. 203 : CC 30 CT 35 F 30 E 40 Ag 55 Int 60 Per 60 FM 50 Soc 20 ; armure 2, blessures 16, critiques 1, initiative 11, vitesse normale, résolution 2
    carac: { CC: 30, CT: 35, F: 30, E: 40, Ag: 55, Int: 60, Per: 60, FM: 50, Soc: 20 },
    competences: { Vigilance: 70, Linguistique: 75, Logique: 70, Erudition: 75, Médecine: 70, Tech: 75 }, // p. 203
    armure: 2, armes: ['carabine-stub', 'mains-nues'], resolution: 2,
    armesProfil: [
      { id: 'carabine-stub', competence: 'Tir (Pistolet)', valeur: 35, degatsBase: 7, ajouteBF: false, portee: 'courte' }, // p. 203
      { id: 'mains-nues', competence: 'Mêlée (Mains nues)', valeur: 30, degatsBase: 0, ajouteBF: true, portee: 'immediate' } // 3 + SL imprimés = 0 + bonus de F 3, Inefficace, p. 203
    ],
    traitsTexte: 'Adepte augmenté : jusqu’à 4 augmétiques installés parmi la liste des Tech-adeptes augmentés (p. 203, liste p. 202). Rite de la pensée pure : immunisé à l’état Effrayé (p. 203).',
    notes: 'Possessions : robes de l’Adeptus Mechanicus, dataslate, tomes, servo-crâne utilitaire, nécessaire d’écriture, 100 solars (p. 203). Carabine stub : profil du Guide Mechanicus p. 79 (p. 203).',
    source: src(203)
  },
  {
    id: 'transmechanic', nom: 'Transmécanicien', nomEn: 'Transmechanic', dossier: 'Mechanicus MJ / Annexe PNJ',
    kind: 'PNJ', role: 'elite', camp: 'ennemi', taille: 'moyenne', vitesse: 'normale',
    // p. 203 : CC 35 CT 40 F 35 E 45 Ag 40 Int 60 Per 35 FM 40 Soc 50 ; armure 2, blessures 15, critiques 1, initiative 7, vitesse normale, résolution 2
    carac: { CC: 35, CT: 40, F: 35, E: 45, Ag: 40, Int: 60, Per: 35, FM: 40, Soc: 50 },
    competences: { Vigilance: 50, Linguistique: 70, Logique: 70, Erudition: 70, Navigation: 70, Tech: 70, 'Tech (Sécurité)': 80 }, // p. 203
    armure: 2, armes: ['pistolet-a-arc', 'couteau'], resolution: 2,
    destinMax: 1, // p. 203 : Fidèle de l’Omnissiah, 1 point de Destin (machines et armes à distance Secrets of Mars)
    armesProfil: [
      { id: 'pistolet-a-arc', competence: 'Tir (Pistolet)', valeur: 30, degatsBase: 10, ajouteBF: false, portee: 'moyenne' }, // p. 203
      { id: 'couteau', competence: 'Mêlée (Une main)', valeur: 35, degatsBase: 0, ajouteBF: true, portee: 'immediate' } // 3 + SL imprimés = 0 + bonus de F 3, p. 203
    ],
    traitsTexte: 'Adepte augmenté : jusqu’à 4 augmétiques installés parmi la liste des Tech-adeptes augmentés (p. 203, liste p. 202). Fidèle de l’Omnissiah : 1 point de Destin qu’il peut dépenser en interagissant avec une machine ou en tirant avec une arme Secrets of Mars (p. 203).',
    notes: 'Possessions : robes de l’Adeptus Mechanicus, auspex, combi-outil, data-tether, 100 solars (p. 203). Pistolet à arc : Pénétrant (3) contre les véhicules et cibles mécaniques, Sonné (mineur) sur un coup critique (p. 203, Guide Mechanicus p. 78, 80). Coquille du livre : le pistolet à arc est imprimé Tir (Pistolet) 30 alors que CT vaut 40 — sans compétence Tir, le seuil retombe sur CT (40) (p. 203).',
    source: src(203)
  },
  {
    id: 'artisan', nom: 'Artisan', nomEn: 'Artisan', dossier: 'Mechanicus MJ / Annexe PNJ',
    kind: 'PNJ', role: 'chef', camp: 'ennemi', taille: 'moyenne', vitesse: 'normale',
    // p. 204 : CC 40 CT 40 F 50 E 50 Ag 40 Int 70 Per 70 FM 60 Soc 60 ; armure 1, blessures 21, critiques 5 (chef = bonus d’E), initiative 11, vitesse normale, résolution 3
    carac: { CC: 40, CT: 40, F: 50, E: 50, Ag: 40, Int: 70, Per: 70, FM: 60, Soc: 60 },
    competences: { Vigilance: 80, Dextérité: 60, Discipline: 80, 'Erudition (Culte Mechanicus)': 80, 'Logique (Évaluation)': 75, 'Tech (Augmétiques)': 90, 'Tech (Automates)': 90, 'Tech (Ingénierie)': 90 }, // p. 204
    armure: 1, armes: ['pistolet-eradication', 'mains-nues'], resolution: 3,
    armesProfil: [
      { id: 'pistolet-eradication', competence: 'Tir (Pistolet)', valeur: 40, degatsBase: 8, ajouteBF: false, portee: 'courte' }, // p. 204
      { id: 'mains-nues', competence: 'Mêlée (Mains nues)', valeur: 40, degatsBase: 0, ajouteBF: true, portee: 'immediate' } // 5 + SL imprimés = 0 + bonus de F 5, Inefficace, p. 204
    ],
    traitsTexte: 'Tech-prêtre augmenté : jusqu’à 5 augmétiques installés parmi la liste des Tech-prêtres augmentés (p. 204, liste p. 204). Maître artisan : ses objets et armes équipés et ses augmétiques ont la qualité maître-artisan (+1 DR aux tests qui les utilisent, +2 à la valeur d’armure) ; en 4 heures et sur un test Intermédiaire (+0) de Tech (Ingénierie), il peut appliquer cette qualité à tout nouvel objet en sa possession (p. 204).',
    notes: 'Possessions : robes de l’Adeptus Mechanicus, auspex, combi-outil, 300 solars (p. 204). Pistolet à éradication : profil du Guide Mechanicus p. 79 (p. 204).',
    source: src(204)
  },
  {
    id: 'genetor', nom: 'Génétor', nomEn: 'Genetor', dossier: 'Mechanicus MJ / Annexe PNJ',
    kind: 'PNJ', role: 'chef', camp: 'ennemi', taille: 'moyenne', vitesse: 'normale',
    // p. 204 : CC 50 CT 50 F 40 E 40 Ag 50 Int 70 Per 70 FM 60 Soc 50 ; armure 2, blessures 18, critiques 4 (chef = bonus d’E), initiative 12, vitesse normale, résolution 3
    carac: { CC: 50, CT: 50, F: 40, E: 40, Ag: 50, Int: 70, Per: 70, FM: 60, Soc: 50 },
    competences: { Vigilance: 80, Dextérité: 65, Endurance: 60, Logique: 80, Médecine: 90, 'Présence (Interrogatoire)': 70, 'Tech (Augmétiques)': 90, 'Tech (Biologis)': 90 }, // p. 204
    armure: 2, armes: ['pistolet-a-aiguilles', 'mains-nues'], resolution: 3,
    armesProfil: [
      { id: 'pistolet-a-aiguilles', competence: 'Tir (Pistolet)', valeur: 50, degatsBase: 1, ajouteBF: false, portee: 'moyenne' }, // p. 204
      { id: 'mains-nues', competence: 'Mêlée (Mains nues)', valeur: 50, degatsBase: 0, ajouteBF: true, portee: 'immediate' } // 4 + SL imprimés = 0 + bonus de F 4, Inefficace, p. 204
    ],
    traitsTexte: 'Tech-prêtre augmenté : jusqu’à 5 augmétiques installés parmi la liste des Tech-prêtres augmentés (p. 204, liste p. 204). Chair fragile (de ses ennemis) : au début de chacun de ses tours, il relaie à ses alliés des informations sur l’ennemi biologique rencontré (Avantage aux attaques de certains types d’armes — chaîne, flamme, force, plasma — ou information sur le statblock, blessures ou critiques) (p. 204).',
    notes: 'Possessions : robes de l’Adeptus Mechanicus, auspex, kit de chirurgien, diagnostor, 300 solars (p. 204). Pistolet à aiguilles : profil du Livre de base p. 133 (p. 204).',
    source: src(204)
  },
  {
    id: 'logis', nom: 'Logis', nomEn: 'Logis', dossier: 'Mechanicus MJ / Annexe PNJ',
    kind: 'PNJ', role: 'chef', camp: 'ennemi', taille: 'moyenne', vitesse: 'normale',
    // p. 205 : CC 50 CT 50 F 30 E 40 Ag 50 Int 70 Per 70 FM 60 Soc 60 ; armure 1, blessures 17, critiques 4 (chef = bonus d’E), initiative 12, vitesse normale, résolution 3
    carac: { CC: 50, CT: 50, F: 30, E: 40, Ag: 50, Int: 70, Per: 70, FM: 60, Soc: 60 },
    competences: { Vigilance: 80, Discipline: 75, 'Linguistique (Cant Mechanicus)': 80, 'Linguistique (Chiffre)': 80, 'Linguistique (Haut Gothique)': 80, Logique: 80, Erudition: 80, 'Erudition (Culte Mechanicus)': 90, 'Erudition (Secteur)': 90, Navigation: 80, Tech: 80, 'Tech (Sécurité)': 90 }, // p. 205
    armure: 1, armes: ['pistolet-gamma', 'mains-nues'], resolution: 3,
    armesProfil: [
      { id: 'pistolet-gamma', competence: 'Tir (Pistolet)', valeur: 50, degatsBase: 9, ajouteBF: false, portee: 'courte' }, // p. 205
      { id: 'mains-nues', competence: 'Mêlée (Mains nues)', valeur: 50, degatsBase: 0, ajouteBF: true, portee: 'immediate' } // 3 + SL imprimés = 0 + bonus de F 3, Inefficace, p. 205
    ],
    traitsTexte: 'Tech-prêtre augmenté : jusqu’à 5 augmétiques installés parmi la liste des Tech-prêtres augmentés (p. 205, liste p. 204). Rite de la pensée pure : immunisé à l’état Effrayé (p. 205). Analyste prédictif : les alliés du Logis commencent le combat avec au choix un point de Destin temporaire partagé (dépensable mais non brûlé), +1 Supériorité ou +1 Résolution (p. 205).',
    notes: 'Possessions : robes de l’Adeptus Mechanicus, dataslate, auto-plume, nécessaire d’écriture, 300 solars (p. 205). Pistolet gamma : profil du Guide Mechanicus p. 79 (p. 205).',
    source: src(205)
  },
  {
    id: 'magos', nom: 'Magos', nomEn: 'Magos', dossier: 'Mechanicus MJ / Annexe PNJ',
    kind: 'PNJ', role: 'chef', camp: 'ennemi', taille: 'moyenne', vitesse: 'normale',
    // p. 205 : CC 60 CT 60 F 50 E 50 Ag 40 Int 70 Per 50 FM 50 Soc 50 ; armure 2, blessures 20, critiques 5 (chef = bonus d’E), initiative 9, vitesse normale, résolution 3
    carac: { CC: 60, CT: 60, F: 50, E: 50, Ag: 40, Int: 70, Per: 50, FM: 50, Soc: 50 },
    competences: { 'Athlétisme (Force)': 70, Discipline: 60, Endurance: 65, Logique: 80, Mêlée: 70, Pilotage: 50, 'Présence (Commandement)': 70, Tech: 80, 'Tech (Ingénierie)': 90, 'Tech (Sécurité)': 90 }, // p. 205
    armure: 2, armes: ['pistolet-plasma', 'hache-omnissienne-deux-mains'], resolution: 3,
    armesProfil: [
      { id: 'pistolet-plasma', competence: 'Tir (Pistolet)', valeur: 60, degatsBase: 10, ajouteBF: false, portee: 'moyenne' }, // p. 205
      { id: 'hache-omnissienne-deux-mains', competence: 'Mêlée (Deux mains)', valeur: 70, degatsBase: 6, ajouteBF: true, portee: 'immediate' } // 11 + SL imprimés = 6 + bonus de F 5, p. 205
    ],
    traitsTexte: 'Tech-prêtre augmenté : jusqu’à 5 augmétiques installés parmi la liste des Tech-prêtres augmentés (p. 205, liste p. 204). Par ordre du Magos : quand un allié de l’Adeptus Mechanicus échoue à un test et peut voir ou entendre le Magos, celui-ci peut utiliser sa réaction pour lui permettre de relancer le test (p. 205). Maître des lieux : il défend son manufactorum ou son fanum jusqu’à la mort ; dans un domaine Mechanicus où il a une grande autorité, Avantage aux tests de Discipline et de Commandement et +1 Résolution (p. 205).',
    notes: 'Possessions : robes de l’Adeptus Mechanicus, encensoir, combi-outil, lascutter, onguents sacrés, 300 solars (p. 205). Pistolet plasma : profil du Livre de base p. 133 (p. 205). Omission du livre : la hache omnissienne p. 205 n’imprime pas le trait Secrets of Mars (imprimé p. 74 du Guide Mechanicus et p. 202 pour l’Enginseer) — la hache partagée du catalogue Mechanicus conserve ce trait.',
    source: src(205)
  }
].map(figer));
