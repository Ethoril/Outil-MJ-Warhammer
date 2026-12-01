# Recette Imperium Maledictum v2 (extension complète)

Cette recette vérifie l'extension v2 d'Imperium avant sa publication. Elle tourne en local, ne publie rien et n'écrit dans aucune base distante. Cocher `[y]` (conforme) ou `[x]` (à reprendre) et noter les remarques sous chaque point, comme dans `docs/RECETTE_UTILISATEUR.md`.

## Résultat (30/11/2026)

Le MJ n'ayant pas le temps de la jouer à la main, la recette a été jouée par des scripts Playwright, un par point : `timeout 120 node tests/recette-imperium-v2.browser.mjs [V2-n …]` (parties dans `tests/recette-imperium-v2/`, captures et résultats dans `tmp/recette-v2/`, rapports de la première passe `tmp/recette-v2/RAPPORT-{A,B,C}.md`). Première passe : 4 points conformes, 11 en écart. Sept lots de correction (RV1 à RV7) et les décisions du MJ du 30/11 ont suivi ; au rejeu, les **15 points sont conformes**. Chaque remarque dit ce qui a été joué et ce qui a été corrigé.

## Démarrer

Dans l'app, lancer le serveur « imperium-recette » (port 8772), ou depuis un terminal :

```sh
node "E:/Outil MJ Warhammer/.claude/worktrees/multi-jeux-im/tools/serve-liaison.mjs" 8772 E:/rpg-map-display
```

- Outil : `http://localhost:8772/Outil-MJ-Warhammer/imperium/` (menu « Jeu » → Imperium Maledictum).
- Carte : `http://localhost:8772/rpg-map-display/gm.html` (version à jour de la carte).
- Raccourcis : `1` Préparer, `2` Jouer, `3` Campagne, `4` Bibliothèque (hors saisie).

Profils du livre utiles (onglet Bibliothèque) : Psyker primaris (Livre de base p. 321), Tech-prêtre (p. 324), Avant-garde Skitarii (Mechanicus Joueur), Cybercanidé Serberys (Mechanicus Joueur p. 118), Hôte de démon et Disque de Tzeentch (Inquisition MJ) ; véhicule : Porteur de cargaison.

## Non-régression

- [y] V2-0 · Warhammer, Cthulhu et Imperium v1 inchangés
  1. Ouvrir Warhammer puis L'Appel de Cthulhu par le menu « Jeu » : écrans habituels.
  2. Dans Imperium, jouer une rencontre comme en v1 : dés vides + « Lancer », Supériorité, Destin, Zones, inversion par l'Avantage.
  Attendu : aucun changement de comportement hors des nouveautés ci-dessous.
  Remarques : Joué le 30/11 par `tests/recette-imperium-v2.browser.mjs` : Warhammer à la racine, L'Appel de Cthulhu par le menu « Jeu », rencontre v1 (dés vides + « Lancer », Supériorité, Destin relancé puis brûlé, Zones, inversion en 27). Défauts v1 relevés et corrigés : identifiants techniques au journal, colonne Destin tronquée (RV1). Captures `tmp/recette-v2/V2-0-*.png`.

## Préparer

- [y] V2-1 · Onglets et options de règles
  1. Vérifier les 4 onglets et les raccourcis 1 à 4.
  2. À la composition, cocher Tir en mêlée et Résistance aux États (Livre de base p. 314) ; laisser Possession démoniaque et Marques du Chaos décochées.
  3. Lancer la rencontre.
  Attendu : options éteintes par défaut ; en Jouer, la ligne « Options actives » montre les deux options cochées.
  Remarques : 4 onglets et raccourcis 1 à 4 (sans effet dans un champ), 4 options décochées par défaut, « Options actives » limitée aux deux cochées. Conforme dès la première passe. Captures `V2-1-*.png`.

- [y] V2-2 · Formulaire de profil : psyker, champ de force, bouclier
  1. Créer un PJ psyker (assermenté, bonus de Seuil Warp, quelques pouvoirs du catalogue de 91).
  2. Créer un PJ avec un bouclier et un champ de force (réfracteur ou de conversion) pris dans le catalogue.
  Attendu : en Jouer, la fiche montre Charge Warp / Seuil, Corruption / Seuil, champ actif ou hors service.
  Remarques : Première passe : Seuil Warp d'un assermenté à 7 au lieu de 12 (le talent double le bonus de FM, Livre de base p. 115) → corrigé, Seuils imprimés du catalogue retrouvés (RV3) ; page de l'Icône du Juste (IPG p. 92) → corrigée (RV1). Décision du MJ : augmétiques du catalogue au formulaire ; un PJ avec attache de données se connecte à la Noosphère (RV7).

## Bibliothèque

- [y] V2-3 · Bestiaire des six livres
  1. Parcourir l'arbre (Livre de base, Mechanicus Joueur, Mechanicus MJ, Macharian, Inquisition Joueur, Inquisition MJ), filtrer par livre, rôle et texte.
  2. Ouvrir une fiche : valeurs, page citée, note de coquille quand le livre se contredit.
  3. Parcourir les onglets Armurerie, Protections, Pouvoirs psychiques, Véhicules, Munitions, Mods d'armes, Talents (sans XP).
  Attendu : 112 profils ; onglets complets ; noms en français (anglais en infobulle) ; économie affichée sans calcul.
  Remarques : 112 profils comptés (Livre de base 49, Mechanicus Joueur 12, Mechanicus MJ 14, Macharian 8, Inquisition Joueur 9, Inquisition MJ 20) ; trois fiches confrontées au livre, conformes ; note de coquille de Mandrake visible. Corrigés : identifiants d'armes et « kind » sur les fiches, noms de champs dans des Notes, infobulles anglaises manquantes (RV1) ; 11 noms traduits, noms propres gardés (décision du MJ).

- [y] V2-4 · Ajouter à la rencontre et renforts
  1. Hors rencontre : « Ajouter à la rencontre (N) » sur un profil → il rejoint la composition (onglet Préparer).
  2. Pendant une rencontre : même bouton sur un autre profil.
  Attendu : le renfort entre à son rang d'Initiative dans le round en cours (après l'acteur courant s'il a encore à jouer, sinon au round suivant) ; un PJ déjà en jeu est refusé.
  Remarques : Hors rencontre → composition ; en rencontre, renfort à son rang d'Initiative (rang dépassé : round suivant) ; PJ déjà en jeu refusé. Décision du MJ : la Zone d'arrivée se choisit à l'ajout (RV1). Vu au passage et corrigé : tir proposé à un profil sans arme à distance (RV1).

## Jouer : protections et options

- [y] V2-5 · Tir en mêlée, boucliers, champs de force
  1. Option Tir en mêlée active : tirer sur une cible engagée ; choisir la victime de la balle perdue.
  2. Attaquer un PJ à bouclier, puis un PJ à champ de force : Surcharge, et flash d'un champ de conversion (10 dégâts réduits ou plus, y compris en Surcharge : décision du 27/11), porteur non aveuglé.
  Attendu : dés demandés dans des cases vides + « Lancer » ; résultats lisibles au journal avec la page.
  Remarques : Tir en mêlée avec choix de la victime (p. 314), bouclier (Défensive, Rend, p. 142), champs réfracteur et de conversion, Surcharge, flash sans aveugler le porteur (décision du 27/11). Corrigés : l'état Aveuglé n'avait aucun effet (p. 356, RV3, puis DR borné à -0 après contre-vérification) ; pas de bouton pour couper un champ ni parer une zone au bouclier (RV4) ; noms de fonctions au journal (RV5).

## Jouer : psychique

- [y] V2-6 · Manifester, Pousser, soutenir
  1. Avec un Psyker primaris : manifester un pouvoir, puis Pousser (Avantage + 1d10 de Charge Warp).
  2. Manifester un pouvoir de durée Soutenu, puis « Cesser le soutien ».
  Attendu : jauge Charge Warp / Seuil à jour ; un pouvoir soutenu fixe le plancher de Charge Warp et disparaît à « Cesser » (Livre de base p. 162).
  Remarques : Psyker primaris : manifestation, Pousser (Avantage + 1d10), pouvoir Soutenu qui fixe le plancher, « Cesser le soutien » (p. 162-163). Corrigés : la manifestation ignorait la spécialisation de la discipline (p. 98, profil p. 321, RV3) ; identifiant du pouvoir au journal (RV5).

- [y] V2-7 · Abjurer, purger, Périls
  1. Pendant le tour d'un psyker, faire abjurer un autre psyker (« Abjurer le sorcier »).
  2. Purger la Charge Warp ; dépasser le Seuil puis subir les Périls du Warp ; avec Rouleau consacré, choisir « Relancer » ou « Garder ».
  Attendu : l'abjuration réduit la manifestation adverse du round seulement ; Phénomènes et Périls tirés et appliqués.
  Remarques : Abjuration pendant le tour du psyker, purge avec Rouleau consacré (« Relancer » / « Garder »), Seuil dépassé puis Périls (p. 162-166). Corrigés : l'abjuration réduisait toutes les manifestations du round au lieu de la suivante (p. 163, RV3) ; cases Pousser et Rouleau cochées mais non transmises (RV4) ; Rouleau sur les Périls du début de tour sans accès (RV4) ; libellés (RV5).

## Jouer : corruption et possession

- [y] V2-8 · Corruption
  1. Exposer un personnage à une source de Corruption, puis lancer le test de seuil.
  2. Rater un test de seuil avec « Forger son âme ».
  3. Rite binaire avec un Tech-prêtre.
  Attendu : Mutation ou Malignité tirée ; « Forger son âme » évite la mutation et brûle 1 Destin (Livre de base p. 220).
  Remarques : Exposition, test de seuil, Mutation (1d10 pair) ou Malignité (impair), Rite binaire du Tech-prêtre. Corrigés : « Forger son âme » se décidait avant le jet ; il est maintenant proposé après le tirage et seulement sur une Mutation (p. 220, RV3) ; liste d'exécutants du rite limitée à l'acteur (RV3) ; libellés (RV5).

- [y] V2-9 · Possession démoniaque (option)
  1. Activer l'option Possession démoniaque en cours de rencontre.
  2. Ajouter un Hôte de démon (renfort) ; initier, résister, exorciser.
  Attendu : l'Hôte de démon entre à 70 de Corruption, possédé ; options éteintes tant qu'on ne les active pas.
  Remarques : Options éteintes par défaut ; Possession activée en cours de rencontre ; Hôte de démon en renfort à 70, possédé (IGG p. 81-82) ; initier, résister, exorciser. Corrigés : case Possession restée décochée après activation (RV4) ; identifiant et page fausse des options au journal, élision « d'Acolyte » (RV5).

## Jouer : montures, véhicules, carte

- [y] V2-10 · Montures et pion monté
  1. Ouvrir la carte (`gm.html`) à côté de l'outil.
  2. Faire monter un cavalier (plus petit que sa monture) sur sa monture, puis la déplacer, puis descendre.
  Attendu : la carte vérifie que le cavalier est voisin de sa monture (sinon « Rapprochez le cavalier de sa monture sur la carte ») ; puis un seul pion : image de la monture, portrait du cavalier en médaillon (contrat §8.1) ; au démontage, deux pions.
  Remarques : Joué sur la vraie carte (`gm.html`, même navigateur) : un seul pion monté (image de la monture, portrait du cavalier en médaillon, contrat §8.1), déplacé, deux pions au démontage. Corrigé : la remonte n'interrogeait pas la carte ; elle envoie `mount.request` et refuse « Rapprochez le cavalier de sa monture sur la carte » quand il n'est pas voisin (RV7). Libellé de l'attendu corrigé dans ce document.

- [y] V2-11 · Véhicules
  1. Ajouter un Porteur de cargaison (instances -1, -2), embarquer un conducteur.
  2. L'attaquer, tirer un critique de véhicule, jouer une action du Macharian (par exemple « Se rapprocher »).
  Attendu : dégâts, critiques et actions appliqués ; le véhicule n'a pas de pion sur la carte (voulu en v2).
  Remarques : Porteurs de cargaison -1/-2, conducteur, attaque et critique (Livre de base p. 226-227), « Se rapprocher » (Macharian p. 70) ; aucun pion de véhicule sur la carte (voulu). Corrigés (RV2) : critiques affichés par leur identifiant, Zone absente de la légende, messages « introuvable » avant toute saisie, fiche qui débordait de sa colonne.

## Campagne

- [y] V2-12 · Patron, Influence, Contacts, Activités
  1. Choisir un Patron pré-tiré (Macharian ou Inquisition MJ ; le Livre de base n'en imprime pas, seulement des tables de création, p. 17-44), ajuster l'Influence, ajouter un Contact.
  2. Jouer une Activité du Livre de base, du Mechanicus, du Macharian et de l'Inquisition ; tirer un Événement entre missions (table Inquisition comprise).
  Attendu : dés demandés en cases vides ; résultats au journal de campagne.
  Remarques : Patrons pré-tirés du Macharian (p. 123-124) et de l'Inquisition MJ (p. 62-63), Influence, Contacts, une Activité de chaque livre, Événements (table Inquisition comprise). Corrigés (RV6) : journal de campagne illisible (identifiants, « voir détail » sans détail), valeurs anglaises et identifiant d'Ordo sur la fiche Patron. Libellé de l'étape corrigé : le Livre de base n'imprime pas de Patron pré-tiré.

- [y] V2-13 · Suppléments de campagne
  1. Activer la Subtilité, appliquer la checklist de fin de rencontre.
  2. Réquisition, Débriefing, Mercenaires et Loyauté, tables du Macharian et de l'Inquisition MJ, crise de foi, érosion des Contacts, recherche d'archives.
  Attendu : chaque action passe par le moteur ; résultat au journal ou en message.
  Remarques : Subtilité et checklist, Réquisition, Débriefing, Mercenaires et Loyauté, tables Macharian et Inquisition MJ, érosion, archives. Corrigé (RV6) : la crise de foi n'était pas jouable par l'interface ; Avantages et Handicaps au formulaire du Patron, et à la crise le MJ choisit un Avantage **et** un Handicap de remplacement (le livre impose les deux, IPG p. 35) ; libellés.

## Sauvegarde et hors ligne

- [y] V2-14 · Rechargement, export, hors ligne
  1. Recharger la page en pleine rencontre et en pleine campagne ; exporter puis importer un fichier.
  2. Couper le réseau (outils du navigateur, hors ligne) et recharger.
  Attendu : rencontre et campagne retrouvées ; les 4 onglets s'ouvrent hors ligne.
  Remarques : Rechargement en pleine rencontre et en pleine campagne, export puis import dans un navigateur vierge, hors ligne (4 onglets, 112 profils). Conforme dès la première passe.

## Manques connus (tranchés le 30/11/2026)

- Noosphère : le formulaire équipe les augmétiques du catalogue, dont l'attache de données (Mechanicus Joueur p. 97) : corrigé (RV7).
- Crise de foi (Inquisition Joueur p. 35) : remplaçants choisis par le MJ, un Avantage et un Handicap comme le veut le livre : corrigé (RV6).
- Philosophies : identifiant brut de l'Ordo retiré de la fiche (RV6) ; le livre d'origine d'une Philosophie reste déduit de sa page.
- Renfort : Zone d'arrivée choisie à l'ajout (RV1).
- « Indice Warp » pour Warp Rating : gardé (MJ), anglais en infobulle.
- Cybercanidé Serberys imprimé de taille Moyenne (Mechanicus Joueur p. 118) : donnée gardée fidèle au livre ; la recette monte un cavalier Petit (Livre de base p. 203).
- Noms de profils restés en anglais : 11 traduits, noms propres gardés (« Avant-garde Skitarii », « Technaugure ») ; anglais en infobulle.

## Points ouverts après la contre-vérification de RV3, corrigés en 4.3.1 (lot RV9)

- Pouvoirs mineurs : chacun se teste à la spécialisation que le livre lui donne (Livre de base p. 166-171, 21 pouvoirs ; Inquisition Joueur p. 68-69, 5 pouvoirs), au lieu de la Maîtrise psychique de base.
- « Forger son âme » (p. 220) : proposé aussi pour une Marque du Chaos (Inquisition MJ p. 49-50) et pour une paire de Mutations subtiles (Inquisition Joueur p. 66), refusée en entier pour 1 Destin (décision du MJ).
