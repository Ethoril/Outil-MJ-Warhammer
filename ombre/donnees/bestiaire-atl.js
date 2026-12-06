// Fichier généré par `node tools/ombre/extraire-creatures-supplements.mjs ATL` — ne pas modifier à la main.
// Fiches de créatures et PNJ de Atlas du Seigneur Démon (ATL), texte extrait de OSD_04_Atlas_du_Seigneur_Demon_web_v1a.txt
// (41 fiches ; page imprimée = page PDF - 2).
// Textes copiés tels quels (espaces normalisées) ; ce que la fiche ne dit pas reste null ou vide.
export const BESTIAIRE_ATL = Object.freeze(
[
  {
    "nom": "Elfe Noir",
    "kind": "CREATURE",
    "camp": "ennemi",
    "difficulte": 100,
    "descripteur": "Fée",
    "effroi": "effrayant",
    "gabarit": "1",
    "perception": 13,
    "sens": [
      "vision des ténèbres"
    ],
    "defense": 17,
    "armure": "cuir-bouilli",
    "bouclier": 0,
    "sante": 80,
    "folie": null,
    "corruption": null,
    "attributs": {
      "force": 11,
      "agilite": 15,
      "intellect": 12,
      "volonte": 9
    },
    "vitesse": 12,
    "deplacements": [],
    "immunites": {
      "degats": [
        "maladies"
      ],
      "afflictions": [
        "charme",
        "malade"
      ]
    },
    "traits": [
      {
        "nom": "Défense contre les sorts",
        "texte": "Un elfe noir ne subit que la moitié des dégâts des sorts. Lorsqu’une créature attaque un elfe noir avec un sort, elle fait son jet d’attaque avec un désavantage, tandis que l’elfe effectue son test pour y résister avec 1 avantage."
      },
      {
        "nom": "Haine",
        "texte": "Un elfe noir effectue ses jets d’attaque contre les mortels avec 1 avantage."
      },
      {
        "nom": "Vulnérabilité au fer",
        "texte": "Un elfe noir est affaibli quand il est en contact avec du fer."
      }
    ],
    "attaques": [
      {
        "nom": "Arc",
        "type": "distance",
        "portee": "longue",
        "bonus": 5,
        "avantages": 1,
        "degats": "3d6",
        "extra20": null,
        "allonge": 0
      },
      {
        "nom": "Cimeterre en os",
        "type": "melee",
        "portee": null,
        "bonus": 5,
        "avantages": 1,
        "degats": "3d6 + 1",
        "extra20": null,
        "allonge": 0
      },
      {
        "nom": "Long couteau en os",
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
        "nom": "Danse mortelle",
        "texte": "L’elfe noir se déplace de sa Vitesse au maximum et, pendant son déplacement, peut effectuer une attaque avec son cimeterre en os et une avec son long couteau en os. Ce déplacement ne déclenche pas d’attaques gratuites."
      },
      {
        "nom": "Tir rapide",
        "texte": "Lorsque l’elfe noir attaque à l’arc, il peut utiliser une action déclenchée pour faire une autre attaque à l’arc."
      }
    ],
    "actionsSpeciales": [
      {
        "nom": "Pas des ombres",
        "texte": "Quand un elfe noir est dans une zone obscurcie par des ombres ou des ténèbres, il peut utiliser une action déclenchée à son tour pour se téléporter dans une autre zone obscurcie par des ombres ou des ténèbres à portée moyenne. L’elfe noir perçoit toutes les zones de ce genre situées à portée."
      }
    ],
    "magie": null,
    "finDuRound": [],
    "adversaireEpique": false,
    "deuxTetes": false,
    "source": {
      "livre": "ATL",
      "page": 19
    },
    "notes": "Folie : 1d6 + 1 ; Corruption : 1d6 + 3"
  },
  {
    "nom": "Mandragore",
    "kind": "CREATURE",
    "camp": "ennemi",
    "difficulte": 1,
    "descripteur": "Fée",
    "effroi": "effrayant",
    "gabarit": "1/4",
    "perception": 12,
    "sens": [
      "vision des ombres"
    ],
    "defense": 12,
    "armure": null,
    "bouclier": 0,
    "sante": 8,
    "folie": null,
    "corruption": null,
    "attributs": {
      "force": 8,
      "agilite": 12,
      "intellect": 10,
      "volonte": 9
    },
    "vitesse": 8,
    "deplacements": [],
    "immunites": {
      "degats": [
        "maladies"
      ],
      "afflictions": [
        "charme",
        "malade"
      ]
    },
    "traits": [
      {
        "nom": "Camouflage naturel",
        "texte": "Une mandragore fait ses jets pour se cacher dans un environnement boisé naturel avec 1 avantage."
      },
      {
        "nom": "Vulnérabilité au fer",
        "texte": "Une mandragore est affaiblie quand elle est en contact avec du fer."
      }
    ],
    "attaques": [
      {
        "nom": "Morsure",
        "type": "melee",
        "portee": null,
        "bonus": 2,
        "avantages": 1,
        "degats": "1d6 plus Venin",
        "extra20": null,
        "allonge": 0,
        "talents": [
          {
            "nom": "Venin",
            "texte": "Si la cible est une créature, elle doit réussir un test de"
          },
          {
            "nom": "Force, sinon elle est empoisonnée pendant 1 min",
            "texte": "Si elle est déjà empoisonnée, elle tombe à terre et reste inconsciente pendant 1d3 heures."
          }
        ]
      }
    ],
    "attaquesSpeciales": [
      {
        "nom": "Attirance",
        "texte": "La mandragore effectue un jet d’attaque d’Intellect contre la Volonté d’une créature située dans son champ de vision à portée moyenne. Sur un succès, la cible se déplace de sa Vitesse dans une direction au choix de la mandragore."
      }
    ],
    "actionsSpeciales": [],
    "magie": null,
    "finDuRound": [],
    "adversaireEpique": false,
    "deuxTetes": false,
    "source": {
      "livre": "ATL",
      "page": 20
    },
    "notes": "Folie : 1d3 ; Corruption : 1d3"
  },
  {
    "nom": "Vieille de la Forêt",
    "kind": "CREATURE",
    "camp": "ennemi",
    "difficulte": 50,
    "descripteur": "Fée",
    "effroi": "terrifiant",
    "gabarit": "1",
    "perception": 14,
    "sens": [
      "vision des ombres"
    ],
    "defense": 18,
    "armure": null,
    "bouclier": 0,
    "sante": 30,
    "folie": null,
    "corruption": null,
    "attributs": {
      "force": 9,
      "agilite": 13,
      "intellect": 11,
      "volonte": 16
    },
    "vitesse": 10,
    "deplacements": [
      "D’arbre en arbre"
    ],
    "immunites": {
      "degats": [
        "maladies"
      ],
      "afflictions": [
        "charme",
        "malade"
      ]
    },
    "traits": [
      {
        "nom": "D’arbre en arbre",
        "texte": "Lorsque la vieille de la forêt se déplace, elle peut entrer dans un espace occupé par un arbre et ressortir instantanément de cet espace ou d’un autre également occupé par un arbre et situé à portée moyenne de celui dans lequel elle est entrée."
      },
      {
        "nom": "Défense contre les sorts",
        "texte": "Une vieille de la forêt ne subit que la moitié des dégâts des sorts. Lorsqu’une créature l’attaque avec un sort, cette créature fait son jet d’attaque avec un désavantage, tandis que la vieille effectue son test pour y résister avec 1 avantage."
      },
      {
        "nom": "Liée à un arbre",
        "texte": "Une vieille de la forêt est liée à un arbre précis. Elle est affaiblie si elle s’en éloigne d’une distance supérieure à une portée longue."
      },
      {
        "nom": "Visage hideux",
        "texte": "Une créature fait son test pour résister au trait terrifiant de la vieille de la forêt avec un désavantage. Si elle obtient un échec, elle reçoit 1d3 points de Folie de plus et reste effrayée jusqu’à ce que la vieille soit neutralisée ou que la créature termine un repos."
      },
      {
        "nom": "Vulnérabilité au fer",
        "texte": "Une vieille de la forêt est affaiblie quand elle est en contact avec du fer."
      }
    ],
    "attaques": [
      {
        "nom": "Contact enracinant",
        "type": "melee",
        "portee": null,
        "bonus": 3,
        "avantages": 1,
        "degats": "2d6 et la cible est immobilisée pendant 1 round",
        "extra20": null,
        "allonge": 0
      },
      {
        "nom": "Dents",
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
        "nom": "Racines agrippantes",
        "texte": "Une vieille de la forêt peut utiliser une action ou une action déclenchée à son tour pour faire jaillir une racine qui attrape une créature de son choix. Cette dernière doit être située dans son champ de vision et à portée moyenne. Elle doit réussir un test d’Agilité avec un désavantage ou être immobilisée pendant 1 min. À la fin de chaque round, la racine resserre son étreinte et inflige 1d6 dégâts à la créature. Cette dernière peut utiliser une action pour faire un test de Force avec 1 désavantage. Sur un succès, elle n’est plus immobilisée."
      }
    ],
    "actionsSpeciales": [
      {
        "nom": "Drain de sang",
        "texte": "La vieille de la forêt plante ses crocs dans une victime inconsciente, vulnérable ou stupéfaite à sa portée. La victime subit 3d6 dégâts tandis que la vieille se soigne d’un montant de dégâts équivalant. Pendant 1 round, elle redevient séduisante et perd les traits terrifiant et visage hideux."
      }
    ],
    "magie": null,
    "finDuRound": [],
    "adversaireEpique": false,
    "deuxTetes": false,
    "source": {
      "livre": "ATL",
      "page": 20
    },
    "notes": "Folie : 1d6 + 6 ; Corruption : 1d6 + 1"
  },
  {
    "nom": "Bulgue",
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
    "defense": 16,
    "armure": null,
    "bouclier": 0,
    "sante": 20,
    "folie": null,
    "corruption": null,
    "attributs": {
      "force": null,
      "agilite": 13,
      "intellect": 11,
      "volonte": 13
    },
    "vitesse": 10,
    "deplacements": [],
    "immunites": {
      "degats": [
        "maladies",
        "feu",
        "froid",
        "poison"
      ],
      "afflictions": [
        "assourdi",
        "aveugle",
        "empoisonne",
        "endormi",
        "fatigue",
        "immobilise",
        "malade",
        "ralenti"
      ]
    },
    "traits": [
      {
        "nom": "Intangible",
        "texte": "Les dégâts des armes sont réduits de moitié contre les bulgues. De plus, ils peuvent traverser des objets solides et d’autres créatures et ignorent les effets des terrains difficiles."
      },
      {
        "nom": "Invisibilité naturelle",
        "texte": "Un bulgue est invisible pour toutes les créatures autres que les esprits, les animaux et les enfants. Tant qu’il est invisible, il est dépourvu du trait terrifiant et ne peut utiliser ses options d’attaque."
      }
    ],
    "attaques": [
      {
        "nom": "Morsure",
        "type": "melee",
        "portee": null,
        "bonus": 3,
        "avantages": 2,
        "degats": "3d6 plus Mangeur de métal",
        "extra20": null,
        "allonge": 0,
        "talents": [
          {
            "nom": "Mangeur de métal",
            "texte": "Si la cible porte une armure métallique, le bulgue en arrache une bouchée, réduisant la Défense qu’elle offre de 2. Si cela réduit la Défense qu’elle apporte à 10, elle est détruite."
          }
        ]
      }
    ],
    "attaquesSpeciales": [
      {
        "nom": "Festin onirique",
        "texte": "Si le bulgue est invisible, il peut utiliser une action pour dévorer les rêves, les cauchemars et les aspirations de toutes les créatures vivantes à portée courte. Chacune d’elle doit effectuer un test de Volonté avec 1 désavantage. En cas d’échec, la créature subit 1 point de Folie. Cependant, elle est fatiguée au lieu d’être effrayée. Une fois qu’un bulgue a utilisé Festin onirique, il ne peut plus le faire tant qu’il n’a pas terminé un repos."
      },
      {
        "nom": "Mordre l’arme",
        "texte": "Si le bulgue n’est pas invisible lorsqu’une créature l’attaque avec une arme en métal, il peut utiliser une action déclenchée pour la mordre. Cela donne à son assaillant 2 avantages au jet d’attaque. Si cette attaque est un succès, le bulgue reçoit les dégâts normaux, mais détruit l’arme au passage, sauf si elle est sous l’effet d’un sort ou d’une relique."
      }
    ],
    "actionsSpeciales": [
      {
        "nom": "Manifestation",
        "texte": "Le bulgue utilise une action ou une action déclenchée à son tour pour devenir visible. Il reste visible jusqu’à ce qu’il utilise une action ou une action déclenchée à n’importe quel moment pour redevenir invisible."
      }
    ],
    "magie": null,
    "finDuRound": [],
    "adversaireEpique": false,
    "deuxTetes": false,
    "source": {
      "livre": "ATL",
      "page": 21
    },
    "notes": "Corruption : 1d3 - 1"
  },
  {
    "nom": "Dokke",
    "kind": "CREATURE",
    "camp": "ennemi",
    "difficulte": 50,
    "descripteur": "Esprit",
    "effroi": "effrayant",
    "gabarit": "1",
    "perception": 12,
    "sens": [
      "vision des ténèbres"
    ],
    "defense": 11,
    "armure": null,
    "bouclier": 0,
    "sante": 50,
    "folie": null,
    "corruption": null,
    "attributs": {
      "force": null,
      "agilite": 11,
      "intellect": 10,
      "volonte": 12
    },
    "vitesse": 10,
    "deplacements": [],
    "immunites": {
      "degats": [
        "maladies",
        "feu",
        "froid",
        "poison"
      ],
      "afflictions": [
        "assourdi",
        "aveugle",
        "empoisonne",
        "endormi",
        "fatigue",
        "immobilise",
        "malade",
        "ralenti"
      ]
    },
    "traits": [
      {
        "nom": "Intangible",
        "texte": "Les dégâts des armes sont réduits de moitié contre les dokkes. De plus, ils peuvent traverser des objets solides et d’autres créatures et ignorent les effets des terrains difficiles."
      },
      {
        "nom": "Invisibilité naturelle",
        "texte": "Un dokke est invisible pour toutes les créatures autres que les esprits, les animaux et les enfants. Tant qu’il est invisible, il est dépourvu du trait terrifiant et ne peut utiliser ses options d’attaque."
      }
    ],
    "attaques": [
      {
        "nom": "Massue",
        "type": "melee",
        "portee": null,
        "bonus": 1,
        "avantages": 2,
        "degats": "2d6 plus Égarement",
        "extra20": null,
        "allonge": 0,
        "talents": [
          {
            "nom": "Égarement",
            "texte": "Si la cible est une créature, elle doit réussir un test de Volonté, sinon elle gagne 1 point de Folie. Une créature qui cumule de la Folie ainsi ne devient pas effrayée, elle est à la place contrainte pendant un nombre de rounds égal à son total de Folie."
          }
        ]
      }
    ],
    "attaquesSpeciales": [],
    "actionsSpeciales": [
      {
        "nom": "Manifestation",
        "texte": "Le dokke utilise une action ou une action déclenchée à son tour pour devenir visible. Il reste visible jusqu’à ce qu’il utilise une action ou une action déclenchée à n’importe quel moment pour redevenir invisible."
      }
    ],
    "magie": {
      "puissance": 1,
      "sorts": [
        {
          "tradition": "malediction",
          "nom": "maléfice",
          "utilisations": 2
        },
        {
          "tradition": "malediction",
          "nom": "effroi",
          "utilisations": 1
        },
        {
          "tradition": "malediction",
          "nom": "douleur",
          "utilisations": 1
        },
        {
          "tradition": "illusion",
          "nom": "clameur",
          "utilisations": 2
        },
        {
          "tradition": "illusion",
          "nom": "chimère",
          "utilisations": 1
        },
        {
          "tradition": "illusion",
          "nom": "vertige",
          "utilisations": 1
        }
      ]
    },
    "finDuRound": [],
    "adversaireEpique": false,
    "deuxTetes": false,
    "source": {
      "livre": "ATL",
      "page": 22
    },
    "notes": "Folie : 1d3 ; Corruption : 1d3 - 1"
  },
  {
    "nom": "Le Phantasme d’esteban",
    "kind": "CREATURE",
    "camp": "ennemi",
    "difficulte": 25,
    "descripteur": "Terrifiant",
    "effroi": null,
    "gabarit": "1",
    "perception": 10,
    "sens": [
      "vision des ténèbres"
    ],
    "defense": 13,
    "armure": null,
    "bouclier": 0,
    "sante": 40,
    "folie": null,
    "corruption": null,
    "attributs": {
      "force": null,
      "agilite": 13,
      "intellect": 8,
      "volonte": 11
    },
    "vitesse": 10,
    "deplacements": [],
    "immunites": {
      "degats": [
        "maladies",
        "feu",
        "froid",
        "poison"
      ],
      "afflictions": [
        "assourdi",
        "aveugle",
        "empoisonne",
        "endormi",
        "fatigue",
        "immobilise",
        "malade",
        "ralenti"
      ]
    },
    "traits": [
      {
        "nom": "Intangible",
        "texte": "Les dégâts des armes sont réduits de moitié contre le phantasme d’Esteban. De plus, il peut traverser des objets solides et d’autres créatures et ignore les effets des terrains difficiles."
      },
      {
        "nom": "Rage avinée",
        "texte": "Lorsque le phantasme d’Esteban est visible, il est affaibli. Lorsqu’il effectue son tour, il se déplace de 1d3 m dans une direction aléatoire. Ce déplacement ne déclenche pas d’attaques gratuites."
      },
      {
        "nom": "Invisibilité naturelle",
        "texte": "Le phantasme d’Esteban est invisible pour toutes les créatures autres que les esprits, les animaux et les enfants. Tant qu’il est invisible, il est dépourvu du trait terrifiant et ne peut utiliser ses options d’attaque."
      }
    ],
    "attaques": [
      {
        "nom": "Griffes",
        "type": "melee",
        "portee": null,
        "bonus": 3,
        "avantages": 2,
        "degats": "3d6",
        "extra20": null,
        "allonge": 0
      }
    ],
    "attaquesSpeciales": [],
    "actionsSpeciales": [],
    "magie": null,
    "finDuRound": [
      {
        "nom": "Puanteur atroce",
        "texte": "Chaque créature vivante qui respire à portée courte du phantasme doit effectuer un test de Force avec 1 désavantage. Sur un échec, la créature est affaiblie pendant 1 round. Si le total du jet est de 0 ou moins, elle est également vulnérable et immobilisée aussi longtemps qu’elle est affaiblie. Sur un succès, elle est immunisée contre la Puanteur atroce de ce phantasme."
      }
    ],
    "adversaireEpique": false,
    "deuxTetes": false,
    "source": {
      "livre": "ATL",
      "page": 23
    },
    "notes": "Corruption : 1d6"
  },
  {
    "nom": "Roi Corvée",
    "kind": "CREATURE",
    "camp": "ennemi",
    "difficulte": 250,
    "descripteur": "Orc",
    "effroi": null,
    "gabarit": "1",
    "perception": 11,
    "sens": [
      "vision des ombres"
    ],
    "defense": 18,
    "armure": null,
    "bouclier": 0,
    "sante": 68,
    "folie": 3,
    "corruption": 2,
    "attributs": {
      "force": 16,
      "agilite": 12,
      "intellect": 11,
      "volonte": 12
    },
    "vitesse": 12,
    "deplacements": [],
    "immunites": {
      "degats": [],
      "afflictions": []
    },
    "traits": [
      {
        "nom": "Commandement des opérations",
        "texte": "Quand Corvée obtient un succès à un jet d’attaque, il peut choisir une créature jusqu’à portée courte. Avant la fin du round, la cible effectue son prochain jet d’attaque avec 1 avantage."
      },
      {
        "nom": "Détermination du combattant",
        "texte": "Corvée effectue ses tests pour résister aux attaques avec 1 avantage."
      },
      {
        "nom": "Accès de fureur",
        "texte": "Quand Corvée subit des dégâts, il effectue son prochain jet d’attaque avant la fin du prochain round avec 1 avantage."
      },
      {
        "nom": "Maîtrise des armes",
        "texte": "Quand Corvée effectue un jet d’attaque avec une arme et qu’il obtient un 9 ou moins sur le d20, il relance le dé et utilise le second résultat à la place."
      },
      {
        "nom": "Maîtrise du combat",
        "texte": "Quand Corvée utilise une action pour attaquer avec une arme, il peut choisir entre infliger 2d6 dégâts supplémentaires, infliger 1d6 dégâts supplémentaires et effectuer une autre attaque contre une cible différente ou effectuer des attaques supplémentaires contre deux cibles différentes."
      }
    ],
    "attaques": [
      {
        "nom": "Épée à deux mains",
        "type": "melee",
        "portee": null,
        "bonus": 6,
        "avantages": 1,
        "degats": "5d6",
        "extra20": "1d6",
        "allonge": 0
      }
    ],
    "attaquesSpeciales": [
      {
        "nom": "Ordre d’attaque",
        "texte": "Corvée choisit une créature à portée courte. Si la cible peut l’entendre et le comprendre, elle peut utiliser une action déclenchée pour attaquer. La cible effectue son jet d’attaque avec 1 avantage et son attaque inflige 1d6 dégâts supplémentaires."
      }
    ],
    "actionsSpeciales": [
      {
        "nom": "Reprendre votre souffle",
        "texte": "Corvée peut utiliser une action ou une action déclenchée à son tour pour soigner 22 dégâts. Une fois qu’il a utilisé ce talent, il ne peut plus le faire tant qu’il ne s’est pas reposé. Commandement des troupes. Corvée peut utiliser une action ou une action déclenchée à son tour pour choisir une créature jusqu’à portée courte. Si la cible peut entendre et comprendre ce qu’il dit, elle peut se déplacer à la moitié de sa Vitesse."
      }
    ],
    "magie": null,
    "finDuRound": [],
    "adversaireEpique": false,
    "deuxTetes": false,
    "source": {
      "livre": "ATL",
      "page": 52
    },
    "notes": "Défense : cotte de mailles"
  },
  {
    "nom": "Apparition",
    "kind": "CREATURE",
    "camp": "ennemi",
    "difficulte": 1,
    "descripteur": "Esprit",
    "effroi": "terrifiant",
    "gabarit": "1",
    "perception": null,
    "sens": [],
    "defense": 10,
    "armure": null,
    "bouclier": 0,
    "sante": null,
    "folie": null,
    "corruption": null,
    "attributs": {
      "force": null,
      "agilite": null,
      "intellect": null,
      "volonte": null
    },
    "vitesse": 10,
    "deplacements": [],
    "immunites": {
      "degats": [
        "tous les dégâts"
      ],
      "afflictions": [],
      "autres": [
        "cumul de Folie",
        "toutes les afflictions"
      ]
    },
    "traits": [
      {
        "nom": "Insubstantiel",
        "texte": "Une apparition peut traverser des créatures et des objets solides. Elle ignore les effets des terrains difficiles."
      },
      {
        "nom": "Répétition du passé",
        "texte": "Une apparition répète les mêmes tâches qu’elle accomplissait de son vivant. Elle ne peut pas détecter la présence des créatures autres que des apparitions ou remarquer des changements dans son environnement."
      }
    ],
    "attaques": [],
    "attaquesSpeciales": [],
    "actionsSpeciales": [],
    "magie": null,
    "finDuRound": [
      {
        "nom": "Lien nocturne",
        "texte": "Si l’apparition se trouve dans une zone éclairée par la lumière du soleil, elle cesse d’exister jusqu’à ce que cette zone ne soit plus éclairée par cette clarté."
      }
    ],
    "adversaireEpique": false,
    "deuxTetes": false,
    "source": {
      "livre": "ATL",
      "page": 58
    },
    "notes": "Gabarit : 1 ou 1/2"
  },
  {
    "nom": "Phantasme",
    "kind": "CREATURE",
    "camp": "ennemi",
    "difficulte": 500,
    "descripteur": "Esprit",
    "effroi": "terrifiant",
    "gabarit": "1",
    "perception": 15,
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
      "force": null,
      "agilite": 16,
      "intellect": 13,
      "volonte": 13
    },
    "vitesse": 8,
    "deplacements": [
      "volant"
    ],
    "immunites": {
      "degats": [
        "maladies",
        "feu",
        "froid",
        "poison"
      ],
      "afflictions": [
        "assourdi",
        "aveugle",
        "empoisonne",
        "endormi",
        "fatigue",
        "immobilise",
        "malade",
        "ralenti"
      ],
      "autres": [
        "cumul de Folie"
      ]
    },
    "traits": [
      {
        "nom": "Intangible",
        "texte": "Les dégâts des armes sont réduits de moitié contre les phantasmes. De plus, ils peuvent traverser des objets solides et d’autres créatures et ignorent les effets des terrains difficiles."
      },
      {
        "nom": "Invisibilité naturelle",
        "texte": "Un phantasme est invisible pour toutes les créatures sauf les animaux, les enfants et les autres esprits. Un phantasme ne peut pas utiliser ses options d’attaque tant qu’il est invisible."
      },
      {
        "nom": "Terrible apparence",
        "texte": "Quand une créature rate un test pour résister au trait terrifiant du phantasme, elle gagne 1d6 points de Folie supplémentaires. Tant qu’elle est effrayée à cause de ce cumul de Folie, la créature est également affaiblie et ralentie. Une créature devenant folle à cause de ce cumul de Folie meurt de peur et subit des dégâts égaux à sa Santé."
      }
    ],
    "attaques": [
      {
        "nom": "Toucher l’âme",
        "type": "melee",
        "portee": null,
        "bonus": 6,
        "avantages": 1,
        "degats": "6d6 plus Possession",
        "extra20": null,
        "allonge": 0,
        "notes": "contre l’Agilité de la cible",
        "talents": [
          {
            "nom": "Possession",
            "texte": "Le phantasme peut tenter de posséder la cible au cours de la même attaque. Il effectue un jet d’attaque de Volonté contre la Volonté de la cible. En cas de succès, le phantasme envahit le corps de sa cible et y reste jusqu’à ce qu’il soit chassé de l’espace de la victime ou chassé de la cible (voir ci-dessous) ou à cause d’un effet qui met un terme à la possession. Une cible possédée devient contrainte par le phantasme et ce dernier a accès à ses souvenirs, ses connaissances et ses sorts. À chaque fois que la créature possédée subit des dégâts, elle peut effectuer un test de Volonté avec 1 désavantage. En cas de succès, elle chasse le phantasme de son corps dans un espace au choix de ce dernier dans un rayon de 1 m. Si le phantasme obtient un échec à son jet d’attaque ou s’il est chassé du corps de la cible, il ne peut plus utiliser à nouveau Possession sur la même cible jusqu’à ce qu’il se soit reposé."
          }
        ]
      },
      {
        "nom": "Assaut télékinétique",
        "type": "distance",
        "portee": "courte",
        "bonus": 3,
        "avantages": 1,
        "degats": "4d6",
        "extra20": null,
        "allonge": 0
      }
    ],
    "attaquesSpeciales": [],
    "actionsSpeciales": [
      {
        "nom": "Manifestation",
        "texte": "Le phantasme utilise une action ou une action déclenchée à son tour pour devenir visible. Il reste visible jusqu’à ce qu’il utilise une action ou une action déclenchée à n’importe quel moment pour redevenir invisible."
      }
    ],
    "magie": {
      "puissance": 5,
      "sorts": [
        {
          "tradition": "telekinesie",
          "nom": "contrôle de la matière",
          "utilisations": 6
        },
        {
          "tradition": "telekinesie",
          "nom": "broyage",
          "utilisations": 3
        },
        {
          "tradition": "telekinesie",
          "nom": "arme dansante",
          "utilisations": 3
        },
        {
          "tradition": "telekinesie",
          "nom": "immobilisation",
          "utilisations": 2
        },
        {
          "tradition": "telekinesie",
          "nom": "vague de force",
          "utilisations": 2
        },
        {
          "tradition": "telekinesie",
          "nom": "déflagration télékinétique",
          "utilisations": 1
        }
      ]
    },
    "finDuRound": [
      {
        "nom": "Récupération épique",
        "texte": "Le phantasme se débarrasse d’une de ses afflictions."
      },
      {
        "nom": "Adversaire épique",
        "texte": "Lancez 1d3 + 1 pour déterminer le nombre d’actions du phantasme au prochain round. Le phantasme peut utiliser ces actions au cours de n’importe quel tour et peut le faire avant que ses ennemis aient agi. À chaque fois que le phantasme utilise une action, il peut se déplacer de sa vitesse avant ou après cette action."
      },
      {
        "nom": "Fuis la lumière",
        "texte": "Si un phantasme se trouve dans une zone éclairée par la lumière du jour, il devient invisible s’il ne l’est pas déjà."
      }
    ],
    "adversaireEpique": true,
    "deuxTetes": false,
    "source": {
      "livre": "ATL",
      "page": 59
    },
    "notes": "Corruption : 1d6 + 3"
  },
  {
    "nom": "Caliban",
    "kind": "CREATURE",
    "camp": "ennemi",
    "difficulte": 5,
    "descripteur": "Humain",
    "effroi": "effrayant",
    "gabarit": "1",
    "perception": 10,
    "sens": [
      "vision des ombres"
    ],
    "defense": 10,
    "armure": null,
    "bouclier": 0,
    "sante": 12,
    "folie": null,
    "corruption": null,
    "attributs": {
      "force": 12,
      "agilite": 10,
      "intellect": 10,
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
        "nom": "Vie de souffrance",
        "texte": "Un caliban subit la moitié des dégâts tant qu’il n’est pas blessé. Il subit le double des dégâts quand il est blessé."
      }
    ],
    "attaques": [
      {
        "nom": "Massue",
        "type": "melee",
        "portee": null,
        "bonus": 2,
        "avantages": 0,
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
      "livre": "ATL",
      "page": 59
    },
    "notes": "Folie : 1d6 ; Corruption : 1d3"
  },
  {
    "nom": "Troupe de Calibans",
    "kind": "CREATURE",
    "camp": "ennemi",
    "difficulte": 25,
    "descripteur": "Humain",
    "effroi": "effrayant",
    "gabarit": "3",
    "perception": 10,
    "sens": [
      "vision des ombres"
    ],
    "defense": 10,
    "armure": null,
    "bouclier": 0,
    "sante": 48,
    "folie": null,
    "corruption": null,
    "attributs": {
      "force": 12,
      "agilite": 10,
      "intellect": 10,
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
        "nom": "Vie de souffrance",
        "texte": "Une troupe de calibans subit la moitié des dégâts tant qu’elle n’est pas blessée. Elle subit le double des dégâts quand elle est blessée."
      },
      {
        "nom": "Troupe",
        "texte": "Une troupe subit la moitié des dégâts infligés par des attaques visant des cibles individuelles et le double des dégâts contre des attaques affectant une zone. La troupe agit comme une seule créature, mais compte comme dix créatures pour choisir des cibles. Une troupe effectue ses tests de Force, d’Intellect et de Volonté avec 1 avantage. Les créatures peuvent traverser l’espace occupé par une troupe, mais elles le considèrent comme un terrain difficile. La troupe peut franchir des ouvertures suffisamment larges pour permettre à l’une des créatures qui la constituent de passer et peut traverser des espaces occupés par d’autres créatures."
      },
      {
        "nom": "Dispersion",
        "texte": "Lorsque la foule est neutralisée, elle se disperse et 1d6 calibans apparaissent dans les espaces libres qu’elle occupait auparavant. Les calibans ainsi générés peuvent alors agir au prochain tour disponible."
      }
    ],
    "attaques": [
      {
        "nom": "Armes improvisées",
        "type": "melee",
        "portee": null,
        "bonus": 2,
        "avantages": 2,
        "degats": "3d6 ou 1d6 si la troupe est blessée",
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
        "texte": "Si la troupe n’est pas blessée, chaque créature qui n’est pas une nuée ou une troupe qui se trouve dans l’espace de la troupe ou à 1 m d’elle doit réussir un jet d’Agilité ou subir 2d6 dégâts."
      }
    ],
    "adversaireEpique": false,
    "deuxTetes": false,
    "source": {
      "livre": "ATL",
      "page": 59
    },
    "notes": "Folie : 1d6 ; Corruption : 1d3"
  },
  {
    "nom": "Esclave",
    "kind": "CREATURE",
    "camp": "ennemi",
    "difficulte": 1,
    "descripteur": "Humain",
    "effroi": null,
    "gabarit": "1",
    "perception": 10,
    "sens": [],
    "defense": 9,
    "armure": null,
    "bouclier": 0,
    "sante": 10,
    "folie": null,
    "corruption": 0,
    "attributs": {
      "force": 10,
      "agilite": 9,
      "intellect": 10,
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
        "nom": "Brisé",
        "texte": "Un esclave effectue avec 1 désavantage ses tests pour résister à l’affliction effrayé ou pour s’en débarrasser."
      }
    ],
    "attaques": [
      {
        "nom": "Mains nues",
        "type": "melee",
        "portee": null,
        "bonus": 0,
        "avantages": 0,
        "degats": "1",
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
      "livre": "ATL",
      "page": 60
    },
    "notes": "Folie : 1d6"
  },
  {
    "nom": "Mage de la Tour",
    "kind": "CREATURE",
    "camp": "ennemi",
    "difficulte": 250,
    "descripteur": "Humain",
    "effroi": null,
    "gabarit": "1",
    "perception": 15,
    "sens": [],
    "defense": 13,
    "armure": null,
    "bouclier": 0,
    "sante": 34,
    "folie": null,
    "corruption": null,
    "attributs": {
      "force": 10,
      "agilite": 12,
      "intellect": 15,
      "volonte": 14
    },
    "vitesse": 10,
    "deplacements": [],
    "immunites": {
      "degats": [],
      "afflictions": []
    },
    "traits": [
      {
        "nom": "Grimoire",
        "texte": "Le mage de la tour effectue ses tests pour se souvenir d’une information au sujet de la magie avec 1 avantage."
      },
      {
        "nom": "Incantation du grimoire",
        "texte": "S’il tient un grimoire, le mage peut lancer un des sorts suivants en dépensant une utilisation d’un sort qu’il a appris et qui est d’un rang supérieur ou égal : sanctuaire (Protection rang 1), vigueur (Protection rang 2), raccourci (Téléportation rang 2)"
      },
      {
        "nom": "Maîtrise des sorts",
        "texte": "Le mage de la tour a 6 points de sort. Quand il lance un sort, il peut dépenser un nombre de points de sort égal à son rang (minimum 1 point) pour le lancer sans dépenser une de ses utilisations ou pour lancer un sort dont il a dépensé toutes les utilisations. Le mage récupère tous les points de sort dépensés après s’être reposé."
      },
      {
        "nom": "Bâton de puissance",
        "texte": "Le bâton magique du mage lui octroie 1 avantage aux jets d’attaque qu’il effectue en lançant un sort d’attaque et impose 1 désavantage aux tests effectués pour y résister."
      }
    ],
    "attaques": [
      {
        "nom": "Bâton",
        "type": "melee",
        "portee": null,
        "bonus": 2,
        "avantages": 1,
        "degats": "2d6",
        "extra20": null,
        "allonge": 0
      }
    ],
    "attaquesSpeciales": [],
    "actionsSpeciales": [
      {
        "nom": "Récupération de sort",
        "texte": "Le mage de la tour peut utiliser une action pour soigner 8 dégâts ou regagner deux utilisations de sorts qu’il a lancés. Une fois qu’il a utilisé ce talent, il ne peut plus le faire tant qu’il ne s’est pas reposé."
      },
      {
        "nom": "Contresort",
        "texte": "Quand une créature que le mage de la tour peut voir l’attaque avec un sort, il peut utiliser une action déclenchée pour le contrer. La créature qui déclenche cet effet effectue son jet d’attaque avec 1 désavantage et le mage de la tour effectue le test pour résister avec 1 avantage."
      }
    ],
    "magie": {
      "puissance": 6,
      "sorts": [
        {
          "tradition": "arcanique",
          "nom": "armure arcanique",
          "utilisations": 8
        },
        {
          "tradition": "arcanique",
          "nom": "fléchette magique",
          "utilisations": 8
        },
        {
          "tradition": "arcanique",
          "nom": "bouclier arcanique",
          "utilisations": 4
        },
        {
          "tradition": "arcanique",
          "nom": "magie amplifiée",
          "utilisations": 2
        },
        {
          "tradition": "arcanique",
          "nom": "éclair arcanique",
          "utilisations": 2
        },
        {
          "tradition": "arcanique",
          "nom": "châtiment arcanique",
          "utilisations": 5
        },
        {
          "tradition": "invocation",
          "nom": "invocation d’objets utiles",
          "utilisations": 8
        },
        {
          "tradition": "invocation",
          "nom": "invocation directe",
          "utilisations": 8
        },
        {
          "tradition": "invocation",
          "nom": "invocation de petit monstre",
          "utilisations": 4
        },
        {
          "tradition": "illusion",
          "nom": "clameur",
          "utilisations": 8
        },
        {
          "tradition": "illusion",
          "nom": "déguisement",
          "utilisations": 8
        },
        {
          "tradition": "illusion",
          "nom": "bonneteau",
          "utilisations": 4
        },
        {
          "tradition": "illusion",
          "nom": "fantasme",
          "utilisations": 2
        },
        {
          "tradition": "magicien",
          "nom": "perception de la magie",
          "utilisations": 8
        },
        {
          "tradition": "teleportation",
          "nom": "renvoi",
          "utilisations": 8
        },
        {
          "tradition": "teleportation",
          "nom": "récupération",
          "utilisations": 8
        },
        {
          "tradition": "teleportation",
          "nom": "foulée illimitée",
          "utilisations": 2
        },
        {
          "tradition": "teleportation",
          "nom": "portails",
          "utilisations": 2
        },
        {
          "tradition": "teleportation",
          "nom": "voyage",
          "utilisations": 1
        }
      ]
    },
    "finDuRound": [],
    "adversaireEpique": false,
    "deuxTetes": false,
    "source": {
      "livre": "ATL",
      "page": 60
    },
    "notes": "Défense : bâton de magie ; Folie : 1d6 - 1 ; Corruption : 1d3 - 1"
  },
  {
    "nom": "Manteau Gris",
    "kind": "CREATURE",
    "camp": "ennemi",
    "difficulte": 25,
    "descripteur": "Humain",
    "effroi": null,
    "gabarit": "1",
    "perception": 12,
    "sens": [],
    "defense": 17,
    "armure": "mailles",
    "bouclier": 2,
    "sante": 23,
    "folie": 0,
    "corruption": 0,
    "attributs": {
      "force": 13,
      "agilite": 10,
      "intellect": 11,
      "volonte": 11
    },
    "vitesse": 10,
    "deplacements": [],
    "immunites": {
      "degats": [],
      "afflictions": []
    },
    "traits": [],
    "attaques": [
      {
        "nom": "Épée",
        "type": "melee",
        "portee": null,
        "bonus": 3,
        "avantages": 1,
        "degats": "2d6 + 2",
        "extra20": null,
        "allonge": 0
      },
      {
        "nom": "Arbalète",
        "type": "distance",
        "portee": "longue",
        "bonus": 0,
        "avantages": 1,
        "degats": "3d6",
        "extra20": null,
        "allonge": 0
      }
    ],
    "attaquesSpeciales": [],
    "actionsSpeciales": [
      {
        "nom": "Ultime effort",
        "texte": "Si le Manteau Gris doit être neutralisé par une attaque, il peut utiliser une action déclenchée pour soigner 5 dégâts. Une fois qu’il a utilisé Ultime effort, il ne peut plus le faire tant qu’il ne s’est pas reposé."
      },
      {
        "nom": "Tenir bon",
        "texte": "Si un Manteau Gris doit être déplacé contre sa volonté, il peut utiliser une action déclenchée pour annuler ce déplacement."
      }
    ],
    "magie": null,
    "finDuRound": [],
    "adversaireEpique": false,
    "deuxTetes": false,
    "source": {
      "livre": "ATL",
      "page": 60
    }
  },
  {
    "nom": "Garde Macabre Orc",
    "kind": "CREATURE",
    "camp": "ennemi",
    "difficulte": 100,
    "descripteur": "Orc",
    "effroi": null,
    "gabarit": "1",
    "perception": 12,
    "sens": [
      "aveugle"
    ],
    "defense": 20,
    "armure": "harnois",
    "bouclier": 2,
    "sante": 45,
    "folie": null,
    "corruption": 3,
    "attributs": {
      "force": 15,
      "agilite": 11,
      "intellect": 11,
      "volonte": 14
    },
    "vitesse": 10,
    "deplacements": [],
    "immunites": {
      "degats": [],
      "afflictions": [
        "assourdi",
        "aveugle",
        "charme",
        "effraye"
      ],
      "autres": [
        "cumul de Folie"
      ]
    },
    "traits": [
      {
        "nom": "Accès de fureur",
        "texte": "Quand un orc subit des dégâts, il peut effectuer son prochain jet d’attaque avant la fin du prochain round avec 1 avantage."
      }
    ],
    "attaques": [
      {
        "nom": "Épée à deux mains",
        "type": "melee",
        "portee": null,
        "bonus": 5,
        "avantages": 1,
        "degats": "5d6",
        "extra20": null,
        "allonge": 0
      }
    ],
    "attaquesSpeciales": [
      {
        "nom": "Double attaque",
        "texte": "Le garde macabre effectue deux attaques avec son épée à deux mains."
      },
      {
        "nom": "Frappe rapide",
        "texte": "Quand une créature se déplace à portée d’allonge d’un garde macabre, ce dernier peut utiliser une action déclenchée pour l’attaquer avec son épée à deux mains."
      }
    ],
    "actionsSpeciales": [],
    "magie": null,
    "finDuRound": [],
    "adversaireEpique": false,
    "deuxTetes": false,
    "source": {
      "livre": "ATL",
      "page": 61
    }
  },
  {
    "nom": "Godi Orc",
    "kind": "CREATURE",
    "camp": "ennemi",
    "difficulte": 25,
    "descripteur": "Orc",
    "effroi": null,
    "gabarit": "1",
    "perception": 10,
    "sens": [
      "vision des ombres"
    ],
    "defense": 9,
    "armure": null,
    "bouclier": 0,
    "sante": 30,
    "folie": null,
    "corruption": null,
    "attributs": {
      "force": 13,
      "agilite": 9,
      "intellect": 9,
      "volonte": 12
    },
    "vitesse": 12,
    "deplacements": [],
    "immunites": {
      "degats": [],
      "afflictions": []
    },
    "traits": [
      {
        "nom": "Que coule le sang",
        "texte": "Tant qu’il est blessé, un godi effectue ses jets d’attaque et ses tests avec 1 avantage."
      },
      {
        "nom": "Prêtre de guerre",
        "texte": "Quand un godi obtient un succès à un jet d’attaque, il peut accorder 1 avantage au prochain jet d’attaque effectué par une créature de son choix à portée courte."
      }
    ],
    "attaques": [
      {
        "nom": "Hache de bataille",
        "type": "melee",
        "portee": null,
        "bonus": 3,
        "avantages": 0,
        "degats": "1d6 + 2",
        "extra20": null,
        "allonge": 0
      },
      {
        "nom": "Hachette",
        "type": "melee",
        "portee": "courte",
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
        "nom": "Regain offensif",
        "texte": "Le godi peut utiliser une action pour soigner 7 dégâts puis accorder à chaque créature à portée courte 1 avantage sur ses jets d’attaque jusqu’à la fin du round."
      },
      {
        "nom": "Prière",
        "texte": "Quand le godi ou une créature à portée courte effectue un jet d’attaque ou un test, le godi peut utiliser une action déclenchée pour accorder 1 avantage à ce jet."
      }
    ],
    "magie": {
      "puissance": 2,
      "sorts": [
        {
          "tradition": "combat",
          "nom": "attaque amplifiée",
          "utilisations": 3
        },
        {
          "tradition": "combat",
          "nom": "refermer les blessures",
          "utilisations": 2
        },
        {
          "tradition": "combat",
          "nom": "attaque en puissance",
          "utilisations": 2
        },
        {
          "tradition": "combat",
          "nom": "arc de mort",
          "utilisations": 1
        },
        {
          "tradition": "destruction",
          "nom": "destruction",
          "utilisations": 3
        },
        {
          "tradition": "destruction",
          "nom": "déchirer",
          "utilisations": 2
        },
        {
          "tradition": "destruction",
          "nom": "érosion",
          "utilisations": 1
        }
      ]
    },
    "finDuRound": [],
    "adversaireEpique": false,
    "deuxTetes": false,
    "source": {
      "livre": "ATL",
      "page": 61
    },
    "notes": "Folie : 1d6 + 1 ; Corruption : 1d3 + 1"
  },
  {
    "nom": "Renégat Orc",
    "kind": "CREATURE",
    "camp": "ennemi",
    "difficulte": 25,
    "descripteur": "Orc",
    "effroi": null,
    "gabarit": "1",
    "perception": 9,
    "sens": [
      "vision des ombres"
    ],
    "defense": 15,
    "armure": "mailles",
    "bouclier": 0,
    "sante": 23,
    "folie": null,
    "corruption": null,
    "attributs": {
      "force": 13,
      "agilite": 11,
      "intellect": 8,
      "volonte": 9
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
        "nom": "Hache de bataille",
        "type": "melee",
        "portee": null,
        "bonus": 3,
        "avantages": 1,
        "degats": "2d6 + 2 ou 3d6 + 2 contre une cible blessée",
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
      "livre": "ATL",
      "page": 61
    },
    "notes": "Folie : 1d6 ; Corruption : 1d3 + 2"
  },
  {
    "nom": "Sergent Orc",
    "kind": "CREATURE",
    "camp": "ennemi",
    "difficulte": 50,
    "descripteur": "Orc",
    "effroi": null,
    "gabarit": "1",
    "perception": 11,
    "sens": [
      "vision des ombres"
    ],
    "defense": 17,
    "armure": "mailles",
    "bouclier": 2,
    "sante": 33,
    "folie": null,
    "corruption": 1,
    "attributs": {
      "force": 13,
      "agilite": 10,
      "intellect": 10,
      "volonte": 10
    },
    "vitesse": 12,
    "deplacements": [],
    "immunites": {
      "degats": [],
      "afflictions": []
    },
    "traits": [
      {
        "nom": "Accès de fureur",
        "texte": "Quand un orc subit des dégâts, il peut effectuer son prochain jet d’attaque avant la fin du prochain round avec 1 avantage."
      }
    ],
    "attaques": [
      {
        "nom": "Épée",
        "type": "melee",
        "portee": null,
        "bonus": 3,
        "avantages": 1,
        "degats": "2d6 + 2",
        "extra20": null,
        "allonge": 0
      },
      {
        "nom": "Grand bouclier",
        "type": "melee",
        "portee": null,
        "bonus": 3,
        "avantages": 1,
        "degats": "1d3 plus 1d6",
        "extra20": null,
        "allonge": 0
      }
    ],
    "attaquesSpeciales": [
      {
        "nom": "Double attaque",
        "texte": "Le sergent effectue deux attaques avec une arme qu’il a en main."
      }
    ],
    "actionsSpeciales": [
      {
        "nom": "Rallier les troupes",
        "texte": "Le sergent orc utilise une action pour rallier n’importe quel nombre de créatures de son choix à portée courte et qui peuvent l’entendre. Chaque cible se débarrasse d’une affliction et soigne 1d6 dégâts. Une fois que le sergent a utilisé cette action, il ne peut plus le faire tant qu’il ne s’est pas reposé."
      }
    ],
    "magie": null,
    "finDuRound": [],
    "adversaireEpique": false,
    "deuxTetes": false,
    "source": {
      "livre": "ATL",
      "page": 61
    },
    "notes": "Folie : 1d3 - 1"
  },
  {
    "nom": "Soldat de Choc Orc",
    "kind": "CREATURE",
    "camp": "ennemi",
    "difficulte": 50,
    "descripteur": "Orc",
    "effroi": null,
    "gabarit": "1",
    "perception": 10,
    "sens": [
      "vision des ombres"
    ],
    "defense": 17,
    "armure": "mailles",
    "bouclier": 2,
    "sante": 29,
    "folie": 0,
    "corruption": 1,
    "attributs": {
      "force": 13,
      "agilite": 10,
      "intellect": 9,
      "volonte": 11
    },
    "vitesse": 12,
    "deplacements": [],
    "immunites": {
      "degats": [],
      "afflictions": []
    },
    "traits": [
      {
        "nom": "Discipliné",
        "texte": "Un soldat de choc orc effectue ses tests avec 1 avantage pour résister aux traits terrifiant et effrayant, ainsi que pour résister aux afflictions charmé et effrayé ou s’en débarrasser."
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
        "nom": "Lance",
        "type": "melee",
        "portee": "courte",
        "bonus": 3,
        "avantages": 2,
        "degats": "2d6",
        "extra20": null,
        "allonge": 0
      }
    ],
    "attaquesSpeciales": [],
    "actionsSpeciales": [
      {
        "nom": "Se secouer",
        "texte": "Quand le soldat de choc subit des dégâts, il peut utiliser une action déclenchée pour réduire ces dégâts de 13 points (minimum 0). Une fois qu’un soldat de choc a utilisé cette capacité, il ne peut plus le faire avant de s’être reposé."
      }
    ],
    "magie": null,
    "finDuRound": [],
    "adversaireEpique": false,
    "deuxTetes": false,
    "source": {
      "livre": "ATL",
      "page": 61
    }
  },
  {
    "nom": "Superviseur Orc",
    "kind": "CREATURE",
    "camp": "ennemi",
    "difficulte": 5,
    "descripteur": "Orc",
    "effroi": null,
    "gabarit": "1",
    "perception": 10,
    "sens": [
      "vision des ombres"
    ],
    "defense": 13,
    "armure": "brigandine",
    "bouclier": 0,
    "sante": 17,
    "folie": null,
    "corruption": null,
    "attributs": {
      "force": 12,
      "agilite": 10,
      "intellect": 9,
      "volonte": 8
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
        "nom": "Massue",
        "type": "melee",
        "portee": null,
        "bonus": 2,
        "avantages": 1,
        "degats": "1d6",
        "extra20": null,
        "allonge": 0
      },
      {
        "nom": "Fouet",
        "type": "melee",
        "portee": null,
        "bonus": 2,
        "avantages": 1,
        "degats": "1d3",
        "extra20": null,
        "allonge": 1
      }
    ],
    "attaquesSpeciales": [
      {
        "nom": "Coup de fouet douloureux",
        "texte": "Le superviseur orc utilise son fouet pour attaquer une créature à portée d’allonge. En cas de succès contre une cible ne portant aucune armure ou une armure légère, la victime est également affaiblie pendant 1 min. Si la cible est déjà affaiblie, elle subit 1d3 dégâts supplémentaires."
      }
    ],
    "actionsSpeciales": [],
    "magie": null,
    "finDuRound": [],
    "adversaireEpique": false,
    "deuxTetes": false,
    "source": {
      "livre": "ATL",
      "page": 62
    },
    "notes": "Folie : 1d3 ; Corruption : 1d3 + 1"
  },
  {
    "nom": "Partisan",
    "kind": "CREATURE",
    "camp": "ennemi",
    "difficulte": 1,
    "descripteur": "Humain",
    "effroi": null,
    "gabarit": "1",
    "perception": 9,
    "sens": [],
    "defense": 12,
    "armure": "cuir-bouilli",
    "bouclier": 0,
    "sante": 10,
    "folie": null,
    "corruption": null,
    "attributs": {
      "force": 10,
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
        "nom": "Équipements instables",
        "texte": "Si un partisan subit des dégâts alors qu’il transporte une ou plusieurs bombes, il doit réussir un test d’Agilité. S’il échoue, ses bombes explosent et il subit des dégâts égaux à sa Santé. De plus, l’explosion projette des éclats et des flammes dans un rayon de 3 m centré autour d’un point dans son espace. Tout ce qui se trouve dans la zone d’effet subit 2d6 dégâts plus 2d6 dégâts supplémentaires pour chaque bombe transportée par le partisan en plus de la première. Chaque créature dans la zone d’effet qui obtient un succès à un test d’Agilité subit la moitié des dégâts."
      }
    ],
    "attaques": [
      {
        "nom": "Hache",
        "type": "melee",
        "portee": null,
        "bonus": 0,
        "avantages": 0,
        "degats": "1d6",
        "extra20": null,
        "allonge": 0
      }
    ],
    "attaquesSpeciales": [
      {
        "nom": "Explosifs",
        "texte": "Un partisan transporte 1d3 + 1 bombes. En utilisant une action, il peut installer ou lancer un explosif. Si le partisan installe sa bombe, elle explose après une durée qu’il choisit jusqu’à un maximum d’une heure. S’il lance sa bombe, elle explose en touchant une surface solide. Un partisan peut lancer sa bombe jusqu’à une distance de 20 m. Quand la bombe explose, elle affecte un rayon de 1d6 m et inflige 2d6 dégâts aux créatures et 12 dégâts aux objets dans la zone. Les créatures ne subissent que la moitié des dégâts si elles réussissent un test d’Agilité."
      }
    ],
    "actionsSpeciales": [],
    "magie": null,
    "finDuRound": [],
    "adversaireEpique": false,
    "deuxTetes": false,
    "source": {
      "livre": "ATL",
      "page": 62
    },
    "notes": "Folie : 1d6 ; Corruption : 1d3 - 1"
  },
  {
    "nom": "Pillard",
    "kind": "CREATURE",
    "camp": "ennemi",
    "difficulte": 1,
    "descripteur": "Humain",
    "effroi": null,
    "gabarit": "1",
    "perception": 9,
    "sens": [],
    "defense": 10,
    "armure": null,
    "bouclier": 0,
    "sante": 11,
    "folie": null,
    "corruption": null,
    "attributs": {
      "force": 11,
      "agilite": 10,
      "intellect": 9,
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
        "nom": "Réflexes rapides",
        "texte": "Le pillard peut utiliser une action déclenchée à son tour pour se cacher ou battre en retraite."
      }
    ],
    "attaques": [
      {
        "nom": "Massue",
        "type": "melee",
        "portee": null,
        "bonus": 1,
        "avantages": 0,
        "degats": "1d6",
        "extra20": null,
        "allonge": 0
      },
      {
        "nom": "Pierre",
        "type": "distance",
        "portee": "courte",
        "bonus": 0,
        "avantages": 0,
        "degats": "1d3",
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
      "livre": "ATL",
      "page": 62
    },
    "notes": "Folie : 1d3 - 1 ; Corruption : 1d3 - 1"
  },
  {
    "nom": "Halfelin Membre de la Milice",
    "kind": "CREATURE",
    "camp": "ennemi",
    "difficulte": 5,
    "descripteur": "Halfelin",
    "effroi": null,
    "gabarit": "1/2",
    "perception": 11,
    "sens": [],
    "defense": 14,
    "armure": "cuir-bouilli",
    "bouclier": 0,
    "sante": 20,
    "folie": 0,
    "corruption": 0,
    "attributs": {
      "force": 11,
      "agilite": 12,
      "intellect": 9,
      "volonte": 10
    },
    "vitesse": 10,
    "deplacements": [],
    "immunites": {
      "degats": [],
      "afflictions": []
    },
    "traits": [],
    "attaques": [
      {
        "nom": "Lance",
        "type": "melee",
        "portee": "courte",
        "bonus": 2,
        "avantages": 1,
        "degats": "2d6",
        "extra20": null,
        "allonge": 0
      },
      {
        "nom": "Arc",
        "type": "distance",
        "portee": "longue",
        "bonus": 2,
        "avantages": 1,
        "degats": "2d6",
        "extra20": null,
        "allonge": 0
      }
    ],
    "attaquesSpeciales": [],
    "actionsSpeciales": [
      {
        "nom": "Bonne-Fortune",
        "texte": "Lorsqu’une créature à portée courte du halfelin obtient un 1 au dé lors d’un jet d’attaque ou d’un test, ce halfelin lui permet, par une action déclenchée, d’ignorer ce jet et de relancer le dé."
      },
      {
        "nom": "Réflexes rapides",
        "texte": "À son tour, le halfelin peut se cacher ou battre en retraite par une action déclenchée."
      },
      {
        "nom": "Courage peu commun",
        "texte": "Lorsque le halfelin est effrayé, il peut effectuer un test de Volonté par une action déclenchée. Sur un succès, il se débarrasse de l’affliction."
      }
    ],
    "magie": null,
    "finDuRound": [],
    "adversaireEpique": false,
    "deuxTetes": false,
    "source": {
      "livre": "ATL",
      "page": 70
    }
  },
  {
    "nom": "Épouvantail",
    "kind": "CREATURE",
    "camp": "ennemi",
    "difficulte": 25,
    "descripteur": "Monstre",
    "effroi": "effrayant",
    "gabarit": "1",
    "perception": 12,
    "sens": [
      "vision des ténèbres"
    ],
    "defense": 13,
    "armure": null,
    "bouclier": 0,
    "sante": 40,
    "folie": null,
    "corruption": null,
    "attributs": {
      "force": 12,
      "agilite": 13,
      "intellect": 8,
      "volonte": 11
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
        "nom": "Inflammable",
        "texte": "Un épouvantail subit 1d6 dégâts supplémentaires à cause du feu."
      }
    ],
    "attaques": [
      {
        "nom": "Griffes",
        "type": "melee",
        "portee": null,
        "bonus": 3,
        "avantages": 1,
        "degats": "1d6 + 3",
        "extra20": null,
        "allonge": 0
      },
      {
        "nom": "Morsure",
        "type": "melee",
        "portee": null,
        "bonus": 3,
        "avantages": 1,
        "degats": "2d6",
        "extra20": null,
        "allonge": 0
      }
    ],
    "attaquesSpeciales": [
      {
        "nom": "Double attaque",
        "texte": "L’épouvantail attaque avec ses griffes et sa morsure."
      }
    ],
    "actionsSpeciales": [
      {
        "nom": "Danse et cabrioles",
        "texte": "Par un déplacement, l’épouvantail se déplace de sa Vitesse et impose un désavantage aux jets d’attaque à son encontre jusqu’à la fin du round."
      }
    ],
    "magie": null,
    "finDuRound": [
      {
        "nom": "Corbeaux alliés",
        "texte": "À la fin du round, les corbeaux tournoient autour de l’épouvantail. Chaque créature qui se trouve dans un rayon de 3 m autour de l’épouvantail et que ce dernier choisit fait un test d’Agilité. Une créature qui échoue subit 1d6 dégâts."
      }
    ],
    "adversaireEpique": false,
    "deuxTetes": false,
    "source": {
      "livre": "ATL",
      "page": 70
    }
  },
  {
    "nom": "Graaken, Varg Homme-bête",
    "kind": "CREATURE",
    "camp": "ennemi",
    "difficulte": 100,
    "descripteur": "Monstre",
    "effroi": "effrayant",
    "gabarit": "1",
    "perception": 13,
    "sens": [
      "vision des ombres"
    ],
    "defense": 15,
    "armure": "mailles",
    "bouclier": 0,
    "sante": 100,
    "folie": 5,
    "corruption": 8,
    "attributs": {
      "force": 15,
      "agilite": 11,
      "intellect": 11,
      "volonte": 13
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
        "nom": "Haine contagieuse",
        "texte": "Graaken donne un avantage aux jets d’attaque des hommes-bêtes alliés situés à portée courte."
      },
      {
        "nom": "La fosse est satisfaite",
        "texte": "Lorsque Graaken neutralise une créature, il gagne un bonus de +5 à la Santé qui perdure jusqu’à ce qu’il termine un repos. Une fois qu’il a utilisé ce trait, il n’y a plus accès jusqu’à ce qu’il termine un repos."
      }
    ],
    "attaques": [
      {
        "nom": "Faiseur d’orphelins",
        "type": "melee",
        "portee": null,
        "bonus": 5,
        "avantages": 2,
        "degats": "5d6",
        "extra20": null,
        "allonge": 0
      }
    ],
    "attaquesSpeciales": [
      {
        "nom": "Bras de la faucheuse",
        "texte": "Par une action, Graaken porte deux attaques avec Faiseur d’orphelins, mais il doit choisir une cible différente pour chacune."
      },
      {
        "nom": "Bondir et frapper",
        "texte": "Par une action, Graaken se déplace de sa Vitesse et porte une attaque avec Faiseur d’orphelins une fois son déplacement terminé. Il effectue ce jet d’attaque avec 1 avantage et l’attaque inflige 2d6 dégâts supplémentaires. Une fois qu’il a utilisé ce talent, il n’y a plus accès pendant 1 min."
      }
    ],
    "actionsSpeciales": [
      {
        "nom": "Morsure vicieuse",
        "texte": "Graaken mord une créature à portée de son allonge par une action déclenchée lorsqu’il subit des dégâts. Il effectue un jet d’attaque de Force avec 2 avantages contre la Défense de la cible. Sur un succès, elle subit 2d6 dégâts."
      }
    ],
    "magie": null,
    "finDuRound": [],
    "adversaireEpique": false,
    "deuxTetes": false,
    "source": {
      "livre": "ATL",
      "page": 73
    }
  },
  {
    "nom": "Druselle, la Sorcière des Mers",
    "kind": "CREATURE",
    "camp": "ennemi",
    "difficulte": 250,
    "descripteur": "Fée",
    "effroi": "terrifiant",
    "gabarit": "1",
    "perception": 16,
    "sens": [
      "vision des ombres"
    ],
    "defense": 20,
    "armure": null,
    "bouclier": 0,
    "sante": 120,
    "folie": null,
    "corruption": 6,
    "attributs": {
      "force": 15,
      "agilite": 12,
      "intellect": 16,
      "volonte": 16
    },
    "vitesse": 8,
    "deplacements": [
      "nageur"
    ],
    "immunites": {
      "degats": [],
      "afflictions": [
        "endormi",
        "charme",
        "contraint",
        "etourdi",
        "malade",
        "stupefait"
      ],
      "autres": [
        "maladie"
      ]
    },
    "traits": [
      {
        "nom": "Horreur inconcevable",
        "texte": "Quand un être est effrayé par Druselle à cause du trait terrifiant ou du talent Déchirure spirituelle, il est également contraint jusqu’à ce qu’il ne soit plus effrayé par la mégère."
      },
      {
        "nom": "Voir la magie",
        "texte": "Druselle voit des auras autour des créatures, des objets et des espaces créés par magie ou affectés par la magie."
      },
      {
        "nom": "Défense contre les sorts",
        "texte": "Druselle ne subit que la moitié des dégâts des sorts. Elle effectue ses tests pour résister aux sorts avec 1 avantage et impose 1 désavantage aux jets d’attaque effectués contre elle avec des sorts."
      },
      {
        "nom": "Vulnérabilité au fer",
        "texte": "Druselle est affaiblie tant qu’elle est en contact avec un objet en fer."
      }
    ],
    "attaques": [
      {
        "nom": "Griffes",
        "type": "melee",
        "portee": null,
        "bonus": 5,
        "avantages": 3,
        "degats": "4d6",
        "extra20": null,
        "allonge": 0
      }
    ],
    "attaquesSpeciales": [
      {
        "nom": "Double attaque",
        "texte": "Druselle fait deux attaques de griffes."
      }
    ],
    "actionsSpeciales": [
      {
        "nom": "Regard des profondeurs",
        "texte": "Par une action ou une action déclenchée à son tour, Druselle fait un jet d’attaque de Volonté contre la Force d’une créature vivante située à portée courte et dans son champ de vision. En cas de succès, la cible est fatiguée. Tant qu’elle est ainsi fatiguée, elle ne peut plus respirer et doit effectuer un test de Volonté avec 2 désavantages à la fin de chaque round. Sur un succès, elle se débarrasse de l’affliction. Une fois que Druselle a utilisé ce talent, elle doit attendre la fin du round pour pouvoir recommencer."
      },
      {
        "nom": "Déchirure spirituelle",
        "texte": "Par une action, Druselle attaque l’esprit d’une créature située à portée moyenne et dans son champ de vision. Elle fait un jet d’attaque de Volonté avec 1 avantage contre la Volonté de la cible. En cas de succès, la cible cumule 1d6 Folie. En cas d’échec, la cible est immunisée contre la Déchirure spirituelle jusqu’à ce qu’elle se soit reposée."
      },
      {
        "nom": "Jet d’eau",
        "texte": "Par une action, Druselle fait surgir un jet d’eau d’une surface liquide à portée moyenne. Le jet forme un cylindre de 5 m de rayon et s’élève jusqu’à 10 m au-dessus de la surface. Chaque créature prise dans le jet subit 2d6 dégâts et doit faire un test de Force avec 1 désavantage. Celles qui échouent subissent 2d6 dégâts de plus."
      },
      {
        "nom": "Changement de forme",
        "texte": "Par une action ou une action déclenchée à son tour, Druselle se change en une jeune et jolie elfe. Sous cette forme, elle n’a plus accès au trait terrifiant ni au talent Brume virevoltante. Elle reste ainsi jusqu’à ce qu’elle utilise une action déclenchée quand elle le désire pour reprendre sa forme initiale, qu’elle subisse des dégâts infligés par une arme en fer ou qu’elle soit neutralisée."
      },
      {
        "nom": "Brume virevoltante",
        "texte": "Par une action ou une action déclenchée à son tour, Druselle se change en vapeur, de même que tout ce qu’elle porte ou transporte. Elle vole alors à sa Vitesse et reprend sa forme normale. Tant qu’elle est sous cette forme, elle est immunisée contre tous les dégâts, peut se déplacer librement à travers toutes les ouvertures suffisamment grandes pour laisser passer l’air et peut se déplacer à travers des espaces occupés par d’autres créatures. Lorsqu’elle traverse un espace occupé par une créature, cette dernière subit 1d6 dégâts. Une créature ne peut subir ces dégâts qu’une fois par round, quel que soit le nombre de fois où Druselle traverse son espace."
      }
    ],
    "magie": null,
    "finDuRound": [],
    "adversaireEpique": false,
    "deuxTetes": false,
    "source": {
      "livre": "ATL",
      "page": 75
    }
  },
  {
    "nom": "Titia la Sanguinaire",
    "kind": "CREATURE",
    "camp": "ennemi",
    "difficulte": 25,
    "descripteur": "Humaine",
    "effroi": null,
    "gabarit": "1",
    "perception": 10,
    "sens": [],
    "defense": 15,
    "armure": "mailles",
    "bouclier": 0,
    "sante": 53,
    "folie": 2,
    "corruption": 1,
    "attributs": {
      "force": 13,
      "agilite": 11,
      "intellect": 11,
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
        "nom": "Présence imposante",
        "texte": "Titia la Sanguinaire confère à ses alliés à portée courte 1 avantage sur leurs jets d’attaque et leurs tests pour éviter d’être effrayé."
      }
    ],
    "attaques": [
      {
        "nom": "Épée bâtarde",
        "type": "melee",
        "portee": null,
        "bonus": 3,
        "avantages": 2,
        "degats": "3d6",
        "extra20": null,
        "allonge": 0
      }
    ],
    "attaquesSpeciales": [
      {
        "nom": "Double attaque",
        "texte": "Titia la Sanguinaire attaque deux fois avec son épée bâtarde."
      }
    ],
    "actionsSpeciales": [
      {
        "nom": "Guerrière sanguinaire",
        "texte": "Par une action déclenchée quand le résultat du jet d’attaque de Titia la Sanguinaire s’élève à 20 ou plus et aboutit à un succès, elle oblige la cible de son attaque à faire un test d’Agilité avec 1 désavantage. En cas d’échec, lancez 1d6 pour déterminer ce qui se produit : 1. La cible tombe à terre et ne peut pas se relever jusqu’à la fin du prochain round."
      },
      {
        "nom": "Cognez-les, les gars",
        "texte": "Par une action déclenchée quand un allié à portée courte obtient un échec sur un jet d’attaque, Titia transforme l’échec en succès. Une fois ce talent utilisé, elle ne peut le réutiliser qu’après la fin de son prochain tour."
      }
    ],
    "magie": null,
    "finDuRound": [],
    "adversaireEpique": false,
    "deuxTetes": false,
    "source": {
      "livre": "ATL",
      "page": 80
    },
    "notes": "Guerrière sanguinaire (suite) : 2. La cible subit 1d6 dégâts supplémentaires. 3. La cible subit une horrible blessure qui lui inflige 1d6 dégâts à la fin de chaque round. Ces dégâts s’arrêtent si elle guérit d’au moins 1 dégât ou si une créature utilise une action pour étancher le sang.4. La cible subit 2d6 dégâts supplémentaires et devient vulnérable jusqu’à la fin du prochain tour de Titia la Sanguinaire. 4. La cible subit 3d6 dégâts supplémentaires. 5. La cible subit 4d6 dégâts supplémentaires et Titia la Sanguinaire récupère l’utilisation de son action qu’elle doit utiliser immédiatement sous peine de la perdre."
  },
  {
    "nom": "Slaid",
    "kind": "CREATURE",
    "camp": "ennemi",
    "difficulte": 250,
    "descripteur": "Orc",
    "effroi": null,
    "gabarit": "1",
    "perception": 10,
    "sens": [
      "vision des ombres"
    ],
    "defense": 15,
    "armure": null,
    "bouclier": 0,
    "sante": 120,
    "folie": 3,
    "corruption": 3,
    "attributs": {
      "force": 15,
      "agilite": 10,
      "intellect": 9,
      "volonte": 12
    },
    "vitesse": 12,
    "deplacements": [],
    "immunites": {
      "degats": [],
      "afflictions": []
    },
    "traits": [
      {
        "nom": "Accès de fureur",
        "texte": "Quand Slaid subit des dégâts, il effectue son prochain jet d’attaque avant la fin du prochain round avec 1 avantage. Maîtrise du combat à deux armes. Slaid peut manier deux armes à une main en même temps, une dans chaque main."
      }
    ],
    "attaques": [
      {
        "nom": "Hache de bataille",
        "type": "melee",
        "portee": null,
        "bonus": 5,
        "avantages": 2,
        "degats": "3d6 + 2",
        "extra20": null,
        "allonge": 0
      },
      {
        "nom": "Épée",
        "type": "melee",
        "portee": null,
        "bonus": 5,
        "avantages": 2,
        "degats": "3d6 + 2",
        "extra20": null,
        "allonge": 0
      }
    ],
    "attaquesSpeciales": [
      {
        "nom": "Double attaque",
        "texte": "Slaid effectue deux attaques avec ses armes."
      },
      {
        "nom": "Frappe vicieuse",
        "texte": "Si Slaid manie deux armes et bénéficie de son trait Accès de fureur quand il effectue son tour, il peut utiliser une action déclenchée pour attaquer avec une arme."
      }
    ],
    "actionsSpeciales": [
      {
        "nom": "Parade sauvage",
        "texte": "Quand une créature que Slaid peut voir l’attaque avec une arme, il peut utiliser une action déclenchée pour imposer 3 désavantages au jet d’attaque déclencheur."
      }
    ],
    "magie": null,
    "finDuRound": [],
    "adversaireEpique": false,
    "deuxTetes": false,
    "source": {
      "livre": "ATL",
      "page": 116
    },
    "notes": "Défense : maille"
  },
  {
    "nom": "Ugran le Mangeur d’enfants",
    "kind": "CREATURE",
    "camp": "ennemi",
    "difficulte": 500,
    "descripteur": "Homme-bête (minotaure)",
    "effroi": "effrayant",
    "gabarit": "3",
    "perception": 16,
    "sens": [
      "vision véritable"
    ],
    "defense": 18,
    "armure": null,
    "bouclier": 0,
    "sante": 200,
    "folie": null,
    "corruption": 8,
    "attributs": {
      "force": 16,
      "agilite": 10,
      "intellect": 12,
      "volonte": 14
    },
    "vitesse": 12,
    "deplacements": [],
    "immunites": {
      "degats": [],
      "afflictions": [
        "affaibli",
        "effraye",
        "fatigue"
      ]
    },
    "traits": [
      {
        "nom": "Précision extraordinaire",
        "texte": "Quand Ugran effectue un jet d’attaque ou un test avec au moins 1 désavantage, il réduit de 1 ce nombre de désavantages."
      },
      {
        "nom": "Défense contre les sorts",
        "texte": "Ugran ne subit que la moitié des dégâts des sorts. Il effectue également les tests pour résister aux sorts avec 1 avantage et une créature qui l’attaque avec un sort effectue son jet d’attaque avec 1 désavantage."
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
        "texte": "Ugran balaie toute la zone autour de lui avec sa grande hache. Chaque créature à 3 m de lui doit obtenir un succès à un test d’Agilité avec 2 désavantages ou subir 4d6 + 2 dégâts."
      },
      {
        "nom": "Charge du taureau",
        "texte": "Ugran se déplace jusqu’à deux fois sa Vitesse. À n’importe quel moment de ce déplacement, il peut attaquer une fois avec ses cornes. Si l’attaque réussit, la cible subit 2d6 dégâts supplémentaires et tombe à terre."
      }
    ],
    "actionsSpeciales": [
      {
        "nom": "Balayage avec les cornes",
        "texte": "Quand une créature se déplace à portée de l’allonge d’Ugran, ce dernier peut utiliser une action déclenchée pour l’attaquer avec ses cornes."
      },
      {
        "nom": "Incantation vengeresse",
        "texte": "Quand le total des dégâts encaissés par Ugran atteint 50, 100 et 150, il peut utiliser une action déclenchée pour lancer un sort."
      }
    ],
    "magie": {
      "puissance": 3,
      "sorts": [
        {
          "tradition": "interdit",
          "nom": "sculpter la chair",
          "utilisations": 4
        },
        {
          "tradition": "interdit",
          "nom": "soumission",
          "utilisations": 2
        },
        {
          "tradition": "interdit",
          "nom": "langue de serpent",
          "utilisations": 2
        },
        {
          "tradition": "interdit",
          "nom": "visage effroyable",
          "utilisations": 1
        },
        {
          "tradition": "interdit",
          "nom": "occultation de la vision",
          "utilisations": 1
        },
        {
          "tradition": "interdit",
          "nom": "désossage",
          "utilisations": 1
        },
        {
          "tradition": "interdit",
          "nom": "vivisection",
          "utilisations": 1
        }
      ]
    },
    "finDuRound": [],
    "adversaireEpique": false,
    "deuxTetes": false,
    "source": {
      "livre": "ATL",
      "page": 118
    },
    "notes": "Renvoi : * *Ces sorts sont décrits dans Phylosophie occulte (à paraître)."
  },
  {
    "nom": "Soldat",
    "kind": "CREATURE",
    "camp": "ennemi",
    "difficulte": null,
    "descripteur": "Humain",
    "effroi": null,
    "gabarit": "1",
    "perception": 10,
    "sens": [],
    "defense": 15,
    "armure": "brigandine",
    "bouclier": 2,
    "sante": 11,
    "folie": 0,
    "corruption": 0,
    "attributs": {
      "force": 11,
      "agilite": 10,
      "intellect": 10,
      "volonte": 11
    },
    "vitesse": 10,
    "deplacements": [],
    "immunites": {
      "degats": [],
      "afflictions": []
    },
    "traits": [],
    "attaques": [
      {
        "nom": "Épée",
        "type": "melee",
        "portee": null,
        "bonus": 1,
        "avantages": 1,
        "degats": "1d6 + 2",
        "extra20": null,
        "allonge": 0
      },
      {
        "nom": "Grand bouclier",
        "type": "melee",
        "portee": null,
        "bonus": 1,
        "avantages": 1,
        "degats": "1d3",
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
      "livre": "ATL",
      "page": 121
    }
  },
  {
    "nom": "Chasseur de Sorciers",
    "kind": "CREATURE",
    "camp": "ennemi",
    "difficulte": 50,
    "descripteur": "Humain",
    "effroi": null,
    "gabarit": "1",
    "perception": 13,
    "sens": [],
    "defense": 15,
    "armure": "mailles",
    "bouclier": 0,
    "sante": 47,
    "folie": null,
    "corruption": null,
    "attributs": {
      "force": 13,
      "agilite": 11,
      "intellect": 12,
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
        "nom": "Résistance à la magie",
        "texte": "Les créatures qui attaquent un chasseur de sorciers avec un sort de magie noire effectuent leur jet d’attaque avec 1désavantage. Le chasseur de sorciers effectue ses tests pour résister aux sorts de magie noire avec 1 avantage."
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
        "nom": "Torche",
        "type": "melee",
        "portee": "courte",
        "bonus": 3,
        "avantages": 2,
        "degats": "1d3 plus 1d6 à cause du feu plus Enflammer sur un résultat de 20+",
        "extra20": null,
        "allonge": 0,
        "talents": [
          {
            "nom": "Enflammer",
            "texte": "Une cible inflammable prend feu (voir L’Ombre du seigneur Démon, page 203)"
          }
        ]
      },
      {
        "nom": "Pistolet",
        "type": "distance",
        "portee": "courte",
        "bonus": 1,
        "avantages": 2,
        "degats": "3d6",
        "extra20": null,
        "allonge": 0
      }
    ],
    "attaquesSpeciales": [
      {
        "nom": "Double attaque",
        "texte": "Le chasseur de sorciers attaque deux fois."
      },
      {
        "nom": "Interrompre une incantation",
        "texte": "Quand une créature dans la portée d’allonge du chasseur de sorciers lance un sort, il peut utiliser une action déclenchée pour l’attaquer avec une arme. En cas de succès, la créature doit réussir un test de Volonté ou le sort rate et l’incantation est dépensée."
      }
    ],
    "actionsSpeciales": [],
    "magie": null,
    "finDuRound": [],
    "adversaireEpique": false,
    "deuxTetes": false,
    "source": {
      "livre": "ATL",
      "page": 139
    }
  },
  {
    "nom": "Chevalier du Temple",
    "kind": "CREATURE",
    "camp": "ennemi",
    "difficulte": 25,
    "descripteur": "Humain",
    "effroi": null,
    "gabarit": "1",
    "perception": 11,
    "sens": [],
    "defense": 17,
    "armure": "mailles",
    "bouclier": 2,
    "sante": 23,
    "folie": null,
    "corruption": null,
    "attributs": {
      "force": 13,
      "agilite": 10,
      "intellect": 11,
      "volonte": 11
    },
    "vitesse": 8,
    "deplacements": [],
    "immunites": {
      "degats": [],
      "afflictions": []
    },
    "traits": [],
    "attaques": [
      {
        "nom": "Épée",
        "type": "melee",
        "portee": null,
        "bonus": 3,
        "avantages": 1,
        "degats": "2d6 + 2",
        "extra20": null,
        "allonge": 0
      },
      {
        "nom": "Grand bouclier",
        "type": "melee",
        "portee": null,
        "bonus": 3,
        "avantages": 1,
        "degats": "1d3 plus 1d6",
        "extra20": null,
        "allonge": 0
      }
    ],
    "attaquesSpeciales": [],
    "actionsSpeciales": [
      {
        "nom": "Vœu de protection",
        "texte": "Le templier utilise une action ou une action déclenchée à son tour pour désigner comme sa protégée une créature à portée courte. La cible reste sa protégée jusqu’à ce que le templier utilise à nouveau cette action, qu’il soit neutralisé ou que sa protégée soit neutralisée. Tant que sa protégée est à portée courte de lui, le templier impose 1 désavantage à tous les jets d’attaque effectués contre elle et il lui accorde 1 avantage à ses tests pour résister aux attaques."
      }
    ],
    "magie": null,
    "finDuRound": [],
    "adversaireEpique": false,
    "deuxTetes": false,
    "source": {
      "livre": "ATL",
      "page": 139
    }
  },
  {
    "nom": "Émissaires de la Foi",
    "kind": "CREATURE",
    "camp": "ennemi",
    "difficulte": 5,
    "descripteur": "Humain",
    "effroi": null,
    "gabarit": "1",
    "perception": 12,
    "sens": [],
    "defense": 10,
    "armure": null,
    "bouclier": 0,
    "sante": 19,
    "folie": null,
    "corruption": null,
    "attributs": {
      "force": 11,
      "agilite": 10,
      "intellect": 12,
      "volonte": 12
    },
    "vitesse": 10,
    "deplacements": [],
    "immunites": {
      "degats": [],
      "afflictions": []
    },
    "traits": [],
    "attaques": [
      {
        "nom": "Bâton",
        "type": "melee",
        "portee": null,
        "bonus": 1,
        "avantages": 0,
        "degats": "1d6 + 1",
        "extra20": null,
        "allonge": 0
      }
    ],
    "attaquesSpeciales": [],
    "actionsSpeciales": [
      {
        "nom": "Sermon exaltant",
        "texte": "L’émissaire peut utiliser une action pour prêcher les préceptes du Nouveau Dieu et peut continuer ainsi aussi longtemps qu’il se concentre, pendant un maximum d’une heure. Pendant ce temps, chaque créature à portée moyenne de lui qui peut l’entendre effectue ses tests pour résister aux attaques avec 1 avantage."
      },
      {
        "nom": "Prière",
        "texte": "Quand une créature à portée courte effectue un jet d’attaque ou un test, l’émissaire peut utiliser une action déclenchée pour lui accorder 1 avantage à ce jet."
      }
    ],
    "magie": {
      "puissance": 1,
      "sorts": [
        {
          "tradition": "vie",
          "nom": "soins mineurs",
          "utilisations": 2
        },
        {
          "tradition": "vie",
          "nom": "source de vie",
          "utilisations": 1
        },
        {
          "tradition": "theurgie",
          "nom": "condamnation",
          "utilisations": 2
        },
        {
          "tradition": "theurgie",
          "nom": "censure",
          "utilisations": 1
        }
      ]
    },
    "finDuRound": [],
    "adversaireEpique": false,
    "deuxTetes": false,
    "source": {
      "livre": "ATL",
      "page": 139
    }
  },
  {
    "nom": "Épée d’astrid",
    "kind": "CREATURE",
    "camp": "ennemi",
    "difficulte": 25,
    "descripteur": "Humain",
    "effroi": null,
    "gabarit": "1",
    "perception": 14,
    "sens": [],
    "defense": 10,
    "armure": null,
    "bouclier": 0,
    "sante": 36,
    "folie": null,
    "corruption": null,
    "attributs": {
      "force": 11,
      "agilite": 10,
      "intellect": 13,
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
        "nom": "Oreille de vérité",
        "texte": "Une épée d’Astrid sait toujours quand une créature ment volontairement."
      }
    ],
    "attaques": [
      {
        "nom": "Épée",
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
    "actionsSpeciales": [
      {
        "nom": "Regard perçant",
        "texte": "Une épée d’Astrid peut utiliser une action pour choisir une créature qu’elle peut voir à portée courte et la désigner comme l’objet de son attention. La créature reste l’objet de son attention jusqu’à ce que l’épée utilise à nouveau cette capacité, qu’elle soit neutralisée ou meurt ou que la créature soit neutralisée ou meurt. Une épée d’Astrid effectue ses jets d’attaque avec 1 avantage contre la créature ainsi désignée et ses attaques lui infligent 1d6 dégâts supplémentaires."
      }
    ],
    "magie": {
      "puissance": 1,
      "sorts": [
        {
          "tradition": "theurgie",
          "nom": "condamnation",
          "utilisations": 3
        },
        {
          "tradition": "theurgie",
          "nom": "censure",
          "utilisations": 2
        }
      ]
    },
    "finDuRound": [],
    "adversaireEpique": false,
    "deuxTetes": false,
    "source": {
      "livre": "ATL",
      "page": 140
    }
  },
  {
    "nom": "Frère Pauvre",
    "kind": "CREATURE",
    "camp": "ennemi",
    "difficulte": 5,
    "descripteur": "Humain",
    "effroi": null,
    "gabarit": "1",
    "perception": 10,
    "sens": [],
    "defense": 11,
    "armure": null,
    "bouclier": 0,
    "sante": 12,
    "folie": null,
    "corruption": null,
    "attributs": {
      "force": 12,
      "agilite": 11,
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
        "nom": "Affligé",
        "texte": "Un frère souffre d’une maladie physique ou mentale ; il effectue ses tests avec 1désavantage."
      }
    ],
    "attaques": [
      {
        "nom": "Bâton",
        "type": "melee",
        "portee": null,
        "bonus": 2,
        "avantages": 0,
        "degats": "1d6 + 1",
        "extra20": null,
        "allonge": 0
      }
    ],
    "attaquesSpeciales": [
      {
        "nom": "Châtiment légitime",
        "texte": "Si un frère est blessé, il peut utiliser une action pour attaquer avec une arme avec 1 avantage à son jet d’attaque. Si le total du jet d’attaque est d’au moins 20 et qu’il surpasse le seuil de difficulté d’au moins 5, la cible est aussi étourdie pendant 1 min ou jusqu’à ce qu’elle subisse des dégâts."
      }
    ],
    "actionsSpeciales": [],
    "magie": null,
    "finDuRound": [],
    "adversaireEpique": false,
    "deuxTetes": false,
    "source": {
      "livre": "ATL",
      "page": 140
    }
  },
  {
    "nom": "Gardien du Savoir",
    "kind": "CREATURE",
    "camp": "ennemi",
    "difficulte": 1,
    "descripteur": "Humain",
    "effroi": null,
    "gabarit": "1",
    "perception": 13,
    "sens": [],
    "defense": 10,
    "armure": null,
    "bouclier": 0,
    "sante": 15,
    "folie": null,
    "corruption": null,
    "attributs": {
      "force": 9,
      "agilite": 10,
      "intellect": 13,
      "volonte": 14
    },
    "vitesse": 10,
    "deplacements": [],
    "immunites": {
      "degats": [],
      "afflictions": []
    },
    "traits": [],
    "attaques": [
      {
        "nom": "Bâton",
        "type": "melee",
        "portee": null,
        "bonus": 0,
        "avantages": 0,
        "degats": "1d6 + 1",
        "extra20": null,
        "allonge": 0
      }
    ],
    "attaquesSpeciales": [],
    "actionsSpeciales": [
      {
        "nom": "Octroi de connaissances",
        "texte": "Quand une créature à portée courte doit effectuer un test, le gardien peut utiliser une action déclenchée pour lui accorder 1d3 avantages à son jet. Si la créature rate tout de même son test, le gardien est stupéfait pendant 1 round."
      }
    ],
    "magie": {
      "puissance": 1,
      "sorts": [
        {
          "tradition": "celeste",
          "nom": "lumière",
          "utilisations": 2
        },
        {
          "tradition": "celeste",
          "nom": "lumière persistante",
          "utilisations": 1
        },
        {
          "tradition": "theurgie",
          "nom": "condamnation",
          "utilisations": 2
        },
        {
          "tradition": "theurgie",
          "nom": "zone sanctifiée",
          "utilisations": 1
        }
      ]
    },
    "finDuRound": [],
    "adversaireEpique": false,
    "deuxTetes": false,
    "source": {
      "livre": "ATL",
      "page": 140
    }
  },
  {
    "nom": "Marteau de la Justice",
    "kind": "CREATURE",
    "camp": "ennemi",
    "difficulte": 25,
    "descripteur": "Humain",
    "effroi": null,
    "gabarit": "1",
    "perception": 10,
    "sens": [],
    "defense": 15,
    "armure": "mailles",
    "bouclier": 0,
    "sante": 24,
    "folie": null,
    "corruption": null,
    "attributs": {
      "force": 14,
      "agilite": 10,
      "intellect": 10,
      "volonte": 12
    },
    "vitesse": 10,
    "deplacements": [],
    "immunites": {
      "degats": [],
      "afflictions": []
    },
    "traits": [],
    "attaques": [
      {
        "nom": "Maillet d’armes",
        "type": "melee",
        "portee": null,
        "bonus": 4,
        "avantages": 0,
        "degats": "3d6",
        "extra20": null,
        "allonge": 0,
        "notes": "melee"
      }
    ],
    "attaquesSpeciales": [],
    "actionsSpeciales": [],
    "magie": {
      "puissance": 1,
      "sorts": [
        {
          "tradition": "vie",
          "nom": "perception de la vie",
          "utilisations": 2
        },
        {
          "tradition": "vie",
          "nom": "soins légers",
          "utilisations": 1
        }
      ]
    },
    "finDuRound": [],
    "adversaireEpique": false,
    "deuxTetes": false,
    "source": {
      "livre": "ATL",
      "page": 140
    }
  },
  {
    "nom": "Sœur de la Paix",
    "kind": "CREATURE",
    "camp": "ennemi",
    "difficulte": 1,
    "descripteur": "Humain",
    "effroi": null,
    "gabarit": "1",
    "perception": 12,
    "sens": [],
    "defense": 10,
    "armure": null,
    "bouclier": 0,
    "sante": 10,
    "folie": null,
    "corruption": null,
    "attributs": {
      "force": 10,
      "agilite": 10,
      "intellect": 12,
      "volonte": 14
    },
    "vitesse": 10,
    "deplacements": [],
    "immunites": {
      "degats": [],
      "afflictions": []
    },
    "traits": [
      {
        "nom": "Non-violence",
        "texte": "Si une sœur inflige des dégâts, elle est stupéfaite pendant 1 min et cumule 1d6 points de Folie."
      }
    ],
    "attaques": [
      {
        "nom": "Frappe à mains nues",
        "type": "melee",
        "portee": null,
        "bonus": 0,
        "avantages": 0,
        "degats": "1",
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
          "tradition": "vie",
          "nom": "soins mineurs",
          "utilisations": 2
        },
        {
          "tradition": "vie",
          "nom": "guérison",
          "utilisations": 1
        },
        {
          "tradition": "theurgie",
          "nom": "condamnation",
          "utilisations": 2
        },
        {
          "tradition": "theurgie",
          "nom": "zone sanctifiée",
          "utilisations": 1
        }
      ]
    },
    "finDuRound": [],
    "adversaireEpique": false,
    "deuxTetes": false,
    "source": {
      "livre": "ATL",
      "page": 141
    }
  },
  {
    "nom": "Templier Noir",
    "kind": "CREATURE",
    "camp": "ennemi",
    "difficulte": 100,
    "descripteur": "Humain",
    "effroi": null,
    "gabarit": "1",
    "perception": 11,
    "sens": [],
    "defense": 20,
    "armure": null,
    "bouclier": 2,
    "sante": 54,
    "folie": null,
    "corruption": null,
    "attributs": {
      "force": 15,
      "agilite": 10,
      "intellect": 11,
      "volonte": 13
    },
    "vitesse": 8,
    "deplacements": [],
    "immunites": {
      "degats": [],
      "afflictions": [
        "effraye"
      ]
    },
    "traits": [],
    "attaques": [
      {
        "nom": "Épée",
        "type": "melee",
        "portee": null,
        "bonus": 5,
        "avantages": 2,
        "degats": "2d6 + 2",
        "extra20": null,
        "allonge": 0
      },
      {
        "nom": "Grand bouclier",
        "type": "melee",
        "portee": null,
        "bonus": 5,
        "avantages": 2,
        "degats": "1d3 plus 1d6",
        "extra20": null,
        "allonge": 0
      }
    ],
    "attaquesSpeciales": [
      {
        "nom": "Double attaque",
        "texte": "Le templier noir attaque deux fois."
      }
    ],
    "actionsSpeciales": [
      {
        "nom": "Défense du temple",
        "texte": "Le templier noir utilise une action pour désigner un volume d’espace, de 5 m de côté maximum, à partir d’un point à portée de son allonge, qui devient son temple. La zone demeure un temple jusqu’à ce que le templier noir utilise à nouveau cette action ou jusqu’à ce qu’il soit neutralisé. Jusqu’à la fin de cet effet, le templier noir effectue ses jets d’attaque et ses tests avec 1 avantage tant qu’il est dans son temple et quand une créature y entre, il peut utiliser une action déclenchée pour se déplacer jusqu’à sa Vitesse vers cette créature."
      }
    ],
    "magie": null,
    "finDuRound": [],
    "adversaireEpique": false,
    "deuxTetes": false,
    "source": {
      "livre": "ATL",
      "page": 141
    },
    "notes": "Défense : plate"
  },
  {
    "nom": "Lucian",
    "kind": "CREATURE",
    "camp": "ennemi",
    "difficulte": 500,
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
    "sante": 150,
    "folie": null,
    "corruption": 7,
    "attributs": {
      "force": 15,
      "agilite": 16,
      "intellect": 14,
      "volonte": 17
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
        "empoisonne",
        "endormi",
        "fatigue",
        "immobilise",
        "malade",
        "ralenti"
      ],
      "autres": [
        "cumul de Folie"
      ]
    },
    "traits": [
      {
        "nom": "Résistance",
        "texte": "Les armes infligent moitié moins de dégâts à Lucian."
      },
      {
        "nom": "Apparence humaine",
        "texte": "Lucian a une apparence humaine jusqu’à ce qu’il subisse des dégâts ou effectue un jet d’attaque ; ses traits se déforment alors pour lui conférer une apparence monstrueuse. Il conserve cette apparence jusqu’à ce qu’il utilise une action pour reprendre sa forme humaine. Tant qu’il a une apparence humaine, il perd le trait terrifiant."
      },
      {
        "nom": "Vulnérabilité céleste",
        "texte": "Les sorts Célestes infligent le double des dégâts à Lucian et ce dernier effectue ses tests pour s’en protéger avec 1 désavantage."
      }
    ],
    "attaques": [
      {
        "nom": "Crocs",
        "type": "melee",
        "portee": null,
        "bonus": 6,
        "avantages": 1,
        "degats": "3d6",
        "extra20": null,
        "allonge": 0
      },
      {
        "nom": "Griffes",
        "type": "melee",
        "portee": null,
        "bonus": 6,
        "avantages": 3,
        "degats": "2d6",
        "extra20": "la cible est sai- sie",
        "allonge": 0
      }
    ],
    "attaquesSpeciales": [],
    "actionsSpeciales": [
      {
        "nom": "Absorption de sang",
        "texte": "Lucian effectue un jet d’attaque de Force contre la Force d’une cible vivante de chair et de sang qu’il a saisie. En cas de succès, la cible subit 3d6 dégâts et elle est fatiguée jusqu’à ce qu’elle se repose. Lucian soigne la même quantité de dégâts. Si la cible est déjà fatiguée de cette manière, elle doit obtenir un succès à un test de Volonté ou être également charmée jusqu’à ce qu’elle se repose."
      },
      {
        "nom": "Brume fluide",
        "texte": "Quand Lucian subit des dégâts, il peut utiliser une action déclenchée pour se transformer en brume, voler sur une distance égale à sa Vitesse, puis reprendre sa forme normale. Tant qu’il est sous forme de brume, il est immunisé à tous les dégâts, ses déplacements ne déclenchent pas d’attaques gratuites et il peut traverser des ouvertures assez larges pour permettre le passage de l’air, ainsi que des espaces occupés par d’autres créatures."
      }
    ],
    "magie": {
      "puissance": 4,
      "sorts": [
        {
          "tradition": "enchantement",
          "nom": "envoûtement",
          "utilisations": 5
        },
        {
          "tradition": "enchantement",
          "nom": "présence",
          "utilisations": 5
        },
        {
          "tradition": "enchantement",
          "nom": "charme",
          "utilisations": 2
        },
        {
          "tradition": "enchantement",
          "nom": "contraindre",
          "utilisations": 2
        },
        {
          "tradition": "enchantement",
          "nom": "séduction",
          "utilisations": 1
        },
        {
          "tradition": "enchantement",
          "nom": "suggestion",
          "utilisations": 1
        },
        {
          "tradition": "mort",
          "nom": "toucher mortel",
          "utilisations": 5
        },
        {
          "tradition": "mort",
          "nom": "drain de vie",
          "utilisations": 2
        },
        {
          "tradition": "mort",
          "nom": "souffle empoisonné",
          "utilisations": 2
        },
        {
          "tradition": "mort",
          "nom": "festin des âmes",
          "utilisations": 1
        },
        {
          "tradition": "mort",
          "nom": "brume mortelle",
          "utilisations": 1
        },
        {
          "tradition": "ombre",
          "nom": "mur de ténèbres",
          "utilisations": 5
        },
        {
          "tradition": "ombre",
          "nom": "ténèbres",
          "utilisations": 2
        },
        {
          "tradition": "ombre",
          "nom": "foulée des ombres",
          "utilisations": 2
        }
      ]
    },
    "finDuRound": [
      {
        "nom": "Brûlé par le soleil",
        "texte": "Lucian subit 2d6 dégâts s’il se trouve dans une zone éclairée par la lumière du soleil."
      }
    ],
    "adversaireEpique": false,
    "deuxTetes": false,
    "source": {
      "livre": "ATL",
      "page": 165
    },
    "notes": "Renvoi : * voir Compagnon du Seigneur Démon Si vous n’avez pas ce supplément, remplacez cette tradition par celle de la Nécromancie et remplacez les sorts avec des sorts appropriés du même rang."
  },
  {
    "nom": "Jeune Reine Progénitrice",
    "kind": "CREATURE",
    "camp": "ennemi",
    "difficulte": 10,
    "descripteur": "Monstre",
    "effroi": "effrayant",
    "gabarit": "1/4",
    "perception": 8,
    "sens": [
      "aveugle"
    ],
    "defense": 11,
    "armure": null,
    "bouclier": 0,
    "sante": 30,
    "folie": null,
    "corruption": 3,
    "attributs": {
      "force": 11,
      "agilite": 11,
      "intellect": 8,
      "volonte": 14
    },
    "vitesse": 2,
    "deplacements": [],
    "immunites": {
      "degats": [
        "froid",
        "maladies",
        "poison"
      ],
      "afflictions": [
        "aveugle",
        "empoisonne",
        "endormi",
        "fatigue",
        "malade"
      ]
    },
    "traits": [
      {
        "nom": "Enrager les progéniteurs",
        "texte": "Chaque progéniteur non assourdi à portée longue de la reine progénitrice fait tous ses jets d’attaque et tests avec 2 avantages. Si un progéniteur se trouve à portée longue ou moins d’au moins une reine progénitrice blessée, ses attaques infligent 1d6 dégâts supplémentaires."
      }
    ],
    "attaques": [
      {
        "nom": "Morsure",
        "type": "melee",
        "portee": null,
        "bonus": 1,
        "avantages": 2,
        "degats": "2d6",
        "extra20": null,
        "allonge": 0
      }
    ],
    "attaquesSpeciales": [
      {
        "nom": "Crachat immonde",
        "texte": "La reine progénitrice crache une boule de glaire luisante et corrosive sur une créature ou un objet à courte portée. La cible doit réussir un test d’Agilité avec 2 désavantages ou la boule s’écrase sur elle en lui infligeant 3d6 dégâts. Une fois que la reine progénitrice a utilisé Crachat immonde, elle doit attendre 1 min avant de pouvoir de nouveau l’utiliser."
      }
    ],
    "actionsSpeciales": [],
    "magie": null,
    "finDuRound": [
      {
        "nom": "Cri de détresse",
        "texte": "La reine progénitrice produit un affreux bourdonnement surgi des tréfonds de son corps frétillant. Chaque créature qui n’est pas un monstre à portée courte de la reine progénitrice doit faire un test de Volonté avec 1 désavantage. En cas d’échec, la créature subit 1 point de Folie. En cas de succès, elle est immunisée au Cri de détresse de cette reine progénitrice jusqu’à la fin de son prochain repos."
      }
    ],
    "adversaireEpique": false,
    "deuxTetes": false,
    "source": {
      "livre": "ATL",
      "page": 176
    }
  }
]
);
