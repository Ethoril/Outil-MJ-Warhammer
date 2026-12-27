/**
 * Imperium Maledictum : bestiaire du Core Book, tranche 2 (p. 328-338) — 13 statblocks :
 * Astra Militarum (p. 329-330), Adeptus Ministorum (p. 331-332), Inquisition (p. 334-335)
 * et Navis Imperialis & Libres-Marchands (p. 337-338).
 * Module de données pur : 0 import, aucun accès au DOM.
 *
 * Chaque valeur de jeu est relevée telle qu'imprimée (page PDF = page imprimée, citée dans
 * `source`) : caractéristiques CC CT F E Ag Int Per FM Soc (WS BS Str Tgh Ag Int Per Wil Fel),
 * armure, blessures, blessures critiques, initiative, vitesse, résolution, compétences,
 * attaques et possessions. Aucune valeur inventée, aucun texte du livre recopié :
 * `traitsTexte`/`notes` sont des paraphrases courtes en français. Yards = mètres, même valeur.
 *
 * Schéma d'un profil (champs facultatifs absents = lus comme vides) — même schéma que le lot I21 :
 * `{ id, nom, nomEn, dossier, kind: 'PNJ', role, camp: 'ennemi', taille, vitesse,
 *    carac, competences, armure, armes, armesProfil?, resolution, destinMax?,
 *    blessuresMaxFixe?, critiquesMaxFixe?, initiativeFixe?, champForce?, traitsTexte, notes, source }`.
 * - `role` : 'troupe' | 'elite' | 'chef' (Troop / Elite / Leader, p. 317).
 * - Piège du Core Book (formule PJ p. 88) : si le statblock imprime des blessures différentes
 *   de la formule, `blessuresMaxFixe` reprend la valeur imprimée (Sœur de bataille p. 332 :
 *   19 blessures imprimées au lieu de 21 ; Libre-marchand p. 338 : 13 au lieu de 12).
 * - `armure` : valeur unique imprimée (p. 316) ; quand le livre imprime un champ de force
 *   (« 1 + 1d10 », « 1d10 », « 2 + 1d10 », p. 316 et 142), la base est stockée dans `armure`
 *   et le champ réfracteur dans `champForce` (protection '1d10', p. 142).
 * - `destinMax` : 1 point de Destin imprimé (trait Foi sincère, p. 331-332).
 * - `armes` : ids d'armes (catalogue ARMES_CORE de armes-core.js, ou ARMES_BESTIAIRE_CORE_2
 *   ci-dessous pour les attaques propres aux statblocks absentes de l'armurerie de base).
 * - `armesProfil` : attaques imprimées du statblock `{ id, competence, valeur, degatsBase,
 *    ajouteBF, portee, note? }` ; pour la mêlée, `degatsBase` est la partie hors bonus de F
 *   (le livre imprime « X + différence de DR » avec le bonus de F inclus, p. 316).
 * - Différence brief/livre : le brief annonce un « Navigator » p. 338 ; la page imprime
 *   MERCHANT TRADER (Élite) — le livre gagne, le 13e profil est le Libre-marchand.
 */
const t = (id, valeur) => (valeur === undefined ? { id } : { id, valeur });
// Gel profond récursif (comme bestiaire-core-1.js) : profils, carac, competences, armes,
// armesProfil, champForce et traits d'armes sont tous gelés.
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
 * Armes propres aux statblocks de p. 328-338, absentes de l'armurerie de base (ARMES_CORE) :
 * pistolet automatique lourd silencieux (acolyte p. 334), lame de pouvoir de culte de mort
 * (p. 334), épée mono (libre-marchand p. 338) et pistolet bolter de la Sœur de bataille
 * (portée courte imprimée dans le statblock p. 332, moyenne dans le tableau p. 132 — le
 * statblock prime, comme `baton-de-force-primaris` en I21). Le fouet de flagellation du
 * Dévot (p. 331) est le fouet ordinaire ('fouet', p. 128 : 0 + bonus de F, Bruyant, Allonge).
 * Schéma d'arme de profils.js : `{ id, nom, type, specialisation, degatsBase, ajouteBF,
 * portee, chargeur, traits, source }` (+ `nomEn`, `resume` en paraphrase courte).
 */
export const ARMES_BESTIAIRE_CORE_2 = Object.freeze({
  'pistolet-automatique-lourd-silencieux': figer({ id: 'pistolet-automatique-lourd-silencieux', nom: 'Pistolet automatique lourd silencieux', nomEn: 'Silenced Stub Pistol', type: 'tir', specialisation: 'Tir (Pistolet)', degatsBase: 6, ajouteBF: false, portee: 'moyenne', chargeur: 2, traits: [t('burst'), t('close')], resume: 'Pistolet automatique lourd à silencieux de l’acolyte : 6 + DR, rafale courte, rapprochée, sans le trait Bruyant (p. 334 ; chargeur 2 du pistolet automatique lourd, p. 133).', source: src(334) }),
  'lame-de-pouvoir-de-culte': figer({ id: 'lame-de-pouvoir-de-culte', nom: 'Lame de pouvoir de culte de mort', nomEn: 'Death Cult Power Blade', type: 'melee', specialisation: 'Mêlée (Une main)', degatsBase: 4, ajouteBF: true, portee: 'immediate', chargeur: null, traits: [t('penetrating', 4)], resume: 'Lame cérémonielle de culte de mort : 8 + DR pour F 40 (4 + bonus de F 4), Pénétrant (4) (p. 334).', source: src(334) }),
  'epee-mono': figer({ id: 'epee-mono', nom: 'Épée mono', nomEn: 'Mono Sword', type: 'melee', specialisation: 'Mêlée (Une main)', degatsBase: 2, ajouteBF: true, portee: 'immediate', chargeur: null, traits: [t('penetrating', 2)], resume: 'Lame mono-moléculaire du libre-marchand : 5 + DR pour F 30 (2 + bonus de F 3), Pénétrant (2) (p. 338).', source: src(338) }),
  'pistolet-bolter-soeur': figer({ id: 'pistolet-bolter-soeur', nom: 'Pistolet bolter de Sœur de bataille', nomEn: 'Bolt Pistol (Battle Sister)', type: 'tir', specialisation: 'Tir (Pistolet)', degatsBase: 8, ajouteBF: false, portee: 'courte', chargeur: 2, traits: [t('burst'), t('close'), t('loud'), t('penetrating', 4), t('spread')], resume: 'Pistolet bolter de la Sœur de bataille : 8 + DR, rafale, rapprochée, bruyante, Pénétrant (4), Dispersion, chargeur 2 (p. 132) ; portée courte imprimée dans le statblock p. 332, au lieu de moyenne dans le tableau d’armes p. 132 — le statblock prime.', source: src(332) })
});

/**
 * Les 13 statblocks de p. 328-338, dans l’ordre du brief (livre : p. 329-330, 331-332,
 * 334-335, 337-338). Chaque profil passe `validerProfil(normaliserProfil(p)) === []`
 * (test unitaire associé).
 */
export const BESTIAIRE_CORE_2 = Object.freeze([
  {
    id: 'trooper', nom: 'Troupier', nomEn: 'Astra Militarum Trooper', dossier: 'Livre de base / Astra Militarum',
    kind: 'PNJ', role: 'troupe', camp: 'ennemi', taille: 'moyenne', vitesse: 'normale',
    // p. 329 : CC 30 CT 30 F 40 E 40 Ag 30 Int 25 Per 30 FM 30 Soc 25 ; armure 4, blessures 15, critiques 0, initiative 6, vitesse normale, résolution 2
    carac: { CC: 30, CT: 30, F: 40, E: 40, Ag: 30, Int: 25, Per: 30, FM: 30, Soc: 25 },
    competences: { Discipline: 40, Médecine: 30, Mêlée: 40, Tir: 40 }, // p. 329
    armure: 4, armes: ['fusil-laser', 'couteau', 'grenade-fragmentation', 'grenade-krak'], resolution: 2,
    armesProfil: [
      { id: 'fusil-laser', competence: 'Tir (Arme longue)', valeur: 40, degatsBase: 6, ajouteBF: false, portee: 'longue' }, // p. 329
      { id: 'couteau', competence: 'Mêlée (Une main)', valeur: 40, degatsBase: 0, ajouteBF: true, portee: 'immediate' }, // 4 + DR imprimés = 0 + bonus de F 4, p. 329
      { id: 'grenade-fragmentation', competence: 'Tir (Lancer)', valeur: 30, degatsBase: 6, ajouteBF: false, portee: 'moyenne' }, // p. 329, 136
      { id: 'grenade-krak', competence: 'Tir (Lancer)', valeur: 30, degatsBase: 12, ajouteBF: false, portee: 'moyenne' } // p. 329, 136
    ],
    traitsTexte: 'Stoïque : avantage aux tests pour résister à l’état Effrayé ou en finir (p. 329).',
    notes: 'Possessions : armure de flak de l’Astra Militarum, plaque d’identité, masque à gaz, outil de tranchée, exemplaire du Primer de l’infanterie impériale, uniforme, équipement de survie en sac à dos, 30 solars (p. 329). Variantes (médecin, vox, lascutter, spécialiste d’armes, équipe d’armes lourdes) : profils à part (p. 328-329). Coquille du livre : grenades imprimées avec Tir (Lancer) 30 au lieu de Tir 40 (p. 329).',
    source: src(329)
  },
  {
    id: 'tempestus-scion', nom: 'Scion Tempestus', nomEn: 'Tempestus Scion', dossier: 'Livre de base / Astra Militarum',
    kind: 'PNJ', role: 'elite', camp: 'ennemi', taille: 'moyenne', vitesse: 'normale',
    // p. 330 : CC 40 CT 45 F 50 E 50 Ag 40 Int 30 Per 40 FM 30 Soc 25 ; armure 6, blessures 18, critiques 1, initiative 8, vitesse normale, résolution 3
    carac: { CC: 40, CT: 45, F: 50, E: 50, Ag: 40, Int: 30, Per: 40, FM: 30, Soc: 25 },
    competences: { Athlétisme: 60, Vigilance: 50, Discipline: 50, Endurance: 60, Médecine: 40, Mêlée: 50, Navigation: 40, Tir: 50, 'Tir (Arme longue)': 60, Réflexes: 50 }, // p. 330
    armure: 6, armes: ['fusil-laser-hot-shot', 'couteau', 'grenade-fragmentation', 'grenade-krak'], resolution: 3,
    armesProfil: [
      { id: 'fusil-laser-hot-shot', competence: 'Tir (Arme longue)', valeur: 60, degatsBase: 8, ajouteBF: false, portee: 'longue' }, // p. 330
      { id: 'couteau', competence: 'Mêlée (Une main)', valeur: 50, degatsBase: 0, ajouteBF: true, portee: 'immediate' }, // 5 + DR imprimés = 0 + bonus de F 5, p. 330
      { id: 'grenade-fragmentation', competence: 'Tir (Lancer)', valeur: 50, degatsBase: 6, ajouteBF: false, portee: 'moyenne' }, // p. 330, 136
      { id: 'grenade-krak', competence: 'Tir (Lancer)', valeur: 50, degatsBase: 12, ajouteBF: false, portee: 'moyenne' } // p. 330, 136
    ],
    traitsTexte: 'Zone de tir : après une attaque à distance lui infligeant une blessure, les autres Scions Tempestus qui font une attaque à distance contre la même cible gagnent +1 DR jusqu’au début de son prochain tour (p. 330). Troupe de choc : si la cible est surprise, test Intermédiaire (+0) de Discipline (Peur) ou état Effrayé ; si tout le groupe est Effrayé, sa Supériorité tombe à 0 (p. 330). Stoïque : avantage contre l’état Effrayé (p. 330).',
    notes: 'Possessions : armure carapace Tempestus avec casque à omniviseur (photo-viseurs, respirateur et perle vox intégrés), trousse de chirurgien, plaque d’identité, magnoculaires, pict-enregistreur, Primer de l’infanterie impériale (p. 330).',
    source: src(330)
  },
  {
    id: 'commissar', nom: 'Commissaire', nomEn: 'Commissar', dossier: 'Livre de base / Astra Militarum',
    kind: 'PNJ', role: 'chef', camp: 'ennemi', taille: 'moyenne', vitesse: 'normale',
    // p. 330 : CC 45 CT 45 F 40 E 50 Ag 30 Int 40 Per 40 FM 50 Soc 40 ; armure 3, blessures 19, critiques 5 (chef = bonus d’E), initiative 7, vitesse normale, résolution 3
    carac: { CC: 45, CT: 45, F: 40, E: 50, Ag: 30, Int: 40, Per: 40, FM: 50, Soc: 40 },
    competences: { Athlétisme: 50, Vigilance: 50, Discipline: 60, 'Discipline (Peur)': 70, 'Intuition (Humains)': 50, Erudition: 50, Mêlée: 50, 'Mêlée (Une main)': 60, Présence: 50, 'Présence (Intimidation)': 70, 'Présence (Commandement)': 60, Tir: 50, 'Tir (Pistolet)': 60, Rapport: 50 }, // p. 330
    armure: 3, armes: ['pistolet-bolter', 'epee-energetique'], resolution: 3,
    armesProfil: [
      { id: 'pistolet-bolter', competence: 'Tir (Pistolet)', valeur: 60, degatsBase: 8, ajouteBF: false, portee: 'moyenne' }, // p. 330
      { id: 'epee-energetique', competence: 'Mêlée (Une main)', valeur: 60, degatsBase: 4, ajouteBF: true, portee: 'immediate' } // 8 + DR imprimés = 4 + bonus de F 4, p. 330
    ],
    traitsTexte: 'Aura de discipline : les alliés qui le voient gagnent +1 DR aux tests de Discipline (Peur) (p. 330). Stoïque : avantage contre l’état Effrayé (p. 330). Exécution sommaire : en réaction, peut exécuter un PNJ sous ses ordres à courte portée qui échoue un test de Discipline ou fait un jet sur la table des Périls du Warp ; tant qu’il vit, les alliés qui le voient réussissent automatiquement leurs tests de Discipline jusqu’à la fin de la rencontre et la Supériorité du groupe perd 1 (p. 330).',
    notes: 'Possessions : uniforme de commissaire, plaque d’identité, veste de flak, Primer de l’infanterie impériale avec marque-page, 100 solars (p. 330).',
    source: src(330)
  },
  {
    id: 'devout', nom: 'Dévot', nomEn: 'Devout', dossier: 'Livre de base / Adeptus Ministorum',
    kind: 'PNJ', role: 'troupe', camp: 'ennemi', taille: 'moyenne', vitesse: 'normale',
    // p. 331 : CC 25 CT 25 F 25 E 35 Ag 30 Int 30 Per 25 FM 40 Soc 35 ; armure 0, blessures 12, critiques 0, initiative 5, vitesse normale, résolution 1 ; 1 point de Destin (Foi sincère)
    carac: { CC: 25, CT: 25, F: 25, E: 35, Ag: 30, Int: 30, Per: 25, FM: 40, Soc: 35 },
    competences: { Discipline: 50, 'Endurance (Douleur)': 40, Erudition: 40, 'Erudition (Théologie)': 50, Présence: 40, Rapport: 40 }, // p. 331
    armure: 0, armes: ['fouet'], resolution: 1, destinMax: 1,
    armesProfil: [
      { id: 'fouet', competence: 'Mêlée (Une main)', valeur: 25, degatsBase: 0, ajouteBF: true, portee: 'immediate' } // 2 + DR imprimés = 0 + bonus de F 2, p. 331 (fouet p. 128 : Bruyant, Allonge)
    ],
    traitsTexte: 'Foi sincère : 1 point de Destin (p. 331).',
    notes: 'Possessions : robes en haillons, icône sainte (p. 331).',
    source: src(331)
  },
  {
    id: 'battle-sister', nom: 'Sœur de bataille', nomEn: 'Battle Sister', dossier: 'Livre de base / Adeptus Ministorum',
    kind: 'PNJ', role: 'elite', camp: 'ennemi', taille: 'moyenne', vitesse: 'normale',
    // p. 332 : CC 50 CT 50 F 60 E 50 Ag 30 Int 25 Per 40 FM 50 Soc 25 ; armure 10, blessures 19 imprimées (formule p. 88 : 6+2x5+5 = 21 -> blessuresMaxFixe), critiques 1, initiative 7, vitesse normale, résolution 3 ; 1 point de Destin
    carac: { CC: 50, CT: 50, F: 60, E: 50, Ag: 30, Int: 25, Per: 40, FM: 50, Soc: 25 },
    competences: { Athlétisme: 70, Vigilance: 50, Discipline: 60, 'Discipline (Peur)': 70, 'Discipline (Psychique)': 70, Endurance: 60, Erudition: 30, 'Erudition (Théologie)': 40, Médecine: 30, 'Médecine (Humains)': 40, Mêlée: 60, Présence: 40, Tir: 60, 'Tir (Arme longue)': 70, Réflexes: 40 }, // p. 332
    armure: 10, armes: ['bolter', 'pistolet-bolter-soeur', 'grenade-fragmentation', 'grenade-krak'], resolution: 3, destinMax: 1,
    blessuresMaxFixe: 19, // blessures 19 imprimées p. 332 (au lieu de 21 = 6 + 2x5 + 5, p. 88)
    armesProfil: [
      { id: 'bolter', competence: 'Tir (Arme longue)', valeur: 70, degatsBase: 8, ajouteBF: false, portee: 'longue' }, // p. 330, 332
      { id: 'pistolet-bolter-soeur', competence: 'Tir (Pistolet)', valeur: 60, degatsBase: 8, ajouteBF: false, portee: 'courte', note: 'portée courte imprimée p. 332 (moyenne pour l’arme p. 132)' }, // p. 332
      { id: 'grenade-fragmentation', competence: 'Tir (Lancer)', valeur: 50, degatsBase: 6, ajouteBF: false, portee: 'moyenne' }, // p. 332, 136
      { id: 'grenade-krak', competence: 'Tir (Lancer)', valeur: 50, degatsBase: 12, ajouteBF: false, portee: 'moyenne' } // p. 332, 136
    ],
    capacites: ['nier-sorcier'],
    traitsTexte: 'Abjurer le sorcier : en réaction quand un psyker à portée moyenne manifeste un pouvoir, test de FM de même difficulté que le pouvoir ; en cas de réussite, le DR du psyker est réduit d’autant, ce qui peut le faire échouer (p. 332). Foi sincère : 1 point de Destin (p. 332).',
    notes: 'Possessions : armure de pouvoir sororitas, icône sainte (p. 332). Coquilles du livre : pistolet bolter imprimé avec portée courte p. 332 (moyenne dans le tableau d’armes p. 132) — arme dédiée « Pistolet bolter de Sœur de bataille » ; grenades imprimées avec Tir (Lancer) 50 au lieu de Tir 60 (p. 332).',
    source: src(332)
  },
  {
    id: 'ministorum-priest', nom: 'Prêtre du Ministorum', nomEn: 'Ministorum Priest', dossier: 'Livre de base / Adeptus Ministorum',
    kind: 'PNJ', role: 'elite', camp: 'ennemi', taille: 'moyenne', vitesse: 'normale',
    // p. 332 : CC 30 CT 30 F 30 E 30 Ag 30 Int 40 Per 40 FM 50 Soc 40 ; armure « 1 + 1d10 » (champ de force, p. 316, 142), blessures 14, critiques 1, initiative 7, vitesse normale, résolution 1 ; 1 point de Destin
    carac: { CC: 30, CT: 30, F: 30, E: 30, Ag: 30, Int: 40, Per: 40, FM: 50, Soc: 40 },
    competences: { Vigilance: 50, Discipline: 60, 'Intuition (Humains)': 50, 'Linguistique (Haut Gothique)': 50, Erudition: 50, 'Erudition (Théologie)': 60, Présence: 50, 'Présence (Commandement)': 60, Rapport: 50 }, // p. 332
    armure: 1, armes: ['pistolet-automatique', 'epee-tronconneuse'], resolution: 1, destinMax: 1,
    champForce: { id: 'refractor', nom: 'Rosarius', protection: '1d10', overload: 10, actif: true, horsService: false }, // armure imprimée « 1 + 1d10 » p. 332 : base 1 + 1d10, soit un champ réfracteur (p. 316, 142)
    armesProfil: [
      { id: 'pistolet-automatique', competence: 'Tir (Pistolet)', valeur: 30, degatsBase: 5, ajouteBF: false, portee: 'moyenne' }, // p. 332, 133
      { id: 'epee-tronconneuse', competence: 'Mêlée (Une main)', valeur: 30, degatsBase: 3, ajouteBF: true, portee: 'immediate' } // 6 + DR imprimés = 3 + bonus de F 3, p. 332
    ],
    traitsTexte: 'Foi sincère : 1 point de Destin (p. 332). Hymne de guerre : action, test de Présence (Commandement) ; en cas de réussite, un allié de la faction Ecclésiarchie qui l’entend peut faire une seconde attaque de mêlée la prochaine fois qu’il en fait une (p. 332).',
    notes: 'Possessions : robe de prêtre du Ministorum, icône sainte, haut-parleur laudateur, rosarius, 50 solars (p. 332). Armure imprimée « 1 + 1d10 » p. 332 : armure 1, plus 1d10 du champ de force (p. 316, 142). Le livre se contredit : un Rosarius est un champ de conversion, 2d10 avec flash aveuglant (p. 142) ; chiffres du profil gardés, sans flash (décision du MJ, 27/12/2026). Coquille du livre : le statblock imprime « 1 + 1d10 » (champ réfracteur 1d10/surcharge 10, p. 142) mais les possessions nomment un Rosarius (variante de champ de conversion 2d10/surcharge 20 avec flash aveuglant, p. 142) — les valeurs imprimées du statblock sont conservées (p. 332 vs p. 142).',
    source: src(332)
  },
  {
    id: 'acolyte', nom: 'Acolyte', nomEn: 'Acolyte', dossier: 'Livre de base / Inquisition',
    kind: 'PNJ', role: 'elite', camp: 'ennemi', taille: 'moyenne', vitesse: 'normale',
    // p. 334 : CC 30 CT 30 F 30 E 40 Ag 30 Int 40 Per 40 FM 50 Soc 40 ; armure 2, blessures 16, critiques 1, initiative 7, vitesse normale, résolution 2
    carac: { CC: 30, CT: 30, F: 30, E: 40, Ag: 30, Int: 40, Per: 40, FM: 50, Soc: 40 },
    competences: { Vigilance: 50, Discipline: 60, Endurance: 50, Intuition: 50, 'Intuition (Humains)': 60, Linguistique: 50, Logique: 50, 'Logique (Enquête)': 60, Erudition: 50, 'Mêlée (Une main)': 40, Présence: 60, 'Présence (Intimidation)': 70, Tir: 40, 'Tir (Pistolet)': 50, Rapport: 50, 'Rapport (Tromperie)': 60, 'Rapport (Questionnement)': 60, Réflexes: 40, Discrétion: 40 }, // p. 334
    armure: 2, armes: ['pistolet-automatique-lourd-silencieux', 'electro-matraque', 'grenade-fumigene'], resolution: 2,
    armesProfil: [
      { id: 'pistolet-automatique-lourd-silencieux', competence: 'Tir (Pistolet)', valeur: 50, degatsBase: 6, ajouteBF: false, portee: 'moyenne' }, // p. 334
      { id: 'electro-matraque', competence: 'Mêlée (Une main)', valeur: 40, degatsBase: 2, ajouteBF: true, portee: 'immediate' }, // 5 + DR imprimés = 2 + bonus de F 3, p. 334
      { id: 'grenade-fumigene', competence: 'Tir (Lancer)', valeur: 30, degatsBase: 0, ajouteBF: false, portee: 'moyenne', note: '0 dégât ; la zone devient très voilée 3 rounds (p. 334, 136)' } // p. 334, 136
    ],
    traitsTexte: 'Ordo : membre d’un Ordo de l’Inquisition ; avantage à certains tests si la source ou la cible est du type de son Ordo (hérétique, xénos ou démon : Discipline (Psychique), Discipline (Peur), Navigation (Pistage), p. 334). Chercheur de vérité : avantage au premier test d’Intuition (Humains) contre un individu (p. 334).',
    notes: 'Possessions : bodyglove armé sous des vêtements discrets, chrono, sangsue de communications, tablette de données, kit de déguisement, magnoculaires, menottes, photo-viseurs, recycleur, perle vox, 100 solars (p. 334). Coquilles du livre : grenade fumigène imprimée avec Tir (Lancer) 30 au lieu de Tir 40, et trait Bruyant imprimé sur la grenade p. 334 mais absent du tableau des grenades p. 136 (p. 334).',
    source: src(334)
  },
  {
    id: 'death-cult-assassin', nom: 'Assassin de culte de mort', nomEn: 'Death Cult Assassin', dossier: 'Livre de base / Inquisition',
    kind: 'PNJ', role: 'elite', camp: 'ennemi', taille: 'moyenne', vitesse: 'normale',
    // p. 334 : CC 45 CT 30 F 40 E 40 Ag 50 Int 25 Per 35 FM 50 Soc 25 ; armure 2, blessures 17, critiques 1, initiative 8, vitesse normale, résolution 3
    carac: { CC: 45, CT: 30, F: 40, E: 40, Ag: 50, Int: 25, Per: 35, FM: 50, Soc: 25 },
    competences: { Athlétisme: 60, Vigilance: 50, Dextérité: 60, Discipline: 60, Endurance: 50, 'Erudition (Théologie)': 40, Mêlée: 50, 'Mêlée (Une main)': 60, Tir: 40, 'Tir (Arme longue)': 50, Réflexes: 60, Discrétion: 60 }, // p. 334
    armure: 2, armes: ['lame-de-pouvoir-de-culte', 'fusil-de-sniper', 'couteau'], resolution: 3,
    armesProfil: [
      { id: 'lame-de-pouvoir-de-culte', competence: 'Mêlée (Une main)', valeur: 65, degatsBase: 4, ajouteBF: true, portee: 'immediate' }, // 8 + DR imprimés = 4 + bonus de F 4, p. 334
      { id: 'fusil-de-sniper', competence: 'Tir (Arme longue)', valeur: 45, degatsBase: 8, ajouteBF: false, portee: 'extreme' }, // p. 334, 133
      { id: 'couteau', competence: 'Mêlée (Une main)', valeur: 65, degatsBase: 0, ajouteBF: true, portee: 'immediate' } // 4 + DR imprimés = 0 + bonus de F 4, p. 334
    ],
    traitsTexte: 'Soif de sang : après avoir infligé une blessure, avantage à sa prochaine attaque (p. 334). Martyre : quand il subit une ou plusieurs blessures, il perd l’état Effrayé s’il l’avait ; les alliés Effrayés à courte portée qui le voient peuvent aussitôt tester Discipline (Peur) avec avantage en action gratuite, et ne sont plus Effrayés en cas de réussite (p. 334).',
    notes: 'Possessions : bodyglove armé, icône sainte (p. 334). Coquilles du livre : lame de pouvoir et couteau imprimés avec Mêlée (Une main) 65 au lieu de 60, et fusil de sniper imprimé avec Tir (Arme longue) 45 au lieu de 50 (p. 334).',
    source: src(334)
  },
  {
    id: 'interrogator', nom: 'Interrogateur', nomEn: 'Interrogator', dossier: 'Livre de base / Inquisition',
    kind: 'PNJ', role: 'chef', camp: 'ennemi', taille: 'moyenne', vitesse: 'normale',
    // p. 335 : CC 50 CT 30 F 30 E 40 Ag 40 Int 50 Per 50 FM 50 Soc 40 ; armure 5, blessures 16, critiques 4 (chef = bonus d’E), initiative 9, vitesse normale, résolution 3
    carac: { CC: 50, CT: 30, F: 30, E: 40, Ag: 40, Int: 50, Per: 50, FM: 50, Soc: 40 },
    competences: { Vigilance: 60, Dextérité: 50, Discipline: 60, Endurance: 50, Intuition: 60, 'Logique (Enquête)': 60, Erudition: 60, Médecine: 60, Mêlée: 60, Présence: 60, 'Présence (Interrogatoire)': 70, Tir: 40, Rapport: 50 }, // p. 335
    armure: 5, armes: ['pistolet-a-aiguilles', 'couteau-de-pouvoir', 'grenade-suffocante'], resolution: 3,
    armesProfil: [
      { id: 'pistolet-a-aiguilles', competence: 'Tir (Pistolet)', valeur: 40, degatsBase: 1, ajouteBF: false, portee: 'moyenne' }, // p. 335, 133
      { id: 'couteau-de-pouvoir', competence: 'Mêlée (Une main)', valeur: 60, degatsBase: 2, ajouteBF: true, portee: 'immediate' }, // 5 + DR imprimés = 2 + bonus de F 3, p. 335
      { id: 'grenade-suffocante', competence: 'Tir (Lancer)', valeur: 40, degatsBase: 0, ajouteBF: false, portee: 'moyenne' } // 0 dégât (« — » p. 335), effet de zone détaillé dans `notes` (p. 335, 136)
    ],
    capacites: ['nier-sorcier'],
    traitsTexte: 'Abjurer le sorcier : en réaction quand un psyker à portée moyenne manifeste un pouvoir, test de FM de même difficulté ; en cas de réussite, le DR du psyker est réduit d’autant, ce qui peut le faire échouer (p. 335). Extraire la vérité : après une blessure de mêlée, test opposé de Présence (Interrogatoire) contre Endurance (Douleur) ; en cas de victoire, la Supériorité du groupe perd 1 (p. 335). Contrôleur-chasseur : action pour ordonner à un allié impérial d’agir immédiatement (p. 335). Ordo : membre d’un Ordo (p. 334-335).',
    notes: 'Possessions : bodyglove armé sous des vêtements sombres, veste de flak, sac à dos, outils de chirurgien, chrono, tablette de données, kit d’excruciation, icône sainte, menottes, photo-viseurs, respirateur, alarme « Screamer », brouilleur de signaux, perle vox, 300 solars (p. 335). Grenade suffocante : 0 dégât (tiret « — » p. 335), test ardu (-20) d’Endurance (Résistance) ou Sonné (mineur) 3 rounds pour toute la zone, et quiconque entre ou commence son tour dans la zone pendant les 3 prochains rounds fait le même test (p. 335, 136).',
    source: src(335)
  },
  {
    id: 'voidsman', nom: 'Matelot du Vide', nomEn: 'Voidsman', dossier: 'Livre de base / Navis Imperialis & Libres-Marchands',
    kind: 'PNJ', role: 'troupe', camp: 'ennemi', taille: 'moyenne', vitesse: 'normale',
    // p. 337 : CC 25 CT 30 F 30 E 30 Ag 40 Int 30 Per 40 FM 30 Soc 25 ; armure 3, blessures 12, critiques 0, initiative 8, vitesse normale, résolution 1
    carac: { CC: 25, CT: 30, F: 30, E: 30, Ag: 40, Int: 30, Per: 40, FM: 30, Soc: 25 },
    competences: { Athlétisme: 40, Navigation: 40, Pilotage: 50, Tir: 40, 'Tech (Ingénierie)': 40 }, // p. 337
    armure: 3, armes: ['pistolet-laser'], resolution: 1,
    armesProfil: [
      { id: 'pistolet-laser', competence: 'Tir (Pistolet)', valeur: 40, degatsBase: 5, ajouteBF: false, portee: 'moyenne' } // p. 337, 132
    ],
    traitsTexte: 'Partie du vaisseau : défend son vaisseau jusqu’à la mort, avantage aux tests de Discipline et +1 Résolution tant qu’il est à bord (p. 337). Jambes du vide : aucun désavantage lié à l’environnement du vide (vaisseau qui tangue, apesanteur) (p. 337).',
    notes: 'Possessions : uniforme de cuir léger, combinaison spatiale (p. 337).',
    source: src(337)
  },
  {
    id: 'armsman', nom: 'Homme d’armes', nomEn: 'Armsman', dossier: 'Livre de base / Navis Imperialis & Libres-Marchands',
    kind: 'PNJ', role: 'troupe', camp: 'ennemi', taille: 'moyenne', vitesse: 'normale',
    // p. 337 : CC 25 CT 40 F 25 E 30 Ag 30 Int 30 Per 40 FM 40 Soc 30 ; armure 1, blessures 12, critiques 0, initiative 7, vitesse normale, résolution 2
    carac: { CC: 25, CT: 40, F: 25, E: 30, Ag: 30, Int: 30, Per: 40, FM: 40, Soc: 30 },
    competences: { Athlétisme: 30, 'Vigilance (Vue)': 50, Discipline: 50, 'Intuition (Humains)': 50, Navigation: 40, Pilotage: 50, Présence: 50, Tir: 50 }, // p. 337
    armure: 1, armes: ['fusil-de-combat', 'pistolet-laser'], resolution: 2,
    armesProfil: [
      { id: 'fusil-de-combat', competence: 'Tir (Arme longue)', valeur: 50, degatsBase: 6, ajouteBF: false, portee: 'moyenne' }, // p. 337, 133
      { id: 'pistolet-laser', competence: 'Tir (Pistolet)', valeur: 50, degatsBase: 5, ajouteBF: false, portee: 'moyenne' } // p. 337, 132
    ],
    traitsTexte: 'Maîtres des espaces exigus : lui et les Voidsmen alliés dans la même zone gagnent +1 DR aux attaques à distance contre une cible à moins de 6 m (règle de grille p. 313 ; sans grille, dans leur zone) (p. 337). Partie du vaisseau : défend son vaisseau jusqu’à la mort, avantage aux tests de Discipline et +1 Résolution à bord (p. 337). Jambes du vide : aucun désavantage lié à l’environnement du vide (p. 337).',
    notes: 'Possessions : uniforme de cuir lourd ou combinaison spatiale, sac à dos, lascutter (p. 337).',
    source: src(337)
  },
  {
    id: 'voidship-captain', nom: 'Capitaine de vaisseau du vide', nomEn: 'Voidship Captain', dossier: 'Livre de base / Navis Imperialis & Libres-Marchands',
    kind: 'PNJ', role: 'chef', camp: 'ennemi', taille: 'moyenne', vitesse: 'normale',
    // p. 338 : CC 40 CT 40 F 30 E 40 Ag 50 Int 50 Per 50 FM 40 Soc 50 ; armure « 2 + 1d10 » (champ de force, p. 316, 142), blessures 15, critiques 4 (chef = bonus d’E), initiative 10, vitesse normale, résolution 3
    carac: { CC: 40, CT: 40, F: 30, E: 40, Ag: 50, Int: 50, Per: 50, FM: 40, Soc: 50 },
    competences: { Vigilance: 60, Discipline: 50, 'Discipline (Sang-froid)': 60, 'Discipline (Peur)': 60, Intuition: 60, Logique: 60, Mêlée: 50, Navigation: 60, 'Navigation (Stellaire)': 70, Pilotage: 60, 'Pilotage (Vaisseau)': 70, 'Présence (Commandement)': 60, Tir: 50, 'Tir (Pistolet)': 60 }, // p. 338
    armure: 2, armes: ['pistolet-laser-hot-shot', 'epee'], resolution: 3,
    champForce: { id: 'champ-refracteur', nom: 'Champ réfracteur', protection: '1d10', overload: 10, actif: true, horsService: false }, // armure imprimée « 2 + 1d10 » p. 338 : base 2 + champ réfracteur 1d10 (p. 316, 142)
    armesProfil: [
      { id: 'pistolet-laser-hot-shot', competence: 'Tir (Pistolet)', valeur: 60, degatsBase: 8, ajouteBF: false, portee: 'moyenne' }, // p. 338, 132
      { id: 'epee', competence: 'Mêlée (Une main)', valeur: 50, degatsBase: 2, ajouteBF: true, portee: 'immediate' } // 5 + DR imprimés = 2 + bonus de F 3, p. 338
    ],
    traitsTexte: 'Maîtres des espaces exigus : lui et les Voidsmen alliés dans la même zone gagnent +1 DR aux attaques à distance contre une cible à moins de 6 m (règle de grille p. 313 ; sans grille, dans leur zone) (p. 338). Mon vaisseau, mes règles : en réaction, quand un allié de la Navis Imperialis qui peut le voir ou l’entendre échoue un test, il peut lui permettre de le relancer (p. 338). Partie du vaisseau : défend son vaisseau jusqu’à la mort, avantage aux tests de Discipline et +1 Résolution à bord (p. 338). Jambes du vide : aucun désavantage lié à l’environnement du vide (p. 338).',
    notes: 'Possessions : uniforme de cuir lourd ornemental ou combinaison spatiale avec trait Léger, chrono, tablette de données remplie sur son vaisseau et son équipage, champ réfracteur, 300 solars (p. 338). Armure imprimée « 2 + 1d10 » p. 338 : armure 2, plus 1d10 du champ réfracteur (p. 316, 142).',
    source: src(338)
  },
  {
    id: 'merchant-trader', nom: 'Libre-marchand', nomEn: 'Merchant Trader', dossier: 'Livre de base / Navis Imperialis & Libres-Marchands',
    kind: 'PNJ', role: 'elite', camp: 'ennemi', taille: 'moyenne', vitesse: 'normale',
    // p. 338 : CC 30 CT 30 F 30 E 30 Ag 50 Int 40 Per 50 FM 30 Soc 50 ; armure « 1d10 » (champ de force, p. 316, 142), blessures 13 imprimées (formule p. 88 : 3+2x3+3 = 12 -> blessuresMaxFixe), critiques 1, initiative 10, vitesse normale, résolution 1
    carac: { CC: 30, CT: 30, F: 30, E: 30, Ag: 50, Int: 40, Per: 50, FM: 30, Soc: 50 },
    competences: { 'Discipline (Sang-froid)': 50, Intuition: 60, Linguistique: 50, 'Logique (Évaluation)': 50, Erudition: 50, Navigation: 50, Présence: 60, Pilotage: 60, Rapport: 60, 'Rapport (Marchandage)': 70 }, // p. 338
    armure: 0, armes: ['revolver-automatique', 'epee-mono'], resolution: 1,
    blessuresMaxFixe: 13, // blessures 13 imprimées p. 338 (au lieu de 12 = 3 + 2x3 + 3, p. 88)
    champForce: { id: 'champ-refracteur', nom: 'Champ réfracteur', protection: '1d10', overload: 10, actif: true, horsService: false }, // armure imprimée « 1d10 » p. 338 : champ réfracteur 1d10 (p. 316, 142)
    armesProfil: [
      { id: 'revolver-automatique', competence: 'Tir (Pistolet)', valeur: 30, degatsBase: 6, ajouteBF: false, portee: 'moyenne' }, // p. 338, 133
      { id: 'epee-mono', competence: 'Mêlée (Une main)', valeur: 30, degatsBase: 2, ajouteBF: true, portee: 'immediate' } // 5 + DR imprimés = 2 + bonus de F 3, p. 338
    ],
    traitsTexte: 'Langue d’argent : les tests d’Intuition le ciblant sont à désavantage (p. 338). Mercantile inébranlable : Résolution de 3 pour un marchandage et avantage aux tests de Discipline (Sang-froid) (p. 338).',
    notes: 'Possessions : vêtements avec le trait Ornemental, chrono, champ réfracteur, combinaison spatiale avec bottes magnétiques intégrées, 500 solars (p. 338). Armure imprimée « 1d10 » p. 338 : armure 0, plus 1d10 du champ réfracteur (p. 316, 142).',
    source: src(338)
  }
].map(figer));
