/**
 * Imperium Maledictum : bestiaire des Mercenaires (Hirelings) du Macharian Requisition
 * Guide (MRG), p. 99-103 — 8 statblocks : Fence p. 99, Hired Muscle p. 100, Infiltrator et
 * Local Guide p. 101, Medicae Professional et Pilot p. 102, Sanctioned Psyker et Scholar
 * p. 103. L’Astropath p. 99 renvoie au statblock du Livre de base p. 320 : non dupliqué ici.
 * Module de données pur : 0 import, aucun accès au DOM.
 *
 * Chaque valeur de jeu est relevée telle qu'imprimée (page PDF = page imprimée, citée dans
 * `source` ; statblocks lus dans macharian.raw.txt, un champ par ligne) : caractéristiques
 * CC CT F E Ag Int Per FM Soc (WS BS Str Tgh Ag Int Per Wil Fel), armure, blessures,
 * blessures critiques, initiative, vitesse, résolution, compétences, attaques et pouvoir
 * psychique. Aucune valeur inventée, aucun texte du livre recopié : `traitsTexte`/`notes`
 * sont des paraphrases courtes en français. Yards = mètres, même valeur.
 *
 * Schéma d'un profil (champs facultatifs absents = lus comme vides), schéma I21 :
 * `{ id, nom, nomEn, dossier: 'Macharian / Mercenaires', kind: 'PNJ', role, camp: 'neutre',
 *    taille, vitesse, carac, competences, armure, champForce?, armes, armesProfil?,
 *    resolution, blessuresMaxFixe?, critiquesMaxFixe?, initiativeFixe?, psyker?,
 *    traitsTexte, notes, source: 'Macharian p. <page>' }`.
 * - `role` : 'troupe' | 'elite' (Troop / Elite, p. 317 du Livre de base).
 * - Piège de la formule PJ (Livre de base p. 88) : si le statblock imprime des blessures,
 *   critiques ou initiative différents de la formule, le champ `...Fixe` reprend la valeur
 *   imprimée (Hired Muscle p. 100 : 14 blessures imprimées au lieu de 17 ; Infiltrator
 *   p. 101 : initiative 9 imprimée au lieu de 10 ; Local Guide et Medicae Professional :
 *   12 blessures imprimées au lieu de 11 ; Pilot et Sanctioned Psyker : initiative 6
 *   imprimée au lieu de 7 ; Sanctioned Psyker : 12 blessures imprimées au lieu de 13).
 * - `armes` : ids d'armes (catalogue ARMES_CORE de armes-core.js, ou
 *   ARMES_BESTIAIRE_MACHARIAN ci-dessous pour les attaques propres aux statblocks).
 * - `armesProfil` : attaques imprimées du statblock `{ id, competence, valeur, degatsBase,
 *   ajouteBF, portee, traits?, warpRating?, note? }` ; pour la mêlée, `degatsBase` est la
 *   partie hors bonus de F (le livre imprime « X + différence de DR » avec le bonus de F
 *   inclus, p. 316 du Livre de base).
 * - `psyker` : `{ assermente, seuilWarpBonus, pouvoirs }` (p. 161-163 du Livre de base) ;
 *   Sanctioned Psyker p. 103 : Seuil Warp 10 = 2 x bonus de FM 5, le doublement venant de
 *   `assermente` (Livre de base p. 115), donc seuilWarpBonus 0.
 * - `champForce` (p. 142 du Livre de base) : Fence p. 99 porte un champ réfracteur actif,
 *   armure imprimée « 1 + 1d10 » = armure 1 + protection « 1d10 » du champ (table p. 142 :
 *   Refractor Field 1d10, Overload 10) ; `resoudreChampForce` réduit avant l’armure, donc
 *   `protection` vaut « 1d10 » et non « 1 + 1d10 » (qui doublerait l’armure avec `armure: 1`).
 *
 * Coquilles internes du MRG relevées (texte prioritaire + note visible) :
 * - Infiltrator p. 101 : le pistolet à aiguilles imprime « — Damage » (tiret cadratin = 0
 *   dégât, sans bonus de DR, même convention que p. 58 et Livre de base p. 335) et omet
 *   Perforant (6) imprimé dans l’armurerie du Livre de base p. 133 → arme dédiée
 *   `pistolet-a-aiguilles-infiltrateur` (0 dégât, sans `penetrating`).
 * - Hired Muscle p. 100 : Long Las imprimé sans Bruyant (armurerie p. 132 du Livre de base
 *   l’imprime) → variante dédiée `las-long-homme-de-main` ; Brass Knuckles imprimé
 *   « Melee (One-handed) » alors que l’armurerie p. 128 donne « Brawling » (sans impact :
 *   seule Mêlée 50 est entraînée, p. 100).
 * - Sanctioned Psyker p. 103 : Châtiment imprimé Maîtrise psychique 50 (ATTACKS) contre
 *   Maîtrise psychique 60 (Skills) ; Force Staff imprimé 4 + différence de DR + Charge
 *   Warp, soit 2 + bonus de F pour F 25, contre 1 + bonus de F à l’armurerie p. 128 du
 *   Livre de base.
 */
const t = (id, valeur) => (valeur === undefined ? { id } : { id, valeur });
const figer = o => {
  if (o && typeof o === 'object' && !Object.isFrozen(o)) {
    for (const v of Object.values(o)) figer(v);
    Object.freeze(o);
  }
  return o;
};
const src = p => `Macharian p. ${p}`;

/**
 * Armes propres aux statblocks mercenaires de p. 99-103, absentes de l'armurerie de base
 * (ARMES_CORE) : bâton de force du psyker sanctionné (dégâts imprimés 4 + DR + Charge Warp
 * pour F 25, p. 103), Châtiment (Smite, p. 103), matraque à choc du Hired Muscle sans
 * aucun trait imprimé sur le statblock (p. 100 ; l'armurerie de base imprime Bruyante et
 * Sonné p. 128, non retenus ici), pistolet à aiguilles de l'Infiltrator (0 dégât imprimé
 * « — », sans Perforant (6) de l'armurerie p. 133, p. 101) et Long Las du Hired Muscle
 * (sans Bruyant de l'armurerie p. 132, p. 100).
 * Schéma d'arme de profils.js : `{ id, nom, type, specialisation, degatsBase, ajouteBF,
 * portee, chargeur, traits, source }` (+ `nomEn`, `resume` en paraphrase courte).
 */
export const ARMES_BESTIAIRE_MACHARIAN = Object.freeze({
  'baton-de-force-sanctionne': figer({ id: 'baton-de-force-sanctionne', nom: 'Bâton de force du psyker sanctionné', nomEn: 'Force Staff (Sanctioned Psyker)', type: 'melee', specialisation: 'Mêlée (Deux mains)', degatsBase: 2, ajouteBF: true, portee: 'immediate', chargeur: null, traits: [t('defensive'), t('two-handed')], effets: [{ id: 'arme-de-force', page: 128 }], resume: 'Bâton de force du psyker sanctionné : 4 + DR + Charge Warp imprimés pour F 25 (2 + bonus de F 2 + Charge Warp), Défensif, Deux mains (p. 103). Coquille p. 103 : 2 + bonus de F retenu, contre 1 + bonus de F à l’armurerie p. 128 du Livre de base.', source: src(103) }),
  'chatiment': figer({ id: 'chatiment', nom: 'Châtiment', nomEn: 'Smite', type: 'tir', specialisation: 'Maîtrise psychique', degatsBase: 8, ajouteBF: false, portee: 'moyenne', chargeur: null, traits: [t('ignore-armure')], resume: 'Châtiment psychique : 8 + DR, moyenne portée, ignore l’armure, Warp Rating 2 (p. 103).', source: src(103) }),
  'matraque-a-choc': figer({ id: 'matraque-a-choc', nom: 'Matraque à choc', nomEn: 'Shock Maul (Hired Muscle)', type: 'melee', specialisation: 'Mêlée (Une main)', degatsBase: 2, ajouteBF: true, portee: 'immediate', chargeur: null, traits: [], resume: 'Matraque à choc du Hired Muscle : 6 + DR imprimés pour F 40 (2 + bonus de F 4), aucun trait imprimé sur le statblock (p. 100) ; l’armurerie de base imprime Bruyante et Sonné (p. 128), traits non retenus ici.', source: src(100) }),
  'pistolet-a-aiguilles-infiltrateur': figer({ id: 'pistolet-a-aiguilles-infiltrateur', nom: 'Pistolet à aiguilles d’infiltrateur', nomEn: 'Needle Pistol (Infiltrator)', type: 'tir', specialisation: 'Tir (Pistolet)', degatsBase: 0, ajouteBF: false, portee: 'moyenne', chargeur: null, traits: [t('close'), t('inflict', 'empoisonne'), t('subtle')], resume: 'Pistolet à aiguilles de l’infiltrateur : 0 dégât imprimé (tiret cadratin « — », même convention que p. 58 et Livre de base p. 335), moyenne portée, Rapprochée, Empoisonné, Discret (p. 101). Écart Livre de base p. 133 : 1 + DR et Perforant (6) à l’armurerie, non repris ici (absents du statblock p. 101).', source: src(101) }),
  'las-long-homme-de-main': figer({ id: 'las-long-homme-de-main', nom: 'Las long d’homme de main', nomEn: 'Long Las (Hired Muscle)', type: 'tir', specialisation: 'Tir (Arme longue)', degatsBase: 6, ajouteBF: false, portee: 'extreme', chargeur: null, traits: [t('burst'), t('penetrating', 1), t('reliable'), t('two-handed')], resume: 'Las long de l’homme de main : 6 + DR, portée extrême, Rafale, Perforant (1), Fiable, Deux mains (p. 100). Écart Livre de base p. 132 : Bruyant imprimé à l’armurerie, absent du statblock p. 100 (non repris ici).', source: src(100) })
});

/**
 * Les 8 statblocks mercenaires de p. 99-103, dans l’ordre du livre. Chaque profil passe
 * `validerProfil(normaliserProfil(p)) === []` (test unitaire associé).
 */
export const BESTIAIRE_MACHARIAN = Object.freeze([
  // p. 99 : Fence (Élite)
  figer({
    id: 'fence', nom: 'Receleur', nomEn: 'Fence', dossier: 'Macharian / Mercenaires',
    kind: 'PNJ', role: 'elite', camp: 'neutre', taille: 'moyenne', vitesse: 'normale',
    // p. 99 : CC 35 CT 35 F 30 E 30 Ag 40 Int 50 Per 40 FM 30 Soc 60 ; armure 1 + 1d10 (champ réfracteur), blessures 12, critiques 1, initiative 8, résolution 2
    carac: { CC: 35, CT: 35, F: 30, E: 30, Ag: 40, Int: 50, Per: 40, FM: 30, Soc: 60 },
    competences: { 'Discipline (Sang-froid)': 40, 'Logique (Évaluation)': 60, Mêlée: 40, Présence: 40, Tir: 40, 'Rapport (Tromperie)': 70, 'Rapport (Marchandage)': 70, Discrétion: 45 }, // p. 99
    armure: 1, // p. 99 : armure imprimée « 1 + 1d10 » = armure 1 + champ réfracteur
    champForce: { id: 'refractor', nom: 'Champ réfracteur', protection: '1d10', overload: 10, actif: true, horsService: false }, // p. 99 : armure imprimée « 1 + 1d10 » = armure 1 + protection 1d10 du champ (table p. 142 du Livre de base : 1d10, Overload 10) ; resoudreChampForce réduit avant l'armure, donc protection « 1d10 » seule
    armes: ['pistolet-laser', 'couteau'], resolution: 2,
    armesProfil: [
      { id: 'pistolet-laser', competence: 'Tir (Pistolet)', valeur: 40, degatsBase: 5, ajouteBF: false, portee: 'moyenne' }, // p. 99
      { id: 'couteau', competence: 'Mêlée (Une main)', valeur: 40, degatsBase: 0, ajouteBF: true, portee: 'immediate', note: '3 + DR imprimés (0 + bonus de F 3), Discret, Lancer (courte) (p. 99)' }
    ],
    traitsTexte: 'Langue d’argent : les tests d’Intuition ciblant le receleur sont à désavantage (p. 99). Mercantile inébranlable : résolution de 3 pour les transactions et avantage aux tests de Discipline (Sang-froid) (p. 99). Trop précieux pour mourir : sur une attaque à distance, test de Réflexes Intermédiaire (+0) ; en cas de succès, il peut choisir un allié de sa zone pour prendre la touche à sa place (p. 99).',
    notes: 'Possessions : chrono, dataslate, vêtements coûteux, champ réfracteur, 600 solars (p. 99). Coût par mission : 100 solars plus une commission de 10 à 20 % sur les marchandises échangées (p. 99, tableau p. 97 « 100 + % »). Blessures 12, critiques 1, Init 8 : conformes à la formule p. 88 (pas de champ ...Fixe).',
    source: src(99)
  }),
  // p. 100 : Hired Muscle (Troupe)
  figer({
    id: 'hired-muscle', nom: 'Homme de main', nomEn: 'Hired Muscle', dossier: 'Macharian / Mercenaires',
    kind: 'PNJ', role: 'troupe', camp: 'neutre', taille: 'moyenne', vitesse: 'normale',
    // p. 100 : CC 40 CT 40 F 40 E 50 Ag 35 Int 30 Per 30 FM 30 Soc 30 ; armure 3, blessures 14 imprimées (formule p. 88 : 4+2x5+3 = 17 -> blessuresMaxFixe), critiques 0, initiative 6, résolution 1
    carac: { CC: 40, CT: 40, F: 40, E: 50, Ag: 35, Int: 30, Per: 30, FM: 30, Soc: 30 },
    competences: { Athlétisme: 50, Vigilance: 40, Endurance: 60, Mêlée: 50, Tir: 50, Réflexes: 40 }, // p. 100
    armure: 3, armes: ['gantelets-de-laiton', 'epee-tronconneuse', 'arme-lourde', 'couteau', 'matraque-a-choc', 'fusil-de-combat', 'canon-a-main', 'pistolet-laser', 'fusil-laser', 'las-long-homme-de-main'], resolution: 1,
    blessuresMaxFixe: 14,
    armesProfil: [
      { id: 'gantelets-de-laiton', competence: 'Mêlée (Une main)', valeur: 50, degatsBase: 0, ajouteBF: true, portee: 'immediate', note: '4 + DR imprimés (0 + bonus de F 4), Discret (p. 100)' },
      { id: 'epee-tronconneuse', competence: 'Mêlée (Une main)', valeur: 50, degatsBase: 3, ajouteBF: true, portee: 'immediate', note: '7 + DR imprimés (3 + bonus de F 4), Bruyant, Déchirant (2) (p. 100)' },
      { id: 'arme-lourde', competence: 'Mêlée (Deux mains)', valeur: 50, degatsBase: 4, ajouteBF: true, portee: 'immediate', note: '8 + DR imprimés (4 + bonus de F 4), Lourd (4), Deux mains (p. 100)' },
      { id: 'couteau', competence: 'Mêlée (Une main)', valeur: 50, degatsBase: 0, ajouteBF: true, portee: 'immediate', note: '4 + DR imprimés (0 + bonus de F 4), Discret, Lancer (courte) (p. 100)' },
      { id: 'matraque-a-choc', competence: 'Mêlée (Une main)', valeur: 50, degatsBase: 2, ajouteBF: true, portee: 'immediate', note: '6 + DR imprimés (2 + bonus de F 4), aucun trait imprimé (p. 100)' },
      { id: 'fusil-de-combat', competence: 'Tir (Arme longue)', valeur: 50, degatsBase: 6, ajouteBF: false, portee: 'moyenne', note: '6 + DR, moyenne portée, À terre, Bruyant, Dispersion, Deux mains (p. 100)' },
      { id: 'canon-a-main', competence: 'Tir (Pistolet)', valeur: 50, degatsBase: 8, ajouteBF: false, portee: 'moyenne', note: '8 + DR, moyenne portée, Rapprochée, Lourd (4), Bruyant, Perforant (2) (p. 100)' },
      { id: 'pistolet-laser', competence: 'Tir (Pistolet)', valeur: 50, degatsBase: 5, ajouteBF: false, portee: 'moyenne' }, // p. 100
      { id: 'fusil-laser', competence: 'Tir (Arme longue)', valeur: 50, degatsBase: 6, ajouteBF: false, portee: 'longue' }, // p. 100
      { id: 'las-long-homme-de-main', competence: 'Tir (Arme longue)', valeur: 50, degatsBase: 6, ajouteBF: false, portee: 'extreme', note: '6 + DR, portée extrême, Rafale, Perforant (1), Fiable, Deux mains ; Bruyant absent du statblock p. 100 (imprimé à l’armurerie p. 132 du Livre de base)' }
    ],
    traitsTexte: 'Garde du corps honorable : si un allié adjacent est ciblé et que sa Loyauté est au-dessus de 0, l’homme de main peut dépenser sa réaction pour devenir la cible de l’attaque (p. 100). Bon outil pour le travail : équipé d’une arme à distance et d’une arme de mêlée au choix dans la liste, arme lourde et fusil laser par défaut (p. 100).',
    notes: 'Possessions : veste pare-balles modifiée, chrono, passe-partout, perle vox (p. 100). Coût par mission : 500 solars, variable selon l’équipement demandé (p. 100, tableau p. 97). Coquille p. 100 : Brass Knuckles imprimé « Melee (One-handed) » alors que l’armurerie p. 128 du Livre de base donne « Brawling » (sans impact : seule Mêlée 50 est entraînée, p. 100).',
    source: src(100)
  }),
  // p. 101 : Infiltrator (Élite)
  figer({
    id: 'infiltrator', nom: 'Infiltrateur', nomEn: 'Infiltrator', dossier: 'Macharian / Mercenaires',
    kind: 'PNJ', role: 'elite', camp: 'neutre', taille: 'moyenne', vitesse: 'normale',
    // p. 101 : CC 35 CT 35 F 40 E 40 Ag 55 Int 45 Per 55 FM 40 Soc 35 ; armure 2, blessures 16, critiques 1, initiative 9 imprimée (formule 5+5 = 10 -> initiativeFixe), résolution 2
    carac: { CC: 35, CT: 35, F: 40, E: 40, Ag: 55, Int: 45, Per: 55, FM: 40, Soc: 35 },
    competences: { Athlétisme: 55, Vigilance: 55, Dextérité: 60, Discipline: 50, 'Intuition (Humains)': 50, 'Logique (Enquête)': 50, Mêlée: 55, 'Navigation (Pistage)': 55, Tir: 55, 'Rapport (Tromperie)': 40, Discrétion: 60 }, // p. 101
    armure: 2, armes: ['pistolet-a-aiguilles-infiltrateur', 'couteau'], resolution: 2,
    initiativeFixe: 9,
    armesProfil: [
      { id: 'pistolet-a-aiguilles-infiltrateur', competence: 'Tir (Pistolet)', valeur: 55, degatsBase: 0, ajouteBF: false, portee: 'moyenne', note: '0 dégât imprimé (tiret cadratin « — » avant Damage, p. 101 ; même convention que p. 58 et Livre de base p. 335), moyenne portée, Rapprochée, Empoisonné, Discret ; Perforant (6) de l’armurerie p. 133 absent du statblock p. 101' },
      { id: 'couteau', competence: 'Mêlée (Une main)', valeur: 55, degatsBase: 0, ajouteBF: true, portee: 'immediate', note: '4 + DR imprimés (0 + bonus de F 4), Discret, Lancer (courte) (p. 101)' }
    ],
    traitsTexte: 'Cambrioleur : avantage aux tests liés à l’effraction (escalade de façade, bris de fenêtre, serrures et boîtes) (p. 101).',
    notes: 'Possessions : bodyglove armé, chrono, sangsue de communications, kit de déguisement, ligne de grappin, photo-viseurs, perle vox, 60 solars (p. 101). Coût par mission : 700 solars (tableau p. 97). Écart p. 101 vs Livre de base p. 133 : le statblock imprime « — » (0 dégât, sans DR) et omet Perforant (6) pour le pistolet à aiguilles ; arme dédiée retenue (voir ARMES_BESTIAIRE_MACHARIAN).',
    source: src(101)
  }),
  // p. 101 : Local Guide (Troupe)
  figer({
    id: 'local-guide', nom: 'Guide local', nomEn: 'Local Guide', dossier: 'Macharian / Mercenaires',
    kind: 'PNJ', role: 'troupe', camp: 'neutre', taille: 'moyenne', vitesse: 'normale',
    // p. 101 : CC 30 CT 30 F 30 E 35 Ag 34 Int 35 Per 35 FM 25 Soc 25 ; armure 1, blessures 12 imprimées (formule 3+2x3+2 = 11 -> blessuresMaxFixe), critiques 0, initiative 6, résolution 1
    carac: { CC: 30, CT: 30, F: 30, E: 35, Ag: 34, Int: 35, Per: 35, FM: 25, Soc: 25 },
    competences: { Athlétisme: 40, Vigilance: 40, 'Intuition (Alentours)': 40, 'Erudition (Planète locale)': 40, Mêlée: 35, 'Navigation (Surface)': 45, Présence: 30, Tir: 35, 'Réflexes (Équilibre)': 40 }, // p. 101
    armure: 1, armes: ['pistolet-automatique', 'couteau'], resolution: 1,
    blessuresMaxFixe: 12,
    armesProfil: [
      { id: 'pistolet-automatique', competence: 'Tir (Pistolet)', valeur: 35, degatsBase: 5, ajouteBF: false, portee: 'moyenne', note: '5 + DR, moyenne portée, Rapprochée, Bruyant, Tir rapide (3) (p. 101)' },
      { id: 'couteau', competence: 'Mêlée (Une main)', valeur: 35, degatsBase: 0, ajouteBF: true, portee: 'immediate', note: '3 + DR imprimés (0 + bonus de F 3), Discret, Lancer (courte) (p. 101)' }
    ],
    traitsTexte: 'Œil pour le danger : test de Vigilance Facile (+40) pour détecter et identifier les dangers d’une zone, depuis toute zone adjacente, s’il peut voir, sentir ou utiliser ses sens (p. 101). Avantage local : +2 en résolution et avantage aux tests de Discipline en terrain familier (p. 101).',
    notes: 'Possessions : auspex, chrono, cuirs légers, multicompasse, cartes topographiques, perle vox, 20 solars (p. 101). Coût par mission : 100 solars (tableau p. 97).',
    source: src(101)
  }),
  // p. 102 : Medicae Professional (Troupe)
  figer({
    id: 'medicae-professional', nom: 'Professionnel de médicae', nomEn: 'Medicae Professional', dossier: 'Macharian / Mercenaires',
    kind: 'PNJ', role: 'troupe', camp: 'neutre', taille: 'moyenne', vitesse: 'normale',
    // p. 102 : CC 25 CT 25 F 25 E 30 Ag 35 Int 40 Per 35 FM 35 Soc 30 ; armure 1, blessures 12 imprimées (formule 2+2x3+3 = 11 -> blessuresMaxFixe), critiques 0, initiative 6, résolution 1
    carac: { CC: 25, CT: 25, F: 25, E: 30, Ag: 35, Int: 40, Per: 35, FM: 35, Soc: 30 },
    competences: { Dextérité: 40, 'Logique (Enquête)': 45, 'Erudition (Anatomie)': 50, 'Médecine (Humains)': 50, Mêlée: 30, Présence: 40, Tir: 30, 'Rapport (Charme)': 35 }, // p. 102
    armure: 1, armes: ['pistolet-laser', 'couteau'], resolution: 1,
    blessuresMaxFixe: 12,
    armesProfil: [
      { id: 'pistolet-laser', competence: 'Tir (Pistolet)', valeur: 30, degatsBase: 5, ajouteBF: false, portee: 'moyenne' }, // p. 102
      { id: 'couteau', competence: 'Mêlée (Une main)', valeur: 30, degatsBase: 0, ajouteBF: true, portee: 'immediate', note: '2 + DR imprimés (0 + bonus de F 2), Discret, Lancer (courte) (p. 102)' }
    ],
    traitsTexte: 'Chirurgien : possède le talent de chirurgien (avantage pour soigner les blessures critiques en combat, Livre de base p. 104) (p. 102). Spécialiste chirurgical : un test de Médecine pour soigner ne peut pas être plus difficile qu’Intermédiaire (+0) (p. 102).',
    notes: 'Possessions : outils de chirurgien, chrono, diagnostor, 100 solars (p. 102). Coût par mission : 600 solars (tableau p. 97). Traitements médicaux imprimés p. 104-105 du MRG.',
    source: src(102)
  }),
  // p. 102 : Pilot (Troupe)
  figer({
    id: 'pilot', nom: 'Pilote', nomEn: 'Pilot', dossier: 'Macharian / Mercenaires',
    kind: 'PNJ', role: 'troupe', camp: 'neutre', taille: 'moyenne', vitesse: 'normale',
    // p. 102 : CC 30 CT 35 F 30 E 30 Ag 40 Int 30 Per 30 FM 30 Soc 25 ; armure 1, blessures 12, critiques 0, initiative 6 imprimée (formule 3+4 = 7 -> initiativeFixe), résolution 1
    carac: { CC: 30, CT: 35, F: 30, E: 30, Ag: 40, Int: 30, Per: 30, FM: 30, Soc: 25 },
    competences: { Vigilance: 40, 'Médecine (Animaux)': 40, 'Tech (Ingénierie)': 40, Mêlée: 35, 'Navigation (Surface)': 40, 'Pilotage (Aéronautique, Civile ou Militaire)': 50, Tir: 40 }, // p. 102 : « Medicae (Animal) 40 or Tech (Engineering) 40 » — deux compétences au choix, alternatives « ou »
    armure: 1, armes: ['pistolet-automatique', 'couteau'], resolution: 1,
    initiativeFixe: 6,
    armesProfil: [
      { id: 'pistolet-automatique', competence: 'Tir (Pistolet)', valeur: 40, degatsBase: 5, ajouteBF: false, portee: 'moyenne', note: '5 + DR, moyenne portée, Rapprochée, Bruyant, Tir rapide (3) (p. 102)' },
      { id: 'couteau', competence: 'Mêlée (Une main)', valeur: 35, degatsBase: 0, ajouteBF: true, portee: 'immediate', note: '3 + DR imprimés (0 + bonus de F 3), Discret, Lancer (courte) (p. 102)' }
    ],
    traitsTexte: 'Chez soi derrière le volant : pas de désavantage aux tests de Pilotage de son véhicule personnel en conditions défavorables (p. 102). Tête brûlée : une fois par rencontre, une action de véhicule (p. 69-71 du MRG) avec avantage, ou sans désavantage (p. 102).',
    notes: 'Possessions : chrono, cuirs lourds, cartes topographiques, perle vox, 80 solars (p. 102). Coût par mission : 500 solars (tableau p. 97). L’usage d’un véhicule personnel peut être inclus dans le coût de location (p. 102). Compétences au choix p. 102 : « Médecine (Animaux) 40 ou Tech (Ingénierie) 40 » — alternatives « ou », toutes deux renseignées.',
    source: src(102)
  }),
  // p. 103 : Sanctioned Psyker (Troupe)
  figer({
    id: 'sanctioned-psyker', nom: 'Psyker sanctionné', nomEn: 'Sanctioned Psyker', dossier: 'Macharian / Mercenaires',
    kind: 'PNJ', role: 'troupe', camp: 'neutre', taille: 'moyenne', vitesse: 'normale',
    // p. 103 : CC 25 CT 25 F 25 E 35 Ag 30 Int 40 Per 40 FM 50 Soc 25 ; armure 1, blessures 12 imprimées (formule 2+2x3+5 = 13 -> blessuresMaxFixe), critiques 0, initiative 6 imprimée (formule 4+3 = 7 -> initiativeFixe), résolution 3
    carac: { CC: 25, CT: 25, F: 25, E: 35, Ag: 30, Int: 40, Per: 40, FM: 50, Soc: 25 },
    competences: { 'Vigilance (Psyniscience)': 50, 'Discipline (Psychique)': 60, 'Maîtrise psychique': 60, 'Maîtrise psychique (discipline au choix)': 60 }, // p. 103
    armure: 1, armes: ['baton-de-force-sanctionne'], resolution: 3,
    blessuresMaxFixe: 12, initiativeFixe: 6,
    psyker: { assermente: true, seuilWarpBonus: 0, pouvoirs: ['chatiment'] }, // p. 103 : Seuil Warp 10 = 2 x bonus de FM 5 (assermenté, p. 163 du Livre de base)
    armesProfil: [
      { id: 'baton-de-force-sanctionne', competence: 'Mêlée (Deux mains)', valeur: 25, degatsBase: 2, ajouteBF: true, portee: 'immediate', note: '4 + DR + Charge Warp imprimés (2 + bonus de F 2 + Charge Warp), Défensif, Deux mains (p. 103)' },
      { id: 'chatiment', competence: 'Maîtrise psychique', valeur: 50, degatsBase: 8, ajouteBF: false, portee: 'moyenne', traits: [t('ignore-armure')], warpRating: 2, note: 'Châtiment : 8 + DR, moyenne portée, ignore l’armure, Warp Rating 2 (p. 103)' }
    ],
    capacites: ['focus-psy'],
    traitsTexte: 'Psyker assermenté : Seuil Warp égal au double du bonus de FM, soit 10 imprimé (p. 103). Pouvoirs psychiques : connaît Châtiment, plus deux pouvoirs mineurs au choix, et deux pouvoirs d’une discipline au choix (Biomancie, Divination, Pyromancie, Télékinésie, Télépathie) (p. 103).',
    notes: 'Possessions : uniforme de psyker sanctionné, focus psy (p. 103). Coût par mission : 1 500 solars (tableau p. 97). Seuil Warp 10 imprimé (p. 103). Coquilles p. 103 : Châtiment imprimé Maîtrise psychique 50 (ligne attaques) contre Maîtrise psychique 60 (ligne compétences) ; Force Staff imprimé 4 + DR + Charge Warp, soit 2 + bonus de F 2 + Charge Warp pour F 25, contre 1 + bonus de F à l’armurerie p. 128 du Livre de base (2 + bonus de F retenu, écart noté).',
    source: src(103)
  }),
  // p. 103 : Scholar (Troupe)
  figer({
    id: 'scholar', nom: 'Érudit', nomEn: 'Scholar', dossier: 'Macharian / Mercenaires',
    kind: 'PNJ', role: 'troupe', camp: 'neutre', taille: 'moyenne', vitesse: 'normale',
    // p. 103 : CC 25 CT 25 F 25 E 25 Ag 35 Int 40 Per 35 FM 30 Soc 30 ; armure 1, blessures 9, critiques 0, initiative 6, résolution 1
    carac: { CC: 25, CT: 25, F: 25, E: 25, Ag: 35, Int: 40, Per: 35, FM: 30, Soc: 30 },
    competences: { Vigilance: 40, Dextérité: 40, 'Intuition (Personnes)': 40, Linguistique: 50, 'Logique (Enquête)': 50, 'Erudition (deux au choix)': 40, Rapport: 35, 'Mêlée (Une main)': 40 }, // p. 103 : Erudition au choix x2 40 ; « Mêlée (Une main) » 40 tiré de la ligne attaques (couteau 40), absente de la ligne compétences — sinon seuilCompetence retombe sur CC 25
    armure: 1, armes: ['couteau'], resolution: 1,
    armesProfil: [
      { id: 'couteau', competence: 'Mêlée (Une main)', valeur: 40, degatsBase: 0, ajouteBF: true, portee: 'immediate', note: '2 + DR imprimés (0 + bonus de F 2), Discret, Lancer (courte) (p. 103)' }
    ],
    traitsTexte: 'Fouineur de données : avantage aux tests pour trouver ou retrouver une information dans un document ou une archive, analogique ou numérique (p. 103). Spécialiste de la récupération : test ardu (-20) de Logique (Enquête) pour accéder à des données restreintes ; à l’échec la tentative est détectée, à 0 DR les données sont récupérées mais la tentative est détectée, à 1 DR ou plus elles sont récupérées sans détection (p. 103).',
    notes: 'Possessions : 3 livres, dataslate, robes d’érudit, 30 solars (p. 103). Coût par mission : 600 solars (tableau p. 97). Compétence d’attaque p. 103 : « Mêlée (Une main) » 40 renseignée d’après la ligne attaques (couteau 40), absente de la ligne compétences (CC 25 sinon).',
    source: src(103)
  })
]);
