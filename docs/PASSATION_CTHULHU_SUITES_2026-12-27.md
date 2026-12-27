# Passation : suites de Cthulhu (27/12/2026)

But : jouer dans l'outil les règles relevées dans `docs/RELEVE_LIVRES_CTHULHU_OMBRE_2026-12-27.md`. David a tranché (27/12, 09:18 UTC) : **tout est publié d'un bloc** quand Cthulhu, L'Ombre et Imperium seront finis. On enchaîne les lots sur la branche, on la pousse à chaque point stable, on ne touche pas à `main`, à la version, ni aux notes de version. Prévenir le coordinateur quand tout est fini ou si une règle revient à David.

- Branche : `claude/project-thread-36jgik`, poussée. Base : `main` 4.21.0 (`dccdfab0`) + le relevé.
- Dossier : `E:\Outil MJ Warhammer\.claude\worktrees\cthulhu-suites` (`npm ci` fait). Contre-vérification : `…\worktrees\cthulhu-verif`, détaché ; y poser le bon commit avec `git checkout --detach <commit>` avant chaque usage.
- Non versionné, dans les deux dossiers : `tmp/livre/gardien.txt` et `tmp/livre/pdf/gardien.pdf` (page imprimée = page PDF − 2), `tmp/cth/` (relevé détaillé, armes, sorts, briefs `brief-lotN.md`, `attendre.sh`, `lire.mjs`).

## Fait

| Lot | État | Commits |
|---|---|---|
| 1. Surprise, natures des coups, polype, mi-go, momie, loup-garou, arme à foudre | codé, contre-vérifié : conforme au livre, « à corriger » sur deux boutons et trois tests | `75c852db`, `16619af1` |
| 2. Tir complet (dés libres, viser, taille, vitesse, allié touché), pannes, fusils de chasse, recharge, 62 armes de la Table XVII | codé, **pas encore contre-vérifié** ; le compte Team s'est arrêté avant son rapport, le branchement du catalogue a été fini par Claude | `ff59d9da`, `2b709c32`, `f345ac1d`, `04199830` |

Tests au dernier commit : `tests/unit/cthulhu` 144 (`.js`) + 99 (`.mjs`) verts, `effets-couverture` vert, `tests/cthulhu-rencontre.browser.mjs` 3 parcours sur 3. Suite complète pas lancée.

## Reste à faire, dans l'ordre

1. **Corrections du lot 1** : brief `cth-lot3b`. Chance proposée pour rien quand le coup touche déjà ; libellés de Chance faux à difficulté critique ; trois tests manquants (électricité contre le polype, pas d'empalement sur dégâts minimaux, Impact minimal).
2. **Contre-vérification du lot 2** : brief `cth-lot2-verif` à écrire sur le modèle de `cth-lot1-verif`, commits `ff59d9da` à `04199830`, pages 100-102, 104-106, 404-408. À regarder de près : choix du MJ à la panne, réparation (1D6 rounds), Chance refusée, fusils de chasse, armes du tableau entrées dans une réserve ancienne, armes supprimées par David qui ne reviennent pas.
3. **Lot 3** plonger à couvert et manœuvres, **lot 4** explosifs, feu, « Étourd. », **lot 5** magie, **lot 6** tirs multiples et automatique : briefs prêts, un lot à la fois (mêmes fichiers), chacun suivi d'une contre-vérification par un autre agent.
4. Suite complète une seule fois à la fin (deux autres fils utilisent le PC), puis le dire au coordinateur.

Les briefs complets sont dans `E:\Outil MJ Warhammer\tmp\reprise-team\cth-lot3b`, `cth-lot3`, `cth-lot4`, `cth-lot5`, `cth-lot6` (`prompt.md`), règles communes dans `cth-commun.md`.

## Lancer un lot

Compte Team d'abord (limite atteinte le 27/12 vers 10 h 40, remise à zéro à 15 h, heure de Paris) ; s'il est à sa limite, sous-agents Sonnet ou Opus locaux avec le même brief, et le dire à David.

```powershell
powershell.exe -NoProfile -ExecutionPolicy Bypass -File "E:\Outil MJ Warhammer\tmp\reprise-team\lancer-cache.ps1" -Slug cth-lot3b -Workdir "E:\Outil MJ Warhammer\.claude\worktrees\cthulhu-suites" -Model opus
```

Attendre en tâche de fond avec `bash tmp/cth/attendre.sh cth-lot3b`, lire avec `node tmp/cth/lire.mjs cth-lot3b`.

## Choix faits, à montrer à David à la fin

- Surprise : trois choix en mêlée (ne réagit pas ; touche sauf maladresse ; 1 dé bonus). Un jet raté sans maladresse donne des dégâts ordinaires (appuyé par l'exemple p. 284).
- Dégâts minimaux : la limite vaut pour le coup entier, même sur une réussite extrême (livre muet). Feu compté avec la chaleur contre le polype.
- Arme à foudre : −3 dégâts par tranche de 100 m **entamée** ; au-delà de deux dés malus, un cran de difficulté (règle p. 101) ; le tir part avant la fonte.
- Feu sur le loup-garou : sans chiffre au livre, laissé au MJ.
- Fusils de chasse : difficulté des trois tranches absente du livre, par défaut ordinaire / majeure / extrême, modifiable au tir ; tir des deux canons non chiffré, donc non joué.
- Cinq armes laissées de côté car leur ligne est décalée dans le livre, p. 405 (poing américain, shuriken, spray lacrymogène, torche, tronçonneuse) : lecture logique dans `tmp/cth/regles-cthulhu.md`, **à confirmer par David**.
- Autres armes laissées de côté, raison dans `TABLE_XVII_LAISSEES` (`cthulhu/armes-table-xvii.js`) : armes de lancer, « Étourd. », garrot, automatiques seulement, explosifs et armes lourdes. Les lots 4 et 6 doivent en reprendre une partie par `tools/cthulhu-table-xvii.mjs`, qui lit `tmp/cth/armes.json`.
