# Spec — module L'Ombre du Seigneur Démon (4e jeu de l'outil MJ) — 04/12/2026

> **Statut : cadrage validé par le MJ le 04/12/2026 (décisions au §9), rien n'est codé.**
> Plan de lots dans `plan.md`.
> Pages : **page imprimée** du livre (la page PDF vaut page imprimée + 2 pour les livres
> reliés, page imprimée = page PDF pour l'écran et les scénarios courts). Sigles du §0.
> Exploration complète, citations vérifiées : `tmp/ombre/EXPLORATION.md` (non versionné,
> copie dans `E:\Cache-travail\osd-cadrage\`).

## 0. Livres (`Y:\Ressources JDR\Ombre du Seigneur Démon`)

| Sigle | Livre | Contenu utile à l'outil |
|---|---|---|
| LDB | L'Ombre du Seigneur Démon (livre de base) | règles (ch. 2), équipement (ch. 6), magie (ch. 7, 31 traditions, 341 sorts), bestiaire (ch. 10, ~130 fiches), scénario « Une année sans pluie » |
| ECR | Écran du MJ | résumé des règles, scénario « Un ver dans la pomme » |
| SEC | Secrets du Seigneur Démon | fées, démons, diables, morts ; ~70 sorts, ~55 créatures |
| CMP | Compagnon du Seigneur Démon | 9 traditions nouvelles, ~35 créatures, objets |
| PHI | Philosophie occulte | **762 sorts, 42 traditions, rangs 0 à 10** ; 27 créatures magiques |
| ARC | Arcanes du Seigneur Démon | ~60 sorts, ~60 créatures (Terres gelées, démons) |
| AT1, AT2 | Atlas 1 et 2 | ~80 PNJ et créatures régionales |
| VIC | Victimes du Seigneur Démon | création de PJ (aucune créature) |
| EPF, AVT, ADN, QNT, MIS | scénarios courts | PNJ de test |

Toute donnée de jeu vient de ces livres, page citée ; absente, elle reste vide.

## 1. Le besoin

Mener une rencontre de L'Ombre du Seigneur Démon avec l'outil comme on mène Warhammer,
Cthulhu et Imperium : composer la rencontre (PJ saisis, PNJ et créatures du bestiaire), jouer
les rounds, lancer ou saisir les dés (case de dé + bouton « Lancer », comme Warhammer),
appliquer dégâts, afflictions, Folie et Corruption, suivre les sorts, et piloter la carte.

## 2. Règles à porter (résumé, pages LDB sauf mention)

**Attributs et tests.** Force, Agilité, Intellect, Volonté ; modificateur = valeur − 10 (p. 33).
Test : 1d20 + modificateur ≥ 10 (p. 31). Jet d'attaque : même jet contre la Défense ou un
attribut de la cible (p. 31). Bonus et malus fixes se cumulent (p. 32). **Avantages et
désavantages** : un d6 chacun, on garde le meilleur, ajouté ou retranché ; ils s'annulent un
pour un (p. 32). Retenter la même chose dans les mêmes conditions échoue (p. 32). Pas de
réussite ni d'échec critique général ; certains sorts, talents et créatures ont un effet
« **Jet d'attaque 20+** » : total ≥ 20 **et** au moins 5 au-dessus du seuil (p. 114, p. 217).
**Chance** : ressource oui/non accordée par le MJ (échec → succès, 2 avantages à un allié, ou un
d6 → 6) (p. 45).

**Round sans Initiative** (p. 46). Trois phases : **tours rapides**, **tours lents**, **fin de
round**. Dans chaque phase, les PJ jouent d'abord dans l'ordre qu'ils veulent (désaccord : 1d6),
puis les créatures du MJ, une à une. Chaque créature a **un seul tour par round** et choisit
rapide (action **ou** déplacement, 1 activité mineure) ou lent (action **et** déplacement,
2 activités mineures) (p. 46, p. 50). **Une action déclenchée par round**, jouée hors de son
tour **ou à son tour** selon son déclencheur, et qui interrompt (p. 49). Fin de round : PJ puis MJ résolvent les effets qui y tombent ;
ils se résolvent aussi **avant le premier round** (p. 46). Surprise : test de Perception, la
créature surprise ne fait rien au premier round (p. 46, p. 42). Exceptions de créature :
**Adversaire épique** (1d3 + 1 actions au round suivant, tirées en fin de round, utilisables
au cours de **n'importe quel tour**, avant même les ennemis ; Mégère p. 247, Gorgone p. 237, Abalard ADN
p. 5, Nymiane ECR p. 8) ; **Deux têtes** (Amphisbène p. 218 : un tour rapide **et** un lent, deux
actions déclenchées par round) ; **Ralenti** n'autorise que les tours lents (p. 42) ; **Contraint**
remet la créature au tour rapide de celui qui la contrôle (p. 41).
Durées : « fin du round » = ce round ; « 1 round » = jusqu'à la fin du round **suivant** (p. 46,
p. 113) ; Concentration = 1 round, prolongée par l'action Concentration, perdue sur un test de
Volonté raté après dégâts ou Folie (p. 48-49). Un round ≈ 10 s (p. 31, p. 46).

**Actions** (p. 48-52) : Aider, Attaquer, Battre en retraite, Chercher, Concentration, Lancer un
sort utilitaire, Préparer, Recharger, Révoquer un effet, Se cacher, Se défendre, Sprinter,
Stabiliser, Utiliser un objet ; options de mêlée et à distance (désavantages et effets) ;
attaque avec deux armes ; attaques entre attributs (Désarmer, Distraire, Se libérer, Feinter,
Saisir, Renverser, Tirer, Pousser, Charger) ; attaque gratuite quand on quitte l'allonge (p. 50).
Abri mineur/majeur 1/2 désavantages, total = impossible ; obscurcissement partiel/fort/total
1/2/3 désavantages (p. 51-52). **Aucun malus de tir dans la mêlée** dans le livre.
**Équipement** (p. 100-102) : armure lourde −2 Vitesse ; Force sous le minimum d'une armure :
1 désavantage aux tests de Force et d'Agilité et −2 Vitesse de plus ; armes : désavantage sans
le prérequis ou si Encombrante, bonus à deux mains, dégâts selon le Gabarit.

**Défense, Santé, mort** (p. 34, 39-40). Défense = Agilité sans armure, ou valeur d'armure
(Cuir souple Agilité + 1 … Harnois 18, p. 101), bouclier +1/+2, plafond 25. **Les dégâts
s'additionnent** jusqu'à la Santé (excès ignoré). **Blessé** quand dégâts ≥ moitié de la Santé.
Dégâts = Santé : **neutralisé**, et la créature tombe **à terre** (p. 40). Un PNJ neutralisé meurt sauf décision du MJ (p. 217) ; un PJ
est **hors de combat** (vulnérable) et fait un **jet de destinée** (1d6) à chaque fin de round :
1 il agonise, 6 il soigne 1 et devient affaibli 1 min ; trois rounds sans résultat → inconscient
1d3 h. **Agoniser** : 1d6 en fin de round, 1 mort, 6 retour hors de combat (p. 40). Dégâts
reçus neutralisé = mort ; dégâts d'une seule source ≥ Santé = mort (p. 39). Vitesse de
guérison = quart de la Santé, minimum 1 (p. 34) ; repos 8 h / 24 h (p. 40).

**19 afflictions** (p. 41-42) : affaibli, assourdi, à terre, aveuglé, charmé, contraint, effrayé,
empoisonné, endormi, étourdi, fatigué, immobilisé, inconscient, malade, ralenti, saisi,
stupéfait, surpris, vulnérable. Une même affliction ne se cumule pas mais se retire une à une. Détails qui comptent : endormi =
à terre et inconscient, réveillé par tout dégât ; effrayé passe à 3 désavantages quand la source
est en vue ; à terre donne 1 désavantage aux attaques à distance contre soi (p. 41-42).
**Nuée** (p. 217) : demi-dégâts des attaques, double dégâts des effets à test.
Plus : feu (1d6 par round, p. 203), suffocation (p. 204), caché, invisible, Se défendre, Charge.

**Folie** (p. 35) : plafond = Volonté ; un gain rend **effrayé** autant de rounds que la nouvelle
Folie (déjà effrayé : test de Volonté ou stupéfait 1 round) ; Folie = Volonté → table des
Démences (1d20) ; Effrayant / Terrifiant à la première vue (p. 216) ; une créature terrifiante impose en plus
1 désavantage aux attaques de qui n'est ni effrayant ni terrifiant, même après un test réussi. **Corruption** (p. 36) :
Marque des ténèbres quand 1d20 < Corruption (table 1d20, une marque en double = 2d6 Folie) ; 4-6 désavantage social, 7-8 −1 aux jets de
destinée, 9+ mort définitive dès la neutralisation.

**Magie** (ch. 7, p. 111-114 ; PHI p. 6-11). Une tradition a un attribut (Intellect ou Volonté).
**Puissance** 0-10 ; un sort de rang ≤ Puissance. **Les utilisations sont par sort** et dépendent
de (Puissance, rang) d'après la table p. 112 (rangs 0-10, reprise PHI p. 7) ; elles reviennent
après un repos. Sort d'attaque : jet de l'attribut de la tradition contre Défense ou attribut ;
sort utilitaire sur cible réticente : contre l'Agilité (p. 112). Un même sort ne se cumule pas
sur une cible (PHI p. 11). Magie noire : Corruption, et 1 avantage par sort de magie noire connu pour résister à la Folie
(p. 111). Fiche de sort : nom, tradition,
type (attaque/utilitaire), rang, cible ou zone, durée, effet, entrées Déclenché, Sacrifice,
Permanence, Jet d'attaque 20+ (p. 112), Effet différé (PHI p. 11).

**Fiche de créature** (p. 215-218) : nom, **Difficulté** (1 à 500 et plus), descripteur,
effrayant/terrifiant, **Gabarit** (1/8 à 4+), Perception et sens (vision des ombres, des
ténèbres, aveugle, vision véritable), Défense (armure), Santé, Folie, Corruption, quatre
attributs (« — » = absent), Vitesse et déplacements spéciaux, immunités, traits, **options
d'attaque** (bonus, avantages, dégâts, effet 20+), attaques spéciales, actions spéciales,
**Magie** (Puissance, sorts et utilisations), **Fin du round**. Budget de rencontre par
Difficulté et rang du groupe (p. 191-192).

**Espace** (p. 37, 43, 193) : Gabarit = côté du carré occupé en mètres ; allonge = Gabarit
arrondi au supérieur (+ armes Allonge) ; Vitesse en mètres (humain 10) ; portées Courte 5 m,
Moyenne 20 m, Longue 100 m, Extrême 500 m ; **sur une grille, une case = 1 m** (p. 193).

## 3. Ce qui manque à l'outil (écarts)

1. **Un tour par phases, sans ordre chiffré** : le chapeau n'a pas de suivi des tours ; les trois
   modules ont un ordre trié. Il faut : choix rapide/lent par créature et par round, PJ puis MJ
   dans chaque phase, « a joué ce round », action déclenchée utilisée, fin de round avec sa file
   d'effets, Adversaire épique.
2. **Un moteur d20 + d6** (meilleur dé d'avantage ou de désavantage), sans parenté avec le d100.
3. **Santé cumulée et cycle neutralisé / hors de combat / agonise**, avec jets de destinée.
4. **Magie à utilisations par sort**, Concentration, durées en rounds.
5. **Folie et Corruption** à effets immédiats en rencontre.
6. **Liaison carte** : 1 case = 1 m (Warhammer : 2 m), Gabarits fractionnaires, sept afflictions
   sans marqueur sur la carte (affaibli, charmé, contraint, malade, ralenti, stupéfait,
   vulnérable), auras du cadrage G-7.

## 4. Périmètre

**Dans le module (v1, décision du MJ du 04/12 : tout d'emblée)** : registre du chapeau, page
`ombre/`, profils PJ saisis à la main, rencontre complète (§2), liaison carte, sauvegarde et
export comme Imperium ; **catalogues de tous les livres** : sorts (LDB et suppléments, dont les
762 de Philosophie occulte, rangs 0 à 10), créatures et PNJ (LDB, SEC, CMP, PHI, ARC, AT1, AT2,
scénarios), armes, armures et équipement ; **talents des voies et des ascendances automatisés**
quand ils touchent un jet, un dégât, une Défense, une Vitesse ou une action (les autres en
texte avec leur page) ; objets enchantés et reliques en texte avec leur page.

**Après la v1** : branchement des auras sur G-7 (lot 3 de la carte), `mj.impactQuery` et
`map.ran` / `map.turnReset`.

**Hors outil** : création et progression des PJ (voies, niveaux), voyage, trésors, monde.

## 5. Zones attachées (G-7)

L'Ombre est la principale source du cadrage G-7 de la carte (`rpg-map-display`,
`docs/CADRAGE-G7-G8-2026-12-04.md`), **au backlog après L'Ombre**, dont le lot 3 ajoute à la
liaison `mj.aura { auraId, ref, label, radiusCells, kind: 'zone'|'light'|'darkness' }` et
`mj.auraEnd { auraId }`, sans changer la version 3.

Conséquences pour ce module :
- **Les données portent l'aura dès la v1.** Chaque sort, talent ou trait de créature qui crée
  une zone attachée porte un champ facultatif `aura : { rayonM, famille, duree, suit }` relevé
  dans le livre (rayon en mètres tel qu'écrit, ou formule « Puissance × 2 », sinon vide). Absent
  = pas d'aura. G-7 n'aura rien à recataloguer.
- **Le moteur sait quand l'aura commence et finit** (lancement, fin de durée, révocation,
  Concentration perdue, mort ou neutralisation du porteur) : c'est ce que `mj.aura` et
  `mj.auraEnd` demanderont. Tant que G-7 n'est pas publié, l'outil l'affiche en rappel sur le
  participant (« Corps enflammé : lumière 5 m, feu au contact 1 m, 3 rounds restants »).
- **1 case = 1 m** (Q1) rend `radiusCells` égal au rayon en mètres, comme les sorts de Warhammer.
- Le recensement G-7 compte 24 cas OSD ; l'exploration en ajoute **15** (Voile enflammé LDB p. 127,
  Ombres démoniaques des démons LDB p. 228-230 et ARC p. 97, Ombres de sang AVT p. 5, Absorption
  d'humidité LDB p. 274, Aura d'inspiration SEC p. 69, Forme ardente du Gardien de la flamme
  SEC p. 67, trois Investitures CMP p. 90, Constance et Conformité CMP p. 93, Cible parfaite et
  Bouclier de force PHI p. 97, Échardes de glace ARC p. 14, torches et lanternes LDB p. 105 /
  CMP p. 31). À reporter dans le recensement de la carte au premier lot G-7.
- Les trois familles de G-7 couvrent ces cas, sauf la **traînée de feu** du séraphin (cases
  quittées, OSD-23), déjà notée à part.

## 6. Critères d'acceptation (v1)

- **CA1** Le jeu « L'Ombre du Seigneur Démon » est au registre `js/core/jeux.js` (`id: 'ombre'`,
  page `./ombre/`, base `outil-mj-ombre-v1`, préfixe `ombre.`), `publie: false` jusqu'à la
  recette ; Warhammer, Cthulhu et Imperium inchangés (suite complète verte).
- **CA2** Test et attaque : 1d20 + modificateur + bonus ± meilleur d6, annulation un pour un,
  seuil 10 ou valeur cible ; « 20+ » détecté (total ≥ 20 et marge ≥ 5). Chaque jet a sa case et
  son bouton « Lancer » (d20 et d6 séparés), comme Warhammer.
- **CA3** Round : phase rapide (PJ puis MJ), lente (PJ puis MJ), fin de round ; chaque
  participant choisit rapide ou lent une fois par round ; un participant qui a joué est grisé
  jusqu'au round suivant ; ralenti ne peut que lent ; surpris ne joue pas au premier round ;
  contraint joue au tour rapide de son contrôleur ; les actions déclenchées (une, deux avec Deux
  têtes) se décomptent par round ; Adversaire épique dispose du nombre d'actions tiré en fin de
  round précédente et peut les placer dans n'importe quel tour, avant les PJ compris. Le
  participant actif part en `mj.turn`.
- **CA4** Dégâts cumulés, blessé à la moitié, neutralisé, PNJ mort par défaut (le MJ peut choisir
  inconscient 1d3 h), PJ hors de combat avec jet de destinée en fin de round, agonise, mort ;
  dégâts d'une seule source ≥ Santé = mort ; Corruption 7-8 et 9+ appliquées.
- **CA5** Les 19 afflictions se posent et se retirent, avec leurs effets chiffrés (désavantages,
  Défense 5, Vitesse, tours lents, échec automatique) dans les jets suivants.
- **CA6** Folie : gain, effrayé N rounds, stupéfait si déjà effrayé, Démence au plafond (table
  1d20 p. 35) ; Effrayant/Terrifiant à la première vue.
- **CA7** Magie : utilisations restantes par sort d'après (Puissance, rang), décomptées au
  lancement et rendues au repos ; jet d'attaque de sort ; durées en rounds ; Concentration et
  son test de Volonté ; aura notée et rappelée (§5).
- **CA8** Catalogues complets : bestiaire LDB (créatures p. 218-260, personnages et archétypes
  p. 261-268, scénario p. 270-274) et créatures des suppléments et scénarios ; armes, armures et
  équipement (LDB p. 100-104 et suppléments) ; sorts de tous les livres ; talents des voies et
  ascendances (LDB, VIC, SEC, CMP, PHI, ARC, AT1, AT2) : chaque entrée cite sa page, un champ absent du livre reste vide.
- **CA9** Carte : `sizeCells` = Gabarit arrondi au supérieur (1 minimum), `speedCells` = Vitesse
  effective (1 case = 1 m), `runCells` = double (Sprinter), `hp` = Santé − dégâts, `health`,
  marqueurs des afflictions qui en ont un, `fx.attack`, `fx.wound`, `fx.death`, `mj.turn`.
- **CA10** Les six PNJ de test (§8) se jouent de bout en bout dans un parcours navigateur.
- **CA11** Talents : chaque talent qui touche un jet, un dégât, la Défense, la Vitesse ou une
  action s'applique dans la rencontre quand le profil l'a ; les autres s'affichent avec leur page.

## 7. Contraintes

Rien de Warhammer ne change (schéma, synchronisation, fiches). Un nouveau jeu reprend les
comportements d'interface de Warhammer. Champ facultatif absent = vide au point de lecture.
Pas d'autre jeu touché que par le registre. La carte est publiée avant l'outil si elle change.

## 8. PNJ de test (scénarios publiés)

| PNJ | Source | Ce qu'il éprouve |
|---|---|---|
| Le Rire dans le Puits (Difficulté 25) | LDB p. 274 | terrifiant, 20+ et effet de fin de round, aura 1 m, action déclenchée de déplacement, Défense contre les sorts |
| Abalard Henry (100) | ADN p. 4-5 | 18 sorts et leurs utilisations (dont des sorts de PHI), Adversaire épique, Récupération épique |
| Boucher aveugle (100) | ADN p. 3 | Gabarit 2, sens aveugle, déclencheur au seuil blessé, Vitesse qui change |
| Qui (100) | AVT p. 5 | zone d'ombre de 10 m tant que blessée, action déclenchée sur dégâts, régénération |
| Puzu (100) | AVT p. 6 | aura d'ombre 2 m, relève un mort en fin de round suivant, possession liée à la Folie |
| Nymiane (50) | ECR p. 8 | charme, déplacement forcé des charmés, Adversaire épique, Puissance 5 |

Abalard cite des sorts de Philosophie occulte : ils viennent du catalogue (v1 complète).

## 9. Décisions du MJ (04/12/2026, par sélecteur)

| Question | Décision |
|---|---|
| 1. Échelle | **1 case = 1 m** |
| 2. Périmètre | **Tout d'emblée** (suppléments en v1) |
| 3. Afflictions sur la carte | **Oui**, lot carte publié avant l'outil |
| 4. Talents des PJ | **Automatisés dès la v1** |
| 5. Arbitrages de texte | **Tous les défauts** ci-dessous |
| 6. Saisie des avantages | **Une case par d6** |

Texte des questions, tel que posé :

1. **Échelle sur la carte.** 1 case = 1 m comme le livre (p. 193) : un humain occupe 1 case et
   avance de 10 (défaut) ; ou 2 m par case comme Warhammer (un gobelin et un humain identiques,
   Gabarit 2 sur 1 case).
2. **Périmètre de la v1.** Livre de base seul, suppléments en v2 (défaut) ; ou tout d'emblée
   (PHI ajoute 762 sorts, les suppléments ~250 créatures).
3. **Afflictions sur la carte.** Ajouter à la carte les sept afflictions sans marqueur, par un
   lot carte publié avant l'outil (défaut, tous les états restent visibles des joueurs) ; ou les
   garder dans l'outil seul.
4. **Talents des PJ.** Saisis en texte avec la page, appliqués à la main en v1 (défaut) ; ou
   automatiser dès la v1 ceux qui touchent les jets (Frappe puissante, Reprendre votre souffle…).
5. **Arbitrages de texte** (défauts proposés, une réponse pour tous) :
   - supériorité numérique du budget de rencontre : la règle p. 191 (double des PJ) plutôt que
     l'exemple p. 192 (plus que les PJ) ;
   - « sidéré » (Mégère, p. 246) lu comme « stupéfait » ; « Intelligence » (ADN) lu comme Intellect ;
   - vitesse de guérison arrondie à l'inférieur (Villageois, ECR p. 22 : Santé 10 → 2) ;
     blessé comparé sans arrondi (2 × dégâts ≥ Santé) ;
   - 1 min = 6 rounds (10 s le round, p. 31) ;
   - `fx.attack` d'une attaque « 20+ » envoyé en `critical`, sinon `hit` ;
   - Folie ou Corruption absente d'une fiche : vide, non suivie (règle du projet) ;
   - Corruption 7-8 : −1 au d6 du jet de destinée, lu à la lettre (2 au dé fait agoniser, 6 ne
     soigne plus) ;
   - malus d'armure et de Force (p. 100-102) appliqués d'office depuis le profil ; munitions et
     auras conditionnelles (Ombres de sang de Qui) en rappel ;
   - `health` vers la carte : `wounded` dès 1 dégât, `critical` dès « blessé » (moitié de la
     Santé) ; `visionDim` en cases de 1 m (vision des ténèbres 20, aveugle 100, sinon celle de
     la carte) ;
   - v1 sans `mj.impactQuery` ni `map.ran` / `map.turnReset` (gabarits de sorts posés à la
     main sur la carte), ajoutés en v2.
6. **Saisie des avantages.** Une case par d6 d'avantage ou de désavantage, remplies ensemble par
   « Lancer », l'outil garde le meilleur (défaut, fidèle aux dés de la table) ; ou une seule case
   « meilleur d6 ».

### Arbitrages complémentaires du MJ (04/12/2026, pendant les lots O1 à O4)

- Armure lourde : −2 Vitesse en permanence (p. 100), pas seulement pour nager.
- Ralenti : Vitesse divisée par 2, arrondie à l'inférieur (p. 42).
- Adversaire épique : ses 1d3 + 1 actions remplacent son tour normal (p. 247).
- Magie noire : le total de sorts noirs appris compte celui qu'on vient d'apprendre (p. 111).
- Une utilisation de sort se dépense dès le lancement, même si l'attaque rate (p. 112).
- Armure à valeur fixe : elle remplace la Défense, même plus basse que l'Agilité (p. 100 : « Remplace votre Défense »).
