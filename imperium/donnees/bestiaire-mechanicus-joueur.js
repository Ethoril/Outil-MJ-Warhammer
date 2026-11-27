/**
 * Imperium Maledictum : bestiaire de l'Adeptus Mechanicus Player's Guide — 12 statblocks :
 * 8 Tech-thralls (p. 116-120) et 4 Skitarii (p. 150-151).
 * Module de données pur : 0 import, aucun accès au DOM.
 *
 * Chaque valeur de jeu est relevée telle qu'imprimée (page PDF = page imprimée, citée dans
 * `source`) : caractéristiques CC CT F E Ag Int Per FM Soc (WS BS Str Tgh Ag Int Per Wil Fel),
 * armure, blessures, blessures critiques, initiative, vitesse, résolution, compétences,
 * attaques. Aucune valeur inventée, aucun texte du livre recopié : `traitsTexte`/`notes`/
 * `resume` sont des paraphrases courtes en français. Yards = mètres, même valeur.
 *
 * Schéma d'un profil (champs facultatifs absents = lus comme vides), identique au lot I21 :
 * `{ id, nom, nomEn, dossier, kind: 'PNJ', role, camp: 'ennemi', taille, vitesse,
 *    carac, competences, armure, armes, armesProfil?, resolution,
 *    blessuresMaxFixe?, critiquesMaxFixe?, initiativeFixe?, traitsTexte, notes, source }`.
 * - `role` : 'troupe' | 'elite' (Troop / Elite, p. 116-120, 150-151).
 * - `taille` : 'moyenne' (Medium Construct / Medium Human) ou 'grande' (Large Construct).
 * - `vitesse` : 'normale' (Normal) ou 'lente' (Slow).
 * - `techThrall` : true sur les 8 Tech-thralls p. 116-120 (règle p. 113 : un Tech-thrall de
 *   rôle Troupe a des blessures critiques égales au bonus d'E ; les Élites imprimées p. 116-118
 *   ont aussi 7 blessures critiques, d'où `critiquesMaxFixe`).
 * - `montureCandidate` : true sur le Serberys Cybercanid (p. 118), monture de cavalerie
 *   Skitarii (règles des montures, Livre de base p. 203). Le livre imprime « Medium Construct »
 *   pour le Cybercanid p. 118 (et non « Large ») : taille 'moyenne' retenue, le livre fait foi.
 * - Piège de la formule PJ (p. 88) : si le statblock imprime des blessures, critiques ou
 *   initiative différents de la formule, le champ `...Fixe` reprend la valeur imprimée
 *   (ex. Skitarii Ranger Alpha p. 150 : initiative 17 imprimée = 12 + 5 des Protocoles de
 *   commandement, d'où `initiativeFixe`).
 * - `armes` : ids d'armes (catalogues ARMES_CORE, ARMES_MECHANICUS, ARMES_BESTIAIRE_CORE_1,
 *   ou ARMES_BESTIAIRE_MECHANICUS_JOUEUR ci-dessous pour les attaques propres aux statblocks
 *   absentes des armureries).
 * - `armesProfil` : attaques imprimées du statblock `{ id, competence, valeur, degatsBase,
 *    ajouteBF, portee, traits?, note? }` ; pour la mêlée, `degatsBase` est la partie hors
 *    bonus de F (le livre imprime « X + SL difference » avec le bonus de F inclus, p. 316).
 */
const t = (id, valeur) => (valeur === undefined ? { id } : { id, valeur });
const figer = o => {
  if (o && typeof o === 'object' && !Object.isFrozen(o)) {
    for (const v of Object.values(o)) figer(v);
    Object.freeze(o);
  }
  return o;
};

const LIVRE = 'Mechanicus Joueur';
const src = p => `${LIVRE} p. ${p}`;

/**
 * Armes propres aux statblocks de p. 116-120 et 150-151, absentes des armureries
 * (ARMES_CORE, ARMES_MECHANICUS, ARMES_BESTIAIRE_CORE_1) : attaques intégrées des constructs
 * (poing de Kastelan, griffe à arc, pinces hydrauliques, morsure, souffle au soufre, etc.),
 * armes de siège embarquées (canon grav-lourd, blaster au phosphore, lascutter de brèche,
 * combustor/igniteur incendine) et masse à choc des Skitarii (variante du statblock, avec le
 * trait Défensif que le tableau d'armurerie p. 128 n'imprime pas).
 * Schéma d'arme de profils.js : `{ id, nom, type, specialisation, degatsBase, ajouteBF,
 * portee, chargeur, traits, source }` (+ `nomEn`, `resume` en paraphrase courte).
 */
export const ARMES_BESTIAIRE_MECHANICUS_JOUEUR = Object.freeze({
  'poing-kastelan': figer({ id: 'poing-kastelan', nom: 'Poing de Kastelan', nomEn: 'Kastelan Fist', type: 'melee', specialisation: 'Mêlée (Mains nues)', degatsBase: 0, ajouteBF: true, portee: 'immediate', chargeur: null, traits: [], resume: 'Poing massif du robot Kastelan : 6 + bonus de F pour F 60 (0 + bonus de F), sans trait (p. 116).', source: src(116) }),
  'combustor-incendine': figer({ id: 'combustor-incendine', nom: 'Combustor incendine', nomEn: 'Incendine Combustor', type: 'tir', specialisation: 'Tir (Artillerie)', degatsBase: 7, ajouteBF: false, portee: 'moyenne', chargeur: null, traits: [t('flamer'), t('loud')], resume: 'Jet incendiaire embarqué du Kastelan : 7 dégâts, portée moyenne, traits Flamme et Bruyant (p. 116).', source: src(116) }),
  'griffe-a-arc': figer({ id: 'griffe-a-arc', nom: 'Griffe à arc', nomEn: 'Arc Claw', type: 'melee', specialisation: 'Mêlée (Mains nues)', degatsBase: 0, ajouteBF: true, portee: 'immediate', chargeur: null, traits: [t('inflict', 'sonne'), t('loud')], resume: 'Griffe à décharge électrique du Kataphron Breacher : 6 + bonus de F pour F 60 (0 + bonus de F), Sonné et Bruyante (p. 117).', source: src(117) }),
  'canon-grav-lourd': figer({ id: 'canon-grav-lourd', nom: 'Canon grav-lourd', nomEn: 'Heavy Grav-Cannon', type: 'tir', specialisation: 'Tir (Artillerie)', degatsBase: 8, ajouteBF: false, portee: 'longue', chargeur: null, traits: [t('inflict', 'sonne'), t('loud'), t('spread')], resume: 'Canon à gravitons du Kataphron Destroyer : 8 dégâts, portée longue, Sonné, Bruyant, Dispersion (p. 118).', source: src(118) }),
  'blaster-phosphore': figer({ id: 'blaster-phosphore', nom: 'Blaster au phosphore', nomEn: 'Phosphor Blaster', type: 'tir', specialisation: 'Tir (Artillerie)', degatsBase: 8, ajouteBF: false, portee: 'moyenne', chargeur: null, traits: [t('close'), t('inflict', 'enflamme'), t('loud'), t('rend', 1)], resume: 'Blaster au phosphore embarqué (Kataphron Destroyer, Combat Servitor) : 8 dégâts, portée moyenne, Courte, Enflammé, Bruyant, Déchirant (1) ; distinct de la carabine à phosphore de l’armurerie (Explosion de zone, p. 78) (p. 118, 120).', source: src(118) }),
  'morsure': figer({ id: 'morsure', nom: 'Morsure', nomEn: 'Bite', type: 'melee', specialisation: 'Mêlée (Mains nues)', degatsBase: 0, ajouteBF: true, portee: 'immediate', chargeur: null, traits: [t('inflict', 'entrave')], resume: 'Morsure du Serberys Cybercanid : 4 + bonus de F pour F 40 (0 + bonus de F), Entravé (p. 118).', source: src(118) }),
  'pattes-griffues': figer({ id: 'pattes-griffues', nom: 'Pattes griffues', nomEn: 'Clawed Limbs', type: 'melee', specialisation: 'Mêlée (Mains nues)', degatsBase: 0, ajouteBF: true, portee: 'immediate', chargeur: null, traits: [t('inflict', 'a-terre')], resume: 'Griffes des membres du Serberys Cybercanid : 4 + bonus de F pour F 40 (0 + bonus de F), À terre (p. 118).', source: src(118) }),
  'souffle-soufre': figer({ id: 'souffle-soufre', nom: 'Souffle au soufre', nomEn: 'Sulphur Breath', type: 'tir', specialisation: 'Tir (Artillerie)', degatsBase: 3, ajouteBF: false, portee: 'courte', chargeur: null, traits: [t('flamer'), t('inflict', 'aveugle'), t('loud')], resume: 'Nuage de phosphore volatile craché par le Serberys Cybercanid : 3 dégâts, portée courte, Flamme, Aveuglé et Bruyant (p. 118).', source: src(118) }),
  'pinces-hydrauliques': figer({ id: 'pinces-hydrauliques', nom: 'Pinces hydrauliques', nomEn: 'Hydraulic Pincer', type: 'melee', specialisation: 'Mêlée (Mains nues)', degatsBase: 3, ajouteBF: true, portee: 'immediate', chargeur: null, traits: [t('inflict', 'entrave'), t('penetrating', 2)], resume: 'Pinces hydrauliques du Breacher Servitor : 8 + bonus de F pour F 50 (3 + bonus de F), Entravé et Pénétrant (2) (p. 119).', source: src(119) }),
  'lascutter-de-breche': figer({ id: 'lascutter-de-breche', nom: 'Lascutter de brèche', nomEn: 'Breacher Lascutter', type: 'tir', specialisation: 'Tir (Pistolet)', degatsBase: 6, ajouteBF: false, portee: 'courte', chargeur: null, traits: [t('bulky'), t('loud'), t('rend', 3)], resume: 'Lascutter embarqué du Breacher Servitor : 6 dégâts, portée courte, Encombrant, Bruyant, Déchirant (3) (p. 119).', source: src(119) }),
  'igniteur-incendine': figer({ id: 'igniteur-incendine', nom: 'Igniteur incendine', nomEn: 'Incendine Igniter', type: 'tir', specialisation: 'Tir (Artillerie)', degatsBase: 6, ajouteBF: false, portee: 'longue', chargeur: null, traits: [t('flamer'), t('inflict', 'enflamme')], resume: 'Igniteur incendiaire embarqué du Combat Servitor : 6 dégâts, portée longue, Flamme et Enflammé (p. 120).', source: src(120) }),
  'instruments-medicaux': figer({ id: 'instruments-medicaux', nom: 'Instruments médicaux', nomEn: 'Medical Implements', type: 'melee', specialisation: 'Mêlée (Mains nues)', degatsBase: 0, ajouteBF: true, portee: 'immediate', chargeur: null, traits: [t('inflict', 'hemorragique'), t('penetrating', 2)], resume: 'Instruments de soin embarqués du Technomedic Servitor : 4 + bonus de F pour F 40 (0 + bonus de F), Hémorragique et Pénétrant (2) (p. 120).', source: src(120) }),
  'masse-a-choc': figer({ id: 'masse-a-choc', nom: 'Masse à choc', nomEn: 'Shock Maul', type: 'melee', specialisation: 'Mêlée (Une main)', degatsBase: 2, ajouteBF: true, portee: 'immediate', chargeur: null, traits: [t('defensive'), t('loud'), t('inflict', 'sonne')], resume: 'Masse à choc des Skitarii : 6 + bonus de F pour F 40 (2 + bonus de F), Défensive, Bruyante, Sonné ; le statblock ajoute le trait Défensif que le tableau d’armurerie (Livre de base p. 128) n’imprime pas (p. 150-151).', source: src(150) })
});

/**
 * Les 12 statblocks, dans l’ordre du livre : 8 Tech-thralls p. 116-120 puis 4 Skitarii
 * p. 150-151. Chaque profil passe `validerProfil(normaliserProfil(p)) === []` (test unitaire associé).
 */
export const BESTIAIRE_MECHANICUS_JOUEUR = Object.freeze([
  {
    id: 'kastelan-robot', nom: 'Robot Kastelan', nomEn: 'Kastelan Robot', dossier: 'Mechanicus Joueur / Tech-thralls',
    kind: 'PNJ', role: 'elite', camp: 'ennemi', taille: 'grande', vitesse: 'lente', techThrall: true,
    // p. 116 : CC 50 CT 50 F 60 E 70 Ag 40 Int 30 Per 40 FM 30 Soc 30 ; armure 5, blessures 23, critiques 7 (imprimées, formule Élite = 1 -> critiquesMaxFixe), initiative 8, vitesse lente
    carac: { CC: 50, CT: 50, F: 60, E: 70, Ag: 40, Int: 30, Per: 40, FM: 30, Soc: 30 },
    competences: { 'Athlétisme (Force)': 80, Vigilance: 55, Logique: 40, 'Mêlée (Mains nues)': 60, 'Navigation (Surface)': 40, 'Tir (Artillerie)': 60, Réflexes: 50 }, // p. 116
    armure: 5, armes: ['poing-kastelan', 'combustor-incendine'], resolution: null,
    critiquesMaxFixe: 7,
    armesProfil: [
      { id: 'poing-kastelan', competence: 'Mêlée (Mains nues)', valeur: 60, degatsBase: 0, ajouteBF: true, portee: 'immediate' }, // 6 + bonus de F 6 imprimés, p. 116
      { id: 'combustor-incendine', competence: 'Tir (Artillerie)', valeur: 60, degatsBase: 7, ajouteBF: false, portee: 'moyenne', traits: [t('flamer'), t('loud')] } // p. 116
    ],
    traitsTexte: 'Instincts (p. 113) : À distance (tire sur l’ennemi le plus proche et manœuvre pour garder la distance optimale), Brave (retraite quand il perd la moitié de ses blessures) (p. 116). Armure renforcée : +2 armure (inclus dans les 5 imprimées) (p. 116). Esprit machine : ne peut pas être Effrayé, immunisé aux effets de coercition mentale (p. 116). Châssis mécanique : +20 E (inclus dans les 70 imprimées) (p. 116). Doctrina wafer : modifiable par un test Difficile (-10) de Tech (Automates) ; un Kastelan agressif doit d’abord être désactivé (p. 116).',
    notes: 'Coût : 1 000 000 solars, Exotique (table p. 116). Arme secondaire au choix, coût supplémentaire (p. 116-117) : arme de corps à corps (+5 000 solars, 7 + bonus de F, Pénétrant (3)) ; blaster au phosphore lourd (+25 000, 14 dégâts, portée extrême, Enflammé, Bruyant, Déchirant (5)) ; combustor incendine (+18 000, 10 dégâts, portée moyenne, Flamme, Enflammé, Bruyant) ; blaster au phosphore Kastelan (+12 000, 12 dégâts, portée longue, Enflammé, Bruyant, Déchirant (4)).',
    source: src(116)
  },
  {
    id: 'kataphron-breacher', nom: 'Kataphron Breacher', nomEn: 'Kataphron Breacher', dossier: 'Mechanicus Joueur / Tech-thralls',
    kind: 'PNJ', role: 'elite', camp: 'ennemi', taille: 'grande', vitesse: 'lente', techThrall: true,
    // p. 117 : CC 50 CT 50 F 60 E 70 Ag 40 Int 20 Per 50 FM 30 Soc 30 ; armure 5, blessures 23, critiques 7 (imprimées -> critiquesMaxFixe), initiative 9, vitesse lente
    carac: { CC: 50, CT: 50, F: 60, E: 70, Ag: 40, Int: 20, Per: 50, FM: 30, Soc: 30 },
    competences: { 'Athlétisme (Force)': 70, 'Vigilance (Vue)': 60, 'Mêlée (Mains nues)': 60, 'Navigation (Surface)': 35, 'Présence (Intimidation)': 40, 'Tir (Artillerie)': 60, 'Tech (Sécurité)': 30 }, // p. 117
    armure: 5, armes: ['griffe-a-arc', 'fusil-a-arc-lourd'], resolution: null,
    critiquesMaxFixe: 7,
    armesProfil: [
      { id: 'griffe-a-arc', competence: 'Mêlée (Mains nues)', valeur: 60, degatsBase: 0, ajouteBF: true, portee: 'immediate', traits: [t('inflict', 'sonne'), t('loud')] }, // 6 + bonus de F 6 imprimés, p. 117
      { id: 'fusil-a-arc-lourd', competence: 'Tir (Artillerie)', valeur: 60, degatsBase: 18, ajouteBF: false, portee: 'longue', traits: [t('burst'), t('loud')] } // p. 117
    ],
    traitsTexte: 'Instincts (p. 113) : Mêlée (charge l’ennemi le plus proche), Sans peur (se bat jusqu’à la mort sauf ordre de repli) (p. 117). Armure renforcée : +2 armure (inclus) (p. 117). Chenilles de Kataphron : ignore le terrain difficile et vitesse rapide dans les zones dégagées (p. 117). Esprit machine : immunisé à la peur et aux effets de coercition mentale (p. 117). Châssis mécanique : +20 E (inclus) (p. 117).',
    notes: 'Coût : 250 000 solars, Rare (table p. 116). Armes au choix selon le rôle : fusil à arc lourd ou canon à torsion, plus une arme de mêlée comme la griffe à arc (p. 117).',
    source: src(117)
  },
  {
    id: 'kataphron-destroyer', nom: 'Kataphron Destroyer', nomEn: 'Kataphron Destroyer', dossier: 'Mechanicus Joueur / Tech-thralls',
    kind: 'PNJ', role: 'elite', camp: 'ennemi', taille: 'grande', vitesse: 'lente', techThrall: true,
    // p. 118 : CC 50 CT 60 F 50 E 70 Ag 40 Int 20 Per 50 FM 30 Soc 30 ; armure 5, blessures 22, critiques 7 (imprimées -> critiquesMaxFixe), initiative 9, vitesse lente
    carac: { CC: 50, CT: 60, F: 50, E: 70, Ag: 40, Int: 20, Per: 50, FM: 30, Soc: 30 },
    competences: { 'Athlétisme (Force)': 60, 'Vigilance (Vue)': 60, 'Mêlée (Mains nues)': 60, 'Navigation (Surface)': 35, 'Présence (Intimidation)': 40, 'Tir (Artillerie)': 70, 'Tech (Sécurité)': 30 }, // p. 118 ; coquille : « Melee Athletics (Might) 60 » imprimé
    armure: 5, armes: ['canon-grav-lourd', 'blaster-phosphore'], resolution: null,
    critiquesMaxFixe: 7,
    armesProfil: [
      { id: 'canon-grav-lourd', competence: 'Tir (Artillerie)', valeur: 70, degatsBase: 8, ajouteBF: false, portee: 'longue', traits: [t('inflict', 'sonne'), t('loud'), t('spread')] }, // p. 118
      { id: 'blaster-phosphore', competence: 'Tir (Artillerie)', valeur: 70, degatsBase: 8, ajouteBF: false, portee: 'moyenne', traits: [t('close'), t('inflict', 'enflamme'), t('loud'), t('rend', 1)] } // p. 118
    ],
    traitsTexte: 'Instincts (p. 113) : À distance (tire sur l’ennemi le plus proche), Sans peur (p. 118). Armure renforcée : +2 armure (inclus) (p. 118). Chenilles de Kataphron : ignore le terrain difficile, vitesse rapide en zone dégagée (p. 118). Esprit machine : immunisé à la peur et aux coercitions mentales (p. 118). Châssis mécanique : +20 E (inclus) (p. 118).',
    notes: 'Coût : 300 000 solars, Rare (table p. 116). Coquille du livre : la compétence imprimée « Melee Athletics (Might) 60 » (p. 118) est lue Athlétisme (Force) 60 (la spécialisation Mêlée n’existe pas pour Athlétisme).',
    source: src(118)
  },
  {
    id: 'serberys-cybercanid', nom: 'Cybercanidé Serberys', nomEn: 'Serberys Cybercanid', dossier: 'Mechanicus Joueur / Tech-thralls',
    kind: 'PNJ', role: 'troupe', camp: 'ennemi', taille: 'moyenne', vitesse: 'normale', techThrall: true, montureCandidate: true,
    // p. 118 : CC 20 CT 20 F 40 E 50 Ag 50 Int 10 Per 40 FM 30 Soc 20 ; armure 2, blessures 17, critiques 5 (= bonus d'E, Tech-thrall Troupe p. 113), initiative 9, vitesse normale ; monture de cavalerie Skitarii (Livre de base p. 203)
    carac: { CC: 20, CT: 20, F: 40, E: 50, Ag: 50, Int: 10, Per: 40, FM: 30, Soc: 20 },
    competences: { 'Athlétisme (Course)': 50, 'Endurance (Résistance)': 60, 'Réflexes (Équilibre)': 55 }, // p. 118
    armure: 2, armes: ['morsure', 'pattes-griffues', 'souffle-soufre'], resolution: null,
    armesProfil: [
      { id: 'morsure', competence: 'Mêlée (Mains nues)', valeur: 20, degatsBase: 0, ajouteBF: true, portee: 'immediate', traits: [t('inflict', 'entrave')] }, // 4 + bonus de F 4 imprimés, p. 118
      { id: 'pattes-griffues', competence: 'Mêlée (Mains nues)', valeur: 20, degatsBase: 0, ajouteBF: true, portee: 'immediate', traits: [t('inflict', 'a-terre')] }, // 4 + bonus de F 4 imprimés, p. 118
      { id: 'souffle-soufre', competence: 'Tir (Artillerie)', valeur: 25, degatsBase: 3, ajouteBF: false, portee: 'courte', traits: [t('flamer'), t('inflict', 'aveugle'), t('loud')] } // p. 118
    ],
    traitsTexte: 'Instincts (p. 113) : Traqueur (se cache, attaque depuis la Discrétion, se désengage pour recommencer), Brave (retraite à mi-blessures) (p. 118). Pattes augmétiques : +1 bonus de F aux tests de Force concernés (p. 118). Traceur de phéromones : avantage aux tests de Vigilance (Odorat) et Navigation (Pistage), +2 DR pour traquer une cible dont il connaît l’odeur (p. 118). Quadrupède : avantage en Athlétisme (Course), vitesse rapide en ligne droite (p. 118). Châssis mécanique : +20 E (inclus) (p. 118). Bien dressé : une fois par session, relance un test raté effectué sur ordre de son handler (p. 118).',
    notes: 'Coût : 200 000 solars, Exotique (table p. 116). Monture de cavalerie Skitarii : règles des montures au Livre de base p. 203 ; le livre imprime « Medium Construct » p. 118 (taille moyenne retenue). Lien mental avec le cavalier : tous deux partagent leurs sens améliorés (p. 118).',
    source: src(118)
  },
  {
    id: 'auto-proxy-servitor', nom: 'Serviteur auto-proxy', nomEn: 'Auto-Proxy Servitor', dossier: 'Mechanicus Joueur / Tech-thralls',
    kind: 'PNJ', role: 'troupe', camp: 'ennemi', taille: 'moyenne', vitesse: 'lente', techThrall: true,
    // p. 119 : CC 40 CT 40 F 40 E 60 Ag 40 Int 10 Per 40 FM 20 Soc 10 ; armure 2, blessures 18, critiques 6 (= bonus d'E, Tech-thrall Troupe p. 113), initiative 8, vitesse lente
    carac: { CC: 40, CT: 40, F: 40, E: 60, Ag: 40, Int: 10, Per: 40, FM: 20, Soc: 10 },
    competences: { 'Athlétisme (Force)': 50, 'Vigilance (Vue)': 50, 'Endurance (Résistance)': 65 }, // p. 119
    armure: 2, armes: ['aiguillon-taser'], resolution: null,
    armesProfil: [
      { id: 'aiguillon-taser', competence: 'Mêlée (Une main)', valeur: 40, degatsBase: 2, ajouteBF: true, portee: 'immediate', traits: [t('defensive'), t('inflict', 'sonne'), t('loud')] } // 6 + bonus de F 4 imprimés, p. 119
    ],
    traitsTexte: 'Instincts (p. 113) : Traqueur, Prudent (retraite après le quart des blessures perdues) (p. 119). Œil achillien : les cibles visées à distance ne bénéficient pas du couvert, sauf à être entièrement à couvert, et il peut relancer les jets de Sévérité d’un coup critique (p. 119). Esprit machine : immunisé à la peur et aux coercitions mentales (p. 119). Châssis mécanique : +20 E (inclus) (p. 119). Vision partagée : transmet son trait Œil achillien à son handler et aux serviteurs alliés dans la même zone (p. 119).',
    notes: 'Coût : 15 000 solars, Rare (table p. 116). Coquille du livre : la formulation imprimée p. 119 pour le couvert est lue « entièrement à couvert ». Sert aussi de relais de données, d’identification de points faibles et de piratage de nœuds de contrôle (p. 119).',
    source: src(119)
  },
  {
    id: 'breacher-servitor', nom: 'Serviteur breacher', nomEn: 'Breacher Servitor', dossier: 'Mechanicus Joueur / Tech-thralls',
    kind: 'PNJ', role: 'troupe', camp: 'ennemi', taille: 'moyenne', vitesse: 'lente', techThrall: true,
    // p. 119 : CC 40 CT 40 F 50 E 50 Ag 30 Int 20 Per 30 FM 20 Soc 20 ; armure 3, blessures 17, critiques 5 (= bonus d'E, Tech-thrall Troupe p. 113), initiative 6, vitesse lente
    carac: { CC: 40, CT: 40, F: 50, E: 50, Ag: 30, Int: 20, Per: 30, FM: 20, Soc: 20 },
    competences: { 'Athlétisme (Force)': 60, 'Endurance (Résistance)': 60, 'Tech (Sécurité)': 25 }, // p. 119
    armure: 3, armes: ['pinces-hydrauliques', 'lascutter-de-breche'], resolution: null,
    armesProfil: [
      { id: 'pinces-hydrauliques', competence: 'Mêlée (Mains nues)', valeur: 40, degatsBase: 3, ajouteBF: true, portee: 'immediate', traits: [t('inflict', 'entrave'), t('penetrating', 2)] }, // 8 + bonus de F 5 imprimés, p. 119
      { id: 'lascutter-de-breche', competence: 'Tir (Pistolet)', valeur: 40, degatsBase: 6, ajouteBF: false, portee: 'courte', traits: [t('bulky'), t('loud'), t('rend', 3)] } // p. 119
    ],
    traitsTexte: 'Instincts (p. 113) : Mêlée (charge l’ennemi le plus proche), Brave (retraite à mi-blessures) (p. 119). Esprit machine : immunisé à la peur et aux coercitions mentales (p. 119). Châssis mécanique : +20 E (inclus) (p. 119).',
    notes: 'Coût : 15 000 solars, Rare (table p. 116). Premier dans la brèche : coupe portes de soute et cloisons pour créer des accès alternatifs (p. 119).',
    source: src(119)
  },
  {
    id: 'combat-servitor', nom: 'Serviteur de combat', nomEn: 'Combat Servitor', dossier: 'Mechanicus Joueur / Tech-thralls',
    kind: 'PNJ', role: 'troupe', camp: 'ennemi', taille: 'moyenne', vitesse: 'lente', techThrall: true,
    // p. 120 : CC 50 CT 50 F 40 E 50 Ag 30 Int 20 Per 20 FM 20 Soc 20 ; armure 4, blessures 16, critiques 5 (= bonus d'E, Tech-thrall Troupe p. 113), initiative 5, vitesse lente
    carac: { CC: 50, CT: 50, F: 40, E: 50, Ag: 30, Int: 20, Per: 20, FM: 20, Soc: 20 },
    competences: { 'Athlétisme (Force)': 50, 'Endurance (Résistance)': 60, 'Tech (Sécurité)': 25 }, // p. 120
    armure: 4, armes: ['servoclaw', 'igniteur-incendine', 'fusil-melta', 'blaster-phosphore'], resolution: null,
    armesProfil: [
      { id: 'servoclaw', competence: 'Mêlée (Mains nues)', valeur: 50, degatsBase: 3, ajouteBF: true, portee: 'immediate', traits: [t('penetrating', 2)], note: '7 + bonus de F imprimés p. 120 ; coquille : la griffe de serviteur (p. 323) vaut 2 + bonus de F, soit 6 pour F 40' },
      { id: 'igniteur-incendine', competence: 'Tir (Artillerie)', valeur: 50, degatsBase: 6, ajouteBF: false, portee: 'longue', traits: [t('flamer'), t('inflict', 'enflamme')], note: 'au choix : une seule des trois armes à distance (p. 120)' }, // p. 120
      { id: 'fusil-melta', competence: 'Tir (Arme longue)', valeur: 50, degatsBase: 16, ajouteBF: false, portee: 'moyenne', traits: [t('loud'), t('rend', 5)], note: 'au choix (p. 120)' }, // p. 120
      { id: 'blaster-phosphore', competence: 'Tir (Artillerie)', valeur: 50, degatsBase: 8, ajouteBF: false, portee: 'moyenne', traits: [t('close'), t('inflict', 'enflamme'), t('loud'), t('rend', 1)], note: 'au choix (p. 120)' } // p. 120
    ],
    traitsTexte: 'Instincts (p. 113) : Mêlée ou À distance, Sans peur (p. 120). Esprit machine : immunisé à la peur et aux coercitions mentales (p. 120). Châssis mécanique : +20 E (inclus) (p. 120).',
    notes: 'Coût : 15 000 solars, Rare (table p. 116). Armes intégrées au corps : changer l’armement exige un test ardu (-20) de Tech (Augmétiques ou Automates) et des installations appropriées (p. 120) ; peut aussi embarquer une arme de Serviteur armé (Livre de base p. 323) (p. 120). Coquille du livre : « Servo-claw 7 + SL » imprimés p. 120 alors que F 40 donne 2 + 4 = 6 avec la griffe de serviteur p. 323.',
    source: src(120)
  },
  {
    id: 'technomedic-servitor', nom: 'Serviteur technomedic', nomEn: 'Technomedic Servitor', dossier: 'Mechanicus Joueur / Tech-thralls',
    kind: 'PNJ', role: 'troupe', camp: 'ennemi', taille: 'moyenne', vitesse: 'lente', techThrall: true,
    // p. 120 : CC 20 CT 20 F 40 E 60 Ag 30 Int 40 Per 30 FM 30 Soc 30 ; armure 3, blessures 19, critiques 6 (= bonus d'E, Tech-thrall Troupe p. 113), initiative 6, vitesse lente
    carac: { CC: 20, CT: 20, F: 40, E: 60, Ag: 30, Int: 40, Per: 30, FM: 30, Soc: 30 },
    competences: { 'Athlétisme (Force)': 50, 'Médecine (Humains)': 55 }, // p. 120
    armure: 3, armes: ['instruments-medicaux'], resolution: null,
    armesProfil: [
      { id: 'instruments-medicaux', competence: 'Mêlée (Mains nues)', valeur: 20, degatsBase: 0, ajouteBF: true, portee: 'immediate', traits: [t('inflict', 'hemorragique'), t('penetrating', 2)] } // 4 + bonus de F 4 imprimés, p. 120
    ],
    traitsTexte: 'Instincts (p. 113) : Soutien (évite le combat, se concentre sur l’aide aux personnages, soins et réparations), Prudent (retraite après le quart des blessures) (p. 120). Esprit machine : immunisé à la peur et aux coercitions mentales (p. 120). Châssis mécanique : +20 E (inclus) (p. 120). Réseau de mechanosuture : compte comme une trousse de chirurgien intégrée (Livre de base p. 145), dix utilisations, à réapprovisionner normalement (p. 120).',
    notes: 'Coût : 12 000 solars imprimé p. 120 (table p. 116 : 15 000 solars — coquille du livre notée). Soigne les blessures de son maître sans analgésiques (p. 120).',
    source: src(120)
  },
  {
    id: 'skitarii-ranger-alpha', nom: 'Skitarii Ranger Alpha', nomEn: 'Skitarii Ranger Alpha', dossier: 'Mechanicus Joueur / Skitarii',
    kind: 'PNJ', role: 'elite', camp: 'ennemi', taille: 'moyenne', vitesse: 'normale',
    // p. 150 : CC 40 CT 40 F 40 E 40 Ag 60 Int 40 Per 60 FM 30 Soc 30 ; armure 2, blessures 15, critiques 4 (imprimées, formule Élite = 1 -> critiquesMaxFixe), initiative 17 (12 + 5 Protocoles de commandement -> initiativeFixe), vitesse normale, résolution 5
    carac: { CC: 40, CT: 40, F: 40, E: 40, Ag: 60, Int: 40, Per: 60, FM: 30, Soc: 30 },
    competences: { Athlétisme: 50, 'Vigilance (Vue)': 70, 'Vigilance (Ouïe)': 70, Discipline: 40, 'Intuition (Alentours)': 70, 'Navigation (Pistage)': 50, 'Présence (Commandement)': 40, 'Tir (Arme longue)': 45 }, // p. 150
    armure: 2, armes: ['fusil-galvanique', 'caliver-plasma', 'masse-a-choc'], resolution: 5,
    critiquesMaxFixe: 4, initiativeFixe: 17,
    armesProfil: [
      { id: 'fusil-galvanique', competence: 'Tir (Arme longue)', valeur: 45, degatsBase: 8, ajouteBF: false, portee: 'longue', traits: [t('loud'), t('penetrating', 2), t('two-handed')], note: 'Sonné (majeur) sur un coup critique blessant, selon la règle des armes galvaniques (p. 80)' }, // p. 150
      { id: 'caliver-plasma', competence: 'Tir (Arme longue)', valeur: 45, degatsBase: 10, ajouteBF: false, portee: 'longue', traits: [t('burst'), t('loud'), t('penetrating', 6), t('supercharge', 4), t('two-handed')] }, // p. 150
      { id: 'masse-a-choc', competence: 'Mêlée (Une main)', valeur: 40, degatsBase: 2, ajouteBF: true, portee: 'immediate', traits: [t('defensive'), t('loud'), t('inflict', 'sonne')], note: '6 + bonus de F 4 imprimés ; compétence Mêlée (Une main) non imprimée dans les compétences, repli sur CC 40 (p. 316)' } // p. 150
    ],
    traitsTexte: 'Protocoles de commandement : initiative augmentée de 5 (inclus dans les 17 imprimées) (p. 150). Œil de lynx : après l’action Viser, +1 DR au prochain test d’attaque à distance (p. 150). Liaison de données améliorée : tant qu’il est connecté, sa résolution ne peut pas s’épuiser, il ne peut pas devenir Désespéré et a l’avantage à tous les tests de FM (p. 150). Augmétiques omnispex : ignore les traits d’environnement Obscurité ou Mal éclairé de sa zone et des zones adjacentes (p. 150).',
    notes: 'Possessions : Opus Machina, haillons de Skitarii (p. 150). Coquille du livre : le trait Omnispex Augmetics du Ranger Alpha répète « Skitarii Vanguard » au lieu de « Ranger » (p. 150).',
    source: src(150)
  },
  {
    id: 'skitarii-ranger', nom: 'Skitarii Ranger', nomEn: 'Skitarii Ranger', dossier: 'Mechanicus Joueur / Skitarii',
    kind: 'PNJ', role: 'troupe', camp: 'ennemi', taille: 'moyenne', vitesse: 'normale',
    // p. 150 : CC 25 CT 40 F 30 E 35 Ag 30 Int 30 Per 35 FM 35 Soc 20 ; armure 2, blessures 12, critiques 0, initiative 11 (6 + 5 Protocoles de commandement -> initiativeFixe), vitesse normale, résolution 3
    carac: { CC: 25, CT: 40, F: 30, E: 35, Ag: 30, Int: 30, Per: 35, FM: 35, Soc: 20 },
    competences: { 'Vigilance (Vue)': 45, 'Navigation (Pistage)': 40, 'Tir (Arme longue)': 45 }, // p. 150
    armure: 2, armes: ['fusil-galvanique', 'couteau'], resolution: 3,
    initiativeFixe: 11,
    armesProfil: [
      { id: 'fusil-galvanique', competence: 'Tir (Arme longue)', valeur: 45, degatsBase: 8, ajouteBF: false, portee: 'longue', traits: [t('loud'), t('penetrating', 2), t('two-handed')], note: 'Sonné (majeur) sur un coup critique blessant, règle des armes galvaniques (p. 80)' }, // p. 150
      { id: 'couteau', competence: 'Mêlée (Une main)', valeur: 25, degatsBase: 0, ajouteBF: true, portee: 'immediate', traits: [t('subtle'), t('thrown', 'courte')], note: '3 + bonus de F 3 imprimés, couteau du Livre de base p. 128 (0 + bonus de F, Discret, Lancer (courte))' } // p. 150
    ],
    traitsTexte: 'Protocoles de commandement : initiative augmentée de 5 (inclus dans les 11 imprimées) (p. 150). Œil de lynx : après l’action Viser, +1 DR au prochain test d’attaque à distance (p. 150). Augmétiques omnispex : ignore Obscurité et Mal éclairé dans sa zone et les zones adjacentes (p. 150).',
    notes: 'Possessions : Opus Machina, haillons de Skitarii (p. 150). Poursuit sa proie des mois ou des années avec son fusil galvanique à long canon (p. 150).',
    source: src(150)
  },
  {
    id: 'skitarii-vanguard-alpha', nom: 'Skitarii Vanguard Alpha', nomEn: 'Skitarii Vanguard Alpha', dossier: 'Mechanicus Joueur / Skitarii',
    kind: 'PNJ', role: 'elite', camp: 'ennemi', taille: 'moyenne', vitesse: 'normale',
    // p. 151 : CC 40 CT 50 F 40 E 40 Ag 40 Int 40 Per 50 FM 40 Soc 40 ; armure 2, blessures 16, critiques 4 (imprimées -> critiquesMaxFixe), initiative 14 (9 + 5 Protocoles -> initiativeFixe), vitesse normale, résolution 5
    carac: { CC: 40, CT: 50, F: 40, E: 40, Ag: 40, Int: 40, Per: 50, FM: 40, Soc: 40 },
    competences: { 'Vigilance (Vue)': 55, 'Intuition (Humains)': 60, 'Logique (Investigation)': 55, 'Mêlée (Une main)': 50, 'Présence (Interrogatoire)': 50, 'Tir (Arme longue)': 55, 'Rapport (Questionnement)': 50, 'Tech (Sécurité)': 50 }, // p. 151
    armure: 2, armes: ['carabine-radium', 'masse-a-choc'], resolution: 5,
    critiquesMaxFixe: 4, initiativeFixe: 14,
    armesProfil: [
      { id: 'carabine-radium', competence: 'Tir (Arme longue)', valeur: 55, degatsBase: 8, ajouteBF: false, portee: 'moyenne', traits: [t('inflict', 'empoisonne'), t('loud'), t('two-handed')], note: 'règle des armes au radium p. 81' }, // p. 151
      { id: 'masse-a-choc', competence: 'Mêlée (Une main)', valeur: 50, degatsBase: 2, ajouteBF: true, portee: 'immediate', traits: [t('defensive'), t('loud'), t('inflict', 'sonne')] } // 6 + bonus de F 4 imprimés, p. 151
    ],
    traitsTexte: 'Protocoles de commandement : initiative augmentée de 5 (inclus dans les 14 imprimées) (p. 151). Liaison de données améliorée : tant qu’il est connecté, sa résolution ne s’épuise pas, il ne devient pas Désespéré, avantage aux tests de FM (p. 151). Augmétiques omnispex : ignore Obscurité et Mal éclairé dans sa zone et les zones adjacentes (p. 151). Saturation radique : les non-Adeptus Mechanicus partageant sa zone deviennent Empoisonnés (mineur), effet non cumulatif (p. 151).',
    notes: 'Possessions : Opus Machina, haillons de Skitarii (p. 151).',
    source: src(151)
  },
  {
    id: 'skitarii-vanguard', nom: 'Skitarii Vanguard', nomEn: 'Skitarii Vanguard', dossier: 'Mechanicus Joueur / Skitarii',
    kind: 'PNJ', role: 'troupe', camp: 'ennemi', taille: 'moyenne', vitesse: 'normale',
    // p. 151 : CC 30 CT 35 F 35 E 40 Ag 25 Int 35 Per 25 FM 35 Soc 20 ; armure 2, blessures 14, critiques 0, initiative 11 (6 + 5 Protocoles -> initiativeFixe), vitesse normale, résolution 3
    carac: { CC: 30, CT: 35, F: 35, E: 40, Ag: 25, Int: 35, Per: 25, FM: 35, Soc: 20 },
    competences: { 'Logique (Investigation)': 45, 'Tir (Arme longue)': 45, 'Tech (Sécurité)': 40 }, // p. 151
    armure: 2, armes: ['carabine-radium', 'couteau'], resolution: 3,
    initiativeFixe: 11,
    armesProfil: [
      { id: 'carabine-radium', competence: 'Tir (Arme longue)', valeur: 45, degatsBase: 8, ajouteBF: false, portee: 'moyenne', traits: [t('inflict', 'empoisonne'), t('loud'), t('two-handed')], note: 'règle des armes au radium p. 81' }, // p. 151
      { id: 'couteau', competence: 'Mêlée (Une main)', valeur: 30, degatsBase: 0, ajouteBF: true, portee: 'immediate', traits: [t('subtle'), t('thrown', 'courte')], note: '3 + bonus de F 3 imprimés, couteau du Livre de base p. 128' } // p. 151
    ],
    traitsTexte: 'Protocoles de commandement : initiative augmentée de 5 (inclus dans les 11 imprimées) (p. 151). Augmétiques omnispex : ignore Obscurité et Mal éclairé dans sa zone et les zones adjacentes (p. 151). Saturation radique : les non-Adeptus Mechanicus partageant sa zone deviennent Empoisonnés (mineur), effet non cumulatif (p. 151).',
    notes: 'Possessions : Opus Machina, haillons de Skitarii (p. 151). Tirs hyper-irradiés et aura débilitante à laquelle il est lui-même endurci (p. 151).',
    source: src(151)
  }
].map(figer));
