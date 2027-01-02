# Spec et plan · Refonte de l'écran d'Imperium Maledictum sur le socle commun

02/01/2027. Chantier validé par David (suite annoncée de la [refonte de Cthulhu](../refonte-cthulhu/spec.md), § 6 « Ensuite »).
Relevé des fonctions (CA5) : [releve-fonctions.md](releve-fonctions.md). Aucune maquette neuve : la grille est celle de Cthulhu.

## 1. Constat (4.23.1, fenêtre de 1440 × 800)

Rencontre mesurée : douze combattants, soit deux PJ (Acolyte, Livre de base p. 334, et un psyker, profils de
`tests/imperium-rencontre` et `tests/imperium-attentes`) et dix PNJ de la réserve de départ : quatre Gangers (p. 340), deux
Cultistes, Exécuteur (p. 327), Chasseur de primes et Chef de gang (p. 342), Chef de culte. Aucun test d'Imperium n'utilise de
PNJ de scénario publié : ce sont les profils du bestiaire du Livre de base, déjà employés par les parcours. Rencontre produite
par le moteur puis chargée par « Charger un fichier » (méthode de `tests/imperium-attentes.browser.mjs`), round 1 commencé.
Script jetable `tmp/mesure-imperium.mjs`, lancé sous `timeout 120` ; il deviendra le test de mesure au lot 3.

| Écran | Hauteur de page |
|---|---|
| Jouer, au tour du Chasseur de primes | **3 619 px** (4,5 écrans) ; « Passer le tour » à 1 544 px ; 282 commandes dans le panneau |
| Jouer, quatre domaines ouverts | **9 338 px** (Corruption seule : 4 743 px) |
| Préparer (réserve de départ, deux PJ) | **2 028 px** ; 110 commandes ; même hauteur rencontre en cours |
| Campagne (hors périmètre) | 3 937 px |
| Bibliothèque | 800 px, rien ne défile |
| Warhammer, à vingt combattants ; Cthulhu 4.23, à douze | 800 px |

Causes : le tableau des participants fait à lui seul **3 261 px** (chaque ligne porte ses états, son Destin, sa zone, ses
critiques, ses boutons) ; l'action affiche à la fois mêlée, tir, explosion, tactique, soins et fin de tour (1 398 px), suivis des
tests libres et opposés (662 px) puis des quatre domaines ; la cible se rechoisit dans chaque liste ; l'en-tête fait 88 px.

## 2. Repris du socle (`js/ui/socle-ecran.js`, `.css`) et de l'écran de Cthulhu

1. **Grille fixe à cinq zones** (`data-zone` : frise, acteur, centre, droite, bas), `grilleHtml`, en-tête de 52 px et menu « ⋯ ».
2. **Frise** (`friseHtml`) dans l'ordre d'initiative `r.ordre` : tour en cours, Blessures, marque « à décider ». Un clic
   ouvre la fiche (`montrerFiche`) sans changer le tour ni la cible.
3. **Cible choisie d'un clic** (`cartouchesHtml`) ; reportée dans les listes existantes `#melee-cible`, `#tir-cible`,
   `#soins-cible` et celles de `ciblesDomaines` (`ui-domaines.js`), qui restent dans la page.
4. **Barre d'actions** (`barreActionsHtml`, `montrerBloc`) : un seul bloc du centre montré, les autres cachés avec leurs saisies.
5. **« À décider »** (`decisionsHtml`) toujours visible.
6. **Préparer** sans défilement : listes défilant dans leur case, `filtresHtml` et `appliquerFiltre` pour la réserve et les armes.
7. Aide de test `tests/helpers/ecran-jeu.mjs` (`au`, `cibler`) pour les parcours navigateur.

## 3. Propre à Imperium (module neuf `imperium/ecran-jouer.js`, fonctions pures, comme `cthulhu/ecran-jouer.js`)

- **Fiches** : chaque ligne `#participants tr[data-participant]` *devient* la fiche, inchangée dans son contenu et ses
  identifiants (`#zone-p-<id>`, `#etat-add-<id>`, `#destin-effet-<id>`…) ; le tableau est logé dans la zone acteur et
  une seule ligne y est montrée, disposée en colonne par la feuille de style. `imperium-rencontre`, `imperium-extension` et les
  trois parties de `recette-imperium-v2` visent `#participants tr[data-participant…]`.
- **Frise** : Blessures x/max, critiques « n à traiter », Destin des PJ, Charge Warp d'un psyker ; le rôle (Troupe, Élite,
  Chef) en petit.
- **Barre du haut** : round, Supériorité et ses boutons ± (déplacés d'« État de la rencontre »), Annuler, Rétablir,
  « Passer le tour » (`#fin-tour`, libellé gardé), « Terminer la rencontre ». Quatre onglets gardés (Préparer, Jouer,
  Campagne, Bibliothèque). Abandon, jeu, thème et Fichiers dans « ⋯ ».
- **Zones** : cartouches groupés par zone (`r.zones`), badge d'engagement sur le cartouche ; le bloc « Zones » reçoit traits
  de zone, nuages, engagements (`rendreZones`, tel quel).
- **Cartes d'action** : Mêlée, Tirer (absente sans arme à distance, comme aujourd'hui), Explosion (attaque de zone et mine
  cérébrale), Tactique, Soins, Test (libre et opposé), Psychique, Corruption, Montures, Véhicules, Zones, Rencontre (options
  actives, commencer), Journal. Les domaines suggérés par `proposerDomaines` portent une marque sur leur carte ; chaque
  `details.domaine[data-domaine]` est logé dans son bloc, ouvert quand le bloc est montré (`ouvrirDomaine` inchangé).
- **« À décider »** : les sept attentes du moteur (`egalite-init`, `inversion`, `egalite`, `relance-scroll`,
  `tir-en-melee`, `entree-zone`, `forger-ame`), le cadre `#decision` relogé tel quel, et les dés demandés par
  le passage de tour (zone `tour`). Pendant une attente, les commandes hors `#decision` restent désactivées, comme
  aujourd'hui (le moteur l'exige).
- **Fiche de la cible** en lecture : Blessures, armure, états, engagement, zone ; « Voir sa fiche ».
- Identité visuelle d'Imperium gardée (`imperium.css`).

## 4. Écarté, et pourquoi

| Élément | Raison |
|---|---|
| `creerZoneDes` et `journalHtml` communs, branchés sur Imperium | Imperium sonde ses dés par plan (`sondeAction`, `plan.champs`, clés) et non par demandes ; son journal filtre par round et affiche R0. Les brancher serait réécrire deux blocs qui marchent. Le lot 1 les met en commun pour Cthulhu et L'Ombre ; Imperium garde `majDesZones` et `rendreJournal` |
| Plateau des mêlées et « Charger » de Warhammer | Imperium modélise des paires engagées et des zones : badge et bloc « Zones » suffisent |
| Agir hors de son tour | évolution du moteur ; « Prendre l'initiative » reste l'action tactique existante |
| Critiques à traiter dans « À décider » | le moteur ne l'exige pas : compte affiché sur la frise et la fiche |
| Découpage du bloc Corruption (4 743 px) en sous-blocs | serait une réorganisation nouvelle ; il défile dans sa case (exception CA1) |
| Refonte de Campagne (3 937 px) et de Bibliothèque | hors de Jouer et Préparer ; Bibliothèque ne défile pas. Campagne : question à David |
| Scène d'enquête, jauges de SAN | n'existent pas dans Imperium |

## 5. Critères d'acceptation

- **CA1** À 1440 × 800, douze combattants, ni la page ni une zone de Jouer ne défile à chaque étape : composer, commencer,
  égalité d'initiative, mêlée avec inversion, tir en rafale, explosion, tactique, soins, test libre, test opposé avec égalité,
  Destin dépensé et brûlé, fin de round, terminer. Exceptions : journal, blocs Psychique, Corruption, Montures et Véhicules
  (défilement dans leur case), frise et cartouches au-delà de douze.
- **CA2** Un clic sur un cartouche fixe la cible de `#melee-cible`, `#tir-cible`, `#soins-cible` et des listes de
  `ciblesDomaines` ; un clic sur la frise ne change ni la cible ni le tour.
- **CA3** Un seul bloc du centre montré ; passer d'un bloc à l'autre garde les saisies et les dés saisis du tour.
- **CA4** Chacune des sept attentes et les dés du passage de tour sont visibles sans défilement dans « À décider », comptés
  en haut et marqués sur la frise.
- **CA5** Chaque ligne du [relevé](releve-fonctions.md) est accessible en deux ouvertures au plus ; relevé coché au lot 7.
- **CA6** Aucun fichier de règles, de sauvegarde, de synchronisation ni de liaison carte modifié (`imperium/rencontre.js`,
  `regles.js`, `seance.js`, `saisie-des.js`, `projection-carte.js`, `campagne.js`, `psychique.js`, `corruption.js`,
  `vehicules.js`, `js/core/`) : `git diff --stat main -- <ces fichiers>` vide, mêmes exports aux mêmes saisies
  (`tests/imperium-attentes.browser.mjs` vert).
- **CA7** Chaque case de dé garde son bouton « Lancer » (`verifierBoutonsLancer` de `tests/imperium-rencontre.browser.mjs`
  sur chaque bloc) ; thèmes clair et sombre au contraste AA (`tests/helpers/contraste.mjs`).
- **CA8** Préparer ne défile pas à 1440 × 800 avec la réserve de départ, deux PJ et un formulaire ouvert.
- **CA9** `js/ui/socle-ecran.js`, `zone-des.js` et `journal.js` ne testent jamais le nom du jeu (hors commentaires, aucune
  occurrence de `imperium`, `cthulhu`, `ombre`, `warhammer`, ni lecture de `js/core/jeux.js`) ; L'Ombre, Cthulhu et Warhammer gardent leur aspect (`tests/cthulhu-ecran.browser.mjs`,
  `tests/refonte-ecran-browser.mjs`, `tests/ombre-rencontre.browser.mjs` verts).

## 6. Lots

Chaque lot tient dans une session ; tests ciblés pendant le lot, suite unitaire complète au lot 7. Navigateur toujours sous
`timeout 120`. Nouveaux fichiers ajoutés à `sw.js` et à la liste de `tests/unit/chapeau/modules-communs.test.mjs` si communs.

| Lot | Contenu | Fichiers | Tests |
|---|---|---|---|
| 1 | **Dés et journal vers `js/ui/`**, commit séparé. D'abord adapter les tests qui lisent le source : `modules-ecran.test.mjs` lit `js/ui/zone-des.js` et `js/ui/journal.js` (rouge), puis `git mv`, texte inchangé hors la ligne d'import (`../js/ui/socle-jeu.js` → `./socle-jeu.js`) et la phrase « Destinée au socle commun » | `cthulhu/zone-des.js` → `js/ui/zone-des.js`, `cthulhu/journal.js` → `js/ui/journal.js`, imports de `cthulhu/app.js` et `cthulhu/ui-attaques.js`, `sw.js`, `tests/unit/cthulhu/modules-ecran.test.mjs`, `tests/unit/chapeau/modules-communs.test.mjs`, `docs/GROS_FICHIERS.md`, `docs/DEVELOPPEMENT.md` | `node --test tests/unit/cthulhu/modules-ecran.test.mjs`, `node --test tests/unit/chapeau/modules-communs.test.mjs`, `node --test tests/unit/cthulhu/projection-carte.test.mjs` ; `timeout 120 node tests/cthulhu-ecran.browser.mjs` |
| 2 | **Découpage d'`imperium/app.js`**, commit séparé, texte inchangé, avant toute nouveauté : Préparer (`ligneProfil`, `formulaireProfil`, `ligneArme`, `formulaireArme`, `optionsRencontre`, `rendrePreparer`) vers `imperium/ui-preparer.js` ; rendu de Jouer (`rendreParticipants`, `rendreZones`, `rendreAction`, `rendreOutils`, `rendreEgalite*`, `rendreInversion`, `rendreTirEnMelee`) vers `imperium/ui-jouer.js`, contexte passé en paramètre comme pour `cthulhu/ui-preparer.js`. Restent dans `app.js` : `lancerInterface`, la ligne `exigerConnexion(undefined…` (réécrites par `tests/unit/audit-2112/page-jeu.helper.mjs`), `CHAMPS_VEHICULE` et `case 'descendre-vehicule'` (lus par `vehicules-occupants-et-montures.test.js`) | `imperium/app.js`, `imperium/ui-preparer.js`, `imperium/ui-jouer.js`, `sw.js` | `node --test tests/unit/imperium/projection-carte.test.mjs`, `…/vehicules-occupants-et-montures.test.js`, `…/preparer-fiches-et-suivi.test.mjs`, `…/ui-domaines.test.mjs` ; `timeout 120 node tests/imperium-rencontre.browser.mjs` |
| 3 | Test de mesure CA1 (rouge d'abord) ; grille, barre du haut, menu « ⋯ », frise | `tests/imperium-ecran.browser.mjs` (neuf, tiré du script jetable), `imperium/ecran-jouer.js` (neuf), `imperium/app.js`, `imperium/index.html`, `imperium/imperium.css`, `sw.js` | `node --test tests/unit/imperium/ecran-jouer.test.mjs` (neuf) ; `timeout 120 node tests/imperium-ecran.browser.mjs` |
| 4 | Fiches (lignes du tableau), cartouches par zone et cible reportée (CA2), barre d'actions (CA3), fiche de la cible | `imperium/ecran-jouer.js`, `imperium/ui-jouer.js`, `imperium/app.js`, `imperium/imperium.css`, `tests/helpers/ecran-jeu.mjs` si besoin | `node --test tests/unit/imperium/ecran-jouer.test.mjs` ; `timeout 120 node tests/imperium-ecran.browser.mjs`, `tests/imperium-rencontre.browser.mjs` |
| 5 | « À décider » (CA4), domaines en blocs, Zones, Rencontre, Journal | mêmes fichiers, `imperium/ui-domaines.js` seulement pour loger les marques | `node --test tests/unit/imperium/ui-domaines.test.mjs`, `…/ecran-jouer.test.mjs` ; `timeout 120 node tests/imperium-attentes.browser.mjs`, `tests/imperium-domaines.browser.mjs` |
| 6 | Préparer (CA8) : réserve filtrée, armes, « La rencontre », formulaires à la place de leur liste | `imperium/ecran-preparer.js` (neuf), `imperium/ui-preparer.js`, `imperium/app.js`, `imperium/imperium.css` | `node --test tests/unit/imperium/preparer-fiches-et-suivi.test.mjs`, `…/ecran-preparer.test.mjs` (neuf) ; `timeout 120 node tests/imperium-preparer-et-campagne.browser.mjs` |
| 7 | Recette : relevé coché, contrastes (CA7), parcours `tests/imperium-*.browser.mjs` passés par `au()`, CA6 et CA9 vérifiés, suite complète, version, notes ; publication sur accord de David | tests, `docs/SUIVI_EVOLUTION.md`, README | les deux commandes unitaires ; chaque `tests/imperium-*.browser.mjs`, `recette-imperium-v2`, `cthulhu-ecran`, `refonte-ecran-browser`, `ombre-rencontre` |

Méthode : les blocs existants sont **relogés**, pas réécrits ; leurs identifiants restent, pour que les tests en place
prouvent CA6. Pas de push sur `main` sans l'accord de David.
