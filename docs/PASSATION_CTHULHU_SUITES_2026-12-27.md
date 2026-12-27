# Passation : suites de Cthulhu (27/12/2026)

But : jouer dans l'outil les règles relevées dans `docs/RELEVE_LIVRES_CTHULHU_OMBRE_2026-12-27.md`. David a tranché (27/12, 09:18 UTC) : **tout est publié d'un bloc** quand Cthulhu, L'Ombre et Imperium seront finis. On enchaîne les lots sur la branche, on la pousse à chaque point stable, on ne touche pas à `main`, à la version, ni aux notes de version. Prévenir le coordinateur quand tout est fini ou si une règle revient à David.

- **Branche active : `claude/project-thread-sdqer0`**, poussée ; elle contient tout `claude/project-thread-36jgik`, qui ne bouge plus. Base : `main` 4.21.0 (`dccdfab0`) + le relevé.
- Dossier : `E:\Outil MJ Warhammer\.claude\worktrees\cthulhu-suites` (`npm ci` fait). Contre-vérification : `…\worktrees\cthulhu-verif`, détaché ; y poser le bon commit avec `git checkout --detach <commit>` avant chaque usage.
- Non versionné, dans les deux dossiers : `tmp/livre/gardien.txt` et `tmp/livre/pdf/gardien.pdf` (page imprimée = page PDF − 2), `tmp/cth/` (relevé détaillé, armes, sorts, briefs `brief-lotN.md`, `attendre.sh`, `lire.mjs`).

## Fait

| Lot | État | Commits |
|---|---|---|
| 1. Surprise, natures des coups, polype, mi-go, momie, loup-garou, arme à foudre | codé, contre-vérifié, corrigé | `75c852db`, `16619af1`, `dba34280` |
| 2. Tir complet, pannes, fusils de chasse, recharge, 62 armes de la Table XVII (toutes conformes au livre) | codé, contre-vérifié, corrigé | `ff59d9da` à `04199830`, `bde91687` à `8aae5e5f` |
| 3. Plonger à couvert, manœuvres ; « Lancer » tire les dés bonus et malus | codé, contre-vérifié, corrigé | `534f854a`, `a1ebfb89`, `94dd0e99` |
| 4. Explosifs, feu, « Étourd. », 19 armes de plus | moteur et écran corrigés, cinq armes p. 405 ajoutées ; second contrôle fait, quatre défauts corrigés | `3263fbb6`, `d096b69d`, puis le commit « Cthulhu, lot 4 : écran » |

Les lots 1 à 3 ont eu leurs deux tours de contre-vérification : pas de troisième. Les 12 points laissés par le second sont **corrigés** (`d6daa1bd`, code d'Antigravity, moteur relu par Claude, `app.js` non relu en détail). Un ancien test corrigé d'après la p. 404 (cadence 1/4 dans `fusils-recharge.test.mjs`).

Tests au commit `d6daa1bd`, relancés par Claude : `tests/unit/cthulhu` 144 (`.js`) + 202 (`.mjs`), `tests/unit/chapeau` 299, `tests/cthulhu-rencontre.browser.mjs` 5 parcours, tout vert. Un hook lance la suite unitaire complète à chaque push : ne pousse pas pendant qu'un agent écrit dans le dossier.

## Lot 4, partie moteur : fait (27/12, après-midi)

Code d'Antigravity, tests et parcours navigateur relancés par Claude. **Le code n'a pas encore été relu par un autre que son auteur.** Défauts 1 à 9, 11 à 13, 17 et 18 corrigés, chacun par un test rouge d'abord (selon Antigravity) ; le n° 10 ne se reproduit plus depuis `d6daa1bd`, un test le garde. Réponse 5 de David codée : `feuMJ` et `#res-feu` ont disparu, une cible sans Chance s'enflamme d'office. Effets sans test 1 à 5 et 9 à 11 couverts. Nouveaux tests : `corrections-lot4b.test.mjs`, `interface-lot4b.test.mjs`.

Tests : `tests/unit/cthulhu` 144 (`.js`) + 235 (`.mjs`), `tests/unit/chapeau` 299, parcours navigateur 5, tout vert.

Lectures du livre retenues, déjà codées (inutile de rouvrir ces pages) :
- Panne d'une arme de mêlée à seuil (câble 95, matraque 97) : le coup échoue, riposte comprise, même sur une cible sans réaction, sans Chance (p. 87, 102, 404). La suite est au Gardien, dite au journal.
- Le (E) d'une arme à feu au sens « Feu » n'en fait pas une arme perforante face à la momie et au mi-go (p. 303, 339).
- « Étourd. » : la fin du round courant, puis N rounds (« les 1D6 prochains rounds », p. 404) ; la fin la plus lointaine l'emporte ; un étourdi ne rend pas les coups, n'esquive pas, ne plonge pas.
- Carrure supérieure à 2 : ni dégâts ni étourdissement (note 2, p. 408).

## Lot 4, écran et cinq armes de la p. 405 : fait (27/12, après-midi)

Code d'Antigravity (19 minutes) ; Claude a relu l'essentiel du diff, relancé les tests et le parcours navigateur, et cassé dix effets : neuf rougissaient, le dixième tenait à un contrôle écrit deux fois dans le moteur (`sansEffet`), doublon retiré, puis rouge vu. Défauts 14 à 16 corrigés, effets sans test 6 à 8 couverts. Poing américain, shuriken, spray lacrymogène, torche et tronçonneuse sont au catalogue, avec la note de recalage visible dans « Préparer ».

Tests : `tests/unit/cthulhu` 144 (`.js`) + 253 (`.mjs`), `tests/unit/chapeau` 299, parcours navigateur 5, tout vert. Nouveaux : `lot4c-armes.test.mjs`, `interface-lot4c.test.mjs`. Anciens tests adaptés : `table-xvii.test.mjs` et `explosifs-feu-etourdissement.test.mjs` (cinq armes entrées au catalogue ; `carrureMax` vide n'est plus écrit).

## Second contrôle des lots 1 à 4 : fait (27/12, 15 h, heure de Paris)

Contrôle par le compte Team (Opus), verdict « conforme sous réserve », rapport dans `tmp/verif/c2/rapport.md` de `cthulhu-verif` (non versionné). Quatre défauts, corrigés par Claude (pas par Antigravity), test rouge d'abord, dans `tests/unit/cthulhu/corrections-lot4-controle2.test.mjs` :
1. Arme personnalisée à rayon qui étourdit : « Résoudre » était bloqué. Une case 1D6 par cible, ou la durée choisie par le Gardien pour toutes.
2. Panne de l'arc, de l'arbalète et du shuriken : plus de choix « cartouche / enrayement » (la p. 102 ne parle que des armes à feu) ; le tir ne part pas, la suite est au Gardien. Critère : compétence Arcs ou Lancer.
3. Spray auquel le MJ a donné des dégâts, avec blessure grave : la CON et la DEX saisies s'échangeaient.
4. Arme personnalisée à rayon avec test de DEX : même blocage que 1, case mal nommée ; une DEX réussie retire le 1D6 de sa cible.

Vu dans Edge en plus des tests : la frappe dans une case de DEX d'une zone garde le curseur. Ces corrections n'ont pas été relues par un tiers : les deux tours sont épuisés, le contrôle du lot 5 ou 6 peut y jeter un œil. Vérifié par lecture seulement (selon le contrôle) : spray sur une cible sans DEX, immunisée, ou « sans effet ». Rien d'ouvert pour David.

Tests : `tests/unit/cthulhu` 144 (`.js`) + 260 (`.mjs`), `tests/unit/chapeau` 299, parcours navigateur 5, tout vert.

## Lot 5a, magie : données et moteur : fait (27/12, 16 h, heure de Paris)

Code et tests d'Antigravity (25 minutes) ; tests et parcours navigateur relancés par Claude. **Pas d'écran : rien n'est encore jouable. Le code du moteur n'a pas été relu par un autre que son auteur**, et Claude n'a pas refait les mutations.
- `cthulhu/sorts.js` : 20 sorts chiffrés, tables d'effets ; données comparées à une seconde lecture du livre par Team, sans écart de valeur (`docs/LECTURE_CTHULHU_MAGIE_2026-12-27.md`).
- Moteur : points de magie, `lancerSort`, redoublement, incantation longue et interruption, POU contre POU, effets, dessins automatiques sur la carte (`docs/API_CTHULHU_MAGIE_2026-12-27.md`).
- Claude a ajouté `sorts.js` à `sw.js` : le parcours « page hors ligne » échouait sans lui.
- Contrôle Team des quatre corrections de `6c11c7d8` : **conforme**, 11 mutations sur 12 rouges (la douzième, le focus gardé, ne se voit que dans Edge). Deux défauts mineurs plus anciens, reportés au brief 5b.

Tests : `tests/unit/cthulhu` 144 (`.js`) + 296 (`.mjs`), `tests/unit/chapeau` 299, parcours navigateur vert. Ancien test adapté : `rencontre.test.js` (les PM sont reportés sur la réserve).

Questions envoyées au coordinateur pour David, valeur par défaut déjà codée : Chance permise sur le premier lancement ; sorts sans opposition écrite (Fusion de la Chair, Instiller la Peur, Mauvais Œil) sans jet ; versions approfondies rappelées en texte, non jouées.

Réponses de David (27/12, vers 14:54 UTC), toutes égales au comportement codé : Chance permise au premier lancement, sauf test redoublé et maladresse (`cmsg_0138SupwiELtLRfb2NgnUzFNQpYj4ZNzneFhhoxcahtUKd`) ; Fusion de la Chair, Instiller la Peur et Mauvais Œil sans résistance (`cmsg_0138SupwiELtLRfb2NgnUzFN9ZnBQDXpx1vKz6XdxMZMqj`) ; versions approfondies en simple rappel (`cmsg_0138SupwiELtLRfb2NgnUzFN2C3m7ext6RjbWtb1G2xUcX`) ; Chant d'Hastur, un seul jet au début (`cmsg_0138SupwiELtLRfb2NgnUzFNAo8AVuLmDbwygFDcDkHrTE`).

## Lot 5b, magie : écran : fait (27/12, après-midi)

Commit `7e9d6df6`. Code d'Antigravity (22 minutes), les neuf points du brief. **Pas encore contrôlé par un tiers ; Claude n'a pas relu tout le diff de `app.js`.** Claude a relancé les tests et le parcours dans Edge, puis corrigé :
- un défaut du lot : pendant une égalité à trancher, le test opposé libre affichait « écart de POU ≥ 100 : sans jet » et perdait ses cases (vu dans Edge, test rouge ajouté) ;
- deux repères du nouveau parcours navigateur, qui désignaient deux lignes à la fois ;
- quatre effets sans test, trouvés en cassant dix effets : armure au lancement, armure à la résolution, sort choisi gardé, Immunisation sur la ligne du lanceur. Les dix rougissent maintenant.

Tests : `tests/unit/cthulhu` 144 (`.js`) + 317 (`.mjs`), `tests/unit/chapeau` 299, parcours navigateur 6, tout vert. Aucun ancien test modifié.

## Contrôle de la magie (5a et 5b), premier tour : fait (27/12, vers 16 h 35, heure de Paris)

Contrôle par le compte Team (Opus ; le journal le confirme, son rapport se dit à tort « local ») : **conforme sous réserve**. 22 mutations du moteur, 19 rouges. Rapport : `tmp/verif/c5/rapport.md` de `cthulhu-verif` (non versionné). Corrigé par Claude, commit `47964b9f`, tests rouges d'abord :
1. Lanceur abattu par le coût d'un sort long (débordement des PM) : la question « interrompu / continue » (p. 165) est maintenant posée, Sortilège de Mort compris.
2. Mauvais Œil encore actif à la fin de la rencontre : la réserve garde la Chance d'avant, et un message prévient le MJ que l'effet dure jusqu'au lever du soleil au plus tard (p. 259). La victime qui meurt retrouve aussi sa Chance.
3. Deux effets sans test, couverts : dés de chaque phase du Sortilège de Mort, effet lié arrêté au renvoi du lanceur. La troisième mutation verte touchait une branche jamais atteinte.

Tests : `magie-controle1.test.mjs` (7) et un test d'écran dans `interface-magie.test.mjs`.

Tests au commit `5e8a0f6d` : `tests/unit/cthulhu` 144 (`.js`) + 325 (`.mjs`), `tests/unit/chapeau` 299, parcours navigateur, tout vert.

## Contrôle de la magie, second et dernier tour : fait et corrigé (27/12, après-midi)

Contrôle par le compte Team (Opus) sur `5e8a0f6d` : **conforme sous réserve**, cinq défauts moyens et un mineur, aucun grave. Les 20 sorts ont été joués par script contre le livre. Rapport : `tmp/verif/c6/rapport.md` de `cthulhu-verif` (non versionné). Tous corrigés par Claude (corrections courtes, rien confié à Antigravity), test rouge d'abord, commit `1f8f3a11` :
1. Lanceur hors d'état et « Continue » : la question (p. 165) revient au rang du lanceur quand le sort doit aboutir ; « Continue » à ce moment laisse le sort aboutir. Vaut aussi pour un lanceur étourdi ou paralysé.
2. CON, POU et APP perdues par un investigateur : retirées de la réserve à la fin de la rencontre (`pertesCarac`), et dites au MJ. Vaut aussi pour le POU dépensé au lancement.
3. Instiller la Peur arrête aussi les sorts que la victime maintient (Signe Rouge, Poigne de Nyogtha, Chant d'Hastur).
4. Poussière de Suleiman en « auto » : mi-go touché ; humain et Profond épargnés ; toute autre créature, le MJ choisit avant que rien soit dépensé.
5. Tourmenter : cécité 1D6 rounds, puis impuissance jusqu'au bouton « Récupéré » (3D10 minutes, p. 265).
6. Journal : « commence l'incantation » s'écrit avant la question au Gardien.

Relecture du diff par un sous-agent (Sonnet, contexte neuf), rapport rendu en conversation : **conforme sous réserve**, aucun défaut moyen ou grave. Deux petits défauts corrigés ensuite, tests rouges d'abord : retirer « Sonné » à la main laissait la marque « Aveuglé » de Tourmenter ; « Récupéré » n'était pas grisé pendant une action en attente. Ces deux retouches n'ont pas été relues. Troisième remarque écartée, le livre lui donne tort : des PM au-dessus du maximum après une perte de POU sont conservés (« il conserve les points superflus », p. 163).
Limites connues, laissées telles quelles : « Fin du tour » sans résoudre un sort en attente le perd (comportement ancien) ; un PJ retiré en cours de rencontre ne reporte pas ses pertes ; si le MJ a déjà baissé la CON dans la réserve à la main, la perte est retirée une seconde fois.

Tests : `tests/unit/cthulhu` 144 (`.js`) + 346 (`.mjs`), `tests/unit/chapeau` 299, parcours navigateur 6, tout vert ; 16 effets cassés, 16 rouges. Nouveaux : `magie-controle2.test.mjs`, `interface-magie-controle2.test.mjs`. Ancien test adapté d'après la p. 265 : `magie-effets-des.test.mjs` (Tourmenter ne libère plus la cible au bout de 1D6 rounds).

Pas de troisième tour. **Reprise, dans un fil neuf : le lot 6**, par `docs/BRIEF_CTHULHU_LOT6_TIRS_2026-12-27.md` (règles, pages, test d'acceptation). Limite de contexte : 40 % (`cmsg_0138SupwiELtLRfb2NgnUzFNRRPyuK4RBtjJ89ivTW3WcE`).

## Lot 6a, tirs multiples et automatiques, moteur : fait (27/12, après-midi)

Antigravity a refusé (quota atteint, retour vers 19 h 07, heure de Paris) ; code et tests par le compte Team (Opus, 15 minutes). Claude a écrit la conception, relu le moteur, relancé les tests, cassé 13 effets (12 rouges, le dernier sans portée) et ajouté : refus d'une annonce de moins de 3 balles en automatique, test de la fin de round. **Rien à l'écran encore ; `profils.js`, `donnees-depart.js`, `saisie-des.js` et le générateur n'ont pas été relus par Claude.** Pas de parcours navigateur dans ce lot.
- API : `docs/API_CTHULHU_LOT6_TIRS_2026-12-27.md`. Nouveaux tests : `tirs-multiples.test.mjs` (les deux exemples du livre, p. 102 et 105-106). Anciens tests adaptés : `table-xvii`, `corrections-lot4b`, `lot4c-armes` (phrases du catalogue). Les six automatiques sont au catalogue.
- Question posée au coordinateur pour David : blessure grave jugée sur le total de la salve (codé par défaut) ou balle par balle.
- À montrer à David : en automatique, la visée tient tant que la cible ne change pas ; balles annoncées et non tirées laissées au chargeur ; une rafale par round ; difficulté extrême : toutes les balles touchent, sans empalement hors critique ; mortier et canon de marine toujours un tir à la fois.

## Lot 6b, tirs multiples et automatiques, écran : fait (27/12, soir)

Code et tests par le compte Team (8 minutes), moteur non touché. Claude a relu tout le diff, corrigé le parcours navigateur (cibles choisies par identifiant), retiré une remise à zéro sans effet, cassé 14 effets (9 rouges d'abord ; trois tests ajoutés couvrent quatre des cinq autres, le cinquième était le code retiré), et regardé l'écran.
- Sous « Tir » : mode, balles, « Annoncer les tirs » ; série en cours : bandeau, salve, mètres depuis la cible précédente, « Arrêter les tirs » ; une case par balle à la résolution ; six champs au formulaire d'arme.
- Tests : `tests/unit/cthulhu` 144 (`.js`) + 382 (`.mjs`), `tests/unit/chapeau` 299, parcours navigateur 7, tout vert. Nouveau : `interface-lot6.test.mjs` ; parcours `tirsAutomatiques` (p. 105-106, round 1, rechargement de page compris).
- Sans test d'écran propre à la série : la Chance et l'allié touché (code du tir simple, testé au moteur) ; le dessin sur la carte (un seul `derniereAttaque` par salve vérifié, pas l'envoi).
- La réponse de David sur la blessure grave (toute la salve, codé, ou balle par balle) est attendue par le coordinateur.

**Reprise, dans un fil neuf : le contrôle du lot 6**, par `docs/BRIEF_CTHULHU_CONTROLE_LOT6_2026-12-27.md`.

## Contrôle du lot 6, premier tour : fait et corrigé (27/12, vers 18 h, heure de Paris)

Contrôle par le compte Team (Opus, session neuve qui n'a pas écrit ce code) sur `1365dea5` : **conforme sous réserve**, un défaut moyen, trois mineurs. 22 effets cassés, trois vrais trous de test. Rapport : `tmp/verif/c8/rapport.md` de `cthulhu-verif` (non versionné). Les deux retouches de la magie (`3a235f9f`) sont conformes (le grisé de « Récupéré » : code lu par le contrôle, et test d'écran existant). Corrigé par Claude, tests rouges d'abord :
1. Créature renvoyée en pleine série : sa série finit avec elle ; avant, elle empêchait les autres d'annoncer la leur.
2. La salve proposée suit les mètres saisis (balles perdues), tant que le MJ n'a pas choisi une autre valeur.
3. Une arme du MJ au même nom et à la même catégorie qu'une arme du tableau ne reçoit plus rien. `copieDuTableau` est retiré : la Table XVII n'est pas dans la 4.21.0, aucune réserve publiée n'en a de copie. Seule une réserve d'essai faite sur cette branche avant le lot 6 garde ses copies sans modes de tir.
4. Barrett modèle 82 : plus de rafale (p. 407 : « Fusils » sans renvoi (8), cadence 1). Corrigé dans le générateur, qui lit le renvoi au lieu de la catégorie.
5. Allié touché par une salve : le journal dit que l'outil compte une seule balle et que le livre ne dit pas combien.
Couverts en plus : abandon du dernier test, tireur hors d'état d'agir (les deux effets cassés rougissent), et le parcours navigateur `serieChanceAllieCarte` (Chance en série, allié touché, un seul `fx.attack` reçu par la carte simulée par salve).
Limite connue, non corrigée : une rencontre déjà en cours avant la mise à jour garde ses armes sans modes de tir jusqu'à la rencontre suivante.

Tests : `tests/unit/cthulhu` 144 (`.js`) + 388 (`.mjs`), `tests/unit/chapeau` 299, parcours navigateur 8, tout vert. Suite complète : lancée par le hook au push.

**Reprise, par le fil qui réunit les trois branches : faire relire `git diff 1365dea5..claude/project-thread-sdqer0`** (corrections ci-dessus, que personne d'autre que leur auteur n'a relues). C'est le second et dernier tour du lot 6. Reste aussi la réponse de David sur la blessure grave (toute la salve, codé).

## Contrôle du lot 6, second et dernier tour : fait et corrigé (27/12, soir)

Relecture indépendante des corrections ci-dessus : 1, 3 et 4 bonnes, 2 et 5 incomplètes. Corrigé, tests rouges d'abord :
1. Un réaffichage figeait la salve proposée comme si le MJ l'avait choisie ; elle se recalcule.
2. « Une seule balle » sur l'allié touché s'écrit maintenant quand il est touché : aussi quand la maladresse est une panne, et quand le MJ désigne lui-même l'allié.
3. Mètres égaux ou supérieurs au chargeur : le refus dit que toutes les balles sont perdues en route.
4. Rafale et compétence des armes de note 8 comparées au relevé, arme par arme.

Les trois branches (Cthulhu, Imperium, L'Ombre) sont réunies dans la 4.22.0, branche `claude/project-thread-88t6rh`.

## Reste à faire, dans l'ordre

1. ~~Écran et cinq armes de la p. 405~~ : fait.
2. ~~Second contrôle~~ et 3. ~~corrections~~ : faits, voir ci-dessus.
4. ~~Lot 5b~~ : fait. Contre-vérification de 5a et 5b : les deux tours faits et corrigés ; **lot 6** : moteur (6a) et écran (6b) faits, premier contrôle fait et corrigé, reste la relecture des corrections (voir ci-dessus). Méthode commune des contre-vérifications : `tmp/cth/verif-commun.md`.
5. Suite complète une seule fois à la fin, puis le dire au coordinateur avec la liste des choix ci-dessous.

## Réponses de David aux cinq choix (27/12, 12:29 à 12:30 UTC)

| Choix | Réponse | Carte | Enregistrement |
|---|---|---|---|
| 1. Cinq armes à ligne décalée, p. 405 | Oui, lignes recalées, et l'outil signale la correction. **À coder** (elles sont hors catalogue) | `cmsg_0138SupwiELtLRfb2NgnUzFNS8DvrF5QpmsnyKYi7mre5f` | `cmsg_0138SupwiELtLRfb2NgnUzFNDYQ45gBLc2o5T59yHJzYwB` |
| 2. Fusils de chasse, trois tranches | Ordinaire, majeure, extrême, modifiable à chaque tir (déjà le cas) | `cmsg_0138SupwiELtLRfb2NgnUzFNMwvyJY17CzdvxgpyPZq9d7` | `cmsg_0138SupwiELtLRfb2NgnUzFNQZE7CojMR1nKqCgCmMoT5y` |
| 3. Explosifs, réussite extrême au lancer | Dégâts extrêmes pour toutes les victimes, case à décocher (déjà le cas, sauf sur un 01 : défaut n° 15) | `cmsg_0138SupwiELtLRfb2NgnUzFN7gCDQiaa3a4MGftjUKR2ex` | `cmsg_0138SupwiELtLRfb2NgnUzFNDp9Vp9TXb1ZAGUSUrUmaZu` |
| 4. Feu et armure | L'armure réduit les dégâts à chaque round (déjà le cas, sans test : effet n° 3 du rapport) | `cmsg_0138SupwiELtLRfb2NgnUzFN2P8gkbyx2wUi4stxVyWcUw` | `cmsg_0138SupwiELtLRfb2NgnUzFNQuLkpMLgMG2RDranRzpjLi` |
| 5. Créature sans Chance | Elle s'enflamme toujours, d'office et sans question. **Fait** | `cmsg_0138SupwiELtLRfb2NgnUzFNTb6W9gmLL5Ptso92Pi8x2M` | `cmsg_0138SupwiELtLRfb2NgnUzFNFqdQenFrv5unw9Q6HzADMP` |

## Briefs

Les briefs complets sont dans `E:/Outil MJ Warhammer/tmp/reprise-team/<nom>/prompt.md` et recopiés dans `tmp/cth/brief-lotN.md` des deux dossiers. À ajouter au lancement : messages de commit terminés par « Co-Authored-By: Claude Code », sans nom de modèle (un agent l'a remplacé une fois : à vérifier avant de pousser).

## Lancer un lot

Délégués (David, 27/12 à 10:52 UTC) : la clé API Gemini n'est plus utilisée, par personne ; « Gemini » veut dire Antigravity, par son abonnement. Passation à 30 % de contexte, un fil neuf par lot.

Antigravity, qui a fait les deux derniers lots en 20 à 25 minutes chacun : outil `agy_task`, `mode: auto`, modèle `gemini-4-neon-xhigh`, `timeout_seconds: 7200`, dossier du worktree. Lui dire de ne rien committer ; il ne peut pas lancer le navigateur dans `cthulhu-suites` (Edge refusé) : lancer soi-même le parcours, puis committer.

Compte Team dès 15 h, heure de Paris (limite atteinte le 27/12 à 10 h 40) ; s'il est à sa limite, sous-agents Sonnet ou Opus locaux avec le même brief, et le dire à David.

```powershell
powershell.exe -NoProfile -ExecutionPolicy Bypass -File "E:\Outil MJ Warhammer\tmp\reprise-team\lancer-cache.ps1" -Slug cth-lot3d -Workdir "E:\Outil MJ Warhammer\.claude\worktrees\cthulhu-suites" -Model opus
```

Attendre en tâche de fond avec `bash tmp/cth/attendre.sh cth-lot3d`, lire avec `node tmp/cth/lire.mjs cth-lot3d`.

## Choix faits, à montrer à David à la fin

- Surprise : trois choix en mêlée (ne réagit pas ; touche sauf maladresse ; 1 dé bonus). Un jet raté sans maladresse donne des dégâts ordinaires (appuyé par l'exemple p. 284).
- Dégâts minimaux : la limite vaut pour le coup entier, même sur une réussite extrême (livre muet). Feu compté avec la chaleur contre le polype.
- Arme à foudre : −3 dégâts par tranche de 100 m **entamée** ; au-delà de deux dés malus, un cran de difficulté (règle p. 101) ; le tir part avant la fonte.
- Feu sur le loup-garou : sans chiffre au livre, laissé au MJ.
- Fusils de chasse : difficulté des trois tranches absente du livre, par défaut ordinaire / majeure / extrême, modifiable au tir ; tir des deux canons non chiffré, donc non joué.
- Cinq armes à ligne décalée dans le livre, p. 405 (poing américain, shuriken, spray lacrymogène, torche, tronçonneuse) : lignes recalées avec l'accord de David, et signalées dans l'outil. Le shuriken n'est joué qu'une fois par round (cadence 2 au livre, lot 6) ; les 25 doses du spray ne sont pas décomptées ; le doublement des maladresses de la tronçonneuse n'a pas de seuil au livre, il est rappelé au journal.
- Autres armes laissées de côté, raison dans `TABLE_XVII_LAISSEES` (`cthulhu/armes-table-xvii.js`) : armes de lancer, « Étourd. », garrot, automatiques seulement, explosifs et armes lourdes. Les lots 4 et 6 doivent en reprendre une partie par `tools/cthulhu-table-xvii.mjs`, qui lit `tmp/cth/armes.json`.
- Lot 2 : une arme de David qui porte le même nom qu'une arme du tableau n'est jamais complétée. « Une balle et tir » refusé si le chargeur est plein ou la cadence fractionnaire. Un test libre ne coupe pas la visée (alerte au journal).
- Lot 3 : au-delà de deux dés malus, le plafond reste deux et le journal laisse le surplus au Gardien (le livre n'écrit le cran de difficulté que pour le tir automatique, p. 101 et 106). Deux prises sur la même cible : un dé malus chacune.
- Lot 4 : réussite extrême sur une zone, dégâts extrêmes pour tous par défaut (case à décocher) ; feu réduit par l'armure ; cible sans Chance : s'enflamme toujours (réponse 5, codée). Le livre est muet sur ces trois points, **confirmé par David** (réponses ci-dessus).
- Lot 5, silences ou lectures du livre : Tourmenter compte le round du lancement dans le 1D6 et l'impuissance se lève à la main ; Poussière de Suleiman, un PNJ est tenu pour humain sauf choix du MJ, et N doses demandent N rounds puis ND20 d'un coup ; Chant d'Hastur, rien n'est payé pendant les 3 rounds d'incantation et les pertes d'APP et de CON sont durables ; une opposition de POU perdue se montre sur la carte comme « Rater un sort » ; le Sortilège de Mort, une fois déclenché, continue après la mort du sorcier.
- Restent hors catalogue après le lot 4 : les cinq armes de la p. 405, trois armes de jet (boomerang, javeline, pierre), le garrot, et six automatiques attendues au lot 6 (Browning M1917A1, Lewis, Gatling, Minigun, Vickers, FN Minimi).
