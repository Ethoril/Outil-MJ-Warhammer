# Passation : refonte de l'écran de Cthulhu (28/12/2026)

Spec, critères CA1 à CA9 et lots : `docs/specs/refonte-cthulhu/spec.md` (maquette à côté).
Branche : `claude/project-thread-77kace`, partie de `main` 4.22.1. Rien n'est en ligne avant l'accord de David.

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
- Navigateur, verts : `cthulhu-ecran` (CA1 à CA4, douze combattants, 1440 × 800), `cthulhu-rencontre`, `cthulhu-enquete`, `sortie-sure`, `sortie-warhammer`, `synchro-jeux`, `cthulhu-effets-carte`, `auras-carte`.
- Mutations vues rouges : cible non reportée aux actions, tous les blocs montrés, mourant absent de « À décider », question de synchronisation non reposée.
- `tests/refonte-ecran-browser.mjs` (Warhammer) échoue sous Linux sur du code non modifié (en-tête 81 px au lieu de 52).

## Lots 4 et 5 (28/12, fil « Finir la refonte de l'interface Cthulhu », branche `claude/project-thread-2k0e4s`)
Faits : relevé (`docs/specs/refonte-cthulhu/releve-fonctions.md`), contrastes, Préparer, relecture des lots 1 à 3 (cible d'un sort corrigée), version 4.23.0, notes, suite complète verte.
Le lot 4 a été vérifié par six mutations, sans relecteur indépendant.

## Reste à faire
1. Publication sur `main` avec les autres chantiers prêts, en une seule mise en ligne (choix de David, 28/12) ; puis statut Pages et suppression des branches. Relecture indépendante faite, neuf défauts corrigés (`tests/cthulhu-relecture.browser.mjs`).
2. Cadrages courts d'Imperium, puis de L'Ombre. Avant : sortir de `cthulhu/app.js` le HTML de Préparer (conseil de l'audit des gros fichiers).

## À dire à David à la fin
- Au-delà d'environ quatre décisions, « À décider » défile dans sa case ; sous 1440 × 800, le centre aussi.
- À douze combattants, certains noms sont coupés dans la frise ; ils sont entiers dans les cartouches.
- « Viser » se confirme dans son bloc.
- La maquette montrait un rappel de SAN pour une créature déjà visible : non fait, le moteur ne le demande qu'à « Elle surgit ».

## Reprise
```bash
git fetch origin claude/project-thread-2k0e4s && git checkout claude/project-thread-2k0e4s && npm ci
PLAYWRIGHT_EXECUTABLE_PATH=/opt/pw-browsers/chromium timeout 120 node tests/cthulhu-ecran.browser.mjs   # CAPTURES=<dossier> : images
SEUL="magie" PLAYWRIGHT_EXECUTABLE_PATH=/opt/pw-browsers/chromium timeout 120 node tests/cthulhu-rencontre.browser.mjs   # un scénario
```
`tests/helpers/ecran-jeu.mjs` : `au(page, sel)` ouvre le bloc, la fiche ou le menu qui contient `sel` ; `cibler(page, nom)`.
