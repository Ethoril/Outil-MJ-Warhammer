/**
 * Imperium Maledictum : bestiaire du Core Book, tranche 1 (p. 319-327) — 14 statblocks :
 * Adeptus Astra Telepathica (p. 320-321), Adeptus Mechanicus (p. 323-324) et
 * Adeptus Administratum (p. 325-327).
 * Module de données pur : 0 import, aucun accès au DOM.
 *
 * Chaque valeur de jeu est relevée telle qu'imprimée (page PDF = page imprimée, citée dans
 * `source`) : caractéristiques CC CT F E Ag Int Per FM Soc (WS BS Str Tgh Ag Int Per Wil Fel),
 * armure, blessures, blessures critiques, initiative, vitesse, résolution, compétences,
 * attaques et pouvoirs psychiques. Aucune valeur inventée, aucun texte du livre recopié :
 * `traitsTexte`/`notes` sont des paraphrases courtes en français. Yards = mètres, même valeur.
 *
 * Schéma d'un profil (champs facultatifs absents = lus comme vides) :
 * `{ id, nom, nomEn, dossier, kind: 'PNJ', role, camp: 'ennemi', taille, vitesse,
 *    carac, competences, armure, armes, armesProfil?, resolution,
 *    blessuresMaxFixe?, critiquesMaxFixe?, initiativeFixe?, psyker?, traitsTexte, notes, source }`.
 * - `role` : 'troupe' | 'elite' | 'chef' (Troop / Elite / Leader, p. 317).
 * - `taille` : 'moyenne' (Medium) ou 'petite' (Small, servo-crâne p. 323).
 * - `vitesse` : 'normale' | 'lente' (Slow) | 'rapide' (Fast), p. 202.
 * - `resolution` : Resolve imprimée ; « See Traits » (serviteurs, p. 323) → null (p. 316).
 * - Piège du Core Book (formule PJ p. 88) : si le statblock imprime des blessures, critiques
 *   ou initiative différents de la formule, le champ `...Fixe` reprend la valeur imprimée
 *   (ex. Astropathe p. 320 : 13 blessures imprimées au lieu de 12 ; Exécuteur p. 327 :
 *   initiative 6 imprimée au lieu de 7).
 * - `armes` : ids d'armes (catalogue ARMES_CORE de armes-core.js, ou ARMES_BESTIAIRE_CORE_1
 *   ci-dessous pour les attaques propres aux statblocks absentes de l'armurerie de base).
 * - `armesProfil` : attaques imprimées du statblock `{ id, competence, valeur, degatsBase,
 *    ajouteBF, portee, traits?, warpRating? }` ; pour la mêlée, `degatsBase` est la partie hors
 *   bonus de F (le livre imprime « X + différence de DR » avec le bonus de F inclus, p. 316).
 * - `psyker` : `{ assermente, seuilWarpBonus, pouvoirs }` (p. 161-163) ; le Seuil Warp imprimé
 *   (12 = 2 x bonus de FM, psyker assermenté p. 320-321) = 2 × bonus de FM (assermenté, p. 115) + `seuilWarpBonus` ;
 *   `pouvoirs` = ids des catalogues pouvoirs-core-1.js / pouvoirs-core-2.js.
 * - Gun Servitor et Medicae Servitor (p. 323) : le livre n'y imprime pas de table de
 *   caractéristiques ; la ligne du Serviteur (p. 323) est reprise, avec le rôle imprimé
 *   (Élite pour le Gun Servitor : 1 blessure critique, p. 317) — noté dans `notes`.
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
 * Armes propres aux statblocks de p. 319-327, absentes de l'armurerie de base (ARMES_CORE) :
 * griffe de serviteur et coup de crâne (p. 323), méchadendrite d'utilité (p. 324),
 * lame d'exécution et grenade psyk-out (p. 320), bâton de force de psyker primaris (p. 321),
 * multi-melta et canon à plasma (p. 323), poings flasques (p. 325).
 * Schéma d'arme de profils.js : `{ id, nom, type, specialisation, degatsBase, ajouteBF,
 * portee, chargeur, traits, source }` (+ `nomEn`, `resume` en paraphrase courte).
 */
export const ARMES_BESTIAIRE_CORE_1 = Object.freeze({
  'servoclaw': figer({ id: 'servoclaw', nom: 'Griffe de serviteur', nomEn: 'Servo Claw', type: 'melee', specialisation: 'Mêlée (Mains nues)', degatsBase: 2, ajouteBF: true, portee: 'immediate', chargeur: null, traits: [t('penetrating', 2)], resume: 'Griffe cybernétique de serviteur : 7 + DR pour F 50 (2 + bonus de F), Pénétrant (2) (p. 323).', source: src(323) }),
  'coup-de-crane': figer({ id: 'coup-de-crane', nom: 'Coup de crâne', nomEn: 'Skull Bash', type: 'melee', specialisation: 'Mêlée (Mains nues)', degatsBase: 1, ajouteBF: false, portee: 'immediate', chargeur: null, traits: [t('ineffective')], resume: 'Coup de crâne du servo-crâne : 1 dégât fixe (sans bonus de F), Inefficace (p. 323).', source: src(323) }),
  'mechadendrite-d-utilite': figer({ id: 'mechadendrite-d-utilite', nom: 'Méchadendrite d’utilité', nomEn: 'Utility Mechadendrite', type: 'melee', specialisation: 'Mêlée (Une main)', degatsBase: 1, ajouteBF: true, portee: 'immediate', chargeur: null, traits: [], resume: 'Méchadendrite utilitaire de tech-prêtre, aussi combi-outil : 4 + DR pour F 30 (1 + bonus de F), sans trait (p. 324).', source: src(324) }),
  'lame-executioner': figer({ id: 'lame-executioner', nom: 'Lame d’exécution', nomEn: 'Executioner Greatblade', type: 'melee', specialisation: 'Mêlée (Deux mains)', degatsBase: 6, ajouteBF: true, portee: 'immediate', chargeur: null, traits: [t('heavy', 2), t('penetrating', 6), t('two-handed')], resume: 'Grande lame à deux mains de Sœur du Silence : 11 + DR pour F 50 (6 + bonus de F), Lourde (2), Pénétrant (6), Deux mains (p. 320).', source: src(320) }),
  'grenade-psyk-out': figer({ id: 'grenade-psyk-out', nom: 'Grenade psyk-out', nomEn: 'Psyk-out Grenade', type: 'tir', specialisation: 'Tir (Lancer)', degatsBase: 0, ajouteBF: false, portee: 'moyenne', chargeur: null, traits: [t('blast', 4), t('loud'), t('thrown', 'moyenne'), t('unstable')], resume: 'Grenade anti-psyker de Sœur du Silence : 0 dégât, Explosion de zone (4), double les dégâts contre psykers et démons ; trait Lancer (moyenne) selon la règle générale des armes de jet (p. 320, 136).', source: src(320) }),
  'multi-melta': figer({ id: 'multi-melta', nom: 'Multi-melta', nomEn: 'Multi-melta', type: 'tir', specialisation: 'Tir (Artillerie)', degatsBase: 16, ajouteBF: false, portee: 'longue', chargeur: null, traits: [t('heavy', 4), t('rend', 10), t('two-handed')], resume: 'Melta lourd embarqué sur serviteur armé : 16 + DR, longue portée, Lourde (4), Déchirant (10), Deux mains ; chargeur non imprimé (p. 323).', source: src(323) }),
  'canon-plasma': figer({ id: 'canon-plasma', nom: 'Canon à plasma', nomEn: 'Plasma Cannon', type: 'tir', specialisation: 'Tir (Artillerie)', degatsBase: 12, ajouteBF: false, portee: 'extreme', chargeur: null, traits: [t('loud'), t('heavy', 4), t('penetrating', 6), t('supercharge', 4), t('two-handed'), t('unstable')], resume: 'Canon à plasma embarqué sur serviteur armé : 12 + DR, portée extrême, Lourde (4), Pénétrant (6), Supercharge (4), Instable ; chargeur non imprimé (p. 323).', source: src(323) }),
  'baton-de-force-primaris': figer({ id: 'baton-de-force-primaris', nom: 'Bâton de force de psyker primaris', nomEn: 'Force Staff (Primaris Psyker)', type: 'melee', specialisation: 'Mêlée (Deux mains)', degatsBase: 2, ajouteBF: true, portee: 'immediate', chargeur: null, traits: [t('defensive'), t('two-handed')], effets: [{ id: 'arme-de-force', page: 128 }], resume: 'Bâton de force du psyker primaris : 4 + DR + Charge Warp pour F 25 (2 + bonus de F + Charge Warp), Défensif, Deux mains ; le statblock p. 321 prime sur le tableau d’armurerie (1 + BF, p. 128) (p. 321).', source: src(321) }),
  'poings-flasques': figer({ id: 'poings-flasques', nom: 'Poings flasques', nomEn: 'Flaccid Fists', type: 'melee', specialisation: 'Mêlée (Mains nues)', degatsBase: 1, ajouteBF: false, portee: 'immediate', chargeur: null, traits: [t('ineffective')], resume: 'Poings flasques de l’adepte de l’Administratum : 1 + DR, dégâts fixes sans bonus de F, Inefficace (p. 325).', source: src(325) })
});

/**
 * Les 14 statblocks de p. 319-327, dans l’ordre du livre. Chaque profil passe
 * `validerProfil(normaliserProfil(p)) === []` (test unitaire associé).
 */
export const BESTIAIRE_CORE_1 = Object.freeze([
  {
    id: 'astropath', nom: 'Astropathe', nomEn: 'Astropath', dossier: 'Livre de base / Adeptus Astra Telepathica',
    kind: 'PNJ', role: 'elite', camp: 'ennemi', taille: 'moyenne', vitesse: 'normale',
    // p. 320 : CC 25 CT 25 F 25 E 25 Ag 25 Int 40 Per 60 FM 60 Soc 25 ; armure 1, blessures 13 imprimées (formule p. 88 : 2+2x2+6 = 12 -> blessuresMaxFixe), critiques 1, initiative 6 imprimée (formule 6+2 = 8 -> initiativeFixe), vitesse normale, résolution 3
    carac: { CC: 25, CT: 25, F: 25, E: 25, Ag: 25, Int: 40, Per: 60, FM: 60, Soc: 25 },
    competences: { 'Vigilance (Psyniscience)': 70, Discipline: 70, 'Discipline (Psychique)': 80, Linguistique: 50, Erudition: 50, 'Maîtrise psychique': 70, 'Maîtrise psychique (Divination)': 80 }, // p. 320
    armure: 1, armes: ['pistolet-laser', 'baton-de-force'], resolution: 3,
    blessuresMaxFixe: 13, initiativeFixe: 6,
    psyker: { assermente: true, seuilWarpBonus: 0, pouvoirs: ['chatiment', 'vision-des-ames', 'radiesthesie', 'premonition', 'prescience', 'psychometrie', 'regard-de-voyance', 'sentinelle'] }, // Seuil Warp 12 = 2 x bonus de FM 6 (psyker assermenté, p. 320, 163)
    armesProfil: [
      { id: 'pistolet-laser', competence: 'Tir (Pistolet)', valeur: 25, degatsBase: 5, ajouteBF: false, portee: 'moyenne' }, // p. 320
      { id: 'baton-de-force', competence: 'Mêlée (Deux mains)', valeur: 25, degatsBase: 1, ajouteBF: true, portee: 'immediate', note: '3 + DR + Charge Warp imprimés (1 + bonus de F 2 + Charge Warp)' }, // p. 320
      { id: 'chatiment', competence: 'Maîtrise psychique', valeur: 80, degatsBase: 8, ajouteBF: false, portee: 'moyenne', traits: [t('ignore-armure')], warpRating: 2, note: 'Châtiment : 8 + DR, ignore l’armure, Warp Rating 2 (p. 320)' }
    ],
    capacites: ['focus-psy'],
    traitsTexte: 'Rituel astropathique : test ardu (-20) de Maîtrise psychique (Télépathie), 1 h non interruptible, pour envoyer/recevoir un message d’un autre astropathe ; le MJ peut moduler la difficulté du test et la durée du rituel selon la distance entre les deux astropathes et les interférences du Warp (p. 320). Aveugle : échoue automatiquement les tests de Vigilance (Vue), se repose sur Vigilance (Psyniscience), immunisé à l’état Aveuglé (p. 320). Psyker assermenté : Seuil Warp doublé (p. 320). Âme liée : avantage aux tests de résistance à la Corruption (p. 320). Pouvoirs : Châtiment et Vision des âmes (mineurs), Radiesthésie, Prémonition, Prescience, Psychométrie, Regard de voyance, Sentinelle (Divination) (p. 320).',
    notes: 'Possessions : robes d’astropathe, tarot de l’Empereur, jeu de regicide, psy focus (p. 320). Coquille du livre : Châtiment imprimé avec Maîtrise psychique 80 alors que la compétence imprimée est 70 (p. 320).',
    source: src(320)
  },
  {
    id: 'sister-of-silence', nom: 'Sœur du Silence', nomEn: 'Sister of Silence', dossier: 'Livre de base / Adeptus Astra Telepathica',
    kind: 'PNJ', role: 'chef', camp: 'ennemi', taille: 'moyenne', vitesse: 'normale',
    // p. 320 : CC 50 CT 50 F 50 E 50 Ag 50 Int 40 Per 40 FM 50 Soc 20 ; armure 9, blessures 20, critiques 5 (chef = bonus d’E), initiative 9, vitesse normale, résolution 3
    carac: { CC: 50, CT: 50, F: 50, E: 50, Ag: 50, Int: 40, Per: 40, FM: 50, Soc: 20 },
    competences: { Vigilance: 50, Discipline: 60, 'Discipline (Psychique)': 70, Endurance: 60, Intuition: 50, 'Linguistique (Thoughtmark)': 50, Mêlée: 60, 'Mêlée (Deux mains)': 70, Tir: 60, 'Tir (Arme longue)': 70, Réflexes: 60 }, // p. 320
    armure: 9, armes: ['bolter', 'lame-executioner', 'grenade-psyk-out'], resolution: 3,
    armesProfil: [
      { id: 'bolter', competence: 'Tir (Arme longue)', valeur: 70, degatsBase: 8, ajouteBF: false, portee: 'longue' }, // p. 320
      { id: 'lame-executioner', competence: 'Mêlée (Deux mains)', valeur: 70, degatsBase: 6, ajouteBF: true, portee: 'immediate' }, // 11 + DR imprimés = 6 + bonus de F 5, p. 320
      { id: 'grenade-psyk-out', competence: 'Tir (Lancer)', valeur: 60, degatsBase: 0, ajouteBF: false, portee: 'moyenne' } // p. 320
    ],
    capacites: ['paria', 'chasse-psykers'],
    traitsTexte: 'Paria : aucun lien avec le Warp, coupe l’accès à l’immaterium alentour, gagne les tests opposés de résistance aux pouvoirs psychiques, immunisée à la possession démoniaque et indétectable par la seule Psyniscience, la plupart des tests de Sociabilité à Désavantage, les tests de manifestation d’un pouvoir psychique ciblant sa zone, un individu dans sa zone ou effectués à portée Courte d’elle sont à Désavantage, les démons subissent sa zone comme un danger mineur, les individus liés à un esprit-ruche psychique commençant leur tour dans sa zone ou y entrant doivent réussir un test Intermédiaire (+0) de Discipline (Sang-froid), sinon ils sont Sonnés (mineur) (p. 320). Regard de la Paria : action, test opposé Présence (Intimidation) contre Discipline (Peur) d’un psyker visible à longue portée, -1 à la Supériorité du groupe si victoire (p. 320). Chasseuse de sorcières : avantage pour traquer un psyker, +1 DR aux attaques contre les psykers (p. 320). Vœu de tranquillité : ne parle jamais, communique en langue des signes (p. 96, 320).',
    notes: 'Possessions : une armure Vratine (p. 320). Grenade psyk-out : dégâts doublés contre psykers et démons (p. 320).',
    source: src(320)
  },
  {
    id: 'primaris-psyker', nom: 'Psyker primaris', nomEn: 'Primaris Psyker', dossier: 'Livre de base / Adeptus Astra Telepathica',
    kind: 'PNJ', role: 'elite', camp: 'ennemi', taille: 'moyenne', vitesse: 'normale',
    // p. 321 : CC 25 CT 25 F 25 E 40 Ag 30 Int 40 Per 50 FM 60 Soc 25 ; armure 1, blessures 16, critiques 1, initiative 8, vitesse normale, résolution 3
    carac: { CC: 25, CT: 25, F: 25, E: 40, Ag: 30, Int: 40, Per: 50, FM: 60, Soc: 25 },
    competences: { 'Vigilance (Psyniscience)': 60, 'Discipline (Psychique)': 70, 'Maîtrise psychique': 70, 'Maîtrise psychique (Télékinésie)': 80 }, // p. 321
    armure: 1, armes: ['baton-de-force-primaris'], resolution: 3,
    psyker: { assermente: true, seuilWarpBonus: 0, pouvoirs: ['presence-angoissante', 'levitation', 'accalmie', 'chatiment', 'vision-des-ames', 'spasme', 'mains-spectrales', 'abjuration-mechanicum', 'crush', 'psychic-barrier', 'psychic-maelstrom'] }, // Seuil Warp 12 = 2 x bonus de FM 6 (p. 321, 163)
    armesProfil: [
      { id: 'baton-de-force-primaris', competence: 'Mêlée (Deux mains)', valeur: 25, degatsBase: 2, ajouteBF: true, portee: 'immediate', note: '4 + DR + Charge Warp imprimés (2 + bonus de F 2 + Charge Warp)' }, // p. 321
      { id: 'chatiment', competence: 'Maîtrise psychique', valeur: 70, degatsBase: 8, ajouteBF: false, portee: 'moyenne', traits: [t('ignore-armure')], warpRating: 2, note: 'Châtiment : 8 + DR, ignore l’armure, Warp Rating 2 (p. 321)' }
    ],
    capacites: ['focus-psy'],
    traitsTexte: 'Psyker assermenté : Seuil Warp doublé (p. 321). Pouvoirs mineurs : Présence angoissante, Lévitation, Accalmie, Châtiment, Vision des âmes, Spasme, Mains spectrales ; pouvoirs de Télékinésie : Abjuration Mechanicum, Écrasement, Barrière psychique, Maelström psychique (p. 321).',
    notes: 'Possessions : uniforme de psyker primaris, psy focus (p. 321). Variantes Biomancien et Pyromancien : profils à part (p. 321).',
    source: src(321)
  },
  {
    id: 'black-ship-crewmember', nom: 'Membre d’équipage de vaisseau noir', nomEn: 'Black Ship Crewmember', dossier: 'Livre de base / Adeptus Astra Telepathica',
    kind: 'PNJ', role: 'troupe', camp: 'ennemi', taille: 'moyenne', vitesse: 'normale',
    // p. 321 : CC 35 CT 25 F 30 E 35 Ag 30 Int 30 Per 35 FM 40 Soc 20 ; armure 2, blessures 13, critiques 0, initiative 6, vitesse normale, résolution 3
    carac: { CC: 35, CT: 25, F: 30, E: 35, Ag: 30, Int: 30, Per: 35, FM: 40, Soc: 20 },
    competences: { Vigilance: 40, Discipline: 50, Endurance: 40, Intuition: 40, Mêlée: 40 }, // p. 321
    armure: 2, armes: ['electro-matraque', 'fusil-a-pompe', 'grenade-suffocante'], resolution: 3,
    armesProfil: [
      { id: 'electro-matraque', competence: 'Mêlée (Une main)', valeur: 40, degatsBase: 2, ajouteBF: true, portee: 'immediate' }, // 5 + DR imprimés = 2 + bonus de F 3, p. 321
      { id: 'fusil-a-pompe', competence: 'Tir (Arme longue)', valeur: 25, degatsBase: 6, ajouteBF: false, portee: 'moyenne' }, // p. 321
      { id: 'grenade-suffocante', competence: 'Tir (Lancer)', valeur: 25, degatsBase: 0, ajouteBF: false, portee: 'moyenne' } // p. 321, 136
    ],
    capacites: ['endurci-sorcellerie'],
    traitsTexte: 'Endurci à la sorcellerie : +1 DR aux tests opposés de résistance aux pouvoirs psychiques (p. 321).',
    notes: 'Possessions : uniforme de cuir lourd ou combinaison spatiale, icône sacrée (p. 321). Grenade suffocante : 0 dégât, toute la zone fait un test ardu (-20) d’Endurance (Résistance) ou est Sonnée (mineur) 3 rounds, et quiconque entre ou commence son tour dans la zone pendant les 3 prochains rounds fait le même test (p. 321, 136). Coquille du livre : fusil à pompe imprimé « 6 dégâts » sans « + DR » (p. 321).',
    source: src(321)
  },
  {
    id: 'servitor', nom: 'Serviteur', nomEn: 'Servitor', dossier: 'Livre de base / Adeptus Mechanicus',
    kind: 'PNJ', role: 'troupe', camp: 'ennemi', taille: 'moyenne', vitesse: 'lente',
    // p. 323 : CC 30 CT 30 F 50 E 50 Ag 20 Int 10 Per 10 FM 10 Soc 10 ; armure 2, blessures 16, critiques 0, initiative 3, vitesse lente, résolution « voir traits » (lu comme null)
    carac: { CC: 30, CT: 30, F: 50, E: 50, Ag: 20, Int: 10, Per: 10, FM: 10, Soc: 10 },
    competences: { 'Athlétisme (Force)': 60, Dextérité: 30 }, // p. 323
    armure: 2, armes: ['servoclaw'], resolution: null,
    armesProfil: [
      { id: 'servoclaw', competence: 'Mêlée (Mains nues)', valeur: 30, degatsBase: 2, ajouteBF: true, portee: 'immediate' } // 7 + DR imprimés = 2 + bonus de F 5, p. 323
    ],
    traitsTexte: 'Programmé pour servir : exécute sa tâche programmée jusqu’à reprogrammation (test ardu (-20) de Tech (Augmétiques)) ; le programmeur peut lui donner des ordres simples (p. 323).',
    notes: 'Possessions : aucune (p. 323).',
    source: src(323)
  },
  {
    id: 'labourer', nom: 'Ouvrier de manufactorum', nomEn: 'Manufactorum Labourer', dossier: 'Livre de base / Adeptus Mechanicus',
    kind: 'PNJ', role: 'troupe', camp: 'ennemi', taille: 'moyenne', vitesse: 'normale',
    // p. 323 : CC 25 CT 25 F 35 E 35 Ag 35 Int 25 Per 30 FM 30 Soc 30 ; armure 0, blessures 12, critiques 0, initiative 6, vitesse normale, résolution 1
    carac: { CC: 25, CT: 25, F: 35, E: 35, Ag: 35, Int: 25, Per: 30, FM: 30, Soc: 30 },
    competences: { Athlétisme: 40, 'Athlétisme (Force)': 50, Dextérité: 40, Endurance: 40, 'Endurance (Résistance)': 50, 'Endurance (Douleur)': 50 }, // p. 323
    armure: 0, armes: ['arme-improvisee-une-main'], resolution: 1,
    armesProfil: [
      { id: 'arme-improvisee-une-main', competence: 'Mêlée (Une main)', valeur: 25, degatsBase: 1, ajouteBF: true, portee: 'immediate' } // outils industriels : 4 + DR imprimés = 1 + bonus de F 3, Inefficace, p. 323
    ],
    traitsTexte: '',
    notes: 'Possessions : haillons, paire de bouchons de filtration de pacotille, icône sacrée, 5 solars (p. 323).',
    source: src(323)
  },
  {
    id: 'gun-servitor', nom: 'Serviteur armé', nomEn: 'Gun Servitor', dossier: 'Livre de base / Adeptus Mechanicus',
    kind: 'PNJ', role: 'elite', camp: 'ennemi', taille: 'moyenne', vitesse: 'lente',
    // p. 323 : pas de table de caractéristiques imprimée pour le Gun Servitor -> ligne du Serviteur (p. 323) reprise, rôle Élite (1 blessure critique, p. 317) ; armure 2, blessures 16, initiative 3, vitesse lente, résolution « voir traits » (null)
    carac: { CC: 30, CT: 30, F: 50, E: 50, Ag: 20, Int: 10, Per: 10, FM: 10, Soc: 10 },
    competences: { 'Tir (Artillerie)': 40 }, // p. 323 : pas de ligne de compétences imprimée pour le Gun Servitor ; 40 = score imprimé dans le bloc d’attaques (Tir (Artillerie) 40)
    armure: 2, armes: ['bolter-lourd', 'multi-melta', 'canon-plasma'], resolution: null,
    armesProfil: [
      { id: 'bolter-lourd', competence: 'Tir (Artillerie)', valeur: 40, degatsBase: 10, ajouteBF: false, portee: 'longue' }, // p. 323
      { id: 'multi-melta', competence: 'Tir (Artillerie)', valeur: 40, degatsBase: 16, ajouteBF: false, portee: 'longue' }, // p. 323
      { id: 'canon-plasma', competence: 'Tir (Artillerie)', valeur: 40, degatsBase: 12, ajouteBF: false, portee: 'extreme' } // p. 323
    ],
    traitsTexte: 'Programmé pour servir (p. 323). Arme installée non retirable sans un test ardu (-20) de Tech (Augmétiques) (p. 323).',
    notes: 'Une seule des trois armes est installée (p. 323). Caractéristiques : la ligne du Serviteur p. 323 est reprise, le livre n’imprimant pas de table pour ce profil ; compétence de tir 40 reprise du bloc d’attaques imprimées p. 323 (pas de ligne de compétences imprimée). Possessions : aucune (p. 323).',
    source: src(323)
  },
  {
    id: 'servo-skull', nom: 'Servo-crâne', nomEn: 'Servo-Skull', dossier: 'Livre de base / Adeptus Mechanicus',
    kind: 'PNJ', role: 'troupe', camp: 'ennemi', taille: 'petite', vitesse: 'normale',
    // p. 323 : CC 10 CT 20 F 10 E 10 Ag 40 Int 20 Per 30 FM 10 Soc 10 ; armure 0, blessures 4, critiques 0, initiative 7, vitesse « normale, vol », résolution 1 ; taille Petite (Small Servitor)
    carac: { CC: 10, CT: 20, F: 10, E: 10, Ag: 40, Int: 20, Per: 30, FM: 10, Soc: 10 },
    competences: {}, // aucune compétence imprimée p. 323
    armure: 0, armes: ['coup-de-crane'], resolution: 1,
    armesProfil: [
      { id: 'coup-de-crane', competence: 'Mêlée (Mains nues)', valeur: 10, degatsBase: 1, ajouteBF: false, portee: 'immediate' } // 1 dégât fixe, Inefficace, p. 323
    ],
    traitsTexte: 'Générateur antigrav : le servo-crâne vole (vitesse normale, vol imprimés, p. 323). Programmé pour servir : obéit à sa programmation jusqu’à reprogrammation (test ardu (-20) de Tech (Augmétiques)) (p. 323).',
    notes: '',
    source: src(323)
  },
  {
    id: 'medicae-servitor', nom: 'Serviteur médicae', nomEn: 'Medicae Servitor', dossier: 'Livre de base / Adeptus Mechanicus',
    kind: 'PNJ', role: 'troupe', camp: 'ennemi', taille: 'moyenne', vitesse: 'lente',
    // p. 323 : pas de table de caractéristiques imprimée pour le Medicae Servitor -> ligne du Serviteur (p. 323) reprise, rôle Troupe ; armure 2, blessures 16, critiques 0, initiative 3, vitesse lente, résolution « voir traits » (null)
    carac: { CC: 30, CT: 30, F: 50, E: 50, Ag: 20, Int: 10, Per: 10, FM: 10, Soc: 10 },
    competences: { Dextérité: 40, Médecine: 30, 'Médecine (Humains)': 50, 'Tech (Augmétiques)': 50 }, // p. 323
    armure: 2, armes: [], resolution: null,
    armesProfil: [], // aucune attaque imprimée p. 323
    traitsTexte: 'Protocoles diagnostiques : +2 DR aux tests pour détecter une maladie chez un humain et aux tests de Médecine (chirurgie, hémostase, pose/retrait de composants cybernétiques) (p. 323). Programmé pour servir (p. 323).',
    notes: 'Caractéristiques : la ligne du Serviteur p. 323 est reprise, le livre n’imprimant pas de table pour ce profil. Aucune attaque imprimée (p. 323).',
    source: src(323)
  },
  {
    id: 'tech-priest', nom: 'Tech-prêtre', nomEn: 'Tech-Priest', dossier: 'Livre de base / Adeptus Mechanicus',
    kind: 'PNJ', role: 'elite', camp: 'ennemi', taille: 'moyenne', vitesse: 'rapide',
    // p. 324 : CC 30 CT 30 F 30 E 40 Ag 40 Int 60 Per 30 FM 40 Soc 20 ; armure 2, blessures 15, critiques 1, initiative 7, vitesse rapide, résolution 2
    carac: { CC: 30, CT: 30, F: 30, E: 40, Ag: 40, Int: 60, Per: 30, FM: 40, Soc: 20 },
    competences: { Vigilance: 40, Endurance: 50, Logique: 70, 'Logique (Mathématiques)': 80, Erudition: 70, Médecine: 70, Pilotage: 50, Tech: 70, 'Tech (Augmétiques)': 80, 'Tech (Ingénierie)': 80 }, // p. 324
    armure: 2, armes: ['mechadendrite-d-utilite', 'pistolet-plasma'], resolution: 2,
    armesProfil: [
      { id: 'mechadendrite-d-utilite', competence: 'Mêlée (Une main)', valeur: 30, degatsBase: 1, ajouteBF: true, portee: 'immediate' }, // 4 + DR imprimés = 1 + bonus de F 3, p. 324
      { id: 'pistolet-plasma', competence: 'Tir (Pistolet)', valeur: 30, degatsBase: 10, ajouteBF: false, portee: 'moyenne' } // p. 324
    ],
    traitsTexte: 'Fortement augmenté : bras, jambes, cœur, système respiratoire et organes sensoriels augmétiques, méchadendrite utilitaire, méchadendrite optique, interface biomécanique (bénéfices déjà inclus dans le statblock, p. 324). Cœur augmétique : en action, test Intermédiaire (+0) d’Endurance sur soi-même pour retirer un état Hémorragique (p. 324). Système respiratoire augmétique : +2 DR aux tests d’Endurance contre les toxines aéroportées et les gaz empoisonnés (p. 324). Interface biomécanique : +1 DR aux tests de Tech sur une machine connectée (p. 324). Méchadendrite optique : accès aux espaces exigus, lampe torche retirant le trait Obscurité d’une zone (p. 324). Méchadendrite utilitaire : combi-outil et arme de mêlée (p. 324).',
    notes: 'Possessions : robes de l’Adeptus Mechanicus, auspex, combi-outil, 300 solars (p. 324).',
    source: src(324)
  },
  {
    id: 'administratum-adept', nom: 'Adepte de l’Administratum', nomEn: 'Administratum Adept', dossier: 'Livre de base / Administratum',
    kind: 'PNJ', role: 'troupe', camp: 'ennemi', taille: 'moyenne', vitesse: 'normale',
    // p. 325 : CC 25 CT 25 F 25 E 25 Ag 35 Int 40 Per 35 FM 30 Soc 30 ; armure 1, blessures 9, critiques 0, initiative 6, vitesse normale, résolution 1
    carac: { CC: 25, CT: 25, F: 25, E: 25, Ag: 35, Int: 40, Per: 35, FM: 30, Soc: 30 },
    competences: { Vigilance: 40, Dextérité: 40, 'Intuition (Humains)': 40, Linguistique: 50, Logique: 50, Erudition: 50, Rapport: 40 }, // p. 325
    armure: 1, armes: ['poings-flasques'], resolution: 1,
    armesProfil: [
      { id: 'poings-flasques', competence: 'Mêlée (Mains nues)', valeur: 25, degatsBase: 1, ajouteBF: false, portee: 'immediate', note: 'poings flasques : 1 + DR, dégâts fixes sans bonus de F, Inefficace (p. 325)' }
    ],
    traitsTexte: 'Aplomb bureaucratique : résolution de 3 pour la paperasse, les dîmes et toute conversation bureaucratique (p. 325). Fouineur de données : avantage aux tests pour trouver ou récupérer une information dans un document ou une archive (p. 325).',
    notes: 'Possessions : robes de l’Administratum, dataslate, parchemins de relevés, 30 solars (p. 325).',
    source: src(325)
  },
  {
    id: 'overseer', nom: 'Surveillant', nomEn: 'Overseer', dossier: 'Livre de base / Administratum',
    kind: 'PNJ', role: 'troupe', camp: 'ennemi', taille: 'moyenne', vitesse: 'normale',
    // p. 326 : CC 30 CT 25 F 25 E 30 Ag 25 Int 35 Per 40 FM 35 Soc 35 ; armure 1, blessures 11, critiques 0, initiative 6, vitesse normale, résolution 2
    carac: { CC: 30, CT: 25, F: 25, E: 30, Ag: 25, Int: 35, Per: 40, FM: 35, Soc: 35 },
    competences: { Vigilance: 50, Discipline: 40, 'Intuition (Humains)': 50, Linguistique: 40, Logique: 40, Erudition: 40, 'Mêlée (Une main)': 40, Présence: 40, 'Présence (Intimidation)': 50, 'Présence (Commandement)': 50, Rapport: 40 }, // p. 326
    armure: 1, armes: ['electro-matraque'], resolution: 2,
    armesProfil: [
      { id: 'electro-matraque', competence: 'Mêlée (Une main)', valeur: 40, degatsBase: 2, ajouteBF: true, portee: 'immediate' } // 4 + DR imprimés = 2 + bonus de F 2, p. 326
    ],
    traitsTexte: 'Aplomb bureaucratique : résolution de 3 pour la paperasse, les dîmes et toute conversation bureaucratique (p. 326). Fouet en chef : utilise Présence (Intimidation) au lieu de Présence (Commandement) avec les membres de l’Administratum ; action pour ordonner à une troupe de l’Administratum d’agir immédiatement (p. 326).',
    notes: 'Possessions : robes de l’Administratum, dataslate, parchemins de relevés, chrono, 50 solars (p. 326).',
    source: src(326)
  },
  {
    id: 'enforcer', nom: 'Exécuteur', nomEn: 'Enforcer', dossier: 'Livre de base / Administratum',
    kind: 'PNJ', role: 'elite', camp: 'ennemi', taille: 'moyenne', vitesse: 'normale',
    // p. 327 : CC 35 CT 35 F 40 E 40 Ag 30 Int 25 Per 40 FM 40 Soc 25 ; armure 5, blessures 16, critiques 1, initiative 6 imprimée (formule Per 40 + Ag 30 -> 7 : initiativeFixe), vitesse normale, résolution 2
    carac: { CC: 35, CT: 35, F: 40, E: 40, Ag: 30, Int: 25, Per: 40, FM: 40, Soc: 25 },
    competences: { Athlétisme: 50, Vigilance: 50, Discipline: 50, Endurance: 50, Intuition: 50, Mêlée: 40, 'Mêlée (Une main)': 50, Présence: 50, 'Présence (Interrogatoire)': 60, 'Présence (Intimidation)': 60, Tir: 40, Rapport: 30 }, // p. 327
    armure: 5, armes: ['electro-matraque', 'fusil-automatique', 'revolver-automatique', 'grenade-suffocante'], resolution: 2,
    initiativeFixe: 6, // initiative 6 imprimée p. 327 (au lieu de 7 = bonus Per 4 + bonus Ag 3, p. 88)
    armesProfil: [
      { id: 'electro-matraque', competence: 'Mêlée (Une main)', valeur: 50, degatsBase: 2, ajouteBF: true, portee: 'immediate' }, // 6 + DR imprimés = 2 + bonus de F 4, p. 327
      { id: 'fusil-automatique', competence: 'Tir (Arme longue)', valeur: 40, degatsBase: 6, ajouteBF: false, portee: 'longue' }, // p. 327
      { id: 'revolver-automatique', competence: 'Tir (Pistolet)', valeur: 40, degatsBase: 6, ajouteBF: false, portee: 'moyenne' }, // p. 327
      { id: 'grenade-suffocante', competence: 'Tir (Lancer)', valeur: 40, degatsBase: 0, ajouteBF: false, portee: 'moyenne' } // p. 327, 136
    ],
    traitsTexte: 'Appel à la rescousse : en action, entendu de tous les exécuteurs dans un rayon d’un mile, renforts arrivant d’habitude en 1d10 rounds (ou minutes hors combat) (p. 327). Incarceratus : menotte en action gratuite lors d’une lutte (p. 327).',
    notes: 'Possessions : armure carapace d’exécuteur, dataslate d’infractions, menottes, vox bead, 50 solars (p. 327). Grenade suffocante : 0 dégât, test ardu (-20) d’Endurance (Résistance) ou Sonné (mineur) 3 rounds pour toute la zone, et quiconque entre ou commence son tour dans la zone pendant les 3 prochains rounds fait le même test (p. 327, 136).',
    source: src(327)
  },
  {
    id: 'arbitrator', nom: 'Arbitre', nomEn: 'Arbitrator', dossier: 'Livre de base / Administratum',
    kind: 'PNJ', role: 'chef', camp: 'ennemi', taille: 'moyenne', vitesse: 'normale',
    // p. 327 : CC 40 CT 40 F 50 E 50 Ag 40 Int 40 Per 50 FM 40 Soc 30 ; armure 5, blessures 19, critiques 5 (chef = bonus d’E), initiative 9, vitesse normale, résolution 3
    carac: { CC: 40, CT: 40, F: 50, E: 50, Ag: 40, Int: 40, Per: 50, FM: 40, Soc: 30 },
    competences: { Athlétisme: 60, Vigilance: 60, Discipline: 50, 'Discipline (Sang-froid)': 60, 'Discipline (Peur)': 60, Endurance: 60, Intuition: 60, Mêlée: 50, 'Mêlée (Une main)': 60, Présence: 50, 'Présence (Interrogatoire)': 60, 'Présence (Intimidation)': 60, Tir: 50, 'Tir (Arme longue)': 60, Rapport: 40 }, // p. 327
    armure: 5, armes: ['electro-matraque', 'canon-a-main', 'fusil-de-combat', 'grenade-suffocante'], resolution: 3,
    armesProfil: [
      { id: 'electro-matraque', competence: 'Mêlée (Une main)', valeur: 60, degatsBase: 2, ajouteBF: true, portee: 'immediate' }, // 7 + DR imprimés = 2 + bonus de F 5, p. 327
      { id: 'canon-a-main', competence: 'Tir (Pistolet)', valeur: 50, degatsBase: 8, ajouteBF: false, portee: 'moyenne' }, // p. 327
      { id: 'fusil-de-combat', competence: 'Tir (Arme longue)', valeur: 60, degatsBase: 6, ajouteBF: false, portee: 'moyenne' }, // p. 327
      { id: 'grenade-suffocante', competence: 'Tir (Lancer)', valeur: 45, degatsBase: 0, ajouteBF: false, portee: 'moyenne' } // p. 327, 136
    ],
    traitsTexte: 'Commandant arbitre : en action, test de Présence (Commandement), chaque DR fait agir un exécuteur qui l’entend (p. 327). Appel à la rescousse : en action, renforts en 1d10 rounds/minutes dans un rayon d’un mile (p. 327). Présumé coupable : en action, test opposé Présence (Intuition) contre Discipline (Sang-froid) pour dénicher culpabilité ou preuves, -1 à la Supériorité du groupe si succès (p. 327). Incarceratus : menotte en action gratuite lors d’une lutte (p. 327).',
    notes: 'Possessions : armure carapace d’exécuteur, dataslate d’infractions, menottes, vox bead, 100 solars (p. 327). Grenade suffocante : 0 dégât, test ardu (-20) d’Endurance (Résistance) ou Sonné (mineur) 3 rounds pour toute la zone, et quiconque entre ou commence son tour dans la zone pendant les 3 prochains rounds fait le même test (p. 327, 136). Coquilles du livre : grenade suffocante imprimée avec Tir (Lancer) 45 (Tir 50 dans les compétences) ; Présumé coupable imprimé avec Présence (Intuition), spécialisation non listée (repli sur Présence 50) (p. 327).',
    source: src(327)
  }
].map(figer));
