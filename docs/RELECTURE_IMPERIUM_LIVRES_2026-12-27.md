# Imperium Maledictum : relecture des données contre les livres (27/12/2026)

Suite de `DECISIONS_IMPERIUM_HORS_COMBAT_2026-12-26.md`. Tableaux lus sur l'image des pages, puis comparés par script ; seconde lecture indépendante ; tests : `tests/unit/imperium/relecture-livres.test.mjs`.

## Relu

| Partie | Livres | Écarts |
|---|---|---|
| Prix, disponibilité, encombrement et profils des armes et de l'équipement | Mechanicus Joueur, Macharian | aucun |
| Munitions et modifications d'armes | les quatre livres | aucun chiffre ; trois types de modification ajoutés |
| Communications, soins, passages | Macharian p. 89, 104-105, 107 | valeurs justes, mais jamais affichées : section « Tarifs des services » de l'écran Campagne |
| Véhicules (35 fiches) | Core, Mechanicus Joueur, Macharian | Dunerider, page de l'Aquila, options de montage |
| Pouvoirs (91) | Core, Inquisition Joueur | dégâts affichés incomplets ; quelques résumés |
| Talents connus de l'outil | Core, Inquisition Joueur, Macharian | deux résumés |

## Corrigé dans le jeu

- Grenade mindscrambler (Mechanicus Joueur p. 84) : les blessés ne sont plus Entravés ; les autres testent Discipline Très ardu (-30), sinon Entravé 1d5 rounds.
- Canon inferno du Hellhound (Macharian p. 80) et canon chimique du Bane Wolf (p. 79) : état infligé au niveau majeur. Le trait Infliger porte un champ facultatif `niveau` ; absent, il reste mineur.
- Skorpius Dunerider (Mechanicus Joueur p. 111) : seuls les passagers sont exposés, l'équipage garde l'armure du véhicule.
- Options de montage : Plateforme Vigilite (Macharian p. 81) ajoutée ; Jet Bike, Sentinel et Quad ont enfin leur limite d'encombrement, sans laquelle aucune arme ne se montait.
- Un effet temporaire sur un état déjà mineur le passe au majeur (Core p. 356), puis rend le mineur à sa fin.

## Lectures retenues

- Discipline (Willpower), spécialisation absente de l'outil : test de Discipline, Force mentale à défaut.
- Bane Wolf : « même profil » que le canon inferno, donc majeur aussi.
- Chair ferrocrète (Core p. 172) imprime « Challenging (+20) » : le nom prime, Intermédiaire (+0).
- Critique d'aéronef 8-9 (Macharian p. 72) : le livre ne donne pas l'armure du véhicule aux occupants ; seul « Open (Passengers) » la laisse à l'équipage.
- Poignée avant, bâton omnissien, Sentinel close, Little Grox : données gardées telles quelles.
- Fusée de secours (Macharian p. 58-59) : Enflammé demande une matière inflammable. Choix de David sur la carte de décision du 27/12/2026 : l'outil le rappelle au journal, le MJ applique l'état.

## Effets visuels face aux livres (constat seul, aucun dessin changé)

- Aucun dessin contredit. Seule couleur d'arme donnée par les livres : le phosphore, blanc (Mechanicus Joueur p. 80), comme sur la carte.
- Confirmés : kroot en impulsion (Inquisition Joueur p. 84), bâton omnissien en plasma (Mechanicus Joueur p. 76), soudeuse à orage en arc (Macharian p. 56), marteau Nemesis en arme de force (Inquisition Joueur p. 78), servo-griffes (Core p. 323, par le nom), fusil long aeldari en tir de précision (Core p. 348).
- Les livres ne les rapprochent pas : armes à éclats et aiguilles (deux poisons, Inquisition Joueur p. 85, Core p. 132) ; volkite, un faisceau, et éradication, un cône (Mechanicus Joueur p. 81).
- Disciplines : un thème, ni forme ni couleur (Core p. 170-182). Mourant, Neutralisé (ne peut ni bouger ni agir) et Surchargé (poids porté, pas énergie) : marques conformes au sens (Core p. 214-215, 357).

## Reste ouvert

- Non relus : bestiaire et armes du Core, déjà vus par sondage le 26/12.
