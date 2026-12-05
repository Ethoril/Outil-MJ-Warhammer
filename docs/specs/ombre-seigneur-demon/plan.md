# Plan — module L'Ombre du Seigneur Démon — 04/12/2026

> Suit `spec.md` (décisions du MJ du 04/12/2026 au §9 : 1 case = 1 m, tout d'emblée, afflictions sur
> la carte, talents automatisés, arbitrages par défaut, une case par d6). Méthode des modules Cthulhu et Imperium : Claude maître d'œuvre (briefs,
> tests d'acceptation écrits **avant** le code, vérification, contre-vérification de fidélité aux
> livres) ; code par Mistral Large 4 (jusqu'au 23/12/2026) ; vérification indépendante par le
> compte Team ; lots mécaniques de catalogue par script déterministe. Un lot = une session neuve,
> une branche `claude/ombre-<lot>`, fusionnée dans l'intégration `claude/ombre`.
> Extraits de pages par lot (`tmp/ombre/livres-brut/`, une marque par page), jamais le livre
> entier dans un prompt.

## 1. Forme du module (calquée sur `imperium/`)

```
ombre/
  index.html, app.js, ombre.css      écran Préparer / Jouer / Bibliothèque
  regles.js        pur : d20 + d6, tests, attaques, 20+, dégâts, seuils, destinée, afflictions, Folie, Corruption
  tour.js          pur : machine du round (rapide PJ, rapide MJ, lent PJ, lent MJ, fin de round)
  magie.js         pur : table Puissance × rang, utilisations par sort, Concentration, durées, auras
  rencontre.js     commandes de la rencontre (annulables), journal
  saisie-des.js    cases de dé + « Lancer » (d20, d6 d'avantage/désavantage, dégâts)
  seance.js        sauvegarde isolée, export / import
  profils.js       PJ saisis, PNJ et créatures du bestiaire
  projection-carte.js   projection vers js/core/map-link-protocol.js
  donnees/         catalogue (bestiaire, sorts, armes, armures), une page citée par entrée
```

Rien de commun n'est extrait d'un autre jeu : le moteur d20 n'a pas de parent dans l'outil.
`js/core/jeux.js` reçoit une entrée ; le service worker précache `ombre/`.

## 2. Lots

| Lot | Contenu | Exécutant | Vérif. | Dépend de |
|---|---|---|---|---|
| **O0** | 7 marqueurs d'afflictions dans la carte **et** dans `MARQUEURS_CARTE` de `js/core/map-link-protocol.js`, deux copies du contrat amendées (version 3 inchangée) ; carte publiée avant l'outil | Mistral (deux dépôts) | Team | — |
| **O1** | `regles.js` : CA2, CA4, CA5, CA6, équipement (pur, tests d'abord) | Mistral | Team Opus | — |
| **O2** | `tour.js` : CA3, **et le contrat d'horloge** partagé avec la magie (transitions, file de fin de round, résolution avant le 1er round, durées « fin du round » / « 1 round ») | Mistral | Team Opus | O1 |
| **O3** | `magie.js` : table, utilisations, Sacrifice, magie noire, Concentration, champ `aura` (CA7) | Mistral | Team Opus | O2 |
| **O4** | `profils.js` : schéma des PJ, PNJ, créatures, sorts, armes (le format que les catalogues remplissent) | Mistral | Team Opus | O1 |
| **O5a** | Catalogue armes, armures, équipement (LDB p. 99-109, puis CMP, ARC, suppléments) | script, Mistral | Claude (script de pages) | O4 |
| **O5b** | Bestiaire LDB p. 218-274 (~130 fiches) : script d'extraction des blocs, puis correction | script, Gemini API | Claude (script) + Team Sonnet | O4 |
| **O5c** | Sorts LDB ch. 7 et sorts de voies, avec `aura` relevée | script, Gemini API | Claude (script) + Team Sonnet | O3, O4 |
| **O5d** | Sorts de Philosophie occulte (762, rangs 0-10), puis SEC, CMP, ARC, VIC, AT2, avec `aura` ; découpé par tradition | script, Gemini API | Claude (script) + Team Sonnet | O5c |
| **O5e** | Créatures et PNJ des suppléments et scénarios (SEC, CMP, PHI, ARC, AT1, AT2, ECR, EPF, AVT, ADN, QNT, MIS) ; découpé par livre | script, Gemini API | Claude (script) + Team Sonnet | O5b |
| **O5f** | Talents des voies et ascendances (tous les livres) en données, avec leur effet chiffré quand il touche un jet, un dégât, la Défense, la Vitesse ou une action (CA11) ; découpé par livre | Mistral | Claude (fidélité) + Team | O4 |
| **O6e** | Moteur des talents : application des effets chiffrés de O5f dans les jets et la rencontre | Mistral | Team Opus | O5f, O6b |
| **O6a** | `rencontre.js` (1) : composer, tours, actions, attaques, dégâts | Mistral | Team Opus | O2, O4 |
| **O6b** | `rencontre.js` (2) : sorts, Folie, Corruption, fin de round, annuler/rétablir, journal | Mistral | Team Opus | O3, O6a |
| **O6c** | `saisie-des.js` : cases d20 et d6 + « Lancer » (Q6) | Mistral | Team | O1 |
| **O6d** | `seance.js` : sauvegarde IndexedDB isolée (`outil-mj-ombre-v1`, `ombre.`), export / import | Mistral | Team | O6a |
| **O7** | `projection-carte.js` (CA9), `fx.attack`, auras en rappel | Mistral | Team | O6a, O0 |
| **O8a/b** | Interface (`index.html`, `app.js`, css) sur le modèle de Warhammer, Bibliothèque des catalogues, **branchement de la liaison carte**, registre, SW | Mistral (2 passes) | Team + captures | O5a-f, O6a-e, O7 |
| **O9** | Parcours navigateur des six PNJ de test (CA10), recette par Playwright | Team | Claude | O8 |
| **O10** | Recette du MJ, `publie: true`, notes de version, publication | Claude | — | feu vert |

Parallélisme : O5a-O5b tournent pendant O2-O3 (fichiers distincts), O6c dès O1. Les gros lots
se coupent avant 12 min de Mistral (leçon d'Imperium).

## 3. Vérification

- Tests unitaires dans `tests/unit/ombre/`, écrits par Claude avant chaque lot moteur ; un test
  ne compte qu'après mutation vue rouge.
- Catalogues : script qui retrouve chaque valeur (Défense, Santé, attributs, Vitesse, dégâts) sur
  **sa** page du texte brut, et refuse une valeur altérée (comme le recensement G-7).
- Contre-vérification de fidélité aux livres par Claude sur chaque lot de règles (page relue).
- Suite complète à la fusion de l'intégration dans main ; parcours navigateur sous `timeout 120`.

## 4. Après la v1

Objets enchantés et reliques en données si l'usage le demande. Puis G-7 côté carte (lot 3 : `mj.aura`) : le module émet les auras qu'il
suit déjà (spec §5), la carte publiée avant l'outil.

## 5. Reprise

Texte des livres : `pdftotext` 4.00 (Git) sans `-layout` pour la vérification (l'option
`-layout` mêle les deux colonnes), avec `-layout` pour les tableaux. Commande dans
`tmp/ombre/LISEZMOI.md`. Script de vérification des citations : `tmp/ombre/verif-citations.mjs`.

## 6. Qui a fait quoi dans ce cadrage (04/12/2026)

| Étape | Qui | Résultat |
|---|---|---|
| Texte des 16 PDF (l'extraction du matin, faite dans un dossier temporaire de C:, n'existait plus) | Claude, script | `tmp/ombre/livres-brut/`, `tmp/ombre/livres/` |
| Brief d'exploration | Claude | `tmp/ombre/BRIEF-NEON.md` |
| Exploration des livres (règles, magie, bestiaire, PNJ de test, zones G-7, écarts) | **Neon** (orchestrateur Antigravity, mode auto, 15 min) | `tmp/ombre/EXPLORATION.md` |
| Vérification de l'exploration | Claude, script | 115 citations sur 127 retrouvées à leur page (mutation : 2 sur 127, rouge vue) ; les 12 autres : 11 faux négatifs du script contrôlés à la main, 1 attribution inexacte (Ombres démoniaques d'ARC p. 97 : rayon 1 + Gabarit, pas 4 m) |
| Spec et plan | Claude | ce dossier |
| Relecture du cadrage | **Neon** (Gemini 4 Neon High, 7 min) | 16 constats, contrôlés dans le livre et intégrés (Adversaire épique, Deux têtes, Contraint, armures, Terrifiant, à terre, Nuée, bornes du bestiaire, lots `seance.js`, découpe de la rencontre, dépendances, trois questions) |
| Contre-vérification de fidélité | Claude, script | 50 renvois de pages de la spec relus dans le texte du livre, 50 justes (3 faux négatifs du script contrôlés à la main) |

## 7. Qui a fait quoi pendant les lots, talents (04-05/12/2026)

| Lot | Tests d'acceptation | Code | Contre-vérification | Corrections |
|---|---|---|---|---|
| O5f voies et talents | Claude | Mistral Large 4 (extracteur et classement) | Team Opus : extraction ~9 %, classement ~15 % d'erreurs | Claude (tests), Mistral (code) |
| O6e moteur des talents | Claude | Mistral Large 4 | Team Opus : 7 bugs, 3 écarts au livre | lot O6h : Claude (10 tests unitaires et un parcours navigateur, rouges d'abord), Mistral Large 4 (3 sessions), Claude (relecture, fusion) |
| O8c interface des talents | Claude (parcours navigateur) | Mistral Large 4 | Team Opus : 3 défauts d'interface | lot O6h |
