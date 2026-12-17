# Passation — Reikland Miscellanea (L31), 17/12/2026

## État
- Outil MJ : worktree `E:/Outil MJ Warhammer/.claude/worktrees/reikland`, branche locale `claude/project-thread-25mnbz` (base main c37f85c5, 4.8.0). Rien de poussé.
- Fait et contre-vérifié :
  - L31 au corpus (`docs/divin/DIVIN_CORPUS_LIVRES_COMPLEMENT.json`), V4, folio = page physique ; PDF et texte dans `E:/Projet Warhammer Ennemi Intérieur/tmp/catalogue-bibliotheque/{pdfs,text}/WFRP_Reikland_Miscellanea.*`.
  - Inventaire, plan, décisions du MJ : `docs/reikland/` (`DECISIONS_MJ.md` fait foi).
  - Lots A+B+C (Team, `tmp/reprise-team/reikland-sorts-abc`) : 49 sorts dans le miroir `Magie.csv` (449), le snapshot et `v5-spell-contracts.json` (449 contrats). Contre-vérification : 49/49 sorts (CN/Range/Duration), 9 sorts relus dans le livre dont la surpuissance de Girouette (p. 111), diff des tests = décomptes seulement, diff des registres divin/talents = empreintes seulement.
  - Le MJ a collé les 49 lignes dans l'onglet Magie de la feuille (rangées par Domaine). Description d'Allié de Wyssan réalignée mot pour mot sur la feuille (efe37c79).
  - Le « golden master du store » rougissait à cause de nos données (Team l'avait cru déjà rouge : faux, vert sur c37f85c5). Seul `referenceVersion` change dans les aperçus : instantané régénéré (`GOLDEN_UPDATE=1`).
- Tests ciblés verts : `tests/unit/magie/*.test.js` (un par un), `divin/audit-et-sources`, `divin/catalogue-et-miracles`, `referentiel/fiches-et-catalogue`, `refactor/store-golden`. Suite complète pas relancée depuis les derniers commits (Team : 8877 tests, seul échec le golden, corrigé depuis).

## Reste à faire
1. **Lot D (site)** : contrôle de l'affichage et de la recherche (plan §1 b) ; test `resolveSpellName('Cuisson éclair')` = `resolveSpellName('Flashcook')`.
2. **Lot E (fiches)** : worktree `E:/Projet Warhammer Ennemi Intérieur/fiches-reikland`, branche locale `claude/project-thread-25mnbz` (base origin/master, intacte). `node tools/refresh-fiche-catalog.mjs` puis `tools/sync-fiche-domain.mjs`, test `functions/test/fiche-catalog.test.mjs`. **Question en attente du MJ** : la feuille dit désormais « Domaine de Haute Magie » pour 4 sorts Slann (Déflagration mentale, Déracinement des montagnes, Ligne de terre, Ruine des cités) alors que le miroir de l'outil et le catalogue des fiches disent « Haute Magie » ; le rafraîchissement emporterait ce changement (le Type sert au coût en XP, `js/fiche/xp.js`). Ne pas toucher au dépôt principal des fiches (`ennemi-interieur-wfrp4`, sur la branche d'un autre fil).
3. **Reste du livre** (décision 8) : Trait Null, autres Traits nouveaux, objets (Skitter, Censer-Flail, Qualités Spiderborn et Warded), bestiaire : créatures et profils types seulement, pas de PNJ nommés (plan §2).
4. **Clôture** : `LOT3_MATRICE_CONTRATS_V5.md` laissée telle quelle (la régénérer change 39 lignes anciennes et rougit un test : dérive antérieure à signaler) ; suite complète ; notes de version à la main ; bump et push seulement sur feu vert du MJ.

## Reprise
- Brief Team : modèle `tmp/reprise-team/reikland-sorts-abc/prompt.md`, lancement `tmp/reprise-team/lancer-cache.ps1 -Slug <lot> -Workdir "E:\Outil MJ Warhammer\.claude\worktrees\reikland" -Model sonnet`, journal `run.log` en UTF-16.
- Vérification : `node --test tests/unit/magie/reikland-vents.test.js` (et les deux autres `reikland-*`).
