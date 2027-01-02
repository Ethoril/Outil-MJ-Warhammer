# Suivi des lots d’évolution

Les versions récentes sont décrites plus bas, de la plus récente à la plus ancienne. **État d’origine**, consolidé au `23/09/2026`, version `3.6.3`. Les validations applicatives ci-dessous portent sur l’arbre local partagé. Les règles Firebase de production ont été publiées et relues dans la console le `23/09/2026` ; une sauvegarde serveur a été exportée le même jour. Depuis la bascule, v1 est en lecture seule pour son UID propriétaire et v2 limite lecture et écriture à son UID propriétaire. Les règles n’ont pas modifié les données. Le site GitHub Pages est distribué depuis la branche `main`. Aujourd’hui (`23/09/2026`), l’import de la sauvegarde de production vers le compte v2 a été vérifié : le statut est resté « Synchronisé » après rechargement et l’export Firebase v2 affiche la révision 2 avec 26 profils, 4 participants et 12 lignes. Aucun test multi-clients n’est revendiqué.

| Lot | État | Preuves finales |
|---|---|---|
| E01–E04 | Intégré et validé localement | `npm test -- --test-concurrency=1` : 199/199 ; `tests/e04-idb-browser.mjs` ; import, points de restauration et réhydratation vérifiés dans le navigateur réel. |
| E05 | Intégré et validé sur les adaptateurs locaux | Suites E05 ciblées, `tests/browser-e05.mjs`, `tests/browser-e05-legacy.mjs`, `tests/browser-offline.mjs` : 5/5. |
| E07–E08 | Intégré et validé | Tests de commandes, historique, dégâts et ordre ; smoke réel avec résolution, PV, undo/redo, retrait et rechargement. |
| E09–E10 | Intégré et validé dans la vraie coquille | Navigation Préparer/Jouer/Bibliothèque, profils complets, recherche actions/tags, favoris, règles réelles, sélection et suivi du tour. |
| E11–E17 | Intégré ; parcours navigateur bornés passants | `tests/browser-index.mjs` couvre lancement, suspension/reprise, clôture, personnage persistant, E15, E16 et E04 sur l’index réel. |

## 4.24.0 — nouvel écran d'Imperium Maledictum (02/01/2027)

Portage sur Imperium de l'interface de Warhammer, après Cthulhu (4.23.0). Spec, critères et relevé des fonctions : `docs/specs/refonte-imperium/`. Règles, sauvegardes, synchronisation et liaison carte inchangées.

- **Jouer** tient dans la fenêtre à 1440 × 800 (3 619 px de haut avant, à douze combattants) : frise des combattants, une fiche à gauche, une action à la fois au centre, « À décider » et la cible à droite, commandes du tour en haut. Un clic sur un cartouche choisit la cible de la mêlée, du tir, des soins et des domaines.
- **Préparer** aussi (2 028 px avant) : réserve et armes défilent dans leur case, avec recherche et filtres ; « La rencontre » montre qui est choisi ; un formulaire prend la place de sa liste.
- **Campagne** aussi (3 937 px avant) : dix cartes, un seul bloc montré, journal à droite. Une marque signale un tirage en attente dans « Tables du MJ », et une saisie refusée montre son bloc et son motif.
- **Défilent encore dans leur case** : Psychique, Corruption, Montures, Véhicules, les journaux, et dans Campagne Patron, les tarifs ouverts et Influence au-delà de deux personnages.
- **Changements de geste** : commandes de tour visibles sur les quatre onglets pendant une rencontre ; un profil ou une arme ne se supprime plus pendant qu'on modifie une fiche de la même liste ; « Terminer » avec de la Charge Warp demande « Confirmer la fin ».
- **Message** : « Faites d'abord le choix en attente ci-dessus » perd « ci-dessus », la décision étant maintenant à droite (`imperium/rencontre.js`, texte seul).
- **Découpage** : `imperium/app.js` cède Préparer, Jouer et Campagne à `ui-preparer.js`, `ui-jouer.js`, `ui-campagne-panneau.js` et aux modules `ecran-*.js` ; la zone de dés et le journal de Cthulhu passent au socle commun (`js/ui/`), pour L'Ombre ensuite.
- Tests : `tests/imperium-ecran.browser.mjs`, `tests/imperium-preparer-ecran.browser.mjs`, `tests/imperium-campagne-ecran.browser.mjs`, `tests/imperium-releve.browser.mjs` (chaque fonction de l'ancien écran atteinte en deux ouvertures au plus) ; `tests/recette-imperium-v2` adaptée au nouvel écran.
- **Reste connu** : à 1280 × 720, la frise et le centre de Jouer défilent (seul 1440 × 800 était visé).

## 4.23.1 — tri des parcours navigateur et défauts d'affichage (29/12/2026)

Les 53 parcours navigateur déjà rouges en 4.22.1 sont triés : 45 tests vieillis (réparés, aucun retiré ; deux cachaient aussi un vrai défaut), 5 vrais défauts, 3 liés à la machine ou déjà verts. Règles, sauvegardes et liaison carte inchangées.

### Défauts corrigés

- **L'Ombre à 390 px** : la page Jouer ne défile plus de côté.
- **Cthulhu** : « Magie en cours » entier à 1050 px ; noms longs entiers dans la frise à 390 px.
- **Magie** : le jet d'incident reste dans le panneau ouvert, et revient dans la résolution si le panneau est fermé ; le panneau de zone ne déborde plus.
- **Résolution sur téléphone** : un champ ne fait plus déborder la page. **Barre du haut sur téléphone** : « Bibliothèque » n'est plus coupé. **Initiative à 1440 × 800** : les cartes d'égalité tiennent.
- **Campagne** : les participants figurent au reçu dès le premier affichage.
- **Formulaire d'état et menu ⋯** : ils suivent leur fiche quand la fenêtre change de taille, et se ferment quand elle quitte l'écran.
- **Retrait d'un combattant** : un refus s'affiche « Combattant non retiré », plus de faux succès.

### Tests

- `tests/helpers/attendre.mjs` remplace `page.waitForFunction(async …)`, qui cédait aussitôt sans rien vérifier. Il en reste 54 dans 20 autres parcours.
- Nouveau parcours : `tests/couche-fiche-redimension-browser.mjs`.
- Sous Linux (cloud), `k6-entete-largeurs` et `refonte-ecran` (hauteur de la barre du haut) restent rouges alors qu'ils sont verts sous Windows ; polices soupçonnées, non prouvé.

## 4.23.0 — nouvel écran de Cthulhu, réveil dans L'Ombre, ménage de Warhammer (28/12/2026)

### Cthulhu : nouvel écran

Portage sur Cthulhu de l'interface de Warhammer (4.0.0). Spec, critères et relevé des fonctions : `docs/specs/refonte-cthulhu/`. Règles, sauvegardes et liaison carte inchangées.

- **Jouer** tient dans la fenêtre à 1440 × 800 (3 150 px de haut avant) : frise des combattants, fiche à gauche, une action à la fois au centre, « À décider » et la cible à droite, « Tour suivant » en haut. Un clic sur un nom choisit la cible de toutes les actions.
- **Préparer** aussi (18 093 px avant) : réserve et armes défilent dans leur case, avec recherche et filtres ; « La rencontre » montre qui est choisi ; « Enregistrer » reste visible dans les formulaires.
- **Contrastes** : textes au niveau AA dans les deux thèmes ; les combattants qui ont joué, sont morts ou cachés ne sont plus estompés.
- **Synchronisation des trois jeux** : la question rouverte par le MJ ne se ferme plus seule quand l'autre poste continue.
- **Relecture indépendante** (28/12, neuf défauts corrigés) : au tour suivant, la cible par défaut est toujours un adversaire ; Immunisation et le sort libre montrent leur propre cible ; sous 1 100 px de large, la page défile et rien n'est hors d'atteinte ; les listes de Préparer gardent leur place, leur recherche et le focus au clavier. Test : `tests/cthulhu-relecture.browser.mjs`.
- **Contre-vérification** (28/12, trois petits défauts corrigés) : « ↶ » après « Tour suivant » rend la cible qui était choisie ; une arme ou un profil renommé ou créé reste à l'écran ; entre 1 001 et 1 100 px, les listes de Préparer gardent leur place. Même fichier de test, cas N1 à N3.
- Socle commun `js/ui/socle-ecran.js` et `.css`, pour Imperium et L'Ombre, qui ne changent pas encore d'aspect.
- Tests : `tests/cthulhu-ecran.browser.mjs`, `tests/cthulhu-preparer.browser.mjs`, `tests/helpers/contraste.mjs`.

### L'Ombre : réveil d'un personnage inconscient

- **Bug** : après trois rounds hors de combat, un PJ tombait inconscient 1d3 h (livre de base p. 40) et rien ne l'en sortait, ni un soin, ni le retrait de l'affliction, ni la rencontre suivante.
- **« Réveiller »** : bouton sur la ligne du participant (Jouer) et sur celle du PJ dans la réserve (Préparer, hors rencontre). Une fois les 1d3 h écoulées, le personnage soigne 1 dégât et est affaibli 1 min (p. 40). L'outil ne compte pas les heures : le MJ clique au bon moment. Depuis la réserve, l'affaibli d'1 min n'est pas gardé pour la rencontre suivante.
- **Soin** : il ne réveille pas avant la fin des 1d3 h (choix de David, 28/12/2026 ; le livre n'en dit rien p. 40-42). Le journal le rappelle.
- **Retrait à la main** du dernier « Inconscient » : même effet que « Réveiller ».
- **PNJ épargné** : inconscient 1d3 h lui aussi (p. 40) ; le livre ne décrit pas son réveil, il suit la règle des PJ.
- Tests : `tests/unit/ombre/reveil.test.js`, `tests/ombre-reveil.browser.mjs`.

### Warhammer : ancien écran de combat et ancienne synchro retirés

Choix de David du 28/12/2026 (« Tout retirer », puis « Le retirer aussi » pour l'effacement du journal).

- **Ancien écran de combat**, invisible depuis la refonte : `card.js`, `combat-view.js`, `dice-line.js`, `import-modal.js`, leur HTML et leur CSS. Partent avec lui cinq fonctions qu'il était seul à offrir : importer des profils en plein combat, reporter les PV sur la Réserve, d100 libre, effacer les jets, effacer le journal (qui garde ses 300 dernières entrées).
- **« Sauvegarder » et « Charger »** du menu passaient par des boutons de cet écran : ils appellent maintenant directement l'export et le choix du fichier.
- **Ancienne synchro Firebase** (écriture directe de la v1 depuis le Store) : elle ne pouvait plus démarrer, avec ou sans IndexedDB.
- **Gardés, car ils servent encore** : la reprise des données v1 et v2, l'ancien `localStorage`, l'import des données invité, le secours sans IndexedDB, la trace locale des changements à envoyer, et `#panel-reserve`, dont les fenêtres empruntent le formulaire.
- Tests : référence du Store régénérée sur l'ancien code avec un scénario sans les commandes retirées, puis comparée au nouveau ; `tests/terminer-combat-browser.mjs` vérifie « Sauvegarder » et « Charger » au navigateur.

### Warhammer : modification faite pendant l'ouverture de la synchro

- **Bug** : elle restait sur le poste jusqu'à la modification suivante. Elle part maintenant d'elle-même, annuler et rétablir compris, de même qu'une modification faite pendant le règlement d'un conflit.
- Si l'autre poste a écrit entre-temps, un conflit s'ouvre au lieu d'un écrasement. Une rencontre « test » lancée pendant l'ouverture n'est plus envoyée.
- **Reste connu, sans perte ni conflit** : si une note s'écrit au journal juste après une modification faite pendant l'ouverture, la même partie peut partir deux fois (`js/core/store.js`, condition `sharedChanged || persistedState.syncPending`). Ne pas retirer simplement `|| persistedState.syncPending` : cet envoi efface la marque « à envoyer ».
- L'avis « Conflit distant » s'affichait en double et l'un des deux restait après le choix : un seul maintenant.
- Tests : `tests/synchro-warhammer-emulator.mjs` (deux appareils simulés, émulateur Firebase), `tests/unit/stockage/synchro-commande-ouverture.test.mjs` ; l'image d'un pion passe d'un poste à l'autre, `tests/unit/stockage/liaison-images.test.js`.

### Cthulhu, Imperium, L'Ombre : action faite pendant une réception

- **Bug**, présent depuis la synchro des trois jeux : une action faite à l'instant précis où une séance arrivait d'un autre poste était refusée, et la séance reçue la remplaçait. L'action est maintenant gardée et la question « Quelle séance garder ? » se pose.
- Tests : `tests/unit/chapeau/synchro-jeux.test.mjs`. La partie au hasard de `tests/synchro-deux-appareils-emulator.mjs` attend la fin des reprises avant de juger : elle échouait parfois sur une question encore à l'écran.

### Recette du 28/12/2026 : quatre défauts corrigés

Recette jouée par Gemini sur la branche réunie, avant l'action gardée pendant une réception et avant ces corrections (16 points bons). Les quatre défauts ci-dessous étaient déjà en 4.22.1, sauf les deux de Cthulhu, venus du nouvel écran.

- **Warhammer, « Terminer le combat »** : la scène restait ouverte et vide. La rencontre s'affichait « En cours », plus rien ne pouvait être lancé, et le bouton restait affiché. La scène se ferme maintenant avec le combat et la rencontre redevient « Préparée » ; « ↶ » rétablit tout. Tests : `tests/unit/combat/initiative-et-tours.test.js`, `tests/terminer-combat-browser.mjs` ; référence du Store régénérée (premier écart à `resetCombat`, comme attendu).
- **L'Ombre, PNJ épargné** : la règle (p. 40, p. 217) était codée sans aucun contrôle à l'écran. Case « Épargner le PNJ neutralisé » dans Attaque, Dégâts lancés et Dégâts directs, à recocher à chaque coup. Un seul coup égal ou supérieur à la Santé tue quand même (p. 39). Tests : `tests/unit/ombre/rencontre.test.js`, `tests/ombre-reveil.browser.mjs`.
- **L'Ombre, journal** : le jet de destinée n'annonce plus « pas de soin pendant la rencontre », contredit par « Soigner ».
- **Cthulhu sur téléphone** : ouvrir un formulaire de profil ou d'arme l'amène à l'écran, le curseur dans le nom ; la frise montre DEX et PV en entier. Tests : cas T1 et T2 de `tests/cthulhu-relecture.browser.mjs`.
- **Reste connu** : importer, effacer ou restaurer une séance pendant qu'une autre arrive du compte est refusé ; il suffit de recommencer (`js/core/suivi-sauvegarde.js`).

## 4.22.1 — noms de cibles entiers dans la résolution (28/12/2026)

- **Ligne « Cible » de Warhammer** : après « Calculer », la colonne du résultat rétrécissait la ligne et les noms devenaient « O… », « G… ». Les noms passent maintenant à la ligne. Si la hauteur manque, les dernières cibles vont dans « Autres cibles (…) » ; la cible choisie reste en bouton.
- **Panneau de la cible** : « Traits de créature » passe sous la pastille d'état au lieu de la recouvrir.
- **Petits écrans (1280 × 720)** : « Comparer les cibles » ne dépasse plus sur le résultat, « Lancer » de la défense n'est plus coupé avant le calcul, et ce qui manque passe sur une seconde ligne du pied au lieu d'être coupé. Si la case reste trop basse, les jets défilent au lieu de passer sous le pied.
- Test : `tests/noms-cibles-lisibles.browser.mjs` (huit tailles, de 390 à 1920 px, six et neuf combattants).

## 4.22.0 — Cthulhu au complet, Imperium relu, rechargement de L'Ombre

Trois chantiers publiés d'un bloc (David, 27/12/2026). La carte ne change pas ; contrat toujours en version 3.

**L'Appel de Cthulhu** (pages du Manuel du Gardien ; choix et silences du livre : `docs/PASSATION_CTHULHU_SUITES_2026-12-27.md`)

- **Attaque** : surprise (p. 95), nature des coups, dégâts propres à la cible (polype, mi-go, momie, loup-garou), arme à foudre de Yith.
- **Tir** : visée, taille et vitesse de la cible, dés du Gardien, allié touché par une maladresse, pannes et réparation (p. 102), fusils de chasse par tranches et balles pleines, recharge par chargeur.
- **Tirs multiples, rafales et tir automatique** (p. 100-106) : annonce, salves, balles perdues entre deux cibles, une case de dégâts par balle.
- **Manœuvres et plongeon à couvert** : but, carrure, désarmer, saisir, se libérer, lâcher.
- **Explosifs, feu et « Étourd. »** (p. 404) : cibles d'une zone, feu qui dure.
- **Magie** : 20 sorts, points de magie, premier lancement et redoublement, sorts longs, POU contre POU.
- **Catalogue** : armes de la Table XVII (p. 405-408), ajoutées une fois aux réserves déjà enregistrées ; cinq lignes décalées de la p. 405 recalées et signalées.
- **« Lancer »** tire les dés bonus et malus.
- **Limites** : Tourmenter dure jusqu'au clic « Récupéré » (3D10 minutes au livre, p. 265, non lancées). Une rencontre déjà en cours à la mise à jour garde ses armes sans les nouveaux modes de tir.

**Imperium Maledictum** : 49 profils et 67 armes relus contre le Core, aucun chiffre faux ; règles d'armes, Châtiment, Destin des PNJ et abjuration corrigés ; sept profils ajoutés (119 au total) ; cinq capacités automatisées. Détail, choix de David et lectures retenues : `docs/RELECTURE_IMPERIUM_LIVRES_2026-12-27.md`.

**L'Ombre du Seigneur Démon** (LDB p. 49, 63, 94, 102)

- **Rechargement** : une arme à recharger ne tire que chargée ; boutons « Recharger », « Rechargement rapide » (talent) et « Vider » sur la ligne du personnage. L'outil ne compte pas les munitions.
- **Arme enrayée** : total d'attaque de 0 ou moins, puis 1d6 ; elle s'enraye (« Réparer ») ou explose (« Remplacer »).

## 4.21.0 — Imperium Maledictum relu contre les livres

Demande de David du 26/12/2026 (finir l'audit) ; ce qui est relu, les lectures retenues et ce qui reste : `docs/RELECTURE_IMPERIUM_LIVRES_2026-12-27.md`. Prix, munitions, modifications et communications : aucun chiffre faux. Tests : `tests/unit/imperium/relecture-livres.test.mjs`.

- **Grenade mindscrambler** : les blessés ne sont plus Entravés ; les autres testent Discipline Très ardu (-30), sinon Entravé 1d5 rounds.
- **Infliger au niveau majeur** : champ facultatif `niveau` du trait (Hellhound, Bane Wolf) ; absent, mineur.
- **Véhicules** : Dunerider ouvert aux seuls passagers ; options de montage de la Plateforme Vigilite, du Jet Bike, du Sentinel et du Quad.
- **Effet temporaire** sur un état déjà mineur : majeur, puis retour au mineur à sa fin.
- **Fusée de secours** : Enflammé rappelé au journal, appliqué par le MJ.
- **Bibliothèque et Campagne** : dégâts des pouvoirs complétés, résumés corrigés, section « Tarifs des services ».

## 4.20.0 — L'Ombre du Seigneur Démon et L'Appel de Cthulhu : effets de la carte

Lots 4 et 5, les derniers de la liste commune d'effets, dessins gardés par David le 26/12/2026 ; choix, limites et recherches à faire dans les livres : `docs/CADRAGE-EFFETS-COMMUNS-2026-12-26.md`. La carte se publie avant l'outil ; contrat toujours en version 3.

**L'Ombre du Seigneur Démon**

- **Armes et attaques de créature** : le dessin suit le nom de l'arme, son élément (lame ardente, dague empoisonnée) et l'abri de la cible. Une dague ne vole que lancée.
- **Abri** : aucun, mineur, majeur ou total, à choisir dans l'attaque (p. 51). Il vaut pour ce coup et revient à « aucun ».
- **Magie** : chaque tradition a son dessin ; sort raté, concentration tenue ou rompue.
- **Esprit et destin** : Folie, les douze démences, Corruption et Marque des ténèbres (PJ seulement), issues du jet de destinée, action épique, Stabiliser, créature effrayante vue pour la première fois.
- **Morts** : explosion (Reen, Titan de Fer, Salamandre), feu, poison, magie, décapitation.
- **« Montrer sur la carte »** : souffles, regards, Pas du Vide, piétinement, visée, rechargement, arme enrayée… Le bouton montre seulement, la règle reste au MJ.
- **Warhammer** : « Se cabrer » montre le piétinement.
- **Corrigé** : un sort ne part plus aussi comme un coup à 0 dégât ; annuler puis rétablir ne rejoue plus la dernière attaque ; un PJ qui agonise porte la marque Mourant au lieu de celle du sommeil.

**L'Appel de Cthulhu**

- **Envoyé tout seul** : arme, abri, maladresse, empalement, blessure grave, rechargement, premiers soins, Chance, apparition, perte de SAN, folie, mort.
- **« Montrer sur la carte »** : pouvoirs des créatures, sorts, visée, abri, arme enrayée ou qui fond. Le bouton montre seulement, la règle reste au MJ.
- **Marques et renvoi** : le MJ pose « En feu », « Empoisonné », « À terre »… et renvoie une créature. Un mourant porte la marque Mourant au lieu de celle du sommeil.
- **« Effet sur la carte »** au formulaire d'arme : quinze dessins pour les armes absentes des données (dispersion, rafale, lunette, explosif…).
- Aucune règle ni donnée de jeu ajoutée.

## 4.19.0 — Imperium Maledictum : effets de la carte

Lot 3 de la liste commune d'effets, dessins gardés par David le 26/12/2026 ; plan, limites et suite (lots 4 et 5) : `docs/CADRAGE-EFFETS-COMMUNS-2026-12-26.md`. La carte se publie avant l'outil ; contrat toujours en version 3.

- **Attaque de zone** : chaque pion touché part à la carte avec ses Blessures (`others`), plus seulement le premier.
- **Armes** : le dessin suit la famille de l'arme, l'arme elle-même et le mode de tir (`imperium/effets-carte.js`) ; Charge, maladresse, arme détruite, champ de force et bouclier partent avec le coup.
- **Warp** : disciplines, issue, Poussée, phénomènes, Périls, pouvoirs soutenus (rappelés à chaque tour du psyker), possession, exorcisme, rites binaires et noosphère.
- **Destin, soins, actions du tour**, Corruption gagnée (PJ seulement) et mutations ; Mourant, Neutralisé et Surchargé ont leur marque.
- **Mise en scène** : « Apparition » et « Disparition dans l'ombre », par PNJ. La carte ne cache ni ne déplace le pion.
- **Principe** : le moteur note les faits (`noterFait`, 24 au plus) et la liaison envoie les nouveaux ; rien à l'annulation ni au chargement. Les règles de jeu ne changent pas.

## 4.18.0 — Warhammer : effets de la carte et recharge

Demande de David du 26/12/2026 (« un overhaul de tous les effets et actions ») ; plan et suite (lots 3 à 5) : `docs/CADRAGE-EFFETS-COMMUNS-2026-12-26.md`. La carte se publie avant l'outil ; contrat toujours en version 3.

- **Armes et créatures** : fronde, sarbacane, fouet, dispersion, répétition, canon, baliste, catapulte, lance-feu, griffes, morsure, cornes, queue, étreinte glaciale, engloutissement, venin et soif de sang ont leur dessin sur la vue joueurs. L'effet vient du groupe de l'arme, de ses Atouts et de son nom (`effetDuTir`), ou du nom de l'attaque naturelle.
- **Actions sans coup porté**, message neuf `fx.action` (contrat §9.9) : visée, recharge avec sa jauge, couvert, pavois planté, posture défensive, désengagement réussi, fuite, intimidation. Rien à l'aperçu ni à l'annulation ; la carte ne déplace aucun pion.
- **Recharge** : les DR se cumulent d'un Test à l'autre (1 au minimum par réussite, un échec ne retire rien) et le Test est l'Action du Tour. Case de dé et bouton « Lancer » sur les Tests saisis à la main.
- **Liste commune** : `js/data/effets-communs.js`, lue par le protocole et copiée dans la carte. Une table par jeu rattache armes, actions, Traits et pouvoirs à un effet, une attente ou une raison ; un oubli fait échouer les tests.
- **Choix à connaître** : l'engloutissement se montre à chaque touche au corps à corps sans arme, si la cible n'est pas plus grande ; la langue prend le dessin du fouet ; la proie du vampire est la cible de sa dernière attaque ; un retrait d'engagement par le MJ ne montre rien ; se cabrer attend le lot 4.

## 4.17.0 — Imperium Maledictum hors combat

Audit du 26/12/2026 (compte Team) : 16 défauts prouvés par des tests rouges, corrigés par le compte Team et Claude, contre-vérifiés par Gemini. Choix de David et lectures retenues : `docs/DECISIONS_IMPERIUM_HORS_COMBAT_2026-12-26.md`.

- **Entre deux rencontres** : mort, Mourant, Inconscient et familier retiré du service suivent le personnage ; familiers, Tech-thralls et montures liées gardent leur suivi ; « Corriger le suivi » règle Blessures, Corruption, état et conditions. Terminer une rencontre nomme la Charge Warp, les soutiens et les Périls qu'elle efface.
- **Nouveaux boutons** (Préparer) : « Nouvelle séance », « Bonne nuit de repos », « Journée entière de repos », « Fin de mission ».
- **Activités** : Corruption, Destin total, Blessures max et Influence chiffrés par le livre sont appliqués ; l'Avantage inverse le d100 ; compétence, faction et contacts exigés quand la règle les demande ; tests étendus ; prérequis manquant écrit au journal.
- **Corruption et psychique** : Cœur noir et Éveil psychique ajoutent leur point ; Régénération du Warp met le Destin à 0 ; Périls complets (Blessures, inconscience, effets autour).
- **Campagne** : tables d'Ordo et de Decantus tirables et « Donner au Patron » ; crise de foi avec les 14 Philosophies ; modificateur de transit repris du vaisseau tiré ; maladresse à 99-00 seulement hors Mêlée et Tir ; Phare de jugement sans plafond.
- **Non relu** : prix du Mechanicus et du Macharian, communications (MRG p. 107), pouvoirs, véhicules, munitions, modifications et talents de la Bibliothèque.
- **Tests** : `tests/unit/imperium/seance-repos-et-effets-activites.test.mjs`, `fin-de-rencontre-etat-et-psychique.test.mjs`, `perils-warp-et-familier-affiche.test.mjs`, `vaisseaux-et-familiers-perdus.test.mjs`, `tests/imperium-duel-demon-et-activites.browser.mjs`.

## 4.16.4 — Les jeux s'ouvrent sur un réseau muet

Trouvé le 26/12/2026 en éprouvant la synchronisation entre deux appareils simulés. Par Claude.

- **Ouverture** : sur un Wi-Fi présent mais qui ne répond pas, Cthulhu, Imperium et L'Ombre restaient 30 s sur « Vérification du compte… ». Un navigateur déjà connecté ouvre la séance de l'appareil après 4 s ; si ce compte n'est plus ouvert, la page se referme dès que Firebase répond.
- **Synchronisation éprouvée** : coupures, page rouverte hors ligne, veille, même instant, rencontre partagée, parties au hasard ; aucune action perdue. Limites de l'essai : `docs/specs/synchro-jeux/spec.md`.
- **Tests** : `tests/unit/stockage/sans-mode-invite.test.mjs`, `tests/synchro-deux-appareils-emulator.mjs`.

## 4.16.3 — Annuler efface les traces sur la carte

Relevé par Gemini le 25/12/2026 (C7 et B8), corrigé par Claude le 26/12. La carte se publie avant l'outil.

- **Annulation** : l'outil envoie `fx.undo` (contrat §9.8, version 3 inchangée) avant les `token.*`, dans les quatre jeux. La carte efface la tache de sang et la trace de mort du coup annulé, et le cercle de zone validé du sort annulé. Une annulation ne joue plus ni blessure ni mort : annuler un soin ne fait plus saigner le pion.
- **Limite** : la mémoire des traces est celle de la page ; après un rechargement de l'outil ou de la carte, une annulation n'efface plus les précédentes. Rétablir rejoue le sang, pas le cercle.
- **Côté carte, même jour** : connexion Google du MJ au centre de la carte, progression de « Tout voir » dans la démonstration.
- **Tests** : `tests/unit/chapeau/liaison-carte-protocole.test.mjs`, `tests/unit/chapeau/socle-jeu.test.mjs`, `tests/unit/combat/liaison-carte-pouvoirs.test.mjs`.

## 4.16.2 — Deux défauts relevés par la recette du 25/12

Relevés par Gemini en production le 25/12/2026 (B4 et E2), reproduits puis corrigés par Claude. K1 à K6 y sont donnés corrigés.

- **Portée de tir** : la bande écrite par la carte pour une cible restait en place quand le MJ en visait une autre (Troll à 15 m tiré à bout portant, 7 Blessures au lieu de 6 ; V5 p. 302). Elle suit maintenant la cible ; une bande choisie par le MJ reste. « Comparer les cibles » demande à la carte la distance de chaque cible.
- **« Ajouter » sans profil** (Préparer) : même message, plus d'erreur dans la console.
- **Voulu, inchangé** : les 404 d'images de pions avant la connexion (repli vers l'ancienne adresse locale).
- **Tests** : `tests/portee-changement-cible.browser.mjs`, `tests/unit/ui/g10-autres-distance-taille.test.js`.

## 4.16.1 — Six défauts relevés en préparant la recette du 24/12

Relevés le 24/12/2026 en écrivant la recette des nouveautés (K1 à K6). Reproduits puis corrigés par le compte Team, contre-vérifiés à part, K6 terminé par Claude. Aucune règle ni aucun calcul de dégâts ne change.

- **K1, Explosion et Dispersion** : la liste entière des cibles est à l'écran principal, la cible de l'attaque en tête et déjà cochée ; changer de cible déplace cette coche et garde les autres. Les messages « trop de cibles » mènent à la liste.
- **K2, attaques naturelles** : le Vomissement, et les autres attaques naturelles imprimées des livres V4 et V5, se montrent sur la carte des joueurs. Affichage seul (`js/core/map-link.js`).
- **K3, noms** : le panneau d'un Brisé et cinq autres textes donnent le nom du combattant, plus son identifiant.
- **K4, scores** : défenses, jet d'attaque et barre d'actions montrent le score que le calcul prend (Bénédiction de Bataille : 70, plus 60).
- **K5, dés** : un dé saisi hors de ses bornes est refusé dans Imperium, Cthulhu et L'Ombre, à la saisie et dans le moteur.
- **K6, en-tête** : ni recouvrement ni libellé coupé de 1024 à 1600 px. Vers 1400 px, avec des noms longs, « X agit hors de son tour » devient « X hors tour », nom abrégé, texte entier au survol.
- **Tests** : `tests/unit/combat/k1-…`, `k2-…`, `k4-…`, `tests/unit/ui/k3-…`, `tests/unit/imperium/k5-des-bornes.test.mjs`, et `tests/k1-…` à `k6-….browser.mjs`.

## 4.16.0 — Armes, magie, prières, Traits et points sur la carte des joueurs

Lot 2 du rendu « Arcane », lancé par David le 23/12/2026. L'outil dit ce qui se joue, la carte le dessine (contrat §9.2 à §9.7, version 3 inchangée ; ajouts facultatifs, une carte plus ancienne les ignore). **Publier la carte avant l'outil.** Par Claude ; passation : `docs/CADRAGE-RENDU-ARCANE-LOT2-2026-12-23.md` du dépôt de la carte.

- **Attaques** : famille d'arme, attaque naturelle, charge, maladresse, autres cibles touchées.
- **Sorts, focalisations, dissipations, prières, Traits, ralliement, Élan, Chance, Destin** : un seul événement du Store, `command:applied`, traduit par `js/core/map-link-effects.js`. Ni l'aperçu, ni l'annulation, ni le rétablissement, ni une relecture des fiches ne montrent rien.
- **Choix à éprouver** : une saisie du MJ qui retire un seul point de Chance ou de Destin est montrée comme une dépense, un autre écart non.
- **Corrigé en passant** : un démon Instable qui disparaît envoyait une cause de mort hors contrat (`unstable`) ; c'est `banished`.
- **Corruption gagnée** : montrée pour les PJ seulement (choix de David, 24/12/2026).
- **Non envoyé** : l'Éthéré, que rien ne déclenche dans l'outil.
- **Tests** : `tests/unit/combat/liaison-carte-attaque.test.mjs`, `liaison-carte-pouvoirs.test.mjs`, `tests/unit/chapeau/liaison-carte-contrat.test.mjs`.

## 4.15.1 — Un ennemi retiré à 0 Blessure meurt sur la carte

Choix de David du 23/12/2026. « Retirer du combat » sur un ennemi à 0 Blessure, sans « Confirmer la mort », n'envoyait qu'un retrait : les joueurs voyaient le pion se défaire. L'outil envoie maintenant sa mort juste avant (contrat §7, version 3 inchangée) ; la carte la joue en entier, puis retire le pion. Ni pour un allié, ni à la fin du combat. Par Claude. Test : `tests/unit/combat/liaison-carte-canal.test.js`.

## 4.15.0 — Lot 9 de l'audit : résolution, prières, véhicules (publiée le 23/12/2026)

Dernier lot de `docs/AUDIT_ET_PLAN_2026-12-22.md` : 30 défauts trouvés dans des zones jamais relues, chacun reproduit par un test rouge puis corrigé. Audit et véhicules par le compte Team, le reste par Claude ; relecture du code par Gemini, deux défauts de plus corrigés. Lectures tranchées par David : `docs/DECISIONS_LOT_9_2026-12-23.md`.

- **Blessure Critique d'excédent** (livre de base V5 p. 171) : elle manquait pour les victimes secondaires d'une Explosion ou d'une Dispersion, l'allié touché par maladresse, l'arme qui explose, l'empoignade, le Sang corrosif, le piétinement d'une monture cabrée, les sorts et les miracles à Dégâts ordinaires. Quand le dé n'est pas connu sur le moment, la case « À décider » le demande (`extensions.v5.excessCriticals`, absent = aucun). Les Blessures perdues directement (hémorragie, poison, « perd N Blessures ») n'en donnent pas.
- **Arme abîmée** (p. 153, 164) : −1 Dégât par point, jamais sous +0, affiché avec l'action ; bouton « Réparée » dans la fiche complète. Les armes déjà abîmées d'une ancienne partie perdent donc leurs Dégâts.
- **Maladresse 10** : l'allié touché perd au moins 1 Blessure ; sans allié, le Sonné suit les règles des États. **Empoignade** : la Taille décide du vainqueur (p. 360). **Tir dans une mêlée** : dévié aussi quand la mêlée annule un Avantage (p. 167). **Élan** perdu par les victimes secondaires.
- **Prières** : durée au-delà de la rencontre, portée étendue des bénédictions au Contact, réinvocation à 0 Chance, zone d'Enfants de Rhya, durée spéciale sans nombre de Rounds, zone d'un prêtre retiré.
- **Véhicules et montures d'Imperium** : 14 défauts (conducteur touché, dégâts de l'attaque, éperonnage qui détruit, états effacés, volant, passagers, réparation, saut, zone, changement de monture).
- **Lectures du livre choisies par David** (`docs/DECISIONS_LOT_9_2026-12-23.md`) : Dégâts d'un tir réussi avec le DR du tir seul, même esquivé (V5 p. 164) ; Assommante compare les Blessures infligées (p. 305) ; arme de cavalerie, Avantage aussi à la parade (p. 168) ; Sauvagerie, seulement le double jet du critique (p. 221) ; Cœur d'aurochs et Rage de Rhya sur tout Test d'Endurance ; véhicule d'Imperium hors de contrôle dès que l'équipage passe sous le minimum s'il a bougé à son dernier tour (Core p. 225), jusqu'au bouton « Repris en main » ou à un « Prendre le volant » réussi.
- **Écran Jouer** : la fiche complète défile et garde sa position ; la puce de contexte déduite est lisible en thème sombre.
- **Six parcours navigateur** périmés depuis la refonte 4.0.0, remis à jour : `campaign-lot3`, `jouer-lot4b`, `soins-hors-rencontre`, `u1-contre-verification`, `u2-preserve-view`, `u3-colonne-jouer`. Reste rouge, comme en 4.14.0 : `refonte-ecran`, cinq débordements de quelques dizaines de pixels dans une case qui défile.
- **Fidélité aux livres** relue par Gemini en deux tours, citations recoupées avec le texte : aucun écart signalé.
- **Tests** : `tests/unit/combat/lectures-lot-9.test.js`, `maladresses-et-explosion.test.js`, `critique-excedent-et-empoignade.test.js`, `tests/unit/imperium/vehicules-occupants-et-montures.test.js`, `tests/unit/divin/prieres-apres-la-rencontre.test.js`, `prieres-portee-duree-reinvocation.test.js`, `tests/critique-excedent.browser.mjs`.

## 4.14.0 — Synchronisation de Cthulhu, d'Imperium et de L'Ombre entre postes (publiée le 23/12/2026)

Choix de David du 23/12/2026 : séance entière, envoi automatique, question en cas de conflit. Spécification : `docs/specs/synchro-jeux/spec.md`. Par Claude.

- **Ce qui voyage** : réserve, rencontre en cours, campagne d'Imperium. L'annulation et les préférences d'écran restent propres au poste ; recevoir une séance vide l'annulation.
- **Envoi** après chaque action ; hors ligne, le travail continue et part au retour du réseau ou à la réouverture.
- **Conflit** : l'outil demande quelle séance garder ; l'autre reste dans « Versions précédentes ». « Décider plus tard » laisse jouer sans rien envoyer.
- **Règle d'accès** : nouvel emplacement `jeux-v1/<compte>/<jeu>` dans `firebase.database.rules.json`, mis en place sur le projet Firebase le 23/12/2026. Si la règle manque, les jeux le disent et enregistrent sur le poste comme avant.
- **Warhammer** : sa synchronisation n'est pas touchée.
- **Limites** : deux postes doivent avoir la même version de l'outil (le plus ancien demande la mise à jour) ; une séance reçue pendant qu'une fiche est ouverte ferme cette fiche ; la saisie non enregistrée est perdue.
- **Tests** : `tests/unit/chapeau/synchro-jeux.test.mjs`, `tests/synchro-jeux.browser.mjs`, `tests/synchro-jeux-emulator.mjs` (vrai SDK et vraies règles, sur l'émulateur local).

## 4.13.0 — Grenades, lames démoniaques et zones Null (Imperium, publiée le 23/12/2026)

Suite des armes de l'Inquisition, par Claude.

- **Attaque d'une zone** (Explosion, Core p. 124, 134) : un seul test de Tir, chacun dans la zone esquive avec sa Réaction, alliés compris ; contourner un couvert. Les grenades n'étaient pas utilisables : l'outil les refusait faute de munitions. Leur nombre n'est pas suivi.
- **Grenades de l'Inquisition** (IPG p. 89-91) : gaz hallucinogène (3 rounds) et psychotroke (5 rounds) dans la zone, rad, Psyk-out ; mine cérébrale. Les hallucinations se cumulent, chacune avec sa durée (le livre ne parle pas de remplacement) ; leurs états partent avec elles, pas ceux d'une autre cause ; ce que le MJ doit jouer lui-même est rappelé au journal. Protection contre les gaz dans la fiche (Core p. 144, 153).
- **Lame démoniaque** (IPG p. 80, 134) : pouvoir, bizarrerie et défaut tirés ou cochés dans la fiche de l'arme ; effets appliqués en combat. Oppressante et Insoutenable sont seulement notées.
- **Arme Null** (IPG p. 78) : Désavantage compté d'office ; la zone est un danger mineur pour les démons (5 dégâts, réduits par l'armure). Entrer dans une zone qui demande un dé ouvre une décision à résoudre.
- **Forme éphémère** (Core p. 353-354, IGG p. 139) : les horreurs ignorent Pénétrant et Déchirant.
- **Armes digitales** (IPG p. 85) : trois modèles selon le pistolet imité ; un tir, pas de recharge.
- **Armes sans dégâts** (« — », Core p. 123-124) : elles ne blessent plus ; toucher suffit pour infliger leur état (pistolet à toile, toilleur…).
- **Bombe incendiaire** (Core p. 135) : une cible, qui s'enflamme, ou une zone en danger mineur 3 rounds.
- **Explosifs d'Ingénierie** (Core p. 134) : ils se posent ; l'outil ne les tire plus. Leurs dégâts restent à la main.
- **Test de Douleur** (Core p. 214) : demandé aussi quand le feu, le poison ou le saignement mènent au maximum de Blessures. Il ne l'était que pour une attaque.
- **« Ignore l'armure »** : le trait était écrit (Châtiment des PNJ, fioles chimiques) mais jamais appliqué à une attaque ; il l'est.
- **Réveil** (Core p. 214) : un Inconscient soigné d'au moins 1 Blessure reprend conscience ; il restait inconscient.
- **Limites** : les grenades cant et haywire, « 0 » au tableau (Mechanicus Joueur p. 83), sont lues comme sans dégâts ; un Psyk-out ne touche que les présents au moment du lancer ; le +1 d'armure pare-éclats contre les explosions n'est pas compté ; une rencontre en cours garde ses anciennes armes.
- **Pas fait** : Corruption liée au Destin d'une arme souillée (bouton à la main dans « Corruption ») ; effets propres des autres grenades (fumée, suffocante, photonique, toile, panique, haywire…), à appliquer par le MJ : le journal le rappelle.

## 4.12.0 — Socle commun et armes de l'Inquisition (publiée le 23/12/2026)

Code par le compte Team jusqu'à sa limite d'usage, puis par Claude.

- **Socle commun** : `js/ui/socle-jeu.js` (messages, bouton « Lancer », saisies refusées, actions, confirmation, champs gardés, carte et auras, fichiers, démarrage), `js/ui/socle-jeu.css` et `js/core/saisie-commune.js` servent aux trois jeux Cthulhu, Imperium et L'Ombre. Ce qui diffère arrive en paramètre ; le socle ne teste jamais le nom du jeu.
- **Deux changements visibles** : après « Restaurer » une version, l'écran repart propre dans les trois jeux ; les onglets de L'Ombre sont annoncés comme des onglets aux lecteurs d'écran.
- **Armes de l'Inquisition** (Imperium, IPG p. 77-93) : leurs effets s'appliquent en combat, avec une ligne de journal et sa page. L'arme porte ses effets dans le champ `effets` ; elle n'est plus reconnue à son nom. La riposte critique (Core p. 213) les applique aussi.
- **À l'écran** : « Copier dans la réserve » dans l'Armurerie, munition au moment du tir, vrai nom gravé, Force ou Agilité, première touche du jour ; dans les fiches, effets d'une arme, démon et armures anti-Warp ; cible d'un pouvoir psychique. Munition et options restent choisies d'un round à l'autre, par combattant et par arme.
- **Corrigé en passant** : sans rencontre, le bouton « Aller à Préparer » de Jouer (Imperium) ne faisait rien.
- **Choix du MJ du 23/12/2026** : l'armure en dés des démons mineurs (Core p. 351-354) est lancée à chaque coup qui touche, sauf arme tueuse de démons ; les protections anti-Warp pénalisent les attaques et les pouvoirs du démon, pas sa défense.
- **Munitions corrompues** (choix du MJ du 23/12/2026) : permises dans les fusils à pompe, selon le texte p. 88 et malgré le tableau p. 89.
- **Armes de force du livre de base** (Core p. 128) : la Charge Warp s'ajoute aux dégâts, doublée contre un démon. Elle ne l'était pas.
- **Réserves déjà faites** : les copies du catalogue retrouvent leurs effets au moment de composer une rencontre, sans être réécrites. Une rencontre déjà en cours garde ses anciennes armes. Un renfort ajouté à cette rencontre a, lui, les nouveaux effets : pour les avoir partout, recomposer.
- **Pas fait** : tables de la lame démoniaque, Corruption liée au Destin, grenades et armes digitales de l'Inquisition ; Forme éphémère des horreurs ; Désavantage de zone des armes Null (à cocher à la main dans « Anti-psychique »).

## 4.11.0 — Auras sur la carte (publiée le 23/12/2026)

Lot 3 de G-7 (cadrage : dépôt de la carte, `docs/CADRAGE-G7-G8-2026-12-04.md`). Code par le compte Team ; contrat, données des livres et contre-vérification par Claude. La carte est publiée avant l'outil.

- **Bouton « Auras »** dans les quatre jeux, visible dès qu'une rencontre existe : porteur, aura du livre ou libre, rayon en mètres (1 m = 1 case), nature (zone, lumière, ténèbres partielles ou totales), suit le porteur ou reste sur place, durée en rounds.
- **34 auras des livres** préremplies (`js/data/auras-livres.js`), livre et page affichés. Ce que le livre ne chiffre pas reste vide et se saisit ; rappel quand une Zone d'Effet de Warhammer est un diamètre (livre de base p. 239).
- **Durée** (choix du MJ du 23/12/2026) : l'aura s'efface seule à la fin du dernier round, celui de la déclaration comptant pour le premier. « Your Zone » d'Imperium Maledictum (Core Rulebook p. 183) : rayon saisi par le MJ.
- **Contrat de liaison** §10.2 : `mj.aura`, `mj.auraEnd`, `auras` dans `mj.snapshot` ; version 3 inchangée.
- **Recommencer le combat** sans rencontre d'origine efface les auras.
- Limite : pas encore éprouvé à la table ni sur la tablette.

## 4.10.0 — Commandement, Intimidation, montures, effets à la mort et gabarits (préparée le 22/12/2026)

Règles des livres écrites dans le code mais jamais branchées : huit branchées, huit retirées (tri : `docs/TRI_REGLES_NON_BRANCHEES_2026-12-22.md`). Lots faits par le compte Team, corrections par Claude et Mistral, contre-vérifications du code puis des livres.

- **Rallier** (livre de base V5 p. 169) : une Action gratuite, un Test de Commandement, puis les Brisé à retirer se répartissent entre les alliés. Un meneur Brisé ne peut pas rallier.
- **Intimider** (p. 169) : une Action, un Test opposé au Calme, contre une cible ou un groupe. La cible a Peur. Si elle avait déjà Peur du même personnage, la Peur la plus haute reste.
- **Monture non dressée à la guerre** (p. 157, 168, 363) : Désavantage à tous les Tests du cavalier, annoncé par une puce qui se retire d'un clic. La fiche rappelle que la monture fuira probablement.
- **Craintif** (p. 361) : « Bruit violent » et « Magie visible » posent un Brisé. **Fuite !** (p. 120) : après un Désengagement réussi, l'outil rappelle le Mouvement supplémentaire et sa distance.
- **Peur** : elle n'a plus d'effet sur un personnage devenu immunisé (p. 119, 183, 184). Un meneur qui a Peur n'aide plus ses alliés avec Seigneur de guerre (p. 128). Rappel près du bouton Animosité : la Peur ou la Terreur l'emporte (p. 183).
- **Effets à la mort**, proposés dans « À décider » : une Horreur rose se scinde en deux Horreurs bleues, et la question revient à chaque nouvelle Blessure Critique (Enemy in Shadows Companion p. 84) ; le Squig colossal éclate et le Necrofex libère 3d10 zombies (Empire in Ruins Companion p. 63-64) ; le retour du Gardien élémentaire (Middenheim p. 115) et d'Inta-Dapesht (Rough Nights & Hard Days p. 65) est noté.
- **Gabarits du bestiaire** (p. 353-354 et suppléments) : depuis un profil de la Bibliothèque, choix du gabarit et de ses options, aperçu des valeurs changées, copie dans la Réserve ; le profil du livre reste intact. 43 gabarits proposés. Un seul gabarit par copie ; la Mégère troll, qui en demande deux, a déjà son profil complet.
- **Recommencer le combat** : une créature morte revient vivante, ses effets à la mort oubliés.
- Limites : les sorts de Magie noire de Temple of Spite (p. 64) ne sont pas au catalogue ; un retour après la mort est une note, sans minuteur.

## 4.9.2 — Nettoyage (publiée le 22/12/2026)

Lot 2 du plan de l'audit (`docs/AUDIT_ET_PLAN_2026-12-22.md`), sans changement visible ni nouvelle règle.

- Fonctions et CSS sans utilisateur, un test en double, quatre outils à usage unique et un fichier de règles Firebase de test retirés.
- 102 documents terminés rangés dans `docs/archives/`, liens réparés ; le README décrit les quatre jeux.

## 4.9.1 — Audit du 21/12 : bugs corrigés (publiée le 22/12/2026)

Audit des deux dépôts demandé par le MJ le 21/12. Liste complète, contre-vérification et plan du backlog : `docs/AUDIT_ET_PLAN_2026-12-22.md`. Chaque bug a été reproduit par un test vu rouge avant correction (`tests/unit/audit-2112/`).

- **Synchronisation** : une branche vidée sur un poste se vide sur l'autre ; un clic pendant la réception ouvre un conflit au lieu d'effacer ; plus de conflit avec soi-même en gestes rapprochés. Testé avec un compte distant simulé, pas sur deux vrais postes.
- **Rencontre « test »** : une modification reçue s'applique à la vraie partie ; un import ou une restauration est refusé pendant le test.
- **Warhammer** : Corruption, Péchés et Destin payé pour un familier gardés à la fin du combat ; Puissance totale d'un Slann lue sur le jet retenu ; maladie enregistrée une seule fois ; d100 quotidiens gardés après un refus.
- **Cthulhu** : « Corriger l'état » (PV, Chance, état, folie, blessure grave) entre deux rencontres ; seconde créature cachée ; Chance corrigée dans la fiche reprise en jeu.
- **Imperium** : possession et Marques du Chaos suivent le PJ ; « Corriger le Destin », sans rendre un point brûlé ; personne affichée = personne touchée ; Zone juste après « Annuler » ; Contact à Influence 0 ; Phare de jugement plafonné à 7.
- **L'Ombre** : la Défense 13 d'un ancien automate est effacée au changement d'ascendance.

## 4.9.0 — Reikland Miscellanea (L31) (publiée le 18/12/2026)

Livre ajouté au corpus le 17/12/2026 (V4, page = folio imprimé). Inventaire, plan et décisions du MJ : `docs/reikland/`. Lots faits par le compte Team, contre-vérifiés par Claude (code puis fidélité au livre).

- **49 sorts** (12 Hedgecraft, 12 Sorcellerie, 25 des huit Vents) : feuille Aides de jeu, miroir, Bibliothèque, sélecteur des PNJ (recherche par nom français ou anglais, par ex. « Cuisson éclair » ou « Flashcook ») et moteur ; les fiches les proposent après rafraîchissement de leur catalogue. Règles de Domaine V4 non reprises ; Allié de Wyssan : Peur (1) au lieu du « Fear (10) » imprimé (coquille).
- **Trait Nul** (p. 20) : la créature ne lance aucun sort et ne peut être ciblée (refus automatique) ; NI doublé ou porté à 4 à 30 ft, version atténuée et Endeavour *The Null Hypothesis* en rappel.
- **Objets** : Qualités eonir Arachnéenne X (Spiderborn : arme Magique, Web (X) appliqué à la touche) et Protégée X (Warded : Protection X+ au porteur de l'armure), Fléau-encensoir (Censer-Flail, p. 33 : autant d'Enflammé que de DR à la touche). Skitter (drogue) laissé de côté.
- **Bestiaire** : 10 créatures et profils types (Garde marin de Lothern, Momie des tourbières, Nuée de corbeaux, Cultistes du Pégase bondissant, Grumbles l'ours, Disque de Tzeentch, Laîche-sang, Cavalier de l'orage, Cheval squelettique, Bande du Masque), sans PNJ nommé ; règles spéciales en note.
- **Haute Magie** : les 8 sorts Slann portent « Domaine de Haute Magie » comme les autres sorts de Haute Magie (coût en XP des fiches cohérent).

## 4.8.0 — Vague 1 : L’Ombre, Cthulhu, Imperium, sauvegardes (publiée le 17/12/2026)

Préparée par Codex (GPT) sur la base 4.7.1 (109 fichiers, branche locale `codex/mj-vague1-20261213`), analysée par le compte Team et contre-vérifiée par Claude le 17/12 : suite complète verte, 58 comparaisons aux livres de L’Ombre comprises ; rapport `tmp/reprise-team/analyse-codex/rapport.md`. Décisions du MJ du 17/12 : un PJ reste un PJ dans Imperium et L’Ombre ; risque du retour à la 4.7.1 accepté (perte de `ascendanceSortId` et `modeleId` dans L’Ombre).

**Sauvegarde et reprise**

- Les changements de jeu et les mises à jour tiennent compte de la dernière écriture locale. En cas de problème, restez sur la page, exportez la séance et vérifiez le fichier avant de partir. Les envois en attente de Warhammer ont un statut distinct.
- Dans Cthulhu, Imperium et L’Ombre, la séance précédente reste récupérable après un remplacement réussi. Si le point indispensable ne peut pas être enregistré, le remplacement est refusé. L’historique local conserve au plus dix points de restauration. Une page vierge sans stockage peut encore charger un premier fichier en mémoire.
- Dans Cthulhu, Imperium et L’Ombre, si le nouveau lecteur rencontre un format de séance plus récent, l’original et ses points restent en place. Cette protection ne s’applique pas aux lecteurs 4.7.1 déjà ouverts. La page affiche un avertissement. **La séance visible est alors séparée, en mémoire seulement.** Son export ne contient pas la sauvegarde plus récente. Exportez ce travail éventuel, fermez les anciens onglets et rouvrez le jeu avec une version compatible. Ne videz pas les données du site.
- Conservez les fichiers antérieurs à la mise à jour. Un export ne remplace ni l’historique d’annulation ni l’ensemble des points locaux.

**Fiches de PJ dans Imperium et L’Ombre.** Choisissez le type du personnage à la création. Quand vous rouvrez la fiche d’un PJ, son type reste fixé à « PJ », même si le suivi n’a pas encore commencé. Vous pouvez modifier sa fiche sans le transformer en PNJ ou, dans L’Ombre, en créature. Si vous avez besoin d’un autre type de personnage, créez une fiche distincte.

**L’Ombre du Seigneur Démon**

- Consultez la bibliothèque de créatures et de sorts, copiez un modèle éligible dans la réserve et retrouvez les références des sorts en cours de jeu. Les entrées uniquement consultables indiquent le motif de la restriction.
- Préparez les sorts des PJ et suivez leurs usages. Hors rencontre, le repos permet de restaurer les usages choisis après aperçu. Il ne rend pas les points de Santé.
- La réédition préserve les détails des attaques laissées intactes. Les champs de dés conservent les deux chiffres tapés au clavier.

**Imperium Maledictum**

- La clôture conserve les données de campagne. À type de personnage inchangé, la réédition préserve les valeurs personnalisées et les suivis. Les changements concernant un PJ lié sont contrôlés.
- Les décisions en attente, les renforts, les zones et la gestion des véhicules sont plus faciles à suivre. Des homonymes peuvent participer à la même rencontre sans partager leur identifiant.

**L’Appel de Cthulhu**

- Reprenez une enquête hors ligne et passez au combat en conservant les participants. Les homonymes restent distincts.
- Comme dans L’Ombre, clôturez la rencontre avant de supprimer la fiche d’un PJ engagé pour éviter de reporter son suivi sur un autre personnage.

**Warhammer**

- Le glossaire précise la Blessure purulente et la Pourriture du sang dans le suivi des séquelles.
- Une lecture de compte qui échoue bloque le démarrage de la synchronisation. Une réponse tardive après déconnexion ne doit plus rouvrir le compte. Le point avant import inclut les commandes locales déjà en file. Sans IndexedDB, les modifications d’une rencontre de test restent temporaires.
- La synchronisation préserve les commandes et le journal confirmés pendant une lecture distante. Une réponse ou une confirmation tardive ne doit pas faire reculer l’état du compte déjà reçu.

Ces changements n’activent pas la synchronisation distante des trois autres jeux. La première connexion requiert toujours un accès réseau. Une réouverture hors ligne suppose que l’application et ses ressources soient déjà présentes sur le poste.

Compléments de la relecture : dans L’Ombre, un sort à cible est refusé sans participant ni cible manuelle validée, et un sort d’attaque sur une cible réticente aussi ; à l’activation, le service worker ne supprime plus que ses propres caches `wfrp-cache-*` ; glossaire Warhammer, Blessure purulente (p. 180) et Pourriture du sang (p. 179) transcrites du livre de base V5.

## 4.7.1 — Fin de l'audit des blocages Warhammer (publiée le 12/12/2026)

Demande du MJ du 11/12/2026 : corriger les 43 cas de `AUDIT_BLOCAGES_WARHAMMER_BROUILLON.md` (24 bloquants en combat, 7 hors combat, 12 contournables mais cachés), plus le cas 4.1 vu en partie ; publier le tout avec le correctif d'« Assommer ».

- 43 cas sur 43 reproduits par un test rouge sur 4.6.4 puis corrigés ; aucun écarté. Tests dans `tests/unit/audit-blocages/`.
- Décisions du MJ : un PNJ prêtre admis par dérogation DIV-02 sans Prière prie à Sociabilité + 10 (1.17) ; une arme de lancer n'est jamais fichée, seuls flèches et carreaux (1.11, L06 p. 304) ; un effet actif s'arrête à la fin de la scène (2.3).
- Suites de la relecture : score de Résistance vide lu comme manquant et non 0 (2.4) ; passage au banc permis pendant Courroux 76-80 (3.5) ; « Ouvrir la Corruption » ouvre celle du participant cliqué (3.10) ; riposte Champion à mains nues quand le défenseur n'a pas d'arme de mêlée (3.12b).
- « Assommer » refusé avec une arme Enflammée (livre V5 p. 171).
- Qui a fait quoi : tests et correctifs par Mistral Large 4, relecture et corrections des lots 1 à 4 par GPT, vérification (rouge puis vert), intégration et version par Claude.

## 4.7.0 — « Retenir son coup » et infobulles des termes de règle (publiée le 12/12/2026)

Demandes du MJ du 12/12/2026 (backlog EV-01, EV-02).

- EV-02 : `js/core/resolution.js`, `js/ui/resolution-panel.js`, `js/ui/workspace-view.js` : case « Retenir son coup » (Pulling Your Blows, livre de base V5 p. 171), déclarée avant le jet, oubliée à l'attaque suivante ; critique de l'attaque écarté, trace « critique écarté par le MJ » au reçu ; refusée au tir, aux sorts, aux miracles, aux armes Enflammées et magiques ; qualités Dévastatrice, Taille, Empaleuse et Perforante retirées ; critique d'excédent conservé. Tests `tests/unit/combat/critique-jet-normal.test.js` (9), mutations vues rouges. Codé et complété par le compte Team, contre-vérifié par une session Team distincte.
- EV-01 : glossaire unique `js/data/v5-glossaire.js` (résumé, livre, page ; entrée sans source = pas d'infobulle) et `js/ui/glossaire-infobulles.js` ; États p. 185-187 (résumés de `v5-rules.js`), Suffocation et Noyade p. 169, Fractures et Déchirures p. 177, Amputation p. 178, qualités d'armes depuis le registre des mots-clés ; Blessure purulente et Pourriture du sang laissées vides. Pages recoupées au livre V5 v3. Tests `tests/unit/ui/glossaire-infobulles.test.js`, mutation vue rouge. Codé par le compte Team, contre-vérifié par une session Team distincte.
- Reste signalé : « Assommer » ne reconnaît pas encore l'identifiant `enflammee`.

## 4.6.9 — Jet exigé visible hors du tiroir « autres… » (publiée le 12/12/2026)

Signalement du MJ en jeu : après une parade à 99, « Appliquer » restait bloqué par le d10 de « Maladresse du défenseur », champ rangé dans le tiroir « + autres… » fermé (cas 4.1 de l'audit des blocages).

- `js/ui/resolution-panel.js` : un champ exigé rangé dans le tiroir est ramené dès le rendu dans la ligne de sa raison ; le lien et « Saisir le jet » de la carte « À décider » y mènent (Mistral Large 4, vérifié par Claude).
- Tests : `tests/unit/audit-blocages/4-1-champ-requis-visible.test.js` (6), dont la mort instantanée sur critique d'excédent : son d100 reste visible et un critique mortel ne laisse aucun champ caché ; mutations vues rouges.
- Les autres cas de l'audit restent sur la branche locale `claude/project-thread-yex7ig`, non publiés.

## 4.6.8 — Synchronisation débloquée après un critique de dernière ligne (publiée le 12/12/2026)

Signalement du MJ du 11/12/2026 : « Erreur de synchronisation » sur le Mac au rechargement, console « maxretry ».

- Cause, reproduite sur l'émulateur RTDB avec la racine du MJ : `effectMax` = `Number.MAX_SAFE_INTEGER` (dernière ligne d'une table de critiques) ; au-delà de 2^52, l'empreinte d'un entier calculée par le navigateur diffère de celle du serveur, et toute transaction sur la racine échoue (2^52 + 1 passe, 9007199254740990 échoue).
- `js/core/v5-critical-aftermath.js` : `effectMax` vide pour une ligne ouverte.
- `js/core/sync-protocol.js` : aucun entier au-delà de 2^52 dans les opérations ni dans la racine (`FIREBASE_SAFE_INTEGER_LIMIT`, `unsafeNumberPaths`) ; comparaison faite sur la forme stockée ; l'état local reste intact.
- `js/core/firebase-reparation.js`, `js/core/sync.js` : sur « maxretry », les seules feuilles hors limite sont retirées par une écriture ciblée (règles respectées, révision inchangée), puis la transaction repart.
- `js/core/store.js` : un envoi refusé au rechargement (réseau, maxretry) ne met plus la session hors service ; seule une erreur de protocole l'arrête.
- Tests : `tests/unit/stockage/nombres-firebase.test.mjs` (4), un test dans `sync-cloud.test.js` ; 5 mutations vues rouges ; réparation vérifiée sur l'émulateur avec les vraies règles.

## 4.6.7 — « Commencer le combat » et initiative héritée (publiée le 11/12/2026)

Signalement du MJ du 11/12/2026 (4.6.6) : combat lancé sans initiative, puis bouton « Commencer le combat » sans effet. Séance du MJ rejouée telle quelle dans le navigateur.

- Cause : une scène nouvellement lancée gardait la preuve d'initiative d'un combat précédent (round 0, aucun combattant tiré). Avant la 4.6.4, « Commencer » démarrait sans d10 ; depuis le filet de la 4.6.4, il ouvrait le plateau, que la zone de jeu refermait au même rendu.
- Lancer une rencontre efface la preuve d'initiative précédente ; le plateau reste ouvert tant qu'un combattant actif n'a pas son initiative (même règle que « Commencer »).
- Tests : `tests/unit/combat/initiative-reprise-scene.test.mjs` (lancement, rouge avant), `tests/initiative-commencer.browser.mjs` (bouton cliqué ; rouge sans la correction de la zone de jeu). Séance du MJ : plateau affiché, d10 d'Elysia et choix du Combat instinctif demandés, puis round 1.

## 4.6.6 — Synchro après conflit, premiers blocages de l'audit (à publier)

Demande du MJ du 11/12/2026 : publier le correctif de synchro, les trois correctifs des autres jeux et le premier jeu de corrections de l'audit des blocages Warhammer, validé par GPT.

- Synchro : un conflit tranché (« Garder local » ou « Prendre distant ») remet la session prête ; plus de faux conflit au rechargement.
- Cthulhu : « Rendre les coups » refusé avec un message quand la cible n'a pas d'arme de mêlée (le panneau ne plante plus).
- L'Ombre : bouton « Retirer » sur chaque affliction de la ligne du participant.
- Imperium : avant le round 1, une critique à traiter affiche « à traiter au round 1 » au lieu d'un bouton sans effet.
- Warhammer, audit des blocages (cas 1.1, 1.8, 1.9, 1.15, 1.16 de `AUDIT_BLOCAGES_WARHAMMER_BROUILLON.md`) : d10 de Protection demandé pour une Protection de Trait (Protection X+, Démoniaque), seule ou cumulée à un sort, sans boucle en fin de tour ; champ d10 pour Souffle et Inscription (acide) ; une créature « Lanceur de sorts » dissipe comme elle incante, avec ses modificateurs sur la Force, et la question de séquelle est posée ; un 10 de Régénération propose les Critiques hors feu et guérit le Critique choisi avec ses États ; un Test secondaire interdit en fin de tour devient un échec d'office journalisé, sans consommer Obstiné.
- Tests : `tests/unit/audit-blocages/` (1-1, 1-8, 1-9, 1-15, 1-16), chacun rouge sur 4.6.4 ; tests et correctifs par Mistral Large 4, contre-vérification et corrections par GPT, vérification par Claude.

## 4.6.5 — Bouton « Rechercher une mise à jour » (publiée le 11/12/2026)

Demande du MJ du 11/12/2026 : un bouton pour chercher les mises à jour, comme dans la version mobile des fiches (`js/mobile/pwa.js` du dépôt ennemi-interieur-wfrp4). Carte publiée avant l'outil, même bouton au pied du panneau MJ.

- `js/ui/recherche-mise-a-jour.js` : `registration.update()` du service worker partagé, attente de la fin du téléchargement (60 s au plus), puis « Aucune mise à jour disponible », « Mise à jour disponible », téléchargement en cours ou interrompu, ou « impossible hors connexion » ; en local, sans service worker, « indisponible ».
- Warhammer : bouton dans le groupe « À propos » du menu ; une mise à jour trouvée affiche la toast « Actualiser » existante, avec sa garde de sauvegarde locale.
- Cthulhu, Imperium et L'Ombre : bouton dans le menu « Fichiers », avec « Actualiser » ; refusé quand la séance est « Sans sauvegarde » ou en « Sauvegarde impossible » ; un téléchargement fini plus tard est proposé à l'annonce `wfrp-update-ready`.
- Tests : `tests/unit/ui/recherche-mise-a-jour.test.mjs` (15), 6 mutations vues rouges ; délégué à Mistral Large 4, contre-vérifié.

## 4.6.4 — Initiative gardée après reprise de scène (publiée le 11/12/2026)

Signalement du MJ du 11/12/2026 : Elysia ajoutée à un combat, combat lancé sans qu'on demande son initiative. Choix du MJ : corriger et ajouter un filet au démarrage.

- Cause : la suspension d'une scène démarrée depuis le plateau perdait la preuve d'initiative ; à la reprise, un ajout actif ou un passage du banc au jeu entrait sans d10.
- La scène suspendue garde la résolution d'initiative en cours (aucune si l'initiative n'est pas tirée) ; la reprise la relit.
- Filet : « Commencer le combat » (bouton, N, Espace) ne démarre directement que si chaque combattant actif a son initiative (`Store.isCombatInitiativeComplete`), sinon il ouvre le plateau.
- Test : `tests/unit/combat/initiative-reprise-scene.test.mjs` (5 tests, rouges avant la correction ; chaque effet muté repasse au rouge). Golden master du store régénéré pour la nouvelle méthode.

## 4.6.3 — Compétences avancées des PNJ sans augmentations (publiée le 11/12/2026)

Signalement du MJ du 11/12/2026 : défense de Dieter Schmiedehammer (L28 p.116) en Corps à corps (Deux mains) 93 bloquée par « Les augmentations de cette compétence avancée ne sont pas renseignées », sans case pour les saisir (elle n'existe que pour l'attaquant). Règle du MJ : un profil de PNJ affiche les valeurs finales.

- Une compétence d'un profil imprimé (pas de fiche importée, valeur finale, aucune augmentation) est tenue pour possédée : ni blocage ni case de saisie. Les PJ (fiche Firebase) gardent le contrôle « au moins une augmentation ».
- Test : `tests/unit/combat/pnj-augmentations.test.mjs` (défense et Test de Dieter, rouges avant la correction).

## 4.6.2 — « Retirer du suivi » dans la fiche Campagne (publiée le 10/12/2026)

Demande du MJ du 10/12/2026 : sortir du suivi un personnage soigné. Choix du MJ : le retirer des personnages suivis.

- Fiche Campagne d'un personnage suivi hors rencontre : bouton « Retirer du suivi », même commande que la suppression depuis Préparer. Le personnage quitte la liste et n'entre plus d'office en rencontre ; s'il a des suivis ouverts, un second clic confirme et les archive. Annulable par ↶.
- Test : `tests/campaign-workspace-browser.mjs` (3 mutations de l'effet, toutes rouges).

## 4.6.1 — « Soigner entièrement » dans la fiche Campagne (publiée le 10/12/2026)

Demande du MJ du 10/12/2026 : dire simplement « c'est bon, elle est soignée » pour un personnage suivi hors rencontre. Choix du MJ : un bouton, décision du MJ sans Test.

- Fiche Campagne, « Soins et décisions disponibles » : bouton « Soigner entièrement » (visible si le personnage a perdu des Blessures). PV au maximum, Hémorragiques retirés, suivis « Blessures perdues hors critique » clos. Les suivis de critique gardent leur propre clôture. Annulable par ↶.
- Tests : `tests/unit/sequelles/soigner-entierement.test.js` (5 mutations de l'effet, toutes rouges).

## 4.6.0 — Plus de mode invité, les quatre jeux derrière la connexion (publiée le 10/12/2026)

Demande du MJ du 10/12/2026 : le mode invité ne sert à rien et cause des soucis (pions envoyés à la carte depuis un poste en mode invité). Choix du MJ : tous les jeux derrière la connexion.

- **Warhammer** : sans compte, seul l'écran « Connexion Google » s'affiche (`js/ui/porte-connexion.js`). L'outil s'ouvre une fois le compte lu (`context:ready` émis par `Store.switchContext`) ; hors ligne, l'identité Firebase gardée sur le poste rouvre le compte comme avant. Une déconnexion recharge la page sur l'écran de connexion.
- **Carte** : la liaison ne démarre qu'à l'ouverture du compte ; aucun pion du contexte de démarrage n'est plus envoyé à la carte.
- **Données de l'ancien mode invité** : jamais effacées. À la connexion, import proposé si le compte est vide (comme avant), sinon export en fichier proposé une fois (`sync:guest-export-available`), rechargeable par « Charger un fichier ».
- **Cthulhu, Imperium, L'Ombre** : même porte (`js/core/connexion-requise.js`, même compte Google, configuration commune `js/core/firebase-config.js`) ; leurs séances restent enregistrées sur le poste, sans synchronisation.
- Tests : `tests/unit/stockage/sans-mode-invite.test.mjs`, `tests/sans-mode-invite-browser.mjs` (socle) ; 8 mutations vues rouges. Les tests navigateur reçoivent un compte factice par défaut (`tests/helpers/browser.mjs`, `browser.newContext({ compteFactice: false })` pour les vrais modules de connexion).

## 4.5.3 — Correctif : la fenêtre des effets V5 sortait de l'écran (publiée le 10/12/2026)

- Symptôme (onglet Jouer, en combat) : un grand cadre noir vide en haut à droite, par-dessus l'interface, qui bloque les clics ; « Terminer le tour : effets V5 » reste dans « À décider ».
- Cause : la règle `dialog.tool-sheet` de `MJ.css`, chargée après `js/ui/workspace.css` et de même spécificité, reprenait la position, la largeur et la hauteur des fenêtres `v5-effect-dialog` ; avec leur translation (−50 %, −50 %), le contenu partait au-dessus de l'écran. Touchait aussi la fenêtre de récupération d'un état et le choix de mots-clés.
- Correctif : règle `dialog.tool-sheet.v5-effect-dialog` dans `workspace.css`. Test navigateur `tests/v5-effect-dialog-position-browser.mjs`, rouge avant le correctif.

## 4.5.2 — Vignettes de la bibliothèque de pions servies depuis R2 (publiée le 08/12/2026)

- Les images de la bibliothèque de pions ont quitté le dépôt de la carte (I-7 de Map Display) : elles vivent dans un bucket R2 derrière le Worker `cartes.ethoril.party`, qui exige le jeton Firebase d'un compte inscrit. L'outil MJ affiche désormais les **vignettes légères** (128 px, environ 5 Ko) avec le jeton de son propre compte (`js/core/token-library-remote.js`) : le pack vient du registre publié par la carte (`maps/catalog-sources.json`, champ `pions`), le chemin opaque se recalcule par la règle de la carte.
- Rien ne change dans les profils ni dans la liaison : le chemin clair `maps/tokens/…` part toujours vers la carte (contrat révisé le 08/12/2026, version 3 inchangée). Sans connexion ou sans jeton, l'outil garde l'adresse locale de la carte.
- Le service worker ne met plus en cache le registre de la carte ni les fichiers du bucket.

## 4.5.1 — Les quatre jeux démarrent quand le navigateur bloque IndexedDB (publiée le 07/12/2026)

Suite de 4.4.1 (recette globale du 06/12/2026, MJ-02.1).

- **Démarrage** : Cthulhu 7e, Imperium Maledictum et L’Ombre du Seigneur Démon lisaient `indexedDB` en paramètre par défaut de `creerSeance` et plantaient au chargement quand cette lecture lève une `SecurityError`. La lecture passe par `lireIndexedDb()` (`js/core/persistence.js`, aussi valeur par défaut de `createPersistence`), qui rend `null` sous garde : la page démarre en « Sans sauvegarde : IndexedDB indisponible » et la séance reste jouable en mémoire.
- Tests : `tests/unit/chapeau/seance-sans-indexeddb.test.mjs` et `tests/boot-sans-indexeddb-browser.mjs` (étendu aux trois pages), rouges avant la correction, chaque jeu muté vu rouge. Correctif délégué (compte Team) et contre-vérifié.

## 4.5.0 — L’Ombre du Seigneur Démon (publiée le 07/12/2026)

Quatrième jeu, page `ombre/`. Cadrage du 04/12/2026 (`docs/specs/ombre-seigneur-demon/`, décisions du MJ : 1 case = 1 m, tout d’emblée, talents automatisés), lots O0 à O8 puis suppléments et talents, code délégué (Mistral Large 4, compte Team) et contre-vérifié, données tirées des livres page citée.

- **Rencontre** : réserve de profils, PJ créés au formulaire (ascendances, armures, voies, plafonds de talents), round en cinq phases (tours rapides et lents), une case par dé avec bouton « Lancer », afflictions, magie, Folie et Corruption, Première vue, actions épiques, jet de destinée, annuler et rétablir, export et versions précédentes.
- **Catalogues** : 375 créatures (130 du livre de base, 245 de neuf suppléments ; sept fiches incomplètes pour le moteur restent en Bibliothèque seulement), sorts du livre de base et des suppléments, armes, 84 voies et leurs talents appliqués par le moteur.
- **Carte** (publiée avant l’outil) : sept marqueurs d’afflictions de L’Ombre ; contrat §5 révisé, version 3 inchangée.
- **Recette globale du 06/12** : Terminer et Abandonner la rencontre dans Jouer, focus sur la case de dé vide refusée, recherche insensible à l’apostrophe, créatures des suppléments branchées (`tests/ombre-recette-06-12.browser.mjs`, `tests/unit/ombre/donnees-depart.test.js`).
- Reste à éprouver à la table : la liaison avec la tablette castée.

## 4.4.1 — Démarrage quand le navigateur bloque IndexedDB (publiée le 07/12/2026)

Écart MJ-02.1 de la recette globale du 06/12/2026 (rapport GPT).

- **Démarrage** : certains navigateurs (cookies bloqués, profil restreint) lèvent une `SecurityError` dès la lecture de `window.indexedDB`. `js/main.js` lisait cette propriété une seconde fois hors de toute garde et l’outil affichait « L’outil n’a pas pu démarrer ». La disponibilité se lit désormais une seule fois, sous garde : l’outil démarre en mode local, sans persistance.
- Test : `tests/boot-sans-indexeddb-browser.mjs`, rouge avant la correction. Limite connue : les pages Cthulhu, Imperium et L’Ombre ont le même défaut (lecture d’`indexedDB` en paramètre par défaut de `creerSeance`), non traité.
- Recette : `docs/RECETTE_UTILISATEUR.md` archivée dans `docs/archives/` (décision du MJ du 07/12/2026) ; la recette globale du 06/12 fait foi.

## 4.4.0 — Frise d’initiative sur la tablette (publiée le 06/12/2026)

Cadrage dans le dépôt de la carte (`docs/CADRAGE-FRISE-INITIATIVE-2026-12-06.md`), décisions D1 à D7 du MJ du 06/12/2026. Code écrit sur le compte Team, vérification par mutation et contre-vérification par Claude.

- **Liaison** : `mj.turn` porte en plus `order` (les `ref` des pions dans l’ordre du tour) et `round`, pour Warhammer, Imperium et Cthulhu (`js/core/map-link-protocol.js`, `imperium/projection-carte.js`, `cthulhu/projection-carte.js`). Champs facultatifs : une carte ancienne les ignore.
- **Carte** (publiée avant l’outil) : filtre masqué, réserve et hors vision des PJ, puis affiche sur la tablette un bandeau en lecture seule, « Tour de X », cartouches dans l’ordre, « ? » à son rang pour un pion non montrable, séparateur « Round N ».
- **Contrat** (copie identique dans la carte, version 3 inchangée).
- Tests : `tests/unit/combat/liaison-carte-tour-actif.test.mjs`, `tests/unit/chapeau/liaison-carte-tour-de-jeu.test.mjs`, projections d’Imperium et de Cthulhu. Rien n’a encore été vu à la table.

## 4.3.3 — Trait d’attaque sur la carte pour Imperium et Cthulhu (publiée le 04/12/2026)

Décision du MJ par sélecteur (03/12) : Imperium Maledictum et L’Appel de Cthulhu envoient `fx.attack` (contrat §9.3), comme Warhammer depuis la 4.3.0. Critères d’acceptation et tests écrits par Claude, code par Mistral Large 4 (deux lots), vérification par mutation par Claude, contre-vérification indépendante sur le compte Team (Opus), corrections de Claude.

- **Moteurs** : l’attaque finalisée note son issue dans la rencontre (`derniereAttaque`, champ facultatif : absent = aucune attaque). Imperium (`finaliserAttaqueMelee`, `finaliserAttaqueDistance`) : coup critique → `critical`, touché → `hit`, test opposé de Mêlée gagné par la cible ou attaque annulée par un bouclier (p. 142) → `parried`, esquive réussie → `dodged`, sinon `miss` ; balle perdue (option p. 314) : le trait va vers la victime. Cthulhu (`resoudreEnAttente`) : 01 → `critical`, touché → `hit`, esquive gagnante → `dodged`, sinon `miss` ; « Rendre les coups » gagné par la cible : trait de la cible vers l’attaquant, toujours `hit` (dégâts ordinaires).
- **Liaison** (`imperium/projection-carte.js`, `cthulhu/projection-carte.js`) : `attaqueDeLaRencontre(avant, apres)` et `apresAction`, appelés par `jouer` avant le rendu : le trait part avant le `token.state` du même coup. `damage` = Blessures subies (Imperium) ou PV perdus (Cthulhu). Rien pour une attaque en attente (inversion, égalité, tir en mêlée), une annulation ou ↶/↷. Pas de trait pour les pouvoirs psychiques, les sorts ni les véhicules.
- **Contrat** (copie identique dans la carte, version 3 inchangée) : démontage sur la case libre adjacente (§8.2), `null` admis pour `sizeCells`, `speedCells`, `runCells` et `visionDim` (§4), `damage: 0` (§9.3).
- Tests : `tests/unit/imperium/carte-attaque.test.mjs`, `tests/unit/cthulhu/carte-attaque.test.mjs`. Non couvert par un test : le branchement dans `jouer` des deux pages (vérifié à la relecture). Rien n’a encore été vu à la table.

## 4.3.2 — Liaison carte : correctif Imperium et tests de contrat (publiée le 03/12/2026)

Un rapport d’usage avait montré que les décalages de protocole entre l’outil et RPG Map Display ne se voyaient qu’à la table. Décisions du MJ par sélecteur (02/12) : jeu d’exemples en module recopié, les deux sens couverts, bug Imperium corrigé dans le même lot, validation qui suit le code là où le contrat se tait.

- **Correctif Imperium** (`imperium/projection-carte.js`) : une condition Mineure partait avec `markerLevels` à 1 ; la carte, qui n’accepte que des niveaux dès 2 (contrat §4), refusait alors tout le `token.state` du pion (PV, santé, états figés sur la carte). Le marqueur part toujours, sans niveau, comme pour Warhammer.
- **Tests de contrat** : `tests/fixtures/liaison-carte-exemples.mjs`, source unique recopiée dans la carte (`tests/contratLiaisonExemples.mjs`) par `tools/recopier-donnees-communes.mjs`, porte un message exemple conforme par type (17 de l’outil vers la carte, 11 dans l’autre sens), des exemples invalides et `validerMessage` (enveloppe, charges, champ inconnu du contrat refusé). `tests/unit/chapeau/liaison-carte-contrat.test.mjs` : ce qu’émettent Warhammer (chaque type), Imperium et Cthulhu est conforme, et le récepteur de l’outil traite chaque exemple de la carte ; le pendant côté carte est `tests/contratLiaison.test.mjs`. Vérifié par mutation dans les deux dépôts.
- **Reste à amender au contrat** (code cohérent des deux côtés) : le §8.2 décrit encore la pose armée du cavalier démonté, que la carte pose sur la case libre adjacente depuis la recette du 06/11 ; le `null` de `sizeCells`, `speedCells`, `runCells` et `visionDim` (Cthulhu, Imperium) et `damage: 0` de `fx.attack` n’y sont pas écrits.
- Publiés avec cette version : le §9.3 du contrat aligné sur la copie de la carte (`fx.attack` émis par Warhammer depuis la 4.3.0) et un test de liaison qui échouait au hasard (horodatage de l’export).

## 4.3.1 — Imperium Maledictum, correctifs (publiée le 01/12/2026)

Lot RV9 : les deux points restés ouverts à la recette de la 4.3.0 (Mistral Large exécutant, vérification indépendante sur le compte Team, retouches de Claude, décision du MJ par sélecteur).

- **Pouvoirs mineurs** (`imperium/donnees/pouvoirs-core-1.js`, `pouvoirs-inquisition.js`, `psychique.js`) : chacun porte la spécialisation que le livre applique à son test de Manifestation (champ `specialisation`), pour les 21 du Livre de base (p. 166-171) comme pour les 5 de l’Inquisition Joueur (p. 68-69). Ordre de lecture : compétence explicite, spécialisation, discipline ; repli sur la Maîtrise psychique de base si le psyker n’a pas la spécialisation (p. 92). La Bibliothèque l’affiche.
- **« Forger son âme »** (`corruption.js`, `rencontre.js`, `ui-corruption.js`) : proposé après le tirage pour une Mutation, une Marque du Chaos tirée à sa place (option, Inquisition MJ p. 49-50) et la paire de Mutations subtiles (Inquisition Joueur p. 66), refusée en entier pour 1 Destin, sans perte de Corruption (décision du MJ). Jamais pour une Malignité ni un Péril de la Technologie. Le journal et le bloc de choix nomment ce qui a été tiré, avec la page et le livre.
- Tests : `tests/unit/imperium/recette-rv9.test.js` ; tests qui figeaient l’ancienne règle remplacés par celle du livre (`recette-rv3`, `moteurs-inquisition-joueur`, `moteurs-inquisition-mj`). Recette `tests/recette-imperium-v2.browser.mjs` 15/15, parcours `tests/imperium-extension.browser.mjs` 9/9.

## 4.3.0 — Imperium Maledictum, extension (publiée le 01/12/2026)

Extension v2 du module Imperium, menée en lots I9-I32, R1-R5 et Q1-Q8 (plan de Neon, Mistral Large exécutant, vérifications par Claude), puis recettée le 30/11 par scripts dans un vrai navigateur (15 points conformes, `docs/RECETTE_IMPERIUM_V2.md`) et corrigée (lots RV1 à RV8). Règles tirées des livres, page citée dans le code et les tests. Warhammer et Cthulhu ne changent pas de données : rien n’est renommé ni migré.

- **Psychique** (`imperium/psychique.js`, `ui-psychique.js`) : 91 pouvoirs, Seuil Warp, Manifestation et spécialisations par discipline, Pousser, pouvoirs soutenus, abjuration, Périls du Warp, purge, Rouleau consacré.
- **Corruption** (`corruption.js`, `ui-corruption.js`) : exposition, test de seuil, Mutations et Malignités, « Forger son âme » (choix après le tirage, 1 Destin brûlé), Rite binaire, Possession (option).
- **Véhicules, montures, familiers** (`vehicules.js`, `ui-vehicules-montures.js`) : attaque d’un véhicule, critiques de véhicule et de marcheur, éjection, actions du Macharian ; monter et démonter (pion monté sur la carte, refus si la monture n’est pas adjacente) ; familiers et Tech-thralls. Les véhicules n’ont pas de pion sur la carte.
- **Rencontre** : boucliers, champs de force et de conversion (Surcharge, flash), tir en mêlée, résistance aux États, État Aveuglé, renforts à leur rang d’Initiative avec Zone d’arrivée.
- **Préparer** : augmétiques du catalogue au formulaire (dont l’attache de données, connexion à la Noosphère), armes et protections des six livres.
- **Campagne** (`campagne.js`, `ui-campagne.js`, `seance.js`) : Patron (Philosophie, Ordo, Avantages et Handicaps), Influence, Contacts et Érosion, Activités du livre de base et des suppléments, Subtilité, Réquisition, Débriefing, tables d’événements, crise de foi (le MJ choisit la nouvelle Philosophie et les remplaçants).
- **Bibliothèque** (`ui-bibliotheque.js`) : 112 profils des six livres, « Ajouter à la rencontre ».
- **Termes** : en français (noms de profils traduits, noms propres gardés), anglais du livre en infobulle.
- **Warhammer → carte** : `fx.attack` émis à l’application d’une attaque (issue `hit`, `critical`, `dodged`, `parried` ou `miss`, dégâts), visée du point d’impact en deux temps (contrat §10.1). Un double réussi qui perd l’opposition compte comme `critical`. Ni les attaques magiques, ni Imperium, ni Cthulhu n’émettent encore `fx.attack`.
- Tests : `tests/unit/imperium/*`, parcours `tests/imperium-extension.browser.mjs`, recette `tests/recette-imperium-v2.browser.mjs` (document `docs/RECETTE_IMPERIUM_V2.md`), `tests/unit/{chapeau,combat}/liaison-carte-attaque.test.mjs`.
- Reste ouvert : spécialisation des cinq pouvoirs mineurs (IPG p. 68-69) ; « Forger son âme » face aux Marques du Chaos et aux Mutations subtiles.

## 4.2.0 — Imperium Maledictum (publiée le 26/11/2026)

Module Imperium Maledictum du chantier multi-jeux, mené en lots I1-I8 (Neon architecte et vérificateur, Mistral Large exécutant, Claude passerelle). Règles tirées du livre de base, page citée dans le code et les tests. Recette du MJ le 26/11. Warhammer et Cthulhu ne changent pas : aucune donnée renommée ni migrée.

- **Page `imperium/`** ouverte par le menu « Jeu », qui propose maintenant trois jeux (`js/core/jeux.js`).
- **Moteur pur** (`imperium/regles.js`, `rencontre.js`, `tables-critiques.js`) : tests à DR avec Avantage et Désavantage, inversion, maladresses, tests opposés ; Initiative, Supériorité et Désespéré (Résolution), mêlée, tir (Rafale, Tir rapide, Couvert), Esquive, dégâts, armure par localisation, blessures et critiques, mort subite des Troupes, États, Destin, Premiers soins.
- **Données de départ** : dix profils d’adversaires et vingt-trois armes du livre de base, page citée.
- **Préparer** : profils de PJ et d’adversaires, armes, armure globale ou par localisation, réserve, Zones de la rencontre.
- **Jouer** : chaque dé a sa case vide ; le MJ la remplit ou clique « Lancer », comme dans Warhammer. Les cases à demander sont prévues en sondant le moteur (`imperium/saisie-des.js`), l’interface ne recode aucune règle. Choix « Garder » ou « Inverser » quand l’Avantage le permet ; annulation et rétablissement, journal filtrable par round.
- **Termes** : en français, terme anglais du livre en infobulle.
- **Sauvegarde séparée** : base `outil-mj-imperium-v1`, clés `imperium.*` ; un fichier Imperium est refusé à l’import de Warhammer et de Cthulhu, et inversement.
- **Carte** : projection par la liaison version 3 en mode Zones (pas de portée en cases), taille des pions selon la Taille, Désespéré affiché par le marqueur « Brisé » (`imperium/projection-carte.js`) ; aucun changement côté carte.
- **Hors ligne** : le service worker met en cache la page Imperium.
- Tests : `tests/unit/imperium/*`, parcours navigateur `tests/imperium-rencontre.browser.mjs`.
- Suite prévue (v2, plan validé par le MJ) : pouvoirs psychiques, Corruption, Patrons, véhicules et montures, suppléments Mechanicus, options p. 314, bestiaire et armurerie complets.

## 4.1.0 — L’Appel de Cthulhu 7e (publiée le 25/11/2026)

Module Cthulhu du chantier multi-jeux (`docs/specs/multi-jeux/`), repris des lots C1-C4 et mené en lots M1-M8 (Neon architecte et vérificateur, Mistral Large exécutant, Claude passerelle). Recette du MJ le 25/11, jets compris. Warhammer ne change pas : aucune donnée renommée ni migrée.

- **Page `cthulhu/`** ouverte par le menu « Jeu », qui apparaît maintenant que deux jeux sont publiés (`js/core/jeux.js`).
- **Préparer** : profils d’investigateurs et d’adversaires, armes, réserve de profils, données de départ.
- **Jouer** : rencontre ordonnée par DEX, mêlée avec riposte ou esquive, tests opposés, tir (portées, recharge, dégainer), dégâts, empalement, blessures graves et jet de CON, mourants et Premiers soins, jets de SAN, folie temporaire (jet d’INT), Chance, test hors combat, test redoublé ; annulation et rétablissement, journal. Règles tranchées d’après le Manuel du Gardien.
- **Jets** : chaque dé a sa case vide ; le MJ la remplit ou clique « Lancer » à côté, comme dans Warhammer (`cthulhu/saisie-des.js`, retour de recette). Une case vide est refusée, jamais tirée en silence.
- **Sauvegarde séparée** : base `outil-mj-cthulhu-v1`, clés `cthulhu.*` ; un fichier de sauvegarde Cthulhu est refusé à l’import de Warhammer (`js/core/store.js`).
- **Carte** : les pions de la rencontre se projettent sur RPG Map Display par la liaison version 3 (`cthulhu/projection-carte.js`) ; aucun changement côté carte.
- **Hors ligne** : le service worker met en cache la page Cthulhu.
- Tests : `tests/unit/cthulhu/*`, parcours navigateur `tests/cthulhu-rencontre.browser.mjs`.

## 4.0.0 — Refonte de l’interface (publiée le 24/11/2026)

Version majeure : l’écran de combat est refait, recetté par le MJ (première recette le 22/11, recette manuelle de la passe G les 23 et 24/11), et la liaison avec la carte passe en **version 3** : l’outil et RPG Map Display se publient ensemble, avec la copie des données communes dans les fiches. Spec, plan et tâches : `docs/specs/refonte-interface/`. Les règles du moteur, les sauvegardes, la synchronisation et les fiches des PJ ne changent pas (aucune migration ; champs facultatifs ajoutés : `suddenDeathDeclined`, `advancedTurn`, `deathResolved` sur le lien d’un familier, `extensions.mapRef` d’un participant recréé).

**L’espace Jouer tient sur l’écran.** À 1440 × 800 la page ne défile plus : frise d’initiative en haut, celui qui agit à gauche, les mêlées puis la résolution au centre, « À décider » puis la cible à droite, la barre d’actions et les onglets Règles · Profils · Journal en bas. La police est celle du système (plus de police gothique), thèmes clair et sombre conservés.

**Ce que le MJ fait autrement.**
- **Frise** : un clic sur un portrait fait agir ce combattant (réaction, action gratuite) sans changer le tour ni la cible ; le haut de l’écran dit « agit hors de son tour ».
- **Jouer son tour maintenant** : donne le tour tout de suite à un combattant ; ses effets de début de tour se déclenchent à ce moment et pas une seconde fois à sa place normale ; « Tour suivant » reprend ensuite où on en était ; « Annuler » rétablit tout.
- **Mêlées en cartouches** : un clic sur un cartouche choisit la cible.
- **Charger** : proposé sur la cible choisie pour tout ennemi non engagé, sans limite à quatre ; si l’acteur est engagé ailleurs, la mention « interdit : déjà engagé (p. 163) » reste, avec forçage.
- **À décider** : toutes les décisions attendues du MJ arrivent dans une case toujours visible, avec un compteur en haut et une marque sur la frise ; la mort subite se tranche en un clic (Mort, Inconscient, Plus tard, Pas un figurant) ; aucune décision ne bloque « Tour suivant ».
- **Démarrage** : lancer une rencontre fait entrer tous ses combattants d’un geste ; l’initiative se saisit au centre de l’écran (dés des PJ, Combat instinctif, égalités, camp surpris, monté ou sans monture) et la liste suit les renforts et les retraits.
- **Tir** : une seule ligne « Distance » (Au contact, Bout portant, Courte, Moyenne, Longue, Extrême), préremplie par le plateau et la carte ; l’onglet Circonstances disparaît au profit de puces déduites et d’un panneau « autres… » qui ne propose que ce qui s’applique à l’action.
- **Fiches** compactes (PV, caractéristiques, Élan, Chance, Destin, États, monture) ; le reste est dans le menu ⋯ de la fiche (fiche complète, sorts et prières, retrait avec ou sans monture, sans monture, renommer, camp, modifier).
- **Fenêtres non bloquantes** pendant le combat : Chance, Destin, Temps de campagne, effets V5. Seule la confirmation de « Terminer le combat » reste modale.
- **Magie, prières, corruption** se lancent depuis la résolution ; **séquelles, maladies et convalescence** ont quitté l’écran de combat : elles se règlent dans Campagne, y compris pour un participant absent.
- **Préparer, Campagne, Bibliothèque** ne défilent plus : les longues listes (réserve, rencontres, suivis, profils, règles) défilent dans leur case.

**Passe G (corrections de la première recette).**
- Barre du bas : seul endroit où l’on choisit l’action préparée ; « Autres actions » ouvre le menu sort, prière et Test… ; « Charger » se voit (puce « Charge », bouton enfoncé).
- Tir : droit d’esquive calculé (p. 165) et affiché en puce courte, forçable ; sans ce droit, le tir est un simple Test de Capacité de Tir (p. 164). Ligne Distance lisible (« Courte · 12 m · carte »), mise à jour quand un pion bouge sur la carte.
- Qualité d’arme **Taille (arme)** (Hack, p. 304) : ligne visible sous la Cible, pièce touchée déduite (la plus forte précochée), elle perd 1 PA durablement ; « Appliquer » n’est plus bloqué. Qualités des profils du bestiaire reconnues sous leur nom anglais. **Petit** et la Taille des créatures lisent les Tailles connues ; coiffe de maille seule : « 2* » (p. 306).
- Surprise : jets de **Vigilance** après l’initiative pour les seuls surpris qui ont le talent ; message d’erreur d’enregistrement correct.
- Quitter une mêlée par un déplacement : décision « Se désengager / Fuir / Sans règle » (p. 163).
- Vision nocturne des PJ envoyée à la carte (10 ; Vision dans le noir : 20).
- Magie : panneau réduit au nécessaire, le reste dans « Options ». Miracles : faits de cible précochés, une ligne par cible, « Allié du prêtre ».
- Sorts de zone : point d’impact choisi d’un clic sur une case de l’écran MJ de la carte (liaison version 3 : `mj.impactQuery`, `mj.impactCancel`, `map.impact`), ou liste à cocher sans carte.

**Corrections de la recette manuelle (24/11).**
- Mort d’un familier : se résout une seule fois (une seconde saisie est refusée, ↶ la rend possible), la décision quitte « À décider », son bouton ouvre la saisie dans la fiche complète.
- Test final de fracture (et Test après la rencontre) d’un absent d’une scène suspendue : sa Résistance est lue dans la scène, sans rien y écrire ; les soins d’un absent restent refusés.
- Combat à vingt : la ligne des cibles ne défile plus ; au-delà de huit cibles, la cible choisie et les engagés restent en puces, les autres sont dans « Autres cibles (N) ».
- « Recommencer » une rencontre garde les pions des PNJ à leur case sur la carte : chaque participant recréé reprend la référence de carte de celui qu’il remplace.
- Carte (publiée avec cette version) : elle se souvient de la case d’un pion retiré et l’y repose s’il revient (fin de combat annulée, contrat §7) ; un pion posé pendant son Tour démarre sur sa case de pose sur les deux vues, et l’annulation du mouvement les garde d’accord.

**Style.** Retour au style de la maquette, thème sombre par défaut.

**Recette.** Relevé des fonctions : `docs/specs/refonte-interface/recette-fonctions.md` ; captures avant/après : `docs/specs/refonte-interface/captures/` ; fiche pour la recette à la table : `docs/specs/refonte-interface/fiche-de-table.md`. Parcours de mesure verts : `refonte-ecran`, `refonte-preparer`, `refonte-campagne`, `refonte-bibliotheque`.

## 3.56.0 — Retours d’un gros combat (publiée le 21/11/2026)

Lots corrigés après un vrai combat, avant la refonte de l’interface.

- **Retirer un participant.** Un participant (PJ, PNJ, créature, monture) se retire en cours de rencontre, avec confirmation dans l’interface. Le retrait suit en cascade : ordre et tour (le tour passe au suivant), engagements, empoignades et leur Enchevêtré, familiers, monture et cavalier liés, suivis de fin de combat, lignes de dés. Son pion disparaît de la carte par la liaison.
- **PJ « sans monture ».** Un PJ dont la fiche déclare une monture peut être indiqué sans monture pour la rencontre, à l’ajout ou en cours de combat : la monture n’entre plus au combat ni sur la carte. La fiche ne change pas.
- **Élan visible.** L’Élan de chaque participant s’affiche sur la piste.
- **Miracle refusé faute de Péché.** Une fiche sans champ `peche` (la fiche affiche alors « Péché 0 ») bloquait les miracles : « Le score de Péché doit être enregistré dans la fiche » (cas d’Elysia, Attaque Rapide). Un Péché ou une Corruption absents valent maintenant 0 dans tout le chemin prière/miracle ; une valeur invalide reste refusée.
- **Pion actif sur la carte.** L’outil envoie le participant actif à Map Display (`mj.turn`, contrat §10), qui le cerne d’or sur l’écran MJ.

Suites : 6 901 + 280, zéro échec.

### Poursuite retirée du module Warhammer

Décision du MJ après un gros combat : le module de poursuite V5 (3.50.0) est abandonné. Plus d’entrée dans l’interface (carte « Poursuite » de Jouer, modale « Poursuite de scène », bouton de lancement dans le panneau du Brisé), ni de commandes du Store (`getPursuit`, `startPursuit`, etc.). Retirés : `js/core/v5-pursuit.js`, `js/core/store/api-pursuit.js`, `js/data/v5-pursuit-obstacles.js`, `js/ui/v5-pursuit-panel.js`, `js/ui/v5-pursuit-dialog.js`, leurs tests et les deux parcours navigateur.

- **Gardé.** La fuite d’un Brisé engagé (attaque gratuite des adversaires, 3.48.1) et ses règles Flee/Sprint, sans le cas particulier du fuyard d’une poursuite ; les talents qui mentionnent la poursuite (Cavalier, Claquer le fouet, Impitoyable, Nageur endurant : contexte `pursuit`, mesures de Mouvement), qui restent des réglages manuels du MJ ; les notes de créatures (Territorial, Dressage).
- **Sauvegardes.** Un état `extensions.v5.pursuit`, `scenePursuitReceipts` ou une poursuite rangée avec une scène en pause reste dans les données, jamais lu ni réécrit ; l’historique ↶/↷ d’une ancienne commande de poursuite se rejoue sans erreur.
- **Spécification.** `docs/specs/poursuite-v5/` est conservée comme archive (abandonnée).

## 3.55.1 — Renommer un PNJ en rencontre (publiée le 20/11/2026)

**Un PNJ ou une créature se renomme pour la rencontre.** Demande du MJ : changer le libellé d’un pion sur la carte sans toucher au bestiaire. La fiche du participant porte un bouton ✎ à côté du nom ; Entrée enregistre, Échap annule, un nom vide est refusé. Seul le participant change : la liaison renvoie son `label` à Map Display (champ géré par l’outil), l’image du pion, tirée du profil, reste la même, et le profil n’est pas modifié. Les PJ n’ont pas le bouton : leur nom vient de leur fiche. Une modification du profil propagée aux participants rétablit son nom, comme avant.

Suites : 6 970 + 279, zéro échec. `tests/browser-workspace.mjs` vert ; vérifié dans l’outil local sur un PNJ de test (participant et libellé renommés, profil inchangé).

## 3.55.0 — Sorts et prières des PNJ (publiée le 20/11/2026)

**Une liste de sorts et de prières pour les PNJ.** Demande du MJ : le combat proposait tout le catalogue (400 sorts, plus de 200 prières), peu pratique en jeu. Le formulaire du profil porte un bloc « Sorts et prières », et la fiche du participant le même volet pour la seule rencontre. On ne peut y saisir que des noms des catalogues (sorts V5, prières divines) : un nom inconnu est refusé, le combat ne saurait pas le lancer. La liste du profil passe aux participants qui en sont tirés. Pour un PJ, les deux blocs sont masqués : sa liste vient de sa fiche (`js/core/magic-lists.js`, `js/ui/magic-list-picker.js`).

**En combat, la liste est seule proposée.** Sorts : ceux de la liste ; la case « Tous les sorts » rouvre le catalogue. Prières : celles de la liste et toutes les Bénédictions des cultes du personnage (Béni les donne en entier) ; « Toutes les prières » rouvre le reste. Sans liste, rien ne change. Un miracle exige toujours son talent d’accès, PNJ compris. Les PJ, dont les sorts et prières venaient déjà de la fiche, profitent du même filtrage.

Suites : 6 970 + 279, zéro échec. Navigateur verts : `browser-workspace`, `divin-v5-browser`, `divin-v5-p5-ui-browser`, `browser-magic-v5-smoke`, `lot3-v5-magic-2b-ui-browser`, `q6-t10-magie-browser` (les trois derniers cochent « Tous les sorts » avant de choisir un sort hors liste) ; vérifié dans l’outil local sur un PNJ et un profil de test.

## 3.54.0 — Cavalerie de choc, armure ôtée (publiée le 20/11/2026)

**Cavalerie de choc proposée aux montures.** Dressage ajouté par Up in Arms (p. 107), il n’apparaît dans aucun profil plus ancien : le Cheval, le Destrier noir, le Sang-froid ou le Griffon ne le proposaient donc pas. Le panneau des Traits optionnels offre désormais la case à toute monture qui peut être Dressée (Monture) et (Guerre), imprimé ou facultatif. Elle reste grisée, « exige Dressé (Guerre) », tant que Guerre n’est ni imprimée ni cochée, comme le demande la règle. Un profil qui la liste déjà (Lion blanc) ou l’a d’office (Demigryphe dressé) n’a pas de seconde case.

**Pièces d’armure décochables pour la rencontre.** Demande du MJ : simuler un combat où les PJ n’ont pas toute leur armure. La fiche du participant porte un bloc « Armure portée », une case par pièce (zones et PA). Une pièce décochée cesse de compter partout : PA par zone et piste, feu, sorts de métal, pénalité de canalisation, pièces proposées pour Discrétion/Perception. Les objets ne changent pas : la liste des pièces ôtées vit sur le participant (`extensions.v5.removedArmour`, absente = tout porté, module `js/core/armour-worn.js`), donc ni la fiche ni sa réécriture ne sont touchées, et une mise à jour depuis les fiches la conserve. Les boucliers n’y figurent pas : leur emploi se choisit déjà à chaque action.

Suites : 6 960 + 279, zéro échec. `tests/browser-workspace.mjs` vert ; vérifié dans l’outil local (C3 → C1 → C3 sur un PJ de test).

## 3.53.4 — Sortie des scènes orphelines, 26 pions de plus (publiée le 19/11/2026)

**Une scène dont la rencontre a disparu a enfin une sortie.** Signalé par le MJ : une scène « test » restait « En cours », bloquait tout lancement, et sa rencontre n’était plus dans Préparer — donc rien ne pouvait la fermer. Vérifié sur sa sauvegarde : une scène active pointant vers une rencontre dont l’identifiant n’apparaissait qu’à cet endroit dans tout le fichier. L’impasse était structurelle : le statut « En cours » se déduit de la scène, mais « Suspendre » et « Supprimer » vivent sur la carte de la rencontre, et « Terminer le combat » vide les combattants sans fermer la scène. Préparer affiche désormais une carte par scène orpheline, active ou suspendue, portant « Clore la scène » et rien d’autre — « Reprendre » ou « Relancer » demanderaient la rencontre, qui est justement ce qui manque. ⛔ Aucun nettoyage automatique au chargement : une scène active est un combat en cours, elle ne s’écarte que sur un geste du MJ, et la commande refuse toute scène encore rattachée à une rencontre. Six mécanismes mutés, six rouges ; un septième essai a révélé une remise à zéro du combat déjà faite par le miroir scène→combat, donc retirée.

**26 PNJ du lot 28 dans la table des images** (`tools/token-images.csv`) : ils existaient dans le dépôt de Map Display sans être déclarés nulle part, donc ni offerts par le sélecteur de l’outil, ni publiés par le site. Aucun ne correspond à un profil du bestiaire — les 64 profils de L28 avaient déjà leur image. Le pion de Glugnur est remplacé par la même occasion : le nom du cache de `sw.js` suivant la version, cette publication chasse l’ancienne image des navigateurs.

**La table des images déclare son type.** Avec 26 entrées de plus, le typecheck de Map Display rendait « TS2590 : union type too complex to represent » sur sa copie : chaque entrée portait son propre `Object.freeze`, soit un millier de types `Readonly<…>` distincts à réunir, au-delà de ce que l’inférence sait représenter. Le générateur écrit désormais le type une fois (`@typedef TokenImage`) et gèle les entrées en boucle ; le gel obtenu est identique, vérifié à l’exécution.

Suites : 6 951 + 279, zéro échec, golden master régénéré et son écart relu. `tests/browser-workspace.mjs` et `tests/f2-c-workspace.browser.mjs` verts.

## 3.53.3 — Chapeau multi-jeux : registre des jeux (publiée le 18/11/2026)

Lot L2 du chantier multi-jeux (`docs/specs/multi-jeux/`).

- **Registre des jeux** (`js/core/jeux.js`) : chaque jeu y déclare sa page, sa base de sauvegarde et son préfixe de clés. Warhammer garde exactement ses noms actuels (`wfrp-persistence-v2`, clés `wfrp.*`) : aucune donnée n’est renommée ni migrée. L’Appel de Cthulhu y figure, non publié.
- **Menu « Jeu »** (`js/ui/selecteur-jeu.js`) : masqué tant qu’un seul jeu est publié, donc invisible pour l’instant.
- **Application installée** renommée « Outil MJ » (même identifiant, même adresse de départ).
- **Garde-fous** : un test fige les noms de stockage, de synchronisation et d’écriture vers les fiches de Warhammer ; un autre vérifie qu’une sauvegarde de la 3.53.1 est relue à l’identique ; un troisième garde la liste des modules communs (leurs imports ne sortent jamais de la liste).

## 3.53.2 — Liaison carte neutre, premier lot de l’outil multi-jeux (publiée le 18/11/2026)

Chantier « outil multi-jeux » (décision du MJ du 18/11/2026) : un chapeau d’infrastructure commune et un module par jeu (Warhammer, puis L’Appel de Cthulhu 7e, plus tard Imperium Maledictum et L’Ombre du Seigneur Démon). Exploration préalable : maquette Cthulhu et rapport sous le tag local `archive/maquette-cthulhu-18-11`. Cadrage : `docs/specs/multi-jeux/` (spec, plan, tâches ; questions Q1 à Q9 validées avec leur réponse par défaut).

- **Lot L1, sans changement visible** : le protocole de la liaison Map Display sort dans `js/core/map-link-protocol.js`, qui ne charge aucune règle de Warhammer ; la traduction participant → pion devient une projection fournie par le jeu (`warhammerMapProjection` dans `map-link-state.js`). `createMapLink` garde ses exports et sa signature.
- **Non-régression** : un test d’or (`tests/unit/chapeau/liaison-carte-messages-golden.test.mjs`) fige la suite exacte des messages envoyés à la carte ; il passe sur le code de la 3.53.1 comme sur celui-ci. Un second test vérifie que le protocole accepte une grille, des Zones et un jeu sans PV, et n’envoie jamais un marqueur inconnu de la carte.
- **Recette** sur la carte réelle par le MJ : conforme. La carte ne change pas.

## 3.53.1 — Correctifs de la recette Gemini (publiée le 18/11/2026)

Recette en conditions réelles des versions 3.46.0 à 3.53.0 exécutée par Gemini (plan : `docs/RECETTE_GEMINI_3_46_A_3_53.md`) : 54 scénarios réussis, 5 laissés au MJ ; anomalies triées (défauts réels corrigés, écarts du plan écartés).

- **Plus aucune boîte native** (décision du MJ du 06/11 : le navigateur de l’app les refuse sans les afficher). Charger un fichier, recommencer le combat, vider la Réserve : action directe puis toast « Annuler » ; effacer tout l’historique (non annulable) et appliquer les PV aux profils : confirmation dans la page ; erreur de connexion Google : toast. Un test (`tests/unit/outillage/pas-de-boite-native.test.js`) empêche leur retour.
- **Bestial** : la défense est présélectionnée sur l’Esquive quand la créature l’a.
- **Vindicte vengeresse** : le panneau de résultat affiche « Relance gratuite : Vindicte vengeresse ».
- **Import** : un registre de convalescence invalide fait refuser l’import dès l’aperçu, avec un message clair.
- **Carte** (publiée avant l’outil, `main` `5fff780`) : mention « géré par l’outil MJ » sur la fiche d’un pion lié ; un pion lié en réserve accepte un état sans palier de Bond ; avertissement de lecture du canvas du brouillard supprimé.
## 3.53.0 — Miracles narratifs, mots-clés des fiches (publiée le 18/11/2026)

Cadrage et décisions du MJ des 16, 17 et 18/11/2026 : `docs/specs/miracles-narratifs/spec.md` (Q1 à Q17, §8, « Choix validés en fin de chantier »), inventaire des 88 clauses des miracles assistés (`inventaire-assistes.md`), tri combat / hors combat (`tri-combat.md`), plan et tâches (lots L0 à L11) dans le même dossier.

**Règle du MJ : l’outil sert au combat.** Un miracle qui ne sert pas en combat reste un rappel, sans calcul (Talk Your Way Out, The Gamemaster, Fair Winds, Lord of the Hunt, Crisis of Confidence, Grâce de Ranald, A Deal’s a Deal, Waterlungs, Free Your Mind…).

- **Miracles calculés.**
  - **Bonus et immunités** : Muscles givrés (Immunité au froid), Cœur du loup (Terreur ignorée), Dent et griffe (mains nues sans Inoffensive), Fureur du soleil vertueux (Dégâts +2, réduits par BE et PA), Rage de Rhya (Force +2 DR).
  - **Test imposé à la cible** (bouton dans le panneau divin, jet saisi par le MJ) : Embobiner, Baume pour un esprit blessé (suspend Peur et Frénésie), Engourdissement (« Actions défensives seulement »), Effrayer l’Ennemi, Mer déchaînée, Vent sauvage (−10 lu −1 DR), Fureur d’Ulric, Épée de justice (Inconscient verrouillé BSoc Rounds).
  - **Zones** (présence désignée par le MJ) : Seuil du Portail, Paix de Taal, Froid de la gelée blanche (perte d’Élan au début du Round, sauf le prêtre), Apaisez les vents (Incantation et Focalisation échouent, sorts suspendus, rétablis à la sortie ou à la fin de la prière).
  - **Compteurs** : Revirement de fortune, Forcer la main du hasard, Haine de Vaincre les impies (+2 après avoir tué un ennemi visé ; le prêtre compte parmi les alliés).
  - **Temps suspendu** : Lumière de stase (États, pertes et expirations figés pour la cible).
  - **Transferts de Dégâts** : Martyr (le prêtre reçoit les Dégâts, réduits de son BE et de son BSoc, sans PA), Retour à l’envoyeur (Blessures rendues d’office à la prochaine attaque du plus faible).
  - **Moteurs de combat** : Vindicte vengeresse (relance gratuite d’un Test de Mêlée raté ou d’une opposition perdue), Épée de justice (armure et bouclier ignorés), Morsure de l’hiver (retire Hémorragique au coup), Jugement du Roi de la neige (le prêtre qui subit l’effet est aussi Sonné). En bon ordre dispense du Test de Désengagement.
- **Rappel enrichi.** 30 prières utiles en combat mais sans calcul affichent un libellé court, la portée, les cibles et l’échéance ; une durée que le livre n’atteste pas est signalée (« Attention : durée non attestée par le livre »).
- **21 clauses requalifiées** : ce que l’outil appliquait déjà (pureté de Solkan, zones, cibles, durées) ne s’affiche plus en rappel.
- **Mots-clés des fiches.** Les types de mots-clés sont une donnée unique de l’outil (`js/data/fiche-keyword-types.js`), recopiée dans les fiches par `node tools/build-fiche-keywords.mjs` (`--check` pour contrôler). L’aperçu de synchronisation signale un type ou une cible de mot-clé inconnus (« fiche plus récente ? »).
- **Vérification.** Contre-vérification indépendante : aucun bloquant ; corrigés : un PNJ de camp « allié » proposé comme ennemi, textes de clauses, messages. Suite unitaire complète verte (7175 tests).
## 3.52.0 — Calculs des Traits de créature (publiée le 17/11/2026)

Cadrage et décisions du MJ du 17/11/2026 : `docs/specs/traits-calculs/spec.md` (D1 à D20), tri dans `tri.md`, plan et tâches (huit lots) dans le même dossier. Branche locale `traits-calculs`.

**Publier la carte avant l’outil.** Le palier Bond envoie à la carte un nouveau champ facultatif, `bondCells` (le double de la Course, en cases). La carte doit l’accepter avant que l’outil ne l’envoie ; une carte qui ne le connaît pas ne l’affiche simplement pas.

- **Traits désormais calculés, sans que le MJ ouvre quoi que ce soit.** À chaque blessure, au début et à la fin d’un Round, ou quand le porteur gagne un Avantage, l’outil ouvre de lui-même la demande qui convient (Test à passer ou d10 à tirer). Chaque demande a **un bouton qui tire le dé**, en plus de la saisie d’un résultat ; un seul ↶ annule le tout.
  - **À la blessure** : Sang corrosif (un seul d10 par blessure, réduit par le Bonus d’Endurance et par les PA de la zone, que l’outil tire lui-même ; minimum 1), Infecté (Test d’Endurance de la victime), Parasité (−1 DR pour toucher le porteur en mêlée), Champion (il blesse aussi quand il gagne l’opposition en défense), Bouclier du Trait (lié à l’option Bouclier de l’équipement ; contre un vrai bouclier, la plus forte valeur compte).
  - **En début de Round** : Stupide (Test d’Intelligence Facile, sauf s’il est guidé par un allié qui ne l’est pas). Bestial : défense par l’Esquive seulement, fuite sous la moitié des Blessures. Rage : suit le gain d’Élan.
  - **En fin de Round** : Instable (2 Blessures s’il est engagé avec un adversaire qui a l’Élan alors que lui n’en a pas ; sa mort passe par la décision de mort habituelle, jamais de suppression automatique).
- **Marqueur « tour perdu ».** Quand un Trait fait perdre au porteur son Mouvement et son Action (Stupide, Affamé), un marqueur apparaît sur sa carte de combat pour son prochain Tour, avec un avertissement, et se lève à la fin de ce Tour.
- **Increvable en Test étendu.** À la mort avec le corps intact (case à cocher), un Test de Résistance +0 au début de chaque Round ; les DR s’additionnent, un échec n’en retire jamais, et la créature revient à 1 Blessure dès 6 DR, au plus en BE Rounds. Le total s’affiche ; les États du mort ne comptent pas.
- **Inflammable en défense.** Contre une attaque qui inflige Enflammé (Inflige, arme enchantée, attaque naturelle), le porteur prend −2 DR sur sa défense (Esquive ou Corps à corps opposé) ; sans défense possible, pas de Test. Jamais au retrait d’Enflammé par Athlétisme.
- **Bloc « Rencontre » et boutons.** Effrayé et Animosité se déclenchent par des boutons dans un même bloc (l’outil ne connaît pas la rencontre) ; Vampirique et Se cabrer (remplace le déplacement, Piétinement) aussi. Les demandes Oui/Non (Stupide guidé) s’affichent en clair, et une réponse garde le choix de résultat déjà fait.
- **Petits calculs.** Insensible à la douleur ignore les pénalités des critiques mais pas les amputations ni les États qu’ils posent ; Béni et Miracles donnent Prière à Sociabilité +10 ; Dressé (Guerre) et Dressé (Magie) ignorent Craintif pour leur cause (l’outil demande la cause de la chute) ; **Bond** : pastille sur la fiche (portée doublée) et portée envoyée à la carte, sans toucher la Course ni la poursuite.
- **Reste en rappel.** Tri, section 3 : Traits rares à règle propre (Capricieux, Salive anticoagulante, Scission…), Traits de terrain (Limicole, Grimpant, Fouissage…), Traits narratifs ou tirés par le MJ, Traits sans règle d’exposition (Aura glaciale, Sillage de feu, Rampant…), Têtu, Dressé (Choc). **Disruption** et **Creature Weapons** passent officiellement en rappel (ils étaient déclarés « couverts » sans calcul). **Insensible à la douleur hors combat** reste au MJ.
- Moteur : `js/core/trait-effects.js`, `js/core/store/api-trait-buttons.js`.
- Preuves : tests `tests/unit/creatures/traits-calculs-*.test.js` ; parcours navigateur de bout en bout (Sang corrosif, Instable, Stupide, Increvable, Bond, ↶/↷, rechargement) ; relectures de lots corrigées. Suite unitaire complète à lancer avant la publication. Côté carte, le lot L7 (`bondCells`, dépôt `rpg-map-display`) n’a pas été revérifié lors de la préparation de cette version.

## 3.51.0 — Traits optionnels des créatures et des montures (publiée le 17/11/2026)

Cadrage et décisions du MJ du 17/11/2026 : `docs/specs/traits-optionnels/spec.md` (D1 à D26, CA1 à CA25), valeurs relues dans `valeurs-traits.md`, inventaire des 125 Traits dans `inventaire.md`.

- **Panneau « Traits optionnels »** sur tout profil de Réserve sauf les PJ (`js/ui/optional-traits-panel.js`) : une case par Trait, dressage, attaque et pièce d’armure optionnels de la fiche ; « Ajouter un Trait » prend n’importe quel Trait du catalogue (recherche en français ou en anglais, paramètre exigé pour Peur, Taille, Dressé, Haine…). Le choix vaut pour les participants ajoutés ensuite ; ceux déjà en rencontre ne changent pas. ↶/↷, sauvegarde, export et import JSON (clé `traitsOptionnels`), synchronisation.
- **Effets.** Un Trait coché agit comme le même Trait de base. Big, Brute, Clever, Cunning, Fast, Tough, Hardy et Dressé (Guerre) modifient le profil (valeurs de L11 et du Livre de base FR) ; Elite et Leader appliquent les modèles V5 Elite et Lieutenant (caractéristiques, compétences, Talents). Compétences, attaques et dégâts de mêlée suivent les caractéristiques. Blessures et Taille : différence de formule ajoutée aux Blessures imprimées. Le panneau montre « imprimé → modifié ».
- **Règles de choix.** Un Trait déjà imprimé en base est grisé « déjà compté » et réputé compté dans le profil imprimé ; une seule Taille ; Leader refusé sur une créature Bestial.
- **Rappels.** Tout Trait coché ou ajouté s’affiche au moins en rappel, sauf six que l’outil applique déjà lui-même (Taille, Régénération, Terreur, Caméléon, Furtif, Amphibie).
- **Montures.** Un profil de Réserve coché « Dressé (Monture) » est proposé comme monture d’un PJ, copié avec ses coches ; « Mettre à jour les PJ » garde les coches si l’espèce ne change pas et dit leur perte sinon.
- **Données.** Stubborn (« Têtu ») au catalogue et sur l’âne et la mule ; Dressé (Magie) du Demigryph ; dressages du Cheval de trait lourd. Catalogue généré `js/data/creature-trait-catalogue.js`, table `js/data/optional-trait-modifiers.js`.
- Moteur : `js/core/optional-traits.js`, `js/core/store/api-optional-traits.js`.
- Restes connus : noms des pièces d’armure optionnelles en anglais (pas de nom français dans les données) ; protection de l’armure cochée prouvée par test unitaire, pas par le parcours ; « Résistance à l’alcool » ne suit pas les modèles Elite et Lieutenant ; synchronisation prouvée sur une relecture simulée, pas contre un vrai compte ; `tools/build-bestiary-profiles.mjs --check` se lance sous Bash (sous PowerShell, l’extraction PDF altère un nom accentué).
- Preuves : suite unitaire à la fusion (6628 + 221) ; tests `tests/unit/**/traits-optionnels-*.test.*` ; parcours `tests/traits-optionnels-browser.mjs` ; socle navigateur ; contre-vérification indépendante, huit constats dont six corrigés (un bloquant : l’armure cochée ne protégeait pas en combat), sans seconde relecture indépendante.

## 3.50.0 — Poursuite selon le Livre de base V5, image du pion des PJ (publiée le 17/11/2026)

Cadrages et décisions du MJ des 16 et 17/11/2026 : `docs/specs/poursuite-v5/spec.md` (D1 à D24, CA1 à CA25) et `docs/specs/images-pions/spec.md` (CA16). Publiée avec la carte (test et contrat de liaison revus, aucun code changé).

- **Poursuite (Livre de base V5 p. 158-159).** L’ancien calcul à distance de 1 à 10 est retiré. Le plus rapide des poursuivants s’oppose au plus lent des fuyards ; la poursuite finit à 6 DR d’écart, ou tout de suite quand un camp a le double du Mouvement de l’autre. L’outil déduit deux facteurs favorables, le MJ coche le terrain et corrige les cases et les Mouvements. Égalité au poursuivant.
- **Obstacles.** Table d10 figée dans `js/data/v5-pursuit-obstacles.js` ; seul le camp des PJ les franchit (sans PJ, le MJ désigne le camp). Issue complète ou partielle : journal, et « Retirer de la rencontre » pour un fuyard échappé.
- **En combat.** Carte « Poursuite » dans Jouer (`js/ui/v5-pursuit-panel.js`), un Test par participant et par Tour, qui remplace le Sprint. Tant qu’un Brisé est le fuyard d’une poursuite en cours, il n’a plus à fuir ni à sprinter pour finir son Tour.
- **Hors combat.** Modale « Poursuite de scène » (`js/ui/v5-pursuit-dialog.js`) entre participants de la rencontre en cours ; ↶ annule une validation. La poursuite suit sa scène mise en pause ; une rencontre terminée ou recommencée l’abandonne, avec une ligne au journal.
- **Attaque gratuite à la fuite.** Réservée aux adversaires engagés avec le Brisé, une par adversaire et par Tour, Élan dépensé par adversaire.
- **Cas limites.** Mouvement inconnu ou nul : la règle du double et la paire automatique attendent la saisie du MJ. Compétence de base absente : repli sur sa Caractéristique ; avancée absente : refusée. Grandes enjambées : l’outil demande si le terrain convient. Un participant retiré sort du compte de son camp.
- **Image du pion des PJ.** Un PJ envoie à la carte l’image choisie dans l’outil ; sans image choisie, la carte garde la sienne. Le sélecteur d’image de la Réserve s’affiche pour les PJ. À savoir : un PJ qui portait déjà une image dans l’outil l’envoie désormais, et retirer l’image dans l’outil ne restaure pas l’ancienne image de la carte.
- Moteur : `js/core/v5-pursuit.js`, `js/core/store/api-pursuit.js`. `docs/AUDIT_REGLES.json` : F-L06-0293 passée à « assiste ».
- Restes connus : table d10 validée par le MJ le 17/11, sans correction ; `docs/AUDIT_REGLES.md` non régénéré ; synchronisation en ligne d’une poursuite en cours non éprouvée ; Vol dans le Mouvement de poursuite sans test ; les engagés cochés dans le panneau du Brisé ne sont gardés qu’en mémoire ; un reçu des vingt dernières validations hors combat est conservé (écart léger à D8) ; boutons de fin hors combat perdus après un rechargement.
- Preuves : suite unitaire à la fusion ; tests de la poursuite (`tests/unit/combat/poursuite-v5-*.test.js`, `brise-attaque-gratuite.test.js`, `tests/unit/moteur/poursuite-v5-tests.test.js`, `tests/unit/ui/poursuite-v5-*.test.js`, `tests/unit/donnees/poursuite-obstacles.test.mjs`) ; parcours `tests/poursuite-v5-browser.mjs` et `tests/poursuite-hors-combat-browser.mjs` ; contre-vérification indépendante, onze constats corrigés (les corrections n’ont pas eu de seconde relecture indépendante).

## 3.49.0 — Monture d’un PJ déclarée sur sa fiche en ligne (publiée le 16/11/2026)

Cadrage et décisions du MJ du 16/11/2026 : `docs/specs/monture-depuis-fiche/spec.md`. Publiée avec les fiches 2.41.0 (champ « Monture », fonction `executeFicheCommand` redéployée).

- **Sur la fiche.** Le joueur choisit sa monture au bureau parmi les animaux « dressés comme monture » du bestiaire, avec un nom facultatif : `monture: null | { espece, nom }`, où `espece` est l’identifiant du profil dans le bestiaire. Champ absent = l’outil ne touche à rien ; `null` = retrait explicite.
- **Liste partagée.** `js/data/montures-fiches.js`, générée depuis le bestiaire par `node tools/build-fiche-mounts.mjs` (`--check`) et recopiée dans les fiches par `node tools/recopier-donnees-communes.mjs`. 68 montures au 16/11.
- **« Mettre à jour les PJ ».** L’outil lit la monture, crée ou met à jour le profil `monture-<id>` (même construction que la déclaration à la main, `buildMountProfile` dans `js/core/mounts.js`) et l’annonce dans l’aperçu : création, nouvelle déclaration d’un profil existant, renommage, remplacement, retrait, désaccord, clé inconnue.
- **Qui l’emporte.** La fiche quand son champ a changé depuis la dernière lecture ; sinon l’outil garde la sienne et l’aperçu le signale, y compris quand la fiche dit « aucune monture ». Le nom ne suit la fiche que si elle a changé. Même espèce : le profil n’est pas reconstruit (image choisie, PV et retouches gardés), y compris après un retrait.
- La monture ne part pas dans « Envoyer aux fiches ». L’image du pion reste choisie dans la Réserve.
- Restes connus : quelques montures n’ont pas de nom français dans le bestiaire, et la liste contient un individu nommé et un profil de groupe ; si l’espèce change alors que l’ancienne monture est en combat, son pion reste dans la rencontre (comme pour un changement à la main).
- Preuves : suite unitaire à la fusion (voir ci-dessous) ; `tests/unit/combat/montures-fiche.test.js` (16) ; parcours `tests/monture-fiche-browser.mjs` par l’interface réelle, sans réseau ; contre-vérification indépendante des deux dépôts, constats corrigés. Non vérifié : la carte « Monture » du bureau des fiches dans un navigateur.

## 3.48.1 — Petits restes classés le 15/11 : relecture du compte, fuite d’un Brisé engagé, bestiaire verrouillé (publiée le 15/11/2026)

Seize petits restes et sujets en sommeil tranchés par le MJ le 15/11/2026 (classés ou à traiter). Cette version livre les petits lots.

- **Relecture du compte en ligne.** La base temps réel retire à l’écriture les listes vides et les valeurs nulles. Un état relu du compte (second appareil, stockage local vidé) cassait ensuite les soins (« registre de convalescence invalide »), les actions payées et les quotas (« Registre des usages invalide »), les réactions (« Opportunité de réaction invalide », Assaut furieux bloqué) et la fuite d’un Brisé. La forme canonique est restaurée au point de lecture, en copie, sans réécrire les données ; les vraies erreurs restent refusées (`js/core/v5-aftermath.js`, `v5-action-costs.js`, `v5-reactions.js`).
- **Synchronisation en schéma 4** vérifiée sur l’émulateur : écriture et relecture à l’identique, migration 3 → 4 sans perte, refus d’un autre compte, d’un invité et d’un schéma inconnu (`tests/cloud-schema4-emulator.mjs`, ajouté à `npm run test:firebase-emulators`).
- **Fuite d’un Brisé engagé.** Le panneau « Brisé · fuite obligatoire » bloquait avec « Fuite engagée non raccordée ». Il demande maintenant les deux confirmations que le moteur attend (fuite engagée confirmée, attaques gratuites résolues) ; le moteur est inchangé.
- **Bestiaire.** L06, L13, L23 et L24 se régénèrent à l’identique : les corrections de la v3 du Livre de base et la règle yards = mètres, faites à la main dans les fichiers, sont reportées dans le générateur. Verrou : `node tools/build-bestiary-profiles.mjs --check`. Le corpus L06 reste sur le PDF v2, corrections v3 par la table `V3_PATCHES`.
- **Onglet des montures.** L’index dit combien de montures contient chaque livre (`counts.mounts`) ; l’onglet charge 14 livres au lieu de 29, tous si « tout le bestiaire » est coché.
- **Référentiel.** Équipement rafraîchi depuis la feuille du 15/11 : seul l’effet de « Précise » change (+1 DR à tout Test réussi pour attaquer). Magie et talents intacts.
- Classés par le MJ, à ne plus proposer : découpage des gros fichiers (`ARCH-01`, `02`, `11`), barres d’état des pions de la carte, limites de la Comète et de la convalescence, tache de sang du cas théorique, PNJ nommés sans image propre, note de « Pointue » dans la feuille.
- Restes connus, décidés « à traiter » : poursuite selon le Livre de base V5 p. 158-159 (le code actuel à distance de 1 à 10 n’est pas cette règle), avec une vraie attaque gratuite à la fuite et l’Élan dépensé par adversaire ; monture d’un PJ lue depuis sa fiche (livrée en 3.49.0) ; miracles narratifs en simple rappel. Les registres d’usages et de réactions sont prouvés avec une imitation de la base, pas sur l’émulateur.
- Preuves : suite unitaire 6285 + 202 (un garde-fou de registre corrigé ensuite) ; socle navigateur 16/16 ; parcours `tests/brise-engage-fuite-browser.mjs` ; émulateurs verts ; onglet des montures vu dans le navigateur.

## 3.48.0 — Images des pions depuis la bibliothèque de Map Display, bestiaire en dossiers, trois livres ajoutés (publiée le 15/11/2026)

Cadrage, décisions du MJ et tâches : `docs/specs/images-pions/` (`spec.md` CA1 à CA41, `questions-profils.md`). Feu vert du MJ le 15/11 ; carte poussée avant l’outil. Images de `maps/tokens/` versionnées dans la carte le 15/11 (981 images ajoutées, 9 de la racine refaites dont les cinq PJ, environ 196 Mo ; garde-fou vert). Passe finale d’appariement faite le 15/11, puis lot 17 du MJ (12 illustrations) : 999 images dans la table, 876 exactes, 77 approchées, 46 sans profil par décision (dont les images de forme) ; plus aucune illustration à créer.

- **Images des pions.** Une créature du bestiaire arrive sur la carte avec son image automatique (table `js/data/token-images.js`, générée depuis `tools/token-images.csv`), y compris ajoutée au combat sans passer par la réserve ou invoquée. Le MJ peut choisir une image de la bibliothèque sur tout profil de réserve et sur une monture (champ facultatif `tokenLibraryImage`, sans migration) ; elle l’emporte sur l’automatique et s’exclut avec l’image importée. Vignettes dans la réserve ; un PJ n’envoie toujours pas d’image.
- **Formes bestiales.** `formImageUrl` au contrat de liaison : le pion prend l’image de la bête selon le vent (`-bete`, `-vie`) et retrouve la sienne au retour, PJ compris. Prendre ou quitter une forme n’est plus lu comme une blessure par la carte.
- **Carte.** Chemin de bibliothèque accepté dans `imageUrl`, règle du chemin unique dans l’outil, le générateur et la carte ; le site publié embarque les images de la table ; garde-fou `tests/tokenImages.test.mjs` ; un pion délié perd son image de forme.
- **Bibliothèque de bestiaire.** Navigation par dossiers (`js/data/bestiary-folders.js`, classement `tools/token-images-categories.csv`), fil d’Ariane, filtres bornés au dossier ; nom français d’abord, à l’affichage, au tri et à la copie en réserve.
- **Bestiaire.** Ours et Pigeon (L05) ; L28 *Le Pouvoir derrière le Trône* (64 profils, extracteur étendu au français) ; L29 *Tome de la Corruption* (50) et L30 *Le Seigneur liche* (23), V2 convertis par la règle unique `tools/lib/bestiary-v2.mjs` (`docs/specs/images-pions/conversion-v2-v5.md`, tables validées par le MJ) ; Vampires lahmianes (L27) ; L90 « Maison (MJ) », 33 profils de décision du MJ : cinq variantes de troupe et vampires pirates, les sept cultistes de la Main pourpre, vingt profils individuels tirés de profils de groupe, le Roi des Tombes de Khemri.
- **Illustrations à créer.** `node tools/list-missing-token-images.mjs` écrit `docs/specs/images-pions/illustrations-a-creer.md`, par dossiers.
- Outils : `build-token-images`, `list-missing-token-images`, `build-bestiary-folders`, `recopier-donnees-communes` (table et contrat recopiés dans la carte), chacun avec `--check`.
- **Transformation de Kadon** (CA41, 15/11). Le pion prend l’image du monstre (`maps/tokens/monstres/transformation-kadon/`, `form: { monster }` dans la table, une image sans variante de vent) et retrouve la sienne à la fin ; un monstre sans image laisse le pion inchangé. Aucun changement côté carte (`formImageUrl`).
- Restes connus : les individus nommés sans pion propre gardent l’image générique de leur espèce ; une perte de PV enregistrée dans le même rafraîchissement qu’un retour de forme n’envoie pas de sang (aucun parcours réel trouvé) ; L06, L13, L23, L24 ne se régénéraient pas à l’identique (corrigé en 3.48.1).
- Preuves : à la fusion, suite unitaire 6260 + 201 verte ; porte de la carte (`pnpm run verify`) verte : 816 unitaires (2 sautés), 326 parcours navigateur (15 sautés), 4 gestes ; recette locale `tmp/recette-images-pions/RAPPORT.md` (10 scénarios conformes) ; deux contre-vérifications indépendantes, constats clos. Socle navigateur de l’outil non relancé en entier après les dernières corrections de données ; image de Kadon prouvée par tests unitaires, pas rejouée dans le navigateur.

## 3.47.2 — Reliquat de l’audit du 08/11 tranché le 13/11 : accessibilité gardée par un parcours, Campagne, bestiaire, hygiène des tests (13/11/2026)

Rien de visible à la table.

- `COMP-ACCESSIB-10` : parcours `tests/accessibilite-browser.mjs` dans le socle (16 parcours) : débordement à 390 px et en bureau, noms accessibles, focus des fenêtres, sur Préparer, Jouer, Campagne et Bibliothèque ; aucun défaut trouvé, liste d’exceptions vide.
- `CAMP-04` : l’écran Campagne lit l’horloge par `Store.getCampaignSeconds()` ; gardes `typeof` retirées. Les autres appels à `getFullJSON` (`ARCH-07`) restent, décision du MJ.
- `CAMP-12` : statut, résumé et regroupement des personnes de Campagne en fonctions pures testées, `js/ui/campaign-model.js`.
- `COMP-ZONESNON-06` : un seul chargeur de bestiaire, `js/core/bestiary-loader.js`. L’onglet des montures charge encore tous les livres : l’index ne dit pas lesquels contiennent des montures.
- Parcours : `lot2-v5-25-release-browser` et `f2-j-review-browser` retirés (doublons) ; `recette-g-c20-browser` et `lot2-v5-23-control-browser` gardés.
- `TESTS-05` : preuves du test des prières copiées dans `tests/fixtures/divin-sources/`. `TESTS-11` : scripts npm de lots clos retirés. `COMP-ARBITRAG-02` : `browser-startup` échoue en nommant la cause si la révision de référence manque. `COMP-DEPLOIEM-03` : `npm run test:firebase-emulators`.
- Laissés sur décision du MJ : `ARCH-06`, `ARCH-09`, `ARCH-13`. Clos sans objet : `TESTS-03`, `COMP-DEPLOIEM-06`.
- Preuves : suite unitaire 6224 + 159, socle navigateur 16/16.

## 3.47.1 — Doublons du moteur supprimés, Précise = Pointue (13/11/2026)

- `REGLES-02` : un seul choix « DR ou Désavantage » pour les pénalités d’États.
- `REGLES-03` : un seul cumul « meilleur bonus, pire malus » (Caractéristiques, PA, résumé des Tests).
- `REGLES-06` : clés de Caractéristiques tirées d’une seule source, `js/core/carac-keys.js`.
- `REGLES-11` : qualités d’armes comparées par identifiant canonique (`isQuality`, `hasQuality`). Décision du MJ (13/11) : Précise se lit comme Pointue partout (alias du registre, +1 DR sur une réussite, un seul +1 DR si l’arme porte les deux) ; l’ancien +10 V4, jamais appliqué, est retiré.
- `REGLES-12` : copie jamais exécutée du refus de cumul des prières retirée, la table du moteur fait foi.
- Preuves : tests de caractérisation `tests/unit/refactor/doublons-regles-*.test.js`, suite unitaire 6213 + 159, socle navigateur 15/15.

## 3.47.0 — Soins hors rencontre, blocages de sorts par le moteur, données communes aux trois dépôts (13/11/2026)

Soins hors rencontre (`CAMP-10`) : spec, plan et tâches dans `docs/specs/soins-hors-rencontre/`.

- Personnages suivis : un personnage persistant existe entre deux rencontres avec ses PV, ses États et ses Blessures Critiques. Hors rencontre, il est soignable depuis Campagne sous l'identifiant `suivi:<id>` (`js/core/aftermath-subjects.js`).
- Nom stable : chaque suivi enregistre à son ouverture « participant — rencontre » ; « Suivi hors rencontre N » et « Participant absent » disparaissent.
- Fin du combat et retrait d'un participant : PV, États et Blessures Critiques sont reportés ; un PJ lié à une fiche est suivi d'office ; pour un PNJ, une créature ou un PJ sans fiche qui a un suivi ouvert, une fenêtre de l'outil demande « Garder » ou non (sinon ses suivis sont archivés). Un seul ↶ annule tout.
- Campagne : participants de la rencontre, puis personnages suivis hors rencontre avec leurs PV ; mêmes opérations (soin, infection, chirurgie, clôture, séquelles, maladies, pertes, cicatrices) ; soigneur au choix parmi les participants, les personnages suivis et un soigneur extérieur (nom, score, Bonus d'Intelligence, talent Chirurgie saisis).
- Temps : les Tests quotidiens de Résistance d'une blessure non bandée sont demandés pour tout personnage suivi, en rencontre ou non.
- Retour en rencontre : un PJ lié à une fiche retrouve son personnage suivi sans choix ; un PNJ gardé n'entre que s'il est choisi sur la ligne de la rencontre dans Préparer ; un seul exemplaire par personnage.
- Sauvegardes : schéma 4. À la mise à jour, un ancien suivi d'un PJ à fiche est rattaché à son personnage suivi, les autres anciens suivis sans participant sont archivés (une ligne de journal en donne le nombre). « Envoyer aux fiches » : aperçu inchangé.
- Règles Firebase : `firebase.database.rules.json` (schémas 3 et 4) déployé le 13/11/2026, avant la publication.
- `REGLES-10` : Chant vivifiant, la créature dormante perd son prochain Tour (ni Action, ni Mouvement, ni défense active) ; Acceptation du Destin, la Fuite et la fuite d’un Brisé sont refusées, le Désengagement et Se cacher restent permis. Le moteur refuse, le plateau grise en nommant le sort (`js/core/v5-spell-restrictions.js`).
- `ARCH-10` : toute lecture de sauvegarde passe par la chaîne `SCHEMA_MIGRATIONS` ; une sauvegarde d’une version plus récente est refusée sans être réécrite ; mode d’emploi dans le README, section « Version des sauvegardes ».
- `FICHES-05`, `COMP-LIAISONS-06` et `-10`, `REGLES-07` : espèces et constantes de la liaison carte dans une source unique, `js/data/donnees-communes.js`, recopiée dans Map Display et les fiches par `node tools/recopier-donnees-communes.mjs` (`--check` détecte une dérive).
- `ARCH-03` : plus aucun cycle d’imports dans `js/` (14 modules feuilles, ré-exports conservés) ; garde-fou `tests/unit/outillage/cycles-imports.test.js`.
- `ARCH-08` : 32 exports jamais utilisés retirés.
- Preuves : suite unitaire 6191 + 159, socle navigateur 15/15. Non essayé en conditions réelles : la synchronisation du compte en schéma 4.

## 3.46.0 — Montures et Rapace du Bestiaire V2, Forme bestiale élargie, reliquat de l’audit du 08/11 (11/11/2026)

- Bestiaire (règle maison du MJ) : livre `L27`, Bestiaire du Vieux Monde (WJDR V2), avec six montures déclarables (Cheval de guerre, Cheval de selle, Coursier elfique, Destrier, Destrier du Chaos, Poney) et le Rapace, convertis en V5 par `tools/build-bestiary-l27.mjs` (Blessures selon la formule V5, sabots comme le Cheval V5) ; le livre est dans le cache hors ligne.
- Magie (règle maison du MJ) : Forme bestiale accepte l'Ours, le Pigeon et le Serpent du livre de base V4 ; les invocations divines gardent la liste V5 des six bêtes.
- Interface : sur le plateau des mêlées, les cartouches d'une zone se rangent côte à côte sur la largeur ; le panneau de résolution ne déborde plus à 390 px quand un menu de défense a un libellé long (talent Petit).
- Sauvegarde (`COMP-ZONESNON-07`) : le fichier exporté n'embarque plus l'historique d'annulation ; la partie en cours garde le sien, et l'import repart comme avant d'un historique neuf.
- Démarrage (`BOOT-02`, `BOOT-07`, `BOOT-09`) : sans stockage local (IndexedDB), la synchronisation du compte ne s'attache plus et l'état l'annonce au lieu d'échouer en boucle ; un échec d'initialisation de Firebase a son propre état, « Compte indisponible », et un bouton « Réessayer la connexion » dans le menu ; icônes PNG d'installation (192, 512, masquable, Apple) produites par `tools/build-app-icons.mjs`, avec `id`, `scope` et `lang` au manifeste.
- Liaison Map Display (`MAP-01`, `MAP-04`) : `tools/serve-liaison.mjs` refuse un dossier de la carte sans `js/app/mjLink.js` (option `--check`) ; `campaignName`, jamais envoyé ni lu, est retiré des deux copies du contrat, sans changement de version du protocole.
- Hygiène (`CAMP-07`, `CAMP-09`, fins de ligne) : six règles CSS orphelines retirées, cinq documents de lot périmés rangés dans `docs/archives/campagne-jouer/` ; `.gitattributes` impose le LF à tout fichier texte, quel que soit le réglage de la machine.
- Outillage de tests (`CAMP-08`, `COMP-ARBITRAG-03`, `TESTS-07`, `TESTS-09`, `TESTS-10`, `HYG-12`) : serveur de test partagé (`tests/helpers/static-server.mjs`), index des parcours (`tests/parcours.json`, socle de 15 parcours avant publication : `npm run test:browser-socle`), parcours de release qui construisent leur export, Playwright 1.65.0 ; détail et doublons à arbitrer dans `docs/MENAGE_PARCOURS_11_11_2026.md`.
- Cadrage (`CAMP-10`) : spec, plan et tâches des soins hors rencontre dans `docs/specs/soins-hors-rencontre/`, validés par le MJ ; rien n'est encore codé.

## 3.45.1 — Correctifs du reliquat de l’audit du 08/11 (09/11/2026)

- Contrats de sorts (`REGLES-05`) : l'admissibilité de Taille des cibles passe par `creatureSizeOf` (`js/core/creature-size.js` : traits `Taille (...)` / `Size (...)` et mots de taille nus, champ `size`, espèce de PJ) au lieu d'une expression régulière sur les traits qui classait Monstrueuse en Énorme et déclenchait des faux positifs sur `"monstr"`.
- Liaison et écriture sur les fiches (`FICHES-01`, `FICHES-06`, `COMP-LIAISONS-01`, `04`, `07`) : une base de compteur non chaîne ou une base de caractéristique non entière sur une fiche ancienne est signalée « à faire à la main » (`reason: 'base-unknown'`) au lieu de provoquer un conflit permanent à l'envoi ; `applyConflictChoice` refuse booléens et entiers négatifs sur une base de caractéristique ; une espèce explicitement vide sur la fiche (`race: ''`, distincte d'un champ absent) émet un avertissement `race-missing` en conservant le Mouvement du profil ; le champ mort `extensions.ficheHealthWarning` n'est plus écrit et est nettoyé à la synchronisation.
- Référentiel et import (`COMP-ZONESNON-02`, `03`, `04`, `05`) : suppression du fichier mort `js/data/keywords-fallback.json` (et de son entrée dans `sw.js`) ; alignement de l'empreinte SHA-256 du miroir CSV « Mots Clés Armes et Armures » dans `js/data/reference-snapshot.json` et dans `tools/generate-reference-catalog.mjs` ; désactivation du bouton « Créer 0 profil » quand l'aperçu d'import de texte ne trouve aucun profil ; mention explicite du remplacement de l'horloge de campagne, des suivis et des rencontres dans la confirmation de chargement d'une sauvegarde.
- Accessibilité, clavier, synchronisation et Service Worker (`COMP-ACCESSIB-03`, `06`, `08`, `09`, `CAMP-05`, `BOOT-03`, `04`, `06`) : restauration du focus sur le bouton « Avancer le temps » (`[data-campaign-focus="advance"]`) après fermeture de la fenêtre de temps de campagne ; contraste AA (6,19:1) des boutons `.workspace-primary` en thème sombre dans Jouer via `var(--button-text, #fff)` ; touches `Home` et `End` sur les onglets principaux ; annonce de `Ctrl+Z` / `Ctrl+Maj+Z` à côté de `⌘Z` / `⌘⇧Z` ; maintien du statut `offline` quand la lecture initiale RTDB échoue à l'ouverture de session et rappel d'erreur sur `onValue` ; réinitialisation de `dbPromise` sur `onversionchange` / `onerror` / `onblocked` et fermeture de l'instance IndexedDB précédente lors d'un `switchContext` ; repli vers `./index.html` en cache pour les requêtes de navigation hors ligne dans `sw.js`.

## 3.45.0 — Tests secondaires par l’agrégateur commun, Obstiné partagé et libellés « Chance » (09/11/2026)

- Chantier Q6 (`docs/specs/tests-secondaires-agregateur/`) : tous les Tests secondaires (désengagement, lancer/Focalisation/Dissipation/méditation/relance et déploiement Cadai/Arcanes impitoyables, Prière et Courroux, Chevaucher/Désarçonnement/chute après Croche-pied/échappée de Filet, Corruption/poursuite/Sprint et Se cacher de Brisé/extraction de projectile, recul d'arquebuse/Warp Blade/convalescence/Déterminé, contrats de sorts et sorts au fil des tours) passent par le calcul commun extrait de `buildCombatTest` (`js/core/v5-test-modifiers.js` : États et exceptions, séquelles durables et à circonstance, talents, couches de sorts et de prières, plafonds Obstiné et Distrait, restrictions Inconscient/Surpris et distinction actif/subi).
- Chaque question d'État ou de séquelle posée par un Test secondaire dispose de son champ de réponse dans l'écran concerné et reste modifiable après saisie ; le détail par source (modificateurs retenus et écartés barrés) s'affiche en magie, en Prière et au désengagement comme au combat.
- Obstiné (`talent-strong-minded`, V5 p. 127, CA35/CA36) est proposé avant le jet sur l'ensemble des Tests secondaires et partage un quota unique « une fois par séance » par personnage entre tous les écrans et le combat (consommé uniquement à l'application, restitué à l'annulation, réinitialisé au début d'une nouvelle séance).
- Les points de Chance s'affichent désormais « Chance » (au lieu de « Fortune ») dans toute l'interface, les messages et les échanges avec les fiches (`docs/RENOMMAGE_CHANCE_FORTUNE.md`).

## 3.44.0 — mise à jour des PJ plus sûre, Skink Petit, hygiène (08/11/2026)

- « Mettre à jour les PJ » ne rattache plus un personnage persistant à une fiche par son seul nom : un homonyme sans lien est proposé dans l'aperçu avec une case « Rattacher », et il n'est modifié que si le MJ la coche.
- L'aperçu liste nommément, pour chaque PJ, le Mouvement, les compteurs (ancienne → nouvelle valeur : Destin, Fortune, Résilience, Péché, Corruption), les talents et objets ajoutés ou retirés, et les personnages persistants modifiés. Cette liste est calculée sur une copie de l'état par la même fonction que la mise à jour.
- Skink et Skink caméléon en Taille Petite (Lustria p. 160, bestiaire p. 136 et 142), comme leurs Blessures.
- Dépôt : `CLAUDE.md` des règles de travail, tests unitaires lancés par GitHub Actions à chaque push, README réécrit en document d'entrée, documents périmés archivés, worktrees et branches fusionnés retirés (tags `archive/*`), cadrage de Q6 (`docs/specs/tests-secondaires-agregateur/`).

## 3.43.0 — espace Campagne (08/11/2026)

- Nouvel onglet Campagne, troisième entre Jouer et Bibliothèque (raccourci « 3 », Bibliothèque sur « 4 ») : temps de campagne, synthèse des suivis par personnage (blessures, critiques, maladies, séquelles, convalescence) et soins contextuels au personnage sélectionné. « Suites de combat » dans Jouer renvoie vers Campagne ; Jouer passe en pleine largeur avec rail latéral repliable.
- Limite connue : les soins et tests de convalescence ne visent que les participants de la rencontre en cours. Un suivi rattaché à un participant absent est affiché sous « Suivi hors rencontre » et peut seulement être archivé ; la continuité des soins entre rencontres demande d’abord un contrat d’identité (voir `docs/archives/campagne-jouer/CAMPAGNE_LOT2.md`).
- Le contenu avait été déployé le 07/11 (`babe2ba`) sans changement de version, avec un cache suffixé à la main ; la 3.43.0 rétablit la règle « nom du cache = `wfrp-cache-v<version>` » et ajoute `node tools/bump-version.mjs X.Y.Z`, qui écrit la version dans ses sept emplacements (les notes restent à rédiger).

- Correctifs du lot A (08/11/2026, `git log 50d3592..5db1628`, publiés avec la 3.43.0) : touche 3 pour Campagne et 4 pour Bibliothèque, raccourcis inactifs avec Ctrl/Alt/⌘ ; quatre onglets sur une ligne à 390 px ; `aria-labelledby` orphelins de `index.html` corrigés ; une entrée invalide de `divineEffects` ne bloque plus le recalcul des couches de magie ; un `localStorage` interdit ne fait plus échouer `main.js` ; une fiche réinitialisée (tombstone) n’est plus lue comme disponible ; liaison Map Display : une monture fusionnée n’est plus « À poser » et la distance vers elle est mesurée, les PV max du participant l’emportent sur ceux du profil, les indicateurs « posé » sont vidés à chaque instantané et à la déconnexion, l’instantané envoie toujours `mj.engagements` même vide (contrat §10 précisé) ; `safe-storage.js` dans le précache du service worker ; `npm test` borné à `tests/unit`.

## Preuves navigateur finales

Les tests Playwright utilisent Chrome local, un serveur HTTP loopback temporaire, un profil isolé, le module Firebase simulé et les service workers bloqués. Les requêtes externes sont refusées.

- `node tests/browser-index.mjs` — PASS. Navigation réelle, import texte E17, recherche `Attaque`, règles `Sonné`, rencontre, résolution, suspension/reprise, personnage persistant et clôture.
- E15 dans le même test — jauge `horloge-recette` créée à `0/3`, événement structuré prévisualisé, conséquence appliquée explicitement, puis valeur relue à `1/3`.
- E16 dans le même test — comparaison de 14 cibles réelles, application du seul candidat choisi, avec une seule carte de piste modifiée (`Participant de démonstration 03`). Le parcours de simulation périmée par seconde page est également conservé et abandonné sans effet.
- E04 dans le même test — export puis chargement réel d’une sauvegarde, aperçu du point `Import remplacé`, restauration confirmée, rechargement, profils `Garde importé`/`Éclaireur importé` retrouvés et horloge de la galerie absente.
- `node tests/browser-smoke.mjs` — PASS. CRUD de profil via les cartes Bibliothèque, composition et lancement, résolution physique, PV, undo/redo, édition/retrait d’un participant, reload et clôture.
- `node tests/browser-workspace.mjs` — PASS. Navigation, suivi du combattant courant, panneau contextuel, focus/clavier, quinze acteurs et responsive 1440/900.
- `node tests/browser-e05.mjs` et `node tests/browser-e05-legacy.mjs` — PASS.
- `node tests/browser-offline.mjs` — PASS 5/5 ; `tests/sw.test.js` — PASS 8/8.

Captures produites par l’index réel :

- [`mj-index-play-15-dark-1440.png`](/private/tmp/mj-index-play-15-dark-1440.png) — 1440 px, quinze participants, actions et thème sombre.
- [`mj-index-play-15-dark-900.png`](/private/tmp/mj-index-play-15-dark-900.png) — 900 px, même scène ; la largeur du document reste dans la fenêtre.
- [`mj-index-1440.png`](/private/tmp/mj-index-1440.png) et [`mj-index-900.png`](/private/tmp/mj-index-900.png) — vues Préparer aux deux largeurs.

## Historique technique conservé

Les lots ont ajouté une enveloppe v2 migrable, un stockage IndexedDB transactionnel, une file outbox séparée du journal local, un protocole de synchronisation CAS, des commandes persistantes pour l’historique, les dégâts et l’ordre, puis les projections de scène, rappels, événements, jauges, clôture et simulation. Les modules concernés restent dans `js/core/`, avec les vues de séance dans `js/ui/` et les tests ciblés dans `tests/`.

## Limites et périmètre

- Les règles Firebase v1/v2 sont publiées en production : v1 est en lecture seule par UID et v2 autorise lecture/écriture uniquement par UID propriétaire. Les tests simulateur ont confirmé le refus d’un invité, l’accès de son propre UID et le refus d’un autre UID. Les règles n’ont changé aucune donnée ; une sauvegarde serveur a été exportée le `23/09/2026`.
- L’import réel de sauvegarde vers le compte v2 a été confirmé aujourd’hui par un rechargement à l’état « Synchronisé » et un export Firebase v2 à révision 2 (26 profils, 4 participants, 12 lignes) ; aucun test multi-clients n’a été réalisé. Le commit `a34f301` a été publié et vérifié sur GitHub Pages.
- La comparaison E16 vérifie l’application d’un choix unique et l’effet visible sur une cible ; les détails algorithmiques complémentaires restent couverts par les tests cœur.
- La restauration E04 est exercée par export/chargement réel dans le navigateur local ; elle vérifie l’aperçu, la confirmation, la persistance et le rechargement, sans prétendre valider un incident de production.

## Historique des versions 3.33.0 à 3.43.0 (repris du README le 08/11/2026)

Application web progressive (PWA) d’assistance au Maître de Jeu pour **Warhammer**, avec combat **V5** et fiches importées.

**Version 3.43.0** : nouvel espace Campagne (troisième onglet, entre Jouer et Bibliothèque) qui rassemble le temps de campagne, la synthèse des suivis des personnages (blessures, critiques, maladies, séquelles, convalescence) et les soins contextuels au personnage sélectionné ; « Suites de combat » dans Jouer renvoie vers Campagne ; Jouer réorganisé en pleine largeur avec rail latéral repliable. Limites : les soins et tests de convalescence ne s’appliquent qu’aux participants de la rencontre en cours ; un suivi rattaché à un participant absent est seulement affiché (« Suivi hors rencontre ») et peut être archivé, sans soin possible hors rencontre.

**Version 3.42.5** : une arme ou une armure sans mots-clés ne bloque plus le calcul d’une attaque ni l’import de l’inventaire d’une fiche ; une erreur imprévue du calcul affiche son détail.

**Version 3.42.4** : égalités d’Initiative simplifiées (à deux, les deux d100 demandés ensemble et le vainqueur agit en premier, ou le MJ choisit directement qui commence ; le Test d’I ne demande plus de compétence pour Vagabond ou Grimpeur) ; une rencontre nommée « test » n’enregistre rien, n’envoie rien aux fiches et revient à l’état d’avant à sa fin.

**Version 3.42.3** : la caractéristique déclarée sur chaque ligne de compétence de la fiche fait foi (une compétence rattachée à la Dextérité sur la fiche garde la Dextérité).

**Version 3.42.2** : un PJ Ogre (Taille Grande par son espèce) reçoit +BF aux dégâts de mêlée normaux (V5 p. 360).

**Version 3.42.1** : les PJ prennent la Taille de leur espèce lue sur la fiche (Halfelin et Gnome Petits, Ogre Grand), sauf Trait ou Taille explicite ; le talent Petit voit l’écart de Taille.

**Version 3.42.0** : « Envoyer aux fiches » (menu ⋯) réécrit en fin de séance les valeurs durables des PJ sur leurs fiches (Destin, Fortune, Péché, Corruption, pertes de caractéristique sur la Base, Prière, talents retirés par un rejet définitif, objets retenus ou rendus par le Courroux, Suivi du MJ : pénitences, séquelles permanentes, cicatrices, maladies, mutations manifestées), avec aperçu à cocher, conflits tranchés par le MJ et « Annuler le dernier envoi » ; marque « Manifestée » sur les mutations confirmées.

**Version 3.41.0** : liaison avec RPG Map Display (l’outil pilote les pions de la carte : image, PV, états, taille, portées effectives, montures fusionnées en un pion, morts et leurs effets ; retours de la carte : posé / à poser, engagements suggérés au contact, distance préremplie, Course signalée) et voyant de liaison dans la barre du haut ; moteur d’effets unifié pour tous les Tests (États, talents, sorts et prières, surnombre, qualités, montures) avec détail des modificateurs, source, montant et effets écartés barrés ; questions d’États en magie modifiables ; contenu de supplément chargé sans code (js/data/v5-supplements.json) ; mot-clé Barrakul ; couleur du pion au profil ; fiche en onglets compacts ; Circonstances en onglet du panneau latéral ; barre de PV avec aperçu des dégâts ; Temps de campagne, Événements et Rappels dans la barre du haut, avec « Terminer le combat » (filet : « Annuler ») ; armes des profils L12 en français ; barre du haut sans débordement à 390 px.

**Version 3.40.0** : montures déclarées dans le profil (animal du bestiaire dressé comme monture), qui entrent en combat avec leur cavalier, et pastille « À pied / Monté » sur le jeton et la fiche, lue par les règles du combat monté ; champs V5 des fiches lus (Fortune, Péché, Corruption, familiers devenus profils du bestiaire, mots-clés de Haine et Sans peur) ; premier import d’une fiche qui crée le profil PJ ; Peur et Terreur alignées sur la V5 ; Fureur selon le livre de base (p. 364) ; rappels limités à ce que l’outil n’applique pas ; plein écran, tiroir des circonstances dans sa colonne, bouton « Lancer » sur chaque saisie de dés.

**Version 3.39.0** : plateau des mêlées à la place de la piste (engagements durables par paire, créés par l’attaque de mêlée et expirés après un Round sans attaque ; barre d’actions qui annonce les conséquences : Attaquer, Charger, Se désengager, Fuir, Tirer, Viser) ; surnombre et tir dans la mêlée déduits du plateau, forçables par le MJ ; circonstances de scène réglées une fois pour la rencontre, positions durables, « À régler maintenant » en tête du tiroir.

**Version 3.38.0** : Malice de Ranald sur les jets de profil et actions manuelles (CC par défaut en mêlée, sinon Caractéristique demandée) ; cavalier désarçonné à la mort confirmée de sa monture ; En Bon Ordre visible sur la fiche de l’allié ; sorts sur « Endurance » appliqués aux Tests de Résistance ; texte de Fortune selon la liaison à une fiche.

**Version 3.37.0** : corrections de la recette des parcours partiels (dé secondaire d’incident lancé pour les PNJ ; Souffle jusqu’à son dernier Round ; commandes de Régénération, têtes, Nuée et Venin dans l’Espace de séance ; payeur nommé dans la ligne de coût ; PA à saisir pour un appendice sans table propre ; motifs de refus lisibles).

**Version 3.36.0** : corrections de la recette 3.35.0 (tir double d’Arbalète à répétition enchaîné ; état d’arme lisible ; cibles d’Explosion et de Dispersion cochées par leur nom ; raison du rechargement affichée ; Larmes de Shallya sur le critique choisi ; reçu du lanceur ; boutons de perte au Chaos actifs ; créatures invoquées en cours de Round avec leur Initiative et leur rang ; aperçu de la pause de Focalisation avec les vrais DR).

**Version 3.35.0** : corrections de la recette manuelle 3.34.0 (renfort en cours de Round avec jet d’Initiative à son rang ; tir dans la mêlée dévié vers un autre engagé, touché d’office ; Larmes de Shallya ; empoignade et Tests de Force ; armes non reliées à l’inventaire en saisie manuelle ; Peur/Terreur et création de familier de retour dans Jouer ; un seul temps pour la campagne et la convalescence ; PA par membre, événements, Corruption et camp Neutre corrigés ; journal groupé par Tour ; attaques du bestiaire avec leur score).

**Version 3.34.0** : corrections de la recette du panneau d'action (grandes rencontres : prière, sort, critique, PV et Tour suivant ne sont plus refusés ; vraie cause affichée quand un résultat n'est pas appliqué ; jet d'incident avec « Lancer » ; attaque ratée gagnant le Test opposé expliquée ; « Ignorer » une Bénédiction de Protection pour une action ; confirmations Oui / Non en un clic ; prière simplifiée avec culte du profil ; lignes « À saisir » menant à leur champ).

**Version 3.33.1** : la mise à jour télécharge à nouveau tous les fichiers au lieu de reprendre d'anciennes copies du navigateur (l'outil ne démarrait plus après la 3.33.0 derrière un serveur local).

**Version 3.33.0** : panneau d'action refondu en trois étapes (action et cible, jets, résultat), pied « Appliquer » avec la liste des saisies manquantes, tiroir « Circonstances » regroupé par thèmes avec compteur, étiquettes PJ/PNJ et bouton « Lancer tous les dés des PNJ », menu « Sort, prière, Corruption… ».

## Anciennes notes de chantier V5 (magie, prières), reprises du README

### Clôture locale V5 : magie 3.15.0

Le chantier courant conserve 277 contrats et un catalogue aligné sur la feuille publique du 14 octobre. Les trois clauses de talents restantes ont des preuves Store/UI ; les effets assistés et familles différées restent explicites. [Bilan](lot3/LOT3_FINALISATION_MAGIE.md), [rapport](lot3/LOT3_RAPPORT_CLOTURE.md), [recette complète](lot3/LOT3_RECETTE_3_15.md), [nouveautés MJ](lot3/LOT3_JOURNAL_3_15_0.md). Génération reproductible : node tools/check-lot3-generation.mjs ; les commandes de recette nécessitent Edge Windows. Paquet courant 3.15.0 dans tmp/lot3/release-path.json, aucune publication.

### Historique du chantier V5 : magie 3.14.0

La finalisation locale et le périmètre restant sont consignés dans [le bilan de magie](lot3/LOT3_FINALISATION_MAGIE.md), avec [la recette 3.5](lot3/LOT3_RECETTE_3_5.md). Les ingrédients sont exclus ; les 15 miracles sont seulement inventoriés. Le paquet de travail reste local et non publié.

### Prières, bénédictions et miracles V5 (3.16.0)

72 bénédictions (12 cultes) et 128 miracles (livre de base V5 et suppléments Archives of the Empire 3, Deft Steps Light Fingers, Power Behind the Throne Companion, Lustria, Up in Arms) sont déclarés par contrat sourcé dans le panneau « Prières divines » de Jouer. 52 miracles appliquent automatiquement leurs effets chiffrables (statuts « assisté » et « implémenté ») ; le reste s'affiche avec ses clauses et ses rappels MJ. Les 9 miracles de Myrmidia d'Up in Arms (V4, p.79) sont raccordés après arbitrage du MJ : 3 assistés (Commander la Légion, Effrayer l'Ennemi, Compétence Martiale), 6 manuels avec clauses et rappels ([adaptations](divin/DIVIN_UP_IN_ARMS_ADAPTATIONS.md)). Cadrage : [docs/divin/PRIERES_CADRAGE_RESSERRE.md](divin/PRIERES_CADRAGE_RESSERRE.md). Régénération des contrats : `node tools/build-v5-divine-contracts.mjs` puis `--check`.
