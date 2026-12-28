# Spec et plan · Refonte de l'écran de Cthulhu, socle pour Imperium et L'Ombre

28/12/2026. **Validé par David le 28/12 (« Oui, Jouer puis Préparer ») ; lots 1 à 5 codés, relevé CA5 : [releve-fonctions.md](releve-fonctions.md).** Demande : porter sur les autres jeux le travail d'interface fait pour Warhammer (4.0.0, [refonte-interface](../refonte-interface/spec.md)), Cthulhu d'abord. Maquette : [maquette.html](maquette.html) (1440 × 800).

## 1. Constat (4.22.1, fenêtre de 1440 × 800)

Rencontre mesurée : deux investigateurs, trois Disciples de Jacob Smith (Aventures effroyables p. 129), deux Goules (Manuel du Gardien p. 293), soit sept combattants.

| Écran | Hauteur de page |
|---|---|
| Jouer, au tour d'un personnage | **3 150 px** (quatre écrans) ; « Fin du tour » est à 1 941 px, le jet de SAN à 2 233 px |
| Jouer, résolution d'un coup | 1 557 px |
| Préparer | **18 093 px** (toutes les armes et tous les profils dépliés) |
| Warhammer, à vingt combattants | 800 px, rien ne défile |

Causes : toutes les actions possibles sont dépliées à la fois (131 cases, listes et boutons) ; les outils (Horreur, tests, carte) sont empilés sous l'action ; la cible se rechoisit dans une liste pour chaque action ; les jets attendus (CON d'un mourant) sont au milieu d'un tableau ; les cases numériques restent blanches en thème sombre.

## 2. Ce qui est repris de Warhammer

1. **Grille fixe à cinq zones** (`data-zone` : frise, acteur, centre, droite, bas), barre du haut unique avec « Tour suivant » et le compteur de décisions.
2. **Frise** dans l'ordre de DEX : tour en cours, PV, SAN des investigateurs, marque « à décider ». Un clic ouvre la fiche à gauche, sans changer le tour.
3. **Cible choisie d'un clic** sur un cartouche ; elle vaut pour toutes les actions.
4. **Barre d'actions** : une seule action dépliée au centre (Mêlée, Tirer, Viser, Manœuvre, Sort, Test, Autres).
5. **Circonstances en puces**, le reste sous « + autres… ».
6. **« À décider »** toujours visible : jet de CON d'un mourant, jets de SAN d'une apparition, égalité parfaite, incantation interrompue, série de tirs en cours. Une décision ne bloque « Tour suivant » que là où le moteur l'exige déjà.
7. **Préparer** sans défilement de page : listes défilant dans leur case, recherche et filtres.

## 3. Ce qui est propre à Cthulhu

SAN, Chance et PM en jauges ; « Horreur et SAN » à un clic ; scène d'enquête dans la même grille, sans frise d'ordre, l'action « Test » ouverte ; identité vert-de-gris gardée.

## 4. Écarté, et pourquoi

| Élément de Warhammer | Raison |
|---|---|
| Plateau des mêlées, engagement, Charger, « Se désengager » | l'outil Cthulhu ne modélise pas l'engagement : les cartouches forment une liste simple |
| Élan, Destin, États à niveaux, armure par localisation, montures | mécaniques de Warhammer |
| « Jouer son tour maintenant », agir hors de son tour | demande une évolution du moteur, qui ne joue que l'acteur courant ; règle à vérifier au livre avant d'en parler |
| Ligne « Distance » en six bandes | Cthulhu se règle en mètres et en portée de base : la case en mètres reste, la bande est affichée à côté |
| Espaces Campagne et Bibliothèque | ils n'existent pas dans Cthulhu ; ce serait une nouvelle fonction |

## 5. Critères d'acceptation

- **CA1** À 1440 × 800, avec douze combattants, ni la page ni une zone de Jouer ne défile, à chaque étape : composer, commencer, mêlée, manœuvre, tir, série de tirs, explosion, sort, égalité, mourant, apparition, fin de round, terminer. Exceptions : journal, listes d'outils ouvertes, frise et cartouches au-delà de douze.
- **CA2** Un clic sur un cartouche fixe la cible de toutes les actions ; un clic sur la frise ne change ni la cible ni le tour.
- **CA3** Une seule action est dépliée ; passer d'une action à l'autre garde les saisies du tour.
- **CA4** Toute décision attendue est visible sans défilement dans « À décider », comptée en haut et marquée sur la frise.
- **CA5** Chaque fonction de l'écran actuel reste accessible en deux clics au plus (relevé écrit au lot 1, coché au lot 5).
- **CA6** Moteur, sauvegardes, synchronisation et liaison carte inchangés : aucun fichier de règles modifié, mêmes résultats aux mêmes saisies.
- **CA7** Chaque case de dé garde son bouton « Lancer » ; thèmes clair et sombre lisibles (contraste AA).
- **CA8** Préparer ne défile pas à 1440 × 800.
- **CA9** Le socle ne teste jamais le nom du jeu ; Imperium et L'Ombre ne changent pas d'aspect avant leur propre lot.

## 6. Lots

| Lot | Contenu | Fichiers |
|---|---|---|
| 1 | Relevé des fonctions ; test de mesure CA1 (rouge d'abord) ; grille, barre du haut et frise communes | `js/ui/socle-ecran.js` et `.css` (nouveaux), `cthulhu/app.js`, `cthulhu/cthulhu.css` |
| 2 | Fiches acteur et cible, cartouches, barre d'actions : une action à la fois | `cthulhu/app.js`, module d'écran neuf |
| 3 | « À décider », outils (Horreur, journal, PM, effets des sorts), scène d'enquête | idem |
| 4 | Préparer | idem |
| 5 | Recette : relevé coché, parcours navigateur, suite complète, publication | tests, notes |
| Ensuite | Imperium, puis L'Ombre, sur le même socle : un cadrage court chacun | |

Méthode : les blocs existants sont **relogés**, pas réécrits ; leurs identifiants (`#tirer`, `#melee-attaque-d100`…) restent, pour que les tests en place prouvent CA6. Les nouveaux fichiers s'ajoutent au cache de `sw.js`. Publication en une fois après le lot 5, sur accord de David.
