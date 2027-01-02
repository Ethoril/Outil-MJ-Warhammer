# Relevé des fonctions des écrans d'Imperium Maledictum (CA5)

02/01/2027. Ancien écran : `imperium/app.js`, `imperium/index.html` et `imperium/ui-*.js` de la branche `claude/project-thread-cymj99` (4.23.1).
Relevé fait sur le source (identifiants, `data-action`, valeurs de `data-zone-des`, légendes des `fieldset`, informations affichées).
Chaque ligne se coche au lot 9 (recette), après comptage dans le navigateur de ce qu'il faut ouvrir avant la commande : **2 ouvertures au plus** (CA5).
Emplacements : **haut** (barre du haut), **⋯** (menu), **frise**, **fiche** (fiche d'un combattant, zone acteur), **cartouches**,
**à décider**, **bloc X** (bloc du centre montré par la carte X de la barre d'actions), **Préparer / réserve**, **Préparer / armes**,
**Préparer / rencontre**, **Campagne / bloc X** (bloc du centre de Campagne montré par sa carte), **Campagne / journal** (zone droite).
« zone `x` » désigne la valeur `data-zone-des="x"` d'une zone de dés ; chaque zone garde son bouton « Lancer » (`ajouterBoutonsLancer`)
et, en cas de saisie refusée, son `#refus-de` (`app.js:249`, retiré à la saisie suivante ; aujourd'hui dans Jouer seulement, étendu à Campagne au lot 8). Les identifiants ne changent pas.

## Barre du haut, menu, porte de connexion

| ✓ | Identifiant | Rôle | Emplacement prévu |
|---|---|---|---|
| [x] | `#ecran-connexion`, `[data-connexion-statut]`, `[data-connexion-google]`, `[data-connexion-reessayer]` (`index.html:34-41`) | porte de connexion Google avant tout écran | plein écran, inchangé |
| [x] | `#onglet-preparer`, `#onglet-jouer`, `#onglet-campagne`, `#onglet-bibliotheque` | quatre écrans | haut |
| [x] | touches `1` à `4` hors saisie (`app.js:2133-2139`) | raccourcis des quatre onglets | inchangé |
| [x] | `#round` | round en cours | haut |
| [x] | `#superiorite-entete`, `superiorite-moins`, `superiorite-plus` (`.superiorite-outils`) | Supériorité du groupe et réglage ± (p. 196-197) | haut (les ± quittent « État de la rencontre ») |
| [x] | `#annuler`, `#retablir` | historique | haut |
| [x] | `#statut-sauvegarde` | état de la sauvegarde | haut |
| [x] | `#fin-tour`, zone `tour` (`#des-tour`) | passer le tour, dés du passage de tour (Enflammé 1d5…) | haut ; dés demandés dans « à décider » |
| [x] | `terminer-rencontre` | report sur la réserve (p. 214-215, 220) | haut |
| [x] | `abandonner-rencontre` | abandon sans report | ⋯ |
| [x] | `#app-menu-jeux`, `#app-menu-jeux-liste`, `#btn-theme-toggle` | jeu, thème | ⋯ |
| [x] | `details.fichiers` : `exporter`, `importer`, `#fichier-import`, `versions` et sa liste `#versions`, `effacer` | menu Fichiers | ⋯ |
| [ ] | `#btn-maj-recherche`, `#btn-maj-appliquer`, `#maj-statut` | mise à jour | ⋯ |
| [x] | `#message` | messages, refus, résultats des tables de Campagne | en bas à droite sur Préparer, Jouer et Campagne ; sous la barre du haut ailleurs |

## Rencontre composée, décisions

| ✓ | Identifiant | Rôle | Emplacement prévu |
|---|---|---|---|
| [x] | carte « Aucune rencontre en cours », bouton `data-onglet="preparer"` « Aller à Préparer » (`app.js:1451-1456`) | Jouer sans rencontre | centre de Jouer |
| [x] | `#commencer`, zone `commencer` | commencer le round 1 (surprise en round 0) | visible d'emblée dans l'action, avant le round 1 (le bloc « Test » est alors le bloc montré) |
| [x] | `#decision`, `#titre-decision` | cadre de la décision en attente | à décider |
| [x] | `#egalite-init`, `data-egalite-init`, zone `egalite-init` | égalité d'initiative (p. 198) | à décider |
| [x] | `#inversion`, `data-inversion`, zone `inversion` | inverser le jet (p. 189) | à décider |
| [x] | `#egalite`, `data-egalite`, zone `egalite` | égalité parfaite, relancer (p. 190) | à décider |
| [x] | `data-tir-en-melee`, zone `tir-en-melee` | balle perdue (option p. 314) | à décider |
| [x] | `.relance-scroll`, `data-relance-scroll` (`true`/`false`), `#des-relance-scroll-relancer`, `#des-relance-scroll-garder` (`ui-psychique.js:355-360`) | relance du rouleau consacré (IPG p. 95) | à décider |
| [x] | `#entree-zone`, zone `entree-zone` | entrée dans une zone piégée ou gazée (IPG p. 78, 89-90) | à décider |
| [x] | `.forger-ame`, `data-forger-ame` (`true`/`false`) (`ui-corruption.js:511-514`) | forger son âme (p. 220) | à décider |
| [x] | lien « Revenir à la décision » / « Revenir à l'action » après chaque `summary` de domaine (`app.js:1531-1537`) | retour à `#decision` ou `#action` | gardé sous le titre de chaque bloc de domaine (« Revenir à l'action ») ; « À décider » est toujours visible à droite |

## Frise et fiche d'un combattant (ligne `#participants tr[data-participant]`)

| ✓ | Identifiant | Rôle | Emplacement prévu |
|---|---|---|---|
| [x] | rang, nom, genre, rôle, camp | ordre d'initiative | rang et nom : frise ; genre, rôle et camp : fiche |
| [x] | Blessures x/max | blessures | frise et fiche |
| [x] | Résolution, Init, Psyker et Charge Warp, Corruption et seuil | valeurs suivies | fiche |
| [x] | champ de force (hors service, actif, inactif), `basculer-champ-force` (`app.js:1144`) | champ de force (p. 142) | fiche |
| [x] | bouclier (nom, valeur), `#parer-zone-<id>`, `data-parer-zone`, `parer-bouclier-zone` (`app.js:1147-1149`) | parer une zone au bouclier (p. 142, 207) | fiche |
| [x] | rouleau consacré, monture portée | rappels | fiche |
| [x] | `details.traits-profil[data-traits-de]` | Traits du profil | fiche |
| [x] | `scene-carte` (`reveal`, `vanish`) | apparition, disparition sur la carte | fiche |
| [x] | `#zone-p-<id>` (`data-zone-p`) | zone du combattant | fiche |
| [x] | critiques, `traiter-critique`, avis « à traiter au round 1 » (`app.js:1166`) | critiques et nombre à traiter | fiche ; nombre à traiter aussi sur la frise |
| [x] | `retirer-etat`, `#etat-add-<id>`, `#etat-niveau-<id>`, `ajouter-etat` | états | fiche |
| [x] | `rendreEffetsTemporaires`, `terminer-effet` | effets en cours | fiche |
| [x] | `.badge.destin` « Destin x/max », « brûlé n » (`app.js:1185-1186`) | Destin restant et brûlé | fiche ; frise (PJ) |
| [x] | `#destin-effet-<id>` (`data-destin-effet`), `#destin-etat-<id>`, zone `destin` (`#des-destin-<id>`, `data-destin-pid`), `depenser-destin` | dépenser le Destin (p. 220) | fiche (PJ) |
| [x] | `#destin-brule-<id>` (`data-destin-brule`), `#destin-jet-<id>`, `bruler-destin` | brûler le Destin (p. 220) | fiche (PJ) |
| [x] | munitions par arme | chargeurs | fiche |

## Zones et engagements

| ✓ | Identifiant | Rôle | Emplacement prévu |
|---|---|---|---|
| [x] | `.zone[data-zone-id]`, zone courante | zones de la rencontre | cartouches groupés par zone ; état des zones et zone courante : bloc « Zones » |
| [x] | `#traits-zone-<id>` (`data-traits-zone`) | traits de zone | bloc « Zones » |
| [x] | `rendreNuages`, `dissiper-nuage` | nuages de gaz ou de fumée | bloc « Zones » |
| [x] | badges d'engagement, `desengager` | paires engagées | bloc « Zones » ; badge sur le cartouche |
| [x] | `#engager-a`, `#engager-b`, `engager` | engager deux combattants | bloc « Zones » |
| [x] | `.options-actives` | options de règles actives | bloc « Rencontre » |

## Actions du tour

| ✓ | Identifiant | Rôle | Emplacement prévu |
|---|---|---|---|
| [x] | `.action-melee` : `#melee-arme`, `#melee-options`, `#melee-cible`, `#melee-defense`, `#melee-localisation`, `#melee-charge`, `#melee-retenir`, `#melee-superiorite`, `#melee-avantages`, `#melee-desavantages`, zone `melee`, `#attaquer` | attaque de mêlée (p. 211) | bloc « Mêlée » ; cible depuis les cartouches |
| [x] | `.action-tir` : `#tir-arme`, `#tir-options`, `#tir-mode`, `#tir-cible`, `#tir-dispersion` (dans `#tir-dispersion-champ`), `#tir-defense`, `#tir-localisation`, `#tir-retenir`, `#tir-superiorite`, `#tir-avantages`, `#tir-desavantages`, zone `tir`, `#tirer` | attaque à distance (p. 212), dispersion (p. 125) | bloc « Tirer » ; cible depuis les cartouches |
| [x] | `[data-option-arme]` dans `#melee-options` et `#tir-options` (munition, projectile, lourde, carac, vrai nom, première ; `ui-armes.js:39-66`) | options de l'arme choisie | blocs « Mêlée » et « Tirer » |
| [x] | `.action-zone` : `#zone-arme`, `#zone-projectile`, `#zone-couvert`, `#zone-esquive`, `#zone-visee`, `#zone-superiorite`, `#zone-avantages`, `#zone-desavantages`, zone `attaque-zone`, `#attaquer-zone` | attaque d'une zone (Explosion, p. 124) | bloc « Explosion » |
| [x] | `.action-tactiques` : `viser`, `esquiver`, `#tactique-couvert`, `se-couvrir`, `se-desengager`, `prendre-initiative`, `#tactique-recharger`, `recharger`, `#tactique-aider`, `aider`, `fuir` | actions tactiques | bloc « Tactique » |
| [x] | `.action-soins` : `#soins-cible`, `#soins-mode`, `#soins-competence`, zone `soins`, `#soigner` | premiers soins, traiter une critique | bloc « Soins » ; cible depuis les cartouches |

## Outils

| ✓ | Identifiant | Rôle | Emplacement prévu |
|---|---|---|---|
| [x] | `.outil-libre` : `#libre-qui`, `#libre-competence`, `#libre-difficulte`, `#libre-avantages`, `#libre-desavantages`, `#libre-superiorite`, zone `libre`, `#libre-lancer` | test libre | bloc « Test » |
| [x] | `.outil-oppose` : `#oppose-a`, `#oppose-a-comp`, `#oppose-a-dr`, `#oppose-b`, `#oppose-b-comp`, `#oppose-b-dr`, `#oppose-pouvoir`, `#oppose-difficulte`, zone `oppose`, `#oppose-lancer` | test opposé | bloc « Test » |
| [x] | `.outil-mine` : `#mine-cible`, zone `mine-cerebrale`, `#mine-declencher` | mine cérébrale (IPG p. 89) | bloc « Explosion » |
| [x] | `#filtre-round`, `#journal` | journal filtré par round | bloc « Journal » (nombre de lignes sur la carte) |

## Domaines (`details.domaine[data-domaine]`, accès rapide `.acces-domaines`)

| ✓ | Identifiant | Rôle | Emplacement prévu |
|---|---|---|---|
| [x] | `nav.acces-domaines`, `.suggestions`, `data-ouvrir` (`proposerDomaines`) | domaines suggérés pour l'acteur | marque sur les cartes de la barre d'actions, et rappel en tête du bloc de domaine ouvert |
| [x] | `.jauges-warp`, `.jauge-psyker`, `p.jauge-warp` (alerte Seuil dépassé, plancher des pouvoirs soutenus), `ul.pouvoirs-soutenus`, `cesser-pouvoir-soutenu` | Charge Warp des psykers, pouvoirs soutenus | bloc « Psychique » ; Charge Warp aussi sur la frise |
| [x] | `#manifester`, zone `manifester` (`#des-manifester`) : `#psy-pouvoir`, `#psy-cible`, `#psy-pousser`, `#psy-antipsy-null-zone`, `#psy-antipsy-null-courte`, `#psy-antipsy-null-hood`, `#psy-antipsy-armure-gravee`, `#psy-antipsy-sceaux`, `#psy-antipsy-relais`, `#psy-antipsy-emprunte-sens`, `#psy-bonusdr`, `#psy-avantages`, `#psy-desavantages` | manifester un pouvoir (p. 161-163), protections anti-psychiques | bloc « Psychique » |
| [x] | `#purgation`, zone `purgation` (`#des-purgation`) : `#psy-horscombat`, `#psy-scroll`, `#psy-aide`, `#psy-subtle`, `#psy-relancesur` | purgation (p. 163-164 ; IPG p. 95) | bloc « Psychique » |
| [x] | `fieldset.antipsy` (cases `#psy-antipsy-*` de Manifester) ; `p.abjurations-adverses` | protections contre les pouvoirs psychiques ; abjurations adverses en cours | bloc « Psychique » |
| [x] | `.action-abjuration` : `#abj-psyker`, `#abj-difficulte` (si un profil nie le sorcier), `#abj-abhor`, `#abj-boon`, `#abj-avantages`, `#abj-desavantages`, zone `abjuration`, `#abjurer` | abjurer le sorcier | bloc « Psychique » |
| [x] | `.action-psyk-out` : `#psykout-zone`, zone `psyk-out`, `#psyk-out` ; `.action-null-rod` : `#nullrod-cible`, `#nullrod-premiere`, zone `null-rod`, `#null-rod` ; `.action-warp-buffer` : `#buffer-maitre`, `#buffer-familier`, zone `warp-buffer`, `#warp-buffer` | grenade psyk-out, bâton de Null, tampon Warp (IPG p. 78, 79, 91, 93, 108) | bloc « Psychique » |
| [x] | `.action-invocation` : `#invocation-id`, `#invocation-dr`, zone `invocation`, `#invocation` ; `.action-daemonhost` : `#dh-attaque`, `#dh-dr`, `#dh-jet`, `#daemonhost` (`opposer-attaque-daemonhost`) | invocation, Daemonhost (IPG p. 95-96 ; IGG p. 82, 172) | bloc « Psychique » |
| [x] | `.jauges-corruption`, `p.jauge-corruption[data-participant]` (seuil, possédé et palier, connecté à la noosphère) | Corruption de chacun | bloc « Corruption » |
| [x] | `#exposer-corruption`, zone `exposition` : `#corr-cible-expo`, `#corr-niveau`, `#corr-origine`, `#corr-nbaugmetiques`, `#corr-bonusdr`, `#corr-avantages`, `#corr-desavantages`, `#corr-inspireddefiance` | exposition à la Corruption (p. 221) | bloc « Corruption » |
| [x] | `#tester-seuil`, zone `test-seuil` : `#seuil-cible`, `#seuil-origine`, `#seuil-competence`, `#seuil-taintedvessel`, `#seuil-mutationssubtiles`, `#seuil-marqueschaos`, `#seuil-avantages`, `#seuil-desavantages` | test de seuil (p. 224 ; PL p. 126-127) | bloc « Corruption » |
| [x] | `#executer-rite`, zone `rite-binaire` : `#rite-id`, `#rite-competence`, `#rite-difficulte`, `#rite-origineobjet`, `#rite-avantages`, `#rite-desavantages` | rite binaire (PL p. 122-131) | bloc « Corruption » |
| [x] | attache de données noosphérique (présente ou absente), `#connecter-noosphere`, zone `connexion-noosphere` : `#noos-id`, `#noos-avantages`, `#noos-desavantages` | Noosphère (PL) | bloc « Corruption » |
| [x] | `fieldset.duel-noosphere`, `#duel-noosphere`, zone `duel-noosphere` : `#duel-a`, `#duel-b`, `#duel-avantagesa`, `#duel-desavantagesa`, `#duel-avantagesb`, `#duel-desavantagesb` | duel noosphérique (PL) | bloc « Corruption » |
| [x] | `.possession-initier` : `#initier-possession`, zone `initier-possession`, `#poss-id`, `#poss-demon`, `#poss-bruledestin` ; `.possession-resister` : `#resister-possession`, zone `resister-possession`, `#poss-resister-id`, `#poss-avantages`, `#poss-desavantages` | possession démoniaque (IGG p. 79-83, option) | bloc « Corruption » |
| [x] | `.possession-dechainer` : `#dechainer-demon`, zone `dechainement-demon`, `#poss-dechainer-id`, `#poss-choix` ; `.possession-exorciser` : `#exorciser-demon`, zone `exorcisme`, `#poss-exorciser-id`, `#poss-progression`, `#poss-drajoute` | déchaîner, exorciser (IGG p. 79-83) | bloc « Corruption » |
| [x] | `.possession-lier` : `#lier-role`, `#lier-progression`, `#lier-drajoute`, `#lier-maladresse`, `lier-demon` (sans dé) | lier un démon (IGG) | bloc « Corruption » |
| [x] | `#tirer-daemonblade`, zone `tirer-daemonblade` : `#lame-id`, `#lame-avantages`, `#lame-desavantages`, `#lame-destin` ; `corruption-daemonblade` | lame démoniaque (IPG) | bloc « Corruption » |
| [x] | `#fortify-sanctity`, zone `fortify-sanctity` : `#sanctity-id`, `#sanctity-niveau`, `#sanctity-competence`, `#sanctity-avantages`, `#sanctity-desavantages` | fortifier la sanctité | bloc « Corruption » |
| [x] | `.options-regles`, `.option-regle`, `basculer-option`, `opt-jouer-*` | options de règles en cours de rencontre | bloc « Corruption » (inchangé) |
| [x] | `.listes-corruption`, `#corr-liste-cible` (choisit le participant listé, `ui.cibleListe`) ; mutations, malignités, périls, marques | suivi par participant | bloc « Corruption » |
| [x] | `#monture-candidate`, `#monture-sanglage`, `monter`, `descendre` | monter, descendre (p. 203) | bloc « Montures » |
| [x] | `#changer-instinct`, zone `instinct-tech-thrall` (`#des-instinct-thrall`) : `#thrall-cible`, `#thrall-type`, `#thrall-instinct` | tech-thralls (PL p. 112-114) | bloc « Montures » |
| [x] | `#entretien-familier`, zone `entretien-familier` (`#des-entretien-familier`) : `#familier-cible`, `#familier-ordre`, `#familier-conforme`, `#familier-missions`, `#familier-echecs` ; `obeissance-familier` | familiers (IPG p. 101-103) | bloc « Montures » |
| [x] | `#vehicule-catalogue`, `#vehicule-zone`, `ajouter-vehicule` | ajouter un véhicule du catalogue (p. 225-226) | bloc « Véhicules » |
| [x] | `fieldset.vehicule[data-vehicule-id]` : `p.fiche-vehicule`, `p.occupants-vehicule`, rappel « -X DR actif » de la manœuvre évasive ; hors fiche, une fois en bas du bloc : `p.traits-vehicule-mrg` | fiche, occupants, traits MRG du véhicule | bloc « Véhicules » |
| [x] | `.actions-vehicule-base` : `.veh-embarquer-id`, `.veh-embarquer-poste`, `embarquer-vehicule`, `.veh-descendre-id`, `descendre-vehicule`, `.veh-deplacer-zone`, `deplacer-vehicule` | occupants, conduite, déplacement | bloc « Véhicules » |
| [x] | dans `.actions-vehicule-base` : `.veh-degats`, `.veh-face`, `.veh-type-attaque`, `.veh-arme-attaque`, `.veh-seuil-tir`, `.veh-attaquer` ; `.veh-evasive` ; `.veh-cible-id`, `.veh-cible-vehicule`, `.veh-face-cible`, `.veh-eperonner` ; dans `.actions-vehicule-combat` : `.veh-technicien`, `.choix-reparation` (`.veh-choix-reparation`), `.veh-reparer` ; `.veh-bonus-critique`, `.veh-face-critique`, `.veh-critique` | attaque, manœuvre évasive, éperonner, réparer, critiques (p. 226-227) | bloc « Véhicules » |
| [x] | dans `.actions-vehicule-combat` : `.veh-action`, `.veh-mrg-cible-id`, `.veh-mrg-cible-vehicule`, `.veh-mrg-personne`, `.veh-mrg-oppose`, `.veh-mrg-occupant`, `.veh-mrg-arme`, `.veh-mrg-ausol`, `.veh-mrg-conducteur`, `.veh-action-mrg` ; `.actions-vehicule-ejection` : `reprendre-controle-vehicule`, `.veh-ejection-occupant`, `.veh-ejection-degats`, `.veh-ejection` | actions MRG, éjection (MRG p. 69-84) | bloc « Véhicules » |
| [x] | zones par véhicule `#des-attaque-<vid>`, `-evasive-`, `-eperonner-`, `-reparer-`, `-critique-`, `-action-`, `-ejection-` (zones `attaque-vehicule`, `manoeuvre-evasive`, `eperonner`, `reparer-vehicule`, `critique-vehicule`, `action-vehicule`, `ejection`) | dés des actions de véhicule | bloc « Véhicules » |
| [x] | `fieldset.tables-critiques-vehicule`, 4 `details.table-critique[data-type]` (roues, chenilles, marcheur, aéronef) | tables de critiques de véhicule, lecture seule | bloc « Véhicules » |

## Préparer

| ✓ | Identifiant | Rôle | Emplacement prévu |
|---|---|---|---|
| [x] | `tr.groupe` (PJ, PNJ), `tr[data-profil]`, `data-compo`, `data-compo-zone` | choisir et compter un profil, sa zone de départ | Préparer / réserve |
| [x] | valeurs dérivées de la ligne (Blessures, Critiques, Init, Armure, Résolution, armes ; `app.js:441`) | lecture du profil | Préparer / réserve |
| [x] | suivi affiché (`etatDuSuivi`, `app.js:400-408`) : état, Blessures, critiques, Destin (PJ), Corruption, états | état d'un profil suivi | Préparer / réserve |
| [x] | `modifier-profil`, `supprimer-profil`, `nouveau-profil` (barre des options, à côté de `#composer`) | profils | Préparer / réserve |
| [x] | `details.corriger-suivi` : `data-suivi`, `data-suivi-retirer`, `corriger-suivi` (tout profil suivi hors rencontre en cours), `corriger-destin` (PJ seulement) | corriger le suivi ; le Destin d'un PJ | Préparer / réserve (« Corriger le Destin » et « Corriger le suivi » : 1 ouverture chacun) |
| [x] | `#form-profil`, `#derives`, `fermer-formulaire` | formulaire de profil | remplace la case « Réserve » pendant l'édition |
| [x] | `#profil-augmetiques` (`.groupe-augmetiques` par livre, `name="augmetiques"`) | augmétiques du profil | formulaire de profil |
| [x] | `champsWarpProfil` (`ui-armes.js:192-205`) : « Démon et protections anti-Warp » (`demon`, `armureDes`, `formeEphemere`, `protectionGaz`, `protections`), « Capacités appliquées par l'outil » (`capacites`) | profil démoniaque et anti-Warp | formulaire de profil |
| [x] | `nouvelle-seance`, `repos-nuit`, `repos-journee`, `fin-de-mission` | séance, repos (p. 219-220), fin de mission (p. 233-234) | Préparer / rencontre |
| [x] | `#liste-zones`, `data-zone-nom`, `ajouter-zone`, `supprimer-zone` | zones de la rencontre | Préparer / rencontre |
| [x] | `#superiorite-initiale`, `#surprise`, `data-option-regle` (`#opt-<clé>`) | Supériorité initiale, surprise (p. 196, 199), options de règles | Préparer / rencontre |
| [x] | `#composer`, avis « Une rencontre est en cours » (`app.js:723`) | composer la rencontre | Préparer / rencontre |
| [x] | lignes d'armes, `modifier-arme`, `supprimer-arme`, `nouvelle-arme`, `#form-arme` | armes ; formulaire à la place de la liste pendant l'édition | Préparer / armes |
| [x] | `fieldset.tirage-lame`, trois cases d100 `[data-tirage-lame]` : `#demon-pouvoir` (IPG p. 80), `#demon-bizarrerie` (IPG p. 80), `#demon-defaut` (IPG p. 134), champ `bizarrerie` | trois tirages de la lame démoniaque, chacun avec « Lancer » | Préparer / armes |

## Campagne (`#panneau-campagne` ; rendu `rendrePanneauCampagne` de `imperium/ui-campagne.js`, `rendreCampagne` et actions de `app.js`)

| ✓ | Identifiant | Rôle | Emplacement prévu |
|---|---|---|---|
| [x] | `#carte-campagne`, `fieldset.panneau-campagne` (légende et pages) | cadre des blocs | Campagne / centre |
| [x] | `.fiche-patron` en lecture : `.patron-nom` et source, Faction, Devoir, Motivation, Comportement (anglais du livre en infobulle), Solde, `.ordo-nom`, `.philosophie-nom`, Axe, Avantages, Handicaps, Notes ; avis « Aucun Patron défini » | fiche du Patron (Core p. 17-44 ; IPG p. 26-31) | Campagne / bloc « Patron » ; nom du Patron sur la carte |
| [x] | `#camp-patron-predef`, `patron-predefini` | Patron pré-tiré Decantus (MRG p. 123-124) | Campagne / bloc « Patron » |
| [x] | `#camp-patron-iggj`, `patron-inquisition-mj` | six Patrons Inquisiteurs, Influence du Patron appliquée (IGG p. 62-73) | Campagne / bloc « Patron » |
| [x] | `.patron-form` : `#camp-patron-nom`, `#camp-patron-faction`, `#camp-patron-ordo`, `#camp-patron-philosophie`, `#camp-patron-devoir`, `#camp-patron-motivation`, `#camp-patron-comportement`, `#camp-patron-solde`, `#camp-patron-boons`, `#camp-patron-liabilities`, `#camp-patron-notes`, `definir-patron`, `remplacer-patron` (confirmation) | définir, modifier, remplacer le Patron (Core p. 18-41 ; IPG p. 25-31) | Campagne / bloc « Patron » |
| [x] | `.crise-de-foi` : `#camp-crise-philosophie` (axe opposé), `#camp-crise-faction`, `#camp-crise-boon`, `#camp-crise-liability`, `crise-de-foi` | crise de foi (IPG p. 35) | Campagne / bloc « Patron » |
| [x] | `.influence` : `#camp-inf-motif`, `.table-influence` (9 factions × Patron et chaque personnage ; `td.inf-patron`, `td.inf-perso`), `ajuster-influence-patron`, `ajuster-influence-personnelle` (±1) | Influence du Patron (secrète MJ) et personnelle, bornée -5..+5 (Core p. 192-193) ; le motif sert aussi au ± des contacts | Campagne / bloc « Influence » |
| [x] | `.liste-contacts` (nom, faction, personnage, Influence, rôle, secret, verrouillé par le chantage, source), `modifier-influence-contact` (±1) ; avis « Aucun contact » | contacts (Core p. 193 ; IGG p. 123-124) | Campagne / bloc « Contacts » ; nombre sur la carte |
| [x] | `.contact-form` : `#camp-contact-nom`, `#camp-contact-faction` (dont hors faction), `#camp-contact-perso`, `#camp-contact-influence`, `#camp-contact-role`, `ajouter-contact` | ajouter un contact (Core p. 193) | Campagne / bloc « Contacts » |
| [x] | `.contact-predef` : `#camp-contact-predef`, `contact-predefini` (personnage et Influence lus dans `.contact-form`) | dix contacts nommés (IGG p. 125-134) | Campagne / bloc « Contacts » |
| [x] | `.consolidation` : `#camp-consol-perso`, `#camp-consol-faction`, `consolider-influence` | consolider l'Influence (Core p. 194, 232) | Campagne / bloc « Contacts » |
| [x] | `.erosion` : `#camp-erosion-perso`, `#camp-erosion-faction`, `verifier-erosion` | érosion des contacts (Core p. 194) | Campagne / bloc « Contacts » |
| [x] | `.subtilite-etat` (note, niveau, page) ou avis « Subtilité inactive », `#camp-sub-note`, `activer-subtilite` (activer, désactiver) | Subtilité, option de campagne (IPG p. 116-118) | Campagne / bloc « Subtilité » ; état sur la carte |
| [x] | `.checklist-subtilite` : `#camp-sub-temoins`, `#camp-sub-preuves`, `#camp-sub-positif`, `appliquer-checklist-subtilite` | checklist de fin de rencontre (IPG p. 117, 123-124) | Campagne / bloc « Subtilité » |
| [x] | `.jauger-subtilite` : `#camp-sub-participant`, `#camp-sub-competence`, `#camp-sub-seuil`, `#camp-sub-difficulte`, `#camp-sub-bonusdr`, `#camp-sub-avantages`, `#camp-sub-desavantages`, zone `jauger-subtilite` (`#des-jauger-subtilite`), `#jauger-subtilite` | jauger la Subtilité, test secret (IPG p. 118) | Campagne / bloc « Subtilité » |
| [x] | `.liste-hirelings` (nom, type, faction, personnage, Loyauté et comportement, rôle, source), `ajuster-loyaute-hireling` (±1) ; avis « Aucun mercenaire » | mercenaires et Loyauté (MRG p. 97-98) | Campagne / bloc « Mercenaires » ; nombre sur la carte |
| [x] | `.hireling-form` : `#camp-hire-nom`, `#camp-hire-type`, `#camp-hire-faction`, `#camp-hire-perso`, `#camp-hire-loyaute`, `#camp-hire-role`, `#camp-loy-motif` (lu aussi par le ± de Loyauté), `ajouter-hireling` | ajouter un mercenaire (MRG p. 97-98) | Campagne / bloc « Mercenaires » |
| [x] | `.requisitions` : `#camp-req-participant`, `#camp-req-faction`, `#camp-req-ressource`, `#camp-req-patron`, `#camp-req-autorite`, `#camp-req-contact`, `#camp-req-competence`, `#camp-req-seuil`, `#camp-req-difficulte`, `#camp-req-bonusdr`, `#camp-req-avantages`, `#camp-req-desavantages`, zone `requisition-inquisition` (`#des-requisition`), `#lancer-requisition` | réquisition inquisitoriale (IPG p. 98-99) | Campagne / bloc « Réquisition et débriefing » |
| [x] | `.debriefing` : `#camp-deb-participant`, `#camp-deb-preuves`, `#camp-deb-competence`, `#camp-deb-seuil`, `#camp-deb-difficulte`, `#camp-deb-bonusdr`, `#camp-deb-avantages`, `#camp-deb-desavantages`, zone `debriefing` (`#des-debriefing`), `#lancer-debriefing` | débriefing (IGG p. 60) | Campagne / bloc « Réquisition et débriefing » |
| [x] | `.table-mrg` : `#camp-table-mrg`, `#camp-table-mrg-modif` (modificateur de transit repris du dernier vaisseau), zone `table-mrg`, `#tirer-table-mrg` ; résultat dans `#message` | six tables MRG (p. 88-92, 121, 124) | Campagne / bloc « Tables du MJ » |
| [x] | `.table-iggj` : `#camp-table-iggj`, zone `table-inquisition-mj`, `#tirer-table-iggj` ; `.table-ordo` : `#camp-table-ordo`, zone `table-ordo`, `#tirer-table-ordo` ; résultats dans `#message` | huit tables d10 de l'IGG (p. 56-61), douze tables d'Ordo (IPG p. 26-28) | Campagne / bloc « Tables du MJ » |
| [x] | `.tirage-patron` (dernier Avantage ou Handicap tiré), `donner-au-patron` | donner le tirage au Patron (MRG p. 124 ; IPG p. 26-28) | Campagne / bloc « Tables du MJ » |
| [x] | `.evenements` : `#camp-evt-table`, zone `evenement-entre-missions` (`#des-evenement-entre-missions`), `#tirer-evenement`, `.liste-evenements` (nom, table, jet, page) ; avis « Aucun événement » | événements entre missions, d100 (Core p. 230-231 ; PL p. 133 ; IPG p. 126-127) | Campagne / bloc « Événements » ; nombre sur la carte |
| [x] | `.activites` : `#camp-act-activite` (groupes par type, source), `#camp-act-participant` (recharge les contacts proposés), `#camp-act-competence`, `#camp-act-seuil`, `#camp-act-difficulte`, `#camp-act-bonusdr`, `#camp-act-avantages`, `#camp-act-desavantages`, `#camp-act-faction`, `#camp-act-contactids`, `#camp-act-concerne`, zone `activite` (`#des-activite`), `#lancer-activite` | activités entre missions (Core p. 229-234 ; PL p. 134-145 ; MRG ; IPG p. 130-138) | Campagne / bloc « Activités » |
| [x] | `.recherche-archives` : `#camp-arch-faction`, `#camp-arch-perso`, `#des-delai-archive` (cases `#camp-arch-jet`, `#camp-arch-relance`, non sondées), `#delai-recherche-archive` ; délai dans `#message` | recherche d'archives (MRG p. 108) | Campagne / bloc « Archives et tarifs » |
| [x] | `details.tarifs-services` : passage en voidship, soins Medicae par qualité, communications par portée | tarifs en consultation seule (MRG p. 89, 104-105, 107) | Campagne / bloc « Archives et tarifs » |
| [x] | `#t-journal-campagne`, `#journal-campagne` (`li.j-<type>`, libellé `LIBELLE_JOURNAL_CAMPAGNE`, texte `texteEntreeJournalCampagne`) ; avis « Aucune entrée » | journal de campagne, y compris séances, repos, fin de mission et suivi corrigé venus de Préparer | Campagne / journal (défile dans sa case) |

Bibliothèque ne change pas dans ce chantier (spec, § 4).
