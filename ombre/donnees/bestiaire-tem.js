// Fichier généré par `node tools/ombre/extraire-creatures-supplements.mjs TEM` — ne pas modifier à la main.
// Fiches de créatures et PNJ de Avis de tempête (TEM), texte extrait de OSD_10_Avis_de_tempête_web_v0a.txt
// (3 fiches ; page imprimée = page PDF - 0).
// Textes copiés tels quels (espaces normalisées) ; ce que la fiche ne dit pas reste null ou vide.
export const BESTIAIRE_TEM = Object.freeze(
[
  {
    "nom": "Glacé",
    "kind": "CREATURE",
    "camp": "ennemi",
    "difficulte": 10,
    "descripteur": "Monstre",
    "effroi": "terrifiant",
    "gabarit": "1",
    "perception": 11,
    "sens": [
      "vision des ténèbres"
    ],
    "defense": 13,
    "armure": null,
    "bouclier": 0,
    "sante": 15,
    "folie": null,
    "corruption": 3,
    "attributs": {
      "force": 13,
      "agilite": 12,
      "intellect": 7,
      "volonte": 11
    },
    "vitesse": 10,
    "deplacements": [
      "Arpenteur des glaces"
    ],
    "immunites": {
      "degats": [
        "froid"
      ],
      "afflictions": [
        "effraye"
      ]
    },
    "traits": [
      {
        "nom": "Vulnérabilité au feu",
        "texte": "Un glacé subit le double des dégâts du feu et de la chaleur."
      },
      {
        "nom": "Nés de la neige, retour à la neige",
        "texte": "Quand un glacé est neutralisé, il se désagrège en un tas de neige qui recouvre l’espace qu’il occupait."
      }
    ],
    "attaques": [
      {
        "nom": "Griffes",
        "type": "melee",
        "portee": null,
        "bonus": 3,
        "avantages": 1,
        "degats": "2d6 plus Geler",
        "extra20": null,
        "allonge": 0,
        "notes": "ou 2 avantages contre une cible effrayée",
        "talents": [
          {
            "nom": "Geler",
            "texte": "Une cible vivante doit réussir un test de Force ou être ralentie pendant 1 round. Une cible ralentie de la sorte effectue ses jets d’attaque et ses tests avec 1 désavantage. Une cible déjà ralentie subit 1d6 dégâts supplémentaires à la place."
          }
        ]
      }
    ],
    "attaquesSpeciales": [],
    "actionsSpeciales": [],
    "magie": null,
    "finDuRound": [],
    "adversaireEpique": false,
    "deuxTetes": false,
    "source": {
      "livre": "TEM",
      "page": 2
    }
  },
  {
    "nom": "Qui (démon Amélioré)",
    "kind": "CREATURE",
    "camp": "ennemi",
    "difficulte": 100,
    "descripteur": "Humain",
    "effroi": null,
    "gabarit": "1",
    "perception": 12,
    "sens": [
      "vision des ténèbres"
    ],
    "defense": 15,
    "armure": "cuir-bouilli",
    "bouclier": 0,
    "sante": 72,
    "folie": 7,
    "corruption": 1,
    "attributs": {
      "force": 12,
      "agilite": 13,
      "intellect": 11,
      "volonte": 10
    },
    "vitesse": 12,
    "deplacements": [],
    "immunites": {
      "degats": [],
      "afflictions": [
        "etourdi",
        "effraye",
        "stupefait"
      ]
    },
    "traits": [
      {
        "nom": "Ombres de sang",
        "texte": "Si Qui est blessée, des ombres jaillissent de ses blessures pour obscurcir partiellement tout ce qui se trouve dans un rayon de 10 m autour d’elle jusqu’à ce qu’elle ne soit plus blessée."
      }
    ],
    "attaques": [
      {
        "nom": "Long couteau",
        "type": "melee",
        "portee": null,
        "bonus": 3,
        "avantages": 1,
        "degats": "3d6",
        "extra20": null,
        "allonge": 0
      }
    ],
    "attaquesSpeciales": [
      {
        "nom": "Double attaque",
        "texte": "Qui effectue deux attaques avec ses longs couteaux."
      }
    ],
    "actionsSpeciales": [
      {
        "nom": "Déluge de lames",
        "texte": "Si une créature à portée d’allonge de Qui lui inflige des dégâts, Qui utilise une action déclenchée pour taillader chaque créature à portée de son allonge. Une créature ciblée doit faire un test d’Agilité avec 2 désavantages ; elle subit 2d6 dégâts en cas d’échec ou la moitié en cas de réussite. Ensuite, Qui se déplace de 2 m sans déclencher d’attaques gratuites."
      }
    ],
    "magie": null,
    "finDuRound": [
      {
        "nom": "Régénération",
        "texte": "Qui guérit de 1d6 dégâts si elle n’est pas blessée ou neutralisée."
      },
      {
        "nom": "Accès de violence",
        "texte": "Lancez un d6. Sur un 3 ou plus, augmentez de 1 le nombre d’actions que Qui peut utiliser lors de son tour."
      }
    ],
    "adversaireEpique": false,
    "deuxTetes": false,
    "source": {
      "livre": "TEM",
      "page": 5
    }
  },
  {
    "nom": "Puzu",
    "kind": "CREATURE",
    "camp": "ennemi",
    "difficulte": 100,
    "descripteur": "Démon",
    "effroi": "terrifiant",
    "gabarit": "1",
    "perception": 13,
    "sens": [
      "vision véritable"
    ],
    "defense": 19,
    "armure": null,
    "bouclier": 0,
    "sante": 79,
    "folie": null,
    "corruption": 8,
    "attributs": {
      "force": 16,
      "agilite": 14,
      "intellect": 11,
      "volonte": 16
    },
    "vitesse": 18,
    "deplacements": [],
    "immunites": {
      "degats": [
        "maladies",
        "poison"
      ],
      "afflictions": [
        "etourdi",
        "fatigue",
        "effraye",
        "immobilise",
        "affaibli",
        "empoisonne",
        "ralenti",
        "stupefait"
      ]
    },
    "traits": [
      {
        "nom": "Défense contre les sorts",
        "texte": "Les sorts infligent moitié dégâts à Puzu. Il fait les tests pour résister aux sorts offensifs avec 1 avantage et les créatures qui attaquent le démon avec des sorts font leurs jets d’attaque avec 1 désavantage."
      },
      {
        "nom": "Ombres démoniaques",
        "texte": "Les zones éclairées sur 2 m autour de Puzu sont plongées dans l’ombre."
      },
      {
        "nom": "Création d’un glacé",
        "texte": "Une créature vivante neutralisée par Puzu meurt et se relève sous la forme d’un glacé à la fin du round suivant (voir p. 2). La créature ne conserve aucune de ses statistiques d’origine."
      }
    ],
    "attaques": [
      {
        "nom": "Arme naturelle",
        "type": "melee",
        "portee": null,
        "bonus": 6,
        "avantages": 2,
        "degats": "3d6",
        "extra20": null,
        "allonge": 0
      }
    ],
    "attaquesSpeciales": [
      {
        "nom": "Attaque frénétique",
        "texte": "Puzu attaque deux cibles différentes avec son arme naturelle, en effectuant chaque jet d’attaque avec 1 désavantage."
      },
      {
        "nom": "Possession",
        "texte": "Lorsqu’une créature perd la raison à cause du trait terrifiant du démon, ce dernier peut utiliser une action déclenchée pour effectuer un jet d’attaque de Volonté contre la Volonté de la créature qui a déclenché l’action. En cas de succès, Puzu disparaît et la créature devient possédée (L’Ombre du Seigneur Démon, p. 230)."
      }
    ],
    "actionsSpeciales": [
      {
        "nom": "Pas du Vide",
        "texte": "Puzu utilise une action ou une action déclenchée à son tour pour se téléporter vers un espace qu’il peut voir à portée moyenne. Lancez un d6. Sur un résultat de 1, le démon doit attendre 1 min avant de pouvoir à nouveau utiliser Pas du vide."
      }
    ],
    "magie": null,
    "finDuRound": [],
    "adversaireEpique": false,
    "deuxTetes": false,
    "source": {
      "livre": "TEM",
      "page": 6
    }
  }
]
);
