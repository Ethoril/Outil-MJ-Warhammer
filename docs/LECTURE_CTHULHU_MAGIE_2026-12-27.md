# Magie de Cthulhu : lectures du livre (27/12/2026)

Deux lectures indépendantes au moment de coder : Antigravity (auteur du code) et le compte Team, qui n'a vu aucun relevé. Les coûts, temps, oppositions, dégâts et durées chiffrés des 20 sorts de `cthulhu/sorts.js` ont été comparés champ par champ à la lecture de Team : **aucun écart de valeur**. Seules les notes en texte n'ont pas été comparées. Silence relevé par Team, tranché par l'autre lecture : la protection ne réduit pas les dégâts de magie (p. 96).

## Lecture d'Antigravity

Source : `tmp/livre/gardien.txt` et pages rendues depuis `tmp/livre/pdf/gardien.pdf` (`page PDF = page imprimée + 2`).
Comparaison systématique des 20 sorts avec `tmp/cth/sorts.json` et `tmp/cth/regles-cthulhu.md` §10. L'image tranche.

### Différences relevées

1. **Poussière de Suleiman — page erronée dans `sorts.json`**
   - Image (PDF 264) : le sort figure **p. 262** (p. 261 porte *Portails*).
   - `sorts.json` indiquait `"page": 261`. `regles-cthulhu.md` indiquait bien p. 262.

2. **Chant d'Hastur — version approfondie oubliée (p. 233-234)**
   - Image (PDF 235-236) : le sort commence p. 233 et se poursuit en haut de la **p. 234** avec un encadré **Version approfondie** (incantation possible de nuit même sans Aldébaran visible ; écho tissé dans un tissu jaune pour 20 PM → prochaine personne qui le touche subit les effets 10 rounds, test de POU chaque round pour y mettre fin).
   - `sorts.json` avait `"page": 233` et `"approfondie": null`. `regles-cthulhu.md` ne citait que la p. 233 sans mentionner la version approfondie.

3. **Déflagration Mentale — cheval sur deux pages (p. 238-239) et folie sans jet d'INT**
   - Image (PDF 240-241) : le sort commence au bas de la **p. 238** et se termine en haut de la **p. 239**. Les deux relevés ne citaient que la p. 238.
   - L'image précise que la victime perd 5 SAN et « tombe sous le coup d'une folie temporaire » directement en cas de succès du test opposé de POU (aucun test de SAN ni test d'INT mentionné pour cette folie).

4. **Poigne de Nyogtha — formulation du coût en PM (p. 260)**
   - Image (PDF 262) : « Le sorcier doit dépenser 1 point de magie pour initier le sortilège […] Pendant chaque round que dure le sortilège, le sorcier doit dépenser autant de points de magie que le double des dégâts infligés. »
   - `sorts.json` écrivait `"1 + le double des dégâts infligés ce round (à payer chaque round)"`, ce qui laissait croire que le 1 PM initial était repayé chaque round. En réalité, 1 PM à l'initiation, puis `2 × dégâts` à chaque round où le sort fait effet (y compris le 1er round si l'opposition est gagnée). `regles-cthulhu.md` était juste.

5. **Poing de Yog-Sothoth — contradiction interne texte vs exemple (p. 260)**
   - Image (PDF 262) : le texte parle d'« un test opposé entre sa CON et la FOR du sort », mais l'exemple juste dessous applique la règle des difficultés contre une opposition passive (p. 75) : « Les 4 autres points génèrent une FOR de 8D10 pour un résultat de 57. La cible rate un test majeur de CON (puisque la FOR du sort est au-dessus de 50) et sombre dans l'inconscience. »
   - Aucun des deux relevés ne signalait cet écart entre le texte et l'exemple (et la règle des limites humaines p. 79 : FOR du sort ≥ CON + 100 → impossible sans jet).

6. **Fusion de la Chair — chair morte omise dans `regles-cthulhu.md` (p. 240)**
   - Image (PDF 242) : deux lignes de coût distinctes — chair morte : `1 PM par tranche de 15 points de TAI ; 1D4 SAN` ; chair vivante : `5 PM par tranche de 15 points de TAI ; 1D6 SAN`.
   - `regles-cthulhu.md` ne citait que la chair vivante. `sorts.json` avait bien les deux.

7. **Atrophie d'un Membre — formulation de la portée (p. 232)**
   - Image (PDF 234) : « à moins de 10 mètres ».
   - `sorts.json` écrivait `"portee": "10 mètres"` (mais `"conditions": "Cible à moins de 10 m."`) et `regles-cthulhu.md` « ≤ 10 m ».

8. **Souffle des Profondeurs — chute au sol omise dans `regles-cthulhu.md` (p. 265)**
   - Image (PDF 267) : « elle tombe au sol et étouffe sous l'effet de l'eau de mer qui emplit ses poumons ».
   - `regles-cthulhu.md` omettait la chute au sol (pose de la marque « À terre »). `sorts.json` la mentionnait.

9. **Sortilège de Mort — durée implicite (p. 265)**
   - Image (PDF 267) : « Au troisième round, elle prend soudain feu et perd 1D10 points de vie immédiatement et les rounds suivants. » Le texte n'écrit pas littéralement « jusqu'à la mort » (même si « il est impossible d'aider la victime, celle-ci brûlant de l'intérieur »). `sorts.json` résumait en `"jusqu'à la mort"`.

10. **Terrible Malédiction d'Azathoth — perte de POU classée dans `degats` (p. 265)**
    - Image (PDF 267) : « elle perd 3D6 points de POU » (aucun dégât aux PV).
    - `sorts.json` rangeait `"3D6 POU perdus par la cible"` dans le champ `degats`.

11. **Tourmenter — récupération en deux temps (p. 265)**
    - Image (PDF 267) : « Les effets se poursuivent pendant 1D6 rounds, après quoi la cécité cesse. En 3D10 minutes, la cible a entièrement récupéré et peut agir à nouveau. […] 1/1D6+1 points de Santé Mentale. »
    - Conforme aux deux relevés (à noter : hors de combat 1D6 rounds en rencontre, récupération complète en 3D10 minutes hors combat, plus test de SAN 1/1D6+1).

### Sorts vérifiés sans écart entre image et relevés

- **Flétrissement** (p. 240, PDF 242) : conforme aux deux relevés. Note : le livre ne précise pas l'arrondi de `PM / 2` pour un nombre impair de PM (règle générale d'AdC 7e : arrondi à l'entier inférieur).
- **Immunisation** (p. 240, PDF 242) : conforme aux deux relevés.
- **Domination** (p. 239, PDF 241) : conforme aux deux relevés.
- **Fascination** (p. 240, PDF 242) : conforme aux deux relevés.
- **Instiller la Peur** (p. 240, PDF 242) : conforme aux deux relevés.
- **Invoquer la Brume de R'lyeh** (p. 257, PDF 259) : conforme aux deux relevés.
- **Mauvais Œil** (p. 259, PDF 261) : conforme aux deux relevés.
- **Signe Rouge de Shudde M'ell** (p. 264, PDF 266) : conforme aux deux relevés (l'en-tête place bien `1 point de vie par round` dans la ligne Coût ; maintien à 3 PM/round dès le round suivant).
- **Suggestion Mentale** (p. 265, PDF 267) : conforme aux deux relevés.

### Points de règles générales vérifiés sur les images (p. 164-165) et le texte (p. 79, 86-87, 96, 140, 227)

- **Protection et magie (p. 96)** : le livre tranche explicitement — « Notez qu'une protection ne réduit pas les dégâts des attaques par magie, poison, noyade, etc. » (aucune armure non magique ne compte par défaut, y compris *Immunisation* qui précise « contre les attaques non magiques », p. 240).
- **Coût sur échec du premier lancement et redoublement raté (images p. 164-165)** : confirmé par l'exemple de Matthew (p. 165) — le coût est payé dès la première tentative (même ratée), repayé au redoublement, puis en cas d'échec du redoublement le coût habituel (PM, SAN, POU) est payé **en plus** multiplié par un unique `1D6` (ex. 4 PM × 4 = 16 PM, 1D3 SAN × 4 = 4D3). L'excédent de PM passe en PV 1 pour 1 (blessure grave et jet de CON possibles).
- **SAN perdue par un sort et folie (image p. 165)** : l'exemple de Matthew (9 SAN perdus sur 4D3 → « Quand il se réveillera, la perte de Santé Mentale aura entraîné une folie ») confirme que la SAN perdue en lançant un sort passe par le chemin normal de SAN (seuil de folie temporaire ≥ 5 + jet d'INT, folie persistante ≥ 1/5 de la journée, folie permanente à 0).
- **Chance sur le premier lancement (p. 86-87)** : le livre n'exclut pas le test majeur de POU initial (test de caractéristique) de la dépense de Chance (hors maladresse et hors *Mauvais Œil*) ; il exclut en revanche explicitement toute dépense de Chance sur un **test redoublé** (p. 87) et sur une maladresse.
- **Maladresse au premier lancement (p. 79)** : une maladresse ne peut pas être redoublée ni annulée par la Chance.
- **Tables 1 et 2 des effets collatéraux (image p. 164)** : intitulés vérifiés mot pour mot sur l'image ; aucun des 20 sorts chiffrés (en version de base) n'invoque une divinité ni ne sacrifie de POU (les versions approfondies du *Signe Rouge* dépensent 5 ou 10 POU → `puissant: false` par défaut pour les 20 sorts de base, table commutable par le MJ à chaque redoublement raté).


## Lecture et contrôle du compte Team (magie, puis corrections de `6c11c7d8`)

### 1. Magie : silences et ambiguïtés du Manuel du Gardien (détail : sorts-lus.json, regles-lues.md)
- Premier lancement raté (p. 164) : « rien ne se passe » ; payé ou non, la phrase se tait. Le redoublement « repaie » et l'exemple p. 165 (« a déjà payé deux fois ») tranchent : payé.
- ×1D6 (p. 164-165) : la règle dit « multiplié », l'exemple relance le dé de SAN N fois (4D3). Il s'ajoute aux deux paiements déjà faits. Le POU est multiplié aussi, sans exemple.
- Tables collatérales : « moins puissants » contre « plus puissants » (dieu ou sacrifice de POU) ; le reste est laissé au Gardien. Une seule ligne de table.
- Chance : rien du tout sur le test de lancement, le redoublé, le 1D6, la table ou l'opposition de POU.
- Interruption (p. 165) : SAN et PM payés ; rien sur le POU, ni sur ce que devient le test de premier lancement, ni sur le seuil de distraction.
- Opposition de POU (p. 227) : rien sur le redoublement (interdit seulement pour Contrôler, p. 258). Gain de POU (p. 166) : « ou à 96 » vaut ≥ 96 ; rien sur le maximum de PM.
- Folie due au coût : seul l'exemple de Matthew l'applique. Pas de règle explicite.
- Sorts : Chant d'Hastur (jet ≤ POU une fois ou à chaque round ? fin si l'on cesse de payer ?) ; Flétrissement (SAN = PM/2, arrondi non dit) ;
  Fusion de la Chair, Instiller la Peur, Mauvais Œil (aucune opposition de POU écrite ; « si le sort réussit ») ; Poing de Yog-Sothoth (pas de dégâts chiffrés ;
  opposition CON/FOR contre « test majeur de CON » dans l'exemple ; 15 m coûtent 1 PM, donc une tranche entamée compte) ; Sortilège de Mort (aucune fin sinon l'opposition perdue) ;
  Poigne de Nyogtha (1D20 SAN une fois ou par round) ; Terrible Malédiction (POU perdu pour toujours ?) ; Tourmenter (« durée du sort » = 1D6 rounds ou 3D10 min ?) ;
  Suggestion Mentale (durée chiffrée seulement « sur un investigateur ») ; Immunisation seule parle d'armure (1D6 par PM, attaques non magiques). Portée non dite : Déflagration, Flétrissement, Fusion, Malédiction d'Azathoth.
- Sacrifice de POU : aucun des 20 sorts, sauf le Signe Rouge en version approfondie (5 ou 10 POU). Seule cette version tire donc la table « plus puissants ».

### 2. Les quatre corrections de 6c11c7d8 (script `jouer.mjs`, 61 constats ; mutations `muter.mjs`)
Jouées par l'écran : zone qui étourdit (1D6 par cible et durée choisie pour toutes, puis effacée ; cibles immunisée, tuée, trop massive ; S1, S2, S2b) ; panne de l'arc (97 et 100), de l'arbalète (96) et du shuriken (100) : ni cartouche ni enrayement, « ne part pas » ;
spray en mêlée avec dégâts et blessure grave : le moteur demande CON puis DEX, les valeurs vont chacune à leur jet (S4a, S4b) ; cible sans DEX, immunisée, « sans effet » : aucune case en trop, aucun dé manquant (S4c-e) ;
zone avec test de DEX, avec et sans dégâts : une DEX réussie retire le 1D6 de sa cible ; ordre CON, DEX, 1D6 par cible identique à l'écran et au moteur (S5, S5b) ; DEX 101 bloquée (S5c).
Mutations : 11 sur 12 font rougir `corrections-lot4-controle2.test.mjs` (1D6 sans cible, case de durée retirée, 1D6 non prédit, cartouche revenue, « long feu », ordre DEX/CON, case DEX nommée CON, DEX non lues, sonde toujours ratée).
Seule M5 (le focus rendu à la case en cours de frappe, app.js:513) reste verte. Elle n'a été vue que dans Edge, et le mini DOM ne la teste pas.

Écarts reproduits (aucun n'est introduit par 6c11c7d8) :
- Mineur, antérieur. cthulhu/app.js:891 : la case « d100 DEX » du spray est figée. Elle reste affichée quand les dégâts tuent la cible, et le moteur ne la demande pas (« inversement » non tenu).
  Repro : spray 1D6 sur une cible à 3 PV (CON 10, TAI 20), dégâts 6 → « tué sur le coup », la case DEX est toujours là (S4f). Gardien p. 408, note 3.
- Mineur. cthulhu/app.js:801 : dans une zone avec test de DEX, pas de case « sans effet » (note 3, p. 408 : humains et la plupart des animaux).
  Repro : arme perso rayon 3, « Étourd. », test de DEX, dégâts 1D6 ; tir réussi → pas de #res-sans-effet (`zone-sans-effet.mjs`). Le Gardien n'a que le choix de décocher la cible, et il lui retire alors les dégâts.

Verdict : conforme. Les quatre corrections tiennent en partie réelle et le test les garde. Les deux écarts mineurs ci-dessus sont à corriger quand on pourra.
