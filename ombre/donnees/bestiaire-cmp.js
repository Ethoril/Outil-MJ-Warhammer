// Fichier généré par `node tools/ombre/extraire-creatures-supplements.mjs CMP` — ne pas modifier à la main.
// Fiches de créatures et PNJ de Compagnon du Seigneur Démon (CMP), texte extrait de OSD_05_Compagnon_du_Seigneur_Demon_web_v1a.txt
// (33 fiches ; page imprimée = page PDF - 2).
// Textes copiés tels quels (espaces normalisées) ; ce que la fiche ne dit pas reste null ou vide.
export const BESTIAIRE_CMP = Object.freeze(
[
  {
    "nom": "Azeen",
    "kind": "CREATURE",
    "camp": "ennemi",
    "difficulte": 1,
    "descripteur": "Monstre",
    "effroi": "effrayant",
    "gabarit": "1/8",
    "perception": 10,
    "sens": [
      "aveugle"
    ],
    "defense": 5,
    "armure": null,
    "bouclier": 0,
    "sante": 1,
    "folie": null,
    "corruption": null,
    "attributs": {
      "force": 5,
      "agilite": 5,
      "intellect": 3,
      "volonte": 10
    },
    "vitesse": 2,
    "deplacements": [],
    "immunites": {
      "degats": [],
      "afflictions": [
        "aveugle"
      ]
    },
    "traits": [],
    "attaques": [],
    "attaquesSpeciales": [],
    "actionsSpeciales": [],
    "magie": null,
    "finDuRound": [],
    "adversaireEpique": false,
    "deuxTetes": false,
    "source": {
      "livre": "CMP",
      "page": 29
    }
  },
  {
    "nom": "Âme en Peine",
    "kind": "CREATURE",
    "camp": "ennemi",
    "difficulte": 250,
    "descripteur": "Esprit",
    "effroi": "terrifiant",
    "gabarit": "1",
    "perception": 16,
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
      "intellect": 12,
      "volonte": 15
    },
    "vitesse": 18,
    "deplacements": [
      "volant"
    ],
    "immunites": {
      "degats": [
        "froid",
        "maladies",
        "feu",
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
        "texte": "Les dégâts des armes sont réduits de moitié contre les âmes en peine. De plus, elles peuvent traverser des objets solides et d’autres créatures et ignorent les effets des terrains difficiles."
      },
      {
        "nom": "Vulnérabilité au soleil",
        "texte": "Une âme en peine est affaiblie tant qu’elle se trouve dans une zone exposée à la lumière du soleil."
      },
      {
        "nom": "Invisibilité naturelle",
        "texte": "Une âme en peine est invisible pour toutes les créatures autres que les esprits, les animaux et les enfants. Tant qu’elle est invisible, une âme en peine est dépourvue du trait terrifiant et ne peut utiliser ses options d’attaque."
      }
    ],
    "attaques": [
      {
        "nom": "Toucher",
        "type": "melee",
        "portee": null,
        "bonus": 6,
        "avantages": 2,
        "degats": "5d6 et Flagellation mentale",
        "extra20": null,
        "allonge": 0,
        "notes": "contre l’Agilité de la cible",
        "talents": [
          {
            "nom": "Flagellation mentale",
            "texte": "La créature gagne 1 point de Folie. Si la créature est effrayée, à la place, elle gagne 1d6 points de Folie et tombe à terre."
          }
        ]
      }
    ],
    "attaquesSpeciales": [],
    "actionsSpeciales": [
      {
        "nom": "Manifestation",
        "texte": "L’âme en peine utilise une action ou une action déclenchée à son tour pour devenir visible. Elle reste visible jusqu’à ce qu’elle utilise une action ou une action déclenchée à n’importe quel moment pour redevenir invisible."
      },
      {
        "nom": "Vol éthéré",
        "texte": "L’âme en peine utilise une action ou une action déclenchée à son tour pour se déplacer à sa Vitesse. Ce déplacement ne déclenche pas d’attaques gratuites."
      }
    ],
    "magie": null,
    "finDuRound": [
      {
        "nom": "Présence mortelle",
        "texte": "Chaque créature vivante à portée courte de l’âme en peine doit obtenir un succès à un test de Force ou subir 1d6 dégâts."
      }
    ],
    "adversaireEpique": false,
    "deuxTetes": false,
    "source": {
      "livre": "CMP",
      "page": 49
    }
  },
  {
    "nom": "Arachné",
    "kind": "CREATURE",
    "camp": "ennemi",
    "difficulte": 10,
    "descripteur": "Monstre",
    "effroi": null,
    "gabarit": "1",
    "perception": 11,
    "sens": [
      "vision des ombres"
    ],
    "defense": 13,
    "armure": null,
    "bouclier": 0,
    "sante": 20,
    "folie": null,
    "corruption": null,
    "attributs": {
      "force": 10,
      "agilite": 13,
      "intellect": 11,
      "volonte": 10
    },
    "vitesse": 12,
    "deplacements": [
      "grimpeur (forme d’araignée uniquement)"
    ],
    "immunites": {
      "degats": [],
      "afflictions": []
    },
    "traits": [],
    "attaques": [
      {
        "nom": "Lance empoisonnée",
        "type": "melee",
        "portee": null,
        "bonus": 3,
        "avantages": 1,
        "degats": "1d6 plus Poison",
        "extra20": null,
        "allonge": 0,
        "talents": [
          {
            "nom": "Poison",
            "texte": "La cible doit effectuer un test de Force. En cas d’échec, elle subit 1d6 dégâts et devient empoisonnée pendant 1 min. Une créature empoisonnée de cette manière doit obtenir un succès à un test de Force à la fin de chaque round ou subir 1d6 dégâts."
          }
        ]
      },
      {
        "nom": "Crochets",
        "type": "melee",
        "portee": null,
        "bonus": 3,
        "avantages": 1,
        "degats": "1d6 plus Poison",
        "extra20": null,
        "allonge": 0,
        "notes": "forme d’araignée uniquement"
      }
    ],
    "attaquesSpeciales": [],
    "actionsSpeciales": [
      {
        "nom": "Forme d’araignée",
        "texte": "L’arachné peut utiliser une action ou une action déclenchée pour prendre la forme d’une araignée de son Gabarit ou pour reprendre sa forme normale. Jusqu’à ce qu’il utilise à nouveau ce talent, il conserve la dernière forme choisie."
      }
    ],
    "magie": null,
    "finDuRound": [],
    "adversaireEpique": false,
    "deuxTetes": false,
    "source": {
      "livre": "CMP",
      "page": 49
    }
  },
  {
    "nom": "Assassin Arachnoïde",
    "kind": "CREATURE",
    "camp": "ennemi",
    "difficulte": 1,
    "descripteur": "Créature artificielle",
    "effroi": null,
    "gabarit": "1/8",
    "perception": 10,
    "sens": [
      "vision des ténèbres"
    ],
    "defense": 13,
    "armure": null,
    "bouclier": 0,
    "sante": 5,
    "folie": null,
    "corruption": null,
    "attributs": {
      "force": 3,
      "agilite": 13,
      "intellect": 5,
      "volonte": 11
    },
    "vitesse": 10,
    "deplacements": [
      "grimpeur"
    ],
    "immunites": {
      "degats": [
        "maladies",
        "poison"
      ],
      "afflictions": [
        "charme",
        "effraye",
        "empoisonne",
        "endormi",
        "fatigue",
        "malade"
      ],
      "autres": [
        "cumul de Folie"
      ]
    },
    "traits": [
      {
        "nom": "Réservoir à poison",
        "texte": "L’assassin arachnoïde dispose d’un réservoir qui peut contenir une dose de poison. Quand la créature obtient un succès avec un jet d’attaque utilisant ses crochets, elle injecte le poison à la cible."
      }
    ],
    "attaques": [
      {
        "nom": "Crochets",
        "type": "melee",
        "portee": null,
        "bonus": 3,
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
      "livre": "CMP",
      "page": 49
    }
  },
  {
    "nom": "Bestia",
    "kind": "CREATURE",
    "camp": "ennemi",
    "difficulte": 50,
    "descripteur": "Bestia",
    "effroi": null,
    "gabarit": "2",
    "perception": 13,
    "sens": [
      "vision des ombres"
    ],
    "defense": 15,
    "armure": null,
    "bouclier": 0,
    "sante": 40,
    "folie": null,
    "corruption": null,
    "attributs": {
      "force": 15,
      "agilite": 12,
      "intellect": 9,
      "volonte": 11
    },
    "vitesse": 10,
    "deplacements": [
      "grimpeur"
    ],
    "immunites": {
      "degats": [],
      "afflictions": []
    },
    "traits": [],
    "attaques": [
      {
        "nom": "Griffes",
        "type": "melee",
        "portee": null,
        "bonus": 5,
        "avantages": 1,
        "degats": "1d6",
        "extra20": null,
        "allonge": 0
      },
      {
        "nom": "Morsure",
        "type": "melee",
        "portee": null,
        "bonus": 5,
        "avantages": 1,
        "degats": "3d6",
        "extra20": null,
        "allonge": 0
      },
      {
        "nom": "Pierre",
        "type": "distance",
        "portee": "courte",
        "bonus": 5,
        "avantages": 0,
        "degats": "1d6 + 3",
        "extra20": null,
        "allonge": 0,
        "talents": [
          {
            "nom": "Démembrement",
            "texte": "Le bestia attaque deux fois avec ses griffes. Une cible qui subit des dégâts à cause des deux attaques subit 2d6 dégâts supplémentaires."
          }
        ]
      }
    ],
    "attaquesSpeciales": [],
    "actionsSpeciales": [
      {
        "nom": "Saut prodigieux",
        "texte": "Le bestia peut effectuer des sauts de 1d6 + 3 m. Ce déplacement ne déclenche pas d’attaques gratuites."
      }
    ],
    "magie": null,
    "finDuRound": [],
    "adversaireEpique": false,
    "deuxTetes": false,
    "source": {
      "livre": "CMP",
      "page": 50
    }
  },
  {
    "nom": "Brownie",
    "kind": "CREATURE",
    "camp": "ennemi",
    "difficulte": 10,
    "descripteur": "Fée",
    "effroi": null,
    "gabarit": "1/8",
    "perception": 14,
    "sens": [
      "vision des ombres"
    ],
    "defense": 17,
    "armure": null,
    "bouclier": 0,
    "sante": 5,
    "folie": null,
    "corruption": null,
    "attributs": {
      "force": 7,
      "agilite": 17,
      "intellect": 12,
      "volonte": 9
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
        "nom": "Défense contre les sorts",
        "texte": "Les sorts infligent moitié moins de dégâts aux brownies et ces derniers effectuent les tests pour y résister avec 1 avantage. Les jets d’attaque de sorts contre des brownies s’effectuent avec 1 désavantage."
      },
      {
        "nom": "Vulnérabilité au fer",
        "texte": "Un brownie est affaibli tant qu’il est en contact avec du fer."
      }
    ],
    "attaques": [
      {
        "nom": "Aiguille d’os",
        "type": "melee",
        "portee": null,
        "bonus": 7,
        "avantages": 1,
        "degats": "1d3, ou 3d6 à une cible étourdie",
        "extra20": null,
        "allonge": 0
      }
    ],
    "attaquesSpeciales": [
      {
        "nom": "Embrouiller",
        "texte": "Le brownie effectue un jet d’attaque d’Intellect contre l’Intellect d’une créature qu’il peut voir à portée courte. En cas de succès, la cible est étourdie pendant 1 min."
      }
    ],
    "actionsSpeciales": [
      {
        "nom": "Disparition",
        "texte": "Quand une créature rate son jet d’attaque contre la Défense ou l’Agilité d’un brownie, ce dernier peut utiliser une action déclenchée pour devenir invisible et se téléporter vers un espace dégagé à portée courte. Le brownie doit alors attendre 1 min avant de pouvoir à nouveau utiliser cette action."
      }
    ],
    "magie": null,
    "finDuRound": [],
    "adversaireEpique": false,
    "deuxTetes": false,
    "source": {
      "livre": "CMP",
      "page": 51
    }
  },
  {
    "nom": "Centaure",
    "kind": "CREATURE",
    "camp": "ennemi",
    "difficulte": 5,
    "descripteur": "Centaure",
    "effroi": null,
    "gabarit": "2",
    "perception": 10,
    "sens": [],
    "defense": 13,
    "armure": null,
    "bouclier": 1,
    "sante": 25,
    "folie": null,
    "corruption": null,
    "attributs": {
      "force": 13,
      "agilite": 12,
      "intellect": 8,
      "volonte": 11
    },
    "vitesse": 14,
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
        "portee": null,
        "bonus": 3,
        "avantages": 0,
        "degats": "1d6",
        "extra20": null,
        "allonge": 0
      },
      {
        "nom": "Sabots",
        "type": "melee",
        "portee": null,
        "bonus": 3,
        "avantages": 0,
        "degats": "1d6",
        "extra20": null,
        "allonge": 0
      },
      {
        "nom": "Arc long",
        "type": "distance",
        "portee": "longue",
        "bonus": 2,
        "avantages": 0,
        "degats": "1d6 + 1",
        "extra20": null,
        "allonge": 0
      }
    ],
    "attaquesSpeciales": [
      {
        "nom": "Frappe et coups de sabot",
        "texte": "Le centaure attaque avec sa lance et ses sabots. Il effectue chaque jet d’attaque avec 1 désavantage."
      },
      {
        "nom": "Piétiner",
        "texte": "Le centaure se déplace jusqu’à sa Vitesse en ligne droite. S’il entre dans l’espace d’une autre créature, cette dernière doit obtenir un succès à un test d’Agilité ou subir 1d6 dégâts et tomber à terre."
      }
    ],
    "actionsSpeciales": [
      {
        "nom": "Galop",
        "texte": "Le centaure se déplace à trois fois sa Vitesse."
      }
    ],
    "magie": null,
    "finDuRound": [],
    "adversaireEpique": false,
    "deuxTetes": false,
    "source": {
      "livre": "CMP",
      "page": 51
    }
  },
  {
    "nom": "Brute Visqueuse",
    "kind": "CREATURE",
    "camp": "ennemi",
    "difficulte": 100,
    "descripteur": "Plante",
    "effroi": null,
    "gabarit": "2",
    "perception": 10,
    "sens": [
      "aveugle"
    ],
    "defense": 20,
    "armure": null,
    "bouclier": 0,
    "sante": 50,
    "folie": null,
    "corruption": null,
    "attributs": {
      "force": 18,
      "agilite": 10,
      "intellect": 6,
      "volonte": 14
    },
    "vitesse": 6,
    "deplacements": [],
    "immunites": {
      "degats": [],
      "afflictions": [
        "endormi",
        "aveugle",
        "etourdi",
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
        "nom": "Résistance au feu",
        "texte": "Le feu n’inflige que la moitié des dégâts à une brute visqueuse."
      }
    ],
    "attaques": [
      {
        "nom": "Poing",
        "type": "melee",
        "portee": null,
        "bonus": 8,
        "avantages": 1,
        "degats": "3d6",
        "extra20": null,
        "allonge": 0
      }
    ],
    "attaquesSpeciales": [
      {
        "nom": "Attaque frénétique",
        "texte": "La brute visqueuse attaque deux cibles différentes en effectuant chaque attaque avec 1 désavantage."
      }
    ],
    "actionsSpeciales": [],
    "magie": null,
    "finDuRound": [
      {
        "nom": "Projection de pollen",
        "texte": "Si la brute visqueuse n’a pas subi de dégât de feu au cours du round, ses fleurs libèrent un nuage de pollen qui s’étend à partir d’un point dans son espace jusqu’à remplir une sphère de 3 m de rayon. Le pollen obscurcit partiellement la zone et reste 1 round ou jusqu’à ce que le vent le disperse. Chaque créature vivante dans la zone d’effet doit réussir un test de Force ou être affaiblie pendant 1 round."
      }
    ],
    "adversaireEpique": false,
    "deuxTetes": false,
    "source": {
      "livre": "CMP",
      "page": 51
    }
  },
  {
    "nom": "Mog",
    "kind": "CREATURE",
    "camp": "ennemi",
    "difficulte": 25,
    "descripteur": "Monstre",
    "effroi": null,
    "gabarit": "2",
    "perception": 12,
    "sens": [
      "vision des ombres"
    ],
    "defense": 11,
    "armure": null,
    "bouclier": 0,
    "sante": 30,
    "folie": null,
    "corruption": null,
    "attributs": {
      "force": 14,
      "agilite": 11,
      "intellect": 6,
      "volonte": 9
    },
    "vitesse": 8,
    "deplacements": [
      "nageur"
    ],
    "immunites": {
      "degats": [
        "maladies"
      ],
      "afflictions": [
        "malade"
      ]
    },
    "traits": [],
    "attaques": [
      {
        "nom": "Crocs",
        "type": "melee",
        "portee": null,
        "bonus": 3,
        "avantages": 1,
        "degats": "2d6",
        "extra20": "Avaler",
        "allonge": 0,
        "talents": [
          {
            "nom": "Avaler",
            "texte": "Si la cible est plus petite que le mog, ce dernier l’avale. Une créature avalée est vulnérable, se déplace avec le mog et ne peut percevoir autre chose que ce qui se trouve dans le corps du monstre. À la fin de chaque round, la créature avalée subit 1d6 dégâts à cause des fluides digestifs du mog. Quand le mog est neutralisé, il vomit la créature qu’il a avalée. Elle se retrouve à terre dans un espace dégagé à 1d3 m du mog."
          }
        ]
      }
    ],
    "attaquesSpeciales": [
      {
        "nom": "Langue gluante",
        "texte": "Le mog peut utiliser une action ou une action déclenchée à son tour pour utiliser sa langue et attaquer une créature à portée courte. Le mog effectue un jet d’attaque de Force contre l’Agilité de la cible. En cas de succès, la cible est déplacée de 1d6 m vers le mog."
      }
    ],
    "actionsSpeciales": [
      {
        "nom": "Sursaut",
        "texte": "Quand une créature à portée courte du mog effectue un tour rapide, le mog peut utiliser une action déclenchée pour sauter en s’éloignant de 1d6 m de cette créature. Ce déplacement ne déclenche pas d’attaques gratuites."
      }
    ],
    "magie": null,
    "finDuRound": [],
    "adversaireEpique": false,
    "deuxTetes": false,
    "source": {
      "livre": "CMP",
      "page": 52
    }
  },
  {
    "nom": "Roc",
    "kind": "CREATURE",
    "camp": "ennemi",
    "difficulte": 250,
    "descripteur": "Animal",
    "effroi": null,
    "gabarit": "12",
    "perception": 20,
    "sens": [],
    "defense": 16,
    "armure": null,
    "bouclier": 0,
    "sante": 150,
    "folie": null,
    "corruption": null,
    "attributs": {
      "force": 19,
      "agilite": 14,
      "intellect": 7,
      "volonte": 13
    },
    "vitesse": 20,
    "deplacements": [
      "volant"
    ],
    "immunites": {
      "degats": [],
      "afflictions": []
    },
    "traits": [
      {
        "nom": "Lent à terre",
        "texte": "La Vitesse du roc est réduite de moitié quand il ne vole pas."
      }
    ],
    "attaques": [
      {
        "nom": "Serres",
        "type": "melee",
        "portee": null,
        "bonus": 9,
        "avantages": 3,
        "degats": "4d6",
        "extra20": "la cible est saisie",
        "allonge": 0
      },
      {
        "nom": "Bec",
        "type": "melee",
        "portee": null,
        "bonus": 9,
        "avantages": 1,
        "degats": "6d6",
        "extra20": null,
        "allonge": 0,
        "notes": "plus 2 avantages si la cible est saisie"
      }
    ],
    "attaquesSpeciales": [
      {
        "nom": "Piqué",
        "texte": "Le roc vole jusqu’à sa Vitesse maximale et à n’importe quel moment de son déplacement, il effectue une attaque avec ses serres. S’il s’est déplacé d’au moins 10 m avant son attaque, il effectue son jet avec 1 avantage supplémentaire et, en cas de succès, il inflige 2d6 dégâts supplémentaires."
      },
      {
        "nom": "Frénésie d’attaques",
        "texte": "Le roc attaque avec ses serres et son bec."
      }
    ],
    "actionsSpeciales": [],
    "magie": null,
    "finDuRound": [],
    "adversaireEpique": false,
    "deuxTetes": false,
    "source": {
      "livre": "CMP",
      "page": 52
    }
  },
  {
    "nom": "Fobb l’ancien",
    "kind": "CREATURE",
    "camp": "ennemi",
    "difficulte": 25,
    "descripteur": "Halfelin",
    "effroi": null,
    "gabarit": "1/2",
    "perception": 13,
    "sens": [],
    "defense": 8,
    "armure": null,
    "bouclier": 0,
    "sante": 20,
    "folie": null,
    "corruption": null,
    "attributs": {
      "force": 8,
      "agilite": 8,
      "intellect": 13,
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
        "nom": "Chance incroyable",
        "texte": "Chaque fois que Fobb l’Ancien obtient un 1 à un test ou à un jet d’attaque, il peut relancer le d20. Il doit accepter le second résultat même si c’est encore un 1."
      }
    ],
    "attaques": [
      {
        "nom": "Canne",
        "type": "melee",
        "portee": null,
        "bonus": -2,
        "avantages": 0,
        "degats": "1d3",
        "extra20": null,
        "allonge": 0
      }
    ],
    "attaquesSpeciales": [],
    "actionsSpeciales": [
      {
        "nom": "Bonne-Fortune",
        "texte": "Quand une créature à portée courte de Fobb l’Ancien obtient un 1 avec n’importe quel dé, il peut utiliser une action déclenchée pour que cette créature ignore ce résultat et relance le dé."
      },
      {
        "nom": "Courage peu commun",
        "texte": "Quand Fobb l’Ancien est effrayé, il peut utiliser une action déclenchée pour effectuer un test de Volonté. En cas de succès, il se débarrasse de son affliction effrayé."
      }
    ],
    "magie": {
      "puissance": 3,
      "sorts": [
        {
          "tradition": "illusion",
          "nom": "clameur",
          "utilisations": 4
        },
        {
          "tradition": "illusion",
          "nom": "chimère",
          "utilisations": 2
        },
        {
          "tradition": "illusion",
          "nom": "leurre",
          "utilisations": 1
        },
        {
          "tradition": "magicien",
          "nom": "perception de la magie",
          "utilisations": 4
        },
        {
          "tradition": "ombre",
          "nom": "lame du crépuscule",
          "utilisations": 2
        },
        {
          "tradition": "ombre",
          "nom": "ténèbres",
          "utilisations": 2
        },
        {
          "tradition": "ombre",
          "nom": "monstre de l’ombre",
          "utilisations": 1
        }
      ]
    },
    "finDuRound": [],
    "adversaireEpique": false,
    "deuxTetes": false,
    "source": {
      "livre": "CMP",
      "page": 99
    }
  },
  {
    "nom": "Inquisiteur Randolfus",
    "kind": "CREATURE",
    "camp": "ennemi",
    "difficulte": 25,
    "descripteur": "Humain",
    "effroi": null,
    "gabarit": "1",
    "perception": 13,
    "sens": [],
    "defense": 9,
    "armure": null,
    "bouclier": 0,
    "sante": 22,
    "folie": null,
    "corruption": null,
    "attributs": {
      "force": 11,
      "agilite": 9,
      "intellect": 13,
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
        "nom": "Conviction",
        "texte": "Randolfus effectue ses tests de Volonté avec 1 avantage quand il effectue un jet pour résister aux effets des traits effrayant et terrifiant."
      }
    ],
    "attaques": [
      {
        "nom": "Bâton",
        "type": "melee",
        "portee": null,
        "bonus": 1,
        "avantages": 1,
        "degats": "2d6 + 1",
        "extra20": null,
        "allonge": 0
      }
    ],
    "attaquesSpeciales": [],
    "actionsSpeciales": [
      {
        "nom": "Récupération partagée",
        "texte": "Randolfus peut utiliser une action pour soigner 5 points de dégâts. Puis, il choisit une autre créature que lui, située jusqu’à portée courte. Cette cible soigne un nombre de dégâts égal à sa vitesse de guérison. Une fois que Randolfus a utilisé ce talent, il ne peut plus le faire tant qu’il ne s’est pas reposé."
      }
    ],
    "magie": {
      "puissance": 3,
      "sorts": [
        {
          "tradition": "celeste",
          "nom": "rayon incandescent",
          "utilisations": 4
        },
        {
          "tradition": "celeste",
          "nom": "lumière persistante",
          "utilisations": 2
        },
        {
          "tradition": "celeste",
          "nom": "rayons solaires",
          "utilisations": 1
        },
        {
          "tradition": "vie",
          "nom": "soins mineurs",
          "utilisations": 4
        },
        {
          "tradition": "vie",
          "nom": "guérison",
          "utilisations": 2
        },
        {
          "tradition": "vie",
          "nom": "soins modérés",
          "utilisations": 1
        }
      ]
    },
    "finDuRound": [],
    "adversaireEpique": false,
    "deuxTetes": false,
    "source": {
      "livre": "CMP",
      "page": 100
    }
  },
  {
    "nom": "Candice Possédée",
    "kind": "CREATURE",
    "camp": "ennemi",
    "difficulte": 10,
    "descripteur": "Humain",
    "effroi": "terrifiant",
    "gabarit": "1",
    "perception": 11,
    "sens": [
      "vision des ténèbres"
    ],
    "defense": 11,
    "armure": null,
    "bouclier": 0,
    "sante": 12,
    "folie": null,
    "corruption": null,
    "attributs": {
      "force": 12,
      "agilite": 11,
      "intellect": 9,
      "volonte": 8
    },
    "vitesse": 12,
    "deplacements": [],
    "immunites": {
      "degats": [],
      "afflictions": []
    },
    "traits": [
      {
        "nom": "Engendrer un démon",
        "texte": "Quand elle est neutralisée, Candice meurt et donne naissance à un petit démon couvert de sang qui jaillit de son espace et attaque."
      }
    ],
    "attaques": [
      {
        "nom": "Griffes",
        "type": "melee",
        "portee": null,
        "bonus": 2,
        "avantages": 1,
        "degats": "2d6",
        "extra20": null,
        "allonge": 0
      }
    ],
    "attaquesSpeciales": [
      {
        "nom": "Attaque frénétique",
        "texte": "Possédée, Candice attaque deux créatures différentes avec ses griffes et effectue chaque jet d’attaque avec 1 désavantage."
      }
    ],
    "actionsSpeciales": [],
    "magie": {
      "puissance": 1,
      "sorts": [
        {
          "tradition": "enchantement",
          "nom": "envoûtement",
          "utilisations": 2
        },
        {
          "tradition": "enchantement",
          "nom": "charme",
          "utilisations": 1
        },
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
          "tradition": "interdit",
          "nom": "vol de langue",
          "utilisations": 1
        }
      ]
    },
    "finDuRound": [],
    "adversaireEpique": false,
    "deuxTetes": false,
    "source": {
      "livre": "CMP",
      "page": 106
    }
  },
  {
    "nom": "Poing-de-pus",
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
    "defense": 13,
    "armure": "brigandine",
    "bouclier": 0,
    "sante": 25,
    "folie": null,
    "corruption": null,
    "attributs": {
      "force": 15,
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
    "traits": [
      {
        "nom": "Accès de fureur",
        "texte": "Quand Poing-de-Pus subit des dégâts, il effectue son prochain jet d’attaque avant la fin du prochain round avec 1 avantage."
      }
    ],
    "attaques": [
      {
        "nom": "Maillet d’armes",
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
    "actionsSpeciales": [],
    "magie": null,
    "finDuRound": [],
    "adversaireEpique": false,
    "deuxTetes": false,
    "source": {
      "livre": "CMP",
      "page": 128
    }
  },
  {
    "nom": "Porc et Groin",
    "kind": "CREATURE",
    "camp": "ennemi",
    "difficulte": 25,
    "descripteur": "Orc",
    "effroi": null,
    "gabarit": "1",
    "perception": 11,
    "sens": [
      "vision des ténèbres"
    ],
    "defense": 15,
    "armure": "cuir-bouilli",
    "bouclier": 0,
    "sante": 25,
    "folie": null,
    "corruption": null,
    "attributs": {
      "force": 15,
      "agilite": 13,
      "intellect": 10,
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
        "nom": "Accès de fureur",
        "texte": "Quand un orc subit des dégâts, il effectue son prochain jet d’attaque avant la fin du prochain round avec 1 avantage."
      }
    ],
    "attaques": [
      {
        "nom": "Hache de bataille",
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
      "livre": "CMP",
      "page": 131
    }
  },
  {
    "nom": "Croc-sombre",
    "kind": "CREATURE",
    "camp": "ennemi",
    "difficulte": 50,
    "descripteur": "Orc",
    "effroi": null,
    "gabarit": "1",
    "perception": 9,
    "sens": [
      "vision des ombres"
    ],
    "defense": 13,
    "armure": "brigandine",
    "bouclier": 0,
    "sante": 48,
    "folie": null,
    "corruption": null,
    "attributs": {
      "force": 14,
      "agilite": 12,
      "intellect": 8,
      "volonte": 9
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
        "texte": "Quand Croc-Sombre subit des dégâts, il effectue son prochain jet d’attaque avant la fin du prochain round avec 1 avantage."
      }
    ],
    "attaques": [
      {
        "nom": "Grande hache",
        "type": "melee",
        "portee": null,
        "bonus": 3,
        "avantages": 1,
        "degats": "4d6 ou 6d6 avec un jet d’attaque 20+",
        "extra20": null,
        "allonge": 0
      },
      {
        "nom": "Fusil",
        "type": "distance",
        "portee": "longue",
        "bonus": 2,
        "avantages": 2,
        "degats": "4d6 ou 6d6 avec un jet d’attaque 20+",
        "extra20": null,
        "allonge": 0,
        "talents": [
          {
            "nom": "Expert du combat",
            "texte": "Quand Croc-Sombre utilise une action pour attaquer avec une arme, soit il inflige 1d6 dégâts supplémentaires avec cette attaque, soit il effectue une autre attaque contre une cible différente à n’importe quel moment avant la fin de son tour."
          }
        ]
      }
    ],
    "attaquesSpeciales": [],
    "actionsSpeciales": [
      {
        "nom": "Reprendre votre souffle",
        "texte": "Croc-Sombre peut utiliser une action ou une action déclenchée à son tour pour soigner 12 dégâts. Une fois qu’il a utilisé cette action, il ne peut plus le faire tant qu’il ne s’est pas reposé."
      }
    ],
    "magie": null,
    "finDuRound": [],
    "adversaireEpique": false,
    "deuxTetes": false,
    "source": {
      "livre": "CMP",
      "page": 131
    }
  },
  {
    "nom": "Sunionius Roo",
    "kind": "CREATURE",
    "camp": "ennemi",
    "difficulte": 25,
    "descripteur": "Automate",
    "effroi": null,
    "gabarit": "1",
    "perception": 10,
    "sens": [],
    "defense": 14,
    "armure": null,
    "bouclier": 1,
    "sante": 36,
    "folie": null,
    "corruption": null,
    "attributs": {
      "force": 12,
      "agilite": 8,
      "intellect": 11,
      "volonte": 11
    },
    "vitesse": 8,
    "deplacements": [],
    "immunites": {
      "degats": [
        "maladies",
        "poison"
      ],
      "afflictions": [
        "endormi",
        "malade",
        "fatigue",
        "empoisonne"
      ]
    },
    "traits": [
      {
        "nom": "Clef",
        "texte": "Roo a une clef quelque part sur son corps qu’il ne peut atteindre. Si la clef est remontée et qu’elle tourne, l’automate est une créature et il redevient un objet si la clef cesse de tourner. La clef cesse de tourner quand l’automate est neutralisé. Elle cesse également de tourner à la fin d’un round au cours duquel l’automate a obtenu 0 ou moins à un jet d’attaque ou à un test. Tant qu’il est un objet, l’automate ne peut utiliser aucune action, se déplacer, parler ou percevoir son environnement. Toute créature capable d’atteindre l’automate peut utiliser une action pour remonter sa clef ; s’il n’est pas neutralisé, l’automate redevient alors une créature."
      },
      {
        "nom": "Pousser les engrenages",
        "texte": "Roo peut effectuer une action supplémentaire au cours de son tour. À la fin de son tour, lancez 1d6. Sur un résultat impair, il devient un objet à la fin de son tour."
      }
    ],
    "attaques": [
      {
        "nom": "Épée",
        "type": "melee",
        "portee": null,
        "bonus": 2,
        "avantages": 1,
        "degats": "2d6 + 2",
        "extra20": null,
        "allonge": 0
      }
    ],
    "attaquesSpeciales": [],
    "actionsSpeciales": [
      {
        "nom": "Récupération de sort",
        "texte": "Roo peut utiliser une action pour soigner 9 points de dégâts et récupérer une utilisation de l’un de ses sorts. Une fois qu’il a utilisé ce talent, l’automate ne peut plus le faire tant qu’il ne s’est pas reposé."
      }
    ],
    "magie": {
      "puissance": 1,
      "sorts": [
        {
          "tradition": "arcanique",
          "nom": "armure arcanique",
          "utilisations": 2
        },
        {
          "tradition": "arcanique",
          "nom": "vision arcanique",
          "utilisations": 1
        },
        {
          "tradition": "arcanique",
          "nom": "fléchettes infaillibles",
          "utilisations": 1
        },
        {
          "tradition": "interdit",
          "nom": "préjudice",
          "utilisations": 2
        },
        {
          "tradition": "interdit",
          "nom": "vol de langue",
          "utilisations": 1
        },
        {
          "tradition": "necromancie",
          "nom": "emprise spectrale",
          "utilisations": 2
        },
        {
          "tradition": "necromancie",
          "nom": "emprise du tombeau",
          "utilisations": 1
        },
        {
          "tradition": "necromancie",
          "nom": "moisson de l’âme",
          "utilisations": 1
        }
      ]
    },
    "finDuRound": [],
    "adversaireEpique": false,
    "deuxTetes": false,
    "source": {
      "livre": "CMP",
      "page": 132
    },
    "notes": "Défense : naturelle"
  },
  {
    "nom": "Agonie de la Putréfaction",
    "kind": "CREATURE",
    "camp": "ennemi",
    "difficulte": 250,
    "descripteur": "Démon",
    "effroi": "terrifiant",
    "gabarit": "3",
    "perception": 15,
    "sens": [
      "vision véritable"
    ],
    "defense": 19,
    "armure": null,
    "bouclier": 0,
    "sante": 120,
    "folie": null,
    "corruption": null,
    "attributs": {
      "force": 18,
      "agilite": 14,
      "intellect": 13,
      "volonte": 17
    },
    "vitesse": 18,
    "deplacements": [
      "volant"
    ],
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
        "nom": "Défense contre les sorts",
        "texte": "Les sorts infligent moitié dégâts au démon et ce dernier effectue les tests pour y résister avec 1 avantage. Une créature attaquant le démon avec un sort effectue son jet d’attaque avec 1 désavantage."
      },
      {
        "nom": "Ombres démoniaques",
        "texte": "Les zones éclairées sur 4 m autour du démon sont plongées dans l’ombre."
      }
    ],
    "attaques": [
      {
        "nom": "Armes naturelles",
        "type": "melee",
        "portee": null,
        "bonus": 9,
        "avantages": 3,
        "degats": "4d6",
        "extra20": null,
        "allonge": 0
      }
    ],
    "attaquesSpeciales": [
      {
        "nom": "Attaque frénétique",
        "texte": "Le démon attaque deux cibles différentes avec ses armes naturelles et effectue chaque attaque avec 1 désavantage."
      }
    ],
    "actionsSpeciales": [
      {
        "nom": "Pas du Vide",
        "texte": "Le démon utilise une action ou une action déclenchée à son tour pour se téléporter vers un espace qu’il peut voir à portée moyenne. Lancez un d6. Sur un résultat de 1, le démon doit attendre 1 min avant d’utiliser de nouveau Pas du Vide."
      }
    ],
    "magie": {
      "puissance": 3,
      "sorts": [
        {
          "tradition": "destruction",
          "nom": "destruction",
          "utilisations": 4
        },
        {
          "tradition": "destruction",
          "nom": "déchirer",
          "utilisations": 1
        },
        {
          "tradition": "destruction",
          "nom": "fracasser",
          "utilisations": 1
        },
        {
          "tradition": "destruction",
          "nom": "puissance entropique",
          "utilisations": 2
        },
        {
          "tradition": "destruction",
          "nom": "érosion",
          "utilisations": 2
        },
        {
          "tradition": "destruction",
          "nom": "explosion",
          "utilisations": 3
        }
      ]
    },
    "finDuRound": [
      {
        "nom": "Excrétion de larves du Vide",
        "texte": "Le démon excrète des vers blancs qui se transforment en 1d6 - 2 larves du Vide (minimum 0) et apparaissent dans des espaces dégagés à portée d’allonge. Les larves du Vide restent jusqu’à ce qu’elles soient détruites."
      }
    ],
    "adversaireEpique": false,
    "deuxTetes": false,
    "source": {
      "livre": "CMP",
      "page": 135
    },
    "notes": "Défense : naturelle"
  },
  {
    "nom": "Katandramus",
    "kind": "CREATURE",
    "camp": "ennemi",
    "difficulte": 100,
    "descripteur": "Humain",
    "effroi": "effrayant",
    "gabarit": "1",
    "perception": 14,
    "sens": [
      "vision des ténèbres"
    ],
    "defense": 11,
    "armure": null,
    "bouclier": 0,
    "sante": 66,
    "folie": 6,
    "corruption": 10,
    "attributs": {
      "force": 10,
      "agilite": 11,
      "intellect": 14,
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
        "nom": "Détenteur de l’Œil (avec l’Œil du Seigneur Démon)",
        "texte": "Katandramus gagne 1 avantage à ses jets d’attaque effectués quand il utilise un sort d’attaque et il impose 1 désavantage aux tests effectués pour résister aux sorts qu’il lance."
      }
    ],
    "attaques": [
      {
        "nom": "Couteau sacrificiel",
        "type": "melee",
        "portee": null,
        "bonus": 1,
        "avantages": 0,
        "degats": "1d6",
        "extra20": null,
        "allonge": 0
      }
    ],
    "attaquesSpeciales": [],
    "actionsSpeciales": [
      {
        "nom": "Contresort",
        "texte": "Quand une créature que Katandramus peut voir l’attaque avec un sort, il peut utiliser une action déclenchée pour le contrer. La créature qui déclenche cet effet effectue son jet d’attaque avec 1 désavantage et Katandramus effectue le test pour résister avec 1 avantage."
      },
      {
        "nom": "Invocation du Seigneur Démon (avec l’Œil du Seigneur Démon)",
        "texte": "Katandramus libère une rafale d’énergie rouge crépitante dans un rayon de 8 m centré autour d’un point à portée de son allonge. Chaque créature dans la zone d’effet à l’exception de Katandramus doit effectuer un test de Volonté. En cas d’échec, la créature subit 9d6 dégâts et est étourdie et affaiblie pendant 1 min. Si elle réussit son test, elle subit juste la moitié des dégâts."
      },
      {
        "nom": "Récupération de sort supérieure",
        "texte": "Katandramus peut utiliser une action pour soigner 16 dégâts ou regagner deux utilisations de sorts qu’il a dépensées. Une fois qu’il a utilisé cette action, il ne peut plus le faire tant qu’il ne s’est pas reposé."
      }
    ],
    "magie": {
      "puissance": 5,
      "sorts": [
        {
          "tradition": "invocation",
          "nom": "invocation d’objets utiles",
          "utilisations": 6
        },
        {
          "tradition": "invocation",
          "nom": "invocation de petit monstre",
          "utilisations": 3
        },
        {
          "tradition": "invocation",
          "nom": "invocation de destriers",
          "utilisations": 2
        },
        {
          "tradition": "invocation",
          "nom": "invocation de grand monstre",
          "utilisations": 2
        },
        {
          "tradition": "invocation",
          "nom": "invocation de monstre énorme",
          "utilisations": 1
        },
        {
          "tradition": "feu",
          "nom": "souffle de feu",
          "utilisations": 3
        },
        {
          "tradition": "feu",
          "nom": "boule de feu",
          "utilisations": 2
        },
        {
          "tradition": "feu",
          "nom": "lier un génie de flammes",
          "utilisations": 1
        },
        {
          "tradition": "interdit",
          "nom": "préjudice",
          "utilisations": 6
        },
        {
          "tradition": "interdit",
          "nom": "soumission",
          "utilisations": 3
        },
        {
          "tradition": "interdit",
          "nom": "asticots affamés",
          "utilisations": 2
        },
        {
          "tradition": "interdit",
          "nom": "désossage",
          "utilisations": 2
        },
        {
          "tradition": "protection",
          "nom": "site sécurisé",
          "utilisations": 6
        },
        {
          "tradition": "protection",
          "nom": "champ de force",
          "utilisations": 3
        },
        {
          "tradition": "protection",
          "nom": "fuite",
          "utilisations": 3
        },
        {
          "tradition": "protection",
          "nom": "protection contre les sorts",
          "utilisations": 2
        },
        {
          "tradition": "teleportation",
          "nom": "récupération",
          "utilisations": 6
        },
        {
          "tradition": "teleportation",
          "nom": "division",
          "utilisations": 3
        },
        {
          "tradition": "teleportation",
          "nom": "expulsion",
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
      "livre": "CMP",
      "page": 136
    },
    "notes": "Puissance 6 avec l’Œil du Seigneur Démon ; Magie : Feu avec l’Œil du Seigneur Démon"
  },
  {
    "nom": "Frère Sombre",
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
    "sante": 25,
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
        "nom": "Folle certitude",
        "texte": "Quand un cultiste effectue un test ou un jet d’attaque, il peut effectuer son jet avec 1 avantage. En cas d’échec, le cultiste subit 1d6 dégâts."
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
      }
    ],
    "attaquesSpeciales": [],
    "actionsSpeciales": [],
    "magie": null,
    "finDuRound": [],
    "adversaireEpique": false,
    "deuxTetes": false,
    "source": {
      "livre": "CMP",
      "page": 137
    }
  },
  {
    "nom": "Lucrèce",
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
    "sante": 100,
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
        "texte": "Les armes infligent moitié moins de dégâts à Lucrèce."
      },
      {
        "nom": "Vulnérabilité céleste",
        "texte": "Les sorts Célestes infligent le double des dégâts à Lucrèce et cette dernière effectue ses tests pour s’en protéger avec 1 désavantage."
      },
      {
        "nom": "Peur des divinités",
        "texte": "Lucrèce effectue ses jets d’attaque avec 1 désavantage contre une créature portant ou brandissant un symbole sacré."
      },
      {
        "nom": "Apparence humaine",
        "texte": "Lucrèce a une apparence humaine jusqu’à ce qu’elle encaisse des dégâts ou effectue un jet d’attaque ; ses traits se déforment alors pour lui conférer une apparence monstrueuse. Elle conserve cette apparence jusqu’à ce qu’elle utilise une action pour reprendre sa forme humaine. Tant qu’elle paraît humaine, Lucrèce perd le trait terrifiant."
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
        "nom": "Double attaque",
        "texte": "Lucrèce attaque deux fois avec ses griffes."
      }
    ],
    "actionsSpeciales": [
      {
        "nom": "Absorption de sang",
        "texte": "Lucrèce effectue un jet d’attaque de Force contre la Force d’une cible vivante de chair et de sang qu’elle a saisie. En cas de succès, la cible subit 3d6 dégâts et elle est fatiguée jusqu’à ce qu’elle se repose. Lucrèce soigne la même quantité de dégâts. Si la cible est déjà fatiguée à cause de cet effet, elle doit effectuer un test de Volonté. En cas d’échec, elle est à la place charmée jusqu’à ce qu’elle se repose."
      },
      {
        "nom": "Brume fluide",
        "texte": "Quand Lucrèce subit des dégâts, elle peut utiliser une action déclenchée pour se transformer en brume, voler sur une distance égale à sa Vitesse, puis reprendre sa forme normale. Tant qu’elle est sous forme de brume, elle est immunisée à tous les dégâts, ses déplacements ne déclenchent pas d’attaques gratuites et elle peut traverser des ouvertures assez larges pour permettre le passage de l’air, ainsi que des espaces occupés par d’autres créatures."
      }
    ],
    "magie": {
      "puissance": 4,
      "sorts": [
        {
          "tradition": "divination",
          "nom": "indiscrétion",
          "utilisations": 5
        },
        {
          "tradition": "divination",
          "nom": "augure",
          "utilisations": 2
        },
        {
          "tradition": "divination",
          "nom": "localisation",
          "utilisations": 1
        },
        {
          "tradition": "ombre",
          "nom": "lame du crépuscule",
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
        },
        {
          "tradition": "ombre",
          "nom": "éclairs noirs du Royaume des morts",
          "utilisations": 3
        },
        {
          "tradition": "ombre",
          "nom": "sombres portails",
          "utilisations": 4
        }
      ]
    },
    "finDuRound": [
      {
        "nom": "Brûlé par le soleil",
        "texte": "Lucrèce subit 2d6 dégâts si elle se trouve dans une zone éclairée par la lumière du soleil."
      }
    ],
    "adversaireEpique": false,
    "deuxTetes": false,
    "source": {
      "livre": "CMP",
      "page": 137
    },
    "notes": "Gabarit : 1 (vampire)"
  },
  {
    "nom": "Ouvrier Cartul",
    "kind": "CREATURE",
    "camp": "ennemi",
    "difficulte": 1,
    "descripteur": "Monstre",
    "effroi": null,
    "gabarit": "1/2",
    "perception": 10,
    "sens": [
      "vision des ténèbres"
    ],
    "defense": 17,
    "armure": null,
    "bouclier": 0,
    "sante": 5,
    "folie": null,
    "corruption": null,
    "attributs": {
      "force": 11,
      "agilite": 11,
      "intellect": 5,
      "volonte": 10
    },
    "vitesse": 14,
    "deplacements": [
      "grimpeur",
      "tunnelier"
    ],
    "immunites": {
      "degats": [],
      "afflictions": []
    },
    "traits": [],
    "attaques": [
      {
        "nom": "Mandibules",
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
        "nom": "Tunnelier",
        "texte": "Le cartul se déplace à sa Vitesse à travers la terre, le sable ou toute autre substance ayant une consistance similaire. Il laisse un tunnel de 1 m de diamètre derrière lui."
      }
    ],
    "magie": null,
    "finDuRound": [
      {
        "nom": "Retraite",
        "texte": "Si l’ouvrier cartul est capable de bouger, il se déplace de 1d6 m (jusqu’à sa Vitesse) dans une direction déterminée aléatoirement."
      }
    ],
    "adversaireEpique": false,
    "deuxTetes": false,
    "source": {
      "livre": "CMP",
      "page": 141
    },
    "notes": "Défense : naturelle"
  },
  {
    "nom": "Incantateur Cartul",
    "kind": "CREATURE",
    "camp": "ennemi",
    "difficulte": 25,
    "descripteur": "Monstre",
    "effroi": "effrayant",
    "gabarit": "1",
    "perception": 19,
    "sens": [
      "vision des ténèbres"
    ],
    "defense": 19,
    "armure": null,
    "bouclier": 0,
    "sante": 30,
    "folie": null,
    "corruption": null,
    "attributs": {
      "force": 11,
      "agilite": 12,
      "intellect": 14,
      "volonte": 11
    },
    "vitesse": 14,
    "deplacements": [
      "grimpeur",
      "volant"
    ],
    "immunites": {
      "degats": [],
      "afflictions": []
    },
    "traits": [],
    "attaques": [
      {
        "nom": "Mandibules",
        "type": "melee",
        "portee": null,
        "bonus": 2,
        "avantages": 1,
        "degats": "1d6 + 1",
        "extra20": null,
        "allonge": 0
      }
    ],
    "attaquesSpeciales": [],
    "actionsSpeciales": [
      {
        "nom": "Phéromones",
        "texte": "L’incantateur utilise une action ou une action déclenchée à son tour pour projeter une sécrétion par son sphincter jusqu’à un point situé à portée courte. Dans un rayon de 3 m autour de ce point, l’atmosphère est remplie de phéromones qui perdurent jusqu’à la fin du prochain round. Tant que ces phéromones sont actives, chaque cartul dans la zone effectue ses jets d’attaque et ses tests avec 1 avantage. Une fois que l’incantateur a utilisé ses phéromones, il doit attendre 1 min avant de pouvoir recommencer."
      }
    ],
    "magie": {
      "puissance": 2,
      "sorts": [
        {
          "tradition": "destruction",
          "nom": "destruction",
          "utilisations": 3
        },
        {
          "tradition": "destruction",
          "nom": "dissolution",
          "utilisations": 2
        },
        {
          "tradition": "destruction",
          "nom": "érosion",
          "utilisations": 1
        },
        {
          "tradition": "protection",
          "nom": "site sécurisé",
          "utilisations": 3
        },
        {
          "tradition": "protection",
          "nom": "champ de force",
          "utilisations": 1
        }
      ]
    },
    "finDuRound": [],
    "adversaireEpique": false,
    "deuxTetes": false,
    "source": {
      "livre": "CMP",
      "page": 141
    },
    "notes": "Défense : naturelle"
  },
  {
    "nom": "Soldat Cartul",
    "kind": "CREATURE",
    "camp": "ennemi",
    "difficulte": 25,
    "descripteur": "Monstre",
    "effroi": null,
    "gabarit": "1",
    "perception": 15,
    "sens": [
      "vision des ténèbres"
    ],
    "defense": 18,
    "armure": null,
    "bouclier": 0,
    "sante": 25,
    "folie": null,
    "corruption": null,
    "attributs": {
      "force": 13,
      "agilite": 11,
      "intellect": 10,
      "volonte": 12
    },
    "vitesse": 14,
    "deplacements": [
      "grimpeur"
    ],
    "immunites": {
      "degats": [],
      "afflictions": []
    },
    "traits": [],
    "attaques": [
      {
        "nom": "Mandibules",
        "type": "melee",
        "portee": null,
        "bonus": 3,
        "avantages": 1,
        "degats": "2d6",
        "extra20": "Aiguillon",
        "allonge": 0,
        "talents": [
          {
            "nom": "Aiguillon",
            "texte": "La cible doit faire un test d’Agilité avec 1 désavantage. En cas d’échec, elle subit 1d6 dégâts supplémentaires et est empoisonnée pendant 1 min. Si elle est déjà empoisonnée, la cible subit à la place 1d6 dégâts supplémentaires."
          }
        ]
      }
    ],
    "attaquesSpeciales": [],
    "actionsSpeciales": [
      {
        "nom": "Gardien de la colonie",
        "texte": "Quand un cartul à portée courte d’un soldat subit des dégâts, le soldat peut utiliser une action déclenchée pour se déplacer jusqu’à la moitié de sa Vitesse vers la créature ayant déclenché cette réaction."
      }
    ],
    "magie": null,
    "finDuRound": [],
    "adversaireEpique": false,
    "deuxTetes": false,
    "source": {
      "livre": "CMP",
      "page": 141
    },
    "notes": "Défense : naturelle"
  },
  {
    "nom": "Reine Cartule",
    "kind": "CREATURE",
    "camp": "ennemi",
    "difficulte": 100,
    "descripteur": "Monstre",
    "effroi": "terrifiant",
    "gabarit": "8",
    "perception": 20,
    "sens": [
      "aveugle"
    ],
    "defense": 8,
    "armure": null,
    "bouclier": 0,
    "sante": 150,
    "folie": null,
    "corruption": null,
    "attributs": {
      "force": 15,
      "agilite": 1,
      "intellect": 15,
      "volonte": 14
    },
    "vitesse": 1,
    "deplacements": [],
    "immunites": {
      "degats": [],
      "afflictions": [
        "aveugle"
      ],
      "autres": [
        "cumul de Folie"
      ]
    },
    "traits": [
      {
        "nom": "Cri d’agonie",
        "texte": "Si la reine cartule est tuée, chaque cartul dans un rayon de 1,5 km est stupéfait jusqu’à la fin du prochain round et est étourdi pendant 1d6 jours."
      }
    ],
    "attaques": [],
    "attaquesSpeciales": [
      {
        "nom": "Phéromones corrosives",
        "texte": "La reine cartule asperge des phéromones corrosives dans un cône de 6 m de long à partir d’un point à portée de son allonge. Tout ce qui se trouve dans la zone subit 3d6 + 10 dégâts. Chaque créature présente doit effectuer un test d’Agilité et, en cas de réussite, elle ne subit que la moitié des dégâts. Jusqu’à la fin du prochain round, chaque fois qu’un cartul attaque une créature qui a subi des dégâts à cause de cette attaque, il effectue son jet d’attaque avec 1 avantage."
      }
    ],
    "actionsSpeciales": [],
    "magie": {
      "puissance": 3,
      "sorts": [
        {
          "tradition": "destruction",
          "nom": "destruction",
          "utilisations": 4
        },
        {
          "tradition": "destruction",
          "nom": "dissolution",
          "utilisations": 2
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
        },
        {
          "tradition": "destruction",
          "nom": "évaporation",
          "utilisations": 1
        },
        {
          "tradition": "chant",
          "nom": "chant de courage",
          "utilisations": 2
        },
        {
          "tradition": "chant",
          "nom": "chant de bravoure",
          "utilisations": 2
        },
        {
          "tradition": "chant",
          "nom": "chant de terreur",
          "utilisations": 1
        }
      ]
    },
    "finDuRound": [],
    "adversaireEpique": false,
    "deuxTetes": false,
    "source": {
      "livre": "CMP",
      "page": 142
    },
    "notes": "Défense : naturelle"
  },
  {
    "nom": "Titan de Fer",
    "kind": "CREATURE",
    "camp": "ennemi",
    "difficulte": 100,
    "descripteur": "Créature artificielle",
    "effroi": null,
    "gabarit": "5",
    "perception": 10,
    "sens": [
      "vision des ténèbres"
    ],
    "defense": 19,
    "armure": null,
    "bouclier": 0,
    "sante": 120,
    "folie": null,
    "corruption": null,
    "attributs": {
      "force": 17,
      "agilite": 10,
      "intellect": 8,
      "volonte": 14
    },
    "vitesse": 8,
    "deplacements": [],
    "immunites": {
      "degats": [
        "maladies",
        "poison"
      ],
      "afflictions": [
        "endormi",
        "charme",
        "malade",
        "fatigue",
        "effraye",
        "empoisonne"
      ],
      "autres": [
        "cumul de Folie"
      ]
    },
    "traits": [
      {
        "nom": "Mort explosive",
        "texte": "Quand un titan de fer est neutralisé, il meurt instantanément et il explose. La déflagration se propage dans une sphère de 20 m centrée autour d’un point de l’espace qu’il occupait. Tout ce qui se trouve dans la zone subit 6d6 dégâts. Chaque créature présente doit effectuer un test d’Agilité et, en cas de réussite, elle ne subit que la moitié des dégâts."
      }
    ],
    "attaques": [
      {
        "nom": "Poing",
        "type": "melee",
        "portee": null,
        "bonus": 7,
        "avantages": 0,
        "degats": "3d6",
        "extra20": null,
        "allonge": 0
      },
      {
        "nom": "Canon de bras",
        "type": "distance",
        "portee": "longue",
        "bonus": 0,
        "avantages": 2,
        "degats": "3d6",
        "extra20": null,
        "allonge": 0,
        "texte": "Si le total du jet d’attaque est de 0 ou moins, le canon de bras s’enraie jusqu’à ce que le titan de fer utilise une action pour le réactiver."
      }
    ],
    "attaquesSpeciales": [
      {
        "nom": "Double Attaque",
        "texte": "Le titan de fer attaque avec son poing et son canon de bras."
      },
      {
        "nom": "Lance-flammes",
        "texte": "Un gicleur situé dans la poitrine du titan de fer projette des flammes dans un cône de 10 m de long à partir d’un point qu’il peut atteindre. Tout ce qui se trouve dans la zone subit 6d6 dégâts. Chaque créature présente doit effectuer un test d’Agilité et, en cas de réussite, elle ne subit que la moitié des dégâts. Une fois que le titan de fer a utilisé son lance-flammes, il ne peut plus le faire avant la fin du prochain round."
      }
    ],
    "actionsSpeciales": [
      {
        "nom": "Auto-réparation",
        "texte": "Le titan de fer utilise une action ou une action déclenchée à son tour pour soigner 30 points de dégâts. Une fois qu’il a utilisé cette action, il doit attendre 1 h avant de pouvoir de nouveau l’utiliser."
      },
      {
        "nom": "Un titan de fer est un géant de métal de 7,5 m de haut",
        "texte": "Sa poitrine est dotée d’un gicleur d’où s’échappent continuellement des flammes, tandis que son bras gauche se termine par un canon massif alimenté par une ceinture de munitions stockée dans un compartiment d’épaule. Le titan possède une intelligence limitée grâce à l’âme liée à son corps métallique."
      }
    ],
    "magie": null,
    "finDuRound": [],
    "adversaireEpique": false,
    "deuxTetes": false,
    "source": {
      "livre": "CMP",
      "page": 142
    },
    "notes": "Défense : naturelle"
  },
  {
    "nom": "Troupe de Cadavres Animés",
    "kind": "CREATURE",
    "camp": "ennemi",
    "difficulte": 25,
    "descripteur": "Mort-vivant",
    "effroi": "effrayant",
    "gabarit": "3",
    "perception": 5,
    "sens": [
      "vision des ombres"
    ],
    "defense": 8,
    "armure": null,
    "bouclier": 0,
    "sante": 40,
    "folie": null,
    "corruption": null,
    "attributs": {
      "force": 10,
      "agilite": 8,
      "intellect": null,
      "volonte": 15
    },
    "vitesse": 6,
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
    "traits": [
      {
        "nom": "Troupe",
        "texte": "Une troupe subit la moitié des dégâts infligés par des attaques visant des cibles individuelles et le double des dégâts contre des attaques affectant une zone. La troupe agit comme une seule créature, mais compte comme dix créatures pour choisir des cibles. Une troupe effectue ses tests de Force, d’Intellect et de Volonté avec 1 avantage. Les créatures peuvent traverser l’espace occupé par une troupe, mais elles le considèrent comme un terrain difficile. La troupe peut franchir des ouvertures suffisamment larges pour permettre à l’une des créatures qui la constituent de passer et peut traverser des espaces occupés par d’autres créatures."
      },
      {
        "nom": "Dispersion",
        "texte": "Lorsque la foule est neutralisée, elle se disperse et 1d6 cadavres animés apparaissent dans les espaces libres qu’elle occupait auparavant. Ils peuvent alors agir au prochain tour disponible."
      }
    ],
    "attaques": [
      {
        "nom": "Poing",
        "type": "melee",
        "portee": null,
        "bonus": 0,
        "avantages": 2,
        "degats": "1d6 + 1, plus 2d6 dégâts supplémentaires si la troupe n’est pas blessée",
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
        "texte": "Si la troupe n’est pas blessée, chaque créature qui n’est pas une nuée ou une troupe qui se trouve dans l’espace de la troupe ou à 1 m d’elle doit effectuer un jet d’Agilité. En cas d’échec, la créature subit 2d6 dégâts."
      }
    ],
    "adversaireEpique": false,
    "deuxTetes": false,
    "source": {
      "livre": "CMP",
      "page": 142
    }
  },
  {
    "nom": "Déchu",
    "kind": "CREATURE",
    "camp": "ennemi",
    "difficulte": 10,
    "descripteur": "Fée",
    "effroi": "effrayant",
    "gabarit": "1",
    "perception": 13,
    "sens": [
      "vision des ombres"
    ],
    "defense": 14,
    "armure": null,
    "bouclier": 0,
    "sante": 25,
    "folie": 5,
    "corruption": 6,
    "attributs": {
      "force": 10,
      "agilite": 14,
      "intellect": 12,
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
        "texte": "Les sorts infligent moitié moins de dégâts au déchu et ce dernier effectue les tests pour y résister avec 1 avantage. Une créature qui l’attaque avec un sort effectue son jet d’attaque avec 1 désavantage."
      },
      {
        "nom": "Vulnérabilité au fer",
        "texte": "Un déchu est affaibli tant qu’il est en contact avec du fer."
      }
    ],
    "attaques": [
      {
        "nom": "Griffes",
        "type": "melee",
        "portee": null,
        "bonus": 4,
        "avantages": 1,
        "degats": "1d6 + 2 plus Démence de la souillure",
        "extra20": null,
        "allonge": 0
      }
    ],
    "attaquesSpeciales": [
      {
        "nom": "Tâche aveuglante",
        "texte": "Le déchu lance une tache d’ombres mouvantes sur une créature à portée courte. Il effectue un jet d’attaque d’Intellect avec 1 avantage contre l’Agilité de la créature. En cas de succès, la cible est aveuglée. À la fin de chaque round, une créature ainsi affectée doit effectuer un test de Volonté. Sur un échec, elle reçoit 1 Folie. Sur un succès, elle se débarrasse de l’aveuglement. Une fois qu’un déchu a utilisé cette capacité, il ne peut plus le faire avant de s’être reposé."
      }
    ],
    "actionsSpeciales": [],
    "magie": null,
    "finDuRound": [],
    "adversaireEpique": false,
    "deuxTetes": false,
    "source": {
      "livre": "CMP",
      "page": 161
    }
  },
  {
    "nom": "Estren Carabandius",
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
    "folie": 4,
    "corruption": 1,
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
        "texte": "Estren sait toujours quand une créature ne dit pas la vérité."
      },
      {
        "nom": "Fureur du Nouveau Dieu",
        "texte": "Pendant 1 min après avoir lancé un sort Théurgique, Estren fait ses jets d’attaque avec 1 avantage et ses attaques infligent 1d6 dégâts supplémentaires."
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
    "attaquesSpeciales": [
      {
        "nom": "Voix du Nouveau Dieu",
        "texte": "Estren peut utiliser une action ou une action déclenchée pendant son tour pour s’exprimer avec la voix du Nouveau Dieu. Toutes les créatures de son choix situées à portée courte doivent réussir un test de Volonté avec 1 désavantage ou cumuler 1 Folie. Celles qui reçoivent de la Folie ainsi tombent à terre et restent immobilisées jusqu’à ce qu’elles ne soient plus effrayées par ce cumul de Folie. Une fois qu’Estren a utilisé cette attaque spéciale, il doit attendre 1 min avant de recommencer."
      }
    ],
    "actionsSpeciales": [],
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
      "livre": "CMP",
      "page": 163
    }
  },
  {
    "nom": "Makra",
    "kind": "CREATURE",
    "camp": "ennemi",
    "difficulte": 100,
    "descripteur": "Monstre",
    "effroi": "terrifiant",
    "gabarit": "6",
    "perception": 14,
    "sens": [
      "vision des ténèbres"
    ],
    "defense": 14,
    "armure": null,
    "bouclier": 0,
    "sante": 100,
    "folie": null,
    "corruption": 6,
    "attributs": {
      "force": 15,
      "agilite": 12,
      "intellect": 9,
      "volonte": 13
    },
    "vitesse": 12,
    "deplacements": [
      "nageur"
    ],
    "immunites": {
      "degats": [],
      "afflictions": [],
      "autres": [
        "cumul de Folie"
      ]
    },
    "traits": [
      {
        "nom": "Démence du hurlement",
        "texte": "Quand Makra subit des dégâts pour la première fois au cours d’un round, un cri horrifiant s’échappe de ses nombreuses bouches. Chaque créature à portée moyenne doit obtenir un succès à un test de Volonté ou recevoir 1 Folie."
      }
    ],
    "attaques": [
      {
        "nom": "Tentacules",
        "type": "melee",
        "portee": null,
        "bonus": 5,
        "avantages": 1,
        "degats": "1d6 + 2",
        "extra20": null,
        "allonge": 0
      },
      {
        "nom": "Morsure",
        "type": "melee",
        "portee": null,
        "bonus": 5,
        "avantages": 1,
        "degats": "3d6",
        "extra20": null,
        "allonge": 0,
        "notes": "allonge"
      }
    ],
    "attaquesSpeciales": [
      {
        "nom": "Coup de tentacule",
        "texte": "Makra attaque une créature avec ses tentacules. Cette attaque inflige 1d6 dégâts supplémentaires. Une créature qui subit des dégâts suite au coup de tentacule doit réussir un test de Force sinon elle tombe à terre."
      },
      {
        "nom": "Déluge de tentacules",
        "texte": "Makra attaque jusqu’à quatre créatures à portée avec ses tentacules."
      }
    ],
    "actionsSpeciales": [
      {
        "nom": "Soulever sa masse",
        "texte": "Lorsqu’une créature remporte un succès sur un jet d’attaque contre Makra, ce dernier peut utiliser une action déclenchée pour se déplacer de la moitié de sa Vitesse ou pour attaquer avec ses tentacules."
      }
    ],
    "magie": null,
    "finDuRound": [],
    "adversaireEpique": false,
    "deuxTetes": false,
    "source": {
      "livre": "CMP",
      "page": 165
    }
  },
  {
    "nom": "Vol de Goélands Souillés",
    "kind": "CREATURE",
    "camp": "ennemi",
    "difficulte": 25,
    "descripteur": "Animal (nuée)",
    "effroi": null,
    "gabarit": "2",
    "perception": 12,
    "sens": [],
    "defense": 13,
    "armure": null,
    "bouclier": 0,
    "sante": 30,
    "folie": null,
    "corruption": null,
    "attributs": {
      "force": 8,
      "agilite": 13,
      "intellect": 5,
      "volonte": 8
    },
    "vitesse": 10,
    "deplacements": [
      "volant"
    ],
    "immunites": {
      "degats": [],
      "afflictions": [
        "charme",
        "etourdi",
        "assourdi",
        "effraye",
        "saisi",
        "immobilise",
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
        "nom": "Multitude",
        "texte": "Une nuée subit la moitié des dégâts quand un effet utilise un jet d’attaque et le double de dégâts quand il nécessite un test."
      },
      {
        "nom": "Révulsion",
        "texte": "Les créatures qui ne sont pas des nuées sont affaiblies tant qu’elles restent dans l’espace de la nuée ou se trouvent à 1 m d’elle."
      }
    ],
    "attaques": [
      {
        "nom": "Serres souillées",
        "type": "melee",
        "portee": null,
        "bonus": 3,
        "avantages": 1,
        "degats": "1d6 ou 1d3 si la nuée est blessée, plus Répandre la maladie",
        "extra20": null,
        "allonge": 0,
        "texte": "La cible doit réussir un test de Force avec 1 désavantage sinon elle est malade pendant 1 min.",
        "talents": [
          {
            "nom": "Répandre la maladie",
            "texte": "Une créature doit obtenir un succès à un test de Force avec 1 désavantage ou être malade pendant 1 min."
          }
        ]
      }
    ],
    "attaquesSpeciales": [
      {
        "nom": "Crépissage",
        "texte": "Les oiseaux crépissent la zone située sous leur espace de guano corrompu. Toute créature présente dans la zone doit faire un test d’Agilité avec 1 désavantage. Une créature subit 2d6 dégâts et est affaiblie jusqu’à la fin de son prochain tour en cas d’échec, mais subit juste la moitié des dégâts en cas de succès. Si elle a déjà été affaiblie ainsi, elle est aussi malade pendant 1 min. Une fois que le vol a utilisé Crépissage, il ne peut plus le faire pendant 1 min."
      }
    ],
    "actionsSpeciales": [],
    "magie": null,
    "finDuRound": [
      {
        "nom": "Nuée d’animaux",
        "texte": "Toute créature qui n’est pas une nuée et qui se trouve dans l’espace de la nuée ou à 1 m d’elle doit effectuer un test d’Agilité. En cas d’échec, elle subit 1d6 dégâts et elle est ralentie pendant 1 round."
      }
    ],
    "adversaireEpique": false,
    "deuxTetes": false,
    "source": {
      "livre": "CMP",
      "page": 170
    }
  },
  {
    "nom": "Calamar Cracheur",
    "kind": "CREATURE",
    "camp": "ennemi",
    "difficulte": 25,
    "descripteur": "Animal",
    "effroi": "effrayant",
    "gabarit": "1",
    "perception": 12,
    "sens": [],
    "defense": 14,
    "armure": null,
    "bouclier": 0,
    "sante": 25,
    "folie": null,
    "corruption": null,
    "attributs": {
      "force": 15,
      "agilite": 13,
      "intellect": 8,
      "volonte": 10
    },
    "vitesse": 10,
    "deplacements": [
      "nageur"
    ],
    "immunites": {
      "degats": [],
      "afflictions": [
        "effraye"
      ],
      "autres": [
        "cumul de Folie"
      ]
    },
    "traits": [],
    "attaques": [
      {
        "nom": "Bec",
        "type": "melee",
        "portee": null,
        "bonus": 5,
        "avantages": 1,
        "degats": "2d6 + 2",
        "extra20": null,
        "allonge": 0,
        "notes": "seulement contre une cible saisie"
      },
      {
        "nom": "Tentacule crochu",
        "type": "melee",
        "portee": null,
        "bonus": 5,
        "avantages": 1,
        "degats": "1d6 + 2",
        "extra20": "Saisie déchirante",
        "allonge": 2
      }
    ],
    "attaquesSpeciales": [
      {
        "nom": "Saisie déchirante",
        "texte": "La cible est saisie. Si elle est déjà ainsi saisie, elle subit 1d6 + 2 dégâts supplémentaires."
      }
    ],
    "actionsSpeciales": [
      {
        "nom": "Jet d’encre",
        "texte": "Le calamar crache de l’encre dans un cône de 5 m partant d’un point situé dans sa zone d’allonge. Chaque créature dans la zone doit réussir un test d’Agilité sinon elle est aveuglée jusqu’au début de son prochain tour."
      },
      {
        "nom": "Bond",
        "texte": "Le calamar utilise une action, ou une action déclenchée à son tour, pour se projeter dans les airs. Il atterrit jusqu’à 6 m plus loin dans une gerbe d’éclaboussures. Il entraîne avec lui toute créature qu’il a saisie."
      }
    ],
    "magie": null,
    "finDuRound": [],
    "adversaireEpique": false,
    "deuxTetes": false,
    "source": {
      "livre": "CMP",
      "page": 171
    }
  },
  {
    "nom": "Tailleur de Chairs",
    "kind": "CREATURE",
    "camp": "ennemi",
    "difficulte": 50,
    "descripteur": "Moissonneur",
    "effroi": "terrifiant",
    "gabarit": "1",
    "perception": 13,
    "sens": [
      "vision des ombres"
    ],
    "defense": 15,
    "armure": null,
    "bouclier": 0,
    "sante": 50,
    "folie": null,
    "corruption": null,
    "attributs": {
      "force": 13,
      "agilite": 15,
      "intellect": 10,
      "volonte": 13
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
        "nom": "Griffes",
        "type": "melee",
        "portee": null,
        "bonus": 5,
        "avantages": 2,
        "degats": "2d6",
        "extra20": "Écorcher",
        "allonge": 0,
        "talents": [
          {
            "nom": "Écorcher",
            "texte": "Une créature vivante faite de chair et de sang subit 1d6 dégâts supplémentaires et se trouve affaiblie pendant 1 round. Si la créature est déjà affaiblie, elle subit à la place 1d6 dégâts supplémentaires."
          }
        ]
      }
    ],
    "attaquesSpeciales": [],
    "actionsSpeciales": [
      {
        "nom": "Changer de tête",
        "texte": "Quand une créature de chair et de sang est neutralisée suite à une attaque du tailleur de chairs, ce dernier peut utiliser une action déclenchée pour voler son visage. La victime succombe et toutes les créatures qui voient le tailleur de chairs alors qu’elles ne sont pas des moissonneurs doivent réussir un test de Volonté ou recevoir 1 Folie."
      },
      {
        "nom": "Danse effrénée",
        "texte": "Le tailleur de chairs utilise une action ou une action déclenchée à son tour pour se déplacer à sa Vitesse. Ce déplacement ne déclenche pas d’attaques gratuites."
      }
    ],
    "magie": null,
    "finDuRound": [],
    "adversaireEpique": false,
    "deuxTetes": false,
    "source": {
      "livre": "CMP",
      "page": 173
    },
    "notes": "Corruption : 1d3"
  }
]
);
