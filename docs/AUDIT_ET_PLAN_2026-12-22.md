# Audit des deux dépôts et plan du backlog, 22/12/2026

Audit du code de l'outil MJ (`08c31870`) et de la carte (`bef26de`). Chaque bug compté ici a été reproduit par un test qui échoue avant d'être corrigé. Rien n'est publié ni poussé : tout est sur des branches locales.

## 1. Ce qui est corrigé

### Outil MJ, 24 bugs (branche `claude/project-thread-ucds9x`)

| Où | Ce qui n'allait pas |
|---|---|
| Synchronisation | Ce qu'un poste vidait (rencontre suspendue, dernier profil) restait sur l'autre. |
| Synchronisation | Un clic pendant la réception effaçait sans prévenir le travail de l'autre poste ; un conflit s'ouvre maintenant. |
| Synchronisation | Cinq gestes rapides sur un seul poste pouvaient ouvrir un conflit avec soi-même. |
| Rencontre « test » | Une modification reçue pendant le test s'écrivait sur la scène d'essai, puis se perdait. |
| Rencontre « test » | Charger un fichier annonçait une réussite, puis perdait tout ; c'est maintenant refusé clairement. |
| Fin de combat | Les Péchés, le Destin payé pour un familier et la Corruption d'un incident de magie se perdaient. |
| Magie | La Puissance totale d'un Slann lisait les dizaines du mauvais jet (cas rare). |
| Séquelles | Une maladie pouvait s'enregistrer deux fois ; un refus effaçait les d100 quotidiens déjà saisis. |
| Écran Jouer | Certains champs perdaient le curseur après le premier chiffre. |
| Cthulhu | Un investigateur inconscient le restait à vie. La réserve a maintenant « Corriger l'état ». |
| Cthulhu | La seconde créature cachée ne pouvait plus surgir. |
| Imperium | La possession et les Marques du Chaos d'un PJ disparaissaient à la fin de la rencontre. |
| Imperium | La cible affichée n'était pas toujours la cible touchée ; l'arme souillée ignorait le Porteur choisi. |
| Imperium | Le Destin dépensé ne se rendait jamais. La réserve a maintenant « Corriger le Destin ». |
| Imperium | Zone fausse après « Annuler », d100 de campagne rejoué, contact à Influence 0, plafond de Subtilité oublié, liste des mutations. |
| L'Ombre | Un ancien automate gardait sa Défense de 13. |
| Trois jeux | Un refus ou un changement d'onglet vidait le formulaire en cours. |

« Corriger l'état » et « Corriger le Destin » enregistrent ta décision. Ils n'appliquent aucune règle de réveil ni de récupération : je ne l'ai pas cherchée dans les livres.

### Carte, 6 bugs (branche locale `claude/project-thread-ucds9x`)

- La frise d'initiative disparaissait de la tablette quand elle se reconnectait.
- Un trajet marché révélait le terrain sous des ténèbres totales.
- Un étage retiré puis remis retrouvait son ancien brouillard.
- Dans la bibliothèque, une réponse lente pouvait remplacer la carte choisie ensuite.
- Une coupure d'un instant privait la page des packs, ou d'une image de pion, jusqu'au rechargement.
- Murs et portes d'un étage empilé mal placés en grille hexagonale. Les portes ont maintenant leur test, vu rouge par deux mutations.

### Outillage

L'index des symboles parcourait les 58 copies de travail : une recherche passe de 47 secondes à 1,4 seconde.

## 2. Vérifications

- Carte : porte complète verte (1 132 tests unitaires, 498 tests navigateur, 4 gestes). Le correctif de l'index, ajouté après, n'a passé que son propre test.
- Outil MJ : suite unitaire complète verte (8 927 + 829 tests), puis les 23 parcours navigateur d'avant publication et 12 autres parcours de Cthulhu, d'Imperium et de L'Ombre. Un de ces parcours a trouvé une régression introduite par les corrections (genre « PJ » d'un profil de L'Ombre) ; elle est corrigée. Après cette retouche, seuls les tests de L'Ombre, ceux de l'audit et les parcours ont été relancés.
- Non vérifié : la synchronisation sur deux vrais postes. Les tests simulent le compte distant.

### Contre-vérification du 22/12

Relecture par Mistral Large 4, qui n'avait pas écrit ce code (synchronisation, rencontre « test », fin de combat) ; ses reproductions ont été rejouées puis triées. Deux de ses trois sessions (jeux, carte) se sont arrêtées à leur limite de tours : la fin a été vérifiée à partir de leurs reproductions et par lecture du code. Les lots des trois jeux avaient été écrits en partie par le même modèle.

Cinq défauts confirmés et corrigés, chacun par un test vu rouge avant :

- Cthulhu : enregistrer la fiche d'un investigateur, même sans toucher à la Chance, lui rendait sa Chance de départ. C'était une régression de l'audit.
- Cthulhu : « Corriger l'état » acceptait un investigateur actif à 0 PV (Manuel du Gardien p. 107-108).
- Imperium : « Corriger le Destin » pouvait rendre un point brûlé (p. 220).
- Imperium : dans la noosphère, la personne affichée n'était pas toujours celle qui subissait l'action.
- Fin de combat : une valeur de départ, ou une autre copie, pouvait écraser un compteur connu de la fiche.

La porte de la carte était rouge à cause d'un type manquant dans le test de l'index ; c'est réparé.

Laissés tels quels :

- Synchronisation : une racine distante contenant des données à la révision 0 peut être écrasée sans conflit. Cela suppose une ancienne partie v2 restée à la révision 0, au moment de sa migration.
- L'index des symboles peut voir un import écrit dans un commentaire ou une chaîne, et manquer un import sans nom en milieu de ligne.

Suites complètes après ces corrections : outil 8 927 + 836 tests verts, plus 9 parcours navigateur de Cthulhu et d'Imperium ; carte, porte complète verte (1 133 tests unitaires et 2 sautés, 499 tests navigateur, 4 gestes).

## 3. Plan pour vider le backlog

L'ordre va du plus utile à la table au moins urgent.

| Ordre | Lot | Taille | Condition |
|---|---|---|---|
| 1 | Publier les corrections : la carte, puis l'outil | petite | ton feu vert |
| 2 | Nettoyage sans risque : code et CSS morts, tests en double, documents périmés, README qui oublie trois jeux | petite | ton accord |
| 3 | Supprimer les copies de code testées à la place du vrai code (liaison carte, puis règles une par une) | moyenne | aucune |
| 4 | Carte : une seule version de la gestion des étages empilés, aujourd'hui écrite deux fois (34 commits ont touché les deux fichiers) | moyenne | après le lot 1 |
| 5 | Carte : porte complète sur GitHub plutôt que sur ton PC | petite | ta décision |
| 6 | Auras déclarées par le MJ (G-7, lot 3) : carte d'abord, outil ensuite | moyenne | cadré |
| 7 | Socle commun d'interface pour Cthulhu, Imperium et L'Ombre | moyenne | avant toute nouveauté dans ces jeux |
| 8 | Synchronisation entre postes de ces trois jeux | grosse | après le lot 7, à cadrer |
| 9 | Zones jamais auditées : cœur de la résolution, effets divins, véhicules d'Imperium | moyenne | quand le compte Team a du quota |

**À ne pas lancer** : découper `store.js`, `workspace-view.js` et `main.js` pour eux-mêmes. Le risque dépasse le gain ; on sort un morceau quand un lot y touche déjà.

**À retirer du backlog, déjà fait** : infobulles « Blessure purulente » et « Pourriture du sang », « Assommer » et les armes enflammées, contrat §8.2, démarrage sans stockage des trois jeux.

**À éprouver à la table, par toi** : frise sur la tablette, dessins et ténèbres (recette `recettes/RECETTE_G7_G8_2026-12-08.md` de la carte), échelle des cartes Rogue Trader, catalogue en ligne, étages empilés, portes.

## 4. Décisions

1. **Publier** les corrections, carte puis outil. *Conseillé.*
2. **Nettoyer** : lot 2, plus la suppression des 55 copies de travail déjà fusionnées (4,2 Go en tout, disques à 90 %) et de la branche distante `claude/project-thread-5yf503` de la carte. *Conseillé.*
3. **Porte de la carte sur GitHub** : une demande de fusion fait tourner la porte en 7 min 25 s, contre plus de 14 minutes sur un PC chargé. *Conseillé.* Il faut amender `CONVENTIONS.md`.
4. **Frise et ténèbres** : la frise montre aux joueurs le nom d'un PNJ caché par des ténèbres totales quand le PJ qui les porte y voit. Garder (il « voit normalement », choix du 07/12) ou masquer. *Je conseille de garder.*
5. **Armes de l'Inquisition** (Imperium) : leurs effets sont codés et testés, mais jamais appliqués. Brancher ou retirer. *Je conseille de brancher, après le lot 7.*
6. **Gabarits du bestiaire** (Warhammer) : l'écran dit de les appliquer à un profil, mais aucun bouton ne le fait. Brancher ou retirer. *Je conseille de brancher.*
7. **Cartes Czepeku qui s'annoncent noires** (D-13) : garder les deux clics sur « Jour » au premier chargement, ou choisir l'ambiance à la préparation de la carte. *Je conseille de garder.*

## 5. Travaux locaux trouvés, laissés intacts

- Outil : `C:/Users/arnot/.codex/worktrees/mj-vague1-20261213` a 108 fichiers modifiés. C'est probablement la source de la 4.8.0, à confirmer.
- Outil : `claude/project-thread-bkf4px` et `claude/project-thread-pip4im` portent trois documents absents de `main`.
- Carte : `sauvegarde/variantes-avant-rebase` (2 commits) et les copies Antigravity `czepeku_browser_login` et `fix_git_mess`, chacune avec un cadrage non enregistré.
- Carte : deux PDF et un texte du 26/11 dans `docs/`, cités par le journal des questions mais absents de git.

## 6. Qui a fait quoi

- **Compte Team, Opus 5.6** : les cinq audits et cinq corrections de la carte. Sa limite de dépense a coupé la suite vers 0 h 05.
- **Mistral Large 4** : 15 constats de l'outil (interfaces des jeux, séquelles, Puissance totale), en deux lots.
- **Moi** : tests d'acceptation, relecture et retouche des lots Mistral, synchronisation et fin de combat, corrections à la main de Cthulhu et d'Imperium, fin de la carte, index, ce plan. Relues ensuite par Mistral Large 4 (partie 2).

Rapports détaillés, non versionnés : `tmp/audit-2112/` (O1, O2, O3 et `carte/`).

## 7. Reprise par un nouveau fil

- Outil : branche locale `claude/project-thread-ucds9x`, partie de `08c31870`. Carte : branche locale du même nom, 9 commits depuis `bef26de`. Aucune des deux n'est poussée.
- À faire sur le feu vert de David : fusionner et pousser la carte (`PW_PORT=4180 pnpm run verify`), puis l'outil (version par `node tools/bump-version.mjs`, notes à la main, suite complète), et annoncer le déploiement.
- Ensuite, les lots de la partie 3 selon ses réponses de la partie 4.
- Le compte Team redevient utilisable à 4 h 30 le 22/12. Mistral Large 4 est autorisé jusqu'au 23/12.
- Commencer par `git log --oneline 08c31870..claude/project-thread-ucds9x`.
