// Fichier généré par `node tools/ombre/extraire-creatures-supplements.mjs NEC` — ne pas modifier à la main.
// Fiches de créatures et PNJ de L’Appel du Nécromancien (NEC), texte extrait de OSD_11_Appel_du_Necromancien_web_v0.txt
// (10 fiches ; page imprimée = page PDF - 0).
// Textes copiés tels quels (espaces normalisées) ; ce que la fiche ne dit pas reste null ou vide.
export const BESTIAIRE_NEC = Object.freeze(
[
  {
    "nom": "Boucher Aveugle",
    "kind": "CREATURE",
    "camp": "ennemi",
    "difficulte": 100,
    "descripteur": "Mort-vivant",
    "effroi": "terrifiant",
    "gabarit": "2",
    "perception": 6,
    "sens": [
      "aveugle"
    ],
    "defense": 15,
    "armure": null,
    "bouclier": 0,
    "sante": 45,
    "folie": null,
    "corruption": null,
    "attributs": {
      "force": 15,
      "agilite": 9,
      "intellect": 6,
      "volonte": 9
    },
    "vitesse": 12,
    "deplacements": [],
    "immunites": {
      "degats": [
        "froid",
        "maladie",
        "poison"
      ],
      "afflictions": [
        "endormi",
        "aveugle",
        "malade",
        "fatigue",
        "empoisonne"
      ]
    },
    "traits": [
      {
        "nom": "Déverser les tripes",
        "texte": "Lorsque le boucher aveugle est blessé, ses tripes prodigieuses s’ouvrent et libèrent un flot d’organes en décomposition et de fluides nauséabonds qui recouvrent tout ce qui se trouve à l’intérieur d’un cône de 3 m partant d’un point situé dans son espace. Une créature dans la zone doit réussir un test d’Agilité ou être aveuglée pendant 1 round. Une créature ainsi aveuglée doit également réussir un test de Volonté ou recevoir 1 Folie. Une fois que le boucher aveugle a utilisé Déverser les tripes, il perd ce trait et subit un malus de -6 à la Vitesse."
      },
      {
        "nom": "Vulnérabilité au soleil",
        "texte": "Un boucher aveugle est affaibli lorsqu’il se trouve dans des zones éclairées par la lumière du soleil."
      }
    ],
    "attaques": [
      {
        "nom": "Hachoir",
        "type": "melee",
        "portee": null,
        "bonus": 5,
        "avantages": 2,
        "degats": "3d6",
        "extra20": "3d6",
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
      "livre": "NEC",
      "page": 3
    }
  },
  {
    "nom": "Abalard Henry",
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
    "sante": 60,
    "folie": 2,
    "corruption": 3,
    "attributs": {
      "force": 10,
      "agilite": 10,
      "intellect": 15,
      "volonte": 13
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
        "nom": "Dague",
        "type": "melee",
        "portee": null,
        "bonus": 0,
        "avantages": 0,
        "degats": "1d3",
        "extra20": null,
        "allonge": 0
      }
    ],
    "attaquesSpeciales": [],
    "actionsSpeciales": [
      {
        "nom": "Dissiper la magie",
        "texte": "À tout moment, Abalard peut utiliser une action déclenchée pour mettre fin à un sort qu’il a lancé. De plus, il peut utiliser une action pour tenter de mettre fin à un effet de sort en cours qui affecte une créature, un objet ou une zone dans son champ de vision à portée moyenne. Il doit dépenser une utilisation d’un sort qu’il a appris et faire un test d’Intelligence. Si le sort dont il dépense l’incantation est d’un rang inférieur à celui du sort auquel il veut mettre fin, il effectue le test avec 3 désavantages. S’il est d’un rang supérieur, il effectue le test avec 3 avantages. Un succès met fin au sort."
      },
      {
        "nom": "Récupération de sort",
        "texte": "Abalard peut utiliser une action pour soigner 15 dégâts et récupérer une utilisation de sort dépensée. Une fois qu’il a utilisé Récupération de sort, il doit terminer un repos avant de pouvoir l’utiliser à nouveau."
      },
      {
        "nom": "Invocation rapide",
        "texte": "À son tour, Abalard peut utiliser une action déclenchée pour lancer un sort d’Invocation de rang 0 qu’il a appris."
      }
    ],
    "magie": {
      "puissance": 4,
      "sorts": [
        {
          "tradition": "arcanique",
          "nom": "armure arcanique",
          "utilisations": 5
        },
        {
          "tradition": "arcanique",
          "nom": "fléchette magique",
          "utilisations": 5
        },
        {
          "tradition": "arcanique",
          "nom": "vision arcanique",
          "utilisations": 2
        },
        {
          "tradition": "arcanique",
          "nom": "magie puissante",
          "utilisations": 2
        },
        {
          "tradition": "arcanique",
          "nom": "lame inévitable",
          "utilisations": 2
        },
        {
          "tradition": "arcanique",
          "nom": "inversion de sort",
          "utilisations": 1
        },
        {
          "tradition": "arcanique",
          "nom": "canalisation de la magie",
          "utilisations": 1
        },
        {
          "tradition": "invocation",
          "nom": "invocation d’un monstre très petit",
          "utilisations": 5
        },
        {
          "tradition": "invocation",
          "nom": "explosion d’énergie",
          "utilisations": 5
        },
        {
          "tradition": "invocation",
          "nom": "poignards volants",
          "utilisations": 2
        },
        {
          "tradition": "invocation",
          "nom": "invocation de mur",
          "utilisations": 1
        },
        {
          "tradition": "feu",
          "nom": "fumée étouffante",
          "utilisations": 5
        },
        {
          "tradition": "feu",
          "nom": "projectile de feu",
          "utilisations": 5
        },
        {
          "tradition": "feu",
          "nom": "souffle de feu",
          "utilisations": 2
        },
        {
          "tradition": "feu",
          "nom": "immolation",
          "utilisations": 1
        },
        {
          "tradition": "feu",
          "nom": "boule de feu",
          "utilisations": 1
        },
        {
          "tradition": "necromancie",
          "nom": "animation de cadavre",
          "utilisations": 2
        },
        {
          "tradition": "necromancie",
          "nom": "crâne hurlant",
          "utilisations": 2
        }
      ]
    },
    "finDuRound": [
      {
        "nom": "Récupération épique",
        "texte": "Abalard se débarrasse d’une affliction."
      },
      {
        "nom": "Adversaire épique",
        "texte": "Lancez 1d3 + 1 pour déterminer le nombre d’actions qu’Abalard peut utiliser au cours du prochain round. Abalard peut utiliser ces actions pendant n’importe quel tour et le faire avant que ses ennemis n’agissent. Chaque fois qu’il utilise une action, il peut se déplacer jusqu’à sa Vitesse avant ou après la résolution de l’action."
      }
    ],
    "adversaireEpique": true,
    "deuxTetes": false,
    "source": {
      "livre": "NEC",
      "page": 4
    },
    "notes": "Défense : armure arcanique"
  },
  {
    "nom": "Huit",
    "kind": "CREATURE",
    "camp": "ennemi",
    "difficulte": 10,
    "descripteur": "Fée (hobgobelin)",
    "effroi": null,
    "gabarit": "1",
    "perception": 13,
    "sens": [
      "vision des ombres"
    ],
    "defense": 16,
    "armure": "brigandine",
    "bouclier": 2,
    "sante": 35,
    "folie": 1,
    "corruption": 0,
    "attributs": {
      "force": 15,
      "agilite": 13,
      "intellect": 11,
      "volonte": 13
    },
    "vitesse": 10,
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
        "nom": "Vulnérabilité au fer",
        "texte": "Un hobgobelin est affaibli au contact du fer."
      }
    ],
    "attaques": [
      {
        "nom": "Arme d’hast",
        "type": "melee",
        "portee": null,
        "bonus": 5,
        "avantages": 2,
        "degats": "2d6 + 2",
        "extra20": null,
        "allonge": 1
      }
    ],
    "attaquesSpeciales": [],
    "actionsSpeciales": [],
    "magie": null,
    "finDuRound": [
      {
        "nom": "Frénésie",
        "texte": "Si le hobgobelin n’est pas en frénésie, lancez un d6. Sur un 6, le hobgobelin entre dans une frénésie qui dure 1 min. Jusqu’à la fin de la frénésie, le hobgobelin inflige 1d6 dégâts supplémentaires avec ses attaques, est immunisé contre l’affliction effrayé et accorde 1 avantage aux jets d’attaque effectués contre lui."
      }
    ],
    "adversaireEpique": false,
    "deuxTetes": false,
    "source": {
      "livre": "NEC",
      "page": 8
    }
  },
  {
    "nom": "Sept",
    "kind": "CREATURE",
    "camp": "ennemi",
    "difficulte": 10,
    "descripteur": "Fée (hobgobelin)",
    "effroi": null,
    "gabarit": "1",
    "perception": 10,
    "sens": [
      "vision des ombres"
    ],
    "defense": 16,
    "armure": "brigandine",
    "bouclier": 2,
    "sante": 19,
    "folie": 1,
    "corruption": 0,
    "attributs": {
      "force": 14,
      "agilite": 11,
      "intellect": 9,
      "volonte": 11
    },
    "vitesse": 10,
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
        "nom": "Vulnérabilité au fer",
        "texte": "Un hobgobelin est affaibli au contact du fer."
      }
    ],
    "attaques": [
      {
        "nom": "Grande hache",
        "type": "melee",
        "portee": null,
        "bonus": 4,
        "avantages": 1,
        "degats": "3d6 + 1",
        "extra20": null,
        "allonge": 0
      }
    ],
    "attaquesSpeciales": [],
    "actionsSpeciales": [],
    "magie": null,
    "finDuRound": [
      {
        "nom": "Frénésie",
        "texte": "Si le hobgobelin n’est pas en frénésie, lancez un d6. Sur un 6, le hobgobelin entre dans une frénésie qui dure 1 min. Jusqu’à la fin de la frénésie, le hobgobelin inflige 1d6 dégâts supplémentaires avec ses attaques, est immunisé contre l’affliction effrayé et accorde 1 avantage aux jets d’attaque effectués contre lui."
      }
    ],
    "adversaireEpique": false,
    "deuxTetes": false,
    "source": {
      "livre": "NEC",
      "page": 8
    }
  },
  {
    "nom": "Cinquante-cinq",
    "kind": "CREATURE",
    "camp": "ennemi",
    "difficulte": 10,
    "descripteur": "Fée (hobgobelin)",
    "effroi": null,
    "gabarit": "1",
    "perception": 10,
    "sens": [
      "vision des ombres"
    ],
    "defense": 15,
    "armure": "brigandine",
    "bouclier": 2,
    "sante": 13,
    "folie": 1,
    "corruption": 0,
    "attributs": {
      "force": 13,
      "agilite": 11,
      "intellect": 9,
      "volonte": 11
    },
    "vitesse": 10,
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
        "nom": "Vulnérabilité au fer",
        "texte": "Un hobgobelin est affaibli au contact du fer."
      }
    ],
    "attaques": [
      {
        "nom": "Lance",
        "type": "melee",
        "portee": "courte",
        "bonus": 3,
        "avantages": 1,
        "degats": "1d6",
        "extra20": null,
        "allonge": 0
      }
    ],
    "attaquesSpeciales": [],
    "actionsSpeciales": [
      {
        "nom": "Musique de combat",
        "texte": "Cinquante-Cinq utilise une action, ou une action déclenchée à son tour, pour jouer de la musique pendant 1 round ; s’il entreprend une autre action pendant cette période, cet effet prend fin. Toute créature autre que Cinquante-Cinq à portée moyenne de lui, amicale envers lui et en mesure de l’entendre inflige 1 dégât supplémentaire avec les attaques qu’elle effectue avec des armes."
      }
    ],
    "magie": null,
    "finDuRound": [
      {
        "nom": "Frénésie",
        "texte": "Si le hobgobelin n’est pas en frénésie, lancez un d6. Sur un 6, le hobgobelin entre dans une frénésie qui dure 1 min. Jusqu’à la fin de la frénésie, le hobgobelin inflige 1d6 dégâts supplémentaires avec ses attaques, est immunisé contre l’affliction effrayé et accorde 1 avantage aux jets d’attaque effectués contre lui."
      }
    ],
    "adversaireEpique": false,
    "deuxTetes": false,
    "source": {
      "livre": "NEC",
      "page": 8
    }
  },
  {
    "nom": "Menhyade",
    "kind": "CREATURE",
    "camp": "ennemi",
    "difficulte": 50,
    "descripteur": "Fée",
    "effroi": null,
    "gabarit": "1",
    "perception": 13,
    "sens": [
      "vision des ombres"
    ],
    "defense": 18,
    "armure": null,
    "bouclier": 0,
    "sante": 50,
    "folie": 2,
    "corruption": 1,
    "attributs": {
      "force": 14,
      "agilite": 11,
      "intellect": 11,
      "volonte": 12
    },
    "vitesse": 8,
    "deplacements": [],
    "immunites": {
      "degats": [
        "maladie",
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
        "nom": "Sentir les pierres et les métaux précieux",
        "texte": "Une menhyade connaît l’emplacement exact de tout cuivre, argent, or ou métal similaire, ainsi que des pierres précieuses, à portée longue."
      },
      {
        "nom": "Défense contre les sorts",
        "texte": "Une menhyade subit la moitié des dégâts des sorts. Lorsqu’une créature attaque la menhyade avec un sort, la fée impose 1 désavantage sur le jet d’attaque et effectue son test pour résister au sort avec 1 avantage."
      },
      {
        "nom": "Liée à la terre",
        "texte": "Une menhyade ignore les effets dus au terrain difficile lorsqu’elle se déplace sur de la terre naturelle, du sable ou de la pierre, mais si ces mêmes sols ont été travaillés, elle les traite comme des terrains difficiles. Une menhyade ne peut pas se déplacer volontairement sur des surfaces autres que la terre, le sable ou la pierre."
      },
      {
        "nom": "Forme lente",
        "texte": "Il est impossible de distinguer une menhyade sous sa Forme lente d’un menhir. Sous cette forme, elle ne peut accomplir qu’une seule action : Changement de forme. Elle est capable de se déplacer sous cette forme, mais ne bouge que de 2,5 cm par heure. Sous cette forme, elle effectue tous les jets de Perception avec 1 avantage."
      },
      {
        "nom": "Dépendante de la terre",
        "texte": "Si une menhyade n’est plus en contact physique avec de la terre, du sable ou de la pierre, elle commence à suffoquer (L’Ombre, page 202)."
      },
      {
        "nom": "Vulnérabilité au fer",
        "texte": "Une menhyade est affaiblie lorsqu’elle est en contact avec du fer."
      }
    ],
    "attaques": [
      {
        "nom": "Poing",
        "type": "melee",
        "portee": null,
        "bonus": 4,
        "avantages": 1,
        "degats": "3d6",
        "extra20": null,
        "allonge": 0
      }
    ],
    "attaquesSpeciales": [],
    "actionsSpeciales": [
      {
        "nom": "Changement de forme",
        "texte": "Une menhyade peut utiliser une action, ou une action déclenchée, à son tour, pour prendre sa Forme lente ou reprendre sa forme humanoïde."
      },
      {
        "nom": "Flot de la pierre",
        "texte": "Lorsqu’une créature obtient un échec sur un jet d’attaque contre la menhyade, cette dernière peut utiliser une action déclenchée pour se déplacer de la moitié de sa Vitesse sans déclencher d’attaque gratuite. Jusqu’à la fin du prochain round, elle effectue ses jets d’attaque contre la créature déclencheur avec 1 avantage."
      }
    ],
    "magie": {
      "puissance": 2,
      "sorts": [
        {
          "tradition": "terre",
          "nom": "écharde terrestre",
          "utilisations": 3
        },
        {
          "tradition": "terre",
          "nom": "façonner la terre et la pierre",
          "utilisations": 3
        },
        {
          "tradition": "terre",
          "nom": "lames de pierre",
          "utilisations": 2
        },
        {
          "tradition": "terre",
          "nom": "avalanche",
          "utilisations": 1
        }
      ]
    },
    "finDuRound": [],
    "adversaireEpique": false,
    "deuxTetes": false,
    "source": {
      "livre": "NEC",
      "page": 9
    }
  },
  {
    "nom": "Lune-dans-la-rosée",
    "kind": "CREATURE",
    "camp": "ennemi",
    "difficulte": 100,
    "descripteur": "Fée",
    "effroi": null,
    "gabarit": "1",
    "perception": 12,
    "sens": [
      "vision des ombres"
    ],
    "defense": 15,
    "armure": null,
    "bouclier": 0,
    "sante": 60,
    "folie": 3,
    "corruption": 1,
    "attributs": {
      "force": 9,
      "agilite": 15,
      "intellect": 14,
      "volonte": 12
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
        "texte": "Lune-dans-la-Rosée subit la moitié des dégâts des sorts. Si une créature l’attaque avec un sort, elle impose 1 désavantage sur le jet d’attaque et fait son test pour résister au sort avec 1 avantage."
      },
      {
        "nom": "Présence envoûtante",
        "texte": "L’elfe effectue ses jets d’attaque dans les situations sociales avec 1 avantage."
      },
      {
        "nom": "Vulnérabilité au fer",
        "texte": "L’elfe est affaiblie au contact du fer. De plus, si elle touche ou est touchée par un objet en fer, elle perd Défense contre les sorts et Présence envoûtante pendant 1 min."
      }
    ],
    "attaques": [
      {
        "nom": "Cimeterre en os",
        "type": "melee",
        "portee": null,
        "bonus": 5,
        "avantages": 2,
        "degats": "2d6+1 ou 4d6+1 sur une cible étourdie",
        "extra20": null,
        "allonge": 0
      },
      {
        "nom": "Chat à neuf queues",
        "type": "melee",
        "portee": null,
        "bonus": 5,
        "avantages": 2,
        "degats": "2d6 ou 4d6 sur une cible étourdie",
        "extra20": null,
        "allonge": 0
      }
    ],
    "attaquesSpeciales": [
      {
        "nom": "Double attaque",
        "texte": "Lune-dans-la-Rosée effectue une attaque avec son cimeterre en os et une avec son chat à neuf queues."
      },
      {
        "nom": "Majesté",
        "texte": "Chaque créature qui n’est pas une fée, qui se trouve à portée courte et qui peut voir Lune-dans-la-Rosée doit faire un test de Volonté. Sur un échec, la créature cumule 1 Folie. Les créatures qui cumulent des points de Folie de cette façon sont étourdies au lieu d’être effrayées. Sur un succès, la créature est immunisée contre cette attaque jusqu’à ce qu’elle termine un repos."
      },
      {
        "nom": "Incantation de combat",
        "texte": "Lorsque Lune-dans-la-Rosée utilise une action pour lancer un sort, elle peut utiliser une action déclenchée pour effectuer une attaque avec une arme."
      }
    ],
    "actionsSpeciales": [],
    "magie": {
      "puissance": 3,
      "sorts": [
        {
          "tradition": "feerie",
          "nom": "mettre à terre",
          "utilisations": 4
        },
        {
          "tradition": "feerie",
          "nom": "maladresse",
          "utilisations": 2
        },
        {
          "tradition": "feerie",
          "nom": "repousser le fer",
          "utilisations": 1
        },
        {
          "tradition": "feerie",
          "nom": "habits d’étoiles",
          "utilisations": 1
        },
        {
          "tradition": "teleportation",
          "nom": "récupération",
          "utilisations": 4
        },
        {
          "tradition": "teleportation",
          "nom": "permutation",
          "utilisations": 2
        },
        {
          "tradition": "teleportation",
          "nom": "expulsion",
          "utilisations": 1
        }
      ]
    },
    "finDuRound": [],
    "adversaireEpique": false,
    "deuxTetes": false,
    "source": {
      "livre": "NEC",
      "page": 10
    }
  },
  {
    "nom": "Fenoderee",
    "kind": "CREATURE",
    "camp": "ennemi",
    "difficulte": 10,
    "descripteur": "Fée",
    "effroi": null,
    "gabarit": "1/4",
    "perception": 10,
    "sens": [
      "vision des ombres"
    ],
    "defense": 11,
    "armure": null,
    "bouclier": 0,
    "sante": 28,
    "folie": 1,
    "corruption": 0,
    "attributs": {
      "force": 18,
      "agilite": 11,
      "intellect": 8,
      "volonte": 10
    },
    "vitesse": 10,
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
        "nom": "Travaux incroyables",
        "texte": "Un fenoderee peut effectuer le travail de vingt humains en un vingtième du temps que cela leur prendrait. Ce travail se limite à la construction, à l’élevage et à l’agriculture."
      },
      {
        "nom": "Défense contre les sorts",
        "texte": "Un fenoderee subit la moitié des dégâts des sorts. Si une créature l’attaque avec un sort, il impose 1 désavantage sur le jet d’attaque et effectue son test pour résister au sort avec 1 avantage."
      },
      {
        "nom": "Vulnérabilité au fer",
        "texte": "Un fenoderee est affaibli lorsqu’il est en contact avec du fer. De plus, s’il touche ou est touché par un objet en fer, il perd Défense contre les sorts pendant 1 min."
      }
    ],
    "attaques": [
      {
        "nom": "Poing",
        "type": "melee",
        "portee": null,
        "bonus": 8,
        "avantages": 0,
        "degats": "3d6",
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
      "livre": "NEC",
      "page": 10
    }
  },
  {
    "nom": "Chevalier Elfique",
    "kind": "CREATURE",
    "camp": "ennemi",
    "difficulte": 25,
    "descripteur": "Fée",
    "effroi": null,
    "gabarit": "1",
    "perception": 10,
    "sens": [
      "vision des ombres"
    ],
    "defense": 18,
    "armure": "ecailles",
    "bouclier": 2,
    "sante": 30,
    "folie": 0,
    "corruption": 0,
    "attributs": {
      "force": 13,
      "agilite": 10,
      "intellect": 9,
      "volonte": 10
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
        "texte": "Un chevalier elfique subit la moitié des dégâts des sorts. Si une créature l’attaque avec un sort, il impose 1 désavantage sur le jet d’attaque et effectue son test pour résister au sort avec 1 avantage."
      },
      {
        "nom": "Présence envoûtante",
        "texte": "Un chevalier elfique effectue ses jets d’attaque dans des situations sociales avec 1 avantage."
      },
      {
        "nom": "Vulnérabilité au fer",
        "texte": "Un chevalier elfique est affaibli au contact du fer. De plus, s’il touche ou est touché par un objet en fer, il perd Défense contre les sorts et Présence envoûtante pendant 1 min."
      }
    ],
    "attaques": [
      {
        "nom": "Lance",
        "type": "melee",
        "portee": null,
        "bonus": 3,
        "avantages": 1,
        "degats": "2d6 plus Barbillon perforant",
        "extra20": null,
        "allonge": 0,
        "talents": [
          {
            "nom": "Barbillon perforant",
            "texte": "Si la cible est une créature vivante autre qu’une fée, elle doit réussir un test de Force ou être fatiguée pendant 1 round. Si la cible est déjà fatiguée, elle tombe à terre."
          }
        ]
      },
      {
        "nom": "Grand bouclier",
        "type": "melee",
        "portee": null,
        "bonus": 3,
        "avantages": 1,
        "degats": "1d6 plus 1d3",
        "extra20": null,
        "allonge": 0
      }
    ],
    "attaquesSpeciales": [],
    "actionsSpeciales": [
      {
        "nom": "Profiter de l’ouverture",
        "texte": "Lorsqu’une créature obtient un échec sur un jet d’attaque contre le chevalier elfique, ce dernier peut utiliser une action déclenchée pour attaquer la créature."
      }
    ],
    "magie": null,
    "finDuRound": [],
    "adversaireEpique": false,
    "deuxTetes": false,
    "source": {
      "livre": "NEC",
      "page": 11
    },
    "notes": "Défense : écaille de bronze"
  },
  {
    "nom": "Destriers Féériques",
    "kind": "CREATURE",
    "camp": "ennemi",
    "difficulte": 10,
    "descripteur": "Animal",
    "effroi": null,
    "gabarit": "2",
    "perception": 15,
    "sens": [
      "vision des ombres"
    ],
    "defense": 16,
    "armure": "ecailles",
    "bouclier": 0,
    "sante": 20,
    "folie": 0,
    "corruption": 0,
    "attributs": {
      "force": 15,
      "agilite": 10,
      "intellect": 7,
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
    "traits": [],
    "attaques": [
      {
        "nom": "Sabots et morsure",
        "type": "melee",
        "portee": null,
        "bonus": 5,
        "avantages": 0,
        "degats": "1d6 + 1",
        "extra20": null,
        "allonge": 0
      }
    ],
    "attaquesSpeciales": [],
    "actionsSpeciales": [
      {
        "nom": "Galop",
        "texte": "Le destrier féérique se déplace jusqu’à trois fois sa Vitesse."
      }
    ],
    "magie": null,
    "finDuRound": [],
    "adversaireEpique": false,
    "deuxTetes": false,
    "source": {
      "livre": "NEC",
      "page": 11
    },
    "notes": "Défense : écaille de bronze"
  }
]
);
