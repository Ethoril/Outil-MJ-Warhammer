/**
 * Catalogue des 20 sortilèges de combat chiffrés du Manuel du Gardien (L'Appel de Cthulhu 7e),
 * et Tables 1 et 2 des effets collatéraux d'un test redoublé raté (Gardien p. 164-165).
 *
 * Module pur de données : aucun accès au DOM, aucun hasard.
 * Chaque valeur a été relue sur le texte ET sur l'image de sa page imprimée (`tmp/cth/sorts-relecture.md`).
 * Un champ que le livre ne donne pas reste `null` (jamais inventé).
 */

/** Tables 1 et 2 des effets collatéraux (Manuel du Gardien p. 164, 1D8 ou choix du Gardien). */
export const TABLES_EFFETS_COLLATERAUX = Object.freeze({
  table1: Object.freeze([
    'Vision obscurcie ou cécité temporaire',
    'Cris, voix ou autres bruits désincarnés',
    'Vents violents ou autres effets atmosphériques',
    'Saignements chez le sorcier, dans l’entourage ou dans l’environnement (les murs)',
    'Étranges visions et hallucinations',
    'De petits animaux explosent dans les environs',
    'Répugnante odeur de soufre',
    'Un monstre du Mythe est invoqué par accident'
  ]),
  table2: Object.freeze([
    'Tremblement de terre, les murs s’effondrent',
    'Tonnerre et éclairs de très grande intensité',
    'Des seaux de sang tombent du ciel',
    'Les mains de l’invocateur se flétrissent et brûlent',
    'L’invocateur vieillit surnaturellement de 2D10 années (appliquez les modificateurs indiqués dans Âge, page 30)',
    'Apparition de puissantes ou nombreuses entités du Mythe, lesquelles attaquent tous les êtres vivants à commencer par l’invocateur',
    'Transport de l’invocateur ou de son entourage dans un endroit ou une époque éloignés',
    'Appel accidentel d’une divinité du Mythe'
  ])
});

/** Entrée d'une table d'effets collatéraux (`table` : 1 | 2 | 'table1' | 'table2', `ligne` : 1 à 8). */
export function effetCollateral(table, ligne) {
  const num = table === 2 || table === 'table2' ? 2 : 1;
  const liste = num === 2 ? TABLES_EFFETS_COLLATERAUX.table2 : TABLES_EFFETS_COLLATERAUX.table1;
  if (!Number.isInteger(ligne) || ligne < 1 || ligne > liste.length) {
    throw new RangeError(`Ligne de table collatérale invalide : ${ligne} (attendu : 1 à ${liste.length}).`);
  }
  return { table: num, ligne, texte: liste[ligne - 1] };
}

/** Paliers de coût de Suggestion Mentale (Gardien p. 265). */
export const PALIERS_SUGGESTION = Object.freeze({
  sansDanger: Object.freeze({ id: 'sansDanger', libelle: 'Ordre sans réel danger', pm: 5, san: '1D3', deuxiemeTest: false }),
  risque: Object.freeze({ id: 'risque', libelle: 'Suggestion plus risquée', pm: 10, san: '2D3', deuxiemeTest: false }),
  dangereux: Object.freeze({ id: 'dangereux', libelle: 'Demande dangereuse ou suicidaire', pm: 15, san: '3D3', deuxiemeTest: true })
});

const sort = s => Object.freeze({ ...s, pages: Object.freeze([...(s.pages ?? [s.page])]) });

/**
 * Les 20 sortilèges de combat chiffrés du Grimoire (Manuel du Gardien p. 232-265).
 * - `page` : première page imprimée ; `pages` : toutes les pages couvertes.
 * - `coutPM`, `coutSAN`, `coutPOU` : expression de coût fixe/dés, `'variable'`, ou `null` si absent du livre.
 * - `tempsRounds` : 0 (instantané, DEX + 50), entier ≥ 1, ou `'1D3'`.
 * - `opposition` : `'POU'`, `'POU_PAR_ROUND'`, `'JET_POU'`, `'CON_CONTRE_FOR'`, ou `null`.
 * - `degats` : dégâts aux PV uniquement, ou `null` si le sort n'inflige pas de dégâts aux PV.
 * - `puissant` : `true` pour Table 2 (dieu, sacrifice de POU), `false` pour Table 1 (Gardien p. 164).
 */
export const SORTS_CATALOGUE = Object.freeze({
  'atrophie-membre': sort({
    id: 'atrophie-membre', nom: 'Atrophie d’un Membre', categorie: 'degats', page: 232, pages: [232],
    coutPM: '8', coutPMDetail: null, coutSAN: '1D6', coutPOU: null, autreCout: null, modeCout: 'fixe',
    tempsRounds: 0, tempsTexte: 'instantané', portee: 'moins de 10 m', opposition: 'POU',
    degats: '1D8', duree: 'permanent', conditions: 'Cible à moins de 10 m.',
    puissant: false, cibleRequise: true,
    joue: 'Opposition POU contre POU ; 1D8 dégâts PV (armure ignorée, p. 96), perte permanente de 2D10 CON, jet de SAN 1D4/1D8 sur la victime (PJ).',
    rappel: 'Le sorcier désigne un bras ou une jambe qui dépérit (effets narratifs/fonctionnels au Gardien, p. 232).',
    approfondie: null
  }),
  'chant-hastur': sort({
    id: 'chant-hastur', nom: 'Chant d’Hastur', categorie: 'degats', page: 233, pages: [233, 234],
    coutPM: '1D4', coutPMDetail: '1D4 par round', coutSAN: '1D4', coutPOU: null, autreCout: '1D4 PM et 1D4 SAN par round d’activation', modeCout: 'par_round',
    tempsRounds: 3, tempsTexte: '3 rounds avant de commencer à faire effet', portee: 'à vue', opposition: 'JET_POU',
    degats: '1D6', duree: 'tant que le chant dure (mort à CON 0 ou 0 PV)',
    conditions: 'Nuit seulement, étoile Aldébaran visible ; résultat ≤ POU du sorcier ; une seule victime désignée.',
    puissant: false, cibleRequise: true,
    joue: 'Incantation 3 rounds ; test ≤ POU du sorcier ; 1D6 PV/round, −3D10 APP tous les 2 rounds, −3D10 CON tous les 4 rounds ; mort (corps qui éclate) à 0 PV ou 0 CON ; 1D4 PM + 1D4 SAN/round ; s’arrête sur décision du MJ ou incapacité/mort du lanceur.',
    rappel: 'Conditions : nuit et Aldébaran visible. Chant défensif en opposition neutralise les deux tentatives (p. 233). Version approfondie p. 234 (sans Aldébaran visible ; tissu jaune 20 PM, 10 rounds).',
    approfondie: 'Lancement de nuit même sans Aldébaran visible ; tisser un écho dans un tissu jaune (20 PM) affecte 10 rounds la prochaine personne qui le touche (test de POU chaque round pour rompre, p. 234).'
  }),
  'fletrissement': sort({
    id: 'fletrissement', nom: 'Flétrissement', categorie: 'degats', page: 240, pages: [240],
    coutPM: 'variable', coutPMDetail: 'autant que souhaité', coutSAN: 'variable', coutPOU: null, autreCout: 'SAN = PM investis ÷ 2', modeCout: 'variable_fletrissement',
    tempsRounds: 0, tempsTexte: 'instantané', portee: null, opposition: 'POU',
    degats: '1 par PM investi', duree: 'instantané', conditions: null,
    puissant: false, cibleRequise: true,
    joue: 'PM investis au choix, SAN = PM ÷ 2 (arrondi inférieur, le livre ne précise pas) ; opposition POU contre POU ; 1 PV par PM investi (armure ignorée, p. 96).',
    rappel: 'Version approfondie (p. 240) : sans test de POU, peut ajouter 1/1D6 SAN à la victime.',
    approfondie: 'Sans test de POU ; peut infliger en plus 1/1D6 SAN à la victime (hallucination d’entités du Mythe, p. 240).'
  }),
  'fusion-chair': sort({
    id: 'fusion-chair', nom: 'Fusion de la Chair', categorie: 'degats', page: 240, pages: [240],
    coutPM: 'variable', coutPMDetail: 'chair morte : 1 / 15 TAI ; chair vivante : 5 / 15 TAI', coutSAN: '1D6', coutPOU: null, autreCout: 'chair morte : 1D4 SAN ; chair vivante : 1D6 SAN', modeCout: 'tranches_tai',
    tempsRounds: 5, tempsTexte: '5 rounds', portee: null, opposition: null,
    degats: '1D4 par tranche de 15 TAI', duree: 'porte la chair à ébullition en 1 round', conditions: 'Coût bien plus élevé sur chair vivante.',
    puissant: false, cibleRequise: true,
    joue: 'Incantation 5 rounds ; coût selon chair vivante (5 PM/tranche, 1D6 SAN) ou morte (1 PM/tranche, 1D4 SAN) ; 1D4 PV par tranche de 15 TAI (armure ignorée, p. 96).',
    rappel: 'Si le visage est touché : cécité, surdité ou étouffement au Gardien. Témoins de chair humaine fondant : test de SAN 1/1D6 (p. 240).',
    approfondie: null
  }),
  'poigne-nyogtha': sort({
    id: 'poigne-nyogtha', nom: 'Poigne de Nyogtha', categorie: 'degats', page: 260, pages: [260],
    coutPM: '1', coutPMDetail: '1 pour initier + 2 × dégâts chaque round', coutSAN: '1D20', coutPOU: null, autreCout: '2 × dégâts en PM chaque round', modeCout: 'poigne',
    tempsRounds: 0, tempsTexte: 'instantané', portee: 'distance de conversation', opposition: 'POU_PAR_ROUND',
    degats: '1D3', duree: 'tant que le sorcier se concentre et gagne chaque round', conditions: 'Cible à distance de conversation ; concentration.',
    puissant: false, cibleRequise: true,
    joue: '1 PM + 1D20 SAN au lancement ; POU contre POU chaque round ; 1D3 PV/round (armure ignorée, p. 96), cible paralysée, sorcier paie 2 × dégâts en PM chaque round ; à 0 PV la poitrine explose (mort) ; s’arrête si la cible résiste, si le MJ arrête ou si le sorcier est hors d’état.',
    rappel: 'Le sorcier doit rester concentré ; une distraction au jugement du Gardien arrête le sort (p. 260).',
    approfondie: null
  }),
  'poussiere-suleiman': sort({
    id: 'poussiere-suleiman', nom: 'Poussière de Suleiman', categorie: 'degats', page: 262, pages: [262],
    coutPM: '10', coutPMDetail: '10 par multiple de 3 doses (0 si dose déjà préparée)', coutSAN: null, coutPOU: null,
    autreCout: 'résidus d’une momie égyptienne de 2 000 ans au moins (3 doses/cadavre), encens, soufre, salpêtre', modeCout: 'dose_suleiman',
    tempsRounds: 1, tempsTexte: '1 round pour appliquer 1 dose', portee: null, opposition: null,
    degats: '1D20', duree: 'instantané', conditions: 'Extraterrestres et entités d’autres plans seulement (sans effet sur shoggoth ou Profond) ; incantation au lancer.',
    puissant: false, cibleRequise: true,
    joue: '1D20 PV par dose (armure ignorée, p. 96), 1 round par dose ; touche un mi-go, sans effet sur un humain ni un Profond, au choix du MJ pour toute autre créature ; option dosePrete pour ne pas repayer les 10 PM de confection.',
    rappel: 'Ingrédients de confection (momie égyptienne ≥ 2 000 ans, encens, soufre, salpêtre) ; valide uniquement sur entités non terrestres (p. 262).',
    approfondie: null
  }),
  'signe-rouge-shudde-mell': sort({
    id: 'signe-rouge-shudde-mell', nom: 'Signe Rouge de Shudde M’ell', categorie: 'degats', page: 264, pages: [264],
    coutPM: '3', coutPMDetail: '3 au lancement, puis 3 par round pour maintenir', coutSAN: '1D8', coutPOU: null, autreCout: '1 PV par round (sorcier)', modeCout: 'fixe',
    tempsRounds: 1, tempsTexte: '1 round (effets dès le round suivant)', portee: 'zone : ≤ 10 m et 10-30 m autour du signe', opposition: null,
    degats: '1D3 (≤ 10 m) / 1 (10-30 m)', duree: 'tant que maintenu (concentration + 3 PM/round)', conditions: 'Le sorcier se tient près du signe et se concentre.',
    puissant: false, cibleRequise: false,
    joue: 'Actif dès le round suivant ; chaque round maintenu : sorcier paie 3 PM et perd 1 PV, cibles ≤ 10 m perdent 1D3 PV, cibles 10-30 m perdent 1 PV (armure ignorée, p. 96) ; s’arrête sur décision du MJ ou incapacité/mort du lanceur.',
    rappel: 'Un mur épais ou une barrière opaque protège. Version approfondie (p. 264) : 5 POU → 1D6/2 PV ; ou 10 POU → explosion 2D8 à 50 m après 1D4 rounds (sorcier compris).',
    approfondie: '5 POU à la création : 1D6 à moins de 10 m, 2 à 30 m. Ou 10 POU : explosion 1D4 rounds plus tard, 2D8 à tous à 50 m ou moins, sorcier compris (p. 264).'
  }),
  'sortilege-mort': sort({
    id: 'sortilege-mort', nom: 'Sortilège de Mort', categorie: 'degats', page: 265, pages: [265],
    coutPM: '24', coutPMDetail: null, coutSAN: '3D10', coutPOU: null, autreCout: null, modeCout: 'fixe',
    tempsRounds: '1D3', tempsTexte: '1D3 rounds', portee: '10 m', opposition: 'POU_PAR_ROUND',
    degats: '1D3 puis 1D6 puis 1D10 par round', duree: 'et les rounds suivants (brûle de l’intérieur)', conditions: 'Cible à 10 m ; opposition POU contre POU à chaque round de concentration.',
    puissant: false, cibleRequise: true,
    joue: '24 PM + 3D10 SAN ; 1D3 rounds de concentration avec opposition POU contre POU chaque round ; déclenchement : 1D3 PV, round suivant 1D6 PV, round 3 et suivants 1D10 PV/round + marque « En feu » (armure ignorée, p. 96).',
    rappel: 'Impossible d’aider la victime (brûle de l’intérieur) ; tous les témoins font un test de SAN 1/1D6 (p. 265). Version approfondie (34 PM, fragment, 7 jours).',
    approfondie: '34 PM, fragment de la victime, à distance : 7 jours avec POU opposé chaque jour, blessures 2/4/6/8/10/12/14 PV + autant de SAN, boule de feu à 0 PV (p. 265).'
  }),
  'souffle-profondeurs': sort({
    id: 'souffle-profondeurs', nom: 'Souffle des Profondeurs', categorie: 'degats', page: 265, pages: [265],
    coutPM: '8', coutPMDetail: null, coutSAN: '1D6', coutPOU: null, autreCout: null, modeCout: 'fixe',
    tempsRounds: 1, tempsTexte: '1 round', portee: 'à vue', opposition: 'POU',
    degats: '1D8', duree: 'jusqu’à réussite d’un test extrême de CON', conditions: 'Voir la victime et chanter mentalement pendant 1 round.',
    puissant: false, cibleRequise: true,
    joue: 'Opposition POU contre POU ; cible tombe au sol (marque « À terre »), 1D8 PV/round (armure ignorée, p. 96), test extrême de CON chaque round où elle subit des dégâts pour recracher l’eau et arrêter le sort.',
    rappel: null,
    approfondie: null
  }),
  'immunisation': sort({
    id: 'immunisation', nom: 'Immunisation', categorie: 'protection', page: 240, pages: [240],
    coutPM: 'variable', coutPMDetail: 'autant que souhaité (1D6 armure par PM)', coutSAN: '1D4', coutPOU: null, autreCout: null, modeCout: 'variable_immunisation',
    tempsRounds: 5, tempsTexte: '5 rounds', portee: null, opposition: null,
    degats: null, duree: '24 heures ou jusqu’à usure complète', conditions: 'Non cumulable ni renforçable avant épuisement de la protection précédente.',
    puissant: false, cibleRequise: false,
    joue: 'Incantation 5 rounds ; réserve de (PM investis)D6 points d’armure contre les attaques non magiques seulement, qui s’use des dégâts absorbés ; relance refusée tant que non épuisée.',
    rappel: 'Expire au bout de 24 heures hors combat (p. 240).',
    approfondie: null
  }),
  'deflagration-mentale': sort({
    id: 'deflagration-mentale', nom: 'Déflagration Mentale', categorie: 'controle', page: 238, pages: [238, 239],
    coutPM: '10', coutPMDetail: null, coutSAN: '1D3', coutPOU: null, autreCout: null, modeCout: 'fixe',
    tempsRounds: 0, tempsTexte: 'instantané', portee: null, opposition: 'POU',
    degats: null, duree: 'folie temporaire', conditions: null,
    puissant: false, cibleRequise: true,
    joue: 'Opposition POU contre POU ; victime (PJ) perd 5 SAN et subit directement une folie temporaire (ou persistante/permanente si seuil atteint).',
    rappel: 'Crise de folie passagère puis flashbacks ou cauchemars pendant des jours (p. 238-239).',
    approfondie: null
  }),
  'domination': sort({
    id: 'domination', nom: 'Domination', categorie: 'controle', page: 239, pages: [239],
    coutPM: '1', coutPMDetail: null, coutSAN: '1', coutPOU: null, autreCout: null, modeCout: 'fixe',
    tempsRounds: 0, tempsTexte: 'instantané', portee: '10 m', opposition: 'POU',
    degats: null, duree: 'jusqu’à la fin du prochain round de combat', conditions: 'Un seul individu ; ordre intelligible ; brisé s’il contredit la nature élémentaire de la cible.',
    puissant: false, cibleRequise: true,
    joue: 'Opposition POU contre POU ; effet actif noté sur la cible jusqu’à la fin du round suivant.',
    rappel: 'La cible obéit sans exception ; relançable à volonté aux mêmes coûts (p. 239).',
    approfondie: null
  }),
  'fascination': sort({
    id: 'fascination', nom: 'Fascination', categorie: 'controle', page: 240, pages: [240],
    coutPM: '2', coutPMDetail: null, coutSAN: '1D6', coutPOU: null, autreCout: null, modeCout: 'fixe',
    tempsRounds: 1, tempsTexte: '1 round', portee: null, opposition: 'POU',
    degats: null, duree: 'jusqu’à assaut physique ou événement choquant', conditions: 'Au moins un round de conversation calme avant le test.',
    puissant: false, cibleRequise: true,
    joue: 'Opposition POU contre POU ; effet actif noté sur la cible, levé automatiquement si elle subit des dégâts ou sur décision du MJ.',
    rappel: 'Cible figée dans un état de fixité ; relançable au round suivant en cas d’échec (p. 240).',
    approfondie: null
  }),
  'instiller-peur': sort({
    id: 'instiller-peur', nom: 'Instiller la Peur', categorie: 'controle', page: 240, pages: [240],
    coutPM: '12', coutPMDetail: null, coutSAN: '1D6', coutPOU: null, autreCout: null, modeCout: 'fixe',
    tempsRounds: 0, tempsTexte: 'instantané', portee: 'à vue', opposition: null,
    degats: null, duree: null, conditions: 'Voir la victime et pointer un doigt dans sa direction.',
    puissant: false, cibleRequise: true,
    joue: 'Brise la concentration de la cible (visée, rechargement, incantation en cours, sort maintenu) ; jet de SAN 0/1D6 sur la victime (PJ).',
    rappel: 'La victime ressent le besoin impérieux de trouver un endroit sûr, au calme (p. 240).',
    approfondie: null
  }),
  'brume-rlyeh': sort({
    id: 'brume-rlyeh', nom: 'Invoquer la Brume de R’lyeh', categorie: 'controle', page: 257, pages: [257],
    coutPM: '2', coutPMDetail: null, coutSAN: null, coutPOU: null, autreCout: null, modeCout: 'fixe',
    tempsRounds: 0, tempsTexte: 'instantané', portee: 'juste devant le sorcier', opposition: null,
    degats: null, duree: '1D6+4 rounds', conditions: null,
    puissant: false, cibleRequise: false,
    joue: 'Durée tirée (1D6+4 rounds) et effet de zone noté jusqu’à dissipation automatique.',
    rappel: 'Volume ovoïde de 3 × 3 × 5 m perpendiculaire au regard du sorcier ; obscurcit la vision (p. 257).',
    approfondie: null
  }),
  'mauvais-oeil': sort({
    id: 'mauvais-oeil', nom: 'Mauvais Œil', categorie: 'controle', page: 259, pages: [259],
    coutPM: '10', coutPMDetail: null, coutSAN: '1D4', coutPOU: null, autreCout: null, modeCout: 'fixe',
    tempsRounds: 1, tempsTexte: '1 round', portee: 'à vue', opposition: null,
    degats: null, duree: 'jusqu’au lever du soleil, libération, sorcier saigné ou mort de la victime', conditions: 'Cible initialement à portée de vue.',
    puissant: false, cibleRequise: true,
    joue: 'Chance ÷ 2 (et dépense de Chance interdite), 1 dé malus à tous les tests de caractéristiques, armes à feu enrayées dès 75+ ; levé à la mort de la victime, si le sorcier est saigné (perd des PV), ou par le MJ.',
    rappel: 'Chances de lancer Invoquer/Contrôler divisées par 2 ; gain de Chance interdit ; expire au lever du soleil (p. 259).',
    approfondie: null
  }),
  'poing-yog-sothoth': sort({
    id: 'poing-yog-sothoth', nom: 'Poing de Yog-Sothoth', categorie: 'controle', page: 260, pages: [260],
    coutPM: 'variable', coutPMDetail: 'variable (+1 PM par tranche de 10 m au-delà des 10 premiers)', coutSAN: '1D6', coutPOU: null, autreCout: null, modeCout: 'variable_poing',
    tempsRounds: 0, tempsTexte: 'instantané', portee: 'à vue (surcoût au-delà de 10 m)', opposition: 'CON_CONTRE_FOR',
    degats: null, duree: 'instantané', conditions: 'Le sorcier doit voir la victime.',
    puissant: false, cibleRequise: true,
    joue: 'FOR du sort = 2D10 par PM de force (après 1 PM par tranche de 10 m au-delà de 10 m) ; test de CON de la cible selon l’exemple p. 260 (difficulté p. 75 : < 50 ordinaire, 50-89 majeure, ≥ 90 extrême, ≥ CON+100 impossible p. 79) → assommée si raté ; recul calculé (FOR − TAI) ÷ 3 m.',
    rappel: 'Utilisable contre la FOR d’objets inanimés (portes, murs). Note : le texte p. 260 dit « test opposé CON contre FOR » mais l’exemple p. 260 applique la difficulté passive de la p. 75.',
    approfondie: null
  }),
  'suggestion-mentale': sort({
    id: 'suggestion-mentale', nom: 'Suggestion Mentale', categorie: 'controle', page: 265, pages: [265],
    coutPM: 'variable', coutPMDetail: '5 (sans danger) / 10 (risqué) / 15 (dangereux ou suicidaire)', coutSAN: 'variable', coutPOU: null, autreCout: '1D3 / 2D3 / 3D3 SAN selon le palier', modeCout: 'palier_suggestion',
    tempsRounds: 3, tempsTexte: '3 rounds', portee: 'champ de vision naturel', opposition: 'POU',
    degats: null, duree: '1 round par point d’INT du sorcier (sur un investigateur)',
    conditions: 'Être avec du sang humain (inclut Leng, hybrides, goules récentes, peuple serpent ; exclut shantaks, vagabonds dimensionnels).',
    puissant: false, cibleRequise: true,
    joue: 'Incantation 3 rounds ; coût selon le palier (5/10/15 PM, 1D3/2D3/3D3 SAN) ; opposition POU contre POU ; durée chiffrée en rounds (= INT du sorcier) notée sur la cible.',
    rappel: 'Ordres extrêmes (mort, blessures terribles) : 2e test opposé de POU requis. Si INT cible > INT sorcier : nouveau test de POU tous les 10 rounds (p. 265).',
    approfondie: null
  }),
  'malediction-azathoth': sort({
    id: 'malediction-azathoth', nom: 'Terrible Malédiction d’Azathoth', categorie: 'controle', page: 265, pages: [265],
    coutPM: '4', coutPMDetail: null, coutSAN: '1D6', coutPOU: null, autreCout: null, modeCout: 'fixe',
    tempsRounds: 1, tempsTexte: '1 round', portee: null, opposition: 'POU',
    degats: null, duree: 'instantané (perte de POU)', conditions: null,
    puissant: false, cibleRequise: true,
    joue: 'Opposition POU contre POU ; réduit le POU de la cible de 3D6 (et recalcule son maximum de PM sans rogner son surplus).',
    rappel: 'Prononcer la Dernière Syllabe secrète inspire respect et crainte à qui connaît bien le Mythe (p. 265).',
    approfondie: null
  }),
  'tourmenter': sort({
    id: 'tourmenter', nom: 'Tourmenter', categorie: 'controle', page: 265, pages: [265],
    coutPM: '3', coutPMDetail: null, coutSAN: '1', coutPOU: null, autreCout: null, modeCout: 'fixe',
    tempsRounds: 1, tempsTexte: '1 round', portee: 'moins de 10 m', opposition: 'POU',
    degats: null, duree: '1D6 rounds de cécité ; impuissance totale pendant 3D10 minutes', conditions: 'Cible à moins de 10 m.',
    puissant: false, cibleRequise: true,
    joue: 'Opposition POU contre POU ; cible aveuglée pendant 1D6 rounds et hors de combat jusqu’à ce que le Gardien lève l’impuissance (marques Aveuglé et Sonné) ; jet de SAN 1/1D6+1 sur la victime (PJ).',
    rappel: 'Après 1D6 rounds la cécité cesse ; la cible ne peut agir à nouveau qu’après 3D10 minutes (p. 265).',
    approfondie: null
  })
});

export const LISTE_SORTS = Object.freeze(Object.values(SORTS_CATALOGUE));

/** Sort du catalogue par identifiant, ou `null`. */
export const trouverSort = id => (Object.hasOwn(SORTS_CATALOGUE, id ?? '') ? SORTS_CATALOGUE[id] : null);

/**
 * Sorts proposés pour un profil (CA8) : si `profil.sorts` est une liste d'identifiants, seuls ces sorts du catalogue
 * sont proposés ; absent (champ vide / undefined / null), tout le catalogue des 20 sorts est proposé.
 */
export function sortsProposes(profil) {
  if (!Array.isArray(profil?.sorts) || !profil.sorts.length) return LISTE_SORTS;
  return profil.sorts.map(trouverSort).filter(Boolean);
}
