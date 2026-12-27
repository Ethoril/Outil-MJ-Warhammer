# Brief : écran du lot 4 et cinq armes de la p. 405 (à donner tel quel au délégué)

Tu travailles sur le module `cthulhu/` (L'Appel de Cthulhu 7e) de l'outil MJ de David. Lis d'abord `CLAUDE.md`. Français, phrases simples. Dossier : le dossier courant, branche `claude/project-thread-36jgik` ; n'en change pas, n'en sors pas. **Ne committe rien, ne pousse rien, aucun `git stash`, aucun `git checkout`/`restore`.** Un refus se signale, il ne se contourne pas. Pas de réseau.

**Livre** : Manuel du Gardien, seule source. Texte `tmp/livre/gardien.txt` (marques `=== PAGE PDF n (imprimée n-2) ===`), PDF `tmp/livre/pdf/gardien.pdf` (un tableau se lit sur l'image : `pdftoppm -r 130 -f N -l N -png ...`). Page 405 déjà rendue : `tmp/cth/p405-407.png`. Cite la page imprimée. Rien d'inventé : ce que le livre laisse au gardien devient un choix du MJ à l'écran ou une ligne au journal.

**Architecture** : `regles.js` = règles pures ; `rencontre.js` = état → nouvel état, dés injectés ; `saisie-des.js` = prédit les dés à saisir en rejouant le moteur : tout dé demandé par le moteur doit avoir sa case et son bouton « Lancer », et inversement ; `app.js` = interface ; `effets-carte.js`, `projection-carte.js` = envoi à la carte (contrat v3, ne pas le changer) ; `armes-table-xvii.js` est GÉNÉRÉ par `node tools/cthulhu-table-xvii.mjs` (modifie le générateur, jamais le fichier produit).
**Compatibilité** : un champ absent se lit comme vide, sans réécrire les données ; une rencontre ou une réserve enregistrée avant se charge et se joue ; une valeur changée par le MJ n'est jamais écrasée ; les armes déjà copiées dans la réserve profitent des nouveaux champs par le mécanisme de complétion existant.
**Résultat inchangé** pour tout ce qui n'est pas concerné.

**Méthode** : pour CHAQUE point, un test rouge d'abord, par le vrai chemin du jeu (la rencontre, pas la fonction seule), constaté rouge, puis le code, puis vert. Si un défaut annoncé ne se reproduit pas, ne change rien et dis-le. Corrige la cause, pas le symptôme. N'affaiblis aucun ancien test ; si l'un contredit le livre ou une décision ci-dessous, corrige-le et dis lequel. Tests dans `tests/unit/cthulhu/`. À la fin : `node --test "tests/unit/cthulhu/*.test.js"`, `node --test "tests/unit/cthulhu/*.test.mjs"`, `node --test "tests/unit/chapeau/*.test.mjs"`, tous verts. Jamais la suite complète. Le parcours navigateur, c'est moi qui le lance.
Ne touche ni à la version, ni au README, ni à `docs/`.

Réponse finale, 25 lignes au plus : pour chaque point, « rouge vu puis vert », « non reproduit » ou « non fait » avec la raison ; compte des tests ; anciens tests modifiés.

Rapport de référence : `docs/CONTRE_VERIFICATION_CTHULHU_LOT4_2026-12-27.md` (défauts numérotés 1 à 18, puis effets sans test 1 à 11). Ses numéros de ligne datent de `3263fbb6` : retrouve le code par `node tools/index-symboles.mjs <nom>`.

## A. Écran : défauts 14, 15 et 16

Section 2 du rapport, seulement ces trois numéros. Le reste (1 à 13, 17, 18) est fait.

- **14** : jamais « portée null m » ; afficher `porteeTexte` (« FOR/3 m », « Sur place »). `formulaireArme` reçoit les champs `rayon`, `enflamme`, `etourdit`, `carrureMax`, `surPlace` ; vides, ils ne sont pas écrits dans l'arme.
- **15** : la case « dégâts extrêmes » (`#zone-extreme`) apparaît aussi sur un critique (01) : une réussite critique est au moins extrême (p. 404 ; David : dégâts extrêmes pour toutes les victimes, case à décocher). À très longue portée, où seul le 01 donne les dégâts extrêmes (p. 404), le champ ne s'appelle pas « Empalement » si les dégâts sont ordinaires (`planZone`, `saisie-des.js`).
- **16** : sur la panne d'une arme de zone ou à feu sans choix utile, pas de « cartouche défectueuse / enrayement » si `resoudrePanne` l'ignore ; pas de `#tir-allie` ignoré sur une zone ; une distance saisie avant de cocher la cible survit au re-rendu.

## B. Effets sans test 6, 7 et 8 (section 4 du rapport)

Envoi à la carte d'une explosion à plusieurs cibles, cause de la mort de la deuxième cible, dessins automatiques `bomb`, `flamer`, `shock`. Pour chacun : test, effet cassé à la main, rouge constaté, code remis. Les huit autres effets sont couverts.

## C. Cinq armes de la p. 405 (David : lignes recalées, et l'outil signale la correction)

Lu sur l'image par Claude : après « Pistolet électrique », les noms sont imprimés plus haut que leurs valeurs. Les valeurs recalées, identiques au relevé `tmp/cth/armes.json` :

| Arme | Compétence | Dégâts | Portée | Cad. | Cap. | Panne |
|---|---|---|---|---|---|---|
| Poing américain | Corps à corps | 1D3+1+Imp | Allonge | 1 | — | — |
| Shuriken | Lancer | 1D3+Imp/2 (E) | 20 m | 2 | — | 100 |
| Spray lacrymogène (note 3) | Corps à corps | Étourd. (aucun dégât) | 2 m | 1 | 25 doses | — |
| Torche enflammée | Corps à corps | 1D6+Feu | Allonge | 1 | — | — |
| Tronçonneuse (note 4) | Tronçonneuses | 2D8 (E) | Allonge | 1 | — | 95 |

Par le générateur `tools/cthulhu-table-xvii.mjs` : retirer les cinq noms de `LAISSEES`, régénérer, adapter `table-xvii.test.mjs`. Chaque arme porte la note « Ligne décalée dans le livre (p. 405), recalée par l'outil avec l'accord du MJ ». Cette note doit se voir dans la liste des armes de « Préparer », pas seulement dans le formulaire (aujourd'hui `ligneArme` ne montre pas les notes).

Décisions de lecture :
- **Shuriken** : arme de tir (`type: 'feu'`, compétence Lancer), sans décompte des projectiles, comme l'arc (`tirSansRecharge`), pas de +50 DEX. Cadence 2 : note « l'outil n'en joue qu'un par round », comme le mortier ; le second jet est pour le lot 6.
- **Spray lacrymogène** : mêlée, comme le fouet (portée 2 m et 25 doses dites dans la note, non décomptées). Aucun dé de dégâts, donc aucune case de dégâts et aucun « 0 dégât ». S'il touche, la cible fait un test **extrême de DEX** (note 3, p. 408), avec sa case et son bouton « Lancer », sur le modèle du test de Chance du feu : réussi, aucun effet ; raté, « Étourd. » 1D6 rounds ou durée choisie, et le journal dit qu'elle est temporairement aveuglée. Efficace seulement contre les humains et la plupart des animaux : une case du MJ « sans effet sur cette cible ». Cible sans DEX : le MJ tranche avec cette même case.
- **Torche** : mêlée, `enflamme`, `natures: ['feu']`, sans Impact. Cible sans Chance : s'enflamme d'office (réponse 5 de David).
- **Tronçonneuse** : (E), panne 95 en mêlée (déjà jouée par le moteur : le coup échoue ; « le moteur cale ou la chaîne se bloque », note 4). Sur une maladresse, le journal rappelle « 2D8 au porteur (note 4, p. 408) ; les risques de maladresse sont doublés, le livre ne donne pas le seuil : au Gardien ». Sur une blessure grave infligée par elle, le journal dit « un membre est tranché (note 4) ». Rien d'automatique : le livre ne chiffre pas le doublement.
