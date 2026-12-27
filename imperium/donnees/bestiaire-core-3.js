/**
 * Imperium Maledictum : bestiaire du Core Book, tranche 3 (p. 339-346) — 11 statblocks :
 * Citoyens et Infractionnistes (p. 339-342 : Imperial Citizen, Dreg, Ganger, Smuggler,
 * Bounty Hunter, Gang Leader) et Hérétiques (p. 343-346 : Cultist, Accursed Cultist,
 * Chaos Spawn, Cult Leader, Rogue Psyker).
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
 *    blessuresMaxFixe?, critiquesMaxFixe?, initiativeFixe?, psyker?, demon?, traitsTexte, notes, source }`.
 * - `role` : 'troupe' | 'elite' | 'chef' (Troop / Elite / Leader, p. 317).
 * - `taille` : 'moyenne' (Medium) ou 'grande' (Large Daemon, p. 345).
 * - `vitesse` : 'normale' | 'lente' (Slow) | 'rapide' (Fast), p. 202.
 * - Piège du Core Book (formule PJ p. 88) : si le statblock imprime des blessures, critiques
 *   ou initiative différents de la formule, le champ `...Fixe` reprend la valeur imprimée
 *   (Chaos Spawn p. 345 : 14 blessures imprimées au lieu de 28 = 9 + 2x9 + 1 -> blessuresMaxFixe).
 * - `armes` : ids d'armes (catalogue ARMES_CORE de armes-core.js, ou ARMES_BESTIAIRE_CORE_3
 *   ci-dessous pour les attaques propres aux statblocks absentes de l'armurerie de base).
 * - `armesProfil` : attaques imprimées du statblock `{ id, competence, valeur, degatsBase,
 *    ajouteBF, portee, traits?, warpRating? }` ; pour la mêlée, `degatsBase` est la partie hors
 *   bonus de F (le livre imprime « X + différence » avec le bonus de F inclus, p. 316).
 * - Dégâts imprimés « — » (toilleur p. 342, bombes incendiaires p. 342) : `degatsBase: 0`.
 * - `psyker` : `{ assermente, seuilWarpBonus, pouvoirs }` (p. 161-163) ; le Seuil Warp imprimé
 *   = bonus de FM + `seuilWarpBonus` (Rogue Psyker p. 346 : Seuil Warp 5 = bonus de FM 5,
 *   psyker non assermenté -> `assermente: false, seuilWarpBonus: 0`) ; `pouvoirs` = ids des
 *   catalogues pouvoirs-core-1.js / pouvoirs-core-2.js.
 * - Smuggler p. 341 : armure imprimée « 1+1d10 » -> `armure: 1` ; le 1d10 est la protection du
 *   champ réfracteur des Possessions (p. 141-142), renseigné dans `champForce` (surcharge 10).
 * - Rogue Psyker p. 346 : le statblock imprime le pistolet laser avec Rapprochée, Bruyant, Fiable
 *   seulement (sans le trait Rafale du tableau d'armurerie p. 132) -> arme dédiée
 *   `pistolet-laser-renegat` ci-dessous, l'écart est noté dans `resume` et `notes`.
 * - Harmonisation I29 : les slugs `mains-nues-citoyen`/`griffes-warp` de cette tranche diffèrent
 *   de `poings-citoyen`/`griffes-du-warp` dans `donnees-depart.js`.
 * - Chaos Spawn p. 345 : vitesse imprimée « — » (tiret, voir Mouvement muté) -> `vitesse: 'normale'`,
 *   noté dans `notes`.
 * `demon: true` : ligne de type « Daemon » du statblock (pas de Seuil Warp, Core p. 353-354 ; IPG p. 77-93).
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
 * Armes propres aux statblocks de p. 339-346, absentes de l'armurerie de base (ARMES_CORE) :
 * coups de poing du citoyen (1 dégât fixe, p. 340), revolver silencieux du contrebandier (p. 341),
 * griffes du Warp et tentacule cinglant du cultiste maudit (p. 344), mutations hideuses de la
 * progéniture du Chaos (p. 345), bâton du Chaos et pistolet laser du psyker renégat (p. 346).
 * Schéma d'arme de profils.js : `{ id, nom, type, specialisation, degatsBase, ajouteBF,
 * portee, chargeur, traits, source }` (+ `nomEn`, `resume` en paraphrase courte).
 */
export const ARMES_BESTIAIRE_CORE_3 = Object.freeze({
  'mains-nues-citoyen': figer({ id: 'mains-nues-citoyen', nom: 'Coups de poing du citoyen', nomEn: 'Unarmed', type: 'melee', specialisation: 'Mêlée (Mains nues)', degatsBase: 1, ajouteBF: false, portee: 'immediate', chargeur: null, traits: [t('ineffective')], resume: 'Coups de poing du citoyen impérial : 1 dégât fixe (sans bonus de F), Inefficace (p. 340).', source: src(340) }),
  'revolver-silencieux': figer({ id: 'revolver-silencieux', nom: 'Revolver silencieux', nomEn: 'Silenced Stub Revolver', type: 'tir', specialisation: 'Tir (Pistolet)', degatsBase: 6, ajouteBF: false, portee: 'moyenne', chargeur: 6, traits: [t('close'), t('reliable')], resume: 'Revolver à balles du contrebandier avec silencieux : 6 + DR, portée moyenne, Rapprochée, Fiable, sans le trait Bruyant (p. 341).', source: src(341) }),
  'griffes-warp': figer({ id: 'griffes-warp', nom: 'Griffes du Warp', nomEn: 'Warp Claws', type: 'melee', specialisation: 'Mêlée (Mains nues)', degatsBase: 0, ajouteBF: true, portee: 'immediate', chargeur: null, traits: [t('rend', 1)], resume: 'Attaques mains nues du cultiste maudit : 0 + bonus de F + DR (3 + DR pour F 30), Déchirant (1), perdent Inefficace (p. 344).', source: src(344) }),
  'tentacule-flagellant': figer({ id: 'tentacule-flagellant', nom: 'Tentacule cinglant', nomEn: 'Lashing Tentacle (Warp Claws)', type: 'melee', specialisation: 'Mêlée (Mains nues)', degatsBase: 0, ajouteBF: true, portee: 'immediate', chargeur: null, traits: [t('inflict', 'entrave'), t('reach'), t('rend', 1)], resume: 'Tentacule cinglant du cultiste maudit : 0 + bonus de F + DR, Allonge, Inflige (Entravé), Déchirant (1) (p. 344).', source: src(344) }),
  'mutations-hideuses': figer({ id: 'mutations-hideuses', nom: 'Mutations hideuses', nomEn: 'Hideous Mutations', type: 'melee', specialisation: 'Mêlée (Mains nues)', degatsBase: 0, ajouteBF: true, portee: 'immediate', chargeur: null, traits: [], resume: 'Mutations hideuses de la progéniture du Chaos : 0 + bonus de F + DR (9 + DR pour F 90) ; à chaque attaque, 1d10 détermine le trait d’arme appliqué (p. 345).', source: src(345) }),
  'baton-du-chaos': figer({ id: 'baton-du-chaos', nom: 'Bâton du Chaos', nomEn: 'Chaos Stave (Force Staff, Psy Focus)', type: 'melee', specialisation: 'Mêlée (Deux mains)', degatsBase: 2, ajouteBF: true, portee: 'immediate', chargeur: null, traits: [t('defensive'), t('two-handed')], effets: [{ id: 'arme-de-force', page: 128 }], resume: 'Bâton du Chaos du psyker renégat, aussi focus psy (+1 DR aux tests de Maîtrise psychique, p. 150) : 2 + bonus de F + Charge Warp + DR (5 + Charge Warp + DR pour F 30), Défensif, Deux mains ; écart avec le bâton de force du tableau d’armurerie (1 + BF, p. 128) : le statblock p. 346 imprime 2 + BF (p. 346).', source: src(346) }),
  'pistolet-laser-renegat': figer({ id: 'pistolet-laser-renegat', nom: 'Pistolet laser du psyker renégat', nomEn: 'Laspistol (Rogue Psyker)', type: 'tir', specialisation: 'Tir (Pistolet)', degatsBase: 5, ajouteBF: false, portee: 'moyenne', chargeur: 4, traits: [t('close'), t('loud'), t('reliable')], resume: 'Pistolet laser du psyker renégat : 5 + DR, portée moyenne, chargeur 4, Rapprochée, Bruyant, Fiable ; le statblock p. 346 omet le trait Rafale (Burst) imprimé au tableau d’armurerie p. 132, le statblock prime (p. 346).', source: src(346) })
});

/**
 * Les 11 statblocks de p. 339-346, dans l’ordre du livre. Chaque profil passe
 * `validerProfil(normaliserProfil(p)) === []` (test unitaire associé).
 */
export const BESTIAIRE_CORE_3 = Object.freeze([
  {
    id: 'imperial-citizen', nom: 'Citoyen impérial', nomEn: 'Imperial Citizen', dossier: 'Livre de base / Citoyens et Infractionnistes',
    kind: 'PNJ', role: 'troupe', camp: 'ennemi', taille: 'moyenne', vitesse: 'normale',
    // p. 340 : CC 30 CT 30 F 30 E 30 Ag 30 Int 30 Per 30 FM 30 Soc 30 ; armure 0, blessures 12, critiques 0, initiative 6, vitesse normale, résolution 1
    carac: { CC: 30, CT: 30, F: 30, E: 30, Ag: 30, Int: 30, Per: 30, FM: 30, Soc: 30 },
    competences: { Athlétisme: 40, Dextérité: 40, Erudition: 35 }, // p. 340
    armure: 0, armes: ['mains-nues-citoyen'], resolution: 1,
    armesProfil: [
      { id: 'mains-nues-citoyen', competence: 'Mêlée (Mains nues)', valeur: 30, degatsBase: 1, ajouteBF: false, portee: 'immediate' } // p. 340 : « 1 Damage. Ineffective. » (1 dégât fixe, sans bonus de F)
    ],
    traitsTexte: '',
    notes: 'Possessions : vêtements en lambeaux, icône sacrée, 1d10 solars (p. 340).',
    source: src(340)
  },
  {
    id: 'dreg', nom: 'Misérable', nomEn: 'Dreg', dossier: 'Livre de base / Citoyens et Infractionnistes',
    kind: 'PNJ', role: 'troupe', camp: 'ennemi', taille: 'moyenne', vitesse: 'normale',
    // p. 340 : CC 40 CT 30 F 30 E 40 Ag 30 Int 20 Per 30 FM 20 Soc 20 ; armure 0, blessures 13, critiques 0, initiative 6, vitesse normale, résolution 1
    carac: { CC: 40, CT: 30, F: 30, E: 40, Ag: 30, Int: 20, Per: 30, FM: 20, Soc: 20 },
    competences: { Athlétisme: 40, Vigilance: 40, Discrétion: 40 }, // p. 340
    armure: 0, armes: ['revolver-automatique', 'couteau'], resolution: 1,
    armesProfil: [
      { id: 'revolver-automatique', competence: 'Tir (Pistolet)', valeur: 30, degatsBase: 6, ajouteBF: false, portee: 'moyenne' }, // p. 340
      { id: 'couteau', competence: 'Mêlée (Une main)', valeur: 40, degatsBase: 0, ajouteBF: true, portee: 'immediate' } // 3 + DR imprimés = 0 + bonus de F 3, p. 340
    ],
    traitsTexte: 'Désespéré : avantage aux tests de Dextérité (Escamotage) et à tout autre test pour voler des solars ou un équipement (p. 340). Conditions pénibles : peut subir une mutation ou une malignité tirée au hasard (p. 222-223, 340).',
    notes: 'Possessions : haillons troués, 1d5 solars (p. 340).',
    source: src(340)
  },
  {
    id: 'ganger', nom: 'Ganger', nomEn: 'Ganger', dossier: 'Livre de base / Citoyens et Infractionnistes',
    kind: 'PNJ', role: 'troupe', camp: 'ennemi', taille: 'moyenne', vitesse: 'normale',
    // p. 340 : CC 35 CT 35 F 30 E 40 Ag 40 Int 20 Per 30 FM 20 Soc 20 ; armure 2, blessures 13, critiques 0, initiative 7, vitesse normale, résolution 1
    carac: { CC: 35, CT: 35, F: 30, E: 40, Ag: 40, Int: 20, Per: 30, FM: 20, Soc: 20 },
    competences: { Mêlée: 40, Présence: 40, Tir: 40, Discrétion: 50 }, // p. 340
    armure: 2, armes: ['fusil-automatique', 'pistolet-automatique-lourd', 'couteau'], resolution: 1,
    armesProfil: [
      { id: 'fusil-automatique', competence: 'Tir (Arme longue)', valeur: 40, degatsBase: 6, ajouteBF: false, portee: 'longue' }, // p. 340
      { id: 'pistolet-automatique-lourd', competence: 'Tir (Pistolet)', valeur: 40, degatsBase: 6, ajouteBF: false, portee: 'moyenne' }, // p. 340
      { id: 'couteau', competence: 'Mêlée (Une main)', valeur: 40, degatsBase: 0, ajouteBF: true, portee: 'immediate' } // 3 + DR imprimés = 0 + bonus de F 3, p. 340
    ],
    traitsTexte: 'Embuscade : peut tenter un test de Discrétion lors de son déplacement si sa zone offre un couvert (p. 340). Territoire natal : +1 Résolution et avantage aux tests de Discipline dans le territoire de son gang (p. 340).',
    notes: 'Possessions : cuirs lourds, couleurs du gang, bouchons filtrants, 1d10 solars (p. 340). Variantes imprimées : Skulker (assassin furtif) et Heavy (brute à arme lourde) (p. 340).',
    source: src(340)
  },
  {
    id: 'smuggler', nom: 'Contrebandier', nomEn: 'Smuggler', dossier: 'Livre de base / Citoyens et Infractionnistes',
    kind: 'PNJ', role: 'elite', camp: 'ennemi', taille: 'moyenne', vitesse: 'normale',
    // p. 341 : CC 35 CT 35 F 30 E 40 Ag 50 Int 30 Per 50 FM 20 Soc 50 ; armure imprimée « 1+1d10 » (lu 1 + champ réfracteur 1d10), blessures 13, critiques 1, initiative 10, vitesse normale, résolution 2
    carac: { CC: 35, CT: 35, F: 30, E: 40, Ag: 50, Int: 30, Per: 50, FM: 20, Soc: 50 },
    competences: { Vigilance: 60, 'Discipline (Sang-froid)': 30, Linguistique: 40, 'Logique (Évaluation)': 40, Mêlée: 40, Tir: 40, Rapport: 60, Discrétion: 60 }, // p. 341
    armure: 1, armes: ['electro-matraque', 'revolver-silencieux'], resolution: 2,
    // p. 341 : Possessions « a Refractor Field » ; p. 142 : protection 1d10, surcharge 10
    champForce: { id: 'champ-refracteur', nom: 'Champ réfracteur', protection: '1d10', overload: 10, actif: true, horsService: false },
    armesProfil: [
      { id: 'electro-matraque', competence: 'Mêlée (Une main)', valeur: 40, degatsBase: 2, ajouteBF: true, portee: 'immediate' }, // 5 + DR imprimés = 2 + bonus de F 3, p. 341
      { id: 'revolver-silencieux', competence: 'Tir (Pistolet)', valeur: 40, degatsBase: 6, ajouteBF: false, portee: 'moyenne' } // p. 341
    ],
    traitsTexte: 'Langue d’argent : les tests d’Intuition ciblant le contrebandier sont à Désavantage (p. 341). Territoire natal : +1 Résolution lors d’une conversation (p. 341).',
    notes: 'Armure imprimée « 1+1d10 » (p. 341) : armure 1 + champ réfracteur de protection 1d10, surcharge 10 (p. 142). Revolver silencieux imprimé sans le trait Bruyant (p. 341). Possessions : cuirs légers, auspex, chrono, kit de déguisement, multicompasse, brouilleur de signaux, champ réfracteur, perle vox, 1d10 x 100 solars (p. 341).',
    source: src(341)
  },
  {
    id: 'bounty-hunter', nom: 'Chasseur de primes', nomEn: 'Bounty Hunter', dossier: 'Livre de base / Citoyens et Infractionnistes',
    kind: 'PNJ', role: 'elite', camp: 'ennemi', taille: 'moyenne', vitesse: 'normale',
    // p. 342 : CC 50 CT 50 F 40 E 50 Ag 40 Int 30 Per 50 FM 30 Soc 30 ; armure 2, blessures 17, critiques 1, initiative 9, vitesse normale, résolution 3
    carac: { CC: 50, CT: 50, F: 40, E: 50, Ag: 40, Int: 30, Per: 50, FM: 30, Soc: 30 },
    competences: { Athlétisme: 50, Vigilance: 60, 'Intuition (Humains)': 60, 'Logique (Enquête)': 50, 'Navigation (Pistage)': 50, Présence: 40, 'Rapport (Questionnement)': 50 }, // p. 342
    armure: 2, armes: ['epee-tronconneuse', 'electro-matraque', 'fusil-automatique', 'toilleur'], resolution: 3,
    armesProfil: [
      { id: 'epee-tronconneuse', competence: 'Mêlée (Une main)', valeur: 50, degatsBase: 3, ajouteBF: true, portee: 'immediate' }, // 7 + DR imprimés = 3 + bonus de F 4, p. 342
      { id: 'electro-matraque', competence: 'Mêlée (Une main)', valeur: 50, degatsBase: 2, ajouteBF: true, portee: 'immediate' }, // 6 + DR imprimés = 2 + bonus de F 4, p. 342
      { id: 'fusil-automatique', competence: 'Tir (Arme longue)', valeur: 50, degatsBase: 6, ajouteBF: false, portee: 'longue' }, // p. 342
      { id: 'toilleur', competence: 'Tir (Arme longue)', valeur: 50, degatsBase: 0, ajouteBF: false, portee: 'moyenne' } // dégâts « — » imprimés, p. 342
    ],
    traitsTexte: 'Embuscade : peut tenter un test de Discrétion lors de son déplacement si sa zone offre un couvert (p. 342). Poursuite implacable : après avoir infligé une blessure à sa proie, avantage aux tests de Vigilance et de Navigation (Pistage) pour la retrouver jusqu’à ce qu’il dorme ; il gagne aussi +1 DR aux tests d’attaque ciblant sa proie, en permanence (p. 342).',
    notes: 'Toilleur : 0 dégât, Inflige (Entravé) (p. 342, 133). Possessions : bodyglove armé, auspex, chrono, sangsue de communications, kit de déguisement, longue-vue, menottes, passe-partout, photo-contacts, recycleur, 100 solars (p. 342).',
    source: src(342)
  },
  {
    id: 'gang-leader', nom: 'Chef de gang', nomEn: 'Gang Leader', dossier: 'Livre de base / Citoyens et Infractionnistes',
    kind: 'PNJ', role: 'chef', camp: 'ennemi', taille: 'moyenne', vitesse: 'normale',
    // p. 342 : CC 50 CT 50 F 50 E 50 Ag 50 Int 30 Per 30 FM 40 Soc 40 ; armure 2, blessures 19, critiques 5 (chef = bonus d’E), initiative 8, vitesse normale, résolution 2
    carac: { CC: 50, CT: 50, F: 50, E: 50, Ag: 50, Int: 30, Per: 30, FM: 40, Soc: 40 },
    competences: { Athlétisme: 60, Vigilance: 40, Discipline: 50, Intuition: 50, Mêlée: 60, Présence: 50, Tir: 60 }, // p. 342
    armure: 2, armes: ['arme-lourde', 'couteau', 'canon-a-main', 'bombe-incendiaire'], resolution: 2,
    armesProfil: [
      { id: 'arme-lourde', competence: 'Mêlée (Deux mains)', valeur: 60, degatsBase: 4, ajouteBF: true, portee: 'immediate' }, // 9 + DR imprimés = 4 + bonus de F 5, p. 342
      { id: 'couteau', competence: 'Mêlée (Une main)', valeur: 60, degatsBase: 0, ajouteBF: true, portee: 'immediate' }, // 5 + DR imprimés = 0 + bonus de F 5, p. 342
      { id: 'canon-a-main', competence: 'Tir (Pistolet)', valeur: 60, degatsBase: 8, ajouteBF: false, portee: 'moyenne' }, // p. 342
      { id: 'bombe-incendiaire', competence: 'Tir (Lancer)', valeur: 60, degatsBase: 0, ajouteBF: false, portee: 'moyenne' } // dégâts « — » imprimés, p. 342
    ],
    traitsTexte: 'Territoire natal : +1 Résolution et avantage aux tests de Discipline, Présence, Navigation et Discrétion dans le territoire de son gang (p. 342). Dirigeant d’infractionnistes : tant qu’il n’est pas engagé, il peut utiliser une Action pour faire un test de Présence ; en cas de réussite, un nombre de gangers égal au DR et pouvant l’entendre peuvent immédiatement effectuer une Action (p. 342).',
    notes: 'Bombes incendiaires : 0 dégât, la zone touchée devient un danger mineur pendant 3 rounds ; le statblock p. 342 omet le trait Lancer (moyenne) imprimé au tableau des explosifs p. 136 (p. 342, 136). Possessions : cuirs lourds, bouchons filtrants, couleurs du gang, haut-parleur amplificateur, recycleur, 300 solars (p. 342). Pièges du repaire (renforts d’embuscade 1d5+2 gangers, pièges explosant comme une bombe incendiaire, -1 Supériorité si non détectés) : options du MJ, p. 342.',
    source: src(342)
  },
  {
    id: 'cultist', nom: 'Cultiste', nomEn: 'Cultist', dossier: 'Livre de base / Hérétiques',
    kind: 'PNJ', role: 'troupe', camp: 'ennemi', taille: 'moyenne', vitesse: 'normale',
    // p. 344 : CC 30 CT 30 F 30 E 30 Ag 30 Int 30 Per 30 FM 30 Soc 30 ; armure 1, blessures 12, critiques 0, initiative 6, vitesse normale, résolution 1
    carac: { CC: 30, CT: 30, F: 30, E: 30, Ag: 30, Int: 30, Per: 30, FM: 30, Soc: 30 },
    competences: { 'Linguistique (Interdit)': 40, 'Erudition (Interdit)': 40, Mêlée: 40, Présence: 40, Tir: 40, 'Rapport (Tromperie)': 40, Discrétion: 40 }, // p. 344
    armure: 1, armes: ['fusil-automatique', 'pistolet-automatique', 'epee', 'couteau'], resolution: 1,
    armesProfil: [
      { id: 'fusil-automatique', competence: 'Tir (Arme longue)', valeur: 40, degatsBase: 6, ajouteBF: false, portee: 'longue' }, // p. 344
      { id: 'pistolet-automatique', competence: 'Tir (Pistolet)', valeur: 40, degatsBase: 5, ajouteBF: false, portee: 'moyenne' }, // p. 344
      { id: 'epee', competence: 'Mêlée (Une main)', valeur: 40, degatsBase: 2, ajouteBF: true, portee: 'immediate' }, // 5 + DR imprimés = 2 + bonus de F 3, p. 344
      { id: 'couteau', competence: 'Mêlée (Une main)', valeur: 40, degatsBase: 0, ajouteBF: true, portee: 'immediate' } // 3 + DR imprimés = 0 + bonus de F 3, p. 344
    ],
    traitsTexte: 'Sanité pour les faibles : en cas d’échec à un test de Discipline, peut choisir de subir 1d10 dégâts ignorant l’armure pour réussir automatiquement le test (p. 344). Marque hérétique : l’une des marques de la p. 344 (Khorne : +10 CC et F, +1 blessure ; Nurgle : +20 E, +4 blessures ; Slaanesh : +10 Per et Soc, agit +1 plus tôt au combat car la Per entre dans le calcul de l’ordre d’action (p. 88) ; Tzeentch : +10 Int et FM, +1 blessure car la FM entre dans le calcul des blessures (p. 88) ; coquille imprimée : le livre ajoute « +1 » à l’ordre d’action pour la marque de Tzeentch alors que ni l’Int ni la FM n’y entrent (p. 88)) (p. 344).',
    notes: 'Possessions : robe de culte, kit de déguisement, écrits hérétiques, globe lumineux, icône impie, 20 solars (p. 344).',
    source: src(344)
  },
  {
    id: 'accursed-cultist', nom: 'Cultiste maudit', nomEn: 'Accursed Cultist', dossier: 'Livre de base / Hérétiques',
    kind: 'PNJ', role: 'troupe', camp: 'ennemi', taille: 'moyenne', vitesse: 'normale',
    // p. 344 : CC 50 CT 30 F 30 E 30 Ag 30 Int 30 Per 30 FM 25 Soc 25 ; armure 2, blessures 11, critiques 0, initiative 6, vitesse normale, résolution 1
    carac: { CC: 50, CT: 30, F: 30, E: 30, Ag: 30, Int: 30, Per: 30, FM: 25, Soc: 25 },
    competences: { Vigilance: 40, 'Linguistique (Interdit)': 40, 'Erudition (Interdit)': 40, 'Mêlée (Mains nues)': 60, Présence: 30, Discrétion: 40 }, // p. 344
    armure: 2, armes: ['pistolet-automatique', 'griffes-warp', 'tentacule-flagellant'], resolution: 1,
    armesProfil: [
      { id: 'pistolet-automatique', competence: 'Tir (Pistolet)', valeur: 30, degatsBase: 5, ajouteBF: false, portee: 'moyenne' }, // p. 344
      { id: 'griffes-warp', competence: 'Mêlée (Mains nues)', valeur: 60, degatsBase: 0, ajouteBF: true, portee: 'immediate' }, // 3 + DR imprimés = 0 + bonus de F 3, Déchirant (1), p. 344
      { id: 'tentacule-flagellant', competence: 'Mêlée (Mains nues)', valeur: 60, degatsBase: 0, ajouteBF: true, portee: 'immediate' } // 3 + DR imprimés, Inflige (Entravé), Allonge, Déchirant (1), p. 344
    ],
    traitsTexte: 'Œil supplémentaire au bout du tentacule cinglant : compte comme des photo-viseurs (p. 144, 344). Tentacule cinglant : les attaques mains nues portées avec le tentacule gagnent Allonge et Inflige (Entravé) (p. 344). Griffes du Warp : les attaques mains nues perdent Inefficace et gagnent Déchirant (1) (p. 344).',
    notes: 'Possessions : cuirs lourds en lambeaux, icône impie, 1d10 solars (p. 344). Profil exemple : partir d’un Cultiste, ajouter quelques mutations (p. 222) et ajuster les caractéristiques en conséquence (p. 343-344).',
    source: src(344)
  },
  {
    id: 'chaos-spawn', nom: 'Progéniture du Chaos', nomEn: 'Chaos Spawn', dossier: 'Livre de base / Hérétiques',
    demon: true, // Core p. 345 : type « Large Daemon (Heretic), Elite »
    kind: 'PNJ', role: 'elite', camp: 'ennemi', taille: 'grande', vitesse: 'normale',
    // p. 345 : CC 50 CT 10 F 90 E 90 Ag 20 Int 10 Per 10 FM 10 Soc 10 ; armure 2, blessures 14 imprimées (formule p. 88 : 9 + 2x9 + 1 = 28 -> blessuresMaxFixe), critiques 1, initiative 3, vitesse « — » (tiret, voir Mouvement muté -> 'normale' notée), résolution 1
    carac: { CC: 50, CT: 10, F: 90, E: 90, Ag: 20, Int: 10, Per: 10, FM: 10, Soc: 10 },
    competences: { Vigilance: 20, Intuition: 20, Réflexes: 30 }, // p. 345
    armure: 2, armes: ['mutations-hideuses'], resolution: 1,
    blessuresMaxFixe: 14, // 14 blessures imprimées p. 345 (au lieu de 28 = bonus F 9 + 2 x bonus E 9 + bonus FM 1, p. 88)
    armesProfil: [
      { id: 'mutations-hideuses', competence: 'Mêlée (Mains nues)', valeur: 50, degatsBase: 0, ajouteBF: true, portee: 'immediate' } // 9 + DR imprimés = 0 + bonus de F 9, p. 345
    ],
    traitsTexte: 'Effroyable : la première fois qu’un personnage voit la progéniture, test ardu (-20) de Discipline (Peur) ou état Effrayé ; si tous les personnages sont ainsi Effrayés, -1 à la Supériorité du groupe (p. 345). Muté au-delà de toute raison : peut subir n’importe quel nombre de mutations (p. 222, 345). Mouvement muté : au début de chacun de ses tours, 1d10 détermine sa vitesse (1-4 lente, 5-7 normale, 8-0 rapide) (p. 345). Source de corruption : voir la progéniture = exposition mineure, test Intermédiaire (+0) de Discipline (Psychique) contre 1 point de Corruption, chaque DR réduit d’autant ; tout contact physique = exposition modérée, test Intermédiaire (+0) d’Endurance contre 2 points de Corruption, chaque DR réduit d’autant (p. 345).',
    notes: 'Coquille du livre : 14 blessures imprimées au lieu de 28 (formule p. 88) -> blessuresMaxFixe: 14 (p. 345). Vitesse imprimée « — » (tiret) : voir Mouvement muté (p. 345). Attaque Mutations hideuses : à chaque attaque, 1d10 détermine le trait d’arme (1-2 griffe rasoir Pénétrant (5) ; 3-4 pseudopodes agrippants : la cible est agrippée ; 5-6 hémorragie toxique : Inflige (Empoisonné) ; 7-8 gueule abjecte : Inflige (Hémorragique) ; 9-0 tentacules fouettants : une seconde attaque) (p. 345). Possessions : aucune (p. 345).',
    source: src(345)
  },
  {
    id: 'cult-leader', nom: 'Chef de culte', nomEn: 'Cult Leader', dossier: 'Livre de base / Hérétiques',
    kind: 'PNJ', role: 'chef', camp: 'ennemi', taille: 'moyenne', vitesse: 'normale',
    // p. 346 : CC 40 CT 40 F 40 E 50 Ag 40 Int 40 Per 40 FM 50 Soc 50 ; armure 2, blessures 19, critiques 5 (chef = bonus d’E), initiative 8, vitesse normale, résolution 3
    carac: { CC: 40, CT: 40, F: 40, E: 50, Ag: 40, Int: 40, Per: 40, FM: 50, Soc: 50 },
    competences: { Vigilance: 50, Discipline: 60, 'Discipline (Peur)': 70, Endurance: 60, Intuition: 50, 'Linguistique (Interdit)': 50, 'Erudition (Interdit)': 50, Mêlée: 50, 'Mêlée (Une main)': 60, Présence: 60, 'Présence (Intimidation)': 70, 'Présence (Commandement)': 70, 'Rapport (Tromperie)': 60, Discrétion: 50 }, // p. 346
    armure: 2, armes: ['epee-tronconneuse', 'couteau', 'canon-a-main'], resolution: 3,
    armesProfil: [
      { id: 'epee-tronconneuse', competence: 'Mêlée (Une main)', valeur: 60, degatsBase: 3, ajouteBF: true, portee: 'immediate' }, // 7 + DR imprimés = 3 + bonus de F 4, p. 346
      { id: 'couteau', competence: 'Mêlée (Une main)', valeur: 60, degatsBase: 0, ajouteBF: true, portee: 'immediate' }, // 4 + DR imprimés = 0 + bonus de F 4, p. 346
      { id: 'canon-a-main', competence: 'Tir (Pistolet)', valeur: 40, degatsBase: 8, ajouteBF: false, portee: 'moyenne' } // p. 346
    ],
    traitsTexte: 'Zèle fanatique : en action, ordonne à tous les cultistes de sa zone de charger immédiatement avec +1 DR (p. 346). Prix de l’échec : si le groupe a au moins 3 points de Supériorité pendant un combat contre lui, il peut, en action gratuite, faire un vœu désespéré aux dieux sombres, se transformer en progéniture du Chaos et jouer immédiatement son tour (p. 346). Sanité pour les faibles et marque hérétique (p. 344, 346).',
    notes: 'Possessions : cuirs lourds en lambeaux, icône impie, étendard de culte, livre de connaissances abominables (p. 346).',
    source: src(346)
  },
  {
    id: 'rogue-psyker', nom: 'Psyker renégat', nomEn: 'Rogue Psyker', dossier: 'Livre de base / Hérétiques',
    kind: 'PNJ', role: 'elite', camp: 'ennemi', taille: 'moyenne', vitesse: 'normale',
    // p. 346 : CC 25 CT 25 F 30 E 30 Ag 40 Int 30 Per 40 FM 50 Soc 30 ; armure 1, blessures 14, critiques 1, initiative 8, vitesse normale, résolution 2 ; Seuil Warp 5 = bonus de FM (psyker non assermenté, p. 163)
    carac: { CC: 25, CT: 25, F: 30, E: 30, Ag: 40, Int: 30, Per: 40, FM: 50, Soc: 30 },
    competences: { Vigilance: 50, 'Vigilance (Psyniscience)': 60, Endurance: 40, Intuition: 50, 'Linguistique (Interdit)': 40, 'Erudition (Interdit)': 40, 'Maîtrise psychique': 60 }, // p. 346
    armure: 1, armes: ['baton-du-chaos', 'pistolet-laser-renegat'], resolution: 2,
    psyker: { assermente: false, seuilWarpBonus: 0, pouvoirs: ['convocation-de-la-vermine', 'presence-angoissante', 'levitation', 'mauvais-presage', 'malefice', 'nova', 'chatiment', 'affliction', 'eclair-vital', 'hemorragie', 'sangsue-de-vie', 'fletrissement', 'interroger-le-warp', 'regard-de-voyance', 'tordre-le-destin', 'gate-of-infinity', 'vortex-of-doom', 'compel', 'dominate', 'mental-interrogation', 'psychic-shriek', 'terrifying-visions'] }, // p. 346 : 7 pouvoirs mineurs, 5 Biomancie, 3 Divination, 2 Télékinésie, 5 Télépathie
    armesProfil: [
      { id: 'chatiment', competence: 'Maîtrise psychique', valeur: 60, degatsBase: 7, ajouteBF: false, portee: 'moyenne', traits: [t('ignore-armure')], warpRating: 2, note: 'Châtiment : 7 + DR, ignore l’armure, Warp Rating 2 (p. 346)' },
      { id: 'baton-du-chaos', competence: 'Mêlée (Deux mains)', valeur: 25, degatsBase: 2, ajouteBF: true, portee: 'immediate', note: '5 + Charge Warp + DR imprimés (2 + bonus de F 3 + Charge Warp) ; écart avec le bâton de force du tableau p. 128 (1 + BF), le statblock p. 346 imprime 2 + BF ; focus psy : +1 DR aux tests de Maîtrise psychique (p. 150)' }, // p. 346
      { id: 'pistolet-laser-renegat', competence: 'Tir (Pistolet)', valeur: 25, degatsBase: 5, ajouteBF: false, portee: 'moyenne' } // p. 346 : Rapprochée, Bruyant, Fiable seulement (sans Rafale, écart avec p. 132)
    ],
    capacites: ['focus-psy'],
    traitsTexte: 'Psyker maléfique : pouvoirs psychiques — mineurs : Convocation de la vermine, Présence angoissante, Lévitation, Mauvais présage, Maléfice, Nova, Châtiment ; Biomancie : Affliction, Éclair vital, Hémorragie, Sangsue de vie, Flétrissement ; Divination : Interroger le Warp, Regard de voyance, Tordre le destin ; Télékinésie : Porte de l’infini, Tourbillon funeste ; Télépathie : Injonction, Domination, Interrogatoire mental, Cri psychique, Visions terrifiantes (p. 346). Source de corruption : tout contact physique = exposition mineure, test Intermédiaire (+0) d’Endurance contre 1 point de Corruption, chaque DR réduit d’autant (p. 346). Puissance déchaînée : peut choisir d’avoir l’avantage à tout test de Maîtrise psychique, mais subit alors le double de Charge Warp (p. 346). Seuil Warp 5 = bonus de FM (p. 163, 346).',
    notes: 'Possessions : cuirs légers en lambeaux, icône impie (p. 346). Pistolet laser imprimé avec Rapprochée, Bruyant, Fiable seulement, sans le trait Rafale du tableau p. 132 : arme dédiée pistolet-laser-renegat (écart noté, p. 346).',
    source: src(346)
  }
].map(figer));
