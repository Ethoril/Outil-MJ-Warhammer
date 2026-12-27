# Brief : lot 6 de Cthulhu, tirs multiples, rafales et tir automatique (27/12/2026)

Partie commune (dossier, livre, architecture, compatibilité, méthode, tests, interdits de commit pour un délégué) : celle de `docs/BRIEF_CTHULHU_LOT5B_ECRAN_2026-12-27.md`, inchangée. Pages relues au Manuel du Gardien le 27/12 ; page imprimée = page PDF − 2.

## Règles

1. **Armes de poing** « 1 (3) » (p. 100-101) : 2 ou 3 balles dans le round, un test par balle, 1 dé malus à chacun. Une seule balle : pas de malus. Le dé bonus du bout portant s'annule avec ce malus (exemple p. 103).
2. **Semi-automatique, coup par coup** (p. 101) : même règle.
3. **Rafale courte** (p. 101) : une salve de 2 ou 3 balles selon l'arme ; la compétence ne change pas ce nombre. Fusils d'assaut : trois (note 8, p. 408).
4. **Automatique** (p. 101-102) :
   - nombre de balles annoncé avant le jet, au plus le contenu du chargeur ;
   - salve : jusqu'à compétence ÷ 10 balles (arrondi bas), limite jamais sous 3 ; le tireur peut faire des salves plus petites (exemple p. 102 : trois cibles, quatre balles chacune, compétence 63) ;
   - un test par salve et par nouvelle cible ; portée et modificateurs habituels au premier ;
   - chaque test suivant : +1 dé malus, ou −1 dé bonus. Au-delà de deux dés malus : deux dés, et la difficulté monte d'un cran par dé en trop, jusqu'à impossible (exemple p. 106 : couvert et 3e test = majeure, 4e = extrême) ;
   - cibles dans un arc d'environ 60° ; une balle perdue par mètre entre deux cibles, retirée du chargeur, hors salves et hors malus.
5. **Résultat d'une salve ou rafale** (p. 102) : réussite, la moitié des balles touche (arrondi bas, une au moins) ; extrême, toutes touchent et la moitié empale (arrondi bas, une au moins) ; à difficulté extrême, empalement sur critique seulement. Armure retirée à chaque balle.
6. **Panne** (p. 102, 106) : à chaque test. Panne et maladresse ensemble : le Gardien choisit. L'arme enrayée arrête la suite ; le livre ne dit pas ce que deviennent les balles annoncées et non tirées : choix du MJ ou ligne au journal, rien d'inventé.
7. **Compétence** (note 8, p. 408) : fusil d'assaut au coup par coup = Fusils ; rafale et automatique = Mitraillettes.

## À faire

- Une attaque comptée par round, les tests enchaînés à l'écran, chacun avec ses cases et « Lancer ». Chance test par test, jamais contre une panne (p. 87).
- Catalogue : modes par arme d'après la cadence de la Table XVII (p. 405-407), par `tools/cthulhu-table-xvii.mjs`, jamais dans le fichier produit. Entrent les six automatiques seulement : Browning M1917A1, Lewis, Gatling, Minigun, Vickers, FN Minimi (note 9 du Minigun à lire). Les armes « au coup par coup seulement » perdent cette mention. Shuriken : cadence 2 (p. 405). Fusil de chasse semi-automatique : cadence 2 (p. 406).
- La compétence qui sert à la taille d'une salve : le livre dit « mitraillettes ou mitrailleuses » (p. 101).
- Un dessin de tir par le chemin existant ; contrat v3 inchangé.

## Test d'acceptation

Rejouer l'exemple p. 105-106 par la rencontre : compétence 40, salves de 4.
- Round 1 : 12 balles sur trois cibles à 3 m, 6 perdues, 18 en moins. Harvey à couvert, dés 33 et 43 : raté. Cecil, 04 et 04 : extrême, 4 touches dont 2 empalent (1D10+2 deux fois, 12+1D10+2 deux fois). Rodger : deux dés malus, raté.
- Round 2 : 16 balles, 10 perdues, 26 en moins, il en reste 6. 87 raté ; 92 et 72 raté ; 02, 12 et 12 à difficulté majeure : 2 touches ; 08, 38 et 98 à difficulté extrême : maladresse et panne.

Et l'exemple p. 102 : compétence 63, salves de 6, quatrième salve à deux dés malus et difficulté majeure.

**Piège connu** : les résumés p. 103 et 411 rangent par erreur « tirs de pistolets multiples », « petite cible », « charger et tirer » et « tirer dans un corps à corps » sous les dés bonus. Le texte des p. 100-101 fait foi : ce sont des malus.

## Conception (27/12, fil du lot 6 ; vérifiée au livre p. 100-106, 404, 408, 410-411)

Précisions lues au livre :
- Taille d'une salve : de 3 au moins à compétence ÷ 10 au plus, jamais moins de 3 au plafond (p. 101 et 410). Moins de 3 seulement pour les dernières balles annoncées, ou du chargeur.
- « Un tir en rafale correspond à une seule salve, et donc à un seul test » (p. 410) : une rafale par round.
- Fusils d'assaut (note 8, p. 408) : sélecteur coup par coup, rafale de trois, automatique. Rafale pour tous ; automatique seulement si la cadence du tableau dit « auto ».
- Minigun (note 9, p. 408) : sans support, il faut une carrure de 2 au moins. Rappel dans `notes`, ligne d'alerte au journal si la carrure du tireur est inférieure ; pas de refus.
- Cadence sans parenthèses (« 2 », p. 404) : 2 attaques dans le round, sans dé malus de tir multiple.
- Une salve est une seule attaque : la blessure grave et la mort sur le coup se jugent sur le total des balles de la salve, armure retirée à chaque balle, un seul jet de CON (p. 119 : « en une seule attaque »). Lecture de l'outil, à confirmer par David.

**Arme** (champs facultatifs, absents = coup par coup, une balle, comme aujourd'hui) : `tirsMax` (entier ≥ 2 : balles du round au coup par coup), `tirsSansMalus: true` (cadence « 2 »), `rafale` (2 ou 3), `auto: true`, `autoSeul: true` (pas de coup par coup), `competenceAuto` (compétence de la rafale et de l'automatique si elle diffère, « Mitraillettes » pour un fusil d'assaut).

**État** : `state.serieTir = { tireurId, armeId, mode: 'multiple'|'rafale'|'auto', round, annoncees, tirees, tests, derniereCible, vise }` ; absent = pas de série.

**Actions**
- `annoncerTirs(state, { tireurId, mode, balles })` : sans dé. Contrôle tous les refus du tir (arme, enrayée, fondue, visée du même round, recharge…), balles ≤ munitions, bornes du mode. Compte UNE attaque. Journal. Aucune munition retirée encore.
- `tirer(state, { ..., balles, metres })` pendant une série du même tireur : joue le test suivant. Même arme, mêmes options que le tir simple (distance, couvert, plongé, mêlée, dés libres, natures). `balles` : salve (1 au coup par coup, `rafale` en rafale, 3 à plafond en auto). `metres` : mètres depuis la cible précédente, auto seulement, exigé quand la cible change ; balles perdues, retirées des munitions, hors annonce. Refus si salve + pertes dépassent les munitions. Ne compte pas une nouvelle attaque.
- Dés : multiple = +1 malus à chaque test (sauf `tirsSansMalus`) ; auto = +1 malus par test déjà fait. Bonus et malus s'annulent ; en auto seulement, au-delà de 2 malus nets, +1 cran de difficulté par dé en trop, depuis celle de la portée ; au-delà de « critique » : impossible, refus.
- Visée : en auto, le dé bonus reste tant que la cible ne change pas (« défaussez un dé bonus », p. 101) ; au coup par coup, il ne vaut que pour la première balle, comme aujourd'hui.
- Pas de `foulee` pendant une série. Armes `parCharge`, `rayon`, `surPlace` : jamais de série.
- L'attente porte `salve: { balles }` (rafale et auto) et `serie: true`. À la résolution : balles qui touchent et qui empalent selon la règle 5 ; `tresLonguePortee` vrai dès que la difficulté finale est extrême. Difficulté extrême ou plus : réussite = toutes touchent, empalement (la moitié, une au moins) sur critique seulement. Allié touché par maladresse dans la mêlée : une balle, dégâts ordinaires.
- Un seul `derniereAttaque` par test, donc un dessin par salve.
- Fin de série : toutes les balles annoncées tirées, munitions vides, arme enrayée, tireur qui ne peut plus agir, fin du tour ou du round, ou `arreterTirs(state)` (bouton du MJ). S'il reste des balles annoncées, le journal dit combien, qu'elles restent au chargeur et que le livre est muet. Une cartouche défectueuse n'arrête pas la série. Une action différente du tireur pendant une série : refus tant qu'elle n'est ni finie ni arrêtée.
- Panne : la salve en panne est décomptée (exemple p. 106 : 26 balles retirées), aucune balle ne touche ; « pire » dans la mêlée comme aujourd'hui.
- Tir simple (`tirer` sans série) : inchangé pour toutes les armes, mais refusé pour `autoSeul`.
