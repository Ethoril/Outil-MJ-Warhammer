# Outil MJ — Warhammer (v4.24.0)

Un assistant de combat et de campagne pour meneur de jeu, dans le navigateur. Il tient l'initiative, résout les attaques, les sorts et les blessures selon les règles du livre, et garde l'état de chaque personnage d'une séance à l'autre. Le meneur saisit les dés lancés à la table, ou laisse l'outil les lancer.

Né pour **Warhammer Fantasy**, il couvre aujourd'hui quatre jeux de rôle. Il est entièrement en français.

**[Ouvrir l'outil](https://ethoril.github.io/Outil-MJ-Warhammer/)** (connexion avec un compte Google) · [Nouveautés](#nouveautés) · [L'essayer chez soi](#lessayer-chez-soi)

![Un combat de Warhammer : l'ordre du tour en haut, l'attaquant à gauche, la résolution au centre, la cible à droite](docs/images/combat-warhammer.webp)

## À quoi il sert

Un combat de Warhammer demande au meneur de suivre l'initiative, les états, les bonus de situation, les coups critiques, les rechargements, les montures et une dizaine d'exceptions par arme. L'outil s'en charge :

- **Il calcule, le meneur décide.** Chaque résultat est proposé avec le détail du calcul, puis appliqué d'un clic. Tout s'annule.
- **Les dés restent à la table.** Chaque jet a sa case : on y tape le résultat du vrai dé, ou on clique « Lancer ».
- **Les règles viennent des livres.** Les données de jeu indiquent leur livre et, le plus souvent, la page.
- **Rien ne se perd.** La séance est enregistrée en continu, reste utilisable sans réseau, et suit le compte d'un appareil à l'autre.

L'outil est fait pour l'écran du meneur, pas pour celui des joueurs. Ceux-ci voient la partie sur la [carte](#avec-la-carte-des-joueurs).

## Les quatre jeux

| Jeu | Ce que l'outil gère | Contenu consultable |
|---|---|---|
| **Warhammer Fantasy** (4ᵉ édition, combat et magie V5) | Mêlées, tir, montures, critiques, magie, prières, corruption, poursuites, soins et séquelles | Plus de 1 100 profils et gabarits, environ 450 sorts, 200 bénédictions et miracles |
| **L'Appel de Cthulhu** (7ᵉ édition) | Mêlée, armes à feu et rafales, explosifs, santé mentale et folie, sorts, premiers soins | Armes du Manuel du Gardien, 20 sorts |
| **Imperium Maledictum** | Combat par zones, pouvoirs psychiques et périls du Warp, véhicules, corruption, activités entre missions | 119 profils, 91 pouvoirs et 35 véhicules, tirés de six livres |
| **L'Ombre du Seigneur Démon** | Tours rapides et lents, afflictions, magie, folie et corruption, talents des voies | 375 créatures, près de 1 400 sorts |

On passe d'un jeu à l'autre par le menu « Jeu ». Warhammer est le plus complet ; les trois autres ont leur propre page et leurs propres sauvegardes.

## Comment ça marche

L'espace Warhammer s'organise en quatre onglets, qui suivent le déroulement d'une partie :

1. **Préparer** : on réunit les personnages et les adversaires, depuis le bestiaire, à la main, ou par import [JSON](docs/IMPORT_PROFILS_JSON.md) ou [texte](docs/IMPORT_PROFILS_TEXTE.md). On compose les rencontres à l'avance.
2. **Jouer** : on mène le combat. On choisit une action et une cible, on saisit les dés, l'outil montre l'issue, on applique.
3. **Campagne** : le temps passe, les blessures guérissent, les maladies évoluent.
4. **Bibliothèque** : règles, créatures, équipement, talents, sorts et prières, avec recherche.

Quelques raccourcis : `1` à `4` changent d'onglet, `N` passe au tour suivant, `D` place le curseur sur le jet d'attaque, `Ctrl+Z` (ou `⌘Z`) annule.

### Avec la carte des joueurs

L'outil se relie à [RPG Map Display](https://github.com/Ethoril/rpg-map-display), une carte tactique que les joueurs manipulent sur une tablette. L'outil envoie les pions, leurs blessures, leurs états et l'ordre du tour. La carte montre les attaques, les sorts et les morts, et renvoie les distances et les contacts. Les deux doivent être ouverts dans le même navigateur, sur la même machine.

La carte est facultative : l'outil fonctionne seul.

### Vos données

- Chaque compte Google a son espace, que les autres comptes ne peuvent pas lire.
- Une copie reste dans le navigateur. Une fois le compte ouvert sur un appareil, on peut jouer hors ligne ; l'envoi repart au retour du réseau.
- Si deux appareils ont avancé chacun de leur côté, l'outil demande quelle version garder.
- La séance s'exporte dans un fichier, et les versions précédentes se restaurent.

## À savoir avant de l'utiliser

- C'est un **projet personnel**, écrit pour un seul meneur et sa table. Il est public, mais sans assistance ni garantie de stabilité.
- Il **ne remplace pas les livres**. Certaines règles restent à la main du meneur ; l'outil les rappelle alors sans les appliquer.
- Il est conçu pour un écran d'ordinateur. **Chrome** et **Edge** sont les navigateurs utilisés et testés. **Brave** bloque la connexion Google.
- L'envoi de l'état des personnages vers leurs fiches en ligne ne sert qu'à la table de l'auteur.

## Nouveautés

L'historique complet, version par version, est dans [docs/SUIVI_EVOLUTION.md](docs/SUIVI_EVOLUTION.md).

### Janvier 2027

- **4.24** : nouvel écran pour Imperium, sur le modèle de Warhammer et de Cthulhu. Jouer, Préparer et Campagne tiennent dans la fenêtre, une action à la fois, et la cible se choisit d'un clic.

### Décembre 2026

- **4.23.1** : corrections d'affichage, surtout sur téléphone et petits écrans, et dans Warhammer le jet d'incident de magie reste dans son panneau.
- **4.23** : nouvel écran pour Cthulhu, sur le modèle de Warhammer. Tout le combat tient dans la fenêtre, la cible se choisit d'un clic, et la réserve de profils se cherche et se filtre.
- **4.23** : dans L'Ombre, un personnage tombé inconscient peut enfin se réveiller, d'un clic, en combat ou entre deux rencontres, et le MJ peut épargner un PNJ.
- **4.23** : dans Warhammer, « Terminer le combat » referme la rencontre, qui peut être relancée aussitôt.
- **4.22.1** : dans Warhammer, les noms des cibles restent entiers après « Calculer », et plus aucun bouton de la résolution n'est coupé sur un petit écran d'ordinateur.
- **4.22** : Cthulhu gagne la surprise, les pannes d'armes, les manœuvres, les explosifs, les rafales et 20 sorts. Rechargement et armes enrayées dans L'Ombre.
- **4.18 à 4.21** : les armes, pouvoirs et sorts des quatre jeux ont leurs effets sur la carte. Imperium est relu contre ses livres.
- **4.17** : Imperium hors combat, avec le repos, les activités entre missions et l'état des personnages gardé après la rencontre.
- **4.16** : la carte montre avec quoi l'on frappe, les sorts, les prières et les capacités des créatures.
- **4.14** : Cthulhu, Imperium et L'Ombre suivent le compte d'un appareil à l'autre, comme Warhammer.
- **4.12 et 4.13** : armes de l'Inquisition, grenades et lames démoniaques dans Imperium.
- **4.11** : auras de lumière, de ténèbres ou d'effet autour d'un pion.
- **4.10** : ralliement, intimidation, effets à la mort et gabarits de créatures dans Warhammer.
- **4.9** : supplément *Reikland Miscellanea*, soit 49 sorts et 10 profils.
- **4.7** : option « Retenir son coup » et explication des termes de règle au survol.
- **4.6** : connexion Google obligatoire pour les quatre jeux.
- **4.5** : arrivée de **L'Ombre du Seigneur Démon**.
- **4.4** : l'ordre du tour s'affiche sur la tablette des joueurs.
- **4.3** : Imperium s'étend à ses suppléments : pouvoirs psychiques, véhicules, campagne.

### Novembre 2026

- **4.2** : arrivée d'**Imperium Maledictum**.
- **4.1** : arrivée de **L'Appel de Cthulhu**.
- **4.0** : écran de combat entièrement refait, qui tient sans défilement.
- **3.50** : poursuites selon le livre de base V5.
- **3.43 à 3.47** : espace Campagne, soins entre les rencontres.
- **3.39 à 3.41** : plateau des mêlées, montures, liaison avec la carte.

### Avant

- **Octobre 2026** : fiches des personnages, magie et prières V5, bestiaire tiré des suppléments, combat aligné sur le livre de base V5.
- **Novembre 2025** : première version, un simple gestionnaire de combat.

## L'essayer chez soi

L'outil est un site statique : ni compilation, ni installation. Il suffit de servir le dossier et d'y brancher votre propre projet Firebase.

```bash
git clone https://github.com/Ethoril/Outil-MJ-Warhammer.git
cd Outil-MJ-Warhammer
python -m http.server 8080
```

Puis ouvrir <http://localhost:8080>. L'outil s'ouvre après une connexion Google, et la configuration fournie est réservée au site de l'auteur. Pour votre propre copie, créez donc un projet Firebase (connexion Google et Realtime Database), mettez sa configuration dans [js/core/firebase-config.js](js/core/firebase-config.js) et déployez les règles de [firebase.database.rules.json](firebase.database.rules.json).

## Sous le capot

JavaScript sans framework ni étape de compilation, installable comme une application. Les règles de jeu sont séparées de l'affichage et couvertes par des tests automatiques, lancés sur chaque demande de fusion.

| Dossier | Contenu |
|---|---|
| `js/core/` | Règles de Warhammer, sauvegarde, synchronisation, liaison avec la carte |
| `js/data/` | Bestiaire, sorts, prières, talents, équipement |
| `js/ui/` | Écrans |
| `cthulhu/`, `imperium/`, `ombre/` | Les trois autres jeux |
| `tests/` | Tests des règles et parcours dans un navigateur |
| `docs/` | Spécifications, rapports et historique |

Pour lire ou modifier le code, commencer par [docs/DEVELOPPEMENT.md](docs/DEVELOPPEMENT.md).

## Droits

Projet de fan, non officiel, sans lien avec les éditeurs des jeux cités. Les noms, marques et contenus de ces jeux appartiennent à leurs propriétaires.

Aucune licence n'est déclarée pour le code : il est lisible, mais sa réutilisation demande l'accord de l'auteur. Les bibliothèques Firebase embarquées gardent [leur licence](vendor/firebase/LICENSES.md).
