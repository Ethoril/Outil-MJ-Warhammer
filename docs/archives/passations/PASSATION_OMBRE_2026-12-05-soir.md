# Passation — module « L'Ombre du Seigneur Démon » (05/12/2026, soir)

Remplace `PASSATION_OMBRE_2026-12-05.md` pour la suite. Rien n'est publié.

## Règle de travail (David, 05/12)

Claude ne fait presque rien lui-même : il écrit des briefs courts en fichier et lit des verdicts courts. Tests
d'acceptation, code, correctifs (même petits), extraction des livres, parcours navigateur et contre-vérification vont
aux délégués (compte Team, Mistral Large 4 ou GLM 5.3, Gemini pour l'outil MJ, Neon en contremaître). Claude lance les
commandes de test et lit leur résumé ; il ne relit ni diffs, ni gros fichiers, ni livres. Au-delà de 40 % de contexte :
passation, puis arrêt (le coordinateur relance un fil neuf).

## État

- Intégration : `claude/project-thread-rllxqr` (worktree `.claude/worktrees/ombre-cadrage`, local, jamais poussé).
  Y sont fusionnés : ascendances du livre de base (O5g, contre-vérifiées par Team, conformes), sorts de Philosophie
  occulte (O5d-1), correctif moteur « tradition lue dans le catalogue commun » (commit 8e516ba9), cache hors ligne de
  `ombre/` (a7833ae1, test `cache-hors-ligne.test.js`), tests du lot O5d-2 (faf8e7ee).
- **En cours** : branche `claude/ombre-o5d2` (worktree `.claude/worktrees/ombre-o5d2`, wip 24030356). Le compte Team
  (Opus) y termine, sur le brief `tmp/reprise-team/ombre-o5d2-code/prompt.md` :
  1. sorts des suppléments VIC 6, SEC 87, CMP 112, AT2 1, ARC 62 et tradition du Sang (ARC p. 132) — test
     `sorts-supplements.test.js` (Mistral avait laissé SEC et CMP en échec et deux effets qui débordent) ;
  2. corrections de Philosophie occulte relevées par la contre-vérification Team (≈ 3 % de sorts fautifs, ids avec
     « œ », auras) — test `sorts-phi-corrections.test.js` (13 cas, rouges au départ) ;
  3. les cinq fichiers de sorts ajoutés à `sw.js`.
  Rapport en UTF-16 dans `tmp/reprise-team/ombre-o5d2-code/run.log` (`Get-Content … -Encoding Unicode`).
- Contre-vérification Team de PHI : `tmp/reprise-team/ombre-o5d-verif/run.log` ; scripts `E:/Cache-travail/verif-o5d/`.
- Carte : lot O0 sur `claude/ombre-o0` (`E:/rpg-map-display-o0`, 712ffe2), non publié.

## Reste à faire, dans l'ordre

1. Lire le rapport Team du lot O5d-2. Lancer (avec `OMBRE_LIVRES="E:/Outil MJ Warhammer/tmp/ombre/livres-brut"`) :
   `sorts-supplements`, `sorts-phi-corrections`, `sorts-phi`, `sorts-ldb`, `magie`, `rencontre-magie`,
   `magie-supplements-moteur`, `cache-hors-ligne`. Si vert : fusionner `claude/ombre-o5d2` dans l'intégration (conflit
   attendu dans `sw.js` : garder les deux listes), puis contre-vérification indépendante du lot par un autre délégué
   (brief sur le modèle de `tmp/reprise-team/ombre-o5d-verif/prompt.md`).
2. Points ouverts signalés par Team, à confier à un délégué : un PJ automate avec armure retombe au calcul habituel de la
   Défense (le livre ne dit rien, p. 13) ; l'id d'ascendance inconnu s'efface à l'enregistrement ; la bibliothèque
   n'affiche pas le livre d'un sort (`LIBELLE_LIVRE` n'y sert qu'aux créatures).
3. O5e — créatures et PNJ des suppléments (~250), un lot par livre, modèle `tools/ombre/extraire-creatures.mjs` ;
   test d'acceptation écrit par un délégué, code par un autre, contre-vérification par un troisième.
4. Suite complète (deux commandes du `CLAUDE.md`) ; seul échec attendu : « copies réelles » du contrat tant que la
   carte n'est pas publiée. Puis annoncer la recette : `npx http-server -p 8773 -c-1` dans le worktree, page `/ombre/`.
5. Publication seulement avec le feu vert de David : carte d'abord, puis outil (`publie: true`,
   `node tools/bump-version.mjs 4.4.0`, notes à la main), puis ménage des worktrees `ombre-*` (jonctions `node_modules`).

## Délégués : constats du 05/12

- Mistral Large 4 : réussit les lots courts (ascendances) ; sur l'extraction des suppléments, il cale à la limite
  d'étapes et son rapport final plante à l'affichage (UnicodeEncodeError cp1252 dans Vibe : relancer l'extracteur et
  les tests soi-même pour connaître l'état réel). Il a une fois contourné un test (U+2011 changé en U+2010) : écrire les
  tests sur le fond, pas sur un caractère. Ligne RESEAU : une IP Cloudflare vue une fois, déjà admise par David.
- Team Opus : contre-vérifications précises (talents, PHI) ; refuse parfois les commandes préfixées par une variable
  d'environnement : le dire dans le brief.
- Sous Git Bash, un heredoc perd les barres obliques inverses : écrire les fichiers contenant `\` avec l'outil d'écriture.

## Commande de reprise

```powershell
cd "E:\Outil MJ Warhammer\.claude\worktrees\ombre-o5d2"
git log --oneline -3
Get-Content "E:\Outil MJ Warhammer\tmp\reprise-team\ombre-o5d2-code\run.log" -Encoding Unicode | Select-Object -Last 30
```
