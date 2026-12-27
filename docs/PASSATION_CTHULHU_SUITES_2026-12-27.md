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
| 4. Explosifs, feu, « Étourd. », 19 armes de plus | codé, contre-vérifié, **défauts à corriger** | `3263fbb6` |

Les lots 1 à 3 ont eu leurs deux tours de contre-vérification : pas de troisième. Les 12 points laissés par le second sont **corrigés** (`d6daa1bd`, code d'Antigravity, moteur relu par Claude, `app.js` non relu en détail). Un ancien test corrigé d'après la p. 404 (cadence 1/4 dans `fusils-recharge.test.mjs`).

Tests au commit `d6daa1bd`, relancés par Claude : `tests/unit/cthulhu` 144 (`.js`) + 202 (`.mjs`), `tests/unit/chapeau` 299, `tests/cthulhu-rencontre.browser.mjs` 5 parcours, tout vert. Un hook lance la suite unitaire complète à chaque push : ne pousse pas pendant qu'un agent écrit dans le dossier.

## Reste à faire, dans l'ordre

1. **Défauts du lot 4** : rapport complet d'Antigravity dans `docs/CONTRE_VERIFICATION_CTHULHU_LOT4_2026-12-27.md` (18 défauts numérotés, regroupés en 11 dans son résumé, puis 11 effets sans test). Scripts de reproduction dans `cthulhu-verif/tmp/verif/l4/`. Aucun n'est corrigé, et Claude n'a pas rejoué les reproductions. Rapport écrit sur `3263fbb6`, avant `d6daa1bd` : le n° 10 (prises non lâchées quand le feu met le teneur hors d'état) y est déjà traité, et le n° 17 l'est en partie (« Éteindre » refusé pendant une attaque en attente).
   À relire dans le livre avant de coder, car ce sont des lectures : n° 5 (panne d'une arme de mêlée, p. 404-405), n° 6 (« (E) » du lance-flammes face à la momie et au mi-go, p. 303 et 339), n° 11 (décompte des rounds d'« Étourd. », défense d'une cible étourdie, p. 404).
2. **Code des cinq réponses de David** (ci-dessous) : les n° 1 et 5 changent le comportement actuel ; les n° 2, 3 et 4 confirment ce qui est codé.
3. Second tour sur le lot 4, par un autre que l'auteur, qui relit aussi `d6daa1bd` (surtout `app.js`).
4. **Lot 5** magie, puis contre-vérification ; **lot 6** tirs multiples et automatique, puis contre-vérification : un fil neuf par lot. Méthode commune des contre-vérifications : `tmp/cth/verif-commun.md`.
5. Suite complète une seule fois à la fin, puis le dire au coordinateur avec la liste des choix ci-dessous.

## Réponses de David aux cinq choix (27/12, 12:29 à 12:30 UTC)

| Choix | Réponse | Carte | Enregistrement |
|---|---|---|---|
| 1. Cinq armes à ligne décalée, p. 405 | Oui, lignes recalées, et l'outil signale la correction. **À coder** (elles sont hors catalogue) | `cmsg_0138SupwiELtLRfb2NgnUzFNS8DvrF5QpmsnyKYi7mre5f` | `cmsg_0138SupwiELtLRfb2NgnUzFNDYQ45gBLc2o5T59yHJzYwB` |
| 2. Fusils de chasse, trois tranches | Ordinaire, majeure, extrême, modifiable à chaque tir (déjà le cas) | `cmsg_0138SupwiELtLRfb2NgnUzFNMwvyJY17CzdvxgpyPZq9d7` | `cmsg_0138SupwiELtLRfb2NgnUzFNQZE7CojMR1nKqCgCmMoT5y` |
| 3. Explosifs, réussite extrême au lancer | Dégâts extrêmes pour toutes les victimes, case à décocher (déjà le cas, sauf sur un 01 : défaut n° 15) | `cmsg_0138SupwiELtLRfb2NgnUzFN7gCDQiaa3a4MGftjUKR2ex` | `cmsg_0138SupwiELtLRfb2NgnUzFNDp9Vp9TXb1ZAGUSUrUmaZu` |
| 4. Feu et armure | L'armure réduit les dégâts à chaque round (déjà le cas, sans test : effet n° 3 du rapport) | `cmsg_0138SupwiELtLRfb2NgnUzFN2P8gkbyx2wUi4stxVyWcUw` | `cmsg_0138SupwiELtLRfb2NgnUzFNQuLkpMLgMG2RDranRzpjLi` |
| 5. Créature sans Chance | Elle s'enflamme toujours, d'office et sans question. **À changer** : aujourd'hui l'outil exige le choix du MJ (`#res-feu` dans `app.js:740`, `feuMJ` dans `rencontre.js:1386-1398` et `1449`) | `cmsg_0138SupwiELtLRfb2NgnUzFNTb6W9gmLL5Ptso92Pi8x2M` | `cmsg_0138SupwiELtLRfb2NgnUzFNFqdQenFrv5unw9Q6HzADMP` |

Avec la réponse 5, la partie `feuMJ` du défaut n° 12 tombe d'elle-même.

## Briefs

Les briefs complets sont dans `E:/Outil MJ Warhammer/tmp/reprise-team/<nom>/prompt.md` et recopiés dans `tmp/cth/brief-lotN.md` des deux dossiers. À ajouter au lancement : messages de commit terminés par « Co-Authored-By: Claude Code », sans nom de modèle (un agent l'a remplacé une fois : à vérifier avant de pousser).

## Lancer un lot

Délégués (David, 27/12 à 10:52 UTC) : la clé API Gemini n'est plus utilisée, par personne ; « Gemini » veut dire Antigravity, par son abonnement. Passation à 30 % de contexte, un fil neuf par lot.

Antigravity, qui a fait les deux derniers lots en 20 à 25 minutes chacun : outil `agy_task`, `mode: auto`, modèle `gemini-4-neon-xhigh`, `timeout_seconds: 7200`, dossier du worktree. Lui dire de ne rien committer ; il ne peut pas lancer le navigateur dans `cthulhu-suites` (Edge refusé) : lancer soi-même le parcours, puis committer.

Compte Team dès 15 h, heure de Paris (limite atteinte le 27/12 à 10 h 40) ; s'il est à sa limite, sous-agents Sonnet ou Opus locaux avec le même brief, et le dire à David.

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
- Cinq armes laissées de côté car leur ligne est décalée dans le livre, p. 405 (poing américain, shuriken, spray lacrymogène, torche, tronçonneuse) : lecture logique dans `tmp/cth/regles-cthulhu.md`, **confirmé par David** (réponses ci-dessus).
- Autres armes laissées de côté, raison dans `TABLE_XVII_LAISSEES` (`cthulhu/armes-table-xvii.js`) : armes de lancer, « Étourd. », garrot, automatiques seulement, explosifs et armes lourdes. Les lots 4 et 6 doivent en reprendre une partie par `tools/cthulhu-table-xvii.mjs`, qui lit `tmp/cth/armes.json`.
- Lot 2 : une arme de David qui porte le même nom qu'une arme du tableau n'est jamais complétée. « Une balle et tir » refusé si le chargeur est plein ou la cadence fractionnaire. Un test libre ne coupe pas la visée (alerte au journal).
- Lot 3 : au-delà de deux dés malus, le plafond reste deux et le journal laisse le surplus au Gardien (le livre n'écrit le cran de difficulté que pour le tir automatique, p. 101 et 106). Deux prises sur la même cible : un dé malus chacune.
- Lot 4 : réussite extrême sur une zone, dégâts extrêmes pour tous par défaut (case à décocher) ; feu réduit par l'armure ; cible sans Chance : s'enflamme toujours (réponse 5, à coder). Le livre est muet sur ces trois points, **confirmé par David** (réponses ci-dessus).
- Restent hors catalogue après le lot 4 : les cinq armes de la p. 405, trois armes de jet (boomerang, javeline, pierre), le garrot, et six automatiques attendues au lot 6 (Browning M1917A1, Lewis, Gatling, Minigun, Vickers, FN Minimi).
