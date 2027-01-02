# Gros fichiers : quoi découper, quand, et quoi laisser

À lire avant un chantier qui passe sur l'un des fichiers ci-dessous. Décision du MJ (28/12/2026) : suivre l'[audit du 28/12/2026](https://claude.ai/artifact/HsuMoa19AXBjLA21CyKiY2), fait sur la 4.22.1. Les lignes sont celles de ce jour.

## Règles

- Pas de chantier de découpage : on découpe **au passage**, quand un chantier modifie déjà la zone concernée.
- Un rôle par fichier. La taille seule n'est pas une raison de couper.
- Avant de couper, retirer le code mort et les copies.
- Le déplacement se fait dans un commit séparé, **avant** la nouveauté, texte inchangé.
- Chaque fichier créé s'ajoute à la liste de `sw.js` (14 des 32 fusions en conflit depuis le 8 novembre y touchaient).

## Fait

`cthulhu/app.js` (2 611 lignes, 1 286 après) : `ui-preparer.js`, `ui-attaques.js`, `ui-magie.js`, `ui-commun.js`, et au socle commun `js/ui/zone-des.js`, `js/ui/journal.js`.
`lancerInterface` et la ligne `exigerConnexion(undefined…` restent dans `app.js` : `tests/unit/audit-2112/page-jeu.helper.mjs` réécrit ce texte.
`imperium/app.js` (2 149 lignes, 1 408 après, lot im-lot2 de la refonte d'Imperium) : `ui-preparer.js` (`creerPreparer`, plus les libellés que partage Jouer) et `ui-jouer.js` (`creerJouer` : participants, zones, décisions, action, outils). Même convention que Cthulhu : contexte passé en paramètre, `lireEtat()` pour la séance. Restent dans `app.js` : `lancerInterface`, la ligne `exigerConnexion(undefined…`, `CHAMPS_VEHICULE`, `rendreJouer`, Campagne, Bibliothèque et les événements.
`imperium/app.js` (1 631 lignes, 1 588 après, lot im-lot7) : `ui-campagne-panneau.js` (`creerPanneauCampagne` : `rendreCampagne`, `enregistrerPatron`, brouillons du Patron et de la Subtilité), et les douze rendus de blocs de `ui-campagne.js` exportés. Restent dans `app.js` : `CHAMPS_ZONES_CAMPAGNE`, `BOUTON_ZONE`, `jouerCampagneSaisi` et les `case` de Campagne.

## À découper au passage

| Fichier | Lignes | Quand | Quoi |
|---|---|---|---|
| `imperium/app.js` | 1 596 | À son lot de refonte d'écran | Préparer, le rendu de Jouer et le panneau Campagne sont sortis ; Jouer, Préparer et Campagne (`ecran-campagne.js`, lot 8) sont sur le socle commun (`js/ui/socle-ecran.js`) |
| `js/core/store.js` | 6 689 | Un chantier sur l'une des sept zones | Sept zones de règles (magie, divin, corruption, mort, ressources, créatures, résolution), environ 2 700 lignes, une à une. La sauvegarde et la synchro restent ensemble |
| `imperium/rencontre.js` | 4 677 | Un chantier sur l'une des quatre zones | Corruption, montures, psychique, véhicules. Tour, tir, mêlée et zones s'appellent entre eux et restent |
| `js/ui/workspace-view.js` | 4 300 | Un chantier sur la résolution ou la cible | D'abord une seule fonction « changer de cible » (écrite trois fois) ; ensuite seulement, le contrôleur de résolution |
| `js/main.js` | 2 509 | Prochain travail sur l'initiative ou la surprise | La saisie d'initiative, environ 550 lignes |

La zone de dés et le journal sont au socle commun (`js/ui/zone-des.js`, `js/ui/journal.js`) depuis le lot 1 de la refonte d'Imperium ; ils n'importent rien d'un jeu (gardé par `tests/unit/cthulhu/modules-ecran.test.mjs` et `tests/unit/chapeau/modules-communs.test.mjs`).

**Tests à adapter d'abord** : ils lisent le texte source et resteraient verts sans plus rien contrôler si le code déménageait.
- `imperium/rencontre.js` : `tests/unit/chapeau/effets-couverture.test.mjs` (liste des actions exportées).
- `js/core/v5-spell-contracts.js` : `tests/unit/magie/lancement-focalisation.test.js` (deux lectures).

## À laisser tels quels

| Fichier | Lignes | Pourquoi |
|---|---|---|
| `js/core/v5-spell-contracts.js` | 3 973 | Du code qui bouge peu. Trois étapes nettes, à séparer seulement si un chantier ajoute des sorts à règle propre |
| `js/ui/resolution-panel.js` | 3 888 | Bien couvert par les tests. Une nouvelle famille de circonstances va dans son propre module, comme la magie |
| `cthulhu/rencontre.js` | 3 377 | Un seul rôle, le moteur |
| `js/ui/workspace.css` | 2 825 | L'ordre des règles compte : le couper changerait l'aspect. 57 valeurs déjà écrasées à retirer au passage (compte non revérifié) |
| `imperium/campagne.js` | 2 669 | 40 % de tables de livres, à sortir vers `imperium/donnees/` au prochain livre ajouté |
| `js/core/resolution.js` | 2 639 | Ses étapes se passent 40 à 70 valeurs : couper ne simplifierait rien |
| `ombre/rencontre.js` | 2 151 | Un seul rôle |
| `imperium/vehicules.js` | 1 782 | Un seul rôle, peu modifié |
| `js/core/v5-divine-store.js` | 1 699 | Un seul rôle, 147 petites fonctions |

## Copies entre les trois jeux

- **À mettre en commun** : l'envoi des gestes à la carte (une trentaine de lignes), le brouillon de Préparer. Le journal et la zone de dés y sont déjà (`js/ui/`), à brancher sur L'Ombre.
- **À laisser par jeu** : ordre du tour, blessures et mort, effets, jets attendus. Les livres ont des règles différentes.
