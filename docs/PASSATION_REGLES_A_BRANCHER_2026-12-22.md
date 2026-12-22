# Passation : brancher les règles choisies par David (22/12/2026)

À lire avec `TRI_REGLES_NON_BRANCHEES_2026-12-22.md`. Aucun code de ce lot n'est commencé.

## État

- Dossier `E:\Outil MJ Warhammer`, branche locale `claude/lot3-tests-vrai-code`, **jamais poussée** : lot 3 (`316a5949`), Peur et immunité (`f4ec0c61`), tri (`0d5d5675`), puis cette passation. Arbre propre.
- Suite complète verte sur `f4ec0c61` (8 931 + 836 tests, `tests/browser-index.mjs` PASS).
- Rien en ligne sans l'accord de David. Tout partira avec la prochaine mise à jour de l'outil ; la version ne monte qu'à ce moment-là.
- Carte, lot 4 : demande de fusion https://github.com/Ethoril/rpg-map-display/pull/2, vérification GitHub verte. **Ne pas fusionner** sans l'accord de David. Après fusion, passer sa ligne de `docs/ETAT.md` à « en ligne ».

## Choix de David (cartes du 22/12, rapportés par le coordinateur)

- Règles 1 à 4 : « Les quatre ». Règle 5 (gabarits) : déjà décidée. Règle 6 : « Oui ou peut-être », à brancher. Règle 7 : « Automatiser l'effet ». Règle 8 : « Oui ou je ne sais pas », une ligne de rappel.
- Règles 9 à 16 (retraits) : **pas de réponse, ne pas y toucher.**

## Textes vérifiés et critères d'acceptation

« Livre » = livre de base V5 v3, texte dans `tmp/reprise-team/traits-d13/lb3.txt` (`lb.txt` est la version 2, à ne pas citer). Suppléments dans `tmp/reprise-team/traits-inventaire/tmp/autres/`.

1. **Ralliement** (livre p. 169, `previewLeadershipRallyAllies`, `v5-effects.js`). Action gratuite, interdite à un meneur Brisé. Test de Commandement réussi : 1 Brisé retiré, plus 1 par DR après le premier, à répartir entre alliés. Vu à l'écran : choix des alliés, budget affiché, refus au-delà, annulation en une fois.
2. **Intimidation** (livre p. 169, `previewCombatIntimidation`, `v5-talent-psychology.js`). Action, Test opposé au Calme. Réussite : Peur 1, plus 1 par DR après le premier, envers l'intimidateur ; un immunisé n'a rien. Groupe : Difficulté Difficile (−2 DR). **Écart à corriger dans le code écrit** : face à un ennemi bien commandé, le livre oppose le **Commandement** du chef (« Opposed by the Leadership Skill of whoever is in charge »), alors que `groupIntimidationDefenceSl` parle de son Calme. Foule désorganisée : le plus faible Calme.
3. **Monture non dressée** (livre p. 363, `untrainedMountDisadvantage`). Désavantage à tous les Tests en combat sur une monture sans Dressé (Guerre). Le livre le redit p. 157, avec une portée un peu différente : « Apply Disadvantage to every Test involving them, and most likely they will simply flee regardless of the rider's wishes » (rappel p. 168). La fuite probable reste au MJ, en rappel. Le dressage peut être imprimé ou coché en Trait facultatif (`optional-traits.js`). Un PJ dont la monture n'est pas renseignée n'est pas pénalisé.
4. **Craintif** (livre p. 361 : « they receive +1 Broken Conditions » ; dressages Magie et Guerre p. 363 ; `previewSkittishReaction`). Bouton avec deux déclencheurs, bruit violent et magie visible ; 1 Brisé, sauf dressage adapté. La v2 disait +3 : ne pas la suivre.
5. **Gabarits** (livre p. 353-354, `bestiary-templates.js`). Bouton qui applique un gabarit à un profil ; erreurs et rappels du calcul affichés ; profil d'origine intact.
6. **Scission** (Enemy in Shadows Companion p. 84, `planSplit`). « If the creature suffers a Critical Wound, or loses all its Wounds, it splits in half and is replaced by two Blue Horrors, both of which are unwounded. » L'Horreur rose est retirée et deux Horreurs bleues intactes entrent, dans son camp, en une commande annulable.
7. **Effets à la mort** (`planDeathTriggers`, `creature-states.js`). Les pages sont maintenant contrôlées sur le texte :
   - Squig colossal, Empire in Ruins Companion **p. 63** : conforme. Toute personne à moins de 3 mètres : Esquive (+0), sinon 2d10 Blessures réduites par Endurance et armure, minimum 1. Le code écrit dit « tout **engagé** à trois mètres » : le livre dit « Anyone within 3 yards ». **À corriger** : le MJ désigne les présents, engagés ou non.
   - Necrofex Colossus, même livre **p. 64** : conforme. 3d10 zombies qui attaquent tout être vivant proche. Le livre ne donne ni leur camp ni leur placement : au MJ.
   - Gardien élémentaire, Middenheim **p. 115** : conforme. Retour en 1d10 jours, sauf précautions. Automatiser = tirer et noter le délai ; les précautions restent au MJ.
   - Inta-Dapesht, Rough Nights & Hard Days : conforme, mais **p. 65** et non 66 comme le note `BESTIAIRE_INVENTAIRE.json` (`E0-T-286` ; 66 est la page du PDF). Retour après 8 heures avec toutes ses Blessures, seulement si la mort vient d'Instable.
8. **Fuite !** (livre p. 120, `previewV5FleeTalentDisengageMove`). « If you Disengage from combat, you may immediately make an extra Move ». Une ligne dans le résultat d'un Désengagement réussi donne la distance ; rien n'est déplacé.

## Où brancher

- Boutons de Traits : `js/core/store/api-trait-buttons.js` (modèle : `applyCreatureEncounter`, `enterTraitFrenzy`, avec demande de Test et réponse) et `js/ui/creature-states-block.js`. Une commande nouvelle du Store change `tests/fixtures/store-golden.json`.
- Désengagement : `js/core/store/api-engagements.js` et la barre d'actions `js/ui/workspace/plateau.js`.
- Mort et critique : `js/core/trait-effects.js`. Bibliothèque : `js/ui/bestiary-library.js`.
- Case de dé et bouton « Lancer », comme partout.
- Dès qu'une capacité est jouée, retirer son rappel : `creatureAbilityReminders` (`creature-abilities.js`) garde exprès ceux de « T3 Déclencheurs de mort ».

## Ordre conseillé

3, 4 et 8 ; puis 1 et 2 ensemble ; puis 6 et 7 ; puis 5. Un commit par groupe.

## Pour chaque règle

Test rouge d'abord, effet cassé exprès pour voir le rouge, contrôle au navigateur du bouton (sous `timeout 120`), page citée dans le code. À la fin : suite complète une fois, contre-vérification indépendante (code, puis fidélité aux livres), compte rendu à David.

## Reprise

```
git -C "E:\Outil MJ Warhammer" status -sb
git -C "E:\Outil MJ Warhammer" log --oneline -5
```
