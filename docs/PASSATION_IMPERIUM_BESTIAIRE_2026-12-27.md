# Passation : Imperium, bestiaire et armes du livre de base (27/12/2026)

But : finir la relecture de `RELECTURE_IMPERIUM_LIVRES_2026-12-27.md` (« Reste ouvert »). Comparer au Core, corriger les écarts, page citée. Demande de David : « Franchement lance tout en parallèle non ? ».

**Poste et branche** : PC de David, worktree `.claude/worktrees/imperium-bestiaire` (`npm ci` fait), branche locale `claude/project-thread-lh5fy2`, partie de main dccdfab0 (4.21.0), pas encore poussée. Aucun code modifié à ce jour.

## En cours

Trois relectures lancées vers 10 h sur le compte Team (Sonnet, sans fenêtre, lecture seule). Elles continuent même si le fil s'arrête :

| Lot | Contenu |
|---|---|
| `imp-best-a` | bestiaire-core-1 et 2, Core p. 319-338 |
| `imp-best-b` | bestiaire-core-3 et 4, Core p. 339-354 |
| `imp-best-armes` | armes du Core p. 127-136, traits d'armes, `donnees-depart.js` |

Briefs et journaux : `E:/Outil MJ Warhammer/tmp/reprise-team/<lot>/` (`prompt.md`, `run.log`). Résultats : `tmp/relecture-imp/<lot>/` du worktree (`ecarts.json`, `rapport.md`). Livres : `tmp/livre/` du worktree (page PDF = page imprimée).

## Reste à faire

1. Attendre chaque lot, en tâche de fond : `bash "/e/Outil MJ Warhammer/tmp/reprise-team/attendre.sh" imp-best-a` (puis `-b`, `-armes`). Si le journal montre une limite d'usage, le dire à David et faire le travail dans le fil.
2. Seconde lecture indépendante (Opus, compte Team), modèle `imp-rel-second/prompt.md` : les relevés sont-ils vrais, les scripts voient-ils une valeur faussée, les effets sont-ils appliqués comme dans le livre.
3. Corrections (compte Team), modèle `imp-rel-corr/prompt.md` : test rouge d'abord dans `tests/unit/imperium/relecture-livres.test.mjs`, page citée, commits par fichiers nommés, puis contre-vérification.
4. Points « à trancher » : les donner au coordinateur, qui pose la question à David sur une carte.
5. Mettre à jour `RELECTURE_IMPERIUM_LIVRES_2026-12-27.md` et `SUIVI_EVOLUTION.md`, supprimer cette passation, lancer la suite complète une fois. Deux autres fils (Cthulhu, L'Ombre) utilisent le même PC : pas deux suites complètes à la fois. Un `git push`, même sur une branche, lance la suite complète par le hook.
6. Fusion sur main, version et mise en ligne : seulement après l'accord de David.

Lancer un lot (écrire `<lot>/prompt.md` d'abord ; `imp-best-commun.md` sert d'en-tête) :

```powershell
& 'E:\Outil MJ Warhammer\tmp\reprise-team\lancer-cache.ps1' -Slug <lot> -Workdir 'E:\Outil MJ Warhammer\.claude\worktrees\imperium-bestiaire' -Model sonnet
```
