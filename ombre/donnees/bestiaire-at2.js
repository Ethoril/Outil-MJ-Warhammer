// Fichier généré par `node tools/ombre/extraire-creatures-supplements.mjs AT2` — ne pas modifier à la main.
// Fiches de créatures et PNJ de Atlas du Seigneur Démon vol. 2 (AT2), texte extrait de OSD_07_Atlas_du_Seigneur_demon_Vol_2_web_v0a.txt
// (42 fiches ; page imprimée = page PDF - 2).
// Textes copiés tels quels (espaces normalisées) ; ce que la fiche ne dit pas reste null ou vide.
export const BESTIAIRE_AT2 = Object.freeze(
[
  {
    "nom": "Quinta",
    "kind": "CREATURE",
    "camp": "ennemi",
    "difficulte": 100,
    "descripteur": "Humain",
    "effroi": null,
    "gabarit": "1",
    "perception": 10,
    "sens": [],
    "defense": 16,
    "armure": "ecailles",
    "bouclier": 0,
    "sante": 82,
    "folie": 3,
    "corruption": 1,
    "attributs": {
      "force": 15,
      "agilite": 12,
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
        "nom": "Sanguinaire",
        "texte": "Quinta effectue ses jets d’attaque avec 1 avantage contre des cibles qui ont au moins 1 affliction."
      }
    ],
    "attaques": [
      {
        "nom": "Sabre",
        "type": "melee",
        "portee": null,
        "bonus": 5,
        "avantages": 2,
        "degats": "2d6 + 2",
        "extra20": null,
        "allonge": 0
      },
      {
        "nom": "Pistolet",
        "type": "distance",
        "portee": "courte",
        "bonus": 2,
        "avantages": 2,
        "degats": "3d6",
        "extra20": null,
        "allonge": 0
      },
      {
        "nom": "Dague",
        "type": "melee",
        "portee": "courte",
        "bonus": 5,
        "avantages": 2,
        "degats": "1d3 plus 1d6 plus poison",
        "extra20": null,
        "allonge": 0,
        "talents": [
          {
            "nom": "Poison",
            "texte": "Si la cible est une créature, elle doit obtenir un succès à un test de Force avec 2 désavantages ou subir 3d6 dégâts de poison et devenir empoisonnée pendant 1d6 h. Tant que la cible reste empoisonnée, à la fin de chaque heure elle doit renouveler ce test de Force. Si elle réussit, elle se débarrasse de cette affliction et si elle échoue elle subit à nouveau 3d6 dégâts."
          }
        ]
      }
    ],
    "attaquesSpeciales": [
      {
        "nom": "Double attaque",
        "texte": "Quinta effectue deux attaques avec des armes. Elle peut lancer un sort à la place d’une de ces attaques."
      }
    ],
    "actionsSpeciales": [],
    "magie": {
      "puissance": 2,
      "sorts": [
        {
          "tradition": "combat",
          "nom": "arc de mort",
          "utilisations": 1
        },
        {
          "tradition": "combat",
          "nom": "attaque en puissance",
          "utilisations": 2
        },
        {
          "tradition": "combat",
          "nom": "célérité",
          "utilisations": 3
        },
        {
          "tradition": "illusion",
          "nom": "bonneteau",
          "utilisations": 2
        },
        {
          "tradition": "illusion",
          "nom": "déguisement",
          "utilisations": 3
        }
      ]
    },
    "finDuRound": [],
    "adversaireEpique": false,
    "deuxTetes": false,
    "source": {
      "livre": "AT2",
      "page": 5
    },
    "notes": "Défense : armure d’écailles décorée"
  },
  {
    "nom": "Bête de la Fosse",
    "kind": "CREATURE",
    "camp": "ennemi",
    "difficulte": 50,
    "descripteur": "Monstre",
    "effroi": null,
    "gabarit": "2",
    "perception": 13,
    "sens": [
      "vision des ténèbres"
    ],
    "defense": 13,
    "armure": null,
    "bouclier": 0,
    "sante": 60,
    "folie": null,
    "corruption": null,
    "attributs": {
      "force": 16,
      "agilite": 11,
      "intellect": 8,
      "volonte": 13
    },
    "vitesse": 12,
    "deplacements": [],
    "immunites": {
      "degats": [],
      "afflictions": []
    },
    "traits": [
      {
        "nom": "Clameur de la foule",
        "texte": "Une bête de la fosse effectue ses jets d’attaque avec 1 avantage si elle peut entendre la clameur de la foule."
      }
    ],
    "attaques": [
      {
        "nom": "Crocs",
        "type": "melee",
        "portee": null,
        "bonus": 6,
        "avantages": 1,
        "degats": "4d6",
        "extra20": "Saisir",
        "allonge": 0,
        "talents": [
          {
            "nom": "Démembrement",
            "texte": "Si la cible était une créature, elle doit réussir un test d’Agilité avec 1 désavantage ou subir 1d6 dégâts supplémentaires et être ralentie pendant 1 round."
          },
          {
            "nom": "Saisir",
            "texte": "Si la cible est une créature, la bête de la fosse peut avec son attaque tenter de la saisir."
          }
        ]
      },
      {
        "nom": "Griffes",
        "type": "melee",
        "portee": null,
        "bonus": 6,
        "avantages": 2,
        "degats": "2d6",
        "extra20": "Démembrement",
        "allonge": 0
      }
    ],
    "attaquesSpeciales": [
      {
        "nom": "Attaque frénétique",
        "texte": "La bête de la fosse attaque deux cibles différentes avec ses griffes."
      }
    ],
    "actionsSpeciales": [],
    "magie": null,
    "finDuRound": [],
    "adversaireEpique": false,
    "deuxTetes": false,
    "source": {
      "livre": "AT2",
      "page": 10
    },
    "notes": "Corruption : 1d3"
  },
  {
    "nom": "Hâbleur",
    "kind": "CREATURE",
    "camp": "ennemi",
    "difficulte": 25,
    "descripteur": "Humain",
    "effroi": null,
    "gabarit": "1",
    "perception": 9,
    "sens": [],
    "defense": 16,
    "armure": "ecailles",
    "bouclier": 0,
    "sante": 32,
    "folie": null,
    "corruption": null,
    "attributs": {
      "force": 14,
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
    "traits": [],
    "attaques": [
      {
        "nom": "Épée à deux mains",
        "type": "melee",
        "portee": null,
        "bonus": 4,
        "avantages": 1,
        "degats": "3d6 et le hâbleur peut déplacer la cible d’un maximum de 4 m tout en restant à son contact",
        "extra20": null,
        "allonge": 0
      }
    ],
    "attaquesSpeciales": [],
    "actionsSpeciales": [
      {
        "nom": "Étonnante récupération",
        "texte": "Lorsque le hâbleur est blessé, il peut utiliser une action déclenchée pour soigner 8 points de dégâts et infliger 1d6 points de dégâts supplémentaires à toutes ses attaques pendant 1 round."
      }
    ],
    "magie": null,
    "finDuRound": [
      {
        "nom": "Ça craque de partout",
        "texte": "Une créature saisie par une bête de la fosse doit obtenir un succès à un test de Force ou subir 2d6 dégâts supplémentaires."
      }
    ],
    "adversaireEpique": false,
    "deuxTetes": false,
    "source": {
      "livre": "AT2",
      "page": 10
    },
    "notes": "Folie : 1d3 ; Corruption : 1d3 - 1"
  },
  {
    "nom": "Cogneur Orc",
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
    "defense": 12,
    "armure": null,
    "bouclier": 0,
    "sante": 40,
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
        "texte": "Quand un cogneur orc subit des dégâts, il effectue son prochain jet d’attaque avant la fin du prochain round avec 1 avantage."
      },
      {
        "nom": "Rage",
        "texte": "Tant qu’il est blessé, le cogneur orc effectue des jets d’attaque avec 1 désavantage, mais ses attaques infligent 1d6 points de dégâts supplémentaires."
      }
    ],
    "attaques": [
      {
        "nom": "Ceste",
        "type": "melee",
        "portee": null,
        "bonus": 4,
        "avantages": 2,
        "degats": "2d6",
        "extra20": "Percussion brutale",
        "allonge": 0,
        "talents": [
          {
            "nom": "Percussion brutale",
            "texte": "Si la cible est une créature, elle doit réussir un test de Volonté avec 1 désavantage ou être étourdie pendant 1 round."
          }
        ]
      }
    ],
    "attaquesSpeciales": [
      {
        "nom": "Lame tourbillonnante",
        "texte": "Le hâbleur fait tournoyer son arme autour de lui. Chaque créature dans un rayon de 1 m du hâbleur doit obtenir un succès à un test d’Agilité avec 1 désavantage ou subir 3d6 dégâts et être repoussée de 1 m."
      }
    ],
    "actionsSpeciales": [
      {
        "nom": "Bouge pas, j’arrive",
        "texte": "Si le cogneur orc subit des dégâts à cause d’une arme à distance, il peut utiliser une action déclenchée pour se déplacer jusqu’à deux fois sa Vitesse et tenter de saisir la créature qui déclenche l’action. L’orc impose 2 désavantages aux jets d’attaque des attaques gratuites provoqués par ce déplacement."
      }
    ],
    "magie": null,
    "finDuRound": [],
    "adversaireEpique": false,
    "deuxTetes": false,
    "source": {
      "livre": "AT2",
      "page": 10
    },
    "notes": "Folie : 1d3 ; Corruption : 1d3"
  },
  {
    "nom": "Hérisse",
    "kind": "CREATURE",
    "camp": "ennemi",
    "difficulte": 100,
    "descripteur": "Automate",
    "effroi": null,
    "gabarit": "2",
    "perception": 10,
    "sens": [],
    "defense": 15,
    "armure": null,
    "bouclier": 0,
    "sante": 64,
    "folie": 4,
    "corruption": 1,
    "attributs": {
      "force": 14,
      "agilite": 8,
      "intellect": 10,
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
        "empoisonne",
        "endormi",
        "fatigue",
        "malade"
      ]
    },
    "traits": [
      {
        "nom": "Carcasse hérissée",
        "texte": "Lorsqu’une créature située à moins de 1 m d’Hérisse réussit un jet d’attaque pour l’attaquer avec une arme de mêlée, la créature doit réussir un test d’Agilité ou subir 1d3 points de dégâts."
      },
      {
        "nom": "Clef",
        "texte": "La clef d’Hérisse est dans son dos et il ne peut pas l’atteindre. Si la clef est remontée et qu’elle tourne, Hérisse est une créature, et il redevient un objet si la clef cesse de tourner. La clef cesse de tourner si Hérisse est neutralisé ou si le total d’un de ses jets de dé est de 0 ou moins. En tant qu’objet, Hérisse a une Défense de 5 et une Santé de 20. Les dégâts subis supérieurs à la Santé qu’il avait lorsqu’il était une créature s’appliquent à sa forme d’objet. Il ne peut pas utiliser d’action, marcher, parler, ni percevoir son environnement. Une créature qui peut atteindre Hérisse peut utiliser une action pour tourner la clef ; s’il n’est pas redevenu un objet parce qu’il a été neutralisé, dans ce cas il redevient à nouveau une créature."
      },
      {
        "nom": "Pousser les engrenages",
        "texte": "Hérisse peut effectuer une action supplémentaire au cours de son tour. À la fin de son tour, lancez 1d6. Sur un résultat impair, il devient un objet à la fin de son tour."
      }
    ],
    "attaques": [
      {
        "nom": "Maillet d’armes",
        "type": "melee",
        "portee": null,
        "bonus": 4,
        "avantages": 2,
        "degats": "4d6",
        "extra20": null,
        "allonge": 0
      }
    ],
    "attaquesSpeciales": [],
    "actionsSpeciales": [
      {
        "nom": "Poing fracassant",
        "texte": "Lorsque Hérisse subit des dégâts à cause d’une créature qu’il peut atteindre, il peut utiliser une action déclenchée pour effectuer un jet d’attaque de Force avec 1 avantage contre la créature qui a déclenché l’action. En cas de succès, il touche la cible qui subit 1d6 dégâts et qui tombe à terre."
      }
    ],
    "magie": null,
    "finDuRound": [],
    "adversaireEpique": false,
    "deuxTetes": false,
    "source": {
      "livre": "AT2",
      "page": 10
    }
  },
  {
    "nom": "Fer",
    "kind": "CREATURE",
    "camp": "ennemi",
    "difficulte": 25,
    "descripteur": "Humain",
    "effroi": null,
    "gabarit": "1",
    "perception": 11,
    "sens": [],
    "defense": 15,
    "armure": "mailles",
    "bouclier": 0,
    "sante": 23,
    "folie": null,
    "corruption": null,
    "attributs": {
      "force": 13,
      "agilite": 10,
      "intellect": 11,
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
    "attaquesSpeciales": [
      {
        "nom": "Filet",
        "texte": "Le Fer lance un filet sur une créature de Gabarit 2 ou plus petite située à portée courte ; il effectue un jet d’attaque de Force avec 1 avantage contre l’Agilité de la cible. En cas de succès, le filet touche la cible, qui est alors ralentie. Lorsqu’elle est ralentie ainsi, la cible effectue ses jets d’attaque et ses tests d’Agilité avec 1 désavantage. La cible peut utiliser une action pour soit trancher le filet, soit s’en débarrasser en réussissant un test d’Agilité. Une autre créature peut aussi utiliser une action pour retirer le filet."
      },
      {
        "nom": "Mettre à terre",
        "texte": "Le Fer se déplace jusqu’à la moitié de sa Vitesse puis effectue un jet d’attaque de Force avec 1 avantage contre l’Agilité d’une créature ralentie à portée de son allonge. En cas de succès, la cible tombe à terre et le Fer peut utiliser une action déclenchée pour tenter de la menotter. Il effectue un jet d’attaque de Force avec 1 avantage contre l’Agilité de la cible. En cas de succès, la cible est menottée. Tant qu’elle est menottée, la cible effectue ses jets d’attaque et ses tests nécessitant l’utilisation de ses deux mains avec 2 désavantages."
      }
    ],
    "actionsSpeciales": [],
    "magie": null,
    "finDuRound": [],
    "adversaireEpique": false,
    "deuxTetes": false,
    "source": {
      "livre": "AT2",
      "page": 15
    },
    "notes": "Folie : 1d3 ; Corruption : 1d3"
  },
  {
    "nom": "Capitaine Bâtard",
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
    "defense": 16,
    "armure": "mailles",
    "bouclier": 0,
    "sante": 40,
    "folie": 5,
    "corruption": 3,
    "attributs": {
      "force": 14,
      "agilite": 11,
      "intellect": 9,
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
        "nom": "Accès de fureur",
        "texte": "Quand Bâtard subit des dégâts, il effectue son prochain jet d’attaque avant la fin du prochain round avec 1 avantage."
      }
    ],
    "attaques": [
      {
        "nom": "Hache de bataille",
        "type": "melee",
        "portee": null,
        "bonus": 4,
        "avantages": 2,
        "degats": "2d6 + 2 plus Expert du combat",
        "extra20": null,
        "allonge": 0,
        "talents": [
          {
            "nom": "Expert du combat",
            "texte": "Une fois par round, Bâtard peut soit infliger 1d6 dégâts supplémentaires, soit effectuer une autre attaque avec une arme contre une cible différente à n’importe quel moment avant la fin de son tour."
          }
        ]
      },
      {
        "nom": "Hachette",
        "type": "melee",
        "portee": "courte",
        "bonus": 4,
        "avantages": 2,
        "degats": "2d6 plus Expert du combat",
        "extra20": null,
        "allonge": 0,
        "notes": "portée courte"
      }
    ],
    "attaquesSpeciales": [
      {
        "nom": "Attaque à deux armes",
        "texte": "Bâtard effectue une attaque avec sa hache de bataille et sa hachette."
      }
    ],
    "actionsSpeciales": [],
    "magie": null,
    "finDuRound": [],
    "adversaireEpique": false,
    "deuxTetes": false,
    "source": {
      "livre": "AT2",
      "page": 15
    },
    "notes": "Les 300 Chaînes"
  },
  {
    "nom": "Chaîne",
    "kind": "CREATURE",
    "camp": "ennemi",
    "difficulte": 25,
    "descripteur": "Humain",
    "effroi": null,
    "gabarit": "1",
    "perception": 10,
    "sens": [],
    "defense": 15,
    "armure": null,
    "bouclier": 2,
    "sante": 23,
    "folie": 3,
    "corruption": 0,
    "attributs": {
      "force": 13,
      "agilite": 13,
      "intellect": 10,
      "volonte": 12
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
        "nom": "Lance",
        "type": "melee",
        "portee": null,
        "bonus": 3,
        "avantages": 2,
        "degats": "2d6",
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
        "texte": "La Chaîne attaque avec son grand bouclier. En cas de succès, la Chaîne peut utiliser une action déclenchée pour attaquer avec sa lance en effectuant le jet d’attaque avec 1 avantage et infligeant 1d6 dégâts supplémentaires en cas de succès."
      }
    ],
    "actionsSpeciales": [],
    "magie": null,
    "finDuRound": [],
    "adversaireEpique": false,
    "deuxTetes": false,
    "source": {
      "livre": "AT2",
      "page": 15
    }
  },
  {
    "nom": "Élite de Bronze",
    "kind": "CREATURE",
    "camp": "ennemi",
    "difficulte": 100,
    "descripteur": "Humain",
    "effroi": null,
    "gabarit": "1",
    "perception": 9,
    "sens": [],
    "defense": 19,
    "armure": "plate-et-mailles",
    "bouclier": 2,
    "sante": 45,
    "folie": null,
    "corruption": 1,
    "attributs": {
      "force": 15,
      "agilite": 11,
      "intellect": 9,
      "volonte": 11
    },
    "vitesse": 8,
    "deplacements": [],
    "immunites": {
      "degats": [],
      "afflictions": []
    },
    "traits": [
      {
        "nom": "Addiction à l’élixir",
        "texte": "Tant qu’il est sous l’effet de l’élixir, un membre de l’Élite de bronze est immunisé aux afflictions charmé, fatigué, effrayé et affaibli. De plus, il impose 1 désavantage aux jets d’attaque contre son Intellect et sa Volonté (voir l’encadré « L’élixir » pour plus de détails)."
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
        "nom": "Grand bouclier",
        "type": "melee",
        "portee": null,
        "bonus": 5,
        "avantages": 2,
        "degats": "1d3 plus 2d6",
        "extra20": null,
        "allonge": 0
      }
    ],
    "attaquesSpeciales": [
      {
        "nom": "Double Attaque",
        "texte": "Une Élite de bronze effectue deux attaques avec une arme."
      }
    ],
    "actionsSpeciales": [],
    "magie": null,
    "finDuRound": [],
    "adversaireEpique": false,
    "deuxTetes": false,
    "source": {
      "livre": "AT2",
      "page": 16
    },
    "notes": "Folie : 1d3"
  },
  {
    "nom": "Honorable Cape",
    "kind": "CREATURE",
    "camp": "ennemi",
    "difficulte": 25,
    "descripteur": "Humain",
    "effroi": null,
    "gabarit": "1",
    "perception": 11,
    "sens": [],
    "defense": 15,
    "armure": "mailles",
    "bouclier": 0,
    "sante": 17,
    "folie": null,
    "corruption": null,
    "attributs": {
      "force": 12,
      "agilite": 10,
      "intellect": 11,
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
    "actionsSpeciales": [],
    "magie": null,
    "finDuRound": [],
    "adversaireEpique": false,
    "deuxTetes": false,
    "source": {
      "livre": "AT2",
      "page": 27
    }
  },
  {
    "nom": "Doigt de la Main Noire",
    "kind": "CREATURE",
    "camp": "ennemi",
    "difficulte": 25,
    "descripteur": "Humain",
    "effroi": null,
    "gabarit": "1",
    "perception": 12,
    "sens": [],
    "defense": 14,
    "armure": "cuir-souple",
    "bouclier": 0,
    "sante": 28,
    "folie": null,
    "corruption": null,
    "attributs": {
      "force": 10,
      "agilite": 13,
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
        "nom": "Assassiner",
        "texte": "Lorsqu'une créature surprise ou une créature pour laquelle le Doigt est caché subit des dégâts à cause de l'attaque du Doigt, la créature ciblée doit obtenir un succès à un test de Force ou subir des dégâts égaux à sa Santé."
      },
      {
        "nom": "Attaque sournoise",
        "texte": "Une fois par round, quand le Doigt attaque avec une arme basique ou une arme rapide et qu'il effectue cette attaque avec au moins 1 avantage, il inflige 1d6 dégâts supplémentaires."
      },
      {
        "nom": "Ruse",
        "texte": "Deux fois par round, un Doigt peut effectuer un jet d'attaque ou un test avec 1 avantage. S'il fait un jet d'attaque avec cet avantage, l'attaque inflige 1d6 dégâts supplémentaires."
      },
      {
        "nom": "Saisir l'opportunité",
        "texte": "Une fois par round, quand le total du jet d’attaque du Doigt est au moins de 20 et qu'il est supérieur d'au moins 5 au seuil de difficulté, il peut effectuer un autre tour à n'importe quel moment avant la fin du round."
      },
      {
        "nom": "Sales tours",
        "texte": "L'attaque du Doigt inflige 1d6 dégâts supplémentaires quand il effectue son jet d'attaque avec au moins 1 avantage."
      }
    ],
    "attaques": [
      {
        "nom": "Rapière",
        "type": "melee",
        "portee": null,
        "bonus": 3,
        "avantages": 0,
        "degats": "1d6 + 1 plus Poison",
        "extra20": null,
        "allonge": 0,
        "notes": "Agilité",
        "talents": [
          {
            "nom": "Poison",
            "texte": "Une créature doit obtenir un succès à un test de Force ou être empoisonnée pendant 1 min. Si elle est déjà empoisonnée, la cible subit à la place 1d6 dégâts supplémentaires. À la fin de chaque round, une cible empoisonnée de cette manière doit effectuer un test de Force. En cas d'échec, elle subit 1d6 points de dégâts. Si elle réussit trois fois ce test, elle se débarrasse de l'affliction empoisonné."
          }
        ]
      },
      {
        "nom": "Long couteau",
        "type": "melee",
        "portee": null,
        "bonus": 3,
        "avantages": 0,
        "degats": "1d6 plus Poison",
        "extra20": null,
        "allonge": 0,
        "notes": "Agilité"
      },
      {
        "nom": "Arbalète",
        "type": "distance",
        "portee": "longue",
        "bonus": 3,
        "avantages": 0,
        "degats": "2d6 plus Poison",
        "extra20": null,
        "allonge": 0,
        "notes": "Agilité"
      }
    ],
    "attaquesSpeciales": [],
    "actionsSpeciales": [
      {
        "nom": "Habile récupération",
        "texte": "Le Doigt peut utiliser une action pour se soigner de 7 points de dégâts et se déplace jusqu'à la moitié de sa Vitesse. Une fois qu'il a utilisé Habile récupération, il ne peut plus le faire tant qu'il n'a pas terminé une période de repos."
      },
      {
        "nom": "Réflexes rapides",
        "texte": "Le Doigt peut utiliser une action déclenchée à son tour pour se cacher ou battre en retraite."
      }
    ],
    "magie": null,
    "finDuRound": [],
    "adversaireEpique": false,
    "deuxTetes": false,
    "source": {
      "livre": "AT2",
      "page": 28
    }
  },
  {
    "nom": "Clasta",
    "kind": "CREATURE",
    "camp": "ennemi",
    "difficulte": 50,
    "descripteur": "Monstre",
    "effroi": "terrifiant",
    "gabarit": "1",
    "perception": 14,
    "sens": [
      "vision des ombres"
    ],
    "defense": 11,
    "armure": null,
    "bouclier": 0,
    "sante": 60,
    "folie": null,
    "corruption": 6,
    "attributs": {
      "force": 13,
      "agilite": 11,
      "intellect": 14,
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
        "nom": "Défense contre les sorts",
        "texte": "Les sorts infligent moitié moins de dégâts à Clasta et celle-ci effectue les tests pour y résister avec 1 avantage. Quand une créature l’attaque avec un sort, elle impose 1 désavantage à son jet d’attaque."
      },
      {
        "nom": "Désir du cœur",
        "texte": "Tant qu’elle n’est pas blessée, Clasta se montre à quiconque peut la voir sous la forme d’une personne désirée, de confiance ou amicale. Elle perd le trait terrifiant lorsqu’elle prend une telle apparence."
      }
    ],
    "attaques": [
      {
        "nom": "Griffes",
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
        "nom": "Attirance séduisante",
        "texte": "Clasta utilise une action ou une action déclenchée pendant son tour, pour séduire une créature à portée moyenne qu’elle peut voir. Elle effectue un jet d’attaque d’Intellect contre la Volonté de la cible. Celle-ci est charmée en cas de succès. Tant qu’elle est charmée de cette manière, elle doit réussir un test de Volonté quand arrive son tour. En cas d’échec, elle est forcée d’utiliser une action pour se précipiter vers Clasta et ne s’arrête que quand elle se trouve à portée de son allonge. Si la cible se trouve déjà à portée de son allonge, elle devient stupéfaite jusqu’à la fin du round. Chaque fois que la cible subit des dégâts ou cumule de la Folie, elle peut faire un test de Volonté avec 1 désavantage et supprimer l’affliction charmé dont elle est victime en cas de succès. Une cible qui a réussi à supprimer l’affliction charmé dont elle est victime ou contre laquelle Clasta a raté un jet d’attaque ne peut plus être affectée par l’Attirance séduisante de la sorcière tant qu’elle ne s’est pas reposée."
      },
      {
        "nom": "Double attaque",
        "texte": "Clasta attaque deux fois avec ses griffes. Elle peut lancer un sort à la place d’une de ces attaques."
      }
    ],
    "actionsSpeciales": [
      {
        "nom": "Appeler les serviteurs misérables",
        "texte": "Clasta utilise une action pour faire apparaître 1d3+1 petits monstres avec le trait terrifiant dans des espaces dégagés à portée courte. Ils restent pendant 1 h ou jusqu’à ce qu’ils soient neutralisés, auquel cas ils se dissolvent en petits tas de gelée malodorante. Les monstres attaquent dès que possible les ennemis de Clasta quand viennent leur tour. Quand Clasta a utilisé son pouvoir Appeler les serviteurs misérables, elle doit s’être reposée avant de pouvoir le réutiliser."
      }
    ],
    "magie": {
      "puissance": 3,
      "sorts": [
        {
          "tradition": "malediction",
          "nom": "douleur",
          "utilisations": 2
        },
        {
          "tradition": "malediction",
          "nom": "métamorphose porcine",
          "utilisations": 1
        },
        {
          "tradition": "malediction",
          "nom": "variole",
          "utilisations": 4
        },
        {
          "tradition": "malediction",
          "nom": "vulnérabilité",
          "utilisations": 1
        },
        {
          "tradition": "interdit",
          "nom": "désir envolé",
          "utilisations": 1
        },
        {
          "tradition": "interdit",
          "nom": "occultation de la vision",
          "utilisations": 1
        },
        {
          "tradition": "interdit",
          "nom": "préjudice",
          "utilisations": 4
        },
        {
          "tradition": "interdit",
          "nom": "soumission",
          "utilisations": 2
        }
      ]
    },
    "finDuRound": [],
    "adversaireEpique": false,
    "deuxTetes": false,
    "source": {
      "livre": "AT2",
      "page": 37
    }
  },
  {
    "nom": "Vérité Flent",
    "kind": "CREATURE",
    "camp": "ennemi",
    "difficulte": 10,
    "descripteur": "Humain",
    "effroi": null,
    "gabarit": "1",
    "perception": 12,
    "sens": [],
    "defense": 15,
    "armure": "brigandine",
    "bouclier": 0,
    "sante": 30,
    "folie": 6,
    "corruption": 3,
    "attributs": {
      "force": 12,
      "agilite": 11,
      "intellect": 11,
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
        "nom": "Long couteau",
        "type": "melee",
        "portee": null,
        "bonus": 2,
        "avantages": 1,
        "degats": "2d6",
        "extra20": null,
        "allonge": 0
      },
      {
        "nom": "Arc long",
        "type": "distance",
        "portee": "longue",
        "bonus": 1,
        "avantages": 1,
        "degats": "2d6+1",
        "extra20": null,
        "allonge": 0
      }
    ],
    "attaquesSpeciales": [],
    "actionsSpeciales": [
      {
        "nom": "Ordre vicieux",
        "texte": "Vérité Flent peut utiliser une action ou une action déclenchée pendant son tour pour donner un ordre à une créature amicale qui peut l’entendre. La cible effectue son prochain jet d’attaque avant la fin du round avec 1 avantage et si le total de son jet d’attaque est de 20 ou plus, l’attaque inflige 1d6 dégâts supplémentaires. Si le jet d’attaque échoue, la cible gagne 1 Folie."
      }
    ],
    "magie": null,
    "finDuRound": [],
    "adversaireEpique": false,
    "deuxTetes": false,
    "source": {
      "livre": "AT2",
      "page": 38
    }
  },
  {
    "nom": "Garde des Ruines",
    "kind": "CREATURE",
    "camp": "ennemi",
    "difficulte": 10,
    "descripteur": "Humain",
    "effroi": null,
    "gabarit": "1",
    "perception": 11,
    "sens": [
      "Vigilance"
    ],
    "defense": 15,
    "armure": "cuir-bouilli",
    "bouclier": 0,
    "sante": 24,
    "folie": null,
    "corruption": 0,
    "attributs": {
      "force": 10,
      "agilite": 13,
      "intellect": 11,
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
        "nom": "Discret",
        "texte": "Un garde des Ruines effectue ses tests d’Agilité pour se cacher ou se déplacer discrètement avec 1 avantage."
      },
      {
        "nom": "Vigilance",
        "texte": "Un garde des Ruines effectue ses tests de Perception avec 1 avantage et ne peut pas être surpris tant qu’il n’est pas inconscient."
      }
    ],
    "attaques": [
      {
        "nom": "Lance",
        "type": "melee",
        "portee": "courte",
        "bonus": 3,
        "avantages": 2,
        "degats": "2d6",
        "extra20": null,
        "allonge": 0
      },
      {
        "nom": "Arc",
        "type": "distance",
        "portee": "longue",
        "bonus": 3,
        "avantages": 2,
        "degats": "2d6",
        "extra20": null,
        "allonge": 0
      }
    ],
    "attaquesSpeciales": [
      {
        "nom": "Escarmouche",
        "texte": "Un garde des Ruines se déplace jusqu’à la moitié de sa Vitesse sans déclencher d’attaque gratuite. À n’importe quel moment durant ce déplacement, il peut porter une attaque qui inflige 1d6 dégâts supplémentaires."
      }
    ],
    "actionsSpeciales": [],
    "magie": null,
    "finDuRound": [],
    "adversaireEpique": false,
    "deuxTetes": false,
    "source": {
      "livre": "AT2",
      "page": 40
    },
    "notes": "Folie : 1d3-1 ; L’abbaye du Soleil couchant"
  },
  {
    "nom": "Disciple Radieux",
    "kind": "CREATURE",
    "camp": "ennemi",
    "difficulte": 10,
    "descripteur": "Humain",
    "effroi": null,
    "gabarit": "1",
    "perception": 8,
    "sens": [],
    "defense": 11,
    "armure": null,
    "bouclier": 0,
    "sante": 32,
    "folie": null,
    "corruption": null,
    "attributs": {
      "force": 12,
      "agilite": 11,
      "intellect": 8,
      "volonte": 9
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
        "nom": "Fléau",
        "type": "melee",
        "portee": null,
        "bonus": 2,
        "avantages": 1,
        "degats": "2d6+2",
        "extra20": null,
        "allonge": 0
      }
    ],
    "attaquesSpeciales": [
      {
        "nom": "Frappe du détraqué",
        "texte": "Le disciple radiant attaque avec une arme de mêlée en effectuant son jet d’attaque avec 2 avantages et en infligeant 2d6 dégâts supplémentaires. Le disciple gagne ensuite 1 Folie. Si la cible est neutralisée par cette attaque, le disciple radieux peut utiliser à nouveau Frappe du détraqué dans le cadre de la même action. Une fois que le disciple radieux a utilisé Frappe du détraqué, il doit attendre 1 min avant de pouvoir la réutiliser."
      }
    ],
    "actionsSpeciales": [
      {
        "nom": "Lucidité dans la démence",
        "texte": "Lorsque le disciple radieux devient effrayé, il peut utiliser une action déclenchée pour supprimer cette affliction."
      }
    ],
    "magie": null,
    "finDuRound": [
      {
        "nom": "Démence paralysante",
        "texte": "Lancez un d6. Sur un 1, le disciple radieux est étourdi jusqu’à la fin du prochain round."
      }
    ],
    "adversaireEpique": false,
    "deuxTetes": false,
    "source": {
      "livre": "AT2",
      "page": 41
    },
    "notes": "Folie : d6+1 ; Corruption : d3-1"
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
        "dégâts"
      ],
      "afflictions": [],
      "autres": [
        "Folie",
        "afflictions"
      ]
    },
    "traits": [
      {
        "nom": "Insubstantiel",
        "texte": "Une apparition peut traverser des créatures et des objets solides. Elle ignore les effets des terrains difficiles en ce qui concerne le déplacement."
      },
      {
        "nom": "Répétition du passé",
        "texte": "Une apparition répète les mêmes tâches qu’elle accomplissait de son vivant. Elle ne peut pas détecter la présence des créatures autres que des esprits ni remarquer des changements dans son environnement."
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
      "livre": "AT2",
      "page": 45
    },
    "notes": "Gabarit : 1 ou 1/2"
  },
  {
    "nom": "Reine des Os",
    "kind": "CREATURE",
    "camp": "ennemi",
    "difficulte": 250,
    "descripteur": "Humain",
    "effroi": "effrayant",
    "gabarit": "1",
    "perception": 15,
    "sens": [
      "vision des ombres"
    ],
    "defense": 14,
    "armure": null,
    "bouclier": 0,
    "sante": 75,
    "folie": 6,
    "corruption": 5,
    "attributs": {
      "force": 11,
      "agilite": 12,
      "intellect": 15,
      "volonte": 14
    },
    "vitesse": 12,
    "deplacements": [],
    "immunites": {
      "degats": [],
      "afflictions": [],
      "autres": [
        "sorts offensifs de Mort",
        "de Nécromancie"
      ]
    },
    "traits": [
      {
        "nom": "Défense contre les sorts",
        "texte": "La Reine des Os ne subit que la moitié des dégâts des sorts. Quand une créature l’attaque avec un sort, elle impose 1 désavantage à son jet d’attaque et effectue le test pour y résister avec 1 avantage."
      },
      {
        "nom": "Génération d’ombre",
        "texte": "Si la Reine des Os meurt, une ombre avec une Santé doublée surgit de son corps après 1 round et joue son premier tour dès qu’elle en a l’occasion."
      },
      {
        "nom": "Sombre maîtrise",
        "texte": "Quand la Reine des Os attaque avec un sort de Mort ou de Nécromancie, celui-ci inflige 2d6 dégâts supplémentaires, elle effectue le jet d’attaque avec 1 avantage et impose 1 désavantage aux tests effectués pour y résister."
      }
    ],
    "attaques": [
      {
        "nom": "Rasoir",
        "type": "melee",
        "portee": null,
        "bonus": 2,
        "avantages": 2,
        "degats": "3d6 plus Saignée",
        "extra20": null,
        "allonge": 0,
        "talents": [
          {
            "nom": "Saignée",
            "texte": "Si l’attaque de Rasoir est réussie et que la cible est une créature de chair et de sang, elle doit réussir un test d’Agilité ou commencer à saigner. Elle subit 1d6 dégâts à la fin de chaque round. La cible peut arrêter l’hémorragie en utilisant une action pour étancher la blessure ou en soignant n’importe quel montant de dégâts."
          }
        ]
      }
    ],
    "attaquesSpeciales": [
      {
        "nom": "Étreinte d’ombre",
        "texte": "La reine des Os fait un geste vers une créature vivante à portée moyenne et effectue un jet d’attaque d’Intellect contre l’Agilité de la cible. Une main d’ombre vole vers la cible et s’enfonce dans son corps en cas de jet d’attaque réussi. Une cible frappée par la main subit 3d6 dégâts et doit réussir un test de Force ou être fatiguée pendant 1 min."
      },
      {
        "nom": "Siphon de sang",
        "texte": "La Reine des Os peut utiliser une action, ou une action déclenchée à son tour, pour désigner une créature qui saigne à cause de son attaque de Rasoir. La cible subit 3d6 dégâts alors que le sang jaillit de la plaie et vole vers la reine pour la nourrir. La Reine des Os guérit d’un montant de dégâts égal à celui subi par la cible."
      }
    ],
    "actionsSpeciales": [
      {
        "nom": "Laquais morts-vivants",
        "texte": "La Reine des Os réanime jusqu’à deux cadavres à portée courte qui se relèvent en devenant des cadavres animés. Le cadavre est amical envers elle et obéit à ses ordres mentaux. La Reine des Os ne peut pas avoir plus de six cadavres animés créés grâce à cette action spéciale en même temps."
      }
    ],
    "magie": {
      "puissance": 5,
      "sorts": [
        {
          "tradition": "mort",
          "nom": "arrêt du cœur",
          "utilisations": 1
        },
        {
          "tradition": "mort",
          "nom": "brume mortelle",
          "utilisations": 4
        },
        {
          "tradition": "mort",
          "nom": "décomposition",
          "utilisations": 2
        },
        {
          "tradition": "mort",
          "nom": "drain de vie",
          "utilisations": 3
        },
        {
          "tradition": "mort",
          "nom": "festin des âmes",
          "utilisations": 2
        },
        {
          "tradition": "mort",
          "nom": "toucher mortel",
          "utilisations": 6
        },
        {
          "tradition": "necromancie",
          "nom": "armée des morts",
          "utilisations": 1
        },
        {
          "tradition": "necromancie",
          "nom": "crâne hurlant",
          "utilisations": 2
        },
        {
          "tradition": "necromancie",
          "nom": "emprise du tombeau",
          "utilisations": 3
        },
        {
          "tradition": "necromancie",
          "nom": "emprise spectrale",
          "utilisations": 6
        },
        {
          "tradition": "necromancie",
          "nom": "fracture",
          "utilisations": 2
        },
        {
          "tradition": "necromancie",
          "nom": "moisson de l’âme",
          "utilisations": 3
        },
        {
          "tradition": "necromancie",
          "nom": "puits de sombre puissance",
          "utilisations": 2
        },
        {
          "tradition": "necromancie",
          "nom": "sceau des portes du Royaume des morts",
          "utilisations": 1
        }
      ]
    },
    "finDuRound": [
      {
        "nom": "Adversaire épique",
        "texte": "Lancez 1d3+1 pour déterminer le nombre d’actions de la Reine des Os au prochain round. Elle peut les utiliser au cours de n’importe quel tour et peut le faire avant que ses ennemis agissent. À chaque fois qu’elle utilise une action, elle peut se déplacer jusqu’à sa Vitesse maximale avant ou après cette action."
      },
      {
        "nom": "Présence fatale",
        "texte": "La Reine des Os peut forcer chaque créature vivante de son choix à portée courte à effectuer un test de Force. Une créature qui échoue subit 1d6 dégâts. Une créature neutralisée par ces dégâts meurt et se relève 1 round plus tard sous forme de cadavre animé qui obéit à ses ordres."
      },
      {
        "nom": "Récupération épique",
        "texte": "La Reine des Os se débarrasse d’une affliction dont elle est victime."
      }
    ],
    "adversaireEpique": true,
    "deuxTetes": false,
    "source": {
      "livre": "AT2",
      "page": 46
    },
    "notes": "Magie : Mort voir le Compagnon du Seigneur Démon ; VÊTEMENT DU NÉCROMANCIEN"
  },
  {
    "nom": "Consort Yerath",
    "kind": "CREATURE",
    "camp": "ennemi",
    "difficulte": 10,
    "descripteur": "Yerath",
    "effroi": null,
    "gabarit": "1",
    "perception": 10,
    "sens": [],
    "defense": 15,
    "armure": null,
    "bouclier": 2,
    "sante": 31,
    "folie": 0,
    "corruption": 0,
    "attributs": {
      "force": 12,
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
        "bonus": 2,
        "avantages": 1,
        "degats": "2d6+2",
        "extra20": null,
        "allonge": 0
      },
      {
        "nom": "Grand bouclier",
        "type": "melee",
        "portee": null,
        "bonus": 2,
        "avantages": 1,
        "degats": "1d3 plus 1d6",
        "extra20": null,
        "allonge": 0
      }
    ],
    "attaquesSpeciales": [
      {
        "nom": "Musc",
        "texte": "Le consort peut utiliser une action, ou une action déclenchée à son tour, pour pulvériser du musc dans un cube de 1 m d’arête à partir d’un point à portée de son allonge. Chaque créature dans ce cube doit réussir un test de Force ou être affaiblie pendant 1 round. Une fois que le consort a utilisé son musc, il doit attendre 1 min avant de pouvoir le réutiliser."
      }
    ],
    "actionsSpeciales": [
      {
        "nom": "Voleter",
        "texte": "Le consort déploie ses ailes. Il peut se déplacer en volant de la moitié de sa Vitesse jusqu’à la fin du round."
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
          "nom": "attaque en puissance",
          "utilisations": 2
        },
        {
          "tradition": "combat",
          "nom": "attaque étourdissante",
          "utilisations": 2
        },
        {
          "tradition": "combat",
          "nom": "célérité",
          "utilisations": 3
        },
        {
          "tradition": "combat",
          "nom": "impact massif",
          "utilisations": 1
        }
      ]
    },
    "finDuRound": [],
    "adversaireEpique": false,
    "deuxTetes": false,
    "source": {
      "livre": "AT2",
      "page": 47
    }
  },
  {
    "nom": "Éclaireur Yerath",
    "kind": "CREATURE",
    "camp": "ennemi",
    "difficulte": 1,
    "descripteur": "Yerath",
    "effroi": null,
    "gabarit": "1",
    "perception": 11,
    "sens": [],
    "defense": 12,
    "armure": null,
    "bouclier": 0,
    "sante": 11,
    "folie": 0,
    "corruption": 0,
    "attributs": {
      "force": 9,
      "agilite": 11,
      "intellect": 10,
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
        "portee": null,
        "bonus": 1,
        "avantages": 0,
        "degats": "1d6",
        "extra20": null,
        "allonge": 0
      }
    ],
    "attaquesSpeciales": [
      {
        "nom": "Musc",
        "texte": "L’éclaireur peut utiliser une action, ou une action déclenchée à son tour, pour pulvériser du musc dans un cube de 1 m d’arête à partir d’un point à portée de son allonge. Chaque créature dans ce cube doit réussir un test de Force ou être affaiblie pendant 1 round. Une fois que l’éclaireur a utilisé son musc, il doit attendre 1 min avant de pouvoir le réutiliser."
      }
    ],
    "actionsSpeciales": [
      {
        "nom": "Voleter",
        "texte": "L’éclaireur déploie ses ailes. Il peut se déplacer en volant de la moitié de sa Vitesse jusqu’à la fin du round."
      }
    ],
    "magie": null,
    "finDuRound": [],
    "adversaireEpique": false,
    "deuxTetes": false,
    "source": {
      "livre": "AT2",
      "page": 47
    }
  },
  {
    "nom": "Ouvrier Yerath",
    "kind": "CREATURE",
    "camp": "ennemi",
    "difficulte": 1,
    "descripteur": "Yerath",
    "effroi": null,
    "gabarit": "1",
    "perception": 10,
    "sens": [],
    "defense": 12,
    "armure": null,
    "bouclier": 0,
    "sante": 11,
    "folie": 0,
    "corruption": 0,
    "attributs": {
      "force": 11,
      "agilite": 10,
      "intellect": 10,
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
        "nom": "Massue",
        "type": "melee",
        "portee": null,
        "bonus": 1,
        "avantages": 0,
        "degats": "1d6",
        "extra20": null,
        "allonge": 0
      }
    ],
    "attaquesSpeciales": [
      {
        "nom": "Musc",
        "texte": "L’ouvrier peut utiliser une action, ou une action déclenchée à son tour, pour pulvériser du musc dans un cube de 1 m d’arête à partir d’un point à portée de son allonge. Chaque créature dans ce cube doit réussir un test de Force ou être affaiblie pendant 1 round. Une fois que l’ouvrier a utilisé son musc, il doit attendre 1 min avant de pouvoir le réutiliser."
      }
    ],
    "actionsSpeciales": [
      {
        "nom": "Voleter",
        "texte": "L’ouvrier déploie ses ailes. Il peut se déplacer en volant de la moitié de sa Vitesse jusqu’à la fin du round."
      }
    ],
    "magie": null,
    "finDuRound": [],
    "adversaireEpique": false,
    "deuxTetes": false,
    "source": {
      "livre": "AT2",
      "page": 48
    }
  },
  {
    "nom": "Soldat Yerath",
    "kind": "CREATURE",
    "camp": "ennemi",
    "difficulte": 1,
    "descripteur": "Yerath",
    "effroi": null,
    "gabarit": "1",
    "perception": 10,
    "sens": [],
    "defense": 14,
    "armure": null,
    "bouclier": 1,
    "sante": 16,
    "folie": 0,
    "corruption": 0,
    "attributs": {
      "force": 11,
      "agilite": 10,
      "intellect": 10,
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
        "nom": "Épée",
        "type": "melee",
        "portee": null,
        "bonus": 1,
        "avantages": 1,
        "degats": "1d6+2",
        "extra20": null,
        "allonge": 0
      }
    ],
    "attaquesSpeciales": [
      {
        "nom": "Musc",
        "texte": "Le soldat peut utiliser une action, ou une action déclenchée à son tour, pour pulvériser du musc dans un cube de 1 m d’arête à partir d’un point à portée de son allonge. Chaque créature dans ce cube doit réussir un test de Force ou être affaiblie pendant 1 round. Une fois que le soldat a utilisé son musc, il doit attendre 1 min avant de pouvoir le réutiliser."
      }
    ],
    "actionsSpeciales": [
      {
        "nom": "Voleter",
        "texte": "Le soldat déploie ses ailes. Il peut se déplacer en volant de la moitié de sa Vitesse jusqu’à la fin du round."
      }
    ],
    "magie": null,
    "finDuRound": [],
    "adversaireEpique": false,
    "deuxTetes": false,
    "source": {
      "livre": "AT2",
      "page": 48
    }
  },
  {
    "nom": "Dame Eryn Béatra",
    "kind": "CREATURE",
    "camp": "ennemi",
    "difficulte": 100,
    "descripteur": "Humain",
    "effroi": null,
    "gabarit": "1",
    "perception": 14,
    "sens": [],
    "defense": 13,
    "armure": null,
    "bouclier": 0,
    "sante": 48,
    "folie": 6,
    "corruption": 5,
    "attributs": {
      "force": 10,
      "agilite": 12,
      "intellect": 14,
      "volonte": 12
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
        "nom": "Dague empoisonnée",
        "type": "melee",
        "portee": null,
        "bonus": 3,
        "avantages": 1,
        "degats": "1d3 plus Poison",
        "extra20": null,
        "allonge": 0,
        "talents": [
          {
            "nom": "Poison",
            "texte": "Si la cible est une créature, elle doit obtenir un succès à un test de Force avec 2 désavantages ou subir 3d6 dégâts de poison et devenir empoisonnée pendant 1 min. À la fin de chaque round, la cible empoisonnée ainsi subit 1d6 dégâts supplémentaires."
          }
        ]
      }
    ],
    "attaquesSpeciales": [
      {
        "nom": "Séduction affaiblissante",
        "texte": "Béatra utilise une action ou une action déclenchée à son tour pour effectuer un jet d’attaque d'Intellect contre l'Intellect d'une créature ciblée qu'elle peut voir à portée courte. En cas de succès, la créature se déplace jusqu'à la moitié de sa Vitesse dans une direction choisie par Béatra et devient affaiblie pendant 1 round."
      },
      {
        "nom": "Souffle bleu de la Dame",
        "texte": "Béatra utilise une action pour subir 1d6 dégâts et exhaler une vapeur de brume bleue à partir d'un point de son espace. La brume se disperse pour couvrir un cône de 6 m de long avant de se dissiper. Chaque créature vivante qui respire dans la zone d'effet doit réussir un test de Volonté avec 1 désavantage ou subir 1 point de Folie. Mais plutôt que de devenir effrayée à cause de ce gain de Folie, la créature est étourdie. Si la créature étourdie subit des dégâts, elle devient affaiblie au lieu d'étourdie jusqu'à ce que l'effet lié au gain de Folie se termine."
      }
    ],
    "actionsSpeciales": [],
    "magie": {
      "puissance": 5,
      "sorts": [
        {
          "tradition": "divination",
          "nom": "anticipation des attaques",
          "utilisations": 2
        },
        {
          "tradition": "divination",
          "nom": "augure",
          "utilisations": 3
        },
        {
          "tradition": "divination",
          "nom": "clairvoyance",
          "utilisations": 1
        },
        {
          "tradition": "divination",
          "nom": "épiphanie",
          "utilisations": 6
        },
        {
          "tradition": "divination",
          "nom": "indiscrétion",
          "utilisations": 6
        },
        {
          "tradition": "divination",
          "nom": "localisation",
          "utilisations": 2
        },
        {
          "tradition": "divination",
          "nom": "perception du péril",
          "utilisations": 3
        },
        {
          "tradition": "divination",
          "nom": "troisième œil",
          "utilisations": 1
        },
        {
          "tradition": "telepathie",
          "nom": "coquille vie",
          "utilisations": 1
        },
        {
          "tradition": "telepathie",
          "nom": "déflagration mentale",
          "utilisations": 1
        },
        {
          "tradition": "telepathie",
          "nom": "explosion crânienne",
          "utilisations": 1
        },
        {
          "tradition": "telepathie",
          "nom": "lacération mentale",
          "utilisations": 2
        },
        {
          "tradition": "telepathie",
          "nom": "lire les pensées",
          "utilisations": 2
        },
        {
          "tradition": "telepathie",
          "nom": "pensées partagées",
          "utilisations": 6
        },
        {
          "tradition": "telepathie",
          "nom": "poignard mental",
          "utilisations": 3
        },
        {
          "tradition": "telepathie",
          "nom": "protection mentale",
          "utilisations": 3
        },
        {
          "tradition": "telepathie",
          "nom": "rupture sensorielle",
          "utilisations": 1
        },
        {
          "tradition": "telepathie",
          "nom": "vide mental",
          "utilisations": 6
        }
      ]
    },
    "finDuRound": [],
    "adversaireEpique": false,
    "deuxTetes": false,
    "source": {
      "livre": "AT2",
      "page": 59
    }
  },
  {
    "nom": "Père Justin",
    "kind": "CREATURE",
    "camp": "ennemi",
    "difficulte": 50,
    "descripteur": "Humain",
    "effroi": null,
    "gabarit": "1",
    "perception": 15,
    "sens": [],
    "defense": 10,
    "armure": null,
    "bouclier": 0,
    "sante": 50,
    "folie": 3,
    "corruption": 5,
    "attributs": {
      "force": 11,
      "agilite": 10,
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
        "nom": "Perception de la duperie",
        "texte": "Justin sait toujours quand quelqu’un ment."
      }
    ],
    "attaques": [
      {
        "nom": "Dague",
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
        "nom": "Foulée infernale",
        "texte": "Quand Justin est blessé, il peut utiliser une action déclenchée pour se téléporter dans un espace inoccupé qu’il peut voir dans un rayon de 100 m. Une fumée noire et âcre se manifeste dans l’espace qu’il a quitté et se répand dans un rayon de 3 m centré sur un point de cet espace. Elle y persiste pendant 1 min ou jusqu’à ce qu’elle soit dispersée par le vent. Chaque créature dans la zone envahie par la fumée doit obtenir un succès à un test de Force ou subir 1d6 dégâts et être affaiblie pendant 1 round."
      },
      {
        "nom": "Prière supérieure",
        "texte": "Quand une créature jusqu’à une portée courte de Justin effectue un jet d’attaque ou un test, il peut utiliser une action déclenchée pour lui accorder 1 avantage à son jet. S’il s’agit d’un jet d’attaque, cette attaque inflige 1d6 dégâts supplémentaires."
      }
    ],
    "magie": {
      "puissance": 4,
      "sorts": [
        {
          "tradition": "enchantement",
          "nom": "charme",
          "utilisations": 2
        },
        {
          "tradition": "enchantement",
          "nom": "propos convaincants",
          "utilisations": 5
        },
        {
          "tradition": "enchantement",
          "nom": "tentation",
          "utilisations": 5
        },
        {
          "tradition": "feu",
          "nom": "brasier vivant",
          "utilisations": 1
        },
        {
          "tradition": "feu",
          "nom": "épée de feu",
          "utilisations": 2
        },
        {
          "tradition": "feu",
          "nom": "explosion de feu infernal",
          "utilisations": 1
        },
        {
          "tradition": "feu",
          "nom": "fumée étouffante",
          "utilisations": 5
        },
        {
          "tradition": "feu",
          "nom": "trait de feu infernal",
          "utilisations": 2
        },
        {
          "tradition": "interdit",
          "nom": "familier",
          "utilisations": 5
        },
        {
          "tradition": "interdit",
          "nom": "occultation de la vision",
          "utilisations": 2
        },
        {
          "tradition": "interdit",
          "nom": "organes indociles",
          "utilisations": 1
        },
        {
          "tradition": "interdit",
          "nom": "sculpter la chair",
          "utilisations": 5
        },
        {
          "tradition": "interdit",
          "nom": "vol de langue",
          "utilisations": 2
        }
      ]
    },
    "finDuRound": [],
    "adversaireEpique": false,
    "deuxTetes": false,
    "source": {
      "livre": "AT2",
      "page": 72
    },
    "notes": "Sorts issus d’autres suppléments"
  },
  {
    "nom": "Compagnie des Cultes",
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
    "sante": 40,
    "folie": null,
    "corruption": 0,
    "attributs": {
      "force": 13,
      "agilite": 11,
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
        "nom": "Chat à neuf queues",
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
        "nom": "Flagellation",
        "texte": "Le soldat des Cultes utilise une action et attaque deux fois avec son chat à neuf queues. Si les deux attaques infligent des dégâts à la même cible et que celle-ci est une créature, elle doit obtenir un succès à un test de Force avec 1 désavantage ou être affaiblie pendant 1 min. Si la cible est déjà affaiblie, à la place elle devient étourdie pendant 1 round."
      }
    ],
    "actionsSpeciales": [],
    "magie": null,
    "finDuRound": [],
    "adversaireEpique": false,
    "deuxTetes": false,
    "source": {
      "livre": "AT2",
      "page": 75
    },
    "notes": "Folie : d3 - 1"
  },
  {
    "nom": "Choyé",
    "kind": "CREATURE",
    "camp": "ennemi",
    "difficulte": 10,
    "descripteur": "Humain",
    "effroi": null,
    "gabarit": "1",
    "perception": 11,
    "sens": [],
    "defense": 11,
    "armure": "cuir-souple",
    "bouclier": 0,
    "sante": 35,
    "folie": null,
    "corruption": null,
    "attributs": {
      "force": 12,
      "agilite": 10,
      "intellect": 11,
      "volonte": 14
    },
    "vitesse": 10,
    "deplacements": [],
    "immunites": {
      "degats": [],
      "afflictions": [
        "affaibli"
      ]
    },
    "traits": [
      {
        "nom": "Plaisir de la souffrance",
        "texte": "À chaque fois qu’un Choyé inflige ou subit des dégâts, il effectue tous ses jets d’attaque et tous ses tests avec 2 avantages pendant 1 round."
      }
    ],
    "attaques": [
      {
        "nom": "Chat à neuf queues",
        "type": "melee",
        "portee": null,
        "bonus": 2,
        "avantages": 1,
        "degats": "1d6 plus Agonie",
        "extra20": null,
        "allonge": 0,
        "talents": [
          {
            "nom": "Agonie",
            "texte": "Si la cible est une créature, elle doit réussir un test de Force, sinon elle est affaiblie pendant 1 min."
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
      "livre": "AT2",
      "page": 78
    },
    "notes": "Folie : d6 + 1 ; Corruption : d3 + 1"
  },
  {
    "nom": "La Matrone",
    "kind": "CREATURE",
    "camp": "ennemi",
    "difficulte": 100,
    "descripteur": "Moissonneur",
    "effroi": null,
    "gabarit": "1",
    "perception": 15,
    "sens": [
      "vision des ombres"
    ],
    "defense": 14,
    "armure": null,
    "bouclier": 0,
    "sante": 125,
    "folie": null,
    "corruption": 6,
    "attributs": {
      "force": 13,
      "agilite": 14,
      "intellect": 15,
      "volonte": 13
    },
    "vitesse": 12,
    "deplacements": [],
    "immunites": {
      "degats": [],
      "afflictions": []
    },
    "traits": [
      {
        "nom": "Corps horrible",
        "texte": "La Matrone a le trait terrifiant quand elle est nue."
      }
    ],
    "attaques": [
      {
        "nom": "Fil et aiguille",
        "type": "melee",
        "portee": null,
        "bonus": 4,
        "avantages": 2,
        "degats": "1d6 plus Suture",
        "extra20": null,
        "allonge": 0,
        "talents": [
          {
            "nom": "Suture",
            "texte": "Si la cible est une créature avec un corps physique, la Matrone suture une partie de son anatomie. Lancez 1d3 pour déterminer l’effet. Les afflictions infligées par Suture persistent jusqu’à ce qu’une créature qui peut atteindre la cible utilise une action pour couper le fil. 1. La cible est assourdie. 2. La cible est immobilisée. 1. La cible est aveuglée."
          }
        ]
      },
      {
        "nom": "Scalpel",
        "type": "melee",
        "portee": null,
        "bonus": 4,
        "avantages": 2,
        "degats": "3d6",
        "extra20": null,
        "allonge": 0
      }
    ],
    "attaquesSpeciales": [
      {
        "nom": "Double Attaque",
        "texte": "La Matrone effectue une attaque de fil et aiguille et une attaque de scalpel."
      },
      {
        "nom": "Extraction d’organe",
        "texte": "La Matrone vole un organe d’une cible vivante neutralisée ou vulnérable qu’elle peut atteindre. La créature ciblée meurt et la Matrone gagne un bonus de +2d6 à sa Santé qui dure jusqu’à ce qu’elle termine une période de repos."
      }
    ],
    "actionsSpeciales": [
      {
        "nom": "Danse effrénée",
        "texte": "La Matrone utilise une action ou une action déclenchée à son tour pour se déplacer à sa Vitesse. Ce déplacement ne déclenche pas d’attaques gratuites."
      }
    ],
    "magie": null,
    "finDuRound": [],
    "adversaireEpique": false,
    "deuxTetes": false,
    "source": {
      "livre": "AT2",
      "page": 79
    }
  },
  {
    "nom": "Denier",
    "kind": "CREATURE",
    "camp": "ennemi",
    "difficulte": 5,
    "descripteur": "Humain",
    "effroi": null,
    "gabarit": "1",
    "perception": 11,
    "sens": [],
    "defense": 16,
    "armure": "mailles",
    "bouclier": 1,
    "sante": 23,
    "folie": 0,
    "corruption": 0,
    "attributs": {
      "force": 12,
      "agilite": 10,
      "intellect": 11,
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
        "nom": "Petit bouclier",
        "type": "melee",
        "portee": null,
        "bonus": 2,
        "avantages": 1,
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
      "livre": "AT2",
      "page": 91
    }
  },
  {
    "nom": "Capitaine Morose",
    "kind": "CREATURE",
    "camp": "ennemi",
    "difficulte": 25,
    "descripteur": "Humain",
    "effroi": null,
    "gabarit": "1",
    "perception": 11,
    "sens": [],
    "defense": 17,
    "armure": "plate-et-mailles",
    "bouclier": 0,
    "sante": 33,
    "folie": 0,
    "corruption": 0,
    "attributs": {
      "force": 13,
      "agilite": 11,
      "intellect": 11,
      "volonte": 12
    },
    "vitesse": 8,
    "deplacements": [],
    "immunites": {
      "degats": [],
      "afflictions": []
    },
    "traits": [
      {
        "nom": "Incorruptible",
        "texte": "Morose impose 1 désavantage aux jets d’attaque effectués pour lui infliger les afflictions charmée ou contrainte et elle effectue ses tests pour y résister ou s’en débarrasser avec 1 avantage."
      }
    ],
    "attaques": [
      {
        "nom": "Épée bâtarde",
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
        "texte": "Morose effectue deux attaques avec ses armes."
      }
    ],
    "actionsSpeciales": [
      {
        "nom": "Reprendre votre souffle",
        "texte": "Morose peut utiliser une action ou une action déclenchée à son tour pour soigner 8 dégâts."
      }
    ],
    "magie": null,
    "finDuRound": [],
    "adversaireEpique": false,
    "deuxTetes": false,
    "source": {
      "livre": "AT2",
      "page": 91
    }
  },
  {
    "nom": "Dame Chat",
    "kind": "CREATURE",
    "camp": "ennemi",
    "difficulte": 100,
    "descripteur": "Humain",
    "effroi": null,
    "gabarit": "1",
    "perception": 17,
    "sens": [],
    "defense": 13,
    "armure": null,
    "bouclier": 0,
    "sante": 76,
    "folie": 0,
    "corruption": 2,
    "attributs": {
      "force": 8,
      "agilite": 13,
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
        "nom": "Déplacement silencieux",
        "texte": "Elle effectue ses tests pour se déplacer discrètement avec 2 avantages."
      },
      {
        "nom": "Dissimulation dans l’ombre",
        "texte": "Dame Chat peut tenter de se cacher quand elle est au moins partiellement obscurcie dans l’ombre et même si on l’observe."
      },
      {
        "nom": "Ruse",
        "texte": "Une fois par round, Dame Chat peut effectuer un jet d’attaque ou un test avec 1 avantage. Si elle effectue un jet d’attaque avec un avantage accordé par ce trait, cette attaque inflige 1d6 dégâts supplémentaires."
      },
      {
        "nom": "Sens aiguisés",
        "texte": "Elle effectue ses jets de Perception avec 1 avantage."
      },
      {
        "nom": "Transformation supérieure",
        "texte": "Quand Dame Chat lance un sort de Transformation pour prendre une forme différente, elle gagne un des avantages suivants jusqu’à ce qu’elle reprenne sa véritable forme : bonus de +1 en Défense. bonus de +2 en Vitesse. bonus de +4 en Perception. bonus de +5 en Santé."
      }
    ],
    "attaques": [
      {
        "nom": "Long couteau",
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
        "nom": "Opportuniste",
        "texte": "Quand une créature à portée de son allonge subit des dégâts à cause d’une attaque, elle peut utiliser une action déclenchée pour l’attaquer."
      }
    ],
    "actionsSpeciales": [
      {
        "nom": "Esquive",
        "texte": "Elle peut utiliser une action ou une action déclenchée à son tour pour choisir une créature jusqu’à portée courte qu’elle peut voir. Jusqu’à la fin du round, la cible effectue ses jets d’attaque contre elle avec 1 désavantage et Dame Chat effectue ses tests pour résister à ces attaques avec 1 avantage."
      },
      {
        "nom": "Réflexes rapides",
        "texte": "Dame Chat peut utiliser une action déclenchée à son tour pour se cacher ou battre en retraite."
      },
      {
        "nom": "Transformation rapide",
        "texte": "À son tour, Dame Chat peut utiliser une action déclenchée pour lancer un sort de Transformation qu’elle connaît."
      },
      {
        "nom": "Virtuose de l’évasion",
        "texte": "Quand Dame Chat est saisie, elle peut utiliser une action déclenchée pour se libérer. Voir L’Ombre du seigneur Démon page 76 pour les autres avantages accordés par ce talent."
      }
    ],
    "magie": {
      "puissance": 3,
      "sorts": [
        {
          "tradition": "transformation",
          "nom": "étourneaux",
          "utilisations": 2
        },
        {
          "tradition": "transformation",
          "nom": "forme animale améliorée",
          "utilisations": 1
        },
        {
          "tradition": "transformation",
          "nom": "forme animale",
          "utilisations": 2
        },
        {
          "tradition": "transformation",
          "nom": "forme de brume",
          "utilisations": 1
        },
        {
          "tradition": "transformation",
          "nom": "forme d’objet",
          "utilisations": 1
        },
        {
          "tradition": "transformation",
          "nom": "masque",
          "utilisations": 4
        },
        {
          "tradition": "transformation",
          "nom": "pas bondissant",
          "utilisations": 2
        }
      ]
    },
    "finDuRound": [
      {
        "nom": "Adversaire épique",
        "texte": "Lancez 1d3+1 pour déterminer le nombre d’actions de Dame Chat au prochain round. Elle peut les utiliser au cours de n’importe quel tour et peut le faire avant que ses ennemis agissent. À chaque fois qu’elle utilise une action, elle peut se déplacer jusqu’à sa Vitesse maximale, avant ou après cette action."
      },
      {
        "nom": "Récupération épique",
        "texte": "Dame Chat se débarrasse d’une affliction l’affectant."
      }
    ],
    "adversaireEpique": true,
    "deuxTetes": false,
    "source": {
      "livre": "AT2",
      "page": 100
    }
  },
  {
    "nom": "Hazidel",
    "kind": "CREATURE",
    "camp": "ennemi",
    "difficulte": 50,
    "descripteur": "Centaure",
    "effroi": null,
    "gabarit": "2",
    "perception": 12,
    "sens": [
      "vision des ténèbres"
    ],
    "defense": 15,
    "armure": null,
    "bouclier": 2,
    "sante": 68,
    "folie": 1,
    "corruption": 0,
    "attributs": {
      "force": 14,
      "agilite": 13,
      "intellect": 10,
      "volonte": 13
    },
    "vitesse": 16,
    "deplacements": [],
    "immunites": {
      "degats": [],
      "afflictions": []
    },
    "traits": [
      {
        "nom": "Présence imposante",
        "texte": "Hazidel accorde 1 avantage aux jets d’attaque effectués par les centaures alliés situés jusqu’à une portée moyenne."
      }
    ],
    "attaques": [
      {
        "nom": "Lance",
        "type": "melee",
        "portee": null,
        "bonus": 4,
        "avantages": 1,
        "degats": "2d6 + 1",
        "extra20": null,
        "allonge": 0,
        "notes": "allonge 4"
      },
      {
        "nom": "Sabots",
        "type": "melee",
        "portee": null,
        "bonus": 4,
        "avantages": 1,
        "degats": "2d6",
        "extra20": null,
        "allonge": 0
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
    "attaquesSpeciales": [
      {
        "nom": "Frappe et coup de sabot",
        "texte": "Hazidel attaque avec sa lance et ses sabots."
      },
      {
        "nom": "Piétiner",
        "texte": "Hazidel se déplace jusqu’à sa Vitesse en ligne droite. S’il entre dans l’espace d’une autre créature, cette dernière doit obtenir un succès à un test d’Agilité ou subir 1d6 dégâts et tomber à terre."
      }
    ],
    "actionsSpeciales": [
      {
        "nom": "Galop",
        "texte": "Hazidel se déplace jusqu’à trois fois sa Vitesse."
      },
      {
        "nom": "Retraite rapide",
        "texte": "Quand Hazidel utilise une action pour attaquer avec une arme, il peut utiliser une action déclenchée pour battre en retraite."
      }
    ],
    "magie": null,
    "finDuRound": [],
    "adversaireEpique": false,
    "deuxTetes": false,
    "source": {
      "livre": "AT2",
      "page": 120
    }
  },
  {
    "nom": "Sombre Dame",
    "kind": "CREATURE",
    "camp": "ennemi",
    "difficulte": 1000,
    "descripteur": "Humain",
    "effroi": null,
    "gabarit": "1",
    "perception": 21,
    "sens": [
      "vision des ténèbres"
    ],
    "defense": 17,
    "armure": null,
    "bouclier": 0,
    "sante": 600,
    "folie": 5,
    "corruption": 6,
    "attributs": {
      "force": 15,
      "agilite": 17,
      "intellect": 19,
      "volonte": 18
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
        "effraye",
        "empoisonne",
        "malade"
      ]
    },
    "traits": [
      {
        "nom": "Concentration de fer",
        "texte": "La Sombre Dame peut utiliser une action déclenchée à son tour pour rester concentrée sur un effet qu’elle a généré."
      },
      {
        "nom": "Maîtresse de la non-mort",
        "texte": "La Sombre Dame peut avoir n’importe quel nombre de créatures mortes-vivantes sous son contrôle en même temps. Elle est immunisée contre les traits effrayant et terrifiant des esprits et des morts-vivants."
      },
      {
        "nom": "Action d’élite",
        "texte": "À chaque round, la Sombre Dame peut effectuer un tour rapide et un tour lent ainsi que deux actions déclenchées."
      }
    ],
    "attaques": [
      {
        "nom": "Contact glacial",
        "type": "melee",
        "portee": null,
        "bonus": 7,
        "avantages": 3,
        "degats": "3d6 dégâts plus Éclatement de l’âme",
        "extra20": null,
        "allonge": 0,
        "talents": [
          {
            "nom": "Éclatement de l’âme",
            "texte": "Si la cible est une créature, elle doit effectuer un test de Volonté avec 3 désavantages. En cas d’échec, la créature obtient 1d3 en Folie et est charmée par la Sombre Dame pendant un nombre de rounds égal à son total de Folie. Si la cible obtient un succès, elle est immunisée contre le pouvoir d’Éclatement de l’âme de la Sombre Dame jusqu’à ce qu’elle termine une période de repos."
          }
        ]
      }
    ],
    "attaquesSpeciales": [
      {
        "nom": "Assaut rapide",
        "texte": "La Sombre Dame peut attaquer trois fois en utilisant n’importe quelle combinaison de contact glacial et de Flammes noires. Elle peut lancer un sort à la place d’une de ces attaques."
      },
      {
        "nom": "Étreinte de la mort",
        "texte": "Une main massive constituée d’ombres se tend vers une créature ciblée à portée moyenne. Utilisez une action, ou une action déclenchée au tour de la Sombre Dame, pour effectuer une attaque d’Intellect avec 3 avantages contre l’Agilité de la cible. En cas de succès, la main se referme sur la cible, lui infligeant 2d6 points de dégâts, puis la soulève jusqu’à 10 m dans les airs et l’y maintient, l’immobilisant tant que la Sombre Dame se concentre. La cible peut se débarrasser de l’affliction immobilisé en utilisant une action pour effectuer un test de Force avec 3 désavantages et en obtenant un succès."
      },
      {
        "nom": "Flammes noires",
        "texte": "La Sombre Dame utilise une action pour projeter des flammes noires sur une créature ou un objet à portée moyenne. Effectuez un jet d’attaque d’Intellect avec 3 avantages contre l’Agilité de la cible. En cas de succès, les flammes touchent la cible, qui subit 6d6 dégâts."
      }
    ],
    "actionsSpeciales": [
      {
        "nom": "Fuite dévastatrice",
        "texte": "Tant que la Sombre Dame est blessée, elle peut utiliser une action, ou une action déclenchée à son tour, pour se téléporter jusqu’à 1,5 km de distance, à condition que la destination soit un endroit qu’elle a déjà vu au cours des dernières 24 h. Lorsqu’elle utilise Fuite dévastatrice, des flammes noires jaillissent d’un point de l’espace qu’elle a libéré dans un rayon de 10 m, infligeant 10d6 points de dégâts à tout ce qui se trouve dans la zone. Une créature subissant ces dégâts peut effectuer un test d’Agilité avec 1 désavantage pour les réduire de moitié en cas de succès. Une fois que la Sombre Dame a utilisé Fuite dévastatrice, elle ne peut plus le faire tant qu’elle n’a pas terminé une période de repos."
      }
    ],
    "magie": {
      "puissance": 9,
      "sorts": [
        {
          "tradition": "arcanique",
          "nom": "conflagration arcanique",
          "utilisations": 2
        },
        {
          "tradition": "arcanique",
          "nom": "coup de main",
          "utilisations": 9
        },
        {
          "tradition": "arcanique",
          "nom": "éclair arcanique",
          "utilisations": 3
        },
        {
          "tradition": "arcanique",
          "nom": "fléchette magique",
          "utilisations": 9
        },
        {
          "tradition": "arcanique",
          "nom": "fléchettes explosives",
          "utilisations": 3
        },
        {
          "tradition": "arcanique",
          "nom": "inversion de sort",
          "utilisations": 2
        },
        {
          "tradition": "arcanique",
          "nom": "magie amplifiée",
          "utilisations": 3
        },
        {
          "tradition": "arcanique",
          "nom": "magie puissante",
          "utilisations": 3
        },
        {
          "tradition": "arcanique",
          "nom": "nuée de projectiles",
          "utilisations": 1
        },
        {
          "tradition": "arcanique",
          "nom": "réservoir arcanique",
          "utilisations": 1
        },
        {
          "tradition": "arcanique",
          "nom": "vision arcanique",
          "utilisations": 3
        },
        {
          "tradition": "mort",
          "nom": "arracher l’âme",
          "utilisations": 3
        },
        {
          "tradition": "mort",
          "nom": "arrêt du cœur",
          "utilisations": 2
        },
        {
          "tradition": "mort",
          "nom": "brume mortelle",
          "utilisations": 2
        },
        {
          "tradition": "mort",
          "nom": "décomposition",
          "utilisations": 3
        },
        {
          "tradition": "mort",
          "nom": "drain de vie",
          "utilisations": 3
        },
        {
          "tradition": "mort",
          "nom": "flèche finale",
          "utilisations": 3
        },
        {
          "tradition": "mort",
          "nom": "linceul",
          "utilisations": 9
        },
        {
          "tradition": "mort",
          "nom": "siphon de vie",
          "utilisations": 1
        },
        {
          "tradition": "mort",
          "nom": "souffle empoisonné",
          "utilisations": 3
        },
        {
          "tradition": "mort",
          "nom": "visage de la mort",
          "utilisations": 9
        },
        {
          "tradition": "necromancie",
          "nom": "abandon de l’enveloppe mortelle",
          "utilisations": 1
        },
        {
          "tradition": "necromancie",
          "nom": "animation de cadavre",
          "utilisations": 3
        },
        {
          "tradition": "necromancie",
          "nom": "animation d’énorme cadavre",
          "utilisations": 2
        },
        {
          "tradition": "necromancie",
          "nom": "armée des morts",
          "utilisations": 2
        },
        {
          "tradition": "necromancie",
          "nom": "crâne hurlant",
          "utilisations": 3
        },
        {
          "tradition": "necromancie",
          "nom": "déchaînement de la machine macabre",
          "utilisations": 1
        },
        {
          "tradition": "necromancie",
          "nom": "emprise spectrale",
          "utilisations": 9
        },
        {
          "tradition": "necromancie",
          "nom": "éveil des tombeaux",
          "utilisations": 1
        },
        {
          "tradition": "necromancie",
          "nom": "fléau de l’âme",
          "utilisations": 2
        },
        {
          "tradition": "necromancie",
          "nom": "fracture",
          "utilisations": 3
        },
        {
          "tradition": "necromancie",
          "nom": "incarnation de la mort",
          "utilisations": 1
        },
        {
          "tradition": "necromancie",
          "nom": "lamentation",
          "utilisations": 3
        },
        {
          "tradition": "necromancie",
          "nom": "légion des morts",
          "utilisations": 1
        },
        {
          "tradition": "necromancie",
          "nom": "marque du nécromancien",
          "utilisations": 9
        },
        {
          "tradition": "necromancie",
          "nom": "moisson de l’âme",
          "utilisations": 3
        },
        {
          "tradition": "necromancie",
          "nom": "puits de sombre puissance",
          "utilisations": 3
        },
        {
          "tradition": "necromancie",
          "nom": "sceau des portes du Royaume des morts",
          "utilisations": 2
        }
      ]
    },
    "finDuRound": [
      {
        "nom": "Éminence froide",
        "texte": "Tant que la Sombre Dame n’est pas neutralisée, il émane d’elle une froide éminence dans un rayon de 5 m centrée sur un point de son espace. Chaque créature au choix de la Sombre Dame dans la zone doit obtenir un succès à un test de Force avec 3 désavantages ou être affaiblie pendant 1 round. Tant que la créature est ainsi affaiblie, elle est aussi ralentie et ne peut utiliser de réactions."
      },
      {
        "nom": "Récupération épique",
        "texte": "La Sombre Dame se débarrasse d’une affliction l’affectant."
      }
    ],
    "adversaireEpique": false,
    "deuxTetes": false,
    "source": {
      "livre": "AT2",
      "page": 128
    }
  },
  {
    "nom": "Amra, Prince de la Guerre",
    "kind": "CREATURE",
    "camp": "ennemi",
    "difficulte": 750,
    "descripteur": "Mort-vivant",
    "effroi": "effrayant",
    "gabarit": "1",
    "perception": 16,
    "sens": [
      "vision des ténèbres"
    ],
    "defense": 20,
    "armure": null,
    "bouclier": 2,
    "sante": 150,
    "folie": null,
    "corruption": 8,
    "attributs": {
      "force": 18,
      "agilite": 12,
      "intellect": 14,
      "volonte": 16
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
        "empoisonne",
        "endormi",
        "fatigue",
        "malade"
      ]
    },
    "traits": [
      {
        "nom": "Commandant légendaire",
        "texte": "Chaque créature amicale envers le Prince de la Guerre à portée moyenne et qui peut le voir gagne un bonus de +5 en Santé et effectue ses attaques et ses tests avec 2 avantages."
      },
      {
        "nom": "Défense en bataille",
        "texte": "Le Prince de la Guerre impose 1 désavantage aux jets d’attaque effectués contre lui."
      },
      {
        "nom": "Faiblesse à la lumière du soleil",
        "texte": "Le Prince de la Guerre est affaibli tant qu’il est dans une zone éclairée par la lumière du soleil."
      },
      {
        "nom": "Garde contre la mort",
        "texte": "Tant que le Prince de la Guerre est blessé, il ne subit que la moitié des dégâts quelle que soit la source."
      },
      {
        "nom": "Rire du cadavre",
        "texte": "Quand le Prince de la Guerre effectue une attaque en mêlée qui inflige une blessure à la cible, chaque créature au choix du Prince à portée courte de lui doit obtenir un succès à un test de Volonté ou être effrayée pendant 1 round."
      }
    ],
    "attaques": [
      {
        "nom": "Voleuse d’âmes",
        "type": "melee",
        "portee": null,
        "bonus": 8,
        "avantages": 3,
        "degats": "4d6 + 2 ; voir Voleuse d’âmes, ci-après",
        "extra20": null,
        "allonge": 0
      },
      {
        "nom": "Grand bouclier",
        "type": "melee",
        "portee": null,
        "bonus": 8,
        "avantages": 2,
        "degats": "1d3 plus 2d6",
        "extra20": null,
        "allonge": 0
      }
    ],
    "attaquesSpeciales": [
      {
        "nom": "Double attaque",
        "texte": "Le Prince de la Guerre effectue deux attaques de mêlée."
      },
      {
        "nom": "Mots de mort",
        "texte": "En tant qu’action, le Prince de la Guerre prononce une phrase effroyable et chaque créature vivante à portée moyenne subit 8d6 dégâts. Une créature avec une valeur de Santé d’au moins 20 peut effectuer un test de Force avec 1 désavantage et si elle obtient un succès elle réduit les dégâts de moitié. Une fois que le Prince a utilisé Mots de mort, il doit attendre 1 min avant de recommencer."
      }
    ],
    "actionsSpeciales": [],
    "magie": null,
    "finDuRound": [
      {
        "nom": "Récupération épique",
        "texte": "Le Prince de la Guerre se débarrasse d’une de ses afflictions."
      }
    ],
    "adversaireEpique": false,
    "deuxTetes": false,
    "source": {
      "livre": "AT2",
      "page": 129
    },
    "notes": "Défense : plate ; Reliques"
  },
  {
    "nom": "Anri, le Prince des Fléaux",
    "kind": "CREATURE",
    "camp": "ennemi",
    "difficulte": 750,
    "descripteur": "Mort-vivant",
    "effroi": "terrifiant",
    "gabarit": "1",
    "perception": 21,
    "sens": [
      "vision des ténèbres"
    ],
    "defense": 16,
    "armure": null,
    "bouclier": 0,
    "sante": 100,
    "folie": null,
    "corruption": 10,
    "attributs": {
      "force": 9,
      "agilite": 14,
      "intellect": 19,
      "volonte": 18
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
        "empoisonne",
        "endormi",
        "fatigue",
        "malade"
      ]
    },
    "traits": [
      {
        "nom": "Infestation",
        "texte": "Si une créature vivante située à moins d’un mètre du Prince des Fléaux le touche ou obtient un succès à un jet d’attaque contre lui avec une arme de mêlée, elle doit effectuer un test d’Agilité avec 2 désavantages. En cas d’échec, les parasites qui infestent le corps du Prince tombent sur la créature et rognent son corps, lui infligeant 1d6 dégâts plus 1d6 dégâts à la fin de chaque round pendant 1d3 rounds."
      },
      {
        "nom": "Ombres persistantes",
        "texte": "Le Prince des Fléaux est toujours partiellement obscurci par des ombres magiques."
      },
      {
        "nom": "Rassembler les morts",
        "texte": "À chaque fois qu’une créature à portée courte du Prince des Fléaux est neutralisée, elle meurt et, 1 round plus tard, se relève sous la forme d’un cadavre animé contraint."
      },
      {
        "nom": "Seigneur de la non-mort",
        "texte": "Les morts-vivants amicaux vis-à-vis du Prince des Fléaux et situés à portée moyenne de lui effectuent leurs jets d’attaque et leurs tests avec 3 avantages."
      }
    ],
    "attaques": [
      {
        "nom": "Bâton des châtiments",
        "type": "melee",
        "portee": null,
        "bonus": 4,
        "avantages": 3,
        "degats": "3d6 + 1 plus Châtiment imminent",
        "extra20": null,
        "allonge": 0,
        "talents": [
          {
            "nom": "Châtiment imminent",
            "texte": "Si la cible est une créature vivante, elle doit effectuer un test de Force avec 3 désavantages. En cas de succès, la cible est immunisée contre Châtiment imminent pendant 24 h. En cas d’échec, tous les dégâts que subit la cible sont doublés, quelle qu’en soit la source, jusqu’à ce qu’elle termine une période de repos."
          }
        ]
      }
    ],
    "attaquesSpeciales": [
      {
        "nom": "Double attaque",
        "texte": "Le Prince des Fléaux effectue deux attaques de mêlée. Il peut lancer un sort à la place d’une de ces attaques."
      }
    ],
    "actionsSpeciales": [],
    "magie": {
      "puissance": 6,
      "sorts": [
        {
          "tradition": "demonologie",
          "nom": "appel d’un démon inférieur",
          "utilisations": 2
        },
        {
          "tradition": "demonologie",
          "nom": "appel d’un démon supérieur",
          "utilisations": 1
        },
        {
          "tradition": "demonologie",
          "nom": "appel d’un démon",
          "utilisations": 1
        },
        {
          "tradition": "demonologie",
          "nom": "démon mineur",
          "utilisations": 3
        },
        {
          "tradition": "demonologie",
          "nom": "griffes de ténèbres",
          "utilisations": 7
        },
        {
          "tradition": "demonologie",
          "nom": "hurlement surnaturel",
          "utilisations": 7
        },
        {
          "tradition": "demonologie",
          "nom": "marque de la bête",
          "utilisations": 3
        },
        {
          "tradition": "demonologie",
          "nom": "murmures du Vide",
          "utilisations": 2
        },
        {
          "tradition": "demonologie",
          "nom": "ombre du Seigneur Démon",
          "utilisations": 1
        },
        {
          "tradition": "demonologie",
          "nom": "ombre du vide",
          "utilisations": 2
        },
        {
          "tradition": "demonologie",
          "nom": "semence démoniaque",
          "utilisations": 2
        },
        {
          "tradition": "demonologie",
          "nom": "soumission de démon",
          "utilisations": 3
        },
        {
          "tradition": "necromancie",
          "nom": "animation de cadavre",
          "utilisations": 3
        },
        {
          "tradition": "necromancie",
          "nom": "armée des morts",
          "utilisations": 1
        },
        {
          "tradition": "necromancie",
          "nom": "cannibalisation de la magie",
          "utilisations": 2
        },
        {
          "tradition": "necromancie",
          "nom": "crâne hurlant",
          "utilisations": 2
        },
        {
          "tradition": "necromancie",
          "nom": "emprise du tombeau",
          "utilisations": 3
        },
        {
          "tradition": "necromancie",
          "nom": "emprise spectrale",
          "utilisations": 7
        },
        {
          "tradition": "necromancie",
          "nom": "éveil des tombeaux",
          "utilisations": 1
        },
        {
          "tradition": "necromancie",
          "nom": "fracture",
          "utilisations": 2
        },
        {
          "tradition": "necromancie",
          "nom": "moisson de l’âme",
          "utilisations": 3
        },
        {
          "tradition": "necromancie",
          "nom": "puits de sombre puissance",
          "utilisations": 2
        },
        {
          "tradition": "necromancie",
          "nom": "sceau des portes du Royaume des morts",
          "utilisations": 1
        },
        {
          "tradition": "necromancie",
          "nom": "se cacher des morts-vivants",
          "utilisations": 7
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
          "nom": "foulée illimitée",
          "utilisations": 2
        },
        {
          "tradition": "teleportation",
          "nom": "fusion",
          "utilisations": 2
        },
        {
          "tradition": "teleportation",
          "nom": "permutation",
          "utilisations": 3
        },
        {
          "tradition": "teleportation",
          "nom": "portails",
          "utilisations": 1
        },
        {
          "tradition": "teleportation",
          "nom": "raccourci",
          "utilisations": 2
        },
        {
          "tradition": "teleportation",
          "nom": "récupération",
          "utilisations": 7
        },
        {
          "tradition": "teleportation",
          "nom": "renvoi",
          "utilisations": 7
        }
      ]
    },
    "finDuRound": [
      {
        "nom": "Récupération épique",
        "texte": "Le Prince des Fléaux se débarrasse d’une de ses afflictions."
      },
      {
        "nom": "Porteur de peste",
        "texte": "Chaque créature vivante à portée courte du Prince des Fléaux doit effectuer un test de Force avec 3 désavantages. Une créature devient malade en cas d’échec, ou s’immunise contre cet effet pendant 24 h en cas de réussite. Une créature ainsi malade subit une pénalité de -10 à sa Santé et ne peut pas soigner les dégâts. À chaque fois que la créature malade termine une période de repos, elle doit refaire ce test et, en cas d’échec, la pénalité empire de -10. Si la créature meurt alors qu’elle est malade à cause de cet effet, elle devient un zombi 1d3 rounds plus tard"
      }
    ],
    "adversaireEpique": false,
    "deuxTetes": false,
    "source": {
      "livre": "AT2",
      "page": 131
    },
    "notes": "Reliques"
  },
  {
    "nom": "Le Non-né",
    "kind": "CREATURE",
    "camp": "ennemi",
    "difficulte": 250,
    "descripteur": "Humain",
    "effroi": null,
    "gabarit": "1",
    "perception": 14,
    "sens": [
      "vision des ombres"
    ],
    "defense": 13,
    "armure": null,
    "bouclier": 0,
    "sante": 100,
    "folie": 5,
    "corruption": 6,
    "attributs": {
      "force": 11,
      "agilite": 11,
      "intellect": 14,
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
        "nom": "Accoutumé aux ténèbres",
        "texte": "Le Non-Né ignore les traits effrayant et terrifiant des autres créatures."
      },
      {
        "nom": "Défense contre les sorts",
        "texte": "Le Non-Né ne subit que la moitié des dégâts des sorts. Quand une créature l’attaque avec un sort, il lui impose un désavantage à son jet d’attaque et effectue le test pour résister au sort avec 1 avantage."
      }
    ],
    "attaques": [
      {
        "nom": "Épée de la flamme noire",
        "type": "melee",
        "portee": null,
        "bonus": 1,
        "avantages": 2,
        "degats": "2d6 + 2 plus 2d6 de feu plus Flamme corruptrice",
        "extra20": null,
        "allonge": 0,
        "talents": [
          {
            "nom": "Flamme corruptrice",
            "texte": "Si la cible est une créature, elle doit effectuer un test de Volonté. En cas d’échec, elle gagne 1 Corruption et devient charmée par le Non-Né pendant 1 min. En cas de succès, elle est immunisée contre Flamme corruptrice jusqu’à ce qu’elle termine une période de repos."
          }
        ]
      }
    ],
    "attaquesSpeciales": [
      {
        "nom": "Double attaque",
        "texte": "Le Non-Né effectue deux attaques avec l’Épée de la flamme noire. Il peut lancer un sort à la place d’une de ces attaques."
      }
    ],
    "actionsSpeciales": [
      {
        "nom": "Défense arcanique",
        "texte": "Quand une créature que le Non-Né peut voir effectue une attaque contre lui, il peut utiliser une action déclenchée et dépenser une utilisation d’armure arcanique pour imposer 1 désavantage au jet d’attaque."
      }
    ],
    "magie": {
      "puissance": 6,
      "sorts": [
        {
          "tradition": "arcanique",
          "nom": "armure arcanique",
          "utilisations": 7
        },
        {
          "tradition": "arcanique",
          "nom": "châtiment arcanique",
          "utilisations": 1
        },
        {
          "tradition": "arcanique",
          "nom": "disque volant",
          "utilisations": 2
        },
        {
          "tradition": "arcanique",
          "nom": "éclair arcanique",
          "utilisations": 2
        },
        {
          "tradition": "arcanique",
          "nom": "fléchettes explosives",
          "utilisations": 2
        },
        {
          "tradition": "arcanique",
          "nom": "fléchettes infaillibles",
          "utilisations": 3
        },
        {
          "tradition": "arcanique",
          "nom": "inversion de sort",
          "utilisations": 2
        },
        {
          "tradition": "arcanique",
          "nom": "magie amplifiée",
          "utilisations": 2
        },
        {
          "tradition": "arcanique",
          "nom": "magie puissante",
          "utilisations": 3
        },
        {
          "tradition": "arcanique",
          "nom": "nuée de projectiles",
          "utilisations": 1
        },
        {
          "tradition": "interdit",
          "nom": "asticots affamés",
          "utilisations": 2
        },
        {
          "tradition": "interdit",
          "nom": "crochet de l’âme",
          "utilisations": 1
        },
        {
          "tradition": "interdit",
          "nom": "expulsion spectaculaire",
          "utilisations": 2
        },
        {
          "tradition": "interdit",
          "nom": "occultation de la vision",
          "utilisations": 2
        },
        {
          "tradition": "interdit",
          "nom": "organes indociles",
          "utilisations": 2
        },
        {
          "tradition": "interdit",
          "nom": "préjudice",
          "utilisations": 7
        },
        {
          "tradition": "interdit",
          "nom": "sceller la cavité",
          "utilisations": 3
        },
        {
          "tradition": "interdit",
          "nom": "séparation de l’âme et de la chair",
          "utilisations": 1
        },
        {
          "tradition": "interdit",
          "nom": "soumission",
          "utilisations": 3
        },
        {
          "tradition": "interdit",
          "nom": "vivisection",
          "utilisations": 2
        }
      ]
    },
    "finDuRound": [],
    "adversaireEpique": false,
    "deuxTetes": false,
    "source": {
      "livre": "AT2",
      "page": 132
    },
    "notes": "Défense : armure arcanique"
  },
  {
    "nom": "Rose Noire",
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
    "sante": 90,
    "folie": null,
    "corruption": 6,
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
      ]
    },
    "traits": [
      {
        "nom": "Apparence humaine",
        "texte": "Rose Noire a une apparence humaine et n’a pas le trait terrifiant, jusqu’à ce qu’elle encaisse des dégâts ou effectue un jet d’attaque ; ses traits se déforment alors pour lui conférer une apparence monstrueuse. Elle conserve cette apparence jusqu’à ce qu’elle utilise une action pour reprendre sa forme humaine."
      },
      {
        "nom": "Peur des divinités",
        "texte": "Rose Noire effectue ses jets d’attaque avec 1 désavantage contre une créature portant ou brandissant un symbole sacré."
      },
      {
        "nom": "Résistance",
        "texte": "Les armes infligent moitié moins de dégâts à Rose Noire."
      },
      {
        "nom": "Vulnérabilité céleste",
        "texte": "Les sorts Célestes infligent le double des dégâts à Rose Noire et cette dernière effectue ses tests pour s’en protéger avec 1 désavantage."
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
        "texte": "Rose Noire attaque deux fois avec ses griffes. Elle peut lancer un sort à la place d’une de ces attaques."
      }
    ],
    "actionsSpeciales": [
      {
        "nom": "Absorption de sang",
        "texte": "Rose Noire effectue un jet d’attaque de Force contre la Force d’une cible vivante de chair et de sang qu’elle a saisie. En cas de succès, la cible subit 3d6 dégâts et elle est fatiguée jusqu’à ce qu’elle se repose. Rose Noire soigne la même quantité de dégâts. Si la cible est déjà fatiguée de cette manière, elle doit obtenir un succès à un test de Volonté ou être également charmée jusqu’à ce qu’elle termine une période de repos."
      },
      {
        "nom": "Brume fluide",
        "texte": "Quand Rose Noire subit des dégâts, elle peut utiliser une action déclenchée pour se transformer en brume. Elle vole alors à sa Vitesse et reprend sa forme normale. Tant qu’elle est sous forme de brume, elle est immunisée à tous les dégâts, ses déplacements ne déclenchent pas d’attaques gratuites et elle peut traverser des ouvertures assez larges pour permettre le passage de l’air, ainsi que des espaces occupés par d’autres créatures."
      }
    ],
    "magie": {
      "puissance": 5,
      "sorts": [
        {
          "tradition": "mort",
          "nom": "arrêt du cœur",
          "utilisations": 1
        },
        {
          "tradition": "mort",
          "nom": "brume mortelle",
          "utilisations": 1
        },
        {
          "tradition": "mort",
          "nom": "drain de vie",
          "utilisations": 3
        },
        {
          "tradition": "mort",
          "nom": "festin des âmes",
          "utilisations": 2
        },
        {
          "tradition": "mort",
          "nom": "souffle empoisonné",
          "utilisations": 2
        },
        {
          "tradition": "mort",
          "nom": "toucher mortel",
          "utilisations": 6
        },
        {
          "tradition": "ombre",
          "nom": "affaiblissement",
          "utilisations": 1
        },
        {
          "tradition": "ombre",
          "nom": "éclairs noirs du Royaume des morts",
          "utilisations": 2
        },
        {
          "tradition": "ombre",
          "nom": "foulée des ombres",
          "utilisations": 2
        },
        {
          "tradition": "ombre",
          "nom": "mur de ténèbres",
          "utilisations": 6
        },
        {
          "tradition": "ombre",
          "nom": "sombres portails",
          "utilisations": 1
        },
        {
          "tradition": "ombre",
          "nom": "ténèbres",
          "utilisations": 3
        }
      ]
    },
    "finDuRound": [
      {
        "nom": "Brûlée par le soleil",
        "texte": "Rose Noire subit 2d6 dégâts si elle se trouve dans une zone éclairée par la lumière du soleil."
      }
    ],
    "adversaireEpique": false,
    "deuxTetes": false,
    "source": {
      "livre": "AT2",
      "page": 133
    }
  },
  {
    "nom": "Xox",
    "kind": "CREATURE",
    "camp": "ennemi",
    "difficulte": 250,
    "descripteur": "Ogre",
    "effroi": "effrayant",
    "gabarit": "2",
    "perception": 8,
    "sens": [
      "aveugle"
    ],
    "defense": 15,
    "armure": null,
    "bouclier": 0,
    "sante": 160,
    "folie": 4,
    "corruption": 3,
    "attributs": {
      "force": 16,
      "agilite": 11,
      "intellect": 8,
      "volonte": 12
    },
    "vitesse": 10,
    "deplacements": [],
    "immunites": {
      "degats": [],
      "afflictions": [
        "aveugle"
      ]
    },
    "traits": [],
    "attaques": [
      {
        "nom": "Épée à deux mains",
        "type": "melee",
        "portee": null,
        "bonus": 6,
        "avantages": 2,
        "degats": "6d6 plus Décapitation",
        "extra20": null,
        "allonge": 0,
        "talents": [
          {
            "nom": "Décapitation",
            "texte": "Si la cible est neutralisée à cause de cette attaque, Xox lui tranche la tête qui est propulsée à 1d6 m."
          }
        ]
      }
    ],
    "attaquesSpeciales": [
      {
        "nom": "Balayage",
        "texte": "Xox donne un puissant coup d’épée en balayant tout devant lui. Chaque créature située jusqu’à 2 m de Xox doit obtenir un succès à un test d’Agilité avec 2 désavantages ou être frappée par l’arme et subir 6d6 dégâts."
      }
    ],
    "actionsSpeciales": [
      {
        "nom": "Dévorer",
        "texte": "Choisissez une créature vulnérable ou morte de Gabarit 1 ou plus petite à portée d’allonge de Xox. Xox la saisit et la dévore, ce qui la tue instantanément."
      },
      {
        "nom": "Régurgitation",
        "texte": "Quand Xox subit des dégâts, il peut utiliser une action déclenchée pour régurgiter de la nourriture partiellement digérée dans un cône de 3 m de long qui s’étend à partir d’un point à sa portée. Toute créature présente dans la zone doit faire un test d’Agilité. Une créature subit 2d6 dégâts et est affaiblie pendant 1 round en cas d’échec, et juste la moitié des dégâts en cas de succès. Une fois que Xox a utilisé Régurgitation, il doit Dévorer avant de pouvoir l’utiliser à nouveau."
      }
    ],
    "magie": null,
    "finDuRound": [],
    "adversaireEpique": false,
    "deuxTetes": false,
    "source": {
      "livre": "AT2",
      "page": 133
    }
  },
  {
    "nom": "Gorgol",
    "kind": "CREATURE",
    "camp": "ennemi",
    "difficulte": 50,
    "descripteur": "Humain",
    "effroi": null,
    "gabarit": "1",
    "perception": 15,
    "sens": [],
    "defense": 12,
    "armure": null,
    "bouclier": 0,
    "sante": 46,
    "folie": 6,
    "corruption": 3,
    "attributs": {
      "force": 9,
      "agilite": 12,
      "intellect": 13,
      "volonte": 9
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
        "nom": "Long couteau",
        "type": "melee",
        "portee": null,
        "bonus": 2,
        "avantages": 2,
        "degats": "2d6 plus Poison",
        "extra20": null,
        "allonge": 0,
        "talents": [
          {
            "nom": "Poison",
            "texte": "Si la cible est une créature vivante, elle doit effectuer un test de Force avec 1 désavantage. En cas d’échec, elle subit 3d6 dégâts et devient empoisonnée pendant 1 min. À la fin de chaque round, la créature empoisonnée doit obtenir un succès à un test de Force ou tomber à terre et être inconsciente pendant 24 h."
          }
        ]
      },
      {
        "nom": "Arbalète de poing",
        "type": "distance",
        "portee": "courte",
        "bonus": 2,
        "avantages": 2,
        "degats": "2d6 plus Poison",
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
          "tradition": "transformation",
          "nom": "forme animale",
          "utilisations": 1
        },
        {
          "tradition": "transformation",
          "nom": "masque",
          "utilisations": 2
        }
      ]
    },
    "finDuRound": [],
    "adversaireEpique": false,
    "deuxTetes": false,
    "source": {
      "livre": "AT2",
      "page": 134
    }
  },
  {
    "nom": "Chevalier Macabre",
    "kind": "CREATURE",
    "camp": "ennemi",
    "difficulte": 5,
    "descripteur": "Mort-vivant",
    "effroi": "effrayant",
    "gabarit": "2",
    "perception": 10,
    "sens": [
      "vision des ténèbres"
    ],
    "defense": 14,
    "armure": null,
    "bouclier": 2,
    "sante": 20,
    "folie": null,
    "corruption": 1,
    "attributs": {
      "force": 13,
      "agilite": 12,
      "intellect": 8,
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
        "effraye",
        "empoisonne",
        "endormi",
        "fatigue",
        "malade"
      ]
    },
    "traits": [],
    "attaques": [
      {
        "nom": "Lance",
        "type": "melee",
        "portee": null,
        "bonus": 3,
        "avantages": 1,
        "degats": "1d6 + 1",
        "extra20": null,
        "allonge": 0
      },
      {
        "nom": "Sabots",
        "type": "melee",
        "portee": null,
        "bonus": 3,
        "avantages": 1,
        "degats": "1d6",
        "extra20": null,
        "allonge": 0
      }
    ],
    "attaquesSpeciales": [
      {
        "nom": "Frappe et coup de sabot",
        "texte": "Le chevalier macabre attaque avec sa lance et ses sabots."
      },
      {
        "nom": "Piétiner",
        "texte": "Le chevalier macabre se déplace jusqu’à sa Vitesse en ligne droite. S’il entre dans l’espace d’une autre créature, cette dernière doit obtenir un succès à un test d’Agilité ou subir 1d6 dégâts et tomber à terre."
      }
    ],
    "actionsSpeciales": [
      {
        "nom": "Galop",
        "texte": "Le chevalier macabre se déplace jusqu’à trois fois sa Vitesse."
      }
    ],
    "magie": null,
    "finDuRound": [],
    "adversaireEpique": false,
    "deuxTetes": false,
    "source": {
      "livre": "AT2",
      "page": 135
    }
  },
  {
    "nom": "Héraut Funeste",
    "kind": "CREATURE",
    "camp": "ennemi",
    "difficulte": 50,
    "descripteur": "Mort-vivant",
    "effroi": "effrayant",
    "gabarit": "1",
    "perception": 16,
    "sens": [
      "vision des ténèbres"
    ],
    "defense": 13,
    "armure": null,
    "bouclier": 0,
    "sante": 60,
    "folie": null,
    "corruption": 6,
    "attributs": {
      "force": 10,
      "agilite": 13,
      "intellect": 14,
      "volonte": 13
    },
    "vitesse": 14,
    "deplacements": [
      "volant"
    ],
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
        "malade"
      ]
    },
    "traits": [
      {
        "nom": "Commander les morts",
        "texte": "Chaque mort-vivant allié au héraut funeste à portée moyenne de lui effectue ses jets d’attaque et ses tests avec 1 avantage et impose 1 désavantage aux jets d’attaque effectués contre lui."
      },
      {
        "nom": "Ombres persistantes",
        "texte": "Des ombres magiques tourbillonnent autour du héraut funeste et l’occultent partiellement. Les ombres répriment la lumière naturelle et celle créée par des sorts de rang 4 ou inférieur."
      }
    ],
    "attaques": [
      {
        "nom": "Épée",
        "type": "melee",
        "portee": null,
        "bonus": 0,
        "avantages": 3,
        "degats": "2d6 + 2",
        "extra20": null,
        "allonge": 0
      }
    ],
    "attaquesSpeciales": [
      {
        "nom": "Sombre feu",
        "texte": "Le héraut funeste projette des rubans de feu noir sur une créature ou un objet situé jusqu’à portée extrême. Effectuez un jet d’attaque d’Intellect contre son Agilité. En cas de succès, le feu noir touche et inflige 3d6 dégâts. Sur un jet d’attaque d’au moins 20 qui surmonte le seuil de difficulté d’au moins 5 points, la cible subit 3d6 dégâts supplémentaires."
      }
    ],
    "actionsSpeciales": [],
    "magie": {
      "puissance": 3,
      "sorts": [
        {
          "tradition": "necromancie",
          "nom": "crâne hurlant",
          "utilisations": 1
        },
        {
          "tradition": "necromancie",
          "nom": "emprise spectrale",
          "utilisations": 4
        },
        {
          "tradition": "necromancie",
          "nom": "moisson de l’âme",
          "utilisations": 2
        },
        {
          "tradition": "necromancie",
          "nom": "puits de sombre puissance",
          "utilisations": 1
        },
        {
          "tradition": "ombre",
          "nom": "éclairs noirs du Royaume des morts",
          "utilisations": 1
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
        },
        {
          "tradition": "ombre",
          "nom": "mur de ténèbres",
          "utilisations": 4
        },
        {
          "tradition": "ombre",
          "nom": "ténèbres",
          "utilisations": 2
        }
      ]
    },
    "finDuRound": [],
    "adversaireEpique": false,
    "deuxTetes": false,
    "source": {
      "livre": "AT2",
      "page": 135
    }
  },
  {
    "nom": "Vance Swiet",
    "kind": "CREATURE",
    "camp": "ennemi",
    "difficulte": 25,
    "descripteur": "Humain",
    "effroi": null,
    "gabarit": "1",
    "perception": 13,
    "sens": [],
    "defense": 10,
    "armure": null,
    "bouclier": 0,
    "sante": 20,
    "folie": 3,
    "corruption": 3,
    "attributs": {
      "force": 12,
      "agilite": 10,
      "intellect": 13,
      "volonte": 9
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
        "bonus": 2,
        "avantages": 0,
        "degats": "1d6 + 2",
        "extra20": null,
        "allonge": 0
      }
    ],
    "attaquesSpeciales": [],
    "actionsSpeciales": [
      {
        "nom": "Débordement de plaisir",
        "texte": "Vance utilise une action pour provoquer des sensations de plaisir intense dans un rayon de 3 m à partir d’un point situé dans son champ de vision et à portée. Toutes les créatures de son choix situé dans la zone doivent réussir un test de Volonté ou être étourdies pendant 1 min. Le fait de subir des dégâts supprime l’affliction. Une fois que Vance a utilisé cette action, il ne peut pas recommencer tant qu’il n’a pas terminé un repos."
      },
      {
        "nom": "Prière",
        "texte": "Lorsqu’une créature à portée courte fait un jet d’attaque ou un test, Vance peut utiliser une action déclenchée pour lui accorder un avantage."
      }
    ],
    "magie": {
      "puissance": 2,
      "sorts": [
        {
          "tradition": "telepathie",
          "nom": "pensées partagées",
          "utilisations": 3
        },
        {
          "tradition": "telepathie",
          "nom": "poignard mental",
          "utilisations": 2
        },
        {
          "tradition": "telepathie",
          "nom": "répulsion",
          "utilisations": 1
        },
        {
          "tradition": "theurgie",
          "nom": "bénédiction",
          "utilisations": 2
        },
        {
          "tradition": "theurgie",
          "nom": "condamnation",
          "utilisations": 3
        }
      ]
    },
    "finDuRound": [],
    "adversaireEpique": false,
    "deuxTetes": false,
    "source": {
      "livre": "AT2",
      "page": 172
    }
  },
  {
    "nom": "Keyane Corvence",
    "kind": "CREATURE",
    "camp": "ennemi",
    "difficulte": 10,
    "descripteur": "Humain",
    "effroi": null,
    "gabarit": "1",
    "perception": 14,
    "sens": [],
    "defense": 12,
    "armure": null,
    "bouclier": 0,
    "sante": 18,
    "folie": 4,
    "corruption": 2,
    "attributs": {
      "force": 10,
      "agilite": 12,
      "intellect": 12,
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
        "nom": "Dévouée à Vance",
        "texte": "Lorsque Keyane voit Vance subir des dégâts, elle fait ses jets d’attaque avec 1 avantage pendant 1 min. Cet effet est cumulatif."
      }
    ],
    "attaques": [
      {
        "nom": "Long couteau",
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
    "actionsSpeciales": [],
    "magie": null,
    "finDuRound": [],
    "adversaireEpique": false,
    "deuxTetes": false,
    "source": {
      "livre": "AT2",
      "page": 173
    }
  },
  {
    "nom": "Homme de Main du Culte",
    "kind": "CREATURE",
    "camp": "ennemi",
    "difficulte": 5,
    "descripteur": "Humain",
    "effroi": null,
    "gabarit": "1",
    "perception": 10,
    "sens": [],
    "defense": 12,
    "armure": null,
    "bouclier": 0,
    "sante": 17,
    "folie": 1,
    "corruption": 1,
    "attributs": {
      "force": 12,
      "agilite": 12,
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
    "attaquesSpeciales": [
      {
        "nom": "Lacet étrangleur",
        "texte": "L’homme de main effectue un jet d’attaque de Force contre l’Agilité d’une créature à sa portée et qui ne fait pas plus de 1 Gabarit de plus que lui. S’il a déjà saisi sa cible, le jet est un succès automatique. Sur un succès, l’homme de main enroule le lacet autour du cou de la cible et serre. Elle subit 1d6 dégâts et est saisie pendant 1 round. Une cible ainsi saisie effectue ses jets d’attaque pour échapper à cette saisie avec 1 désavantage."
      }
    ],
    "actionsSpeciales": [],
    "magie": null,
    "finDuRound": [],
    "adversaireEpique": false,
    "deuxTetes": false,
    "source": {
      "livre": "AT2",
      "page": 173
    }
  }
]
);
