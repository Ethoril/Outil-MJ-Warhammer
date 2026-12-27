# API du lot 6a : tirs multiples, rafale, tir automatique (pour l'écran, lot 6b)

## Arme (champs facultatifs, toujours écrits pour une arme à feu par `normaliserArme`)
`tirsMax` (entier ≥ 2 ou null) · `tirsSansMalus` (bool, cadence « 2 ») · `rafale` (2, 3 ou null) · `auto` (bool) ·
`autoSeul` (bool, pas de coup par coup ; faux si `auto` est faux) · `competenceAuto` (texte ou null : compétence de la rafale et
de l'auto, « Mitraillettes » pour un fusil d'assaut) · `carrureMinSansSupport` (Minigun : 2). Hors bornes → null / false.
`R.modesDeSerie(arme)` → `['multiple' | 'rafale' | 'auto', …]` (vide pour parCharge, rayon, surPlace). `R.MODES_SERIE` : libellés.

## Règles pures (`regles.js`)
`plafondSalve(competence)` → max(3, ⌊c/10⌋) · `difficulteMontee(difficulte, crans)` → difficulté ou null (impossible) ·
`ballesDeLaSalve({ balles, niveau, difficulte })` → `{ touchent, empalent }`.

## Actions (`rencontre.js`)
- `annoncerTirs(state, { tireurId, mode, balles })` — sans dé. `mode` : 'multiple' (balles 2..tirsMax), 'rafale' (balles
  facultatif = arme.rafale), 'auto' (balles ≥ 3, ≤ munitions ; moins de 3 seulement si le chargeur en a moins de 3). Compte UNE attaque, ne retire aucune munition. Refus : ligne
  'erreur' au journal, état inchangé sinon. Alerte « note 9 » si carrure < carrureMinSansSupport.
- `tirer(state, { tireurId, cibleId, distance, …options du tir simple…, balles, metres }, des)` — si `state.serieTir.tireurId ===
  tireurId`, joue le test suivant. `balles` : taille de la salve en auto (défaut : min(plafond, restant, chargeur − pertes)) ;
  ignoré en multiple (1) et en rafale (tout). `metres` : exigé en auto quand la cible change (0 permis) ; balles perdues retirées.
  Pas de `foulee` en série. Sans série : inchangé, sauf refus pour une arme `autoSeul`.
- `arreterTirs(state)` — bouton du MJ ; refusé si un test attend sa résolution.
- Fin automatique : après `resoudreEnAttente` / `annulerEnAttente` d'un test de série (tout tiré, chargeur vide, arme enrayée ou
  fondue, tireur hors d'état), à `passerTour` (« fin du tour ») et `commencerRound` (« fin du round »). Le journal dit les balles
  annoncées non tirées (« restent au chargeur, livre muet »).
- Pendant une série, le tireur ne peut rien faire d'autre (attaquer, viser, recharger, réparer, plonger, manœuvrer, sort,
  ramasser, lâcher, déclencher, nouvelle annonce) : ligne d'erreur contenant « série de tirs ».

## État
`state.serieTir = { tireurId, armeId, mode, round, annoncees, tirees, tests, derniereCible, vise }` ; absent = pas de série.
`tirees` compte les balles de la série (perdues exclues) ; `tests` les tests joués ; `vise` : dé bonus de visée encore valable.
Afficher « restant » = annoncees − tirees ; « test n° » = tests + 1 ; plafond = `plafondSalve(valeur de la compétence)`.

## Attente d'un test de série (`state.enAttente`, type 'tir')
Champs habituels + `serie: true` ; `salve: { balles }` en rafale et en auto (absent au coup par coup) ;
`attaque.difficulte` = difficulté finale (crans compris) ; `attaque.competence` = compétence du mode ;
`tresLonguePortee` vrai dès que la difficulté finale est extrême ou critique. Panne, choixPanne, choixMecanisme, allieTouche,
Chance : comme un tir simple (Chance refusée sur panne).

## Prédiction (`saisie-des.js`)
- Avant le test : `planAction(etat, R.tirer, params)` → `{ d100: 1, nets: [net] }`, `net` borné à ±2 et suivant la série
  (malus par test, visée, bout portant…). `planAction(etat, R.annoncerTirs, params)` → `d100: 0`.
- Résolution : `planResolution(etat)` →
  `{ touche, champsDegats: [{ cle, libelle, expression, balle }], salve: { balles, touchent, empalent }, … }`.
  Une case par balle qui touche : cle `empalement-1`, `arme-3`, `impact-3` ; libellé « Balle 1, empale (1D10+2) »,
  « Balle 3 (1D10+2) ». Une balle qui empale n'a que sa case d'empalement (le maximum est fixe). Plus `etourdissement` une fois.
  `salve` absent pour un tir simple ou un allié touché par maladresse (une balle, case `arme`).
- `evaluerJetConBlessure(plan, { [cle]: valeur })` → `jetCON` jugé sur le TOTAL de la salve (un seul jet de CON).
- Résoudre : `fournisseurStrict({ lancers: valeurs dans l'ordre des cases, d100: [CON éventuel] })`.

## Journal d'une salve
« N balles sur M touchent X, dont K qui empalent (Gardien p. 102). » puis une ligne 'degats' par balle
(« Balle i (arme, …) − armure a − Immunisation … = p. ») puis « Dégâts de la salve (N balles, …) = total. », puis PV, blessure
grave, CON. Un seul `derniereAttaque` par salve (un dessin).
