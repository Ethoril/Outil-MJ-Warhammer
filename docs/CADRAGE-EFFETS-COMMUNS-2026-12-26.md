# Cadrage et passation : liste d'effets commune aux quatre jeux (26/12/2026)

> **Lots 1 et 2 en ligne** depuis le 26/12 au soir, recharge comprise (outil 4.18.0, carte PR 14).
>
> **Lot 3 (Imperium) en ligne** depuis le 27/12 à 0 h 25 (outil 4.19.0, PR 11 ; carte PR 16). Détail : « Lot 3, réalisé », plus bas.
>
> **Lot 4 (L'Ombre, et « Se cabrer » de Warhammer) codé et testé, à publier sur un accord neuf de David, la carte d'abord** : branche
> `claude/project-thread-c73y5j` des deux dépôts. Le numéro de version de l'outil se choisit à la publication. Détail et points à
> vérifier : « Lot 4, réalisé », plus bas.
>
> **Lot 5 (L'Appel de Cthulhu), le dernier, codé et testé, à publier après le lot 4, sur un accord neuf de David, la carte d'abord** :
> branche `claude/project-thread-no58j2` des deux dépôts, qui contient le lot 4. Détail : « Lot 5, réalisé », plus bas.
>
> **Le chantier s'arrête ici** : ce qui reste (livres, déclencheurs absents, essais sur la tablette) est réuni dans « Ce qui reste », plus bas.
>
> Pour reprendre un effet : prototypes dans `/mnt/project-files/catalogue-arcane-jeux/` et `catalogue-arcane-warhammer-2/`, planches d'images et
> mesure du coût dans `/mnt/project-files/outils-arcane/`. Rythme 0,42, dégâts 4 s, impact à 400 unités au plus (`IMPACT_LIMIT`). Après une
> modification de la liste ou du contrat : `node tools/recopier-donnees-communes.mjs`, puis `--check`.

## Demande et choix de David

- 26/12 : « un overhaul de tous les effets et actions gérés par l'outil mj est nécessaire » (fusil à pompe absent de Cthulhu,
  visée absente des effets de Warhammer).
- Choix (carte de décision, 26/12, 18 h 33) : **« Liste commune, puis compléments »**. La refonte des moteurs de règles est écartée.
- Recensement complet : https://claude.ai/artifact/RpoNfwdHvuu6BWbJ7zVD5w
- Aucun accord de mise en ligne : `main` attend son feu vert, à chaque publication.

## Constat

- Seul Warhammer décrit ses coups et pouvoirs à la carte : `weaponFamilyOf` et `attackEffectOf` (`js/core/map-link.js`),
  `commandEffectsOf` (`js/core/map-link-effects.js`). Les trois autres n'envoient que l'issue et les dégâts
  (`attaqueDeLaRencontre` dans `cthulhu/`, `imperium/` et `ombre/projection-carte.js`).
- Les listes fermées sont écrites deux fois à la main : `ATTACK_DETAILS` et `POWER_MESSAGES`
  (outil, `js/core/map-link-protocol.js`), `ATTACK_WEAPONS` et sa suite (carte, `js/app/mjLink.js`, vers la ligne 395).
- Imperium : une attaque de zone (`attaquerZone`) ne montre que sa première cible ; `others` (contrat §9.3) existe déjà.

## Principe

1. **Une source unique** des effets : identifiant, nom français, message qui le porte (`fx.attack`, `fx.spell`, `fx.trait`,
   `fx.point`, action). Le protocole et la carte lisent cette liste au lieu de recopier la leur.
2. **Une table par jeu** relie ses armes, actions, traits et pouvoirs à un effet, ou à « aucun » avec une raison écrite.
3. **Un test par jeu** parcourt ses données et échoue sur toute entrée sans effet ni raison. C'est lui qui empêche les oublis.
4. **Les moteurs de règles ne changent pas**, sauf les règles manquantes du lot 5, page du livre à l'appui.

Réalisé au lot 1 :

| Quoi | Où |
|---|---|
| Liste commune (identifiant et nom français) | `js/data/effets-communs.js`, copiée dans la carte (`js/core/effets-communs.js`) par `tools/recopier-donnees-communes.mjs` |
| Trois sortes de lignes : `montre`, `attente` (avec le lot), `aucun` (avec la raison) | `js/core/rattachement-effets.js` |
| Tables des jeux | `js/data/effets-warhammer.js`, `cthulhu/`, `imperium/` et `ombre/effets-carte.js` |
| Tests | `tests/unit/chapeau/effets-communs.test.mjs` et `effets-couverture.test.mjs` ; dans la carte, `tests/arcane.test.mjs` exige un dessin par effet |

`map-link.js` lit déjà les groupes d'armes de Warhammer dans sa table. Celles des trois autres jeux ne servent qu'au test : les lots
3 à 5 les branchent. Chercher `attente(2,` ou `attente(3,` donne ce qui reste à faire dans un lot.

Limites du test : les sorts sont couverts par type (Warhammer) ou par tradition (L'Ombre), pas un par un ; les textes libres des
créatures (Traits d'Imperium, talents de L'Ombre) et les armes que le MJ ajoute à la main ne sont pas lus.

Les actions sans coup porté (viser, recharger, se couvrir, fuir…) demandent un message neuf entre l'outil et la carte. Vers la
tablette, réutiliser l'événement `fx` avec un nouveau `kind` : un nouveau **nom d'événement** au §7 du cahier des charges de la
carte demanderait l'accord de David.

## Lots

| Lot | Contenu | Attend |
|---|---|---|
| 1 (codé) | Liste commune, lecture par le protocole et la carte, contrat (deux copies), tests de couverture. Aucun changement visible. | rien |
| 2 (codé) | Warhammer : visée, dispersion, répétition, canon, baliste et catapulte, lance-feu, fronde, sarbacane, fouet séparé du filet, griffes et morsures, venin, soif de sang, étreinte glaciale, engloutissement, rechargement, couvert, désengagement, fuite, intimidation | lot 1 ; avis de David sur les dessins |
| 3 (codé) | Imperium : effets gardés par David, plus toutes les cibles d'une attaque de zone | lot 1, tri du catalogue |
| 4 (codé) | L'Ombre : effets gardés, plus rechargement et enrayement des armes (p. 102-103), notés mais non appliqués | lot 1, tri |
| 5 (codé) | Cthulhu : effets gardés, dessin au choix du MJ pour une arme créée, marques, renvoi d'une créature. Règles manquantes non codées : voir « Ce qui reste » | lot 1, tri ; livres pour les règles |

Avant le lot 2, présenter à David les dessins neufs de Warhammer dans une page à trier, comme les deux premiers catalogues.
Ceux qui existent déjà ailleurs (visée, dispersion, rafale, flammes, fronde, sarbacane, fouet, griffes, venin) se reprennent de
`/mnt/project-files/catalogue-arcane-jeux/`. À créer : canon, baliste, catapulte, soif de sang, étreinte, engloutissement.

Catalogue des trois autres jeux : 230 effets, tri fini le 26/12. Avis : `db_list`, slug `14f52b1d-9326-4887-b7ed-bb3c94f7ed5c`,
collection `avis`. Un effet sans avis n'est pas codé.

## Lot 3, réalisé (Imperium)

Effets gardés mais **sans déclencheur** dans l'outil : arme enrayée (aucune règle d'enrayage dans le moteur), couteau lancé (l'outil ne
sait pas le lancer), Régénération du Warp (mutation, p. 222 : le moteur ne rend pas la Blessure par tour). Le dessin existe côté carte.

À vérifier dans les livres (PC de David), propositions de Claude :

- couleurs des armes et formes des disciplines ;
- rapprochements : armes kroot = impulsion, bâton omnissien = plasma, armes à éclats = aiguilles, volkite = éradication, soudeuse à
  orage = arc, marteau Nemesis = force, servo-griffes = griffes, fusil long aeldari = tireur d'élite ;
- marques de Mourant, Neutralisé et Surchargé.

Armes sans dessin propre, faute de donnée (elles gardent le trait ou l'arc ordinaire) : chercher `aucun(` dans `imperium/effets-carte.js`,
chaque ligne porte sa raison. Grenades spéciales : écartées.

## Lot 4, réalisé (L'Ombre du Seigneur Démon)

- Carte : `arcaneTraditions.js` (32 traditions, les onze autres reprennent un domaine existant) et `arcaneDoom.js` (folie, douze démences,
  corruption, Marque des ténèbres, destinée, concentration, Traits, action épique, abri, mort explosive). Écran MJ inchangé.
- Outil : `ombre/effets-carte.js` (rattachement), `noterFait` dans `ombre/rencontre.js`, envoi dans `ombre/projection-carte.js`.
- Choix de l'abri (p. 51) ajouté à l'attaque : le moteur le connaissait, l'écran ne le proposait pas.
- « Montrer sur la carte » : pouvoirs du bestiaire et gestes que l'outil ne résout pas. Le bouton **montre seulement**, le MJ applique la règle.
- Corrigé au passage : un sort partait aussi comme un coup à 0 dégât ; annuler puis rétablir rejouait la dernière attaque ; un PJ qui
  agonise portait la marque du sommeil.
- Choix de Claude, faciles à changer : la créature ne se dévoile qu'à la première « Première vue » d'une créature effrayante ; une Corruption ne se
  montre que pour un PJ (choix de David pour Warhammer) ; des dégâts lancés juste après un sort réussi comptent comme les siens pour la mort ;
  « Décapitation » s'annonce avant le coup et vaut pour lui seul ; une attaque sans arme ni élément décrits garde le coup ordinaire.

À vérifier dans les livres (PC de David) :

- aspect et couleur des traditions de magie : des propositions, aucune source dans l'outil ;
- **visée** : aucune règle dans l'outil ; « Viser » n'a aucun effet de jeu ;
- « rechargement » et « Enrayé » (p. 102) : l'outil a les propriétés des armes, pas la règle ; les trois boutons montrent seulement ;
- signe de la Marque des ténèbres (p. 36) : neutre, inventé pour le dessin.

## Lot 5, réalisé (L'Appel de Cthulhu)

- Carte : `arcaneMythos.js` (arme à foudre de Yith et sa fonte, empalement, blessure grave, magie du Mythe, bourrasque, métamorphose, assaut
  mental, perte de SAN et trois folies). Les autres effets reprennent un dessin des lots 1 à 4. Aucun marqueur nouveau, écran MJ inchangé.
- Outil : `cthulhu/effets-carte.js` (rattachement), `noterFait` dans `cthulhu/rencontre.js`, envoi dans `cthulhu/projection-carte.js`.
- Envoyé tout seul : arme, abri, maladresse, empalement, blessure grave, rechargement, premiers soins, Chance, apparition, SAN, folie, mort.
- Au bouton, « Montrer sur la carte » : pouvoirs des créatures, sorts, visée, abri, enrayage, fonte. Il **montre seulement**, le MJ applique la règle.
- Marques posées par le MJ (en feu, empoisonné, à terre, entravé, sonné, aveuglé) et renvoi d'une créature. Un mourant porte la marque
  « Mourant » au lieu de celle du sommeil.
- Formulaire d'arme : « Effet sur la carte », quinze dessins (dispersion, rafale, lunette, explosif…) pour les armes absentes des données.
- Choix de Claude, faciles à changer :
  - une arme à feu sans choix tire des balles ;
  - une folie remplace le dessin de la perte de SAN ; 5 points ou plus d'un coup = perte lourde ;
  - les premiers soins se voient sur le blessé, l'outil ne sait pas qui soigne ;
  - la maladresse ne se voit que pour l'attaquant ;
  - mort par le feu ou le poison quand la victime en portait la marque ; un explosif démembre (dessin gardé par David) ;
  - une créature créée par le MJ propose tous les pouvoirs, rien ne dit lesquels sont les siens (cas du fantôme, sans profil dans l'outil).

## Ce qui reste, tous lots

**À chercher dans les livres (PC de David).** Rien n'a été inventé : sans page, la donnée reste absente.

| Jeu | À chercher | Où | Ce que cela débloque |
|---|---|---|---|
| Cthulhu | Armes du catalogue absentes des données (fusil de chasse et à pompe, fusil et carabine, mitraillette et mitrailleuse, dynamite et grenade, lance-flammes, arc et arbalète, armes lancées, fouet, tronçonneuse, décharge électrique) : compétence, dégâts, portée, cadence, capacité, seuil d'enrayage | Manuel du Gardien, p. 405 et suivantes | les ajouter à `cthulhu/donnees-depart.js`, avec `effet` |
| Cthulhu | Seuil d'enrayage et réparation | même tableau, et chapitre Combat | l'enrayage automatique ; aujourd'hui un bouton |
| Cthulhu | Viser : existe-t-elle, que donne-t-elle ? | chapitre Combat | la règle ; aujourd'hui un bouton |
| Cthulhu | Se mettre à couvert (en plongeant) ; manœuvres (saisir, désarmer, mettre à terre) | chapitre Combat | les résoudre ; aujourd'hui des boutons et des marques |
| Cthulhu | Rafales et plusieurs cibles, explosifs et leur rayon, dispersion selon la distance | chapitre Combat, p. 405 et suivantes | montrer toutes les cibles ; aujourd'hui une seule |
| Cthulhu | Magie : coût, jet, effets des sorts | chapitre Magie | un vrai lancement de sort ; aujourd'hui un bouton, un seul dessin |
| Cthulhu | Fonte de l'arme de Yith | p. 295 | la déclencher sur le jet |
| Cthulhu | Règles des pouvoirs : ghast, peuple serpent, polype volant, fantôme, loup-garou | p. 292, 304, 305, 337, 338 | les résoudre, et le profil du fantôme |
| L'Ombre, Imperium | Listes en fin des sections « Lot 3 » et « Lot 4 » | | |

**Effets gardés sans déclencheur automatique.** Cthulhu : ceux du bouton « Montrer sur la carte », les marques et le renvoi. Imperium : arme enrayée,
couteau lancé, Régénération du Warp. L'Ombre : visée, rechargement, enrayement et pouvoirs du bestiaire.

**À David, sur la vraie tablette** : fluidité et revue des effets, lot par lot ; icônes de Mourant, Neutralisé et Surchargé à confirmer.

## Recharge et Tests saisis à la main (Warhammer, lot 2)

**Choix de David (26/12)** : dans le lot Warhammer, en **gardant les Tests**. Son adaptation du 25/10 reste en vigueur (F-L06-1064,
D-RECHARGE-01) : on compte des degrés de réussite, pas les Actions du livre V5. Ce n'est pas un écart à corriger.

- Recharge X demande X DR **cumulés**, sur autant de rounds qu'il faut : Recharge 2 se fait en une réussite à +2 DR, ou en plusieurs Tests.
- Un Test réussi rapporte **ses DR, avec 1 au minimum** : +0 DR = 1, +1 DR = 1, +2 DR = 2. Un échec n'ajoute rien et ne retire rien.
- Un Test par Action du Tour : recharger dépense l'Action, ce que l'outil ne compte pas aujourd'hui.
- Le Test a sa case de dé et son bouton « Lancer », au lieu de la réussite ou de l'échec choisis à la main.
- La carte montre la recharge : jauge d'une case par DR demandé.

Réalisé, jauge sur la carte comprise (`fx.action`, contrat §9.9) :

- Gain d'un Test : `v5ReloadGain` (`js/core/v5-reloading.js`), seule source du calcul, lue aussi par le Griffonsfoot et l'arquebuse à
  salve (`v5-combat-fumbles.js`) : ils portent la même Recharge X et suivaient la même règle du 25/10.
- Test résolu depuis son d100 : `rolledTest` et `reloadTestSpec` (`js/core/v5-rolled-test.js`), score par `weaponSkillFor`
  (`js/core/equipment.js`), demandé au MJ si la fiche ne le donne pas. Case de dé commune : `js/ui/test-roll.js`.
- Le Test est l'Action du Tour : refusé hors du Tour du tireur ou si l'Action est dépensée, inscrit même raté, il met fin à une Visée.
  Commencer la recharge ne coûte rien. Un ↶ rend tout.
- Tests : `tests/unit/combat/recharge-dr-cumules.test.js`, `tests/recharge-lancer-browser.mjs`.
- Même case de dé ajoutée à sept autres Tests que la première recherche avait manqués : Calme de la Bénédiction de Protection, Calme
  de la chute par Croche-pied, Crachat venimeux, Décharge du Gargantuan (deux Tests), Dague funeste, Initiative de l'Attaque rapide.

Les quatre autres Tests validés par David, équipés de la case de dé ; la liste reste, pour saisir une issue à la main. Trouvés ailleurs dans Warhammer, par recherche dans `js/ui` :

| Test | Où |
|---|---|
| Résistance, choc après amputation | `js/ui/workspace-view.js`, vers la ligne 3359 |
| Calme contre une attaque (réduction de dégâts) | `js/ui/resolution-panel.js`, vers la ligne 1106 |
| Force Mentale du Vortex | `js/ui/resolution-panel/magic.js`, vers la ligne 616 |
| Sociabilité, sort à option critique (`magicApoCriticalTest`) | `js/ui/v5-spell-options.js`, vers la ligne 537 |

Dans l'écran de jeu, tout champ dont le libellé nomme un dé (« d100 ») reçoit déjà « Lancer » (`js/ui/dice-buttons.js`) : le défaut
ne touche que les Tests saisis par une liste.

## Critères d'acceptation

1. Retirer une ligne de la table d'un jeu fait échouer son test de couverture ; ajouter une arme sans effet aussi.
2. Modifier la liste d'un seul côté fait échouer le contrôle de copie.
3. Lot 1 : les messages de Warhammer sont identiques avant et après, champ par champ, sur les tests existants.
4. Champs facultatifs seulement : un ancien outil ou une ancienne carte continue de marcher ; la version du contrat reste 3.
5. La carte ne reçoit jamais un nom d'arme ou de sort à interpréter ; une donnée absente reste absente.
6. Règles du rendu Arcane inchangées : aucune fuite de pion caché, rien à l'aperçu ni à l'annulation, écran du MJ inchangé,
   rythme 0,42, dégâts 4 s.
7. Chaque test neuf est muté et vu rouge. Suites complètes vertes, une fois, à la fin de chaque lot.
8. Publication : carte d'abord, puis outil, sur accord de David.

## À ne pas refaire

- Grenades spéciales d'Imperium et ambiance sonore : écartées par David pour l'instant.
- Symboles des dieux : aucun sans source dans un livre. Corruption gagnée : PJ seulement.
- 251 sorts Warhammer sur 449 n'ont pas de forme reconnue par `spellFormOf`. Beaucoup sont narratifs : dans la table, « aucun » avec
  une raison suffit.

## Commandes

- Tests ciblés : `node --test tests/unit/<dossier>/<fichier>.test.js` ; suite : les deux commandes de `CLAUDE.md`.
- Carte : tests ciblés, puis porte complète sur GitHub par demande de fusion.
