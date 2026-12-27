# Rapport complet de contre-vérification — Lot 4 (explosifs, feu, « Étourd. »)

Commit vérifié : `3263fbb6` (base `94dd0e99`). Aucun fichier suivi modifié ; tous les scripts sont sous `tmp/verif/l4/`.

## 1. Attendus du Manuel du Gardien (vérifiés avant lecture du code)

Sources lues : `tmp/livre/gardien.txt` et PNG haute résolution (`tmp/verif/l4/p-062.png`, `p-063.png`, `p-102.png`, `p-104.png`, `p-106.png`, `p-112.png`, `tmp/verif/t-406.png` à `t-410.png`, `tmp/cth/p-307.png`, `p-340.png`).

- **Zone / Rayon (p. 404, 60, 96, 102, 107)** : rayon nominal = dégâts complets ; rayon doublé = ÷ 2 ; triplé = ÷ 4 ; au-delà = 0. Arrondi usuel CoC 7e : entier inférieur. Un seul jet de dégâts divisé avant protection propre à chaque cible, puis blessure grave et jet de CON propres à chacun. Lancer raté (p. 60) : tombe à côté, distance au gardien. Panne (p. 87, 102, 404) : le tir ne part pas, Chance interdite.
- **Feu (p. 404, 86-87, 305, 338, 339)** : test de Chance pour éviter de prendre feu (sans dépense de Chance) ; échec → dégâts minimums au round suivant, doublés chaque round jusqu'à extinction ; sans effet sur cible ininflammable ; cible sans Chance : choix du gardien. Polype volant (p. 305) : feu/chaleur/électricité = dégâts normaux. Loup-garou (p. 338) : immunisé sauf feu et argent. Momie (p. 339) : sensible au feu (« dégâts habituels »), demi-dégâts aux armes perforantes. Mi-go (p. 303) : dégâts minimums des armes perforantes (balles comprises).
- **« Étourd. » (p. 404, note 2 p. 408)** : la cible ne peut plus agir pendant les 1D6 prochains rounds (ou à la discrétion du gardien). Note 2 (Matraque électrique, Pistolet électrique uniquement) : « N'affecte que des cibles ayant une carrure de 2 ou moins » (le Câble électrique 220 V n'a pas l'appel de note 2 p. 405).
- **Table XVII (p. 405, 407-408)** : 19 armes ajoutées au lot 4 vérifiées colonne par colonne sur les PNG (`tmp/verif/l4/repro-extra.mjs`). Les 5 lignes décalées de la p. 405 (Poing américain, Shuriken, Spray lacrymogène, Torche enflammée, Tronçonneuse) sont laissées de côté avec raison explicite.
- **Restes du lot 3** : « Une balle et tir » (p. 100) tire les dés nets avec le dé malus ; deux prises posant un désavantage durable sur la même cible coexistent et se retirent indépendamment.

## 2. Défauts reproduits (hors les 12 points déjà connus de `brief-lot3d.md`)

### Bloquants / Critiques

1. **Crash `pageerror` non déterministe sur arme « Étourd. » pouvant tuer (`Câble électrique 220 V`, 2D8)** — `cthulhu/saisie-des.js:176`
   - `planDegats` sonde `resoudreEnAttente` avec `Math.random()` : si la sonde tire ≥ 13 sur 2D8 (mort d'une cible à 12 PVmax), le champ `#res-degats-etourdissement` (1D6) n'est pas créé ; dès que le MJ saisit des dégâts non mortels (ex. `4`), `evaluerJetConBlessure` (`majResCon`) et `Résoudre` lèvent `RangeError: Jet manquant pour 1D6 (saisie requise)` (et réciproquement exigent un 1D6 inutile si le MJ saisit un coup mortel). En plus, toute arme `etourdit` ayant `1D6` dans ses dégâts ou son Impact déclenche un champ `1D6` fantôme même si `dureeEtourd` est choisie ou la carrure dépasse `carrureMax`.
   - Repro : `node tmp/verif/l4/repro.mjs` (tests 7 & 8) et `node tmp/verif/l4/browser-verif.mjs` (test 4 : `pageerror` déclenché deux fois dans Edge).

2. **Blocage complet de l'écran dès que tous les survivants sont étourdis** — `cthulhu/app.js:737,790`
   - `peutAgir` retourne `false` si `p.etourdi`. Dès que tous les participants vivants sont étourdis (ou étourdis + inconscients), `personneNePeutAgir` vaut `true` et `app.js:790` supprime le bouton `#fin-tour` en affichant « Tous les participants sont inconscients, mourants ou morts ». Impossible d'avancer au round suivant pour laisser expirer l'étourdissement ou jouer le feu.
   - Repro : `node tmp/verif/l4/browser-verif.mjs` (test 4) et `node tmp/verif/l4/repro-extra.mjs` (test G).

3. **Crash `RangeError` sur `viser` ou `renvoyerCreature` en fin de round quand un participant en feu subit une blessure grave au round suivant** — `cthulhu/rencontre.js:985,1685`
   - `viser` appelle `passerTour(s)` et `renvoyerCreature` appelle `sauterInactifs(s)` sans transmettre `des` ; si cela ouvre le round suivant et que `bruler` déclenche une blessure grave, le moteur lève `RangeError: Jet de d100 manquant (blessure grave par le feu : saisie requise)`.
   - Repro : `node tmp/verif/l4/repro.mjs` (test 14).

### Majeurs (fidélité au livre et logique moteur)

4. **Note 2 (carrure ≤ 2) : Matraque et Pistolet électriques infligent quand même 1D3 de dégâts aux cibles de carrure > 2** — `cthulhu/rencontre.js:1224-1226`, `cthulhu/app.js:720` — **Gardien p. 408 note 2**
   - Le livre dit « N'affecte que des cibles ayant une carrure de 2 ou moins ». `infligerDegats` applique `appliquerDegats` avant que `etourdir` ne rejette la carrure > 2 (Titan carrure 3 perd 3 PV), et `app.js:720` affiche quand même `#res-duree-etourd` contre Polype volant (carrure 6).
   - Repro : `node tmp/verif/l4/repro.mjs` (tests 1a, 1b) et `node tmp/verif/l4/browser-verif.mjs` (test 5).

5. **Panne ignorée en mêlée sur Câble électrique (panne 95) et Matraque électrique (panne 97), et Chance rachetable sur une panne** — `cthulhu/rencontre.js:250-285` — **Gardien p. 87, 102, 404-405**
   - `attaquerMelee` ne teste jamais `arme.panne`. Sur un jet de 95 avec Câble électrique (panne 95, comp. 60), `enAttente.panne` reste `undefined`, `coutChance` autorise l'achat en Chance (35 pts, interdit p. 87) et en `sansReaction` le coup touche et étourdit la cible.
   - Repro : `node tmp/verif/l4/repro.mjs` (test 2).

6. **Lance-flammes, Cocktail Molotov et Pistolet lance-fusées traités comme « armes perforantes » contre Momie (÷ 2) et Mi-go (dégâts minimums)** — `cthulhu/regles.js:378-380`, `cthulhu/armes-table-xvii.js` — **Gardien p. 303, 339, 407-408**
   - Leur `(E)` de la Table XVII pose `empalante: true`, que `modificateursCible` lit comme « arme perforante » : un Lance-flammes (jet 10) sur une Momie (armure 2) est divisé par 2 (`÷ 2 (armes perforantes) = 3 PV` au lieu de 8), contredisant p. 339 (« les momies égyptiennes sont particulièrement sensibles au feu. S'il inflige ses dégâts habituels… »), et réduit à 2 PV sur un Mi-go (p. 303).
   - Repro : `node tmp/verif/l4/repro.mjs` (tests 4 & 5).

7. **Armes électriques (Câble 220 V, Matraque, Pistolet) sans `natures: ['electricite']` : dégâts minimums contre le Polype volant** — `cthulhu/armes-table-xvii.js:12,21,23` — **Gardien p. 305**
   - Le livre (p. 305) précise que les attaques basées sur l'électricité infligent des dégâts normaux au Polype volant. Faute de `natures: ['electricite']`, le Câble 220 V (2D8) ne lui fait que 2 − 4 = 0 PV.
   - Repro : `node tmp/verif/l4/repro.mjs` (test 3).

8. **Loup-garou (immunisé sauf feu/argent) étourdi par Matraque/Câble/Pistolet électriques malgré 0 dégât (immunisé)** — `cthulhu/rencontre.js:1224-1226` — **Gardien p. 338**
   - `infligerDegats` appelle `etourdir` (et `enflammer`) sans vérifier si la cible était immunisée contre l'arme (`d.immunise`). Un Loup-garou (0 PV perdu, immunisé) est quand même étourdi 1D6 rounds.
   - Repro : `node tmp/verif/l4/repro.mjs` (test 17).

9. **`resoudreZone` perd les `natures` cochées par le MJ** — `cthulhu/rencontre.js:1289-1290`
   - `tirer` enregistre `e.natures` (ex. `['feu']` ou `['enchantee']`) sur la dynamite, mais `resoudreZone` appelle `infligerDegats` sans `natures: e.natures`. Un Bâton de dynamite coché « feu » fait 0 PV (immunisé) au Loup-garou.
   - Repro : `node tmp/verif/l4/repro.mjs` (test 6).

10. **Feu (`bruler`) ne fait pas lâcher les prises quand la brûlure tue, assomme ou blesse gravement le tenant** — `cthulhu/rencontre.js:1373-1388` — **Gardien p. 94**
    - `bruler` appelle `subirDegats` directement sans `lacherPrises`. Un participant tué par le feu au début du round maintient indéfiniment sa prise et son désavantage sur sa victime.
    - Repro : `node tmp/verif/l4/repro.mjs` (test 13).

11. **Durée d'« Étourd. » : cible qui n'a pas encore agi dans le round perd N+1 tours ; un second étourdissement peut raccourcir le premier ; cible étourdie peut encore rendre les coups / esquiver** — `cthulhu/rencontre.js:1324-1335` — **Gardien p. 404**
    - `jusqua: state.round + duree` fait sauter le reste du round courant + `duree` rounds complets (pour `duree = 1`, Bruno saute R1 et R2 et n'agit qu'au R3). Un 2e coup de 1 round écrase un étourdissement de 5 rounds (`jusqua` 6 → 2). Et en mêlée, une cible étourdie peut toujours `rendre` les coups (reproduit dans le navigateur).
    - Repro : `node tmp/verif/l4/repro.mjs` (test 11) et `node tmp/verif/l4/browser-verif.mjs` (test 4).

12. **Riposte en mêlée et maladresse dans la mêlée ignorent `dureeEtourd` et `feuMJ`** — `cthulhu/rencontre.js:601,1408-1410,1454`, `cthulhu/app.js:786`
    - En riposte (mêlée ou manœuvre) avec arme `etourdit` ou `enflamme`, `choix` n'est pas transmis à `infligerDegats` (`dureeEtourd: 4` ignoré, `1D6` tiré ; `feuMJ: true` ignoré). Sur maladresse dans la mêlée avec arme `enflamme` touchant un allié sans Chance, `feuMJ` n'est pas exigé (`!prevu.allie`). Et `app.js:786` passe `c` (défenseur) à `rendreChoixEffets` au lieu de `planRes.victime`.
    - Repro : `node tmp/verif/l4/repro.mjs` (tests 9 & 10).

13. **Chance dépensée pour rien sur une explosion** — `cthulhu/rencontre.js:1045-1052,1066`
    - `empreinteCoup` ignore `zoneExtreme: false` et `e.zone` déjà posée : Alice dépense 8 pts de Chance pour passer à Extrême alors que `zoneExtreme: false` (dégâts inchangés), ou 10 pts sur un lancer raté dont la zone est déjà choisie (aucun effet).
    - Repro : `node tmp/verif/l4/repro.mjs` (tests 15 & 16).

### Moyens (UI, cohérence d'état et règles secondaires)

14. **Affichage « portée null m » dans Préparer pour toutes les armes `FOR/3 m` et `Sur place`** — `cthulhu/app.js:308`
    - `ligneArme` écrit `portée ${a.portee} m` sans fallback sur `a.porteeTexte` : Bâton de dynamite, Grenade, Molotov, Mines, C-4, Bombe tuyau et Détonateur affichent littéralement `portée null m`. De plus, `formulaireArme` n'a aucun champ pour `rayon`, `enflamme`, `etourdit`, `carrureMax`, `surPlace`.
    - Repro : `node tmp/verif/l4/browser-verif.mjs` (test 1).

15. **Critique (01) sur zone : case `#zone-extreme` absente ; très longue portée (extrême ≠ critique) étiquetée « Empalement » à tort** — `cthulhu/app.js:707`, `cthulhu/saisie-des.js:236` — **Gardien p. 100, 404**
    - `app.js:707` teste `=== R.NIVEAU.EXTREME` au lieu de `>=` : sur un 01 critique, le Gardien ne peut plus décocher les dégâts extrêmes. À très longue portée (extrême non critique), `planZone` étiquette le champ `Empalement` alors que les dégâts sont ordinaires.
    - Repro : `node tmp/verif/l4/browser-verif.mjs` (test 2) et `node tmp/verif/l4/repro.mjs` (test 22).

16. **Zone UI : panne 99 affiche `#tir-mecanisme` inutile ; maladresse mêlée affiche `#tir-allie` ignoré ; saisie sur ligne non cochée effacée** — `cthulhu/app.js:703,779,1291`, `cthulhu/rencontre.js:1273`
    - Sur panne 99 d'une dynamite (ou 93 d'un lance-flammes), `app.js:779` propose « cartouche défectueuse / enrayement » que `resoudrePanne` ignore. Sur maladresse dans la mêlée (96 < 99), `allieTouche` est posé et affiché mais ignoré par `resoudreZone`. Saisir une distance/tranche avant de cocher la cible l'efface immédiatement au re-rendu (`garderChamps` ne garde que `[id]`).
    - Repro : `node tmp/verif/l4/browser-verif.mjs` (test 2) et `node tmp/verif/l4/repro.mjs` (test 30).

17. **État non nettoyé à la mort / renvoi : badges `brûle depuis` (+ bouton `Éteindre`) et `étourdi` affichés sur un mort ; journal « n'est plus étourdi » après la mort** — `cthulhu/rencontre.js:1338-1344,1393`, `cthulhu/app.js:642-643`
    - `finirEtourdissements` ne vérifie pas `p.etat === 'mort'` (une goule renvoyée loggue « Goule n'est plus étourdi » 2 rounds après). Un personnage mort du feu garde son badge et son bouton `Éteindre` dans `#participants`, et `eteindre` passe outre `decisionEgalite` et fonctionne sur un mort.
    - Repro : `node tmp/verif/l4/repro.mjs` (tests 12 & 21) et `node tmp/verif/l4/browser-verif.mjs` (test 3).

18. **Engins « Sur place » (mines, C-4, détonateur) donnent +50 DEX ; `declencher` ne perd pas la visée et accepte un auteur mort ; Mortier 81 mm / Canon de marine (Cad. 2) bloqués à 1 tir sans note ; arme perso rayon+feu confond Chance et CON** — `cthulhu/rencontre.js:138,1309`, `cthulhu/armes-table-xvii.js:79,88`, `cthulhu/saisie-des.js:245` — **Gardien p. 100, 407-408**
    - `commencerRound` n'exclut que `Arcs` et `Lancer` du +50 DEX (Mine antipersonnel donne +50 DEX). `declencher` ne vérifie ni `peutAgir`/`attaquePerdue` ni `perdreVisee`. Mortier 81 mm et Canon de marine ont `Cad 2` dans la Table XVII mais `capacite: 1` sans avertissement dans `notes`. Sur une arme personnalisée `rayon + enflamme`, `evaluerZone` traite tout `d100` (dont Chance) comme un jet de CON.
    - Repro : `node tmp/verif/l4/repro.mjs` (tests 19, 20, 23, 25).

## 3. Ce qui a été vérifié et est conforme

- **Invariants cas ordinaires vs base `94dd0e99`** : `node tmp/verif/l4/comparer-base.mjs` — résultats strictement identiques sur tir ordinaire, Chance, Goule (revolver, arc, arme à foudre), fusil de chasse sur Momie, mêlée empalement, manœuvre simple, foulée, Loup-garou (immunité, argent, régénération).
- **Compatibilité réserve & rencontre pré-lot-4** : `node tmp/verif/l4/repro.mjs` (test 26) — valeurs modifiées par le MJ préservées, arme personnalisée `lance-flammes` non écrasée, rencontre avec `desavantage` objet et `saisiPar` chaîne jouable.
- **Annulation / rétablissement (`seance.js`)** : `node tmp/verif/l4/repro-extra.mjs` (test B) — undo/redo propres sur feu, brûlure de début de round et extinction.
- **Table XVII colonnes numériques** : 19/19 armes ajoutées conformes aux colonnes imprimées des PNG p. 405, 407, 408 (`repro-extra.mjs` test A), sauf les effets non modélisés cités ci-dessus (natures électricité, Cad 2 sur Mortier/Canon de marine, Cap Var. non signalé sur Matraque).
- **Projection carte v3** : `repro.mjs` (test 24) et `repro-extra.mjs` (test H) — 3 `fx.attack` valides au schéma v3 (y compris auto-cible), `causesDesMorts` = `dismemberment` sur cible #1 et cible #2, marqueurs `stunned` et `ablaze` envoyés et vidés à la mort.
- **Restes du lot 3** : `#tir-foulee` tire bien le dé malus au bouton « Lancer » ; deux prises `malus` ou `bonus` sur la même cible coexistent et `Lâcher`/`seLiberer` sur l'une laisse l'autre (moteur et navigateur).
- **Arrondis zone ÷ 2 et ÷ 4** : `Math.floor` avant soustraction d'armure vérifié sur `1..11` (`repro.mjs` test 29).

## 4. Tests creux (mutation testing sous `tmp/verif/l4/mut` et `mut2`)

Scripts : `node tmp/verif/l4/run-mutants.mjs` (24 mutants sur les 4 fichiers de tests du lot 4) et `node tmp/verif/l4/run-mutants-cth.mjs` (vérification sur l'ensemble des tests unitaires `tests/unit/cthulhu/`).

**11 effets cassés laissent 100 % des tests unitaires du lot 4 (et tous les tests fonctionnels de `tests/unit/cthulhu/`) VERTS** :
1. `explosifs-feu-etourdissement.test.mjs:192` — Retirer `'feu'` de `NATURES_NON_PHYSIQUES` (`regles.js:363`) : le test nommé « pour le polype (pas de dégâts minimaux) » n'appelle jamais `resoudreEnAttente` sur le polype (`assert.ok(polype)` seulement) !
2. `explosifs-feu-etourdissement.test.mjs:92` — Routage de la panne 99 dans `resoudreZone` avant `resoudrePanne` (`rencontre.js:1404`) : le test ne coche pas de cible sur la panne et teste `/ne part pas/` déjà écrit par `tirer`.
3. `explosifs-feu-etourdissement.test.mjs:147` — Ignorer `m.armure` dans `bruler` (`rencontre.js:1382`) : aucun test de brûlure avec armure > 0.
4. `explosifs-feu-etourdissement.test.mjs:192` — Ne plus passer `natures: ['feu']` dans `bruler` (`rencontre.js:1380`) : aucun test de brûlure de début de round sur Loup-garou ou Polype.
5. `explosifs-feu-etourdissement.test.mjs` — Supprimer `jetChance: true` de `evaluerJetConBlessure` (`saisie-des.js:220`) : aucun test unitaire ne vérifie la prédiction du jet de Chance du feu (seulement `browser-verif.mjs`, même pas `cthulhu-rencontre.browser.mjs` qui tire sur un PNJ sans Chance !).
6. `carte-effets.test.mjs` — Supprimer `case 'attaqueZone'` (`projection-carte.js:159`) : aucun test d'envoi carte d'une explosion multi-cibles.
7. `carte-effets.test.mjs` — Supprimer `const zone = faits.find(...)` dans `causesDesMorts` (`projection-carte.js:189`) : aucun test de mort sur la 2e cible d'une explosion.
8. `carte-effets.test.mjs` & `table-xvii.test.mjs` — Remplacer les dessins automatiques `bomb`/`flamer`/`shock` des armes du lot 4 par `slugs` (`effets-carte.js:30-32`) : aucun test ne vérifie les dessins automatiques des nouvelles armes.
9. `explosifs-feu-etourdissement.test.mjs` — Casser `estArmeAFeu` (`regles.js:357` → `arme?.type === 'feu'`) : aucun test ne vérifie que la Goule ne divise pas par 2 les explosifs/feu/étourd.
10. `explosifs-feu-etourdissement.test.mjs` — Retirer `'Lancer'` de l'exclusion du `+50 DEX` (`rencontre.js:138`) : aucun test d'initiative sur dynamite/grenade/Molotov.
11. `prises-multiples.test.mjs` — Plafonner `bonus` à 1 sur deux prises `desavantage: 'bonus'` (`rencontre.js:409`) : seuls les désavantages `malus` sont testés.

*(Note : le 12e mutant de `run-mutants.mjs` — suppression du dé malus de `foulee` — reste vert dans les tests du lot 4, mais est bien tué par `manoeuvres-lot3c.test.mjs` et `cthulhu-rencontre.browser.mjs`.)*

## 5. Ce qui n'a pas pu être vérifié

- Interaction réseau / synchro multi-onglets / vraie fenêtre RPG Map Display connectée (hors périmètre « pas de réseau » ; liaison carte vérifiée par canal factice + `validerMessage` v3).
- Les 5 armes décalées de la p. 405 (dont Torche enflammée et Spray lacrymogène) sont exclues du catalogue ; vérifié seulement leur présence dans `TABLE_XVII_LAISSEES`.
- Dans `mut2`, le test statique `CA26` de `projection-carte.test.mjs` échoue sur la copie hors racine car il lit les chemins relatifs du dépôt (les 11 survivants ont été confirmés sans aucun échec fonctionnel).

## 6. Verdict

**À corriger** (3 bloquants/crashs dont 2 reproduits dans le navigateur, 10 défauts majeurs de règles/moteur, 5 défauts moyens UI/état, et 11 mutations non couvertes par les tests unitaires).
