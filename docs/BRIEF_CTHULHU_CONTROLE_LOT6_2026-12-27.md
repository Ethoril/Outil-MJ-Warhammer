# Brief : contrôle indépendant du lot 6 de Cthulhu (à lancer après l'écran, 6b)

Lecture seule, dossier `cthulhu-verif` posé sur le bon commit (`git checkout --detach`). Méthode : `tmp/cth/verif-commun.md`. Deux tours au plus. Verdict court : conforme, conforme sous réserve ou non conforme, avec fichier, ligne et page du livre.

1. Fidélité au Manuel du Gardien, p. 100-106, 119, 404-408, 410-411, face à `docs/BRIEF_CTHULHU_LOT6_TIRS_2026-12-27.md`. Piège : les résumés p. 103 et 411 rangent des malus sous « dés bonus » ; le texte p. 100-101 fait foi.
2. Catalogue : cadence, chargeur et modes de chaque arme à feu face à l'image des p. 405-407 ; les six automatiques entrées ; arme de même nom créée par David jamais modifiée (`completerDepuisDepart` reconnaît maintenant nom et catégorie : à examiner de près).
3. Moteur (`annoncerTirs`, `tirer` en série, `infligerSalve`, `verifierFinSerie`) : casser des effets, chercher le vert. Déjà fait par Claude : 13 effets, tous rouges sauf un sans portée (le plafond de deux dés est aussi tenu par `jetTest`).
4. Écran : tout dé demandé par le moteur a sa case, et inversement. Dans `cthulhu/app.js` : `rendreTir`, `majTirMode`, `majTirMetres`, `majApercuSerie`, `reglagesSerie`, `paramsTir`, champs « Cadence » du formulaire d'arme. À regarder de près :
   - Chance et allié touché pendant une série (aucun test d'écran propre à la série) ; explosion ou panne en pleine série ;
   - réglages gardés d'un test à l'autre : rien ne doit passer à un autre tireur, ni survivre à un abandon ou à « Annuler » ;
   - une arme du catalogue ouverte puis enregistrée par le formulaire sans changement garde tous ses champs ;
   - l'aperçu « Test à venir » (joué sur une copie) dit la même difficulté et les mêmes dés que le test réel, extrême et critique compris ;
   - la salve par défaut quand il reste moins de 3 balles, ou quand les mètres perdus vident le chargeur ;
   - un seul dessin de tir envoyé à la carte par salve, contrat v3 inchangé.
   Déjà fait par Claude : 14 effets de l'écran cassés, tous rouges à la fin. Tests : `interface-lot6.test.mjs`, parcours `tirsAutomatiques`.
5. Deux petites retouches de la magie, dans `3a235f9f` (commit juste avant `1344bd1f`), que personne n'a relues : retirer « Sonné » à la main emporte « Aveuglé » de Tourmenter ; « Récupéré » est grisé pendant une action en attente.
