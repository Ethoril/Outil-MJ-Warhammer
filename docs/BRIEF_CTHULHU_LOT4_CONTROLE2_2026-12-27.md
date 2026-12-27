# Brief : second contrôle indépendant de Cthulhu, lots 1 à 4 (à donner tel quel)

Second et **dernier** tour. Tu n'as écrit aucune ligne de ce code (l'auteur est Antigravity : pas lui). Méthode commune : `tmp/cth/verif-commun.md`, à lire d'abord. Dossier : `E:\Outil MJ Warhammer\.claude\worktrees\cthulhu-verif`, déjà placé sur le bon commit par celui qui te lance. Tu ne modifies aucun fichier suivi ; tes scripts vont dans `tmp/verif/`. Livre : `tmp/livre/gardien.txt` et `tmp/livre/pdf/gardien.pdf` (page imprimée = page PDF − 2), seulement les pages citées.

## À relire, par ordre de priorité

1. **Moteur du lot 4** : `git diff 3a74c4b1 d096b69d -- cthulhu/` (étourdissement, pannes en mêlée, feu d'office sans Chance, zones, engins posés). Relu par personne d'autre que son auteur.
2. **Écran des douze corrections des lots 1 à 3** : `git show d6daa1bd -- cthulhu/app.js`. Le moteur de ce commit a été relu, pas l'écran.
3. **Écran du lot 4 et cinq armes de la p. 405** : `git diff f3ab5721 HEAD -- cthulhu/ tools/`. Brief d'origine : `docs/BRIEF_CTHULHU_LOT4_ECRAN_2026-12-27.md`. Claude a relu l'essentiel du diff et cassé dix effets (tous les tests rougissent) : cherche ce que cela ne montre pas.

Les lots 1 à 3 ont eu leurs deux tours : ne les reprends pas en dehors du point 2.

## Points précis à éprouver

- Arme personnalisée rayon + étourdissement : `planZone` et `evaluerZone` écartent le 1D6 de durée. A-t-il sa case et son bouton « Lancer » ?
- Arme personnalisée rayon + test de DEX du spray (`testDexEtourd`) : hors catalogue, dis seulement si l'écran se bloque.
- Paramètres `pour` et `motif` des fournisseurs de dés : un dé saisi va-t-il toujours au bon jet, surtout quand plusieurs d100 se suivent (DEX, Chance, CON) ?
- Spray en riposte et sur une manœuvre ratée : case du d100 de DEX, case « sans effet », cible sans DEX, cible immunisée.
- Panne de l'arc (97) et du shuriken (100) : l'écran propose-t-il « cartouche défectueuse / enrayement », sans objet pour eux ? Que dit la p. 102 ?
- Tronçonneuse : panne 95 et maladresse au même jet ; membre tranché sur une vraie blessure grave seulement.
- `rayon`, `enflamme`, `etourdit`, `carrureMax`, `surPlace` ne sont plus écrits quand ils sont vides : une réserve et une rencontre enregistrées avant `f3ab5721` se chargent et se jouent ; une arme modifiée puis rechargée garde le choix du MJ.
- Distance saisie avant de cocher une cible de zone : conservée, et la bonne une fois cochée.

## Décisions déjà prises, à ne pas remettre en cause

Celles de la passation `docs/PASSATION_CTHULHU_SUITES_2026-12-27.md` : « Lectures du livre retenues », « Réponses de David aux cinq choix », « Choix faits ». Si l'une contredit le texte du livre, cite la page et la phrase.

## Rapport

30 lignes au plus : chaque défaut reproduit avec gravité, fichier:ligne, reproduction en deux lignes, page du livre pour une règle. Puis un verdict : conforme, conforme sous réserve, ou non conforme.
