# Relevé des fonctions de l'écran de Cthulhu (CA5)

28/12/2026. Ancien écran : `cthulhu/app.js` et `index.html` de `main` 4.22.1. Comparaison mécanique des identifiants, actions, attributs `data-*`
et libellés des deux versions, puis comptage dans le navigateur de ce qu'il faut ouvrir avant chaque commande (rencontre de trois participants, round 1).

**Résultat.** Aucune commande perdue. Sur les commandes de Jouer : 33 sans rien ouvrir, 96 après une ouverture, 13 après deux (réglages rares). Jamais plus.

| Fonction de l'ancien écran | Où elle est maintenant | À ouvrir |
|---|---|---|
| Tour en cours, « Fin du tour » (devenu « Tour suivant »), dés du passage de tour | barre du haut ; dés dans « À décider » | 0 |
| Terminer la rencontre ou la scène | barre du haut | 0 |
| Abandonner la rencontre ou la scène | menu « ⋯ » | 1 |
| Jeu, thème, sauvegarde, versions, mise à jour | menu « ⋯ » | 1 |
| Ordre du round, PV, SAN, état | frise | 0 |
| PM, Chance, DEX du round, marques, effets subis, folie | fiche (clic sur la frise) | 0 pour celui qui agit, 1 pour les autres |
| Dégainer, sort prêt, recharger, lâcher, lever un couvert, éteindre, retirer un désavantage, fixer les PM, premiers soins | fiche | 0 ou 1 |
| Jet de CON d'un mourant, incantation interrompue, égalité, série en cours | « À décider » | 0 |
| Mêlée, tir, visée, manœuvre, sort | barre d'actions | 0 ou 1 |
| Dés bonus et malus du Gardien, plusieurs tirs | « + … » dans l'action | 1 ou 2 |
| Choix de la cible | cartouches, communs à toutes les actions | 0 |
| Test, test opposé, redoubler, Chance | « Test » (« Lancer » est devenu « Faire le test ») | 1 |
| Elle surgit, jet de SAN | « Horreur » | 1 |
| Effets de sorts en cours, récupérer les PM | « Magie en cours » | 1 |
| Engins posés, armes au sol, montrer sur la carte, marquer, renvoyer | « Autres » | 1 |
| Journal | « Journal » (dernière ligne lisible sur le bouton) | 1 |
| **Préparer** : compter, cacher, modifier, supprimer un profil ; PM et état d'un investigateur | réserve | 0 (« Corriger l'état » : 1) |
| Composer, scène d'enquête, nouvelle journée, récupérer les PM | « La rencontre » | 0 |
| Armes : créer, modifier, supprimer | case « Armes », remplacée par le formulaire pendant une modification | 0, ou 1 si un formulaire est ouvert |

Libellés changés : « dans la rencontre » → « présent », « cachée au départ » → « cachée », « Réserve de profils » → « Réserve ».
