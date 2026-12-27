# Passation : suites de Cthulhu (27/12/2026)

But : jouer dans l'outil les règles relevées dans `docs/RELEVE_LIVRES_CTHULHU_OMBRE_2026-12-27.md`. David a tranché (27/12, 09:18 UTC) : **tout est publié d'un bloc** quand Cthulhu, L'Ombre et Imperium seront finis. On enchaîne les lots sur la branche, on la pousse à chaque point stable, on ne touche pas à `main`, à la version, ni aux notes de version. Prévenir le coordinateur quand tout est fini ou si une règle revient à David.

- Branche : `claude/project-thread-36jgik`, poussée. Base : `main` 4.21.0 (`dccdfab0`) + le relevé.
- Dossier : `E:\Outil MJ Warhammer\.claude\worktrees\cthulhu-suites` (`npm ci` fait). Contre-vérification : `…\worktrees\cthulhu-verif`, détaché ; y poser le bon commit avec `git checkout --detach <commit>` avant chaque usage.
- Non versionné, dans les deux dossiers : `tmp/livre/gardien.txt` et `tmp/livre/pdf/gardien.pdf` (page imprimée = page PDF − 2), `tmp/cth/` (relevé détaillé, armes, sorts, briefs `brief-lotN.md`, `attendre.sh`, `lire.mjs`).

## Fait

| Lot | État | Commits |
|---|---|---|
| 1. Surprise, natures des coups, polype, mi-go, momie, loup-garou, arme à foudre | codé, contre-vérifié, corrigé | `75c852db`, `16619af1`, `dba34280` |
| 2. Tir complet, pannes, fusils de chasse, recharge, 62 armes de la Table XVII (toutes conformes au livre) | codé, contre-vérifié, corrigé | `ff59d9da` à `04199830`, `bde91687` à `8aae5e5f` |
| 3. Plonger à couvert, manœuvres ; « Lancer » tire les dés bonus et malus | codé, contre-vérifié, corrigé | `534f854a`, `a1ebfb89`, `94dd0e99` |
| 4. Explosifs, feu, « Étourd. », 19 armes de plus | codé, **pas contre-vérifié** | `3263fbb6` |

Les lots 1 à 3 ont eu leurs deux tours de contre-vérification : pas de troisième. Le second a laissé 12 points, dont trois à corriger avant publication (ramasser pendant une attaque en attente, plongeon réussi par la Chance, cadence 1/N) : ils ne sont **pas corrigés**.

Tests au commit `3263fbb6`, d'après l'agent du lot : `tests/unit/cthulhu` 144 (`.js`) + 185 (`.mjs`), `tests/unit/chapeau` 299, `tests/cthulhu-rencontre.browser.mjs` 5 parcours. Un hook lance la suite unitaire complète à chaque push : ne pousse pas pendant qu'un agent écrit dans le dossier.

## Reste à faire, dans l'ordre

1. **12 corrections des lots 1 à 3** : brief `cth-lot3d`. En même temps, dans `cthulhu-verif` (à poser sur `3263fbb6`), **contre-vérification du lot 4** : brief `cth-lot4-verif`.
2. Corrections du lot 4 selon ce rapport, puis second tour (qui relit aussi `cth-lot3d`).
3. **Lot 5** magie, puis contre-vérification ; **lot 6** tirs multiples et automatique, puis contre-vérification. Méthode commune des contre-vérifications : `tmp/cth/verif-commun.md`.
4. Suite complète une seule fois à la fin, puis le dire au coordinateur avec la liste des choix ci-dessous.

Les briefs complets sont dans `E:\Outil MJ Warhammer	mp
eprise-team\<nom>\prompt.md` et recopiés dans `tmp/cth/brief-lotN.md` des deux dossiers. À ajouter au lancement : messages de commit terminés par « Co-Authored-By: Claude Code », sans nom de modèle (un agent l'a remplacé une fois : à vérifier avant de pousser).

## Lancer un lot

Délégués (David, 27/12 à 10:52 UTC) : la clé API Gemini n'est plus utilisée, par personne ; « Gemini » veut dire Antigravity, par son abonnement. Passation à 30 % de contexte, un fil neuf par lot.

Compte Team d'abord dès 15 h, heure de Paris (limite atteinte le 27/12 à 10 h 40) ; s'il est à sa limite, sous-agents Sonnet ou Opus locaux avec le même brief, et le dire à David.

```powershell
powershell.exe -NoProfile -ExecutionPolicy Bypass -File "E:\Outil MJ Warhammer\tmp\reprise-team\lancer-cache.ps1" -Slug cth-lot3d -Workdir "E:\Outil MJ Warhammer\.claude\worktrees\cthulhu-suites" -Model opus
```

Attendre en tâche de fond avec `bash tmp/cth/attendre.sh cth-lot3d`, lire avec `node tmp/cth/lire.mjs cth-lot3d`.

## Choix faits, à montrer à David à la fin

- Surprise : trois choix en mêlée (ne réagit pas ; touche sauf maladresse ; 1 dé bonus). Un jet raté sans maladresse donne des dégâts ordinaires (appuyé par l'exemple p. 284).
- Dégâts minimaux : la limite vaut pour le coup entier, même sur une réussite extrême (livre muet). Feu compté avec la chaleur contre le polype.
- Arme à foudre : −3 dégâts par tranche de 100 m **entamée** ; au-delà de deux dés malus, un cran de difficulté (règle p. 101) ; le tir part avant la fonte.
- Feu sur le loup-garou : sans chiffre au livre, laissé au MJ.
- Fusils de chasse : difficulté des trois tranches absente du livre, par défaut ordinaire / majeure / extrême, modifiable au tir ; tir des deux canons non chiffré, donc non joué.
- Cinq armes laissées de côté car leur ligne est décalée dans le livre, p. 405 (poing américain, shuriken, spray lacrymogène, torche, tronçonneuse) : lecture logique dans `tmp/cth/regles-cthulhu.md`, **à confirmer par David**.
- Autres armes laissées de côté, raison dans `TABLE_XVII_LAISSEES` (`cthulhu/armes-table-xvii.js`) : armes de lancer, « Étourd. », garrot, automatiques seulement, explosifs et armes lourdes. Les lots 4 et 6 doivent en reprendre une partie par `tools/cthulhu-table-xvii.mjs`, qui lit `tmp/cth/armes.json`.
- Lot 2 : une arme de David qui porte le même nom qu'une arme du tableau n'est jamais complétée. « Une balle et tir » refusé si le chargeur est plein ou la cadence fractionnaire. Un test libre ne coupe pas la visée (alerte au journal).
- Lot 3 : au-delà de deux dés malus, le plafond reste deux et le journal laisse le surplus au Gardien (le livre n'écrit le cran de difficulté que pour le tir automatique, p. 101 et 106). Deux prises sur la même cible : un dé malus chacune.
- Lot 4 : réussite extrême sur une zone, dégâts extrêmes pour tous par défaut (case à décocher) ; feu réduit par l'armure ; cible sans Chance, le MJ décide si elle prend feu. Le livre est muet sur ces trois points, **à confirmer par David**.
- Restent hors catalogue après le lot 4 : les cinq armes de la p. 405, trois armes de jet (boomerang, javeline, pierre), le garrot, et six automatiques attendues au lot 6 (Browning M1917A1, Lewis, Gatling, Minigun, Vickers, FN Minimi).
