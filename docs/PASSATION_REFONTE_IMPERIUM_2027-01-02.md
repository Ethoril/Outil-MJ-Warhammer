# Passation : refonte de l'écran d'Imperium Maledictum (02/01/2027, après le lot 2)

Branche locale `claude/project-thread-cymj99`, dans `E:\Outil MJ Warhammer` (dossier principal). Non poussée. `origin/main` (`1a33badd`, tests réparés) y est fusionné.

## Accords de David
- « Imperium d'abord », puis L'Ombre dans un autre fil.
- Écran Campagne ajouté au chantier ; il sort avec Jouer et Préparer.
- Publication sur `main` : accord à redemander à la fin. Rien n'est poussé d'ici là.

## Fait
- **Lot 1** (`4607f011`, `6d54ad5e`) : `zone-des.js` et `journal.js` passés de `cthulhu/` à `js/ui/`, texte inchangé hors import et commentaire ; garde-fou CA9 dans `modules-communs.test.mjs`, vu rouge sur quatre mutations. 514 tests unitaires ciblés et `cthulhu-ecran.browser.mjs` verts. Suite complète non lancée (prévue au lot 9). Tests écrits par Team, déplacement par Claude, relecture par Antigravity : conforme.
- **Spec et relevé** (`917c2f71`, puis retouches de Claude) : Campagne ajoutée (§ 3 bis, CA10 à CA12, lots 7 et 8 ; recette au lot 9), relevé passé de 77 à 129 lignes. Écrits par Team (Opus), contrôlés par Antigravity en deux tours : **fiable**, aucune fonction perdue. Ne pas relancer de contrôle du relevé.
- **Lot 2** (`de6d202a`) : `imperium/app.js` passe de 2 149 à 1 408 lignes ; neufs : `ui-preparer.js` (`creerPreparer`, 443 lignes) et `ui-jouer.js` (`creerJouer`, 362 lignes). Texte identique, contrôlé ligne à ligne par script, hors `seance.etat` devenu `lireEtat()`. Codé par Team (Sonnet), relu par Antigravity : conforme ; contrôle final de Claude : 1 724 tests unitaires (`imperium/` et `chapeau/`), 55 d'`audit-2112/`, 11 parcours `tests/imperium-*.browser.mjs` verts ; `imperium-preparer-et-campagne` vert chez Team. Deux mutations vues rouges (fichier absent de `sw.js`, `rendreAction` vidé). Restent à lancer au lot 9 : suite complète et `recette-imperium-v2`.

## Choix retenus par défaut (David peut les changer, rien de bloquant)
- Campagne en dix cartes : Réquisition avec Débriefing, Archives avec Tarifs.
- Défilent dans leur case : Corruption, Patron, Tarifs ouverts, Influence au-delà de deux personnages.
- Imperium garde ses propres dés et son journal ; les modules communs servent à Cthulhu et serviront à L'Ombre.

## Reste à faire
Lots 3 à 9 de `docs/specs/refonte-imperium/spec.md`, un par fil. **Prochain : lot 3**, test de mesure CA1 (rouge d'abord), puis grille, barre du haut, menu « ⋯ » et frise. Après chaque lot, relecture par l'autre délégué que celui qui a codé.

## À savoir
- `docs/CADRAGE-ZONES-IMPERIUM-2026-12-29.md` n'est pas suivi par git : autre chantier, ne pas le committer ni le supprimer.
- **Team** : `git mv`, `sed -i` et les commandes composées avec `cd &&` lui sont refusés ; il s'arrête alors au milieu du lot. Lui demander de créer les fichiers avec ses outils d'édition, ou faire soi-même le déplacement. `git add` et `git commit` passent.
- **Antigravity** : en lecture seule (`agy_ask`, `agy_review`), le terminal lui est refusé et la réponse peut revenir vide ; écrire dans le brief « outils de lecture et de recherche seulement » et lui donner le diff dans un fichier. Modèle employé : `gemini-4-neon-high`. Ses numéros de ligne sont parfois décalés de quelques lignes.
- `rendreJouer` (assemblage du panneau) et `optionsCompetences` sont restés dans `app.js` ; les libellés partagés (`LIBELLE_KIND`, `LIBELLE_CAMP`, `LIBELLE_ROLE`, `ecrireTraits`…) sont exportés par `ui-preparer.js`.
- `tmp/lib-portee.cjs` (non versionné) trouve les identifiants non définis dans un module ; les parcours navigateur d'Imperium peuvent tourner en parallèle.
- Scripts de mesure non versionnés : `tmp/mesure-imperium.mjs` (base du lot 3) et `tmp/mesure-campagne.mjs` (base du lot 8).

## Reprise
Écrire le brief dans `tmp/reprise-team/<lot>/prompt.md` (modèle : `tmp/reprise-team/im-campagne/prompt.md`), puis :
```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File "E:\Outil MJ Warhammer\tmp\reprise-team\lancer-cache.ps1" -Slug im-lot3 -Workdir "E:\Outil MJ Warhammer" -Model sonnet
```
Le rapport arrive dans `tmp/reprise-team/<lot>/run.log`, en UTF-16 (le lire avec `node`), quand le processus dont le numéro est affiché se termine.
