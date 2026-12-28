# Passation : refonte de l'écran de Cthulhu (28/12/2026)

Spec, critères CA1 à CA9 et lots : `docs/specs/refonte-cthulhu/spec.md` (maquette à côté).
Branche : `claude/project-thread-77kace`, partie de `main` 4.22.1. Rien n'est en ligne, la version n'est pas montée.

## Décision de David (carte du 28/12)
« Oui, Jouer puis Préparer » : cinq lots, publiés en une fois à la fin **avec son accord**, puis Imperium et L'Ombre sur la même base.
Ce choix n'autorise pas le push sur `main` : poser une carte de publication à la fin.

## Fait : lots 1 à 3 (écran Jouer)
- `js/ui/socle-ecran.js` et `.css` : socle sans règle de jeu (en-tête 52 px, frise, cartouches de cible, barre d'actions, « À décider », `montrerBloc`, `montrerFiche`). À reprendre pour Imperium et L'Ombre.
- `cthulhu/ecran-jouer.js` : adaptation propre à Cthulhu. `cthulhu/app.js` : tous les blocs restent dans la page, un seul est montré ; les identifiants n'ont pas changé.
- Jeux, thème, fichiers et « Abandonner la rencontre » sont dans le menu « ⋯ ».
- Bug trouvé en passant et corrigé : la question de synchronisation rouverte par le MJ se fermait seule quand l'autre poste continuait (`js/ui/synchro-jeu.js`, les trois jeux).

## Vérifié
- Unitaires Cthulhu, chapeau et synchro-jeux : 835 verts. **Suite complète non lancée.**
- Navigateur, verts : `cthulhu-ecran` (CA1 à CA4, douze combattants, 1440 × 800), `cthulhu-rencontre`, `cthulhu-enquete`, `sortie-sure`, `sortie-warhammer`, `synchro-jeux`. `cthulhu-effets-carte` et `auras-carte` verts avant les derniers réglages de style du bloc Sort : à relancer au lot 5.
- Mutations vues rouges : cible non reportée aux actions, tous les blocs montrés, mourant absent de « À décider », question de synchronisation non reposée.
- `tests/refonte-ecran-browser.mjs` (Warhammer) échoue sous Linux sur du code non modifié (en-tête 81 px au lieu de 52).

## Reste à faire
1. Lot 1, dette : le relevé écrit des fonctions de l'ancien écran (CA5), à comparer à `git show origin/main:cthulhu/app.js`.
2. CA7 : contrastes et thème clair, jamais regardés.
3. Lot 4 : Préparer sans défilement de page (18 093 px avant), listes qui défilent dans leur case, recherche et filtres.
4. Lot 5 : relevé coché, parcours navigateur, mutations, contre-vérification indépendante (deux tours au plus), suite complète, `node tools/bump-version.mjs`, notes (`docs/SUIVI_EVOLUTION.md`, une ligne dans « Nouveautés » du README), carte de publication.
5. Cadrages courts d'Imperium, puis de L'Ombre.

## À dire à David à la fin
- Au-delà d'environ quatre décisions, « À décider » défile dans sa case ; sous 1440 × 800, le centre aussi.
- À douze combattants, certains noms sont coupés dans la frise ; ils sont entiers dans les cartouches.
- « Viser » se confirme dans son bloc.
- La maquette montrait un rappel de SAN pour une créature déjà visible : non fait, le moteur ne le demande qu'à « Elle surgit ».

## Reprise
```bash
git fetch origin claude/project-thread-77kace && git checkout claude/project-thread-77kace && npm ci
PLAYWRIGHT_EXECUTABLE_PATH=/opt/pw-browsers/chromium timeout 120 node tests/cthulhu-ecran.browser.mjs   # CAPTURES=<dossier> : images
SEUL="magie" PLAYWRIGHT_EXECUTABLE_PATH=/opt/pw-browsers/chromium timeout 120 node tests/cthulhu-rencontre.browser.mjs   # un scénario
```
`tests/helpers/ecran-jeu.mjs` : `au(page, sel)` ouvre le bloc, la fiche ou le menu qui contient `sel` ; `cibler(page, nom)`.
