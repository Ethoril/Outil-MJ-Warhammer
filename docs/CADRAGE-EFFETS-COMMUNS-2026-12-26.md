# Cadrage et passation : liste d'effets commune aux quatre jeux (26/12/2026)

> **Reprise (26/12, 18 h 57)** : lot 1 codé et testé, **pas en ligne**. David a choisi « Attendre le lot 2 » : les deux sortent ensemble,
> la carte d'abord, sur un nouvel accord. Demandes de fusion ouvertes, à ne pas fusionner : carte PR 14, outil PR 10. Le lot 2 continue
> sur la même branche, `claude/project-thread-jmutw6`, dans les deux dépôts (`git fetch`, puis partir de `origin/claude/project-thread-jmutw6`).
>
> **Fait (26/12, au soir)** : la partie « Recharge et Tests saisis à la main » ci-dessous, sans aucun dessin, pas en ligne, réunie dans la
> PR 10.
>
> **Lot 2 à coder (26/12, 19 h 26)** : David a gardé les 25 dessins de Warhammer, sans remarque ; ceux des trois autres jeux sont gardés
> aussi, dont quatre refaits (lots 3 à 5). Cela ne vaut pas accord de mise en ligne.
> - Dessins, hors du dépôt : `/mnt/project-files/catalogue-arcane-warhammer-2/jeux.js` (neufs) et `autres-jeux.js` (repris) ; trois autres
>   jeux : `/mnt/project-files/catalogue-arcane-jeux/jeux.js` et `effets-jeux.js`. Prototypes d'écran, à adapter à la carte, pas à copier.
>   Page : https://claude.ai/artifact/1jc2jc4fTivgA3f4X4CcqN
> - Reste à faire : les lignes `attente(2, …)` de `js/data/effets-warhammer.js`, dont le pavois planté (`v5-pavise-deployment`).
> - Jauge de recharge : elle a besoin des DR déjà cumulés, du gain du Test et du total demandé.
> - Désengagement, fuite et cornes : le déplacement du pion n'existe que dans la démonstration ; la carte ne déplace rien d'elle-même.
> - Engins de siège : dessinés devant le tireur le temps du tir. Rythme 0,42, dégâts affichés 4 s.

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
| 2 | Warhammer : visée, dispersion, répétition, canon, baliste et catapulte, lance-feu, fronde, sarbacane, fouet séparé du filet, griffes et morsures, venin, soif de sang, étreinte glaciale, engloutissement, rechargement, couvert, désengagement, fuite, intimidation | lot 1 ; avis de David sur les dessins |
| 3 | Imperium : effets gardés par David, plus toutes les cibles d'une attaque de zone | lot 1, tri du catalogue |
| 4 | L'Ombre : effets gardés, plus rechargement et enrayement des armes (p. 102-103), notés mais non appliqués | lot 1, tri |
| 5 | Cthulhu : effets gardés, plus armes manquantes, mise à couvert, manœuvres, visée si le livre la donne | lot 1, tri, pages du Manuel du Gardien (PC de David) |

Avant le lot 2, présenter à David les dessins neufs de Warhammer dans une page à trier, comme les deux premiers catalogues.
Ceux qui existent déjà ailleurs (visée, dispersion, rafale, flammes, fronde, sarbacane, fouet, griffes, venin) se reprennent de
`/mnt/project-files/catalogue-arcane-jeux/`. À créer : canon, baliste, catapulte, soif de sang, étreinte, engloutissement.

Catalogue des trois autres jeux : 230 effets, en cours de tri. Avis : `db_list`, slug `14f52b1d-9326-4887-b7ed-bb3c94f7ed5c`,
collection `avis`. Un effet sans avis n'est pas codé.

## Recharge et Tests saisis à la main (Warhammer, lot 2)

**Choix de David (26/12)** : dans le lot Warhammer, en **gardant les Tests**. Son adaptation du 25/10 reste en vigueur (F-L06-1064,
D-RECHARGE-01) : on compte des degrés de réussite, pas les Actions du livre V5. Ce n'est pas un écart à corriger.

- Recharge X demande X DR **cumulés**, sur autant de rounds qu'il faut : Recharge 2 se fait en une réussite à +2 DR, ou en plusieurs Tests.
- Un Test réussi rapporte **ses DR, avec 1 au minimum** : +0 DR = 1, +1 DR = 1, +2 DR = 2. Un échec n'ajoute rien et ne retire rien.
- Un Test par Action du Tour : recharger dépense l'Action, ce que l'outil ne compte pas aujourd'hui.
- Le Test a sa case de dé et son bouton « Lancer », au lieu de la réussite ou de l'échec choisis à la main.
- La carte montre la recharge (effet à créer, absent du catalogue Warhammer).

Réalisé (seul l'effet sur la carte reste à faire) :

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
