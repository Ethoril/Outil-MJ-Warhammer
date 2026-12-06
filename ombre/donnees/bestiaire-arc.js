// Fichier généré par `node tools/ombre/extraire-creatures-supplements.mjs ARC` — ne pas modifier à la main.
// Fiches de créatures et PNJ de Arcanes du Seigneur Démon (ARC), texte extrait de OSD_08_Arcanes_du_Seigneur_Demon_web_v0.txt
// (61 fiches ; page imprimée = page PDF - 2).
// Textes copiés tels quels (espaces normalisées) ; ce que la fiche ne dit pas reste null ou vide.
export const BESTIAIRE_ARC = Object.freeze(
[
  {
    "nom": "Cheval Ailé",
    "kind": "CREATURE",
    "camp": "ennemi",
    "difficulte": 50,
    "descripteur": "Animal",
    "effroi": null,
    "gabarit": "3",
    "perception": 14,
    "sens": [],
    "defense": 12,
    "armure": null,
    "bouclier": 0,
    "sante": 50,
    "folie": null,
    "corruption": null,
    "attributs": {
      "force": 15,
      "agilite": 12,
      "intellect": 9,
      "volonte": 14
    },
    "vitesse": 14,
    "deplacements": [
      "volant (piqué)"
    ],
    "immunites": {
      "degats": [],
      "afflictions": [
        "effraye"
      ]
    },
    "traits": [],
    "attaques": [
      {
        "nom": "Sabots",
        "type": "melee",
        "portee": null,
        "bonus": 5,
        "avantages": 1,
        "degats": "3d6",
        "extra20": null,
        "allonge": 0
      }
    ],
    "attaquesSpeciales": [],
    "actionsSpeciales": [
      {
        "nom": "Galop",
        "texte": "Le cheval ailé se déplace à trois fois sa Vitesse."
      },
      {
        "nom": "Manœuvre évasive",
        "texte": "Si le cheval ailé est la cible d’un jet d’attaque d’une créature qu’il peut voir, il peut utiliser une action déclenchée pour imposer 1 désavantage au jet d’attaque. Si l’attaque échoue, le cheval peut se déplacer jusqu’à la moitié de sa Vitesse sans déclencher d’attaques gratuites."
      }
    ],
    "magie": null,
    "finDuRound": [],
    "adversaireEpique": false,
    "deuxTetes": false,
    "source": {
      "livre": "ARC",
      "page": 26
    }
  },
  {
    "nom": "Draugr",
    "kind": "CREATURE",
    "camp": "ennemi",
    "difficulte": 50,
    "descripteur": "Mort-vivant",
    "effroi": "terrifiant",
    "gabarit": "2",
    "perception": 10,
    "sens": [
      "vision des ténèbres"
    ],
    "defense": 9,
    "armure": null,
    "bouclier": 0,
    "sante": 56,
    "folie": null,
    "corruption": null,
    "attributs": {
      "force": 16,
      "agilite": 9,
      "intellect": 10,
      "volonte": 14
    },
    "vitesse": 10,
    "deplacements": [],
    "immunites": {
      "degats": [
        "maladies",
        "poison"
      ],
      "afflictions": [
        "endormi",
        "charme",
        "etourdi",
        "malade",
        "fatigue",
        "effraye",
        "empoisonne",
        "stupefait"
      ],
      "autres": [
        "cumul de Folie"
      ]
    },
    "traits": [
      {
        "nom": "Résistance",
        "texte": "Les armes infligent moitié dégâts aux draugrs."
      },
      {
        "nom": "Vulnérabilité au feu",
        "texte": "Un draugr subit le double des dégâts de feu."
      }
    ],
    "attaques": [
      {
        "nom": "Griffes",
        "type": "melee",
        "portee": null,
        "bonus": 6,
        "avantages": 1,
        "degats": "2d6",
        "extra20": null,
        "allonge": 0
      }
    ],
    "attaquesSpeciales": [],
    "actionsSpeciales": [
      {
        "nom": "Taille de géant",
        "texte": "Pendant 1 min, le draugr a un Gabarit de 4, gagne un bonus de +10 en Santé et inflige 2d6 dégâts supplémentaires avec ses griffes. Le draugr ne peut utiliser Taille de Géant que s’il se trouve dans un espace dégagé suffisamment grand pour contenir une créature de Gabarit 4 avec un volume d’environ 4 m de côté. De plus, une fois qu’un draugr a utilisé cette capacité, il ne peut plus le faire avant de s’être reposé."
      },
      {
        "nom": "Nuage de fumée",
        "texte": "Le draugr utilise une action ou une action déclenchée à son tour pour se transformer en un nuage de fumée, se déplacer en volant jusqu’à sa Vitesse avant de reprendre sa forme normale. Tant qu’il est sous cette forme, il est immunisé contre tous les dégâts, peut se déplacer librement à travers toutes les ouvertures suffisamment grandes pour laisser passer l’air, et peut se déplacer à travers des espaces occupés par d’autres créatures."
      }
    ],
    "magie": null,
    "finDuRound": [
      {
        "nom": "Vile puanteur",
        "texte": "Chaque créature qui respire à portée courte d’un draugr doit effectuer un test de Force avec 1 désavantage. La cible est affaiblie pendant 1 round en cas d’échec. En cas de succès, elle est immunisée contre la Vile puanteur du draugr jusqu’à ce qu’elle se soit reposée."
      }
    ],
    "adversaireEpique": false,
    "deuxTetes": false,
    "source": {
      "livre": "ARC",
      "page": 27
    }
  },
  {
    "nom": "Einherjar",
    "kind": "CREATURE",
    "camp": "ennemi",
    "difficulte": 50,
    "descripteur": "Esprit",
    "effroi": "effrayant",
    "gabarit": "2",
    "perception": 9,
    "sens": [
      "vision des ténèbres"
    ],
    "defense": 17,
    "armure": "mailles",
    "bouclier": 2,
    "sante": 44,
    "folie": null,
    "corruption": null,
    "attributs": {
      "force": 14,
      "agilite": 11,
      "intellect": 9,
      "volonte": 12
    },
    "vitesse": 10,
    "deplacements": [],
    "immunites": {
      "degats": [
        "froid",
        "maladies",
        "feu",
        "poison"
      ],
      "afflictions": [
        "endormi",
        "malade",
        "fatigue",
        "effraye",
        "immobilise",
        "empoisonne",
        "ralenti"
      ],
      "autres": [
        "cumul de Folie"
      ]
    },
    "traits": [
      {
        "nom": "Éternel",
        "texte": "Quand un einherjar est neutralisé, il tombe à terre et semble mort. Il revient à la vie 24 h plus tard sans le moindre dégât."
      }
    ],
    "attaques": [
      {
        "nom": "Hache de bataille",
        "type": "melee",
        "portee": null,
        "bonus": 4,
        "avantages": 2,
        "degats": "2d6 + 2 plus 1d6 dégâts supplémentaires sur un résultat de 20+",
        "extra20": null,
        "allonge": 0
      },
      {
        "nom": "Grand bouclier",
        "type": "melee",
        "portee": null,
        "bonus": 4,
        "avantages": 2,
        "degats": "1d6 plus 1d3 plus 1d6 dégâts supplémentaires sur un résultat de 20+",
        "extra20": null,
        "allonge": 0,
        "talents": [
          {
            "nom": "Expert du combat",
            "texte": "Quand un einherjar utilise une action pour attaquer avec une arme, soit il inflige 1d6 dégâts supplémentaires avec cette attaque, soit il effectue une autre attaque contre une cible différente à n’importe quel moment avant la fin de son tour."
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
      "livre": "ARC",
      "page": 28
    }
  },
  {
    "nom": "Valkyrie",
    "kind": "CREATURE",
    "camp": "ennemi",
    "difficulte": 250,
    "descripteur": "Esprit",
    "effroi": "terrifiant",
    "gabarit": "1",
    "perception": 16,
    "sens": [
      "vision véritable"
    ],
    "defense": 15,
    "armure": "mailles",
    "bouclier": 0,
    "sante": 100,
    "folie": null,
    "corruption": null,
    "attributs": {
      "force": 14,
      "agilite": 13,
      "intellect": 14,
      "volonte": 12
    },
    "vitesse": 12,
    "deplacements": [],
    "immunites": {
      "degats": [
        "maladies",
        "poison"
      ],
      "afflictions": [
        "charme",
        "malade",
        "empoisonne"
      ],
      "autres": [
        "cumul de Folie"
      ]
    },
    "traits": [
      {
        "nom": "Défense contre les sorts",
        "texte": "Les sorts infligent moitié dégâts à une valkyrie, et cette dernière effectue les tests pour y résister avec 1 avantage. Une créature qui l’attaque avec un sort effectue son jet d’attaque avec 1 désavantage."
      },
      {
        "nom": "Aura de la gloire",
        "texte": "Une lumière scintillante et douce se répand dans l’air à portée courte, tout autour de la valkyrie. Chaque créature dans la zone d’effet ne peut être effrayée, effectue ses jets d’attaque avec 1 avantage, et ses attaques avec une arme infligent 1d6 dégâts supplémentaires."
      },
      {
        "nom": "Révélé dans la mort",
        "texte": "Une valkyrie et tout ce qu’elle chevauche sont invisibles pour toutes les créatures autres que les valkyries, les esprits et les créatures neutralisées. Si la valkyrie utilise une action pour attaquer, elle perd ce trait pendant 1 round."
      }
    ],
    "attaques": [
      {
        "nom": "Lance",
        "type": "melee",
        "portee": "courte",
        "bonus": 4,
        "avantages": 2,
        "degats": "3d6",
        "extra20": null,
        "allonge": 0
      },
      {
        "nom": "Épée",
        "type": "melee",
        "portee": null,
        "bonus": 4,
        "avantages": 2,
        "degats": "3d6 + 2",
        "extra20": null,
        "allonge": 0
      }
    ],
    "attaquesSpeciales": [
      {
        "nom": "Deux attaques",
        "texte": "La valkyrie utilise une action pour attaquer deux cibles différentes avec son épée ou sa lance. L’attaque de lance inflige 2d6 dégâts et l’attaque d’épée inflige 2d6+2 dégâts."
      }
    ],
    "actionsSpeciales": [
      {
        "nom": "Choix du défunt",
        "texte": "La valkyrie choisit une créature vivante neutralisée à portée de son allonge et la touche. Elle libère son âme et vole le dernier souffle de la créature qui meurt. Quand la valkyrie retourne au Valhalla, toutes les âmes qu’elle a ainsi récoltées deviennent des einherjar, et les créatures à qui appartenaient les âmes ne peuvent pas être ressuscitées."
      }
    ],
    "magie": null,
    "finDuRound": [],
    "adversaireEpique": false,
    "deuxTetes": false,
    "source": {
      "livre": "ARC",
      "page": 28
    }
  },
  {
    "nom": "Fossergrim",
    "kind": "CREATURE",
    "camp": "ennemi",
    "difficulte": 100,
    "descripteur": "Fée",
    "effroi": null,
    "gabarit": "1",
    "perception": 13,
    "sens": [
      "vision des ombres"
    ],
    "defense": 20,
    "armure": null,
    "bouclier": 0,
    "sante": 25,
    "folie": null,
    "corruption": null,
    "attributs": {
      "force": 13,
      "agilite": 13,
      "intellect": 12,
      "volonte": 9
    },
    "vitesse": 8,
    "deplacements": [
      "nageur"
    ],
    "immunites": {
      "degats": [
        "maladies",
        "poison"
      ],
      "afflictions": [
        "charme",
        "malade",
        "empoisonne"
      ]
    },
    "traits": [
      {
        "nom": "Défense contre les sorts",
        "texte": "Les sorts infligent moitié dégâts aux fossergrims, et ces derniers effectuent les tests pour y résister avec 1 avantage. Une créature attaquant un fossergrim avec un sort effectue son jet d’attaque avec 1 désavantage, ou 2 désavantages si le fossergrim est dans l’eau."
      },
      {
        "nom": "Nageur rapide",
        "texte": "Tant qu’il est partiellement ou totalement dans l’eau, un fossergrim gagne un bonus de +24 à sa Vitesse."
      },
      {
        "nom": "Vulnérabilité au fer",
        "texte": "Un fossergrim est affaibli quand il est en contact avec du fer."
      }
    ],
    "attaques": [
      {
        "nom": "Épée en os",
        "type": "melee",
        "portee": null,
        "bonus": 3,
        "avantages": 1,
        "degats": "2d6 + 2",
        "extra20": null,
        "allonge": 0,
        "notes": "ou 5 avantages si le fossergrim est partiellement ou totalement dans l’eau"
      }
    ],
    "attaquesSpeciales": [
      {
        "nom": "Double attaque",
        "texte": "Le fossergrim attaque deux fois avec une arme. Il effectue chaque jet d’attaque avec 1 désavantage."
      }
    ],
    "actionsSpeciales": [
      {
        "nom": "Sort rapide",
        "texte": "Le fossergrim peut utiliser une action déclenchée à son tour pour lancer un sort qui nécessiterait normalement une action."
      }
    ],
    "magie": {
      "puissance": 2,
      "sorts": [
        {
          "tradition": "enchantement",
          "nom": "présence",
          "utilisations": 3
        },
        {
          "tradition": "enchantement",
          "nom": "charme",
          "utilisations": 2
        },
        {
          "tradition": "enchantement",
          "nom": "asservissement de l’esprit",
          "utilisations": 1
        },
        {
          "tradition": "eau",
          "nom": "gel",
          "utilisations": 3
        },
        {
          "tradition": "eau",
          "nom": "noyade",
          "utilisations": 2
        },
        {
          "tradition": "eau",
          "nom": "vague",
          "utilisations": 1
        }
      ]
    },
    "finDuRound": [
      {
        "nom": "Régénération aquatique",
        "texte": "S’il se trouve partiellement ou totalement dans l’eau, le fossergrim soigne 1d6 + 2 dégâts."
      },
      {
        "nom": "Lien de la cascade",
        "texte": "Si un fossergrim est éloigné d’au moins 1500 m d’une chute d’eau, il subit 1d6 dégâts et devient affaibli pendant 1 round."
      }
    ],
    "adversaireEpique": false,
    "deuxTetes": false,
    "source": {
      "livre": "ARC",
      "page": 29
    }
  },
  {
    "nom": "Géant des Montagnes",
    "kind": "CREATURE",
    "camp": "ennemi",
    "difficulte": 1000,
    "descripteur": "Géant",
    "effroi": "effrayant",
    "gabarit": "20",
    "perception": 8,
    "sens": [],
    "defense": 17,
    "armure": null,
    "bouclier": 0,
    "sante": 500,
    "folie": null,
    "corruption": null,
    "attributs": {
      "force": 20,
      "agilite": 9,
      "intellect": 8,
      "volonte": 15
    },
    "vitesse": 10,
    "deplacements": [],
    "immunites": {
      "degats": [
        "froid"
      ],
      "afflictions": []
    },
    "traits": [
      {
        "nom": "Colossal",
        "texte": "Un géant des montagnes ne subit que la moitié des dégâts infligés par des créatures d’un Gabarit inférieur de moitié au sien ou plus petites. Il ne peut pas être charmé, contraint, étourdi, immobilisé, ralenti ou stupéfait par des effets produits par des créatures d’un Gabarit inférieur de moitié au sien ou plus petites."
      },
      {
        "nom": "Stupidité",
        "texte": "Un géant effectue tous ses tests et jets d’attaque d’Intellect avec 1 désavantage. Les créatures effectuent leurs jets d’attaque contre l’Intellect du géant avec 1 avantage."
      },
      {
        "nom": "Piétinement",
        "texte": "Quand un géant se déplace dans un espace occupé par une créature au sol, cette dernière doit réussir un test d’Agilité ou subir 3d6 dégâts et tomber à terre. Si la créature est déjà à terre, elle subit 1d6 dégâts supplémentaires. Une créature doit effectuer ce jet une fois par round, quel que soit le nombre de fois que le géant traverse son espace."
      },
      {
        "nom": "Chute de géant",
        "texte": "Quand un effet met à terre un géant, son corps couvre une zone aussi longue que sa taille (entre 20 et 30 m) et aussi large que son Gabarit. Cette zone commence au bord de l’espace qu’il occupait et s’étend dans la direction opposées à la source de l’effet qui l’a mis à terre. Tout ce qui s’y trouve subit 2d6 dégâts x le Gabarit du géant. Une créature peut effectuer un test d’Agilité avec un nombre de désavantages égal à la moitié du Gabarit du géant. Si elle réussit, elle subit la moitié des dégâts et se déplace sur l’espace dégagé le plus proche hors de la zone concernée. En cas d’échec, la créature est piégée sous le corps du géant. Une créature ainsi piégée est à terre, aveuglée, immobilisée et bénéficie d’un abri total. Elle peut utiliser une action pour effectuer un test d’Agilité avec un nombre de désavantages égal à la moitié du Gabarit du géant. En cas de succès, la créature se déplace de la moitié de sa Vitesse dans la direction de son choix. Si elle quitte la zone d’effet, elle se débarrasse de ces afflictions. Sinon, elle reste piégée."
      }
    ],
    "attaques": [
      {
        "nom": "Poing",
        "type": "melee",
        "portee": null,
        "bonus": 10,
        "avantages": 3,
        "degats": "8d6 + 5 plus Fracassement brutal",
        "extra20": null,
        "allonge": 0,
        "talents": [
          {
            "nom": "Fracassement brutal",
            "texte": "Une cible d’un Gabarit inférieur de moitié à celui du géant ou plus petite doit obtenir un succès à un test de Force avec 3 désavantages ou être mise à terre."
          }
        ]
      },
      {
        "nom": "Rocher",
        "type": "distance",
        "portee": "extrême",
        "bonus": 10,
        "avantages": 1,
        "degats": "6d6",
        "extra20": null,
        "allonge": 0
      }
    ],
    "attaquesSpeciales": [
      {
        "nom": "Attaque massive",
        "texte": "Chaque créature située dans un cube de 5 m de côté, centré sur un point jusqu’à 15 m du géant, doit obtenir un succès à un test d’Agilité avec 1 désavantage ou subir 8d6 + 5 dégâts et les effets de Fracassement brutal."
      }
    ],
    "actionsSpeciales": [],
    "magie": null,
    "finDuRound": [],
    "adversaireEpique": false,
    "deuxTetes": false,
    "source": {
      "livre": "ARC",
      "page": 30
    }
  },
  {
    "nom": "Génie des Glaces",
    "kind": "CREATURE",
    "camp": "ennemi",
    "difficulte": 100,
    "descripteur": "Génie",
    "effroi": null,
    "gabarit": "2",
    "perception": 10,
    "sens": [
      "vision véritable"
    ],
    "defense": 16,
    "armure": null,
    "bouclier": 0,
    "sante": 40,
    "folie": null,
    "corruption": null,
    "attributs": {
      "force": 17,
      "agilite": 10,
      "intellect": 7,
      "volonte": 12
    },
    "vitesse": 8,
    "deplacements": [
      "Arpenteur des glaces"
    ],
    "immunites": {
      "degats": [
        "l’acide",
        "froid",
        "maladies",
        "poison"
      ],
      "afflictions": [
        "aveugle",
        "etourdi",
        "assourdi",
        "malade",
        "fatigue",
        "effraye",
        "immobilise",
        "empoisonne",
        "a-terre",
        "ralenti",
        "stupefait"
      ],
      "autres": [
        "cumul de Folie"
      ]
    },
    "traits": [
      {
        "nom": "Glace résistance",
        "texte": "Les armes infligent moitié dégâts aux génies des glaces. Quand il subit des dégâts de feu, il gagne un bonus de +2 en Vitesse et est affaibli pendant 1 round."
      },
      {
        "nom": "Puissance de l’eau",
        "texte": "Lorsqu’un génie des glaces devrait subir les dégâts d’un sort de l’Eau, à la place, le montant de ces dégâts est ajouté à sa Santé et perdure pendant 1 min. Tant que le génie à une Santé d’au moins 60, il gagne un bonus de +1 à son Gabarit. Tant que le génie à une Santé d’au moins 120, son bonus à son Gabarit augmente de 1."
      },
      {
        "nom": "Arpenteur des glaces",
        "texte": "Un génie des glaces ignore les effets des terrains difficiles constitués de glace et de neige."
      },
      {
        "nom": "Vulnérabilité au feu",
        "texte": "Un génie des glaces effectue ses tests pour résister aux sorts du Feu avec 1 désavantage, et ces sorts lui infligent doubles dégâts."
      }
    ],
    "attaques": [
      {
        "nom": "Poing",
        "type": "melee",
        "portee": null,
        "bonus": 7,
        "avantages": 0,
        "degats": "6d6",
        "extra20": null,
        "allonge": 0,
        "texte": "le génie effectue son jet d’attaque avec 1 avantage si la cible est en contact avec de la neige ou de la glace."
      }
    ],
    "attaquesSpeciales": [],
    "actionsSpeciales": [],
    "magie": null,
    "finDuRound": [
      {
        "nom": "Présence réfrigérante",
        "texte": "Des ondes de froid mortel irradient du corps du génie, gelant tous les liquides à portée courte. Chaque créature à portée courte doit obtenir un succès à un test de Force ou subir 3d6 dégâts."
      }
    ],
    "adversaireEpique": false,
    "deuxTetes": false,
    "source": {
      "livre": "ARC",
      "page": 31
    },
    "notes": "Gabarit : 2 ou supérieur"
  },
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
    "corruption": null,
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
      ],
      "autres": [
        "cumul de Folie"
      ]
    },
    "traits": [
      {
        "nom": "Arpenteur des glaces",
        "texte": "Un glacé ignore les effets des terrains difficiles constitués de glace et de neige."
      },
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
        "nom": "Griffe",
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
            "texte": "Une cible vivante doit réussir un test de Force ou être ralentie pendant 1 round. Tant qu’elle est ralentie de la sorte, elle effectue ses tests et ses jets d’attaque avec 1 désavantage. Une cible déjà ralentie, subit à la place 1d6 dégâts supplémentaires."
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
      "livre": "ARC",
      "page": 33
    },
    "notes": "Forme monstrueuse ; d6 Forme — Bête plausible. La forme du monstre pourrait exis- 1 ter naturellement dans le monde, même si ce n’est pas le cas. Hybride. La forme du monstre combine les carac- 2 téristiques et les traits de deux animaux, comme un hibou et un ours. Bête avec des traits humains. Le monstre a une forme animale avec au moins un trait humain. Il celle d’un humain."
  },
  {
    "nom": "Dragon Ancestral",
    "kind": "CREATURE",
    "camp": "ennemi",
    "difficulte": 1000,
    "descripteur": "Monstre",
    "effroi": "effrayant",
    "gabarit": "8",
    "perception": 20,
    "sens": [
      "vision véritable"
    ],
    "defense": 24,
    "armure": null,
    "bouclier": 0,
    "sante": 220,
    "folie": null,
    "corruption": null,
    "attributs": {
      "force": 18,
      "agilite": 12,
      "intellect": 15,
      "volonte": 17
    },
    "vitesse": 16,
    "deplacements": [
      "volant (piqué)"
    ],
    "immunites": {
      "degats": [
        "feu"
      ],
      "afflictions": [
        "endormi",
        "charme",
        "etourdi",
        "effraye",
        "stupefait"
      ]
    },
    "traits": [
      {
        "nom": "Colossal",
        "texte": "Un dragon ancestral ne subit que la moitié des dégâts infligés par des créatures d’un Gabarit inférieur de moitié au sien ou plus petites. Il ne peut pas être contraint, immobilisé ou ralenti par des effets produits par des créatures d’un Gabarit inférieur de moitié au sien ou plus petites."
      },
      {
        "nom": "Défense contre les sorts",
        "texte": "Les sorts infligent moitié dégâts aux dragons et ces derniers effectuent les tests pour y résister avec 1 avantage. Une créature attaquant un dragon avec un sort effectue son jet d’attaque avec 1 désavantage."
      },
      {
        "nom": "Écailles d’acier",
        "texte": "Les écailles d’un dragon ancestral imposent 1 désavantage aux jets d’attaque effectués contre sa Défense."
      },
      {
        "nom": "Réflexes aiguisés",
        "texte": "Un dragon ancestral peut utiliser deux actions déclenchées par round."
      }
    ],
    "attaques": [
      {
        "nom": "Griffes",
        "type": "melee",
        "portee": null,
        "bonus": 8,
        "avantages": 3,
        "degats": "2d6+3",
        "extra20": null,
        "allonge": 0
      },
      {
        "nom": "Morsure",
        "type": "melee",
        "portee": null,
        "bonus": 8,
        "avantages": 3,
        "degats": "3d6 plus 2d6 de feu",
        "extra20": null,
        "allonge": 0
      },
      {
        "nom": "Queue",
        "type": "melee",
        "portee": null,
        "bonus": 8,
        "avantages": 3,
        "degats": "2d6",
        "extra20": "Renversement",
        "allonge": 0,
        "talents": [
          {
            "nom": "Renversement",
            "texte": "Une cible doit obtenir un succès à un test d’Agilité avec 1 désavantage ou tomber à terre. Si le total du jet est inférieur ou égal à 0, la cible est aussi déplacée de 1d6 m en s’éloignant du dragon, et elle ne peut pas se relever avant 1 round."
          }
        ]
      }
    ],
    "attaquesSpeciales": [
      {
        "nom": "Frénésie d’attaques",
        "texte": "Le dragon attaque deux fois avec ses griffes, une fois avec sa morsure et une fois avec sa queue."
      },
      {
        "nom": "Souffle de feu",
        "texte": "Le dragon crache des flammes dans un cône de 12 m de long à partir d’un point à sa portée. Les flammes infligent 8d6 + 5 à tout ce qui se trouve dans la zone. Toute créature présente dans la zone peut faire un test d’Agilité avec 2 désavantages. En cas de succès, la créature subit la moitié des dégâts ou prend feu en cas d’échec. Après qu’un dragon a utilisé Souffle de feu, lancez 1d6. Sur un résultat de 1, le dragon perd cette attaque pendant 1 min. Sur un résultat de 2 à 5, le dragon perd cette attaque pendant 1 round. Sur un résultat de 6, le dragon ne perd pas cette attaque."
      },
      {
        "nom": "Griffes rapides",
        "texte": "Quand une créature se déplace à portée d’allonge du dragon, ce dernier peut utiliser une action déclenchée pour l’attaquer avec ses griffes."
      }
    ],
    "actionsSpeciales": [],
    "magie": null,
    "finDuRound": [],
    "adversaireEpique": false,
    "deuxTetes": false,
    "source": {
      "livre": "ARC",
      "page": 34
    }
  },
  {
    "nom": "Fenrir",
    "kind": "CREATURE",
    "camp": "ennemi",
    "difficulte": 100,
    "descripteur": "Monstre",
    "effroi": "effrayant",
    "gabarit": "4",
    "perception": 14,
    "sens": [
      "vision des ténèbres"
    ],
    "defense": 16,
    "armure": null,
    "bouclier": 0,
    "sante": 100,
    "folie": null,
    "corruption": null,
    "attributs": {
      "force": 16,
      "agilite": 14,
      "intellect": 10,
      "volonte": 13
    },
    "vitesse": 12,
    "deplacements": [],
    "immunites": {
      "degats": [],
      "afflictions": [
        "immobilise",
        "ralenti"
      ],
      "autres": [
        "cumul Folie"
      ]
    },
    "traits": [],
    "attaques": [
      {
        "nom": "Crocs",
        "type": "melee",
        "portee": null,
        "bonus": 6,
        "avantages": 1,
        "degats": "3d6 ou 5d6 contre une cibla à terre",
        "extra20": "Mutilation",
        "allonge": 0,
        "talents": [
          {
            "nom": "Mutiler",
            "texte": "Si la cible a au moins une main, elle doit effectuer un test d’Agilité. En cas d’échec, le fenrir lui arrache une main. À la fin de chaque round, la cible subit des dégâts égaux à la moitié de sa vitesse de guérison. Elle, ou une autre créature, peut utiliser une action pour lui faire un garrot."
          }
        ]
      }
    ],
    "attaquesSpeciales": [
      {
        "nom": "Traquer et renverser",
        "texte": "Le fenrir se déplace jusqu’à sa Vitesse et attaque avec ses crocs. Si la cible subit des dégâts à cause de cette attaque, elle doit obtenir un succès à un test d’Agilité avec 1 désavantage ou être mise à terre."
      }
    ],
    "actionsSpeciales": [
      {
        "nom": "Avaler le soleil et la lune",
        "texte": "Le fenrir régurgite une ombre ayant l’apparence d’un loup qui occupe un volume de 10 m de côté à partir d’un point à sa portée. L’ombre demeure jusqu’à ce que le fenrir soit neutralisé ou utilise à nouveau cette action. Toutes les lumières dans la zone se transforment en ténèbres. Une fois que le fenrir a utilisé cette capacité, il ne peut plus le faire avant d’avoir terminé une période de repos."
      }
    ],
    "magie": null,
    "finDuRound": [],
    "adversaireEpique": false,
    "deuxTetes": false,
    "source": {
      "livre": "ARC",
      "page": 34
    }
  },
  {
    "nom": "Kraken",
    "kind": "CREATURE",
    "camp": "ennemi",
    "difficulte": 1000,
    "descripteur": "Monstre",
    "effroi": "terrifiant",
    "gabarit": "15",
    "perception": 15,
    "sens": [
      "vision des ténèbres"
    ],
    "defense": 13,
    "armure": null,
    "bouclier": 0,
    "sante": 120,
    "folie": null,
    "corruption": null,
    "attributs": {
      "force": 20,
      "agilite": 13,
      "intellect": 11,
      "volonte": 18
    },
    "vitesse": 10,
    "deplacements": [
      "nageur"
    ],
    "immunites": {
      "degats": [],
      "afflictions": [
        "etourdi",
        "a-terre",
        "stupefait"
      ],
      "autres": [
        "cumul de Folie"
      ]
    },
    "traits": [
      {
        "nom": "Colossal",
        "texte": "Un kraken ne subit que la moitié des dégâts infligés par des créatures d’un Gabarit inférieur de moitié au sien ou plus petites. Il ne peut pas être contraint, immobilisé ou ralenti par des effets produits par des créatures d’un Gabarit inférieur de moitié au sien ou plus petites."
      },
      {
        "nom": "Tentacules indépendants",
        "texte": "Le kraken possède huit tentacules, chacun d’eux agissant indépendamment de la créature et subissant des dégâts séparément. À chaque round, le kraken et ses tentacules peuvent chacun prendre un tour. Voir Tentacules de kraken pour leurs caractéristiques."
      }
    ],
    "attaques": [
      {
        "nom": "Bec",
        "type": "melee",
        "portee": null,
        "bonus": 10,
        "avantages": 3,
        "degats": "2d6 + 6",
        "extra20": "Avaler",
        "allonge": 0,
        "notes": "allonge 1",
        "talents": [
          {
            "nom": "Avaler",
            "texte": "Si la cible est plus petite que le kraken, elle doit effectuer un test d’Agilité avec 1 désavantage, ou 3 désavantages si elle est saisie. Si elle le rate, elle est avalée. Une créature avalée est vulnérable, se déplace avec le kraken et ne peut percevoir autre chose que ce qui se trouve dans le corps du monstre. À la fin de chaque round, la créature avalée subit 2d6 dégâts à cause des fluides digestifs du kraken. Si le kraken est neutralisé, il régurgite toutes les créatures qu’il a avalées. Chacune d’elles tombe à terre dans un espace dégagé à 1d3 m de la créature."
          }
        ]
      }
    ],
    "attaquesSpeciales": [],
    "actionsSpeciales": [
      {
        "nom": "Nuage d’encre",
        "texte": "Lorsque le corps du kraken est sous l’eau et qu’il a encaissé un total de dégâts supérieur ou égal à 100, ou qu’il a perdu quatre tentacules, il peut utiliser une action déclenchée pour éjecter de l’encre dans un cône de 20 m de long. L’encre obscurcit totalement la zone. Puis, le kraken se déplace jusqu’à deux fois sa Vitesse sans déclencher d’attaques gratuites."
      }
    ],
    "magie": null,
    "finDuRound": [],
    "adversaireEpique": false,
    "deuxTetes": false,
    "source": {
      "livre": "ARC",
      "page": 35
    },
    "notes": "Gabarit : 15 (aquatique) ; tentacules indépendants"
  },
  {
    "nom": "Tentacule de Kraken",
    "kind": "CREATURE",
    "camp": "ennemi",
    "difficulte": null,
    "descripteur": "",
    "effroi": null,
    "gabarit": "10",
    "perception": 15,
    "sens": [
      "aveugle"
    ],
    "defense": 13,
    "armure": null,
    "bouclier": 0,
    "sante": 30,
    "folie": null,
    "corruption": null,
    "attributs": {
      "force": 20,
      "agilite": 13,
      "intellect": null,
      "volonte": null
    },
    "vitesse": null,
    "deplacements": [],
    "immunites": {
      "degats": [],
      "afflictions": [],
      "autres": [
        "afflictions"
      ]
    },
    "traits": [],
    "attaques": [
      {
        "nom": "Tentacule",
        "type": "melee",
        "portee": null,
        "bonus": 10,
        "avantages": 2,
        "degats": "1d6 + 6 plus Saisie",
        "extra20": null,
        "allonge": 0,
        "talents": [
          {
            "nom": "Saisir",
            "texte": "Le kraken peut tenter de saisir la cible au cours de la même attaque. Si la cible est déjà saisie, le tentacule maintient sa prise et déplace la victime de 1d6 m vers le bec du kraken."
          }
        ]
      }
    ],
    "attaquesSpeciales": [
      {
        "nom": "Fracasser les proies",
        "texte": "Si le tentacule du kraken a saisi une créature, il peut effectuer une attaque avec contre une autre créature dans un rayon de 10 m. Le tentacule effectue un jet d’attaque de Force avec 1 avantage contre la cible. Sur un succès, la cible et la créature saisie par le tentacule subissent chacune 1d6+6 dégâts. Ensuite, lancez un d6. Sur un résultat impair, la créature saisie se débarrasse de l’affliction saisie. Sur un résultat pair, le tentacule maintient sa prise."
      },
      {
        "nom": "Démembrement",
        "texte": "Le tentacule du kraken attaque une créature saisie par un autre tentacule, en effectuant un jet d’attaque de Force avec 3 avantages contre la Force de la cible. En cas de succès, la victime subit 3d6 + 6 dégâts. Si la cible est neutralisée, elle est coupée en deux et meurt."
      }
    ],
    "actionsSpeciales": [],
    "magie": null,
    "finDuRound": [],
    "adversaireEpique": false,
    "deuxTetes": false,
    "source": {
      "livre": "ARC",
      "page": 35
    },
    "notes": "se déplace avec le kraken"
  },
  {
    "nom": "Lindorm",
    "kind": "CREATURE",
    "camp": "ennemi",
    "difficulte": 250,
    "descripteur": "Monstre",
    "effroi": "effrayant",
    "gabarit": "12",
    "perception": 14,
    "sens": [
      "vision des ténèbres"
    ],
    "defense": 15,
    "armure": null,
    "bouclier": 0,
    "sante": 120,
    "folie": null,
    "corruption": null,
    "attributs": {
      "force": 18,
      "agilite": 11,
      "intellect": 6,
      "volonte": 10
    },
    "vitesse": 8,
    "deplacements": [],
    "immunites": {
      "degats": [],
      "afflictions": [
        "a-terre"
      ]
    },
    "traits": [
      {
        "nom": "Colossal",
        "texte": "Un lindorm ne subit que la moitié des dégâts infligés par des créatures d’un Gabarit inférieur de moitié au sien ou plus petites. Il ne peut pas être contraint, immobilisé ou ralenti par des effets produits par des créatures d’un Gabarit inférieur de moitié au sien ou plus petites."
      },
      {
        "nom": "Écailles d’acier",
        "texte": "Les écailles d’un lindorm imposent 1 désavantage aux jets d’attaque effectués contre sa Défense."
      }
    ],
    "attaques": [
      {
        "nom": "Crochets",
        "type": "melee",
        "portee": null,
        "bonus": 8,
        "avantages": 1,
        "degats": "4d6 plus Eitr",
        "extra20": null,
        "allonge": 0,
        "notes": "ou 2 avantages contre une cible saisie",
        "talents": [
          {
            "nom": "Eitr",
            "texte": "Le lindorm injecte à sa proie de l’Eitr, la substance toxique qui serait à l’origine de toute vie, l’obligeant à faire un test de Force avec 3 désavantages. En cas d’échec, elle subit autant de dégâts que la moitié de sa Santé. En cas de succès, elle subit autant de dégâts que le quart de sa Santé."
          }
        ]
      }
    ],
    "attaquesSpeciales": [
      {
        "nom": "Étreinte écrasante",
        "texte": "Le lindorm enserre une proie à sa portée et utilise son corps pour la saisir. Il effectue un jet d’attaque de Force avec 1 avantage contre l’Agilité de la cible. En cas de succès, la cible subit 3d6 dégâts et est saisie pendant 1 round. Si la cible est déjà ainsi saisie, à la place elle subit 4d6 dégâts supplémentaires et le lindorm maintient son emprise. Une créature saisie effectue avec 2 désavantages ses jets d’attaque de Force et d’Agilité pour se débarrasser de l’affliction saisi."
      }
    ],
    "actionsSpeciales": [
      {
        "nom": "Évasion sinueuse",
        "texte": "Lorsqu’une créature obtient un échec au cours d’un jet d’attaque contre le lindorm, ce dernier peut utiliser une action déclenchée pour se déplacer jusqu’à la moitié de sa Vitesse. Il déplace avec lui une éventuelle créature qu’il a saisie."
      },
      {
        "nom": "Crochets foudroyants",
        "texte": "Lorsqu’une créature se déplace à portée du lindorm, il peut utiliser une action déclenchée pour l’attaquer avec ses crochets."
      }
    ],
    "magie": null,
    "finDuRound": [],
    "adversaireEpique": false,
    "deuxTetes": false,
    "source": {
      "livre": "ARC",
      "page": 35
    },
    "notes": "Défense : naturelle"
  },
  {
    "nom": "Ver Blanc",
    "kind": "CREATURE",
    "camp": "ennemi",
    "difficulte": 250,
    "descripteur": "Monstre",
    "effroi": "terrifiant",
    "gabarit": "5",
    "perception": 14,
    "sens": [
      "vision des ténèbres"
    ],
    "defense": 18,
    "armure": null,
    "bouclier": 0,
    "sante": 200,
    "folie": null,
    "corruption": null,
    "attributs": {
      "force": 19,
      "agilite": 10,
      "intellect": 6,
      "volonte": 10
    },
    "vitesse": 12,
    "deplacements": [
      "Arpenteur des glaces"
    ],
    "immunites": {
      "degats": [
        "froid"
      ],
      "afflictions": [
        "effraye"
      ],
      "autres": [
        "cumul de Folie"
      ]
    },
    "traits": [
      {
        "nom": "Arpenteur des glaces",
        "texte": "Un ver blanc ignore les effets des terrains difficiles constitués de glace et de neige."
      },
      {
        "nom": "Horreur glaciale",
        "texte": "Lorsqu’une créature cumule de la Folie à la vue d’un ver blanc, elle est ralentie tant qu’elle reste effrayée."
      }
    ],
    "attaques": [
      {
        "nom": "Morsure",
        "type": "melee",
        "portee": null,
        "bonus": 9,
        "avantages": 3,
        "degats": "7d6 plus Gel profond",
        "extra20": null,
        "allonge": 0,
        "talents": [
          {
            "nom": "Gel profond",
            "texte": "Une cible vivante doit obtenir un succès à un test de Force ou être ralentie pendant 1 round. Tant qu’elle est ralentie de la sorte, elle effectue ses tests et ses jets d’attaque avec 1 désavantage. Une cible déjà ralentie, subit à la place 3d6 dégâts supplémentaires."
          }
        ]
      }
    ],
    "attaquesSpeciales": [
      {
        "nom": "Attaque massive",
        "texte": "Chaque créature située dans un cube de 4 m de côté, centré sur un point à portée du ver blanc, doit obtenir un succès à un test d’Agilité avec 1 désavantage ou subir 7d6 dégâts et les effets de Gel profond."
      },
      {
        "nom": "Vortex polaire",
        "texte": "Le ver blanc exhale un souffle de froid mortel dans un cône de 12 m de long à partir d’un point à sa portée. Le froid inflige 7d6 + 10 dégâts à tout ce qui se trouve dans la zone. Une créature qui obtient un succès à un test de Force subit la moitié des dégâts. Une fois qu’il a utilisé cette capacité, le ver blanc doit attendre 1 round avant de pouvoir de nouveau l’utiliser."
      }
    ],
    "actionsSpeciales": [],
    "magie": null,
    "finDuRound": [
      {
        "nom": "Présence réfrigérante",
        "texte": "Des ondes de froid mortel irradient du corps du ver blanc gelant tous les liquides à portée courte. Chaque créature à portée courte doit obtenir un succès à un test de Force ou subir 3d6 dégâts."
      }
    ],
    "adversaireEpique": false,
    "deuxTetes": false,
    "source": {
      "livre": "ARC",
      "page": 36
    }
  },
  {
    "nom": "Vouivre",
    "kind": "CREATURE",
    "camp": "ennemi",
    "difficulte": 250,
    "descripteur": "Monstre",
    "effroi": "effrayant",
    "gabarit": "3",
    "perception": 11,
    "sens": [
      "vision des ombres"
    ],
    "defense": 17,
    "armure": null,
    "bouclier": 0,
    "sante": 125,
    "folie": null,
    "corruption": null,
    "attributs": {
      "force": 17,
      "agilite": 10,
      "intellect": 7,
      "volonte": 10
    },
    "vitesse": 12,
    "deplacements": [
      "volant"
    ],
    "immunites": {
      "degats": [],
      "afflictions": [
        "endormi",
        "charme"
      ]
    },
    "traits": [],
    "attaques": [
      {
        "nom": "Morsure",
        "type": "melee",
        "portee": null,
        "bonus": 7,
        "avantages": 1,
        "degats": "3d6",
        "extra20": null,
        "allonge": 0
      },
      {
        "nom": "Griffes",
        "type": "melee",
        "portee": null,
        "bonus": 7,
        "avantages": 1,
        "degats": "2d6",
        "extra20": null,
        "allonge": 0
      },
      {
        "nom": "Dard",
        "type": "melee",
        "portee": null,
        "bonus": 7,
        "avantages": 1,
        "degats": "2d6 plus Venin de vouivre",
        "extra20": null,
        "allonge": 0,
        "talents": [
          {
            "nom": "Venin de vouivre",
            "texte": "Une créature doit obtenir un succès à un test de Force avec 2 avantages ou subir 6d6 dégâts et être empoisonnée pendant 1 min. Une cible déjà empoisonnée subit à la place 3d6 dégâts supplémentaires."
          }
        ]
      }
    ],
    "attaquesSpeciales": [
      {
        "nom": "Morsure et griffe",
        "texte": "La vouivre attaque avec sa morsure et ses griffes."
      },
      {
        "nom": "Piqûre instinctive",
        "texte": "Quand une créature à portée d’allonge de la vouivre utilise une action, la vouivre peut utiliser une action déclenchée pour l’attaquer avec son dard."
      }
    ],
    "actionsSpeciales": [],
    "magie": null,
    "finDuRound": [],
    "adversaireEpique": false,
    "deuxTetes": false,
    "source": {
      "livre": "ARC",
      "page": 36
    }
  },
  {
    "nom": "Trow",
    "kind": "CREATURE",
    "camp": "ennemi",
    "difficulte": 5,
    "descripteur": "Nain",
    "effroi": null,
    "gabarit": "1/2",
    "perception": 12,
    "sens": [
      "vision des ténèbres"
    ],
    "defense": 9,
    "armure": null,
    "bouclier": 0,
    "sante": 14,
    "folie": null,
    "corruption": null,
    "attributs": {
      "force": 11,
      "agilite": 8,
      "intellect": 11,
      "volonte": 9
    },
    "vitesse": 8,
    "deplacements": [],
    "immunites": {
      "degats": [],
      "afflictions": []
    },
    "traits": [
      {
        "nom": "Robuste constitution",
        "texte": "Un trow subit moitié moins de dégâts à cause du poison, et effectue ses tests avec 1 avantage pour éviter ou se débarrasser de l’affliction empoisonné."
      },
      {
        "nom": "Connaissance du milieu souterrain",
        "texte": "Un trow peut effectuer des tests de Perception pour remarquer ou trouver des éléments cachés dans la maçonnerie. De plus, sous terre, un trow sait toujours à quelle profondeur il se trouve approximativement et sait toujours où est le nord."
      }
    ],
    "attaques": [
      {
        "nom": "Pic",
        "type": "melee",
        "portee": null,
        "bonus": 1,
        "avantages": 0,
        "degats": "1d6 + 2",
        "extra20": null,
        "allonge": 0
      }
    ],
    "attaquesSpeciales": [],
    "actionsSpeciales": [],
    "magie": null,
    "finDuRound": [],
    "adversaireEpique": false,
    "deuxTetes": false,
    "source": {
      "livre": "ARC",
      "page": 38
    }
  },
  {
    "nom": "Jotun",
    "kind": "CREATURE",
    "camp": "ennemi",
    "difficulte": 25,
    "descripteur": "Jotun",
    "effroi": null,
    "gabarit": "2",
    "perception": 8,
    "sens": [],
    "defense": 14,
    "armure": "cuir-bouilli",
    "bouclier": 2,
    "sante": 26,
    "folie": null,
    "corruption": null,
    "attributs": {
      "force": 14,
      "agilite": 9,
      "intellect": 8,
      "volonte": 11
    },
    "vitesse": 10,
    "deplacements": [],
    "immunites": {
      "degats": [],
      "afflictions": []
    },
    "traits": [
      {
        "nom": "Accoutumé au froid",
        "texte": "Un jotun ne subit que la moitié des dégâts du froid, et n’est jamais soumis aux effets de l’exposition au froid."
      }
    ],
    "attaques": [
      {
        "nom": "Hache de bataille",
        "type": "melee",
        "portee": null,
        "bonus": 4,
        "avantages": 1,
        "degats": "2d6 + 2",
        "extra20": null,
        "allonge": 0
      },
      {
        "nom": "Grand bouclier",
        "type": "melee",
        "portee": null,
        "bonus": 4,
        "avantages": 1,
        "degats": "1d6",
        "extra20": null,
        "allonge": 0
      }
    ],
    "attaquesSpeciales": [],
    "actionsSpeciales": [
      {
        "nom": "Reprendre votre souffle",
        "texte": "Le jotun peut utiliser une action ou une action déclenchée à son tour pour soigner 5 dégâts. Une fois qu’il a repris son souffle, il ne peut plus le faire avant d’avoir terminé une période de repos."
      }
    ],
    "magie": null,
    "finDuRound": [],
    "adversaireEpique": false,
    "deuxTetes": false,
    "source": {
      "livre": "ARC",
      "page": 38
    }
  },
  {
    "nom": "Enfant de l’hiver",
    "kind": "CREATURE",
    "camp": "ennemi",
    "difficulte": 5,
    "descripteur": "Humain",
    "effroi": null,
    "gabarit": "1",
    "perception": 9,
    "sens": [],
    "defense": 10,
    "armure": null,
    "bouclier": 0,
    "sante": 12,
    "folie": null,
    "corruption": null,
    "attributs": {
      "force": 12,
      "agilite": 10,
      "intellect": 9,
      "volonte": 11
    },
    "vitesse": 10,
    "deplacements": [],
    "immunites": {
      "degats": [],
      "afflictions": []
    },
    "traits": [
      {
        "nom": "Résistance au froid",
        "texte": "Un enfant de l’hiver subit la moitié des dégâts du froid."
      },
      {
        "nom": "Colère de l’hiver",
        "texte": "Quand un enfant de l’hiver est blessé, une déflagration de froid jaillit d’un point de son espace dans un rayon de 1 m. Chaque créature dans la zone d’effet autre que l’enfant de l’hiver doit obtenir un succès à un test de Force ou subir 1d6 dégâts."
      }
    ],
    "attaques": [
      {
        "nom": "Lance",
        "type": "melee",
        "portee": null,
        "bonus": 2,
        "avantages": 1,
        "degats": "1d6",
        "extra20": null,
        "allonge": 0
      },
      {
        "nom": "Chat à neuf queues",
        "type": "melee",
        "portee": null,
        "bonus": 2,
        "avantages": 1,
        "degats": "1d6",
        "extra20": null,
        "allonge": 0
      }
    ],
    "attaquesSpeciales": [],
    "actionsSpeciales": [],
    "magie": null,
    "finDuRound": [],
    "adversaireEpique": false,
    "deuxTetes": false,
    "source": {
      "livre": "ARC",
      "page": 38
    }
  },
  {
    "nom": "Troupes de Larves du Vide",
    "kind": "CREATURE",
    "camp": "ennemi",
    "difficulte": 10,
    "descripteur": "Démon",
    "effroi": "effrayant",
    "gabarit": "3",
    "perception": 5,
    "sens": [
      "aveugle"
    ],
    "defense": 8,
    "armure": null,
    "bouclier": 0,
    "sante": 44,
    "folie": null,
    "corruption": null,
    "attributs": {
      "force": 11,
      "agilite": 8,
      "intellect": 5,
      "volonte": 5
    },
    "vitesse": 6,
    "deplacements": [],
    "immunites": {
      "degats": [],
      "afflictions": [
        "aveugle"
      ]
    },
    "traits": [
      {
        "nom": "Troupes",
        "texte": "Une troupe subit la moitié des dégâts infligés par des attaques visant des cibles individuelles et le double des dégâts d’attaques affectant une zone. La troupe agit comme une seule créature, mais compte comme dix créatures pour choisir des cibles. Une troupe effectue ses tests de Force, d’Intellect et de Volonté avec 1 avantage. Les créatures peuvent traverser l’espace d’une troupe, mais c’est un terrain difficile. La troupe peut franchir des ouvertures suffisamment larges pour permettre à une créature de Gabarit 1/4 de passer et peut traverser des espaces occupés par d’autres créatures."
      },
      {
        "nom": "Dispersion",
        "texte": "Quand une troupe est neutralisée, elle se disperse et 1d6 larves du Vide apparaissent dans des espaces dégagés dans la zone qu’elle occupait précédemment. Les larves du Vide peuvent agir dès le prochain tour."
      }
    ],
    "attaques": [
      {
        "nom": "Crocs ruisselants",
        "type": "melee",
        "portee": null,
        "bonus": 1,
        "avantages": 4,
        "degats": "2d6 plus 2d6 d’acide, ou 1d6 plus 1d6 d’acide si la troupe est blessée",
        "extra20": null,
        "allonge": 0
      }
    ],
    "attaquesSpeciales": [
      {
        "nom": "Projection d’acide",
        "texte": "La troupe de larves du Vide crache un limon corrosif sur une créature ou un objet à portée courte, effectuant un jet d’attaque d’Agilité contre l’Agilité de la cible. En cas de succès, le limon touche la cible qui subit 1d6+2 dégâts."
      }
    ],
    "actionsSpeciales": [],
    "magie": null,
    "finDuRound": [
      {
        "nom": "Submersion",
        "texte": "Si la troupe n’est pas blessée, chaque créature, qui n’est pas une nuée ou une troupe, qui se trouve dans l’espace de la troupe ou à 1 m d’elle, doit réussir un jet d’Agilité ou subir 2d6 dégâts."
      }
    ],
    "adversaireEpique": false,
    "deuxTetes": false,
    "source": {
      "livre": "ARC",
      "page": 50
    }
  },
  {
    "nom": "Frère/sœur de l’ombre",
    "kind": "CREATURE",
    "camp": "ennemi",
    "difficulte": 1,
    "descripteur": "Humain",
    "effroi": null,
    "gabarit": "1",
    "perception": 11,
    "sens": [],
    "defense": 11,
    "armure": null,
    "bouclier": 0,
    "sante": 9,
    "folie": null,
    "corruption": null,
    "attributs": {
      "force": 9,
      "agilite": 11,
      "intellect": 11,
      "volonte": 9
    },
    "vitesse": 10,
    "deplacements": [],
    "immunites": {
      "degats": [],
      "afflictions": []
    },
    "traits": [
      {
        "nom": "Visage effroyable",
        "texte": "Le cultiste gagne le trait effrayant quand il retire son masque."
      },
      {
        "nom": "Conjurer l’Ombre",
        "texte": "Quand un cultiste est neutralisé, lancez 1d6. Sur un résultat de 6, des ombres s’étendent à partir d’un point de son espace dans un rayon de 5 m pendant 1 min."
      }
    ],
    "attaques": [
      {
        "nom": "Épée courte",
        "type": "melee",
        "portee": null,
        "bonus": 1,
        "avantages": 0,
        "degats": "1d6, ou 2d6 contre une créature partiellement obscurcie par des ombres",
        "extra20": null,
        "allonge": 0
      }
    ],
    "attaquesSpeciales": [],
    "actionsSpeciales": [],
    "magie": null,
    "finDuRound": [],
    "adversaireEpique": false,
    "deuxTetes": false,
    "source": {
      "livre": "ARC",
      "page": 69
    },
    "notes": "Folie : 1d6 ; Corruption : 1d3"
  },
  {
    "nom": "Père/mère de l’ombre",
    "kind": "CREATURE",
    "camp": "ennemi",
    "difficulte": 10,
    "descripteur": "Humain",
    "effroi": null,
    "gabarit": "1",
    "perception": 12,
    "sens": [],
    "defense": 11,
    "armure": null,
    "bouclier": 0,
    "sante": 23,
    "folie": null,
    "corruption": null,
    "attributs": {
      "force": 11,
      "agilite": 11,
      "intellect": 12,
      "volonte": 8
    },
    "vitesse": 10,
    "deplacements": [],
    "immunites": {
      "degats": [],
      "afflictions": []
    },
    "traits": [
      {
        "nom": "Visage horrible",
        "texte": "Le chef de culte gagne le trait terrifiant quand il retire son masque."
      }
    ],
    "attaques": [
      {
        "nom": "Rapière",
        "type": "melee",
        "portee": null,
        "bonus": 1,
        "avantages": 1,
        "degats": "1d6 + 1, ou 2d6 + 1 contre une créature partiellement obscurcie par des ombres",
        "extra20": null,
        "allonge": 0
      }
    ],
    "attaquesSpeciales": [],
    "actionsSpeciales": [
      {
        "nom": "Appel de l’Ombre éternelle",
        "texte": "Le chef de culte utilise une action pour en appeler à l’Ombre éternelle provoquant l’apparition d’ombres dans un rayon de 5 m à partir d’un point à sa portée. Les ombres restent 1 min, jusqu’à ce que le chef de culte utilise à nouveau cette action ou jusqu’à ce qu’il soit neutralisé."
      }
    ],
    "magie": {
      "puissance": 2,
      "sorts": [
        {
          "tradition": "demonologie",
          "nom": "soutien démoniaque",
          "utilisations": 3
        },
        {
          "tradition": "demonologie",
          "nom": "faveur du Seigneur Démon",
          "utilisations": 2
        },
        {
          "tradition": "ombre",
          "nom": "lame du crépuscule",
          "utilisations": 3
        },
        {
          "tradition": "ombre",
          "nom": "fléchette d’obscurité",
          "utilisations": 2
        },
        {
          "tradition": "ombre",
          "nom": "foulée des ombres",
          "utilisations": 1
        }
      ]
    },
    "finDuRound": [],
    "adversaireEpique": false,
    "deuxTetes": false,
    "source": {
      "livre": "ARC",
      "page": 69
    },
    "notes": "Folie : 1d6 + 1 ; Corruption : 1d6 + 1"
  },
  {
    "nom": "Chevalier du Seul Vrai Dieu",
    "kind": "CREATURE",
    "camp": "ennemi",
    "difficulte": 50,
    "descripteur": "Humain",
    "effroi": null,
    "gabarit": "1",
    "perception": 9,
    "sens": [],
    "defense": 17,
    "armure": "mailles",
    "bouclier": 2,
    "sante": 43,
    "folie": null,
    "corruption": null,
    "attributs": {
      "force": 13,
      "agilite": 10,
      "intellect": 9,
      "volonte": 11
    },
    "vitesse": 10,
    "deplacements": [],
    "immunites": {
      "degats": [],
      "afflictions": [
        "charme",
        "effraye"
      ]
    },
    "traits": [
      {
        "nom": "Expert du combat",
        "texte": "Quand un chevalier utilise une action pour attaquer avec une arme, soit il inflige 1d6 dégâts supplémentaires avec cette attaque, soit il effectue une autre attaque contre une cible différente à n’importe quel moment avant la fin de son tour."
      },
      {
        "nom": "Zèle",
        "texte": "Quand le chevalier effectue un jet d’attaque ou un test, il peut utiliser ce talent pour effectuer son jet avec 2 avantages. Si le jet est un échec, le chevalier est étourdi pendant 1 round."
      }
    ],
    "attaques": [
      {
        "nom": "Épée",
        "type": "melee",
        "portee": null,
        "bonus": 3,
        "avantages": 2,
        "degats": "2d6 + 2",
        "extra20": null,
        "allonge": 0
      },
      {
        "nom": "Grand bouclier",
        "type": "melee",
        "portee": null,
        "bonus": 3,
        "avantages": 2,
        "degats": "1d3 plus 1d6",
        "extra20": null,
        "allonge": 0
      }
    ],
    "attaquesSpeciales": [
      {
        "nom": "Coup de bouclier",
        "texte": "Le chevalier effectue une attaque avec un grand bouclier contre une créature à portée. Si l’attaque réussit, la cible subit 1d3 plus 1d6 dégâts et tombe à terre. Le chevalier peut alors utiliser une action déclenchée pour attaquer la cible avec son épée."
      }
    ],
    "actionsSpeciales": [],
    "magie": null,
    "finDuRound": [],
    "adversaireEpique": false,
    "deuxTetes": false,
    "source": {
      "livre": "ARC",
      "page": 70
    },
    "notes": "Folie : 1d6 ; Corruption : 1d3"
  },
  {
    "nom": "Enfant Béni",
    "kind": "CREATURE",
    "camp": "ennemi",
    "difficulte": 5,
    "descripteur": "Humain",
    "effroi": null,
    "gabarit": "1",
    "perception": 8,
    "sens": [],
    "defense": 9,
    "armure": null,
    "bouclier": 0,
    "sante": 14,
    "folie": null,
    "corruption": null,
    "attributs": {
      "force": 9,
      "agilite": 9,
      "intellect": 8,
      "volonte": 8
    },
    "vitesse": 8,
    "deplacements": [],
    "immunites": {
      "degats": [],
      "afflictions": []
    },
    "traits": [
      {
        "nom": "Horrible gonflement",
        "texte": "Un enfant béni, quel que soit son sexe, semble enceinte. Quand l’un d’eux est neutralisé, lancez 1d6. Sur un résultat de 1 à 3, son ventre éclate libérant un nuage de vapeurs immondes et toxiques qui se répandent dans un rayon de 6 m à partir d’un point de son espace. Les vapeurs obscurcissent partiellement la zone et se dissipent au bout de 1 round. Chaque créature qui se trouve dans la zone lorsque les vapeurs se manifestent ou qui y pénètre doit réussir un test de Force ou subir 1d6 dégâts, cumuler 1 point de Corruption et être empoisonnée pendant 1 h. Sur un résultat de 4 à 5, un cône de 6 m de long de liquide et de gaz corrosifs jaillit d’un point de l’espace de l’enfant dans une direction de son choix. Toute créature présente dans la zone doit faire un test d’Agilité. Une créature subit 3d6 dégâts, cumule 1d3 points de Corruption et est empoisonnée pendant 1 h en cas d’échec ; elle ne subit que la moitié des dégâts en cas de succès. Sur un résultat de 6, 1 très petit démon s’extrait du ventre de l’enfant et se redresse dans un espace dégagé à portée courte au choix du MJ. Cette créature peut alors agir au prochain tour disponible."
      }
    ],
    "attaques": [
      {
        "nom": "Couteau",
        "type": "melee",
        "portee": null,
        "bonus": -1,
        "avantages": -1,
        "degats": "1d6",
        "extra20": null,
        "allonge": 0
      }
    ],
    "attaquesSpeciales": [],
    "actionsSpeciales": [],
    "magie": null,
    "finDuRound": [],
    "adversaireEpique": false,
    "deuxTetes": false,
    "source": {
      "livre": "ARC",
      "page": 72
    },
    "notes": "Folie : 1d6 + 1 ; Corruption : 1d3 + 1"
  },
  {
    "nom": "Innommables",
    "kind": "CREATURE",
    "camp": "ennemi",
    "difficulte": 25,
    "descripteur": "Humain",
    "effroi": null,
    "gabarit": "1",
    "perception": 10,
    "sens": [],
    "defense": 17,
    "armure": "mailles",
    "bouclier": 2,
    "sante": 22,
    "folie": null,
    "corruption": null,
    "attributs": {
      "force": 12,
      "agilite": 11,
      "intellect": 10,
      "volonte": 13
    },
    "vitesse": 10,
    "deplacements": [],
    "immunites": {
      "degats": [],
      "afflictions": [
        "effraye"
      ],
      "autres": [
        "sorts Théurgiques"
      ]
    },
    "traits": [
      {
        "nom": "Ennemis des dieux",
        "texte": "Les Innommables effectuent leurs jets d’attaque avec 1 avantage contre une créature qui exhibe ou porte des symboles religieux."
      }
    ],
    "attaques": [
      {
        "nom": "Épée",
        "type": "melee",
        "portee": null,
        "bonus": 2,
        "avantages": 1,
        "degats": "1d6 + 2",
        "extra20": null,
        "allonge": 0
      },
      {
        "nom": "Grand bouclier",
        "type": "melee",
        "portee": null,
        "bonus": 2,
        "avantages": 1,
        "degats": "1d3",
        "extra20": null,
        "allonge": 0
      }
    ],
    "attaquesSpeciales": [],
    "actionsSpeciales": [
      {
        "nom": "Conviction haineuse",
        "texte": "Un Innommable peut utiliser une action pour soigner 5 dégâts et effectuer une attaque avec une arme. Une fois qu’il a utilisé cette capacité, il ne peut plus le faire avant de s’être reposé."
      }
    ],
    "magie": null,
    "finDuRound": [],
    "adversaireEpique": false,
    "deuxTetes": false,
    "source": {
      "livre": "ARC",
      "page": 73
    },
    "notes": "Folie : 1d6 ; Corruption : 1d3"
  },
  {
    "nom": "Philosophe du Prince Étincelant",
    "kind": "CREATURE",
    "camp": "ennemi",
    "difficulte": 5,
    "descripteur": "Humain",
    "effroi": "effrayant",
    "gabarit": "1",
    "perception": 13,
    "sens": [
      "vision véritable"
    ],
    "defense": 10,
    "armure": null,
    "bouclier": 0,
    "sante": 15,
    "folie": null,
    "corruption": null,
    "attributs": {
      "force": 11,
      "agilite": 10,
      "intellect": 13,
      "volonte": 8
    },
    "vitesse": 10,
    "deplacements": [],
    "immunites": {
      "degats": [],
      "afflictions": [
        "aveugle"
      ]
    },
    "traits": [
      {
        "nom": "Folie croissante",
        "texte": "Quand le philosophe effectue un jet d’attaque ou un test, il peut choisir de l’effectuer avec 1 avantage. En cas d’échec, il cumule 1 point de Folie."
      }
    ],
    "attaques": [
      {
        "nom": "Massue",
        "type": "melee",
        "portee": null,
        "bonus": 1,
        "avantages": 0,
        "degats": "1d6 ou 2d6 tant qu’il est effrayé",
        "extra20": null,
        "allonge": 0
      }
    ],
    "attaquesSpeciales": [],
    "actionsSpeciales": [],
    "magie": {
      "puissance": 1,
      "sorts": [
        {
          "tradition": "interdit",
          "nom": "préjudice",
          "utilisations": 2
        },
        {
          "tradition": "interdit",
          "nom": "soumission",
          "utilisations": 1
        },
        {
          "tradition": "illusion",
          "nom": "déguisement",
          "utilisations": 2
        },
        {
          "tradition": "illusion",
          "nom": "bonneteau",
          "utilisations": 1
        }
      ]
    },
    "finDuRound": [],
    "adversaireEpique": false,
    "deuxTetes": false,
    "source": {
      "livre": "ARC",
      "page": 75
    },
    "notes": "Folie : 1d3 + 3 ; Corruption : 1d6"
  },
  {
    "nom": "Ravageur du Roi Squelette",
    "kind": "CREATURE",
    "camp": "ennemi",
    "difficulte": 25,
    "descripteur": "Humain",
    "effroi": "effrayant",
    "gabarit": "1",
    "perception": 8,
    "sens": [],
    "defense": 12,
    "armure": null,
    "bouclier": 0,
    "sante": 44,
    "folie": null,
    "corruption": null,
    "attributs": {
      "force": 14,
      "agilite": 12,
      "intellect": 8,
      "volonte": 12
    },
    "vitesse": 12,
    "deplacements": [],
    "immunites": {
      "degats": [],
      "afflictions": [
        "effraye"
      ]
    },
    "traits": [
      {
        "nom": "Furie du Ravageur",
        "texte": "Une fois par round, lorsqu’un Ravageur obtient un échec à un jet d’attaque, il peut choisir de cumuler 1 Folie pour répéter l’attaque contre la même cible, mais en effectuant son jet d’attaque avec 1 désavantage."
      },
      {
        "nom": "Démence du Ravageur",
        "texte": "Quand un Ravageur devient fou, il effectue ses jets d’attaque avec 1 avantage et ses attaques avec des armes infligent 1d6 dégâts supplémentaires. À la fin de chaque round, lancez 1d6. Sur un résultat de 4 à 6, leur démence se termine et le Ravageur réduit son total de Folie de 1d6-2 (minimum 1). Sur un résultat de 1 à 3, le Ravageur subit 1d6 points de dégâts."
      }
    ],
    "attaques": [
      {
        "nom": "Hache de bataille",
        "type": "melee",
        "portee": null,
        "bonus": 4,
        "avantages": 2,
        "degats": "2d6 + 2",
        "extra20": null,
        "allonge": 0
      }
    ],
    "attaquesSpeciales": [
      {
        "nom": "Trophée sanglant",
        "texte": "Le Ravageur attaque une créature vulnérable à portée de son allonge et la tue instantanément. Il lui arrache alors le cœur, la langue ou un autre organe, le brandit et hurle. Chaque Ravageur à portée courte qui peut le voir effectue ses jets d’attaque et ses tests avec 1 avantage pendant 1 min. Chaque autre créature qui peut voir le Ravageur doit réussir un test de Volonté ou être effrayée pendant 1 min. Si une telle créature est déjà effrayée, elle cumule 1 Folie."
      }
    ],
    "actionsSpeciales": [],
    "magie": null,
    "finDuRound": [],
    "adversaireEpique": false,
    "deuxTetes": false,
    "source": {
      "livre": "ARC",
      "page": 76
    },
    "notes": "Folie : 1d6 + 1 ; Corruption : 1d6"
  },
  {
    "nom": "Chercheur de l’étoile Errante",
    "kind": "CREATURE",
    "camp": "ennemi",
    "difficulte": 25,
    "descripteur": "Humain",
    "effroi": null,
    "gabarit": "1",
    "perception": 14,
    "sens": [],
    "defense": 11,
    "armure": null,
    "bouclier": 0,
    "sante": 19,
    "folie": null,
    "corruption": null,
    "attributs": {
      "force": 9,
      "agilite": 11,
      "intellect": 14,
      "volonte": 10
    },
    "vitesse": 10,
    "deplacements": [],
    "immunites": {
      "degats": [],
      "afflictions": []
    },
    "traits": [
      {
        "nom": "Protection de l’Étoile Errante",
        "texte": "Un chercheur subit la moitié des dégâts des sorts Célestes et du Feu."
      }
    ],
    "attaques": [
      {
        "nom": "Bâton ardent",
        "type": "melee",
        "portee": null,
        "bonus": 4,
        "avantages": 1,
        "degats": "2d6 + 1 plus 1d6 de feu",
        "extra20": null,
        "allonge": 0
      }
    ],
    "attaquesSpeciales": [],
    "actionsSpeciales": [
      {
        "nom": "Lumière de l’Étoile Errante",
        "texte": "Un chercheur peut utiliser une action pour faire briller pendant 1 min une funeste lueur rouge à partir d’un point à sa portée. Cette lumière transforme les ombres et les ténèbres en lumière dans un rayon de 5 m et les ténèbres en ombres dans un rayon de 10 m. Jusqu’à ce que la lumière cesse, chaque fois qu’une créature dans un rayon de 10 m autour du point ciblé subit les dégâts d’un sort Céleste ou d’un sort du Feu, elle subit 1d6 points de dégâts supplémentaires et cumule 1 Folie."
      }
    ],
    "magie": {
      "puissance": 4,
      "sorts": [
        {
          "tradition": "celeste",
          "nom": "rayon incandescent",
          "utilisations": 5
        },
        {
          "tradition": "celeste",
          "nom": "éclat d’arc-en-ciel",
          "utilisations": 2
        },
        {
          "tradition": "celeste",
          "nom": "radiation",
          "utilisations": 1
        },
        {
          "tradition": "celeste",
          "nom": "chute céleste",
          "utilisations": 1
        },
        {
          "tradition": "feu",
          "nom": "projectile de feu",
          "utilisations": 5
        },
        {
          "tradition": "feu",
          "nom": "salve ardente",
          "utilisations": 2
        },
        {
          "tradition": "feu",
          "nom": "voile enflammé",
          "utilisations": 2
        },
        {
          "tradition": "feu",
          "nom": "mur de feu",
          "utilisations": 1
        }
      ]
    },
    "finDuRound": [],
    "adversaireEpique": false,
    "deuxTetes": false,
    "source": {
      "livre": "ARC",
      "page": 78
    },
    "notes": "Folie : 1d6+1 ; Corruption : 1d3"
  },
  {
    "nom": "Grand Planétaire",
    "kind": "CREATURE",
    "camp": "ennemi",
    "difficulte": null,
    "descripteur": "Objet",
    "effroi": null,
    "gabarit": "5",
    "perception": null,
    "sens": [],
    "defense": 5,
    "armure": null,
    "bouclier": 0,
    "sante": 100,
    "folie": null,
    "corruption": null,
    "attributs": {
      "force": 0,
      "agilite": 0,
      "intellect": null,
      "volonte": null
    },
    "vitesse": null,
    "deplacements": [],
    "immunites": {
      "degats": [],
      "afflictions": [],
      "autres": [
        "afflictions",
        "jets d’attaque contre l’Intellect",
        "la Volonté",
        "la Perception",
        "effets permettant des tests d’Intellect",
        "de Volonté",
        "de Perception"
      ]
    },
    "traits": [
      {
        "nom": "Activation",
        "texte": "Une créature qui peut toucher le Grand Planétaire peut utiliser une action pour l’activer, provoquant le déplacement de ses éléments, les sphères tournant autour d’une sphère centrale qui représente le soleil. Une fois activé, le Grand Planétaire continue à bouger jusqu’à ce qu’une créature qui peut le toucher utilise une action pour le désactiver. Si le trait Lumière démoniaque est actif, une créature qui peut toucher le dispositif peut tenter de le désactiver en utilisant une action afin d’effectuer un test d’Intellect avec 3 désavantages. En cas de succès, le Grand Planétaire est désactivé. En cas d’échec, la créature subit 10d6 points de dégâts, est projetée à 2d6 mètres de la relique, se retrouve à terre et est stupéfaite pendant 1 min."
      },
      {
        "nom": "Lumière démoniaque",
        "texte": "Tant que le Grand Planétaire est activé, une créature à portée courte peut utiliser une action pour dépenser l’incantation d’un sort Céleste ou de Démonologie de rang 5 ou supérieur, infusant la machine d’un effroyable pouvoir qui la fait crépiter d’éclairs rouges. Toutes les lumières à portée moyenne de la relique deviennent des ombres. De plus, quand la lumière démoniaque apparaît, puis toutes les minutes jusqu’à ce que la machine soit désactivée, lancez 3d6 et consultez le tableau suivant pour savoir ce qui se produit. Les démons libérés par le Grand Planétaire ne s’en prennent pas aux Chercheurs qu’ils peuvent voir à moins qu’il n’y ait aucune autre créature à attaquer."
      }
    ],
    "attaques": [],
    "attaquesSpeciales": [],
    "actionsSpeciales": [],
    "magie": null,
    "finDuRound": [],
    "adversaireEpique": false,
    "deuxTetes": false,
    "source": {
      "livre": "ARC",
      "page": 78
    },
    "notes": "Espace 5x5"
  },
  {
    "nom": "Sœur de la Main Bleue",
    "kind": "CREATURE",
    "camp": "ennemi",
    "difficulte": 25,
    "descripteur": "Humain",
    "effroi": null,
    "gabarit": "1",
    "perception": 13,
    "sens": [],
    "defense": 12,
    "armure": null,
    "bouclier": 0,
    "sante": 18,
    "folie": null,
    "corruption": null,
    "attributs": {
      "force": 10,
      "agilite": 12,
      "intellect": 13,
      "volonte": 9
    },
    "vitesse": 10,
    "deplacements": [],
    "immunites": {
      "degats": [],
      "afflictions": [
        "etourdi",
        "effraye"
      ]
    },
    "traits": [],
    "attaques": [
      {
        "nom": "Dague",
        "type": "melee",
        "portee": null,
        "bonus": 2,
        "avantages": 1,
        "degats": "1d3",
        "extra20": null,
        "allonge": 0
      }
    ],
    "attaquesSpeciales": [
      {
        "nom": "Souffle bleu de la Dame",
        "texte": "Une Sœur utilise une action pour subir 1d6 dégâts et exhaler une vapeur de brume bleue à partir d’un point de son espace. La brume se disperse pour couvrir un cône de 6 m de long avant de se dissiper. Chaque créature vivante qui respire dans la zone d’effet doit réussir un test de Volonté avec 1 désavantage ou cumuler 1 point de Folie. Mais plutôt que de devenir effrayée à cause de ce cumul de Folie, la créature est étourdie. Si la créature étourdie subit des dégâts, elle devient affaiblie au lieu d’étourdie jusqu’à ce que l’effet lié au cumul de Folie se termine."
      },
      {
        "nom": "Séduction affaiblissante",
        "texte": "Une Sœur utilise une action ou une action déclenchée à son tour pour effectuer un jet d’attaque d’Intellect contre l’Intellect d’une créature ciblée qu’elle peut voir à portée courte. En cas de succès, la créature se déplace jusqu’à la moitié de sa Vitesse dans une direction choisie par la Sœur et devient affaiblie pendant 1 round."
      }
    ],
    "actionsSpeciales": [],
    "magie": {
      "puissance": 3,
      "sorts": [
        {
          "tradition": "telepathie",
          "nom": "perception des pensées",
          "utilisations": 4
        },
        {
          "tradition": "telepathie",
          "nom": "pensées partagées",
          "utilisations": 4
        },
        {
          "tradition": "telepathie",
          "nom": "poignard mental",
          "utilisations": 2
        },
        {
          "tradition": "telepathie",
          "nom": "lire les pensées",
          "utilisations": 1
        },
        {
          "tradition": "telepathie",
          "nom": "assaut émotionnel",
          "utilisations": 1
        }
      ]
    },
    "finDuRound": [],
    "adversaireEpique": false,
    "deuxTetes": false,
    "source": {
      "livre": "ARC",
      "page": 80
    }
  },
  {
    "nom": "Guerrier Fomore",
    "kind": "CREATURE",
    "camp": "ennemi",
    "difficulte": 10,
    "descripteur": "Homme-bête",
    "effroi": null,
    "gabarit": "1",
    "perception": 10,
    "sens": [
      "vision des ombres"
    ],
    "defense": 16,
    "armure": "cuir-bouilli",
    "bouclier": 1,
    "sante": 20,
    "folie": null,
    "corruption": null,
    "attributs": {
      "force": 11,
      "agilite": 13,
      "intellect": 8,
      "volonte": 8
    },
    "vitesse": 10,
    "deplacements": [],
    "immunites": {
      "degats": [],
      "afflictions": []
    },
    "traits": [
      {
        "nom": "Lâche",
        "texte": "Un fomore est effrayé s’il est à portée d’allonge d’au moins deux créatures hostiles."
      }
    ],
    "attaques": [
      {
        "nom": "Lance",
        "type": "melee",
        "portee": null,
        "bonus": 3,
        "avantages": 2,
        "degats": "1d6+2",
        "extra20": null,
        "allonge": 0,
        "talents": [
          {
            "nom": "Combat en meute",
            "texte": "Quand un fomore attaque une cible située à portée d’allonge d’une autre créature alliée avec Combat en meute, il effectue son attaque avec 1 avantage. Sinon, le fomore effectue son jet d’attaque avec 1 désavantage."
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
      "livre": "ARC",
      "page": 88
    },
    "notes": "Folie : 1d3 + 1 ; Corruption : 1d3"
  },
  {
    "nom": "Troupe de Fomores",
    "kind": "CREATURE",
    "camp": "ennemi",
    "difficulte": 10,
    "descripteur": "Homme-bête",
    "effroi": null,
    "gabarit": "3",
    "perception": 10,
    "sens": [
      "vision des ombres"
    ],
    "defense": 14,
    "armure": "cuir-souple",
    "bouclier": 1,
    "sante": 40,
    "folie": null,
    "corruption": null,
    "attributs": {
      "force": 10,
      "agilite": 12,
      "intellect": 8,
      "volonte": 7
    },
    "vitesse": 10,
    "deplacements": [],
    "immunites": {
      "degats": [],
      "afflictions": []
    },
    "traits": [
      {
        "nom": "Troupe",
        "texte": "Une troupe de fomores subit la moitié des dégâts infligés par des attaques visant des cibles individuelles et le double des dégâts contre des attaques affectant une zone. La troupe agit comme une seule créature, mais compte comme dix créatures pour choisir des cibles. Une troupe effectue ses tests de Force, d’Intellect et de Volonté avec 1 avantage. Les créatures peuvent traverser l’espace occupé par une troupe, mais elles le considèrent comme un terrain difficile. Une troupe peut franchir des ouvertures suffisamment larges pour permettre à une créature de Gabarit 1 de passer et peut traverser des espaces occupés par d’autres créatures."
      },
      {
        "nom": "Dispersion",
        "texte": "Quand une troupe est neutralisée, elle se disperse et 1d6 fomores apparaissent dans des espaces dégagés dans la zone qu’elle occupait précédemment. Les fomores peuvent agir dès le prochain tour."
      }
    ],
    "attaques": [
      {
        "nom": "Lance",
        "type": "melee",
        "portee": null,
        "bonus": 2,
        "avantages": 3,
        "degats": "3d6 ou 1d6 si le fomore est blessé",
        "extra20": null,
        "allonge": 0
      }
    ],
    "attaquesSpeciales": [],
    "actionsSpeciales": [],
    "magie": null,
    "finDuRound": [
      {
        "nom": "Submersion",
        "texte": "Si la troupe n’est pas blessée, chaque créature, qui n’est pas une nuée ou une troupe, qui se trouve dans l’espace de la troupe ou à 1 m d’elle, doit réussir un jet d’Agilité ou subir 2d6 dégâts."
      }
    ],
    "adversaireEpique": false,
    "deuxTetes": false,
    "source": {
      "livre": "ARC",
      "page": 88
    }
  },
  {
    "nom": "Orateur du Vide Fomore",
    "kind": "CREATURE",
    "camp": "ennemi",
    "difficulte": 25,
    "descripteur": "Homme-bête",
    "effroi": null,
    "gabarit": "1",
    "perception": 13,
    "sens": [
      "vision des ombres"
    ],
    "defense": 12,
    "armure": null,
    "bouclier": 0,
    "sante": 21,
    "folie": null,
    "corruption": null,
    "attributs": {
      "force": 9,
      "agilite": 12,
      "intellect": 11,
      "volonte": 13
    },
    "vitesse": 10,
    "deplacements": [],
    "immunites": {
      "degats": [],
      "afflictions": [
        "effraye"
      ]
    },
    "traits": [
      {
        "nom": "Effroyable autorité",
        "texte": "L’orateur du Vide accorde 1 avantage aux jets d’attaque effectués par les autres hommes-bêtes à portée moyenne. Chaque fois qu’un homme-bête à cette distance obtient un échec à un jet d’attaque, il subit 1d6 dégâts."
      }
    ],
    "attaques": [
      {
        "nom": "Bâton-crâne",
        "type": "melee",
        "portee": null,
        "bonus": 2,
        "avantages": 1,
        "degats": "1d6+1 plus Agonie",
        "extra20": null,
        "allonge": 0,
        "talents": [
          {
            "nom": "Agonie",
            "texte": "Une cible vivante doit réussir un test de Force ou être affaiblie pendant 1 round."
          }
        ]
      }
    ],
    "attaquesSpeciales": [],
    "actionsSpeciales": [
      {
        "nom": "Renforts de l’ombre",
        "texte": "L’orateur du Vide fait apparaître 1d3+1 hommes-bêtes des ombres de Gabarit 1 dans des espaces dégagés de son choix à portée moyenne. Les hommes-bêtes des ombres comptent comme des créatures et utilisent les statistiques des fomores, mais ils ne peuvent pas se déplacer ou utiliser des actions et ont une Santé de 1. Ils obscurcissent complètement les espaces qu’ils occupent et restent pendant 1 min ou jusqu’à ce qu’ils soient détruits. Une fois que l’orateur du Vide a utilisé Renforts des ombres, il doit attendre 1 min avant de pouvoir de nouveau y avoir recours."
      }
    ],
    "magie": {
      "puissance": 3,
      "sorts": [
        {
          "tradition": "malediction",
          "nom": "maléfice",
          "utilisations": 4
        },
        {
          "tradition": "malediction",
          "nom": "douleur",
          "utilisations": 2
        },
        {
          "tradition": "malediction",
          "nom": "faiblesse",
          "utilisations": 1
        },
        {
          "tradition": "malediction",
          "nom": "jugement du fomore",
          "utilisations": 1
        },
        {
          "tradition": "feu",
          "nom": "projectile de feu",
          "utilisations": 4
        },
        {
          "tradition": "feu",
          "nom": "souffle de feu",
          "utilisations": 2
        },
        {
          "tradition": "feu",
          "nom": "salve ardente",
          "utilisations": 1
        },
        {
          "tradition": "feu",
          "nom": "boule de feu",
          "utilisations": 1
        }
      ]
    },
    "finDuRound": [
      {
        "nom": "Voix autoritaire",
        "texte": "L’orateur du Vide peut utiliser une action déclenchée pour immuniser une créature qu’il peut voir à portée courte contre l’affliction effrayé pendant 1 round."
      }
    ],
    "adversaireEpique": false,
    "deuxTetes": false,
    "source": {
      "livre": "ARC",
      "page": 88
    },
    "notes": "Folie : 1d3 ; Corruption : 1d3"
  },
  {
    "nom": "Chasseur de Têtes Homours",
    "kind": "CREATURE",
    "camp": "ennemi",
    "difficulte": 100,
    "descripteur": "Homme-bête",
    "effroi": null,
    "gabarit": "1",
    "perception": 12,
    "sens": [
      "vision des ombres"
    ],
    "defense": 15,
    "armure": "cuir-bouilli",
    "bouclier": 0,
    "sante": 55,
    "folie": null,
    "corruption": null,
    "attributs": {
      "force": 15,
      "agilite": 13,
      "intellect": 10,
      "volonte": 12
    },
    "vitesse": 10,
    "deplacements": [],
    "immunites": {
      "degats": [],
      "afflictions": []
    },
    "traits": [
      {
        "nom": "Discret",
        "texte": "Un homours effectue ses tests d’Agilité pour se cacher ou se déplacer discrètement avec 1 avantage."
      }
    ],
    "attaques": [
      {
        "nom": "Hache de bataille",
        "type": "melee",
        "portee": null,
        "bonus": 5,
        "avantages": 2,
        "degats": "4d6 + 2",
        "extra20": "saisie ; une cible saisie subit 2d6 dégâts supplémentaires",
        "allonge": 0,
        "notes": "ou 3 avantages contre une cible saisie",
        "talents": [
          {
            "nom": "Saisie",
            "texte": "L’homours peut tenter de saisir la cible sans utiliser d’action."
          }
        ]
      }
    ],
    "attaquesSpeciales": [
      {
        "nom": "Décapitation",
        "texte": "L’homours utilise une action pour effectuer une attaque en mêlée contre une créature qu’il a saisie. En cas de succès, l’attaque inflige 2d6 dégâts supplémentaires. Si la créature est neutralisée par ces dégâts, l’homours lui coupe la tête et la tue instantanément."
      }
    ],
    "actionsSpeciales": [],
    "magie": null,
    "finDuRound": [],
    "adversaireEpique": false,
    "deuxTetes": false,
    "source": {
      "livre": "ARC",
      "page": 90
    }
  },
  {
    "nom": "Homours",
    "kind": "CREATURE",
    "camp": "ennemi",
    "difficulte": 50,
    "descripteur": "Homme-bête",
    "effroi": null,
    "gabarit": "1",
    "perception": 12,
    "sens": [
      "vision des ombres"
    ],
    "defense": 15,
    "armure": "cuir-bouilli",
    "bouclier": 0,
    "sante": 44,
    "folie": null,
    "corruption": null,
    "attributs": {
      "force": 14,
      "agilite": 13,
      "intellect": 10,
      "volonte": 11
    },
    "vitesse": 10,
    "deplacements": [],
    "immunites": {
      "degats": [],
      "afflictions": []
    },
    "traits": [
      {
        "nom": "Discret",
        "texte": "Un homours effectue ses tests d’Agilité pour se cacher ou se déplacer discrètement avec 1 avantage."
      }
    ],
    "attaques": [
      {
        "nom": "Épée",
        "type": "melee",
        "portee": null,
        "bonus": 4,
        "avantages": 1,
        "degats": "3d6 + 2",
        "extra20": "Saisie",
        "allonge": 0,
        "notes": "ou 2 avantages contre une cible saisie",
        "talents": [
          {
            "nom": "Saisie",
            "texte": "L’homours peut tenter de saisir la cible sans utiliser d’action."
          }
        ]
      },
      {
        "nom": "Arc long",
        "type": "distance",
        "portee": "longue",
        "bonus": 3,
        "avantages": 1,
        "degats": "2d6 + 1",
        "extra20": null,
        "allonge": 0
      }
    ],
    "attaquesSpeciales": [],
    "actionsSpeciales": [
      {
        "nom": "Prise de fer",
        "texte": "Un homours peut utiliser une action déclenchée à son tour pour saisir une créature à portée de son allonge."
      },
      {
        "nom": "Prise de fer",
        "texte": "Un homours peut utiliser une action déclenchée à son tour pour saisir une créature à portée de son allonge."
      }
    ],
    "magie": null,
    "finDuRound": [],
    "adversaireEpique": false,
    "deuxTetes": false,
    "source": {
      "livre": "ARC",
      "page": 90
    }
  },
  {
    "nom": "Taureau du Vide",
    "kind": "CREATURE",
    "camp": "ennemi",
    "difficulte": 250,
    "descripteur": "Homme-bête (minotaure)",
    "effroi": "effrayant",
    "gabarit": "3",
    "perception": 15,
    "sens": [
      "vision véritable"
    ],
    "defense": 18,
    "armure": null,
    "bouclier": 0,
    "sante": 160,
    "folie": null,
    "corruption": null,
    "attributs": {
      "force": 16,
      "agilite": 10,
      "intellect": 11,
      "volonte": 13
    },
    "vitesse": 12,
    "deplacements": [],
    "immunites": {
      "degats": [],
      "afflictions": [
        "fatigue",
        "effraye",
        "affaibli"
      ],
      "autres": [
        "cumul de Folie"
      ]
    },
    "traits": [
      {
        "nom": "Précision extraordinaire",
        "texte": "Quand un minotaure effectue un jet d’attaque ou un test avec au moins 1 désavantage, il réduit de 1 ce nombre de désavantages."
      },
      {
        "nom": "Défense contre les sorts",
        "texte": "Un taureau du Vide ne subit que la moitié des dégâts des sorts. Il effectue également les tests pour résister aux sorts avec 1 avantage, et une créature qui l’attaque avec un sort effectue son jet d’attaque avec 1 désavantage."
      }
    ],
    "attaques": [
      {
        "nom": "Grande hache",
        "type": "melee",
        "portee": null,
        "bonus": 6,
        "avantages": 2,
        "degats": "4d6 + 2",
        "extra20": null,
        "allonge": 0
      },
      {
        "nom": "Cornes",
        "type": "melee",
        "portee": null,
        "bonus": 6,
        "avantages": 2,
        "degats": "2d6",
        "extra20": null,
        "allonge": 0
      }
    ],
    "attaquesSpeciales": [
      {
        "nom": "Balayage mortel",
        "texte": "Le taureau du Vide balaie tout ce qui se trouve autour de lui avec sa grande hache. Chaque créature à 3 m du taureau doit obtenir un succès à un test d’Agilité avec 2 désavantages ou subir 4d6 + 2 dégâts."
      },
      {
        "nom": "Charge du taureau",
        "texte": "Le minotaure se déplace à deux fois sa vitesse. À n’importe quel moment de ce déplacement, il peut attaquer une fois avec ses cornes. Si l’attaque réussit, la cible subit 2d6 dégâts supplémentaires et tombe à terre."
      }
    ],
    "actionsSpeciales": [
      {
        "nom": "Balayage avec les cornes",
        "texte": "Quand une créature se déplace à portée de l’allonge du minotaure, ce dernier peut utiliser une action déclenchée pour l’attaquer avec ses cornes."
      }
    ],
    "magie": null,
    "finDuRound": [],
    "adversaireEpique": false,
    "deuxTetes": false,
    "source": {
      "livre": "ARC",
      "page": 91
    }
  },
  {
    "nom": "Varg Berserk",
    "kind": "CREATURE",
    "camp": "ennemi",
    "difficulte": 50,
    "descripteur": "Homme-bête",
    "effroi": null,
    "gabarit": "1",
    "perception": 11,
    "sens": [
      "vision des ombres"
    ],
    "defense": 10,
    "armure": null,
    "bouclier": 0,
    "sante": 60,
    "folie": null,
    "corruption": null,
    "attributs": {
      "force": 15,
      "agilite": 10,
      "intellect": 9,
      "volonte": 10
    },
    "vitesse": 12,
    "deplacements": [],
    "immunites": {
      "degats": [],
      "afflictions": [
        "effraye"
      ]
    },
    "traits": [
      {
        "nom": "Fureur démoniaque",
        "texte": "Tant que le varg est blessé, il est consumé par une fureur démoniaque, effectue ses jets d’attaque avec 1 avantage et inflige 1d6 points de dégâts supplémentaires avec ses attaques avec des armes."
      }
    ],
    "attaques": [
      {
        "nom": "Épée à deux mains",
        "type": "melee",
        "portee": null,
        "bonus": 5,
        "avantages": 1,
        "degats": "3d6",
        "extra20": null,
        "allonge": 0
      }
    ],
    "attaquesSpeciales": [],
    "actionsSpeciales": [
      {
        "nom": "Morsure vicieuse",
        "texte": "Quand un varg subit des dégâts à cause d’une créature à portée de son allonge, il peut utiliser une action déclenchée pour la mordre. Le varg effectue un jet d’attaque de Force avec 1 avantage contre la Défense de la créature et inflige 1d6 dégâts en cas de succès."
      }
    ],
    "magie": null,
    "finDuRound": [],
    "adversaireEpique": false,
    "deuxTetes": false,
    "source": {
      "livre": "ARC",
      "page": 92
    },
    "notes": "Folie : 1d3 + 3 ; Corruption : 1d3 + 1"
  },
  {
    "nom": "Varg Chasseur",
    "kind": "CREATURE",
    "camp": "ennemi",
    "difficulte": 25,
    "descripteur": "Homme-bête",
    "effroi": null,
    "gabarit": "1",
    "perception": 13,
    "sens": [
      "vision des ombres"
    ],
    "defense": 15,
    "armure": null,
    "bouclier": 0,
    "sante": 30,
    "folie": null,
    "corruption": null,
    "attributs": {
      "force": 13,
      "agilite": 12,
      "intellect": 11,
      "volonte": 10
    },
    "vitesse": 10,
    "deplacements": [],
    "immunites": {
      "degats": [],
      "afflictions": []
    },
    "traits": [
      {
        "nom": "Chasseur d’hommes",
        "texte": "Un varg effectue ses jets d’attaque contre les halfelins et les humains avec 1 avantage."
      }
    ],
    "attaques": [
      {
        "nom": "Lance",
        "type": "melee",
        "portee": null,
        "bonus": 3,
        "avantages": 1,
        "degats": "2d6",
        "extra20": null,
        "allonge": 0
      },
      {
        "nom": "Arc long",
        "type": "distance",
        "portee": "longue",
        "bonus": 2,
        "avantages": 1,
        "degats": "2d6 + 1",
        "extra20": null,
        "allonge": 0
      }
    ],
    "attaquesSpeciales": [
      {
        "nom": "Deux attaques",
        "texte": "Le varg utilise une action pour attaquer deux cibles différentes soit avec sa lance, soit avec son arc long. Les attaques avec sa lance infligent 1d6 dégâts, et celles avec son arc long, 1d6+1 dégâts."
      }
    ],
    "actionsSpeciales": [
      {
        "nom": "Marque du chasseur",
        "texte": "Le varg peut utiliser une action ou une action déclenchée à son tour pour choisir une créature située dans son champ de vision et à portée moyenne"
      },
      {
        "nom": "Folle poursuite",
        "texte": "Lorsqu’une créature marquée par le varg se déplace, ce dernier peut utiliser une action déclenchée pour se déplacer jusqu’à la moitié de sa Vitesse."
      },
      {
        "nom": "Morsure vicieuse",
        "texte": "Quand un varg subit des dégâts à cause d’une créature à portée de son allonge, il peut utiliser une action déclenchée pour la mordre. Le varg effectue un jet d’attaque de Force avec 1 avantage contre la Défense de la créature et inflige 1d6 dégâts en cas de succès."
      }
    ],
    "magie": null,
    "finDuRound": [],
    "adversaireEpique": false,
    "deuxTetes": false,
    "source": {
      "livre": "ARC",
      "page": 92
    },
    "notes": "Défense : maille ; Folie : 1d3 + 1 ; Corruption : 1d3 ; Marque du chasseur (suite) : au maximum. La cible est marquée par le varg jusqu’à ce que ce dernier termine une période de repos ou utilise de nouveau Marque du chasseur. Le varg effectue ses jets d’attaque contre la proie marquée avec 1 avantage et ses attaques avec des armes infligent 1d6 points de dégâts supplémentaires."
  },
  {
    "nom": "Prince Démon",
    "kind": "CREATURE",
    "camp": "ennemi",
    "difficulte": 1000,
    "descripteur": "Démon",
    "effroi": "terrifiant",
    "gabarit": "10+",
    "perception": 25,
    "sens": [
      "vision véritable"
    ],
    "defense": 25,
    "armure": null,
    "bouclier": 0,
    "sante": 1000,
    "folie": null,
    "corruption": null,
    "attributs": {
      "force": 20,
      "agilite": 20,
      "intellect": 20,
      "volonte": 20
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
      ],
      "autres": [
        "cumul de Folie"
      ]
    },
    "traits": [
      {
        "nom": "Horreur supérieure",
        "texte": "Les créatures effectuent leurs tests pour résister au trait terrifiant du démon avec 3 désavantages et, en cas d’échec, elles cumulent 2d6 Folie supplémentaire. Une créature qui cumule de la Folie en voyant le prince démon devient étourdie tant qu’elle reste effrayée. Si ce gain de Folie pousse la créature à devenir folle, elle est également possédée par un grand démon."
      },
      {
        "nom": "Manifestation désastreuse",
        "texte": "Quand un prince démon se manifeste sur le monde, tout ce qui se trouve dans un rayon de 3d6 x 1,5 km subit 3d6 + 10 dégâts. Une créature peut effectuer un test de Force avec 3 désavantages. Elle ne subit que la moitié des dégâts en cas de succès. De plus, chaque créature dans la zone affectée cumule 2d6 Folie et doit réussir un test de Volonté ou cumuler 2d6 Folie supplémentaire."
      },
      {
        "nom": "Défense contre les sorts supérieure",
        "texte": "Un prince démon ne subit que la moitié des dégâts des sorts. Il effectue également les tests pour résister aux sorts avec 3 avantages, et une créature qui l’attaque avec un sort effectue son jet d’attaque avec 3 désavantages."
      },
      {
        "nom": "Ombres démoniaques",
        "texte": "Toutes les zones éclairées dans un rayon de 1,5 km autour du prince démon deviennent des ombres."
      }
    ],
    "attaques": [
      {
        "nom": "Arme naturelle",
        "type": "melee",
        "portee": null,
        "bonus": 10,
        "avantages": 3,
        "degats": "8d6",
        "extra20": null,
        "allonge": 0
      }
    ],
    "attaquesSpeciales": [
      {
        "nom": "Attaque frénétique",
        "texte": "Le prince démon attaque deux cibles différentes avec ses armes naturelles et effectue chaque attaque avec 1 désavantage."
      },
      {
        "nom": "Rugissement démoniaque",
        "texte": "Le prince démon peut utiliser une action ou une action déclenchée à son tour pour rugir. Chaque créature qui n’est pas un démon dans un rayon de 1,5 km autour du prince et qui peut entendre ce rugissement doit effectuer un test de Volonté avec 1 désavantage. En cas d’échec, la créature est effrayée pendant 1 h. En cas de succès, elle est immunisée au rugissement du prince démon jusqu’à ce qu’elle ait terminé une période de repos. Une créature déjà effrayée qui échoue à ce test est à la place stupéfaite pendant 1 round."
      }
    ],
    "actionsSpeciales": [
      {
        "nom": "Invocation démoniaque",
        "texte": "Un prince démon peut utiliser une action pour invoquer un grand démon, trois démons moyens ou six petits démons qui apparaissent dans des espaces dégagés au choix du prince jusqu’à portée longue. Une fois qu’il a eu recours à ce pouvoir, il doit attendre 1 h avant de pouvoir de nouveau l’utiliser."
      },
      {
        "nom": "Pas du Vide",
        "texte": "Le prince démon utilise une action ou une action déclenchée à son tour pour se téléporter vers un espace qu’il peut voir à portée moyenne. Lancez un d6. Sur un résultat de 1, le prince démon doit attendre 1 min avant d’utiliser de nouveau Pas du Vide."
      },
      {
        "nom": "Sort rapide",
        "texte": "Le prince démon peut utiliser une action déclenchée à son tour pour lancer un sort."
      }
    ],
    "magie": {
      "puissance": 8,
      "sorts": [
        {
          "tradition": "demonologie",
          "nom": "ombre hurlantes",
          "utilisations": 2
        },
        {
          "tradition": "demonologie",
          "nom": "ombre du Seigneur Démon",
          "utilisations": 2
        },
        {
          "tradition": "interdit",
          "nom": "odieuse défécation",
          "utilisations": 3
        },
        {
          "tradition": "interdit",
          "nom": "désossage",
          "utilisations": 2
        },
        {
          "tradition": "interdit",
          "nom": "épouvantable fusion",
          "utilisations": 2
        },
        {
          "tradition": "telekinesie",
          "nom": "bulle de force",
          "utilisations": 2
        },
        {
          "tradition": "telekinesie",
          "nom": "déflagration télékinétique",
          "utilisations": 2
        }
      ]
    },
    "finDuRound": [
      {
        "nom": "Appel du Seigneur Démon",
        "texte": "Toute créature qui n’est pas un démon et qui se trouve à portée longue du prince démon doit réussir un test de Force avec 3 désavantages ou être déplacée de 3d6 m vers le prince démon. Si une créature affectée était en vol, elle tombe."
      },
      {
        "nom": "Récupération épique",
        "texte": "Le prince démon se débarrasse d’une de ses afflictions."
      },
      {
        "nom": "Adversaire épique",
        "texte": "Lancez 1d3+1 pour déterminer le nombre d’actions du prince démon au prochain round. Il peut utiliser ces actions au cours de n’importe quel tour et peut le faire avant que ses ennemis aient agi. Chaque fois que le prince démon utilise une action, il peut se déplacer de sa Vitesse avant ou après cette action."
      }
    ],
    "adversaireEpique": true,
    "deuxTetes": false,
    "source": {
      "livre": "ARC",
      "page": 109
    },
    "notes": "Corruption : 6d6"
  },
  {
    "nom": "Ombre",
    "kind": "CREATURE",
    "camp": "ennemi",
    "difficulte": 25,
    "descripteur": "Esprit",
    "effroi": "terrifiant",
    "gabarit": "1",
    "perception": 13,
    "sens": [
      "vision des ténèbres"
    ],
    "defense": 14,
    "armure": null,
    "bouclier": 0,
    "sante": 20,
    "folie": null,
    "corruption": null,
    "attributs": {
      "force": null,
      "agilite": 14,
      "intellect": 7,
      "volonte": 11
    },
    "vitesse": 10,
    "deplacements": [],
    "immunites": {
      "degats": [
        "froid",
        "maladies",
        "feu",
        "poison"
      ],
      "afflictions": [
        "endormi",
        "aveugle",
        "assourdi",
        "malade",
        "fatigue",
        "immobilise",
        "empoisonne",
        "ralenti"
      ],
      "autres": [
        "cumul de Folie"
      ]
    },
    "traits": [
      {
        "nom": "Intangible",
        "texte": "Les dégâts des armes sont réduits de moitié contre les ombres. De plus, elles peuvent traverser des objets solides et d’autres créatures et ignorent les effets des terrains difficiles."
      },
      {
        "nom": "Se fondre avec la nuit",
        "texte": "Une ombre est invisible tant qu’elle se trouve dans une zone obscurcie par les ombres ou les ténèbres."
      }
    ],
    "attaques": [
      {
        "nom": "Absorption par contact",
        "type": "melee",
        "portee": null,
        "bonus": 4,
        "avantages": 2,
        "degats": "2d6",
        "extra20": "Absorption",
        "allonge": 0,
        "talents": [
          {
            "nom": "Absorption",
            "texte": "La cible vivante obtient 1 en Corruption et subit un malus de -6 à sa Santé jusqu’à ce qu’elle se repose. Tant qu’elle est sujette à ce malus, la cible effectue ses jets d’attaque et ses tests de Force avec 1 désavantage. Si une cible est neutralisée par l’attaque effectuée par une ombre alors qu’elle est sujette à ce malus, la créature meurt. À la fin du prochain round, une nouvelle ombre émerge de son corps et apparaît dans l’espace libre le plus proche. L’ombre peut alors agir au prochain tour disponible."
          }
        ]
      }
    ],
    "attaquesSpeciales": [],
    "actionsSpeciales": [],
    "magie": null,
    "finDuRound": [
      {
        "nom": "Brûlé par le soleil",
        "texte": "L’ombre subit 2d6 dégâts si elle se trouve dans une zone éclairée par la lumière du soleil."
      }
    ],
    "adversaireEpique": false,
    "deuxTetes": false,
    "source": {
      "livre": "ARC",
      "page": 113
    }
  },
  {
    "nom": "Amputé",
    "kind": "CREATURE",
    "camp": "ennemi",
    "difficulte": 1,
    "descripteur": "Mort-vivant",
    "effroi": "effrayant",
    "gabarit": "1/4",
    "perception": 10,
    "sens": [
      "aveugle"
    ],
    "defense": 11,
    "armure": null,
    "bouclier": 0,
    "sante": 8,
    "folie": null,
    "corruption": null,
    "attributs": {
      "force": 8,
      "agilite": 11,
      "intellect": 5,
      "volonte": 9
    },
    "vitesse": 8,
    "deplacements": [
      "grimpeur"
    ],
    "immunites": {
      "degats": [
        "maladies",
        "poison"
      ],
      "afflictions": [
        "endormi",
        "aveugle",
        "charme",
        "etourdi",
        "assourdi",
        "malade",
        "fatigue",
        "effraye",
        "empoisonne",
        "stupefait"
      ],
      "autres": [
        "cumul de Folie"
      ]
    },
    "traits": [],
    "attaques": [
      {
        "nom": "Arme naturelle",
        "type": "melee",
        "portee": null,
        "bonus": 1,
        "avantages": 0,
        "degats": "1d3",
        "extra20": null,
        "allonge": 0
      }
    ],
    "attaquesSpeciales": [],
    "actionsSpeciales": [
      {
        "nom": "Attaque bondissante",
        "texte": "Lorsqu’une créature à portée d’allonge de l’amputé rate un jet d’attaque contre la Défense ou l’Agilité de ce dernier, il peut utiliser une action déclenchée pour attaquer cette créature."
      }
    ],
    "magie": null,
    "finDuRound": [],
    "adversaireEpique": false,
    "deuxTetes": false,
    "source": {
      "livre": "ARC",
      "page": 140
    }
  },
  {
    "nom": "Cactus Chuchotant",
    "kind": "CREATURE",
    "camp": "ennemi",
    "difficulte": 1,
    "descripteur": "Plante",
    "effroi": null,
    "gabarit": "1",
    "perception": 11,
    "sens": [
      "aveugle"
    ],
    "defense": 5,
    "armure": null,
    "bouclier": 0,
    "sante": 10,
    "folie": null,
    "corruption": null,
    "attributs": {
      "force": 5,
      "agilite": 5,
      "intellect": 5,
      "volonte": 15
    },
    "vitesse": 0,
    "deplacements": [],
    "immunites": {
      "degats": [],
      "afflictions": [
        "endormi",
        "aveugle",
        "etourdi",
        "assourdi",
        "fatigue",
        "effraye",
        "stupefait"
      ],
      "autres": [
        "cumul de Folie"
      ]
    },
    "traits": [
      {
        "nom": "Lent",
        "texte": "Un cactus chuchotant ne peut effectuer que des tours lents et ne peut pas utiliser d’actions déclenchées."
      }
    ],
    "attaques": [
      {
        "nom": "Épine",
        "type": "distance",
        "portee": "moyenne",
        "bonus": -5,
        "avantages": 4,
        "degats": "1d6",
        "extra20": null,
        "allonge": 0
      }
    ],
    "attaquesSpeciales": [
      {
        "nom": "Salve d’épines",
        "texte": "Le cactus chuchotant peut éjecter une salve d’épines à partir d’un point dans son espace. Chaque créature jusqu’à portée courte de ce point doit faire un test d’Agilité avec 1 désavantage. Une créature qui échoue subit 2d6 dégâts ou la moitié seulement si elle réussit. Une fois qu’un cactus chuchotant a utilisé Salve d’épines, il ne peut plus le faire pendant 1 round."
      }
    ],
    "actionsSpeciales": [],
    "magie": null,
    "finDuRound": [],
    "adversaireEpique": false,
    "deuxTetes": false,
    "source": {
      "livre": "ARC",
      "page": 141
    }
  },
  {
    "nom": "Cyclope",
    "kind": "CREATURE",
    "camp": "ennemi",
    "difficulte": 100,
    "descripteur": "Géant",
    "effroi": null,
    "gabarit": "3",
    "perception": 6,
    "sens": [],
    "defense": 18,
    "armure": "harnois",
    "bouclier": 0,
    "sante": 80,
    "folie": null,
    "corruption": null,
    "attributs": {
      "force": 18,
      "agilite": 11,
      "intellect": 8,
      "volonte": 12
    },
    "vitesse": 12,
    "deplacements": [],
    "immunites": {
      "degats": [
        "maladies",
        "feu",
        "poison"
      ],
      "afflictions": [
        "empoisonne"
      ]
    },
    "traits": [
      {
        "nom": "Mauvaise perception de la profondeur",
        "texte": "Lorsqu’un cyclope attaque une cible située à 1 m ou moins de lui, il effectue son jet d’attaque avec 1 désavantage."
      },
      {
        "nom": "Piétinement",
        "texte": "Quand un cyclope se déplace dans un espace occupé par une créature au sol, cette dernière doit effectuer un test d’Agilité. Si elle échoue, elle subit 3d6 dégâts et tombe à terre. Si elle est déjà à terre, elle subit 1d6 dégâts supplémentaires. Une créature doit effectuer ce jet une fois par round et par cyclope, quel que soit le nombre de fois que le cyclope traverse son espace."
      },
      {
        "nom": "Chute de géant",
        "texte": "Lorsqu’un effet fait tomber le cyclope à terre, son corps couvre une zone au sol aussi longue et large que sa taille. La zone commence au bord de son espace et s’étend en s’éloignant de la source de l’effet qui l’a fait chuter. Le cyclope inflige 6d6 de dégâts à tout ce qui se trouve dans la zone où il tombe. Toute créature présente dans la zone doit faire un test d’Agilité avec 3 désavantages. Si elle réussit, elle subit la moitié des dégâts et se déplace jusqu’à l’espace dégagé le plus proche hors de la zone concernée. En cas d’échec, la créature est coincée sous le corps du cyclope. Une créature coincée est à terre, aveuglée, immobilisée, et bénéficie d’un abri total. Elle peut utiliser une action pour faire un test d’Agilité avec 4 désavantages. Si elle réussit, elle se déplace jusqu’à l’espace dégagé le plus proche et se débarrasse de toutes les afflictions imposées par Chute de géant."
      }
    ],
    "attaques": [
      {
        "nom": "Épée à deux mains",
        "type": "melee",
        "portee": null,
        "bonus": 8,
        "avantages": 3,
        "degats": "5d6+3 plus Frappe puissante",
        "extra20": null,
        "allonge": 0,
        "talents": [
          {
            "nom": "Frappe puissante",
            "texte": "Si la cible est de Gabarit 2 ou plus petite, elle doit réussir un test de Force ou être projetée à 2d6 m du cyclope, en tombant à terre à la fin de ce déplacement."
          }
        ]
      },
      {
        "nom": "Rocher",
        "type": "distance",
        "portee": "longue",
        "bonus": 8,
        "avantages": 3,
        "degats": "5d6+3",
        "extra20": null,
        "allonge": 0
      }
    ],
    "attaquesSpeciales": [],
    "actionsSpeciales": [],
    "magie": null,
    "finDuRound": [],
    "adversaireEpique": false,
    "deuxTetes": false,
    "source": {
      "livre": "ARC",
      "page": 141
    }
  },
  {
    "nom": "Desséché",
    "kind": "CREATURE",
    "camp": "ennemi",
    "difficulte": 10,
    "descripteur": "Mort-vivant",
    "effroi": "terrifiant",
    "gabarit": "1",
    "perception": 9,
    "sens": [
      "vision des ténèbres"
    ],
    "defense": 8,
    "armure": null,
    "bouclier": 0,
    "sante": 20,
    "folie": null,
    "corruption": null,
    "attributs": {
      "force": 11,
      "agilite": 8,
      "intellect": 7,
      "volonte": 13
    },
    "vitesse": 10,
    "deplacements": [],
    "immunites": {
      "degats": [
        "froid",
        "maladies",
        "poison"
      ],
      "afflictions": [
        "endormi",
        "malade",
        "fatigue",
        "empoisonne"
      ],
      "autres": [
        "cumul de Folie"
      ]
    },
    "traits": [
      {
        "nom": "Vulnérabilité au feu",
        "texte": "Le feu inflige doubles dégâts au desséché."
      }
    ],
    "attaques": [
      {
        "nom": "Griffes",
        "type": "melee",
        "portee": null,
        "bonus": 1,
        "avantages": 2,
        "degats": "1d6+2",
        "extra20": "la cible est saisie",
        "allonge": 0
      }
    ],
    "attaquesSpeciales": [
      {
        "nom": "Dessécher",
        "texte": "Le desséché fait un jet d’attaque de Force contre la Force d’une créature vivante qu’il a saisie. En cas de succès, le desséché gagne un bonus cumulatif de +1d6 à sa Santé pendant 1 min, et la cible subit 3d6 dégâts et est fatiguée pendant 1 min. Si la cible est déjà fatiguée de cette manière, elle subit 3d6 dégâts supplémentaires. Tant que le desséché bénéficie de ce bonus à sa Santé, il subit un malus de -4 à sa Vitesse et ne peut plus effectuer de tours rapides."
      }
    ],
    "actionsSpeciales": [],
    "magie": null,
    "finDuRound": [],
    "adversaireEpique": false,
    "deuxTetes": false,
    "source": {
      "livre": "ARC",
      "page": 141
    }
  },
  {
    "nom": "Esseulé",
    "kind": "CREATURE",
    "camp": "ennemi",
    "difficulte": 25,
    "descripteur": "Mort-vivant",
    "effroi": "terrifiant",
    "gabarit": "1",
    "perception": 13,
    "sens": [
      "vision des ténèbres"
    ],
    "defense": 13,
    "armure": null,
    "bouclier": 0,
    "sante": 20,
    "folie": null,
    "corruption": null,
    "attributs": {
      "force": 14,
      "agilite": 13,
      "intellect": 11,
      "volonte": 14
    },
    "vitesse": 12,
    "deplacements": [],
    "immunites": {
      "degats": [
        "froid",
        "maladies",
        "poison"
      ],
      "afflictions": [
        "endormi",
        "malade",
        "fatigue",
        "empoisonne"
      ],
      "autres": [
        "cumul de Folie"
      ]
    },
    "traits": [],
    "attaques": [
      {
        "nom": "Bâton",
        "type": "melee",
        "portee": null,
        "bonus": 4,
        "avantages": 1,
        "degats": "2d6+1",
        "extra20": null,
        "allonge": 0
      },
      {
        "nom": "Griffes",
        "type": "melee",
        "portee": null,
        "bonus": 4,
        "avantages": 1,
        "degats": "1d6+1",
        "extra20": null,
        "allonge": 0
      }
    ],
    "attaquesSpeciales": [
      {
        "nom": "Sceau de mort",
        "texte": "L’esseulé frappe son bâton sur le sol, faisant apparaître un sceau noir frémissant sur un point à sa portée. L’énergie sombre se propage sur le sol à partir de ce point dans un rayon de 2 m et reste pendant 1 min ou jusqu’à ce que l’esseulé utilise à nouveau cette action. Chaque fois qu’une créature vivante au sol dans la zone d’effet subit des dégâts, elle subit 1d6 dégâts supplémentaires."
      },
      {
        "nom": "Lamentation",
        "texte": "L’esseulé hurle. Chaque créature dans un cône de 3 m qui s’étend à partir d’un point dans l’espace de l’esseulé doit effectuer un test de Force avec 1 désavantage. En cas d’échec, la créature subit 1d6 de dégâts et est immobilisée pendant 1 round et assourdie pendant 1 min. Après avoir utilisé Lamentation, l’esseulé ne peut plus le faire pendant 1 min."
      }
    ],
    "actionsSpeciales": [],
    "magie": null,
    "finDuRound": [],
    "adversaireEpique": false,
    "deuxTetes": false,
    "source": {
      "livre": "ARC",
      "page": 142
    }
  },
  {
    "nom": "Diable de Poussière",
    "kind": "CREATURE",
    "camp": "ennemi",
    "difficulte": 25,
    "descripteur": "Génie",
    "effroi": null,
    "gabarit": "1",
    "perception": 9,
    "sens": [
      "vision véritable"
    ],
    "defense": 16,
    "armure": null,
    "bouclier": 0,
    "sante": 20,
    "folie": null,
    "corruption": null,
    "attributs": {
      "force": 12,
      "agilite": 15,
      "intellect": 6,
      "volonte": 9
    },
    "vitesse": 20,
    "deplacements": [],
    "immunites": {
      "degats": [
        "maladies",
        "poison"
      ],
      "afflictions": [
        "aveugle",
        "etourdi",
        "assourdi",
        "malade",
        "fatigue",
        "effraye",
        "immobilise",
        "empoisonne",
        "a-terre",
        "ralenti",
        "stupefait"
      ],
      "autres": [
        "cumul de Folie",
        "tout effet qui modifierait la forme du diable de poussière"
      ]
    },
    "traits": [
      {
        "nom": "Résistance",
        "texte": "Les armes infligent moitié dégâts aux diables de poussière."
      },
      {
        "nom": "Amorphe",
        "texte": "Un diable de poussière peut librement se déplacer à travers des ouvertures suffisamment larges pour permettre le passage de l’air, et il peut traverser des espaces occupés par d’autres créatures."
      }
    ],
    "attaques": [
      {
        "nom": "Vent frappeur",
        "type": "melee",
        "portee": null,
        "bonus": 5,
        "avantages": 0,
        "degats": "2d6",
        "extra20": "Poussière aveuglante",
        "allonge": 4,
        "talents": [
          {
            "nom": "Poussière aveuglante",
            "texte": "La cible est aveuglée pendant 1 min. Si la cible est déjà aveuglée de cette manière, la durée augmente de 1 min."
          }
        ]
      }
    ],
    "attaquesSpeciales": [],
    "actionsSpeciales": [
      {
        "nom": "Mouvements erratiques",
        "texte": "Quand une créature rate son jet d’attaque contre le diable de poussière, ce dernier peut effectuer une action déclenchée pour se déplacer de 1d6 m. Ce déplacement ne déclenche pas d’attaques gratuites."
      }
    ],
    "magie": null,
    "finDuRound": [],
    "adversaireEpique": false,
    "deuxTetes": false,
    "source": {
      "livre": "ARC",
      "page": 142
    }
  },
  {
    "nom": "Fangeux",
    "kind": "CREATURE",
    "camp": "ennemi",
    "difficulte": 50,
    "descripteur": "Monstre",
    "effroi": null,
    "gabarit": "2",
    "perception": 10,
    "sens": [
      "aveugle"
    ],
    "defense": 8,
    "armure": null,
    "bouclier": 0,
    "sante": 100,
    "folie": null,
    "corruption": null,
    "attributs": {
      "force": 16,
      "agilite": 8,
      "intellect": 5,
      "volonte": 15
    },
    "vitesse": 6,
    "deplacements": [],
    "immunites": {
      "degats": [],
      "afflictions": [
        "endormi",
        "aveugle",
        "etourdi",
        "assourdi",
        "fatigue",
        "effraye",
        "stupefait"
      ],
      "autres": [
        "cumul de Folie"
      ]
    },
    "traits": [
      {
        "nom": "Gel de la boue",
        "texte": "Lorsque le fangeux subit des dégâts du froid ou de la glace, il gèle partiellement pendant 1 round. Jusqu’à la fin de l’effet, le fangeux a un bonus de +2 à sa Défense et un malus de -4 à sa Vitesse."
      }
    ],
    "attaques": [
      {
        "nom": "Poing",
        "type": "melee",
        "portee": null,
        "bonus": 6,
        "avantages": 1,
        "degats": "3d6",
        "extra20": "la cible est aveuglée pendant 1 round",
        "allonge": 0
      }
    ],
    "attaquesSpeciales": [],
    "actionsSpeciales": [
      {
        "nom": "Coulée de boue",
        "texte": "Le fangeux frappe un point sur le sol à portée de son allonge. Le sol jusqu’à portée courte de ce point devient une étendue de boue épaisse qui dure 1 min. Les créatures autres que les fangeux considèrent la zone comme un terrain difficile."
      }
    ],
    "magie": null,
    "finDuRound": [],
    "adversaireEpique": false,
    "deuxTetes": false,
    "source": {
      "livre": "ARC",
      "page": 142
    }
  },
  {
    "nom": "Grand Scarabée Cerf-volant",
    "kind": "CREATURE",
    "camp": "ennemi",
    "difficulte": 100,
    "descripteur": "Animal",
    "effroi": null,
    "gabarit": "5",
    "perception": 8,
    "sens": [],
    "defense": 18,
    "armure": null,
    "bouclier": 0,
    "sante": 100,
    "folie": null,
    "corruption": null,
    "attributs": {
      "force": 16,
      "agilite": 9,
      "intellect": 5,
      "volonte": 6
    },
    "vitesse": 6,
    "deplacements": [],
    "immunites": {
      "degats": [],
      "afflictions": [],
      "autres": [
        "cumul de Folie"
      ]
    },
    "traits": [],
    "attaques": [
      {
        "nom": "Cornes",
        "type": "melee",
        "portee": null,
        "bonus": 6,
        "avantages": 0,
        "degats": "3d6",
        "extra20": null,
        "allonge": 0
      },
      {
        "nom": "Mandibules",
        "type": "melee",
        "portee": null,
        "bonus": 6,
        "avantages": 0,
        "degats": "2d6+3",
        "extra20": null,
        "allonge": 0,
        "notes": "allonge -3"
      }
    ],
    "attaquesSpeciales": [
      {
        "nom": "Double attaque",
        "texte": "Le scarabée attaque avec ses cornes et ses mandibules."
      },
      {
        "nom": "Scarabées morts-vivants",
        "texte": "Les seigneurs de la mort récupèrent parfois les carcasses de scarabées cerfs-volants morts pour en faire des engins de siège mobiles. Les goules se nourrissent des tissus mous jusqu’à ce qu’il ne reste plus que les carapaces. Les seigneurs de la mort infusent la magie noire dans ces carapaces, ce qui leur permet de se déplacer à nouveau. Les carapaces dures des scarabées dévient les projectiles et protègent les morts-vivants qu’elles transportent vers la ligne de front d’une bataille."
      }
    ],
    "actionsSpeciales": [],
    "magie": null,
    "finDuRound": [],
    "adversaireEpique": false,
    "deuxTetes": false,
    "source": {
      "livre": "ARC",
      "page": 143
    }
  },
  {
    "nom": "Anubin",
    "kind": "CREATURE",
    "camp": "ennemi",
    "difficulte": 25,
    "descripteur": "Homme-bête",
    "effroi": null,
    "gabarit": "1",
    "perception": 12,
    "sens": [
      "vision des ombres"
    ],
    "defense": 13,
    "armure": null,
    "bouclier": 2,
    "sante": 23,
    "folie": null,
    "corruption": null,
    "attributs": {
      "force": 13,
      "agilite": 11,
      "intellect": 10,
      "volonte": 11
    },
    "vitesse": 12,
    "deplacements": [],
    "immunites": {
      "degats": [],
      "afflictions": []
    },
    "traits": [],
    "attaques": [
      {
        "nom": "Khopesh",
        "type": "melee",
        "portee": null,
        "bonus": 3,
        "avantages": 1,
        "degats": "2d6+2",
        "extra20": "l’anubin se déplace jusqu’à la moitié de sa Vitesse sans déclencher d’attaques gratuites",
        "allonge": 0
      },
      {
        "nom": "Arc",
        "type": "distance",
        "portee": "longue",
        "bonus": 1,
        "avantages": 1,
        "degats": "1d6",
        "extra20": null,
        "allonge": 0
      }
    ],
    "attaquesSpeciales": [
      {
        "nom": "Assaut bondissant",
        "texte": "L’anubin utilise une action pour se déplacer jusqu’à la moitié de sa Vitesse et effectuer une attaque en mêlée. Il fait son jet d’attaque avec 1 désavantage mais ce déplacement ne déclenche pas d’attaques gratuites."
      }
    ],
    "actionsSpeciales": [],
    "magie": null,
    "finDuRound": [],
    "adversaireEpique": false,
    "deuxTetes": false,
    "source": {
      "livre": "ARC",
      "page": 143
    }
  },
  {
    "nom": "Lamie",
    "kind": "CREATURE",
    "camp": "ennemi",
    "difficulte": 250,
    "descripteur": "Monstre",
    "effroi": "terrifiant",
    "gabarit": "2",
    "perception": 14,
    "sens": [
      "vision des ténèbres"
    ],
    "defense": 17,
    "armure": null,
    "bouclier": 0,
    "sante": 90,
    "folie": null,
    "corruption": null,
    "attributs": {
      "force": 14,
      "agilite": 17,
      "intellect": 12,
      "volonte": 16
    },
    "vitesse": 18,
    "deplacements": [],
    "immunites": {
      "degats": [],
      "afflictions": [
        "charme",
        "contraint",
        "etourdi",
        "effraye",
        "stupefait"
      ],
      "autres": [
        "cumul de Folie"
      ]
    },
    "traits": [],
    "attaques": [
      {
        "nom": "Cimeterre",
        "type": "melee",
        "portee": null,
        "bonus": 7,
        "avantages": 2,
        "degats": "2d6+1",
        "extra20": null,
        "allonge": 0
      },
      {
        "nom": "Queue",
        "type": "melee",
        "portee": null,
        "bonus": 7,
        "avantages": 1,
        "degats": "2d6",
        "extra20": "la cible est saisie",
        "allonge": 1
      }
    ],
    "attaquesSpeciales": [
      {
        "nom": "Double attaque",
        "texte": "La lamie effectue deux attaques avec son cimeterre."
      },
      {
        "nom": "Chuchotements corrupteurs",
        "texte": "La lamie effectue un jet d’attaque de Volonté contre la Volonté d’une créature jusqu’à portée moyenne qui peut l’entendre. En cas de succès, la créature obtient 1 Corruption et est contrainte pendant un nombre de rounds égal à son nouveau total de Corruption. Après avoir utilisé Chuchotements corrupteurs, la lamie doit attendre 1 round avant de pouvoir les réutiliser."
      },
      {
        "nom": "Regard effrayant",
        "texte": "Lorsque la lamie effectue un jet d’attaque contre une créature qui peut la voir, elle peut utiliser une action déclenchée pour forcer la cible à effectuer un test de Volonté avec 1 désavantage. La cible est effrayée pendant 1 round en cas d’échec. En cas de succès, elle est immunisée contre le Regard effrayant de cette lamie jusqu’à ce qu’elle se soit reposée."
      }
    ],
    "actionsSpeciales": [
      {
        "nom": "Frappe de serpent",
        "texte": "Quand une créature se déplace à portée d’allonge de la lamie, cette dernière peut utiliser une action déclenchée pour l’attaquer avec sa queue."
      }
    ],
    "magie": {
      "puissance": 3,
      "sorts": [
        {
          "tradition": "enchantement",
          "nom": "présence",
          "utilisations": 4
        },
        {
          "tradition": "enchantement",
          "nom": "charme",
          "utilisations": 2
        },
        {
          "tradition": "enchantement",
          "nom": "domination",
          "utilisations": 2
        },
        {
          "tradition": "enchantement",
          "nom": "question",
          "utilisations": 2
        },
        {
          "tradition": "enchantement",
          "nom": "contraindre",
          "utilisations": 1
        },
        {
          "tradition": "illusion",
          "nom": "déguisement",
          "utilisations": 4
        },
        {
          "tradition": "illusion",
          "nom": "chimère",
          "utilisations": 2
        },
        {
          "tradition": "illusion",
          "nom": "vertige",
          "utilisations": 2
        },
        {
          "tradition": "illusion",
          "nom": "invisibilité",
          "utilisations": 1
        },
        {
          "tradition": "illusion",
          "nom": "fantasme",
          "utilisations": 1
        }
      ]
    },
    "finDuRound": [
      {
        "nom": "Récupération épique",
        "texte": "La lamie se débarrasse d’une de ses afflictions."
      },
      {
        "nom": "Adversaire épique",
        "texte": "Lancez 1d3+1 pour déterminer le nombre d’actions de la lamie au prochain round. Elle peut utiliser ces actions au cours de n’importe quel tour et peut le faire avant que ses ennemis aient agi. Chaque fois que la lamie utilise une action, elle peut se déplacer de sa Vitesse avant ou après cette action."
      }
    ],
    "adversaireEpique": true,
    "deuxTetes": false,
    "source": {
      "livre": "ARC",
      "page": 144
    }
  },
  {
    "nom": "Momie",
    "kind": "CREATURE",
    "camp": "ennemi",
    "difficulte": 100,
    "descripteur": "Mort-vivant",
    "effroi": "terrifiant",
    "gabarit": "1",
    "perception": 10,
    "sens": [
      "vision des ténèbres"
    ],
    "defense": 17,
    "armure": null,
    "bouclier": 0,
    "sante": 80,
    "folie": null,
    "corruption": null,
    "attributs": {
      "force": 17,
      "agilite": 9,
      "intellect": 7,
      "volonte": 15
    },
    "vitesse": 6,
    "deplacements": [],
    "immunites": {
      "degats": [
        "froid",
        "maladies",
        "poison"
      ],
      "afflictions": [
        "endormi",
        "aveugle",
        "assourdi",
        "malade",
        "fatigue",
        "immobilise",
        "empoisonne",
        "ralenti"
      ],
      "autres": [
        "cumul de Folie"
      ]
    },
    "traits": [
      {
        "nom": "Horreur paralysante",
        "texte": "Une créature qui cumule de la Folie en voyant une momie est immobilisée tant qu’elle est effrayée de cette manière."
      },
      {
        "nom": "Vulnérabilité au feu",
        "texte": "Le feu inflige doubles dégâts à une momie."
      }
    ],
    "attaques": [
      {
        "nom": "Poing",
        "type": "melee",
        "portee": null,
        "bonus": 7,
        "avantages": 1,
        "degats": "3d6 plus 3d6 dégâts supplémentaires contre une cible immobilisée",
        "extra20": null,
        "allonge": 0
      }
    ],
    "attaquesSpeciales": [
      {
        "nom": "Malédiction de la momie",
        "texte": "La momie peut utiliser une action ou une action déclenchée à son tour pour maudire une cible jusqu’à portée moyenne. La cible doit faire un test de Volonté avec 1 désavantage et est maudite en cas d’échec. En cas de succès, elle est immunisée contre les malédictions de toutes les momies jusqu’à ce qu’elle se soit reposée. Une créature maudite de cette façon ne peut plus soigner ses dégâts, et subit 1d6 dégâts supplémentaires chaque fois qu’elle en subit. La malédiction dure jusqu’à ce qu’elle soit supprimée par magie ou jusqu’à ce que la momie soit détruite."
      }
    ],
    "actionsSpeciales": [
      {
        "nom": "Colère due au feu",
        "texte": "Quand la momie subit des dégâts de feu, elle peut utiliser une action déclenchée pour attaquer avec ses poings."
      }
    ],
    "magie": null,
    "finDuRound": [],
    "adversaireEpique": false,
    "deuxTetes": false,
    "source": {
      "livre": "ARC",
      "page": 144
    }
  },
  {
    "nom": "Monture Squelettique",
    "kind": "CREATURE",
    "camp": "ennemi",
    "difficulte": 5,
    "descripteur": "Mort-vivant",
    "effroi": "effrayant",
    "gabarit": "2",
    "perception": 8,
    "sens": [
      "vision des ténèbres"
    ],
    "defense": 13,
    "armure": null,
    "bouclier": 0,
    "sante": 10,
    "folie": null,
    "corruption": null,
    "attributs": {
      "force": 13,
      "agilite": 13,
      "intellect": 5,
      "volonte": 13
    },
    "vitesse": 14,
    "deplacements": [],
    "immunites": {
      "degats": [
        "froid",
        "maladies",
        "poison"
      ],
      "afflictions": [
        "endormi",
        "malade",
        "fatigue",
        "empoisonne"
      ],
      "autres": [
        "cumul de Folie"
      ]
    },
    "traits": [],
    "attaques": [
      {
        "nom": "Sabots",
        "type": "melee",
        "portee": null,
        "bonus": 3,
        "avantages": 0,
        "degats": "1d6",
        "extra20": null,
        "allonge": 0
      }
    ],
    "attaquesSpeciales": [],
    "actionsSpeciales": [
      {
        "nom": "Galop",
        "texte": "La monture squelettique se déplace jusqu’à trois fois sa Vitesse."
      }
    ],
    "magie": null,
    "finDuRound": [],
    "adversaireEpique": false,
    "deuxTetes": false,
    "source": {
      "livre": "ARC",
      "page": 144
    }
  },
  {
    "nom": "Nuée de Mites des Sables",
    "kind": "CREATURE",
    "camp": "ennemi",
    "difficulte": 10,
    "descripteur": "Animal (nuée)",
    "effroi": null,
    "gabarit": "2",
    "perception": 10,
    "sens": [
      "aveugle"
    ],
    "defense": 12,
    "armure": null,
    "bouclier": 0,
    "sante": 10,
    "folie": null,
    "corruption": null,
    "attributs": {
      "force": 10,
      "agilite": 12,
      "intellect": 5,
      "volonte": 11
    },
    "vitesse": 10,
    "deplacements": [
      "Tunnelier"
    ],
    "immunites": {
      "degats": [],
      "afflictions": [
        "aveugle",
        "charme",
        "etourdi",
        "assourdi",
        "effraye",
        "saisi",
        "immobilise",
        "a-terre",
        "ralenti",
        "stupefait"
      ]
    },
    "traits": [
      {
        "nom": "Multitude",
        "texte": "Une nuée subit la moitié des dégâts des effets qui utilisent un jet d’attaque, et doubles dégâts des effets qui nécessitent la réalisation d’un test."
      },
      {
        "nom": "Révulsion",
        "texte": "Les créatures qui ne sont pas des nuées sont affaiblies tant qu’elles restent dans l’espace de la nuée ou qu’elles se trouvent à 1 m d’elle."
      }
    ],
    "attaques": [
      {
        "nom": "Pinces",
        "type": "melee",
        "portee": null,
        "bonus": 2,
        "avantages": 1,
        "degats": "1d6",
        "extra20": "Submersion , ou 1d3 seulement si la nuée est blessée",
        "allonge": 0,
        "talents": [
          {
            "nom": "Submersion",
            "texte": "Une cible vivante subit 1d6 dégâts supplémentaires, tombe à terre et est submergée. Tant que la cible est submergée, elle ne peut plus se déplacer, et les jets d’attaque effectuée contre elle se font avec 1 avantage. Une créature submergée peut utiliser une action pour effectuer un test de Force. Si elle réussit, elle se débarrasse de cette affliction."
          }
        ]
      }
    ],
    "attaquesSpeciales": [],
    "actionsSpeciales": [
      {
        "nom": "Tunnelier",
        "texte": "La nuée de mites des sables se déplace jusqu’à sa Vitesse à travers la terre, le sable ou toute autre substance ayant une consistance similaire. Elle laisse un tunnel de 1 m de diamètre derrière elle."
      }
    ],
    "magie": null,
    "finDuRound": [
      {
        "nom": "Nuée de mites",
        "texte": "Toute créature qui n’est pas une nuée et qui se trouve dans l’espace de la nuée ou à 1 m d’elle doit effectuer un test d’Agilité. En cas d’échec, elle subit 1d6 dégâts et est ralentie pendant 1 round."
      }
    ],
    "adversaireEpique": false,
    "deuxTetes": false,
    "source": {
      "livre": "ARC",
      "page": 145
    }
  },
  {
    "nom": "Rejeton Vampire",
    "kind": "CREATURE",
    "camp": "ennemi",
    "difficulte": 50,
    "descripteur": "Mort-vivant",
    "effroi": "effrayant",
    "gabarit": "1",
    "perception": 12,
    "sens": [
      "vision des ténèbres"
    ],
    "defense": 18,
    "armure": null,
    "bouclier": 0,
    "sante": 60,
    "folie": null,
    "corruption": null,
    "attributs": {
      "force": 12,
      "agilite": 13,
      "intellect": 10,
      "volonte": 12
    },
    "vitesse": 14,
    "deplacements": [],
    "immunites": {
      "degats": [
        "froid",
        "maladies",
        "poison"
      ],
      "afflictions": [
        "endormi",
        "malade",
        "fatigue",
        "immobilise",
        "empoisonne",
        "ralenti"
      ],
      "autres": [
        "cumul de Folie"
      ]
    },
    "traits": [
      {
        "nom": "Vulnérabilité céleste",
        "texte": "Les sorts Célestes infligent doubles dégâts aux rejetons vampires, et ces derniers effectuent leurs tests pour y résister avec 1 désavantage."
      },
      {
        "nom": "Peur des divinités",
        "texte": "Un rejeton vampire effectue ses jets d’attaque avec 1 désavantage contre une créature portant ou brandissant un symbole sacré."
      }
    ],
    "attaques": [
      {
        "nom": "Crocs",
        "type": "melee",
        "portee": null,
        "bonus": 3,
        "avantages": 1,
        "degats": "2d6+1",
        "extra20": null,
        "allonge": 0
      }
    ],
    "attaquesSpeciales": [],
    "actionsSpeciales": [
      {
        "nom": "Absorption de sang",
        "texte": "Le rejeton vampire effectue un jet d’attaque de Force contre la Force d’une cible vivante de chair et de sang qu’il a saisie. En cas de succès, la cible subit 1d6 dégâts et est fatiguée jusqu’à ce qu’elle se soit reposée. Le rejeton vampire se soigne de la même quantité de dégâts. Si la cible est déjà fatiguée de cette manière, elle doit réussir un test de Volonté ou être charmée jusqu’à ce qu’elle se soit reposée."
      }
    ],
    "magie": null,
    "finDuRound": [
      {
        "nom": "Brûlé par le soleil",
        "texte": "Le rejeton vampire subit 2d6 dégâts s’il se trouve dans une zone éclairée par la lumière du soleil."
      }
    ],
    "adversaireEpique": false,
    "deuxTetes": false,
    "source": {
      "livre": "ARC",
      "page": 145
    }
  },
  {
    "nom": "Revenant",
    "kind": "CREATURE",
    "camp": "ennemi",
    "difficulte": 50,
    "descripteur": "Revenant",
    "effroi": null,
    "gabarit": "1",
    "perception": 8,
    "sens": [
      "vision des ténèbres"
    ],
    "defense": 16,
    "armure": "mailles",
    "bouclier": 2,
    "sante": 44,
    "folie": 5,
    "corruption": null,
    "attributs": {
      "force": 13,
      "agilite": 10,
      "intellect": 8,
      "volonte": 11
    },
    "vitesse": 10,
    "deplacements": [],
    "immunites": {
      "degats": [
        "maladies",
        "poison"
      ],
      "afflictions": [
        "malade",
        "fatigue",
        "empoisonne"
      ]
    },
    "traits": [
      {
        "nom": "Retour surprenant",
        "texte": "Si le revenant devait être neutralisé, lancez 1d6. Sur un 6, il semble mort, mais, un round plus tard, il se soigne de 2d6 dégâts et se relève."
      },
      {
        "nom": "Un pied dans la tombe",
        "texte": "Un revenant guérit seulement de la moitié du montant de dégâts habituel lorsqu’il bénéficie de magie ou de potions."
      }
    ],
    "attaques": [
      {
        "nom": "Épée",
        "type": "melee",
        "portee": null,
        "bonus": 3,
        "avantages": 2,
        "degats": "3d6 + 2",
        "extra20": null,
        "allonge": 0
      },
      {
        "nom": "Arc long",
        "type": "distance",
        "portee": "longue",
        "bonus": 0,
        "avantages": 2,
        "degats": "3d6 + 1",
        "extra20": null,
        "allonge": 0
      }
    ],
    "attaquesSpeciales": [
      {
        "nom": "Yeux du Royaume des morts",
        "texte": "Le revenant utilise une action pour effectuer un jet d’attaque de Volonté contre la Volonté d’une créature à portée courte située dans son champ de vision. En cas de succès, elle est effrayée pendant 1 min. En cas d’échec, elle est immunisée contre les Yeux du Royaume des morts de ce revenant jusqu’à ce qu’elle se soit reposée."
      }
    ],
    "actionsSpeciales": [],
    "magie": null,
    "finDuRound": [
      {
        "nom": "Chaleur",
        "texte": "Une créature saisie par une salamandre doit réussir un test de Force ou subir 1d3 dégâts."
      }
    ],
    "adversaireEpique": false,
    "deuxTetes": false,
    "source": {
      "livre": "ARC",
      "page": 145
    },
    "notes": "retour surprenant"
  },
  {
    "nom": "Salamandre",
    "kind": "CREATURE",
    "camp": "ennemi",
    "difficulte": 5,
    "descripteur": "Élémentaire",
    "effroi": null,
    "gabarit": "1",
    "perception": 8,
    "sens": [],
    "defense": 11,
    "armure": null,
    "bouclier": 2,
    "sante": 16,
    "folie": null,
    "corruption": null,
    "attributs": {
      "force": 10,
      "agilite": 9,
      "intellect": 9,
      "volonte": 10
    },
    "vitesse": 10,
    "deplacements": [],
    "immunites": {
      "degats": [
        "maladies",
        "feu",
        "poison"
      ],
      "afflictions": [
        "malade",
        "empoisonne"
      ]
    },
    "traits": [
      {
        "nom": "Intolérante au froid",
        "texte": "Une salamandre subit le double des dégâts du froid. Quand elle subit de tels dégâts, elle est également fatiguée pendant 1 round."
      },
      {
        "nom": "Mort ardente",
        "texte": "Quand une salamandre meurt, elle explose en une gerbe de flammes qui s’étendent jusqu’à 4 m autour d’un point dans son espace. Tout ce qui se trouve dans la zone d’effet subit 1d6+4 dégâts. Chaque créature dans la zone d’effet qui réussit un test d’Agilité ne subit que la moitié des dégâts."
      }
    ],
    "attaques": [
      {
        "nom": "Lance longue",
        "type": "melee",
        "portee": null,
        "bonus": 0,
        "avantages": 1,
        "degats": "1d6",
        "extra20": null,
        "allonge": 1
      },
      {
        "nom": "Queue",
        "type": "melee",
        "portee": null,
        "bonus": 0,
        "avantages": 1,
        "degats": "1d3",
        "extra20": "la cible est saisie",
        "allonge": 0
      }
    ],
    "attaquesSpeciales": [],
    "actionsSpeciales": [],
    "magie": null,
    "finDuRound": [],
    "adversaireEpique": false,
    "deuxTetes": false,
    "source": {
      "livre": "ARC",
      "page": 146
    }
  },
  {
    "nom": "Scorpion Géant",
    "kind": "CREATURE",
    "camp": "ennemi",
    "difficulte": 100,
    "descripteur": "Animal",
    "effroi": null,
    "gabarit": "2-3",
    "perception": 14,
    "sens": [
      "vision des ténèbres"
    ],
    "defense": 18,
    "armure": null,
    "bouclier": 0,
    "sante": 50,
    "folie": null,
    "corruption": null,
    "attributs": {
      "force": 14,
      "agilite": 13,
      "intellect": 6,
      "volonte": 10
    },
    "vitesse": 12,
    "deplacements": [],
    "immunites": {
      "degats": [],
      "afflictions": [],
      "autres": [
        "cumul de Folie"
      ]
    },
    "traits": [],
    "attaques": [
      {
        "nom": "Pince",
        "type": "melee",
        "portee": null,
        "bonus": 4,
        "avantages": 2,
        "degats": "1d6+2",
        "extra20": "la cible est saisie",
        "allonge": 0
      },
      {
        "nom": "Dard",
        "type": "melee",
        "portee": null,
        "bonus": 4,
        "avantages": 2,
        "degats": "1d6 plus Poison",
        "extra20": null,
        "allonge": 0,
        "notes": "contre une cible saisie",
        "talents": [
          {
            "nom": "Poison",
            "texte": "Une créature vivante doit réussir un test de Force avec 3 désavantages ou subir 3d6 dégâts supplémentaires et être empoisonnée pendant 1 min. Si elle est déjà empoisonnée, elle subit à la place 3d6 dégâts supplémentaires. À la fin de chaque round, une cible empoisonnée de cette manière doit effectuer un test de Force. En cas d’échec, elle subit 1d6 dégâts."
          }
        ]
      }
    ],
    "attaquesSpeciales": [
      {
        "nom": "Saisir et piquer",
        "texte": "Le scorpion géant attaque deux fois avec ses pinces et une fois avec son dard."
      }
    ],
    "actionsSpeciales": [],
    "magie": null,
    "finDuRound": [],
    "adversaireEpique": false,
    "deuxTetes": false,
    "source": {
      "livre": "ARC",
      "page": 146
    }
  },
  {
    "nom": "Seigneur de la Mort",
    "kind": "CREATURE",
    "camp": "ennemi",
    "difficulte": 500,
    "descripteur": "Mort-vivant",
    "effroi": "terrifiant",
    "gabarit": "1",
    "perception": 17,
    "sens": [
      "vision des ténèbres"
    ],
    "defense": 20,
    "armure": null,
    "bouclier": 0,
    "sante": 100,
    "folie": null,
    "corruption": null,
    "attributs": {
      "force": 15,
      "agilite": 15,
      "intellect": 17,
      "volonte": 17
    },
    "vitesse": 8,
    "deplacements": [],
    "immunites": {
      "degats": [
        "froid",
        "maladies",
        "poison"
      ],
      "afflictions": [
        "endormi",
        "malade",
        "fatigue",
        "immobilise",
        "empoisonne",
        "ralenti"
      ],
      "autres": [
        "cumul de Folie"
      ]
    },
    "traits": [
      {
        "nom": "Résistance",
        "texte": "Les armes infligent moitié dégâts aux seigneurs de la mort."
      },
      {
        "nom": "Défense contre les sorts",
        "texte": "Les sorts infligent des dégâts réduits de moitié à un seigneur de la mort, et ce dernier effectue les tests pour résister aux sorts avec 1 avantage. Une créature qui attaque un seigneur de la mort avec un sort effectue son jet d’attaque avec 1 désavantage."
      }
    ],
    "attaques": [
      {
        "nom": "Griffes",
        "type": "melee",
        "portee": null,
        "bonus": 5,
        "avantages": 1,
        "degats": "3d6 plus Contact sépulcral",
        "extra20": null,
        "allonge": 0,
        "talents": [
          {
            "nom": "Contact sépulcral",
            "texte": "Si elle est vivante, la cible doit effectuer un test de Force avec 1 désavantage. En cas d’échec, elle est ralentie pendant 1 min. Tant qu’elle est ainsi ralentie, elle est aussi effrayée. Si elle est déjà ralentie par le Contact sépulcral, elle devient immobilisée pendant 1 min à la place. Si elle est déjà immobilisée par le Contact sépulcral, elle devient vulnérable pendant 1 min à la place."
          }
        ]
      }
    ],
    "attaquesSpeciales": [],
    "actionsSpeciales": [
      {
        "nom": "Contresort",
        "texte": "Quand une créature que le seigneur de la mort peut voir l’attaque avec un sort, il peut utiliser une action déclenchée pour le contrer. La créature qui déclenche cet effet effectue son jet d’attaque avec 1 désavantage, et le seigneur de la mort effectue le test pour résister avec 1 avantage."
      },
      {
        "nom": "Pas du Vide",
        "texte": "Le seigneur de la mort utilise une action ou une action déclenchée à son tour pour se téléporter vers un espace dégagé qu’il peut voir à portée courte."
      }
    ],
    "magie": {
      "puissance": 6,
      "sorts": [
        {
          "tradition": "mort",
          "nom": "toucher mortel",
          "utilisations": 7
        },
        {
          "tradition": "mort",
          "nom": "blessure",
          "utilisations": 3
        },
        {
          "tradition": "mort",
          "nom": "drain de vie",
          "utilisations": 3
        },
        {
          "tradition": "mort",
          "nom": "souffle empoisonné",
          "utilisations": 2
        },
        {
          "tradition": "mort",
          "nom": "brume mortelle",
          "utilisations": 2
        },
        {
          "tradition": "mort",
          "nom": "arrêt du cœur",
          "utilisations": 1
        },
        {
          "tradition": "divination",
          "nom": "vision",
          "utilisations": 2
        },
        {
          "tradition": "divination",
          "nom": "clairvoyance",
          "utilisations": 1
        },
        {
          "tradition": "necromancie",
          "nom": "emprise spectrale",
          "utilisations": 7
        },
        {
          "tradition": "necromancie",
          "nom": "emprise du tombeau",
          "utilisations": 3
        },
        {
          "tradition": "necromancie",
          "nom": "moisson de l’âme",
          "utilisations": 3
        },
        {
          "tradition": "necromancie",
          "nom": "crâne hurlant",
          "utilisations": 2
        },
        {
          "tradition": "necromancie",
          "nom": "puits de sombre puissance",
          "utilisations": 2
        },
        {
          "tradition": "necromancie",
          "nom": "armée des morts",
          "utilisations": 1
        },
        {
          "tradition": "teleportation",
          "nom": "renvoi",
          "utilisations": 7
        },
        {
          "tradition": "teleportation",
          "nom": "foulée illimitée",
          "utilisations": 2
        },
        {
          "tradition": "teleportation",
          "nom": "voyage",
          "utilisations": 1
        }
      ]
    },
    "finDuRound": [
      {
        "nom": "Récupération épique",
        "texte": "Le seigneur de la mort se débarrasse d’une de ses afflictions."
      },
      {
        "nom": "Adversaire épique",
        "texte": "Lancez 1d3+1 pour déterminer le nombre d’actions du seigneur de la mort au prochain round. Le seigneur de la mort peut utiliser ces actions au cours de n’importe quel tour et peut le faire avant que ses ennemis aient agi. Chaque fois que le seigneur de la mort utilise une action, il peut se déplacer de sa Vitesse avant ou après cette action."
      },
      {
        "nom": "Présence mortelle",
        "texte": "Chaque créature vivante à portée courte du seigneur de la mort doit réussir un test de Force avec 1 désavantage ou subir 1d6 dégâts."
      }
    ],
    "adversaireEpique": true,
    "deuxTetes": false,
    "source": {
      "livre": "ARC",
      "page": 147
    },
    "notes": "Renvoi : *Vous trouverez la description de la tradition de la Mort dans le Compagnon du Seigneur Démon™. Si vous ne disposez pas de ce supplément, remplacez cette tradition et ses sorts par ceux d’une source que vous possédez."
  },
  {
    "nom": "Desséché Épouvantable",
    "kind": "CREATURE",
    "camp": "ennemi",
    "difficulte": 25,
    "descripteur": "Mort-vivant",
    "effroi": "terrifiant",
    "gabarit": "1",
    "perception": 10,
    "sens": [
      "vision des ténèbres"
    ],
    "defense": 10,
    "armure": null,
    "bouclier": 0,
    "sante": 40,
    "folie": null,
    "corruption": null,
    "attributs": {
      "force": 13,
      "agilite": 10,
      "intellect": 9,
      "volonte": 15
    },
    "vitesse": 10,
    "deplacements": [],
    "immunites": {
      "degats": [
        "froid",
        "maladies",
        "poison"
      ],
      "afflictions": [
        "endormi",
        "malade",
        "fatigue",
        "empoisonne"
      ],
      "autres": [
        "cumul de Folie"
      ]
    },
    "traits": [
      {
        "nom": "Vulnérabilité au feu",
        "texte": "Le feu inflige doubles dégâts au desséché."
      }
    ],
    "attaques": [
      {
        "nom": "Griffes",
        "type": "melee",
        "portee": null,
        "bonus": 3,
        "avantages": 3,
        "degats": "2d6+2",
        "extra20": "la cible est saisie",
        "allonge": 0
      }
    ],
    "attaquesSpeciales": [
      {
        "nom": "Dessécher",
        "texte": "Le desséché fait un jet d’attaque de Force contre la Force d’une créature vivante qu’il a saisie. En cas de succès, le desséché gagne un bonus cumulatif de +1d6 à sa Santé pendant 1 min, et la cible subit 3d6 dégâts et est fatiguée pendant 1 min. Si la cible est déjà fatiguée de cette manière, elle subit 3d6 dégâts supplémentaires. Tant que le desséché bénéficie de ce bonus à sa Santé, il subit un malus de -4 à sa Vitesse et ne peut plus effectuer de tours rapides."
      }
    ],
    "actionsSpeciales": [],
    "magie": null,
    "finDuRound": [],
    "adversaireEpique": false,
    "deuxTetes": false,
    "source": {
      "livre": "ARC",
      "page": 159
    }
  },
  {
    "nom": "Matthias Reems",
    "kind": "CREATURE",
    "camp": "ennemi",
    "difficulte": 50,
    "descripteur": "Humain",
    "effroi": null,
    "gabarit": "1",
    "perception": 11,
    "sens": [],
    "defense": 18,
    "armure": "harnois",
    "bouclier": 0,
    "sante": 42,
    "folie": 4,
    "corruption": 2,
    "attributs": {
      "force": 15,
      "agilite": 12,
      "intellect": 11,
      "volonte": 13
    },
    "vitesse": 8,
    "deplacements": [],
    "immunites": {
      "degats": [],
      "afflictions": []
    },
    "traits": [
      {
        "nom": "Malédiction du sang",
        "texte": "Matthias ne peut pas être effrayé et ne subit que la moitié des dégâts des armes."
      }
    ],
    "attaques": [
      {
        "nom": "Épée",
        "type": "melee",
        "portee": null,
        "bonus": 5,
        "avantages": 2,
        "degats": "3d6 + 2",
        "extra20": null,
        "allonge": 0
      },
      {
        "nom": "Lame de Djed",
        "type": "melee",
        "portee": null,
        "bonus": 5,
        "avantages": 2,
        "degats": "2d6 + 2",
        "extra20": null,
        "allonge": 0
      }
    ],
    "attaquesSpeciales": [
      {
        "nom": "Assaut acharné",
        "texte": "Matthias se déplace de la moitié de sa Vitesse et attaque une fois avec son épée et une fois avec la Lame de Djed pendant ce déplacement."
      }
    ],
    "actionsSpeciales": [],
    "magie": null,
    "finDuRound": [],
    "adversaireEpique": false,
    "deuxTetes": false,
    "source": {
      "livre": "ARC",
      "page": 162
    },
    "notes": "en armure"
  },
  {
    "nom": "Docteur Cotchery",
    "kind": "CREATURE",
    "camp": "ennemi",
    "difficulte": 100,
    "descripteur": "Humain",
    "effroi": null,
    "gabarit": "1",
    "perception": 15,
    "sens": [],
    "defense": 12,
    "armure": null,
    "bouclier": 0,
    "sante": 43,
    "folie": null,
    "corruption": null,
    "attributs": {
      "force": 11,
      "agilite": 12,
      "intellect": 15,
      "volonte": 13
    },
    "vitesse": 10,
    "deplacements": [],
    "immunites": {
      "degats": [],
      "afflictions": []
    },
    "traits": [
      {
        "nom": "Certitude démente",
        "texte": "Lorsque le Docteur Cotchery fait un jet d’attaque ou un test, il peut les faire avec 1 avantage. Sur un échec, il subit 1d6 dégâts."
      }
    ],
    "attaques": [
      {
        "nom": "Long couteau",
        "type": "melee",
        "portee": null,
        "bonus": 2,
        "avantages": 2,
        "degats": "2d6",
        "extra20": null,
        "allonge": 0
      }
    ],
    "attaquesSpeciales": [],
    "actionsSpeciales": [
      {
        "nom": "Récupération de sort",
        "texte": "Le Docteur Cotchery peut utiliser une action pour se soigner de 10 dégâts et regagner une utilisation d’un sort qu’il connaît et qu’il a lancé. Une fois qu’il a utilisé ce talent, il ne peut plus le faire tant qu’il ne s’est pas reposé."
      },
      {
        "nom": "Contresort",
        "texte": "Quand une créature que le Docteur Cotchery peut voir l’attaque avec un sort, il peut utiliser une action déclenchée pour le contrer. La créature qui déclenche cet effet effectue son jet d’attaque avec 1 désavantage, et le Docteur Cotchery effectue le test pour résister avec 1 avantage."
      }
    ],
    "magie": {
      "puissance": 3,
      "sorts": [
        {
          "tradition": "alchimie",
          "nom": "identification de substance",
          "utilisations": 4
        },
        {
          "tradition": "alchimie",
          "nom": "concoction de remède",
          "utilisations": 2
        },
        {
          "tradition": "alchimie",
          "nom": "fléchettes acides",
          "utilisations": 1
        },
        {
          "tradition": "alchimie",
          "nom": "concoction de potions merveilleuses",
          "utilisations": 1
        },
        {
          "tradition": "vie",
          "nom": "Perception de la vie",
          "utilisations": 4
        },
        {
          "tradition": "technomancie",
          "nom": "rafistolage",
          "utilisations": 4
        }
      ]
    },
    "finDuRound": [
      {
        "nom": "Récupération épique",
        "texte": "Docteur Cotchery se débarrasse d’une de ses afflictions."
      },
      {
        "nom": "Adversaire épique",
        "texte": "Lancez 1d3+1 pour déterminer le nombre d’actions du Docteur Cotchery au prochain round. Il peut les utiliser au cours de n’importe quel tour et peut le faire avant que ses ennemis agissent. Chaque fois qu’il utilise une action, il peut se déplacer de sa Vitesse au maximum, avant ou après cette action."
      }
    ],
    "adversaireEpique": true,
    "deuxTetes": false,
    "source": {
      "livre": "ARC",
      "page": 173
    },
    "notes": "Renvoi : *Consulter Compagnon du Seigneur Démon™"
  },
  {
    "nom": "Xerras le Noctivore",
    "kind": "CREATURE",
    "camp": "ennemi",
    "difficulte": 250,
    "descripteur": "Mort-vivant",
    "effroi": "terrifiant",
    "gabarit": "1",
    "perception": 16,
    "sens": [
      "vision des ténèbres"
    ],
    "defense": 20,
    "armure": null,
    "bouclier": 0,
    "sante": 120,
    "folie": null,
    "corruption": null,
    "attributs": {
      "force": 14,
      "agilite": 15,
      "intellect": 14,
      "volonte": 16
    },
    "vitesse": 14,
    "deplacements": [],
    "immunites": {
      "degats": [
        "froid",
        "maladies",
        "poison"
      ],
      "afflictions": [
        "endormi",
        "malade",
        "fatigue",
        "immobilise",
        "empoisonne",
        "ralenti"
      ],
      "autres": [
        "cumul de Folie"
      ]
    },
    "traits": [
      {
        "nom": "Résistance",
        "texte": "Les armes infligent moitié moins de dégâts à Xerras."
      },
      {
        "nom": "Vulnérabilité céleste",
        "texte": "Les sorts Célestes infligent le double des dégâts à Xerras, et ce dernier effectue ses tests pour s’en protéger avec 1 désavantage."
      },
      {
        "nom": "Peur des divinités",
        "texte": "Xerras effectue ses jets d’attaque avec 1 désavantage contre une créature portant ou brandissant un symbole sacré."
      },
      {
        "nom": "Apparence humaine",
        "texte": "Xerras a une apparence humaine jusqu’à ce qu’il subisse des dégâts ou effectue un jet d’attaque. Ses traits se déforment alors pour lui conférer une apparence monstrueuse. Il conserve cette apparence jusqu’à ce qu’il utilise une action pour reprendre sa forme humaine. Tant que Xerras a une apparence humaine, il perd le trait terrifiant."
      }
    ],
    "attaques": [
      {
        "nom": "Griffes",
        "type": "melee",
        "portee": null,
        "bonus": 5,
        "avantages": 3,
        "degats": "2d6",
        "extra20": "la cible est saisie",
        "allonge": 0
      },
      {
        "nom": "Crocs",
        "type": "melee",
        "portee": null,
        "bonus": 5,
        "avantages": 1,
        "degats": "3d6",
        "extra20": null,
        "allonge": 0
      }
    ],
    "attaquesSpeciales": [
      {
        "nom": "Absorption de sang",
        "texte": "Xerras effectue un jet d’attaque de Force contre la Force d’une cible vivante de chair et de sang qu’il a saisie. En cas de succès, la cible subit 3d6 dégâts et est fatiguée jusqu’à ce qu’elle se repose. Xerras soigne la même quantité de dégâts. Si la cible est déjà fatiguée de cette manière, elle doit réussir un test de Volonté ou être charmée jusqu’à ce qu’elle se soit reposée."
      },
      {
        "nom": "Double attaque",
        "texte": "Xerras attaque deux fois avec ses griffes."
      },
      {
        "nom": "Récupération épique",
        "texte": "Xerras se débarrasse d’une affliction l’affectant."
      },
      {
        "nom": "Adversaire épique",
        "texte": "Lancez 1d3+1 pour déterminer le nombre d’actions de Xerras au prochain round. Xerras peut les utiliser au cours de n’importe quel tour et peut le faire avant que ses ennemis agissent. Chaque fois que Xerras utilise une action, il peut se déplacer de sa Vitesse au maximum, avant ou après cette action."
      }
    ],
    "actionsSpeciales": [
      {
        "nom": "Brume fluide",
        "texte": "Quand Xerras subit des dégâts, il peut utiliser une action déclenchée pour se transformer en brume, voler sur une distance égale à sa Vitesse, puis reprendre sa forme normale. Tant qu’il est sous forme de brume, Xerras est immunisé à tous les dégâts, ses déplacements ne déclenchent pas d’attaques gratuites, et il peut traverser des ouvertures assez larges pour permettre le passage de l’air, ainsi que des espaces occupés par d’autres créatures."
      }
    ],
    "magie": {
      "puissance": 4,
      "sorts": [
        {
          "tradition": "mort",
          "nom": "toucher mortel",
          "utilisations": 5
        },
        {
          "tradition": "mort",
          "nom": "blessure",
          "utilisations": 2
        },
        {
          "tradition": "mort",
          "nom": "drain de vie",
          "utilisations": 2
        },
        {
          "tradition": "mort",
          "nom": "souffle empoisonné",
          "utilisations": 1
        },
        {
          "tradition": "mort",
          "nom": "brume mortelle",
          "utilisations": 1
        },
        {
          "tradition": "divination",
          "nom": "vision",
          "utilisations": 1
        },
        {
          "tradition": "necromancie",
          "nom": "emprise spectrale",
          "utilisations": 5
        },
        {
          "tradition": "necromancie",
          "nom": "emprise du tombeau",
          "utilisations": 2
        },
        {
          "tradition": "necromancie",
          "nom": "moisson de l’âme",
          "utilisations": 2
        },
        {
          "tradition": "necromancie",
          "nom": "crâne hurlant",
          "utilisations": 2
        },
        {
          "tradition": "necromancie",
          "nom": "puits de sombre puissance",
          "utilisations": 1
        }
      ]
    },
    "finDuRound": [
      {
        "nom": "Brûlé par le soleil",
        "texte": "Xerras subit 2d6 dégâts s’il se trouve dans une zone éclairée par la lumière du soleil."
      }
    ],
    "adversaireEpique": true,
    "deuxTetes": false,
    "source": {
      "livre": "ARC",
      "page": 175
    },
    "notes": "Renvoi : * voir Compagnon du Seigneur Démon"
  }
]
);
