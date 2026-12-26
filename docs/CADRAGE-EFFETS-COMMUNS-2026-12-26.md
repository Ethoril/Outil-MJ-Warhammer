# Cadrage et passation : liste d'effets commune aux quatre jeux (26/12/2026)

> **Reprise** : rien n'est codé. Dépôts à jour sur `main` au 26/12 (outil c5b7ccb, carte ab2550d). Ce plan est sur la branche
> `claude/project-thread-hcjojz` de l'outil. Prochaine étape : lot 1, faisable tout de suite.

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

Proposition technique, à confirmer au lot 1 : `js/data/effets-communs.js` dans l'outil, copié dans la carte par le même
mécanisme que `donnees-communes.js` (`tools/recopier-donnees-communes.mjs`, avec `--check`). Fichier à part : la copie des fiches
n'en a pas besoin. Le fichier neuf de la carte s'inscrit dans `ARCHITECTURE.md` §1 et se signale à David.

Les actions sans coup porté (viser, recharger, se couvrir, fuir…) demandent un message neuf entre l'outil et la carte. Vers la
tablette, réutiliser l'événement `fx` avec un nouveau `kind` : un nouveau **nom d'événement** au §7 du cahier des charges de la
carte demanderait l'accord de David.

## Lots

| Lot | Contenu | Attend |
|---|---|---|
| 1 | Liste commune, lecture par le protocole et la carte, contrat (deux copies), tests de couverture. Aucun changement visible. | rien |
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

**Choix de David (26/12) : « Oui, dans le lot Warhammer ».** Recharge conforme au livre et comptée dans le tour, effet sur la carte,
« Lancer » sur les autres Tests saisis à la main.

Question de David (26/12) : « un perso qui recharge son arbalète on le gère comment dans les deux outils ? » Aujourd'hui l'outil
suit la recharge et bloque le tir tant qu'elle n'est pas finie (`reloadPanel` dans `js/ui/workspace-view.js`,
`js/core/v5-reloading.js`), mais :

1. le Test de recharge se choisit à la main (« Réussite » ou « Échec », puis DR), sans case de dé ni bouton « Lancer » ;
2. l'outil ne compte pas la recharge dans l'Action du Tour ;
3. la carte n'en montre rien, et le catalogue Warhammer n'a pas d'effet de recharge.

⚠ **Écart de règle à trancher par le livre.** La fiche du mot-clé Recharge X (`js/data/reference-source-csv/Mots Clés Armes et
Armures.csv`, V5, livre de base EN p. 305) dit : dépenser X **Actions**, une de moins pour une arme À répétition à qui il reste
des tirs. Elle ne parle d'aucun Test ; le Test étendu à X DR est la règle V4 (p. 299). Le moteur, lui, avance d'un succès par
Test réussi. Lire la p. 305 sur le PC de David **avant** d'ajouter un bouton « Lancer » : si la fiche dit vrai, le point 1 devient
« une Action = un cran », sans dé. Les armes de siège ou de suppléments V4 restent à l'arbitrage du MJ.

Même saisie à la main (réussite ou échec, parfois DR) trouvée ailleurs dans Warhammer, par recherche dans `js/ui` :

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
