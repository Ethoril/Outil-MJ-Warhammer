# Outil MJ — Warhammer (v4.22.0)

Application web progressive (PWA) qui assiste le Maître de Jeu de **Warhammer Fantasy 4e**, avec le combat et la magie **V5**. Un seul utilisateur (le MJ, francophone) ; HTML5 et modules ES natifs, sans bundler ; hors ligne grâce au service worker. En ligne : <https://ethoril.github.io/Outil-MJ-Warhammer/> (GitHub Pages, branche `main`).

Règles de travail, commandes de test et procédure de publication : [CLAUDE.md](CLAUDE.md). Historique des versions et des chantiers : [docs/SUIVI_EVOLUTION.md](docs/SUIVI_EVOLUTION.md). Documents périmés : `docs/archives/`.

## Les quatre espaces

Onglets de la barre du haut (raccourcis `1` à `4`).

| Espace | Rôle |
|---|---|
| **Préparer** (1) | Réserve de profils (PNJ, PJ, créatures), création, import JSON ([format](docs/IMPORT_PROFILS_JSON.md)) ou texte ([format](docs/IMPORT_PROFILS_TEXTE.md)), composition des rencontres, liaison avec les fiches des PJ. |
| **Jouer** (2) | Combat V5 : initiative, tour courant, résolution des Tests (moteur d’effets unifié, détail des modificateurs), dégâts, critiques, États, magie, prières et miracles, engagements et plateau des mêlées, montures, journal, annulation/rétablissement. Barre du haut : Temps de campagne, Événements, Rappels, « Terminer le combat », « Envoyer aux fiches ». |
| **Campagne** (3) | Temps de campagne, synthèse des suivis des personnages (blessures, critiques, maladies, séquelles, convalescence), soins des participants de la rencontre et des personnages suivis hors rencontre. |
| **Bibliothèque** (4) | Règles consultables, bestiaire, références (armes, armures, mots-clés, talents, sorts, prières). |

**Depuis la 4.22.0.** L'Appel de Cthulhu : surprise, visée, pannes, fusils de chasse, manœuvres, plongeon à couvert, explosifs et feu, tirs multiples et automatiques, 20 sorts avec leurs points de magie, et les armes de la Table XVII au catalogue. Imperium Maledictum : bestiaire et armes du livre de base relus, Dispersion, lance-grenades et abjuration résolus, sept profils ajoutés. L'Ombre du Seigneur Démon : rechargement, armes enrayées ou qui explosent. Pas de changement côté carte.

**Depuis la 4.21.0.** Imperium Maledictum relu contre les livres : grenade mindscrambler, états majeurs du Hellhound et du Bane Wolf, équipage du Dunerider, armes à monter sur Jet Bike, Sentinel, Quad et Plateforme Vigilite, dégâts des pouvoirs affichés avec le bonus de Force mentale. Nouvelle section « Tarifs des services » dans l'écran Campagne.

**Depuis la 4.20.0.** L'Ombre du Seigneur Démon et L'Appel de Cthulhu : la vue joueurs de la carte montre les armes, la magie, la Santé mentale et la Folie, les soins, les morts. « Montrer sur la carte » joue un pouvoir ou un geste que l'outil ne résout pas : le MJ applique la règle. L'Ombre : abri de la cible au choix dans l'attaque. Cthulhu : marques posées par le MJ, renvoi d'une créature, « Effet sur la carte » au formulaire d'arme. Demande la carte du même lot.

**Depuis la 4.19.0.** Imperium Maledictum : la vue joueurs de la carte montre les armes, les pouvoirs psychiques, les phénomènes et Périls du Warp, le Destin, les rites et les actions du tour ; une attaque de zone montre toutes ses cibles. Deux boutons par PNJ, « Apparition » et « Disparition dans l'ombre », sous « Mise en scène sur la carte ». Demande la carte du même lot.

**Depuis la 4.18.0.** Warhammer : la vue joueurs de la carte montre 25 effets de plus (armes à répétition, canons, balistes, catapultes, griffes, morsure, visée, couvert, fuite, intimidation…) et la jauge de recharge. La recharge cumule les DR d'un Test à l'autre et compte dans l'Action du Tour ; les Tests saisis à la main ont leur bouton « Lancer ». À utiliser avec la carte du même jour ; une carte plus ancienne garde ses anciens effets.

**Depuis la 4.17.0.** Imperium hors combat : l'état d'un personnage survit à la fin de la rencontre ; boutons « Nouvelle séance », « Bonne nuit de repos », « Journée entière de repos » et « Fin de mission » dans Préparer ; les activités entre missions appliquent la Corruption, le Destin, les Blessures max et l'Influence du livre ; Cœur noir, Éveil psychique et Régénération du Warp agissent seuls.

**Depuis la 4.16.4.** Cthulhu, Imperium et L'Ombre s'ouvrent en quelques secondes sur un Wi-Fi qui ne répond pas, au lieu de 30 s.

**Depuis la 4.16.3.** « Annuler » efface aussi sur la carte : la tache de sang et la mort du coup annulé, et le cercle de zone du sort annulé. Annuler un soin ne fait plus saigner le pion.

**Depuis la 4.16.2.** La portée de tir lue sur la carte suit la cible choisie, et « Comparer les cibles » prend la distance de chacune.

**Depuis la 4.16.1.** Bombe et Dispersion : toutes les cibles se cochent sur l'écran principal, la cible de l'attaque déjà cochée. La liste des défenses montre le score que le calcul prend. L'en-tête ne se chevauche plus sur un écran de 1024 à 1600 px.

**Depuis la 4.16.0.** La carte des joueurs montre avec quoi on frappe (flèche, poudre, bombe, filet, souffle, toile…), la charge et la maladresse, les sorts selon leur domaine et leur effet, les prières, les Traits (Régénération, Sang corrosif, Scission) et les points d'Élan, de Chance, de Destin et de Corruption (celle-ci pour les PJ seulement). Demande la version de la carte du même lot.

**Depuis la 4.15.1.** Retirer du combat un ennemi à 0 Blessure joue sa mort sur la carte des joueurs avant de retirer son pion.

**Depuis la 4.15.0.** 32 défauts corrigés dans la résolution, les prières et les véhicules d'Imperium. Une arme abîmée perd 1 Dégât par point (V5 p. 164), bouton « Réparée » dans la fiche complète ; un tir réussi garde son DR pour les Dégâts même esquivé ; la Blessure Critique d'excédent vaut aussi pour les explosions, l'empoignade et les sorts. Imperium : un véhicule part hors de contrôle quand l'équipage passe sous le minimum, jusqu'au bouton « Repris en main ».

**Depuis la 4.14.0.** Cthulhu, Imperium et L'Ombre : la séance (réserve, rencontre en cours, campagne d'Imperium) suit le compte Google d'un poste à l'autre. L'envoi part après chaque action ; hors ligne, le travail continue et part au retour du réseau. Si deux postes ont changé chacun de leur côté, l'outil demande quelle séance garder ; l'autre reste dans « Versions précédentes ». L'annulation et les préférences d'écran restent propres à chaque poste. Les postes doivent avoir la même version de l'outil.

**Depuis la 4.13.0.** Imperium : les grenades se lancent sur une zone, avec esquive de chacun, gaz et flammes qui durent ; pouvoirs et défauts des lames démoniaques, armes digitales, zone des armes Null et Forme éphémère des horreurs s'appliquent en combat. Une arme sans dégâts ne blesse plus, « Ignore l'armure » compte, un Inconscient soigné reprend conscience.

**Depuis la 4.12.0.** Imperium : les armes de l'Inquisition ont leurs effets en combat (Inquisition Joueur p. 77-93). Elles se copient de la Bibliothèque dans la réserve ; munition, vrai nom gravé et autres options se choisissent au moment de l'attaque, et un pouvoir psychique peut viser une cible. Les armes de force ajoutent la Charge Warp aux dégâts (livre de base p. 128). Cthulhu, Imperium et L'Ombre partagent un même socle d'interface ; après « Restaurer » une version, l'écran repart propre. Un combat déjà commencé garde ses anciennes armes : recomposer la rencontre.

**Depuis la 4.11.0.** Bouton « Auras » dans les quatre jeux : le MJ choisit un porteur, puis une des 34 auras des livres (avec la page) ou une aura libre, et la carte la dessine autour du pion : zone, lumière ou ténèbres, qui suit le porteur ou reste sur place. Avec une durée en rounds, elle s'efface seule. Recommencer un combat sans rencontre d'origine efface les auras.

**Depuis la 4.10.0.** Règles du livre de base V5 jusque-là absentes du combat. « Rallier » retire des Brisé aux alliés et « Intimider » fait naître la Peur (p. 169). Monture non dressée à la guerre : Désavantage du cavalier, que le MJ peut retirer (p. 157). Boutons « Bruit violent » et « Magie visible » pour une créature Craintive (p. 361). Fuite ! rappelle le Mouvement supplémentaire après un Désengagement, distance en mètres comprise (p. 120). Quand une créature meurt : scission des Horreurs roses, éclatement du Squig colossal, zombies du Necrofex, retours notés. Bibliothèque : les gabarits (Soldat, Élite, Lanceur de sorts…) s'appliquent à un profil et créent une copie dans la Réserve.

**Depuis la 4.9.2.** Nettoyage, sans changement visible : code et CSS sans utilisateur retirés, documents terminés rangés dans `docs/archives/`.

**Depuis la 4.9.1.** Audit complet, bugs corrigés sans nouvelle règle. Synchronisation : ce qu'un poste vide se vide aussi sur l'autre, et un clic pendant la réception ouvre un conflit au lieu d'effacer. Fin de combat : Corruption, Péchés et Destin payé pour un familier sont gardés. Une rencontre « test » refuse un import et ne reçoit plus la partie d'un autre poste. Cthulhu : « Corriger l'état » d'un investigateur entre deux rencontres. Imperium : « Corriger le Destin », possession et Marques du Chaos gardées, cible affichée = cible touchée. Dans les trois jeux, un refus ou un changement d'onglet ne vide plus le formulaire.

**Depuis la 4.9.0.** Warhammer : Reikland Miscellanea entre dans l'outil. 49 sorts (Haies, Sorcellerie, huit Vents) consultables, proposés aux PNJ (recherche par nom français ou anglais) et lancés par le moteur ; Trait Nul (ni lancer ni être ciblé) ; Qualités Arachnéenne et Protégée, Fléau-encensoir (Enflammé selon les DR) ; 10 créatures et profils types au bestiaire. Les 8 sorts Slann portent « Domaine de Haute Magie ».

**Depuis la 4.8.0.** L’Ombre gagne une bibliothèque de créatures et de sorts, la magie des PJ et le repos pour récupérer les usages de sorts ; un sort à cible exige un participant ou une cible manuelle validée. Cthulhu permet de poursuivre une enquête en combat. Imperium préserve la campagne à la clôture et facilite la gestion des décisions, des renforts et des véhicules. Dans Imperium et L’Ombre, un PJ reste un PJ : vérifiez le type avant de valider une nouvelle fiche. Les quatre jeux avertissent le MJ si une sauvegarde locale reste à confirmer avant de quitter. Dans Cthulhu, Imperium et L’Ombre, la 4.8.0 protège les séances locales dont le format est plus récent que celui qu’elle sait lire. Ne revenez pas à la 4.7.1 : elle efface certains liens ajoutés dans L’Ombre ; gardez vos exports d’avant la mise à jour et fermez les anciens onglets.

**Depuis la 4.7.1.** Warhammer : les 43 blocages de l'audit du 11/12 sont levés (combat, magie, prières, critiques, montures, soins, synchro, fenêtres et raccourcis), ainsi que la fuite, la riposte à mains nues, la Corruption d'un participant au banc et un score de Résistance laissé vide. « Assommer » est refusé avec une arme Enflammée.

**Depuis la 4.7.0.** Combat : case « Retenir son coup » (livre V5 p. 171) déclarée avant le jet, qui écarte le critique d'une attaque de mêlée sur un double (pas au tir, aux sorts, aux miracles ni aux armes Enflammées ; l'arme perd Dévastatrice, Taille, Empaleuse et Perforante ; le critique d'excédent reste). Infobulles au survol et au focus des États, critiques, rappels et qualités d'armes, avec résumé et page du livre.

**Depuis la 4.6.9.** Combat : un jet exigé avant « Appliquer » (d10 de maladresse après une parade ou une attaque à 99…) s'affiche dans la ligne qui le réclame, et non plus caché dans le tiroir « + autres… » fermé.

**Depuis la 4.6.8.** Synchronisation Firebase : un critique de dernière ligne de table ne bloque plus les envois (« Erreur de synchronisation », maxretry) ; une sauvegarde déjà bloquée se répare au premier envoi ; après un envoi raté au rechargement, la suite de la séance remonte.

**Depuis la 4.6.7.** Initiative : lancer une rencontre efface l'initiative d'un combat précédent ; « Commencer le combat » ouvre le plateau et demande les d10 manquants au lieu de ne rien faire.

**Depuis la 4.6.6.** Synchro : après « Garder local » ou « Prendre distant », la séance remonte de nouveau et le faux conflit ne revient plus au rechargement. Warhammer : premiers blocages de l'audit corrigés (Protection de Trait, Souffle et Inscription, dissipation d'une créature, Régénération sur Critique, Test secondaire impossible en fin de tour). Cthulhu, Imperium et L'Ombre : trois impasses levées (« Rendre les coups » sans arme, affliction posée à la main, critique avant le round 1).

**Depuis la 4.6.5.** Bouton « Rechercher une mise à jour » dans le menu des quatre jeux (« À propos » pour Warhammer, « Fichiers » pour Cthulhu, Imperium et L'Ombre) : il annonce s'il y a une mise à jour et propose « Actualiser », jamais sur une séance non sauvegardée.

**Depuis la 4.6.4.** Initiative : une scène suspendue puis reprise garde son initiative (un combattant ajouté ensuite demande son d10) ; « Commencer le combat » rouvre le plateau si un combattant actif n'a pas d'initiative.

**Depuis la 4.6.3.** Combat : un PNJ du bestiaire se défend ou teste une compétence avancée (ex. Corps à corps (Deux mains)) sans qu'on demande ses augmentations ; sa valeur imprimée est finale.

**Depuis la 4.6.2.** Fiche Campagne : bouton « Retirer du suivi » pour un personnage suivi hors rencontre (suivis ouverts archivés après confirmation, annulable).

**Depuis la 4.6.1.** Fiche Campagne : bouton « Soigner entièrement » (décision du MJ, sans Test) : PV au maximum, suivis de Blessures perdues clos, annulable.

**Depuis la 4.6.0 (connexion obligatoire).** Plus de mode invité : les quatre jeux s'ouvrent seulement avec le compte Google connecté (hors ligne, un compte déjà connecté sur le poste s'ouvre toujours). Warhammer n'envoie rien à la carte avant que le compte soit lu. Les données de l'ancien mode invité restent sur le poste : proposées à l'import si le compte est vide, sinon en fichier. Cthulhu, Imperium et L'Ombre gardent leurs séances sur le poste. Détail : [docs/SUIVI_EVOLUTION.md](docs/SUIVI_EVOLUTION.md).

**Depuis la 4.5.3 (correctif de l'écran Jouer).** La fenêtre « Terminer le tour : effets V5 » (et les fenêtres de saisie V5 voisines) s'affiche de nouveau entière au centre de l'écran, au lieu d'un grand cadre noir vide en haut à droite. Détail : [docs/SUIVI_EVOLUTION.md](docs/SUIVI_EVOLUTION.md).

**Depuis la 4.5.1 (démarrage sans IndexedDB, tous les jeux).** Cthulhu, Imperium et L’Ombre démarrent eux aussi quand le navigateur bloque IndexedDB, en « Sans sauvegarde ». Détail : [docs/SUIVI_EVOLUTION.md](docs/SUIVI_EVOLUTION.md).

**Depuis la 4.5.0 (L’Ombre du Seigneur Démon).** Quatrième jeu, ouvert par le sélecteur de jeu (page `ombre/`) : rencontre en cinq phases avec une case par dé et bouton « Lancer », magie, afflictions, Folie et Corruption, talents des voies appliqués par le moteur, 375 créatures et les sorts du livre de base et des suppléments, page citée ; sept marqueurs d’afflictions sur la carte. Détail : [docs/SUIVI_EVOLUTION.md](docs/SUIVI_EVOLUTION.md).

**Depuis la 4.4.1 (démarrage sans IndexedDB).** L’outil démarre en mode local quand le navigateur bloque son stockage (cookies bloqués, profil restreint), au lieu d’afficher « L’outil n’a pas pu démarrer ». Détail : [docs/SUIVI_EVOLUTION.md](docs/SUIVI_EVOLUTION.md).

**Depuis la 4.4.0 (frise d’initiative sur la tablette).** Pendant un combat lié à la carte, l’outil envoie l’ordre du tour et le numéro du round (Warhammer, Imperium Maledictum, L’Appel de Cthulhu). La tablette affiche en haut un bandeau « Tour de X » avec les portraits dans l’ordre ; un ennemi masqué, hors de la vue des PJ ou sur un autre étage y reste à son rang sous un « ? ». Le contrat de liaison est mis à jour sans changer de version. Détail : [docs/SUIVI_EVOLUTION.md](docs/SUIVI_EVOLUTION.md).

**Depuis la 4.3.3 (trait d’attaque sur la carte pour Imperium et Cthulhu).** Comme dans Warhammer, chaque attaque résolue dans Imperium Maledictum et L’Appel de Cthulhu se montre sur la carte par un trait de l’attaquant à la cible, avec son issue (touché, raté, critique, paré, esquivé) et les dégâts subis. Le contrat de liaison est mis à jour sans changer de version. Détail : [docs/SUIVI_EVOLUTION.md](docs/SUIVI_EVOLUTION.md).

**Depuis la 4.3.2 (liaison carte, correctif et tests de contrat).** Sur la carte, un pion d’Imperium portant une condition Mineure (Enflammé, Hémorragique, Exténué, Empoisonné, Entravé, Sonné) se met de nouveau à jour : la carte refusait tout son état. Des tests de contrat confrontent maintenant, dans les deux dépôts, les messages réellement échangés avec un jeu d’exemples commun. Détail : [docs/SUIVI_EVOLUTION.md](docs/SUIVI_EVOLUTION.md).

**Depuis la 4.3.1 (Imperium Maledictum, correctifs).** Les 26 pouvoirs mineurs (Livre de base p. 166-171, Inquisition Joueur p. 68-69) se testent à la spécialisation de Maîtrise psychique que le livre leur donne, affichée dans la Bibliothèque. « Forger son âme » (p. 220) se propose aussi pour une Marque du Chaos (Inquisition MJ p. 49-50) et pour une paire de Mutations subtiles, refusée en entier (Inquisition Joueur p. 66). Détail : [docs/SUIVI_EVOLUTION.md](docs/SUIVI_EVOLUTION.md).

**Depuis la 4.3.0 (Imperium Maledictum, extension).** Imperium couvre maintenant le livre de base et ses suppléments (Guides du Joueur et du MJ de l’Adeptus Mechanicus et de l’Inquisition, Macharian Requisition Guide) : pouvoirs psychiques (Manifestation, Pousser, soutien, abjuration, Périls du Warp, Rouleau consacré), Corruption, Mutations et Malignités, « Forger son âme », Possession, véhicules (attaque, critiques, actions), montures et familiers, augmétiques et Noosphère, boucliers et champs de force, options p. 314 activables à la composition, Campagne (Patron, Influence, Contacts, Activités, Subtilité, Réquisition, Débriefing, crise de foi), Bibliothèque des six livres (112 profils, ajout à la rencontre et renforts à leur rang d’Initiative). Recette du 30/11 jouée par scripts dans un vrai navigateur (15 points conformes). Warhammer envoie aussi l’attaque à la carte (`fx.attack`, contrat §9.3), qui la dessine. Détail : [docs/SUIVI_EVOLUTION.md](docs/SUIVI_EVOLUTION.md).

**Depuis la 4.2.0 (Imperium Maledictum).** Troisième jeu de l’outil, page `imperium/`, ouverte par le menu « Jeu ». Préparer (profils de PJ et d’adversaires, armes, armure par localisation, Zones de la rencontre) et Jouer (Initiative, Supériorité et Désespéré, mêlée et tir avec Rafale, Tir rapide, Couvert et Esquive, inversion par l’Avantage, dégâts, blessures et critiques, mort subite des Troupes, États, Destin, Premiers soins, test libre), avec annulation, journal et sauvegarde séparée. Termes en français, terme anglais du livre en infobulle. Chaque jet a sa case : on la remplit ou on clique « Lancer ». Les pions se projettent sur la carte (liaison version 3, combat en Zones). En v2, les véhicules ne sont pas projetés sur la carte ; le pion monté garde le portrait du cavalier, la monture apparaissant en surimpression dans l’overlay du cavalier. Détail : [docs/SUIVI_EVOLUTION.md](docs/SUIVI_EVOLUTION.md).

**Depuis la 4.1.0 (L’Appel de Cthulhu 7e).** Deuxième jeu de l’outil, page `cthulhu/`, ouverte par le menu « Jeu » (visible maintenant que deux jeux sont publiés). Préparer (profils, armes, réserve) et Jouer (rencontre ordonnée par DEX, mêlée et tests opposés, tir, dégâts, empalement, blessures graves, mourants, Premiers soins, SAN et folie, Chance, test hors combat et test redoublé), avec annulation, journal et sauvegarde séparée de Warhammer. Chaque jet a sa case : on la remplit ou on clique « Lancer », comme dans Warhammer. Les pions se projettent sur la carte (liaison version 3). Détail : [docs/SUIVI_EVOLUTION.md](docs/SUIVI_EVOLUTION.md).

**Depuis la 4.0.0 (refonte de l’interface).** L’espace Jouer tient sur un écran de 1440 × 800 sans défilement de page : frise d’initiative (un clic = qui agit), mêlées en cartouches (un clic = cible), case « À décider » (toutes les décisions du MJ, mort subite en un clic, rien ne bloque « Tour suivant »), barre d’actions en bas, « Jouer son tour maintenant », « Charger » sur la cible, ligne « Distance » pour le tir, fenêtres non bloquantes, style de la maquette (thème sombre par défaut). Séquelles et maladies se règlent dans Campagne. Préparer, Campagne et Bibliothèque ne défilent plus non plus. Liaison avec la carte en version 3 (point d’impact des sorts de zone). Détail : [docs/SUIVI_EVOLUTION.md](docs/SUIVI_EVOLUTION.md) ; spec et recette : [docs/specs/refonte-interface/](docs/specs/refonte-interface/).

Transversal : thème clair/sombre, historique structuré, synchronisation multi-appareils optionnelle (Firebase Realtime Database, connexion Google), sauvegardes et points de restauration (IndexedDB).

## Liaisons externes

- **Fiches des PJ** (dépôt `ennemi-interieur-wfrp4`, Firestore) : l’outil lit les fiches (`js/core/fiche-source.js`, `js/core/fiche-sync.js`, `js/ui/fiche-sync-view.js`) et réécrit en fin de séance les valeurs durables via « Envoyer aux fiches » (`js/core/fiche-writeback.js`, `js/ui/fiche-writeback-view.js`) : aperçu à cocher, conflits tranchés par le MJ, annulation du dernier envoi. Registre des variables : [docs/VARIABLES_PERSISTANTES_PJ.md](docs/VARIABLES_PERSISTANTES_PJ.md) ; guide : [docs/GUIDE_FICHES_PJ_ET_REPRISE_V3.md](docs/GUIDE_FICHES_PJ_ET_REPRISE_V3.md).
- **RPG Map Display** (dépôt `rpg-map-display`) : l’outil pilote les pions de la carte (image, PV, états, taille, portées, montures, morts) et reçoit les retours (posé / à poser, engagements, Course) ; depuis la 3.52.0, la portée de Bond d’un porteur du Trait (champ optionnel `bondCells`, la carte doit être publiée avant l’outil). L’image d’un pion vient de la bibliothèque `maps/tokens/` de la carte : table [js/data/token-images.js](js/data/token-images.js), générée par `node tools/build-token-images.mjs` depuis `tools/token-images.csv` et recopiée dans la carte ; cadrage dans [docs/specs/images-pions/](docs/specs/images-pions/). Code : `js/core/map-link*.js`, `js/ui/map-link-*.js`. Auras autour d’un pion (contrat §10.2, `mj.aura`) : bouton et fenêtre « Auras » des quatre jeux (`js/ui/auras-carte.js`), moteur pur `js/core/auras-carte.js`, auras relevées dans les livres `js/data/auras-livres.js` ; l’aura se range sur le participant (`aurasCarte`, Warhammer : `extensions.aurasCarte`). Contrat versionné, copie identique dans les deux dépôts : [docs/CONTRAT_LIAISON_MAP_DISPLAY.md](docs/CONTRAT_LIAISON_MAP_DISPLAY.md). Tests de contrat : un message exemple par type et sa validation de forme dans [tests/fixtures/liaison-carte-exemples.mjs](tests/fixtures/liaison-carte-exemples.mjs), recopié dans la carte (`tests/contratLiaisonExemples.mjs`) ; chaque dépôt y confronte ses producteurs réels et son récepteur (`tests/unit/chapeau/liaison-carte-contrat.test.mjs` ici). Un message ajouté ou changé au contrat se reporte d'abord dans ce fichier. Serveur local de liaison : `tools/serve-liaison.mjs`.
- **Effets montrés sur la carte** : liste commune aux quatre jeux dans [js/data/effets-communs.js](js/data/effets-communs.js), copiée dans la carte par le même script. Chaque jeu rattache ses armes, actions, Traits et pouvoirs à un effet, une attente ou une raison (`js/core/rattachement-effets.js`) ; `tests/unit/chapeau/effets-couverture.test.mjs` échoue sur tout oubli.
- **Données communes aux trois dépôts** : espèces (Taille, Mouvement, formule des Blessures, seuil de mutation) et constantes de la liaison carte (canal, version, délais). Source unique : [js/data/donnees-communes.js](js/data/donnees-communes.js), à ne modifier qu’ici. Copies : `js/core/donnees-communes.js` (Map Display) et `js/data/donnees-communes.js` (fiches).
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
imperium/                 Imperium Maledictum : même organisation, données dans donnees/, écrans ui-*.js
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

- Liaison Map Display : [docs/CONTRAT_LIAISON_MAP_DISPLAY.md](docs/CONTRAT_LIAISON_MAP_DISPLAY.md).
- Écriture vers les fiches (contrat `outil-mj`) : [docs/specs/chantier-h-ecriture-fiches/plan.md](docs/specs/chantier-h-ecriture-fiches/plan.md).
- Moteur d’effets unifié (cumul, familles, suppléments sans code) : [docs/specs/moteur-effets-unifie/](docs/specs/moteur-effets-unifie/) ; briques générées : `briques.md`.
- Engagements : [docs/specs/engagements/](docs/specs/engagements/).
- Contenu de supplément en JSON : `js/data/v5-supplements.json`, chargé par `js/core/supplement-loader.js`.
- Contrats de talents, sorts et prières : `js/data/v5-*-contracts.json` ; matrice : [docs/MATRICE_REFERENCES_ET_MOTEURS.md](docs/MATRICE_REFERENCES_ET_MOTEURS.md).
- Règles Firebase : `firebase.database.rules.json` (voir plus bas).
- Analyse d’ensemble du 08/11/2026 : [docs/RAPPORT_ANALYSE_08_11_2026.md](docs/RAPPORT_ANALYSE_08_11_2026.md).

### Version des sauvegardes

Chaque sauvegarde (IndexedDB, points de restauration, fichier exporté, repli localStorage via la clé `wfrp.schema.v1`) porte `schemaVersion` (`CURRENT_SCHEMA_VERSION` dans `js/core/migrations.js`), distinct de `appVersion`. Toute lecture passe par `applySchemaMigrations` (via `migrateSnapshot`) : une absence vaut 0, les étapes de `SCHEMA_MIGRATIONS` s’appliquent dans l’ordre, et une version future est refusée sans rien écraser. Pour transformer des sauvegardes existantes :

1. Ajouter à la fin de `SCHEMA_MIGRATIONS` l’étape `{ from: N, to: N + 1, description, migrate(data, { report }) }`. Elle est pure, rend la sauvegarde transformée et note dans `report` ce qu’elle change.
2. Monter `CURRENT_SCHEMA_VERSION` à `N + 1`, et `SYNC_PROTOCOL_VERSION` (`js/core/sync-protocol.js`) avec, qui doit lui rester égal.
3. Ajouter un test de l’étape sur une sauvegarde figée dans `tests/fixtures/`. `tests/unit/stockage/version-sauvegardes.test.js` échoue tant que la chaîne ne couvre pas la version courante.

Étapes réelles à ce jour : 3 → 4 (soins hors rencontre : les anciens suivis sans participant sont rattachés au personnage du PJ ou archivés ; test `tests/unit/stockage/migration-suivis.test.js`). Un document de synchronisation écrit dans un schéma plus ancien est relu par la même chaîne (`normalizeRemoteDocument`), et la règle Firebase doit accepter le nouveau numéro.

La lecture ne réécrit rien : la sauvegarde garde son ancien numéro jusqu’à la prochaine écriture, et l’étape se rejoue à chaque ouverture d’ici là. Elle doit donc rendre le même résultat si on la rejoue sur la même entrée. Une fois réécrite, la sauvegarde porte le nouveau numéro et ne repasse plus par l’étape.

## Lancement en local

Aucune étape de build : servir le dossier avec n’importe quel serveur statique, puis ouvrir l’adresse affichée.

```bash
python -m http.server 8080
```

## Tests

Node 24. Suite complète, une seule fois à la fin du travail :

```bash
node --test "tests/unit/**/*.test.js"
node --test "tests/unit/**/*.test.mjs"
```

`npm test` enchaîne les deux. Ne jamais cibler un dossier (`node --test tests/unit/<dossier>` échoue sous Node 24) : cibler un fichier, par exemple `node --test tests/unit/combat/degats-et-armures.test.js`. Les parcours navigateur (Playwright ; Edge sur Windows, Chrome sur Mac) se lancent à part sous `timeout 120` : `npm run test:browser-all` ou le script `test:*` voulu de `package.json`.

## Version et publication

`node tools/bump-version.mjs X.Y.Z` écrit la version partout (dont le nom du cache). Les notes de version se rédigent dans `docs/SUIVI_EVOLUTION.md`. La publication est un push sur `main`, après le feu vert du MJ.

## 🔒 Sécurité Firebase (Vérification §12.3)

La configuration Firebase (`firebaseConfig`) dans `js/core/sync.js` est **publicly accessible** par conception client.

La sécurité est assurée par les **Firebase Security Rules** sur Realtime Database.

Le fichier de règles de production versionné est [`firebase.database.rules.json`](firebase.database.rules.json). Les branches v1 et v2 restent lisibles uniquement par le compte propriétaire pour permettre la reprise, mais leurs écritures sont bloquées afin d’éviter qu’un ancien client ne remplace un état plus récent. La version 3.13.0 utilise `wfrp-sessions-v3/$uid/current`, isolé par compte, avec validation du schéma (3 ou 4 depuis le chantier « soins hors rencontre »), de la révision et des reçus. Toute montée de `CURRENT_SCHEMA_VERSION` exige de déployer ces règles avant de publier l’outil.

Pour déployer uniquement ces règles sur le projet Firebase configuré :

```bash
npx firebase-tools deploy --only database --project outil-mj-warhammer
```

Cette commande publie les règles de Realtime Database; elle n'écrit ni ne migre les données. Vérifier ensuite dans Firebase Console que la version active correspond à `firebase.database.rules.json`. La fixture `firebase.database.rules.v2.test.json` est réservée aux tests et n'est pas la source de déploiement.

La première connexion v3 reprend la séance v2 si aucune racine v3 n’existe, sans modifier la source v2. Une racine v3 existante est conservée. Les anciennes données v1 restent accessibles au propriétaire pour une récupération explicite ; voir le [guide de reprise](docs/GUIDE_FICHES_PJ_ET_REPRISE_V3.md).

---

## 🌐 Navigateurs supportés

Pour la connexion Google et la synchronisation sur téléphone Android, utiliser **Chrome**. Le MJ a confirmé en production la connexion et la récupération des données de son compte sur le téléphone après usage sur ordinateur (8 octobre 2026, version 3.12.3).

**Brave n'est pas pris en charge pour la connexion Google et la synchronisation.** L'échec a été constaté sur Brave Android : la fenêtre de connexion se ferme avec `auth/popup-closed-by-user`, même avec les protections du site désactivées. Cette limitation est acceptée ; aucun correctif spécifique Brave n'est planifié. L'ouverture du formulaire Google sous Brave Windows a été vérifiée, sans validation d'une connexion complète.

Les contrôles navigateur automatisés utilisent Edge sur Windows. Le projet utilise des API modernes (modules ES, `<dialog>`, `structuredClone`, `:has()`). Les autres environnements ne sont pas garantis. Voir le [guide de connexion et de reprise](docs/GUIDE_FICHES_PJ_ET_REPRISE_V3.md) et la [recette du lot 1](docs/RECETTE_FICHES_PJ.md).
