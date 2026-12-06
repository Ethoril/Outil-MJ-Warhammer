// Fichier généré par `node tools/ombre/extraire-creatures-supplements.mjs SEC` — ne pas modifier à la main.
// Fiches de créatures et PNJ de Secrets du Seigneur Démon (SEC), texte extrait de OSD_03_Secrets_du_Seigneur_Demon_web_v1a.txt
// (55 fiches ; page imprimée = page PDF - 2).
// Textes copiés tels quels (espaces normalisées) ; ce que la fiche ne dit pas reste null ou vide.
export const BESTIAIRE_SEC = Object.freeze(
[
  {
    "nom": "Seigneur Loup",
    "kind": "CREATURE",
    "camp": "ennemi",
    "difficulte": null,
    "descripteur": "Animal",
    "effroi": null,
    "gabarit": "2",
    "perception": 17,
    "sens": [
      "vision des ténèbres"
    ],
    "defense": 16,
    "armure": null,
    "bouclier": 0,
    "sante": 60,
    "folie": null,
    "corruption": null,
    "attributs": {
      "force": 15,
      "agilite": 13,
      "intellect": 12,
      "volonte": 13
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
        "nom": "Morsure",
        "type": "melee",
        "portee": null,
        "bonus": 5,
        "avantages": 2,
        "degats": "3d6 + 1 plus Mettre à terre",
        "extra20": null,
        "allonge": 0,
        "talents": [
          {
            "nom": "Mettre à terre",
            "texte": "La cible doit effectuer un test d’Agilité. Si elle échoue, elle tombe à terre ou subit 1d6 dégâts supplémentaires si elle l’est déjà."
          }
        ]
      }
    ],
    "attaquesSpeciales": [
      {
        "nom": "Attaque véloce",
        "texte": "Le Seigneur Loup se déplace de la moitié de sa Vitesse puis attaque avec sa morsure. S’il rate son jet d’attaque, il peut utiliser une action déclenchée pour battre en retraite."
      }
    ],
    "actionsSpeciales": [],
    "magie": null,
    "finDuRound": [],
    "adversaireEpique": false,
    "deuxTetes": false,
    "source": {
      "livre": "SEC",
      "page": 48
    }
  },
  {
    "nom": "Cheval Blafard",
    "kind": "CREATURE",
    "camp": "ennemi",
    "difficulte": null,
    "descripteur": "Esprit",
    "effroi": "effrayant",
    "gabarit": "2",
    "perception": 15,
    "sens": [
      "vision véritable"
    ],
    "defense": 15,
    "armure": null,
    "bouclier": 0,
    "sante": 50,
    "folie": null,
    "corruption": null,
    "attributs": {
      "force": 15,
      "agilite": 12,
      "intellect": 10,
      "volonte": 15
    },
    "vitesse": 12,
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
        "nom": "Intangible",
        "texte": "Les dégâts des armes sont réduits de moitié contre le cheval blafard. De plus, il peut traverser des objets solides et d’autres créatures et ignore les effets des terrains difficiles."
      },
      {
        "nom": "Accorder l’intangibilité",
        "texte": "La créature qui convoque le cheval blafard peut le monter. Tant qu’elle est sur son dos, elle gagne le trait Intangible."
      }
    ],
    "attaques": [
      {
        "nom": "Dents et sabots",
        "type": "melee",
        "portee": null,
        "bonus": 5,
        "avantages": 1,
        "degats": "2d6 + 2",
        "extra20": null,
        "allonge": 0
      }
    ],
    "attaquesSpeciales": [],
    "actionsSpeciales": [
      {
        "nom": "Galop",
        "texte": "Le cheval se déplace jusqu’à trois fois sa Vitesse."
      }
    ],
    "magie": null,
    "finDuRound": [],
    "adversaireEpique": false,
    "deuxTetes": false,
    "source": {
      "livre": "SEC",
      "page": 52
    }
  },
  {
    "nom": "Chat Noir",
    "kind": "CREATURE",
    "camp": "ennemi",
    "difficulte": null,
    "descripteur": "Fée",
    "effroi": null,
    "gabarit": "1",
    "perception": 13,
    "sens": [
      "vision des ténèbres"
    ],
    "defense": 15,
    "armure": null,
    "bouclier": 0,
    "sante": 20,
    "folie": null,
    "corruption": null,
    "attributs": {
      "force": 14,
      "agilite": 14,
      "intellect": 8,
      "volonte": 11
    },
    "vitesse": 12,
    "deplacements": [],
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
        "nom": "Morsure",
        "type": "melee",
        "portee": null,
        "bonus": 4,
        "avantages": 2,
        "degats": "1d6",
        "extra20": null,
        "allonge": 0
      },
      {
        "nom": "Griffes",
        "type": "melee",
        "portee": null,
        "bonus": 4,
        "avantages": 2,
        "degats": "1d3",
        "extra20": null,
        "allonge": 0
      }
    ],
    "attaquesSpeciales": [
      {
        "nom": "Griffes et morsure",
        "texte": "Vous attaquez deux fois avec vos griffes et une fois avec votre morsure."
      },
      {
        "nom": "Attaque bondissante",
        "texte": "Vous vous déplacez jusqu’à votre Vitesse et vous attaquez deux fois avec vos griffes en infligeant 1d6 dégâts supplémentaires pour chaque attaque réussie."
      }
    ],
    "actionsSpeciales": [
      {
        "nom": "Croisement funeste",
        "texte": "Quand vous vous déplacez, vous pouvez utiliser une action déclenchée pour maudire une créature à 1 m de vous. La cible doit obtenir un succès à un test de Volonté ou être maudite pendant 1 min ou jusqu’à ce que vous utilisiez à nouveau Croisement funeste. Une créature maudite effectue tous ses jets d’attaque et tous ses tests avec 1 désavantage. De plus, à chaque fois que la cible obtient un total de 0 ou moins à un jet d’attaque ou à un test, elle gagne 1 point de Folie."
      }
    ],
    "magie": null,
    "finDuRound": [],
    "adversaireEpique": false,
    "deuxTetes": false,
    "source": {
      "livre": "SEC",
      "page": 66
    },
    "notes": "+ votre valeur de Santé"
  },
  {
    "nom": "Flamme Contrôlée",
    "kind": "CREATURE",
    "camp": "ennemi",
    "difficulte": null,
    "descripteur": "Créature artificielle",
    "effroi": null,
    "gabarit": "1/2",
    "perception": 5,
    "sens": [
      "vision véritable"
    ],
    "defense": 10,
    "armure": null,
    "bouclier": 0,
    "sante": 20,
    "folie": null,
    "corruption": null,
    "attributs": {
      "force": 10,
      "agilite": 14,
      "intellect": 5,
      "volonte": 5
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
        "endormi",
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
        "nom": "Forme ardente",
        "texte": "Les armes infligent moitié moins de dégâts à une flamme contrôlée. De plus, elle flamboie légèrement et illumine une zone de 10 m autour d’elle."
      }
    ],
    "attaques": [
      {
        "nom": "Contact ardent",
        "type": "melee",
        "portee": null,
        "bonus": 4,
        "avantages": 1,
        "degats": "2d6 plus Embrasement",
        "extra20": null,
        "allonge": 1,
        "talents": [
          {
            "nom": "Embrasement",
            "texte": "La créature doit obtenir un succès à un test d’Agilité avec 1 désavantage ou prendre feu."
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
      "livre": "SEC",
      "page": 67
    },
    "notes": "Gabarit : 1/2 ou inférieur"
  },
  {
    "nom": "Le Gunyain",
    "kind": "CREATURE",
    "camp": "ennemi",
    "difficulte": 250,
    "descripteur": "Plante",
    "effroi": null,
    "gabarit": "10",
    "perception": 20,
    "sens": [
      "vision véritable"
    ],
    "defense": 15,
    "armure": null,
    "bouclier": 0,
    "sante": 300,
    "folie": null,
    "corruption": 10,
    "attributs": {
      "force": 18,
      "agilite": 5,
      "intellect": 18,
      "volonte": 18
    },
    "vitesse": 0,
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
        "cumul de Folie",
        "être déplacé contre sa volonté"
      ]
    },
    "traits": [
      {
        "nom": "Fatalité de la corruption",
        "texte": "Chaque créature dont la valeur de Corruption est d’au moins 1 et qui se trouve jusqu’à portée extrême du Gunyain est affaiblie."
      },
      {
        "nom": "Dévorer les damnés",
        "texte": "Quand une créature est neutralisée à cause d’une attaque effectuée par le Gunyain ou devient folle en raison de points de Folie cumulés à cause de l’arbre, le sol s’ouvre sous ses pieds et elle est avalée par la terre. Après quoi, le sol se referme et la créature est tuée instantanément. Un round plus tard, ce qui ressemble au visage de la créature apparaît quelque part sur l’écorce du Gunyain et ce dernier augmente sa Santé d’une valeur égale à la valeur de Corruption de la créature."
      },
      {
        "nom": "Vulnérabilité au feu",
        "texte": "Le feuinflige le double des dégâts au Gunyain."
      }
    ],
    "attaques": [
      {
        "nom": "Branches",
        "type": "melee",
        "portee": null,
        "bonus": 8,
        "avantages": 2,
        "degats": "3d6 plus Enchevêtrement, ou 5d6 dégâts contre une cible immobilisée",
        "extra20": null,
        "allonge": 5,
        "talents": [
          {
            "nom": "Enchevêtrement",
            "texte": "Si la cible est en contact avec le sol, elle doit obtenir un succès à un test d’Agilité avec 2 désavantages ou être immobilisée. Une créature immobilisée peut utiliser une action pour effectuer un test de Force avec 2 désavantages pour se débarrasser de cette affliction."
          }
        ]
      }
    ],
    "attaquesSpeciales": [
      {
        "nom": "Déluge de branches",
        "texte": "Le Gunyain attaque jusqu’à cinq créatures avec ses branches et il effectue chaque jet d’attaque avec 1 désavantage."
      },
      {
        "nom": "Destinée",
        "texte": "Le Gunyain effectue un jet d’attaque de Volonté contre l’Intellect d’une créature jusqu’à portée longue. En cas de succès, la créature cumule 1 point de Corruption et gagne de la Chance. Si elle a déjà de la Chance, elle peut l’utiliser une fois supplémentaire. En cas d’échec, la cible est immunisée contre Destinée jusqu’à ce qu’elle se soit reposée."
      }
    ],
    "actionsSpeciales": [],
    "magie": null,
    "finDuRound": [
      {
        "nom": "Saisie écrasante",
        "texte": "Chaque créature immobilisée par le Gunyain subit 1d6+2 dégâts en étant écrasée par ses branches."
      }
    ],
    "adversaireEpique": false,
    "deuxTetes": false,
    "source": {
      "livre": "SEC",
      "page": 82
    }
  },
  {
    "nom": "Asraï",
    "kind": "CREATURE",
    "camp": "ennemi",
    "difficulte": 5,
    "descripteur": "Fée",
    "effroi": null,
    "gabarit": "1/12",
    "perception": 12,
    "sens": [
      "vision des ténèbres"
    ],
    "defense": 12,
    "armure": null,
    "bouclier": 0,
    "sante": 5,
    "folie": null,
    "corruption": null,
    "attributs": {
      "force": 5,
      "agilite": 12,
      "intellect": 9,
      "volonte": 10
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
        "charme",
        "malade"
      ]
    },
    "traits": [
      {
        "nom": "Défense contre les sorts",
        "texte": "Les sorts infligent moitié moins de dégâts à une asraï et cette dernière effectue les tests pour y résister avec 1 avantage. Une créature qui l’attaque avec un sort effectue son jet d’attaque avec 1 désavantage."
      },
      {
        "nom": "Vulnérabilité au fer",
        "texte": "Une asraï est affaiblie quand elle est en contact avec du fer."
      },
      {
        "nom": "Liquéfaction",
        "texte": "Quand une asraï est saisie, elle subit des dégâts égaux à sa Santé et se liquéfie."
      }
    ],
    "attaques": [
      {
        "nom": "Toucher brûlant",
        "type": "melee",
        "portee": null,
        "bonus": 2,
        "avantages": 1,
        "degats": "1d6 d’acide",
        "extra20": "Cicatrice",
        "allonge": 0,
        "talents": [
          {
            "nom": "Cicatrice",
            "texte": "Si la cible est une créature vivante, elle est étourdie pendant 1 round après avoir été brûlée par le contact de l’asraï."
          }
        ]
      }
    ],
    "attaquesSpeciales": [
      {
        "nom": "Mort aqueuse",
        "texte": "Pour utiliser cette attaque spéciale, au moins trois autres asraïs doivent avoir choisi cette asraï comme cible de leur action spéciale Octroi d’essence et elle doit être dans un espace contenant au moins 2,5 cm d’eau. L’asraï effectue un jet d’attaque de Volonté contre la Volonté d’une créature à portée courte qui peut la voir. En cas de succès, la créature ciblée doit utiliser son prochain tour pour se déplacer vers l’asraï et tomber à terre. Si la créature tombe à terre dans un espace contenant au moins 2,5 cm d’eau, elle devient vulnérable, inhale de l’eau et est sujette à la suffocation (L’Ombre du Seigneur Démon, page 204). À la fin de chaque round, une créature ainsi affectée doit effectuer un test de Volonté. Sur un succès, l’effet de Mort aqueuse cesse."
      }
    ],
    "actionsSpeciales": [
      {
        "nom": "Octroi d’essence",
        "texte": "L’asraï transfère pendant un round son essence à une autre asraï à portée courte."
      }
    ],
    "magie": null,
    "finDuRound": [
      {
        "nom": "Détruite par le soleil",
        "texte": "Si une asraï se trouve dans une zone éclairée par le soleil, elle subit des dégâts égaux à sa Santé et se dissout en une mare d’eau."
      }
    ],
    "adversaireEpique": false,
    "deuxTetes": false,
    "source": {
      "livre": "SEC",
      "page": 90
    }
  },
  {
    "nom": "Banshie",
    "kind": "CREATURE",
    "camp": "ennemi",
    "difficulte": 500,
    "descripteur": "Esprit",
    "effroi": "terrifiant",
    "gabarit": "1",
    "perception": 15,
    "sens": [
      "vision véritable"
    ],
    "defense": 17,
    "armure": null,
    "bouclier": 0,
    "sante": 80,
    "folie": null,
    "corruption": null,
    "attributs": {
      "force": null,
      "agilite": 17,
      "intellect": 12,
      "volonte": 15
    },
    "vitesse": 12,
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
        "aveugle",
        "assourdi",
        "malade",
        "fatigue",
        "immobilise",
        "empoisonne",
        "endormi",
        "ralenti"
      ],
      "autres": [
        "cumul de Folie"
      ]
    },
    "traits": [
      {
        "nom": "Défense contre les sorts",
        "texte": "Les sorts infligent moitié moins de dégâts à une banshie et cette dernière effectue les tests pour y résister avec 1 avantage. Une créature attaquant une banshie avec un sort effectue son jet d’attaque avec 1 désavantage."
      },
      {
        "nom": "Intangible",
        "texte": "Les dégâts des armes sont réduits de moitié contre les banshies. De plus, elles peuvent traverser des objets solides et d’autres créatures et ignorent les effets des terrains difficiles."
      },
      {
        "nom": "Horreur fatale",
        "texte": "Une créature qui cumule des points de Folie à cause d’une banshie doit obtenir un succès à un test de Force ou subir des dégâts égaux à sa vitesse de guérison. Une créature rendue folle à cause de ce cumul de Folie subit à la place des dégâts égaux à sa Santé."
      },
      {
        "nom": "Perception de la vie",
        "texte": "Une banshie sait où se trouve chaque créature vivante dans un rayon de 1,5 km autour d’elle. Ces êtres vivants ne peuvent se cacher de la banshie qui, pour ses jets d’attaque, ignore tout désavantage lié à un obscurcissement dont ils pourraient bénéficier."
      },
      {
        "nom": "Affaiblie par le soleil",
        "texte": "Une banshie est affaiblie tant qu’elle se trouve dans une zone exposée à la lumière du soleil."
      }
    ],
    "attaques": [
      {
        "nom": "Contact glacial",
        "type": "melee",
        "portee": null,
        "bonus": 7,
        "avantages": 1,
        "degats": "4d6",
        "extra20": "Désespoir",
        "allonge": 0,
        "talents": [
          {
            "nom": "Désespoir",
            "texte": "La cible doit réussir un test de Volonté ou gagner 1 point de Folie."
          }
        ]
      }
    ],
    "attaquesSpeciales": [
      {
        "nom": "Lamentation",
        "texte": "La banshie hurle. Chaque créature vivante à portée moyenne et capable d’entendre doit obtenir un succès sur un test de Volonté avec 2 désavantages ou subir 8d6 dégâts et gagner 1d6 points de Folie. Une fois que la banshie a utilisé Lamentation, elle doit attendre 1 min avant de pouvoir de nouveau l’utiliser."
      }
    ],
    "actionsSpeciales": [
      {
        "nom": "Dérive",
        "texte": "La banshie utilise une action ou une action déclenchée à son tour pour se déplacer à sa Vitesse sans déclencher d’attaques gratuites."
      }
    ],
    "magie": null,
    "finDuRound": [
      {
        "nom": "Présence mortelle",
        "texte": "Chaque créature vivante à portée courte doit obtenir un succès à un test de Force ou subir 1d6 dégâts. Les plantes dans la zone d’effet flétrissent et meurent."
      },
      {
        "nom": "Récupération épique",
        "texte": "La banshie se débarrasse d’une de ses afflictions."
      },
      {
        "nom": "Adversaire épique",
        "texte": "Lancez 1d3 + 1 pour déterminer le nombre d’actions de la banshie au prochain round. La banshie peut utiliser ces actions au cours de n’importe quel tour et peut le faire avant que ses ennemis aient agi. À chaque fois que la banshie utilise une action, elle peut se déplacer de sa vitesse avant ou après cette action."
      }
    ],
    "adversaireEpique": true,
    "deuxTetes": false,
    "source": {
      "livre": "SEC",
      "page": 91
    }
  },
  {
    "nom": "Bean Nighe",
    "kind": "CREATURE",
    "camp": "ennemi",
    "difficulte": 50,
    "descripteur": "Fée",
    "effroi": "terrifiant",
    "gabarit": "1",
    "perception": 11,
    "sens": [
      "vision des ombres"
    ],
    "defense": 13,
    "armure": null,
    "bouclier": 0,
    "sante": 25,
    "folie": null,
    "corruption": null,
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
      ],
      "autres": [
        "cumul de Folie"
      ]
    },
    "traits": [
      {
        "nom": "Défense contre les sorts",
        "texte": "Les sorts infligent moitié moins de dégâts à une bean nighe et cette dernière effectue les tests pour y résister avec 1 avantage. Une créature qui l’attaque avec un sort effectue son jet d’attaque avec 1 désavantage."
      },
      {
        "nom": "Sinistre présage",
        "texte": "Une créature qui cumule des points de Folie en voyant une bean nighe doit obtenir un succès à un test de Volonté ou être persuadée que les vêtements ensanglantés qu’elle nettoie sont les siens. La créature est affligée d’une malédiction. Elle est affaiblie et, chaque fois qu’elle prend des dégâts, elle en subit 1d6 supplémentaires. La créature maudite peut utiliser une action pour transmettre la malédiction à une créature à portée courte qui a 0 point de Corruption (aucun jet d’attaque nécessaire). La créature qui transmet la malédiction gagne 1 point de Corruption. La malédiction persiste jusqu’à ce que la bean nighe utilise une action pour y mettre un terme."
      },
      {
        "nom": "Vulnérabilité au fer",
        "texte": "Une bean nighe est affaiblie quand elle est en contact avec du fer."
      },
      {
        "nom": "Enfant adoptif",
        "texte": "Une créature qui a saisi une bean nighe peut utiliser une action pour téter un des seins de la fée. La bean nighe devient contrainte jusqu’à ce qu’elle subisse des dégâts ou jusqu’au lever du soleil. Elle croit que la créature qui l’a contrainte est son enfant."
      }
    ],
    "attaques": [
      {
        "nom": "Orteils griffus",
        "type": "melee",
        "portee": null,
        "bonus": 3,
        "avantages": 1,
        "degats": "2d6",
        "extra20": null,
        "allonge": 0
      },
      {
        "nom": "Linges ensanglantés",
        "type": "melee",
        "portee": null,
        "bonus": 3,
        "avantages": 1,
        "degats": "1d3 plus Malédiction d’infirmité",
        "extra20": null,
        "allonge": 1,
        "talents": [
          {
            "nom": "Malédiction d’infirmité",
            "texte": "La cible doit obtenir un succès à un test d’Agilité avec 1 avantage ou être mise à terre et être maudite jusqu’à ce que la bean nighe utilise une action pour la relever ou qu’elle meurt. Une créature ainsi maudite peut aussi se débarrasser de cette malédiction en se baignant dans le sang d’un enfant mort-né. Elle gagne 1 point de Corruption. Tant qu’elle est ainsi maudite, la créature ne peut se relever, marcher, courir, nager ou utiliser une action pour Sprinter. Si la créature a le trait volant, elle ne peut pas non plus voler."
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
      "livre": "SEC",
      "page": 92
    }
  },
  {
    "nom": "Cù-sìth",
    "kind": "CREATURE",
    "camp": "ennemi",
    "difficulte": 50,
    "descripteur": "Fée",
    "effroi": null,
    "gabarit": "1",
    "perception": 14,
    "sens": [
      "vision des ombres"
    ],
    "defense": 13,
    "armure": null,
    "bouclier": 0,
    "sante": 30,
    "folie": null,
    "corruption": null,
    "attributs": {
      "force": 14,
      "agilite": 12,
      "intellect": 10,
      "volonte": 11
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
        "texte": "Les sorts infligent moitié moins de dégâts à un cù-sìth et ce dernier effectue les tests pour y résister avec 1 avantage. Une créature qui l’attaque avec un sort effectue son jet d’attaque avec 1 désavantage."
      },
      {
        "nom": "Foulée silencieuse",
        "texte": "Un cù-sìth ne fait pas de bruit quand il se déplace, à moins qu’il choisisse d’en faire."
      },
      {
        "nom": "Vulnérabilité au fer",
        "texte": "Un cù-sìth est affaibli quand il est en contact avec du fer."
      }
    ],
    "attaques": [
      {
        "nom": "Crocs",
        "type": "melee",
        "portee": null,
        "bonus": 4,
        "avantages": 1,
        "degats": "1d6 + 3",
        "extra20": "Mise à terre",
        "allonge": 0,
        "talents": [
          {
            "nom": "Mise à terre",
            "texte": "La cible, s’il s’agit d’une créature avec un Gabarit inférieur ou égal à celui du cù-sìth, doit obtenir un succès à un test d’Agilité ou tomber à terre."
          }
        ]
      }
    ],
    "attaquesSpeciales": [
      {
        "nom": "Aboiement",
        "texte": "Le cù-sìth utilise une action et aboie trois fois ; ses aboiements peuvent être entendus jusqu’à 1d3+1 km. Chaque créature à portée longue qui entend le cù-sìth doit obtenir un succès à un test de Volonté ou être effrayée pendant 1 min. Une fois qu’il a effectué cette attaque, un cù-sìth ne peut plus le faire pendant 1 min."
      }
    ],
    "actionsSpeciales": [],
    "magie": null,
    "finDuRound": [],
    "adversaireEpique": false,
    "deuxTetes": false,
    "source": {
      "livre": "SEC",
      "page": 92
    }
  },
  {
    "nom": "Elfe Noble",
    "kind": "CREATURE",
    "camp": "ennemi",
    "difficulte": 50,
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
    "sante": 21,
    "folie": null,
    "corruption": null,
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
        "texte": "Les sorts infligent la moitié des dégâts aux elfes nobles et ces derniers effectuent les tests pour y résister avec 1 avantage. Une créature attaquant un elfe avec un sort effectue son jet d’attaque avec 1 désavantage."
      },
      {
        "nom": "Présence envoûtante",
        "texte": "Un elfe noble effectue ses jets d’attaque dans un cadre social avec 1 avantage. Tout contact avec un objet en fer suspend ce trait pendant 1 min."
      },
      {
        "nom": "Vulnérabilité au fer",
        "texte": "Un elfe noble est affaibli quand il est en contact avec du fer. De plus, si un elfe touche ou est touché par un objet en fer, il perd Défense contre les sorts pendant 1 min."
      }
    ],
    "attaques": [
      {
        "nom": "Cimeterre en os",
        "type": "melee",
        "portee": null,
        "bonus": 5,
        "avantages": 2,
        "degats": "2d6+1 ou 4d6+1 à une cible étourdie",
        "extra20": null,
        "allonge": 0
      },
      {
        "nom": "Fléau",
        "type": "melee",
        "portee": null,
        "bonus": 5,
        "avantages": 2,
        "degats": "2d6 ou 4d6 à une cible étourdie",
        "extra20": null,
        "allonge": 0
      }
    ],
    "attaquesSpeciales": [
      {
        "nom": "Majesté",
        "texte": "Chaque créature qui n’est pas une fée à portée courte et qui peut voir l’elfe noble doit effectuer un test de Volonté. En cas d’échec, la créature gagne 1 point de Folie. Les créatures qui cumulent des points de Folie de cette façon sont étourdies au lieu d’être effrayées. Sur un succès, la créature est immunisée contre cette attaque jusqu’à ce qu’elle termine un repos."
      },
      {
        "nom": "Incantation de combat",
        "texte": "Quand un noble utilise une action pour lancer un sort, il peut utiliser une action déclenchée pour effectuer une attaque avec une arme."
      }
    ],
    "actionsSpeciales": [],
    "magie": {
      "puissance": 3,
      "sorts": [
        {
          "tradition": "feerie",
          "nom": "leurrer",
          "utilisations": 4
        },
        {
          "tradition": "feerie",
          "nom": "disparition",
          "utilisations": 2
        },
        {
          "tradition": "feerie",
          "nom": "feu follet",
          "utilisations": 2
        },
        {
          "tradition": "feerie",
          "nom": "torpeur",
          "utilisations": 1
        },
        {
          "tradition": "feerie",
          "nom": "égarement",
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
      "livre": "SEC",
      "page": 93
    }
  },
  {
    "nom": "Elfe Chevalier Errant",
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
    "defense": 17,
    "armure": null,
    "bouclier": 1,
    "sante": 18,
    "folie": null,
    "corruption": null,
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
        "texte": "Les sorts infligent la moitié des dégâts aux chevaliers errants elfes et ces derniers effectuent les tests pour y résister avec 1 avantage. Une créature attaquant un elfe avec un sort effectue son jet d’attaque avec 1 désavantage."
      },
      {
        "nom": "Présence envoûtante",
        "texte": "Un elfe chevalier errant effectue ses jets d’attaque dans un cadre social avec 1 avantage. Tout contact avec un objet en fer suspend ce trait pendant 1 min."
      },
      {
        "nom": "Vulnérabilité au fer",
        "texte": "Un chevalier errant elfe est affaibli quand il est en contact avec du fer. De plus, si un elfe touche ou est touché par un objet en fer, il perd Défense contre les sorts pendant 1 min."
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
        "extra20": "Raillerie cinglante",
        "allonge": 0
      },
      {
        "nom": "Coup de bouclier",
        "type": "melee",
        "portee": null,
        "bonus": 3,
        "avantages": 1,
        "degats": "1d6 plus 1d3",
        "extra20": null,
        "allonge": 0,
        "talents": [
          {
            "nom": "Raillerie cinglante",
            "texte": "La cible, s’il s’agit d’une créature vivante qui n’est pas une fée, doit obtenir un succès à un test de Volonté ou être affaiblie pendant 1 round. Si la cible est déjà affaiblie, à la place, elle tombe à terre."
          }
        ]
      }
    ],
    "attaquesSpeciales": [],
    "actionsSpeciales": [
      {
        "nom": "Danse de combat",
        "texte": "Quand une créature obtient un échec à un jet d’attaque contre un elfe chevalier errant, ce dernier peut utiliser une action déclenchée pour se déplacer de 1 m si sa Vitesse est au moins de 1."
      }
    ],
    "magie": null,
    "finDuRound": [],
    "adversaireEpique": false,
    "deuxTetes": false,
    "source": {
      "livre": "SEC",
      "page": 93
    },
    "notes": "Défense : écailles en bronze"
  },
  {
    "nom": "Elfe Festoyeur",
    "kind": "CREATURE",
    "camp": "ennemi",
    "difficulte": 5,
    "descripteur": "Fée",
    "effroi": null,
    "gabarit": "1",
    "perception": 10,
    "sens": [
      "vision des ombres"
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
      "intellect": 9,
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
        "texte": "Les sorts infligent la moitié des dégâts aux elfes festoyeurs et ces derniers effectuent les tests pour y résister avec 1 avantage. Une créature attaquant un elfe avec un sort effectue son jet d’attaque avec 1 désavantage."
      },
      {
        "nom": "Présence envoûtante",
        "texte": "Un elfe festoyeur effectue ses jets d’attaque dans un cadre social avec 1 avantage. Tout contact avec un objet en fer suspend ce trait pendant 1 min."
      },
      {
        "nom": "Propager la débauche",
        "texte": "Les créatures qui ne sont pas des fées à portée d’allonge de l’elfe sont affaiblies."
      },
      {
        "nom": "Vulnérabilité au fer",
        "texte": "Un elfe est affaibli quand il est en contact avec du fer. De plus, si un elfe touche ou est touché par un objet en fer, il perd Défense contre les sorts pendant 1 min."
      }
    ],
    "attaques": [
      {
        "nom": "Faucille en bronze",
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
    "finDuRound": [
      {
        "nom": "Danse des fées",
        "texte": "L’elfe se déplace de 2 m si sa Vitesse est supérieure à 0. Ce déplacement ne déclenche pas d’attaques gratuites."
      }
    ],
    "adversaireEpique": false,
    "deuxTetes": false,
    "source": {
      "livre": "SEC",
      "page": 93
    }
  },
  {
    "nom": "Fachen",
    "kind": "CREATURE",
    "camp": "ennemi",
    "difficulte": 10,
    "descripteur": "Fée",
    "effroi": "terrifiant",
    "gabarit": "1",
    "perception": 10,
    "sens": [
      "vision des ombres"
    ],
    "defense": 11,
    "armure": null,
    "bouclier": 0,
    "sante": 15,
    "folie": null,
    "corruption": null,
    "attributs": {
      "force": 13,
      "agilite": 11,
      "intellect": 8,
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
        "nom": "Horreur mortelle",
        "texte": "Une créature qui devient folle après avoir cumulé des points de folie en voyant un fachen subit autant de dégâts que sa Santé."
      },
      {
        "nom": "Défense contre les sorts",
        "texte": "Les sorts infligent moitié moins de dégâts à un fachen et ce dernier effectue les tests pour y résister avec 1 avantage. Une créature qui l’attaque avec un sort effectue son jet d’attaque avec 1 désavantage."
      },
      {
        "nom": "Vulnérabilité au fer",
        "texte": "Un fachen est affaibli quand il est en contact avec du fer."
      }
    ],
    "attaques": [
      {
        "nom": "Griffes",
        "type": "melee",
        "portee": null,
        "bonus": 3,
        "avantages": 1,
        "degats": "1d6",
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
        "nom": "Saut et lacération",
        "texte": "Le fachen vole jusqu’à sa Vitesse et doit atterrir à la fin de son déplacement ou tomber. Quand il termine son déplacement, il utilise ses griffes pour attaquer une créature à portée de son allonge."
      }
    ],
    "actionsSpeciales": [],
    "magie": null,
    "finDuRound": [],
    "adversaireEpique": false,
    "deuxTetes": false,
    "source": {
      "livre": "SEC",
      "page": 94
    }
  },
  {
    "nom": "Faune",
    "kind": "CREATURE",
    "camp": "ennemi",
    "difficulte": 1,
    "descripteur": "Faune",
    "effroi": null,
    "gabarit": "1",
    "perception": 12,
    "sens": [
      "vision des ombres"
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
      "intellect": 11,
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
        "nom": "Décalage",
        "texte": "Quand un faune utilise une action, il peut se déplacer de 1 m avant ou après la résolution de l’action tant que sa Vitesse est supérieure à 0."
      },
      {
        "nom": "Nerveux",
        "texte": "Un faune effectue ses tests de Volonté avec 1 désavantage."
      }
    ],
    "attaques": [
      {
        "nom": "Lance",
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
      "livre": "SEC",
      "page": 94
    }
  },
  {
    "nom": "Jabberwock",
    "kind": "CREATURE",
    "camp": "ennemi",
    "difficulte": 500,
    "descripteur": "Monstre",
    "effroi": "terrifiant",
    "gabarit": "4",
    "perception": 13,
    "sens": [
      "vision véritable"
    ],
    "defense": 20,
    "armure": null,
    "bouclier": 0,
    "sante": 100,
    "folie": null,
    "corruption": null,
    "attributs": {
      "force": 19,
      "agilite": 11,
      "intellect": 8,
      "volonte": 14
    },
    "vitesse": 12,
    "deplacements": [
      "volant"
    ],
    "immunites": {
      "degats": [
        "maladies",
        "poison"
      ],
      "afflictions": [
        "charme",
        "malade"
      ],
      "autres": [
        "cumul de Folie"
      ]
    },
    "traits": [
      {
        "nom": "Peau de fer",
        "texte": "Les armes infligent moitié moins de dégâts au jabberwock."
      },
      {
        "nom": "Défense contre les sorts",
        "texte": "Les sorts infligent moitié moins de dégâts à un jabberwock et ce dernier effectue les tests pour y résister avec 1 avantage. Une créature attaquant le jabberwock avec un sort effectue son jet d’attaque avec 1 désavantage."
      },
      {
        "nom": "Yeux de flammes",
        "texte": "Quand le jabberwock utilise une action pour attaquer une créature, la cible doit obtenir un succès à un test de Volonté avec 1 désavantage ou être immobilisée pendant 1 round."
      }
    ],
    "attaques": [
      {
        "nom": "Mâchoires",
        "type": "melee",
        "portee": null,
        "bonus": 9,
        "avantages": 3,
        "degats": "4d6",
        "extra20": null,
        "allonge": 2
      },
      {
        "nom": "Griffes",
        "type": "melee",
        "portee": null,
        "bonus": 9,
        "avantages": 2,
        "degats": "2d6",
        "extra20": "Capture",
        "allonge": 0,
        "talents": [
          {
            "nom": "Capture",
            "texte": "La cible est saisie et le jabberwock peut utiliser une action déclenchée pour l’attaquer avec ses mâchoires."
          }
        ]
      }
    ],
    "attaquesSpeciales": [],
    "actionsSpeciales": [],
    "magie": null,
    "finDuRound": [
      {
        "nom": "Marmonnements",
        "texte": "Le jabberwock marmonne, bafouille et geint constamment, rendant fous ceux qui l’entendent. Chaque créature à portée moyenne qui peut entendre ce son doit effectuer un test de Volonté. En cas d’échec, la créature gagne 1 point de Folie. En cas de succès, la créature est immunisée contre les Marmonnements du jabberwock jusqu’à ce qu’elle se repose. Tant qu’une créature est effrayée à cause d’un tel gain de point de Folie, tout ce qu’elle dit n’a aucun sens."
      },
      {
        "nom": "Récupération épique",
        "texte": "Le jabberwock se débarrasse d’une de ses afflictions."
      },
      {
        "nom": "Adversaire épique",
        "texte": "Lancez 1d3 + 1 pour déterminer le nombre d’actions du jabberwock au prochain round. Le jabberwock peut utiliser ces actions au cours de n’importe quel tour et peut le faire avant que ses ennemis aient agi. À chaque fois que le jabberwock utilise une action, il peut se déplacer de sa vitesse avant ou après cette action."
      }
    ],
    "adversaireEpique": true,
    "deuxTetes": false,
    "source": {
      "livre": "SEC",
      "page": 95
    }
  },
  {
    "nom": "Kobold",
    "kind": "CREATURE",
    "camp": "ennemi",
    "difficulte": 5,
    "descripteur": "Fée",
    "effroi": null,
    "gabarit": "1/4",
    "perception": 11,
    "sens": [
      "vision des ténèbres"
    ],
    "defense": 11,
    "armure": null,
    "bouclier": 0,
    "sante": 8,
    "folie": null,
    "corruption": null,
    "attributs": {
      "force": 11,
      "agilite": 11,
      "intellect": 9,
      "volonte": 9
    },
    "vitesse": 8,
    "deplacements": [],
    "immunites": {
      "degats": [
        "maladies",
        "poison"
      ],
      "afflictions": [
        "charme",
        "malade"
      ],
      "autres": [
        "cumul de Folie"
      ]
    },
    "traits": [
      {
        "nom": "Se tortiller",
        "texte": "Un kobold peut traverser d’étroites fissures dans la terre et la roche suffisamment larges pour laisser passer l’air."
      }
    ],
    "attaques": [
      {
        "nom": "Massue en pierre",
        "type": "melee",
        "portee": null,
        "bonus": 1,
        "avantages": 1,
        "degats": "1d6",
        "extra20": null,
        "allonge": 0
      }
    ],
    "attaquesSpeciales": [
      {
        "nom": "Effondrement de tunnel",
        "texte": "Pour utiliser cette attaque spéciale, au moins trois autres kobolds doivent avoir choisi ce kobold comme cible de leur action spéciale Octroie d’essence et il doit être sous terre. Le kobold effectue un test de Volonté. Sur un succès, des fissures se propagent jusqu’à 5 m à partir d’un point au plafond que le kobold peut voir à portée moyenne. À la fin du round, toute la section de plafond fissuré s’effondre et tout ce qui se trouve dessous subit 4d6 dégâts. Toute créature présente dans la zone doit faire un test d’Agilité. Une créature subit la moitié des dégâts en cas de succès. En cas d’échec, elle tombe à terre et elle est ensevelie. Une créature ensevelie est aveuglée, assourdie et immobilisée, elle ne peut pas se relever et elle est entièrement couverte de débris. La créature est aussi sujette à la suffocation (L’Ombre du Seigneur Démon, page 204). Une créature ensevelie peut utiliser une action pour effectuer un test de Force avec 2 désavantages afin de se dégager. En cas de succès, elle n’est plus ensevelie. Une créature qui n’est pas ensevelie peut déblayer 1 m cube d’espace en utilisant une action et libérer des créatures ensevelies dans cet espace."
      }
    ],
    "actionsSpeciales": [
      {
        "nom": "Octroi d’essence",
        "texte": "Le kobold transfère pendant un round son essence à un autre kobold à portée courte."
      }
    ],
    "magie": {
      "puissance": 1,
      "sorts": [
        {
          "tradition": "terre",
          "nom": "écharde terrestre",
          "utilisations": 2
        },
        {
          "tradition": "terre",
          "nom": "façonner la terre et la pierre",
          "utilisations": 2
        },
        {
          "tradition": "terre",
          "nom": "secousse",
          "utilisations": 1
        }
      ]
    },
    "finDuRound": [],
    "adversaireEpique": false,
    "deuxTetes": false,
    "source": {
      "livre": "SEC",
      "page": 95
    }
  },
  {
    "nom": "Lare",
    "kind": "CREATURE",
    "camp": "ennemi",
    "difficulte": 5,
    "descripteur": "Esprit",
    "effroi": null,
    "gabarit": "1",
    "perception": 8,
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
      "intellect": 8,
      "volonte": 7
    },
    "vitesse": 8,
    "deplacements": [],
    "immunites": {
      "degats": [
        "froid",
        "maladies",
        "feu",
        "poison"
      ],
      "afflictions": [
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
        "nom": "Éternel",
        "texte": "Quand un lare est neutralisé, il se dissout en un nuage d’étincelles de lumière. Il se reforme dans l’Élysée 24 heures plus tard sans aucun dégât."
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
    "attaquesSpeciales": [
      {
        "nom": "Félicité céleste",
        "texte": "Une onde de pur plaisir se répand dans un rayon de 3 m à partir d’un point dans l’espace occupé par le lare. Chaque créature vivante dans la zone d’effet doit réussir un test de Volonté ou gagner 1 point de Folie et être étourdie pendant 1 round. Une fois qu’un lare a effectué cette attaque, il ne peut plus le faire avant de s’être reposé."
      },
      {
        "nom": "Déluge de plaisir",
        "texte": "Le lare effectue un jet d’attaque d’Intellect avec 1 avantage contre la Volonté d’une créature à portée courte. En cas de succès, la cible est stupéfaite pendant 1 round."
      }
    ],
    "actionsSpeciales": [],
    "magie": null,
    "finDuRound": [],
    "adversaireEpique": false,
    "deuxTetes": false,
    "source": {
      "livre": "SEC",
      "page": 96
    },
    "notes": "Gabarit : 1 ou 1/2"
  },
  {
    "nom": "Licorne",
    "kind": "CREATURE",
    "camp": "ennemi",
    "difficulte": 100,
    "descripteur": "Fée",
    "effroi": null,
    "gabarit": "2",
    "perception": 16,
    "sens": [
      "vision des ombres"
    ],
    "defense": 18,
    "armure": null,
    "bouclier": 0,
    "sante": 45,
    "folie": null,
    "corruption": null,
    "attributs": {
      "force": 14,
      "agilite": 16,
      "intellect": 10,
      "volonte": 18
    },
    "vitesse": 18,
    "deplacements": [],
    "immunites": {
      "degats": [
        "maladies",
        "poison"
      ],
      "afflictions": [
        "charme",
        "malade"
      ],
      "autres": [
        "cumul de Folie",
        "sorts des traditions de la Malédiction, de la Mort et de l’Interdit"
      ]
    },
    "traits": [
      {
        "nom": "Perception augmentée",
        "texte": "Les créatures à portée moyenne d’une licorne ne peuvent se cacher d’elle."
      },
      {
        "nom": "Défense contre les sorts",
        "texte": "Les sorts infligent moitié moins de dégâts à une licorne et cette dernière effectue les tests pour y résister avec 1 avantage. Une créature qui l’attaque avec un sort effectue son jet d’attaque avec 1 désavantage."
      },
      {
        "nom": "Vulnérabilité au fer",
        "texte": "Une licorne est affaiblie quand elle est en contact avec du fer."
      }
    ],
    "attaques": [
      {
        "nom": "Corne",
        "type": "melee",
        "portee": null,
        "bonus": 6,
        "avantages": 1,
        "degats": "2d6, or 6d6 si l’attaque est effectuée en chargeant",
        "extra20": null,
        "allonge": 0
      },
      {
        "nom": "Sabots",
        "type": "melee",
        "portee": null,
        "bonus": 6,
        "avantages": 0,
        "degats": "3d6",
        "extra20": null,
        "allonge": 0
      }
    ],
    "attaquesSpeciales": [
      {
        "nom": "Sabots et corne",
        "texte": "La licorne attaque avec ses sabots et sa corne."
      }
    ],
    "actionsSpeciales": [
      {
        "nom": "Éclipse",
        "texte": "Quand une créature attaque une licorne ou quand cette dernière se déplace, elle peut utiliser une action déclenchée pour se téléporter et tout ce qu’elle transporte vers un espace dégagé à portée courte."
      }
    ],
    "magie": null,
    "finDuRound": [
      {
        "nom": "Éclipse rapide",
        "texte": "La licorne et tout ce qu’elle transporte se téléportent vers un espace dégagé à portée courte."
      }
    ],
    "adversaireEpique": false,
    "deuxTetes": false,
    "source": {
      "livre": "SEC",
      "page": 96
    }
  },
  {
    "nom": "Lutin",
    "kind": "CREATURE",
    "camp": "ennemi",
    "difficulte": 25,
    "descripteur": "Fée",
    "effroi": null,
    "gabarit": "1/4",
    "perception": 15,
    "sens": [
      "vision des ténèbres"
    ],
    "defense": 18,
    "armure": null,
    "bouclier": 0,
    "sante": 15,
    "folie": null,
    "corruption": null,
    "attributs": {
      "force": 8,
      "agilite": 18,
      "intellect": 13,
      "volonte": 8
    },
    "vitesse": 6,
    "deplacements": [],
    "immunites": {
      "degats": [
        "maladies",
        "poison"
      ],
      "afflictions": [
        "charme",
        "malade"
      ],
      "autres": [
        "cumul de Folie"
      ]
    },
    "traits": [
      {
        "nom": "Défense contre les sorts",
        "texte": "Les sorts infligent moitié moins de dégâts à un lutin et ce dernier effectue les tests pour y résister avec 1 avantage. Une créature qui l’attaque avec un sort effectue son jet d’attaque avec 1 désavantage."
      },
      {
        "nom": "Vulnérabilité au fer",
        "texte": "Un lutin est affaibli quand il est en contact avec du fer."
      }
    ],
    "attaques": [
      {
        "nom": "Morsure",
        "type": "melee",
        "portee": null,
        "bonus": 8,
        "avantages": 0,
        "degats": "1d3 plus Poison",
        "extra20": null,
        "allonge": 0,
        "talents": [
          {
            "nom": "Poison",
            "texte": "La cible, s’il s’agit d’une créature vivante, doit obtenir un succès à un test de Force avec 1 désavantage ou être empoisonnée pendant 1 min. Si la créature est déjà empoisonnée, elle subit à la place 1d6 dégâts supplémentaires et tombe à terre."
          }
        ]
      }
    ],
    "attaquesSpeciales": [],
    "actionsSpeciales": [
      {
        "nom": "Moquerie",
        "texte": "Quand une créature à portée moyenne rate un jet d’attaque ou un test, le lutin peut utiliser une action déclenchée pour qu’elle soit affaiblie pendant 1 round."
      }
    ],
    "magie": {
      "puissance": 3,
      "sorts": [
        {
          "tradition": "feerie",
          "nom": "leurrer",
          "utilisations": 4
        },
        {
          "tradition": "feerie",
          "nom": "disparition",
          "utilisations": 2
        },
        {
          "tradition": "feerie",
          "nom": "torpeur",
          "utilisations": 1
        },
        {
          "tradition": "feerie",
          "nom": "égarement",
          "utilisations": 1
        }
      ]
    },
    "finDuRound": [],
    "adversaireEpique": false,
    "deuxTetes": false,
    "source": {
      "livre": "SEC",
      "page": 97
    }
  },
  {
    "nom": "Mâle Merrow",
    "kind": "CREATURE",
    "camp": "ennemi",
    "difficulte": 10,
    "descripteur": "Fée effrayante (aquatique)",
    "effroi": "effrayant",
    "gabarit": "1",
    "perception": 10,
    "sens": [
      "vision des ténèbres"
    ],
    "defense": 13,
    "armure": null,
    "bouclier": 0,
    "sante": 23,
    "folie": null,
    "corruption": null,
    "attributs": {
      "force": 13,
      "agilite": 12,
      "intellect": 8,
      "volonte": 10
    },
    "vitesse": 10,
    "deplacements": [
      "nageur"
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
        "nom": "Défense contre les sorts",
        "texte": "Les sorts infligent moitié moins de dégâts à un merrow et ce dernier effectue les tests pour y résister avec 1 avantage. Une créature qui l’attaque avec un sort effectue son jet d’attaque avec 1 désavantage."
      },
      {
        "nom": "Vulnérabilité au fer",
        "texte": "Un merrow est affaibli quand il est en contact avec du fer."
      }
    ],
    "attaques": [
      {
        "nom": "Harpon en os",
        "type": "melee",
        "portee": null,
        "bonus": 3,
        "avantages": 1,
        "degats": "1d6",
        "extra20": null,
        "allonge": 0
      },
      {
        "nom": "Griffes",
        "type": "melee",
        "portee": null,
        "bonus": 3,
        "avantages": 1,
        "degats": "2d3",
        "extra20": "Moulinet",
        "allonge": 0,
        "talents": [
          {
            "nom": "Moulinet",
            "texte": "La cible doit obtenir un succès à un test de Force ou êtredéplacée de 1d6 m vers le merrow qui l’a attaquée."
          }
        ]
      }
    ],
    "attaquesSpeciales": [
      {
        "nom": "Griffe fulgurante",
        "texte": "Le merrow nage jusqu’à sa Vitesse et effectue une attaque à n’importe quel moment de son déplacement. Il ne déclenche pas d’attaques gratuites quand il s’éloigne de la créature qu’il a attaquée."
      }
    ],
    "actionsSpeciales": [],
    "magie": null,
    "finDuRound": [],
    "adversaireEpique": false,
    "deuxTetes": false,
    "source": {
      "livre": "SEC",
      "page": 97
    }
  },
  {
    "nom": "Femelle Merrow",
    "kind": "CREATURE",
    "camp": "ennemi",
    "difficulte": 10,
    "descripteur": "Fée (aquatique)",
    "effroi": null,
    "gabarit": "1",
    "perception": 12,
    "sens": [
      "vision des ténèbres"
    ],
    "defense": 14,
    "armure": null,
    "bouclier": 0,
    "sante": 16,
    "folie": null,
    "corruption": null,
    "attributs": {
      "force": 11,
      "agilite": 14,
      "intellect": 10,
      "volonte": 11
    },
    "vitesse": 12,
    "deplacements": [
      "nageur"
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
        "nom": "Défense contre les sorts",
        "texte": "Les sorts infligent moitié moins de dégâts à une femelle merrow et cette dernière effectue les tests pour y résister avec 1 avantage. Une créature qui l’attaque avec un sort effectue son jet d’attaque avec 1 désavantage."
      },
      {
        "nom": "Vulnérabilité au fer",
        "texte": "Une femelle merrow est affaiblie quand elle est en contact avec du fer."
      }
    ],
    "attaques": [
      {
        "nom": "Couteau en os",
        "type": "melee",
        "portee": null,
        "bonus": 4,
        "avantages": 1,
        "degats": "1d3",
        "extra20": null,
        "allonge": 0
      }
    ],
    "attaquesSpeciales": [
      {
        "nom": "Chant envoûtant",
        "texte": "La femelle merrow utilise une action pour chanter à l’attention d’une créature à portée moyenne qu’elle peut voir. Si la créature peut l’entendre, la merrow effectue un jet d’attaque de Volonté avec 1 avantage contre la Volonté de sa cible. En cas de succès, la créature est contrainte pendant 1 min. En cas d’échec, la cible est immunisée contre le Chant envoûtant de cette merrow jusqu’à ce qu’elle se soit reposée."
      }
    ],
    "actionsSpeciales": [
      {
        "nom": "Don de respiration aquatique",
        "texte": "Une femelle merrow peut utiliser une action pour embrasser une créature respirant de l’air à portée de son allonge. La créature est maudite jusqu’à ce que la merrow utilise une action pour lever la malédiction ou jusqu’à ce que la merrow meurt. Tant qu’elle est ainsi maudite, la créature devient aquatique et gagne la capacité de respirer sous l’eau et le trait nageur. Une telle créature est sujette à la suffocation à la surface."
      }
    ],
    "magie": null,
    "finDuRound": [],
    "adversaireEpique": false,
    "deuxTetes": false,
    "source": {
      "livre": "SEC",
      "page": 98
    }
  },
  {
    "nom": "Nymphe",
    "kind": "CREATURE",
    "camp": "ennemi",
    "difficulte": 250,
    "descripteur": "Fée",
    "effroi": null,
    "gabarit": "1",
    "perception": 19,
    "sens": [
      "vision des ombres"
    ],
    "defense": 15,
    "armure": null,
    "bouclier": 0,
    "sante": 20,
    "folie": null,
    "corruption": null,
    "attributs": {
      "force": 10,
      "agilite": 15,
      "intellect": 17,
      "volonte": 19
    },
    "vitesse": 10,
    "deplacements": [],
    "immunites": {
      "degats": [
        "maladies",
        "poison"
      ],
      "afflictions": [
        "charme",
        "malade"
      ],
      "autres": [
        "cumul de Folie"
      ]
    },
    "traits": [
      {
        "nom": "Défense contre les sorts",
        "texte": "Les sorts infligent moitié moins de dégâts à une nymphe et cette dernière effectue les tests pour y résister avec 1 avantage. Une créature qui l’attaque avec un sort effectue son jet d’attaque avec 1 désavantage."
      },
      {
        "nom": "Vulnérabilité au fer",
        "texte": "Une nymphe est affaiblie quand elle est en contact avec du fer."
      },
      {
        "nom": "Chasse joyeuse",
        "texte": "Quand une nymphe se déplace, elle peut déplacer jusqu’à sa Vitesse dans sa direction toute créature qu’elle a charmée ou contrainte et qui peut la voir."
      },
      {
        "nom": "Esclave de la beauté",
        "texte": "Une créature rendue folle en cumulant des points de Folie à cause de la nymphe devient maudite. Une créature ainsi maudite est contrainte. À chaque fois que la créature termine une période de repos à plus de 10 m de la nymphe, elle subit un malus cumulatif et permanent de -1d6 à sa Santé. La nymphe peut utiliser une action pour lever la malédiction."
      }
    ],
    "attaques": [
      {
        "nom": "Ongles",
        "type": "melee",
        "portee": null,
        "bonus": 5,
        "avantages": 1,
        "degats": "1d6",
        "extra20": null,
        "allonge": 0
      }
    ],
    "attaquesSpeciales": [
      {
        "nom": "Terrible regard",
        "texte": "Quand une créature qui peut voir la nymphe l’attaque, cette dernière peut utiliser une action déclenchée pour effectuer un jet d’attaque de Volonté contre la Force de son adversaire. En cas de succès, la créature est maudite jusqu’à ce que la nymphe utilise une action pour lever la malédiction. Tant qu’elle est maudite, la créature est aveuglée. Si le total du jet d’attaque de la nymphe est égal à 20 ou plus, à la place, la cible subit autant de dégâts que sa Santé."
      },
      {
        "nom": "Charme dominateur",
        "texte": "Une créature charmée par la nymphe et à portée courte d’elle est contrainte pendant 1 round."
      },
      {
        "nom": "Présence enivrante",
        "texte": "Chaque créature à portée courte de vous doit réussir un test de Volonté ou être affaiblie pendant 1 round."
      }
    ],
    "actionsSpeciales": [],
    "magie": {
      "puissance": 6,
      "sorts": [
        {
          "tradition": "enchantement",
          "nom": "envoûtement",
          "utilisations": 7
        },
        {
          "tradition": "enchantement",
          "nom": "présence",
          "utilisations": 7
        },
        {
          "tradition": "enchantement",
          "nom": "charme",
          "utilisations": 3
        },
        {
          "tradition": "enchantement",
          "nom": "domination",
          "utilisations": 3
        },
        {
          "tradition": "enchantement",
          "nom": "asservissement de l’esprit",
          "utilisations": 2
        },
        {
          "tradition": "enchantement",
          "nom": "stupéfaction",
          "utilisations": 2
        },
        {
          "tradition": "enchantement",
          "nom": "asservissement",
          "utilisations": 1
        },
        {
          "tradition": "feerie",
          "nom": "leurrer",
          "utilisations": 7
        },
        {
          "tradition": "feerie",
          "nom": "ivresse",
          "utilisations": 3
        },
        {
          "tradition": "feerie",
          "nom": "torpeur",
          "utilisations": 2
        },
        {
          "tradition": "feerie",
          "nom": "effacer la mémoire",
          "utilisations": 2
        },
        {
          "tradition": "feerie",
          "nom": "hallucinations",
          "utilisations": 2
        },
        {
          "tradition": "feerie",
          "nom": "couronne torsadée",
          "utilisations": 1
        },
        {
          "tradition": "feerie",
          "nom": "création de changelin",
          "utilisations": 1
        }
      ]
    },
    "finDuRound": [
      {
        "nom": "Beauté captivante",
        "texte": "Chaque créature vivante à portée moyenne de la nymphe qui peut la voir et qui n’est pas déjà charmée par elle doit effectuer un test de Volonté avec 1 désavantage. Le nombre de désavantages augmente de 1 si la créature est mortelle et de 2 si la créature est généralement attirée par les individus de sexe féminin. En cas d’échec, la créature gagne 1d3 points de Folie et est charmée au lieu d’effrayée à cause de ce cumul de points de Folie. Si le total du jet de la créature est au moins de 20, elle est immunisée contre la Beauté captivante de cette nymphe jusqu’à ce qu’elle se repose."
      }
    ],
    "adversaireEpique": false,
    "deuxTetes": false,
    "source": {
      "livre": "SEC",
      "page": 99
    }
  },
  {
    "nom": "Pixie",
    "kind": "CREATURE",
    "camp": "ennemi",
    "difficulte": 5,
    "descripteur": "Fée",
    "effroi": null,
    "gabarit": "1/8",
    "perception": 10,
    "sens": [
      "vision des ombres"
    ],
    "defense": 13,
    "armure": null,
    "bouclier": 0,
    "sante": 5,
    "folie": null,
    "corruption": null,
    "attributs": {
      "force": 5,
      "agilite": 13,
      "intellect": 9,
      "volonte": 8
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
        "nom": "Voleter",
        "texte": "Une pixie peut se déplacer en volant, mais si elle s’élève de plus de 5 m au-dessus du sol, elle tombe."
      },
      {
        "nom": "Invisibilité naturelle",
        "texte": "Les pixies sont invisibles pour la plupart des créatures qui ne sont pas des pixies. Les animaux, les démons, les fées, les monstres, les enfants, les créatures avec un Intellect de 7 ou moins et celles qui ont au moins 5 points de Folie peuvent les voir distinctement. Les pixies perdent ce trait entre midi et treize heures et entre minuit et une heure du matin ainsi qu’à l’aube, jusqu’à ce que le soleil soit complètement levé, et au crépuscule, jusqu’à ce qu’il soit complètement couché. Si une pixie entre en contact avec du fer, elle perd ce trait pendant 1 heure."
      },
      {
        "nom": "Vulnérabilité au fer",
        "texte": "Une pixie est affaiblie quand elle est en contact avec du fer."
      }
    ],
    "attaques": [
      {
        "nom": "Dague en os",
        "type": "melee",
        "portee": null,
        "bonus": 3,
        "avantages": 0,
        "degats": "1",
        "extra20": null,
        "allonge": 0
      },
      {
        "nom": "Arc",
        "type": "distance",
        "portee": "moyenne",
        "bonus": 3,
        "avantages": 0,
        "degats": "1d3",
        "extra20": null,
        "allonge": 0
      }
    ],
    "attaquesSpeciales": [],
    "actionsSpeciales": [
      {
        "nom": "Luminescence",
        "texte": "Une pixie peut utiliser une action pour devenir visible et illuminer une zone de 2 m autour de lui. Il reste visible jusqu’à ce qu’il utilise une action pour redevenir invisible."
      }
    ],
    "magie": {
      "puissance": 1,
      "sorts": [
        {
          "tradition": "feerie",
          "nom": "rétrécissement d’objet",
          "utilisations": 2
        }
      ]
    },
    "finDuRound": [],
    "adversaireEpique": false,
    "deuxTetes": false,
    "source": {
      "livre": "SEC",
      "page": 100
    },
    "notes": "Sort sans utilisations : feu follet"
  },
  {
    "nom": "Satyre",
    "kind": "CREATURE",
    "camp": "ennemi",
    "difficulte": 25,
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
    "sante": 28,
    "folie": null,
    "corruption": null,
    "attributs": {
      "force": 12,
      "agilite": 13,
      "intellect": 11,
      "volonte": 14
    },
    "vitesse": 14,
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
        "texte": "Les sorts infligent moitié moins de dégâts à un satyre et ce dernier effectue les tests pour y résister avec 1 avantage. Une créature qui l’attaque avec un sort effectue son jet d’attaque avec 1 désavantage."
      },
      {
        "nom": "Décalage",
        "texte": "Quand un satyre utilise une action, il peut se déplacer de 1 m avant ou après la résolution de l’action tant que sa Vitesse est supérieure à 0."
      },
      {
        "nom": "Ivre",
        "texte": "Un satyre est affaibli jusqu’à ce qu’il subisse des dégâts, après quoi ce trait est suspendu pendant 1 min."
      },
      {
        "nom": "Vulnérabilité au fer",
        "texte": "Un satyre est affaibli quand il est en contact avec du fer."
      }
    ],
    "attaques": [
      {
        "nom": "Massue",
        "type": "melee",
        "portee": null,
        "bonus": 3,
        "avantages": 1,
        "degats": "2d6",
        "extra20": null,
        "allonge": 0
      },
      {
        "nom": "Cornes",
        "type": "melee",
        "portee": null,
        "bonus": 3,
        "avantages": 1,
        "degats": "1d6, ou 3d6 si le satyre attaque en chargeant",
        "extra20": null,
        "allonge": 0
      }
    ],
    "attaquesSpeciales": [
      {
        "nom": "Musique envoûtante",
        "texte": "Un satyre possédant une flûte de pan magique peut utiliser une action pour jouer de cet instrument, choisissant comme cible une créature vivante à portée moyenne qui n’est pas un satyre. Si la cible entend la musique, elle doit effectuer un test de Volonté avec 1 désavantage. Sur un succès, la créature est immunisée contre la Musique envoûtante de ce satyre jusqu’à ce qu’elle termine un repos. En cas d’échec, la créature est charmée, affaiblie, effrayée ou endormie (au choix du satyre). Cette affliction dure 1 min ou jusqu’à ce que la cible subisse des dégâts."
      }
    ],
    "actionsSpeciales": [],
    "magie": null,
    "finDuRound": [],
    "adversaireEpique": false,
    "deuxTetes": false,
    "source": {
      "livre": "SEC",
      "page": 100
    }
  },
  {
    "nom": "Ange",
    "kind": "CREATURE",
    "camp": "ennemi",
    "difficulte": 50,
    "descripteur": "Fée terrifiante (diable)",
    "effroi": "terrifiant",
    "gabarit": "1",
    "perception": 13,
    "sens": [
      "vision véritable"
    ],
    "defense": 11,
    "armure": null,
    "bouclier": 0,
    "sante": 53,
    "folie": null,
    "corruption": null,
    "attributs": {
      "force": 13,
      "agilite": 11,
      "intellect": 11,
      "volonte": 13
    },
    "vitesse": 10,
    "deplacements": [
      "volant (piqué)"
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
      ],
      "autres": [
        "cumul de Folie"
      ]
    },
    "traits": [
      {
        "nom": "Défense contre les sorts",
        "texte": "Les sorts infligent moitié moins de dégâts à un ange et ce dernier effectue les tests pour y résister avec 1 avantage. Une créature qui l’attaque avec un sort effectue son jet d’attaque avec 1 désavantage."
      },
      {
        "nom": "Présent infernal",
        "texte": "Un ange peut accorder des présents infernaux aux mortels."
      },
      {
        "nom": "Vulnérabilité au fer",
        "texte": "Un ange est affaibli quand il est en contact avec du fer."
      }
    ],
    "attaques": [
      {
        "nom": "Épée radieuse",
        "type": "melee",
        "portee": null,
        "bonus": 3,
        "avantages": 2,
        "degats": "3d6 + 2",
        "extra20": "Éclat aveuglant",
        "allonge": 0,
        "talents": [
          {
            "nom": "Éclat aveuglant",
            "texte": "Une créature dotée de la vue doit obtenir un succès à un test d’Agilité ou être aveuglée pendant 1 round."
          }
        ]
      }
    ],
    "attaquesSpeciales": [
      {
        "nom": "Deux attaques",
        "texte": "L’ange utilise une action pour attaquer deux cibles différentes avec son épée radieuse. Chaque attaque inflige 2d6 + 2 dégâts."
      },
      {
        "nom": "Radiance aveuglante",
        "texte": "Sous l’effet de Forme radieuse, l’ange peut utiliser une action pour libérer une projection de lumière de son corps. Chaque créature à portée courte de l’ange doit obtenir un succès à un test de Force avec 1 désavantage ou subir 2d6 dégâts et être aveuglée pendant 1 min. Une fois qu’il a effectué cette attaque, l’ange ne peut plus le faire pendant 1 min."
      }
    ],
    "actionsSpeciales": [
      {
        "nom": "Forme radieuse",
        "texte": "Un ange peut utiliser une action pour prendre une forme radieuse avec des ailes couvertes de plumes qui est agréable aux mortels qui la voient. Sous cette forme, l’ange perd son trait terrifiant et de la lumière émane de son corps dans un rayon de 5 m."
      },
      {
        "nom": "Forme invisible",
        "texte": "Un ange peut utiliser une action pour devenir invisible. Il le reste jusqu’à ce qu’il utilise une action pour attaquer ou qu’il soit neutralisé. Tant qu’il est invisible, il ne fait aucun bruit quand il se déplace, sauf s’il choisit d’en faire."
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
        }
      ]
    },
    "finDuRound": [],
    "adversaireEpique": false,
    "deuxTetes": false,
    "source": {
      "livre": "SEC",
      "page": 122
    }
  },
  {
    "nom": "Béhémoth",
    "kind": "CREATURE",
    "camp": "ennemi",
    "difficulte": 750,
    "descripteur": "Démon",
    "effroi": "terrifiant",
    "gabarit": "10",
    "perception": 6,
    "sens": [
      "vision des ténèbres"
    ],
    "defense": 8,
    "armure": null,
    "bouclier": 0,
    "sante": 500,
    "folie": null,
    "corruption": null,
    "attributs": {
      "force": 20,
      "agilite": 8,
      "intellect": 6,
      "volonte": 18
    },
    "vitesse": 8,
    "deplacements": [],
    "immunites": {
      "degats": [
        "maladies",
        "poison"
      ],
      "afflictions": [
        "etourdi",
        "malade",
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
        "texte": "Les sorts infligent moitié moins de dégâts à un béhémoth et ce dernier effectue les tests pour y résister avec 1 avantage. Une créature qui l’attaque avec un sort effectue son jet d’attaque avec 1 désavantage."
      },
      {
        "nom": "Piétinement",
        "texte": "Quand un béhémoth se déplace dans un espace occupé par une créature au sol, cette dernière doit réussir un test d’Agilité ou être écrasée par le monstre. Elle subit 3d6 dégâts et tombe à terre. Si la créature est déjà à terre, elle subit 1d6 dégâts supplémentaires. Une créature ne doit effectuer ce jet qu’une fois par round, quel que soit le nombre de fois que le béhémoth traverse son espace."
      },
      {
        "nom": "Ombres démoniaques",
        "texte": "Les zones éclairées sur 1 km autour du béhémoth sont plongées dans l’ombre."
      },
      {
        "nom": "Lent",
        "texte": "Un béhémoth ne peut prendre que des tours lents et ne peut utiliser d’actions déclenchées."
      }
    ],
    "attaques": [
      {
        "nom": "Arme naturelle",
        "type": "melee",
        "portee": null,
        "bonus": 10,
        "avantages": 3,
        "degats": "6d6 + 6",
        "extra20": null,
        "allonge": 0
      }
    ],
    "attaquesSpeciales": [
      {
        "nom": "Attaque ravageuse",
        "texte": "Le béhémoth attaque quatre cibles différentes avec ses armes naturelles et effectue chaque attaque avec 1 désavantage."
      }
    ],
    "actionsSpeciales": [],
    "magie": null,
    "finDuRound": [
      {
        "nom": "Instabilité",
        "texte": "Lancez un 1d6. Sur un 1, lancez un autre d6 et ajoutez ce résultat à la Défense du béhémoth (maximum 25). Quand sa Défense excède 25, le béhémoth se transforme en pierre et meurt. Puis la statue s’effondre sous son propre poids. Toute créature dans l’espace occupé par le béhémoth ou dans un rayon de 2 m doit effectuer un test d’Agilité avec 2 désavantages. En cas d’échec, la créature subit 6d6 dégâts et tombe à terre. Une créature mise à terre de cette manière ne peut se redresser tant qu’elle, ou une autre créature, n’utilise pas une action pour dégager les pierres en obtenant un succès à un test de Force avec 3 désavantages. Si le total du test d’Agilité de la créature est de 0 ou moins, à la place, elle subit autant de dégâts que sa Santé."
      }
    ],
    "adversaireEpique": false,
    "deuxTetes": false,
    "source": {
      "livre": "SEC",
      "page": 122
    }
  },
  {
    "nom": "Bogie",
    "kind": "CREATURE",
    "camp": "ennemi",
    "difficulte": 5,
    "descripteur": "Fée effrayante (diable)",
    "effroi": "effrayant",
    "gabarit": "1/4",
    "perception": 12,
    "sens": [
      "vision des ténèbres"
    ],
    "defense": 14,
    "armure": null,
    "bouclier": 0,
    "sante": 5,
    "folie": null,
    "corruption": null,
    "attributs": {
      "force": 5,
      "agilite": 12,
      "intellect": 10,
      "volonte": 10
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
        "texte": "Les sorts infligent moitié moins de dégâts à un bogie et ce dernier effectue les tests pour y résister avec 1 avantage. Une créature qui l’attaque avec un sort effectue son jet d’attaque avec 1 désavantage."
      },
      {
        "nom": "Vulnérabilité au fer",
        "texte": "Un bogie est affaibli quand il est en contact avec du fer."
      }
    ],
    "attaques": [
      {
        "nom": "Morsure",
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
    "actionsSpeciales": [
      {
        "nom": "Formes animales",
        "texte": "Un bogie peut utiliser une action pour prendre la forme d’une des créatures suivantes : animal moyen, petit animal avec les traits grimpeur ou nageur ou animal très petit avec le trait volant. Le bogie conserve cette forme jusqu’à ce qu’il utilise une action pour reprendre son apparence normale ou qu’il utilise à nouveau Formes animales."
      }
    ],
    "magie": {
      "puissance": 2,
      "sorts": [
        {
          "tradition": "malediction",
          "nom": "effroi",
          "utilisations": 2
        },
        {
          "tradition": "illusion",
          "nom": "invisibilité",
          "utilisations": 1
        }
      ]
    },
    "finDuRound": [],
    "adversaireEpique": false,
    "deuxTetes": false,
    "source": {
      "livre": "SEC",
      "page": 123
    }
  },
  {
    "nom": "Boucher",
    "kind": "CREATURE",
    "camp": "ennemi",
    "difficulte": 25,
    "descripteur": "Fée terrifiante (diable)",
    "effroi": "terrifiant",
    "gabarit": "1",
    "perception": 14,
    "sens": [
      "vision des ténèbres"
    ],
    "defense": 15,
    "armure": null,
    "bouclier": 0,
    "sante": 31,
    "folie": null,
    "corruption": null,
    "attributs": {
      "force": 11,
      "agilite": 13,
      "intellect": 14,
      "volonte": 10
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
        "texte": "Les sorts infligent moitié moins de dégâts à un boucher et ce dernier effectue les tests pour y résister avec 1 avantage. Une créature qui l’attaque avec un sort effectue son jet d’attaque avec 1 désavantage."
      },
      {
        "nom": "Vulnérabilité au fer",
        "texte": "Un boucher est affaibli quand il est en contact avec du fer."
      }
    ],
    "attaques": [
      {
        "nom": "Hachoir",
        "type": "melee",
        "portee": null,
        "bonus": 4,
        "avantages": 3,
        "degats": "2d6",
        "extra20": "Amputation",
        "allonge": 0,
        "talents": [
          {
            "nom": "Amputation",
            "texte": "Une créature avec un corps physique doté de membres doit réussir un test d’Agilité. En cas d’échec, lancez 1d6 pour déterminer ce qui se produit :"
          },
          {
            "nom": "La créature subit 2d6 dégâts supplémentaires",
            "texte": "Le boucher tranche une partie de son bras gauche en commençant par les doigts, puis la main, puis l’avant-bras et enfin le bras. Comme pour un résultat de 2, mais affecte le bras droit. Le boucher tranche une partie de sa jambe gauche en commençant par les orteils, puis le pied, puis le tibia et enfin la cuisse. Une créature qui perd au moins un pied tombe à terre et ne peut pas se relever. Comme pour un résultat de 4, mais affecte la jambe droite. Le boucher décapite la créature, qu’il tue instantanément. Une créature qui perd plus d’une main ou d’un pied commence à saigner. À la fin de chaque round pendant la durée de l’effet, la cible subit des dégâts égaux à la moitié de sa vitesse de guérison. Elle ou une autre créature peuvent utiliser une action pour lui faire un garrot."
          }
        ]
      }
    ],
    "attaquesSpeciales": [
      {
        "nom": "Sac de membres",
        "texte": "Le boucher utilise une action pour vider son sac ensanglanté par terre. Les têtes, bras, jambes, mains, pieds, orteils et doigts tranchés qu’il contient forment une nuée (comme nuée d’animaux avec le trait terrifiant) qui peut immédiatement agir."
      },
      {
        "nom": "Lacération rapide",
        "texte": "Quand une créature entre dans la zone d’allonge du boucher, ce dernier peut utiliser une action déclenchée pour l’attaquer."
      }
    ],
    "actionsSpeciales": [],
    "magie": null,
    "finDuRound": [],
    "adversaireEpique": false,
    "deuxTetes": false,
    "source": {
      "livre": "SEC",
      "page": 123
    },
    "notes": "Défense : tablier de cuir"
  },
  {
    "nom": "Cambion",
    "kind": "CREATURE",
    "camp": "ennemi",
    "difficulte": 5,
    "descripteur": "Cambion",
    "effroi": null,
    "gabarit": "1",
    "perception": 11,
    "sens": [
      "vision des ténèbres"
    ],
    "defense": 12,
    "armure": "cuir-souple",
    "bouclier": 0,
    "sante": 10,
    "folie": null,
    "corruption": null,
    "attributs": {
      "force": 10,
      "agilite": 11,
      "intellect": 11,
      "volonte": 8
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
        "empoisonne"
      ]
    },
    "traits": [
      {
        "nom": "Résistance au feu",
        "texte": "Un cambion subit la moitié des dégâts du feu."
      },
      {
        "nom": "Vulnérabilité au fer",
        "texte": "Un cambion est affaibli quand il est en contact avec du fer."
      }
    ],
    "attaques": [
      {
        "nom": "Cimeterre en bronze",
        "type": "melee",
        "portee": null,
        "bonus": 1,
        "avantages": 0,
        "degats": "1d6 + 1",
        "extra20": null,
        "allonge": 0
      },
      {
        "nom": "Arc",
        "type": "distance",
        "portee": "longue",
        "bonus": 1,
        "avantages": 0,
        "degats": "1d6+1",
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
          "tradition": "enchantement",
          "nom": "envoûtement",
          "utilisations": 2
        },
        {
          "tradition": "enchantement",
          "nom": "charme",
          "utilisations": 1
        }
      ]
    },
    "finDuRound": [],
    "adversaireEpique": false,
    "deuxTetes": false,
    "source": {
      "livre": "SEC",
      "page": 124
    }
  },
  {
    "nom": "Chimère",
    "kind": "CREATURE",
    "camp": "ennemi",
    "difficulte": 750,
    "descripteur": "Monstre",
    "effroi": "terrifiant",
    "gabarit": "3",
    "perception": 13,
    "sens": [
      "vision véritable"
    ],
    "defense": 19,
    "armure": null,
    "bouclier": 0,
    "sante": null,
    "folie": null,
    "corruption": null,
    "attributs": {
      "force": 18,
      "agilite": 12,
      "intellect": 7,
      "volonte": 12
    },
    "vitesse": 8,
    "deplacements": [],
    "immunites": {
      "degats": [
        "poison"
      ],
      "afflictions": [
        "charme",
        "contraint",
        "etourdi",
        "effraye",
        "empoisonne",
        "ralenti",
        "stupefait",
        "surpris"
      ]
    },
    "traits": [
      {
        "nom": "Résistance au feu",
        "texte": "Une chimère subit la moitié des dégâts du feu."
      },
      {
        "nom": "Trois têtes",
        "texte": "Les trois têtes de la chimère effectuent chacune un tour pour contrôler leur corps commun. Une tête a une Santé de 100 et quand l’une d’elles est neutralisée, elle ne peut pas effectuer son tour, mais les deux autres le peuvent. Quand une créature attaque une chimère, elle doit choisir la tête qu’elle cible. La chimère effectue un tour par round et par tête : un pendant les tours rapides, un pendant les tours lents et le dernier à la fin du round au cours duquel elle peut utiliser une action et se déplacer à sa Vitesse. De plus, une chimère peut utiliser une action déclenchée par tête et par round."
      }
    ],
    "attaques": [
      {
        "nom": "Morsure",
        "type": "melee",
        "portee": null,
        "bonus": 8,
        "avantages": 2,
        "degats": "3d6 + 10",
        "extra20": null,
        "allonge": 0
      },
      {
        "nom": "Corne",
        "type": "melee",
        "portee": null,
        "bonus": 8,
        "avantages": 2,
        "degats": "5d6 et Renversement",
        "extra20": null,
        "allonge": 0,
        "talents": [
          {
            "nom": "Renversement",
            "texte": "Une créature plus petite que la chimère doit effectuer un test de Force avec 1 désavantage. Si elle le rate, elle tombe à terre."
          }
        ]
      },
      {
        "nom": "Crochets",
        "type": "melee",
        "portee": null,
        "bonus": 8,
        "avantages": 2,
        "degats": "3d6 plus Poison",
        "extra20": null,
        "allonge": 0,
        "talents": [
          {
            "nom": "Poison",
            "texte": "Une créature vivante doit obtenir un succès à un test de Force avec 2 désavantages ou subir 3d6 dégâts, être stupéfaite pendant 1 round et être empoisonnée pendant 1 min. Si la créature est déjà empoisonnée, elle subit à la place 3d6 dégâts supplémentaires."
          }
        ]
      }
    ],
    "attaquesSpeciales": [
      {
        "nom": "Rugissement terrifiant",
        "texte": "La tête de lion utilise une action ou une action déclenchée au cours de son tour pour rugir. Elle libère un son terrifiant dans un cône de 8 m de long à partir d’un point qu’elle peut atteindre. Chaque créature dans la zone doit réussir un test de Volonté ou être effrayée pendant 1 min. Si la créature est déjà effrayée, elle gagne 1 point de Folie à la place. Une fois que la tête de lion a effectué cette attaque, elle doit attendre 1 min avant de pouvoir l’utiliser à nouveau."
      },
      {
        "nom": "Projection de feu",
        "texte": "La tête de chèvre peut utiliser une action pour projeter du feu à partir d’un point qu’elle peut atteindre et générer un cône de 10 m de long qui inflige 5d6 + 10 dégâts à tout ce qui se trouve dans la zone d’effet. Une créature peut effectuer un test d’Agilité avec 1 désavantage. Elle ne subit que la moitié des dégâts en cas de succès. Une fois que la tête de chèvre a effectué cette attaque, elle doit attendre 1 min avant de pouvoir l’utiliser à nouveau."
      }
    ],
    "actionsSpeciales": [],
    "magie": null,
    "finDuRound": [
      {
        "nom": "Récupération épique",
        "texte": "La chimère se débarrasse d’une de ses afflictions."
      }
    ],
    "adversaireEpique": false,
    "deuxTetes": false,
    "source": {
      "livre": "SEC",
      "page": 124
    },
    "notes": "Santé : spécial (Trois têtes)"
  },
  {
    "nom": "Diablotin",
    "kind": "CREATURE",
    "camp": "ennemi",
    "difficulte": 5,
    "descripteur": "Fée effrayante (diable)",
    "effroi": "effrayant",
    "gabarit": "1/2",
    "perception": 13,
    "sens": [
      "vision des ténèbres"
    ],
    "defense": 15,
    "armure": null,
    "bouclier": 0,
    "sante": 6,
    "folie": null,
    "corruption": null,
    "attributs": {
      "force": 6,
      "agilite": 15,
      "intellect": 11,
      "volonte": 12
    },
    "vitesse": 12,
    "deplacements": [
      "volant (piqué)"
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
      ],
      "autres": [
        "cumul de Folie"
      ]
    },
    "traits": [
      {
        "nom": "Défense contre les sorts",
        "texte": "Les sorts infligent moitié moins de dégâts à un diablotin et ce dernier effectue les tests pour y résister avec 1 avantage. Une créature qui l’attaque avec un sort effectue son jet d’attaque avec 1 désavantage."
      },
      {
        "nom": "Vulnérabilité au fer",
        "texte": "Un diablotin est affaibli quand il est en contact avec du fer."
      },
      {
        "nom": "Lent à terre",
        "texte": "Un diablotin est ralenti quand il ne vole pas."
      }
    ],
    "attaques": [
      {
        "nom": "Aiguillon",
        "type": "melee",
        "portee": null,
        "bonus": 5,
        "avantages": 1,
        "degats": "1d3 plus Poison",
        "extra20": null,
        "allonge": 0,
        "talents": [
          {
            "nom": "Poison",
            "texte": "Une créature vivante doit obtenir un succès à un test de Force ou subir 2d6 dégâts supplémentaires et être empoisonnée pendant 1 min. Tant qu’elle est empoisonnée de cette manière, la créature est ralentie et les créatures qui l’attaquent bénéficient de 1 avantage à leurs jets d’attaque. Si la créature est déjà empoisonnée, elle subit 2d6 dégâts supplémentaires."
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
      "livre": "SEC",
      "page": 125
    }
  },
  {
    "nom": "Familier",
    "kind": "CREATURE",
    "camp": "ennemi",
    "difficulte": 5,
    "descripteur": "Fée (diable)",
    "effroi": null,
    "gabarit": "1/4",
    "perception": 14,
    "sens": [
      "vision des ténèbres"
    ],
    "defense": 18,
    "armure": null,
    "bouclier": 0,
    "sante": null,
    "folie": null,
    "corruption": null,
    "attributs": {
      "force": 5,
      "agilite": 12,
      "intellect": 10,
      "volonte": 10
    },
    "vitesse": 10,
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
        "texte": "Les sorts infligent moitié moins de dégâts à un familier et ce dernier effectue les tests pour y résister avec 1 avantage. Une créature qui l’attaque avec un sort effectue son jet d’attaque avec 1 désavantage."
      },
      {
        "nom": "Traits animaux",
        "texte": "En fonction de sa forme, un familier peut avoir les traits grimpeur, volant ou nageur. Si un familier a le trait volant, sa Défense est réduite à 16."
      },
      {
        "nom": "Vulnérabilité au fer",
        "texte": "Un familier est affaibli quand il est en contact avec du fer."
      }
    ],
    "attaques": [
      {
        "nom": "Arme naturelle",
        "type": "melee",
        "portee": null,
        "bonus": 2,
        "avantages": 0,
        "degats": "1d3",
        "extra20": null,
        "allonge": 0
      }
    ],
    "attaquesSpeciales": [],
    "actionsSpeciales": [
      {
        "nom": "Octroi d’incantation",
        "texte": "Le familier peut utiliser une action pour toucher son maître et lui octroyer 1 utilisation d’un sort appris par son maître d’un rang 2 ou inférieur. Le maître peut accepter ou refuser. S’il accepte, il doit réussir un test de Volonté ou gagner 1 point de Corruption."
      },
      {
        "nom": "Tentation impie",
        "texte": "Le familier peut utiliser une action pour tenter une créature à portée de son allonge qui peut l’entendre et le comprendre. La cible peut accepter ou refuser. Si la cible accepte, le familier lui accorde 1 avantage à tous ses jets d’attaque et tous ses tests pendant 1 round. Une fois cet effet terminé, lancez 1d6. Sur un 6, la cible gagne 1 point de Corruption."
      }
    ],
    "magie": null,
    "finDuRound": [
      {
        "nom": "Régénération",
        "texte": "S’il n’est pas neutralisé, le familier régénère 1 dégât."
      }
    ],
    "adversaireEpique": false,
    "deuxTetes": false,
    "source": {
      "livre": "SEC",
      "page": 125
    },
    "notes": "Santé : égale à la vitesse de guérison de son maître"
  },
  {
    "nom": "Gargouille",
    "kind": "CREATURE",
    "camp": "ennemi",
    "difficulte": 50,
    "descripteur": "Fée effrayante (diable)",
    "effroi": "effrayant",
    "gabarit": "1",
    "perception": 11,
    "sens": [
      "vision des ténèbres"
    ],
    "defense": 16,
    "armure": null,
    "bouclier": 0,
    "sante": 40,
    "folie": null,
    "corruption": null,
    "attributs": {
      "force": 14,
      "agilite": 11,
      "intellect": 8,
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
        "nom": "Résistance au feu",
        "texte": "Une gargouille subit la moitié des dégâts du feu."
      },
      {
        "nom": "Avide de Corruption",
        "texte": "Une gargouille effectue ses jets d’attaque avec 1 avantage contre les créatures ayant au moins 1 point de Corruption."
      },
      {
        "nom": "Défense contre les sorts",
        "texte": "Les sorts infligent moitié moins de dégâts à une gargouille et cette dernière effectue les tests pour y résister avec 1 avantage. Une créature qui l’attaque avec un sort effectue son jet d’attaque avec 1 désavantage."
      },
      {
        "nom": "Vulnérabilité au fer",
        "texte": "Une gargouille est affaiblie quand elle est en contact avec du fer."
      }
    ],
    "attaques": [
      {
        "nom": "Trident",
        "type": "melee",
        "portee": null,
        "bonus": 4,
        "avantages": 1,
        "degats": "3d6 + 1",
        "extra20": null,
        "allonge": 0
      },
      {
        "nom": "Armes naturelles",
        "type": "melee",
        "portee": null,
        "bonus": 4,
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
      "livre": "SEC",
      "page": 126
    }
  },
  {
    "nom": "Décharné",
    "kind": "CREATURE",
    "camp": "ennemi",
    "difficulte": 10,
    "descripteur": "Esprit",
    "effroi": "terrifiant",
    "gabarit": "1",
    "perception": 8,
    "sens": [
      "vision des ténèbres"
    ],
    "defense": 11,
    "armure": null,
    "bouclier": 0,
    "sante": 17,
    "folie": null,
    "corruption": null,
    "attributs": {
      "force": 12,
      "agilite": 10,
      "intellect": 8,
      "volonte": 9
    },
    "vitesse": 8,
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
        "nom": "Éternel",
        "texte": "Quand un décharné est neutralisé, il explose en projetant des fragments de matière noire sur une distance de 1d6 m dans toutes les directions. Chaque créature dans la zone d’effet doit obtenir un succès à un test d’Agilité ou être affectée par le Lait noir de l’Enfer. Le décharné se reforme en Enfer 24 heures plus tard sans aucun dégât."
      }
    ],
    "attaques": [
      {
        "nom": "Griffes",
        "type": "melee",
        "portee": null,
        "bonus": 2,
        "avantages": 1,
        "degats": "1d6",
        "extra20": null,
        "allonge": 0
      },
      {
        "nom": "Aiguillon",
        "type": "melee",
        "portee": null,
        "bonus": 2,
        "avantages": 1,
        "degats": "1 plus Lait noir de l’Enfer",
        "extra20": null,
        "allonge": 2,
        "talents": [
          {
            "nom": "Lait noir de l’Enfer",
            "texte": "Une créature doit obtenir un succès à un test de Forceou subir 1d6 dégâts, gagner 1 point de Corruption et effectuer ses tests et ses jets d’attaque avec 1 avantage pendant 1 minute."
          }
        ]
      }
    ],
    "attaquesSpeciales": [
      {
        "nom": "Griffes et aiguillon",
        "texte": "Le décharné effectue une attaque avec ses griffes et une attaque avec son aiguillon."
      }
    ],
    "actionsSpeciales": [],
    "magie": null,
    "finDuRound": [],
    "adversaireEpique": false,
    "deuxTetes": false,
    "source": {
      "livre": "SEC",
      "page": 126
    }
  },
  {
    "nom": "Porcéen",
    "kind": "CREATURE",
    "camp": "ennemi",
    "difficulte": 1,
    "descripteur": "Monstre",
    "effroi": null,
    "gabarit": "1",
    "perception": 8,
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
      "intellect": 8,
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
        "nom": "Pulsion de mort",
        "texte": "Les porcéens accordent aux créatures qui les attaquent1 avantage à leurs jets d’attaque et ils effectuent leurs testspour résister aux attaques avec 1 désavantage."
      }
    ],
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
    "attaquesSpeciales": [],
    "actionsSpeciales": [],
    "magie": null,
    "finDuRound": [],
    "adversaireEpique": false,
    "deuxTetes": false,
    "source": {
      "livre": "SEC",
      "page": 127
    },
    "notes": "Gabarit : 1 ou 1/2"
  },
  {
    "nom": "Éfrit",
    "kind": "CREATURE",
    "camp": "ennemi",
    "difficulte": 500,
    "descripteur": "Fée effrayante (diable)",
    "effroi": "effrayant",
    "gabarit": "3",
    "perception": 18,
    "sens": [
      "vision véritable"
    ],
    "defense": 18,
    "armure": null,
    "bouclier": 0,
    "sante": 90,
    "folie": null,
    "corruption": null,
    "attributs": {
      "force": 17,
      "agilite": 16,
      "intellect": 16,
      "volonte": 16
    },
    "vitesse": 18,
    "deplacements": [
      "volant"
    ],
    "immunites": {
      "degats": [
        "maladies",
        "feu",
        "poison"
      ],
      "afflictions": [
        "endormi",
        "charme",
        "malade",
        "effraye",
        "empoisonne"
      ],
      "autres": [
        "cumul de Folie"
      ]
    },
    "traits": [
      {
        "nom": "Défense contre les sorts",
        "texte": "Les sorts infligent moitié moins de dégâts à un éfrit et ce dernier effectue les tests pour y résister avec 1 avantage. Une créature qui l’attaque avec un sort effectue son jet d’attaque avec 1 désavantage."
      },
      {
        "nom": "Accorder des souhaits",
        "texte": "Un éfrit peut accorder jusqu’à 3 souhaits à un mortel (voir page 118). Une fois qu’il a accordé le dernier vœu, il perd ce trait pendant 13 ans et ne peut pas quitter l’Enfer pendant ce temps."
      },
      {
        "nom": "Aura enflammée",
        "texte": "Un éfrit brûle d’un vif éclat et illumine une zone de 10 m autour de lui."
      },
      {
        "nom": "Vulnérabilité au fer",
        "texte": "Un éfrit est affaibli quand il est en contactavec du fer."
      }
    ],
    "attaques": [
      {
        "nom": "Épée enflammée",
        "type": "melee",
        "portee": null,
        "bonus": 7,
        "avantages": 1,
        "degats": "3d6 + 1 plus 2d6 du feu",
        "extra20": null,
        "allonge": 0
      }
    ],
    "attaquesSpeciales": [
      {
        "nom": "Double attaque",
        "texte": "L’éfrit effectue deux attaques."
      },
      {
        "nom": "Feux de l’Enfer",
        "texte": "L’éfrit projette une boule de feu noir vers un point à portée moyenne. Quand la boule atteint ce point ou se heurte en chemin à une créature ou à un objet solide, elle explose dans un rayon de 5 m en infligeant 4d6 dégâts à tout ce qui se trouve dans la zone d’effet. Une créature ne subit que la moitié des dégâts si elle réussit un test d’Agilité avec 1 désavantage. Une fois qu’un éfrit a utilisé cette action, il ne peut plus le faire pendant 1 round."
      }
    ],
    "actionsSpeciales": [
      {
        "nom": "Forme d’enfant",
        "texte": "L’éfrit peut utiliser une action, ou une action déclenchée au cours de son tour, pour prendre l’apparence d’un enfant humain. Il conserve cette forme jusqu’à ce qu’il utilise une action déclenchée à son tour pour reprendre son apparence réelle ou jusqu’à ce qu’il subisse des dégâts. Tant qu’il est sous forme d’un enfant, il perd ses traits effrayant, Aura enflammée et Chaleur infernale. Sa forme d’enfant a toujours des défauts qui peuvent trahir la nature diabolique de l’éfrit comme des dents noircies et pointues, des yeux brillants ou une longue queue."
      }
    ],
    "magie": {
      "puissance": 4,
      "sorts": [
        {
          "tradition": "feu",
          "nom": "projectile de feu",
          "utilisations": 5
        },
        {
          "tradition": "feu",
          "nom": "trait de feu infernal",
          "utilisations": 2
        },
        {
          "tradition": "feu",
          "nom": "boule de feu",
          "utilisations": 1
        },
        {
          "tradition": "feu",
          "nom": "mur de feu",
          "utilisations": 1
        },
        {
          "tradition": "illusion",
          "nom": "clameur",
          "utilisations": 5
        },
        {
          "tradition": "illusion",
          "nom": "bonneteau",
          "utilisations": 2
        },
        {
          "tradition": "illusion",
          "nom": "invisibilité",
          "utilisations": 2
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
        "nom": "Chaleur infernale",
        "texte": "Chaque créature qui n’est pas un diable et qui se trouve à portée courte doit réussir un test de Force ou subir 2d6 dégâts."
      }
    ],
    "adversaireEpique": false,
    "deuxTetes": false,
    "source": {
      "livre": "SEC",
      "page": 127
    },
    "notes": "Renvoi : *Nouveau sort décrit dans ce supplément"
  },
  {
    "nom": "Incube/succube",
    "kind": "CREATURE",
    "camp": "ennemi",
    "difficulte": 750,
    "descripteur": "Fée (diable)",
    "effroi": null,
    "gabarit": "1",
    "perception": 20,
    "sens": [
      "vision véritable"
    ],
    "defense": 20,
    "armure": null,
    "bouclier": 0,
    "sante": 75,
    "folie": null,
    "corruption": null,
    "attributs": {
      "force": 11,
      "agilite": 18,
      "intellect": 15,
      "volonte": 20
    },
    "vitesse": 12,
    "deplacements": [
      "volant"
    ],
    "immunites": {
      "degats": [
        "maladies",
        "poison"
      ],
      "afflictions": [
        "charme",
        "etourdi",
        "malade",
        "fatigue",
        "effraye",
        "immobilise",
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
        "texte": "Les sorts infligent moitié moins de dégâts à un incube/succube et ce dernier effectue les tests pour y résister avec 1 avantage. Une créature qui l’attaque avec un sort effectue son jet d’attaque avec 1 désavantage."
      },
      {
        "nom": "Souffrance de la passion",
        "texte": "Une créature qui a un rapport sexuel avec un incube/succube subit 1d3 points de Folie, 1 point de Corruption et devient malade. À chaque fois que la créature termine une période de repos, elle doit faire un test de Force avec 1d3 désavantages. En cas d’échec, elle subit 1 point de Corruption et un malus cumulatif de -1d6 en Santé. Après un troisième succès à ce test, la créature se débarrasse de cette affliction et des malus qui lui sont associés."
      },
      {
        "nom": "Esclave de la luxure",
        "texte": "Une créature qui devient folle à cause du cumul de points de Folie provoqué par un incube/ succube est charmée de manière permanente par le diable."
      },
      {
        "nom": "Présent infernal",
        "texte": "Un incube/succube peut accorder des présents infernaux."
      },
      {
        "nom": "Vulnérabilité au fer",
        "texte": "Un incube/succube est affaibli quand il est en contact avec du fer."
      }
    ],
    "attaques": [
      {
        "nom": "Griffe",
        "type": "melee",
        "portee": null,
        "bonus": 8,
        "avantages": 1,
        "degats": "4d6",
        "extra20": null,
        "allonge": 0
      }
    ],
    "attaquesSpeciales": [
      {
        "nom": "Éveil du désir",
        "texte": "L’incube/succube utilise une action, ou une action déclenchée à son tour, pour effectuer un jet d’attaque de Volonté contre une créature jusqu’à portée moyenne qu’il peut voir. En cas de succès, la cible se déplace jusqu’à sa vitesse vers l’incube/succube et elle est étourdie pendant 1 round. En cas d’échec, la cible est immunisée contre Éveil du désir jusqu’à ce qu’elle se soit reposée."
      },
      {
        "nom": "Baiser corrupteur",
        "texte": "L’incube/succube utilise une action, ou une action déclenchée à son tour, pour effectuer un jet d’attaque de Volonté contre l’Agilité d’une créature à portée de son allonge. En cas de succès, l’incube/succube embrasse la cible, ce qui inflige à cette dernière 1d6 points de Folie, 1 point de Corruption et elle est stupéfaite pendant 1 round. Quand la cible se débarrasse de son affliction stupéfaite, elle doit obtenir un succès à un test de Volonté avec un nombre de désavantages égal à sa valeur de Corruption ou être charmée jusqu’à la mort de l’incube/succube."
      }
    ],
    "actionsSpeciales": [
      {
        "nom": "Silhouette aguichante",
        "texte": "L’incube/succube peut utiliser une action, ou une action déclenchée au cours de son tour, pour prendre la forme de n’importe quelle créature séduisante humanoïde de son Gabarit. Il conserve cette forme jusqu’à ce qu’il utilise à nouveau Silhouette aguichante, utilise une action déclenchée à n’importe quel moment pour reprendre sa forme normale, qu’il touche ou soit touché par un objet en fer ou qu’il soit neutralisé. Tant qu’il est sous cette forme, les créatures qui peuvent le voir effectuent leurs tests d’attaque contre lui avec 1 désavantage."
      }
    ],
    "magie": {
      "puissance": 5,
      "sorts": [
        {
          "tradition": "divination",
          "nom": "clairvoyance",
          "utilisations": 1
        },
        {
          "tradition": "enchantement",
          "nom": "tentation",
          "utilisations": 6
        },
        {
          "tradition": "enchantement",
          "nom": "contrainte",
          "utilisations": 2
        },
        {
          "tradition": "enchantement",
          "nom": "asservissement de l’esprit",
          "utilisations": 2
        },
        {
          "tradition": "illusion",
          "nom": "invisibilité",
          "utilisations": 2
        },
        {
          "tradition": "telepathie",
          "nom": "pensées partagées",
          "utilisations": 6
        },
        {
          "tradition": "telepathie",
          "nom": "lire les pensées",
          "utilisations": 2
        },
        {
          "tradition": "telepathie",
          "nom": "déflagration mentale",
          "utilisations": 1
        },
        {
          "tradition": "transformation",
          "nom": "forme de brume",
          "utilisations": 2
        }
      ]
    },
    "finDuRound": [
      {
        "nom": "Désir obsédant",
        "texte": "Chaque créature vivante à portée courte qui peut voir l’incube/succube et qui n’est pas un diable est affaiblie pendant 1 round. Une créature affaiblie de cette manière peut utiliser une action pour effectuer un test de Volonté. En cas de succès, la créature est immunisée contre le Désir obsédant de tous les incubes/succubes jusqu’à ce qu’elle ait terminé une période de repos."
      }
    ],
    "adversaireEpique": false,
    "deuxTetes": false,
    "source": {
      "livre": "SEC",
      "page": 128
    },
    "notes": "Renvoi : *Nouveau sort de ce supplément. **Décrit dans Compagnon du Seigneur Démon."
  },
  {
    "nom": "Lémure",
    "kind": "CREATURE",
    "camp": "ennemi",
    "difficulte": 25,
    "descripteur": "Esprit",
    "effroi": "terrifiant",
    "gabarit": "1",
    "perception": 6,
    "sens": [
      "vision des ténèbres"
    ],
    "defense": 13,
    "armure": null,
    "bouclier": 0,
    "sante": 30,
    "folie": null,
    "corruption": null,
    "attributs": {
      "force": 12,
      "agilite": 9,
      "intellect": 6,
      "volonte": 9
    },
    "vitesse": 4,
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
        "texte": "Quand un lémure est neutralisé, il se désagrège en limon noir nauséabond et huileux. Il se reforme en Enfer 24 heures plus tard sans aucun dégât."
      }
    ],
    "attaques": [
      {
        "nom": "Griffes et morsure",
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
    "actionsSpeciales": [],
    "magie": null,
    "finDuRound": [
      {
        "nom": "Régénération",
        "texte": "S’il n’est pas neutralisé, le lémure régénère 1d6 + 2 dégâts."
      }
    ],
    "adversaireEpique": false,
    "deuxTetes": false,
    "source": {
      "livre": "SEC",
      "page": 129
    },
    "notes": "Gabarit : 1 ou 1/2"
  },
  {
    "nom": "Malebranche",
    "kind": "CREATURE",
    "camp": "ennemi",
    "difficulte": 100,
    "descripteur": "Fée terrifiante (diable)",
    "effroi": "terrifiant",
    "gabarit": "1",
    "perception": 14,
    "sens": [
      "vision des ténèbres"
    ],
    "defense": 15,
    "armure": null,
    "bouclier": 0,
    "sante": 66,
    "folie": null,
    "corruption": null,
    "attributs": {
      "force": 13,
      "agilite": 12,
      "intellect": 12,
      "volonte": 13
    },
    "vitesse": 12,
    "deplacements": [
      "volant"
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
      ],
      "autres": [
        "cumul de Folie"
      ]
    },
    "traits": [
      {
        "nom": "Défense contre les sorts",
        "texte": "Les sorts infligent moitié moins de dégâts à un malebranche et ce dernier effectue les tests pour y résister avec 1 avantage. Une créature qui l’attaque avec un sort effectue son jet d’attaque avec 1 désavantage."
      },
      {
        "nom": "Présent infernal",
        "texte": "Un malebranche peut accorder des présents infernaux."
      },
      {
        "nom": "Vulnérabilité au fer",
        "texte": "Un malebranche est affaibli quand il est en contact avec du fer."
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
    "attaquesSpeciales": [
      {
        "nom": "Deux attaques",
        "texte": "Le malebranche utilise une action pour attaquer deux cibles différentes avec ses griffes. Chaque attaque inflige 2d6 + 2 dégâts."
      },
      {
        "nom": "Corruption",
        "texte": "Le malebranche utilise une action ou une action déclenchée à son tour pour effectuer un jet d’attaque d’Intellect contre la Volonté d’une créature ciblée qu’il peut voir à portée courte. En cas de succès, la cible subit 1 point de Corruption et est contrainte pendant 1 round. En cas d’échec, la cible est immunisée contre l’attaque Corruption de ce malebranche jusqu’à ce qu’elle se soit reposée."
      }
    ],
    "actionsSpeciales": [],
    "magie": null,
    "finDuRound": [],
    "adversaireEpique": false,
    "deuxTetes": false,
    "source": {
      "livre": "SEC",
      "page": 130
    }
  },
  {
    "nom": "Séraphin",
    "kind": "CREATURE",
    "camp": "ennemi",
    "difficulte": 50,
    "descripteur": "Fée effrayante (diable)",
    "effroi": "effrayant",
    "gabarit": "2",
    "perception": 12,
    "sens": [
      "vision des ombres"
    ],
    "defense": 16,
    "armure": null,
    "bouclier": 0,
    "sante": 34,
    "folie": null,
    "corruption": null,
    "attributs": {
      "force": 14,
      "agilite": 14,
      "intellect": 8,
      "volonte": 13
    },
    "vitesse": 14,
    "deplacements": [
      "volant"
    ],
    "immunites": {
      "degats": [
        "maladies",
        "feu",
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
        "texte": "Les sorts infligent moitié moins de dégâts à un séraphin et ce dernier effectue les tests pour y résister avec 1 avantage. Une créature qui l’attaque avec un sort effectue son jet d’attaque avec 1 désavantage."
      },
      {
        "nom": "Aura enflammée",
        "texte": "Un séraphin brûle d’un vif éclat et illumine une zone de 10 m autour de lui."
      },
      {
        "nom": "Traînée de feu",
        "texte": "Quand un séraphin se déplace, il noie chaque espace de 2 m qu’il quitte dans un torrent de feu qui perdure jusqu’à la fin du round. L’espace est fortement obscurci par les flammes. Toute créature dans cet espace ou qui y entre subit 2d6 dégâts à cause des flammes."
      },
      {
        "nom": "Vulnérabilité au fer",
        "texte": "Un séraphin est affaibli quand il est en contact avec du fer."
      }
    ],
    "attaques": [
      {
        "nom": "Crocs",
        "type": "melee",
        "portee": null,
        "bonus": 4,
        "avantages": 2,
        "degats": "2d6 plus 1d6 du feu",
        "extra20": "Éclat aveuglant",
        "allonge": 0,
        "talents": [
          {
            "nom": "Éclat aveuglant",
            "texte": "Une créature dotée de la vue doit obtenir un succès à un test d’Agilité ou être aveuglée pendant 1 round."
          }
        ]
      }
    ],
    "attaquesSpeciales": [],
    "actionsSpeciales": [],
    "magie": null,
    "finDuRound": [
      {
        "nom": "Chaleur insupportable",
        "texte": "Le corps du séraphin libère des vagues de chaleur. Chaque créature à portée courte doit obtenir un succès à un test de Force ou subir 1d6 dégâts. Si le total du test est égal à 0 ou moins, la créature est également fatiguée pendant 1 min."
      }
    ],
    "adversaireEpique": false,
    "deuxTetes": false,
    "source": {
      "livre": "SEC",
      "page": 130
    }
  },
  {
    "nom": "Shedim",
    "kind": "CREATURE",
    "camp": "ennemi",
    "difficulte": 25,
    "descripteur": "Fée terrifiante (diable)",
    "effroi": "terrifiant",
    "gabarit": "1",
    "perception": 12,
    "sens": [
      "vision des ténèbres"
    ],
    "defense": 13,
    "armure": null,
    "bouclier": 0,
    "sante": 21,
    "folie": null,
    "corruption": null,
    "attributs": {
      "force": 11,
      "agilite": 11,
      "intellect": 8,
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
        "texte": "Les sorts infligent moitié moins de dégâts à un shedim et ce dernier effectue les tests pour y résister avec 1 avantage. Une créature qui l’attaque avec un sort effectue son jet d’attaque avec 1 désavantage."
      },
      {
        "nom": "Discret",
        "texte": "Un shedim qui tente de se cacher ou de se déplacer silencieusement effectue son test d’Agilité avec 1 avantage."
      },
      {
        "nom": "Vulnérabilité au fer",
        "texte": "Un shedim est affaibli quand il est en contact avec du fer."
      }
    ],
    "attaques": [
      {
        "nom": "Griffes",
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
        "nom": "Sanglots obsédants",
        "texte": "Le shedim utilise une action, ou une action déclenchée à son tour, pour effectuer un jet d’attaque de Volonté contre l’Intellect d’une créature à portée moyenne qui peut l’entendre. En cas de succès, la cible subit 1 point de Folie et se dirige à sa Vitesse vers le shedim. En cas d’échec, la créature est immunisée contre le pouvoir Sanglots obsédants de tous les shedims jusqu’à ce qu’elle termine une période de repos."
      }
    ],
    "actionsSpeciales": [],
    "magie": null,
    "finDuRound": [],
    "adversaireEpique": false,
    "deuxTetes": false,
    "source": {
      "livre": "SEC",
      "page": 130
    }
  },
  {
    "nom": "Termagant",
    "kind": "CREATURE",
    "camp": "ennemi",
    "difficulte": 250,
    "descripteur": "Fée terrifiante (diable)",
    "effroi": "terrifiant",
    "gabarit": "1",
    "perception": 18,
    "sens": [
      "vision véritable"
    ],
    "defense": 16,
    "armure": null,
    "bouclier": 0,
    "sante": 66,
    "folie": null,
    "corruption": null,
    "attributs": {
      "force": 16,
      "agilite": 16,
      "intellect": 16,
      "volonte": 16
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
        "texte": "Les sorts infligent moitié moins de dégâts à un termagant et ce dernier effectue les tests pour y résister avec 1 avantage. Une créature qui l’attaque avec un sort effectue son jet d’attaque avec 1 désavantage."
      },
      {
        "nom": "Élan infernal",
        "texte": "Quand un termagant effectue un tour pendant un round, il le fait toujours avant que toute autre créature ait la possibilité d’agir."
      },
      {
        "nom": "Vulnérabilité au fer",
        "texte": "Un termagant est affaibli quand il est en contact avec du fer."
      }
    ],
    "attaques": [
      {
        "nom": "Bras épée",
        "type": "melee",
        "portee": null,
        "bonus": 6,
        "avantages": 3,
        "degats": "5d6 + 2",
        "extra20": null,
        "allonge": 0
      }
    ],
    "attaquesSpeciales": [
      {
        "nom": "Deux attaques",
        "texte": "Le termagant utilise une action pour attaquer deux cibles différentes avec son bras épée. Chaque attaque inflige 3d6 + 2 dégâts."
      }
    ],
    "actionsSpeciales": [
      {
        "nom": "Proie",
        "texte": "Le termagant peut utiliser une action ou une action déclenchée au cours de son tour pour choisir une cible qu’il peut voir et la désigner comme sa proie. La cible reste la proie du termagant jusqu’à ce que ce dernier utilise à nouveau cette action, que la cible soit neutralisée ou que le termagant soit neutralisé. La cible désignée ne peut se cacher du termagant et ce dernier sait toujours où elle se trouve. Enfin, le termagant effectue ses jets d’attaque contre elle avec 1 avantage et ses attaques lui infligent 1d6 dégâts supplémentaires."
      }
    ],
    "magie": null,
    "finDuRound": [
      {
        "nom": "Régénération",
        "texte": "S’il n’est pas neutralisé, le termagant régénère 1d6 + 1 dégâts."
      }
    ],
    "adversaireEpique": false,
    "deuxTetes": false,
    "source": {
      "livre": "SEC",
      "page": 131
    }
  },
  {
    "nom": "Tourmenteur",
    "kind": "CREATURE",
    "camp": "ennemi",
    "difficulte": 100,
    "descripteur": "Fée terrifiante (diable)",
    "effroi": "terrifiant",
    "gabarit": "2",
    "perception": 11,
    "sens": [
      "vision véritable"
    ],
    "defense": 9,
    "armure": null,
    "bouclier": 0,
    "sante": 80,
    "folie": null,
    "corruption": null,
    "attributs": {
      "force": 17,
      "agilite": 9,
      "intellect": 7,
      "volonte": 16
    },
    "vitesse": 8,
    "deplacements": [],
    "immunites": {
      "degats": [
        "maladies",
        "poison"
      ],
      "afflictions": [
        "charme",
        "etourdi",
        "malade",
        "fatigue",
        "effraye",
        "immobilise",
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
        "nom": "Résistance au feu",
        "texte": "Un tourmenteur subit la moitié des dégâts du feu."
      },
      {
        "nom": "Défense contre les sorts",
        "texte": "Les sorts infligent moitié moins de dégâts à un tourmenteur et ce dernier effectue les tests pour y résister avec 1 avantage. Une créature qui l’attaque avec un sort effectue son jet d’attaque avec 1 désavantage."
      },
      {
        "nom": "Onde de douleur",
        "texte": "À chaque fois qu’une créature à portée courte et qui n’est pas un diable subit des dégâts, elle doit obtenir un succès à un test de Volonté avec 1 désavantage ou subir 1d6 dégâts supplémentaires. Si le total du test est égal à 0 ou moins, la créature est également étourdie pendant 1 round."
      },
      {
        "nom": "Vulnérabilité au fer",
        "texte": "Un tourmenteur est affaibli quand il est en contact avec du fer."
      }
    ],
    "attaques": [
      {
        "nom": "Grande hache",
        "type": "melee",
        "portee": null,
        "bonus": 7,
        "avantages": 1,
        "degats": "4d6",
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
      "livre": "SEC",
      "page": 132
    }
  },
  {
    "nom": "Zéboul",
    "kind": "CREATURE",
    "camp": "ennemi",
    "difficulte": 100,
    "descripteur": "Fée terrifiante (diable)",
    "effroi": "terrifiant",
    "gabarit": "3",
    "perception": 18,
    "sens": [
      "vision véritable"
    ],
    "defense": 13,
    "armure": null,
    "bouclier": 0,
    "sante": 100,
    "folie": null,
    "corruption": null,
    "attributs": {
      "force": 10,
      "agilite": 13,
      "intellect": 16,
      "volonte": 18
    },
    "vitesse": 8,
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
        "texte": "Les sorts infligent moitié moins de dégâts à un zéboul et ce dernier effectue les tests pour y résister avec 1 avantage. Une créature qui l’attaque avec un sort effectue son jet d’attaque avec 1 désavantage."
      },
      {
        "nom": "Présent infernal",
        "texte": "Un zéboul peut accorder des présents infernaux."
      },
      {
        "nom": "Vulnérabilité au fer",
        "texte": "Un zéboul est affaibli quand il est en contact avec du fer."
      }
    ],
    "attaques": [
      {
        "nom": "Griffes",
        "type": "melee",
        "portee": null,
        "bonus": 3,
        "avantages": 3,
        "degats": "3d6 + 3 plus Influence corruptrice",
        "extra20": null,
        "allonge": 0,
        "talents": [
          {
            "nom": "Influence corruptrice",
            "texte": "Une créature doit obtenir un succès à un test de Volonté avec 1 désavantage ou gagner 1 point de Corruption et être contrainte jusqu’à ce que le zéboul soit neutralisé. À la fin de chaque round, une créature contrainte par le zéboul peut effectuer un test de Volonté avec 1 désavantage. En cas d’échec, elle subit 1 point de Folie ; en cas de succès, elle se débarrasse de l’affliction contrainte."
          }
        ]
      }
    ],
    "attaquesSpeciales": [
      {
        "nom": "Déluge d’excréments",
        "texte": "Un zéboul utilise une action pour projeter des excréments par sa bouche dans un cône de 8 m de long. Chaque créature dans la zone d’effet doit effectuer un test d’Agilité avec 1 désavantage et un test de Force avec 1 désavantage. Une créature qui rate le test d’Agilité est aveuglée pendant 1 round. Une créature qui rate le test de Force est affaiblie pendant 1 minute. Une fois que le zéboul a effectué cette attaque, il doit attendre au moins 1 min pour y avoir à nouveau recours."
      }
    ],
    "actionsSpeciales": [],
    "magie": null,
    "finDuRound": [
      {
        "nom": "Nuée de mouches",
        "texte": "Un essaim de mouches jaillit des parties intimes du zéboul et se répand sur 2 m tout autour de lui. Il perdure pendant 1 round avant de se disperser. La zone est partiellement obscurcie par les mouches."
      }
    ],
    "adversaireEpique": false,
    "deuxTetes": false,
    "source": {
      "livre": "SEC",
      "page": 132
    }
  },
  {
    "nom": "Le Père Vernus",
    "kind": "CREATURE",
    "camp": "ennemi",
    "difficulte": 1,
    "descripteur": "Humain",
    "effroi": null,
    "gabarit": "1",
    "perception": 12,
    "sens": [],
    "defense": 9,
    "armure": null,
    "bouclier": 0,
    "sante": 12,
    "folie": null,
    "corruption": null,
    "attributs": {
      "force": 8,
      "agilite": 9,
      "intellect": 12,
      "volonte": 13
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
        "nom": "Canne",
        "type": "melee",
        "portee": null,
        "bonus": -1,
        "avantages": 0,
        "degats": "1d6",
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
      "livre": "SEC",
      "page": 144
    }
  },
  {
    "nom": "Anselm l’acolyte",
    "kind": "CREATURE",
    "camp": "ennemi",
    "difficulte": 1,
    "descripteur": "Humain",
    "effroi": null,
    "gabarit": "1",
    "perception": 11,
    "sens": [],
    "defense": 10,
    "armure": null,
    "bouclier": 0,
    "sante": 9,
    "folie": null,
    "corruption": null,
    "attributs": {
      "force": 9,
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
    "actionsSpeciales": [],
    "magie": null,
    "finDuRound": [],
    "adversaireEpique": false,
    "deuxTetes": false,
    "source": {
      "livre": "SEC",
      "page": 146
    }
  },
  {
    "nom": "Saul",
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
    "sante": 11,
    "folie": null,
    "corruption": null,
    "attributs": {
      "force": 11,
      "agilite": 9,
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
        "nom": "Bâton",
        "type": "melee",
        "portee": null,
        "bonus": 1,
        "avantages": 0,
        "degats": "1d6 + 1",
        "extra20": null,
        "allonge": 0
      },
      {
        "nom": "Dague",
        "type": "melee",
        "portee": "courte",
        "bonus": 1,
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
      "livre": "SEC",
      "page": 146
    }
  },
  {
    "nom": "Margaret",
    "kind": "CREATURE",
    "camp": "ennemi",
    "difficulte": 1,
    "descripteur": "Humain",
    "effroi": null,
    "gabarit": "1",
    "perception": 10,
    "sens": [],
    "defense": 11,
    "armure": null,
    "bouclier": 0,
    "sante": 11,
    "folie": null,
    "corruption": null,
    "attributs": {
      "force": 11,
      "agilite": 11,
      "intellect": 10,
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
        "nom": "Dague",
        "type": "melee",
        "portee": "courte",
        "bonus": 1,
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
      "livre": "SEC",
      "page": 146
    }
  },
  {
    "nom": "Paeter",
    "kind": "CREATURE",
    "camp": "ennemi",
    "difficulte": 10,
    "descripteur": "Humain",
    "effroi": null,
    "gabarit": "1",
    "perception": 8,
    "sens": [],
    "defense": 12,
    "armure": "cuir-souple",
    "bouclier": 0,
    "sante": 17,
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
        "nom": "Arc",
        "type": "distance",
        "portee": "longue",
        "bonus": 1,
        "avantages": 1,
        "degats": "1d6 + 1",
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
      "livre": "SEC",
      "page": 146
    }
  },
  {
    "nom": "Edward",
    "kind": "CREATURE",
    "camp": "ennemi",
    "difficulte": 10,
    "descripteur": "Humain",
    "effroi": null,
    "gabarit": "1",
    "perception": 12,
    "sens": [],
    "defense": 14,
    "armure": "cuir-bouilli",
    "bouclier": 0,
    "sante": 17,
    "folie": null,
    "corruption": null,
    "attributs": {
      "force": 11,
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
        "nom": "Ruse",
        "texte": "Une fois par round, Edward peut effectuer un jet d’attaque ou un test avec 1 avantage. S’il fait un jet d’attaque avec cet avantage, l’attaque inflige 1d6 dégâts supplémentaires."
      }
    ],
    "attaques": [
      {
        "nom": "Rapière",
        "type": "melee",
        "portee": null,
        "bonus": 2,
        "avantages": 0,
        "degats": "1d6 + 1",
        "extra20": null,
        "allonge": 0
      },
      {
        "nom": "Long couteau",
        "type": "melee",
        "portee": null,
        "bonus": 2,
        "avantages": 0,
        "degats": "1d6",
        "extra20": null,
        "allonge": 0
      },
      {
        "nom": "Arc",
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
        "nom": "Subterfuge",
        "texte": "Edward peut utiliser une action pour effectuer un jet d’attaque d’Intellect contre l’Intellect d’une créature à portée courte si elle entend et comprend ce qu’il dit. En cas de succès, la cible est charmée pendant 1 round ou jusqu’à ce qu’Edward l’attaque. En cas d’échec, elle est immunisée contre le subterfuge d’Edward jusqu’à ce qu’elle se soit reposée."
      }
    ],
    "actionsSpeciales": [],
    "magie": null,
    "finDuRound": [],
    "adversaireEpique": false,
    "deuxTetes": false,
    "source": {
      "livre": "SEC",
      "page": 146
    }
  },
  {
    "nom": "Ruella, Matilda et Francesca",
    "kind": "CREATURE",
    "camp": "ennemi",
    "difficulte": 1,
    "descripteur": "Humain",
    "effroi": null,
    "gabarit": "1",
    "perception": 10,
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
        "nom": "Bâton",
        "type": "melee",
        "portee": null,
        "bonus": 0,
        "avantages": 0,
        "degats": "1d6 + 1",
        "extra20": null,
        "allonge": 0
      },
      {
        "nom": "Dague",
        "type": "melee",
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
      "livre": "SEC",
      "page": 147
    }
  },
  {
    "nom": "Troupe de Roturiers",
    "kind": "CREATURE",
    "camp": "ennemi",
    "difficulte": 10,
    "descripteur": "Humain",
    "effroi": null,
    "gabarit": "3",
    "perception": 9,
    "sens": [],
    "defense": 10,
    "armure": null,
    "bouclier": 0,
    "sante": 44,
    "folie": null,
    "corruption": null,
    "attributs": {
      "force": 11,
      "agilite": 10,
      "intellect": 9,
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
        "nom": "Troupe",
        "texte": "Une troupe subit la moitié des dégâts infligés par des attaques visant des cibles individuelles et le double des dégâts des attaques affectant une zone. La troupe agit comme une seule créature, mais compte comme dix créatures pour choisir ses cibles. Une troupe effectue ses tests de Force, d’Intellect et de Volonté avec 1 avantage. Les créatures peuvent traverser l’espace occupé par une troupe, mais elles le considèrent comme un terrain difficile. La troupe peut franchir des ouvertures suffisamment larges pour permettre à l’une des créatures qui la constituent de passer et peut traverser des espaces occupés par d’autres créatures de n’importe quel Gabarit."
      },
      {
        "nom": "Dispersion",
        "texte": "Lorsque la troupe est neutralisée, elle se disperse et 1d6 roturiers apparaissent dans les espaces libres qu’elle occupait auparavant. Ces roturiers peuvent alors agir au prochain tour disponible."
      }
    ],
    "attaques": [
      {
        "nom": "Massues",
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
        "texte": "Si la troupe n’est pas blessée, chaque créature, qui n’est pas une nuée ou une troupe, qui se trouve dans l’espace de la troupe ou à 1 m d’elle doit réussir un jet d’Agilité ou subir 2d6 dégâts."
      }
    ],
    "adversaireEpique": false,
    "deuxTetes": false,
    "source": {
      "livre": "SEC",
      "page": 153
    }
  },
  {
    "nom": "Tyna Pleen",
    "kind": "CREATURE",
    "camp": "ennemi",
    "difficulte": null,
    "descripteur": "Humain",
    "effroi": null,
    "gabarit": "1",
    "perception": 11,
    "sens": [],
    "defense": 12,
    "armure": "cuir-souple",
    "bouclier": 0,
    "sante": 9,
    "folie": null,
    "corruption": null,
    "attributs": {
      "force": 9,
      "agilite": 11,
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
        "nom": "Long couteau",
        "type": "melee",
        "portee": null,
        "bonus": 1,
        "avantages": 0,
        "degats": "1d6",
        "extra20": null,
        "allonge": 0
      },
      {
        "nom": "Arc",
        "type": "distance",
        "portee": "longue",
        "bonus": 1,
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
      "livre": "SEC",
      "page": 159
    }
  },
  {
    "nom": "Faucheuse",
    "kind": "CREATURE",
    "camp": "ennemi",
    "difficulte": 750,
    "descripteur": "Esprit",
    "effroi": "terrifiant",
    "gabarit": "2",
    "perception": 25,
    "sens": [
      "vision véritable"
    ],
    "defense": 20,
    "armure": null,
    "bouclier": 0,
    "sante": 100,
    "folie": null,
    "corruption": null,
    "attributs": {
      "force": 20,
      "agilite": 20,
      "intellect": 20,
      "volonte": 20
    },
    "vitesse": 12,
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
        "nom": "Intangible",
        "texte": "Les dégâts des armes sont réduits de moitié contre les faucheuses. De plus, elles peuvent traverser des objets solides et d’autres créatures et ignorent les effets des terrains difficiles."
      },
      {
        "nom": "Défense contre les sorts",
        "texte": "Les sorts infligent des dégâts réduits de moitié à une faucheuse et cette dernière effectue les tests pour résister aux sorts avec 1 avantage. Une créature qui l’attaque avec un sort effectue son jet d’attaque avec 1 désavantage."
      },
      {
        "nom": "Révélé dans la mort",
        "texte": "Une faucheuse est invisible pour tout être autre qu’un esprit ou une créature neutralisée. Si la faucheuse utilise une action pour attaquer, elle perd ce trait pendant 1 round."
      },
      {
        "nom": "Éternel",
        "texte": "Quand une faucheuse est neutralisée, elle se dissipe en formant des volutes d’ombre. Elle revient à la vie 24 h plus tard dans le Royaume des morts sans le moindre dégât."
      }
    ],
    "attaques": [
      {
        "nom": "Faux",
        "type": "melee",
        "portee": null,
        "bonus": 10,
        "avantages": 1,
        "degats": "3d6 + 6 plus Dévastation de l’âme",
        "extra20": null,
        "allonge": 0,
        "notes": "Force",
        "talents": [
          {
            "nom": "Dévastation de l’âme",
            "texte": "Une cible vivante doit réussir un test de Volonté ou être affaiblie pendant 1 min. Tant qu’elle est affaiblie ainsi, elle est vulnérable aussi longtemps que dure l’affaiblissement."
          }
        ]
      }
    ],
    "attaquesSpeciales": [],
    "actionsSpeciales": [
      {
        "nom": "Marque du condamné",
        "texte": "La faucheuse peut utiliser une action ou une action déclenchée à son tour pour choisir un être situé dans son champ de vision et à portée moyenne au maximum. Tant que la faucheuse ne réutilise pas Marque du condamné, qu’elle n’est pas neutralisée et qu’il ne l’est pas non plus, elle effectue ses attaques contre lui avec 2 désavantages et l’être est automatiquement agonisant dès qu’il est neutralisé."
      },
      {
        "nom": "Incantation rapide",
        "texte": "La faucheuse peut utiliser une action déclenchée à n’importe quel moment du round pour lancer un sort qu’elle connaît."
      },
      {
        "nom": "Messager de la mort",
        "texte": "La faucheuse peut utiliser une action pour se déplacer depuis le Royaume des morts jusqu’à un espace dégagé de son choix situé à portée courte d’une créature vivante du monde de la surface, ou bien utiliser une action pour se déplacer depuis ce monde jusqu’à n’importe quel espace dégagé du Royaume des morts."
      }
    ],
    "magie": {
      "puissance": 5,
      "sorts": [
        {
          "tradition": "mort",
          "nom": "toucher mortel",
          "utilisations": 6
        },
        {
          "tradition": "mort",
          "nom": "blessure",
          "utilisations": 3
        },
        {
          "tradition": "mort",
          "nom": "drain de vie",
          "utilisations": 2
        },
        {
          "tradition": "mort",
          "nom": "décomposition",
          "utilisations": 2
        },
        {
          "tradition": "mort",
          "nom": "festin des âmes",
          "utilisations": 2
        },
        {
          "tradition": "mort",
          "nom": "brume mortelle",
          "utilisations": 1
        },
        {
          "tradition": "mort",
          "nom": "arrêt du cœur",
          "utilisations": 1
        }
      ]
    },
    "finDuRound": [
      {
        "nom": "Se débarrasser des afflictions",
        "texte": "La faucheuse se défait de toutes les afflictions qu’elle subissait."
      },
      {
        "nom": "Glas",
        "texte": "Chaque créature vivante à portée courte doit obtenir un succès à un test de Force ou subir 2d6 + 2 dégâts. Celles qui subissent de tels dégâts voient leur montant de points de vie guéris diminuer de moitié pendant 1 round."
      },
      {
        "nom": "Moisson de l’âme",
        "texte": "La faucheuse tue une créature agonisante située à portée courte. Au round suivant, la faucheuse peut effectuer une action de plus et une action déclenchée de plus."
      }
    ],
    "adversaireEpique": false,
    "deuxTetes": false,
    "source": {
      "livre": "SEC",
      "page": 175
    }
  },
  {
    "nom": "Lamentation",
    "kind": "CREATURE",
    "camp": "ennemi",
    "difficulte": 10,
    "descripteur": "Esprit",
    "effroi": "terrifiant",
    "gabarit": "1",
    "perception": 6,
    "sens": [
      "vision des ténèbres"
    ],
    "defense": 11,
    "armure": null,
    "bouclier": 0,
    "sante": 25,
    "folie": null,
    "corruption": null,
    "attributs": {
      "force": 13,
      "agilite": 12,
      "intellect": 8,
      "volonte": 8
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
        "texte": "Quand une lamentation est neutralisée, elle se dissout en une mare d’acide. Elle se reforme dans le Royaume des morts une heure plus tard."
      }
    ],
    "attaques": [
      {
        "nom": "Griffes et morsure",
        "type": "melee",
        "portee": null,
        "bonus": 3,
        "avantages": 1,
        "degats": "1d6 + 1 plus Saisir sur un 20+",
        "extra20": null,
        "allonge": 0,
        "talents": [
          {
            "nom": "Saisir",
            "texte": "La lamentation peut tenter de saisir la cible au cours de la même attaque."
          }
        ]
      }
    ],
    "attaquesSpeciales": [
      {
        "nom": "Étreinte impie",
        "texte": "La lamentation effectue un jet d’attaque de Force contre la Force d’une créature qu’elle a saisie. Sur un succès, la lamentation maintient la saisie et sa cible subit un montant de dégâts égal à la moitié de sa vitesse de guérison. De plus, elle perd toute force dans un membre pendant une heure (lancez un d6 : de 1 à 3, il s’agit d’un bras, de 4 à 6 d’une jambe). Une cible avec un bras impotent est affaiblie, une avec une jambe impotente est ralentie. Une cible qui perd toute force dans ses quatre membres tombe à terre, immobilisée. Si elle est neutralisée par les dégâts de cette attaque, elle meurt et se relève une heure plus tard sous forme de lamentation. Une créature peut rendre sa vigueur à un membre impotent si elle bénéficie des effets d’une trousse de soins."
      }
    ],
    "actionsSpeciales": [],
    "magie": null,
    "finDuRound": [],
    "adversaireEpique": false,
    "deuxTetes": false,
    "source": {
      "livre": "SEC",
      "page": 176
    },
    "notes": "Gabarit : 1 ou 1/2"
  }
]
);
