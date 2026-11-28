# Recette Imperium Maledictum v2 (extension complète)

Cette recette vérifie l'extension v2 d'Imperium avant sa publication. Elle tourne en local, ne publie rien et n'écrit dans aucune base distante. Cocher `[y]` (conforme) ou `[x]` (à reprendre) et noter les remarques sous chaque point, comme dans `docs/RECETTE_UTILISATEUR.md`.

## Démarrer

Dans l'app, lancer le serveur « imperium-recette » (port 8772), ou depuis un terminal :

```sh
node "E:/Outil MJ Warhammer/.claude/worktrees/multi-jeux-im/tools/serve-liaison.mjs" 8772 E:/rpg-map-display
```

- Outil : `http://localhost:8772/Outil-MJ-Warhammer/imperium/` (menu « Jeu » → Imperium Maledictum).
- Carte : `http://localhost:8772/rpg-map-display/gm.html` (version à jour de la carte).
- Raccourcis : `1` Préparer, `2` Jouer, `3` Campagne, `4` Bibliothèque (hors saisie).

Profils du livre utiles (onglet Bibliothèque) : Psyker primaris (Livre de base p. 321), Tech-prêtre (p. 324), Skitarii Vanguard (Mechanicus Joueur), Cybercanidé Serberys (Mechanicus Joueur p. 118), Hôte de démon et Disque de Tzeentch (Inquisition MJ) ; véhicule : Porteur de cargaison.

## Non-régression

- [ ] V2-0 · Warhammer, Cthulhu et Imperium v1 inchangés
  1. Ouvrir Warhammer puis L'Appel de Cthulhu par le menu « Jeu » : écrans habituels.
  2. Dans Imperium, jouer une rencontre comme en v1 : dés vides + « Lancer », Supériorité, Destin, Zones, inversion par l'Avantage.
  Attendu : aucun changement de comportement hors des nouveautés ci-dessous.
  Remarques :

## Préparer

- [ ] V2-1 · Onglets et options de règles
  1. Vérifier les 4 onglets et les raccourcis 1 à 4.
  2. À la composition, cocher Tir en mêlée et Résistance aux États (Livre de base p. 314) ; laisser Possession démoniaque et Marques du Chaos décochées.
  3. Lancer la rencontre.
  Attendu : options éteintes par défaut ; en Jouer, la ligne « Options actives » montre les deux options cochées.
  Remarques :

- [ ] V2-2 · Formulaire de profil : psyker, champ de force, bouclier
  1. Créer un PJ psyker (assermenté, bonus de Seuil Warp, quelques pouvoirs du catalogue de 91).
  2. Créer un PJ avec un bouclier et un champ de force (réfracteur ou de conversion) pris dans le catalogue.
  Attendu : en Jouer, la fiche montre Charge Warp / Seuil, Corruption / Seuil, champ actif ou hors service.
  Remarques :

## Bibliothèque

- [ ] V2-3 · Bestiaire des six livres
  1. Parcourir l'arbre (Livre de base, Mechanicus Joueur, Mechanicus MJ, Macharian, Inquisition Joueur, Inquisition MJ), filtrer par livre, rôle et texte.
  2. Ouvrir une fiche : valeurs, page citée, note de coquille quand le livre se contredit.
  3. Parcourir les onglets Armurerie, Protections, Pouvoirs psychiques, Véhicules, Munitions, Mods d'armes, Talents (sans XP).
  Attendu : 112 profils ; onglets complets ; noms en français (anglais en infobulle) ; économie affichée sans calcul.
  Remarques :

- [ ] V2-4 · Ajouter à la rencontre et renforts
  1. Hors rencontre : « Ajouter à la rencontre (N) » sur un profil → il rejoint la composition (onglet Préparer).
  2. Pendant une rencontre : même bouton sur un autre profil.
  Attendu : le renfort entre à son rang d'Initiative dans le round en cours (après l'acteur courant s'il a encore à jouer, sinon au round suivant) ; un PJ déjà en jeu est refusé.
  Remarques :

## Jouer : protections et options

- [ ] V2-5 · Tir en mêlée, boucliers, champs de force
  1. Option Tir en mêlée active : tirer sur une cible engagée ; choisir la victime de la balle perdue.
  2. Attaquer un PJ à bouclier, puis un PJ à champ de force : Surcharge, et flash d'un champ de conversion (10 dégâts réduits ou plus, y compris en Surcharge : décision du 27/11), porteur non aveuglé.
  Attendu : dés demandés dans des cases vides + « Lancer » ; résultats lisibles au journal avec la page.
  Remarques :

## Jouer : psychique

- [ ] V2-6 · Manifester, Pousser, soutenir
  1. Avec un Psyker primaris : manifester un pouvoir, puis Pousser (Avantage + 1d10 de Charge Warp).
  2. Manifester un pouvoir de durée Soutenu, puis « Cesser le soutien ».
  Attendu : jauge Charge Warp / Seuil à jour ; un pouvoir soutenu fixe le plancher de Charge Warp et disparaît à « Cesser » (Livre de base p. 162).
  Remarques :

- [ ] V2-7 · Abjurer, purger, Périls
  1. Pendant le tour d'un psyker, faire abjurer un autre psyker (« Abjurer le sorcier »).
  2. Purger la Charge Warp ; dépasser le Seuil puis subir les Périls du Warp ; avec Rouleau consacré, choisir « Relancer » ou « Garder ».
  Attendu : l'abjuration réduit la manifestation adverse du round seulement ; Phénomènes et Périls tirés et appliqués.
  Remarques :

## Jouer : corruption et possession

- [ ] V2-8 · Corruption
  1. Exposer un personnage à une source de Corruption, puis lancer le test de seuil.
  2. Rater un test de seuil avec « Forger son âme ».
  3. Rite binaire avec un Tech-prêtre.
  Attendu : Mutation ou Malignité tirée ; « Forger son âme » évite la mutation et brûle 1 Destin (Livre de base p. 220).
  Remarques :

- [ ] V2-9 · Possession démoniaque (option)
  1. Activer l'option Possession démoniaque en cours de rencontre.
  2. Ajouter un Hôte de démon (renfort) ; initier, résister, exorciser.
  Attendu : l'Hôte de démon entre à 70 de Corruption, possédé ; options éteintes tant qu'on ne les active pas.
  Remarques :

## Jouer : montures, véhicules, carte

- [ ] V2-10 · Montures et pion monté
  1. Ouvrir la carte (`gm.html`) à côté de l'outil.
  2. Faire monter un cavalier (plus petit que sa monture) sur sa monture, puis la déplacer, puis descendre.
  Attendu : sur la carte, un seul pion : portrait du cavalier, monture en surimpression ; au démontage, deux pions.
  Remarques :

- [ ] V2-11 · Véhicules
  1. Ajouter un Porteur de cargaison (instances -1, -2), embarquer un conducteur.
  2. L'attaquer, tirer un critique de véhicule, jouer une action du Macharian (par exemple « Se rapprocher »).
  Attendu : dégâts, critiques et actions appliqués ; le véhicule n'a pas de pion sur la carte (voulu en v2).
  Remarques :

## Campagne

- [ ] V2-12 · Patron, Influence, Contacts, Activités
  1. Choisir un Patron pré-tiré (Livre de base, ou Inquisition MJ), ajuster l'Influence, ajouter un Contact.
  2. Jouer une Activité du Livre de base, du Mechanicus, du Macharian et de l'Inquisition ; tirer un Événement entre missions (table Inquisition comprise).
  Attendu : dés demandés en cases vides ; résultats au journal de campagne.
  Remarques :

- [ ] V2-13 · Suppléments de campagne
  1. Activer la Subtilité, appliquer la checklist de fin de rencontre.
  2. Réquisition, Débriefing, Mercenaires et Loyauté, tables du Macharian et de l'Inquisition MJ, crise de foi, érosion des Contacts, recherche d'archives.
  Attendu : chaque action passe par le moteur ; résultat au journal ou en message.
  Remarques :

## Sauvegarde et hors ligne

- [ ] V2-14 · Rechargement, export, hors ligne
  1. Recharger la page en pleine rencontre et en pleine campagne ; exporter puis importer un fichier.
  2. Couper le réseau (outils du navigateur, hors ligne) et recharger.
  Attendu : rencontre et campagne retrouvées ; les 4 onglets s'ouvrent hors ligne.
  Remarques :

## Manques connus (à trancher)

- Noosphère : le formulaire de profil n'équipe pas l'augmétique « attache de données » (Mechanicus Joueur p. 97) ; un PJ créé dans l'outil ne peut pas se connecter.
- Crise de foi (Inquisition Joueur p. 35) : pas de choix de l'Avantage ou du Handicap de remplacement.
- Philosophies : livre d'origine déduit de la page ; identifiant brut de l'Ordo affiché à côté de son nom.
- Renfort : arrive toujours dans la première Zone (déplaçable ensuite).
- « Indice Warp » : terme retenu pour Warp Rating (anglais en infobulle).
- Cybercanidé Serberys imprimé de taille Moyenne (Mechanicus Joueur p. 118) alors qu'une monture doit dépasser son cavalier (Livre de base p. 203) : donnée gardée fidèle au livre.
- Quelques noms de profils restent en anglais (ex. « Skitarii Vanguard »).
