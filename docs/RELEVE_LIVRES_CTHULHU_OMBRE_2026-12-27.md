# Relevé des livres : L'Appel de Cthulhu et L'Ombre du Seigneur Démon (27/12/2026)

Lecture seule : aucun code ni donnée de jeu modifié. Listes de départ : `docs/CADRAGE-EFFETS-COMMUNS-2026-12-26.md`, « Ce qui reste » (branche `claude/project-thread-no58j2`, dont le code a servi de référence).
Pages imprimées. **G** = Manuel du Gardien, **LDB** = livre de base de L'Ombre, **PHI** = Philosophie occulte, **ARC** = Arcanes, **CMP** = Compagnon, **ECR** = Écran du MJ.
Arbitrages : les fichiers `ARBITRAGES` ne parlent que de Warhammer. Pour ces deux jeux, les choix de David sont dans `docs/specs/multi-jeux/spec.md` (Q8) et `docs/specs/ombre-seigneur-demon/spec.md` (§9). Aucun point ci-dessous ne les contredit.

## Recommandation, dans l'ordre

| # | Quoi | Taille | Pourquoi |
|---|---|---|---|
| 1 | **Cthulhu, corriger ce que l'outil joue déjà autrement que le livre** : surprise, polype volant, loup-garou, arme à foudre (écarts ci-dessous) | petite à moyenne | des combats sont faussés aujourd'hui |
| 2 | **Cthulhu, un tir complet** : dés bonus et malus libres au tir, viser, taille de la cible, panne et réparation ; puis les armes à feu, dont les fusils de chasse à trois portées | moyenne | débloque le plus d'armes et remplace trois boutons |
| 3 | **L'Ombre, rechargement et arme enrayée**, plus le texte de la Marque des ténèbres au journal | petite | règle courte et sans ambiguïté, quatre armes |
| 4 | **Cthulhu, plonger à couvert et manœuvres** | moyenne | courant à la table, règle claire |
| 5 | **Cthulhu, explosifs, feu et « Étourd. »** | moyenne à grosse | demande plusieurs cibles, chacune avec sa distance |
| 6 | **Cthulhu, socle de magie** : points de magie, coût, jet, POU contre POU ; puis les neuf sorts de dégâts | grosse | utile seulement si les PJ lancent des sorts |
| 7 | **Cthulhu, rafales et tir automatique** | grosse | règle lourde, usage rare |

À laisser à la main : visée de L'Ombre (le livre n'a pas de bonus de visée ; ses trois options de tir, p. 51, peuvent accompagner le n° 3), soleil du ghast (aucun chiffre), effets collatéraux d'un sort raté, tromblon et gatling de L'Ombre. Aspect des traditions : rien à changer.

## Cthulhu : écarts dans ce que l'outil joue déjà

| Sujet | Livre | Outil |
|---|---|---|
| Surprise | Cible incapable de réagir : test normal, « n'échouer qu'en cas de maladresse » ; cible surprise : réussite automatique (sauf maladresse) ou dé bonus, au choix du gardien ; un tir se teste toujours (G p. 95) | Défense « Aucune (surprise) » : il faut quand même réussir le test (`regles.js`, `resoudreMelee`) |
| Polype volant | Les armes physiques ne font que leurs dégâts **minimaux**, puis − 4 ; armes enchantées, chaleur et électricité : normal (G p. 305). Ses tentacules ignorent toute protection | Dégâts pleins − 4 ; l'armure de la cible arrête les tentacules |
| Loup-garou | Immunisé contre la plupart des armes, sauf feu et argent ; + 1 PV par round sous forme bestiale ; tué net s'il perd la moitié de ses PV en un round par l'argent (G p. 338) | Blessé par toute arme, pas de régénération |
| Arme à foudre de Yith | Autant de charges que voulu, 1D10 chacune ; au-delà de 4, 5 % de fonte par charge de plus, cumulés (7 charges : 15 ou moins) ; 1 dé malus par tranche de 100 m en plus (G p. 295, et p. 272 qui ajoute − 3 dégâts par tranche) | Une charge par tir ; portée générale (majeure, extrême, puis hors portée après 400 m) |
| Mi-go, momie | Armes perforantes : dégâts minimaux (G p. 303), moitié (G p. 339) | Non joué, déjà signalé dans leurs notes |

Conforme : pas de dégâts extrêmes en rendant les coups (G p. 92, 404) ; le livre a remplacé la réponse par défaut de Q8. Profils des créatures relus : ghast, peuple serpent, polype, loup-garou identiques.

## Cthulhu : ce qui manque

**Armes** (Table XVII, G p. 404-408). 104 armes relevées par deux lecteurs séparés, comparées par script : aucune différence. L'outil en a huit (mains nues à part). Exemples :

| Arme | Compétence | Dégâts | Portée | Cadence | Capacité | Panne | Page |
|---|---|---|---|---|---|---|---|
| Fusil cal. 12 à pompe | Fusils | 4D6 / 2D6 / 1D6 | 10 / 20 / 50 m | 1 | 5 | 100 | 406 |
| Cal. 12 (2C) | Fusils | 4D6 / 2D6 / 1D6 | 10 / 20 / 50 m | 1 ou 2 | 2 | 100 | 406 |
| Fusil cal. 30-06, non automatique | Fusils | 2D6+4 (E) | 110 m | 1 | 5 | 100 | 406 |
| Carabine cal. 30, à levier | Fusils | 2D6 (E) | 50 m | 1 | 6 | 98 | 406 |
| Mitraillette Thompson | Mitraillettes | 1D10+2 (E) | 20 m | 1 ou auto | 20/30/50 | 96 | 407 |
| Mitrailleuse Browning M1917A1 | Mitrailleuses | 2D6+4 (E) | 150 m | auto | 250 | 96 | 407 |
| Dynamite ; grenade à main | Lancer | 4D10, rayon 3 m (E) | FOR/3 m | 1/2 | — | 99 | 407 |
| Lance-flammes | Lance-flammes | 2D6+Feu (E) | 25 m | 1 | au moins 10 | 93 | 407 |
| Arbalète ; arc | Arcs | 1D8+2 (E) ; 1D6+Imp/2 | 50 m ; 30 m | 1/2 ; 1 | — ; 1 | 96 ; 97 | 405 |
| Fouet | Fouets | 1D3+Imp/2 | 3 m | 1 | — | — | 405 |
| Tronçonneuse | Tronçonneuses | 2D8 (E) | allonge | 1 | — | 95 | 405 |
| Pistolet électrique | Armes de poing | 1D3+Étourd. | 5 m | 1 | 3 | 95 | 405 |

Pièges du livre : p. 405, les noms sont imprimés une ligne trop haut à partir de « Poing américain » (lu en suivant les données) ; revolver cal. 41, panne vide ; « FOR/3 m » n'est pas expliqué et diffère de la compétence Lancer (FOR en mètres, p. 60). Le résumé p. 103 et 411 range par erreur quatre malus sous « dé bonus » : le texte p. 100-101 fait foi.

| Point | Livre | Outil | Pour l'automatiser |
|---|---|---|---|
| **Viser** | Existe. Le tir part au round suivant, au même rang de DEX : 1 dé bonus, un seul. Perdu si l'on subit des dégâts, se déplace ou fait autre chose (G p. 100) | Bouton qui montre. L'écran de tir n'a pas de champ de dé bonus ou malus, le moteur l'accepte | Petite. Une marque « vise », et une case pour le déplacement, que l'outil ne connaît pas |
| **Panne** | Jet retenu ≥ seuil : le tir ne part pas. Cartouche défectueuse (revolver, bascule, verrou) ou enrayage (levier). Réparer un enrayage : 1D6 rounds et un test de Mécanique ou de Combat à distance, un essai par round (G p. 102). La Chance ne l'annule jamais (G p. 87). Maladresse en même temps : le gardien choisit | Aucun seuil. Bouton qui montre. La Chance pourrait racheter une panne si l'on ajoutait seulement les armes | Moyenne. Seuil et mécanisme par arme, état « enrayée », action « Réparer ». Absents du livre : sort de la balle ratée, mécanisme des automatiques |
| **Autres malus de tir** | Carrure ≤ − 2 : 1 malus ; ≥ 4 : 1 bonus ; cible rapide (MVT 8 ou plus) : 1 malus ; tir dans la mêlée : une maladresse touche un allié (G p. 100-101). Bout portant : pas de bonus aux armes longues (option, p. 115) | Portée, bout portant, mêlée et couvert faits ; le reste non | Petite. La carrure est déjà calculée |
| **Plonger à couvert** | Test d'Esquive ; réussi : 1 malus au tireur. Le plongeur perd sa prochaine attaque dans tous les cas et ne peut plus qu'esquiver. Abri d'au moins la moitié du corps : 1 malus (G p. 100). Troisième malus : difficulté + 1 cran (p. 102) | Une case « à couvert » = 1 malus | Moyenne. Durée du bénéfice pour d'autres tirs : non dite |
| **Manœuvres** | 1 malus par point de carrure en moins, impossible à 3 ; puis test opposé. Égalité : l'esquive l'emporte, mais la manœuvre l'emporte sur qui rend les coups. Désarmer, saisir, mettre à terre, pousser, se libérer (G p. 94-95) | Marques posées à la main | Moyenne. Effet exact et compétence : au gardien |
| **Tirs multiples, automatique** | Arme de poing : jusqu'à 3 tirs, 1 malus chacun. Automatique : salves de compétence ÷ 10 balles (3 au moins), un test par salve, malus croissants ; la moitié des balles touche, toutes sur une extrême, dont la moitié empale (G p. 100-102) | Un tir = une balle | Petite pour l'arme de poing, grosse pour l'automatique |
| **Fusils de chasse** | Dégâts selon trois portées, plombs sans empalement ; extrême à courte portée = 24. Balles pleines : portée 50 m, 1D10+6 (E) en cal. 12 (G p. 408, note 7) | Une seule portée par arme | Petite à moyenne. Absents : dégâts des deux canons ensemble ; difficulté de chaque tranche, la règle générale parle de doubler la portée de base |
| **Explosifs** | Pleins dégâts dans le rayon, ÷ 2 au double, ÷ 4 au triple (G p. 404). Lancer raté : tombe à côté, au gardien (p. 60) | Une seule cible | Moyenne à grosse |
| **Feu, « Étourd. »** | Feu : test de Chance ou dégâts minimaux au round suivant, doublés chaque round. Étourd. : ne peut plus agir 1D6 rounds (G p. 404) ; électricité : carrure 2 au plus (p. 408) | Marques sans règle | Moyenne |
| **Magie** | Coût en PM, SAN, parfois POU. Test **majeur de POU** au premier lancement seulement ; jamais pour les PNJ. Redoublement raté : le sort part, coût × 1D6 et effet secondaire. À 0 PM, on paie en PV (G p. 162-165). POU contre POU (p. 227). Plusieurs sorts ont leur propre jet. Cinquante entrées au grimoire (p. 230-266), une vingtaine ont un effet de combat chiffré, dont neuf de dégâts | Points de magie affichés, non suivis. Boutons qui montrent | Socle moyen, ensemble gros. Effets secondaires et interruption : au gardien |
| **Peuple serpent** | Morsure 35 %, 1D8, puis test extrême de CON ou 1D8 de plus (G p. 304) | En note | Petite : une seconde arme |
| **Polype, vents** | Bourrasque 70 %, 5D6 moins 1D6 par 20 m, recul de 1 m par PV perdu ; invisible pour 1 PM par round ; 2D6 tentacules (G p. 304-305) | En note | Moyenne |
| **Fantôme** | Seulement INT et POU, à fixer par le gardien. POU contre POU : le perdant perd 2D10 POU. Tout le reste du profil est absent (G p. 337) | Pas de profil, bouton | Moyenne : l'outil exige un profil complet |
| **Ghast** | S'affaiblit au soleil puis meurt, sans chiffre (G p. 292) | Bouton | Rien à automatiser |

## L'Ombre du Seigneur Démon

| Point | Livre | Outil | Pour l'automatiser |
|---|---|---|---|
| **Visée** | **Aucun bonus pour avoir pris le temps de viser** : absent du livre de base et des suppléments (recherche par mots). Ce qui s'en approche : « Tir de précision », 2 désavantages pour viser un endroit du corps, effet au choix du MJ ; « Tir distant », 1 désavantage jusqu'au double de la portée ; « Tir renversant », 2 désavantages, test d'Agilité ou la cible tombe (LDB p. 51). « Se préparer » : 1 avantage à l'activité déclenchée (p. 49) | Bouton « Viser » qui montre. Les désavantages se saisissent à la main | Petite, facultative : proposer ces trois options de tir à la place d'une règle de visée |
| **Rechargement** | Une action et une munition (LDB p. 49). Arme non chargée : pas d'attaque (p. 102). Arbalète de poing, arbalète, fusil, pistolet (p. 103). « Rechargement rapide » : action déclenchée à son tour (p. 63). Pistolero : « Six-coups », six balles ; « Chargement rapide », activité mineure (p. 94). Compter les munitions est optionnel (p. 102). Arme chargée ou non au début du combat : absent | Propriété présente dans les données, bouton qui montre ; ni munitions ni état d'arme suivis | Petite : état « chargée » par arme, action « Recharger », refus du tir à vide. Les actions du tour restent au MJ |
| **Enrayé** | **Total** du jet d'attaque de 0 ou moins, puis 1d6. Pair : enrayée, à réparer avec des outils ; impair : l'arme explose, 2d6 dégâts au tireur (LDB p. 102). L'Écran précise 1 min de réparation (ECR, page 26 du PDF), donc hors combat en pratique. Fusil et pistolet seulement (p. 103) ; le six-coups en est exempt (p. 94) | Propriété présente, bouton qui montre. Le total du jet est déjà calculé (`rencontre.js`, `attaquer`) | Petite. Le reste de la règle tient dans l'attaque |
| **Marque des ténèbres** | d20 inférieur à la nouvelle Corruption : second d20 sur une table de vingt marques, sans signe commun (cornes, œil rouge dans la paume, sang qui suinte, pentagramme argenté au front au n° 18…). Marque déjà possédée : 2d6 Folie (LDB p. 36) | Règle appliquée ; le journal donne le numéro, pas le texte. Dessin neutre : pas contredit | Petite : ajouter les vingt textes au journal |

Les quatre armes de l'outil portent bien ces propriétés. Suppléments : tromblon (CMP p. 31), appendice à projectiles de l'automate (Victimes, page 21 du PDF, 5 balles) et gatling (sort, PHI p. 108) ont chacun leur règle propre.

**Aspect des traditions** : aucune des 43 n'est nettement contredite par les passages lus. Repères trouvés pour les dessins qui n'avaient pas de source :

- bien appuyés : air (LDB p. 115), chaos (p. 120), combat, avec son « Mur d'épées » (p. 122), illusion (p. 128), runique (p. 139), terre (p. 146), théurgie, lumière dorée et ailes plumeuses (PHI p. 124-125), alchimie (p. 16), âme (p. 22), démence, tentacule blafard (p. 44), ordre (p. 91), spiritualisme (p. 103), sang, qui passe de la cible au lanceur (ARC p. 132) ;
- le livre montre autre chose sans exclure le dessin : interdit (mouches noires, LDB p. 130 ; filaments de ténèbres, PHI p. 69), vie (douce lumière, PHI p. 131), féerie (couronne de points lumineux, PHI p. 58), invocation (particules étincelantes, LDB p. 132), protection (champ invisible, LDB p. 138 ; bouclier lumineux, PHI p. 97) ;
- rien trouvé de visible : enchantement (rubans roses), malédiction (œil maudit).

Limite : les passages ont été choisis par mots d'aspect, pas par une lecture entière des sorts. Les onze traditions qui reprennent un dessin de Warhammer n'ont été jugées que sur leur nom.

## Qui a fait quoi

- **Team** : table des armes (deux lectures à l'aveugle), règles de Cthulhu. Le compte a atteint sa limite dans la nuit, avant L'Ombre et la seconde lecture.
- **Gemini, clé API** : seconde lecture des règles de Cthulhu sur le texte de 47 pages, et lecture de l'aspect des traditions.
- **Claude** : briefs, comparaison des deux tables, relecture des pages 405 à 407 sur l'image, vérification dans le texte des écarts annoncés, règles de L'Ombre. Cinq « contradictions » annoncées par Gemini sur les traditions ont été écartées après vérification.
- **Une seule lecture** : règles de L'Ombre (visée, rechargement, enrayage, Marque) et une partie du grimoire de Cthulhu. À relire au moment de coder.

Relevé complet (104 armes, notes, sorts chiffrés, détail par règle), non versionné, sur le PC : `tmp/releve-livres-27-12/`.
