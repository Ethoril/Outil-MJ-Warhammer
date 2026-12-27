# API Magie (Lot 5a → branchement écran Lot 5b)

Exports disponibles pour brancher la magie dans `cthulhu/app.js`, `cthulhu/index.html` et `cthulhu/cthulhu.css`.
Toutes les actions du moteur sont pures (`state → newState`), sérialisables et annulables via `seance.agir`.

---

## 1. Catalogue et tables — `cthulhu/sorts.js`

| Export | Paramètres | Retour / contenu | Dés |
|---|---|---|---|
| `SORTS_CATALOGUE` | — | Objet gelé `{ [id]: sort }` des 20 sorts chiffrés (pages vérifiées sur images, champs absents du livre à `null`) | aucun |
| `LISTE_SORTS` | — | Tableau gelé des 20 sorts | aucun |
| `TABLES_EFFETS_COLLATERAUX` | — | `{ table1: string[8], table2: string[8] }` (Gardien p. 164) | aucun |
| `PALIERS_SUGGESTION` | — | `{ sansDanger, risque, dangereux }` (`pm`, `san`, `libelle`, `deuxiemeTest`) | aucun |
| `trouverSort(id)` | `id: string` | Sort ou `null` | aucun |
| `effetCollateral(table, ligne)` | `table: 1 \| 2`, `ligne: 1..8` | `{ table, ligne, texte }` | aucun |
| `sortsProposes(profil)` | `profil` | `LISTE_SORTS` si `profil.sorts` absent, sinon les sorts du catalogue listés dans `profil.sorts` | aucun |

---

## 2. Règles pures — `cthulhu/regles.js`

| Export | Paramètres | Retour | Dés |
|---|---|---|---|
| `pmMax(pou)` | `pou: number` | `Math.floor(pou / 5)` (p. 162) | aucun |
| `tauxRegenerationPm(pou)` | `pou: number` | `1` (≤ 100), `2` (> 100), `3` (> 200)… (p. 162) | aucun |
| `recupererPm({ pm, pmMax, pou, heures })` | objet | Nouveaux PM (plafonnés à `pmMax`, surplus intact) | aucun |
| `depensePm({ pm, cout })` | objet | `{ pm, prisSurPm, debordementPV }` | aucun |
| `ECART_POU_AUTO` | — | `100` (p. 227) | aucun |
| `ISSUES_EGALITE_POU` | — | 4 issues `{ id: 'a' \| 'b' \| 'deux' \| 'rien', libelle, relance: false }` | aucun |
| `ecartPouAutomatique(pouA, pouB)` | deux nombres | `'a' \| 'b' \| null` | aucun |
| `resoudreOppositionPou(a, b)` | `{ valeur, niveau } × 2` | `{ vainqueur, auto, egalite, aucun, issues }` | aucun |
| `difficulteContreValeur(valeur)` | `valeur: number` | `'ordinaire' \| 'majeure' \| 'extreme'` (p. 75) | aucun |
| `dexInitiative({ dex, armeFeuPrete, sortInstantanePret })` | objet | `dex + 50` si `armeFeuPrete \|\| sortInstantanePret` (pas de cumul) | aucun |

---

## 3. Réserve et séance — `cthulhu/profils.js` et `cthulhu/seance.js`

| Export | Paramètres | État produit | Dés |
|---|---|---|---|
| `profil.sorts` (champ facultatif) | `string[]` (absent = tout le catalogue) | Conservé par `normaliserProfil` / `modifierProfil` ; non écrit si absent | aucun |
| `profil.sortsMaitrises` (champ facultatif) | `string[]` | Conservé sur le profil et reporté dans `suivi.sortsMaitrises` | aucun |
| `recupererPmReserve(reserve, { id, heures })` | `id?: string \| null`, `heures: number` | Nouvelle réserve : PM régénérés sur un PJ ou tous, sans rogner de surplus | aucun |
| `fixerPmReserve(reserve, { id, pm })` | `id: string`, `pm: number ≥ 0` | Nouvelle réserve : `suivi.pm` fixé (surplus > max permis) | aucun |
| `corrigerSuivi(reserve, id, { ..., pm })` (`seance.js`) | `pm?: number ≥ 0` | Met à jour `suivi.pm` (sans plafond supérieur) | aucun |

---

## 4. Actions et lecteurs de rencontre — `cthulhu/rencontre.js`

### Lecteurs purs (affichage)
- `pmDe(participant)` → PM courants (absent = `pmMax`).
- `pmMaxDe(participant)` → PM max (`POU ÷ 5`).
- `estSortMaitrise(participant, cleSort)` → booléen.
- `interruptionsEnAttente(state)` → `[{ id, nom, sort, motif, round }]` (question MJ « interrompu / continue »).
- `sortsEnAttenteRedoublement(state, lanceurId)` → `[{ cleSort, sort, cibleId, options, coutBase }]`.
- `effetsSortsActifs(state, id?)` → effets de sorts en cours (`id`, `sortId`, `nom`, `page`, `lanceurId`, `cibleId`, `ciblesZone`, `lieAuLanceur`, `depuisRound`, `roundFin`, `note`…).
- `decisionEgalite(state)` → couvre désormais aussi `enAttente.type === 'egalite-pou'` avec `issues: ISSUES_EGALITE_POU`.

### Actions (`state → newState`)

| Action | Paramètres | État produit | Dés demandés (et prédits) |
|---|---|---|---|
| `fixerPm(state, { id, pm })` | `id`, `pm ≥ 0` | `participant.pm = pm` (surplus permis) | aucun |
| `recupererPm(state, { id, heures })` | `id \| null`, `heures ≥ 0` | PM régénérés pour 1 ou tous les vivants (sans rogner un surplus) | aucun |
| `basculerSortPret(state, id)` | `id` | Bascule `participant.sortInstantanePret` (+50 DEX au prochain round, p. 227) | aucun |
| `lancerSort(state, params, des)` | `{ lanceurId, sortId?, sortLibre?, cibleId?, pmInvestis?, chairVivante?, tranchesTai?, palier?, doses?, dosePrete?, distance?, ciblesZone?, armureCompte?, bonusLanceur?, malusLanceur?, bonusCible?, malusCible?, cibleValide?, maitrise? }` | Paie PM (+ PV 1:1), SAN (chemin SAN + folie), POU ; occupe le tour ; selon le cas : `enAttente` (`sort` phase `'premier-lancement'` / `'concentration'` / `'effet'`, ou `'egalite-pou'`), ou `participant.incantation` (sort ≥ 2 rounds), ou échec sur maladresse (`'Rater un sort'`). | Prédits par `planLancerSort(state, params, saisies)` : coûts en dés (`coutPM`, `coutSAN`, `coutPOU`), `CON` si débordement grave, `INT` si SAN ≥ 5, `1D3` (`temps`), `1×d100` (1er lancement PJ) ou `2×d100` (POU opposé si écart < 100) ou `1×d100` (Chant d'Hastur). |
| `redoublerSort(state, params, des)` | `{ lanceurId, sortId?, cleSort?, cibleId?, table?, ligne? }` | Repaie le coût ; jette POU majeur redoublé (sans Chance). Réussi : maîtrise + suite ; raté : `enAttente: { type: 'sort-redoublement-rate', table, ligne, … }`. | Prédits par `planRedoublerSort(state, params, saisies)` : coût repayé (dés + CON/INT éventuels) + `1×d100` (POU majeur) + opposition si réussi immédiat. |
| `choisirEnAttente(state, choix)` | `{ table: 1 \| 2, ligne: 1..8 \| null }` (`sort-redoublement-rate`) ou `{ armureCompte: boolean }` (`sort`) | Met à jour la table/ligne collatérale ou l'option armure avant résolution | aucun |
| `depenserChanceEnAttente(state, { role, niveauVise })` | `role: 'incantation' \| 'lanceur' \| 'cible'`, `niveauVise` | Dépense Chance (refusé si redoublé, maladresse ou `Mauvais Œil`) ; peut basculer une opposition en `'egalite-pou'` | aucun |
| `trancherEgalite(state, { issue }, des)` | `issue: 'a' \| 'b' \| 'deux' \| 'rien'` (pour `'egalite-pou'`) | Passe en `enAttente` phase `'effet'` (ou `'concentration'`), ou termine sur `'rien'`, ou résout le round de Poigne de Nyogtha | `1D3` (+ CON grave) uniquement si égalité sur maintien de Poigne (`suite: 'poigne-round'`) et `issue` = `'a'` / `'deux'` |
| `resoudreEnAttente(state, des)` | — | Résout `sort` (`premier-lancement`, `abouti`, `concentration-a-jeter`, `concentration`, `effet`) ou `sort-redoublement-rate` (`× 1D6` + `1D8` table + maîtrise + lancement) ; émet `'Lancer un sort'` ou `'Rater un sort'` | Prédits par `planResolution(state)` et `evaluerResolutionSort(plan, saisies)` : `1D6` + coûts multipliés + `1D8` (si `ligne === null`), oppositions `2×d100`, dégâts, CON grave, CON extrême, SAN/INT cible, FOR Poing, durées `1D6`/`1D6+4`, `3D6` POU, `ND6` Immunisation. |
| `deciderInterruption(state, { id, interrompre })` | `id`, `interrompre: boolean` | Efface `incantation` (`interrompre: true`, coût gardé, `'Rater un sort'`) ou poursuit (`false`) | aucun |
| `arreterEffetSort(state, { effetId?, id?, sortId? })` | identifiant d'effet ou `id` + `sortId` | Retire l'effet actif (restaure Chance si `Mauvais Œil`, lève paralysie si `Poigne`) | aucun |
| `configurerEffetSort(state, { effetId, ciblesZone })` | `effetId`, `[{ id, zone: 'proche' \| 'loin' }]` | Met à jour la zone du *Signe Rouge de Shudde M'ell* | aucun |
| `commencerRound(state, des)` / `passerTour(state, des)` | — | Tick des sorts par round (*Souffle*, *Sortilège de Mort*, *Poigne*, *Chant d'Hastur*, *Signe Rouge*), expiration des durées, aboutissement des incantations au tour du lanceur | Prédits par `planPassageTour(state, saisies)` et `planDebutRound(state, saisies)` |

---

## 5. Prédiction des dés — `cthulhu/saisie-des.js`

Toutes les fonctions sondent le moteur sur une copie de l'état (aucune règle dupliquée) et rendent `{ demandes, d100, lancers, nets, pour?, pret }` où chaque entrée de `demandes` porte `{ type: 'd100' | 'lancer', expression?, net?, pour, qui?, min?, max?, saisi, libelle }`.

- `planLancerSort(etat, params, saisies = {})`
- `planRedoublerSort(etat, params, saisies = {})`
- `planResolution(rencontre)` (couvre `enAttente.type === 'sort'` et `'sort-redoublement-rate'`, retourne `{ sort: true, touche, type, phase, demandes, d100, lancers, nets, pour?, pret, etat }`)
- `evaluerResolutionSort(plan, saisies = {})`
- `planPassageTour(etat, saisies = {})`
- `planDebutRound(etat, saisies = {})`

> **Choix sur le rang DEX + 50 (CA5)** : réutilisation directe du mécanisme `dexInitiative` de l'arme prête via un drapeau `sortInstantanePret` (`basculerSortPret`, sans cumul +100 avec `armeFeuPrete`), complété par un rappel au journal si un sort instantané est lancé sans avoir activé « sort prêt » avant le round.
> **Choix sur armure et magie (CA7)** : le livre tranche explicitement p. 96 (« une protection ne réduit pas les dégâts des attaques par magie »). Paramètre `armureCompte` (faux par défaut) disponible au lancement et via `choisirEnAttente` si le Gardien souhaite compter l'armure pour un sort particulier.
