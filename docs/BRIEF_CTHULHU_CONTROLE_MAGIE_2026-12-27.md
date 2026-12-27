# Brief : contrôle indépendant de la magie de Cthulhu, lots 5a et 5b

Pour un délégué qui n'a pas écrit le code. Moteur et écran sont d'Antigravity : le contrôle va donc au **compte Team** (à défaut, un sous-agent Opus local, en le disant à David). C'est le premier des deux tours permis.

- Dossier : `E:\Outil MJ Warhammer\.claude\worktrees\cthulhu-verif`, posé par `git checkout --detach 7e9d6df6`. Lecture seule sur le dépôt : ni commit, ni push, ni `git stash` ; les mutations se défont. Rapport dans `tmp/verif/c5/rapport.md`.
- Portée : `git diff 6c11c7d8..7e9d6df6 -- cthulhu tests sw.js` (`75d41cf4` = moteur, `7e9d6df6` = écran).
- Livre, seule source : `tmp/livre/gardien.txt` et `tmp/livre/pdf/gardien.pdf` (page imprimée = page PDF − 2).
- À lire : `CLAUDE.md`, `tmp/cth/verif-commun.md`, `docs/API_CTHULHU_MAGIE_2026-12-27.md`, puis la section « Contrôle à faire ensuite » de `docs/BRIEF_CTHULHU_LOT5B_ECRAN_2026-12-27.md`, qui donne la méthode et les points à viser. Critères d'acceptation : points 1 à 9 du même brief.

## Décidé par David, à ne pas signaler comme écart

- La Chance est permise au premier lancement, sauf test redoublé et maladresse.
- Fusion de la Chair, Instiller la Peur et Mauvais Œil : pas de résistance.
- Versions approfondies : un rappel en texte suffit.
- Chant d'Hastur : le jet se fait une seule fois, au début.

## Déjà fait par Claude, inutile de le refaire

Tests relancés, six parcours dans Edge verts, dix effets de l'écran cassés, tous rouges : armure cochée d'office, armure au lancement et à la résolution, « Sort prêt », interruption, récupération des PM (rencontre, réserve), sort choisi gardé, « sans effet » d'une zone, Immunisation sur la ligne du lanceur.

**Pas fait** : aucune relecture complète du diff de `app.js` (environ 870 lignes) ; aucune mutation du moteur de la magie ; aucune comparaison de l'écran au livre ; aucun examen visuel de la page (taille des cases, lisibilité).

## À regarder de près à l'écran

- Test opposé libre (`majOpposeDes`) : les cases disparaissent quand un écart de POU de 100 dispense de jet. Une égalité en attente affichait ce message à tort, corrigé par Claude.
- Dés du passage de tour, de « Viser », « Commencer » et « Renvoyer » : toute case demandée doit exister, et inversement.
- `remplacerProfil` (`seance.js`) : modifier un profil ne doit perdre ni un sort maîtrisé en jeu, ni les PM.
- Un effet de sort dont le lanceur ou la cible meurt, est renvoyé, ou quand la rencontre se termine.

Réponse : verdict (conforme, sous réserve, non conforme) ; défauts classés par gravité, avec reproduction, page du livre et fichier:ligne ; mutations restées vertes ; ce qui n'a pas été vérifié. 40 lignes au plus.
