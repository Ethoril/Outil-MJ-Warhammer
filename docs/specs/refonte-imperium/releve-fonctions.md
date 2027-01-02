# Relevé des fonctions des écrans d'Imperium Maledictum (CA5)

02/01/2027. Ancien écran : `imperium/app.js`, `imperium/index.html` et `imperium/ui-*.js` de la branche `claude/project-thread-cymj99` (4.23.1).
Relevé fait sur le source (identifiants, `data-action`, `data-zone-des`, légendes des `fieldset`). Chaque ligne se coche au lot 7, après
comptage dans le navigateur de ce qu'il faut ouvrir avant la commande : **2 ouvertures au plus** (CA5).
Emplacements : **haut** (barre du haut), **⋯** (menu), **frise**, **fiche** (fiche d'un combattant, zone acteur), **cartouches**,
**à décider**, **bloc X** (bloc du centre montré par la carte X de la barre d'actions), **Préparer / réserve**, **Préparer / armes**,
**Préparer / rencontre**. Les identifiants ne changent pas.

## Barre du haut et menu

| ✓ | Identifiant | Rôle | Emplacement prévu |
|---|---|---|---|
| [ ] | `#onglet-preparer`, `#onglet-jouer`, `#onglet-campagne`, `#onglet-bibliotheque` | quatre écrans | haut |
| [ ] | `#round` | round en cours | haut |
| [ ] | `#superiorite-entete`, `superiorite-moins`, `superiorite-plus` | Supériorité du groupe et réglage ± (p. 196-197) | haut (les ± quittent « État de la rencontre ») |
| [ ] | `#annuler`, `#retablir` | historique | haut |
| [ ] | `#statut-sauvegarde` | état de la sauvegarde | haut |
| [ ] | `#fin-tour`, zone `des-tour` | passer le tour, dés du passage de tour (Enflammé 1d5…) | haut ; dés demandés dans « à décider » |
| [ ] | `terminer-rencontre` | report sur la réserve (p. 214-215, 220) | haut |
| [ ] | `abandonner-rencontre` | abandon sans report | ⋯ |
| [ ] | `#app-menu-jeux`, `#btn-theme-toggle` | jeu, thème | ⋯ |
| [ ] | `exporter`, `importer`, `#fichier-import`, `versions`, `effacer` | menu Fichiers | ⋯ |
| [ ] | `#btn-maj-recherche`, `#btn-maj-appliquer`, `#maj-statut` | mise à jour | ⋯ |
| [ ] | `#message` | messages et refus | sous la barre du haut (inchangé) |

## Rencontre composée, décisions

| ✓ | Identifiant | Rôle | Emplacement prévu |
|---|---|---|---|
| [ ] | `#commencer`, zone `commencer` | commencer le round 1 (surprise en round 0) | bloc « Rencontre » ouvert d'office avant le round 1 |
| [ ] | `#decision`, `#titre-decision` | cadre de la décision en attente | à décider |
| [ ] | `#egalite-init`, `data-egalite-init`, zone `egalite-init` | égalité d'initiative (p. 198) | à décider |
| [ ] | `#inversion`, `data-inversion`, zone `inversion` | inverser le jet (p. 189) | à décider |
| [ ] | `#egalite`, `data-egalite`, zone `egalite` | égalité parfaite, relancer (p. 190) | à décider |
| [ ] | `data-tir-en-melee`, zone `tir-en-melee` | balle perdue (option p. 314) | à décider |
| [ ] | `rendreRelanceScroll` (`ui-psychique.js`) | relance du rouleau consacré (IPG p. 95) | à décider |
| [ ] | `#entree-zone`, zone `entree-zone` | entrée dans une zone piégée ou gazée (IPG p. 78, 89-90) | à décider |
| [ ] | `rendreForgerAme` (`ui-corruption.js`) | forger son âme (p. 220) | à décider |

## Frise et fiche d'un combattant (ligne `#participants tr[data-participant]`)

| ✓ | Identifiant | Rôle | Emplacement prévu |
|---|---|---|---|
| [ ] | rang, nom, genre, rôle, camp | ordre d'initiative | frise |
| [ ] | Blessures x/max | blessures | frise et fiche |
| [ ] | Résolution, Init, Psyker et Charge Warp, Corruption et seuil | valeurs suivies | fiche |
| [ ] | `basculer-champ-force` | champ de force (p. 142) | fiche |
| [ ] | `data-parer-zone`, `parer-bouclier-zone` | parer une zone au bouclier (p. 142, 207) | fiche |
| [ ] | rouleau consacré, monture portée | rappels | fiche |
| [ ] | `details.traits-profil[data-traits-de]` | Traits du profil | fiche |
| [ ] | `scene-carte` (`reveal`, `vanish`) | apparition, disparition sur la carte | fiche |
| [ ] | `#zone-p-<id>` (`data-zone-p`) | zone du combattant | fiche |
| [ ] | critiques, `traiter-critique` | critiques et nombre à traiter | fiche ; nombre à traiter aussi sur la frise |
| [ ] | `retirer-etat`, `#etat-add-<id>`, `#etat-niveau-<id>`, `ajouter-etat` | états | fiche |
| [ ] | `rendreEffetsTemporaires`, `terminer-effet` | effets en cours | fiche |
| [ ] | `#destin-effet-<id>`, `#destin-etat-<id>`, zone `destin`, `depenser-destin` | dépenser le Destin (p. 220) | fiche (PJ) |
| [ ] | `#destin-brule-<id>`, `#destin-jet-<id>`, `bruler-destin` | brûler le Destin (p. 220) | fiche (PJ) |
| [ ] | munitions par arme | chargeurs | fiche |

## Zones et engagements

| ✓ | Identifiant | Rôle | Emplacement prévu |
|---|---|---|---|
| [ ] | `.zone[data-zone-id]`, zone courante | zones de la rencontre | cartouches groupés par zone |
| [ ] | `#traits-zone-<id>` (`data-traits-zone`) | traits de zone | bloc « Zones » |
| [ ] | `rendreNuages`, `dissiper-nuage` | nuages de gaz ou de fumée | bloc « Zones » |
| [ ] | badges d'engagement, `desengager` | paires engagées | bloc « Zones » ; badge sur le cartouche |
| [ ] | `#engager-a`, `#engager-b`, `engager` | engager deux combattants | bloc « Zones » |
| [ ] | `.options-actives` | options de règles actives | bloc « Rencontre » |

## Actions du tour

| ✓ | Identifiant | Rôle | Emplacement prévu |
|---|---|---|---|
| [ ] | `.action-melee` : `#melee-arme`, `#melee-options`, `#melee-cible`, `#melee-defense`, `#melee-localisation`, `#melee-charge`, `#melee-retenir`, `#melee-superiorite`, `#melee-avantages`, `#melee-desavantages`, zone `melee`, `#attaquer` | attaque de mêlée (p. 211) | bloc « Mêlée » ; cible depuis les cartouches |
| [ ] | `.action-tir` : `#tir-arme`, `#tir-options`, `#tir-mode`, `#tir-cible`, `#tir-dispersion`, `#tir-defense`, `#tir-localisation`, `#tir-retenir`, `#tir-superiorite`, `#tir-avantages`, `#tir-desavantages`, zone `tir`, `#tirer` | attaque à distance (p. 212), dispersion (p. 125) | bloc « Tirer » ; cible depuis les cartouches |
| [ ] | `#zone-arme`, `#zone-projectile`, `#zone-couvert`, `#zone-esquive`, `#zone-visee`, `#zone-superiorite`, `#zone-avantages`, `#zone-desavantages`, zone `attaque-zone`, `#attaquer-zone` | attaque d'une zone (Explosion, p. 124) | bloc « Explosion » |
| [ ] | `viser`, `esquiver`, `#tactique-couvert`, `se-couvrir`, `se-desengager`, `prendre-initiative`, `#tactique-recharger`, `recharger`, `#tactique-aider`, `aider`, `fuir` | actions tactiques | bloc « Tactique » |
| [ ] | `#soins-cible`, `#soins-mode`, `#soins-competence`, zone `soins`, `#soigner` | premiers soins, traiter une critique | bloc « Soins » ; cible depuis les cartouches |

## Outils

| ✓ | Identifiant | Rôle | Emplacement prévu |
|---|---|---|---|
| [ ] | `#libre-qui`, `#libre-competence`, `#libre-difficulte`, `#libre-avantages`, `#libre-desavantages`, `#libre-superiorite`, zone `libre`, `#libre-lancer` | test libre | bloc « Test » |
| [ ] | `#oppose-a`, `#oppose-a-comp`, `#oppose-a-dr`, `#oppose-b`, `#oppose-b-comp`, `#oppose-b-dr`, `#oppose-pouvoir`, `#oppose-difficulte`, zone `oppose`, `#oppose-lancer` | test opposé | bloc « Test » |
| [ ] | `#mine-cible`, zone `mine-cerebrale`, `#mine-declencher` | mine cérébrale (IPG p. 89) | bloc « Explosion » |
| [ ] | `#filtre-round`, `#journal` | journal filtré par round | bloc « Journal » (dernière ligne sur la carte) |

## Domaines (`details.domaine[data-domaine]`, accès rapide `.acces-domaines`)

| ✓ | Identifiant | Rôle | Emplacement prévu |
|---|---|---|---|
| [ ] | `.acces-domaines`, `data-ouvrir` (`proposerDomaines`) | domaines suggérés pour l'acteur | marque sur les cartes de la barre d'actions |
| [ ] | `#manifester`, zone `des-manifester`, `psy-*` | manifester un pouvoir (p. 161-163) | bloc « Psychique » |
| [ ] | `cesser-pouvoir-soutenu` | pouvoirs soutenus | bloc « Psychique » |
| [ ] | `#purgation`, `#abjurer`, `#psyk-out`, `#null-rod`, `#warp-buffer`, `#invocation`, `opposer-attaque-daemonhost` | purgation, abjuration, anti-psychique, invocation, Daemonhost (p. 163-164 ; IPG p. 78, 79, 91, 93, 95-96, 108 ; IGG p. 82, 172) | bloc « Psychique » |
| [ ] | `#exposer-corruption`, `#tester-seuil`, `corr-*`, `seuil-*` | exposition et seuil de Corruption (p. 221, 224 ; PL p. 126-127) | bloc « Corruption » |
| [ ] | `#executer-rite`, `#connecter-noosphere`, `#duel-noosphere` | rite binaire, Noosphère, duel (PL p. 122-131) | bloc « Corruption » |
| [ ] | `#initier-possession`, `#resister-possession`, `#dechainer-demon`, `#exorciser-demon`, `lier-demon` | possession démoniaque (IGG p. 79-83, option) | bloc « Corruption » |
| [ ] | `#tirer-daemonblade`, `corruption-daemonblade`, `#fortify-sanctity` | lame démoniaque, sanctité | bloc « Corruption » |
| [ ] | `basculer-option`, `opt-jouer-*` | options de règles en cours de rencontre | bloc « Corruption » (inchangé) |
| [ ] | mutations, malignités, périls, marques | suivi | bloc « Corruption » |
| [ ] | `#monture-candidate`, `#monture-sanglage`, `monter`, `descendre` | monter, descendre (p. 203) | bloc « Montures » |
| [ ] | `#thrall-*`, `#changer-instinct` | tech-thralls (PL p. 112-114) | bloc « Montures » |
| [ ] | `#familier-*`, `#entretien-familier`, `obeissance-familier` | familiers (IPG p. 101-103) | bloc « Montures » |
| [ ] | `ajouter-vehicule` | ajouter un véhicule du catalogue (p. 225-226) | bloc « Véhicules » |
| [ ] | `fieldset.vehicule[data-vehicule-id]` : `embarquer-vehicule`, `descendre-vehicule`, `reprendre-controle-vehicule`, `deplacer-vehicule` (`.veh-deplacer-zone`) | occupants, conduite, déplacement | bloc « Véhicules » |
| [ ] | `.veh-attaquer`, `.veh-evasive`, `.veh-eperonner`, `.veh-reparer`, `.veh-critique`, `.veh-action-mrg`, `.veh-ejection` et leurs zones | attaque, manœuvre évasive, éperonner, réparer, critiques, actions MRG, éjection (p. 226-227, MRG p. 69-84) | bloc « Véhicules » |

## Préparer

| ✓ | Identifiant | Rôle | Emplacement prévu |
|---|---|---|---|
| [ ] | `tr[data-profil]`, `data-compo`, `data-compo-zone` | choisir et compter un profil, sa zone de départ | Préparer / réserve |
| [ ] | `modifier-profil`, `supprimer-profil`, `nouveau-profil` | profils | Préparer / réserve |
| [ ] | `data-suivi`, `data-suivi-retirer`, `corriger-suivi`, `corriger-destin` | corriger le suivi et le Destin d'un PJ | Préparer / réserve (« Corriger l'état » : 1 ouverture) |
| [ ] | `#form-profil`, `#derives`, `fermer-formulaire` | formulaire de profil | remplace la case « Réserve » pendant l'édition |
| [ ] | `nouvelle-seance`, `repos-nuit`, `repos-journee`, `fin-de-mission` | séance, repos (p. 219-220), fin de mission (p. 233-234) | Préparer / rencontre |
| [ ] | `#liste-zones`, `data-zone-nom`, `ajouter-zone`, `supprimer-zone` | zones de la rencontre | Préparer / rencontre |
| [ ] | `#superiorite-initiale`, `#surprise`, `data-option-regle` | Supériorité initiale, surprise (p. 196, 199), options de règles | Préparer / rencontre |
| [ ] | `#composer` | composer la rencontre | Préparer / rencontre |
| [ ] | lignes d'armes, `modifier-arme`, `supprimer-arme`, `nouvelle-arme`, `#form-arme` | armes ; formulaire à la place de la liste pendant l'édition | Préparer / armes |
| [ ] | tirage de la lame démoniaque (IPG p. 80) | bouton « Lancer » du formulaire d'arme | Préparer / armes |

Campagne et Bibliothèque ne changent pas dans ce chantier (spec, § 4).
