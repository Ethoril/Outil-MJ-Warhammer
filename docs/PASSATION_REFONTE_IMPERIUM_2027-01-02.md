# Passation : refonte de l'écran d'Imperium Maledictum (02/01/2027)

Branche locale `claude/project-thread-cymj99`, dans `E:\Outil MJ Warhammer` (dossier principal), partie de `main` 4.23.1 (`b50cf6cc`). Non poussée. Rien ne part sur `main` sans l'accord de David.

## Accord
Carte du 31/12 : « Imperium d'abord », puis L'Ombre dans un autre fil. Publication : accord à redemander à la fin.

## Fait
- Spec, critères CA1 à CA9, sept lots : `docs/specs/refonte-imperium/spec.md` ; relevé : `releve-fonctions.md` à côté (commit `4bc18296`, écrits par le compte Team, Opus, en 6 minutes). Claude a relu la spec ; le relevé n'a pas été contre-vérifié.
- Constat de Team, non remesuré : Jouer 3 619 px à 1440 × 800, Préparer 2 028 px.
- La zone de dés et le journal ne sont **pas** dans le socle commun : c'est le lot 1. Aucun code n'est encore écrit.

## Choix retenus par défaut
- Campagne (3 937 px) reste hors du chantier. À demander à David, sans bloquer.
- Le bloc Corruption (4 743 px ouvert) défile dans sa case, sans découpage.
- Imperium garde ses propres dés et son journal ; les modules communs serviront à Cthulhu et à L'Ombre.

## Reste à faire
1. Avant le lot 1 : `git fetch origin main` et fusionner `origin/main` dans la branche. Un autre fil était en train d'y publier la branche des tests réparés (`claude/project-thread-k37rw2`).
2. Lots 1 à 7 de la spec, un à la fois, puis relecture indépendante (l'autre délégué que celui qui a codé).

## À savoir
- `docs/CADRAGE-ZONES-IMPERIUM-2026-12-29.md` n'est pas suivi par git : un autre chantier, ne pas le committer ni le supprimer.
- Le script de mesure `tmp/mesure-imperium.mjs` n'est pas versionné ; il sert de base au test du lot 3.
- Team répond (compte vérifié dans le journal). Antigravity liste ses modèles, mais n'a pas été essayé.
- Un fil neuf commence déjà vers 24 % de contexte : lire les rapports des délégués, pas les diffs.

## Reprise
Écrire le brief dans `tmp/reprise-team/<lot>/prompt.md` (modèle : `tmp/reprise-team/im-spec/prompt.md`), puis :
```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File "E:\Outil MJ Warhammer\tmp\reprise-team\lancer-cache.ps1" -Slug im-lot1 -Workdir "E:\Outil MJ Warhammer" -Model sonnet
```
Le rapport arrive dans `tmp/reprise-team/<lot>/run.log`, en UTF-16 (le lire avec `node` ou `Get-Content -Encoding Unicode`, `iconv` n'existe pas ici).
