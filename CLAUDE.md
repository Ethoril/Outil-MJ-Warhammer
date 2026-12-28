# Outil MJ Warhammer — règles de travail

Points d'entrée : [README.md](README.md) (ce qu'est l'outil et ses nouveautés, écrit pour un lecteur extérieur) et [docs/DEVELOPPEMENT.md](docs/DEVELOPPEMENT.md) (arborescence, contrats, liaisons). Historique : `docs/SUIVI_EVOLUTION.md`.
Un seul utilisateur, le MJ, francophone, sous Windows.

## Trouver du code : l'index des symboles d'abord
Avant de parcourir des fichiers pour trouver une fonction, une classe ou un export, interroger l'index (calculé à chaque appel, donc toujours à jour, ~1 s) :
- `node tools/index-symboles.mjs <nom>` : fichier:ligne de la définition, puis chaque fichier qui l'importe (ligne de l'import → lignes d'usage), tests compris. Nom inconnu : noms proches.
- `node tools/index-symboles.mjs --fichier <chemin>` : symboles du fichier et fichiers qui l'importent.
- `node tools/index-symboles.mjs --ecrire` : index complet dans `tmp/index-symboles.tsv` (non versionné), pour un `grep`.
Ne lire ensuite que les lignes indiquées. Limites : analyse par motifs, pas par AST (un `export` indenté ou construit dynamiquement n'est pas vu) ; les usages sans import (globaux, `window.x`) ne sont pas suivis.

Avant de découper ou d’agrandir un gros fichier (`store.js`, `workspace-view.js`, `main.js`, `rencontre.js`, `app.js`…) : [docs/GROS_FICHIERS.md](docs/GROS_FICHIERS.md) dit lesquels se découpent au passage, comment, et lesquels se laissent tels quels.

## Tests
- Suite complète (deux commandes, dans cet ordre) :
  - `node --test "tests/unit/**/*.test.js"`
  - `node --test "tests/unit/**/*.test.mjs"`
- Jamais `node --test tests/unit/<dossier>` : échoue sous Node 24. Pour cibler : `node --test tests/unit/<dossier>/<fichier>.test.js`.
- Pendant le travail : tests ciblés, une fois par modification. Suite complète une seule fois, à la fin (ou à la fusion).
- Tout test navigateur (`tests/*-browser.mjs`, `*.browser.mjs`) se lance sous `timeout 120`.
- Tout nouveau test unitaire va dans `tests/unit/` (sinon `npm test` ne le voit pas).
- La CI (`.github/workflows/tests.yml`) lance les deux commandes unitaires sur chaque push et PR vers `main` ; pas de tests navigateur.

## Effort et relecture
- Effort moyen par défaut ; élevé pour le moteur partagé, la synchronisation et les migrations.
- Contre-vérification : deux tours au plus. Ce qui reste ouvert après le second est rapporté au MJ, sans troisième tour.
- Tout bug détecté en passant est corrigé, sans redemander.

## Règles
- Interface et messages en français.
- Yards = mètres, même valeur sans conversion (50 yards → 50 m), partout : code, libellés, rapports.
- Pas de `git stash` (plusieurs sessions partagent le dépôt). Commits : fichiers nommés explicitement, jamais `git add -A` ni `git add .`.
- Messages de commit suffixés « (Claude) ».
- Une absence de champ facultatif (mots-clés, etc.) se lit comme vide au point de lecture, sans réécrire les données.

## Version et publication
- La version ne change que par `node tools/bump-version.mjs X.Y.Z` (elle écrit `js/version.js`, `package.json`, `package-lock.json`, `index.html`, README et le nom du cache de `sw.js`, qui suit la version). Les notes de version se rédigent à la main : le détail dans `docs/SUIVI_EVOLUTION.md`, une ligne sans jargon dans « Nouveautés » du README.
- Publication = push sur `main` (GitHub Pages), seulement après le feu vert du MJ, suite unitaire verte.
- Une seule branche durable sur GitHub : `main`. Une branche de travail `claude/…` peut être poussée ; elle est supprimée après fusion. Archives locales en tags `archive/*`.
- `tmp/` n'est pas versionné ; chaque worktree a son propre `npm ci`. Avant de supprimer un worktree, chercher les jonctions `node_modules` (`dir /AL`).
