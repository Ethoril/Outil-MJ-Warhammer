# Brief : lot 6b de Cthulhu, l'écran des tirs multiples, rafales et tir automatique (27/12/2026)

Partie commune : celle de `docs/BRIEF_CTHULHU_LOT5B_ECRAN_2026-12-27.md`. Règles et conception : `docs/BRIEF_CTHULHU_LOT6_TIRS_2026-12-27.md`. API du moteur, déjà écrit et testé : `docs/API_CTHULHU_LOT6_TIRS_2026-12-27.md`. Si le moteur se trompe, le corriger par un test rouge et le dire.

Où, dans `cthulhu/app.js` : bloc « Tir » (`<fieldset><legend>Tir (`), cases du tir (`tir-…`), écran de l'action en attente, formulaire d'arme (`name="panne"`), liste des champs gardés pendant la frappe (`'tir-d100', …`).

Critères d'acceptation :
1. Arme qui a au moins un mode (`R.modesDeSerie`) : sous « Tir », un choix du mode, le nombre de balles (bornes affichées) et « Annoncer les tirs ». Arme sans mode : écran inchangé. Arme `autoSeul` : pas de bouton « Tirer » hors série.
2. Série en cours : bandeau « test n° X, il reste Y balles annoncées, Z au chargeur », dés malus et difficulté du test à venir ; cible, distance et cases habituelles ; en automatique, taille de la salve (3 au plafond affiché) et, dès que la cible change, « mètres depuis la cible précédente ». Case d100 avec « Lancer » au bon nombre net de dés, bouton « Tirer ». Bouton « Arrêter les tirs ».
3. Pendant une série, les autres actions du tireur sont grisées ou absentes ; « Une balle chargée et tirée dans la foulée » disparaît.
4. Résolution : une case avec « Lancer » par balle qui touche, libellés du moteur, plus le jet de CON jugé sur le total. Chance, panne, mécanisme et allié touché comme au tir simple. La série reprend ensuite sans rien ressaisir d'inutile (cible et distance gardées).
5. Formulaire d'arme : tirs par round, sans dé malus, rafale (2 ou 3), automatique, automatique seulement, compétence de la rafale et de l'automatique ; vides par défaut.
6. Rechargement de la page en pleine série : l'écran reprend au même test.
7. Un dessin de tir par salve sur la carte, contrat v3 inchangé.

Tests : `tests/unit/cthulhu/interface-lot6.test.mjs`, et un parcours dans `tests/cthulhu-rencontre.browser.mjs` qui rejoue le round 1 de l'exemple p. 105-106 (Thompson, chargeur réglé à 50, 12 balles, 3 cibles à 3 m, 18 balles en moins). Le parcours se lance sous `timeout 120`, par Claude et non par le délégué.
