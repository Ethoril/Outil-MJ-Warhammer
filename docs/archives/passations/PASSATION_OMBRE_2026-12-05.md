# Passation — module « L'Ombre du Seigneur Démon » (05/12/2026, fin d'après-midi)

## État

- **Branche d'intégration** : `claude/project-thread-rllxqr` (locale, jamais poussée), worktree
  `E:/Outil MJ Warhammer/.claude/worktrees/ombre-cadrage`, HEAD au commit de cette passation (parent `f21b8124`).
- **Carte** : lot O0 (sept marqueurs d'afflictions) sur la branche locale `claude/ombre-o0` du worktree
  `E:/rpg-map-display-o0`, commit `712ffe2`, `pnpm run verify` vert. Non publiée.
- **Rien n'est publié** : le jeu est au registre `js/core/jeux.js` avec `publie: false`.
- Tests : les 21 fichiers de `tests/unit/ombre/` sont verts (les tests de fidélité demandent
  `OMBRE_LIVRES="E:/Outil MJ Warhammer/tmp/ombre/livres-brut"` dans un worktree) ; les trois parcours de
  `tests/ombre-rencontre.browser.mjs` sont verts. Suite complète pas encore relancée depuis O8 (seul échec attendu :
  « copies réelles » du contrat, tant que la carte n'est pas publiée).
- Spec et plan : `docs/specs/ombre-seigneur-demon/spec.md`, `plan.md` (§7 : qui a fait quoi pour les talents).
- Corpus des livres (non versionné) : `tmp/ombre/livres-brut/` (vérification, page imprimée = PDF − 2),
  `tmp/ombre/livres/` (avec `-layout`, tableaux). Voir `tmp/ombre/LISEZMOI.md`.

## Lots faits (code → contre-vérification → corrections)

| Lot | Contenu | Qui |
|---|---|---|
| Cadrage | spec, plan, exploration des livres | Claude ; exploration et relecture par Neon (Antigravity) |
| O0 | 7 marqueurs carte + protocole outil | tests Claude, code Mistral Large 4 |
| O1-O4 | règles, tour, magie, profils | tests Claude, code Mistral, contre-vérif Team Opus, corrections Claude/Mistral |
| O5a-c | 32 armes, 130 créatures, 349 sorts du livre de base | scripts Claude, contre-vérif Team, corrections |
| O5f | 84 voies, 268 talents + listes au choix, classement des effets | tests Claude, code Mistral, contre-vérif Team, corrections |
| O6a-h | rencontre, saisie des dés, séance, moteur des talents et ses corrections | tests Claude, code Mistral, contre-vérif Team |
| O7 | projection sur la carte | tests Claude, code Mistral, contre-vérif Team |
| O8, O8c | page `ombre/`, interface des talents | parcours navigateur Claude, code Mistral |
| Plafond des talents au choix | 1 par « Talent de », 2 pour « Choisissez deux » (p. 76) ; Imprécation renforcée donne ses options et remplace Imprécation (p. 68) | Claude (test rouge vu, puis code) |

## Reste à faire, dans l'ordre prévu

1. **Talents d'ascendance** du livre de base (non extraits) : données + classement des effets, sur le modèle de
   `tools/ombre/extraire-voies.mjs` et `ombre/donnees/effets-talents-ldb.js`.
2. **O5d — sorts des suppléments**, Philosophie occulte d'abord (762 sorts, rangs 0-10), puis Secrets, Compagnon,
   Arcanes, Victimes, Atlas 2 ; découpé par tradition ; modèle `tools/ombre/extraire-sorts.mjs`.
3. **O5e — créatures et PNJ des suppléments** (~250), découpé par livre ; modèle `tools/ombre/extraire-creatures.mjs`.
4. Contre-vérification Team de chaque lot (code puis fidélité au livre), corrections par tests rouges d'abord.
5. Suite complète (`node --test "tests/unit/**/*.test.js"` puis `node --test "tests/unit/**/*.test.mjs"`), puis
   annoncer au MJ que la recette est prête (`npx http-server -p 8773 -c-1` dans le worktree, page `/ombre/`).
6. Publication **seulement avec le feu vert du MJ** : carte `claude/ombre-o0` d'abord, puis l'outil
   (`publie: true`, `node tools/bump-version.mjs 4.4.0`, notes à la main), puis ménage des worktrees `ombre-*`
   (chercher les jonctions `node_modules` avant toute suppression).

## Décisions prises (en plus du §9 de la spec)

- Talents : effet sans condition appliqué seul ; effet à condition coché par le MJ dans l'action ; effet durable
  à condition (caractéristique, immunité, demi-dégâts) activé sur la ligne du participant (`basculerTalent`).
- Deux talents du même nom venus de deux voies **se cumulent** (Vigilance d'éclaireur et de rôdeur : +2) — le livre
  dit que bonus et malus se cumulent (p. 32). Choix par défaut, signalé au MJ.
- Un malus qui vise une autre créature (Défi, Imprécation, Sort amplifié) n'est pas appliqué au porteur ; il reste
  écrit dans la condition.
- Le MJ peut décocher un talent sans condition dans l'action.

## Délégation

- **Mistral Large 4** autorisé jusqu'au 23/12 (skill `deleguer-glm`, `run-vibe.ps1`, sorties dans
  `E:/Cache-travail/vibe-<lot>`). Limite de 40 étapes atteinte souvent : relancer une session « reprends » avec
  l'état du `git diff`. Toujours écrire dans le brief : jamais `git stash`, pas de Python (node). Surveiller la
  ligne RESEAU (une IP Cloudflare hors DNS de Mistral vue lors d'O8 ; le MJ a dit de continuer).
- **Team Opus** pour les contre-vérifications : `tmp/reprise-team/lancer-cache.ps1 -Slug <slug> -Workdir <wt> -Model opus`,
  brief `tmp/reprise-team/<slug>/prompt.md`, rapport en UTF-16 dans `run.log` (lire avec PowerShell `-Encoding Unicode`).

## Commande de reprise

```powershell
cd "E:\Outil MJ Warhammer\.claude\worktrees\ombre-cadrage"
git log --oneline -3
node --test tests/unit/ombre/talents-corrections.test.js
```

Puis lire ce fichier, la spec et le plan, et reprendre au point 1 du reste à faire.
