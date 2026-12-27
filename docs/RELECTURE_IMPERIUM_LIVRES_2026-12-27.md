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

## Bestiaire et armes du livre de base (seconde passe, 27/12/2026)

Relu : 49 profils (p. 319-354) et 67 armes (p. 127-136), valeurs lues sur l'image, puis seconde lecture indépendante. **Aucun chiffre de tableau faux** ; les écarts étaient dans l'application des règles. Tests : `relecture-bestiaire-armes.test.mjs` et `relecture-bestiaire-profils.test.mjs` ; à l'écran : `tests/imperium-armes-core.browser.mjs`.

Corrigé :

- Châtiment (p. 170) : les dégâts vont à la cible ; les autres pouvoirs à dégâts annoncent leur total au journal.
- Dispersion et Lance-flammes (p. 124-125, 129) : victimes désignées, esquive, moitié des dégâts, comme pour les véhicules. Lance-flammes sur une zone : danger mineur.
- Lance-grenades et lance-missiles (p. 130, 134) : la munition chargée se choisit au tir.
- Plasma en Surcharge qui s'enraye : détonation d'office (p. 130). Toile et aiguilles : niveau majeur (p. 131).
- Destin : un PNJ n'en a que si le livre l'imprime (p. 331-332).
- Rapport (Inquiry) : « Questionnement » partout ; « Enquête » se lit encore dans les fiches enregistrées.
- Trait « Abjurer le sorcier » (p. 332, 335, 353-354) : Force mentale à la difficulté du pouvoir, portée moyenne, Réaction.
- Traits du profil lisibles pendant la rencontre ; la bibliothèque montre le seuil lancé quand le livre imprime une autre valeur d'attaque.

Corrigé après la contre-vérification indépendante :

- Lanceur : la munition chargée compte encore quand le tir attend un choix (inversion p. 189, balle perdue p. 314). Les grenades « Thrown, Ordnance » de l'Inquisition s'y chargent (Inquisition Joueur p. 91).
- Dispersion : chaque victime a ses propres défenses (champ de force p. 142, forme éphémère et dé d'armure des démons p. 351-354). À l'écran, la liste des victimes suit la munition choisie et se vide après l'attaque ou au changement de tour.
- Focus psy : tous les tests de Maîtrise psychique, pas seulement la manifestation (p. 150).
- Copies déjà en réserve : la carabine laser sans rang et le Rosarius du Prêtre sont lus avec les choix de David, sans réécrire la réserve.

Choix de David (cartes du 27/12/2026) :

- Carabine laser (p. 132) : le livre omet le rang de son Tir rapide ; rang 2, comme le fusil laser « Fury » (Macharian p. 51).
- Rosarius du Prêtre : chiffres du profil (1d10, surcharge 10, p. 332), sans le flash du champ de conversion (p. 142).
- Profils ajoutés : cinq variantes du Troupier (p. 328-329), Biomancien et Pyromancien primaris (p. 321).
- Capacités calculées par l'outil (champ facultatif `capacites`, table `CAPACITES_PROFIL` de `regles.js`) : Focus psy (p. 150), Paria et Chasseuse de sorcières (p. 320), Endurci à la sorcellerie (p. 321), Tireur d'élite (p. 348 ; Mechanicus Joueur p. 150).

Lectures retenues :

- Châtiment (p. 170) ignore l'Armure, pas le champ de force, qui « works against all attacks » (p. 142).
- Hôte de démon : ses attaques peuvent être abjurées, il n'a pas lui-même le trait (Inquisition MJ p. 172).
- Valeur d'attaque imprimée différente de la compétence (13 attaques sur 112) : la compétence fait foi.
- Armes à chaîne, énergétiques et de choc : toujours activées en combat ; le Désavantage en Discrétion est rappelé au résumé (p. 126-127).
- « Close Range » (6 m) n'existe que dans la règle de grille (p. 313).
- Pistolet silencieux de l'Acolyte (p. 334) : chargeur 2 du même pistolet p. 133.

## Reste ouvert

- Rien dans le livre de base. Mutation genestealer (p. 344) : citée par le livre, non reprise, ce n'est pas une marque du Chaos.
