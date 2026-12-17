# Reikland Miscellanea (L31) — plan d'intégration (proposition)

Rien n'est codé ni collé : ce plan attend les décisions du MJ (fin du document). Inventaire détaillé : `REIKLAND_INVENTAIRE.md` / `.json`. Lignes proposées pour la feuille : `csv/magie-reikland-sorts.csv` et `.tsv`.

Principes repris du projet : livre V4 converti au socle V5 (±10 → ±1 DR, Intermédiaire +0 DR, SL → DR, yards → mètres, Fortune → Chance ; les jets de table d100/d10 ne sont pas convertis — convention de `tools/tradition-contracts/magie-naturelle-aote3.mjs`) ; noms français proposés, jamais officiels ; Hedgecraft sans ingrédient exigé (principe de `tools/tradition-contracts/helpers.mjs`, rappel narratif seulement).

## 1. Les 49 sorts

### État des lieux
- 49 sorts décrits (p. 108-130) : 39 nouveaux, 10 variantes, 0 doublon ; 37 mécaniques, 12 narratifs ; 7 avec une surpuissance propre (« +DR »). Trois sorts cités sans description (Nepenthe, Part the Branches, Curse of Ill-Fortune) sont déjà dans l'outil : rien à faire.
- Répartition : 8 Vents (25 sorts : Bêtes 4, 7 autres Vents × 3) ; Hedgecraft 12 (tous NI 0) ; Witchcraft 12 (NI 4 à 16).
- Les 10 variantes (nom FR proposé → sort voisin de l'outil) : Préservation → Conservation ; Confort → Zone de Confort (Aqshy & Ghur) ; Flamme éternelle → Flamme Inextinguible ; Langue des oiseaux → Langue des Bêtes ; Girouette → Almanach ; Chambre forte de bois → Poches Profondes ; Éclat purificateur → Enlever la Saleté ; Mauvaise Volonté → Bonne Volonté (effet inverse) ; Fertilisation → Doigt Vert ; Bouillon de veille → Revigorer.

### (a) Moteur de l'outil
Fichiers touchés (aucun code de jeu hors de ces points) :
- **Nouveaux modules de contrats** dans `tools/tradition-contracts/` au gabarit `tradition(slug, name, canonicalName, book='L31', page, domain, type, …)` : `reikland-haies-sorcellerie.mjs` (24 sorts, domaines `hedgecraft` et `witchcraft`) et `reikland-vents.mjs` (25 sorts ; à vérifier au lot C que le gabarit accepte les clés de domaine des 8 Vents, sinon module séparé sur le modèle de `tools/v5-elven-spell-contracts.mjs`).
- **Registre** : une ligne par module dans `tools/v5-tradition-spell-contracts.mjs` (`TRADITION_SPELLS`).
- **Surpuissance propre** (7 sorts : Bête rétablie, Allié de Wyssan, Girouette, Chambre forte de bois, Rebouteux, Coagulation, Onirion) : entrées dans `tools/v5-overcast-specific.mjs`.
- **Génération** : `node tools/build-v5-spell-contracts.mjs` réécrit `js/data/v5-spell-contracts.json` (400 → 449 contrats, `sourceBook: 'L31'`). Le chargeur `js/core/v5-spell-contracts.js` n'a pas à changer (résolution par nom français ou nom anglais `canonicalName`).
- **Corpus** : L31 est déjà dans `docs/divin/DIVIN_CORPUS_LIVRES_COMPLEMENT.json` (commit eeb935c3).
- **Parité obligatoire** : `tests/unit/magie/catalogue-et-couverture.test.js` vérifie que NI, portée, cible et durée du miroir de la feuille égalent ceux des contrats, et fige « 400 » aux lignes 37, 51, 64, 78 et 117. Les modules doivent donc lire leurs valeurs d'en-tête dans le CSV du lot A (pas de ressaisie), et les lots A, B, C sont fusionnés ensemble ; le « 400 » passe à 449 par décision du MJ, c'est un décompte, pas une règle.

Automatisation proposée (contrat d'effet moteur / assisté avec saisie du MJ / rappel seul) :
| Niveau | Sorts |
|---|---|
| Effet moteur possible (états, soins, dégâts, modificateurs de test déjà connus du moteur d'effets) | Bête rétablie (soin BFM + DR), Cuisson éclair (+3 Dégâts, Sonné), Bourrasque (Enflammé −1/Round, À terre), Linceul de ténèbres (3 Aveuglé), Éclairer (Aveuglé), Coagulation (−Hémorragique, Exténué), Éclat purificateur (Blessures = Corruption), Vue de la Mort (Brisé), Voleur de destin (−1 Chance), Mauvaise Volonté, Malédiction du paria, Bijou de malheur, Feu de bivouac, Cœur vaillant, Bouillon de veille (modificateurs ou indicateurs d'état) |
| Assisté (effet partiel + saisie du MJ) | Retenir la main de la Mort, Juste salaire de la cruauté, Allié de Wyssan (Traits temporaires), Rigueur de l'acier (table de fin), Pierre brise-os, Bocal de douleur (Coup Critique fictif), Lien du pacte, Abîme miroir, Bannissement de Böl, Invocation innommée (table), Quête de l'attache, Fléau des esprits, Table rase (Dissipation), Rebouteux |
| Rappel seul (12 narratifs et le reste) | Appel sauvage, Préservation, Confort, Flamme éternelle, Langue des oiseaux, Girouette, Récit du métal, Sens du métal, Fermentation, Chambre forte de bois, Le récit des traces, Dégoût, Voile d'activité, Ombres de splendeur, Fertilisation, Onirion, Pacte des dieux, Pierre d'aimant, Sentier égaré |

Règles de domaine V4 (p. 108-115, 118-119) : le moteur gère déjà les règles de domaine V5 ; les règles V4 du livre ne sont **pas** reprises (voir décision 6).

### (b) Le site (affichage, recherche)
- **Bibliothèque › Références › sorts** : `js/ui/rules-view.js` et `js/core/reference-catalog.js` lisent `js/data/reference-snapshot.json` (`magic.spells`), régénéré depuis le miroir `js/data/reference-source-csv/Magie.csv` par `tools/generate-reference-catalog.mjs` : rien à coder, il suffit que le miroir contienne les 49 lignes.
- **Sélecteur de sorts des PNJ** : `js/ui/magic-list-picker.js` lit `getAllSpellContracts()` : les nouveaux sorts y apparaissent d'eux-mêmes ; la recherche par nom français ou anglais passe par `resolveSpellName` (`js/core/magic-lists.js`).
- **Autres lecteurs à contrôler au lot D** : `js/ui/reserve.js`, `js/core/json-profile-sheet.js`, panneau de magie du combat (`js/ui/resolution-panel/magic.js`). L'Ombre (`ombre/bibliotheque-sorts.js`, données `ombre/donnees/sorts-*.js`) a son propre catalogue : **non concerné**.
- Affichage de la source : « L31 p. n » (page imprimée = physique).

### (c) Feuille Google « Aides de jeu »
- **Onglet** : `Magie` (gid 0). **Colonnes** : Nom · Type · NI · Portée · Cible · Durée · Description (7 colonnes, comme l'en-tête du miroir `Magie.csv`).
- **Type** : les 10 chaînes utilisées existent déjà dans la feuille (Ghur - Ambre - Domaine de la Bête ; Shyish - Pourpre - Domaine de la Mort ; Aqshy - Rouge - Domaine du Feu ; Azyr - Bleu - Domaine des Cieux ; Chamon - Jaune - Domaine du Métal ; Ghyran - Jade - Domaine de la Vie ; Hysh - Blanc - Domaine de la Lumière ; Uglu - Gris - Domaine de l'Ombre ; Domaine de la Magie naturelle ; Domaine de la Sorcellerie). Ne pas les reformuler : la fiche s'en sert pour le coût en XP (`js/fiche/xp.js`, lignes 28-32).
- **Lignes à coller** : `docs/reikland/csv/magie-reikland-sorts.tsv` (49 lignes, sans en-tête, séparées par tabulations : elles tombent d'elles-mêmes dans les 7 colonnes). Le `.csv` (avec en-tête) sert à relire dans un tableur.
- **Procédure pour le MJ** : ouvrir l'onglet Magie, cliquer la première cellule vide de la colonne A sous la dernière ligne, ouvrir le `.tsv` dans un éditeur de texte, tout sélectionner, copier, **coller (Ctrl+V)** dans la cellule. Ne jamais passer par « Fichier › Importer » : il remplacerait ou décalerait les données. Vérifier ensuite 49 lignes de plus et aucune cellule commençant par « = » ou « + ».
- Après collage : mettre à jour le miroir `js/data/reference-source-csv/Magie.csv` du dépôt de l'outil (mêmes 49 lignes ajoutées à la fin, ou rafraîchissement par `tools/refresh-reference-catalog.mjs` sur la machine du MJ, qui a le réseau), puis régénérer le snapshot (`tools/generate-reference-catalog.mjs`).

### (d) Fiches (dépôt `ennemi-interieur-wfrp4`, lecture seule ici)
Fichiers touchés, tous produits par script et non à la main :
- `js/data/fiche-catalog.json` (liste `spells[]` : nom, type, cn, portee, cible, duree, desc ; `catalogVersion` recalculé) via `tools/refresh-fiche-catalog.mjs` (lit l'onglet Magie, réseau, côté MJ) ou `tools/recalculer-fiche-catalog.mjs` ;
- `functions/src/data/fiche-catalog.json` (copie) via `tools/sync-fiche-domain.mjs` ;
- tests : `functions/test/fiche-catalog.test.mjs` (aucun décompte figé, seulement `spells.length > 0` et la cohérence de `catalogVersion`).
- La page « Tableau » (`js/sheets.js`) lit l'onglet en direct : rien à toucher.
- Aucun filtre de sort par domaine n'existe dans le code des fiches hors le coût XP ci-dessus ; à contrôler au lot E que la fiche mobile (`js/mobile/fiche-catalogue.js`, `fiche-aptitudes-model.js`) propose bien les sorts selon le Talent de Lore du personnage.
- Publication des fiches : décision séparée du MJ (CLAUDE.md : push seulement sur feu vert).

### Lots et tests d'acceptation
| Lot | Contenu | Test d'acceptation |
|---|---|---|
| **0 — Décisions** | Le MJ tranche les décisions 1 à 7 ci-dessous ; validation des noms français et des 49 descriptions. | Réponse du MJ. |
| **A — Feuille + miroir** | Collage dans la feuille (MJ) ; 49 lignes ajoutées au miroir `Magie.csv` ; snapshot régénéré. | Nouveau `tests/unit/magie/reikland-feuille.test.js` : le CSV `docs/reikland/csv/` donne 49 lignes de 7 colonnes ; NI entier ; Type dans l'ensemble des Types du miroir ; aucun nom déjà présent ; aucune cellule commençant par `=` ou `+` ; aucun « yard » ; miroir à 449 lignes. |
| **B — Contrats Hedgecraft et Sorcellerie** | Module des 24 sorts, générateur, jauges de surpuissance. | Nouveau `tests/unit/magie/reikland-haies-sorcellerie.test.js` : 24 contrats `sourceBook L31`, page imprimée renseignée, valeurs d'en-tête = CSV ; effets chiffrés (ex. Coagulation retire 1 + DR Hémorragique ; Voleur de destin retire 1 Chance ; Mauvaise Volonté −1 DR Sociabilité) ; narratifs sans effet moteur. |
| **C — Contrats des 8 Vents** | Module des 25 sorts. | Nouveau `tests/unit/magie/reikland-vents.test.js` : 25 contrats ; ex. Bête rétablie soigne BFM + DR ; Cuisson éclair +3 Dégâts et Sonné ; Linceul de ténèbres donne 3 Aveuglé ; Girouette : paliers +2/+4/+6 DR. |
| **D — Site** | Affichage, recherche, sélecteur de PNJ. | Test unitaire : `resolveSpellName('Cuisson éclair')` et `resolveSpellName('Flashcook')` rendent le même sort ; le sélecteur propose les 49 noms ; `catalogue-et-couverture.test.js` passe avec 449 (parité NI/portée/cible/durée). Test navigateur optionnel sous `timeout 120`. |
| **E — Fiches** | Catalogue des fiches rafraîchi et synchronisé (dépôt des fiches). | `functions/test/fiche-catalog.test.mjs` vert ; catalogue : 49 sorts de plus, `retired` inchangé ; le coût XP d'un sort de chaque Type est calculé comme les autres. |
| **F — Clôture** | Décomptes 400 → 449 dans les tests, notes de version rédigées à la main, version par `node tools/bump-version.mjs` seulement sur ordre du MJ. | Suite unitaire complète verte (les deux commandes de CLAUDE.md). |

Ordre : 0 → (A + B + C ensemble, à cause du test de parité) → D → E → F.

## 2. Le reste du livre (plan bref)

| Élément (page) | Reco | Où | Test d'acceptation |
|---|---|---|---|
| **Profils génériques** (≈ 11 : Lothern Sea Guard p. 9, Bog Mummy p. 34, Unkindness of Ravens p. 53, Cultists p. 60, Grumbles p. 60, Disc of Tzeentch p. 60, Squitshank p. 73, Bloodsedge p. 92, Storm Rider et Skeletal Horse p. 98, Mask's Band p. 101) | intégrer au bestiaire | `tools/extract-bestiary-profiles.mjs`, `tools/build-bestiary-profiles.mjs`, `tools/lib/bestiary-overrides.mjs`, `js/data/bestiary/L31.json` (nouveau) ; déclarer L31 dans `docs/BESTIAIRE_CORPUS_LIVRES.json` comme L27-L30 | `tests/unit/donnees/bestiaire-regeneration.test.mjs` et `bestiaire-completude-outils.test.js` verts avec L31 ; caractéristiques identiques au livre (relues par un second lecteur) |
| **Trait Null** (p. 20, version atténuée p. 23) | intégrer (Wilhelm von Vaulk le porte) | `js/data/creature-trait-names.js`, `creature-trait-catalogue.js`, `js/core/creature-magic-traits.js` ; règle « CN doublé ou 4 à 30 ft » en rappel (valeur en pieds laissée en ft) | une créature Null ne peut ni lancer ni être ciblée par un sort (test unitaire) |
| **Swap-strider** (p. 34) | à trancher : défini dans un autre livre ? | profil Bog Mummy | laissé vide « illisible p. 34 » tant qu'il n'est pas défini |
| **Objets** : Skitter (drogue, p. 6), Censer-Flail (p. 33) | intégrer | onglets feuille « Armes Corps à Corps » / catalogue d'équipement (même chaîne que les sorts : feuille → miroir → fiches) | ligne présente dans la feuille et le miroir ; arme ajoutée avec ses Qualités |
| **Qualités eonir** Spiderborn (40 à 80), Warded (7+ à 9+) (p. 15) | intégrer | onglet « Mots Clés Armes et Armures » ; Trait Web / Ward donnés au porteur | test : une arme Spiderborn donne Web (Rating) et Magique |
| **Endeavours** (6 : p. 7, 12, 23, 27, 31, 34) | à la demande ; *The Null Hypothesis* à lier au Trait Null | docs ou règles consultables | — |
| Talents, carrières, maladies | aucun nouveau | — | — |
| Tables de prière, rencontres, lieux, scénarios, cartes | narratif seulement | — | — |

## 3. Décisions à soumettre au MJ (recommandation en tête)

1. **Intégrer quoi ?** (a) les 49 sorts **[recommandé]** ; (b) seulement les 39 nouveaux, les 10 variantes restant en simples rappels ; (c) aucun pour l'instant.
2. **Les 10 variantes** : (a) sorts distincts avec nom français propre et renvoi au sort voisin **[recommandé]** ; (b) alias du sort existant ; (c) ignorées.
3. **Noms français** : (a) accepter les 49 propositions du CSV **[recommandé]** ; (b) vous les ajustez ligne à ligne avant collage.
4. **Hedgecraft** : le livre exige les ingrédients (p. 119). (a) rappel narratif seulement, comme tout Hedgecraft de l'outil **[recommandé]** ; (b) bloquer le lancement sans ingrédient noté.
5. **Conversion V4 → V5** : (a) règle du projet (±10 → ±1 DR, jets de table inchangés) **[recommandé]** ; (b) laisser les valeurs V4 dans les descriptions.
6. **Règles de domaine V4** (+1 Enflammé du Feu, +20 Discrétion des Ombres, etc.) : (a) ne pas les reprendre, le moteur V5 a les siennes **[recommandé]** ; (b) les consigner en notes de rappel par Domaine.
7. **Test B00 rouge** (`tests/unit/divin/audit-et-sources.test.js`, « dernier livre du complément = L26 ») : (a) remplacer l'assertion par `L31` — c'est une photographie du contenu, pas une règle **[recommandé]** ; (b) retirer L31 du complément et le ranger dans un manifeste à part (comme L27-L30 dans `BESTIAIRE_CORPUS_LIVRES.json`) ; (c) laisser rouge. Je n'ai pas touché au test.
8. **Wyssan's Ally** : « Fear (10) » est imprimé tel quel (coquille probable pour Fear (1)) : (a) reproduire tel quel avec une note **[recommandé]** ; (b) corriger en Peur (1).
9. **Reste du livre** : (a) bestiaire (11 génériques) + Trait Null + 3 objets/Qualités, le reste narratif **[recommandé]** ; (b) tout narratif ; (c) tout intégrer, PNJ uniques compris.
10. **Swap-strider** (Bog Mummy) : (a) laisser sans définition tant qu'un autre livre ne la donne pas **[recommandé]** ; (b) définition proposée par vous.

## 4. Exécution des lots A, B et C (17/12/2026)

Fusionnés ensemble (test de parité). `DECISIONS_MJ.md` fait foi sur les recommandations ci-dessus.
- **Source unique** : `csv/magie-reikland-sorts.csv`. Les modules `tools/tradition-contracts/reikland-*.mjs` en lisent nom, Type, NI, portée, cible, durée et description (`reikland-source.mjs` : lignes appariées à l'inventaire par leur rang, garde-fou sur NI, portée et durée). Un renommage = une ligne de CSV, puis `node tools/reikland-miroir-magie.mjs` (miroir et snapshot, hors réseau) et `node tools/build-v5-spell-contracts.mjs`.
- **Écart au plan** : la surpuissance propre d'un sort de tradition se déclare dans le module (`overcastSpecific`), pas dans `tools/v5-overcast-specific.mjs` (réservé aux sorts du catalogue : le générateur refuse une entrée sans contrat de catalogue). Bête rétablie et Coagulation : le « +DR » est déjà dans la formule (BFM + DR ; 1 + DR), sans option séparée.
- **Générateur** : il reçoit `wind` pour les sorts de tradition (les 25 sorts des Vents portent leur domaine et leur Vent).
- **Non régénéré** : `docs/lot3/LOT3_MATRICE_CONTRATS_V5.md`. Le régénérer, même sans L31, change 39 lignes anciennes (dérive antérieure à ce lot) et fait rougir un test existant ; laissé tel quel.
