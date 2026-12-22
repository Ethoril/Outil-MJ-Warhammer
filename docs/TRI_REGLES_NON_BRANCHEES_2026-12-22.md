# Tri des règles écrites mais jamais branchées (22/12/2026)

**Les huit règles de la section « À retirer » : retirées le 22/12** (décision de David : « Les huit, avec un rappel »). Le rappel « La Peur ou la Terreur l'emporte sur l'Animosité » s'affiche près du bouton Animosité.

Demande de David du 22/12 : « Préparer un tri ». Rien n'est changé dans le code. Liste de départ : partie 5 ter de `AUDIT_ET_PLAN_2026-12-22.md`.

« Écrite mais jamais branchée » : le calcul existe et ses tests passent, mais aucun bouton ni aucun moment du combat ne l'appelle. À la table, c'est comme s'il n'existait pas.

Sauf mention contraire, « livre » est le livre de base V5 (version 3 du PDF). Les autres livres sont cités par leur nom ; ce sont des livres V4, sauf avis contraire de ta part.

**Effort** : petit = moins d'une demi-journée de table à éprouver, un seul écran ; moyen = un lot à part, avec un écran nouveau ; gros = plusieurs lots.

## Mon conseil en bref

- **Brancher (5)** : ralliement par Commandement, intimidation en combat, monture non dressée à la guerre, Craintif, gabarits du bestiaire (déjà décidé).
- **Brancher si tu t'en sers (3)** : Scission des Horreurs roses, effets à la mort, déplacement gratuit du talent Fuite !.
- **Retirer (8)** : doublons ou calculs qui n'apportent rien de plus que l'écran actuel.

## À brancher

| Règle | Ce qu'elle apporte à la table | Livre et page | Effort |
|---|---|---|---|
| **Ralliement par Commandement** (`previewLeadershipRallyAllies`) | Un meneur retire des Brisé à ses alliés par une Action gratuite : un Brisé, plus un par DR après le premier, à répartir. Aujourd'hui, tu le fais à la main. | Livre p. 169 | moyen : choix des alliés et répartition |
| **Intimidation en combat** (`previewCombatIntimidation`, `combatIntimidationModifiers`, `groupIntimidationDefenceSl`) | Une Action qui rend la cible apeurée : Peur 1, plus 1 par DR après le premier. Le moteur de la Peur est déjà en place, il ne manque que le bouton. | Livre p. 169 | moyen : Test opposé, puis cas du groupe (−2 DR) |
| **Monture non dressée à la guerre** (`untrainedMountDisadvantage`) | Désavantage à tous les Tests quand on combat sur une monture sans Dressé (Guerre). Aujourd'hui, rien ne le rappelle au moment du jet. | Livre p. 363, Trait Dressé | petit |
| **Craintif** (`previewSkittishReaction`) | Un bouton « bruit violent » ou « magie visible » qui pose un Brisé aux bêtes craintives, sauf si leur dressage les en protège. 60 profils du bestiaire ont ce Trait. | Livre p. 361 et 363 | petit |
| **Gabarits du bestiaire** (`bestiary-templates.js`) | Transformer un profil en Soldat, Élite, Commandant ou Lanceur de sorts en un clic. **Déjà décidé le 22/12 (décision 6)**, rappelé ici pour mémoire. | Livre p. 353-354 | moyen |

## À brancher seulement si tu t'en sers

| Règle | Ce qu'elle apporte à la table | Livre et page | Effort | À savoir |
|---|---|---|---|---|
| **Scission** (`planSplit`) | Une Horreur rose blessée gravement ou tuée laisse place à deux Horreurs bleues, ajoutées d'un clic. | Enemy in Shadows Companion p. 84 | moyen | Un seul profil concerné (Horreur rose, p. 85). Sans ce démon à ta table, retirer. |
| **Effets à la mort** (`planDeathTriggers`) | Quatre créatures font quelque chose en mourant : explosion du Squig colossal, 3d10 zombies du colosse, retour du gardien élémentaire, retour d'Inta-Dapesht. | Empire in Ruins Companion p. 63 et 64 ; Middenheim p. 115 ; Rough Nights & Hard Days p. 65 | moyen | Le rappel écrit s'affiche déjà sur la fiche. Le bouton ne ferait gagner que le jet du Squig. |
| **Fuite ! : Mouvement gratuit après un Désengagement** (`previewV5FleeTalentDisengageMove`) | Affiche la distance du Mouvement supplémentaire offert par le talent. Le reste du talent (pas de Brisé en fuyant) est déjà joué. | Livre p. 120 | petit | Une simple ligne de rappel dans le résultat du Désengagement suffirait. |

## À retirer

| Règle | Pourquoi la retirer | Livre et page | Effort si on la branchait |
|---|---|---|---|
| **Hurlement fantomatique** (`previewGhostlyHowl`) | Doublon : l'attaque naturelle du même nom existe déjà dans le jeu (`creature-combat.js`). En plus, cette copie se trompe : elle pose 1 Assourdi, le livre en demande 3. | Livre p. 358 | sans objet |
| **Ressources de poudre noire** (`previewV5BlackpowderResources`) | Doublon : le jeu compte déjà projectiles et charges au moment du tir. | Aucune page notée dans le code | sans objet |
| **Capacités propres des créatures** (`planCreatureAbility`) | Ne calcule rien : redit le rappel déjà affiché sur la fiche. | Sans objet | sans objet |
| **Catalogue des sources de psychologie** (`previewPsychologySource`) | Une longue liste de sorts et capacités qui causent Peur, Terreur ou Brisé, tirée de nombreux livres. Les sorts et miracles passent déjà par leurs propres écrans ; la brancher ferait double emploi. | Nombreux livres, sources notées dans la liste | gros |
| **Animosité neutralisée par la Peur** (`isAnimosityOverridden`) | Le livre dit que la Peur ou la Terreur l'emporte sur l'Animosité. C'est toi qui cliques sur le bouton d'Animosité : tu sais s'il a lieu d'être. Une phrase de rappel près du bouton suffit. | Livre p. 183 | petit |
| **Taille du cavalier face à la Peur** (`effectiveSizeAgainstFear`) | Un Cavalier émérite compte la taille de sa monture face à la Peur de taille. Règle d'un supplément V4 : la version V5 du talent ne la reprend pas (livre p. 125). | Up in Arms p. 141 | petit |
| **Partage des sens du familier** (`senseSharingRange`) | Donne une distance en miles (la plus faible des deux Volontés). Ne sert qu'à l'exploration, et se lit d'un coup d'œil. | Archives of the Empire 3, p. 82 | petit |
| **Classement d'une exposition à la Corruption** (`classifyCorruptionExposure`) | Déduit « exposition » ou « prolongée » d'une durée. À l'écran, tu choisis déjà directement entre les deux. | Livre p. 187 | petit |

Un dernier morceau, `supplementLayer` (`supplement-loader.js`), n'est pas une règle : c'est un outil préparé pour poser les sorts et prières d'un livre ajouté. Rien ne l'utilise. À garder si d'autres suppléments arrivent bientôt, sinon à retirer avec le reste.

## Ce que je n'ai pas vérifié

- Squig colossal, colosse et gardien élémentaire : pages reprises de l'inventaire du bestiaire. Les textes existent bien dans ces livres, les numéros n'ont pas été recontrôlés.
- L'effort est une estimation à la lecture du code.

## Ordre proposé si tu dis oui

1. Retirer les huit (un seul lot, sans effet visible).
2. Monture non dressée et Craintif (petits).
3. Commandement et Intimidation ensemble : même écran de Test, même moteur d'États.
4. Gabarits du bestiaire.
