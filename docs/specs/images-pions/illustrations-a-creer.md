# Illustrations à créer

Fichier généré, ne pas modifier à la main. Régénérer après l’ajout d’images ou un changement du classement : `node tools/build-token-images.mjs` puis `node tools/list-missing-token-images.mjs`.

Sources : le bestiaire (`js/data/bestiary/`), la table des images (`js/data/token-images.js`, depuis `tools/token-images.csv`) et le classement relu par le MJ (`tools/token-images-categories.csv`). Une créature présente dans plusieurs livres n’y figure qu’une fois. Le nom de fichier proposé, déposé dans `rpg-map-display/maps/tokens/`, est celui que l’appariement exact retrouvera (nom français sans accents). Les gabarits (Soldat, Tirailleur…) ne sont pas des créatures et n’y figurent pas.

## Récapitulatif

| Dossier | Illustrations | Profils couverts |
| --- | ---: | ---: |
| `bestiaire` | 3 | 3 |
| `ennemis/demons` | 1 | 1 |
| `ennemis/morts-vivants` | 3 | 3 |
| `ennemis/reprouves` | 1 | 1 |
| `peuples/elfes` | 1 | 1 |
| `peuples/humains` | 1 | 1 |
| Individus nommés (`pnj/<livre>`, `pj`) | 0 | 0 |
| `bestiaire/forme-bestiale` | 0 | — |
| `monstres/transformation-kadon` | 0 | — |
| **Total** | **10** | **10** |

## Créatures génériques

### `bestiaire` (3)

| Fichier proposé | Nom français | Nom anglais | Livres et pages | Profils | Note |
| --- | --- | --- | --- | ---: | --- |
| `bestiaire/grumbles-l-ours.webp` | Grumbles l’ours | Grumbles the Bear | L31 p.60 | 1 |  |
| `bestiaire/laiche-sang.webp` | Laîche-sang | Bloodsedge | L31 p.92 | 1 |  |
| `bestiaire/nuee-de-corbeaux.webp` | Nuée de corbeaux | Unkindness of Ravens | L31 p.53 | 1 |  |

### `ennemis/demons` (1)

| Fichier proposé | Nom français | Nom anglais | Livres et pages | Profils | Note |
| --- | --- | --- | --- | ---: | --- |
| `ennemis/demons/disque-de-tzeentch.webp` | Disque de Tzeentch | Disc of Tzeentch | L31 p.60 | 1 |  |

### `ennemis/morts-vivants` (3)

| Fichier proposé | Nom français | Nom anglais | Livres et pages | Profils | Note |
| --- | --- | --- | --- | ---: | --- |
| `ennemis/morts-vivants/cavalier-de-l-orage.webp` | Cavalier de l’orage | Storm Rider | L31 p.98 | 1 |  |
| `ennemis/morts-vivants/cheval-squelettique.webp` | Cheval squelettique | Skeletal Horse | L31 p.98 | 1 |  |
| `ennemis/morts-vivants/momie-des-tourbieres.webp` | Momie des tourbières | Bog Mummy | L31 p.34 | 1 |  |

### `ennemis/reprouves` (1)

| Fichier proposé | Nom français | Nom anglais | Livres et pages | Profils | Note |
| --- | --- | --- | --- | ---: | --- |
| `ennemis/reprouves/cultistes-du-pegase-bondissant.webp` | Cultistes du Pégase bondissant | Cultists of the Pouncing Pegasus | L31 p.60 | 1 |  |

### `peuples/elfes` (1)

| Fichier proposé | Nom français | Nom anglais | Livres et pages | Profils | Note |
| --- | --- | --- | --- | ---: | --- |
| `peuples/elfes/garde-marin-de-lothern.webp` | Garde marin de Lothern | Lothern Sea Guard | L31 p.9 | 1 |  |

### `peuples/humains` (1)

| Fichier proposé | Nom français | Nom anglais | Livres et pages | Profils | Note |
| --- | --- | --- | --- | ---: | --- |
| `peuples/humains/bande-du-masque.webp` | Bande du Masque | The Mask's Band | L31 p.101 | 1 |  |

## Individus nommés

PNJ de scénario, monstres uniques et PJ prétirés, par livre de première apparition.

## `bestiaire/forme-bestiale`

Bêtes de la Forme bestiale (Livre de base pp. 325-327) sans image dans l’une des deux variantes : `-bete` pour le Vent des Bêtes, `-vie` pour le Vent de Jade.

Aucune : chaque bête a ses deux images.

## `monstres/transformation-kadon`

Monstres de la Transformation de Kadon (Livre de base pp. 328-335) sans image dédiée. Tant qu’une image manque, le pion ne change pas sous cette forme.

Aucun : chaque monstre a son image.
