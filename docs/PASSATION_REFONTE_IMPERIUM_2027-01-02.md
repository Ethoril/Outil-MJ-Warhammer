# Passation : refonte de l'écran d'Imperium Maledictum (02/01/2027, après le lot 6)

Branche locale `claude/project-thread-cymj99`, dans `E:\Outil MJ Warhammer` (dossier principal). Non poussée. `origin/main` (`1a33badd`, tests réparés) y est fusionné.

## Accords de David
- « Imperium d'abord », puis L'Ombre dans un autre fil.
- Écran Campagne ajouté au chantier ; il sort avec Jouer et Préparer.
- Publication sur `main` : accord à redemander à la fin. Rien n'est poussé d'ici là.

## Fait
- **Lot 1** (`4607f011`, `6d54ad5e`) : `zone-des.js` et `journal.js` passés de `cthulhu/` à `js/ui/`, texte inchangé hors import et commentaire ; garde-fou CA9 dans `modules-communs.test.mjs`, vu rouge sur quatre mutations. 514 tests unitaires ciblés et `cthulhu-ecran.browser.mjs` verts. Suite complète non lancée (prévue au lot 9). Tests écrits par Team, déplacement par Claude, relecture par Antigravity : conforme.
- **Spec et relevé** (`917c2f71`, puis retouches de Claude) : Campagne ajoutée (§ 3 bis, CA10 à CA12, lots 7 et 8 ; recette au lot 9), relevé passé de 77 à 129 lignes. Écrits par Team (Opus), contrôlés par Antigravity en deux tours : **fiable**, aucune fonction perdue. Ne pas relancer de contrôle du relevé.
- **Lot 2** (`de6d202a`) : `imperium/app.js` passe de 2 149 à 1 408 lignes ; neufs : `ui-preparer.js` (`creerPreparer`, 443 lignes) et `ui-jouer.js` (`creerJouer`, 362 lignes). Texte identique, contrôlé ligne à ligne par script, hors `seance.etat` devenu `lireEtat()`. Codé par Team (Sonnet), relu par Antigravity : conforme ; contrôle final de Claude : 1 724 tests unitaires (`imperium/` et `chapeau/`), 55 d'`audit-2112/`, 11 parcours `tests/imperium-*.browser.mjs` verts ; `imperium-preparer-et-campagne` vert chez Team. Deux mutations vues rouges (fichier absent de `sw.js`, `rendreAction` vidé). Restent à lancer au lot 9 : suite complète et `recette-imperium-v2`.
- **Lot 3** (`57db22f3`, `a0963958`) : `tests/imperium-ecran.browser.mjs` (mesure CA1, vu rouge à 3 619 px), `imperium/ecran-jouer.js` (`portraitsDe`, `participantsVises`), en-tête de 52 px, menu « ⋯ », grille à cinq zones, frise. La page de Jouer ne défile plus. Codé par Team (Sonnet), relu par Antigravity (quatre défauts), un cinquième trouvé par Claude (« Engager » coupé) ; les cinq corrigés par Claude, tests d'abord rouges sauf l'oubli du portrait consulté, sans test. Verts : 1 786 tests unitaires (`imperium/`, `chapeau/`, `audit-2112/`), les 13 `tests/imperium-*.browser.mjs`, `cthulhu-ecran`. CA6 vérifié contre `origin/main` : vide (le `main` local est en retard, ne pas s'en servir).
- **Lot 4** (`6be9ce48`, `1aa0be42`) : une seule fiche montrée (la ligne du tableau, en colonne), cartouches par zone, cible reportée dans les listes, barre d'actions à un bloc montré, fiche de la cible à droite. Codé par Team (Sonnet), relu par Antigravity (sept remarques ; second tour : conforme) ; six corrigées par Claude avec tests, la septième renvoyée au lot 5. Le cartouche marqué et la fiche de la cible disent toujours ce que vise la liste du bloc montré (`CIBLE_DU_BLOC`, `app.js`) : un allié cliqué pendant la mêlée devient la cible des soins, pas celle affichée en mêlée. Mutations vues rouges : trois chez Team, cinq chez Claude. Verts : 1 740 tests unitaires (`imperium/`, `chapeau/`), 59 d'`audit-2112/`, les `tests/imperium-*.browser.mjs`, `cthulhu-ecran`. CA6 vide.

- **Lot 5** (`b73c7e42`, `ff262161`) : « À décider » en tête de la droite (`#decision` et `#des-tour`, comptés, marqués sur la frise), un bloc par domaine, blocs Zones, Rencontre et Journal, treize cartes, marque sur la carte d'un domaine proposé, `CIBLE_DU_BLOC` étendu à la Corruption. Pendant une décision, recliquer la carte du bloc ouvert le referme. Plus aucune zone ne défile à 1440 × 800 ; seuls Psychique et Corruption défilent dans leur case (Montures, Véhicules et Journal y sont autorisés). Codé par Team (Sonnet, 27 minutes), relu par Antigravity (quatre remarques ; second tour : conforme), corrigées par Claude : `imperium-extension` cassé (Team l'avait annoncé vert), journal à 0 px de haut sous 1 100 px, marque périmée après un choix dans `#soins-cible`, bloc rouvert quand la même attente revient. Mutations vues rouges : quatre annoncées par Team, deux chez Claude, plus le rouge initial des soins. Verts, relancés par Claude : unitaires `imperium/`, `chapeau/` et `audit-2112/`, les 13 `tests/imperium-*.browser.mjs`, `cthulhu-ecran`. CA6 vide.

- **Lot 6** (`a518610e`, `7131da5e`) : Préparer ne défile plus à 1440 × 800. Module neuf `imperium/ecran-preparer.js` ; réserve et armes filtrées, « La rencontre » avec ses choisis (× pour retirer), formulaires à la place de leur liste (Réserve ou Armes), options de règles repliées avec le nombre d'actives, brouillon, défilement et focus gardés. Parcours neuf `tests/imperium-preparer-ecran.browser.mjs` (CA7, CA8, 1 000 et 390 px). Codé par Team (Sonnet, 16 minutes), relu par Antigravity (trois remarques, un seul tour). Corrigé par Claude : la liste d'armes tombait à 89 px quand « La rencontre » était garnie (elle garde 217 px au pire cas mesuré : rencontre en cours, douze profils, six zones, options dépliées), et le test, qui ne mesurait que l'écran vide, couvre maintenant ce cas, le repli et les zones renommées ou supprimées. Troisième remarque, partie « focus après suppression d'une fiche en cours d'édition » : non retenue, la liste est cachée pendant l'édition, le geste n'existe plus. Ces corrections n'ont pas eu de second tour de relecture. Mutations vues rouges : quatre annoncées par Team, quatre chez Claude. Verts, relancés par Claude : unitaires `imperium/`, `chapeau/` et `audit-2112/`, les 14 `tests/imperium-*.browser.mjs`, `cthulhu-ecran`. CA6 vide.

## Choix retenus par défaut (David peut les changer, rien de bloquant)
- Campagne en dix cartes : Réquisition avec Débriefing, Archives avec Tarifs.
- Défilent dans leur case : Corruption, Patron, Tarifs ouverts, Influence au-delà de deux personnages.
- « Terminer » avec de la Charge Warp : le bouton dit « Confirmer la fin », le détail de ce qui s'efface est dans le message (la barre n'a pas la place).
- Commandes de tour visibles sur les quatre onglets dès qu'une rencontre existe, comme chez Cthulhu.
- Réserve filtrée par Tous, PJ, PNJ ; le rôle (troupe, élite, chef) se cherche au texte, car le socle ne compare qu'un genre par ligne.
- Un profil ou une arme ne se supprime plus pendant qu'on modifie une fiche de la même liste : il faut d'abord enregistrer ou annuler.
- Imperium garde ses propres dés et son journal ; les modules communs servent à Cthulhu et serviront à L'Ombre.

## Reste à faire
Lots 7 à 9 de `docs/specs/refonte-imperium/spec.md`, un par fil. **Prochain : lot 7**, découpage pour Campagne : commit séparé, texte inchangé, aucune nouveauté (`imperium/ui-campagne-panneau.js` neuf ; ce qui reste dans `app.js` est dit dans la spec). C'est un déplacement mécanique, à contrôler ligne à ligne par script comme au lot 2.
À reprendre au lot 9 : le message « Faites d'abord le choix en attente ci-dessus. », affiché dans la fiche pendant une décision, dit encore « ci-dessus » alors que la décision est à droite (vérifier d'où vient le texte avant de le changer : CA6).
Après chaque lot, relecture par l'autre délégué que celui qui a codé.

## À savoir
- `docs/CADRAGE-ZONES-IMPERIUM-2026-12-29.md` n'est pas suivi par git : autre chantier, ne pas le committer ni le supprimer.
- **Team** : `git mv`, `sed -i` et les commandes composées avec `cd &&` lui sont refusés ; il s'arrête alors au milieu du lot. Lui demander de créer les fichiers avec ses outils d'édition, ou faire soi-même le déplacement. `git add` et `git commit` passent.
- **Antigravity** : en lecture seule (`agy_ask`, `agy_review`), le terminal lui est refusé et la réponse peut revenir vide ; écrire dans le brief « outils de lecture et de recherche seulement » et lui donner le diff dans un fichier. Modèle employé : `gemini-4-neon-high`. Ses numéros de ligne sont parfois décalés de quelques lignes.
- Hors critères : à 1280 × 720, la frise défile et le centre déborde (signalé par Team ; les critères ne visent que 1440 × 800).
- Team a mis 36 minutes au lot 4, 27 au lot 5, 16 au lot 6 ; Antigravity 5 à 15 minutes par tour.
- `rendreJouer` (assemblage du panneau) et `optionsCompetences` sont restés dans `app.js` ; les libellés partagés (`LIBELLE_KIND`, `LIBELLE_CAMP`, `LIBELLE_ROLE`, `ecrireTraits`…) sont exportés par `ui-preparer.js`.
- `recette-imperium-v2` n'a pas été relancée depuis le lot 3 (le lot 4 cache en plus blocs et fiches : passer par `au()`) : elle atteint déjà « ⋯ » par `details.fichiers > summary`, mais le menu des jeux d'Imperium et les commandes déplacées y restent à vérifier (lot 9).
- Commande de capture : `CAPTURES=tmp/cap-lot7 timeout 120 node tests/imperium-ecran.browser.mjs` (Git Bash).
- `tmp/lib-portee.cjs` (non versionné) trouve les identifiants non définis dans un module ; les parcours navigateur d'Imperium peuvent tourner en parallèle.
- Contrôle complet d'un lot en une minute, quatre tests à la fois : `bash tmp/controle-lot6.sh` (non versionné) ; journaux dans `tmp/controle-lot6/`. Ne pas croire le « tout vert » de Team sans le relancer.
- Scripts de mesure non versionnés : `tmp/mesure-imperium.mjs` (base du lot 3) et `tmp/mesure-campagne.mjs` (base du lot 8).

## Reprise
Écrire le brief dans `tmp/reprise-team/<lot>/prompt.md` (modèle : `tmp/reprise-team/im-lot6/prompt.md`, relecture : `relecture.md` à côté), puis :
```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File "E:\Outil MJ Warhammer\tmp\reprise-team\lancer-cache.ps1" -Slug im-lot7 -Workdir "E:\Outil MJ Warhammer" -Model sonnet
```
Le rapport arrive dans `tmp/reprise-team/<lot>/run.log`, en UTF-16 (le lire avec `node`), quand le processus dont le numéro est affiché se termine.
