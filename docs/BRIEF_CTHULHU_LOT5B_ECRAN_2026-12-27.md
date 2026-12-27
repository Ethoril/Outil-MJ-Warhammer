# Brief : magie de Cthulhu, lot 5b, l'écran (27/12/2026)

## Partie commune (vaut pour tout lot Cthulhu)

Tu travailles sur le module `cthulhu/` (L'Appel de Cthulhu 7e) de l'outil MJ de David. Lis d'abord `CLAUDE.md`. Français, phrases simples. Dossier : le dossier courant, branche `claude/project-thread-sdqer0` ; n'en change pas, n'en sors pas. **Ne committe rien, ne pousse rien, aucun `git stash`, aucun `git checkout`/`restore`.** Un refus se signale, il ne se contourne pas. Pas de réseau.

**Livre** : Manuel du Gardien, seule source. Texte `tmp/livre/gardien.txt` (marques `=== PAGE PDF n (imprimée n-2) ===`), PDF `tmp/livre/pdf/gardien.pdf` (un tableau se lit sur l'image : `pdftoppm -r 130 -f N -l N -png ...`). Cite la page imprimée. Rien d'inventé : ce que le livre laisse au gardien devient un choix du MJ à l'écran ou une ligne au journal.

**Architecture** : `regles.js` = règles pures ; `rencontre.js` = état → nouvel état, dés injectés ; `saisie-des.js` = prédit les dés à saisir en rejouant le moteur : tout dé demandé par le moteur doit avoir sa case et son bouton « Lancer », et inversement ; `app.js` = interface ; `effets-carte.js`, `projection-carte.js` = envoi à la carte (contrat v3, ne pas le changer) ; `armes-table-xvii.js` est GÉNÉRÉ par `node tools/cthulhu-table-xvii.mjs` (modifie le générateur, jamais le fichier produit).
**Compatibilité** : un champ absent se lit comme vide, sans réécrire les données ; une rencontre ou une réserve enregistrée avant se charge et se joue ; une valeur changée par le MJ n'est jamais écrasée ; les armes déjà copiées dans la réserve profitent des nouveaux champs par le mécanisme de complétion existant.
**Résultat inchangé** pour tout ce qui n'est pas concerné.

**Méthode** : pour CHAQUE point, un test rouge d'abord, par le vrai chemin du jeu (la rencontre, pas la fonction seule), constaté rouge, puis le code, puis vert. Si un défaut annoncé ne se reproduit pas, ne change rien et dis-le. Corrige la cause, pas le symptôme. N'affaiblis aucun ancien test ; si l'un contredit le livre ou une décision ci-dessous, corrige-le et dis lequel. Tests dans `tests/unit/cthulhu/`. À la fin : `node --test "tests/unit/cthulhu/*.test.js"`, `node --test "tests/unit/cthulhu/*.test.mjs"`, `node --test "tests/unit/chapeau/*.test.mjs"`, tous verts. Jamais la suite complète. Le parcours navigateur, c'est moi qui le lance.
Ne touche ni à la version, ni au README, ni à `docs/`.

Réponse finale, 25 lignes au plus : pour chaque point, « rouge vu puis vert », « non reproduit » ou « non fait » avec la raison ; compte des tests ; anciens tests modifiés.

## Lot 5b : ce qu'il faut faire

Le moteur du lot 5a est écrit et testé, sans écran. API : `docs/API_CTHULHU_MAGIE_2026-12-27.md` ; règles et écarts du livre : `docs/LECTURE_CTHULHU_MAGIE_2026-12-27.md`. Reprends l'interface des autres actions de `cthulhu/app.js` (case de dé + bouton « Lancer », écran de résolution, journal). Si le moteur se trompe, corrige-le par un test rouge et dis-le.

Critères d'acceptation :
1. **Points de magie** visibles « actuels / maximum » dans la rencontre et la réserve, modifiables par le MJ ; bouton de récupération par heures écoulées, en réserve et en rencontre.
2. **« Lancer un sort »** dans les actions du tour : liste des sorts connus du profil, tout le catalogue s'il n'y en a pas ; sort libre du MJ ; cible(s), PM investis, palier, doses, TAI ou distance, seulement quand le sort les demande ; coût, temps, portée, conditions et page affichés avant de lancer. La case « l'armure compte » est décochée par défaut (p. 96).
3. **Résolution** : premier lancement d'un PJ, Chance, redoublement avec × 1D6, table d'effets modifiable (table, ligne ou 1D8) ; opposition de POU et égalité parfaite à quatre issues ; tests propres (jet ≤ POU, CON contre FOR, CON extrême).
4. **Sort long** : incantation montrée sur le participant avec le round d'aboutissement ; question « interrompu / continue » quand le lanceur est touché. « Sort prêt » (DEX + 50) à côté de « Arme prête ».
5. **Effets actifs** listés sur lanceur et cible, avec bouton d'arrêt et réglage de zone du Signe Rouge ; dés par round demandés au passage de tour ou de round.
6. **Préparer** : liste facultative des sorts connus et des sorts maîtrisés sur un profil ; vide = tout le catalogue.
7. Chaque dé demandé par le moteur a une case et un bouton, et inversement ; annuler et rétablir ; vieille rencontre et vieille réserve ; clavier et focus gardés ; pas de nom du socle commun redéfini dans `app.js`.
8. Tests d'écran dans `tests/unit/cthulhu/interface-magie.test.mjs` et un parcours de plus dans `tests/cthulhu-rencontre.browser.mjs` : un sort instantané à dégâts, un premier lancement raté puis redoublé raté, un sort long interrompu, un effet par round.
9. Deux petits défauts antérieurs relevés par le contrôle : la case « d100 DEX » du spray reste affichée quand les dégâts tuent la cible (vers `app.js:891`) ; pas de case « sans effet » dans une zone qui étourdit avec test de DEX (vers `app.js:801`, note 3, p. 408).

Tout nouveau fichier de `cthulhu/` s'ajoute à la liste de `sw.js` (sinon la page hors ligne casse : vu au lot 5a).

## Contrôle à faire ensuite, par un autre que l'auteur

Porte sur 5a **et** 5b : personne d'autre que son auteur n'a relu le code du moteur de la magie. Méthode : `tmp/cth/verif-commun.md`, recopiée ici en bref. Dans `cthulhu-verif`, posé sur le bon commit : lire d'abord le livre, jouer de vraies parties par script, chercher les dés demandés mais non prédits et l'inverse, coût payé deux fois ou pas du tout, effets jamais arrêtés (mort, renvoi, fin de rencontre), vieilles données, annulation ; ouvrir la page dans Edge ; casser les effets principaux et dire quels tests restent verts. Points à viser au moteur : débordement des PM sur les PV et ses suites (blessure grave, mort du lanceur en plein lancement), folie du lanceur en plein lancement, sorts par round au passage de round, Immunisation qui s'use, Mauvais Œil rendu à la fin, Signe Rouge et son sorcier.
