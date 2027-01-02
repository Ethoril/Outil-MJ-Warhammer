# Développement de l'outil MJ

Repères techniques : arborescence, contrats, liaisons, sauvegardes, tests, publication, Firebase. Présentation de l'outil et nouveautés : [README](../README.md). Règles de travail : [CLAUDE.md](../CLAUDE.md). Historique détaillé des versions : [SUIVI_EVOLUTION.md](SUIVI_EVOLUTION.md). Documents périmés : `docs/archives/`.

## Liaisons externes

- **Fiches des PJ** (dépôt `ennemi-interieur-wfrp4`, Firestore) : l’outil lit les fiches (`js/core/fiche-source.js`, `js/core/fiche-sync.js`, `js/ui/fiche-sync-view.js`) et réécrit en fin de séance les valeurs durables via « Envoyer aux fiches » (`js/core/fiche-writeback.js`, `js/ui/fiche-writeback-view.js`) : aperçu à cocher, conflits tranchés par le MJ, annulation du dernier envoi. Registre des variables : [docs/VARIABLES_PERSISTANTES_PJ.md](VARIABLES_PERSISTANTES_PJ.md) ; guide : [docs/GUIDE_FICHES_PJ_ET_REPRISE_V3.md](GUIDE_FICHES_PJ_ET_REPRISE_V3.md).
- **RPG Map Display** (dépôt `rpg-map-display`) : l’outil pilote les pions de la carte (image, PV, états, taille, portées, montures, morts) et reçoit les retours (posé / à poser, engagements, Course) ; depuis la 3.52.0, la portée de Bond d’un porteur du Trait (champ optionnel `bondCells`, la carte doit être publiée avant l’outil). L’image d’un pion vient de la bibliothèque `maps/tokens/` de la carte : table [js/data/token-images.js](../js/data/token-images.js), générée par `node tools/build-token-images.mjs` depuis `tools/token-images.csv` et recopiée dans la carte ; cadrage dans [docs/specs/images-pions/](specs/images-pions/). Code : `js/core/map-link*.js`, `js/ui/map-link-*.js`. Auras autour d’un pion (contrat §10.2, `mj.aura`) : bouton et fenêtre « Auras » des quatre jeux (`js/ui/auras-carte.js`), moteur pur `js/core/auras-carte.js`, auras relevées dans les livres `js/data/auras-livres.js` ; l’aura se range sur le participant (`aurasCarte`, Warhammer : `extensions.aurasCarte`). Contrat versionné, copie identique dans les deux dépôts : [docs/CONTRAT_LIAISON_MAP_DISPLAY.md](CONTRAT_LIAISON_MAP_DISPLAY.md). Tests de contrat : un message exemple par type et sa validation de forme dans [tests/fixtures/liaison-carte-exemples.mjs](../tests/fixtures/liaison-carte-exemples.mjs), recopié dans la carte (`tests/contratLiaisonExemples.mjs`) ; chaque dépôt y confronte ses producteurs réels et son récepteur (`tests/unit/chapeau/liaison-carte-contrat.test.mjs` ici). Un message ajouté ou changé au contrat se reporte d'abord dans ce fichier. Serveur local de liaison : `tools/serve-liaison.mjs`.
- **Effets montrés sur la carte** : liste commune aux quatre jeux dans [js/data/effets-communs.js](../js/data/effets-communs.js), copiée dans la carte par le même script. Chaque jeu rattache ses armes, actions, Traits et pouvoirs à un effet, une attente ou une raison (`js/core/rattachement-effets.js`) ; `tests/unit/chapeau/effets-couverture.test.mjs` échoue sur tout oubli.
- **Données communes aux trois dépôts** : espèces (Taille, Mouvement, formule des Blessures, seuil de mutation) et constantes de la liaison carte (canal, version, délais). Source unique : [js/data/donnees-communes.js](../js/data/donnees-communes.js), à ne modifier qu’ici. Copies : `js/core/donnees-communes.js` (Map Display) et `js/data/donnees-communes.js` (fiches).
  - `node tools/recopier-donnees-communes.mjs` réécrit les deux copies (LF) ; à lancer après chaque modification de la source, puis commiter la copie dans chaque dépôt.
  - `node tools/recopier-donnees-communes.mjs --check` n’écrit rien et échoue si une copie manque ou a dérivé.
  - Dépôts ailleurs que sur `E:` (ou worktrees) : `--carte <dossier> --fiches <dossier>`, ou variables `DONNEES_COMMUNES_CARTE` / `DONNEES_COMMUNES_FICHES`. Garde-fou : `tests/unit/donnees/donnees-communes.test.mjs`.

## Arborescence

```
index.html, MJ.css, sw.js, manifest.webmanifest, favicon.svg   coquille PWA (le nom du cache de sw.js suit la version)
js/
  main.js, version.js     démarrage ; APP_VERSION (changée seulement par tools/bump-version.mjs)
  core/                   logique métier pure : store (+ store/), combat, résolution (+ resolution/), moteur d’effets
                          (effect-engine.js), magie v5-magic-*, divin v5-divine-*, créatures creature-*, fiches fiche-*,
                          liaison map-link*, synchronisation sync*, persistance
  data/                   données statiques et contrats JSON (talents, sorts, prières, suppléments, bestiaire, mots-clés)
  ui/                     vues et composants (workspace, panneau de résolution, campagne, fiches, carte, dialogues v5-*)
cthulhu/                  L’Appel de Cthulhu 7e : application autonome (index.html, app.js), règles, rencontre, séance
                          écrans : app.js (Jouer, événements, démarrage), ui-preparer.js, ui-attaques.js, ui-magie.js ;
                          dés saisis et journal : js/ui/zone-des.js et js/ui/journal.js (socle commun)
imperium/                 Imperium Maledictum : même organisation, données dans donnees/, écrans ui-*.js
                          app.js (socle, panneau Jouer, zones de dés de Campagne, Bibliothèque, événements) ; ui-preparer.js
                          (Préparer), ui-jouer.js (participants, zones, décisions, action, outils) et ui-campagne-panneau.js
                          (panneau Campagne : rendu, brouillons, enregistrement du Patron), contexte passé en paramètre ;
                          ecran-jouer.js (modèle de la frise, fonctions pures, sur la grille de js/ui/socle-ecran.js) ;
                          ecran-preparer.js (filtres, profils choisis, résumé des options : fonctions pures de Préparer)
ombre/                    L’Ombre du Seigneur Démon : même organisation, données dans donnees/
assets/                   icônes et images
tests/
  unit/<domaine>/         tests unitaires (node --test) : combat, magie, divin, creatures, sequelles, corruption,
                          referentiel, stockage, ui, interface, moteur, core, chapeau (accueil multi-jeux), cthulhu,
                          imperium, ombre, donnees, outillage, audit-*, lot4, lot5, refactor
  helpers/, fixtures/     aides et jeux de données communs
  *-browser.mjs, *.browser.mjs   parcours navigateur Playwright (hors npm test)
tools/                    générateurs, audits, bump-version.mjs, run-browser-journeys.mjs, serve-liaison.mjs
data/                     sources locales (mots-clés des armes et armures)
vendor/                   bibliothèques embarquées (Firebase)
docs/                     contrats, specs (docs/specs/), recettes, rapports ; docs/archives/ = documents périmés
.github/workflows/        CI : tests unitaires sur push et PR vers main
```

## Où trouver les contrats

- Gros fichiers, à découper au passage ou à laisser : [docs/GROS_FICHIERS.md](GROS_FICHIERS.md).
- Liaison Map Display : [docs/CONTRAT_LIAISON_MAP_DISPLAY.md](CONTRAT_LIAISON_MAP_DISPLAY.md).
- Écriture vers les fiches (contrat `outil-mj`) : [docs/specs/chantier-h-ecriture-fiches/plan.md](specs/chantier-h-ecriture-fiches/plan.md).
- Moteur d’effets unifié (cumul, familles, suppléments sans code) : [docs/specs/moteur-effets-unifie/](specs/moteur-effets-unifie/) ; briques générées : `briques.md`.
- Engagements : [docs/specs/engagements/](specs/engagements/).
- Contenu de supplément en JSON : `js/data/v5-supplements.json`, chargé par `js/core/supplement-loader.js`.
- Contrats de talents, sorts et prières : `js/data/v5-*-contracts.json` ; matrice : [docs/MATRICE_REFERENCES_ET_MOTEURS.md](MATRICE_REFERENCES_ET_MOTEURS.md).
- Règles Firebase : `firebase.database.rules.json` (voir plus bas).
- Analyse d’ensemble du 08/11/2026 : [docs/RAPPORT_ANALYSE_08_11_2026.md](RAPPORT_ANALYSE_08_11_2026.md).

### Version des sauvegardes

Chaque sauvegarde (IndexedDB, points de restauration, fichier exporté, repli localStorage via la clé `wfrp.schema.v1`) porte `schemaVersion` (`CURRENT_SCHEMA_VERSION` dans `js/core/migrations.js`), distinct de `appVersion`. Toute lecture passe par `applySchemaMigrations` (via `migrateSnapshot`) : une absence vaut 0, les étapes de `SCHEMA_MIGRATIONS` s’appliquent dans l’ordre, et une version future est refusée sans rien écraser. Pour transformer des sauvegardes existantes :

1. Ajouter à la fin de `SCHEMA_MIGRATIONS` l’étape `{ from: N, to: N + 1, description, migrate(data, { report }) }`. Elle est pure, rend la sauvegarde transformée et note dans `report` ce qu’elle change.
2. Monter `CURRENT_SCHEMA_VERSION` à `N + 1`, et `SYNC_PROTOCOL_VERSION` (`js/core/sync-protocol.js`) avec, qui doit lui rester égal.
3. Ajouter un test de l’étape sur une sauvegarde figée dans `tests/fixtures/`. `tests/unit/stockage/version-sauvegardes.test.js` échoue tant que la chaîne ne couvre pas la version courante.

Étapes réelles à ce jour : 3 → 4 (soins hors rencontre : les anciens suivis sans participant sont rattachés au personnage du PJ ou archivés ; test `tests/unit/stockage/migration-suivis.test.js`). Un document de synchronisation écrit dans un schéma plus ancien est relu par la même chaîne (`normalizeRemoteDocument`), et la règle Firebase doit accepter le nouveau numéro.

La lecture ne réécrit rien : la sauvegarde garde son ancien numéro jusqu’à la prochaine écriture, et l’étape se rejoue à chaque ouverture d’ici là. Elle doit donc rendre le même résultat si on la rejoue sur la même entrée. Une fois réécrite, la sauvegarde porte le nouveau numéro et ne repasse plus par l’étape.

## Tests

Node 24. Suite complète, une seule fois à la fin du travail :

```bash
node --test "tests/unit/**/*.test.js"
node --test "tests/unit/**/*.test.mjs"
```

`npm test` enchaîne les deux. Ne jamais cibler un dossier (`node --test tests/unit/<dossier>` échoue sous Node 24) : cibler un fichier, par exemple `node --test tests/unit/combat/degats-et-armures.test.js`. Les parcours navigateur (Playwright ; Edge sur Windows, Chrome sur Mac) se lancent à part sous `timeout 120` : `npm run test:browser-all` ou le script `test:*` voulu de `package.json`.

## Version et publication

`node tools/bump-version.mjs X.Y.Z` écrit la version partout (dont le nom du cache). Les notes de version se rédigent à la main : le détail dans `docs/SUIVI_EVOLUTION.md`, une ligne pour le lecteur dans « Nouveautés » du README. La publication est un push sur `main`, après le feu vert du MJ.

## Sécurité Firebase

La configuration Firebase (`firebaseConfig`) dans `js/core/firebase-config.js` est **publique** par conception.

La sécurité est assurée par les **Firebase Security Rules** sur Realtime Database.

Le fichier de règles de production versionné est [`firebase.database.rules.json`](../firebase.database.rules.json). Les branches v1 et v2 restent lisibles uniquement par le compte propriétaire pour permettre la reprise, mais leurs écritures sont bloquées afin d’éviter qu’un ancien client ne remplace un état plus récent. La version 3.13.0 utilise `wfrp-sessions-v3/$uid/current`, isolé par compte, avec validation du schéma (3 ou 4 depuis le chantier « soins hors rencontre »), de la révision et des reçus. Toute montée de `CURRENT_SCHEMA_VERSION` exige de déployer ces règles avant de publier l’outil.

Pour déployer uniquement ces règles sur le projet Firebase configuré :

```bash
npx firebase-tools deploy --only database --project outil-mj-warhammer
```

Cette commande publie les règles de Realtime Database; elle n'écrit ni ne migre les données. Vérifier ensuite dans Firebase Console que la version active correspond à `firebase.database.rules.json`. La fixture `firebase.database.rules.v2.test.json` est réservée aux tests et n'est pas la source de déploiement.

La première connexion v3 reprend la séance v2 si aucune racine v3 n’existe, sans modifier la source v2. Une racine v3 existante est conservée. Les anciennes données v1 restent accessibles au propriétaire pour une récupération explicite ; voir le [guide de reprise](GUIDE_FICHES_PJ_ET_REPRISE_V3.md).

## Navigateurs supportés

Pour la connexion Google et la synchronisation sur téléphone Android, utiliser **Chrome**. Le MJ a confirmé en production la connexion et la récupération des données de son compte sur le téléphone après usage sur ordinateur (8 octobre 2026, version 3.12.3).

**Brave n'est pas pris en charge pour la connexion Google et la synchronisation.** L'échec a été constaté sur Brave Android : la fenêtre de connexion se ferme avec `auth/popup-closed-by-user`, même avec les protections du site désactivées. Cette limitation est acceptée ; aucun correctif spécifique Brave n'est planifié. L'ouverture du formulaire Google sous Brave Windows a été vérifiée, sans validation d'une connexion complète.

Les contrôles navigateur automatisés utilisent Edge sur Windows. Le projet utilise des API modernes (modules ES, `<dialog>`, `structuredClone`, `:has()`). Les autres environnements ne sont pas garantis. Voir le [guide de connexion et de reprise](GUIDE_FICHES_PJ_ET_REPRISE_V3.md) et la [recette du lot 1](RECETTE_FICHES_PJ.md).
