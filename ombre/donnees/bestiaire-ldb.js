// Fichier généré par `node tools/ombre/extraire-creatures.mjs E:/Outil MJ Warhammer/tmp/ombre/livres-brut/1173_osd_01_ombre_seigneur_demon_web_v1.txt LDB 2 220 276 ombre/donnees/bestiaire-ldb.js` — ne pas modifier à la main.
// Fiches de créatures de L'Ombre du Seigneur Démon (LDB), texte extrait du livre, pages PDF 220-276 (page imprimée = page PDF - 2).
// Textes copiés tels quels (espaces normalisées) ; ce que la fiche ne dit pas reste null ou vide.
export const BESTIAIRE_LDB = Object.freeze(
[
  {
    "nom": "Amphisbène",
    "kind": "CREATURE",
    "camp": "ennemi",
    "difficulte": 25,
    "descripteur": "Monstre",
    "effroi": null,
    "gabarit": "2",
    "perception": 14,
    "sens": [
      "vision des ténèbres"
    ],
    "defense": 16,
    "armure": null,
    "bouclier": 0,
    "sante": 30,
    "folie": null,
    "corruption": 0,
    "attributs": {
      "force": 13,
      "agilite": 15,
      "intellect": 8,
      "volonte": 11
    },
    "vitesse": 12,
    "deplacements": [],
    "immunites": {
      "degats": [
        "froid"
      ],
      "afflictions": [
        "etourdi",
        "affaibli",
        "stupefait"
      ]
    },
    "traits": [
      {
        "nom": "Deux têtes",
        "texte": "Un amphisbène peut effectuer à la fois un tour rapide et un tour lent et peut utiliser deux actions déclenchées à chaque round."
      }
    ],
    "attaques": [
      {
        "nom": "Crocs",
        "type": "melee",
        "portee": null,
        "bonus": 5,
        "avantages": 0,
        "degats": "1d6 + 1 plus Poison",
        "extra20": null,
        "allonge": 0,
        "talents": [
          {
            "nom": "Poison",
            "texte": "La cible doit effectuer un test de Force avec 1 désavantage. En cas d’échec, elle subit 1d6 dégâts et elle est empoisonnée pendant 1 min. Si elle est déjà empoisonnée, la cible subit à la place 1d6 dégâts supplémentaires."
          }
        ]
      }
    ],
    "attaquesSpeciales": [],
    "actionsSpeciales": [
      {
        "nom": "Regard stupéfiant",
        "texte": "L’amphisbène utilise une action déclenchée à son tour pour darder son regard sur une créature située à portée moyenne de lui. La cible doit effectuer un test de Volonté. En cas d’échec, elle est immobilisée jusqu’à ce qu’elle utilise une action pour se débarrasser de l’affliction. Si elle réussit, elle est immunisée contre le Regard stupéfiant de l’amphisbène jusqu’à ce qu’elle se repose."
      }
    ],
    "magie": null,
    "finDuRound": [],
    "adversaireEpique": false,
    "deuxTetes": true,
    "source": {
      "livre": "LDB",
      "page": 218
    }
  },
  {
    "nom": "Anguille Hurlante",
    "kind": "CREATURE",
    "camp": "ennemi",
    "difficulte": 10,
    "descripteur": "Animal (aquatique)",
    "effroi": null,
    "gabarit": "2",
    "perception": 12,
    "sens": [
      "vision des ombres"
    ],
    "defense": 13,
    "armure": null,
    "bouclier": 0,
    "sante": 40,
    "folie": 0,
    "corruption": 0,
    "attributs": {
      "force": 12,
      "agilite": 12,
      "intellect": 6,
      "volonte": 9
    },
    "vitesse": 12,
    "deplacements": [
      "nageur"
    ],
    "immunites": {
      "degats": [],
      "afflictions": []
    },
    "traits": [],
    "attaques": [
      {
        "nom": "Crocs",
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
        "nom": "Hurlement",
        "texte": "L’anguille pousse un hurlement bruyant. Jusqu’à la fin du round, les autres anguilles à portée moyenne d’elle effectuent leurs jets d’attaque avec 1 avantage."
      }
    ],
    "magie": null,
    "finDuRound": [],
    "adversaireEpique": false,
    "deuxTetes": false,
    "source": {
      "livre": "LDB",
      "page": 219
    }
  },
  {
    "nom": "Animal Énorme",
    "kind": "CREATURE",
    "camp": "ennemi",
    "difficulte": 50,
    "descripteur": "Animal",
    "effroi": null,
    "gabarit": "3",
    "perception": 12,
    "sens": [],
    "defense": 11,
    "armure": null,
    "bouclier": 0,
    "sante": 80,
    "folie": 0,
    "corruption": 0,
    "attributs": {
      "force": 16,
      "agilite": 10,
      "intellect": 6,
      "volonte": 12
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
        "nom": "Arme naturelle",
        "type": "melee",
        "portee": null,
        "bonus": 6,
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
      "livre": "LDB",
      "page": 219
    },
    "notes": "Gabarit : 3 ou supérieur"
  },
  {
    "nom": "Grand Animal",
    "kind": "CREATURE",
    "camp": "ennemi",
    "difficulte": 25,
    "descripteur": "Animal",
    "effroi": null,
    "gabarit": "2",
    "perception": 12,
    "sens": [],
    "defense": 12,
    "armure": null,
    "bouclier": 0,
    "sante": 60,
    "folie": 0,
    "corruption": 0,
    "attributs": {
      "force": 15,
      "agilite": 11,
      "intellect": 6,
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
        "nom": "Arme naturelle",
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
      "livre": "LDB",
      "page": 219
    }
  },
  {
    "nom": "Animal Moyen",
    "kind": "CREATURE",
    "camp": "ennemi",
    "difficulte": 10,
    "descripteur": "Animal",
    "effroi": null,
    "gabarit": "1",
    "perception": 12,
    "sens": [],
    "defense": 14,
    "armure": null,
    "bouclier": 0,
    "sante": 40,
    "folie": 0,
    "corruption": 0,
    "attributs": {
      "force": 13,
      "agilite": 13,
      "intellect": 6,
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
        "nom": "Arme naturelle",
        "type": "melee",
        "portee": null,
        "bonus": 3,
        "avantages": 1,
        "degats": "2d6 + 1",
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
      "livre": "LDB",
      "page": 219
    }
  },
  {
    "nom": "Petit Animal",
    "kind": "CREATURE",
    "camp": "ennemi",
    "difficulte": 1,
    "descripteur": "Animal",
    "effroi": null,
    "gabarit": "1/2",
    "perception": 12,
    "sens": [],
    "defense": 13,
    "armure": null,
    "bouclier": 0,
    "sante": 5,
    "folie": 0,
    "corruption": 0,
    "attributs": {
      "force": 8,
      "agilite": 13,
      "intellect": 6,
      "volonte": 8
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
        "nom": "Arme naturelle",
        "type": "melee",
        "portee": null,
        "bonus": 3,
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
      "livre": "LDB",
      "page": 219
    }
  },
  {
    "nom": "Animal Très Petit",
    "kind": "CREATURE",
    "camp": "ennemi",
    "difficulte": 1,
    "descripteur": "Animal",
    "effroi": null,
    "gabarit": "1/4",
    "perception": 14,
    "sens": [],
    "defense": 14,
    "armure": null,
    "bouclier": 0,
    "sante": 1,
    "folie": 0,
    "corruption": 0,
    "attributs": {
      "force": 5,
      "agilite": 14,
      "intellect": 6,
      "volonte": 8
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
        "nom": "Arme naturelle",
        "type": "melee",
        "portee": null,
        "bonus": 4,
        "avantages": -2,
        "degats": "1",
        "extra20": null,
        "allonge": 0
      }
    ],
    "attaquesSpeciales": [
      {
        "nom": "Distraire",
        "texte": "Une créature ciblée à portée d’allonge de l’animal doit effectuer un test de Volonté. Si elle échoue, la cible est affaiblie pendant 1 round ou jusqu’à ce qu’elle ne soit plus à portée d’allonge de l’animal."
      }
    ],
    "actionsSpeciales": [],
    "magie": null,
    "finDuRound": [],
    "adversaireEpique": false,
    "deuxTetes": false,
    "source": {
      "livre": "LDB",
      "page": 219
    },
    "notes": "Gabarit : 1/4 ou plus petit"
  },
  {
    "nom": "Animal Nuée",
    "kind": "CREATURE",
    "camp": "ennemi",
    "difficulte": 5,
    "descripteur": "Animal (nuée)",
    "effroi": null,
    "gabarit": "1",
    "perception": 12,
    "sens": [],
    "defense": 13,
    "armure": null,
    "bouclier": 0,
    "sante": 15,
    "folie": 0,
    "corruption": 0,
    "attributs": {
      "force": 8,
      "agilite": 13,
      "intellect": 5,
      "volonte": 8
    },
    "vitesse": 8,
    "deplacements": [],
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
      ]
    },
    "traits": [
      {
        "nom": "Multitude",
        "texte": "Une nuée subit la moitié des dégâts des effets qui utilisent un jet d’attaque et doubles dégâts des effets qui nécessitent d’effectuer un test."
      },
      {
        "nom": "Révulsion",
        "texte": "Les créatures qui ne sont pas des nuées sont affaiblies tant qu’elles restent dans l’espace de la nuée ou qu’elles se trouvent à 1 m d’elle."
      }
    ],
    "attaques": [
      {
        "nom": "Arme naturelle",
        "type": "melee",
        "portee": null,
        "bonus": 3,
        "avantages": 1,
        "degats": "1d6 ou 1d3 si la nuée est blessée",
        "extra20": null,
        "allonge": 0
      }
    ],
    "attaquesSpeciales": [],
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
      "livre": "LDB",
      "page": 219
    }
  },
  {
    "nom": "Araignée Géante",
    "kind": "CREATURE",
    "camp": "ennemi",
    "difficulte": 10,
    "descripteur": "Animal",
    "effroi": null,
    "gabarit": "1",
    "perception": 16,
    "sens": [
      "vision des ténèbres"
    ],
    "defense": 14,
    "armure": null,
    "bouclier": 0,
    "sante": 20,
    "folie": 0,
    "corruption": 0,
    "attributs": {
      "force": 12,
      "agilite": 13,
      "intellect": 7,
      "volonte": 10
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
        "nom": "Crocs",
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
            "texte": "La cible doit effectuer un test de Force. En cas d’échec, elle subit 1d6 dégâts et elle est empoisonnée pendant 1 min. Si la créature est déjà empoisonnée, elle subit à la place 1d6 dégâts supplémentaires."
          }
        ]
      }
    ],
    "attaquesSpeciales": [],
    "actionsSpeciales": [
      {
        "nom": "Détaler",
        "texte": "Quand une créature à portée d’allonge de l’araignée se déplace, cette dernière peut utiliser une action déclenchée pour battre en retraite."
      }
    ],
    "magie": null,
    "finDuRound": [],
    "adversaireEpique": false,
    "deuxTetes": false,
    "source": {
      "livre": "LDB",
      "page": 220
    },
    "notes": "Gabarit : 1 ou 1/2"
  },
  {
    "nom": "Automate",
    "kind": "CREATURE",
    "camp": "ennemi",
    "difficulte": 10,
    "descripteur": "Automate",
    "effroi": null,
    "gabarit": "1",
    "perception": 10,
    "sens": [],
    "defense": 14,
    "armure": null,
    "bouclier": 1,
    "sante": 32,
    "folie": 0,
    "corruption": 0,
    "attributs": {
      "force": 12,
      "agilite": 8,
      "intellect": 10,
      "volonte": 10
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
        "texte": "L’automate a une clef quelque part sur son corps qu’il ne peut atteindre. Si la clef est remontée et qu’elle tourne, l’automate est une créature et il redevient un objet si la clef cesse de tourner. La clef cesse de tourner quand l’automate est neutralisé. Elle cesse également de tourner à la fin d’un round au cours duquel l’automate a obtenu 0 ou moins à un jet d’attaque ou à un test. Tant qu’il est un objet, l’automate ne peut utiliser aucune action, se déplacer, parler ou percevoir son environnement. Toute créature capable d’atteindre l’automate peut utiliser une action pour remonter sa clef ; s’il n’est pas neutralisé, l’automate redevient alors une créature."
      },
      {
        "nom": "Pousser les engrenages",
        "texte": "Un automate peut effectuer une action supplémentaire au cours de son tour. À la fin de son tour, lancez 1d6. Sur un résultat impair, il devient un objet à la fin de son tour."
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
    "actionsSpeciales": [],
    "magie": null,
    "finDuRound": [],
    "adversaireEpique": false,
    "deuxTetes": false,
    "source": {
      "livre": "LDB",
      "page": 220
    }
  },
  {
    "nom": "Barghest",
    "kind": "CREATURE",
    "camp": "ennemi",
    "difficulte": 250,
    "descripteur": "Fée (diable)",
    "effroi": "terrifiant",
    "gabarit": "2",
    "perception": 20,
    "sens": [
      "vision véritable"
    ],
    "defense": 17,
    "armure": null,
    "bouclier": 0,
    "sante": 70,
    "folie": null,
    "corruption": 0,
    "attributs": {
      "force": 15,
      "agilite": 14,
      "intellect": 10,
      "volonte": 15
    },
    "vitesse": 14,
    "deplacements": [],
    "immunites": {
      "degats": [
        "froid"
      ],
      "afflictions": [
        "charme",
        "contraint",
        "effraye"
      ]
    },
    "traits": [
      {
        "nom": "Résistance",
        "texte": "Les armes infligent moitié dégâts aux barghests."
      },
      {
        "nom": "Défense contre les sorts",
        "texte": "Les sorts infligent moitié dégâts aux barghests et ces derniers effectuent les tests pour y résister avec 1 avantage. Une créature attaquant un barghest avec un sort effectue son jet d’attaque avec 1 désavantage."
      },
      {
        "nom": "Consumé par le feu de l’Enfer",
        "texte": "Quand un barghest est neutralisé, le feu de l’Enfer se propage dans une sphère de 10 m de rayon centrée sur un point de l’espace qu’il occupe et consume entièrement son corps. Toute créature présente dans la zone affectée doit effectuer un test d’Agilité avec 2 désavantages ; elle subit 5d6 + 10 dégâts en cas d’échec et la moitié en cas de succès."
      },
      {
        "nom": "Perception de la vie",
        "texte": "Un barghest sait où se trouve chaque créature vivante dans un rayon de 1,5 km autour de lui. Ces êtres vivants ne peuvent se cacher du barghest qui ignore pour ses jets d’attaque tout désavantage lié à un obscurcissement dont ils pourraient bénéficier."
      },
      {
        "nom": "Vulnérabilité au fer",
        "texte": "Un barghest est affaibli tant qu’il est en contact avec du fer."
      }
    ],
    "attaques": [
      {
        "nom": "Morsure",
        "type": "melee",
        "portee": null,
        "bonus": 5,
        "avantages": 3,
        "degats": "4d6 plus 2d6 de feu",
        "extra20": null,
        "allonge": 0
      }
    ],
    "attaquesSpeciales": [
      {
        "nom": "L’Enfer attend",
        "texte": "Le barghest utilise une action, ou une action déclenchée à son tour, pour effectuer un jet d’attaque de Volonté contre la Volonté d’une créature à portée moyenne qu’il peut voir. Le barghest effectue son jet d’attaque avec 3 avantages si la cible a au moins un point de Corruption. Sur un succès, la cible gagne 1 en Folie et elle est maudite (comme par un sort de rang 5) pendant 1 h ou jusqu’à ce que le barghest soit neutralisé. Tant que la malédiction n’est pas levée, la cible ne peut soigner ses blessures et elle est affaiblie. Une créature maudite par un barghest meurt immédiatement si elle est neutralisée et l’Enfer revendique son âme. La créature ne peut être ressuscitée par la magie. Une fois qu’un barghest utilise L’Enfer attend, il ne peut plus le faire pendant 1 min."
      }
    ],
    "actionsSpeciales": [
      {
        "nom": "Feux de l’Enfer",
        "texte": "Quand une créature à portée d’allonge du barghest lui inflige des dégâts, ce dernier peut utiliser une action déclenchée pour cracher du feu par sa gueule. La créature ayant déclenché cette action doit obtenir un succès à un test d’Agilité ou subir 2d6 dégâts."
      },
      {
        "nom": "Molosse de l’Enfer",
        "texte": "Quand une créature s’éloigne hors de portée d’allonge du barghest, ce dernier peut utiliser une action déclenchée pour se déplacer à sa Vitesse vers cette créature. Ce déplacement ne déclenche pas d’attaques gratuites."
      }
    ],
    "magie": null,
    "finDuRound": [
      {
        "nom": "Brûlé par le soleil",
        "texte": "Le barghest subit 2d6 dégâts s’il se trouve dans une zone éclairée par la lumière du soleil."
      }
    ],
    "adversaireEpique": false,
    "deuxTetes": false,
    "source": {
      "livre": "LDB",
      "page": 221
    }
  },
  {
    "nom": "Basilic",
    "kind": "CREATURE",
    "camp": "ennemi",
    "difficulte": 250,
    "descripteur": "Monstre",
    "effroi": null,
    "gabarit": "3",
    "perception": 12,
    "sens": [
      "vision des ténèbres"
    ],
    "defense": 18,
    "armure": null,
    "bouclier": 0,
    "sante": 100,
    "folie": 0,
    "corruption": 1,
    "attributs": {
      "force": 17,
      "agilite": 11,
      "intellect": 8,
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
        "nom": "Apparence fascinante",
        "texte": "Quand elle voit un basilic pour la première fois, une créature doit réussir un jet de Volonté avec 3 désavantages. En cas d’échec, elle obtient 1 en Folie et ne peut détourner le regard du basilic pendant 1 round. Que le test échoue ou réussisse, la victime est immunisée contre l’Apparence fascinante du basilic jusqu’à ce qu’elle se repose."
      }
    ],
    "attaques": [
      {
        "nom": "Crocs",
        "type": "melee",
        "portee": null,
        "bonus": 7,
        "avantages": 3,
        "degats": "4d6 plus Poison",
        "extra20": null,
        "allonge": 0,
        "talents": [
          {
            "nom": "Poison",
            "texte": "La cible doit effectuer un test de Force avec 3 désavantages. Elle subit 4d6 dégâts et est empoisonnée pendant 1 min en cas d’échec et juste la moitié des dégâts en cas de succès. Si la créature est déjà empoisonnée, elle subit à la place 4d6 dégâts supplémentaires. À la fin de chaque round, une cible empoisonnée de cette manière doit effectuer un test de Force. Sur un échec, elle subit 2d6 dégâts et elle est étourdie pendant 1 min."
          }
        ]
      }
    ],
    "attaquesSpeciales": [],
    "actionsSpeciales": [],
    "magie": null,
    "finDuRound": [
      {
        "nom": "Regard fatal",
        "texte": "Chaque créature à portée moyenne du basilic et qui peut le voir doit soit utiliser une action déclenchée pour éviter le regard du basilic, soit effectuer un test de Force avec 2 désavantages. Pendant 1 round, une créature qui détourne le regard du basilic effectue ses jets d’attaque avec 2 désavantages et les autres créatures effectuent leur jet d’attaque contre elle avec 2 avantages. Une créature qui échoue à son test de Force subit 3d6 dégât. Une créature neutralisée par ces dégâts meurt instantanément."
      }
    ],
    "adversaireEpique": false,
    "deuxTetes": false,
    "source": {
      "livre": "LDB",
      "page": 221
    }
  },
  {
    "nom": "Boggart",
    "kind": "CREATURE",
    "camp": "ennemi",
    "difficulte": 50,
    "descripteur": "Monstre",
    "effroi": "effrayant",
    "gabarit": "2",
    "perception": 8,
    "sens": [
      "vision des ombres"
    ],
    "defense": 15,
    "armure": null,
    "bouclier": 0,
    "sante": 50,
    "folie": null,
    "corruption": 1,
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
      "afflictions": [
        "effraye"
      ]
    },
    "traits": [],
    "attaques": [
      {
        "nom": "Poing",
        "type": "melee",
        "portee": null,
        "bonus": 6,
        "avantages": 2,
        "degats": "2d6 + 6",
        "extra20": null,
        "allonge": 0
      }
    ],
    "attaquesSpeciales": [
      {
        "nom": "Furie de poings",
        "texte": "Le boggart effectue une attaque avec ses poings contre chaque créature à portée de son allonge."
      }
    ],
    "actionsSpeciales": [],
    "magie": null,
    "finDuRound": [],
    "adversaireEpique": false,
    "deuxTetes": false,
    "source": {
      "livre": "LDB",
      "page": 222
    }
  },
  {
    "nom": "Bonnet Rouge",
    "kind": "CREATURE",
    "camp": "ennemi",
    "difficulte": 5,
    "descripteur": "Fée",
    "effroi": null,
    "gabarit": "1/2",
    "perception": 12,
    "sens": [
      "vision des ombres"
    ],
    "defense": 14,
    "armure": null,
    "bouclier": 0,
    "sante": 20,
    "folie": 3,
    "corruption": 4,
    "attributs": {
      "force": 12,
      "agilite": 14,
      "intellect": 10,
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
        "nom": "Défense contre les sorts",
        "texte": "Les sorts infligent moitié dégâts aux bonnets rouges et ces derniers effectuent les tests pour y résister avec 1 avantage. Une créature attaquant un bonnet rouge avec un sort effectue son jet d’attaque avec 1 désavantage."
      },
      {
        "nom": "Vulnérabilité au fer",
        "texte": "Un bonnet rouge est affaibli quand il est en contact avec du fer."
      }
    ],
    "attaques": [
      {
        "nom": "Rasoir",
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
        "nom": "Bottes véloces",
        "texte": "Le bonnet rouge utilise une action ou une action déclenchée à son tour pour se déplacer à quatre fois sa Vitesse."
      },
      {
        "nom": "Poursuite sanguinaire",
        "texte": "Quand une créature à portée d’allonge du bonnet rouge s’en éloigne, ce dernier peut utiliser une action déclenchée pour se déplacer à sa Vitesse vers cette créature. Le bonnet rouge effectue ses jets d’attaque avec 1 avantage contre cette créature pendant 1 round."
      }
    ],
    "magie": null,
    "finDuRound": [],
    "adversaireEpique": false,
    "deuxTetes": false,
    "source": {
      "livre": "LDB",
      "page": 222
    }
  },
  {
    "nom": "Brume Tueuse",
    "kind": "CREATURE",
    "camp": "ennemi",
    "difficulte": 250,
    "descripteur": "Mort-vivant",
    "effroi": "effrayant",
    "gabarit": "10",
    "perception": 20,
    "sens": [
      "aveugle"
    ],
    "defense": 5,
    "armure": null,
    "bouclier": 0,
    "sante": 100,
    "folie": null,
    "corruption": null,
    "attributs": {
      "force": null,
      "agilite": 5,
      "intellect": 6,
      "volonte": 6
    },
    "vitesse": 6,
    "deplacements": [
      "volant",
      "Brume mouvante"
    ],
    "immunites": {
      "degats": [
        "froid",
        "maladies",
        "poison"
      ],
      "afflictions": [
        "endormi",
        "aveugle",
        "charme",
        "etourdi",
        "malade",
        "fatigue",
        "effraye",
        "empoisonne",
        "a-terre",
        "stupefait"
      ],
      "autres": [
        "tout effet qui modifierait la forme de la brume tueuse"
      ]
    },
    "traits": [
      {
        "nom": "Forme brumeuse",
        "texte": "Les armes infligent demi-dégâts aux brumes tueuses et les dégâts du feu sont doublés. Elle effectue ses tests pour résister aux sorts de Feu avec 1 désavantage. Les autres créatures peuvent pénétrer dans son espace et le traverser. Une brume tueuse obscurcit totalement sa zone. Elle ignore les terrains difficiles et peut librement emprunter des ouvertures suffisamment larges pour laisser passer l’air mais elle considère l’eau liquide comme un objet solide. Une fois par round, quand elle est exposée à un vent créé magiquement, la brume subit 4d6 dégâts et elle est repoussée de 1d6 m dans la direction dans laquelle souffle le vent."
      }
    ],
    "attaques": [],
    "attaquesSpeciales": [
      {
        "nom": "Absorption",
        "texte": "Chaque créature occupant l’espace de la brume tueuse doit effectuer un test de Force avec 3 désavantages. En cas d’échec, elle subit 6d6 + 5 dégâts et elle est fatiguée pendant 1 min. Tant qu’elle est fatiguée de cette manière, la créature est ralentie. Si elle est déjà fatiguée à cause d’un autre effet, elle est ralentie et subit 2d6 dégâts supplémentaires."
      }
    ],
    "actionsSpeciales": [],
    "magie": null,
    "finDuRound": [
      {
        "nom": "Brume mouvante",
        "texte": "Lancez 1d6. Sur un résultat pair, la brume se déplace d’un nombre de mètres égal au résultat du dé dans la direction de son choix."
      },
      {
        "nom": "Brume déroutante",
        "texte": "Chaque créature vivante dans l’espace occupé par la brume doit effectuer un test de Volonté. Chaque créature qui échoue obtient 1 en Folie et est étourdie pendant 1 round. Une créature rendue folle par la brume est également vulnérable jusqu’à ce que sa folie cesse."
      }
    ],
    "adversaireEpique": false,
    "deuxTetes": false,
    "source": {
      "livre": "LDB",
      "page": 223
    }
  },
  {
    "nom": "Cadavre Animé",
    "kind": "CREATURE",
    "camp": "ennemi",
    "difficulte": 1,
    "descripteur": "Mort-vivant",
    "effroi": "effrayant",
    "gabarit": "1",
    "perception": 5,
    "sens": [
      "aveugle"
    ],
    "defense": 8,
    "armure": null,
    "bouclier": 0,
    "sante": 10,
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
      ]
    },
    "traits": [],
    "attaques": [
      {
        "nom": "Poing",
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
      "livre": "LDB",
      "page": 223
    },
    "notes": "Gabarit : 1 ou 1/2"
  },
  {
    "nom": "Capuchon",
    "kind": "CREATURE",
    "camp": "ennemi",
    "difficulte": 25,
    "descripteur": "Monstre",
    "effroi": null,
    "gabarit": "1/2",
    "perception": 15,
    "sens": [
      "vision des ténèbres"
    ],
    "defense": 15,
    "armure": "cuir-bouilli",
    "bouclier": 0,
    "sante": 30,
    "folie": 3,
    "corruption": 1,
    "attributs": {
      "force": 11,
      "agilite": 13,
      "intellect": 11,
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
        "nom": "Long couteau",
        "type": "melee",
        "portee": null,
        "bonus": 3,
        "avantages": 2,
        "degats": "2d6",
        "extra20": null,
        "allonge": 0
      },
      {
        "nom": "Dague",
        "type": "melee",
        "portee": "courte",
        "bonus": 3,
        "avantages": 2,
        "degats": "1d6",
        "extra20": null,
        "allonge": 0
      },
      {
        "nom": "Arbalète de poing",
        "type": "distance",
        "portee": "moyenne",
        "bonus": 3,
        "avantages": 2,
        "degats": "1d6 plus Poison des ombres",
        "extra20": null,
        "allonge": 0,
        "talents": [
          {
            "nom": "Poison des ombres",
            "texte": "La cible doit effectuer un test de Force. En cas d’échec, elle est empoisonnée pendant 1 min. Tant qu’elle est empoisonnée de cette manière, la cible est aveuglée. Si elle est déjà empoisonnée, elle subit juste 3d6 dégâts supplémentaires à la place."
          }
        ]
      }
    ],
    "attaquesSpeciales": [],
    "actionsSpeciales": [
      {
        "nom": "Dissimulation dans l’ombre",
        "texte": "Le capuchon peut tenter de se cacher quand il est dans une zone au moins partiellement obscurcie par des ombres même si on l’observe."
      },
      {
        "nom": "Pas des ombres",
        "texte": "Quand un capuchon est dans une zone obscurcie par des ombres ou des ténèbres, il peut utiliser une action ou une action déclenchée à son tour, pour se téléporter dans une autre zone obscurcie par des ombres ou des ténèbres à portée moyenne."
      }
    ],
    "magie": {
      "puissance": 1,
      "sorts": [
        {
          "tradition": "ombre",
          "nom": "lame du crépuscule",
          "utilisations": 2
        },
        {
          "tradition": "ombre",
          "nom": "ténèbres",
          "utilisations": 1
        },
        {
          "tradition": "ombre",
          "nom": "fléchette d’obscurité",
          "utilisations": 1
        }
      ]
    },
    "finDuRound": [],
    "adversaireEpique": false,
    "deuxTetes": false,
    "source": {
      "livre": "LDB",
      "page": 223
    }
  },
  {
    "nom": "Catoblépas",
    "kind": "CREATURE",
    "camp": "ennemi",
    "difficulte": 100,
    "descripteur": "Monstre",
    "effroi": null,
    "gabarit": "2",
    "perception": 11,
    "sens": [],
    "defense": 18,
    "armure": null,
    "bouclier": 0,
    "sante": 100,
    "folie": 0,
    "corruption": 0,
    "attributs": {
      "force": 15,
      "agilite": 10,
      "intellect": 6,
      "volonte": 9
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
        "nom": "Cornes",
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
        "nom": "Nuage empoisonné",
        "texte": "Le catoblépas exhale un nuage toxique dans un cône de 6 m de long qui s’étend à partir d’un point situé dans son allonge. Le nuage obscurcit partiellement la zone et reste 1 round ou jusqu’à ce que le vent le disperse. Chaque créature vivante dans la zone d’effet et qui n’est pas un catoblépas doit effectuer un test de Force avec 1 désavantage. Elle subit 6d6 dégâts en cas d’échec et la moitié en cas de succès. Une créature neutralisée par ces dégâts meurt immédiatement et elle est pétrifiée. Une fois qu’un catoblépas a utilisé son Nuage empoisonné, il ne peut plus le faire pendant 1 round gens doivent subir l’épreuve du fer pour prouver qu’ils sont bien ce qu’ils paraissent être. Le test est simple : il suffit de prendre et de tenir un morceau de fer. Les fées et les autres créatures de cette espèce ne supportent pas cette matière et sont affaiblies tant qu’elles sont en contact avec elle."
      }
    ],
    "actionsSpeciales": [],
    "magie": null,
    "finDuRound": [],
    "adversaireEpique": false,
    "deuxTetes": false,
    "source": {
      "livre": "LDB",
      "page": 224
    }
  },
  {
    "nom": "Changelin",
    "kind": "CREATURE",
    "camp": "ennemi",
    "difficulte": 10,
    "descripteur": "Fée",
    "effroi": null,
    "gabarit": "1",
    "perception": 12,
    "sens": [
      "vision des ombres"
    ],
    "defense": 13,
    "armure": "cuir-souple",
    "bouclier": 0,
    "sante": 17,
    "folie": 0,
    "corruption": 0,
    "attributs": {
      "force": 9,
      "agilite": 12,
      "intellect": 11,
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
        "nom": "Vulnérabilité au fer",
        "texte": "Un changelin est affaibli tant qu’il est en contact avec du fer."
      }
    ],
    "attaques": [
      {
        "nom": "Cimeterre en bronze",
        "type": "melee",
        "portee": null,
        "bonus": 2,
        "avantages": 1,
        "degats": "2d6 + 1",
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
        "nom": "Usurpation d’identité",
        "texte": "Un changelin utilise une action, ou une action déclenchée, à son tour pour modifier son apparence et prendre celle d’une créature vivante ciblée qu’il peut voir jusqu’à portée courte. La cible doit avoir un Gabarit 1 ou 1/2, une forme humanoïde et être de chair et de sang. Son corps se transforme pour ressembler à celui de la cible mais ses vêtements et ses affaires restent les mêmes. L’effet dure jusqu’à ce que le changelin utilise de nouveau ce talent. S’il est neutralisé ou se retrouve en contact avec du fer, le changelin reprend immédiatement son apparence normale. Quand un changelin vole l’identité d’une créature, ses jets d’attaques contre cette dernière sont effectués avec 1 avantage tant qu’il a son apparence."
      }
    ],
    "magie": null,
    "finDuRound": [],
    "adversaireEpique": false,
    "deuxTetes": false,
    "source": {
      "livre": "LDB",
      "page": 224
    }
  },
  {
    "nom": "Change-peau",
    "kind": "CREATURE",
    "camp": "ennemi",
    "difficulte": 25,
    "descripteur": "Monstre",
    "effroi": "effrayant",
    "gabarit": "1",
    "perception": 13,
    "sens": [
      "vision des ombres"
    ],
    "defense": 15,
    "armure": null,
    "bouclier": 0,
    "sante": 30,
    "folie": 4,
    "corruption": 2,
    "attributs": {
      "force": 14,
      "agilite": 12,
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
        "nom": "Vulnérabilité à l’argent",
        "texte": "Quand un change-peau subit des dégâts à cause d’armes en argent, il subit un malus à sa Santé égal aux dégâts infligés. Ce malus dure jusqu’à ce qu’il se repose."
      }
    ],
    "attaques": [
      {
        "nom": "Crocs",
        "type": "melee",
        "portee": null,
        "bonus": 4,
        "avantages": 2,
        "degats": "3d6 plus Malédiction du change-peau",
        "extra20": null,
        "allonge": 0,
        "notes": "forme hybride uniquement",
        "talents": [
          {
            "nom": "Malédiction du change-peau",
            "texte": "Si la cible est humaine, ou une créature humanoïde similaire, et qu’elle est neutralisée par l’attaque d’un change-peau mais qu’elle ne meurt pas, elle doit effectuer un test de Force avec 1 désavantage la prochaine fois que la lune est pleine. En cas d’échec, la cible se transforme en change-peau jusqu’au coucher de la lune. Tant qu’elle est transformée, elle utilise les attributs, les caractéristiques, les attaques, les talents et les traits du change-peau à la place des siens mais elle ne peut prendre que la forme hybride. Une fois la transformation terminée, elle ne se souvient pas de ce qu’elle a fait pendant qu’elle était transformée. La malédiction dure tant qu’elle n’est pas levée ou jusqu’à ce que la cible tue le change-peau qui l’a maudite."
          }
        ]
      }
    ],
    "attaquesSpeciales": [],
    "actionsSpeciales": [
      {
        "nom": "Changement de forme",
        "texte": "Le change-peau utilise une action ou une action déclenchée à son tour pour prendre la forme d’un animal moyen, une forme hybride ou sa forme humaine. Tant qu’il est sous forme animale, il utilise les attributs, les caractéristiques, les attaques, les talents et les traits de cette créature. Il conserve son propre Intellect et sa propre Volonté."
      }
    ],
    "magie": null,
    "finDuRound": [
      {
        "nom": "Régénération",
        "texte": "Le change-peau soigne 1d6 dégâts s’il n’est pas neutralisé."
      }
    ],
    "adversaireEpique": false,
    "deuxTetes": false,
    "source": {
      "livre": "LDB",
      "page": 224
    },
    "notes": "Gabarit : 1 ou 1/2"
  },
  {
    "nom": "Chauve-souris Vampire",
    "kind": "CREATURE",
    "camp": "ennemi",
    "difficulte": 10,
    "descripteur": "Animal",
    "effroi": null,
    "gabarit": "1/2",
    "perception": 15,
    "sens": [
      "vision des ténèbres"
    ],
    "defense": 15,
    "armure": null,
    "bouclier": 0,
    "sante": 20,
    "folie": 0,
    "corruption": 0,
    "attributs": {
      "force": 12,
      "agilite": 15,
      "intellect": 7,
      "volonte": 11
    },
    "vitesse": 12,
    "deplacements": [
      "volant (piqué)"
    ],
    "immunites": {
      "degats": [],
      "afflictions": []
    },
    "traits": [],
    "attaques": [
      {
        "nom": "Crocs",
        "type": "melee",
        "portee": null,
        "bonus": 5,
        "avantages": 0,
        "degats": "1d6 + 1 plus Saignée ou Absorption de sang",
        "extra20": null,
        "allonge": 0,
        "talents": [
          {
            "nom": "Saignée",
            "texte": "Si la cible est vivante, elle doit effectuer un test de Force. Si elle échoue, elle est fatiguée pendant 1 min ou jusqu’à ce qu’elle se soigne de dégâts. À la fin de chaque round, tant qu’elle est fatiguée à cause de cet effet, elle subit 1 dégât."
          },
          {
            "nom": "Absorption de sang",
            "texte": "La chauve-souris vampire effectue un jet d’attaque de Force contre l’Agilité de sa proie. Si elle réussit la cible est saisie et subit 1d6 dégâts supplémentaires si elle est vivante."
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
      "livre": "LDB",
      "page": 225
    }
  },
  {
    "nom": "Cheval",
    "kind": "CREATURE",
    "camp": "ennemi",
    "difficulte": 1,
    "descripteur": "Animal",
    "effroi": null,
    "gabarit": "2",
    "perception": 11,
    "sens": [],
    "defense": 11,
    "armure": null,
    "bouclier": 0,
    "sante": 15,
    "folie": 0,
    "corruption": 0,
    "attributs": {
      "force": 14,
      "agilite": 11,
      "intellect": 6,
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
        "nom": "Sabots",
        "type": "melee",
        "portee": null,
        "bonus": 4,
        "avantages": -1,
        "degats": "1d6",
        "extra20": null,
        "allonge": 0
      }
    ],
    "attaquesSpeciales": [],
    "actionsSpeciales": [
      {
        "nom": "Galop",
        "texte": "Le cheval se déplace à trois fois sa Vitesse."
      }
    ],
    "magie": null,
    "finDuRound": [],
    "adversaireEpique": false,
    "deuxTetes": false,
    "source": {
      "livre": "LDB",
      "page": 225
    }
  },
  {
    "nom": "Cheval de Guerre",
    "kind": "CREATURE",
    "camp": "ennemi",
    "difficulte": 10,
    "descripteur": "Animal",
    "effroi": null,
    "gabarit": "2",
    "perception": 12,
    "sens": [],
    "defense": 15,
    "armure": "mailles",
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
        "texte": "Le cheval de guerre se déplace à trois fois sa Vitesse."
      }
    ],
    "magie": null,
    "finDuRound": [],
    "adversaireEpique": false,
    "deuxTetes": false,
    "source": {
      "livre": "LDB",
      "page": 225
    }
  },
  {
    "nom": "Chœur Effroyable",
    "kind": "CREATURE",
    "camp": "ennemi",
    "difficulte": 50,
    "descripteur": "Mort-vivant",
    "effroi": "terrifiant",
    "gabarit": "2",
    "perception": 15,
    "sens": [
      "vision des ténèbres"
    ],
    "defense": 12,
    "armure": null,
    "bouclier": 0,
    "sante": 50,
    "folie": null,
    "corruption": null,
    "attributs": {
      "force": 10,
      "agilite": 12,
      "intellect": 11,
      "volonte": 13
    },
    "vitesse": 8,
    "deplacements": [
      "Glisse"
    ],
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
        "a-terre"
      ]
    },
    "traits": [
      {
        "nom": "Amorphe",
        "texte": "Un chœur effroyable peut librement se déplacer à travers des ouvertures suffisamment larges pour permettre à de l’eau de s’écouler et il peut traverser des espaces occupés par d’autres créatures."
      },
      {
        "nom": "Horreur stupéfiante",
        "texte": "Les créatures qui cumulent de la Folie à cause du Chant lugubre du chœur effroyable sont également étourdies tant qu’elles sont effrayées de cette manière. Une créature qui est déjà étourdie est à la place stupéfaite pendant la durée de l’effet."
      }
    ],
    "attaques": [
      {
        "nom": "Bouches",
        "type": "melee",
        "portee": null,
        "bonus": 0,
        "avantages": 4,
        "degats": "6d6 + 6",
        "extra20": "Saisie écrasante",
        "allonge": 0,
        "talents": [
          {
            "nom": "Saisie écrasante",
            "texte": "La cible est saisie. Si elle est déjà saisie, la cible subit à la place 3d6 dégâts supplémentaires."
          }
        ]
      }
    ],
    "attaquesSpeciales": [
      {
        "nom": "Chant lugubre",
        "texte": "Chaque créature à portée moyenne du chœur effroyable et qui peut l’entendre doit effectuer un test de Volonté avec 1 désavantage. En cas d’échec, la créature obtient 1 en Folie."
      }
    ],
    "actionsSpeciales": [],
    "magie": null,
    "finDuRound": [
      {
        "nom": "Glisse",
        "texte": "Le chœur effroyable se déplace de la moitié de sa Vitesse."
      }
    ],
    "adversaireEpique": false,
    "deuxTetes": false,
    "source": {
      "livre": "LDB",
      "page": 226
    }
  },
  {
    "nom": "Cockatrix",
    "kind": "CREATURE",
    "camp": "ennemi",
    "difficulte": 25,
    "descripteur": "Monstre",
    "effroi": null,
    "gabarit": "1",
    "perception": 11,
    "sens": [],
    "defense": 14,
    "armure": null,
    "bouclier": 0,
    "sante": 40,
    "folie": 0,
    "corruption": 0,
    "attributs": {
      "force": 12,
      "agilite": 12,
      "intellect": 6,
      "volonte": 10
    },
    "vitesse": 6,
    "deplacements": [
      "volant"
    ],
    "immunites": {
      "degats": [],
      "afflictions": []
    },
    "traits": [],
    "attaques": [
      {
        "nom": "Bec",
        "type": "melee",
        "portee": null,
        "bonus": 2,
        "avantages": 1,
        "degats": "4d6",
        "extra20": "Pétrification contre une créature vivante",
        "allonge": 0,
        "talents": [
          {
            "nom": "Pétrification",
            "texte": "La cible est ralentie pendant 1 min tandis que son corps s’engourdit. Si la cible est déjà ralentie de cette manière, elle subit à la place 4d6 dégâts supplémentaires. Une cible qui est neutralisée par l’attaque de la cockatrix est pétrifiée et meurt instantanément."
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
      "livre": "LDB",
      "page": 226
    }
  },
  {
    "nom": "Colosse Fongique",
    "kind": "CREATURE",
    "camp": "ennemi",
    "difficulte": 50,
    "descripteur": "Champignon",
    "effroi": null,
    "gabarit": "2",
    "perception": 11,
    "sens": [
      "aveugle"
    ],
    "defense": 9,
    "armure": null,
    "bouclier": 0,
    "sante": 50,
    "folie": null,
    "corruption": null,
    "attributs": {
      "force": 15,
      "agilite": 9,
      "intellect": 5,
      "volonte": 15
    },
    "vitesse": 12,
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
      ]
    },
    "traits": [
      {
        "nom": "Spores corrosives",
        "texte": "Quand un colosse fongique subit des dégâts à cause d’une arme, il libère un nuage de spores qui se répandent dans une sphère de 3 m de rayon centrée autour d’un point de son espace. Le nuage obscurcit partiellement cette zone et y reste jusqu’à la fin du round ou jusqu’à ce qu’il soit dispersé par le vent. Toute créature vivante qui se trouve dans la zone affectée quand le nuage apparaît ou qui y entre au cours du round subit 2d6 dégâts ou la moitié si elle réussit un test de Force. Une fois que le colosse fongique a utilisé Spores corrosives, il ne peut plus le faire jusqu’à la fin du round."
      }
    ],
    "attaques": [
      {
        "nom": "Appendice",
        "type": "melee",
        "portee": null,
        "bonus": 5,
        "avantages": 2,
        "degats": "2d6 + 3",
        "extra20": null,
        "allonge": 0
      }
    ],
    "attaquesSpeciales": [
      {
        "nom": "Double attaque",
        "texte": "Le colosse fongique effectue deux attaques avec ses appendices."
      }
    ],
    "actionsSpeciales": [],
    "magie": null,
    "finDuRound": [],
    "adversaireEpique": false,
    "deuxTetes": false,
    "source": {
      "livre": "LDB",
      "page": 226
    }
  },
  {
    "nom": "Mycète Fongique",
    "kind": "CREATURE",
    "camp": "ennemi",
    "difficulte": 5,
    "descripteur": "Champignon",
    "effroi": null,
    "gabarit": "1/2",
    "perception": 11,
    "sens": [
      "aveugle"
    ],
    "defense": 11,
    "armure": null,
    "bouclier": 0,
    "sante": 30,
    "folie": null,
    "corruption": null,
    "attributs": {
      "force": 13,
      "agilite": 11,
      "intellect": 5,
      "volonte": 15
    },
    "vitesse": 8,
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
      ]
    },
    "traits": [],
    "attaques": [
      {
        "nom": "Appendice",
        "type": "melee",
        "portee": null,
        "bonus": 3,
        "avantages": 1,
        "degats": "1d6 + 3",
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
      "livre": "LDB",
      "page": 226
    },
    "notes": "Gabarit : 1/2 ou 1/4"
  },
  {
    "nom": "Créature Artificielle Énorme",
    "kind": "CREATURE",
    "camp": "ennemi",
    "difficulte": 100,
    "descripteur": "Créature artificielle",
    "effroi": null,
    "gabarit": "3",
    "perception": 5,
    "sens": [
      "vision des ténèbres"
    ],
    "defense": 13,
    "armure": null,
    "bouclier": 0,
    "sante": 100,
    "folie": null,
    "corruption": null,
    "attributs": {
      "force": 17,
      "agilite": 7,
      "intellect": 5,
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
        "charme",
        "malade",
        "fatigue",
        "effraye",
        "empoisonne"
      ]
    },
    "traits": [],
    "attaques": [
      {
        "nom": "Appendice",
        "type": "melee",
        "portee": null,
        "bonus": 7,
        "avantages": 0,
        "degats": "3d6",
        "extra20": null,
        "allonge": 0
      }
    ],
    "attaquesSpeciales": [
      {
        "nom": "Double attaque",
        "texte": "La créature artificielle effectue deux attaques avec ses membres."
      }
    ],
    "actionsSpeciales": [],
    "magie": null,
    "finDuRound": [],
    "adversaireEpique": false,
    "deuxTetes": false,
    "source": {
      "livre": "LDB",
      "page": 227
    },
    "notes": "Gabarit : 3 ou supérieur"
  },
  {
    "nom": "Grande Créature Artificielle",
    "kind": "CREATURE",
    "camp": "ennemi",
    "difficulte": 50,
    "descripteur": "Créature artificielle",
    "effroi": null,
    "gabarit": "2",
    "perception": 5,
    "sens": [
      "vision des ténèbres"
    ],
    "defense": 13,
    "armure": null,
    "bouclier": 0,
    "sante": 70,
    "folie": null,
    "corruption": null,
    "attributs": {
      "force": 16,
      "agilite": 8,
      "intellect": 5,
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
        "endormi",
        "charme",
        "malade",
        "fatigue",
        "effraye",
        "empoisonne"
      ]
    },
    "traits": [],
    "attaques": [
      {
        "nom": "Appendice",
        "type": "melee",
        "portee": null,
        "bonus": 6,
        "avantages": 0,
        "degats": "2d6 + 1",
        "extra20": null,
        "allonge": 0
      }
    ],
    "attaquesSpeciales": [
      {
        "nom": "Double attaque",
        "texte": "La créature artificielle effectue deux attaques avec ses membres."
      }
    ],
    "actionsSpeciales": [],
    "magie": null,
    "finDuRound": [],
    "adversaireEpique": false,
    "deuxTetes": false,
    "source": {
      "livre": "LDB",
      "page": 227
    }
  },
  {
    "nom": "Créature Artificielle Moyenne",
    "kind": "CREATURE",
    "camp": "ennemi",
    "difficulte": 10,
    "descripteur": "Créature artificielle",
    "effroi": null,
    "gabarit": "1",
    "perception": 5,
    "sens": [
      "vision des ténèbres"
    ],
    "defense": 13,
    "armure": null,
    "bouclier": 0,
    "sante": 25,
    "folie": null,
    "corruption": null,
    "attributs": {
      "force": 13,
      "agilite": 9,
      "intellect": 5,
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
        "endormi",
        "charme",
        "malade",
        "fatigue",
        "effraye",
        "empoisonne"
      ]
    },
    "traits": [],
    "attaques": [
      {
        "nom": "Appendice",
        "type": "melee",
        "portee": null,
        "bonus": 3,
        "avantages": 0,
        "degats": "2d6",
        "extra20": null,
        "allonge": 0
      }
    ],
    "attaquesSpeciales": [
      {
        "nom": "Double attaque",
        "texte": "La créature artificielle effectue deux attaques avec ses membres."
      }
    ],
    "actionsSpeciales": [],
    "magie": null,
    "finDuRound": [],
    "adversaireEpique": false,
    "deuxTetes": false,
    "source": {
      "livre": "LDB",
      "page": 227
    }
  },
  {
    "nom": "Petite Créature Artificielle",
    "kind": "CREATURE",
    "camp": "ennemi",
    "difficulte": 5,
    "descripteur": "Créature artificielle",
    "effroi": null,
    "gabarit": "1/2",
    "perception": 5,
    "sens": [
      "vision des ténèbres"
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
      "intellect": 5,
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
        "endormi",
        "charme",
        "malade",
        "fatigue",
        "effraye",
        "empoisonne"
      ]
    },
    "traits": [],
    "attaques": [
      {
        "nom": "Appendice",
        "type": "melee",
        "portee": null,
        "bonus": 3,
        "avantages": 0,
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
      "livre": "LDB",
      "page": 227
    },
    "notes": "Gabarit : 1/2 ou inférieur"
  },
  {
    "nom": "Démon Énorme",
    "kind": "CREATURE",
    "camp": "ennemi",
    "difficulte": 500,
    "descripteur": "Démon",
    "effroi": "terrifiant",
    "gabarit": "3",
    "perception": 15,
    "sens": [
      "vision véritable"
    ],
    "defense": 20,
    "armure": null,
    "bouclier": 0,
    "sante": 200,
    "folie": null,
    "corruption": null,
    "attributs": {
      "force": 19,
      "agilite": 15,
      "intellect": 14,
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
        "texte": "Les sorts infligent moitié dégâts aux démons et ces derniers effectuent les tests pour y résister avec 1 avantage. Une créature attaquant un démon avec un sort effectue son jet d’attaque avec 1 désavantage."
      },
      {
        "nom": "Ombres démoniaques",
        "texte": "Les zones éclairées sur 4 m autour du démon sont plongées dans l’ombre."
      },
      {
        "nom": "Talent démoniaque",
        "texte": "Effectuez trois jets sur la table des Talents démoniaques ou augmentez la Santé du démon de 60."
      }
    ],
    "attaques": [
      {
        "nom": "Arme naturelle",
        "type": "melee",
        "portee": null,
        "bonus": 9,
        "avantages": 3,
        "degats": "6d6",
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
        "texte": "Le démon utilise une action ou une action dé- clenchée à son tour pour se téléporter vers un espace qu’il peut voir à portée moyenne. Jetez un d6. Sur un résultat de 1, le démon ne peut à nouveau utiliser Pas du Vide pendant 1 min."
      }
    ],
    "magie": null,
    "finDuRound": [],
    "adversaireEpique": false,
    "deuxTetes": false,
    "source": {
      "livre": "LDB",
      "page": 228
    },
    "notes": "Gabarit : 3 ou supérieur"
  },
  {
    "nom": "Grand Démon",
    "kind": "CREATURE",
    "camp": "ennemi",
    "difficulte": 250,
    "descripteur": "Démon",
    "effroi": "terrifiant",
    "gabarit": "2",
    "perception": 15,
    "sens": [
      "vision véritable"
    ],
    "defense": 19,
    "armure": null,
    "bouclier": 0,
    "sante": 140,
    "folie": null,
    "corruption": null,
    "attributs": {
      "force": 18,
      "agilite": 14,
      "intellect": 13,
      "volonte": 17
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
        "texte": "Les sorts infligent moitié dégâts aux démons et ces derniers effectuent les tests pour y résister avec 1 avantage. Une créature attaquant un démon avec un sort effectue son jet d’attaque avec 1 désavantage."
      },
      {
        "nom": "Ombres démoniaques",
        "texte": "Les zones éclairées sur 4 m autour du démon sont plongées dans l’ombre."
      },
      {
        "nom": "Talent démoniaque",
        "texte": "Effectuez deux jets sur la table des Talents démoniaques ou augmentez la Santé du démon de 40."
      }
    ],
    "attaques": [
      {
        "nom": "Arme naturelle",
        "type": "melee",
        "portee": null,
        "bonus": 8,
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
        "texte": "Le démon utilise une action ou une action déclenchée à son tour pour se téléporter vers un espace qu’il peut voir à portée moyenne. Jetez un d6. Sur un résultat de 1, le démon ne peut à nouveau utiliser Pas du Vide pendant 1 min."
      }
    ],
    "magie": null,
    "finDuRound": [],
    "adversaireEpique": false,
    "deuxTetes": false,
    "source": {
      "livre": "LDB",
      "page": 228
    }
  },
  {
    "nom": "Démon Moyen",
    "kind": "CREATURE",
    "camp": "ennemi",
    "difficulte": 100,
    "descripteur": "Démon",
    "effroi": "terrifiant",
    "gabarit": "1",
    "perception": 14,
    "sens": [
      "vision véritable"
    ],
    "defense": 18,
    "armure": null,
    "bouclier": 0,
    "sante": 60,
    "folie": null,
    "corruption": null,
    "attributs": {
      "force": 17,
      "agilite": 13,
      "intellect": 12,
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
        "texte": "Les sorts infligent moitié dégâts aux démons et ces derniers effectuent les tests pour y résister avec 1 avantage. Une créature attaquant un démon avec un sort effectue son jet d’attaque avec 1 désavantage."
      },
      {
        "nom": "Ombres démoniaques",
        "texte": "Les zones éclairées sur 2 m autour du démon sont plongées dans l’ombre."
      },
      {
        "nom": "Talent démoniaque",
        "texte": "Effectuez un jet sur la table des Talents démoniaques ou augmentez la Santé du démon de 20."
      }
    ],
    "attaques": [
      {
        "nom": "Arme naturelle",
        "type": "melee",
        "portee": null,
        "bonus": 7,
        "avantages": 2,
        "degats": "3d6",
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
        "texte": "Le démon utilise une action ou une action déclen- chée à son tour pour se téléporter vers un espace qu’il peut voir à portée moyenne. Jetez un d6. Sur un résultat de 1, le démon ne peut à nouveau utiliser Pas du Vide pendant 1 min."
      }
    ],
    "magie": null,
    "finDuRound": [],
    "adversaireEpique": false,
    "deuxTetes": false,
    "source": {
      "livre": "LDB",
      "page": 228
    }
  },
  {
    "nom": "Petit Démon",
    "kind": "CREATURE",
    "camp": "ennemi",
    "difficulte": 25,
    "descripteur": "Démon",
    "effroi": "terrifiant",
    "gabarit": "1/2",
    "perception": 13,
    "sens": [
      "vision véritable"
    ],
    "defense": 17,
    "armure": null,
    "bouclier": 0,
    "sante": 20,
    "folie": null,
    "corruption": null,
    "attributs": {
      "force": 16,
      "agilite": 13,
      "intellect": 11,
      "volonte": 15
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
        "texte": "Les sorts infligent moitié dégâts aux démons et ces derniers effectuent les tests pour y résister avec 1 avantage. Une créature attaquant un démon avec un sort effectue son jet d’attaque avec 1 désavantage."
      },
      {
        "nom": "Ombres démoniaques",
        "texte": "Les zones éclairées sur 1 m autour du démon sont plongées dans l’ombre."
      }
    ],
    "attaques": [
      {
        "nom": "Arme naturelle",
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
        "nom": "Attaque frénétique",
        "texte": "Le démon attaque deux cibles différentes avec ses armes naturelles et effectue chaque attaque avec 1 désavantage."
      }
    ],
    "actionsSpeciales": [
      {
        "nom": "Pas du Vide",
        "texte": "Le démon utilise une action ou une action déclenchée à son tour pour se téléporter vers un espace qu’il peut voir à portée moyenne. Jetez un d6. Sur un résultat de 1, le démon ne peut à nouveau utiliser Pas du Vide pendant 1 min."
      }
    ],
    "magie": null,
    "finDuRound": [],
    "adversaireEpique": false,
    "deuxTetes": false,
    "source": {
      "livre": "LDB",
      "page": 230
    }
  },
  {
    "nom": "Démon Très Petit",
    "kind": "CREATURE",
    "camp": "ennemi",
    "difficulte": 10,
    "descripteur": "Démon",
    "effroi": "terrifiant",
    "gabarit": "1/4",
    "perception": 12,
    "sens": [
      "vision véritable"
    ],
    "defense": 16,
    "armure": null,
    "bouclier": 0,
    "sante": 10,
    "folie": null,
    "corruption": null,
    "attributs": {
      "force": 15,
      "agilite": 13,
      "intellect": 10,
      "volonte": 15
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
        "texte": "Les sorts infligent moitié dégâts aux démons et ces derniers effectuent les tests pour y résister avec 1 avantage. Une créature attaquant un démon avec un sort effectue son jet d’attaque avec 1 désavantage."
      },
      {
        "nom": "Ombres démoniaques",
        "texte": "Les zones éclairées sur 1 m autour du démon sont plongées dans l’ombre."
      }
    ],
    "attaques": [
      {
        "nom": "Arme naturelle",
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
        "nom": "Attaque frénétique",
        "texte": "Le démon attaque deux cibles différentes avec ses armes naturelles et effectue chaque attaque avec 1 désavantage."
      }
    ],
    "actionsSpeciales": [
      {
        "nom": "Pas du Vide",
        "texte": "Le démon utilise une action ou une action déclenchée à son tour pour se téléporter vers un espace qu’il peut voir à portée moyenne. Jetez un d6. Sur un résultat de 1, le démon ne peut à nouveau utiliser Pas du Vide pendant 1 min."
      }
    ],
    "magie": null,
    "finDuRound": [],
    "adversaireEpique": false,
    "deuxTetes": false,
    "source": {
      "livre": "LDB",
      "page": 230
    },
    "notes": "Gabarit : 1/4 ou plus petit"
  },
  {
    "nom": "Dragon",
    "kind": "CREATURE",
    "camp": "ennemi",
    "difficulte": 500,
    "descripteur": "Monstre",
    "effroi": "effrayant",
    "gabarit": "2",
    "perception": 19,
    "sens": [
      "vision véritable"
    ],
    "defense": 23,
    "armure": null,
    "bouclier": 0,
    "sante": 160,
    "folie": 2,
    "corruption": 3,
    "attributs": {
      "force": 17,
      "agilite": 13,
      "intellect": 14,
      "volonte": 16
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
        "charme",
        "etourdi",
        "effraye",
        "endormi",
        "stupefait"
      ]
    },
    "traits": [
      {
        "nom": "Défense contre les sorts",
        "texte": "Les sorts infligent moitié dégâts aux dragons et ces derniers effectuent les tests pour y résister avec 1 avantage. Une créature attaquant un dragon avec un sort effectue son jet d’attaque avec 1 désavantage."
      }
    ],
    "attaques": [
      {
        "nom": "Griffes",
        "type": "melee",
        "portee": null,
        "bonus": 7,
        "avantages": 3,
        "degats": "2d6",
        "extra20": null,
        "allonge": 0
      },
      {
        "nom": "Morsure",
        "type": "melee",
        "portee": null,
        "bonus": 7,
        "avantages": 3,
        "degats": "3d6 plus 1d6 de feu",
        "extra20": null,
        "allonge": 0
      }
    ],
    "attaquesSpeciales": [
      {
        "nom": "Frénésie d’attaques",
        "texte": "Le dragon attaque deux fois avec ses griffes et une fois avec sa morsure."
      },
      {
        "nom": "Souffle de feu",
        "texte": "Le dragon crache des flammes dans un cône de 10 m de long à partir d’un point qu’il peut atteindre. Tout ce qui se trouve dans la zone subit 4d6 + 5 dégâts. Toute créature présente dans la zone doit faire un test d’Agilité avec 2 désavantages. En cas d’échec, la victime subit 4d6 + 5 dégâts supplémentaires et prend feu. Une fois qu’un dragon a utilisé Souffle de feu, il ne peut plus le faire pendant 1 round"
      }
    ],
    "actionsSpeciales": [],
    "magie": null,
    "finDuRound": [],
    "adversaireEpique": false,
    "deuxTetes": false,
    "source": {
      "livre": "LDB",
      "page": 231
    },
    "notes": "Gabarit : 2 ou 3"
  },
  {
    "nom": "Drake",
    "kind": "CREATURE",
    "camp": "ennemi",
    "difficulte": 100,
    "descripteur": "Monstre",
    "effroi": "effrayant",
    "gabarit": "1",
    "perception": 17,
    "sens": [
      "vision des ténèbres"
    ],
    "defense": 15,
    "armure": null,
    "bouclier": 0,
    "sante": 75,
    "folie": 0,
    "corruption": 0,
    "attributs": {
      "force": 16,
      "agilite": 13,
      "intellect": 12,
      "volonte": 14
    },
    "vitesse": 18,
    "deplacements": [
      "volant (piqué)"
    ],
    "immunites": {
      "degats": [
        "poison"
      ],
      "afflictions": [
        "effraye",
        "empoisonne"
      ]
    },
    "traits": [],
    "attaques": [
      {
        "nom": "Crochets",
        "type": "melee",
        "portee": null,
        "bonus": 6,
        "avantages": 1,
        "degats": "2d6 plus Poison",
        "extra20": null,
        "allonge": 0,
        "talents": [
          {
            "nom": "Poison",
            "texte": "La cible doit effectuer un test de Force avec 1 désavantage. En cas d’échec, elle subit 1d6 dégâts et elle est empoisonnée pendant 1 min. Si la créature est déjà empoisonnée, elle subit à la place 1d6 dégâts supplémentaires."
          }
        ]
      }
    ],
    "attaquesSpeciales": [
      {
        "nom": "Souffle empoisonné",
        "texte": "Le drake crache du venin sur une ligne de 1 m de large et de 10 m de long à partir d’un point à portée de son allonge. Toute créature présente dans la zone doit faire un test d’Agilité. Sur un échec, elle subit 1d6 dégâts et doit faire un test de Force avec 1 désavantage. En cas d’échec, la victime subit 1d6 dégâts supplémentaires et elle est empoisonnée pendant 1 min. Si la créature est déjà empoisonnée, elle subit à la place 1d6 dégâts supplémentaires. Une fois qu’un drake a utilisé Souffle empoisonné, il ne peut plus le faire pendant 1 round"
      }
    ],
    "actionsSpeciales": [],
    "magie": null,
    "finDuRound": [],
    "adversaireEpique": false,
    "deuxTetes": false,
    "source": {
      "livre": "LDB",
      "page": 231
    },
    "notes": "Gabarit : 1 ou 2"
  },
  {
    "nom": "Dryade",
    "kind": "CREATURE",
    "camp": "ennemi",
    "difficulte": 50,
    "descripteur": "Fée",
    "effroi": null,
    "gabarit": "1",
    "perception": 15,
    "sens": [
      "vision des ombres"
    ],
    "defense": 18,
    "armure": null,
    "bouclier": 0,
    "sante": 20,
    "folie": 2,
    "corruption": 1,
    "attributs": {
      "force": 10,
      "agilite": 14,
      "intellect": 12,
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
        "nom": "Défense contre les sorts",
        "texte": "Les sorts infligent moitié dégâts aux dryades et ces dernières effectuent les tests pour y résister avec 1 avantage. Une créature attaquant une dryade avec un sort effectue son jet d’attaque avec 1 désavantage."
      },
      {
        "nom": "Liée à un arbre",
        "texte": "Une dryade est liée à un arbre précis. Elle est affaiblie si elle se trouve au-delà d’une portée longue de son arbre."
      },
      {
        "nom": "Beauté envoûtante",
        "texte": "Quand elle voit une dryade pour la première fois, une créature doit réussir un jet de Volonté avec 1 désavantage. Si elle le rate, la créature est charmée jusqu’à ce que la dryade qui l’a envoûtée soit neutralisée ou utilise une action déclenchée à son tour pour retirer l’affliction. En cas de succès, la créature est immunisée contre la Beauté envoûtante de cette dryade jusqu’à ce qu’elle se repose."
      },
      {
        "nom": "Attirance",
        "texte": "Quand une dryade termine son déplacement à son tour, chaque créature qu’elle a charmée et qui se trouve à portée moyenne d’elle se déplace à la moitié de sa Vitesse vers la dryade."
      },
      {
        "nom": "D’arbre en arbre",
        "texte": "En se déplaçant, une dryade peut entrer dans l’espace occupé par un arbre et ressortir par un espace occupé par un autre arbre à portée moyenne."
      },
      {
        "nom": "Vulnérabilité au fer",
        "texte": "Une dryade est affaiblie tant qu’elle est en contact avec du fer."
      }
    ],
    "attaques": [
      {
        "nom": "Contact enracinant",
        "type": "melee",
        "portee": null,
        "bonus": 4,
        "avantages": 1,
        "degats": "2d6 + 1 et la cible est immobilisée pendant 1 round",
        "extra20": null,
        "allonge": 0
      }
    ],
    "attaquesSpeciales": [],
    "actionsSpeciales": [],
    "magie": {
      "puissance": 5,
      "sorts": [
        {
          "tradition": "enchantement",
          "nom": "présence",
          "utilisations": 6
        },
        {
          "tradition": "enchantement",
          "nom": "charme",
          "utilisations": 3
        },
        {
          "tradition": "enchantement",
          "nom": "asservissement de l’esprit",
          "utilisations": 2
        },
        {
          "tradition": "nature",
          "nom": "glands magiques",
          "utilisations": 6
        },
        {
          "tradition": "nature",
          "nom": "prolifération",
          "utilisations": 3
        },
        {
          "tradition": "nature",
          "nom": "vignes entravantes",
          "utilisations": 2
        },
        {
          "tradition": "nature",
          "nom": "ronces",
          "utilisations": 2
        },
        {
          "tradition": "nature",
          "nom": "forme de chêne gardien",
          "utilisations": 1
        }
      ]
    },
    "finDuRound": [],
    "adversaireEpique": false,
    "deuxTetes": false,
    "source": {
      "livre": "LDB",
      "page": 231
    }
  },
  {
    "nom": "Écorché",
    "kind": "CREATURE",
    "camp": "ennemi",
    "difficulte": 25,
    "descripteur": "Fée (diable)",
    "effroi": "terrifiant",
    "gabarit": "1",
    "perception": 11,
    "sens": [
      "vision des ombres"
    ],
    "defense": 15,
    "armure": null,
    "bouclier": 0,
    "sante": 25,
    "folie": null,
    "corruption": 4,
    "attributs": {
      "force": 10,
      "agilite": 15,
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
      ],
      "autres": [
        "cumul de Folie"
      ]
    },
    "traits": [
      {
        "nom": "Corps suintant",
        "texte": "Une créature qui tente de saisir un écorché effectue son jet d’attaque avec 2 désavantages. Un écorché effectue son jet d’attaque pour se libérer d’une saisie avec 2 avantages."
      },
      {
        "nom": "Vulnérabilité au fer",
        "texte": "Un écorché est affaibli tant qu’il est en contact avec du fer."
      }
    ],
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
            "texte": "La cible subit 1d6 dégâts supplémentaires et est affaiblie pendant 1 round. Si la créature est déjà affaiblie, elle subit à la place 1d6 dégâts supplémentaires."
          }
        ]
      }
    ],
    "attaquesSpeciales": [
      {
        "nom": "Attaque frénétique",
        "texte": "L’écorché attaque deux fois avec ses griffes mais il effectue chaque attaque avec 1 désavantage."
      }
    ],
    "actionsSpeciales": [],
    "magie": null,
    "finDuRound": [],
    "adversaireEpique": false,
    "deuxTetes": false,
    "source": {
      "livre": "LDB",
      "page": 232
    }
  },
  {
    "nom": "Elfe",
    "kind": "CREATURE",
    "camp": "ennemi",
    "difficulte": 10,
    "descripteur": "Fée",
    "effroi": null,
    "gabarit": "1",
    "perception": 14,
    "sens": [
      "vision des ombres"
    ],
    "defense": 15,
    "armure": "cuir-souple",
    "bouclier": 0,
    "sante": 40,
    "folie": 1,
    "corruption": 0,
    "attributs": {
      "force": 9,
      "agilite": 14,
      "intellect": 13,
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
        "texte": "Les sorts infligent moitié dégâts aux elfes et ces derniers effectuent les tests pour y résister avec 1 avantage. Une créature attaquant un elfe avec un sort effectue son jet d’attaque avec 1 désavantage."
      },
      {
        "nom": "Vulnérabilité au fer",
        "texte": "Un elfe est affaibli quand il est en contact avec du fer."
      }
    ],
    "attaques": [
      {
        "nom": "Cimeterre en os",
        "type": "melee",
        "portee": null,
        "bonus": 4,
        "avantages": 1,
        "degats": "1d6 + 1",
        "extra20": null,
        "allonge": 0
      },
      {
        "nom": "Long couteau en os",
        "type": "melee",
        "portee": null,
        "bonus": 4,
        "avantages": 1,
        "degats": "1d6",
        "extra20": null,
        "allonge": 0
      },
      {
        "nom": "Arc",
        "type": "distance",
        "portee": "longue",
        "bonus": 4,
        "avantages": 1,
        "degats": "1d6",
        "extra20": null,
        "allonge": 0
      }
    ],
    "attaquesSpeciales": [
      {
        "nom": "Tir rapide",
        "texte": "Quand un elfe effectue un jet d’attaque avec un arc, il peut utiliser une action déclenchée pour renouveler son attaque contre la même cible ou une cible différente."
      },
      {
        "nom": "Double frappe",
        "texte": "L’elfe attaque une fois avec son cimeterre en os et une fois avec son long couteau en os. Il effectue chaque jet d’attaque avec 1 désavantage."
      }
    ],
    "actionsSpeciales": [
      {
        "nom": "Innombrables portes",
        "texte": "L’elfe peut utiliser une action déclenchée à n’importe quel moment pour se téléporter vers un espace libre qu’il peut voir à portée moyenne. Une fois qu’il a utilisé Innombrables portes, un elfe ne peut plus le faire pendant 1 min."
      }
    ],
    "magie": null,
    "finDuRound": [],
    "adversaireEpique": false,
    "deuxTetes": false,
    "source": {
      "livre": "LDB",
      "page": 232
    }
  },
  {
    "nom": "Enchaîné",
    "kind": "CREATURE",
    "camp": "ennemi",
    "difficulte": 50,
    "descripteur": "Mort-vivant",
    "effroi": "terrifiant",
    "gabarit": "3",
    "perception": 10,
    "sens": [
      "vision des ténèbres"
    ],
    "defense": 10,
    "armure": null,
    "bouclier": 0,
    "sante": 50,
    "folie": null,
    "corruption": null,
    "attributs": {
      "force": 14,
      "agilite": 8,
      "intellect": 5,
      "volonte": 11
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
        "charme",
        "etourdi",
        "malade",
        "fatigue",
        "effraye",
        "empoisonne",
        "stupefait"
      ]
    },
    "traits": [
      {
        "nom": "Génération de cadavres animés",
        "texte": "Quand un enchaîné est blessé, il expulse immédiatement 1d3 cadavres animés. Les corps tombent à terre dans des espaces à 1 m de lui et agissent au cours du prochain tour disponible."
      }
    ],
    "attaques": [
      {
        "nom": "Chaîne",
        "type": "melee",
        "portee": null,
        "bonus": 4,
        "avantages": 1,
        "degats": "3d6",
        "extra20": "Traîner",
        "allonge": 2,
        "talents": [
          {
            "nom": "Traîner",
            "texte": "L’enchaîné déplace la cible de 1d6 m vers lui."
          }
        ]
      }
    ],
    "attaquesSpeciales": [
      {
        "nom": "Double attaque",
        "texte": "L’enchaîné effectue deux attaques avec ses chaînes."
      }
    ],
    "actionsSpeciales": [],
    "magie": null,
    "finDuRound": [
      {
        "nom": "Puanteur",
        "texte": "Chaque créature vivante à portée courte d’un enchaîné doit effectuer un test de Force avec 2 désavantages. En cas d’échec, la cible est affaiblie pendant 1 round."
      }
    ],
    "adversaireEpique": false,
    "deuxTetes": false,
    "source": {
      "livre": "LDB",
      "page": 233
    }
  },
  {
    "nom": "Esclave des Charniers",
    "kind": "CREATURE",
    "camp": "ennemi",
    "difficulte": 10,
    "descripteur": "Mort-vivant",
    "effroi": "effrayant",
    "gabarit": "1",
    "perception": 12,
    "sens": [
      "vision des ténèbres"
    ],
    "defense": 17,
    "armure": "mailles",
    "bouclier": 2,
    "sante": 40,
    "folie": null,
    "corruption": 1,
    "attributs": {
      "force": 12,
      "agilite": 10,
      "intellect": 8,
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
      ]
    },
    "traits": [
      {
        "nom": "Vulnérabilité au soleil",
        "texte": "Un esclave des charniers est affaibli tant qu’il se trouve dans une zone exposée à la lumière du soleil."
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
      }
    ],
    "attaquesSpeciales": [],
    "actionsSpeciales": [],
    "magie": null,
    "finDuRound": [],
    "adversaireEpique": false,
    "deuxTetes": false,
    "source": {
      "livre": "LDB",
      "page": 233
    }
  },
  {
    "nom": "Fantôme",
    "kind": "CREATURE",
    "camp": "ennemi",
    "difficulte": 25,
    "descripteur": "Esprit",
    "effroi": "terrifiant",
    "gabarit": "1",
    "perception": 11,
    "sens": [
      "vision des ténèbres"
    ],
    "defense": 16,
    "armure": null,
    "bouclier": 0,
    "sante": 30,
    "folie": null,
    "corruption": 1,
    "attributs": {
      "force": null,
      "agilite": 13,
      "intellect": 9,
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
      ]
    },
    "traits": [
      {
        "nom": "Intangible",
        "texte": "Les dégâts des armes sont réduits de moitié contre les fantômes. De plus, ils peuvent traverser des objets solides et d’autres créatures et ignorent les effets des terrains difficiles."
      },
      {
        "nom": "Invisibilité naturelle",
        "texte": "Un fantôme est invisible pour toutes les créatures autres que les esprits, les animaux et les enfants. Tant qu’il est invisible, un fantôme est dépourvu du trait terrifiant et ne peut utiliser ses options d’attaque."
      }
    ],
    "attaques": [
      {
        "nom": "Arme fantomatique",
        "type": "melee",
        "portee": null,
        "bonus": 3,
        "avantages": 2,
        "degats": "2d6 + 2",
        "extra20": null,
        "allonge": 0
      }
    ],
    "attaquesSpeciales": [],
    "actionsSpeciales": [
      {
        "nom": "Manifestation",
        "texte": "Le fantôme utilise une action ou une action déclenchée à son tour pour devenir visible. Il reste visible jusqu’à ce qu’il utilise une action ou une action déclenchée à n’importe quel moment pour redevenir invisible."
      }
    ],
    "magie": null,
    "finDuRound": [],
    "adversaireEpique": false,
    "deuxTetes": false,
    "source": {
      "livre": "LDB",
      "page": 233
    }
  },
  {
    "nom": "Fulgure d’émeraude",
    "kind": "CREATURE",
    "camp": "ennemi",
    "difficulte": 25,
    "descripteur": "Animal",
    "effroi": null,
    "gabarit": "2",
    "perception": 14,
    "sens": [],
    "defense": 17,
    "armure": null,
    "bouclier": 0,
    "sante": 40,
    "folie": 0,
    "corruption": 0,
    "attributs": {
      "force": 12,
      "agilite": 17,
      "intellect": 6,
      "volonte": 12
    },
    "vitesse": 18,
    "deplacements": [
      "volant (piqué)"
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
        "bonus": 7,
        "avantages": 0,
        "degats": "2d6",
        "extra20": null,
        "allonge": 0
      }
    ],
    "attaquesSpeciales": [
      {
        "nom": "Morsure fulgurante",
        "texte": "Le fulgure vole à la moitié de sa Vitesse et attaque avec ses mandibules."
      }
    ],
    "actionsSpeciales": [],
    "magie": null,
    "finDuRound": [],
    "adversaireEpique": false,
    "deuxTetes": false,
    "source": {
      "livre": "LDB",
      "page": 233
    }
  },
  {
    "nom": "Furie",
    "kind": "CREATURE",
    "camp": "ennemi",
    "difficulte": 250,
    "descripteur": "Fée (diable)",
    "effroi": "effrayant",
    "gabarit": "1",
    "perception": 13,
    "sens": [
      "vision véritable"
    ],
    "defense": 18,
    "armure": null,
    "bouclier": 0,
    "sante": 75,
    "folie": null,
    "corruption": 4,
    "attributs": {
      "force": 16,
      "agilite": 14,
      "intellect": 10,
      "volonte": 15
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
        "endormi",
        "malade",
        "effraye",
        "empoisonne"
      ]
    },
    "traits": [
      {
        "nom": "Défense contre les sorts",
        "texte": "Les sorts infligent moitié dégâts aux furies et ces dernières effectuent les tests pour y résister avec 1 avantage. Une créature attaquant une furie avec un sort effectue son jet d’attaque avec 1 désavantage."
      },
      {
        "nom": "Vulnérabilité au fer",
        "texte": "Une furie est affaiblie tant qu’elle est en contact avec du fer."
      }
    ],
    "attaques": [
      {
        "nom": "Lame ardente",
        "type": "melee",
        "portee": null,
        "bonus": 6,
        "avantages": 2,
        "degats": "2d6 + 2 plus 2d6 de feu",
        "extra20": null,
        "allonge": 0
      },
      {
        "nom": "Arc incandescent",
        "type": "distance",
        "portee": "longue",
        "bonus": 4,
        "avantages": 2,
        "degats": "2d6 + 1 plus 2d6 de feu",
        "extra20": null,
        "allonge": 0
      }
    ],
    "attaquesSpeciales": [
      {
        "nom": "Double frappe",
        "texte": "La furie attaque deux fois avec son épée ardente ou son arc incandescent. Elle effectue chaque jet d’attaque avec 1 désavantage."
      }
    ],
    "actionsSpeciales": [
      {
        "nom": "Serment d’exécution",
        "texte": "La furie peut utiliser une action ou une action déclenchée quand elle subit des dégâts pour jurer de détruire une cible qu’elle peut voir. Jusqu’à ce qu’elle ou la cible soit neutralisée, la furie effectue ses jets d’attaque contre elle avec 1 avantage. Une fois que la furie utilise Serment d’exécution, elle ne peut plus le faire tant que sa cible n’est pas morte."
      }
    ],
    "magie": null,
    "finDuRound": [
      {
        "nom": "Épouvante",
        "texte": "Chaque créature qui n’est pas une fée et qui se trouve jusqu’à 1 m de la furie doit effectuer un test de Volonté. En cas d’échec, la cible est effrayée pendant 1 round. Si elle est déjà effrayée, à la place elle est étourdie pendant 1 round."
      }
    ],
    "adversaireEpique": false,
    "deuxTetes": false,
    "source": {
      "livre": "LDB",
      "page": 234
    }
  },
  {
    "nom": "Géant",
    "kind": "CREATURE",
    "camp": "ennemi",
    "difficulte": 100,
    "descripteur": "Géant",
    "effroi": null,
    "gabarit": "3",
    "perception": 10,
    "sens": [],
    "defense": 15,
    "armure": null,
    "bouclier": 0,
    "sante": 100,
    "folie": 1,
    "corruption": 2,
    "attributs": {
      "force": 17,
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
        "nom": "Stupidité",
        "texte": "Un géant effectue tous ses jets d’attaque et tous ses tests d’Intellect avec 1 désavantage. Les créatures effectuent leurs jets d’attaque contre l’Intellect du géant avec 1 avantage."
      },
      {
        "nom": "Piétinement",
        "texte": "Quand un géant se déplace dans un espace occupé par une créature au sol, cette dernière doit effectuer un test d’Agilité. Si elle échoue, elle subit 3d6 dégâts et tombe à terre. Si elle est déjà à terre, elle subit 1d6 dégâts supplémentaires. Une créature doit effectuer ce jet une fois par round par géant, quel que soit le nombre de fois que le géant traverse son espace."
      },
      {
        "nom": "Chute de géant",
        "texte": "Le géant inflige des dégâts égaux à 2d6 x son Gabarit à tout ce qui se trouve dans la zone dans laquelle il tombe. Une créature peut effectuer un test d’Agilité avec un nombre de désavantages égal au Gabarit du géant (minimum 1). Si elle réussit, elle subit la moitié des dégâts et se déplace sur l’espace dégagé le plus proche hors de la zone concernée. En cas d’échec, la créature est piégée sous le corps du géant. Une créature prise au piège est à terre, aveuglée, immobilisée, et bénéficie d’un abri total. Elle peut utiliser une action pour effectuer un test d’Agilité avec un nombre de désavantages égal au Gabarit du géant + 1. Si elle réussit, la créature se déplace sur l’espace dégagé le plus proche et se débarrasse de toutes les afflictions imposées par Chute de géant."
      }
    ],
    "attaques": [
      {
        "nom": "Poing",
        "type": "melee",
        "portee": null,
        "bonus": 7,
        "avantages": 3,
        "degats": "5d6",
        "extra20": null,
        "allonge": 0
      },
      {
        "nom": "Rocher",
        "type": "distance",
        "portee": "longue",
        "bonus": 7,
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
      "livre": "LDB",
      "page": 234
    },
    "notes": "Gabarit : 3 ou supérieur"
  },
  {
    "nom": "Génie de la Terre",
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
      "force": 20,
      "agilite": 9,
      "intellect": 7,
      "volonte": 12
    },
    "vitesse": 8,
    "deplacements": [
      "Déplacement terrestre"
    ],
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
      ]
    },
    "traits": [
      {
        "nom": "Résistance",
        "texte": "Les armes infligent moitié dégâts aux génies de la terre."
      },
      {
        "nom": "Vulnérabilité à l’air",
        "texte": "Un génie de la terre ne peut pas voler ou sauter. Il effectue ses tests pour résister aux sorts de l’Air avec 1 désavantage et ces sorts lui infligent doubles dégâts."
      },
      {
        "nom": "Déplacement terrestre",
        "texte": "Un génie de la terre ignore les effets des terrains difficiles constitués de terre, de sable et de pierre. De plus, il peut aussi pénétrer et se déplacer à travers des espaces occupés par de la terre, du sable ou de la pierre et rester dans ces zones indéfiniment."
      },
      {
        "nom": "Puissance de la terre",
        "texte": "Quand un génie de la terre devrait subir des dégâts à cause d’un sort de la Terre, à la place ces dégâts sont un bonus à sa Santé. Ce bonus dure 1 min. Tant que la Santé du génie est au moins de 60, il a un Gabarit de 3. Tant que sa Santé est au moins de 120, il a un Gabarit de 4."
      }
    ],
    "attaques": [
      {
        "nom": "Poing",
        "type": "melee",
        "portee": null,
        "bonus": 10,
        "avantages": 0,
        "degats": "6d6 ou 36 contre un objet",
        "extra20": null,
        "allonge": 0,
        "texte": "le génie effectue son jet d’attaque avec 1 avantage si la cible est en contact avec de la terre, du sable ou de la pierre."
      }
    ],
    "attaquesSpeciales": [],
    "actionsSpeciales": [],
    "magie": null,
    "finDuRound": [
      {
        "nom": "Turbulence terrestre",
        "texte": "Chaque créature qui n’est pas un génie et qui se trouve en contact avec le sol à portée courte d’un génie de la terre doit réussir un test d’Agilité avec 1 désavantage ou tomber à terre. Une créature déjà à terre subit à la place 2d6 dégâts. Les objets au sol dans cette zone d’effet subissent automatiquement 2d6 dégâts."
      }
    ],
    "adversaireEpique": false,
    "deuxTetes": false,
    "source": {
      "livre": "LDB",
      "page": 234
    },
    "notes": "Gabarit : 2 ou supérieur"
  },
  {
    "nom": "Génie des Flammes",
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
      "force": 14,
      "agilite": 14,
      "intellect": 7,
      "volonte": 12
    },
    "vitesse": 12,
    "deplacements": [
      "Saut du feu"
    ],
    "immunites": {
      "degats": [
        "maladies",
        "feu",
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
      ]
    },
    "traits": [
      {
        "nom": "Forme ardente",
        "texte": "Les armes infligent moitié dégâts aux génies des flammes. De plus, il flamboie légèrement et illumine une zone de 10 m autour de lui."
      },
      {
        "nom": "Vulnérabilité à l’eau",
        "texte": "Un génie de flammes ne peut ni pénétrer sur un espace de glace ou d’eau ni le traverser. Il effectue ses tests pour résister aux sorts de l’Eau avec 1 désavantage et ces sorts lui infligent doubles dégâts."
      },
      {
        "nom": "Saut du feu",
        "texte": "Tant qu’il se déplace, quand un génie des flammes entre dans un espace avec un feu qui a au moins son Gabarit, il peut instantanément ressortir par un autre espace à portée moyenne où brûle un feu qui a au moins son Gabarit."
      },
      {
        "nom": "Puissance du feu",
        "texte": "Quand un génie des flammes devrait subir des dégâts à cause d’un sort de Feu, à la place ces dégâts sont un bonus à sa Santé. Ce bonus dure 1 min. Tant que la Santé du génie est au moins de 60, il a un Gabarit de 3. Tant que sa Santé est au moins de 120, il a un Gabarit de 4."
      }
    ],
    "attaques": [
      {
        "nom": "Contact ardent",
        "type": "melee",
        "portee": null,
        "bonus": 4,
        "avantages": 0,
        "degats": "4d6 plus Embrasement",
        "extra20": null,
        "allonge": 0,
        "texte": "le génie effectue son jet d’attaque avec 2 avantages si la cible est en feu ou si elle se trouve dans une zone envahie par le feu.",
        "talents": [
          {
            "nom": "Embrasement",
            "texte": "La créature doit faire un test d’Agilité avec 1 désavantage. En cas d’échec elle prend feu."
          }
        ]
      }
    ],
    "attaquesSpeciales": [],
    "actionsSpeciales": [],
    "magie": null,
    "finDuRound": [
      {
        "nom": "Aura de chaleur",
        "texte": "Chaque créature qui n’est pas un génie à portée courte d’un génie du feu doit réussir un test de Force avec 1 désavantage ou subir 1d6 dégâts de feu. Si le total du test est égal à 0 ou moins, la créature est également fatiguée pendant 1 min."
      }
    ],
    "adversaireEpique": false,
    "deuxTetes": false,
    "source": {
      "livre": "LDB",
      "page": 235
    },
    "notes": "Gabarit : 2 ou supérieur"
  },
  {
    "nom": "Génie des Eaux",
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
      "agilite": 12,
      "intellect": 7,
      "volonte": 12
    },
    "vitesse": 16,
    "deplacements": [
      "nageur"
    ],
    "immunites": {
      "degats": [
        "l’acide",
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
        "tout effet qui modifierait la forme du génie"
      ]
    },
    "traits": [
      {
        "nom": "Forme liquide",
        "texte": "Les armes infligent moitié dégâts aux génies des eaux. Quand il subit des dégâts à cause du froid, pendant 1 round il gagne un bonus de 1d6 à sa Défense et il est ralenti."
      },
      {
        "nom": "Vulnérabilité au feu",
        "texte": "Un génie des eaux effectue ses tests pour résister aux sorts de Feu avec 1 désavantage et ces sorts lui infligent doubles dégâts."
      },
      {
        "nom": "Amorphe",
        "texte": "Un génie des eaux peut librement se déplacer à travers des ouvertures suffisamment larges pour permettre à de l’eau de s’écouler et il peut traverser des espaces occupés par d’autres créatures."
      },
      {
        "nom": "Puissance de l’eau",
        "texte": "Quand un génie des eaux devrait subir des dégâts à cause d’un sort de l’Eau, à la place ces dégâts sont un bonus à sa Santé. Ce bonus dure 1 min. Tant que la Santé du génie est au moins de 60, il a un Gabarit de 3. Tant que sa Santé est au moins de 120, il a un Gabarit de 4."
      }
    ],
    "attaques": [
      {
        "nom": "Poing",
        "type": "melee",
        "portee": null,
        "bonus": 7,
        "avantages": 0,
        "degats": "5d6 plus Fracasser",
        "extra20": null,
        "allonge": 0,
        "texte": "le génie effectue son jet d’attaque avec 2 avantages si la cible est en contact avec un liquide ou dedans.",
        "talents": [
          {
            "nom": "Fracasser",
            "texte": "La cible doit effectuer un test de Force. Si elle le rate, la cible tombe à terre."
          }
        ]
      }
    ],
    "attaquesSpeciales": [],
    "actionsSpeciales": [],
    "magie": null,
    "finDuRound": [
      {
        "nom": "Force de la marée",
        "texte": "Chaque créature qui n’est pas un génie et à portée moyenne d’un génie des eaux doit effectuer un test de Force. Une créature en contact avec un liquide, ou plongée dedans, effectue ce test avec 2 désavantages. En cas d’échec, la créature est repoussée de 1d6 m par rapport au génie si elle se trouve à 10 m ou moins de lui. Elle est attirée de 2d6 m vers le génie si elle est à plus de 10 m de lui. Si la créature heurte un obstacle avant d’avoir été déplacée sur la totalité de la distance, elle subit 1 dégât par mètre qu’elle n’a pas parcouru."
      }
    ],
    "adversaireEpique": false,
    "deuxTetes": false,
    "source": {
      "livre": "LDB",
      "page": 235
    },
    "notes": "Gabarit : 2 ou supérieur"
  },
  {
    "nom": "Génie des Vents",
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
    "defense": 18,
    "armure": null,
    "bouclier": 0,
    "sante": 40,
    "folie": null,
    "corruption": null,
    "attributs": {
      "force": 14,
      "agilite": 16,
      "intellect": 7,
      "volonte": 10
    },
    "vitesse": 20,
    "deplacements": [
      "volant (piqué)"
    ],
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
        "tout effet qui modifierait la forme du génie"
      ]
    },
    "traits": [
      {
        "nom": "Résistance",
        "texte": "Les armes infligent moitié dégâts aux génies des vents."
      },
      {
        "nom": "Vulnérabilité à la terre",
        "texte": "Un génie des vents effectue ses tests pour résister aux sorts de la Terre avec 1 désavantage et ces sorts lui infligent doubles dégâts."
      },
      {
        "nom": "Amorphe",
        "texte": "Un génie des vents peut librement se déplacer à travers des ouvertures suffisamment larges pour permettre le passage de l’air et il peut traverser des espaces occupés par d’autres créatures."
      },
      {
        "nom": "Puissance de l’air",
        "texte": "Quand un génie des vents devrait subir des dégâts à cause d’un sort de l’Air, à la place ces dégâts sont un bonus à sa Santé. Ce bonus dure 1 min. Tant que la Santé du génie est au moins de 60, il a un Gabarit de 3. Tant que sa Santé est au moins de 120, il a un Gabarit de 4."
      },
      {
        "nom": "Vents assourdissants",
        "texte": "Les créatures sont assourdies tant qu’elles sont à portée courte d’un génie des vents."
      }
    ],
    "attaques": [
      {
        "nom": "Poing",
        "type": "melee",
        "portee": null,
        "bonus": 6,
        "avantages": 0,
        "degats": "3d6 + 2 plus Disperser",
        "extra20": null,
        "allonge": 0,
        "texte": "le génie effectue son jet d’attaque avec 2 avantages si la cible vole.",
        "talents": [
          {
            "nom": "Disperser",
            "texte": "Si la cible n’est pas un génie et qu’elle est plus petite que lui, elle doit effectuer un test de Force. Elle effectue ce test avec 1 désavantage si elle vole. En cas d’échec, la cible subit 1d6 dégâts supplémentaires et elle est éloignée du génie d’un nombre de mètres égal aux dégâts supplémentaires infligés."
          }
        ]
      }
    ],
    "attaquesSpeciales": [],
    "actionsSpeciales": [],
    "magie": null,
    "finDuRound": [
      {
        "nom": "Vent hurlant",
        "texte": "Chaque créature qui n’est pas un génie et qui se trouve à portée moyenne du génie des vents doit effectuer un test de Force en effectuant ce test avec 1 désavantage si elle est plus petite que l’être élémentaire. En cas d’échec, elle est éloignée de 2d6 mètres du génie et tombe à terre. Si la créature heurte un obstacle avant d’avoir été déplacée sur la totalité de la distance, elle subit 1 dégât par mètre qu’elle n’a pas parcouru."
      }
    ],
    "adversaireEpique": false,
    "deuxTetes": false,
    "source": {
      "livre": "LDB",
      "page": 236
    },
    "notes": "Gabarit : 2 ou supérieur"
  },
  {
    "nom": "Gobelin",
    "kind": "CREATURE",
    "camp": "ennemi",
    "difficulte": 1,
    "descripteur": "Fée",
    "effroi": null,
    "gabarit": "1/2",
    "perception": 12,
    "sens": [
      "vision des ombres"
    ],
    "defense": 14,
    "armure": "cuir-souple",
    "bouclier": 0,
    "sante": 8,
    "folie": 1,
    "corruption": 1,
    "attributs": {
      "force": 8,
      "agilite": 13,
      "intellect": 11,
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
        "nom": "Vulnérabilité au fer",
        "texte": "Un gobelin est affaibli tant qu’il est en contact avec du fer."
      },
      {
        "nom": "Discret",
        "texte": "Un gobelin qui tente de se cacher ou de se déplacer silencieusement effectue son test d’Agilité avec 1 avantage."
      }
    ],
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
        "nom": "Arc",
        "type": "distance",
        "portee": "longue",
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
        "nom": "Bondir à l’abri",
        "texte": "Quand une créature qu’un gobelin peut voir obtient un échec à un jet d’attaque contre sa Défense ou son Agilité, il peut utiliser une action déclenchée pour battre en retraite."
      }
    ],
    "magie": null,
    "finDuRound": [],
    "adversaireEpique": false,
    "deuxTetes": false,
    "source": {
      "livre": "LDB",
      "page": 236
    }
  },
  {
    "nom": "Golem",
    "kind": "CREATURE",
    "camp": "ennemi",
    "difficulte": 500,
    "descripteur": "Créature artificielle",
    "effroi": null,
    "gabarit": "2",
    "perception": 7,
    "sens": [
      "vision des ténèbres"
    ],
    "defense": 21,
    "armure": null,
    "bouclier": 0,
    "sante": 200,
    "folie": null,
    "corruption": null,
    "attributs": {
      "force": 18,
      "agilite": 9,
      "intellect": 7,
      "volonte": 10
    },
    "vitesse": 8,
    "deplacements": [
      "Avance irrésistible"
    ],
    "immunites": {
      "degats": [
        "froid",
        "maladies",
        "poison"
      ],
      "afflictions": [],
      "autres": [
        "toutes les afflictions. Un golem ignore tous les désavantages pour les jets qu’il effectue."
      ]
    },
    "traits": [
      {
        "nom": "Résistance aux dégâts",
        "texte": "Les armes et le feu infligent moitié dégâts aux golems."
      },
      {
        "nom": "Défense contre les sorts",
        "texte": "Les sorts infligent moitié dégâts aux golems et ces derniers effectuent les tests pour y résister avec 1 avantage. Une créature attaquant un golem avec un sort effectue son jet d’attaque avec 1 désavantage."
      }
    ],
    "attaques": [
      {
        "nom": "Poing",
        "type": "melee",
        "portee": null,
        "bonus": 8,
        "avantages": 3,
        "degats": "4d6",
        "extra20": null,
        "allonge": 0
      }
    ],
    "attaquesSpeciales": [
      {
        "nom": "Double attaque",
        "texte": "Le golem effectue deux attaques avec ses poings."
      }
    ],
    "actionsSpeciales": [],
    "magie": null,
    "finDuRound": [
      {
        "nom": "Avance irrésistible",
        "texte": "Le golem se déplace à sa Vitesse."
      }
    ],
    "adversaireEpique": false,
    "deuxTetes": false,
    "source": {
      "livre": "LDB",
      "page": 236
    },
    "notes": "Gabarit : 2 ou 3"
  },
  {
    "nom": "Gorgone",
    "kind": "CREATURE",
    "camp": "ennemi",
    "difficulte": 500,
    "descripteur": "Monstre",
    "effroi": null,
    "gabarit": "1",
    "perception": 17,
    "sens": [
      "vision des ténèbres"
    ],
    "defense": 18,
    "armure": null,
    "bouclier": 0,
    "sante": 120,
    "folie": null,
    "corruption": 5,
    "attributs": {
      "force": 12,
      "agilite": 16,
      "intellect": 12,
      "volonte": 17
    },
    "vitesse": 8,
    "deplacements": [],
    "immunites": {
      "degats": [],
      "afflictions": [
        "charme",
        "contraint",
        "etourdi",
        "effraye",
        "stupefait"
      ]
    },
    "traits": [
      {
        "nom": "Apparence pétrifiante",
        "texte": "Quand elle voit une gorgone pour la première fois, une créature doit réussir un jet de Volonté avec 2 désavantages. En cas d’échec, la créature obtient 1 en Folie, ne peut détourner le regard de la gorgone et elle est ralentie pendant un nombre de rounds égal à son total de Folie. Qu’elle ait réussi ou raté ce jet, cette créature ne peut plus être affectée par l’Apparence pétrifiante de cette gorgone tant qu’elle ne s’est pas reposée."
      }
    ],
    "attaques": [
      {
        "nom": "Cimeterre",
        "type": "melee",
        "portee": null,
        "bonus": 6,
        "avantages": 3,
        "degats": "2d6 + 1",
        "extra20": null,
        "allonge": 0
      },
      {
        "nom": "Arc long",
        "type": "distance",
        "portee": "longue",
        "bonus": 6,
        "avantages": 3,
        "degats": "2d6 + 1",
        "extra20": null,
        "allonge": 0
      }
    ],
    "attaquesSpeciales": [
      {
        "nom": "Double frappe",
        "texte": "La gorgone attaque deux fois avec son cimeterre ou son arc long. Elle effectue chaque jet d’attaque avec 1 désavantage."
      },
      {
        "nom": "Chevelure de serpents",
        "texte": "La gorgone utilise une action ou une action déclenchée à son tour pour attaquer avec les serpents grouillant sur sa tête. Une créature cible à portée d’allonge de la gorgone doit effectuer un test d’Agilité avec 1 désavantage ou avec 3 désavantages si elle détourne le regard. Si elle échoue, la cible subit 2d6 dégâts, est empoisonnée pendant 1 min et ne peut pas détourner le regard pendant 1 round. Si la cible est déjà empoisonnée de cette manière, elle subit à la place 2d6 dégâts supplémentaires."
      }
    ],
    "actionsSpeciales": [],
    "magie": null,
    "finDuRound": [
      {
        "nom": "Récupération épique",
        "texte": "La gorgone se débarrasse d’une de ses afflictions."
      },
      {
        "nom": "Regard pétrifiant",
        "texte": "Chaque créature à portée moyenne de la gorgone et qui peut la voir doit soit utiliser une action déclenchée pour éviter son regard, soit effectuer un test de Force avec 1 désavantage. Pendant 1 round, une créature qui détourne le regard de la gorgone effectue ses jets d’attaque avec 2 désavantages et les autres créatures effectuent leur jet d’attaque contre elle avec 2 avantages. Une créature qui rate le jet de Force subit 4d6 + 20 dégâts et elle est ralentie pendant 1 min. Si la créature est déjà ralentie, elle est immobilisée à la place. Une créature neutralisée par ces dégâts meurt immédiatement et elle est pétrifiée."
      },
      {
        "nom": "Adversaire épique",
        "texte": "Lancez 1d3 + 1 pour déterminer le nombre d’actions de la gorgone au prochain round. La gorgone peut utiliser ces actions au cours de n’importe quel tour et peut le faire avant que ses ennemis aient agi. À chaque fois que la gorgone utilise une action, elle peut se déplacer de sa vitesse avant ou après cette action."
      }
    ],
    "adversaireEpique": true,
    "deuxTetes": false,
    "source": {
      "livre": "LDB",
      "page": 237
    }
  },
  {
    "nom": "Goudron Vivant",
    "kind": "CREATURE",
    "camp": "ennemi",
    "difficulte": 100,
    "descripteur": "Limon",
    "effroi": "effrayant",
    "gabarit": "3",
    "perception": 15,
    "sens": [
      "aveugle"
    ],
    "defense": 14,
    "armure": null,
    "bouclier": 0,
    "sante": 80,
    "folie": null,
    "corruption": null,
    "attributs": {
      "force": 14,
      "agilite": 8,
      "intellect": 5,
      "volonte": 15
    },
    "vitesse": 6,
    "deplacements": [
      "grimpeur",
      "nageur"
    ],
    "immunites": {
      "degats": [
        "froid"
      ],
      "afflictions": [
        "aveugle",
        "charme",
        "etourdi",
        "malade",
        "effraye",
        "saisi",
        "empoisonne",
        "a-terre",
        "stupefait"
      ],
      "autres": [
        "tout effet qui modifierait la forme du goudron vivant"
      ]
    },
    "traits": [
      {
        "nom": "Corps corrosif",
        "texte": "Les armes infligent demi-dégâts aux goudrons vivants. Quand un goudron vivant subit des dégâts à cause d’une arme en métal ou en bois qui n’est pas magique, l’arme est en partie dissoute ou, si c’est déjà le cas, elle est détruite. Une créature qui attaque avec une arme partiellement dissoute effectue ses jets d’attaque avec 1 désavantage."
      },
      {
        "nom": "Division",
        "texte": "Quand un goudron vivant subit des dégâts à cause d’un éclair électrique ou d’une arme et qu’il n’est pas neutralisé, il se divise. Le second goudron s’éloigne de son espace d’origine vers un espace dégagé à 1 m de lui. Le Gabarit de chaque goudron est réduit de 1 et chacun d’eux a désormais une Santé égale à la moitié de celle du goudron d’origine. Chaque goudron a un nombre de dégâts égal à la moitié de ceux qui ont été infligés au goudron d’origine avant qu’il ne se sépare. Un goudron vivant ne peut pas se diviser si son Gabarit est inférieur à 1."
      },
      {
        "nom": "Amorphe",
        "texte": "Un goudron vivant peut librement se déplacer à travers des ouvertures suffisamment larges pour permettre à de l’eau de s’écouler et il peut traverser des espaces occupés par d’autres créatures."
      }
    ],
    "attaques": [
      {
        "nom": "Pseudopode",
        "type": "melee",
        "portee": null,
        "bonus": 4,
        "avantages": 2,
        "degats": "5d6 plus Dissolution d’armure",
        "extra20": null,
        "allonge": 0,
        "talents": [
          {
            "nom": "Dissolution d’armure",
            "texte": "Si la cible est une créature constituée de métal ou qui porte une armure moyenne ou lourde, elle subit un malus de -1 à sa Défense. Si ce malus réduit la Défense accordée par l’armure à 10, l’armure est détruite. Si ce malus réduit la Défense d’une créature métallique à 10, cette créature est neutralisée."
          }
        ]
      }
    ],
    "attaquesSpeciales": [],
    "actionsSpeciales": [],
    "magie": null,
    "finDuRound": [
      {
        "nom": "Dissolution du métal et du bois",
        "texte": "Le goudron vivant dissout 5 cm de bois ou 2,5 cm de métal en contact avec lui."
      }
    ],
    "adversaireEpique": false,
    "deuxTetes": false,
    "source": {
      "livre": "LDB",
      "page": 238
    }
  },
  {
    "nom": "Goule",
    "kind": "CREATURE",
    "camp": "ennemi",
    "difficulte": 25,
    "descripteur": "Monstre",
    "effroi": "effrayant",
    "gabarit": "1",
    "perception": 12,
    "sens": [
      "vision des ombres"
    ],
    "defense": 15,
    "armure": null,
    "bouclier": 0,
    "sante": 40,
    "folie": 5,
    "corruption": 4,
    "attributs": {
      "force": 11,
      "agilite": 13,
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
        "malade",
        "empoisonne"
      ]
    },
    "traits": [
      {
        "nom": "Peur des divinités",
        "texte": "Une goule effectue ses jets d’attaque avec 1 désavantage contre une créature portant ou brandissant un symbole sacré."
      }
    ],
    "attaques": [
      {
        "nom": "Griffes et morsure",
        "type": "melee",
        "portee": null,
        "bonus": 3,
        "avantages": 1,
        "degats": "2d6+3",
        "extra20": "Absorption de sang",
        "allonge": 0,
        "talents": [
          {
            "nom": "Absorption de sang",
            "texte": "Si la cible est une créature vivante de chair et de sang, elle subit 1d6 dégâts supplémentaires et est fatiguée pendant 1 min. Tant qu’elle est ainsi fatiguée, la cible est aussi ralentie. Si elle était déjà fatiguée, elle subit 1d6 dégâts supplémentaires à la place."
          }
        ]
      }
    ],
    "attaquesSpeciales": [],
    "actionsSpeciales": [
      {
        "nom": "Festin impie",
        "texte": "La goule dévore une créature morte à portée de son allonge ce qui nécessite qu’elle se concentre pendant 1 min. Puis, une fois ce temps écoulé, la goule consume entièrement la dépouille et prend son apparence pendant 24 h. Tant qu’elle est sous cette forme, la goule perd son trait effrayant."
      }
    ],
    "magie": null,
    "finDuRound": [],
    "adversaireEpique": false,
    "deuxTetes": false,
    "source": {
      "livre": "LDB",
      "page": 238
    }
  },
  {
    "nom": "Grand Félin",
    "kind": "CREATURE",
    "camp": "ennemi",
    "difficulte": 50,
    "descripteur": "Animal",
    "effroi": null,
    "gabarit": "1",
    "perception": 15,
    "sens": [
      "vision des ombres"
    ],
    "defense": 15,
    "armure": null,
    "bouclier": 0,
    "sante": 50,
    "folie": 0,
    "corruption": 0,
    "attributs": {
      "force": 14,
      "agilite": 13,
      "intellect": 7,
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
        "nom": "Griffes et crocs",
        "type": "melee",
        "portee": null,
        "bonus": 4,
        "avantages": 1,
        "degats": "3d6",
        "extra20": null,
        "allonge": 0
      }
    ],
    "attaquesSpeciales": [
      {
        "nom": "Bond",
        "texte": "Le grand félin peut se déplacer à sa Vitesse et attaquer deux fois avec ses griffes et ses crocs infligeant 1d6 dégâts supplémentaires pour chaque succès. Une fois qu’il a effectué cette attaque, il ne peut plus le faire pendant 1 round."
      }
    ],
    "actionsSpeciales": [
      {
        "nom": "Attaque rapide",
        "texte": "Quand une créature à portée de l’allonge du grand félin se déplace, ce dernier peut utiliser une action déclenchée pour attaquer cette créature avec ses griffes et ses crocs."
      }
    ],
    "magie": null,
    "finDuRound": [],
    "adversaireEpique": false,
    "deuxTetes": false,
    "source": {
      "livre": "LDB",
      "page": 238
    },
    "notes": "Gabarit : 1 ou 2"
  },
  {
    "nom": "Gremlin",
    "kind": "CREATURE",
    "camp": "ennemi",
    "difficulte": 5,
    "descripteur": "Fée",
    "effroi": null,
    "gabarit": "1/4",
    "perception": 13,
    "sens": [
      "vision des ombres"
    ],
    "defense": 15,
    "armure": null,
    "bouclier": 0,
    "sante": 5,
    "folie": 3,
    "corruption": 1,
    "attributs": {
      "force": 8,
      "agilite": 15,
      "intellect": 11,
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
        "nom": "Défense contre les sorts",
        "texte": "Les sorts infligent moitié dégâts aux gremlins et ces derniers effectuent les tests pour y résister avec 1 avantage. Une créature attaquant un gremlin avec un sort effectue son jet d’attaque avec 1 désavantage."
      },
      {
        "nom": "Vulnérabilité au fer",
        "texte": "Un gremlin est affaibli tant qu’il est en contact avec du fer."
      },
      {
        "nom": "Présence agaçante",
        "texte": "Chaque créature qui n’est pas une fée et qui se trouve à portée courte d’un gremlin effectue ses jets d’attaque et ses tests avec 1 désavantage."
      }
    ],
    "attaques": [
      {
        "nom": "Morsure",
        "type": "melee",
        "portee": null,
        "bonus": 5,
        "avantages": 1,
        "degats": "1 plus Malédiction",
        "extra20": null,
        "allonge": 0,
        "talents": [
          {
            "nom": "Malédiction",
            "texte": "Si la cible n’est pas une fée, elle doit effectuer un test de Volonté avec 3 désavantages. En cas d’échec, la cible est maudite pendant 1 min. Tant qu’elle est maudite, à chaque fois que la cible effectue un jet d’attaque ou un test, elle lance le dé deux fois et utilise le plus faible résultat."
          }
        ]
      }
    ],
    "attaquesSpeciales": [],
    "actionsSpeciales": [
      {
        "nom": "Poisse",
        "texte": "Le gremlin utilise une action ou une action déclenchée à son tour pour cibler un objet à portée courte de lui qui n’est ni porté, ni transporté. La cible subit 1d6 dégâts."
      },
      {
        "nom": "Casse",
        "texte": "Quand une créature à portée courte d’un gremlin effectue un jet d’attaque en utilisant une arme qui n’est pas enchantée, le gremlin peut utiliser une action déclenchée pour effectuer un test d’Intellect. En cas de succès, l’arme utilisée subit autant de dégâts que sa Santé et se casse."
      }
    ],
    "magie": null,
    "finDuRound": [],
    "adversaireEpique": false,
    "deuxTetes": false,
    "source": {
      "livre": "LDB",
      "page": 239
    }
  },
  {
    "nom": "Griffon",
    "kind": "CREATURE",
    "camp": "ennemi",
    "difficulte": 50,
    "descripteur": "Animal",
    "effroi": null,
    "gabarit": "2",
    "perception": 17,
    "sens": [],
    "defense": 17,
    "armure": null,
    "bouclier": 0,
    "sante": 50,
    "folie": 0,
    "corruption": 0,
    "attributs": {
      "force": 15,
      "agilite": 14,
      "intellect": 6,
      "volonte": 12
    },
    "vitesse": 12,
    "deplacements": [
      "volant (piqué)"
    ],
    "immunites": {
      "degats": [],
      "afflictions": []
    },
    "traits": [],
    "attaques": [
      {
        "nom": "Griffes et bec",
        "type": "melee",
        "portee": null,
        "bonus": 5,
        "avantages": 2,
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
      "livre": "LDB",
      "page": 239
    }
  },
  {
    "nom": "Grouilleur Ciliaire",
    "kind": "CREATURE",
    "camp": "ennemi",
    "difficulte": 1,
    "descripteur": "Monstre",
    "effroi": "effrayant",
    "gabarit": "1/4",
    "perception": 20,
    "sens": [
      "vision véritable"
    ],
    "defense": 13,
    "armure": null,
    "bouclier": 0,
    "sante": 5,
    "folie": null,
    "corruption": null,
    "attributs": {
      "force": 8,
      "agilite": 13,
      "intellect": 8,
      "volonte": 11
    },
    "vitesse": 12,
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
        "nom": "Vrille",
        "type": "melee",
        "portee": null,
        "bonus": 3,
        "avantages": 0,
        "degats": "1",
        "extra20": null,
        "allonge": 0
      }
    ],
    "attaquesSpeciales": [
      {
        "nom": "Regard de distorsion",
        "texte": "Le grouilleur effectue un jet d’attaque de Volonté contre l’Agilité d’une cible qu’il peut voir à portée moyenne. En cas de succès, la cible subit 1d6 dégâts et se déplace de 1 m dans une direction au choix du grouilleur."
      }
    ],
    "actionsSpeciales": [
      {
        "nom": "Extraction oculaire",
        "texte": "Le grouilleur ciliaire utilise une action ou une action déclenchée à son tour pour ôter un œil d’une cible vulnérable à portée de son allonge. À la fin du round, l’œil devient un nouveau grouilleur ciliaire."
      },
      {
        "nom": "Bondir à l’abri",
        "texte": "Quand une créature qu’un grouilleur ciliaire peut voir obtient un échec à un jet d’attaque contre sa Défense ou son Agilité, il peut utiliser une action déclenchée pour battre en retraite."
      }
    ],
    "magie": null,
    "finDuRound": [],
    "adversaireEpique": false,
    "deuxTetes": false,
    "source": {
      "livre": "LDB",
      "page": 239
    }
  },
  {
    "nom": "Gueule Béante",
    "kind": "CREATURE",
    "camp": "ennemi",
    "difficulte": 50,
    "descripteur": "Monstre",
    "effroi": "terrifiant",
    "gabarit": "2",
    "perception": 14,
    "sens": [
      "aveugle"
    ],
    "defense": 14,
    "armure": null,
    "bouclier": 0,
    "sante": 80,
    "folie": null,
    "corruption": 3,
    "attributs": {
      "force": 13,
      "agilite": 10,
      "intellect": 7,
      "volonte": 13
    },
    "vitesse": 8,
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
        "nom": "Poing",
        "type": "melee",
        "portee": null,
        "bonus": 3,
        "avantages": 1,
        "degats": "2d6",
        "extra20": "la cible est saisie",
        "allonge": 0
      },
      {
        "nom": "Gueule",
        "type": "melee",
        "portee": null,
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
        "nom": "Infestation de gueules",
        "texte": "La gueule béante utilise une action, ou une action déclenchée à son tour, pour créer 1d6 - 2 (minimum 0) gueules dégoulinantes de bave sur des surfaces solides à portée courte. Ces gueules restent 1 min ou jusqu’à ce que la gueule béante soit neutralisée. Une fois cet effet terminé, toutes les gueules disparaissent. Quand une gueule apparaît, puis une nouvelle fois à la fin de chaque round suivant, elle tente de mordre une cible à 1 m d’elle. Cette cible doit faire un test d’Agilité avec 1 désavantage. En cas d’échec, elle subit 1d6 dégâts."
      }
    ],
    "magie": null,
    "finDuRound": [],
    "adversaireEpique": false,
    "deuxTetes": false,
    "source": {
      "livre": "LDB",
      "page": 240
    }
  },
  {
    "nom": "Halfelin",
    "kind": "CREATURE",
    "camp": "ennemi",
    "difficulte": 1,
    "descripteur": "Halfelin",
    "effroi": null,
    "gabarit": "1/2",
    "perception": 10,
    "sens": [],
    "defense": 17,
    "armure": "cuir-bouilli",
    "bouclier": 1,
    "sante": 10,
    "folie": 0,
    "corruption": 0,
    "attributs": {
      "force": 10,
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
        "nom": "Lance",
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
    "actionsSpeciales": [
      {
        "nom": "Bonne-Fortune",
        "texte": "Quand une créature à portée courte d’un halfelin obtient un 1 avec n’importe quel dé, l’halfelin peut utiliser une action déclenchée pour que cette créature ignore ce résultat et relance le dé."
      },
      {
        "nom": "Courage peu commun",
        "texte": "Quand un halfelin devient effrayé, il peut utiliser une action déclenchée pour effectuer un test de Volonté. En cas de succès, il se débarrasse de son affliction effrayé."
      }
    ],
    "magie": null,
    "finDuRound": [],
    "adversaireEpique": false,
    "deuxTetes": false,
    "source": {
      "livre": "LDB",
      "page": 240
    }
  },
  {
    "nom": "Harpie",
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
    "sante": 30,
    "folie": 3,
    "corruption": 3,
    "attributs": {
      "force": 10,
      "agilite": 15,
      "intellect": 9,
      "volonte": 13
    },
    "vitesse": 10,
    "deplacements": [
      "volant (piqué)"
    ],
    "immunites": {
      "degats": [],
      "afflictions": []
    },
    "traits": [
      {
        "nom": "Vulnérabilité au fer",
        "texte": "Une harpie est affaiblie tant qu’elle est en contact avec du fer."
      }
    ],
    "attaques": [
      {
        "nom": "Serres et crocs",
        "type": "melee",
        "portee": null,
        "bonus": 5,
        "avantages": 2,
        "degats": "3d6 plus Compulsion douloureuse",
        "extra20": null,
        "allonge": 0,
        "talents": [
          {
            "nom": "Compulsion douloureuse",
            "texte": "Si la cible est vivante, elle doit effectuer un test de Volonté. Si elle échoue, elle est contrainte tant que la harpie se concentre. En cas de succès, la créature est immunisée contre la Compulsion douloureuse de cette harpie jusqu’à ce qu’elle se repose."
          }
        ]
      }
    ],
    "attaquesSpeciales": [],
    "actionsSpeciales": [
      {
        "nom": "Chant de séduction",
        "texte": "La harpie utilise une action ou une action déclenchée à son tour pour chanter. Elle continue à chanter pendant 1 round et ne peut effectuer que des actions déclenchées pendant ce temps. Toute créature à portée longue d’une harpie qui chante, ou qui pénètre dans cette zone, doit effectuer un test de Volonté avec 1 désavantage pour chaque harpie à portée qui chante en plus de la première. En cas d’échec, la créature obtient 1 en Folie et est charmée pendant un nombre de rounds égal à son total de Folie. Tant qu’elle est charmée de cette manière, la créature doit, à chaque round, effectuer le premier tour qu’elle peut et utiliser une action pour se précipiter vers la harpie chantante la plus proche en empruntant le chemin le plus court. Une fois que la créature est à portée courte d’une harpie qui chante, elle cesse de se déplacer et est stupéfaite jusqu’à ce qu’elle ne soit plus charmée. Sur un succès ou après s’être débarrassée de l’affliction charmé, la créature est immunisée contre le Chant de séduction de toutes les harpies jusqu’à ce qu’elle se repose."
      }
    ],
    "magie": null,
    "finDuRound": [],
    "adversaireEpique": false,
    "deuxTetes": false,
    "source": {
      "livre": "LDB",
      "page": 241
    }
  },
  {
    "nom": "Hobgobelin",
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
    "defense": 15,
    "armure": "brigandine",
    "bouclier": 2,
    "sante": 23,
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
        "texte": "Un hobgobelin est affaibli tant qu’il est en contact avec du fer."
      }
    ],
    "attaques": [
      {
        "nom": "Fendoir",
        "type": "melee",
        "portee": null,
        "bonus": 3,
        "avantages": 1,
        "degats": "1d6 + 2",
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
        "texte": "Si l’hobgobelin n’est pas en état de frénésie, lan- cez 1d6. Sur un résultat de 6, il devient frénétique pendant 1 min. Jusqu’à la fin de cet état, l’hobgobelin inflige 1d6 dégâts supplémentaires avec ses attaques, il est immunisé contre l’affliction effrayé et les autres créatures effectuent leurs attaques contre lui avec 1 avantage."
      }
    ],
    "adversaireEpique": false,
    "deuxTetes": false,
    "source": {
      "livre": "LDB",
      "page": 241
    }
  },
  {
    "nom": "Fomore",
    "kind": "CREATURE",
    "camp": "ennemi",
    "difficulte": 1,
    "descripteur": "Homme-bête",
    "effroi": null,
    "gabarit": "1",
    "perception": 10,
    "sens": [
      "vision des ombres"
    ],
    "defense": 14,
    "armure": "cuir-souple",
    "bouclier": 1,
    "sante": 10,
    "folie": 3,
    "corruption": 2,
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
        "nom": "Lâche",
        "texte": "Un fomore est effrayé s’il est à portée d’allonge d’au moins deux créatures hostiles."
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
        "allonge": 0,
        "talents": [
          {
            "nom": "Combat en meute",
            "texte": "Quand un fomore attaque une cible si- tuée à portée d’allonge d’une autre créature alliée avec Combat en meute, il effectue son attaque avec 1 avantage. Sinon il effectue son jet d’attaque avec 1 désavantage."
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
      "livre": "LDB",
      "page": 241
    }
  },
  {
    "nom": "Varg",
    "kind": "CREATURE",
    "camp": "ennemi",
    "difficulte": 10,
    "descripteur": "Homme-bête",
    "effroi": null,
    "gabarit": "1",
    "perception": 11,
    "sens": [
      "vision des ombres"
    ],
    "defense": 16,
    "armure": "cuir-bouilli",
    "bouclier": 2,
    "sante": 25,
    "folie": 3,
    "corruption": 3,
    "attributs": {
      "force": 13,
      "agilite": 12,
      "intellect": 9,
      "volonte": 10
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
        "degats": "1d6 + 2",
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
      "livre": "LDB",
      "page": 242
    }
  },
  {
    "nom": "Minotaure",
    "kind": "CREATURE",
    "camp": "ennemi",
    "difficulte": 100,
    "descripteur": "Homme-bête",
    "effroi": null,
    "gabarit": "2",
    "perception": 15,
    "sens": [
      "vision des ombres"
    ],
    "defense": 16,
    "armure": null,
    "bouclier": 0,
    "sante": 80,
    "folie": 3,
    "corruption": 4,
    "attributs": {
      "force": 16,
      "agilite": 10,
      "intellect": 8,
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
        "nom": "Précision extraordinaire",
        "texte": "Quand un minotaure effectue un jet d’attaque ou un test avec au moins 1 désavantage, il réduit de 1 ce nombre de désavantages."
      }
    ],
    "attaques": [
      {
        "nom": "Grande hache",
        "type": "melee",
        "portee": null,
        "bonus": 6,
        "avantages": 2,
        "degats": "3d6 + 2",
        "extra20": null,
        "allonge": 0
      },
      {
        "nom": "Cornes",
        "type": "melee",
        "portee": null,
        "bonus": 6,
        "avantages": 2,
        "degats": "1d6",
        "extra20": null,
        "allonge": 0
      }
    ],
    "attaquesSpeciales": [
      {
        "nom": "Charge du taureau",
        "texte": "Le minotaure se déplace à deux fois sa vitesse. Il attaque une fois avec ses cornes n’importe quand au cours de ce déplacement. Si l’attaque réussit, la cible subit 2d6 dégâts supplémentaires et tombe à terre."
      },
      {
        "nom": "Balayage avec les cornes",
        "texte": "Quand une créature se déplace à portée de l’allonge du minotaure, ce dernier peut utiliser une action déclenchée pour l’attaquer avec ses cornes."
      }
    ],
    "actionsSpeciales": [],
    "magie": null,
    "finDuRound": [],
    "adversaireEpique": false,
    "deuxTetes": false,
    "source": {
      "livre": "LDB",
      "page": 242
    }
  },
  {
    "nom": "Homme-lézard",
    "kind": "CREATURE",
    "camp": "ennemi",
    "difficulte": 25,
    "descripteur": "Homme-lézard",
    "effroi": null,
    "gabarit": "1",
    "perception": 12,
    "sens": [
      "vision des ombres"
    ],
    "defense": 15,
    "armure": null,
    "bouclier": 2,
    "sante": 25,
    "folie": 3,
    "corruption": 1,
    "attributs": {
      "force": 14,
      "agilite": 11,
      "intellect": 8,
      "volonte": 9
    },
    "vitesse": 10,
    "deplacements": [
      "nageur"
    ],
    "immunites": {
      "degats": [],
      "afflictions": [
        "effraye"
      ]
    },
    "traits": [
      {
        "nom": "Accès de fureur",
        "texte": "Quand un homme-lézard subit des dégâts, il peut effectuer son prochain jet d’attaque avant la fin du prochain round avec 1 avantage."
      }
    ],
    "attaques": [
      {
        "nom": "Lance",
        "type": "melee",
        "portee": null,
        "bonus": 4,
        "avantages": 1,
        "degats": "2d6",
        "extra20": null,
        "allonge": 0
      }
    ],
    "attaquesSpeciales": [
      {
        "nom": "Morsure féroce",
        "texte": "L’homme-lézard peut utiliser une action déclenchée à son tour pour mordre une créature à portée d’allonge ; il effectue un jet d’attaque de Force contre la Défense de la cible. S’il réussit, la cible subit 1d6 dégâts."
      }
    ],
    "actionsSpeciales": [],
    "magie": null,
    "finDuRound": [],
    "adversaireEpique": false,
    "deuxTetes": false,
    "source": {
      "livre": "LDB",
      "page": 243
    }
  },
  {
    "nom": "Lanterne des Landes",
    "kind": "CREATURE",
    "camp": "ennemi",
    "difficulte": 250,
    "descripteur": "Fée",
    "effroi": "terrifiant",
    "gabarit": "1/4",
    "perception": 15,
    "sens": [
      "vision véritable"
    ],
    "defense": 20,
    "armure": null,
    "bouclier": 0,
    "sante": 60,
    "folie": null,
    "corruption": 2,
    "attributs": {
      "force": 8,
      "agilite": 20,
      "intellect": 8,
      "volonte": 10
    },
    "vitesse": 16,
    "deplacements": [
      "volant (piqué ; ne peut tomber)"
    ],
    "immunites": {
      "degats": [
        "maladies"
      ],
      "afflictions": [
        "charme",
        "malade",
        "a-terre"
      ]
    },
    "traits": [
      {
        "nom": "Vulnérabilité au fer",
        "texte": "Une lanterne des landes est affaiblie tant qu’elle est en contact avec du fer."
      },
      {
        "nom": "Horreur inconcevable",
        "texte": "Une créature qui cumule de la Folie en voyant une lanterne des landes est également contrainte tant qu’elle est effrayée de cette manière."
      },
      {
        "nom": "Explosion de flammes",
        "texte": "Une fois par round, quand une lanterne des landes subit des dégâts, des flammes se propagent dans une sphère de 2 m de rayon centrée sur un point à 1 m d’elle. Chaque créature dans la zone d’effet autre que la lanterne des landes doit réussir un test d’Agilité ou subir 3d6 dégâts."
      }
    ],
    "attaques": [],
    "attaquesSpeciales": [
      {
        "nom": "Feu des fées",
        "texte": "La lanterne des landes effectue un jet d’attaque d’Agilité contre l’Agilité d’une cible dans un rayon de 2 m autour d’elle. Si elle réussit, la cible subit 3d6 dégâts. Si le total du jet d’attaque est de 20 ou plus, la cible prend feu."
      }
    ],
    "actionsSpeciales": [
      {
        "nom": "Éluder",
        "texte": "Quand une créature obtient un échec lors d’un jet d’attaque contre la Défense ou l’Agilité d’une lanterne des landes, cette dernière peut utiliser une action déclenchée pour battre en retraite. Puis elle lance 1d6. Sur un résultat pair, la lanterne regagne la capacité d’utiliser une action déclenchée au cours de ce round."
      }
    ],
    "magie": null,
    "finDuRound": [],
    "adversaireEpique": false,
    "deuxTetes": false,
    "source": {
      "livre": "LDB",
      "page": 243
    }
  },
  {
    "nom": "Larve du Vide",
    "kind": "CREATURE",
    "camp": "ennemi",
    "difficulte": 1,
    "descripteur": "Démon",
    "effroi": "effrayant",
    "gabarit": "1/4",
    "perception": 5,
    "sens": [
      "aveugle"
    ],
    "defense": 8,
    "armure": null,
    "bouclier": 0,
    "sante": 10,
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
    "traits": [],
    "attaques": [
      {
        "nom": "Dents suintantes",
        "type": "melee",
        "portee": null,
        "bonus": 1,
        "avantages": 2,
        "degats": "1d6 plus 1d6 d’acide",
        "extra20": null,
        "allonge": 0
      }
    ],
    "attaquesSpeciales": [
      {
        "nom": "Projection d’acide",
        "texte": "La Larve du Vide crache un limon corrosif sur une créature ou un objet à portée courte. La larve effectue un jet d’attaque d’Agilité contre l’Agilité de la cible. En cas de succès, la cible subit 1d6 + 2 dégâts."
      }
    ],
    "actionsSpeciales": [],
    "magie": null,
    "finDuRound": [],
    "adversaireEpique": false,
    "deuxTetes": false,
    "source": {
      "livre": "LDB",
      "page": 244
    }
  },
  {
    "nom": "Liéchi",
    "kind": "CREATURE",
    "camp": "ennemi",
    "difficulte": 250,
    "descripteur": "Plante",
    "effroi": null,
    "gabarit": "3",
    "perception": 15,
    "sens": [
      "vision des ombres"
    ],
    "defense": 20,
    "armure": null,
    "bouclier": 0,
    "sante": 110,
    "folie": 0,
    "corruption": 0,
    "attributs": {
      "force": 17,
      "agilite": 10,
      "intellect": 11,
      "volonte": 15
    },
    "vitesse": 10,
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
        "un liéchi vivant ne peut être déplacé contre sa volonté ou renversé",
        "mis à terre tant qu’il est en contact avec le sol."
      ]
    },
    "traits": [
      {
        "nom": "Vulnérabilité au feu",
        "texte": "Le feu inflige double dégâts au liéchi."
      },
      {
        "nom": "Forme d’arbre",
        "texte": "Un liéchi qui ne bouge pas ne peut être distingué d’un arbre normal."
      }
    ],
    "attaques": [
      {
        "nom": "Branche",
        "type": "melee",
        "portee": null,
        "bonus": 7,
        "avantages": 3,
        "degats": "4d6, ou 24 à un objet",
        "extra20": null,
        "allonge": 0
      },
      {
        "nom": "Rocher",
        "type": "distance",
        "portee": "longue",
        "bonus": 7,
        "avantages": 2,
        "degats": "4d6",
        "extra20": null,
        "allonge": 0
      }
    ],
    "attaquesSpeciales": [
      {
        "nom": "Double attaque",
        "texte": "Le liéchi effectue deux attaques avec ses branches."
      }
    ],
    "actionsSpeciales": [
      {
        "nom": "Éveil de la forêt",
        "texte": "Le liéchi choisit un arbre à portée moyenne de lui. La cible devient un monstre contraint de sa taille pendant 1 h ou jusqu’à ce que le liéchi, ou l’arbre animé, soit neutralisé. Le liéchi peut utiliser cette action trois fois. Il regagne les utilisations dépensées après un repos."
      }
    ],
    "magie": null,
    "finDuRound": [],
    "adversaireEpique": false,
    "deuxTetes": false,
    "source": {
      "livre": "LDB",
      "page": 244
    }
  },
  {
    "nom": "Lierre Étrangleur",
    "kind": "CREATURE",
    "camp": "ennemi",
    "difficulte": 50,
    "descripteur": "Plante",
    "effroi": null,
    "gabarit": "5",
    "perception": 15,
    "sens": [
      "aveugle"
    ],
    "defense": 15,
    "armure": null,
    "bouclier": 0,
    "sante": 40,
    "folie": null,
    "corruption": null,
    "attributs": {
      "force": 14,
      "agilite": 6,
      "intellect": 5,
      "volonte": 10
    },
    "vitesse": 1,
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
      ]
    },
    "traits": [
      {
        "nom": "Vulnérabilité au feu",
        "texte": "Le feu inflige doubles dégâts aux lierres étrangleurs."
      },
      {
        "nom": "Odeur enivrante",
        "texte": "Le lierre étrangleur diffuse dans l’air une puissante odeur jusqu’à portée longue. Une créature vivante qui entre dans cette zone ou qui y commence son tour doit effectuer un test de Force. En cas d’échec, la cible est étourdie pendant 1 round. Tant qu’elle est étourdie de cette manière, la créature est également affaiblie et ne peut prendre que des tours rapides pour se précipiter vers le lierre étrangleur le plus proche par le chemin le plus court. En cas de succès, la créature est immunisée contre l’Odeur enivrante de ce lierre jusqu’à ce qu’elle se repose."
      }
    ],
    "attaques": [
      {
        "nom": "Vignes",
        "type": "melee",
        "portee": null,
        "bonus": 4,
        "avantages": 2,
        "degats": "1d6 + 2",
        "extra20": "la cible est saisie",
        "allonge": 0
      }
    ],
    "attaquesSpeciales": [
      {
        "nom": "Déferlement de vignes",
        "texte": "Le lierre étrangleur attaque quatre fois avec ses vignes."
      }
    ],
    "actionsSpeciales": [],
    "magie": null,
    "finDuRound": [],
    "adversaireEpique": false,
    "deuxTetes": false,
    "source": {
      "livre": "LDB",
      "page": 244
    }
  },
  {
    "nom": "Limon",
    "kind": "CREATURE",
    "camp": "ennemi",
    "difficulte": 50,
    "descripteur": "Limon",
    "effroi": null,
    "gabarit": "2",
    "perception": 14,
    "sens": [
      "aveugle"
    ],
    "defense": 8,
    "armure": null,
    "bouclier": 0,
    "sante": 60,
    "folie": null,
    "corruption": null,
    "attributs": {
      "force": 14,
      "agilite": 8,
      "intellect": 5,
      "volonte": 15
    },
    "vitesse": 4,
    "deplacements": [
      "grimpeur"
    ],
    "immunites": {
      "degats": [
        "l’acide"
      ],
      "afflictions": [
        "aveugle",
        "charme",
        "etourdi",
        "effraye",
        "immobilise",
        "a-terre",
        "stupefait"
      ],
      "autres": [
        "tout effet qui modifierait la forme du limon"
      ]
    },
    "traits": [
      {
        "nom": "Division",
        "texte": "Quand un limon subit des dégâts à cause d’une arme et qu’il n’est pas neutralisé, il se divise. Le second limon s’éloigne de son espace d’origine vers un espace dégagé à 1 m de lui. Le Gabarit de chaque limon est réduit de 1 et chacun d’eux a désormais une Santé égale à la moitié de celle du limon d’origine. Chaque limon a un nombre de dégâts égal à la moitié de ceux qui ont été infligés au limon d’origine avant qu’il ne se sépare. Un limon ne peut pas se diviser si son Gabarit est inférieur à 1."
      },
      {
        "nom": "Amorphe",
        "texte": "Un limon peut librement se déplacer à travers des ouvertures suffisamment larges pour permettre à de l’eau de s’écouler et il peut traverser des espaces occupés par d’autres créatures."
      }
    ],
    "attaques": [
      {
        "nom": "Pseudopode",
        "type": "melee",
        "portee": null,
        "bonus": 4,
        "avantages": 1,
        "degats": "3d6 ; n’endommage pas le métal et la pierre",
        "extra20": null,
        "allonge": 0
      }
    ],
    "attaquesSpeciales": [],
    "actionsSpeciales": [
      {
        "nom": "Attaque rapide",
        "texte": "Quand une créature dans un rayon de 1 m d’un limon se déplace, il peut utiliser une action déclenchée pour l’attaquer avec son pseudopode."
      },
      {
        "nom": "Éluder",
        "texte": "Quand une créature obtient un échec lors d’un jet d’attaque contre la Défense ou l’Agilité du limon, ce dernier peut utiliser une action déclenchée pour battre en retraite."
      }
    ],
    "magie": null,
    "finDuRound": [],
    "adversaireEpique": false,
    "deuxTetes": false,
    "source": {
      "livre": "LDB",
      "page": 244
    },
    "notes": "Gabarit : 2 à 4"
  },
  {
    "nom": "Loup Sanguinaire",
    "kind": "CREATURE",
    "camp": "ennemi",
    "difficulte": 50,
    "descripteur": "Fée",
    "effroi": null,
    "gabarit": "2",
    "perception": 13,
    "sens": [
      "vision des ténèbres"
    ],
    "defense": 16,
    "armure": null,
    "bouclier": 0,
    "sante": 45,
    "folie": 1,
    "corruption": 1,
    "attributs": {
      "force": 15,
      "agilite": 13,
      "intellect": 8,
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
        "malade",
        "effraye"
      ]
    },
    "traits": [
      {
        "nom": "Vulnérabilité au fer",
        "texte": "Un loup sanguinaire est affaibli tant qu’il est en contact avec du fer."
      }
    ],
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
        "texte": "Le loup sanguinaire se déplace de la moitié de sa Vitesse puis attaque avec ses crocs. S’il rate son jet d’attaque, il peut utiliser une action déclenchée pour battre en retraite."
      }
    ],
    "actionsSpeciales": [],
    "magie": null,
    "finDuRound": [],
    "adversaireEpique": false,
    "deuxTetes": false,
    "source": {
      "livre": "LDB",
      "page": 245
    }
  },
  {
    "nom": "Machine Macabre",
    "kind": "CREATURE",
    "camp": "ennemi",
    "difficulte": 250,
    "descripteur": "Mort-vivant",
    "effroi": "terrifiant",
    "gabarit": "3",
    "perception": 15,
    "sens": [
      "aveugle"
    ],
    "defense": 15,
    "armure": null,
    "bouclier": 0,
    "sante": 100,
    "folie": null,
    "corruption": null,
    "attributs": {
      "force": 15,
      "agilite": 15,
      "intellect": 6,
      "volonte": 14
    },
    "vitesse": 12,
    "deplacements": [
      "grimpeur (Corps malléable)"
    ],
    "immunites": {
      "degats": [
        "froid",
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
        "immobilise",
        "empoisonne",
        "stupefait"
      ]
    },
    "traits": [
      {
        "nom": "Projection d’ossements",
        "texte": "Quand une machine macabre subit au moins 10 dégâts en une seule attaque avec une arme, des fragments d’os sont projetés de son corps. Chaque créature jusqu’à portée courte de la machine macabre doit effectuer un test d’Agilité et subit 1d6 dégâts en cas d’échec."
      },
      {
        "nom": "Corps malléable",
        "texte": "La machine macabre peut se déplacer librement à travers des ouvertures suffisamment larges pour permettre le passage d’une créature de Gabarit 1/4 ou plus grande. Ce déplacement ne déclenche pas d’attaques gratuites."
      }
    ],
    "attaques": [
      {
        "nom": "Ossements dentelés",
        "type": "melee",
        "portee": null,
        "bonus": 5,
        "avantages": 2,
        "degats": "4d6",
        "extra20": null,
        "allonge": 0
      }
    ],
    "attaquesSpeciales": [
      {
        "nom": "Triple attaque",
        "texte": "La machine macabre attaque trois fois avec ses ossements dentelés."
      }
    ],
    "actionsSpeciales": [
      {
        "nom": "Assimilation des os",
        "texte": "La machine macabre utilise une action ou une action déclenchée à son tour pour arracher les os d’une cible neutralisée ou morte à portée de son allonge ; une créature vivante meurt instantanément. La Santé de la machine macabre est augmentée de manière permanente de 2d6."
      }
    ],
    "magie": null,
    "finDuRound": [],
    "adversaireEpique": false,
    "deuxTetes": false,
    "source": {
      "livre": "LDB",
      "page": 245
    }
  },
  {
    "nom": "Mânes",
    "kind": "CREATURE",
    "camp": "ennemi",
    "difficulte": 5,
    "descripteur": "Esprit",
    "effroi": "effrayant",
    "gabarit": "3",
    "perception": 10,
    "sens": [
      "vision des ténèbres"
    ],
    "defense": 13,
    "armure": null,
    "bouclier": 0,
    "sante": 20,
    "folie": null,
    "corruption": 0,
    "attributs": {
      "force": 10,
      "agilite": 13,
      "intellect": 8,
      "volonte": 9
    },
    "vitesse": 6,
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
      ]
    },
    "traits": [
      {
        "nom": "Éternel",
        "texte": "Quand une mânes est neutralisée, elle se dissout en un nuage de fumée. Elle se reforme dans le Royaume des morts 24 h plus tard sans aucun dégât."
      }
    ],
    "attaques": [
      {
        "nom": "Griffes et morsure",
        "type": "melee",
        "portee": null,
        "bonus": 3,
        "avantages": 1,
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
      "livre": "LDB",
      "page": 246
    }
  },
  {
    "nom": "Manticore",
    "kind": "CREATURE",
    "camp": "ennemi",
    "difficulte": 250,
    "descripteur": "Monstre",
    "effroi": "terrifiant",
    "gabarit": "2",
    "perception": 15,
    "sens": [
      "vision des ténèbres"
    ],
    "defense": 16,
    "armure": null,
    "bouclier": 0,
    "sante": 100,
    "folie": null,
    "corruption": 6,
    "attributs": {
      "force": 16,
      "agilite": 11,
      "intellect": 7,
      "volonte": 14
    },
    "vitesse": 12,
    "deplacements": [
      "volant"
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
        "bonus": 6,
        "avantages": 2,
        "degats": "2d6",
        "extra20": null,
        "allonge": 0
      },
      {
        "nom": "Morsure",
        "type": "melee",
        "portee": null,
        "bonus": 6,
        "avantages": 2,
        "degats": "2d6 + 1",
        "extra20": null,
        "allonge": 0
      },
      {
        "nom": "Dard",
        "type": "melee",
        "portee": null,
        "bonus": 6,
        "avantages": 2,
        "degats": "1d6 plus Poison",
        "extra20": null,
        "allonge": 0,
        "talents": [
          {
            "nom": "Poison",
            "texte": "La cible doit effectuer un test de Force avec 3 désavantages. En cas d’échec, elle subit 5d6 dégâts et elle est empoisonnée pendant 1 min. Si la créature est déjà empoisonnée, elle subit à la place 3d6 dégâts supplémentaires."
          }
        ]
      }
    ],
    "attaquesSpeciales": [
      {
        "nom": "Déchirer",
        "texte": "La manticore attaque deux fois avec ses griffes et une fois avec sa morsure."
      },
      {
        "nom": "Dard rapide",
        "texte": "À n’importe quel moment au cours du round, la manticore peut utiliser une action déclenchée pour attaquer avec son dard."
      }
    ],
    "actionsSpeciales": [],
    "magie": null,
    "finDuRound": [],
    "adversaireEpique": false,
    "deuxTetes": false,
    "source": {
      "livre": "LDB",
      "page": 246
    }
  },
  {
    "nom": "Mégère",
    "kind": "CREATURE",
    "camp": "ennemi",
    "difficulte": 500,
    "descripteur": "Fée (diable)",
    "effroi": "terrifiant",
    "gabarit": "1",
    "perception": 16,
    "sens": [
      "vision des ombres"
    ],
    "defense": 19,
    "armure": null,
    "bouclier": 0,
    "sante": 80,
    "folie": null,
    "corruption": 5,
    "attributs": {
      "force": 15,
      "agilite": 11,
      "intellect": 16,
      "volonte": 16
    },
    "vitesse": 8,
    "deplacements": [],
    "immunites": {
      "degats": [
        "maladies"
      ],
      "afflictions": [
        "endormi",
        "charme",
        "etourdi",
        "malade",
        "stupefait"
      ]
    },
    "traits": [
      {
        "nom": "Défense contre les sorts",
        "texte": "Les sorts infligent moitié dégâts aux mégères et ces dernières effectuent les tests pour y résister avec 1 avantage. Une créature attaquant une mégère avec un sort effectue son jet d’attaque avec 1 désavantage."
      },
      {
        "nom": "Vulnérabilité au fer",
        "texte": "Une mégère est affaiblie quand elle est en contact avec du fer."
      },
      {
        "nom": "Horreur inconcevable",
        "texte": "Une créature qui cumule de la Folie en voyant une mégère est également contrainte tant qu’elle est effrayée de cette manière."
      },
      {
        "nom": "Perception de la magie",
        "texte": "Une mégère perçoit les auras enveloppant les créatures, les objets et les lieux affectés par la magie."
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
        "texte": "La mégère effectue deux attaques avec ses griffes."
      },
      {
        "nom": "Mauvais œil",
        "texte": "La mégère utilise une action ou une action déclenchée à son tour pour effectuer un jet d’attaque de Volonté contre la Force d’une créature ciblée qu’elle peut voir à portée moyenne. En cas de succès, la cible est affaiblie pendant 1 min."
      },
      {
        "nom": "Sommeil maudit",
        "texte": "La mégère effectue un jet d’attaque de Volonté contre la Force d’une cible affaiblie qu’elle peut voir à portée moyenne. En cas de succès, cette cible s’endort pendant 1 min. Une fois ce délai écoulé, la mégère peut utiliser une action déclenchée si elle se trouve à portée moyenne de la cible pour effectuer un jet d’attaque de Volonté contre la Volonté de sa cible. Si elle réussit, la cible reste endormie aussi longtemps que le désire la mégère ou jusqu’à ce que cette dernière soit neutralisée."
      },
      {
        "nom": "Feu ensorcelé",
        "texte": "La mégère projette une sphère de feu vert sur une créature à portée moyenne et effectue un jet d’attaque de Volonté contre l’Agilité de cette cible. En cas de succès, elle subit 6d6 dégâts."
      }
    ],
    "actionsSpeciales": [
      {
        "nom": "Apparence altérée",
        "texte": "La mégère utilise une action ou une action déclenchée à son tour pour se transformer en un beau jeune homme ou une belle jeune femme. Tant qu’elle a cette forme, la mégère perd son trait terrifiant et ne peut pas utiliser Nuage de fumée ; elle peut utiliser ses autres attaques et talents. Elle reste sous cette forme jusqu’à ce qu’elle utilise une action déclenchée à n’importe quel moment pour reprendre son apparence normale."
      },
      {
        "nom": "Nuage de fumée",
        "texte": "La mégère utilise une action ou une action déclenchée à son tour pour se transformer en un nuage de fumée, se déplacer en volant à sa Vitesse avant de reprendre sa forme normale. Tant qu’elle est sous cette forme, elle est immunisée contre tous les dégâts, peut se déplacer librement à travers toutes les ouvertures suffisamment grandes pour laisser passer l’air et peut se déplacer à travers des espaces occupés par d’autres créatures."
      }
    ],
    "magie": {
      "puissance": 4,
      "sorts": [
        {
          "tradition": "malediction",
          "nom": "maléfice",
          "utilisations": 5
        },
        {
          "tradition": "malediction",
          "nom": "effroi",
          "utilisations": 2
        },
        {
          "tradition": "malediction",
          "nom": "faiblesse",
          "utilisations": 2
        },
        {
          "tradition": "malediction",
          "nom": "métamorphose porcine",
          "utilisations": 1
        },
        {
          "tradition": "enchantement",
          "nom": "présence",
          "utilisations": 5
        },
        {
          "tradition": "enchantement",
          "nom": "envoûtement",
          "utilisations": 2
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
          "tradition": "interdit",
          "nom": "préjudice",
          "utilisations": 5
        },
        {
          "tradition": "interdit",
          "nom": "odieuse défécation",
          "utilisations": 2
        },
        {
          "tradition": "interdit",
          "nom": "vol de langue",
          "utilisations": 2
        },
        {
          "tradition": "interdit",
          "nom": "désir envolé",
          "utilisations": 1
        },
        {
          "tradition": "interdit",
          "nom": "permutation d’âmes",
          "utilisations": 1
        }
      ]
    },
    "finDuRound": [
      {
        "nom": "Récupération épique",
        "texte": "La mégère se débarrasse d’une de ses afflictions."
      },
      {
        "nom": "Adversaire épique",
        "texte": "Lancez 1d3 + 1 pour déterminer le nombre d’actions de la mégère au prochain round. La mégère peut utiliser ces actions au cours de n’importe quel tour et peut le faire avant que ses ennemis aient agi. À chaque fois que la mégère utilise une action, elle peut se déplacer de sa vitesse avant ou après cette action."
      }
    ],
    "adversaireEpique": true,
    "deuxTetes": false,
    "source": {
      "livre": "LDB",
      "page": 246
    }
  },
  {
    "nom": "Mère de l’effroi",
    "kind": "CREATURE",
    "camp": "ennemi",
    "difficulte": 25,
    "descripteur": "Monstre",
    "effroi": "effrayant",
    "gabarit": "1",
    "perception": 12,
    "sens": [],
    "defense": 14,
    "armure": null,
    "bouclier": 0,
    "sante": 30,
    "folie": 3,
    "corruption": 2,
    "attributs": {
      "force": 12,
      "agilite": 14,
      "intellect": 7,
      "volonte": 10
    },
    "vitesse": 10,
    "deplacements": [
      "volant (papillonne)"
    ],
    "immunites": {
      "degats": [],
      "afflictions": []
    },
    "traits": [],
    "attaques": [
      {
        "nom": "Langue",
        "type": "melee",
        "portee": null,
        "bonus": 4,
        "avantages": 0,
        "degats": "2d6 plus Poison",
        "extra20": null,
        "allonge": 0,
        "talents": [
          {
            "nom": "Poison",
            "texte": "La cible doit effectuer un test de Force avec 2 désavantages. En cas d’échec, elle est empoisonnée pendant 1 min. Tant qu’elle est empoisonnée de cette manière, la cible est vulnérable. Si elle est déjà empoisonnée de cette manière, elle subit à la place 4d6 dégâts supplémentaires."
          }
        ]
      }
    ],
    "attaquesSpeciales": [],
    "actionsSpeciales": [
      {
        "nom": "Implantation des œufs",
        "texte": "La mère de l’effroi implante 1d6 œufs dans le corps d’une cible vulnérable à portée et dans laquelle elle n’a pas encore pondu. Les œufs restent à l’intérieur de la victime tant qu’ils n’ont pas éclos ou n’ont pas été retirés. Tant qu’une créature abrite des œufs, elle est affaiblie. Après 2d6 heures, les œufs implantés éclosent et de petites larves se fraient un passage dans le corps de l’hôte en le dévorant avant d’apparaître sur des espaces dégagés dans un rayon de 1 m. L’hôte subit 2d6 dégâts et obtient 1 en Folie par œuf ; s’il est neutralisé par ces dégâts, il meurt instantanément. Chaque larve a un Gabarit de 1/8 et une Santé de 1. Un personnage ayant la profession académique (médecine) et une trousse de soins peut extraire un œuf en y consacrant 1 h. Au bout de ce temps, le personnage tentant l’extraction effectue un test d’Intellect. S’il réussit, l’œuf est retiré. S’il rate, l’œuf se brise en tuant la créature et en infligeant 1d6 dégâts à son hôte."
      }
    ],
    "magie": null,
    "finDuRound": [
      {
        "nom": "Papillonne",
        "texte": "Lancez un d6. La mère de l’effroi vole un nombre de mètres égal au résultat obtenu mais pas plus que sa Vitesse. Ce déplacement ne déclenche pas d’attaques gratuites."
      }
    ],
    "adversaireEpique": false,
    "deuxTetes": false,
    "source": {
      "livre": "LDB",
      "page": 247
    }
  },
  {
    "nom": "Mille-pattes Fouisseur",
    "kind": "CREATURE",
    "camp": "ennemi",
    "difficulte": 5,
    "descripteur": "Animal",
    "effroi": null,
    "gabarit": "1/4",
    "perception": 15,
    "sens": [
      "vision des ténèbres"
    ],
    "defense": 15,
    "armure": null,
    "bouclier": 0,
    "sante": 15,
    "folie": 0,
    "corruption": 0,
    "attributs": {
      "force": 8,
      "agilite": 15,
      "intellect": 5,
      "volonte": 6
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
        "nom": "Mandibules",
        "type": "melee",
        "portee": null,
        "bonus": 5,
        "avantages": 0,
        "degats": "2d6",
        "extra20": "Creuser contre une créature vivante",
        "allonge": 0,
        "talents": [
          {
            "nom": "Creuser",
            "texte": "Le mille-pattes s’enfouit dans sa cible qui devient son hôte. Il reste à l’intérieur jusqu’à ce que son hôte soit neutralisé ou que le mille-pattes effectue une attaque. Tant que le mille-pattes est à l’intérieur de son hôte, ce dernier est affaibli. Le mille-pattes se déplace avec lui et ne peut rien percevoir hors du corps de son hôte. Le mille-pattes ne peut attaquer que sa victime et il obtient un succès automatique à son jet d’attaque. S’il agit ainsi, il quitte le corps de son hôte dans un espace libre de son choix situé à une distance de 1 m."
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
      "livre": "LDB",
      "page": 247
    }
  },
  {
    "nom": "Voleur d’organes",
    "kind": "CREATURE",
    "camp": "ennemi",
    "difficulte": 10,
    "descripteur": "Moissonneur",
    "effroi": "terrifiant",
    "gabarit": "1",
    "perception": 14,
    "sens": [
      "vision des ombres"
    ],
    "defense": 12,
    "armure": null,
    "bouclier": 0,
    "sante": 30,
    "folie": null,
    "corruption": 3,
    "attributs": {
      "force": 11,
      "agilite": 12,
      "intellect": 14,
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
        "nom": "Scalpel",
        "type": "melee",
        "portee": null,
        "bonus": 2,
        "avantages": 2,
        "degats": "2d6",
        "extra20": null,
        "allonge": 0
      }
    ],
    "attaquesSpeciales": [
      {
        "nom": "Extraction d’organe",
        "texte": "Le voleur dérobe un organe à une créature vivante neutralisée ou vulnérable à portée de son allonge, tuant sa cible instantanément. Le voleur gagne un bonus de 2d6 à sa Santé jusqu’à ce qu’il se repose."
      }
    ],
    "actionsSpeciales": [
      {
        "nom": "Danse effrénée",
        "texte": "Le voleur utilise une action ou une action déclenchée à son tour pour se déplacer à sa Vitesse. Ce déplacement ne déclenche pas d’attaques gratuites."
      }
    ],
    "magie": null,
    "finDuRound": [],
    "adversaireEpique": false,
    "deuxTetes": false,
    "source": {
      "livre": "LDB",
      "page": 248
    }
  },
  {
    "nom": "Voleur de Larmes",
    "kind": "CREATURE",
    "camp": "ennemi",
    "difficulte": 50,
    "descripteur": "Moissonneur",
    "effroi": "terrifiant",
    "gabarit": "1",
    "perception": 14,
    "sens": [
      "vision des ténèbres"
    ],
    "defense": 17,
    "armure": null,
    "bouclier": 0,
    "sante": 40,
    "folie": null,
    "corruption": 4,
    "attributs": {
      "force": 12,
      "agilite": 17,
      "intellect": 10,
      "volonte": 12
    },
    "vitesse": 12,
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
        "nom": "Long couteau",
        "type": "melee",
        "portee": null,
        "bonus": 7,
        "avantages": 2,
        "degats": "3d6 plus Récolte de larmes",
        "extra20": null,
        "allonge": 0,
        "talents": [
          {
            "nom": "Récolte de larmes",
            "texte": "Si elle est vivante, la cible doit effectuer un test de Volonté avec 1 désavantage. En cas d’échec, elle obtient 1 en Folie et le voleur de larmes soigne 1d6 dégâts. Si le total du test est égal à 0 ou moins, le voleur retire également un des yeux de sa victime."
          }
        ]
      }
    ],
    "attaquesSpeciales": [],
    "actionsSpeciales": [
      {
        "nom": "Dissimulation dans l’ombre",
        "texte": "Le voleur de larmes peut tenter de se cacher quand il est dans une zone au moins partiellement obscurcie par des ombres même si on l’observe."
      },
      {
        "nom": "Danse effrénée",
        "texte": "Le voleur utilise une action ou une action déclenchée à son tour pour se déplacer à sa Vitesse. Ce déplacement ne déclenche pas d’attaques gratuites."
      }
    ],
    "magie": null,
    "finDuRound": [],
    "adversaireEpique": false,
    "deuxTetes": false,
    "source": {
      "livre": "LDB",
      "page": 248
    }
  },
  {
    "nom": "Monstre Énorme",
    "kind": "CREATURE",
    "camp": "ennemi",
    "difficulte": 100,
    "descripteur": "Monstre",
    "effroi": null,
    "gabarit": "3",
    "perception": 14,
    "sens": [
      "vision des ténèbres"
    ],
    "defense": 13,
    "armure": null,
    "bouclier": 0,
    "sante": 100,
    "folie": null,
    "corruption": 2,
    "attributs": {
      "force": 16,
      "agilite": 12,
      "intellect": 9,
      "volonte": 15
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
        "nom": "Arme naturelle",
        "type": "melee",
        "portee": null,
        "bonus": 6,
        "avantages": 2,
        "degats": "4d6",
        "extra20": null,
        "allonge": 0
      }
    ],
    "attaquesSpeciales": [
      {
        "nom": "Attaque frénétique",
        "texte": "Le monstre attaque deux cibles différentes avec ses armes naturelles et effectue chaque attaque avec 1 désavantage."
      },
      {
        "nom": "Attaque massive",
        "texte": "Le monstre attaque toutes les créatures situées dans un cube de 3 m de côté centré sur un point de son espace. Toutes les créatures présentes dans la zone affectée doivent effectuer un test d’Agilité avec 2 désavantages ; elles subissent 3d6 dégâts en cas d’échec et la moitié en cas de succès"
      }
    ],
    "actionsSpeciales": [],
    "magie": null,
    "finDuRound": [],
    "adversaireEpique": false,
    "deuxTetes": false,
    "source": {
      "livre": "LDB",
      "page": 248
    },
    "notes": "Gabarit : 3 ou supérieur"
  },
  {
    "nom": "Grand Monstre",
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
    "corruption": 2,
    "attributs": {
      "force": 15,
      "agilite": 11,
      "intellect": 8,
      "volonte": 14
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
        "nom": "Arme naturelle",
        "type": "melee",
        "portee": null,
        "bonus": 5,
        "avantages": 2,
        "degats": "2d6",
        "extra20": null,
        "allonge": 0
      }
    ],
    "attaquesSpeciales": [
      {
        "nom": "Attaque frénétique",
        "texte": "Le monstre attaque deux cibles différentes avec ses armes naturelles et effectue chaque attaque avec 1 désavantage."
      },
      {
        "nom": "Attaque massive",
        "texte": "Le monstre attaque toutes les créatures situées dans un cube de 2 m de côté centré sur un point de son espace. Toutes les créatures présentes dans la zone affectée doivent effectuer un test d’Agilité avec 2 désavantages ; elles subissent 1d6 dégâts en cas d’échec et la moitié en cas de succès"
      }
    ],
    "actionsSpeciales": [],
    "magie": null,
    "finDuRound": [],
    "adversaireEpique": false,
    "deuxTetes": false,
    "source": {
      "livre": "LDB",
      "page": 249
    }
  },
  {
    "nom": "Monstre Moyen",
    "kind": "CREATURE",
    "camp": "ennemi",
    "difficulte": 10,
    "descripteur": "Monstre",
    "effroi": null,
    "gabarit": "1",
    "perception": 12,
    "sens": [
      "vision des ténèbres"
    ],
    "defense": 13,
    "armure": null,
    "bouclier": 0,
    "sante": 20,
    "folie": null,
    "corruption": 2,
    "attributs": {
      "force": 13,
      "agilite": 9,
      "intellect": 7,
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
        "nom": "Arme naturelle",
        "type": "melee",
        "portee": null,
        "bonus": 3,
        "avantages": 1,
        "degats": "1d6 + 2",
        "extra20": null,
        "allonge": 0
      }
    ],
    "attaquesSpeciales": [
      {
        "nom": "Attaque frénétique",
        "texte": "Le monstre attaque deux cibles différentes avec ses armes naturelles et effectue chaque attaque avec 1 désavantage."
      }
    ],
    "actionsSpeciales": [],
    "magie": null,
    "finDuRound": [],
    "adversaireEpique": false,
    "deuxTetes": false,
    "source": {
      "livre": "LDB",
      "page": 249
    }
  },
  {
    "nom": "Petit Monstre",
    "kind": "CREATURE",
    "camp": "ennemi",
    "difficulte": 5,
    "descripteur": "Monstre",
    "effroi": null,
    "gabarit": "1/2",
    "perception": 11,
    "sens": [
      "vision des ténèbres"
    ],
    "defense": 13,
    "armure": null,
    "bouclier": 0,
    "sante": 15,
    "folie": null,
    "corruption": 2,
    "attributs": {
      "force": 12,
      "agilite": 8,
      "intellect": 6,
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
        "nom": "Arme naturelle",
        "type": "melee",
        "portee": null,
        "bonus": 2,
        "avantages": 1,
        "degats": "1d6",
        "extra20": null,
        "allonge": 0
      }
    ],
    "attaquesSpeciales": [
      {
        "nom": "Attaque frénétique",
        "texte": "Le monstre attaque deux cibles différentes avec ses armes naturelles et effectue chaque attaque avec 1 désavantage. Pour chaque attaque, il effectue un jet d’attaque de Force contre la Défense de la cible. S’il réussit, la cible subit 1d6 dégâts."
      }
    ],
    "actionsSpeciales": [],
    "magie": null,
    "finDuRound": [],
    "adversaireEpique": false,
    "deuxTetes": false,
    "source": {
      "livre": "LDB",
      "page": 249
    }
  },
  {
    "nom": "Monstre Très Petit",
    "kind": "CREATURE",
    "camp": "ennemi",
    "difficulte": 1,
    "descripteur": "Monstre",
    "effroi": null,
    "gabarit": "1/4",
    "perception": 11,
    "sens": [
      "vision des ténèbres"
    ],
    "defense": 14,
    "armure": null,
    "bouclier": 0,
    "sante": 5,
    "folie": null,
    "corruption": 1,
    "attributs": {
      "force": 8,
      "agilite": 14,
      "intellect": 6,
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
        "nom": "Arme naturelle",
        "type": "melee",
        "portee": null,
        "bonus": 4,
        "avantages": -1,
        "degats": "1d3",
        "extra20": null,
        "allonge": 0
      }
    ],
    "attaquesSpeciales": [
      {
        "nom": "Attaque bondissante",
        "texte": "Le monstre saute sur une distance maximale de 6 m et attaque avec ses armes naturelles. Ce déplacement ne déclenche pas d’attaques gratuites."
      }
    ],
    "actionsSpeciales": [],
    "magie": null,
    "finDuRound": [],
    "adversaireEpique": false,
    "deuxTetes": false,
    "source": {
      "livre": "LDB",
      "page": 249
    },
    "notes": "Gabarit : 1/4 ou plus petit"
  },
  {
    "nom": "Mortuaire des Tertres",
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
    "defense": 15,
    "armure": "mailles",
    "bouclier": 0,
    "sante": 35,
    "folie": null,
    "corruption": 2,
    "attributs": {
      "force": 13,
      "agilite": 11,
      "intellect": 10,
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
      ]
    },
    "traits": [
      {
        "nom": "Vulnérabilité au soleil",
        "texte": "Un mortuaire des tertres est affaibli tant qu’il se trouve dans une zone exposée à la lumière du soleil."
      }
    ],
    "attaques": [
      {
        "nom": "Griffes",
        "type": "melee",
        "portee": null,
        "bonus": 3,
        "avantages": 3,
        "degats": "2d6 plus Absorption de la vie",
        "extra20": null,
        "allonge": 0,
        "talents": [
          {
            "nom": "Absorption de la vie",
            "texte": "Si elle est vivante, la cible doit effectuer un test de Force avec 1 désavantage. En cas d’échec, la cible est affaiblie pendant 1 min. Quand une créature affaiblie de cette manière est neutralisée, elle meurt instantanément et se relève sous la forme d’un cadavre animé contraint, 1d6 rounds plus tard."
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
      "livre": "LDB",
      "page": 249
    }
  },
  {
    "nom": "Nain",
    "kind": "CREATURE",
    "camp": "ennemi",
    "difficulte": 10,
    "descripteur": "Nain",
    "effroi": null,
    "gabarit": "1/2",
    "perception": 11,
    "sens": [
      "vision des ténèbres"
    ],
    "defense": 16,
    "armure": "mailles",
    "bouclier": 1,
    "sante": 16,
    "folie": 0,
    "corruption": 0,
    "attributs": {
      "force": 12,
      "agilite": 9,
      "intellect": 10,
      "volonte": 10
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
        "texte": "Un nain subit moitié moins de dégâts à cause du poison et effectue ses tests avec 1 avantage pour éviter ou se débarrasser de l’affliction empoisonné."
      }
    ],
    "attaques": [
      {
        "nom": "Pioche",
        "type": "melee",
        "portee": null,
        "bonus": 2,
        "avantages": 1,
        "degats": "1d6 + 2",
        "extra20": null,
        "allonge": 0
      },
      {
        "nom": "Arbalète",
        "type": "distance",
        "portee": "longue",
        "bonus": -1,
        "avantages": 1,
        "degats": "2d6",
        "extra20": null,
        "allonge": 0
      }
    ],
    "attaquesSpeciales": [],
    "actionsSpeciales": [
      {
        "nom": "Se secouer",
        "texte": "Le nain soigne 4 dégâts et se débarrasse d’une des afflictions suivantes : fatigué, affaibli ou empoisonné. Une fois qu’il a utilisé Se secouer, il ne peut plus le faire avant la fin de son prochain repos."
      }
    ],
    "magie": null,
    "finDuRound": [],
    "adversaireEpique": false,
    "deuxTetes": false,
    "source": {
      "livre": "LDB",
      "page": 250
    }
  },
  {
    "nom": "Nisse",
    "kind": "CREATURE",
    "camp": "ennemi",
    "difficulte": 25,
    "descripteur": "Fée",
    "effroi": null,
    "gabarit": "1/8",
    "perception": 16,
    "sens": [
      "vision des ombres"
    ],
    "defense": 13,
    "armure": null,
    "bouclier": 0,
    "sante": 40,
    "folie": 1,
    "corruption": 0,
    "attributs": {
      "force": 18,
      "agilite": 13,
      "intellect": 14,
      "volonte": 15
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
        "texte": "Les sorts infligent moitié dégâts aux nisses et ces derniers effectuent les tests pour y résister avec 1 avantage. Une créature attaquant un nisse avec un sort effectue son jet d’attaque avec 1 désavantage."
      },
      {
        "nom": "De plus en plus grand",
        "texte": "À chaque fois qu’un nisse subit des dégâts, son Gabarit augmente à 1 ou de 1. Pour chaque point de Gabarit au-dessus de 1, les attaques du nisse avec des armes infligent 1d6 dégâts supplémentaires. Le nisse peut utiliser une action déclenchée à son tour pour reprendre sa taille normale."
      },
      {
        "nom": "Vulnérabilité au fer",
        "texte": "Un nisse est affaibli quand il est en contact avec du fer."
      }
    ],
    "attaques": [
      {
        "nom": "Massue",
        "type": "melee",
        "portee": null,
        "bonus": 8,
        "avantages": 0,
        "degats": "1d6",
        "extra20": null,
        "allonge": 0
      },
      {
        "nom": "Morsure",
        "type": "melee",
        "portee": null,
        "bonus": 8,
        "avantages": 0,
        "degats": "1 plus Bave débilitante",
        "extra20": null,
        "allonge": 0,
        "talents": [
          {
            "nom": "Bave débilitante",
            "texte": "La cible doit effectuer un test de Volonté. En cas d’échec, elle obtient 1 point de Folie."
          }
        ]
      }
    ],
    "attaquesSpeciales": [],
    "actionsSpeciales": [],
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
          "nom": "bonneteau",
          "utilisations": 2
        },
        {
          "tradition": "illusion",
          "nom": "fantasmagorie",
          "utilisations": 1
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
    "finDuRound": [],
    "adversaireEpique": false,
    "deuxTetes": false,
    "source": {
      "livre": "LDB",
      "page": 250
    }
  },
  {
    "nom": "Nuée de Scarabées des Tombeaux",
    "kind": "CREATURE",
    "camp": "ennemi",
    "difficulte": 25,
    "descripteur": "Animal (nuée)",
    "effroi": null,
    "gabarit": "1",
    "perception": 15,
    "sens": [
      "vision des ténèbres"
    ],
    "defense": 17,
    "armure": null,
    "bouclier": 0,
    "sante": 30,
    "folie": null,
    "corruption": 0,
    "attributs": {
      "force": 12,
      "agilite": 13,
      "intellect": 5,
      "volonte": 11
    },
    "vitesse": 12,
    "deplacements": [
      "grimpeur"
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
      ]
    },
    "traits": [
      {
        "nom": "Multitude",
        "texte": "Une nuée subit la moitié des dégâts des effets qui utilisent un jet d’attaque et doubles dégâts des effets qui nécessitent d’effectuer un test."
      },
      {
        "nom": "Révulsion",
        "texte": "Les créatures qui ne sont pas des nuées sont affaiblies tant qu’elles restent dans l’espace de la nuée ou qu’elles se trouvent à 1 m d’elle."
      }
    ],
    "attaques": [
      {
        "nom": "Mandibules",
        "type": "melee",
        "portee": null,
        "bonus": 3,
        "avantages": 1,
        "degats": "2d6 plus Invasion, ou juste 1d6 si la nuée est blessée",
        "extra20": null,
        "allonge": 0,
        "talents": [
          {
            "nom": "Invasion",
            "texte": "Si elle est vivante, la cible doit effectuer un test de Force avec 1 désavantage. En cas d’échec, la nuée pénètre dans son corps, infligeant 4d6 dégâts supplémentaires, puis en ressort dans un espace dégagé à 1 m d’elle. Si la cible est neutralisée par ces dégâts, elle meurt instantanément et sa chair est arrachée de ses os."
          }
        ]
      }
    ],
    "attaquesSpeciales": [],
    "actionsSpeciales": [],
    "magie": null,
    "finDuRound": [
      {
        "nom": "Nuée de scarabées",
        "texte": "Toute créature qui n’est pas une nuée et qui se trouve dans l’espace de la nuée ou à 1 m d’elle doit effectuer un test d’Agilité. En cas d’échec, la créature subit 2d6 dégâts et elle est ralentie pendant 1 round."
      }
    ],
    "adversaireEpique": false,
    "deuxTetes": false,
    "source": {
      "livre": "LDB",
      "page": 250
    }
  },
  {
    "nom": "Oculus",
    "kind": "CREATURE",
    "camp": "ennemi",
    "difficulte": 50,
    "descripteur": "Monstre",
    "effroi": "terrifiant",
    "gabarit": "2",
    "perception": 18,
    "sens": [
      "vision des ténèbres"
    ],
    "defense": 8,
    "armure": null,
    "bouclier": 0,
    "sante": 50,
    "folie": null,
    "corruption": 5,
    "attributs": {
      "force": 16,
      "agilite": 8,
      "intellect": 6,
      "volonte": 13
    },
    "vitesse": 6,
    "deplacements": [
      "Glisse"
    ],
    "immunites": {
      "degats": [],
      "afflictions": [
        "etourdi",
        "immobilise",
        "a-terre",
        "stupefait"
      ],
      "autres": [
        "tout effet qui modifierait la forme de l’oculus"
      ]
    },
    "traits": [
      {
        "nom": "Horreur effroyable",
        "texte": "Une créature qui cumule de la Folie en voyant un oculus est également stupéfaite tant qu’elle est effrayée de cette manière."
      },
      {
        "nom": "Amorphe",
        "texte": "Un oculus peut librement se déplacer à travers des ouvertures suffisamment larges pour permettre à de l’eau de s’écouler et il peut traverser des espaces occupés par d’autres créatures."
      }
    ],
    "attaques": [
      {
        "nom": "Appendices suintants",
        "type": "melee",
        "portee": null,
        "bonus": 6,
        "avantages": 2,
        "degats": "2d6 plus 2d6 à cause de l’acide",
        "extra20": null,
        "allonge": 0
      }
    ],
    "attaquesSpeciales": [],
    "actionsSpeciales": [],
    "magie": null,
    "finDuRound": [
      {
        "nom": "Glisse",
        "texte": "L’oculus se déplace à la moitié de sa Vitesse. Ce dé- placement ne déclenche pas d’attaques gratuites."
      }
    ],
    "adversaireEpique": false,
    "deuxTetes": false,
    "source": {
      "livre": "LDB",
      "page": 251
    }
  },
  {
    "nom": "Ogre",
    "kind": "CREATURE",
    "camp": "ennemi",
    "difficulte": 50,
    "descripteur": "Ogre",
    "effroi": null,
    "gabarit": "2",
    "perception": 7,
    "sens": [],
    "defense": 15,
    "armure": null,
    "bouclier": 0,
    "sante": 80,
    "folie": 3,
    "corruption": 2,
    "attributs": {
      "force": 15,
      "agilite": 10,
      "intellect": 7,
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
        "nom": "Morgenstern",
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
        "nom": "Dévorer",
        "texte": "L’ogre mange une créature vulnérable ou morte de Gabarit 1 ou inférieur et qui se trouve à sa portée. Une créature vivante meurt instantanément."
      },
      {
        "nom": "Régurgitation",
        "texte": "Quand un ogre subit des dégâts, il peut utiliser une action déclenchée pour régurgiter de la nourriture partiellement digérée dans un cône de 3 m de long qui s’étend à partir d’un point qu’il peut atteindre. Toute créature présente dans la zone doit faire un test d’Agilité. Une créature subit 2d6 dégâts et est affaiblie pendant 1 round en cas d’échec et juste la moitié des dégâts en cas de succès. Une fois qu’un ogre a utilisé Régurgitation, il ne peut plus le faire tant qu’il n’a pas mangé."
      }
    ],
    "magie": null,
    "finDuRound": [],
    "adversaireEpique": false,
    "deuxTetes": false,
    "source": {
      "livre": "LDB",
      "page": 251
    }
  },
  {
    "nom": "Ettin",
    "kind": "CREATURE",
    "camp": "ennemi",
    "difficulte": 100,
    "descripteur": "Ogre",
    "effroi": null,
    "gabarit": "2",
    "perception": 10,
    "sens": [],
    "defense": 15,
    "armure": null,
    "bouclier": 0,
    "sante": 100,
    "folie": 3,
    "corruption": 3,
    "attributs": {
      "force": 15,
      "agilite": 10,
      "intellect": 7,
      "volonte": 9
    },
    "vitesse": 10,
    "deplacements": [],
    "immunites": {
      "degats": [],
      "afflictions": [
        "etourdi",
        "stupefait"
      ]
    },
    "traits": [
      {
        "nom": "Deux têtes",
        "texte": "Un ettin peut effectuer à la fois un tour rapide et un tour lent et peut utiliser deux actions déclenchées à chaque round."
      }
    ],
    "attaques": [
      {
        "nom": "Fléau",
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
        "nom": "Dévorer",
        "texte": "L’ettin mange une créature vulnérable ou morte de Gabarit 1 ou inférieur et qui se trouve à sa portée. Une créature vivante meurt instantanément."
      },
      {
        "nom": "Régurgitation",
        "texte": "Quand un ettin subit des dégâts, il peut utiliser une action déclenchée pour régurgiter avec ses deux bouches de la nourriture partiellement digérée dans une zone de 5 m de rayon autour de lui. Toute créature présente dans la zone doit faire un test d’Agilité. Une créature subit 2d6 dégâts et est affaiblie jusqu’à la fin du round en cas d’échec et juste la moitié des dégâts en cas de succès. Une fois qu’un ettin a utilisé Régurgitation, il ne peut plus le faire tant qu’il n’a pas mangé."
      }
    ],
    "magie": null,
    "finDuRound": [],
    "adversaireEpique": false,
    "deuxTetes": true,
    "source": {
      "livre": "LDB",
      "page": 252
    }
  },
  {
    "nom": "Ogre Cornu",
    "kind": "CREATURE",
    "camp": "ennemi",
    "difficulte": 250,
    "descripteur": "Ogre",
    "effroi": "effrayant",
    "gabarit": "3",
    "perception": 11,
    "sens": [
      "vision des ténèbres"
    ],
    "defense": 14,
    "armure": null,
    "bouclier": 0,
    "sante": 100,
    "folie": null,
    "corruption": 5,
    "attributs": {
      "force": 18,
      "agilite": 10,
      "intellect": 8,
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
        "nom": "Marteau",
        "type": "melee",
        "portee": null,
        "bonus": 8,
        "avantages": 3,
        "degats": "4d6 + 6",
        "extra20": "Fracassement",
        "allonge": 0,
        "talents": [
          {
            "nom": "Fracassement",
            "texte": "La cible est étourdie pendant 1 round."
          }
        ]
      },
      {
        "nom": "Longue lame",
        "type": "melee",
        "portee": null,
        "bonus": 8,
        "avantages": 3,
        "degats": "3d6 + 6, plus 2d6 dégâts supplémentaires contre une cible étourdie",
        "extra20": null,
        "allonge": 0
      }
    ],
    "attaquesSpeciales": [
      {
        "nom": "Double attaque",
        "texte": "L’ogre cornu effectue deux attaques avec son marteau et sa longue lame."
      }
    ],
    "actionsSpeciales": [
      {
        "nom": "Dévorer",
        "texte": "L’ogre cornu mange une créature vulnérable ou morte de Gabarit 1 ou inférieur et qui se trouve à sa portée. Une créature vivante meurt instantanément."
      },
      {
        "nom": "Régurgitation",
        "texte": "Quand un ogre cornu subit des dégâts, il peut utiliser une action déclenchée pour régurgiter de la nourriture partiellement digérée dans un cône de 8 m de long qui s’étend à partir d’un point qu’il peut atteindre. Toute créature présente dans la zone doit faire un test d’Agilité. Une créature subit 3d6 dégâts et est affaiblie pendant 1 round en cas d’échec et juste la moitié des dégâts en cas de succès. Une fois qu’un ogre cornu a utilisé Régurgitation, il ne peut plus le faire tant qu’il n’a pas mangé."
      }
    ],
    "magie": null,
    "finDuRound": [],
    "adversaireEpique": false,
    "deuxTetes": false,
    "source": {
      "livre": "LDB",
      "page": 252
    }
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
    "folie": 1,
    "corruption": 7,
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
      "livre": "LDB",
      "page": 252
    }
  },
  {
    "nom": "Orc",
    "kind": "CREATURE",
    "camp": "ennemi",
    "difficulte": 10,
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
    "sante": 38,
    "folie": 2,
    "corruption": 2,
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
    "traits": [
      {
        "nom": "Accès de fureur",
        "texte": "Quand un orc subit des dégâts, il peut effectuer son prochain jet d’attaque avant la fin du prochain round avec 1 avantage."
      }
    ],
    "attaques": [
      {
        "nom": "Hache de bataille",
        "type": "melee",
        "portee": null,
        "bonus": 3,
        "avantages": 1,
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
      "livre": "LDB",
      "page": 253
    }
  },
  {
    "nom": "Ours",
    "kind": "CREATURE",
    "camp": "ennemi",
    "difficulte": 50,
    "descripteur": "Animal",
    "effroi": null,
    "gabarit": "2",
    "perception": 12,
    "sens": [
      "vision des ombres"
    ],
    "defense": 14,
    "armure": null,
    "bouclier": 0,
    "sante": 55,
    "folie": 0,
    "corruption": 0,
    "attributs": {
      "force": 16,
      "agilite": 10,
      "intellect": 7,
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
        "nom": "Griffe",
        "type": "melee",
        "portee": null,
        "bonus": 6,
        "avantages": 0,
        "degats": "2d6 + 1",
        "extra20": "2d6 + 13",
        "allonge": 0
      }
    ],
    "attaquesSpeciales": [
      {
        "nom": "Mutiler",
        "texte": "L’ours attaque deux fois une même cible avec ses griffes. S’il réussit ses deux jets d’attaque, la cible subit 2d6 dégâts supplémentaires."
      }
    ],
    "actionsSpeciales": [],
    "magie": null,
    "finDuRound": [],
    "adversaireEpique": false,
    "deuxTetes": false,
    "source": {
      "livre": "LDB",
      "page": 253
    }
  },
  {
    "nom": "Poltergeist",
    "kind": "CREATURE",
    "camp": "ennemi",
    "difficulte": 5,
    "descripteur": "Esprit",
    "effroi": "terrifiant",
    "gabarit": "1/2",
    "perception": 10,
    "sens": [
      "vision des ténèbres"
    ],
    "defense": 13,
    "armure": null,
    "bouclier": 0,
    "sante": 25,
    "folie": null,
    "corruption": 2,
    "attributs": {
      "force": null,
      "agilite": 13,
      "intellect": 8,
      "volonte": 12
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
        "endormi",
        "aveugle",
        "assourdi",
        "malade",
        "fatigue",
        "immobilise",
        "empoisonne",
        "ralenti"
      ]
    },
    "traits": [
      {
        "nom": "Intangible",
        "texte": "Les dégâts des armes sont réduits de moitié contre les poltergeists. De plus, ils peuvent traverser des objets solides et d’autres créatures et ignorent les effets des terrains difficiles."
      },
      {
        "nom": "Invisibilité naturelle",
        "texte": "Un poltergeist est invisible pour toutes les créatures autres que les esprits, les animaux et les enfants. Tant qu’il est invisible, un poltergeist est dépourvu du trait terrifiant et ne peut utiliser ses options d’attaque."
      }
    ],
    "attaques": [
      {
        "nom": "Assaut télékinétique",
        "type": "distance",
        "portee": "courte",
        "bonus": 3,
        "avantages": 1,
        "degats": "1d6",
        "extra20": null,
        "allonge": 0
      }
    ],
    "attaquesSpeciales": [
      {
        "nom": "Projection d’objet",
        "texte": "Le poltergeist utilise une action ou une action déclenchée à son tour pour projeter un objet à portée courte de Gabarit 1 ou plus petit, qui n’est pas tenu ou fixé, contre une cible à portée moyenne de cet objet. Cette cible doit faire un test d’Agilité avec 1 désavantage pour l’éviter. En cas d’échec, la créature subit 1d6 dégâts."
      }
    ],
    "actionsSpeciales": [
      {
        "nom": "Manifestation",
        "texte": "Le poltergeist utilise une action ou une action déclenchée à son tour pour devenir visible. Il reste visible jusqu’à ce qu’il utilise une action ou une action déclenchée à n’importe quel moment pour redevenir invisible."
      }
    ],
    "magie": null,
    "finDuRound": [],
    "adversaireEpique": false,
    "deuxTetes": false,
    "source": {
      "livre": "LDB",
      "page": 253
    }
  },
  {
    "nom": "Porc Infernal",
    "kind": "CREATURE",
    "camp": "ennemi",
    "difficulte": 50,
    "descripteur": "Animal",
    "effroi": null,
    "gabarit": "2",
    "perception": 9,
    "sens": [
      "vision des ombres"
    ],
    "defense": 16,
    "armure": null,
    "bouclier": 0,
    "sante": 60,
    "folie": 2,
    "corruption": 0,
    "attributs": {
      "force": 16,
      "agilite": 11,
      "intellect": 7,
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
        "nom": "Féroce",
        "texte": "Si un porc infernal est neutralisé, lancez 1d6. Sur un résultat de 5 ou 6, il soigne à la place 10 dégâts."
      }
    ],
    "attaques": [
      {
        "nom": "Défenses",
        "type": "melee",
        "portee": null,
        "bonus": 6,
        "avantages": 2,
        "degats": "3d6",
        "extra20": null,
        "allonge": 0
      }
    ],
    "attaquesSpeciales": [],
    "actionsSpeciales": [
      {
        "nom": "Riposte brutale",
        "texte": "Quand un porc infernal subit des dégâts, il peut utiliser une action déclenchée pour attaquer avec ses défenses une créature déterminée aléatoirement."
      }
    ],
    "magie": null,
    "finDuRound": [],
    "adversaireEpique": false,
    "deuxTetes": false,
    "source": {
      "livre": "LDB",
      "page": 254
    }
  },
  {
    "nom": "Progéniteur",
    "kind": "CREATURE",
    "camp": "ennemi",
    "difficulte": 100,
    "descripteur": "Monstre",
    "effroi": null,
    "gabarit": "1",
    "perception": 15,
    "sens": [
      "vision des ténèbres"
    ],
    "defense": 15,
    "armure": null,
    "bouclier": 0,
    "sante": 80,
    "folie": null,
    "corruption": 4,
    "attributs": {
      "force": 10,
      "agilite": 15,
      "intellect": 12,
      "volonte": 13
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
        "empoisonne"
      ]
    },
    "traits": [
      {
        "nom": "Mue",
        "texte": "Quand un progéniteur est blessé, il perd immédiatement sa forme humaine et redevient une nuée. Il peut reprendre forme humaine en utilisant une action déclenchée à son tour si le total des dégâts subis est inférieur à sa Santé."
      },
      {
        "nom": "Forme de nuée",
        "texte": "Sous cette forme le progéniteur est un nuage de Gabarit de 2 constitué d’insectes qui piquent et qui mordent. Il ne se déplace qu’en volant et peut traverser des ouvertures assez larges pour laisser passer des créatures de Gabarit 1/8 ou plus grandes. Il peut traverser les espaces des autres créatures. Ces dernières peuvent traverser son espace qui est considéré comme un terrain difficile. Tant qu’il est sous forme de nuée, un progéniteur subit la moitié des dégâts des effets qui utilisent un jet d’attaque et doubles dégâts des effets qui nécessitent qu’il effectue un test. Il est immunisé contre la saisie et ne peut être mis à terre."
      },
      {
        "nom": "Nuée cinglante",
        "texte": "Tant qu’un progéniteur est sous forme de nuée, toutes les créatures, autres que les progéniteurs ou les nuées, sont affaiblies si elles se trouvent dans son espace ou jusqu’à 1 m de lui."
      }
    ],
    "attaques": [
      {
        "nom": "Contact",
        "type": "melee",
        "portee": null,
        "bonus": 5,
        "avantages": 1,
        "degats": "4d6",
        "extra20": null,
        "allonge": 0
      }
    ],
    "attaquesSpeciales": [],
    "actionsSpeciales": [
      {
        "nom": "Dissolution soudaine",
        "texte": "Quand un progéniteur subit des dégâts à cause d’une arme, il peut utiliser une action déclenchée pour prendre sa forme de nuée. Il reprend sa forme normale à la fin du round dans n’importe quel espace qu’il occupait sous sa forme de nuée."
      }
    ],
    "magie": null,
    "finDuRound": [
      {
        "nom": "Nuée de morsures",
        "texte": "Tant que le progéniteur est sous sa forme de nuée, chaque créature vivante de son choix présente dans sa zone et jusqu’à 1 m de lui doit effectuer un test d’Agilité avec 2 désavantages. En cas d’échec, la cible subit 2d6 dégâts. Les nuées et les progéniteurs sont immunisés contre cet effet."
      }
    ],
    "adversaireEpique": false,
    "deuxTetes": false,
    "source": {
      "livre": "LDB",
      "page": 255
    }
  },
  {
    "nom": "Prométhéen",
    "kind": "CREATURE",
    "camp": "ennemi",
    "difficulte": 250,
    "descripteur": "Créature artificielle",
    "effroi": null,
    "gabarit": "2",
    "perception": 11,
    "sens": [
      "vision des ténèbres"
    ],
    "defense": 16,
    "armure": null,
    "bouclier": 0,
    "sante": 140,
    "folie": null,
    "corruption": null,
    "attributs": {
      "force": 18,
      "agilite": 11,
      "intellect": 7,
      "volonte": 12
    },
    "vitesse": 10,
    "deplacements": [],
    "immunites": {
      "degats": [],
      "afflictions": [
        "endormi",
        "charme",
        "etourdi",
        "fatigue",
        "stupefait"
      ]
    },
    "traits": [
      {
        "nom": "Défense contre les sorts",
        "texte": "Les sorts infligent moitié dégâts aux prométhéens et ces derniers effectuent les tests pour y résister avec 1 avantage. Une créature attaquant un prométhéen avec un sort effectue son jet d’attaque avec 1 désavantage."
      },
      {
        "nom": "Puissance de la foudre",
        "texte": "Quand un prométhéen subit des dégâts à cause de l’électricité, ces dégâts sont ajoutés en tant que bonus à sa Santé et il effectue ses jets d’attaque et ses tests avec 1 avantage. Cet effet dure 1 min."
      }
    ],
    "attaques": [
      {
        "nom": "Poing",
        "type": "melee",
        "portee": null,
        "bonus": 7,
        "avantages": 2,
        "degats": "3d6",
        "extra20": null,
        "allonge": 0
      }
    ],
    "attaquesSpeciales": [
      {
        "nom": "Double attaque",
        "texte": "Le prométhéen effectue deux attaques avec ses poings."
      }
    ],
    "actionsSpeciales": [],
    "magie": null,
    "finDuRound": [
      {
        "nom": "Rage",
        "texte": "Si le prométhéen n’est pas enragé, lancez 1d6. Sur un résultat d’au moins 4, il est enragé pendant 1 min. Tant qu’il est dans cet état, les attaques avec une arme du prométhéen infligent 1d6 dégâts supplémentaires et il peut effectuer aussi bien un tour rapide qu’un tour lent à chaque round."
      }
    ],
    "adversaireEpique": false,
    "deuxTetes": false,
    "source": {
      "livre": "LDB",
      "page": 255
    }
  },
  {
    "nom": "Reen",
    "kind": "CREATURE",
    "camp": "ennemi",
    "difficulte": 50,
    "descripteur": "Créature artificielle",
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
      "agilite": 13,
      "intellect": 11,
      "volonte": 12
    },
    "vitesse": 12,
    "deplacements": [
      "grimpeur",
      "volant"
    ],
    "immunites": {
      "degats": [
        "maladies",
        "poison"
      ],
      "afflictions": [
        "endormi",
        "charme",
        "contraint",
        "malade",
        "effraye",
        "empoisonne"
      ]
    },
    "traits": [
      {
        "nom": "Détonation",
        "texte": "Quand un reen est neutralisé, il meurt instantanément et explose. La déflagration se propage dans une sphère de 5 m centrée autour d’un point de l’espace qu’il occupait. Tout ce qui se trouve dans la zone subit 3d6 dégâts. Chaque créature présente doit effectuer un test d’Agilité et, en cas de réussite, elle ne subit que la moitié des dégâts."
      }
    ],
    "attaques": [
      {
        "nom": "Tentacule",
        "type": "melee",
        "portee": null,
        "bonus": 3,
        "avantages": 2,
        "degats": "1d6",
        "extra20": null,
        "allonge": 2
      }
    ],
    "attaquesSpeciales": [
      {
        "nom": "Déluge de tentacules",
        "texte": "Le reen attaque tout ce qui se trouve dans un cône de 3 m de long à partir d’un point qu’il peut atteindre. Toute créature présente dans la zone doit faire un test d’Agilité avec 1 désavantage. En cas d’échec, la créature subit 3d6 dégâts."
      }
    ],
    "actionsSpeciales": [
      {
        "nom": "Esquive et frappe",
        "texte": "Quand une créature effectue une attaque contre la Défense du reen ou contre son Agilité, il peut utiliser une action déclenchée pour imposer 1 désavantage à ce jet d’attaque. Si l’attaque rate, le reen se dé- place à la moitié de sa Vitesse et attaque la créature avec ses tentacules."
      }
    ],
    "magie": null,
    "finDuRound": [],
    "adversaireEpique": false,
    "deuxTetes": false,
    "source": {
      "livre": "LDB",
      "page": 256
    }
  },
  {
    "nom": "Rôdeur",
    "kind": "CREATURE",
    "camp": "ennemi",
    "difficulte": 50,
    "descripteur": "Monstre",
    "effroi": null,
    "gabarit": "2",
    "perception": 12,
    "sens": [
      "vision des ombres"
    ],
    "defense": 15,
    "armure": null,
    "bouclier": 0,
    "sante": 40,
    "folie": 1,
    "corruption": 0,
    "attributs": {
      "force": 15,
      "agilite": 15,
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
        "nom": "Forme vacillante",
        "texte": "Les créatures effectuent leurs jets d’attaque contre un rôdeur avec 2 désavantages."
      }
    ],
    "attaques": [
      {
        "nom": "Griffes",
        "type": "melee",
        "portee": null,
        "bonus": 5,
        "avantages": 1,
        "degats": "2d6 + 3",
        "extra20": "la cible est saisie",
        "allonge": 0
      }
    ],
    "attaquesSpeciales": [],
    "actionsSpeciales": [
      {
        "nom": "Saut du Vide",
        "texte": "Le rôdeur utilise une action ou une action déclenchée à son tour pour disparaître dans un nuage de fumée âcre. Toute créature qu’il a saisie disparaît avec lui. Jetez un d6. Sur un résultat pair, le rôdeur réapparaît dans l’espace qu’il a quitté quand il le souhaite avant la fin du round. Sur un résultat impair, il réapparaît à la fin du round dans un espace dégagé à une distance en mètres de son point de départ égale au résultat du jet. Quand le rôdeur réapparaît, il effectue ses jets d’attaque avec 1 avantage jusqu’à la fin du round. Une créature saisie par le rôdeur quand il disparaît obtient 1 en Folie et elle est étourdie pendant 1 round après sa réapparition."
      }
    ],
    "magie": null,
    "finDuRound": [],
    "adversaireEpique": false,
    "deuxTetes": false,
    "source": {
      "livre": "LDB",
      "page": 256
    }
  },
  {
    "nom": "Sentinelle Macabre",
    "kind": "CREATURE",
    "camp": "ennemi",
    "difficulte": 25,
    "descripteur": "Mort-vivant",
    "effroi": "effrayant",
    "gabarit": "1",
    "perception": 11,
    "sens": [
      "vision des ténèbres"
    ],
    "defense": 15,
    "armure": "mailles",
    "bouclier": 0,
    "sante": 25,
    "folie": null,
    "corruption": 1,
    "attributs": {
      "force": 13,
      "agilite": 15,
      "intellect": 8,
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
      ]
    },
    "traits": [],
    "attaques": [
      {
        "nom": "Cimeterre",
        "type": "melee",
        "portee": null,
        "bonus": 5,
        "avantages": 1,
        "degats": "2d6 + 1",
        "extra20": null,
        "allonge": 0
      },
      {
        "nom": "Arc",
        "type": "distance",
        "portee": "longue",
        "bonus": 5,
        "avantages": 1,
        "degats": "2d6",
        "extra20": null,
        "allonge": 0
      }
    ],
    "attaquesSpeciales": [
      {
        "nom": "Double frappe",
        "texte": "La sentinelle macabre attaque deux fois avec son cimeterre. Elle effectue chaque jet d’attaque avec 1 désavantage."
      },
      {
        "nom": "Frappe rapide",
        "texte": "Quand une créature arrive à portée d’allonge de la sentinelle macabre, elle peut utiliser une action déclenchée pour l’attaquer."
      }
    ],
    "actionsSpeciales": [],
    "magie": null,
    "finDuRound": [],
    "adversaireEpique": false,
    "deuxTetes": false,
    "source": {
      "livre": "LDB",
      "page": 257
    }
  },
  {
    "nom": "Spectre",
    "kind": "CREATURE",
    "camp": "ennemi",
    "difficulte": 100,
    "descripteur": "Esprit",
    "effroi": "terrifiant",
    "gabarit": "1",
    "perception": 14,
    "sens": [
      "vision des ténèbres"
    ],
    "defense": 16,
    "armure": null,
    "bouclier": 0,
    "sante": 60,
    "folie": null,
    "corruption": 6,
    "attributs": {
      "force": null,
      "agilite": 16,
      "intellect": 11,
      "volonte": 14
    },
    "vitesse": 14,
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
      ]
    },
    "traits": [
      {
        "nom": "Intangible",
        "texte": "Les dégâts des armes sont réduits de moitié contre les spectres. De plus, ils peuvent traverser des objets solides et d’autres créatures et ignorent les effets des terrains difficiles."
      }
    ],
    "attaques": [
      {
        "nom": "Lame d’ombres",
        "type": "melee",
        "portee": null,
        "bonus": 6,
        "avantages": 2,
        "degats": "2d6 et Préjudice durable",
        "extra20": null,
        "allonge": 0,
        "talents": [
          {
            "nom": "Préjudice durable",
            "texte": "Une créature vivante subit un malus cumulatif à sa Santé égal aux dégâts infligés par l’attaque. Si une cible est neutralisée par l’attaque effectuée par un spectre alors qu’elle est sujette à ce malus, elle meurt. À la fin du prochain round, un nouveau spectre émerge de son corps, avec une Santé égale à la moitié de celle de son créateur, et apparaît dans l’espace libre le plus proche. Le spectre est contraint pendant 1 h par son créateur après quoi il peut agir normalement."
          }
        ]
      }
    ],
    "attaquesSpeciales": [],
    "actionsSpeciales": [
      {
        "nom": "Vent éthéré",
        "texte": "Le spectre utilise une action ou une action déclenchée à son tour pour se déplacer à sa Vitesse. Ce déplacement ne déclenche pas d’attaques gratuites."
      }
    ],
    "magie": null,
    "finDuRound": [
      {
        "nom": "Brûlé par le soleil",
        "texte": "Le spectre subit 3d6 dégâts s’il se trouve dans une zone éclairée par la lumière du soleil."
      }
    ],
    "adversaireEpique": false,
    "deuxTetes": false,
    "source": {
      "livre": "LDB",
      "page": 257
    }
  },
  {
    "nom": "Spriggan",
    "kind": "CREATURE",
    "camp": "ennemi",
    "difficulte": 25,
    "descripteur": "Plante",
    "effroi": null,
    "gabarit": "1",
    "perception": 15,
    "sens": [
      "vision des ombres"
    ],
    "defense": 16,
    "armure": null,
    "bouclier": 0,
    "sante": 50,
    "folie": null,
    "corruption": null,
    "attributs": {
      "force": 11,
      "agilite": 14,
      "intellect": 7,
      "volonte": 15
    },
    "vitesse": 12,
    "deplacements": [
      "grimpeur"
    ],
    "immunites": {
      "degats": [],
      "afflictions": [
        "endormi",
        "aveugle",
        "etourdi",
        "fatigue",
        "effraye",
        "stupefait"
      ]
    },
    "traits": [
      {
        "nom": "Vulnérabilité au feu",
        "texte": "Le feu inflige doubles dégâts aux spriggans."
      }
    ],
    "attaques": [
      {
        "nom": "Griffes",
        "type": "melee",
        "portee": null,
        "bonus": 4,
        "avantages": 2,
        "degats": "2d6",
        "extra20": null,
        "allonge": 0
      },
      {
        "nom": "Épines",
        "type": "distance",
        "portee": "moyenne",
        "bonus": 4,
        "avantages": 1,
        "degats": "2d6",
        "extra20": null,
        "allonge": 0
      }
    ],
    "attaquesSpeciales": [
      {
        "nom": "Vignes épineuses",
        "texte": "Une vigne jaillit du sol et attaque une créature ciblée à portée moyenne du spriggan. Cette cible doit faire un test d’Agilité avec 1 désavantage. Si elle échoue, elle subit 1d6 dégâts et elle est immobilisée jusqu’à ce que le spriggan meurt. Si la créature est déjà immobilisée, elle subit à la place 2d6 dégâts supplémentaires. Une créature immobilisée de cette manière peut effectuer un test de Force. Si elle réussit, elle se débarrasse de cette affliction."
      }
    ],
    "actionsSpeciales": [
      {
        "nom": "Camouflage",
        "texte": "Si le spriggan bénéficie d’un Abri ou se trouve dans une zone obscurcie grâce à du feuillage ou un élément naturel du terrain, et s’il n’est pas observé, il peut utiliser une action ou une action déclenchée à son tour peut se cacher."
      }
    ],
    "magie": null,
    "finDuRound": [],
    "adversaireEpique": false,
    "deuxTetes": false,
    "source": {
      "livre": "LDB",
      "page": 258
    }
  },
  {
    "nom": "Tisseuse d’ombres",
    "kind": "CREATURE",
    "camp": "ennemi",
    "difficulte": 25,
    "descripteur": "Monstre",
    "effroi": "effrayant",
    "gabarit": "1",
    "perception": 15,
    "sens": [
      "vision des ténèbres"
    ],
    "defense": 16,
    "armure": null,
    "bouclier": 0,
    "sante": 25,
    "folie": null,
    "corruption": 5,
    "attributs": {
      "force": 14,
      "agilite": 16,
      "intellect": 9,
      "volonte": 11
    },
    "vitesse": 10,
    "deplacements": [
      "grimpeur"
    ],
    "immunites": {
      "degats": [],
      "afflictions": [
        "immobilise",
        "ralenti"
      ]
    },
    "traits": [],
    "attaques": [
      {
        "nom": "Crocs",
        "type": "melee",
        "portee": null,
        "bonus": 6,
        "avantages": 0,
        "degats": "2d6 plus Poison corrupteur",
        "extra20": null,
        "allonge": 0,
        "talents": [
          {
            "nom": "Poison corrupteur",
            "texte": "La cible doit effectuer un test de Force avec 1 désavantage. En cas d’échec, elle subit 2d6 dégâts, obtient 1 en Corruption et elle est empoisonnée pendant 1 min. Tant qu’elle est empoisonnée de cette manière, la cible est immobilisée. Si elle est déjà empoisonnée, elle subit à la place 2d6 dégâts supplémentaires et elle est vulnérable pendant 1 min."
          }
        ]
      }
    ],
    "attaquesSpeciales": [],
    "actionsSpeciales": [
      {
        "nom": "Cocon",
        "texte": "La tisseuse d’ombres emmaillote une créature vulnérable à portée de son allonge dans un cocon de soie jusqu’à ce qu’elle soit totalement enveloppée. Une créature emmaillotée de la sorte est immobilisée jusqu’à ce qu’elle soit libérée. Le cocon a une Santé de 10 et le feu lui inflige doubles dégâts."
      },
      {
        "nom": "Descente",
        "texte": "La tisseuse d’ombres attache un filament de soie à une surface à portée puis descend de 10 m suspendue à ce fil. Elle peut alors se détacher à n’importe quel moment en utilisant une action déclenchée. Le filin a une Santé de 5."
      },
      {
        "nom": "Fusion avec les ombres",
        "texte": "Quand une tisseuse d’ombres se déplace dans une zone obscurcie par des ombres ou par les ténèbres, elle peut utiliser une action déclenchée pour automatiquement se cacher."
      }
    ],
    "magie": null,
    "finDuRound": [],
    "adversaireEpique": false,
    "deuxTetes": false,
    "source": {
      "livre": "LDB",
      "page": 258
    }
  },
  {
    "nom": "Troglodyte",
    "kind": "CREATURE",
    "camp": "ennemi",
    "difficulte": 10,
    "descripteur": "Troglodyte",
    "effroi": "effrayant",
    "gabarit": "1",
    "perception": 12,
    "sens": [
      "vision des ténèbres"
    ],
    "defense": 10,
    "armure": null,
    "bouclier": 0,
    "sante": 30,
    "folie": 4,
    "corruption": 3,
    "attributs": {
      "force": 13,
      "agilite": 10,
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
        "nom": "Vulnérabilité au soleil",
        "texte": "Un troglodyte est affaibli tant qu’il se trouve dans une zone exposée à la lumière du soleil."
      },
      {
        "nom": "Force de la souffrance",
        "texte": "Tant qu’un troglodyte est blessé, il effectue ses jets d’attaque avec 1 avantage et ses attaques avec ses armes infligent 1d6 dégâts supplémentaires."
      }
    ],
    "attaques": [
      {
        "nom": "Pioche",
        "type": "melee",
        "portee": null,
        "bonus": 3,
        "avantages": 1,
        "degats": "1d6 + 2",
        "extra20": null,
        "allonge": 0
      }
    ],
    "attaquesSpeciales": [],
    "actionsSpeciales": [
      {
        "nom": "Dissimulation dans l’ombre",
        "texte": "Un troglodyte peut tenter de se cacher quand il est dans une zone au moins partiellement obscurcie par des ombres même s’il est observé."
      }
    ],
    "magie": null,
    "finDuRound": [],
    "adversaireEpique": false,
    "deuxTetes": false,
    "source": {
      "livre": "LDB",
      "page": 258
    }
  },
  {
    "nom": "Troll",
    "kind": "CREATURE",
    "camp": "ennemi",
    "difficulte": 250,
    "descripteur": "Troll",
    "effroi": null,
    "gabarit": "2",
    "perception": 15,
    "sens": [
      "vision des ténèbres"
    ],
    "defense": 16,
    "armure": null,
    "bouclier": 0,
    "sante": 110,
    "folie": 1,
    "corruption": 3,
    "attributs": {
      "force": 18,
      "agilite": 10,
      "intellect": 9,
      "volonte": 10
    },
    "vitesse": 8,
    "deplacements": [],
    "immunites": {
      "degats": [],
      "afflictions": []
    },
    "traits": [
      {
        "nom": "Haine",
        "texte": "Au cours du premier round de combat, un troll effectue ses jets d’attaque avec 1 avantage."
      }
    ],
    "attaques": [
      {
        "nom": "Poing",
        "type": "melee",
        "portee": null,
        "bonus": 8,
        "avantages": 3,
        "degats": "4d6",
        "extra20": "Saisir et mordre",
        "allonge": 0,
        "talents": [
          {
            "nom": "Saisir et mordre",
            "texte": "Si la cible est plus petite que le troll, elle subit 4d6 dégâts et tombe à terre dans un espace choisi par le troll à portée de son allonge."
          }
        ]
      }
    ],
    "attaquesSpeciales": [
      {
        "nom": "Double attaque",
        "texte": "Le troll effectue deux attaques avec ses poings."
      }
    ],
    "actionsSpeciales": [],
    "magie": null,
    "finDuRound": [
      {
        "nom": "Pétrifié par la lumière du soleil",
        "texte": "Si un troll est dans une zone éclairée par la lumière du soleil, sa Défense est augmentée de 1 et sa Vitesse est réduite de 2. Ces modifications sont permanentes. Si sa Vitesse tombe à 0, le troll se transforme en statue et meurt."
      },
      {
        "nom": "Régénération",
        "texte": "Le troll soigne 1d6 + 2 dégâts s’il n’est pas neutralisé."
      }
    ],
    "adversaireEpique": false,
    "deuxTetes": false,
    "source": {
      "livre": "LDB",
      "page": 259
    },
    "notes": "Régénération"
  },
  {
    "nom": "Vampire",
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
    "sante": 90,
    "folie": null,
    "corruption": 5,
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
      ]
    },
    "traits": [
      {
        "nom": "Résistance",
        "texte": "Les armes infligent moitié dégâts aux vampires."
      },
      {
        "nom": "Vulnérabilité céleste",
        "texte": "Les sorts Célestes infligent doubles dégâts aux vampires et ces derniers effectuent leurs tests pour s’en protéger avec 1 désavantage."
      },
      {
        "nom": "Peur des divinités",
        "texte": "Un vampire effectue ses jets d’attaque avec 1 désavantage contre une créature portant ou brandissant un symbole sacré."
      },
      {
        "nom": "Apparence humaine",
        "texte": "Un vampire a une apparence humaine jusqu’à ce qu’il subisse des dégâts ou effectue un jet d’attaque ; ses traits se déforment alors pour lui conférer une apparence monstrueuse. Le vampire conserve cette apparence jusqu’à ce qu’il utilise une action pour reprendre sa forme humaine. Tant qu’il semble humain, le vampire perd son trait terrifiant."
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
        "texte": "Le vampire effectue deux attaques avec ses griffes."
      }
    ],
    "actionsSpeciales": [
      {
        "nom": "Absorption de sang",
        "texte": "Le vampire effectue un jet d’attaque de Force contre la Force d’une cible vivante de chair et de sang qu’il a saisie. En cas de succès, la cible subit 3d6 dégâts et elle est fatiguée jusqu’à ce qu’elle se repose. Le vampire soigne la même quantité de dégâts. Si la cible est déjà fatiguée à cause de cet effet, elle doit effectuer un test de Volonté. En cas d’échec, elle est à la place charmée jusqu’à ce qu’elle se repose."
      },
      {
        "nom": "Brume fluide",
        "texte": "Quand le vampire subit des dégâts, il peut utiliser une action déclenchée pour se transformer en brume, voler sur une distance égale à sa Vitesse puis reprendre sa forme normale. Tant qu’il est sous forme de brume, il est immunisé à tous les dégâts, ses déplacements ne déclenchent pas d’attaques gratuites et il peut traverser des ouvertures assez larges pour permettre le passage de l’air ainsi que des espaces occupés par d’autres créatures."
      }
    ],
    "magie": null,
    "finDuRound": [
      {
        "nom": "Brûlé par le soleil",
        "texte": "Le vampire subit 2d6 dégâts s’il se trouve dans une zone éclairée par la lumière du soleil."
      }
    ],
    "adversaireEpique": false,
    "deuxTetes": false,
    "source": {
      "livre": "LDB",
      "page": 259
    }
  },
  {
    "nom": "Ver de Roche",
    "kind": "CREATURE",
    "camp": "ennemi",
    "difficulte": 50,
    "descripteur": "Monstre",
    "effroi": null,
    "gabarit": "2",
    "perception": 11,
    "sens": [
      "aveugle"
    ],
    "defense": 18,
    "armure": null,
    "bouclier": 0,
    "sante": 30,
    "folie": 0,
    "corruption": 0,
    "attributs": {
      "force": 16,
      "agilite": 11,
      "intellect": 5,
      "volonte": 10
    },
    "vitesse": 8,
    "deplacements": [
      "Tunnelier"
    ],
    "immunites": {
      "degats": [],
      "afflictions": [
        "aveugle"
      ]
    },
    "traits": [],
    "attaques": [
      {
        "nom": "Morsure",
        "type": "melee",
        "portee": null,
        "bonus": 6,
        "avantages": 0,
        "degats": "4d6",
        "extra20": "Avaler",
        "allonge": 0,
        "talents": [
          {
            "nom": "Avaler",
            "texte": "Si la cible est plus petite que le ver de roche, elle doit effectuer un test d’Agilité avec 1 désavantage. Si elle le rate, elle est avalée. Une créature avalée est vulnérable, se déplace avec le ver et ne peut percevoir autre chose que ce qui se trouve dans le corps du monstre. À la fin de chaque round, la créature avalée subit 2d6 dégâts à cause des fluides digestifs du ver. Si le ver est neutralisé, il régurgite toutes les créatures qu’il a avalées. Chacune d’elles tombe à terre dans un espace dégagé à 1 m du ver."
          }
        ]
      }
    ],
    "attaquesSpeciales": [
      {
        "nom": "Régurgitation",
        "texte": "Le ver de roche régurgite des fluides digestifs et tout ce qu’il a avalé dans un cône de 5 m de long à partir d’un point qu’il peut atteindre. Tout ce qui se trouve dans la zone subit 6d6 dégâts ou seulement la moitié à condition de réussir un test d’Agilité. Toutes les créatures avalées par le ver avant qu’il ne fasse cette attaque sont expulsées et se retrouvent à terre dans un espace libre à 1 m du ver. Elles effectuent un test d’Agilité contre cette attaque avec 1 désavantage. Une fois qu’un ver de roche a utilisé Régurgitation, il ne peut plus le faire pendant 1 h."
      }
    ],
    "actionsSpeciales": [
      {
        "nom": "Tunnelier",
        "texte": "Le ver de roche se déplace à sa Vitesse à travers la terre, le sable ou toute autre substance ayant une consistance similaire. Il laisse un tunnel de 1 m de diamètre derrière lui."
      }
    ],
    "magie": null,
    "finDuRound": [],
    "adversaireEpique": false,
    "deuxTetes": false,
    "source": {
      "livre": "LDB",
      "page": 260
    },
    "notes": "Gabarit : 2 ou 3"
  },
  {
    "nom": "Vierge Putréfiée",
    "kind": "CREATURE",
    "camp": "ennemi",
    "difficulte": 25,
    "descripteur": "Champignon",
    "effroi": null,
    "gabarit": "1",
    "perception": 14,
    "sens": [
      "aveugle"
    ],
    "defense": 5,
    "armure": null,
    "bouclier": 0,
    "sante": 25,
    "folie": null,
    "corruption": null,
    "attributs": {
      "force": 10,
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
      ]
    },
    "traits": [],
    "attaques": [
      {
        "nom": "Filaments",
        "type": "melee",
        "portee": null,
        "bonus": 0,
        "avantages": 3,
        "degats": "2d6 plus Poison",
        "extra20": null,
        "allonge": 0,
        "talents": [
          {
            "nom": "Poison",
            "texte": "La cible doit effectuer un test de Force. En cas d’échec, elle subit 3d6 dégâts et elle est empoisonnée pendant 1 min. Si la créature est déjà empoisonnée, elle subit à la place 3d6 dégâts supplémentaires. À la fin de chaque round, une cible empoisonnée de cette manière doit effectuer un test de Force. En cas d’échec, elle subit 1d6 dégâts. Après trois succès, la créature se débarrasse de son affliction empoisonné."
          }
        ]
      }
    ],
    "attaquesSpeciales": [
      {
        "nom": "Double attaque",
        "texte": "La vierge effectue deux attaques avec ses filaments."
      },
      {
        "nom": "Écarter le voile",
        "texte": "La vierge putréfiée regarde une cible qui peut la voir jusqu’à portée courte. Elle effectue un jet d’attaque de Volonté contre la Volonté de la cible. En cas de succès, cette dernière obtient 1 en Folie et elle est affaiblie pendant un nombre de rounds égal à son total de Folie ou jusqu’à ce que la vierge putréfiée soit neutralisée. Tant qu’elle est ainsi affaiblie, la créature est aussi ralentie. Une fois que la vierge a utilisé Écarter le voile, elle ne peut plus le faire pendant 1 min."
      }
    ],
    "actionsSpeciales": [],
    "magie": null,
    "finDuRound": [
      {
        "nom": "Spores captivantes",
        "texte": "Une nuée de spores à la douce odeur se répand dans les airs dans un rayon de 10 m autour de la vierge. Chaque créature vivante dans la zone d’effet et qui n’est pas un champignon doit effectuer un test de Force avec 1 désavantage. Chaque créature qui échoue obtient 1 en Folie et est contrainte pendant 1 round."
      }
    ],
    "adversaireEpique": false,
    "deuxTetes": false,
    "source": {
      "livre": "LDB",
      "page": 260
    }
  },
  {
    "nom": "Zombi",
    "kind": "CREATURE",
    "camp": "ennemi",
    "difficulte": 5,
    "descripteur": "Mort-vivant",
    "effroi": "effrayant",
    "gabarit": "1",
    "perception": 10,
    "sens": [
      "vision des ombres"
    ],
    "defense": 9,
    "armure": null,
    "bouclier": 0,
    "sante": 20,
    "folie": null,
    "corruption": null,
    "attributs": {
      "force": 11,
      "agilite": 9,
      "intellect": 6,
      "volonte": 12
    },
    "vitesse": 8,
    "deplacements": [
      "Marche titubante"
    ],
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
        "gain de Folie"
      ]
    },
    "traits": [
      {
        "nom": "Pleine tête",
        "texte": "Quand le total d’un jet d’attaque avec une arme contre un zombi est égal à au moins 20, le zombi subit autant de dégâts que sa Santé au lieu des dégâts normaux de l’arme."
      },
      {
        "nom": "Lent",
        "texte": "Un zombi ne peut utiliser d’actions déclenchées. Quand un zombi prend son tour, à n’importe quel moment du round, il peut soit utiliser une action, soit se déplacer à sa Vitesse."
      }
    ],
    "attaques": [
      {
        "nom": "Morsure",
        "type": "melee",
        "portee": null,
        "bonus": 1,
        "avantages": 1,
        "degats": "1d6 + 1 plus Peste des zombis",
        "extra20": null,
        "allonge": 0,
        "texte": "le zombi effectue son jet d’attaque avec 1 avantage contre la créature saisie.",
        "talents": [
          {
            "nom": "Peste des zombis",
            "texte": "Si la cible est humaine ou une créature similaire à un humain, elle doit effectuer un test de Force. Sur un échec, la créature est malade. Tant qu’elle est malade à cause de cet effet, la cible ne peut soigner ses dégâts et effectue ses tests et ses jets d’attaque avec 1 désavantage. Si elle est neutralisée alors qu’elle est encore infectée par cette maladie, elle meurt instantanément et devient un nouveau zombi 1d6 rounds plus tard. À chaque fois qu’une créature infectée par cette maladie se repose, elle doit effectuer un test de Force. Sur un échec, elle subit un malus de -1d6 à sa Santé. Ce malus perdure jusqu’à ce qu’elle se soit débarrassée de cette affliction. Si ce malus réduit la Santé de la créature à 0 alors qu’elle est encore infectée par cette maladie, elle meurt et devient un zombi 1d6 rounds plus tard. Après trois succès, la créature se débarrasse de son affliction malade."
          }
        ]
      }
    ],
    "attaquesSpeciales": [
      {
        "nom": "Mains agrippantes",
        "texte": "Le zombi effectue un jet d’attaque de Force avec 1 avantage contre l’Agilité d’une cible à portée de son allonge. Si le jet réussit, la cible subit 1d3 dégâts et elle est saisie."
      }
    ],
    "actionsSpeciales": [],
    "magie": null,
    "finDuRound": [
      {
        "nom": "Marche titubante",
        "texte": "Le zombi se déplace de 1d3 mètres vers la créature vivante la plus proche."
      }
    ],
    "adversaireEpique": false,
    "deuxTetes": false,
    "source": {
      "livre": "LDB",
      "page": 261
    },
    "notes": "Gabarit : 1 ou 1/2"
  },
  {
    "nom": "Acolyte du Nouveau Dieu",
    "kind": "CREATURE",
    "camp": "ennemi",
    "difficulte": 5,
    "descripteur": "Humain",
    "effroi": null,
    "gabarit": "1",
    "perception": 10,
    "sens": [],
    "defense": 17,
    "armure": "mailles",
    "bouclier": 2,
    "sante": 20,
    "folie": null,
    "corruption": null,
    "attributs": {
      "force": 13,
      "agilite": 9,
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
        "nom": "Masse d’armes",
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
        "nom": "Prière",
        "texte": "Quand une créature à portée courte de l’acolyte effectue un test ou un jet d’attaque, l’acolyte peut utiliser une action déclenchée pour lui accorder 1 avantage pour ce jet."
      }
    ],
    "magie": {
      "puissance": 2,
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
          "tradition": "vie",
          "nom": "élan de vitalité",
          "utilisations": 1
        },
        {
          "tradition": "theurgie",
          "nom": "condamnation",
          "utilisations": 2
        },
        {
          "tradition": "theurgie",
          "nom": "bénédiction",
          "utilisations": 1
        }
      ]
    },
    "finDuRound": [],
    "adversaireEpique": false,
    "deuxTetes": false,
    "source": {
      "livre": "LDB",
      "page": 261
    },
    "notes": "Gabarit : 1 ou 1/2"
  },
  {
    "nom": "Apprenti Mage",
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
    "sante": 13,
    "folie": null,
    "corruption": null,
    "attributs": {
      "force": 9,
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
        "bonus": 0,
        "avantages": 0,
        "degats": "1d6 + 1",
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
          "tradition": "arcanique",
          "nom": "armure arcanique",
          "utilisations": 2
        },
        {
          "tradition": "arcanique",
          "nom": "bouclier arcanique",
          "utilisations": 1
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
          "tradition": "feu",
          "nom": "projectile de feu",
          "utilisations": 2
        },
        {
          "tradition": "feu",
          "nom": "souffle de feu",
          "utilisations": 1
        },
        {
          "tradition": "protection",
          "nom": "site sécurisé",
          "utilisations": 2
        }
      ]
    },
    "finDuRound": [],
    "adversaireEpique": false,
    "deuxTetes": false,
    "source": {
      "livre": "LDB",
      "page": 261
    },
    "notes": "Gabarit : 1 ou 1/2"
  },
  {
    "nom": "Apprenti Sorcier",
    "kind": "CREATURE",
    "camp": "ennemi",
    "difficulte": 5,
    "descripteur": "Humain",
    "effroi": null,
    "gabarit": "1",
    "perception": 13,
    "sens": [],
    "defense": 11,
    "armure": null,
    "bouclier": 0,
    "sante": 13,
    "folie": null,
    "corruption": null,
    "attributs": {
      "force": 9,
      "agilite": 11,
      "intellect": 13,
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
      }
    ],
    "attaquesSpeciales": [],
    "actionsSpeciales": [],
    "magie": {
      "puissance": 1,
      "sorts": [
        {
          "tradition": "malediction",
          "nom": "maléfice",
          "utilisations": 2
        },
        {
          "tradition": "divination",
          "nom": "indiscrétion",
          "utilisations": 2
        },
        {
          "tradition": "divination",
          "nom": "augure",
          "utilisations": 1
        },
        {
          "tradition": "enchantement",
          "nom": "présence",
          "utilisations": 2
        },
        {
          "tradition": "enchantement",
          "nom": "charme",
          "utilisations": 1
        },
        {
          "tradition": "vie",
          "nom": "soins mineurs",
          "utilisations": 2
        }
      ]
    },
    "finDuRound": [],
    "adversaireEpique": false,
    "deuxTetes": false,
    "source": {
      "livre": "LDB",
      "page": 262
    },
    "notes": "Gabarit : 1 ou 1/2"
  },
  {
    "nom": "Bandit",
    "kind": "CREATURE",
    "camp": "ennemi",
    "difficulte": 1,
    "descripteur": "Humain",
    "effroi": null,
    "gabarit": "1",
    "perception": 10,
    "sens": [],
    "defense": 14,
    "armure": "brigandine",
    "bouclier": 1,
    "sante": 12,
    "folie": null,
    "corruption": null,
    "attributs": {
      "force": 12,
      "agilite": 10,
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
        "nom": "Massue",
        "type": "melee",
        "portee": null,
        "bonus": 2,
        "avantages": 0,
        "degats": "1d6, ou 2d6 contre une cible surprise",
        "extra20": null,
        "allonge": 0
      },
      {
        "nom": "Arc long",
        "type": "distance",
        "portee": "longue",
        "bonus": 0,
        "avantages": 0,
        "degats": "1d6 + 1, ou 2d6 + 1 contre une cible surprise",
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
      "livre": "LDB",
      "page": 262
    },
    "notes": "Gabarit : 1 ou 1/2"
  },
  {
    "nom": "Brigand",
    "kind": "CREATURE",
    "camp": "ennemi",
    "difficulte": 10,
    "descripteur": "Humain",
    "effroi": null,
    "gabarit": "1",
    "perception": 10,
    "sens": [],
    "defense": 15,
    "armure": "brigandine",
    "bouclier": 2,
    "sante": 15,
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
        "degats": "1d6 + 2",
        "extra20": null,
        "allonge": 0
      },
      {
        "nom": "Arbalète",
        "type": "distance",
        "portee": "longue",
        "bonus": 1,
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
      "livre": "LDB",
      "page": 262
    },
    "notes": "Gabarit : 1 ou 1/2"
  },
  {
    "nom": "Cultiste",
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
        "nom": "Folle certitude",
        "texte": "Quand un cultiste effectue un test ou un jet d’attaque, il peut effectuer son jet avec 1 avantage. En cas d’échec, le cultiste subit 1d6 dégâts."
      }
    ],
    "attaques": [
      {
        "nom": "Faucille",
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
      "livre": "LDB",
      "page": 262
    },
    "notes": "Gabarit : 1 ou 1/2"
  },
  {
    "nom": "Haut Cultiste",
    "kind": "CREATURE",
    "camp": "ennemi",
    "difficulte": 50,
    "descripteur": "Humain",
    "effroi": null,
    "gabarit": "1",
    "perception": 14,
    "sens": [],
    "defense": 13,
    "armure": null,
    "bouclier": 0,
    "sante": 50,
    "folie": null,
    "corruption": null,
    "attributs": {
      "force": 11,
      "agilite": 13,
      "intellect": 14,
      "volonte": 8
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
        "bonus": 3,
        "avantages": 0,
        "degats": "1d6 + 1",
        "extra20": null,
        "allonge": 0
      }
    ],
    "attaquesSpeciales": [],
    "actionsSpeciales": [
      {
        "nom": "Sacrifice nécessaire",
        "texte": "Un cultiste situé à portée courte du haut cultiste, et qui est allié avec lui, subit des dégâts égaux à sa Santé. Le haut cultiste récupère une utilisation d’un sort et peut le lancer immédiatement."
      }
    ],
    "magie": {
      "puissance": 2,
      "sorts": [
        {
          "tradition": "interdit",
          "nom": "préjudice",
          "utilisations": 3
        },
        {
          "tradition": "interdit",
          "nom": "soumission",
          "utilisations": 2
        },
        {
          "tradition": "interdit",
          "nom": "occultation de la vision",
          "utilisations": 1
        }
      ]
    },
    "finDuRound": [],
    "adversaireEpique": false,
    "deuxTetes": false,
    "source": {
      "livre": "LDB",
      "page": 262
    },
    "notes": "Gabarit : 1 ou 1/2"
  },
  {
    "nom": "Initié de la Vieille Foi",
    "kind": "CREATURE",
    "camp": "ennemi",
    "difficulte": 5,
    "descripteur": "Humain",
    "effroi": null,
    "gabarit": "1",
    "perception": 10,
    "sens": [],
    "defense": 16,
    "armure": "cuir-bouilli",
    "bouclier": 2,
    "sante": 17,
    "folie": null,
    "corruption": null,
    "attributs": {
      "force": 9,
      "agilite": 12,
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
        "nom": "Cimeterre",
        "type": "melee",
        "portee": null,
        "bonus": 2,
        "avantages": 0,
        "degats": "1d6 + 1",
        "extra20": null,
        "allonge": 0
      }
    ],
    "attaquesSpeciales": [],
    "actionsSpeciales": [
      {
        "nom": "Prière",
        "texte": "Quand une créature à portée courte de l’initié effectue un test ou un jet d’attaque, l’initié peut utiliser une action déclenchée pour lui accorder 1 avantage pour ce jet."
      }
    ],
    "magie": {
      "puissance": 2,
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
          "tradition": "vie",
          "nom": "élan de vitalité",
          "utilisations": 1
        },
        {
          "tradition": "nature",
          "nom": "glands magiques",
          "utilisations": 2
        },
        {
          "tradition": "nature",
          "nom": "prolifération",
          "utilisations": 1
        }
      ]
    },
    "finDuRound": [],
    "adversaireEpique": false,
    "deuxTetes": false,
    "source": {
      "livre": "LDB",
      "page": 263
    },
    "notes": "Gabarit : 1 ou 1/2"
  },
  {
    "nom": "Mercenaires",
    "kind": "CREATURE",
    "camp": "ennemi",
    "difficulte": 10,
    "descripteur": "Humain",
    "effroi": null,
    "gabarit": "1",
    "perception": 10,
    "sens": [],
    "defense": 17,
    "armure": "mailles",
    "bouclier": 2,
    "sante": 20,
    "folie": null,
    "corruption": null,
    "attributs": {
      "force": 13,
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
        "bonus": 3,
        "avantages": 1,
        "degats": "1d6 + 2",
        "extra20": null,
        "allonge": 0
      },
      {
        "nom": "Arbalète",
        "type": "distance",
        "portee": "longue",
        "bonus": 0,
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
      "livre": "LDB",
      "page": 263
    },
    "notes": "Gabarit : 1 ou 1/2"
  },
  {
    "nom": "Patrouilleur",
    "kind": "CREATURE",
    "camp": "ennemi",
    "difficulte": 1,
    "descripteur": "Humain",
    "effroi": null,
    "gabarit": "1",
    "perception": 11,
    "sens": [],
    "defense": 14,
    "armure": "cuir-bouilli",
    "bouclier": 1,
    "sante": 11,
    "folie": null,
    "corruption": null,
    "attributs": {
      "force": 11,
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
      },
      {
        "nom": "Torche",
        "type": "melee",
        "portee": null,
        "bonus": 1,
        "avantages": -1,
        "degats": "1d6 plus 1 de feu",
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
      "livre": "LDB",
      "page": 263
    },
    "notes": "Gabarit : 1 ou 1/2"
  },
  {
    "nom": "Pickpocket",
    "kind": "CREATURE",
    "camp": "ennemi",
    "difficulte": 10,
    "descripteur": "Humain",
    "effroi": null,
    "gabarit": "1",
    "perception": 12,
    "sens": [],
    "defense": 13,
    "armure": "cuir-souple",
    "bouclier": 0,
    "sante": 16,
    "folie": null,
    "corruption": null,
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
        "nom": "Ruse",
        "texte": "Une fois par round, le pickpocket peut effectuer un test ou un jet d’attaque avec 1 avantage."
      }
    ],
    "attaques": [
      {
        "nom": "Petite épée",
        "type": "melee",
        "portee": null,
        "bonus": 2,
        "avantages": 0,
        "degats": "1d6, plus 1d6 si le pickpocket a utilisé 1 avantage grâce à Ruse",
        "extra20": null,
        "allonge": 0
      },
      {
        "nom": "Dague",
        "type": "melee",
        "portee": "courte",
        "bonus": 2,
        "avantages": 0,
        "degats": "1d3, plus 1d6 si le pickpocket a utilisé 1 avantage grâce à Ruse",
        "extra20": null,
        "allonge": 0
      }
    ],
    "attaquesSpeciales": [],
    "actionsSpeciales": [
      {
        "nom": "Menaces",
        "texte": "Le pickpocket utilise une action ou une action déclenchée au cours de son tour pour effectuer un jet d’attaque d’Intellect contre la Volonté d’une créature à portée courte qui peut le voir et l’entendre. En cas de succès, elle est effrayée pendant 1 round. En cas d’échec, la cible est immunisée au talent Menaces de ce pickpocket pendant 24 h."
      }
    ],
    "magie": null,
    "finDuRound": [],
    "adversaireEpique": false,
    "deuxTetes": false,
    "source": {
      "livre": "LDB",
      "page": 263
    },
    "notes": "Gabarit : 1 ou 1/2"
  },
  {
    "nom": "Roturier ou Professionnel",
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
      "livre": "LDB",
      "page": 264
    },
    "notes": "Gabarit : 1 ou 1/2"
  },
  {
    "nom": "Tueur à Gages",
    "kind": "CREATURE",
    "camp": "ennemi",
    "difficulte": 10,
    "descripteur": "Humain",
    "effroi": null,
    "gabarit": "1",
    "perception": 10,
    "sens": [],
    "defense": 12,
    "armure": null,
    "bouclier": 0,
    "sante": 18,
    "folie": null,
    "corruption": null,
    "attributs": {
      "force": 12,
      "agilite": 12,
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
      "livre": "LDB",
      "page": 264
    },
    "notes": "Gabarit : 1 ou 1/2"
  },
  {
    "nom": "Vétéran",
    "kind": "CREATURE",
    "camp": "ennemi",
    "difficulte": 25,
    "descripteur": "Humain",
    "effroi": null,
    "gabarit": "1",
    "perception": 9,
    "sens": [],
    "defense": 17,
    "armure": "mailles",
    "bouclier": 2,
    "sante": 22,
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
      },
      {
        "nom": "Arc long",
        "type": "distance",
        "portee": "longue",
        "bonus": 0,
        "avantages": 1,
        "degats": "2d6 + 1",
        "extra20": null,
        "allonge": 0
      }
    ],
    "attaquesSpeciales": [],
    "actionsSpeciales": [
      {
        "nom": "Musique de combat",
        "texte": "La créature utilise une action ou une action déclenchée à son tour pour jouer de la musique pendant 1 round ; si elle effectue une autre action pendant ce temps, cet effet cesse. Toutes les autres créatures alliées à portée moyenne et qui peuvent l’entendre infligent 1 dégât supplémentaire avec leurs attaques avec des armes."
      }
    ],
    "magie": null,
    "finDuRound": [],
    "adversaireEpique": false,
    "deuxTetes": false,
    "source": {
      "livre": "LDB",
      "page": 264
    },
    "notes": "Gabarit : 1 ou 1/2"
  },
  {
    "nom": "Malery",
    "kind": "CREATURE",
    "camp": "ennemi",
    "difficulte": 5,
    "descripteur": "Humain",
    "effroi": null,
    "gabarit": "1",
    "perception": 8,
    "sens": [],
    "defense": 11,
    "armure": null,
    "bouclier": 0,
    "sante": 15,
    "folie": null,
    "corruption": null,
    "attributs": {
      "force": 15,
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
        "nom": "Poing dodu",
        "type": "melee",
        "portee": null,
        "bonus": 5,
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
      "livre": "LDB",
      "page": 271
    }
  },
  {
    "nom": "Le Rire dans le Puits",
    "kind": "CREATURE",
    "camp": "ennemi",
    "difficulte": 25,
    "descripteur": "Démon",
    "effroi": "terrifiant",
    "gabarit": "1",
    "perception": 13,
    "sens": [
      "vision véritable"
    ],
    "defense": 17,
    "armure": null,
    "bouclier": 0,
    "sante": 20,
    "folie": null,
    "corruption": null,
    "attributs": {
      "force": 16,
      "agilite": 13,
      "intellect": 11,
      "volonte": 15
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
        "gain de Folie"
      ]
    },
    "traits": [
      {
        "nom": "Défense contre les sorts",
        "texte": "Les sorts infligent moitié dégâts aux démons et ces derniers effectuent les tests pour y résister avec 1 avantage. Une créature attaquant un démon avec un sort effectue son jet d’attaque avec 1 désavantage."
      },
      {
        "nom": "Absorption d’humidité",
        "texte": "Les créatures situées dans un rayon de 1 m autour du démon sont assoiffées."
      }
    ],
    "attaques": [
      {
        "nom": "Griffes",
        "type": "melee",
        "portee": null,
        "bonus": 6,
        "avantages": 2,
        "degats": "2d6",
        "extra20": "baiser déshydratant",
        "allonge": 0,
        "talents": [
          {
            "nom": "Baiser déshydratant",
            "texte": "Contre une créature vivante de chair et de sang, le Rire fait un jet d’attaque de Force contre la Force de sa cible. En cas de succès, la victime se dessèche pendant 1 min. À la fin de chaque round, la cible doit réussir un test de Force avec 1 désavantage, sinon elle subit 1d6 dégâts. Une cible neutralisée par ces dégâts meurt, son cadavre n’étant plus qu’une coquille complètement desséchée."
          }
        ]
      }
    ],
    "attaquesSpeciales": [],
    "actionsSpeciales": [
      {
        "nom": "Pas brumeux",
        "texte": "Le Rire utilise une action ou une action déclenchée à son tour pour se changer en brume intangible, se déplacer de sa Vitesse au maximum sans déclencher d’attaque gratuite et redevenir tangible. Lancez un d6. Sur un résultat de 1 à 3, le démon ne peut plus utiliser Pas brumeux pendant 1 min."
      }
    ],
    "magie": null,
    "finDuRound": [],
    "adversaireEpique": false,
    "deuxTetes": false,
    "source": {
      "livre": "LDB",
      "page": 274
    }
  }
]
);
