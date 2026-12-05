// Fichier généré par `node tools/ombre/extraire-sorts-phi.mjs` — ne pas éditer à la main.
// Sorts de Philosophie occulte (PHI) de L'Ombre du Seigneur Démon, extraits de OSD_06_Philosophie_Occulte_web_v0.txt
// (763 sorts des 42 traditions, p. 13-131 ; page imprimée = page PDF - 2).
export const SORTS_PHI = Object.freeze([
  {
    "id": "phi-air-coussin-d-air",
    "nom": "Coussin d’air",
    "tradition": "air",
    "voie": null,
    "type": "utilitaire",
    "rang": 0,
    "conditions": null,
    "cible": null,
    "zone": null,
    "duree": "1 min",
    "dureeNorm": {
      "type": "minutes",
      "n": 1
    },
    "effet": "L’air tourbillonne autour de vos pieds, vous soutenant dans vos déplacements. Pendant la durée du sort, chaque fois que vous vous déplacez en marchant ou en courant, vous ignorez les effets du déplacement en terrain difficile. De plus, vous pouvez traverser des surfaces liquides et des vides, tels que des fosses, comme si vous vous déplaciez sur la terre ferme. En revanche, vous coulez si vous terminez votre déplacement sur une surface liquide, ou vous tombez si vous le terminez au-dessus d’un vide.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 13
    }
  },
  {
    "id": "phi-air-mur-scintillant",
    "nom": "Mur scintillant",
    "tradition": "air",
    "voie": null,
    "type": "utilitaire",
    "rang": 0,
    "conditions": null,
    "cible": null,
    "zone": "Ligne façonnable de 5 m de long, 2 m de haut et 1 m de large, partant d’un point situé à portée courte",
    "duree": "1 min",
    "dureeNorm": {
      "type": "minutes",
      "n": 1
    },
    "effet": "Vous faites chauffer l’air de la zone jusqu’à ce qu’il scintille. L’air miroitant impose 2 désavantages aux jets d’attaque effectués contre les cibles situées derrière la zone d’effet. Une créature située à moins de 3 m du mur ignore l’effet.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 13
    }
  },
  {
    "id": "phi-air-disque-de-vent",
    "nom": "Disque de vent",
    "tradition": "air",
    "voie": null,
    "type": "utilitaire",
    "rang": 1,
    "conditions": null,
    "cible": null,
    "zone": null,
    "duree": "1 min",
    "dureeNorm": {
      "type": "minutes",
      "n": 1
    },
    "effet": "Un mince disque de vent tourbillonne autour de vous, se déplaçant avec vous pendant toute la durée du sort. Il dévie les attaques, vous accordant un bonus de +2 à la Défense. De plus, lorsqu’une créature de Gabarit 1 ou moins vous attaque avec une arme à distance, le disque impose 1 désavantage au jet d’attaque. Les armes de siège et les armes à feu ignorent cet effet. Disque bouclier. Lorsqu’une créature à portée courte est la cible d’une attaque à distance, vous pouvez utiliser une action déclenchée pour imposer 1 désavantage sur le jet d’attaque. Vous perdez les bénéfices du disque jusqu’à la fin du round. Attaque du disque. Vous pouvez utiliser une action, ou une action déclenchée à votre tour, pour utiliser le disque afin d’attaquer une créature à votre portée. Faites un jet d’attaque de Volonté contre l’Agilité de la cible. Sur un succès, le vent frappe la cible pour 1d6 + 1 dégâts. Vous perdez les bénéfices du disque jusqu’à la fin du round.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 13
    }
  },
  {
    "id": "phi-air-vague-de-chaleur",
    "nom": "Vague de chaleur",
    "tradition": "air",
    "voie": null,
    "type": "attaque",
    "rang": 1,
    "conditions": null,
    "cible": null,
    "zone": "Un cône de 3 m de long partant d’un point situé à portée courte",
    "duree": null,
    "dureeNorm": null,
    "effet": "Une vague de chaleur se répand dans la zone, faisant fondre la glace et séchant instantanément les créatures et objets humides qu’elle touche. Une créature dans la zone doit réussir un test de Force ou subir un malus de –3 à la Santé pendant 1 min. Tant qu’une créature a ce malus, elle est fatiguée.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 13
    }
  },
  {
    "id": "phi-air-expiration-explosive",
    "nom": "Expiration explosive",
    "tradition": "air",
    "voie": null,
    "type": "attaque",
    "rang": 2,
    "conditions": null,
    "cible": "Une créature vivante qui respire, à portée courte",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Faites un jet d’attaque de Volonté contre sa Force. Sur un succès, vous chassez violemment l’air des poumons de la cible, lui infligeant 1d6 + 3 dégâts. Une cible qui subit ces dégâts doit également réussir un test de Volonté ou être stupéfaite pendant 1 round.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": "La cible effectue le test de Volonté avec 1 désavantage.",
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 13
    }
  },
  {
    "id": "phi-air-vents-cinglants",
    "nom": "Vents cinglants",
    "tradition": "air",
    "voie": null,
    "type": "utilitaire",
    "rang": 2,
    "conditions": null,
    "cible": null,
    "zone": "Un cône de 5 m de long partant d’un point situé à portée courte",
    "duree": "1 min",
    "dureeNorm": {
      "type": "minutes",
      "n": 1
    },
    "effet": "Des vents violents soufflent dans la zone pendant toute la durée du sort. Elle est considérée comme un terrain difficile. À l’intérieur, le vent disperse automatiquement les vapeurs, le brouillard, la fumée et les gaz, éteint toutes les flammes non protégées et disperse les objets légers qui ne sont pas arrimés, les projetant à quelques mètres de là. Le vent impose 3 désavantages aux attaques à distance effectuées contre des cibles situées dans ou derrière la zone d’effet. Les armes de siège et les armes à feu ignorent cet effet. De plus, les créatures volantes qui se trouvent dans la zone lorsque vous lancez le sort ou qui y entrent ensuite doivent réussir un test de Force avec 1 désavantage ou être déplacées de 1d6 m par rapport à leur point d’origine.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 13
    }
  },
  {
    "id": "phi-air-manteau-d-air",
    "nom": "Manteau d’air",
    "tradition": "air",
    "voie": null,
    "type": "utilitaire",
    "rang": 3,
    "conditions": null,
    "cible": null,
    "zone": null,
    "duree": "1 h",
    "dureeNorm": {
      "type": "heures",
      "n": 1
    },
    "effet": "Un tourbillon de vent continu vous enveloppe. Pour la durée de l’effet, le vent repousse la fumée, le brouillard, les gaz et la vapeur à 1 m de vous et éteint les flammes non protégées dans un rayon de 1 m autour de vous. Lorsque vous êtes sous l’eau, le vent vous fournit de l’air pour que vous puissiez respirer normalement. Lorsque vous tombez, le vent amortit la chute et vous ne subissez que la moitié des dégâts. Enfin, le vent impose 2 désavantages aux jets d’attaque effectués contre vous avec des armes à distance. Les armes de siège, les pistolets et fusils ignorent cet effet.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": {
      "rayonM": 1,
      "familles": [
        "zone"
      ],
      "suit": true
    },
    "source": {
      "livre": "PHI",
      "page": 13
    }
  },
  {
    "id": "phi-air-vents-dechaines",
    "nom": "Vents déchaînés",
    "tradition": "air",
    "voie": null,
    "type": "attaque",
    "rang": 3,
    "conditions": null,
    "cible": null,
    "zone": "Jusqu’à 3 cubes, chacun d’un mètre d’arête, partant de points situés à portée moyenne",
    "duree": "Concentration, jusqu’à 1 min",
    "dureeNorm": {
      "type": "concentration",
      "max": "jusqu’à 1 min"
    },
    "effet": "Des vents violents soufflent dans la zone pendant toute la durée du sort. Ils dispersent automatiquement les vapeurs, le brouillard, la fumée et les gaz, éteint toutes les flammes non protégées et disperse les objets légers qui ne sont pas arrimés, les projetant à quelques mètres de là. De plus, chaque créature de Gabarit 2 ou inférieur qui se trouve dans la zone lorsque vous lancez le sort ou qui y entre avant la fin du sort doit effectuer un test de Force. Une créature subit 2d6 dégâts et tombe à terre en cas d’échec. Sur un succès, elle subit seulement la moitié des dégâts. Lorsque vous utilisez une action pour vous concentrer sur ce sort, vous pouvez déplacer chaque cube sur un maximum de 3 m dans n’importe quelle direction.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 13
    }
  },
  {
    "id": "phi-air-s-envoler",
    "nom": "S’envoler",
    "tradition": "air",
    "voie": null,
    "type": "utilitaire",
    "rang": 4,
    "conditions": null,
    "cible": null,
    "zone": null,
    "duree": "4 h",
    "dureeNorm": {
      "type": "heures",
      "n": 4
    },
    "effet": "Vous bénéficiez d’un bonus de +10 à la Vitesse qui dure toute la durée du sort. Tant que vous disposez de ce bonus, vous pouvez voler.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 13
    }
  },
  {
    "id": "phi-air-suffoquer",
    "nom": "Suffoquer",
    "tradition": "air",
    "voie": null,
    "type": "attaque",
    "rang": 4,
    "conditions": null,
    "cible": "Jusqu’à trois créatures vivantes qui respirent à portée moyenne",
    "zone": null,
    "duree": "1 min",
    "dureeNorm": {
      "type": "minutes",
      "n": 1
    },
    "effet": "Vous éloignez l’air de chaque cible, rendant la respiration difficile. À la fin de chaque round et pendant toute la durée du sort, chaque cible doit effectuer un test de Force avec 2 désavantages. En cas d’échec, une cible subit 1d6 + 2 dégâts et se retrouve fatiguée pendant 1 round. Tant qu’elle est ainsi fatiguée, elle est également ralentie.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 13
    }
  },
  {
    "id": "phi-air-aspiration",
    "nom": "Aspiration",
    "tradition": "air",
    "voie": null,
    "type": "attaque",
    "rang": 5,
    "conditions": null,
    "cible": null,
    "zone": "Une sphère de 5 m de rayon centrée sur un point à portée longue",
    "duree": null,
    "dureeNorm": null,
    "effet": "Vous faites sortir l’air de la zone avec une force incroyable, de sorte qu’il dissipe les vapeurs, le brouillard, la fumée et le gaz de la zone, tout en éteignant toutes les flammes qui s’y trouvent. De plus, chaque créature vivante dans la zone doit réussir un test de Force avec 1 désavantage ou subir 3d6 dégâts et être étourdie pendant 1 round. À la fin du round au cours duquel vous lancez ce sort, l’air dans un rayon de 10 m autour de la zone se précipite pour combler le vide, ramenant éventuellement les vapeurs, le brouillard, la fumée et le gaz dans la zone d’effet. En outre, le vent soudain éteint toutes les flammes dans un rayon de 10 m autour de la zone et attire tous les objets non arrimés de Gabarit 2 ou moins en son sein. Chaque créature située dans un rayon de 10 m autour de la zone effectue ses test de Force avec 2 désavantages. Les créatures en vol font ce jet avec 4 désavantages. Une créature effectue le jet avec 1 avantage pour chaque point de Gabarit au-dessus de 2. En cas d’échec, la créature subit 2d6 dégâts, se déplace de 1d6 + 1 m vers le point d’origine, puis tombe à terre. Sur un succès, la créature ne subit que la moitié des dégâts.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 14
    }
  },
  {
    "id": "phi-air-controle-des-vents",
    "nom": "Contrôle des vents",
    "tradition": "air",
    "voie": null,
    "type": "utilitaire",
    "rang": 5,
    "conditions": null,
    "cible": null,
    "zone": null,
    "duree": "8 h",
    "dureeNorm": {
      "type": "heures",
      "n": 8
    },
    "effet": "Vous prenez le contrôle des vents. Pour la durée du sort, vous gagnez un bonus de +2 à la Vitesse et vous pouvez utiliser l’un des effets suivants. Bourrasque. Vous pouvez utiliser une action, ou une action déclenchée à votre tour, pour lancer le sort rafale (L’Ombre, p. 115) sans dépenser d’utilisation et vous faites le jet d’attaque avec 3 avantages. Vous pouvez lancer ce sort même si vous ne l’avez pas appris. Vents constants. Vous pouvez utiliser une action pour créer un souffle de vent constant qui dure aussi longtemps que vous vous concentrez, jusqu’à ce que le sort prenne fin. Le vent souffle sur une ligne de 10 m sur 30 m de long, dans la direction de votre choix. Dans la zone, le vent disperse toutes les vapeurs, tous les gaz, toutes les fumées et tous les brouillards, éteint toutes les flammes non protégées et disperse les objets légers non arrimés tels que les papiers et les cailloux. Les créatures qui se déplacent contre le vent considèrent la zone comme un terrain difficile. Le vent est suffisamment fort pour gonfler les voiles d’un voilier. Vent porteur. Lorsque vous vous déplacez, vous pouvez utiliser une action déclenchée pour demander aux vents de vous soulever, ce qui vous permet de vous déplacer en volant jusqu’à la fin du round. Si vous n’atterrissez pas sur une surface solide au moment où cet effet se termine, vous tombez. Lorsque vous sautez, vous pouvez utiliser une action déclenchée pour appeler les vents à l’aide. Pendant 1 round, vous considérez que vous disposez de 5 points d’Agilité supplémentaire quant il s’agit de déterminer la distance à laquelle vous pouvez sauter (L’Ombre, p. 47), et vous faites les tests pour sauter avec 3 avantages.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 14
    }
  },
  {
    "id": "phi-air-cacophonie",
    "nom": "Cacophonie",
    "tradition": "air",
    "voie": null,
    "type": "attaque",
    "rang": 6,
    "conditions": null,
    "cible": null,
    "zone": "Un cône de 15 m de long partant d’un point à votre portée",
    "duree": null,
    "dureeNorm": null,
    "effet": "Une onde sonore destructrice se répand dans la zone, infligeant 7d6 dégâts à tout ce qui s’y trouve et le double au verre, à la pierre et aux objets fragiles. Chaque créature présente dans la zone doit faire un test de Force avec 1 désavantage. La créature subit la moitié des dégâts sur un succès. Sur un échec, elle est assourdie pendant 1d6 jours en cas d’échec en plus de subir la totalité des dégâts. Un sort de Vie de rang 4 ou plus peut supprimer l’affliction assourdi.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 14
    }
  },
  {
    "id": "phi-air-vol-de-masse",
    "nom": "Vol de masse",
    "tradition": "air",
    "voie": null,
    "type": "utilitaire",
    "rang": 6,
    "conditions": null,
    "cible": "Jusqu’à dix créatures dans votre champ de vision à portée courte",
    "zone": null,
    "duree": "1 h",
    "dureeNorm": {
      "type": "heures",
      "n": 1
    },
    "effet": "Pour la durée, chaque cible gagne un bonus de +2 à la Vitesse et peut voler.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 15
    }
  },
  {
    "id": "phi-air-chute-libre",
    "nom": "Chute libre",
    "tradition": "air",
    "voie": null,
    "type": "attaque",
    "rang": 7,
    "conditions": null,
    "cible": "Jusqu’à dix créatures ou objets non arrimés à portée longue.",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Chaque créature doit effectuer un test de Force. Une créature de Gabarit 1/2 ou moins fait le jet avec 3 désavantages. Une créature de Gabarit 2 ou plus fait le jet avec 1 avantage plus 1 autre par point de Gabarit supérieur à 2. Si le jet de la cible est un échec, vous la lancez à 5d6 + 20 m de haut. Une fois à cette hauteur, elle tombe et subit les dégâts normaux lorsqu’elle heurte le sol (L’Ombre, p. 38). Si une créature peut voler, elle ne tombe pas, sauf si elle est incapable de bouger. Une cible qui heurte une surface solide avant d’avoir parcouru toute la distance de la phase d’ascension subit 1d6 dégâts plus 1d6 dégâts pour chaque tranche de 5 m qu’elle n’a pas parcouru. Ensuite, elle tombe.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 15
    }
  },
  {
    "id": "phi-air-comme-le-vent",
    "nom": "Comme le vent",
    "tradition": "air",
    "voie": null,
    "type": "utilitaire",
    "rang": 8,
    "conditions": null,
    "cible": null,
    "zone": null,
    "duree": "Concentration, jusqu’à 1 h",
    "dureeNorm": {
      "type": "concentration",
      "max": "jusqu’à 1 h"
    },
    "effet": "Vous et tout ce que vous portez et transportez prenez la forme d’une tornade rugissante de Gabarit 3, qui acquiert toutes les caractéristiques suivantes. Lorsque le sort prend fin, vous et tout ce que vous portez et transportez reprenez votre forme normale, apparaissant n’importe où dans l’espace que vous occupiez auparavant sous la forme de la tornade. Aveugle. Vous vous fiez à d’autres sens que la vue pour percevoir votre environnement et vous pouvez localiser avec précision chaque créature et chaque objet situé à portée longue. Les créatures situées dans cette zone ne peuvent pas se cacher vis-à-vis de vous et vous ignorez les désavantages imposés par l’obscurcissement sur les jets effectués pour percevoir quelque chose. Vous n’êtes pas soumis à l’affliction aveuglé. Rapide comme le vent Vous gagnez un bonus de +10 à la Vitesse et vous pouvez voler. Immunité aux dégâts de maladie et de poison ; aveuglé, étourdi, assourdi, malade, fatigué, effrayé, immobilisé, empoisonné, à terre, ralenti, stupéfait. Résilience. Vous subissez la moitié des dégâts venant des armes. Amorphe Vous pouvez franchir librement des ouvertures suffisamment larges pour permettre le passage de l’air et vous pouvez traverser des espaces occupés par d’autres créatures. Vents assourdissants Les créatures sont assourdies tant qu’elles se trouvent à portée courte. Vents déchaînés Lorsque vous entrez dans un espace occupé par une créature, celle-ci doit effectuer un test de Force avec 1 désavantage. Elle subit 3d6 + 2 dégâts et tombe à terre en cas d’échec. Sur un succès, elle subit seulement la moitié des dégâts. Une créature ne peut pas effectuer ce test plus d’une fois par round, quel que soit le nombre de fois où vous entrez dans son espace.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 15
    }
  },
  {
    "id": "phi-air-le-nom-du-vent",
    "nom": "Le nom du vent",
    "tradition": "air",
    "voie": null,
    "type": "utilitaire",
    "rang": 9,
    "conditions": null,
    "cible": null,
    "zone": null,
    "duree": "1 h",
    "dureeNorm": {
      "type": "heures",
      "n": 1
    },
    "effet": "Vous prononcez le nom secret du vent et accédez à son pouvoir. Pendant cette durée, vous pouvez lancer des sorts de l’Air de rang 3 ou inférieur que vous avez appris sans dépenser d’utilisation. De plus, vous pouvez lancer n’importe quel sort de l’Air de rang 0, que vous l’ayez appris ou non.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 15
    }
  },
  {
    "id": "phi-air-fureur-des-cieux",
    "nom": "Fureur des cieux",
    "tradition": "air",
    "voie": null,
    "type": "attaque",
    "rang": 10,
    "conditions": null,
    "cible": "Un point au sol situé dans un espace à ciel ouvert situé au maximum à une distance extrême",
    "zone": null,
    "duree": "Concentration, jusqu’à 1 min",
    "dureeNorm": {
      "type": "concentration",
      "max": "jusqu’à 1 min"
    },
    "effet": "Une énorme tornade apparaît dans le ciel et descend jusqu’à toucher la cible. Elle fait 200 m de diamètre là où elle touche le sol et forme un entonnoir pouvant atteindre 1d6 x 100 m de hauteur. À la fin de chaque tour, la tornade se déplace de 50 m en ligne droite dans la direction de votre choix. Pendant la durée du sort, tout ce qui se trouve dans l’espace de la tornade ou qui y pénètre subit 8d6 dégâts. Une créature ou un objet ne peut subir ces dégâts qu’une seule fois par round, quel que soit le nombre de fois où elle ou il entre dans la tornade. Lorsqu’une créature subit ces dégâts, elle doit effectuer un test de Force avec 1 désavantage (3 si elle vole). En cas d’échec, elle est happée par la tornade. Cette dernière a une Force effective de 20. Les objets non arrimés sont automatiquement entraînés dans son espace. Les objets détruits par les dégâts de la tornade, tels que les structures et les arbres, sont également entraînés dans son espace. Lorsque le sort prend fin, tous les débris à l’intérieur de la tornade tombent au sol, le transformant en terrain difficile dans son espace et dans un rayon de 200 m jusqu’à ce qu’ils soient déblayés. Toute créature se trouvant dans la tornade tombe de 10d6 m de haut. Effet secondaire. Vous devez faire un test de Volonté avec 5 désavantages. Sur un échec, 1d6 + 3 génies du vent hostiles apparaissent dans des espaces choisis par le MJ à moins de 10 m de vous. Ils vous attaquent, vous et vos compagnons, au prochain tour disponible et se battent jusqu’à la mort.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 15
    }
  },
  {
    "id": "phi-alchimie-flechette-venimeuse",
    "nom": "Fléchette venimeuse",
    "tradition": "alchimie",
    "voie": null,
    "type": "utilitaire",
    "rang": 0,
    "conditions": "Vous devez disposer d’une trousse d’alchimiste et d’au moins une fléchette.",
    "cible": null,
    "zone": null,
    "duree": "Jusqu’à ce que vous terminiez un repos",
    "dureeNorm": {
      "type": "autre",
      "texte": "Jusqu’à ce que vous terminiez un repos"
    },
    "effet": "Lorsque vous lancez ce sort, vous devez vous concentrer pendant 1 min, durant laquelle vous utilisez votre trousse d’alchimiste pour concocter un poison spécial et l’appliquer à un maximum de cinq fléchettes. Lorsque vous terminez, chaque fléchette à laquelle vous avez appliqué du poison est imprégnée de magie qui persiste toute la durée du sort ou jusqu’à ce que la fléchette soit utilisée pour effectuer une attaque. Une créature qui tient une fléchette peut l’utiliser pour attaquer et effectue le jet d’attaque avec 1 avantage. Une créature touchée par une fléchette doit réussir un test de Force ou subir 1d3 + 1 dégâts dus au poison de la fléchette et être empoisonnée pendant 1 min",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 16
    }
  },
  {
    "id": "phi-alchimie-preservation",
    "nom": "Préservation",
    "tradition": "alchimie",
    "voie": null,
    "type": "utilitaire",
    "rang": 0,
    "conditions": "Vous devez disposer d’une trousse d’alchimiste",
    "cible": "Un objet de Gabarit 1 ou inférieur à portée",
    "zone": null,
    "duree": "10 jours",
    "dureeNorm": {
      "type": "autre",
      "texte": "10 jours"
    },
    "effet": "Vous préparez un onguent spécial à partir de votre trousse d’alchimiste et vous l’appliquez sur la cible. Pendant durée du sort, la cible ne pourrit pas, ne se décompose pas et ne s’abîme pas. Elle subit la moitié des dégâts quelle que soit leur source. Si la cible est un objet qui peut être revêtu, la qualité protectrice s’applique à l’objet et non à celui qui le porte : même si on enduit une armure de plates, l’onguent transmet toutes ses qualités à l’armure, mais le porteur continue à subir les dégâts normalement. Si vous étalez la substance sur un automate sous forme d’objet, celui-ci reste protégé par le sort jusqu’à ce qu’il reprenne sa forme de créature ou jusqu’à ce que le sort prenne fin. Enfin, si la cible est un cadavre, la magie l’empêche d’être transformé en mort-vivant.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 16
    }
  },
  {
    "id": "phi-alchimie-bouteille-incendiaire",
    "nom": "Bouteille incendiaire",
    "tradition": "alchimie",
    "voie": null,
    "type": "attaque",
    "rang": 1,
    "conditions": "Vous devez disposer d’une trousse d’alchimiste",
    "cible": "Jusqu’à trois petits récipients vides, pouvant contenir du liquide, situés à votre portée",
    "zone": null,
    "duree": "Jusqu’à ce que vous terminiez un repos ; voir l’effet",
    "dureeNorm": {
      "type": "autre",
      "texte": "Jusqu’à ce que vous terminiez un repos ; voir l’effet"
    },
    "effet": "Lorsque vous lancez ce sort, vous devez vous concentrer pendant 1 min, durant laquelle vous préparez une substance volatile grâce à votre trousse d’alchimiste. Lorsque vous avez terminé, vous remplissez chaque récipient avec la substance, qui conserve sa puissance pendant toute la durée du sort ou jusqu’à ce que quelqu’un l’utilise. Une créature qui tient le récipient peut utiliser une action pour le lancer sur un point à portée courte. Si ce point est sur une créature, le lanceur doit réussir un jet d’attaque d’Agilité contre l’Agilité de la créature. S’il échoue, la bouteille atterrit à un point situé à moins de 1d3 m de la créature visée, dans une direction choisie par le MJ. Lorsque la bouteille heurte une surface solide, elle se brise et la substance qu’elle contenait explose dans un rayon de 2 m centré sur le point d’impact. Les flammes de l’explosion infligent 1d6 dégâts à tout ce qui se trouve dans cette zone. Les objets inflammables qui subissent ces dégâts prennent feu. Une créature se trouvant dans la zone de l’explosion doit faire un test d’Agilité. Elle subit la moitié des dégâts sur un succès et prend feu en cas d’échec. Une créature enflammée subit 1d6 dégâts à cause du feu à la fin de chaque round jusqu’à ce qu’il soit éteint.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 16
    }
  },
  {
    "id": "phi-alchimie-brouillard-puant",
    "nom": "Brouillard puant",
    "tradition": "alchimie",
    "voie": null,
    "type": "attaque",
    "rang": 2,
    "conditions": null,
    "cible": "Un point à portée moyenne",
    "zone": null,
    "duree": "1 min",
    "dureeNorm": {
      "type": "minutes",
      "n": 1
    },
    "effet": "Vous lancez une petite perle de liquide sur la cible. Si vous choisissez un point d’impact situé sur une créature, vous devez réussir un jet d’attaque d’Intellect contre son Agilité. Sinon, la perle atterrit à un point situé à moins de 1d3 m de la créature, dans une direction choisie par le MJ. Lorsque la perle heurte une surface solide, elle se brise et le liquide qu’elle contient se transforme en un brouillard nauséabond qui se répand dans un rayon de 5 m centré sur le point d’impact. Le brouillard reste en place pendant toute la durée du sort. Il obscurcit partiellement la zone, et toute créature vivante qui se trouve là au moment où il forme ou qui y entre doit faire un test de Force avec 1 désavantage. En cas d’échec, elle est affaiblie tant qu’elle reste dans le brouillard et pendant 1 min une fois sortie. Sur un succès, elle est immunisée contre les effets du brouillard. Une créature fait ce jet une fois par round seulement, quel que soit le nombre de fois où elle entre dans le brouillard.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 16
    }
  },
  {
    "id": "phi-alchimie-contact-corrosif",
    "nom": "Contact corrosif",
    "tradition": "alchimie",
    "voie": null,
    "type": "utilitaire",
    "rang": 2,
    "conditions": null,
    "cible": null,
    "zone": null,
    "duree": "1 min",
    "dureeNorm": {
      "type": "minutes",
      "n": 1
    },
    "effet": "Une substance orange et gélatineuse recouvre votre main et reste en place pendant toute la durée du sort. Vous pouvez porter une attaque à mains nues, en remplaçant l’attribut que vous utilisez habituellement pour ces attaques par l’Intellect lorsque vous lancez le sort puis à chaque fois que vous utilisez une action à cet effet. Si vous obtenez un succès contre une créature ou contre un objet fait de matériaux organiques comme le bois, l’os ou la chair, la cible de l’attaque subit 2d6 dégâts supplémentaires à cause de la substance corrosive enduisant votre main.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 16
    }
  },
  {
    "id": "phi-alchimie-nappe-d-huile",
    "nom": "Nappe d’huile",
    "tradition": "alchimie",
    "voie": null,
    "type": "attaque",
    "rang": 2,
    "conditions": null,
    "cible": null,
    "zone": "Cercle d’un rayon de 5 m centré sur un point du sol à portée courte",
    "duree": "10 min",
    "dureeNorm": {
      "type": "minutes",
      "n": 10
    },
    "effet": "Une pluie d’huile s’abat sur toute la zone. Elle est extrêmement glissante et la transforme en terrain difficile. Une fois par round, lorsqu’une créature se déplace sur une surface de cette zone autrement qu’en rampant ou tente de s’y mettre debout, elle doit réussir un test d’Agilité avec 3 désavantages ou tomber à terre. Toute créature qui tente de ramasser un objet dans l’huile doit réussir un test d’Agilité avec 3 désavantages. En cas d’échec, l’objet lui échappe et atterrit à 1d3 m dans une direction aléatoire. L’huile est inflammable. Si un objet de la zone subit des dégâts de feu, la zone entière s’enflamme et brûle pendant 1d6 min, remplissant l’air d’une fumée âcre. La fumée obscurcit fortement la zone, et toute créature qui respire et se trouve là doit réussir un test de Force ou subir 1d6 dégâts. De plus, à la fin de chaque round, le feu inflige 1d6 dégâts à tout ce qui se trouve dans sa zone d’effet. Une fois le feu éteint, l’huile disparaît.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 16
    }
  },
  {
    "id": "phi-alchimie-mannequins",
    "nom": "Mannequins",
    "tradition": "alchimie",
    "voie": null,
    "type": "utilitaire",
    "rang": 3,
    "conditions": "Vous devez disposer d’une trousse d’alchimiste",
    "cible": "Un pain d’argile de Gabarit 1",
    "zone": null,
    "duree": "Voir l’effet",
    "dureeNorm": {
      "type": "autre",
      "texte": "Voir l’effet"
    },
    "effet": "Lorsque vous lancez ce sort, vous devez vous concentrer pendant 5 min. Pour chaque minute passée concentré, vous façonnez une très petite créature artificielle contrainte (voir p. 136) à partir de la cible La créature artificielle demeure jusqu’à ce que vous lanciez à nouveau ce sort ou que le mannequin soit détruit. Tant qu’il reste au moins une créature artificielle, vous pouvez utiliser une action pour percevoir le monde au travers des sens de toute créature artificielle active qui se trouve à portée longue. Lorsque vous percevez les choses ainsi, vous êtes aveuglé et assourdi vis-à-vis de l’espace que vous occupez, mais vous voyez et entendez normalement depuis l’espace de la créature artificielle. Vous pouvez utiliser une action déclenchée à tout moment pour mettre fin à cet effet.",
    "declenche": null,
    "sacrifice": "Vous pouvez utiliser une action et dépenser une utilisation de ce sort pour faire exploser chaque mannequin créé par ce sort dans un rayon de 1 m centré sur un point de l’espace du mannequin. Il subit des dégâts égaux à sa Santé, ce qui le détruit, et tout ce qui se trouve dans la zone subit 1d6 + 1 dégâts dus aux débris volants. Chaque créature dans la zone doit effectuer un test d’Agilité. Elle ne subit que la moitié des dégâts sur un succès.",
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 17
    }
  },
  {
    "id": "phi-alchimie-souffle-empoisonne",
    "nom": "Souffle empoisonné",
    "tradition": "alchimie",
    "voie": null,
    "type": "attaque",
    "rang": 3,
    "conditions": "Vous devez disposer d’une trousse d’alchimiste",
    "cible": null,
    "zone": "Un cône de 5 m de long ayant pour origine un point de l’espace que vous occupez",
    "duree": null,
    "dureeNorm": null,
    "effet": "Vous buvez une dose de fluides nocifs stockés dans votre trousse d’alchimiste, puis vous les crachez dans la zone concernée dans une gerbe de postillons. La substance empoisonnée vous inflige 1d6 dégâts et chaque créature présente dans la zone doit effectuer un test de Force. Sur un échec, une créature subit 4d6 dégâts de poison et reste empoisonnée pendant 1 h. Elle subit seulement la moitié des dégâts sur un succès.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 17
    }
  },
  {
    "id": "phi-alchimie-concocter-le-feudu-dragon",
    "nom": "Concocter le feudu dragon",
    "tradition": "alchimie",
    "voie": null,
    "type": "utilitaire",
    "rang": 4,
    "conditions": "Vous devez disposer d’une trousse d’alchimiste",
    "cible": "Un petit récipient en argile, capable de contenir un liquide, situé à votre portée",
    "zone": null,
    "duree": "Jusqu’à ce que vous terminiez un repos ; voir l’effet",
    "dureeNorm": {
      "type": "autre",
      "texte": "Jusqu’à ce que vous terminiez un repos ; voir l’effet"
    },
    "effet": "Lorsque vous lancez ce sort, vous devez vous concentrer pendant 1 min, durant laquelle vous mélangez des ingrédients tirés de votre trousse d’alchimiste. Lorsque vous terminez, vous remplissez la cible d’une substance volatile qui conserve sa puissance pour la durée du sort ou jusqu’à ce qu’elle soit utilisée. Une créature qui tient le récipient peut utiliser une action pour lancer la bouteille de feu du dragon vers un point à portée courte, où elle atterrit. Si le lanceur choisit un point sur une créature, il doit réussir un jet d’attaque d’Agilité contre l’Agilité de la créature. Sur un succès, la bouteille touche la créature ; sur un échec, elle atterrit dans un rayon de 1d3 m autour du point spécifié, dans une direction choisie par le MJ. Lorsque le récipient heurte une surface solide, il se brise et libère une substance gluante enflammée qui menace de recouvrir tout ce qui se trouve dans un hémisphère de 4 m de rayon. Une créature qui réussit un test d’Agilité évite cette substance. Tout ce qui est recouvert par le feu du dragon subit 2d6 dégâts et s’enflamme. Une créature enflammée subit 1d6 dégâts à cause du feu à la fin de chaque round jusqu’à ce qu’il soit éteint. Les flammes de la substance brûlent pendant 1 min. Il est impossible de les étouffer par des moyens ordinaires et elles brûlent même lorsqu’elles sont immergées dans un liquide. Une créature peut utiliser une action pour gratter la substance avec un objet, qui s’enflamme alors s’il est inflammable. Une fois que le feu du dragon s’est consumé, il laisse derrière lui un feu ordinaire qui s’éteint par des moyens normaux.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 17
    }
  },
  {
    "id": "phi-alchimie-reanimer-un-cadavre",
    "nom": "Réanimer un cadavre",
    "tradition": "alchimie",
    "voie": null,
    "type": "utilitaire",
    "rang": 4,
    "conditions": "Vous devez disposer d’une trousse d’alchimiste",
    "cible": "Une créature morte de Gabarit 1 situé à votre portée",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Lorsque vous lancez ce sort, vous devez vous concentrer pendant 1 min, durant laquelle vous utilisez votre trousse pour injecter des ingrédients étranges dans le corps de la cible. Une fois la manipulation finie, vous rendez la vie à la créature avec des dégâts égaux à sa vitesse de guérison. Chaque fois que la cible termine un repos, elle doit faire un test de Volonté avec 3 désavantages. Sur un échec, elle gagne 1d6 Folie et subit un malus de –3 à sa valeur d’Intellect (minimum 0). Si l’Intellect de la cible tombe à 0, elle se transforme en un monstre hostile (L’Ombre, p. 248) de son Gabarit, ne conservant aucune de ses statistiques d’origine, et attaque dès le prochain tour disponible. Si la cible obtient trois succès sur les tests de Volonté, elle supprime le malus à l’Intellect et n’a plus à effectuer de test de Volonté.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 17
    }
  },
  {
    "id": "phi-alchimie-enfanter-un-limon",
    "nom": "Enfanter un limon",
    "tradition": "alchimie",
    "voie": null,
    "type": "utilitaire",
    "rang": 5,
    "conditions": null,
    "cible": null,
    "zone": "Cube de 2 m d’arête, partant d’un point situé à portée moyenne",
    "duree": "1 min",
    "dureeNorm": {
      "type": "minutes",
      "n": 1
    },
    "effet": "Vous projetez une gouttelette gélatineuse sur un point situé sur une surface solide à l’intérieur de la zone d’effet. À la fin du round, la gouttelette s’agrandit pour devenir un limon de Gabarit 3 (L’Ombre, p. 244) qui reste en place pour la durée du sort ou jusqu’à ce qu’il soit détruit.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 18
    }
  },
  {
    "id": "phi-alchimie-transformation-monstrueuse",
    "nom": "Transformation monstrueuse",
    "tradition": "alchimie",
    "voie": null,
    "type": "utilitaire",
    "rang": 5,
    "conditions": "Vous devez disposer d’une trousse d’alchimiste",
    "cible": "Une seringue ou un petit flacon pouvant contenir du liquide, situé à votre portée",
    "zone": null,
    "duree": "8 h ou jusqu’à utilisation",
    "dureeNorm": {
      "type": "autre",
      "texte": "8 h ou jusqu’à utilisation"
    },
    "effet": "Lorsque vous lancez ce sort, vous devez vous concentrer pendant 1 min, durant laquelle vous mélangez des ingrédients pour remplir la cible d’une substance transformatrice qui conserve son efficacité pendant toute la durée du sort. Toute créature vivante tenant une seringue contenant la substance peut utiliser une action pour s’injecter volontairement la substance ou l’injecter à une autre créature vivante et consentante. La créature qui tient la seringue doit réussir un jet d’attaque d’Agilité contre l’Agilité de la cible pour lui injecter le produit si cette dernière n’est pas consentante. Si la substance est à l’intérieur d’une bouteille, une créature vivante qui la tient peut utiliser une action pour la consommer ou l’administrer à une créature vivante sans défense ou inconsciente. À la fin du round au cours duquel une créature reçoit une injection ou consomme la substance, elle se transforme en un monstre énorme (L’Ombre, p. 248) doté du trait effrayant et reste sous cette forme pendant 1 h ou jusqu’à ce qu’elle soit neutralisée. Tant qu’elle est transformée, la créature remplace ses statistiques par celles de sa nouvelle forme. Lorsque l’effet prend fin, la créature reprend sa forme normale et reçoit 1d3 Folie.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 18
    }
  },
  {
    "id": "phi-alchimie-preparer-une-potion-de-longevite",
    "nom": "Préparer une potion de longévité",
    "tradition": "alchimie",
    "voie": null,
    "type": "utilitaire",
    "rang": 6,
    "conditions": "Vous devez avoir un trousse d’alchimiste et des ingrédients rares d’une valeur de 10 co",
    "cible": "Un récipient capable de contenir du liquide et situé à votre portée.",
    "zone": null,
    "duree": "1 an ou jusqu’à utilisation complète",
    "dureeNorm": {
      "type": "autre",
      "texte": "1 an ou jusqu’à utilisation complète"
    },
    "effet": "Lorsque vous lancez ce sort, vous devez vous concentrer pendant 1 h, au cours de laquelle vous mélangez les ingrédients. Lorsque vous avez terminé, vous dépensez les ingrédients rares et le récipient se remplit d’un puissant élixir qui conserve son efficacité pendant toute la durée du sort. Toute créature tenant le récipient peut utiliser une action pour consommer son contenu. À la fin du round au cours duquel la créature boit le liquide, elle rajeunit de 1d3 catégories d’âge (voir le tableau suivant). Le liquide n’a aucun effet sur les créatures immortelles. Si une créature devient plus jeune qu’un enfant, elle disparaît, laissant derrière elle un embryon sur une surface solide à l’intérieur de l’espace qu’elle occupait. Cet embryon meurt 1d3 rounds plus tard. Âge Enfant Adolescent Jeune adulte Adulte Adulte d’âge moyen Catégories d’âge Effets Réduit de moitié le Gabarit et la vitesse de la créature, –3 à la Force Réduit de moitié le Gabarit de la créature, –2 à la Force — — — Adulte âgé Vénérable adulte –1 Force –2 Vitesse, –2 Force Après avoir créé la potion, vous devez faire un test d’Intellect avec 3 désavantages. En cas d’échec, votre catégorie d’âge augmente d’un cran.",
    "declenche": null,
    "sacrifice": "Vous pouvez utiliser une action et dépenser une utilisation de ce sort pour lancer le sort pierre philosophale (Compagnon du Seigneur Démon p. 39).",
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 18
    }
  },
  {
    "id": "phi-alchimie-solvant-universel",
    "nom": "Solvant universel",
    "tradition": "alchimie",
    "voie": null,
    "type": "utilitaire",
    "rang": 6,
    "conditions": "Vous devez avoir un trousse d’alchimiste et des ingrédients rares d’une valeur de 5 co",
    "cible": "Un récipient spécialement traité d’une valeur de 5 co, capable de contenir du liquide et situé à votre portée.",
    "zone": null,
    "duree": "8 h ou jusqu’à utilisation",
    "dureeNorm": {
      "type": "autre",
      "texte": "8 h ou jusqu’à utilisation"
    },
    "effet": "Lorsque vous lancez ce sort, vous devez vous concentrer pendant 1 min, le temps de mélanger les ingrédients. Lorsque vous avez terminé, vous dépensez les ingrédients et remplissez la cible d’un acide puissant qui conserve son efficacité pendant toute la durée du sort. Toute créature tenant le récipient peut utiliser une action pour en déverser le contenu ou le jeter sur un point situé à portée courte. Si le point est sur une créature, le lanceur doit réussir un jet d’attaque d’Agilité contre son Agilité pour la toucher. Sinon, le récipient atterrit en un point situé à moins de 1d3 m de la cible de l’attaque, dans une direction choisie par le MJ. Si le détenteur du récipient déverse l’acide sur une créature vulnérable ou inconsciente ou sur un objet de Gabarit 1 ou inférieur, la créature ou l’objet subit des dégâts égaux à sa Santé et se dissout dans une flaque de liquide nauséabond. S’il s’agit d’un objet plus grand, l’acide dissout un cube de 1 m d’arête de cet objet. Une créature qui tient le récipient peut utiliser une action pour le lancer sur un point à portée courte, où il atterrit. Si le lanceur choisit un point sur une créature, il doit réussir un jet d’attaque d’Agilité contre l’Agilité de la créature. Le récipient touche la créature en cas de succès. Sur un échec, il atterrit dans un rayon de 1d3 m autour d’elle, dans une direction choisie par le MJ. Dès que le récipient heurte une surface solide, il se brise et projette l’acide mortel sur tout ce qui se trouve à moins d’un mètre du point d’impact. Les objets de Gabarit 1 ou inférieur et les créatures immobilisées, stupéfaites, vulnérables ou inconscientes dans la zone subissent des dégâts égaux à leur Santé et se dissolvent comme décrit précédemment. Les objets et créatures plus grands subissent 10d6 dégâts. Toute créature ne souffrant pas d’une des afflictions listées peut éviter l’acide en réussissant un test d’Agilité.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 18
    }
  },
  {
    "id": "phi-alchimie-prometheen",
    "nom": "Prométhéen",
    "tradition": "alchimie",
    "voie": null,
    "type": "utilitaire",
    "rang": 7,
    "conditions": "Vous devez avoir au moins 3 Corruption",
    "cible": "Un monceau de bouts de corps humanoïdes",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Lorsque vous lancez ce sort, choisissez entre créer un prométhéen ou commander un prométhéen. CRÉER UN PROMÉTHÉEN Condition. Vous devez avoir une trousse d’alchimiste et des ingrédients exotiques d’une valeur de 1 000 co Lorsque vous lancez ce sort, vous devez vous concentrer pendant 24 h, au cours desquelles vous travaillez avec votre trousse d’alchimiste, dépensant les ingrédients exotiques et assemblant le corps du prométhéen à partir des morceaux de cadavre. À la fin de cette période, vous créez un nouveau prométhéen (L’Ombre, p. 255), que vous contraignez pendant 24 h. Ensuite, il se montre hostile envers vous. Après avoir créé un prométhéen, vous devez faire un test de Force avec 3 désavantages. En cas d’échec, vous gagnez 2d6 Folie et vous réduisez votre Volonté de 1 en permanence. Pour chaque prométhéen que vous créez après le premier, vous faites le jet avec 1 désavantage supplémentaire. COMMANDER UN PROMÉTHÉEN Cible. Un prométhéen à portée courte Effectuez un jet d’attaque d’Intellect contre la Volonté de la cible. Sur un succès, le prométhéen est contraint jusqu’à ce que vous vous reposiez. En cas d’échec, le prométhéen devient hostile à votre égard et vous attaque au prochain tour disponible",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 18
    }
  },
  {
    "id": "phi-alchimie-transmutation",
    "nom": "Transmutation",
    "tradition": "alchimie",
    "voie": null,
    "type": "utilitaire",
    "rang": 8,
    "conditions": "Vous devez avoir une trousse d’alchimiste et des ingrédients exotiques d’une valeur de 1 co",
    "cible": "Un objet de Gabarit 1 ou inférieur situé à votre portée et qui n’est ni magique ni affecté par la magie",
    "zone": null,
    "duree": "Permanente",
    "dureeNorm": {
      "type": "autre",
      "texte": "Permanente"
    },
    "effet": "Lorsque vous lancez ce sort, vous devez vous concentrer pendant 10 min, pendant lesquelles vous utilisez votre trousse d’alchimiste et appliquez les ingrédients sur la cible en les dépensant. Lorsque vous avez terminé, elle se transforme en un matériau différent sans changer de Gabarit ni de forme. Par exemple, vous pouvez transformer un jeu de barres de fer en barres de bois ou une solide porte en chêne en une fragile porte en verre. Si vous lancez ce sort pour transformer un objet en or ou en pierre précieuse, la valeur totale de l’objet transformé ne peut dépasser 500 co. Effet secondaire. Effectuez un test de Volonté avec 4 désavantages. Sur un échec, vous gagnez 3d6 Folie et subissez un malus de –10 à la Santé qui dure 1 mois, 1 jour et 1 h.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 19
    }
  },
  {
    "id": "phi-alchimie-golem",
    "nom": "Golem",
    "tradition": "alchimie",
    "voie": null,
    "type": "utilitaire",
    "rang": 10,
    "conditions": "Vous devez avoir une trousse d’alchimiste et des ingrédients exotiques d’une valeur de 5 000 co",
    "cible": "Un bloc d’argile de Gabarit 3",
    "zone": null,
    "duree": "Permanente",
    "dureeNorm": {
      "type": "autre",
      "texte": "Permanente"
    },
    "effet": "Lorsque vous lancez ce sort, vous devez vous concentrer pendant 24 h, au cours desquelles vous travaillez avec votre trousse d’alchimiste, dépensant les ingrédients et façonnant un corps à partir du bloc d’argile. De plus, vous devez inscrire trois règles à l’intérieur de la tête du golem. À vous de choisir lesquelles, mais elles doivent limiter l’activité du golem d’une manière ou d’une autre. Lorsque vous avez terminé, vous créez un golem (L’Ombre, p. 236). Le golem vous considère comme son maître et obéit aux ordres que vous lui donnez, à condition que ces ordres n’enfreignent pas les règles que vous avez gravées en lui. Nul besoin d’action pour donner un ordre au golem et cela peut se faire à tout moment. Effet secondaire. Effectuez un test de Volonté avec 5 désavantages. En cas d’échec, vous gagnez 3d6 Folie. Si cela vous rend dément, vous ne pourrez plus jamais lancer ce sort. Le golem devient alors hostile à toutes les créatures jusqu’à ce qu’il soit détruit.",
    "declenche": null,
    "sacrifice": "Vous pouvez utiliser une action et dépenser une utilisation de ce sort pour lancer le sort alchimie rapide.",
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 19
    }
  },
  {
    "id": "phi-alchimie-alchimie-rapide",
    "nom": "Alchimie rapide",
    "tradition": "alchimie",
    "voie": null,
    "type": "utilitaire",
    "rang": 9,
    "conditions": "Vous devez disposer d’une trousse d’alchimiste",
    "cible": "Jusqu’à dix récipients capables de contenir du liquide et situés à votre portée",
    "zone": null,
    "duree": "1 semaine ; voir l’effet",
    "dureeNorm": {
      "type": "autre",
      "texte": "1 semaine ; voir l’effet"
    },
    "effet": "Lorsque vous lancez ce sort, vous devez vous concentrer pendant 1 min, au cours de laquelle vous préparez rapidement différentes potions magiques (une par récipient). Vous devez connaître la formule de toute potion que vous créez. La valeur totale de ces potions ne peut excéder 50 co. Les potions conservent leur efficacité pendant toute la durée du sort ou jusqu’à ce qu’elles soient consommées.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 19
    }
  },
  {
    "id": "phi-alteration-deformer-la-chair",
    "nom": "Déformer la chair",
    "tradition": "alteration",
    "voie": null,
    "type": "attaque",
    "rang": 0,
    "conditions": null,
    "cible": "Une créature vivante de chair et de sang située à votre portée",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Faites un jet d’attaque de Volonté contre l’Agilité de la cible. Sur un succès, vous touchez la cible et lui infligez 1d6 dégâts dus à la torsion et à la déformation de sa chair.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": "La cible est également affaiblie pendant 1 round.",
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 20
    }
  },
  {
    "id": "phi-alteration-liberer-le-potentiel",
    "nom": "Libérer le potentiel",
    "tradition": "alteration",
    "voie": null,
    "type": "utilitaire",
    "rang": 0,
    "conditions": null,
    "cible": "Une créature à votre portée",
    "zone": null,
    "duree": "1 round",
    "dureeNorm": {
      "type": "rounds",
      "n": 1
    },
    "effet": "Vous touchez la cible. Pendant la durée du sort, la cible effectue tous ses jets d’attaque et ses tests avec 2 avantages.",
    "declenche": "À votre tour, vous pouvez utiliser une action déclenchée pour lancer ce sort, mais il accorde alors un seul avantage.",
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 20
    }
  },
  {
    "id": "phi-alteration-difformite",
    "nom": "Difformité",
    "tradition": "alteration",
    "voie": null,
    "type": "attaque",
    "rang": 1,
    "conditions": null,
    "cible": "Une créature vivante de chair et de sang située à votre portée",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Faites un jet d’attaque de Volonté contre l’Agilité de la cible. Sur un succès, vous touchez la cible et remodelez son corps pour lui donner une apparence hideuse qui dure 1 min ou jusqu’à ce qu’elle soit neutralisée. Elle subit 1d6 + 2 dégâts dus à la transformation et, jusqu’à la fin de l’effet, elle est affaiblie et possède le trait effrayant.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": "La cible subit 2d6 dégâts supplémentaires.",
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 20
    }
  },
  {
    "id": "phi-alteration-voler-l-audition",
    "nom": "Voler l’audition",
    "tradition": "alteration",
    "voie": null,
    "type": "attaque",
    "rang": 1,
    "conditions": null,
    "cible": "Une créature vivante de chair et de sang située à votre portée",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Faites un jet d’attaque de Volonté contre l’Agilité de la cible. En cas de succès, vous touchez la cible et faites exploser ses oreilles. Elle subit 1d6 + 3 dégâts et se trouve assourdie pendant 1 min. Tant qu’elle est ainsi assourdie, vous effectuez vos jets de Perception impliquant l’ouïe avec 2 avantages.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": "La cible subit 1d6 dégâts supplémentaires et l’affliction assourdi dure 1 h.",
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 20
    }
  },
  {
    "id": "phi-alteration-revitaliser",
    "nom": "Revitaliser",
    "tradition": "alteration",
    "voie": null,
    "type": "utilitaire",
    "rang": 2,
    "conditions": null,
    "cible": "Une créature à votre portée",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Vous touchez la cible. Si elle souffre d’un malus à la Santé, vous le supprimez. Sinon, elle soigne un montant de dégâts égal à sa vitesse de guérison.",
    "declenche": null,
    "sacrifice": "Vous pouvez utiliser une action et dépenser une utilisation de ce sort pour soigner un montant de dégâts égal au double de votre vitesse de guérison.",
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 20
    }
  },
  {
    "id": "phi-alteration-voler-la-vue",
    "nom": "Voler la vue",
    "tradition": "alteration",
    "voie": null,
    "type": "attaque",
    "rang": 2,
    "conditions": null,
    "cible": "Une créature vivante dotée de la vue située à votre portée",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Faites un jet d’attaque de Volonté contre l’Agilité de la cible. Sur un succès, vous touchez la cible et ses organes visuels s’opacifient, ce qui la rend aveuglée pendant 1 min. Tant qu’elle est ainsi aveuglée, vous effectuez tous vos jets de Perception basés sur la vue avec 1 avantage.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": "L’affliction aveuglé dure 1 h.",
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 20
    }
  },
  {
    "id": "phi-alteration-elasticite",
    "nom": "Élasticité",
    "tradition": "alteration",
    "voie": null,
    "type": "utilitaire",
    "rang": 3,
    "conditions": null,
    "cible": "Une créature à votre portée",
    "zone": null,
    "duree": "1 h",
    "dureeNorm": {
      "type": "heures",
      "n": 1
    },
    "effet": "Vous touchez la cible et lui donnez une flexibilité incroyable. Pour la durée du sort, elle augmente son allonge de 2 m et gagne un bonus de +4 à la Vitesse. De plus, chaque fois qu’un effet devrait la faire tomber à terre, elle peut faire un jet d’Agilité avec 1 avantage. Sur un succès, elle ne se retrouve pas à terre.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 20
    }
  },
  {
    "id": "phi-alteration-voler-la-force",
    "nom": "Voler la force",
    "tradition": "alteration",
    "voie": null,
    "type": "attaque",
    "rang": 3,
    "conditions": null,
    "cible": "Une créature vivante à votre portée",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Faites un jet d’attaque de Volonté contre l’Agilité de la cible. En cas de succès, vous touchez la cible et puisez dans sa force pour augmenter votre propre puissance physique. La cible est fatiguée pendant 1 min. Tant qu’elle est ainsi fatiguée, elle inflige des dégâts réduits de moitié avec toutes ses attaques en mêlée avec une arme et à toutes les attaques à l’arme de jet. Jusqu’à la fin de cet effet, vous effectuez tous vos jets de Force avec 1 avantage et vos attaques en mêlée avec une arme et vos attaque avec une arme de jet infligent 1d6 dégâts supplémentaires.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": "La cible est également ralentie jusqu’à ce qu’elle ne soit plus fatiguée.",
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 20
    }
  },
  {
    "id": "phi-alteration-excroissances-ignobles",
    "nom": "Excroissances ignobles",
    "tradition": "alteration",
    "voie": null,
    "type": "attaque",
    "rang": 4,
    "conditions": "Vous devez avoir au moins 2 Corruption",
    "cible": "Une créature vivante de chair et de sang située à votre portée",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Faites un jet d’attaque de Volonté contre l’Agilité de la cible. En cas de succès, vous touchez la cible. Elle subit 2d6 dégâts suite àla maladie que vous lui inoculez et devient malade pendant 1 min. Tant qu’elle est ainsi malade, des nodules et des excroissances horribles apparaissent sur tout son corps. Jusqu’à la fin de l’effet, à la fin de chaque round, elle doit effectuer un test de Force avec 1 désavantage. En cas d’échec, elle subit 1d6 + 1 dégâts dus à la maladie. Si la cible est neutralisée alors qu’elle est sous l’effet de ce sort, elle meurt et les excroissances explosent, aspergeant les environs d’un ichor nauséabond dans un rayon de 3 m.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": "La cible subit 3d6 dégâts supplémentaires.",
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 21
    }
  },
  {
    "id": "phi-alteration-renforcer-la-sante",
    "nom": "Renforcer la santé",
    "tradition": "alteration",
    "voie": null,
    "type": "utilitaire",
    "rang": 4,
    "conditions": null,
    "cible": "Une créature à votre portée",
    "zone": null,
    "duree": "1 h",
    "dureeNorm": {
      "type": "heures",
      "n": 1
    },
    "effet": "Vous touchez la cible et, pour la durée du sort, elle bénéficie d’un bonus de +20 à la Santé. Tant qu’elle bénéficie de ce bonus, elle ne subit jamais de dégâts de maladie ou de poison, et elle est immunisée contre les afflictions malade et empoisonné. Si la cible souffrait d’une telle afflictions lorsque vous avez lancé le sort, ses effets sont supprimés jusqu’à la fin du sort.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 21
    }
  },
  {
    "id": "phi-alteration-diminuer",
    "nom": "Diminuer",
    "tradition": "alteration",
    "voie": null,
    "type": "attaque",
    "rang": 5,
    "conditions": null,
    "cible": "Une créature à votre portée",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Effectuez un jet d’attaque de Volonté avec 1 avantage contre l’Agilité de la cible. En cas de succès, vous touchez la cible, ce qui la diminue dans tous les domaines pendant 1 min. Tant qu’elle est diminuée, elle effectue tous ses tests et jets d’attaque avec 3 désavantages tandis que les créatures qui l’attaquent effectuent leurs jets d’attaque avec 3 avantages.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": "La cible doit également réussir un test de Force ou subir 4d6 dégâts dus au traumatisme causé à son corps par ce sort.",
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 21
    }
  },
  {
    "id": "phi-alteration-resistance",
    "nom": "Résistance",
    "tradition": "alteration",
    "voie": null,
    "type": "utilitaire",
    "rang": 5,
    "conditions": null,
    "cible": "Une créature à votre portée",
    "zone": null,
    "duree": "1 h",
    "dureeNorm": {
      "type": "heures",
      "n": 1
    },
    "effet": "Vous touchez la cible. Pendant la durée du sort, elle subit la moitié des dégâts quelle que soit leur source.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 21
    }
  },
  {
    "id": "phi-alteration-animation-suspendue",
    "nom": "Animation suspendue",
    "tradition": "alteration",
    "voie": null,
    "type": "utilitaire",
    "rang": 6,
    "conditions": null,
    "cible": "Une créature consentante ou inconsciente située à votre portée",
    "zone": null,
    "duree": "1 an",
    "dureeNorm": {
      "type": "autre",
      "texte": "1 an"
    },
    "effet": "Vous touchez la cible et la placez dans un état d’animation suspendue qui persiste toute la durée du sort. Une cible dans cet état ne peut pas utiliser d’actions ni se déplacer, ne perçoit pas son environnement ni le passage du temps et est immunisée contre tous les dégâts et afflictions. Permanence Vous devez lancer ce sort sur la même cible chaque jour pendant 1 an et 1 jour.",
    "declenche": null,
    "sacrifice": "Vous pouvez utiliser une action et dépenser une utilisation de ce sort pour lancer le sort résistance .",
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 21
    }
  },
  {
    "id": "phi-alteration-vol-de-capacites",
    "nom": "Vol de capacités",
    "tradition": "alteration",
    "voie": null,
    "type": "utilitaire",
    "rang": 6,
    "conditions": null,
    "cible": "Une créature à votre portée",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Faites un jet d’attaque de Volonté contre l’Agilité de la cible. Sur un succès, vous la touchez et lui infligez un malus de –5 aux quatre attributs, mais ce malus n’affecte pas les caractéristiques dérivées de ces attributs. Si le malus réduit l’une des valeurs de la cible à 0, elle subit des dégâts égaux à sa Santé. Le malus persiste 1 min. Jusqu’à sa fin, vous bénéficiez d’un bonus de +5 à vos valeurs de Force et d’Agilité (maximum 20). Le bonus ne modifie pas votre Santé ni votre Défense.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 21
    }
  },
  {
    "id": "phi-alteration-reveiller-le-geant",
    "nom": "Réveiller le géant",
    "tradition": "alteration",
    "voie": null,
    "type": "utilitaire",
    "rang": 7,
    "conditions": null,
    "cible": "Une créature à votre portée",
    "zone": null,
    "duree": "1 h",
    "dureeNorm": {
      "type": "heures",
      "n": 1
    },
    "effet": "Vous touchez la cible et la faites grandir, ainsi que tout ce qu’elle porte et transporte, jusqu’à atteindre une taille gigantesque pour la durée du sort. Le Gabarit de la cible devient 10 s’il était inférieur. Si le Gabarit de la cible change, elle bénéficie d’un bonus de +80 à la Santé et de +4 à la Vitesse. Notez que l’augmentation de Gabarit des armes de la cible augmente également le montant des dégâts qu’elles infligent en fonction du nouveau Gabarit de la créature (L’Ombre, p. 102). Si l’espace occupé par la cible n’est pas assez grand pour accueillir son nouveau Gabarit, elle subit 10d6 dégâts et le sort prend fin immédiatement.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 21
    }
  },
  {
    "id": "phi-alteration-gain-de-puissance",
    "nom": "Gain de puissance",
    "tradition": "alteration",
    "voie": null,
    "type": "utilitaire",
    "rang": 8,
    "conditions": null,
    "cible": "Une créature",
    "zone": null,
    "duree": "1 h",
    "dureeNorm": {
      "type": "heures",
      "n": 1
    },
    "effet": "Vous touchez la cible, lui conférant un bonus de +2 à la Puissance (maximum 10) pour la durée du sort. La cible dépense les utilisations de sorts supplémentaires obtenues grâce à l’augmentation de Puissance avant ses utilisations normales. Une fois que vous avez lancé ce sort, faites un test de Volonté avec 4 désavantages. En cas d’échec, vous subissez un malus de –1 à la Puissance qui dure 1 h.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 21
    }
  },
  {
    "id": "phi-alteration-monstruosites-malefiques",
    "nom": "Monstruosités maléfiques",
    "tradition": "alteration",
    "voie": null,
    "type": "attaque",
    "rang": 9,
    "conditions": null,
    "cible": null,
    "zone": "Un cône de 20 m de long partant d’un point situé à votre portée",
    "duree": null,
    "dureeNorm": null,
    "effet": "La magie se répand dans la zone, obligeant chaque créature qui s’y trouve à faire un test de Force avec 1 désavantage. En cas d’échec, une créature est stupéfaite pendant 1 min. Une créature stupéfaite subit une transformation hideuse. Une créature qui n’est pas affectée par ce sort et voit ses victimes se transformer doit faire un test de Volonté avec 1 désavantage. Sur un succès, la créature est immunisée contre cet aspect du sort jusqu’à ce qu’elle se repose ; en cas d’échec, elle reçoit 1 Folie. Si une créature stupéfaite subit des dégâts, elle se débarrasse de l’affliction et n’est plus affectée par ce sort. Une créature qui reste stupéfaite pendant la minute entière se transforme en monstre (L’Ombre, p. 248) de son Gabarit, sans conserver ses souvenirs ni ses statistiques d’origine. À vous de décider de l’apparence du monstre. La transformation est permanente. Effet secondaire. Vous devez faire un test de Volonté avec 4 désavantages. En cas d’échec, vous gagnez 1d3 Corruption.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 21
    }
  },
  {
    "id": "phi-alteration-demi-dieu",
    "nom": "Demi-dieu",
    "tradition": "alteration",
    "voie": null,
    "type": "utilitaire",
    "rang": 10,
    "conditions": null,
    "cible": "Une créature à votre portée",
    "zone": null,
    "duree": "8 h",
    "dureeNorm": {
      "type": "heures",
      "n": 8
    },
    "effet": "Vous touchez la cible et lui accordez tous les avantages suivants pour la durée du sort : • Les valeurs de Force, d’Agilité, d’Intellect et de Volonté de la cible passent à 20, et ses valeurs de Défense et de Perception à 25. • Elle gagne un bonus de +50 à la Santé. • Elle ne peut pas gagner de Folie. • Elle subit la moitié des dégâts quelle que soit leur source. Lorsque le sort prend fin, la cible doit effectuer un test de Force avec 5 désavantages. Sur un succès, elle est fatiguée pendant 1d6 + 1 jours. Si elle était déjà fatiguée, elle subit un malus de –3d6 à la Santé. En cas d’échec, la cible subit un malus à la Santé égal à la moitié de sa valeur de Santé. Si le total du jet est inférieur ou égal à 0, la cible subit un montant de dégâts égal à sa Santé. Les malus issus de ce sort durent 1 semaine et 1 jour. Effet secondaire. Vous devez réussir un test de Volonté avec 5 désavantages ou subir un malus de –1d6 à la Puissance qui dure 1 semaine et 1 jour.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 21
    }
  },
  {
    "id": "phi-ame-force-de-volonte",
    "nom": "Force de volonté",
    "tradition": "ame",
    "voie": null,
    "type": "utilitaire",
    "rang": 0,
    "conditions": null,
    "cible": null,
    "zone": null,
    "duree": "1 min",
    "dureeNorm": {
      "type": "minutes",
      "n": 1
    },
    "effet": "Pendant la durée du sort, chaque fois que vous devriez faire un jet d’attaque ou un test en utilisant le modificateur d’un attribut ou d’une caractéristique autre que la Volonté, vous pouvez faire le jet en utilisant votre modificateur de Volonté à la place. Déclenché. Lorsque vous devriez faire un jet d’attaque ou un test en utilisant le modificateur d’un attribut ou d’une caractéristique autre que votre Volonté, vous pouvez utiliser une action déclenchée pour lancer ce sort et utiliser votre modificateur de Volonté à la place.",
    "declenche": "Lorsqu’une créature devrait faire un jet d’attaque contre l’un de vos attributs ou caractéristiques autres que votre Volonté, vous pouvez utiliser une action déclenchée pour ajouter un bonus égal à votre modificateur de Volonté à l’attribut attaqué.",
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 22
    }
  },
  {
    "id": "phi-ame-frappe-ciblee",
    "nom": "Frappe ciblée",
    "tradition": "ame",
    "voie": null,
    "type": "utilitaire",
    "rang": 0,
    "conditions": null,
    "cible": null,
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Effectuez un coup à mains nues contre une créature à votre portée. Vous pouvez utiliser la Volonté à la place de l’attribut que vous utiliseriez normalement. Vous faites le jet d’attaque avec 1 avantage et l’attaque inflige 1d6 dégâts supplémentaires.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 22
    }
  },
  {
    "id": "phi-ame-feuille-au-vent",
    "nom": "Feuille au vent",
    "tradition": "ame",
    "voie": null,
    "type": "utilitaire",
    "rang": 1,
    "conditions": null,
    "cible": null,
    "zone": null,
    "duree": "1 min",
    "dureeNorm": {
      "type": "minutes",
      "n": 1
    },
    "effet": "Pour la durée du sort, vous disposez d’un bonus de +4 à la Vitesse et vous ignorez les effets dus au déplacement en terrain difficile, même si vous grimpez ou nagez. Si vous avez le trait volant, le bonus passe à +8.",
    "declenche": null,
    "sacrifice": "Vous pouvez utiliser une action et dépenser une utilisation de ce sort pour vous déplacer au maximum de votre Vitesse. Ce déplacement ne déclenche pas d’attaques gratuites.",
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 22
    }
  },
  {
    "id": "phi-ame-protection-de-l-ame",
    "nom": "Protection de l’âme",
    "tradition": "ame",
    "voie": null,
    "type": "utilitaire",
    "rang": 1,
    "conditions": null,
    "cible": null,
    "zone": null,
    "duree": "1 min",
    "dureeNorm": {
      "type": "minutes",
      "n": 1
    },
    "effet": "Vous imposez 1 désavantage à tous les jets d’attaque contre vous et vous faites vos tests pour résister aux attaques avec 1 avantage pour la durée du sort.",
    "declenche": "Lorsque vous êtes la cible d’une attaque, vous pouvez utiliser une action déclenchée pour imposer 4 désavantages au jet d’attaque déclencheur.",
    "sacrifice": "Vous pouvez utiliser une action et dépenser une utilisation de ce sort pour soigner des dégâts égaux à la moitié de votre vitesse de guérison.",
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 22
    }
  },
  {
    "id": "phi-ame-d-ame-a-ame",
    "nom": "D’âme à âme",
    "tradition": "ame",
    "voie": null,
    "type": "utilitaire",
    "rang": 2,
    "conditions": null,
    "cible": null,
    "zone": null,
    "duree": "1 h",
    "dureeNorm": {
      "type": "heures",
      "n": 1
    },
    "effet": "Vous accordez vos sens de façon à détecter la présence ou l’absence de toute créature dotée d’une âme à portée moyenne. Si une telle créature vous est cachée, le sort vous révèle son emplacement. De plus, vos jets d’attaque contre les créatures qui ont une âme ignorent les désavantages dus à l’obscurcissement.",
    "declenche": null,
    "sacrifice": "Vous pouvez utiliser une action et dépenser une utilisation de ce sort pour toucher une créature située à votre portée et dotée d’une âme. Tant que vous vous concentrez, jusqu’à 1 min, vous et cette créature pouvez communiquer, d’âme à âme, même si vous ne partagez pas de langue commune et même si la créature ne connaît aucune langue.",
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 22
    }
  },
  {
    "id": "phi-ame-renverser-la-montagne",
    "nom": "Renverser la montagne",
    "tradition": "ame",
    "voie": null,
    "type": "utilitaire",
    "rang": 2,
    "conditions": null,
    "cible": null,
    "zone": null,
    "duree": "1 min",
    "dureeNorm": {
      "type": "minutes",
      "n": 1
    },
    "effet": "Vous effectuez tous vos tests et jets d’attaque de Force avec un nombre d’avantages égal à votre modificateur de Volonté (minimum 1) pour la durée du sort.",
    "declenche": "Lorsqu’une créature de votre Gabarit ou plus effectue une attaque de mêlée contre vous, vous pouvez utiliser une action déclenchée pour lancer ce sort. Effectuez un jet d’attaque de Force avec un nombre d’avantages égal à votre modificateur de Volonté contre la Force de la créature déclencheur. Sur un succès, l’attaque de la créature déclencheur est automatiquement un échec, la créature subit 2d6 dégâts et se fait projeter sur 1d6 m dans la direction de votre choix avant de tomber à terre.",
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 22
    }
  },
  {
    "id": "phi-ame-frissons-de-l-ame",
    "nom": "Frissons de l’âme",
    "tradition": "ame",
    "voie": null,
    "type": "attaque",
    "rang": 3,
    "conditions": null,
    "cible": null,
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Effectuez un coup à mains nues contre une créature à votre portée. Si elle a une âme, vous faites le jet d’attaque avec 3 avantages et vous pouvez substituer la Volonté à l’attribut que vous utiliseriez normalement. Sur un succès, la créature subit également 2d6 dégâts supplémentaires et devient étourdie pendant 1 min. À la fin de chaque round, une créature ainsi étourdie peut faire un test de Volonté avec 1 désavantage. Sur un succès, elle se débarrasse de l’affliction. Si la créature n’a pas d’âme, votre attaque lui inflige à la place 4d6 dégâts supplémentaires.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": "Augmentez les dégâts supplémentaires de 2d6.",
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 22
    }
  },
  {
    "id": "phi-ame-transe-introspective",
    "nom": "Transe introspective",
    "tradition": "ame",
    "voie": null,
    "type": "utilitaire",
    "rang": 3,
    "conditions": null,
    "cible": null,
    "zone": null,
    "duree": "1 min",
    "dureeNorm": {
      "type": "minutes",
      "n": 1
    },
    "effet": "Vous entrez en transe pendant la durée du sort. Vous êtes alors vulnérable et immobilisé. À la fin de la durée, vous guérissez de tous vos dégâts et vous pouvez vous débarrasser de l’affliction malade ou empoisonné.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 23
    }
  },
  {
    "id": "phi-ame-apaiser-l-ame",
    "nom": "Apaiser l’âme",
    "tradition": "ame",
    "voie": null,
    "type": "utilitaire",
    "rang": 4,
    "conditions": null,
    "cible": "Une créature à votre portée",
    "zone": null,
    "duree": "1 h",
    "dureeNorm": {
      "type": "heures",
      "n": 1
    },
    "effet": "Vous touchez la cible, lui retirant les afflictions charmé, contraint et effrayé et l’immunisant contre ces afflictions pour la durée du sort. De plus, faites un jet d’attaque de Volonté contre l’Intellect de la cible. Sur un succès, vous lui retirez 1 Folie.",
    "declenche": null,
    "sacrifice": "Lorsqu’une créature attaque votre Intellect, votre Volonté ou votre Perception, ou que vous devriez faire un test d’Intellect, de Volonté ou de Perception, vous pouvez utiliser une action déclenchée et dépenser une utilisation de ce sort pour imposer 3 désavantages sur le jet d’attaque déclencheur ou vous accorder 3 avantages sur le test déclencheur. Ensuite, retirez-vous 1 Folie.",
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 23
    }
  },
  {
    "id": "phi-ame-transe-d-excellence",
    "nom": "Transe d’excellence",
    "tradition": "ame",
    "voie": null,
    "type": "utilitaire",
    "rang": 4,
    "conditions": null,
    "cible": null,
    "zone": null,
    "duree": "1 min",
    "dureeNorm": {
      "type": "minutes",
      "n": 1
    },
    "effet": "Vous entrez dans une transe sereine qui persiste toute la durée du sort. Lorsque vous êtes en transe, vous êtes immunisé contre les afflictions suivantes : endormi, aveuglé, charmé, contraint, étourdi, assourdi, malade, fatigué, effrayé, saisi, immobilisé, affaibli, empoisonné, ralenti et stupéfait, et vous subissez la moitié des dégâts quelle que soit leur source. Chaque fois que vous subissez des dégâts, vous devez réussir un jet de Volonté ou le sort prend fin immédiatement.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 23
    }
  },
  {
    "id": "phi-ame-deconcerter-l-ame",
    "nom": "Déconcerter l’âme",
    "tradition": "ame",
    "voie": null,
    "type": "utilitaire",
    "rang": 5,
    "conditions": null,
    "cible": null,
    "zone": null,
    "duree": "8 h",
    "dureeNorm": {
      "type": "heures",
      "n": 8
    },
    "effet": "Pour la durée du sort, vous devenez invisible pour les créatures qui ont une âme et partiellement obscurci pour celles qui n’en ont pas. Lorsque vous attaquez avec une arme, un sort ou un talent, vous devez réussir un test de Volonté ou la cible de votre attaque devient immunisée contre les effets de cette utilisation du sort.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 23
    }
  },
  {
    "id": "phi-ame-dissonance-des-ames",
    "nom": "Dissonance des âmes",
    "tradition": "ame",
    "voie": null,
    "type": "attaque",
    "rang": 5,
    "conditions": null,
    "cible": null,
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Effectuez un coup à mains nues contre une créature à votre portée. Si la créature a une âme, vous effectuez le jet d’attaque avec 3 avantages et vous pouvez substituer la Volonté à l’attribut que vous utiliseriez normalement. Sur un succès, la créature gagne également 1d3 Folie et est stupéfaite pendant un nombre de rounds égal à son total de Folie. A la fin de chaque round, une créature stupéfaite par ce sort peut faire un test de Volonté avec 2 désavantages. La créature gagne 1d3 Folie en cas d’échec. Elle se débarrasse de l’affliction stupéfait en cas de succès. Une créature qui devient démente après avoir cumulé de la Folie ainsi subit des dégâts égaux à sa Santé. Si la créature n’a pas d’âme, votre attaque lui inflige à la place 5d6 dégâts supplémentaires.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": "La créature subit également 2d6 dégâts supplémentaires.",
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 23
    }
  },
  {
    "id": "phi-ame-devenir-l-ame",
    "nom": "Devenir l’âme",
    "tradition": "ame",
    "voie": null,
    "type": "utilitaire",
    "rang": 6,
    "conditions": null,
    "cible": null,
    "zone": null,
    "duree": "4 h",
    "dureeNorm": {
      "type": "heures",
      "n": 4
    },
    "effet": "Pendant toute la durée du sort, les dégâts des armes que vous subissez sont réduits de moitié et vos attaques infligent des dégâts réduits de moitié. Vous pouvez vous déplacer en volant, et vous pouvez traverser des objets solides et d’autres créatures. Enfin, vous ne tenez pas compte des effets dus au déplacement en terrain difficile. Si le sort prend fin et que vous vous trouvez dans un espace occupé par une créature ou un objet, vous et la créature ou l’objet subissez chacun 5d6 dégâts. Une créature qui subirait ces dégâts peut faire un test d’Agilité avec 2 désavantages. Sur un succès, elle réduit les dégâts qui deviennent de 0.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 24
    }
  },
  {
    "id": "phi-ame-rappel-des-vies-anterieures",
    "nom": "Rappel des vies antérieures",
    "tradition": "ame",
    "voie": null,
    "type": "utilitaire",
    "rang": 6,
    "conditions": null,
    "cible": null,
    "zone": null,
    "duree": "Jusqu’à ce que vous terminiez un repos",
    "dureeNorm": {
      "type": "autre",
      "texte": "Jusqu’à ce que vous terminiez un repos"
    },
    "effet": "Vous gagnez 1d6 professions aléatoires pour la durée du sort. Pour chaque profession acquise ainsi, vous gagnez 2 souvenirs, qui disparaissent lorsqu’ils sont utilisés ou lorsque le sort prend fin. Lorsque vous devez faire un jet d’attaque ou un test, vous pouvez dépenser un souvenir pour faire le jet avec 3 avantages. Vous pouvez également dépenser un souvenir à tout moment pour poser au MJ une question à laquelle il est possible de répondre par oui ou par non. Il doit répondre à votre question en toute sincérité.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 24
    }
  },
  {
    "id": "phi-ame-deplacer-l-ame",
    "nom": "Déplacer l’âme",
    "tradition": "ame",
    "voie": null,
    "type": "attaque",
    "rang": 7,
    "conditions": null,
    "cible": null,
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Effectuez un coup à mains nues contre une créature à votre portée. Si la créature a une âme, vous effectuez le jet d’attaque avec 3 avantages et vous pouvez substituer la Volonté à l’attribut que vous utiliseriez normalement. Sur un succès, la créature gagne également 2d6 Folie. Au lieu d’être effrayée par ce gain de Folie, la créature tombe à terre inconsciente pendant un nombre de rounds égal à son total de Folie, tandis que son âme est forcée de quitter son corps. Cette âme reste suspendue dans les airs, luttant pour réintégrer son corps, ce qu’elle fait à la fin de l’effet. Si le gain de Folie rend la créature démente, elle subit des dégâts égaux à sa Santé et son âme s’enfonce au Royaume des morts ou en Enfer. Si la créature n’a pas d’âme, votre attaque lui inflige à la place 7d6 dégâts supplémentaires. Effet secondaire. Vous devez faire un jet de Volonté avec 3 désavantages. En cas d’échec, vous gagnez 1d6 Folie et 1 Corruption.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 24
    }
  },
  {
    "id": "phi-ame-projection-astrale",
    "nom": "Projection astrale",
    "tradition": "ame",
    "voie": null,
    "type": "utilitaire",
    "rang": 8,
    "conditions": null,
    "cible": null,
    "zone": null,
    "duree": "Concentration",
    "dureeNorm": {
      "type": "concentration",
      "max": ""
    },
    "effet": "Vous entrez en transe et votre corps s’affaisse, devenant vulnérable et immobilisé pour la durée du sort. Votre âme, elle, se libère et se déplace dans un espace situé à moins d’un mètre de celui occupé par votre corps. Si votre corps subit des dégâts, vous gagnez 2d6 Folie, votre âme retourne dedans et le sort prend fin. Tant que votre âme est séparée de votre corps, vous appliquez tous les changements suivants à vos statistiques. Attributs. Votre âme n’a pas de valeur de Force ou d’Agilité et ne peut pas faire de jets d’attaque ou de tests utilisant ces attributs. Votre âme ignore les attaques qui ciblent ces attributs ou auxquelles on peut résister en effectuant des tests avec eux. Caractéristiques. Le Gabarit de votre âme est le même que celui de votre corps. Vous utilisez votre valeur de Perception pour votre âme, mais votre Défense devient égale à votre valeur d’Intellect et la Santé de votre âme est égale à votre valeur de Volonté. Votre Vitesse est égale à la valeur la plus élevée entre votre Intellect et votre Volonté. Esprit.Vous subissez la moitié des dégâts quelle que soit leur source. Vous êtes immunisé contre les afflictions suivantes : endormi, aveuglé, assourdi, malade, fatigué, saisi, immobilisé, empoisonné, à terre, ralenti, inconscient. Vous traversez les objets solides et les autres créatures. Vous ignorez les effets dus au déplacement en terrain difficile. Vous ne pouvez cependant pas interagir physiquement avec des créatures ou des objets. Lorsque vous parlez, seuls les esprits, les animaux et les enfants peuvent vous entendre, bien que vous entendiez tout normalement. En outre, vous êtes invisible pour toutes les créatures qui ne sont pas des esprits, des animaux ou des enfants. Sorts. Toutes les créatures autres que les esprits sont immunisées contre les effets des sorts que vous lancez. Voyage instantané. Lorsque vous utilisez une action pour vous concentrer sur ce sort, vous pouvez choisir un endroit qui existe dans le monde et vous y rendre instantanément. Une fois que vous avez utilisé cette fonction, vous devez attendre 10 min avant de pouvoir l’utiliser à nouveau. Folie rampante. A la fin de chaque heure où vous vous concentrez sur ce sort, vous devez réussir un test de Volonté avec 4 désavantages ou gagner 1d6 Folie. Mort traumatique. Si votre total de Folie devient égal à votre valeur de Volonté, votre corps meurt, libérant votre esprit qui plonge au Royaume des morts ou en Enfer.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 24
    }
  },
  {
    "id": "phi-ame-transcendance",
    "nom": "Transcendance",
    "tradition": "ame",
    "voie": null,
    "type": "utilitaire",
    "rang": 9,
    "conditions": null,
    "cible": null,
    "zone": null,
    "duree": "Concentration, jusqu’à 1 h",
    "dureeNorm": {
      "type": "concentration",
      "max": "jusqu’à 1 h"
    },
    "effet": "Vous devenez immunisé contre tous les dégâts, contre le gain de Folie et contre toutes les afflictions pour la durée du sort. Si vous utilisez une action pour faire une attaque ou pour lancer un sort offensif, transcendance prend fin immédiatement.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 24
    }
  },
  {
    "id": "phi-ame-illumination",
    "nom": "Illumination",
    "tradition": "ame",
    "voie": null,
    "type": "utilitaire",
    "rang": 10,
    "conditions": null,
    "cible": null,
    "zone": null,
    "duree": "Permanente",
    "dureeNorm": {
      "type": "autre",
      "texte": "Permanente"
    },
    "effet": "Effectuez un test de Volonté avec 5 désavantages. En cas d’échec, vous gagnez 3d6 Folie. Sur un succès, vous obtenez les avantages suivants pour la durée du sort. • Vous gagnez un bonus à la Défense et à la Volonté égal à votre modificateur de Volonté (25 au maximum pour la Défense, 20 pour la Volonté). • Vous ne pouvez pas cumuler de Folie. • Vous êtes immunisé contre les afflictions suivantes : endormi, charmé, contraint, étourdi, fatigué, effrayé, affaibli, ralenti, stupéfait. • Vous imposez 3 désavantages aux jets d’attaque effectués contre vous et vous effectuez vos tests avec 3 avantages. • Vous effectuez vos jets d’attaque avec 3 avantages et vos attaques avec une arme infligent 1d6 dégâts supplémentaires. • A la fin de chaque heure suivant l’utilisation de ce sort, vous soignez un nombre de dégâts égal à votre vitesse de guérison. • Vous arrêtez de vieillir et vous restez à votre âge actuel jusqu’à votre mort. Effet secondaire. Vous ne pouvez plus lancer ce sort tant que vous n’avez pas vaincu une créature sous l’effet de ce sort.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 24
    }
  },
  {
    "id": "phi-arcanique-coup-de-main",
    "nom": "Coup de main",
    "tradition": "arcanique",
    "voie": null,
    "type": "utilitaire",
    "rang": 0,
    "conditions": null,
    "cible": null,
    "zone": null,
    "duree": "Concentration",
    "dureeNorm": {
      "type": "concentration",
      "max": ""
    },
    "effet": "Une main semi-transparente de la même taille que la vôtre apparaît à l’intérieur de l’espace que vous occupez et y demeure pendant toute la durée du sort. Chaque fois que vous vous déplacez ou que vous êtes déplacé, la main se déplace aussi pour vous suivre de façon à rester à moins de 5 m de vous. Chaque fois que vous utilisez une action pour vous concentrer sur le sort, vous pouvez déplacer la main dans un rayon de 5 m autour de vous et l’utiliser comme si c’était la vôtre. La main peut manipuler des objets comme si elle avait une Force de 5.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 25
    }
  },
  {
    "id": "phi-arcanique-prestidigitation",
    "nom": "Prestidigitation",
    "tradition": "arcanique",
    "voie": null,
    "type": "utilitaire",
    "rang": 0,
    "conditions": null,
    "cible": null,
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Choisissez l’un des effets suivants. Vous créez un effet inoffensif dans un espace dégagé à portée courte. Voici quelques exemples d’utilisations possibles. • Choisissez un objet. Il peut être revêtu ou transporté par une autre créature. Il devient propre, change de couleur ou se salit. • Vous allumez ou éteignez une bougie, une lanterne ou une torche. • Choisissez un objet. Vous pouvez faire apparaître un symbole dessus. Il persiste jusqu’à ce que vous ayez terminé un repos. • Choisissez un objet. Vous faites en sorte qu’il se réchauffe ou se refroidisse. • Choisissez un objet comestible ou buvable. Vous pouvez l’assaisonner ou l’épicer comme bon vous semble. • Choisissez un nombre quelconque d’objets de Gabarit 1/8 ou moins. Vous faites en sorte qu’ils se déplacent ensemble et forment une pile bien rangée dans un espace dégagé de votre choix. • Créez un autre effet mineur qui ne peut pas blesser, distraire, ni gêner une autre créature, sous réserve de l’approbation du MJ. Il peut s’agir d’une gerbe d’étincelles, d’une bouffée de fumée, d’un vent léger, d’un chant ou d’une musique, d’une odeur forte...",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 25
    }
  },
  {
    "id": "phi-arcanique-lentille-ensorcelee",
    "nom": "Lentille ensorcelée",
    "tradition": "arcanique",
    "voie": null,
    "type": "utilitaire",
    "rang": 1,
    "conditions": null,
    "cible": "Un point situé à votre portée",
    "zone": null,
    "duree": "1 h",
    "dureeNorm": {
      "type": "heures",
      "n": 1
    },
    "effet": "Une lentille de force magique de 1 m de diamètre apparaît, centrée sur la cible, et reste en place pendant toute la durée du sort. Elle a deux faces. Toute créature regardant au travers depuis un côté ou l’autre voit ce qui se trouve de l’autre côté grossi dix fois.",
    "declenche": null,
    "sacrifice": "Vous pouvez utiliser une action, ou une action déclenchée à votre tour, et dépenser une utilisation de ce sort pour convertir la force qu’il crée en une explosion. Une créature situé à votre portée doit faire un test de Force avec 1 désavantage. En cas d’échec, vous la projetez à 1d6 m de vous et elle tombe à terre.",
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 25
    }
  },
  {
    "id": "phi-arcanique-magie-puissante",
    "nom": "Magie puissante",
    "tradition": "arcanique",
    "voie": null,
    "type": "utilitaire",
    "rang": 1,
    "conditions": null,
    "cible": null,
    "zone": null,
    "duree": "1 round",
    "dureeNorm": {
      "type": "rounds",
      "n": 1
    },
    "effet": "Pendant toute la durée du sort, lorsque vous attaquez avec un sort, vous faites le jet d’attaque avec 2 avantages tandis que les créatures font les tests pour résister à vos sorts avec 2 désavantages.",
    "declenche": "À votre tour, vous pouvez utiliser une action déclenchée pour lancer ce sort. Il se termine à la fin de votre tour.",
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 25
    }
  },
  {
    "id": "phi-arcanique-lame-inevitable",
    "nom": "Lame inévitable",
    "tradition": "arcanique",
    "voie": null,
    "type": "utilitaire",
    "rang": 2,
    "conditions": null,
    "cible": null,
    "zone": null,
    "duree": "1 min",
    "dureeNorm": {
      "type": "minutes",
      "n": 1
    },
    "effet": "Une lame de force magique apparaît dans votre main et reste en place pour la durée du sort ou jusqu’à ce que vous la lâchiez, ce qui met fin au sort. Lorsque vous lancez le sort et, ensuite en utilisant une action à votre tour, vous pouvez attaquer avec cette arme. Elle compte comme une arme basique qui inflige 2d6 + 1 dégâts. Lorsque vous attaquez avec, vous pouvez substituer l’Intellect à l’attribut que vous utilisez normalement pour effectuer des attaques avec des armes de mêlée. De plus, vous effectuez votre jet d’attaque contre l’Agilité de la cible au lieu de sa Défense. Enfin, lorsque vous attaquez une cible avec cette arme et que le résultat du jet d’attaque est un échec, la cible subit tout de même la moitié des dégâts de l’attaque.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 25
    }
  },
  {
    "id": "phi-arcanique-rubans-arcaniques",
    "nom": "Rubans arcaniques",
    "tradition": "arcanique",
    "voie": null,
    "type": "attaque",
    "rang": 2,
    "conditions": null,
    "cible": "Jusqu’à trois créatures à portée courte",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Des rubans magiques s’envolent de votre main et s’enroulent autour de chaque cible qu’ils immobilisent. Une cible peut utiliser une action pour faire un test de Force et se débarrasser de l’affliction immobilisé en cas de succès.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 25
    }
  },
  {
    "id": "phi-arcanique-blocage-magique",
    "nom": "Blocage magique",
    "tradition": "arcanique",
    "voie": null,
    "type": "attaque",
    "rang": 3,
    "conditions": null,
    "cible": "Une créature située dans votre champ de vision et à portée moyenne",
    "zone": null,
    "duree": "1 h",
    "dureeNorm": {
      "type": "heures",
      "n": 1
    },
    "effet": "Vous coupez la cible de la magie pour la durée du sort, ce qui complique le lancement de ses sorts. Lorsqu’elle lance un sort, elle doit d’abord réussir un test d’Intellect ou de Volonté, sinon il échoue et l’utilisation du sort est gaspillée. De plus, lorsque la cible lance un sort offensif, l’effet impose 1 désavantage sur le jet d’attaque et accorde 1 avantage sur les tests effectués pour résister au sort.",
    "declenche": null,
    "sacrifice": "Vous pouvez utiliser une action et dépenser une utilisation de ce sort pour lancer le sort magie amplifiée (L’Ombre, p. 118).",
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 25
    }
  },
  {
    "id": "phi-arcanique-disque-volant",
    "nom": "Disque volant",
    "tradition": "arcanique",
    "voie": null,
    "type": "utilitaire",
    "rang": 3,
    "conditions": null,
    "cible": null,
    "zone": "Un cube d’un mètre d’arête à votre portée",
    "duree": "1 h",
    "dureeNorm": {
      "type": "heures",
      "n": 1
    },
    "effet": "Un disque d’environ un mètre de diamètre apparaît à l’intérieur de la zone et plane parallèlement au sol. Vous pouvez lui ajouter tous les embellissements cosmétiques que vous souhaitez. Il peut accueillir une créature de Gabarit 1 ou un poids équivalent en objets. Tant que vous voyez le disque, vous pouvez utiliser une action déclenchée à votre tour pour le déplacer d’un maximum de 20 m dans n’importe quelle direction, y compris vers le haut, le bas ou de côté. Si vous vous trouvez sur le disque lorsqu’il se déplace, vous vous déplacez avec lui.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 25
    }
  },
  {
    "id": "phi-arcanique-inversion-de-sort",
    "nom": "Inversion de sort",
    "tradition": "arcanique",
    "voie": null,
    "type": "utilitaire",
    "rang": 4,
    "conditions": null,
    "cible": null,
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Lorsqu’une créature vous prend pour cible avec un sort offensif, vous pouvez utiliser une action déclenchée pour lancer ce sort. Vous changez la cible du sort d’attaque : ce n’est plus vous, mais la créature qui a déclenché votre sort.",
    "declenche": "Lorsqu’une créature vous prend pour cible avec un sort offensif, vous pouvez utiliser une action déclenchée pour lancer ce sort. Vous changez la cible du sort d’attaque : ce n’est plus vous, mais la créature qui a déclenché votre sort.",
    "sacrifice": "Vous pouvez utiliser une action et dépenser une utilisation de ce sort pour lancer le sort destruction de la magie (L’Ombre, p. 118).",
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 25
    }
  },
  {
    "id": "phi-arcanique-source-de-magie",
    "nom": "Source de magie",
    "tradition": "arcanique",
    "voie": null,
    "type": "utilitaire",
    "rang": 4,
    "conditions": null,
    "cible": null,
    "zone": "Un cercle de 5 m de rayon centré sur un point du sol situé à votre portée",
    "duree": "1 min",
    "dureeNorm": {
      "type": "minutes",
      "n": 1
    },
    "effet": "Un champ de magie intensifiée se répand dans la zone et reste en place pendant toute la durée du sort. Lorsqu’une créature située dans la zone lance un sort offensif, elle effectue le jet d’attaque avec 2 avantages et impose 2 désavantages sur les tests effectués pour résister au sort. De plus, chaque fois qu’une créature située sur la terre ferme dans la zone lance un sort, elle peut lancer un d6. Sur un 6, elle le lance sans dépenser d’utilisation.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 26
    }
  },
  {
    "id": "phi-arcanique-conflagration-arcanique",
    "nom": "Conflagration arcanique",
    "tradition": "arcanique",
    "voie": null,
    "type": "attaque",
    "rang": 5,
    "conditions": null,
    "cible": null,
    "zone": "Sphère de 5 m de rayon centrée sur un point à portée moyenne",
    "duree": null,
    "dureeNorm": null,
    "effet": "Vous embrasez l’énergie magique, déchaînant une vague de flammes violettes qui déferle dans la zone et inflige 5d6 dégâts à tout ce qui s’y trouve. De plus, chaque créature dans la zone doit faire un test d’Agilité et de Volonté. Une créature subit la moitié des dégâts si elle réussit son test d’Agilité. Une créature qui rate son test de Volonté est étourdie pendant 1 min. Lorsqu’une créature est ainsi étourdie, elle subit un malus de –1d3 à sa valeur de Puissance. Une créature peut répéter le jet de Volonté à la fin de chaque round et se débarrasse de l’affliction hébété en cas de succès.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 26
    }
  },
  {
    "id": "phi-arcanique-vortex-magique",
    "nom": "Vortex magique",
    "tradition": "arcanique",
    "voie": null,
    "type": "utilitaire",
    "rang": 5,
    "conditions": null,
    "cible": null,
    "zone": "Une sphère de 5 m de rayon centrée sur un point à portée longue",
    "duree": "1 min",
    "dureeNorm": {
      "type": "minutes",
      "n": 1
    },
    "effet": "Une tempête bruyante aux lumières multicolores envahit la zone pendant toute la durée du sort. Tout objet, créature ou zone situé en son sein et sous l’effet d’un sort de rang 5 ou moins voit cet effet se terminer immédiatement. Vous pouvez utiliser une action pour déplacer la zone au sol de ce sort dans un rayon de 20 m dans n’importe quelle direction. Le vortex met fin aux effets magiques décrits ci-dessus lorsqu’il pénètre dans des espaces occupés par des créatures, des objets et des zones affectés par de tels sorts. Enfin, lorsqu’une créature située à moins de 5 m du vortex veut lancer un sort, elle doit d’abord réussir un test de Volonté avec 2 désavantages, sinon elle dépense le sort sans effet.",
    "declenche": null,
    "sacrifice": "Vous pouvez utiliser une action et dépenser une utilisation de ce sort pour lancer le sort destruction de la magie (L’Ombre, p. 118). Ce faisant, vous pouvez mettre fin à l’effet d’un sort de rang 4 ou inférieur.",
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 26
    }
  },
  {
    "id": "phi-arcanique-absorber-la-magie",
    "nom": "Absorber la magie",
    "tradition": "arcanique",
    "voie": null,
    "type": "utilitaire",
    "rang": 6,
    "conditions": null,
    "cible": null,
    "zone": null,
    "duree": "1 h ; voir l’effet",
    "dureeNorm": {
      "type": "autre",
      "texte": "1 h ; voir l’effet"
    },
    "effet": "Un champ invisible vous entoure et vous protège de la magie pendant la durée du sort. Lorsqu’une créature vous prend pour cible avec un sort offensif ou lorsque vous vous trouvez dans la zone d’un sort offensif, vous pouvez utiliser une action déclenchée pour absorber le sort, ce qui met fin à l’effet de votre utilisation d’absorber la magie. Le sort déclencheur n’a aucun effet et vous gagnez un montant de points de sort égal à 1 + le rang du sort. Vous conservez ces points de sort jusqu’à ce que vous lanciez à nouveau ce sort ou que vous les dépensiez. Lorsque vous lancez un sort que vous avez appris, vous pouvez utiliser des points de sorts au lieu de dépenser une utilisation du sort. Vous pouvez dépenser ces points même pour lancer un sort que vous avez appris mais pour lequel il ne vous reste plus d’utilisations. Vous devez dépenser un nombre de points de sorts égal au rang du sort que vous voulez lancer (minimum 1). Vous ne pouvez cependant pas utiliser ces points de sorts pour lancer les sorts absorber la magie ou canalisation de la magie.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 26
    }
  },
  {
    "id": "phi-arcanique-nuee-de-projectiles",
    "nom": "Nuée de projectiles",
    "tradition": "arcanique",
    "voie": null,
    "type": "utilitaire",
    "rang": 6,
    "conditions": null,
    "cible": null,
    "zone": null,
    "duree": "1 h",
    "dureeNorm": {
      "type": "heures",
      "n": 1
    },
    "effet": "L’air autour de vous se remplit de fléchettes incandescentes faites de force magique pour la durée du sort. Elles se déplacent avec vous et obscurcissent partiellement votre espace. À chaque tour, vous pouvez utiliser une action, ou une action déclenchée, pour lancer le sort fléchettes explosives sans dépenser d’utilisation de ce sort et même si vous ne l’avez pas appris.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 26
    }
  },
  {
    "id": "phi-arcanique-reservoir-arcanique",
    "nom": "Réservoir arcanique",
    "tradition": "arcanique",
    "voie": null,
    "type": "utilitaire",
    "rang": 7,
    "conditions": null,
    "cible": null,
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Vous récupérez les utilisations dépensées de tous les sorts de rang 3 ou inférieur que vous avez appris.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 26
    }
  },
  {
    "id": "phi-arcanique-fin-de-toute-magie",
    "nom": "Fin de toute magie",
    "tradition": "arcanique",
    "voie": null,
    "type": "utilitaire",
    "rang": 8,
    "conditions": null,
    "cible": "Un point à portée extrême",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Une vague de lumière multicolore se propage à partir de la cible dans un rayon de 100 m. Tous les effets de sorts de rang 8 ou inférieur qui affectent des créatures, des objets ou des zones en son sein prennent fin immédiatement s’ils ont une durée inférieure à permanente. Vous pouvez mettre fin à un effet d’une durée permanente ou émanant d’un sort de rang supérieur à condition de réussir un test d’Intellect. Le jet s’effectue avec 2 désavantages pour mettre un terme à un sort de rang 9 et avec 3 désavantages pour mettre fin à un sort de rang 10. Le jet pour mettre fin à un effet dont la durée est permanente s’accompagne également 3 désavantages. Si l’objet est une relique, faites un test d’Intellect avec 3 désavantages. Sur un succès, la relique perd toutes ses propriétés jusqu’à ce que vous vous reposiez. Sur un jet de 20 ou plus, vous supprimez définitivement ses propriétés. En cas d’échec, vous êtes stupéfait pendant 1 min. Sur un jet de 0 ou moins, vous subissez des dégâts égaux à votre Santé.",
    "declenche": null,
    "sacrifice": "Vous pouvez utiliser une action et dépenser une utilisation de ce sort en touchant un objet situé à votre portée. Si l’objet est sous l’effet d’un sort, vous mettez fin à cet effet. Si l’objet est un objet enchanté, il est complètement détruit.",
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 26
    }
  },
  {
    "id": "phi-arcanique-flechettes-d-annihilation",
    "nom": "Fléchettes d’annihilation",
    "tradition": "arcanique",
    "voie": null,
    "type": "attaque",
    "rang": 9,
    "conditions": null,
    "cible": "Jusqu’à trois créatures ou objets dans votre champ de vision",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Vous lancez une fléchette d’énergie magique par cible. Si le chemin entre elle et vous est dégagé, la fléchette la touche. Une cible dont la valeur de Santé est inférieure ou égale à 35 disparaît, ainsi que tout ce qu’elle transportait ou avait revêtu, à moins qu’il ne s’agisse de reliques. Une relique tombe au sol dans l’espace occupé par la cible. Sinon, la cible subit 10d6 + 35 dégâts.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 26
    }
  },
  {
    "id": "phi-arcanique-enrichir-la-magie",
    "nom": "Enrichir la magie",
    "tradition": "arcanique",
    "voie": null,
    "type": "utilitaire",
    "rang": 10,
    "conditions": null,
    "cible": null,
    "zone": "Sphère d’un rayon de 8 km centré sur un point de votre champ de vision",
    "duree": "1d6 jours",
    "dureeNorm": {
      "type": "autre",
      "texte": "1d6 jours"
    },
    "effet": "Une vague de lumière multicolore se répand dans la zone et se dissipe. Vous renforcez la magie dans la zone. Pendant la durée du sort, tout sort lancé dans la zone qui dure normalement 1 min ou moins dure maintenant 1 h. Les sorts qui devraient durer 10 min ou plus durent désormais 24 h. Tous les sorts d’une durée supérieure à 24 h voient leur durée doubler. Ce sort accorde 5 avantages aux jets d’attaque effectués pour lancer des sorts dans la zone et impose 5 désavantages aux tests effectués pour résister à ces mêmes sorts. De plus, les sorts qui infligent des dégâts en infligent 3d6 de plus. Les avantages normalement associés à un jet d’attaque de 20+ se déclenchent lorsque le jet d’attaque est de 15 ou plus et que le résultat total dépasse le seuil de difficulté d’au moins 5. Les créatures artificielles et autres créatures créées par la magie peuvent effectuer des tours rapides et des tours lents lorsqu’elles se trouvent dans la zone et effectuent tous leurs jets avec un avantage. Effet secondaire. Vous devez faire un test d’Intellect avec 5 désavantages. En cas d’échec, votre Puissance tombe à 0. Ensuite, vous pouvez refaire ce test tous les 30 jours. En cas de succès, votre Puissance augmente de 1 (sans dépasser votre Puissance maximale).",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 26
    }
  },
  {
    "id": "phi-celeste-bouclier-radieux",
    "nom": "Bouclier radieux",
    "tradition": "celeste",
    "voie": null,
    "type": "utilitaire",
    "rang": 0,
    "conditions": null,
    "cible": null,
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Vous pouvez utiliser une action déclenchée pour lancer ce sort lorsqu’une créature situé à votre portée vous attaque avec une arme de mêlée. Une gerbe de lumière apparaît entre vous et la créature qui déclenche le sort, lui imposant 1 désavantage au jet d’attaque. Si l’attaque est un succès, son auteur la créature déclencheur doit réussir un test de Force ou être aveuglée pendant 1 round.",
    "declenche": "Vous pouvez utiliser une action déclenchée pour lancer ce sort lorsqu’une créature situé à votre portée vous attaque avec une arme de mêlée. Une gerbe de lumière apparaît entre vous et la créature qui déclenche le sort, lui imposant 1 désavantage au jet d’attaque. Si l’attaque est un succès, son auteur la créature déclencheur doit réussir un test de Force ou être aveuglée pendant 1 round.",
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 27
    }
  },
  {
    "id": "phi-celeste-illumination",
    "nom": "Illumination",
    "tradition": "celeste",
    "voie": null,
    "type": "utilitaire",
    "rang": 0,
    "conditions": null,
    "cible": null,
    "zone": null,
    "duree": "2 h",
    "dureeNorm": {
      "type": "heures",
      "n": 2
    },
    "effet": "Vous exploitez la puissance du soleil, l’attirant à l’intérieur de vous afin de briller pendant toute la durée du sort. Vous émettez de la lumière dans un rayon de 2 m et chaque fois que vous marchez sur une surface, vous laissez derrière vous des traces de pas luminescentes qui émettent de la lumière dans un rayon de 1 m pendant 1 min avant de disparaître. Si vous touchez une créature ou un objet, vous lui faites émettre de la lumière dans un rayon de 1 m pendant 1 min. Vous pouvez utiliser une action déclenchée à votre tour pour supprimer l’effet de ce sort sur vous-même ou pour le réactiver. Le temps passé désactivé est décompté de la durée du sort.",
    "declenche": "Vous pouvez utiliser une action déclenchée pour lancer ce sort lorsque vous lancez un sort offensif Céleste ou que vous attaquez avec une arme. Si l’attaque déclencheur réussit, sa cible émet de la lumière dans un rayon de 2 m et, lorsqu’elle marche sur une surface, elle laisse derrière elle une traînée d’empreintes luminescentes qui émettent de la lumière dans un rayon de 1 m pendant 1 min avant de disparaître.",
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": {
      "rayonM": 2,
      "familles": [
        "lumiere"
      ],
      "suit": true
    },
    "source": {
      "livre": "PHI",
      "page": 27
    }
  },
  {
    "id": "phi-celeste-eclat-solaire",
    "nom": "Éclat solaire",
    "tradition": "celeste",
    "voie": null,
    "type": "attaque",
    "rang": 1,
    "conditions": null,
    "cible": "Une créature à votre portée",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Un éclat de lumière flamboyant file vers la cible. Faites un jet d’attaque de Volonté contre l’Agilité de la cible. Sur un succès, la lumière ardente frappe la cible et lui inflige 2d6 + 2 dégâts. Si la cible est un esprit ou un mort-vivant, ou si elle a une vulnérabilité particulière à la lumière du soleil, elle subit 1d6 dégâts supplémentaires.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": "La cible est également aveuglée pendant 1 round.",
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 27
    }
  },
  {
    "id": "phi-celeste-lumiere-stroboscopique",
    "nom": "Lumière stroboscopique",
    "tradition": "celeste",
    "voie": null,
    "type": "utilitaire",
    "rang": 1,
    "conditions": null,
    "cible": null,
    "zone": "Sphère d’un rayon de 5 m centrée sur un point à portée courte",
    "duree": "1 min",
    "dureeNorm": {
      "type": "minutes",
      "n": 1
    },
    "effet": "Une lumière clignotante remplit la zone, transformant les ténèbres en ombres. L’intensité de la lumière impose cependant 1 désavantage à tous les jets d’attaque effectués par les créatures douées de vue présentes dans la zone d’effet.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 27
    }
  },
  {
    "id": "phi-celeste-lumiere-concentree",
    "nom": "Lumière concentrée",
    "tradition": "celeste",
    "voie": null,
    "type": "attaque",
    "rang": 2,
    "conditions": null,
    "cible": null,
    "zone": null,
    "duree": "Concentration, jusqu’à 1 min",
    "dureeNorm": {
      "type": "concentration",
      "max": "jusqu’à 1 min"
    },
    "effet": "Un faisceau de lumière de la couleur de votre choix, d’un diamètre de 2,5 cm, s’étend de votre main dans la direction de votre choix jusqu’à un maximum de 20 m. Le rayon transforme en ombres les ténèbres situées à moins de 1 m de lui. Il ne peut pas traverser une créature ou un objet solide et non transparent qu’il touche ; ainsi, de tels obstacles offrent un abri total à tout ce qui se trouve derrière eux. Tout objet touché par le rayon subit 2d6 + 1 dégâts. Lorsque vous lancez le sort, chaque créature se trouvant sur la trajectoire du rayon peut effectuer un test d’Agilité. Une créature esquive le rayon sur un succès mais subit 2d6 + 1 dégâts en cas d’échec. Pendant la durée du sort, chaque fois que vous utilisez une action pour vous concentrer sur le sort, vous pouvez changer la direction du rayon. La première créature ou le premier objet qui se trouve sur le chemin de la lumière est soumis à l’effet du sort comme si vous veniez de le lancer.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 27
    }
  },
  {
    "id": "phi-celeste-lumignons",
    "nom": "Lumignons",
    "tradition": "celeste",
    "voie": null,
    "type": "utilitaire",
    "rang": 2,
    "conditions": null,
    "cible": "Quatre points à portée moyenne",
    "zone": null,
    "duree": "1 h",
    "dureeNorm": {
      "type": "heures",
      "n": 1
    },
    "effet": "Quatre boules lumineuses de Gabarit 1/4 apparaissent, centrées sur les cibles, et restent en place pendant toute la durée du sort. Chaque boule diffuse une lumière de la couleur de votre choix dans un rayon de 5 m. Par une activité mineure (L’Ombre, p. 50), vous pouvez déplacer une ou plusieurs lumières créées par cette utilisation du sort d’un maximum de 10 m dans n’importe quelle direction. Elles restent en place qu’à ce qu’elles soient déplacées de nouveau. Vous pouvez également utiliser une action pour qu’une ou plusieurs lumières clignotent avec une forte intensité avant de s’éteindre. Toute créature douée de vue se trouvant à moins de 5 m de l’une d’elles doit réussir un test de Perception ou être affaiblie pendant 1 round. Une créature effectue ce jet avec 1 désavantage pour chaque zone de lumière créée par ce sort qui l’englobe.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 27
    }
  },
  {
    "id": "phi-celeste-arc-en-ciel",
    "nom": "Arc-en-ciel",
    "tradition": "celeste",
    "voie": null,
    "type": "utilitaire",
    "rang": 3,
    "conditions": null,
    "cible": null,
    "zone": null,
    "duree": "1 h ; voir l’effet",
    "dureeNorm": {
      "type": "autre",
      "texte": "1 h ; voir l’effet"
    },
    "effet": "Un arc fait de lumière multicolore solidifiée apparaît dans votre main et y reste pour la durée du sort ou jusqu’à ce que vous le lâchiez, ce qui met fin au sort. Il fonctionne comme une arme à distance qui possède la propriété portée (extrême) et inflige 2d6 dégâts. L’arme fournit ses propres munitions (des flèches magiques de lumière multicolore) et vous pouvez substituer la Volonté à l’attribut que vous utiliseriez normalement pour attaquer avec elle. Lorsqu’une cible subit les dégâts d’une attaque portée avec cette arme, elle émet de la lumière dans un rayon de 5 m pendant 1 min.",
    "declenche": "À votre tour, vous pouvez utiliser une action déclenchée pour lancer ce sort.",
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 27
    }
  },
  {
    "id": "phi-celeste-eclat-aveuglant",
    "nom": "Éclat aveuglant",
    "tradition": "celeste",
    "voie": null,
    "type": "attaque",
    "rang": 3,
    "conditions": null,
    "cible": "Un point à portée moyenne",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Vous lancez un rayon de lumière vers la cible. Lorsqu’il l’atteint ou qu’il percute une surface solide avant, il explose et libère une lumière aveuglante dans un rayon de 5 m. Chaque créature dans la zone doit réussir un test d’Agilité avec 1 désavantage ou être aveuglée pendant 1 min.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 27
    }
  },
  {
    "id": "phi-celeste-couronne-d-etoiles",
    "nom": "Couronne d’étoiles",
    "tradition": "celeste",
    "voie": null,
    "type": "attaque",
    "rang": 4,
    "conditions": null,
    "cible": null,
    "zone": null,
    "duree": "1 min ; voir l’effet",
    "dureeNorm": {
      "type": "autre",
      "texte": "1 min ; voir l’effet"
    },
    "effet": "Cinq grains lumineux tourbillonnent dans l’air autour de votre tête et restent pour la durée ou jusqu’à ce que vous les utilisiez. Lorsque vous lancez ce sort, vous pouvez lancer n’importe lequel de ces grains sur des créatures ou des objets situés à portée longue. Vous pouvez répartir les grains entre plusieurs cibles, mais vous ne pouvez pas en envoyer plus de deux contre la même. Faites un jet d’attaque de Volonté contre l’Agilité de la cible pour chaque grain. Sur un succès, le grain frappe la cible et explose, infligeant 2d6 dégâts. En cas d’échec, Il revient vers vous et reprend son orbite autour de votre tête. S’il vous reste des grains après avoir lancé ce sort, vous pouvez utiliser une action déclenchée à votre tour pour en dépenser un et l’envoyer sur une créature ou un objet situé à portée longue. Faites un jet d’attaque de Volonté contre l’Agilité de la cible. Sur un succès, le grain touche et explose, infligeant 1d6 + 2 dégâts. En cas d’échec, Il revient vers vous et reprend son orbite autour de votre tête.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": "La cible subit 1d6 dégâts supplémentaires.",
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 28
    }
  },
  {
    "id": "phi-celeste-epee-de-l-aube",
    "nom": "Épée de l’aube",
    "tradition": "celeste",
    "voie": null,
    "type": "utilitaire",
    "rang": 4,
    "conditions": null,
    "cible": null,
    "zone": null,
    "duree": "1 h ; voir l’effet",
    "dureeNorm": {
      "type": "autre",
      "texte": "1 h ; voir l’effet"
    },
    "effet": "Une lame incurvée faite de lumière rose émerge de votre main et reste en place pour la durée du sort ou jusqu’à ce que vous la lâchiez, ce qui met fin au sort. Elle fonctionne comme une arme de mêlée que vous pouvez manier dans votre main faible et qui inflige 3d6 + 2 dégâts. Vous pouvez substituer la Volonté à l’attribut que vous utiliseriez normalement pour attaquer avec cette arme. La lame émet de la lumière dans un rayon de 5 m. Enfin, si le total de votre jet d’attaque est égal ou supérieur à 20 et dépasse d’au moins 5 le seuil de difficulté, la cible doit réussir un test de Force ou être aveuglée pendant 1 round.",
    "declenche": "À votre tour, vous pouvez utiliser une action déclenchée pour lancer ce sort.",
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 28
    }
  },
  {
    "id": "phi-celeste-etoiles-filantes",
    "nom": "Étoiles filantes",
    "tradition": "celeste",
    "voie": null,
    "type": "attaque",
    "rang": 5,
    "conditions": "Vous devez voir le ciel",
    "cible": "Jusqu’à quatre points sur le sol à portée longue",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Des étoiles tombent du ciel et atterrissent sur chaque cible, puis explosent dans un éclat de lumière aveuglante dans un hémisphère de 3 m de rayon. Chaque créature ou objet se trouvant dans la zone d’une ou plusieurs explosions subit 4d6 + 1 dégâts et doit faire un test d’Agilité. Une créature ou un objet se trouvant dans la zone de plus d’une explosion effectue le jet avec 1 désavantage pour chaque explosion au-delà de la première. Une créature subit la moitié des dégâts sur un succès. Sur un échec elle subit la totalité des dégâts et est aveuglée pendant 1 min.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 28
    }
  },
  {
    "id": "phi-celeste-lumiere-permanente",
    "nom": "Lumière permanente",
    "tradition": "celeste",
    "voie": null,
    "type": "utilitaire",
    "rang": 5,
    "conditions": null,
    "cible": "Un objet à votre portée",
    "zone": null,
    "duree": "Permanente",
    "dureeNorm": {
      "type": "autre",
      "texte": "Permanente"
    },
    "effet": "Vous touchez la cible et lui faites émettre de la lumière dans un rayon de 20 m pendant la durée du sort. La lumière créée par ce sort fonctionne comme la lumière du soleil.",
    "declenche": null,
    "sacrifice": "Vous pouvez utiliser une action et dépenser une utilisation de ce sort pour lancer le sort nova (L’Ombre, p. 119).",
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 28
    }
  },
  {
    "id": "phi-celeste-halo-solaire",
    "nom": "Halo solaire",
    "tradition": "celeste",
    "voie": null,
    "type": "utilitaire",
    "rang": 6,
    "conditions": null,
    "cible": null,
    "zone": null,
    "duree": "1 h ou jusqu’à ce que vous soyez neutralisé",
    "dureeNorm": {
      "type": "autre",
      "texte": "1 h ou jusqu’à ce que vous soyez neutralisé"
    },
    "effet": "Une vive lumière irradie d’un point de votre espace dans une sphère de 20 m de rayon pendant la durée du sort. Jusqu’à la fin de ce dernier, vous pouvez utiliser une action pour projeter un rayon lumineux sur une créature ou un objet à portée longue. Effectuez un jet d’attaque de Volonté avec 1 avantage contre l’Agilité de la cible. Sur un succès, le rayon touche la cible et lui inflige 4d6 dégâts.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 28
    }
  },
  {
    "id": "phi-celeste-rayon-de-soleil",
    "nom": "Rayon de soleil",
    "tradition": "celeste",
    "voie": null,
    "type": "attaque",
    "rang": 6,
    "conditions": null,
    "cible": null,
    "zone": "Sphère de 6 m de rayon centrée sur un point à portée moyenne",
    "duree": "1 min",
    "dureeNorm": {
      "type": "minutes",
      "n": 1
    },
    "effet": "La lumière du soleil remplit la zone pendant toute la durée du sort et éclaire tout ce qui se trouve dans un rayon de 100 m. Lorsque vous lancez le sort, chaque créature dans la zone doit faire un test de Force avec 1 désavantage. Une créature subit 7d6 dégâts en cas d’échec, la moitié sur un succès. Les démons, les fées, les esprits, les trolls, les morts-vivants et les créatures ayant une vulnérabilité ou une faiblesse au soleil font le test avec 1 désavantage et subissent 3d6 dégâts supplémentaires en cas d’échec.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 28
    }
  },
  {
    "id": "phi-celeste-soleil-invisible",
    "nom": "Soleil invisible",
    "tradition": "celeste",
    "voie": null,
    "type": "attaque",
    "rang": 7,
    "conditions": null,
    "cible": null,
    "zone": "Une sphère de 20 m de rayon centrée sur un point à portée longue",
    "duree": "1 min",
    "dureeNorm": {
      "type": "minutes",
      "n": 1
    },
    "effet": "Un rayonnement invisible se répand dans la zone pour la durée. À la fin de chaque round, l’éclat inflige 3d6 dégâts à tout ce qui se trouve dedans. Une créature dans la zone doit faire un test de Force avec 1 désavantage. Elle est fatiguée pendant 1 min en cas d’échec, ou subit simplement la moitié des dégâts sur un succès. Une créature fatiguée par ce sort est également ralentie. Si une créature est déjà fatiguée, elle subit 3d6 dégâts supplémentaires. Toute créature neutralisée par les dégâts meurt, réduite en une flaque de gelée frémissante.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 28
    }
  },
  {
    "id": "phi-celeste-ciel-en-feu",
    "nom": "Ciel en feu",
    "tradition": "celeste",
    "voie": null,
    "type": "attaque",
    "rang": 8,
    "conditions": null,
    "cible": null,
    "zone": "Cube d’un mètre d’arête, partant d’un point situé à portée extrême",
    "duree": "Concentration, jusqu’à 1 h",
    "dureeNorm": {
      "type": "concentration",
      "max": "jusqu’à 1 h"
    },
    "effet": "Une boule de lumière tournoyante de 1 m de diamètre apparaît à l’intérieur de la zone et y reste pendant toute la durée du sort. Elle illumine tout ce qui se trouve dans un rayon de 1,5 km autour d’elle et sa lumière fonctionne comme celle du soleil. Lorsque vous lancez le sort et, à nouveau, lorsque vous utilisez une action pour vous concentrer dessus, vous pouvez projeter un rayon de lumière dans la zone. Il forme une ligne d’un mètre de large qui s’étend jusqu’à 1 000 m ou jusqu’à ce qu’il heurte un objet solide. Chaque créature se trouvant dans la zone de ce rayon subit 5d6 dégâts. Toute créature dans cette zone doit effectuer un test d’Agilité. Elle ne subit que la moitié des dégâts sur un succès.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 28
    }
  },
  {
    "id": "phi-celeste-deuxieme-soleil",
    "nom": "Deuxième soleil",
    "tradition": "celeste",
    "voie": null,
    "type": "utilitaire",
    "rang": 9,
    "conditions": null,
    "cible": "Point du ciel situé dans votre champ de vision",
    "zone": null,
    "duree": "Jusqu’à ce que vous terminiez un repos",
    "dureeNorm": {
      "type": "autre",
      "texte": "Jusqu’à ce que vous terminiez un repos"
    },
    "effet": "Un second soleil apparaît au niveau de la cible et reste en place pendant toute la durée du sort. Il éclaire tout ce qui se trouve dans un rayon de 150 km autour de lui. La lumière créée par le sort fonctionne comme la lumière du soleil. De plus, dans la zone, elle annule toutes les formes d’ombre et de ténèbres ordinaires et magiques, telles que les ombres projetées par le trait Ombres démoniaques. Enfin, les démons, les diables, les esprits, les morts-vivants et les créatures dotées d’une vulnérabilité ou d’une faiblesse au soleil sont affaiblis tant qu’ils restent dans la zone d’effet. Effet secondaire. Vous devez effectuer un test de Force avec 4 désavantages. En cas d’échec, vous ne pouvez plus lancer ce sort pendant 1d20 jours.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 28
    }
  },
  {
    "id": "phi-celeste-chute-de-meteorite",
    "nom": "Chute de météorite",
    "tradition": "celeste",
    "voie": null,
    "type": "attaque",
    "rang": 10,
    "conditions": "Vous devez voir le ciel",
    "cible": "Point au sol situé dans un rayon de 15 km autour de vous et dans votre champ de vision",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Une étoile tombe du ciel et frappe la cible, explosant dans un rayon de 1,5 km. L’explosion inflige 10d6 + 25 dégâts à tout ce qui se trouve dans la zone d’effet. Toute créature présente dans la zone doit faire un test d’Agilité avec 1 désavantage. Une créature subit la moitié des dégâts sur un succès. Sur un échec, elle est aveuglée pendant 1 h en plus de subit la totalité des dégâts. Une créature aveuglée par ce sort est également étourdie et fatiguée. La météorite crée un cratère qui forme un hémisphère de 10 m de profondeur pour 20 m de diamètre. Effet secondaire. Vous devez effectuer un test de Force avec 5 désavantages. En cas d’échec, vos yeux brûlent et vous devenez définitivement aveugle.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 28
    }
  },
  {
    "id": "phi-chant-limerick-degoutant",
    "nom": "Limerick dégoûtant",
    "tradition": "chant",
    "voie": null,
    "type": "attaque",
    "rang": 0,
    "conditions": null,
    "cible": "Une créature vivante à portée courte",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Vous entonnez un poème obscène. Si la cible peut vous entendre, faites un jet d’attaque de Volonté contre sa Volonté. Sur un succès, elle est affaiblie pendant 1 round. Tant qu’elle est ainsi affaiblie, elle accorde 1 avantages aux jets d’attaque contre elle.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 29
    }
  },
  {
    "id": "phi-chant-melodie-exaltante",
    "nom": "Mélodie exaltante",
    "tradition": "chant",
    "voie": null,
    "type": "utilitaire",
    "rang": 0,
    "conditions": null,
    "cible": null,
    "zone": null,
    "duree": "Concentration, jusqu’à 1 min",
    "dureeNorm": {
      "type": "concentration",
      "max": "jusqu’à 1 min"
    },
    "effet": "Quand vous lancez ce sort et quand vous utilisez une action pour vous concentrer dessus, choisissez une créature à portée courte qui peut vous entendre. La créature effectue son prochain test ou jet d’attaque avant la fin du round avec 2 avantages.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 29
    }
  },
  {
    "id": "phi-chant-enonce-cacophonique",
    "nom": "Énoncé cacophonique",
    "tradition": "chant",
    "voie": null,
    "type": "attaque",
    "rang": 1,
    "conditions": null,
    "cible": null,
    "zone": "Un cône de 3 m de long partant d’un point de l’espace que vous occupez",
    "duree": null,
    "dureeNorm": null,
    "effet": "Votre bouche émet un bruit sourd et puissant. Chaque objet en verre ou en cristal situé dans la zone subit des dégâts égaux à sa Santé. Toute créature présente dans la zone doit faire un test de Force. Une créature subit 2d6 dégâts et devient assourdie pendant 1 min en cas d’échec. Sur un succès, elle subit seulement la moitié des dégâts.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 29
    }
  },
  {
    "id": "phi-chant-refrain-entrainant",
    "nom": "Refrain entraînant",
    "tradition": "chant",
    "voie": null,
    "type": "utilitaire",
    "rang": 1,
    "conditions": null,
    "cible": null,
    "zone": null,
    "duree": "1 min ; voir l’effet",
    "dureeNorm": {
      "type": "autre",
      "texte": "1 min ; voir l’effet"
    },
    "effet": "Lorsque vous lancez le sort, puis à chacun de vos tours pendant la durée du sort, choisissez une créature à portée moyenne qui peut vous entendre. Elle peut se déplacer de sa Vitesse au maximum sans déclencher d’attaques gratuites. L’effet prend fin immédiatement si vous arrêtez de chanter ou de jouer ou si vous lancez un autre sort.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 29
    }
  },
  {
    "id": "phi-chant-ballade-entrainante",
    "nom": "Ballade entraînante",
    "tradition": "chant",
    "voie": null,
    "type": "utilitaire",
    "rang": 2,
    "conditions": null,
    "cible": "Jusqu’à cinq créatures de votre choix à portée moyenne qui peuvent vous entendre",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Vous récitez un peu de poésie pour éveiller un courage nouveau chez chaque cible. Une cible qui a au moins 1 Folie ou l’affliction charmé, contraint ou effrayé fait un test de Volonté avec 1 avantage. Sur un succès, elle se débarrasse de 1 Folie ou de l’une des afflictions spécifiées.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 29
    }
  },
  {
    "id": "phi-chant-chant-de-combat",
    "nom": "Chant de combat",
    "tradition": "chant",
    "voie": null,
    "type": "utilitaire",
    "rang": 2,
    "conditions": null,
    "cible": "Jusqu’à cinq créatures de votre choix à portée moyenne qui peuvent vous entendre",
    "zone": null,
    "duree": "Concentration, jusqu’à 1 min",
    "dureeNorm": {
      "type": "concentration",
      "max": "jusqu’à 1 min"
    },
    "effet": "Vous commencez à chanter. Pendant toute la durée du sort, chaque cible fait ses jets d’attaque avec 1 avantage et inflige 1d6 dégâts supplémentaires lors de ses attaques de mêlée.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 29
    }
  },
  {
    "id": "phi-chant-rythme-contagieux",
    "nom": "Rythme contagieux",
    "tradition": "chant",
    "voie": null,
    "type": "attaque",
    "rang": 3,
    "conditions": null,
    "cible": null,
    "zone": null,
    "duree": "1 min",
    "dureeNorm": {
      "type": "minutes",
      "n": 1
    },
    "effet": "Vous jouez un air entraînant. Lorsque vous lancez le sort, et à chacun de vos tours pendant la durée du sort, choisissez une créature à portée courte. Elle doit réussir un test de Volonté ou être déplacée de sa Vitesse au maximum dans la direction de votre choix, puis être immobilisée jusqu’à la fin du round.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 29
    }
  },
  {
    "id": "phi-chant-triste-hymne-funebre",
    "nom": "Triste hymne funèbre",
    "tradition": "chant",
    "voie": null,
    "type": "attaque",
    "rang": 3,
    "conditions": null,
    "cible": "Jusqu’à dix créatures de votre choix à portée moyenne qui peuvent vous entendre",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Vous chantez ou jouez un air triste. Chaque cible doit réussir un test de Volonté ou être affaiblie aussi longtemps que vous vous concentrez, jusqu’à 1 min. Lorsqu’elle est affaiblie ainsi, la cible est également ralentie. Lorsque vous utilisez une action pour vous concentrer sur le sort, chaque cible affectée doit réussir un jet de Volonté ou gagner 1 Folie. Une cible affectée peut utiliser une action pour effectuer un test de Volonté et mettre fin à l’effet sur elle-même en cas de succès. Cet effet prend fin pour toutes les cibles si vous arrêtez de chanter ou de jouer ou si vous lancez un autre sort.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 29
    }
  },
  {
    "id": "phi-chant-bourdonnement-exasperant",
    "nom": "Bourdonnement exaspérant",
    "tradition": "chant",
    "voie": null,
    "type": "attaque",
    "rang": 4,
    "conditions": null,
    "cible": null,
    "zone": null,
    "duree": "Concentration, jusqu’à 1 min",
    "dureeNorm": {
      "type": "concentration",
      "max": "jusqu’à 1 min"
    },
    "effet": "Un étrange bourdonnement émane de votre bouche pendant toute la durée du sort. Lorsque vous lancez ce sort, et à nouveau lorsque vous utilisez une action pour vous concentrer dessus, choisissez une créature à portée moyenne qui peut vous entendre. Elle doit faire un jet de Volonté. Sur un succès, elle est immunisée contre cette utilisation du sort. Sur un échec, elle est étourdie pour la durée du sort. Lorsqu’elle est ainsi étourdie, la créature accorde 1 avantage aux jets d’attaque effectués contre elle et effectue ses tests pour résister aux attaques avec 1 désavantage. Si elle ne peut pas vous entendre du tout à la fin du round parce qu’elle est assourdie, qu’elle se trouve dans une zone que le son ne peut pas atteindre ou qu’elle est suffisamment éloignée pour que le MJ juge que le son ne peut pas l’atteindre, elle se débarrasse de l’affliction étourdi.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 29
    }
  },
  {
    "id": "phi-chant-des-epees-aux-socs-de-charrue",
    "nom": "Des épées aux socs de charrue",
    "tradition": "chant",
    "voie": null,
    "type": "attaque",
    "rang": 4,
    "conditions": null,
    "cible": "Toutes les créatures à portée moyenne qui peuvent vous entendre",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Vous chantez ou jouez un chant de paix et d’harmonie Chaque cible doit réussir un jet de Volonté avec 1 désavantage ou être affectée par votre musique tant qu’elle vous entend chanter ou jouer. Une cible ainsi affectée ne peut pas utiliser d’actions pour attaquer ou lancer des sorts offensifs. L’effet prend fin immédiatement pour une cible si une autre créature utilise une action ou une action déclenchée pour l’attaquer ou lui lancer un sort offensif.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 29
    }
  },
  {
    "id": "phi-chant-chant-de-discorde",
    "nom": "Chant de discorde",
    "tradition": "chant",
    "voie": null,
    "type": "attaque",
    "rang": 5,
    "conditions": null,
    "cible": null,
    "zone": null,
    "duree": "Concentration, jusqu’à 1 min",
    "dureeNorm": {
      "type": "concentration",
      "max": "jusqu’à 1 min"
    },
    "effet": "Lorsque vous lancez le sort, et à nouveau lorsque vous utilisez une action pour vous concentrer dessus, choisissez une créature à portée moyenne qui peut vous entendre. Elle doit faire un test de Volonté avec 1 désavantage. En cas de succès, elle est immunisée contre cette utilisation du sort ; en cas d’échec, elle est contrainte pour la durée du sort. Tant qu’elle est contrainte ainsi, elle effectue ses jets d’attaque avec 1 avantage et inflige 1d6 dégâts supplémentaires. Si une créature contrainte par ce sort subit des dégâts, elle peut faire un test de Volonté avec 1 désavantage. Sur un succès elle se débarrasse de l’affliction, sur un échec elle gagne 1 Folie. Elle se débarrasse également de l’affliction si elle ne peut pas vous entendre à la fin du round.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 30
    }
  },
  {
    "id": "phi-chant-chant-de-seduction",
    "nom": "Chant de séduction",
    "tradition": "chant",
    "voie": null,
    "type": "attaque",
    "rang": 5,
    "conditions": null,
    "cible": null,
    "zone": "Une sphère de 20 m de rayon centrée sur un point de l’espace que vous occupez",
    "duree": "Concentration, jusqu’à 1 min",
    "dureeNorm": {
      "type": "concentration",
      "max": "jusqu’à 1 min"
    },
    "effet": "Vous chantez ou jouez une chanson étrange qui fait vibrer la corde sensible de tous ceux qui l’entendent. La musique se répand dans la zone pendant toute la durée du sort. Si vous vous déplacez, la zone se déplace avec vous et reste centrée sur un point de votre espace. Chaque créature qui se trouve dans la zone lorsque vous lancez le sort ou qui entre dedans doit faire un test de Volonté avec 1 avantage. La créature est charmée pendant 1 h en cas d’échec, ou immunisée contre cette utilisation du sort sur un succès. Une créature ainsi charmée doit faire un tour rapide à chaque round et se rapprocher de vous par le chemin le plus court jusqu’à ce qu’elle ne puisse plus s’approcher. Si la créature ne peut pas se rapprocher plus de vous, elle peut agir normalement, mais effectue obligatoirement un tour rapide. Si une créature charmée par ce sort subit des dégâts, elle effectue un test de Volonté avec 3 désavantages. Elle se débarrasse de l’affliction charmé en cas de succès, ou gagne 1 Folie en cas d’échec.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": {
      "rayonM": 20,
      "familles": [
        "zone"
      ],
      "suit": true
    },
    "source": {
      "livre": "PHI",
      "page": 30
    }
  },
  {
    "id": "phi-chant-chant-des-sirenes",
    "nom": "Chant des sirènes",
    "tradition": "chant",
    "voie": null,
    "type": "attaque",
    "rang": 6,
    "conditions": null,
    "cible": null,
    "zone": "Une sphère de 500 m de rayon centrée sur un point de l’espace que vous occupez",
    "duree": "Concentration, jusqu’à 1 h",
    "dureeNorm": {
      "type": "concentration",
      "max": "jusqu’à 1 h"
    },
    "effet": "Vous créez une musique inquiétante qui se répand dans toute la zone pendant toute la durée du sort. Toute créature qui peut l’entendre gagne 1 Folie et devient affaiblie jusqu’à la fin du prochain round, à moins qu’elle ne se rapproche de vous. Une créature peut utiliser une action pour faire un test de Volonté avec 1 désavantage. Sur un succès, elle est immunisée contre cette utilisation du sort jusqu’à la fin de l’effet. Si une créature capable d’entendre la musique vous voit à n’importe quel moment de son déplacement, elle doit faire un test de Volonté avec 3 désavantages. En cas d’échec, elle est stupéfaite jusqu’à la fin de l’effet. Si une créature affectée subit des dégâts ou cumule de la Folie, l’effet prend fin pour elle.",
    "declenche": null,
    "sacrifice": "Vous pouvez utiliser une action et dépenser une utilisation de ce sort pour lancer le sort chant de séduction.",
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 30
    }
  },
  {
    "id": "phi-chant-hymne-a-la-renaissance",
    "nom": "Hymne à la renaissance",
    "tradition": "chant",
    "voie": null,
    "type": "utilitaire",
    "rang": 6,
    "conditions": null,
    "cible": "Le cadavre d’une créature mortelle décédée depuis moins de 48 h et se trouvant à portée courte",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Lorsque vous lancez ce sort, vous devez vous concentrer pendant 10 min, durant lesquelles vous chantez ou jouez de la musique. Lorsque vous avez terminé, vous pouvez peut-être redonner vie à la cible. Si l’âme de la cible réside au Royaume des morts, elle retourne dans son corps et la cible est ramenée à la vie. Elle guérit de 1 dégât, gagne 1d6 Folie et devient affaiblie jusqu’à ce qu’elle termine un repos. Lorsqu’elle est ainsi affaiblie, elle est également fatiguée. Si l’âme de la cible se trouve en Enfer, vous devez effectuer un test de Volonté avec un nombre de désavantages égal à sa valeur de Corruption. En cas de succès, vous ramenez la cible à la vie, comme décrit ci-dessus. Sur un échec, 1d3 furies (L’Ombre, p. 234) apparaissent dans des espaces dégagés à portée courte et jouent au prochain tour disponible. Elles sont hostiles envers vous et les membres de votre groupe.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 30
    }
  },
  {
    "id": "phi-chant-voix-du-tonnerre",
    "nom": "Voix du tonnerre",
    "tradition": "chant",
    "voie": null,
    "type": "attaque",
    "rang": 7,
    "conditions": null,
    "cible": null,
    "zone": "Un cône de 20 m de long ayant pour origine un point de l’espace que vous occupez",
    "duree": null,
    "dureeNorm": null,
    "effet": "Vous parlez et émettez une vague d’énergie sonore destructrice qui inflige 60 dégâts à tous les objets de la zone d’effet. Chaque créature présente dans la zone doit faire un test de Force avec 1 désavantage. Sur un échec, une créature subit 8d6 dégâts, devient assourdie pendant 1d3 jours et se fait repousser à 1d6 m de vous avant de tomber à terre. Sur un succès, elle subit seulement la moitié des dégâts.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 31
    }
  },
  {
    "id": "phi-chant-choeur-celeste",
    "nom": "Chœur céleste",
    "tradition": "chant",
    "voie": null,
    "type": "utilitaire",
    "rang": 8,
    "conditions": null,
    "cible": null,
    "zone": "Une sphère de 20 m de rayon centrée sur un point de l’espace que vous occupez",
    "duree": "Concentration, jusqu’à 1 h",
    "dureeNorm": {
      "type": "concentration",
      "max": "jusqu’à 1 h"
    },
    "effet": "Vous élevez votre voix vers les cieux, offrant un chant magnifique et émouvant auquel les voix célestes ajoutent un accompagnement, tandis que la lumière du soleil remplit la zone, se déplaçant avec vous et restant centrée sur un point de votre espace jusqu’à ce que le sort prenne fin. Lorsque vous lancez ce sort, vous pouvez choisir n’importe quel nombre de créatures dans la zone d’effet. Chacune bénéficie des avantages suivants tant qu’elle reste dans la zone. • Bonus de +10 à la Santé • Jets d’attaque et tests effectués avec 2 avantages • 2 désavantages aux jets d’attaque effectués contre elle • Immunité contre les afflictions charmé, contraint et effrayé De plus, vous pouvez choisir un nombre quelconque de créatures dans la zone et leur infliger les effets néfastes suivants. • Malus de –10 à la Santé • Jets d’attaque et tests effectués avec 2 désavantages • 2 avantages aux jets d’attaque effectués contre elle • Obligation de réussir un test de Volonté à la fin de chaque round passé dans la zone ou devenir charmée et, lorsqu’ainsi charmée, effrayée jusqu’à la fin du round suivant Effet secondaire. Vous devez faire un test de Volonté avec 4 désavantages. Vous gagnez 1d6 Folie sur un succès, ou 2d6 Folie sur un échec.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": {
      "rayonM": 20,
      "familles": [
        "lumiere"
      ],
      "suit": true
    },
    "source": {
      "livre": "PHI",
      "page": 31
    }
  },
  {
    "id": "phi-chant-souffler-dans-le-cor",
    "nom": "Souffler dans le cor",
    "tradition": "chant",
    "voie": null,
    "type": "utilitaire",
    "rang": 9,
    "conditions": null,
    "cible": "Une structure entièrement entourée d’un cube de 500 m d’arête partant d’un point situé à portée courte",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Vous créez le son de cent cors pour remplir l’air d’un bruit douloureux. La cible subit des dégâts égaux à sa Santé et tombe en morceaux. Toutes les créatures à l’intérieur de la structure dont la valeur de Santé est inférieure ou égale à 50 subissent également des dégâts égaux à leur Santé, et leurs cadavres sont ensevelis sous les décombres. Les créatures dans la structure qui ont une valeur de Santé supérieure à 50 doivent effectuer un test de Force avec 3 désavantages. Une créature subit 8d6 + 50 dégâts et se retrouve ensevelie sous 1,8 m de débris en cas d’échec. Sur un succès, elle subit seulement la moitié des dégâts. Une créature ensevelie subit 1d6 dégâts et est aveuglée et assourdie. À la fin de chaque round, elle subit 1d6 dégâts jusqu’à ce qu’elle ne soit plus ensevelie. Elle peut utiliser une action pour essayer de se dégager à l’aide d’un test de Force avec 1 désavantage. Sur un succès, elle remonte de 60 cm vers la surface. Une créature peut libérer une cible enterrée en creusant. Elle peut utiliser ses mains, ou d’autres appendices, pour creuser sur une profondeur de 30 cm par round de travail. Si elle utilise des outils, comme une pelle, elle creuse de 80 cm par round de travail. Si la cible est ensevelie sous de la pierre, la créature ne peut creuser qu’à l’aide d’outils et gagne 2,5 cm par round passé à travailler de cette façon. Plusieurs créatures travaillant ensemble peuvent libérer les cibles plus rapidement. Certains sorts peuvent accélérer la récupération des cibles affectées, à la discrétion du MJ. Effet secondaire. Vous devez faire un test de Volonté avec 4 désavantages. Vous subissez 8d6 dégâts en cas d’échec, ou la moitié sur un succès.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 31
    }
  },
  {
    "id": "phi-chant-musique-des-spheres",
    "nom": "Musique des sphères",
    "tradition": "chant",
    "voie": null,
    "type": "utilitaire",
    "rang": 10,
    "conditions": null,
    "cible": null,
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Lorsque vous lancez ce sort, vous devez vous concentrer pendant 1 h, durant laquelle vous chantez ou jouez de la musique. Lorsque vous terminez, vous modifiez la réalité d’une manière ou d’une autre. Vous pouvez choisir l’un des effets suivants : • Lancer un sort de rang 8 ou moins de n’importe quelle tradition. Si vous lancez un sort qui a un effet secondaire, vous pouvez le faire sans subir cet effet. • Créer un objet non magique d’une valeur maximale de 100 000 co. • Redonner vie à un maximum de dix créatures mortes à portée longue, chacune d’entre elles guérissant d’un montant de dégâts égal à sa vitesse de guérison. • Choisir jusqu’à dix créatures dans votre champ de vision et permettez à chacune d’elles de guérir de tous les dégâts qu’elle a subis, de se débarrasser de toutes ses afflictions, de mettre fin à toutes les malédictions dont elle fait l’objet et d’être de nouveau dans la force de l’âge. • Annuler les effets de tout sort de rang 9 ou inférieur lancé dans un rayon de 1,5 km autour de vous. • Remodeler le paysage dans un rayon de 1,5 km autour de vous, de sorte que vous pouvez faire surgir une montagne du sol ou engloutir la zone sous les eaux. • Choisir une créature dans votre champ de vision. Si sa Difficulté est inférieure ou égale à 750, vous la retirez de l’existence. • D’autres utilisations de ce sort sont possibles avec l’accord du MJ. Effet secondaire. Vous devez faire un test de Volonté avec 5 désavantages. En cas de succès, vous devez attendre au moins 1 an et 1 jour avant de pouvoir lancer à nouveau ce sort. Sur un échec, votre corps se dissipe en particules étincelantes qui s’envolent vers le ciel, où elles ne font plus qu’un avec l’univers.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 31
    }
  },
  {
    "id": "phi-chaos-bouclier-du-chaos",
    "nom": "Bouclier du chaos",
    "tradition": "chaos",
    "voie": null,
    "type": "utilitaire",
    "rang": 0,
    "conditions": null,
    "cible": null,
    "zone": null,
    "duree": "1 min",
    "dureeNorm": {
      "type": "minutes",
      "n": 1
    },
    "effet": "Des couleurs dansent autour de vous et marbrent votre corps pendant toute la durée du sort. Elles émettent de la lumière dans un rayon de 2 m centré sur un point de votre espace. Chaque fois qu’une créature effectue un jet d’attaque contre vous, les couleurs imposent 1 désavantage sur le jet d’attaque. Après avoir résolu l’attaque, lancez un d6. Sur un 3 ou moins, le sort prend fin.",
    "declenche": "À votre tour, vous pouvez utiliser une action déclenchée pour lancer ce sort.",
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": {
      "rayonM": 2,
      "familles": [
        "lumiere"
      ],
      "suit": true
    },
    "source": {
      "livre": "PHI",
      "page": 33
    }
  },
  {
    "id": "phi-chaos-eruption-chaotique",
    "nom": "Éruption chaotique",
    "tradition": "chaos",
    "voie": null,
    "type": "attaque",
    "rang": 0,
    "conditions": null,
    "cible": null,
    "zone": "Une sphère de 1 m de rayon centrée sur un point de l’espace que vous occupez.",
    "duree": null,
    "dureeNorm": null,
    "effet": "Des couleurs vives jaillissent de votre personne avant de se dissiper. Chaque créature dans la zone, vous compris, doit faire un test de Force avec 1 désavantage. Sur un échec, lancez un d6. Sur un 4 ou plus, la créature est repoussée de 1d6 m en ligne droite depuis le point d’origine de la zone, dans la direction de votre choix. Sur un 3 ou moins, la créature est affaiblie pendant 1 round.",
    "declenche": "À votre tour, vous pouvez utiliser une action déclenchée pour lancer ce sort.",
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 33
    }
  },
  {
    "id": "phi-chaos-hasard",
    "nom": "Hasard",
    "tradition": "chaos",
    "voie": null,
    "type": "utilitaire",
    "rang": 1,
    "conditions": null,
    "cible": null,
    "zone": "Une sphère de 3 m de rayon centrée sur un point à votre portée",
    "duree": null,
    "dureeNorm": null,
    "effet": "Une gerbe de couleurs se répand dans la zone, soumettant chaque créature qui s’y trouve au hasard pendant 1 min. Les créatures affectées par ce sort doublent le nombre obtenu à l’aide d’un avantage ou d’un désavantage, de sorte qu’un jet donnant un 6 compte pour un 12. À la fin de chaque round, chaque créature affectée par ce sort doit effectuer un test de Volonté. En cas d’échec, une créature reçoit 1 Folie.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 33
    }
  },
  {
    "id": "phi-chaos-transformation-improbable",
    "nom": "Transformation improbable",
    "tradition": "chaos",
    "voie": null,
    "type": "attaque",
    "rang": 1,
    "conditions": null,
    "cible": "Une créature vivante à portée courte",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Vous lancez une gerbe de couleurs sur la cible. Faites un jet d’attaque de Volonté contre sa Force. Sur un succès, elle est affaiblie pendant 1 round et son corps semble se remanier momentanément. Lorsque la cible est ainsi affaiblie, elle est également effrayée. Chaque créature à portée courte de la cible et qui peut la voir doit réussir un test de Volonté avec 1 désavantage sinon elle est effrayée pendant 1 round.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": "Vous faites également prendre à la cible la forme d’un petit animal (L’Ombre, p. 219), comme si elle avait été affectée par un sort de Transformation. Elle reste sous cette forme pendant 1 min ou jusqu’à ce qu’elle subisse des dégâts.",
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 33
    }
  },
  {
    "id": "phi-chaos-chaos-dechaine",
    "nom": "Chaos déchaîné",
    "tradition": "chaos",
    "voie": null,
    "type": "utilitaire",
    "rang": 2,
    "conditions": null,
    "cible": null,
    "zone": "Une sphère de 5 m de rayon centrée sur un point à votre portée",
    "duree": "1 min",
    "dureeNorm": {
      "type": "minutes",
      "n": 1
    },
    "effet": "Un nuage bourdonnant de lumières scintillantes se répand dans la zone et y reste pendant toute la durée du sort. Il accorde 2 avantages aux jets d’attaque des créatures situées dans la zone lorsqu’elles lancent des sorts offensifs et impose 2 désavantages aux tests des créatures situées en dehors de la zone pour résister aux sorts offensifs lancés depuis la zone. Cependant, lorsqu’une créature située dans la zone lance un sort, elle doit réussir un test de Volonté ou subir 1d6 dégâts dus à l’exposition à l’énergie chaotique.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 33
    }
  },
  {
    "id": "phi-chaos-lance-chromatique",
    "nom": "Lance chromatique",
    "tradition": "chaos",
    "voie": null,
    "type": "attaque",
    "rang": 2,
    "conditions": null,
    "cible": "Une créature à portée moyenne",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Un arc-en-ciel spiralé bondit de votre main. Faites un jet d’attaque de Volonté contre l’Agilité de la cible. Sur un succès, elle subit 2d6 + 5 dégâts. Ensuite, lancez un d6. Sur un 3 ou moins, la cible subit des dégâts réduits de moitié quelle que soit leur source pendant 1d6 rounds. Sur un 4 ou plus, la cible subit des dégâts doublés quelle que soit leur source pendant 1d6 rounds.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 33
    }
  },
  {
    "id": "phi-chaos-orbe-du-chaos",
    "nom": "Orbe du chaos",
    "tradition": "chaos",
    "voie": null,
    "type": "attaque",
    "rang": 3,
    "conditions": null,
    "cible": "Point visible sur une surface solide à portée moyenne",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Vous rassemblez une boule d’énergie chaotique agitée et la jetez sur la cible. Lorsque elle atteint sa cible ou heurte une surface solide avant, elle explose en une sphère de 3 m de rayon centrée sur le point d’impact. L’énergie inflige 3d6 dégâts à tout ce qui se trouve dans la zone d’effet. Toute créature dans cette zone doit effectuer un test d’Agilité. Elle ne subit que la moitié des dégâts sur un succès. Ensuite, lancez un d6. Sur un nombre est impair, le sort prend fin. Sur un nombre pair, la boule rebondit à 1d6 m. Lancez un d6 : sur un chiffre pair, vous choisissez la direction, sur un chiffre impair, c’est le MJ. Lorsque la boule arrive sur une nouvelle surface, elle explose comme décrit précédemment. Une créature ne peut subir les dégâts de ce sort qu’une seule fois par round et par lancement du sort, quel que soit le nombre de fois où elle se trouve dans la zone d’explosion. Lancez à nouveau un d6 pour déterminer si la boule continue de rebondir ou si le sort prend fin. Poursuivez ce processus jusqu’à ce que le sort se termine.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 33
    }
  },
  {
    "id": "phi-chaos-vers-scintillants",
    "nom": "Vers scintillants",
    "tradition": "chaos",
    "voie": null,
    "type": "attaque",
    "rang": 3,
    "conditions": null,
    "cible": "Jusqu’à trois créatures à portée moyenne.",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Vous tendez la main pour libérer une volute sinueuse et scintillante vers chacune des cibles. Faites un jet d’attaque de Volonté contre l’Agilité de la cible pour chaque volute. En cas d’échec, elle se dissipe. Sur un succès, elle touche la cible, s’insinue en elle et fait jaillir de la lumière de ses yeux et ses orifices dans un rayon de 10 m pendant 1 min. La lumière accorde 1 avantage aux jets d’attaque contre une cible affectée. Lorsqu’une cible émettant de la lumière de cette manière effectue un tour, lancez un d6 et consultez le tableau suivant pour savoir ce qu’elle fait. d6 Effet La cible ne peut pas utiliser une action ni se déplacer. 1 Au lieu de cela, elle subit des révélations perturbantes et gagne 1d3 Folie. La cible est immobilisée pendant 1 round, durant lequel 2 elle flotte à 1d6 m dans les airs. À la fin de l’effet, elle tombe au sol. 3 La cible peut agir normalement, mais elle effectue ses jets d’attaque et ses tests avec 1 désavantage. La lumière qui émane de la cible finit par l’enflammer. 4 Elle subit 1d6 dégâts à la fin de chaque round jusqu’à ce qu’une créature utilise une action pour éteindre les flammes. La cible peut agir normalement. La cible se téléporte dans un espace dégagé de 5 son choix à portée courte et peut ensuite agir normalement. La cible peut agir normalement. Elle effectue ses jets 6 d’attaque et ses tests avec 3 avantages jusqu’à la fin de son tour.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 33
    }
  },
  {
    "id": "phi-chaos-curieux-changements",
    "nom": "Curieux changements",
    "tradition": "chaos",
    "voie": null,
    "type": "utilitaire",
    "rang": 4,
    "conditions": null,
    "cible": null,
    "zone": "Cube de 5 m d’arête au maximum, partant d’un point situé à portée courte",
    "duree": null,
    "dureeNorm": null,
    "effet": "Le chaos s’abat sur tout ce qui se trouve dans la zone d’effet. Chaque objet qui n’est pas équipé ou transporté par une créature se déforme, se tord et change de couleur. Cela n’affecte cependant pas sa fonctionnalité. Chaque créature présente dans la zone d’effet doit faire un test de Volonté avec 1 désavantage. Une créature gagne 1 Folie en cas d’échec. Sur un succès, elle est affectée par un changement aléatoire. Lancez un d6 pour chaque créature qui obtient un succès et consultez le tableau suivant. d6 Effet La créature devient un monstre (L’Ombre, p. 248) de son Gabarit et utilise les statistiques de sa nouvelle 1 forme à la place des siennes. L’effet dure jusqu’à ce que la cible soit blessée ou neutralisée ou jusqu’à ce que vous terminiez un repos. 2 La créature gagne le trait terrifiant pendant 1 min. Le Gabarit de la créature augmente de 1d6 pen- 3 dant 1 min. S’il n’y a pas assez de place pour une créature de ce nouveau Gabarit, la cible subit 5d6 dégâts et l’effet prend fin immédiatement. 4 Le Gabarit de la créature, mais rien de ce qu’elle porte ou transporte, devient de 1/2 pendant 1 min. La créature se téléporte dans un espace dégagé de 5 votre choix situé dans un rayon de 1,5 km autour de vous. La créature bénéficie d’un bonus de +20 à la Santé et 6 effectue tous ses tests et jets d’attaque avec 1 avantage. Cet effet dure 1 min.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": "Lancez deux fois le dé pour voir ce qui arrive à la créature et appliquez-lui les deux effets.",
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 34
    }
  },
  {
    "id": "phi-chaos-probabilites-chaotiques",
    "nom": "Probabilités chaotiques",
    "tradition": "chaos",
    "voie": null,
    "type": "utilitaire",
    "rang": 4,
    "conditions": null,
    "cible": "Une sphère de 10 m de rayon centrée sur un point situé à votre portée",
    "zone": null,
    "duree": "1 min",
    "dureeNorm": {
      "type": "minutes",
      "n": 1
    },
    "effet": "Une vague de lumière bleue électrique se répand dans la zone et y reste pendant toute la durée du sort, produisant par moment des bruits musicaux étranges et des lumières clignotantes, transformant les éventuelles ténèbres de la zone en ombres. Jusqu’à la fin de l’effet, lorsqu’une créature fait un jet d’attaque ou un test, elle doit lancer deux d20 supplémentaires tandis que vous lancez un d6. Si vous obtenez un nombre impair, la créature utilise le plus petit nombre obtenu sur les d20. Si vous obtenez un nombre pair, elle utilise le nombre le plus élevé obtenu sur ces dés.",
    "declenche": null,
    "sacrifice": "Vous pouvez utiliser une action et dépenser une utilisation de ce sort pour lancer le sort magie sauvage (L’Ombre, p. 121).",
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 34
    }
  },
  {
    "id": "phi-chaos-faconner-la-magie",
    "nom": "Façonner la magie",
    "tradition": "chaos",
    "voie": null,
    "type": "utilitaire",
    "rang": 5,
    "conditions": null,
    "cible": null,
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Vous ployez et tordez l’énergie magique libérée lorsque vous lancez ce sort afin qu’elle prenne une forme utile. Choisissez un sort de n’importe quelle tradition de rang 5 ou inférieur. Effectuez un test de Volonté avec un nombre de désavantages égal au rang du sort choisi. Sur un succès, vous lancez le sort choisi. Sur un échec, la magie vous échappe et explose dans une sphère d’un rayon égal au rang du sort choisi (en mètres). Vous et tout ce qui se trouve dans la zone subissez 6d6 dégâts. Toute créature dans la zone qui obtient un succès sur un test de Volonté subit seulement la moitié des dégâts.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 34
    }
  },
  {
    "id": "phi-chaos-vortex-chaotique",
    "nom": "Vortex chaotique",
    "tradition": "chaos",
    "voie": null,
    "type": "attaque",
    "rang": 5,
    "conditions": null,
    "cible": null,
    "zone": "Cylindre de 10 m de haut pour un rayon de 5 m , centré sur un point à portée longue",
    "duree": "Concentration, jusqu’à 1 min",
    "dureeNorm": {
      "type": "concentration",
      "max": "jusqu’à 1 min"
    },
    "effet": "Des vapeurs brillantes et des lumières clignotantes se répandent dans la zone et tourbillonnent pour l’obscurcir fortement. Ce vortex reste en place pendant toute la durée du sort. Chaque fois que vous utilisez une action pour vous concentrer sur ce sort, vous pouvez faire un test de Volonté. Sur un succès, vous pouvez le déplacer parallèlement au sol d’au maximum 5 m. En cas d’échec, c’est le MJ qui le déplace ainsi dans la direction de son choix. Toute créature ayant une valeur de Santé de 15 ou moins située dans l’espace du vortex lorsqu’il apparaît ou qui y pénètre par la suite meurt. Son corps ainsi que tout ce qu’elle porte et transporte, à l’exception des reliques, se désagrège en nuages colorés qui rejoignent le vortex. Les reliques tombent au sol dans l’espace du vortex, intactes. Les créatures dont la valeur de Santé est supérieure à 15 et qui se trouvent dans l’espace du vortex lorsqu’il apparaît ou qui y pénètrent par la suite doivent effectuer un test de Volonté. Une créature subit 4d6 dégâts à cause de l’énergie sauvage en cas d’échec, la moitié sur un succès. Une créature ne peut subir ces dégâts qu’une seule fois par round et par utilisation du sort, quel que soit le nombre de fois où elle entre dans l’espace du vortex au cours de ce round. Enfin, chaque fois qu’une créature à portée moyenne du vortex lance un sort, lancez un d6 et consultez le tableau suivant. d6 Effet Une impulsion d’énergie se propage sur 1d6 m à partir du vortex et se dissipe. Tout ce qui se trouve dans la 1 zone de l’impulsion et en dehors de l’espace occupé par le vortex doit réussir un test d’Agilité ou subir 2d6 dégâts. 2 Le vortex se déplace de 1d6 m vers la créature déclencheur. 3 Il ne se passe rien. 4 Le vortex s’éloigne de 1d6 m de la créature déclencheur. 5 Le rayon du vortex augmente de 1d3 m. Une impulsion d’énergie se propage sur 2d6 m à partir du vortex et se dissipe. Elle inflige 5d6 dégâts à tout 6 ce qu’elle touche. Une créature qui subirait ces dégâts peut faire un test d’Agilité: sur un succès, elle subit la moitié des dégâts seulement.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 34
    }
  },
  {
    "id": "phi-chaos-pouvoir-du-chaos",
    "nom": "Pouvoir du chaos",
    "tradition": "chaos",
    "voie": null,
    "type": "utilitaire",
    "rang": 6,
    "conditions": null,
    "cible": null,
    "zone": null,
    "duree": "1 min",
    "dureeNorm": {
      "type": "minutes",
      "n": 1
    },
    "effet": "Vous inondez votre corps d’énergie magique brute, devenant un réceptacle vivant pour sa puissance pour la durée du sort. Ce dernier a plusieurs effets. Lumière intérieure. De la lumière émane de vos yeux, de vos narines et de votre bouche, illuminant la zone située dans un cône de 20 m de long. Magie amplifiée. Jusqu’à la fin du sort, lorsque vous lancez un sort offensif, vous effectuez le jet d’attaque avec 2 avantages tandis que les créatures qui effectuent le test pour résister à l’attaque subissent 2 désavantages. De plus, vos sorts offensifs infligent 2d6 dégâts supplémentaires. Chaos dévastateur. Lorsque vous lancez un sort, lancez un d6 pour voir ce qui se passe. Sur un 1, 1d6 petits démons apparaissent dans des espaces dégagés autour de vous et attaquent la créature la plus proche d’eux au prochain tour disponible. De 2 à 5, il ne se produit rien de spécial. Sur un 6, l’énergie magique brute se répand d’un point de votre espace dans un rayon égal au rang du sort que vous lancez (en mètres). L’énergie inflige 3d6 dégâts à tout ce qui se trouve dans la zone, vous excepté. Toute créature dans cette zone doit effectuer un test d’Agilité. Elle ne subit que la moitié des dégâts sur un succès. d6 Effet 1 Il ne se passe rien. La créature doit faire un test de Perception avec 1 2 désavantage. En cas d’échec, elle se téléporte dans un espace dégagé de votre choix à moins de 2d6 m du mur et se trouve étourdie pendant 1 round. 3 La créature doit réussir un test de Volonté avec 2 désavantages, sinon vous la contraignez jusqu’à la fin du sort. La créature doit réussir un test d’Intellect avec 3 désa4 vantages ou être immobilisée pendant 1 round et subir à nouveau l’effet du mur à son prochain tour. La créature doit faire un test d’Agilité avec 4 désavantages. Sur un échec, la créature subit 5d6 dégâts, est 5 projetée à 2d6 m du mur et atterrit à terre où elle reste stupéfaite pendant 1 round. Sur un succès, elle se téléporte dans un espace de votre choix à moins de 2d6 m du mur. La créature doit faire un test de Force avec 5 désavantages. Elle subit des dégâts égaux à sa Santé et 6 disparaît à jamais en cas d’échec. Sur un succès, elle subit des dégâts égaux à la moitié de sa Santé et se téléporte à 1d6 x 1,5 km dans un espace dégagé au choix du MJ.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 35
    }
  },
  {
    "id": "phi-chaos-remodeler",
    "nom": "Remodeler",
    "tradition": "chaos",
    "voie": null,
    "type": "utilitaire",
    "rang": 6,
    "conditions": null,
    "cible": "Une créature consentante à votre portée",
    "zone": null,
    "duree": "1d6 h",
    "dureeNorm": {
      "type": "autre",
      "texte": "1d6 h"
    },
    "effet": "Vous touchez la cible et lui insufflez de l’énergie chaotique brute pour modifier son apparence. Vous pouvez lui apporter toutes les modifications esthétiques que vous souhaitez et modifier son Gabarit de 15 cm au maximum et son poids d’au plus 30 %. Vous pouvez donner un air plus âgé ou plus jeune à votre cible et même la faire sembler d’un sexe différent du sien. De plus, lancez un d3 pour chaque attribut. Sur un 1, la cible subit un malus de –1d3 à cet attribut. Sur un 2, il ne se passe rien. Sur un 3, la cible bénéficie d’un bonus de +1d3 à l’attribut. Un bonus ne peut pas faire passer un attribut au-dessus de 20 et un malus ne peut le réduire en dessous de 1. Les bonus et les malus persistent jusqu’à la fin du sort, sans toutefois modifier les caractéristiques de la cible.",
    "declenche": null,
    "sacrifice": "Vous pouvez utiliser une action et dépenser une utilisation de ce sort pour lancer le sort façonner la magie.",
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 35
    }
  },
  {
    "id": "phi-chaos-barriere-scintillante",
    "nom": "Barrière scintillante",
    "tradition": "chaos",
    "voie": null,
    "type": "utilitaire",
    "rang": 7,
    "conditions": null,
    "cible": null,
    "zone": "Ligne modulable de 35 m de long, 10 m de haut et 1 m de large, partant d’un point situé à portée longue",
    "duree": "Concentration, jusqu’à 1 min ; voir l’effet",
    "dureeNorm": {
      "type": "concentration",
      "max": "jusqu’à 1 min ; voir l’effet"
    },
    "effet": "Des couleurs opaques et chatoyantes se répandent dans la zone pour former un mur qui obscurcit totalement tout ce qui se trouve derrière lui pendant toute la durée du sort. Ce mur émet de la lumière dans un rayon de 20 m. Si vous vous concentrez pendant toute la minute, le mur reste ensuite en place pendant une heure sans nécessiter votre attention. Tout objet qui n’est pas une relique et se trouve dans l’espace occupé par le mur subit des dégâts égaux à sa Santé et disparaît. Pour toute créature se trouvant dans l’espace du mur lorsqu’il apparaît ou qui y entre ensuite, lancez un d6 et consultez le tableau. Une créature ne peut être affectée par le mur qu’une seule fois par round et par utilisation de ce sort, quel que soit le nombre de fois où elle entre dans l’espace du mur",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 35
    }
  },
  {
    "id": "phi-chaos-horde-de-monstres",
    "nom": "Horde de monstres",
    "tradition": "chaos",
    "voie": null,
    "type": "utilitaire",
    "rang": 8,
    "conditions": null,
    "cible": "Un nombre quelconque d’objets à portée moyenne dont le Gabarit total ne dépasse pas 10",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Chaque cible devient un monstre (L’Ombre, p. 248) de son Gabarit. Les objets de Gabarit inférieur à 1 sont considérés comme des objets de Gabarit 1 dans le cadre de ce sort. Tous les groupes de dix monstres de Gabarit 1 fusionnent pour former une troupe (L’Ombre, p. 266). Les monstres sont hostiles à toutes les créatures qui ne sont pas des monstres et agissent dès le prochain tour disponible.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 35
    }
  },
  {
    "id": "phi-chaos-chaos-absolu",
    "nom": "Chaos absolu",
    "tradition": "chaos",
    "voie": null,
    "type": "utilitaire",
    "rang": 9,
    "conditions": null,
    "cible": null,
    "zone": "Cercle de 1,5 km de rayon au sol centré sur un point situé à votre portée",
    "duree": "Permanente",
    "dureeNorm": {
      "type": "autre",
      "texte": "Permanente"
    },
    "effet": "Lorsque vous lancez ce sort, vous devez vous concentrer pendant 8 h, durant lesquelles vous imprégnez la zone de chaos. Si vous y parvenez, la zone fonctionne ensuite comme si elle était soumise à l’effet Étrange magie (L’Ombre p. 198). Effet secondaire. Effectuez un test de Volonté avec 4 désavantages. Sur un échec, vous recevez un montant de Folie égal à votre valeur de Volonté.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 35
    }
  },
  {
    "id": "phi-chaos-defaire-la-realite",
    "nom": "Défaire la réalité",
    "tradition": "chaos",
    "voie": null,
    "type": "attaque",
    "rang": 10,
    "conditions": "Vous devez avoir au moins 1 Corruption",
    "cible": null,
    "zone": "Sphère de 10 m de rayon centrée sur un point situé dans votre champ de vision et à portée moyenne",
    "duree": null,
    "dureeNorm": null,
    "effet": "Vous défaites les mots de création qui donnent forme à toute substance. Effectuez un test de Volonté avec 6 désavantages. En cas d’échec, vous subissez des dégâts égaux à votre Santé tandis que votre corps se transforme en poussière et dérive dans le Vide pour être absorbé par le Seigneur Démon. Quel que soit le résultat du test, une ombre se répand dans la zone, réduisant tout ce qui s’y trouve en poussière qui s’écoule ensuite dans le Vide. Les créatures de la zone qui ont une valeur de Santé de 55 ou plus peuvent effectuer un test de Force. Une créature subit 50 dégâts et se retrouve étourdie pendant 1 min sur un succès. Sur un échec, elle est complètement effacée de l’existence. Effet secondaire. Lancez un d20. Sur un 1, vous déclenchez l’anéantissement total du monde. Au bout de 3d6 jours, la planète est détruite avec tout ce qu’y s’y trouve, dévorée par le Seigneur Démon.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 35
    }
  },
  {
    "id": "phi-combat-pulsion-meurtriere",
    "nom": "Pulsion meurtrière",
    "tradition": "combat",
    "voie": null,
    "type": "attaque",
    "rang": 1,
    "conditions": null,
    "cible": "Une créature à portée courte qui peut vous entendre",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "La cible peut utiliser une action déclenchée pour effectuer une attaque avec une arme. Vous accordez à la cible 1 avantage à son jet d’attaque. L’attaque inflige 1d6 dégâts supplémentaires.",
    "declenche": null,
    "sacrifice": "Vous pouvez utiliser une action et dépenser une utilisation de ce sort pour effectuer une attaque avec une arme de mêlée. Vous pouvez substituer l’Intellect à l’attribut que vous utiliseriez normalement pour effectuer le jet d’attaque. Sur un succès, la cible subit 1d6 dégâts supplémentaires et, pendant 1 round, vous effectuez les jets d’attaque de vos attaques gratuites avec 2 avantages.",
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 36
    }
  },
  {
    "id": "phi-combat-avalanche-de-coups",
    "nom": "Avalanche de coups",
    "tradition": "combat",
    "voie": null,
    "type": "attaque",
    "rang": 2,
    "conditions": null,
    "cible": "Jusqu’à trois créatures dans un rayon de 1 m autour de vous",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "La cible doit réussir un test d’Agilité avec 1 désavantage ou tomber à terre. Si une créature tombe à terre, vous pouvez effectuer une attaque avec une arme contre elle comme partie intégrante de l’action que vous avez utilisée pour lancer le sort et substituer l’Intellect à l’attribut que vous utilisez normalement pour effectuer le jet d’attaque. L’attaque de l’arme inflige 2d6 dégâts supplémentaires.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 36
    }
  },
  {
    "id": "phi-combat-condamnation-lointaine",
    "nom": "Condamnation lointaine",
    "tradition": "combat",
    "voie": null,
    "type": "attaque",
    "rang": 2,
    "conditions": null,
    "cible": "Une créature ou un objet à portée moyenne au maximum",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Vous vous déplacez jusqu’à votre Vitesse vers la cible. Lors de ce déplacement, vous ignorez les terrains difficiles, traversez les espaces occupés par d’autres créatures et ne déclenchez pas d’attaques gratuites. Si vous atteignez votre cible à la fin de votre déplacement, vous pouvez porter une attaque contre elle à l’aide d’une arme de mêlée que vous maniez. Vous faites le jet d’attaque avec 1 avantage et vous pouvez remplacer l’attribut que vous utiliseriez normalement pour faire l’attaque par l’Intellect. En cas de succès, l’attaque inflige 2d6 dégâts supplémentaires.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 36
    }
  },
  {
    "id": "phi-combat-attaque-feroce",
    "nom": "Attaque féroce",
    "tradition": "combat",
    "voie": null,
    "type": "attaque",
    "rang": 0,
    "conditions": null,
    "cible": null,
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Effectuez une attaque avec une arme de mêlée que vous maniez. Vous pouvez substituer l’Intellect à l’attribut que vous utiliseriez normalement pour effectuer le jet d’attaque. Sur un succès, l’attaque inflige 1d6 dégâts supplémentaires et vous accordez 1 avantage au prochain jet d’attaque effectué contre vous avant la fin du round.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 36
    }
  },
  {
    "id": "phi-combat-presser-l-ennemi",
    "nom": "Presser l’ennemi",
    "tradition": "combat",
    "voie": null,
    "type": "attaque",
    "rang": 0,
    "conditions": null,
    "cible": null,
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Effectuez une attaque avec une arme de mêlée que vous maniez. Vous pouvez substituer l’Intellect à l’attribut que vous utiliseriez normalement pour effectuer le jet d’attaque. Sur un succès, l’attaque inflige des dégâts normaux, et vous et la cible vous déplacez d’un maximum de 5 m dans la direction de votre choix.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 36
    }
  },
  {
    "id": "phi-combat-crochets-ophidiens",
    "nom": "Crochets ophidiens",
    "tradition": "combat",
    "voie": null,
    "type": "attaque",
    "rang": 1,
    "conditions": null,
    "cible": null,
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Faites une attaque contre une cible avec une arme que vous maniez ou deux attaques contre deux cibles différentes avec une arme que vous maniez. Vous effectuez le jet d’attaque avec 1 avantage et vous pouvez utiliser l’Intellect au lieu de votre attribut d’attaque normal. Si vous attaquez et touchez une cible, l’attaque inflige 1d6 dégâts supplémentaires et vous pouvez vous déplacer jusqu’à la moitié de votre Vitesse après l’attaque sans déclencher d’attaques gratuites. Si vous attaquez deux cibles, chaque coup inflige des dégâts normaux.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 36
    }
  },
  {
    "id": "phi-combat-frappe-certaine",
    "nom": "Frappe certaine",
    "tradition": "combat",
    "voie": null,
    "type": "utilitaire",
    "rang": 1,
    "conditions": null,
    "cible": null,
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Lorsque vous faites un jet d’attaque pour une attaque avec une arme ou pour lancer un sort du Combat et que vous ratez votre jet, vous pouvez utiliser une action déclenchée pour lancer ce sort. Ne tenez pas compte du résultat qui a déclenché ce sort et refaites le jet d’attaque avec 1 avantage.",
    "declenche": "Lorsque vous faites un jet d’attaque pour une attaque avec une arme ou pour lancer un sort du Combat et que vous ratez votre jet, vous pouvez utiliser une action déclenchée pour lancer ce sort. Ne tenez pas compte du résultat qui a déclenché ce sort et refaites le jet d’attaque avec 1 avantage.",
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 36
    }
  },
  {
    "id": "phi-combat-gravir-la-montagne",
    "nom": "Gravir la montagne",
    "tradition": "combat",
    "voie": null,
    "type": "attaque",
    "rang": 3,
    "conditions": null,
    "cible": "Une créature de votre Gabarit ou plus située à votre portée",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Vous vous déplacez dans l’espace de la cible, lui grimpez dessus et l’attaquez avec une arme que vous brandissez. Vous faites le jet d’attaque avec 2 avantages et vous pouvez remplacer l’attribut que vous utiliseriez normalement pour faire l’attaque par l’Intellect. Sur un succès, l’attaque inflige 3d6 dégâts supplémentaires. Que l’attaque soit une réussite ou un échec, vous bondissez ensuite dans les airs et atterrissez dans un espace dégagé à moins de 5 m de la cible. Ce déplacement ne déclenche pas d’attaques gratuites.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 36
    }
  },
  {
    "id": "phi-combat-poigne-de-fer",
    "nom": "Poigne de fer",
    "tradition": "combat",
    "voie": null,
    "type": "attaque",
    "rang": 3,
    "conditions": "Vous devez avoir une main libre",
    "cible": "Une créature à votre portée",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Effectuez une attaque à mains nues contre la cible. Vous effectuez le jet d’attaque avec 1 avantage et vous pouvez remplacer l’attribut que vous utiliseriez normalement pour l’attaque par l’Intellect. Sur un succès, l’attaque inflige 2d6 dégâts supplémentaires et la cible est saisie. Vous pouvez maintenir votre prise à chaque round en utilisant une action déclenchée à votre tour. Chaque fois que vous maintenez la prise, la cible subit 1d6 dégâts. L’effet prend fin lorsque vous ou la cible êtes neutralisé ou lorsque l’affliction saisi est supprimée.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 36
    }
  },
  {
    "id": "phi-combat-defense-d-acier",
    "nom": "Défense d’acier",
    "tradition": "combat",
    "voie": null,
    "type": "utilitaire",
    "rang": 4,
    "conditions": null,
    "cible": null,
    "zone": null,
    "duree": "1 min",
    "dureeNorm": {
      "type": "minutes",
      "n": 1
    },
    "effet": "Pendant cette durée, vous subissez la moitié des dégâts émanant des armes.",
    "declenche": "À votre tour, vous pouvez utiliser une action déclenchée pour lancer ce sort.",
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 36
    }
  },
  {
    "id": "phi-combat-pousser-le-troupeau",
    "nom": "Pousser le troupeau",
    "tradition": "combat",
    "voie": null,
    "type": "attaque",
    "rang": 4,
    "conditions": null,
    "cible": null,
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Vous vous déplacez à votre Vitesse. À la fin de votre déplacement, toutes les créatures de votre choix qui se trouvent à votre portée doivent réussir un test de Force avec 2 désavantages ou subir 2d6 dégâts, être projetées à 1d6 mètres de vous dans la direction de votre choix et atterrir à terre.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 37
    }
  },
  {
    "id": "phi-combat-ensanglanter-les-lieux",
    "nom": "Ensanglanter les lieux",
    "tradition": "combat",
    "voie": null,
    "type": "attaque",
    "rang": 5,
    "conditions": "Vous devez manier une arme de mêlée (les attaques à mains nues ne comptent pas)",
    "cible": "Toutes les créature de votre choix situées à votre portée",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Vous balayer les airs de votre arme, dans un arc mortel. Chaque cible doit faire un test d’Agilité avec 1 désavantage. Elle subit 4d6 + 1 dégâts en cas d’échec, la moitié sur un succès. Toute créature qui a raté son test d’Agilité et qui est blessée par cette attaque subit des dégâts supplémentaires égaux à sa Santé.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 37
    }
  },
  {
    "id": "phi-combat-moisson-de-la-faucheuse",
    "nom": "Moisson de la faucheuse",
    "tradition": "combat",
    "voie": null,
    "type": "attaque",
    "rang": 5,
    "conditions": null,
    "cible": "Une créature à votre portée",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Attaquez la cible avec une arme que vous brandissez. Vous faites le jet d’attaque avec 3 avantages et vous pouvez remplacer l’attribut que vous utiliseriez normalement par l’Intellect. Sur un succès, la cible subit 6d6 + 5 dégâts. Une cible dont la valeur de Santé est inférieure ou égal à 30 subit des dégâts égaux à sa Santé.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 37
    }
  },
  {
    "id": "phi-combat-riposte-feroce",
    "nom": "Riposte féroce",
    "tradition": "combat",
    "voie": null,
    "type": "attaque",
    "rang": 6,
    "conditions": null,
    "cible": null,
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Vous pouvez utiliser une action déclenchée pour lancer ce sort lorsqu’une créature vous attaque avec une arme et réussit son jet d’attaque. Vous transformez la réussite en échec, puis vous effectuez une attaque avec une arme contre la créature qui vous a attaqué. Vous faites le jet d’attaque avec 3 avantages et vous pouvez remplacer l’attribut que vous utiliseriez normalement par l’Intellect. Sur un succès, l’attaque inflige 3d6 + 3 dégâts et la cible est affaiblie pendant 1 round.",
    "declenche": "Vous pouvez utiliser une action déclenchée pour lancer ce sort lorsqu’une créature vous attaque avec une arme et réussit son jet d’attaque. Vous transformez la réussite en échec, puis vous effectuez une attaque avec une arme contre la créature qui vous a attaqué. Vous faites le jet d’attaque avec 3 avantages et vous pouvez remplacer l’attribut que vous utiliseriez normalement par l’Intellect. Sur un succès, l’attaque inflige 3d6 + 3 dégâts et la cible est affaiblie pendant 1 round.",
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 37
    }
  },
  {
    "id": "phi-combat-tombe-du-ciel",
    "nom": "Tombé du ciel",
    "tradition": "combat",
    "voie": null,
    "type": "attaque",
    "rang": 6,
    "conditions": null,
    "cible": null,
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Vous pouvez utiliser une action déclenchée pour lancer ce sort lorsque vous réussissez un jet d’attaque pour saisir une créature de votre Gabarit ou moins. Vous vous envolez jusqu’à 20 m dans les airs, emportant la créature saisie avec vous. Vous effectuez ensuite une attaque avec une arme de mêlée contre elle. Vous faites le jet d’attaque avec 1 avantage et vous pouvez remplacer l’attribut que vous utiliseriez normalement par l’Intellect. Sur un succès, l’attaque inflige 2d6 dégâts supplémentaires et la cible est stupéfaite jusqu’à la fin du round. Que l’attaque soit une réussite ou un échec, vous supprimez l’affliction saisi et la cible chute. Vous atterrissez ensuite en toute sécurité dans un espace dégagé situé à moins de 5 m de l’espace que vous avez quitté.",
    "declenche": "Vous pouvez utiliser une action déclenchée pour lancer ce sort lorsque vous réussissez un jet d’attaque pour saisir une créature de votre Gabarit ou moins. Vous vous envolez jusqu’à 20 m dans les airs, emportant la créature saisie avec vous. Vous effectuez ensuite une attaque avec une arme de mêlée contre elle. Vous faites le jet d’attaque avec 1 avantage et vous pouvez remplacer l’attribut que vous utiliseriez normalement par l’Intellect. Sur un succès, l’attaque inflige 2d6 dégâts supplémentaires et la cible est stupéfaite jusqu’à la fin du round. Que l’attaque soit une réussite ou un échec, vous supprimez l’affliction saisi et la cible chute. Vous atterrissez ensuite en toute sécurité dans un espace dégagé situé à moins de 5 m de l’espace que vous avez quitté.",
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 37
    }
  },
  {
    "id": "phi-combat-tourbillon-mortel",
    "nom": "Tourbillon mortel",
    "tradition": "combat",
    "voie": null,
    "type": "attaque",
    "rang": 7,
    "conditions": "Vous devez manier une arme de mêlée (les attaques à mains nues ne comptent pas)",
    "cible": "Toutes les créatures de votre choix situées à votre portée",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Vous balayez les airs de votre arme en un arc mortel. Chaque créature effectue un test d’Agilité avec 1 désavantage. Une créature subit 6d6 dégâts en cas d’échec, la moitié sur un succès. Vous volez ensuite au maximum à votre Vitesse. Vous devez atterrir après ce déplacement ou tomber. Si vous atterrissez, vous faites de nouveau tournoyer votre arme, et chaque créature que vous choisissez et qui se trouve à votre portée doit faire un test d’Agilité avec 1 désavantage. Une créature subit 6d6 dégâts en cas d’échec, la moitié sur un succès. Lorsque le sort prend fin, vous devez réussir un test de Force avec 3 désavantages ou être fatigué pendant 1 min.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 37
    }
  },
  {
    "id": "phi-combat-massacre-en-chaine",
    "nom": "Massacre en chaîne",
    "tradition": "combat",
    "voie": null,
    "type": "attaque",
    "rang": 9,
    "conditions": null,
    "cible": null,
    "zone": "Un cône de 20 m de long partant d’un point situé à votre portée",
    "duree": null,
    "dureeNorm": null,
    "effet": "Vous vous frayer un chemin parmi vos ennemis. Chaque créature ayant une valeur de Santé de 35 ou moins à l’intérieur de la zone subit des dégâts égaux à sa Santé. Toutes les autres créatures de la zone doivent faire un test d’Agilité avec 3 désavantages. Une créature subit 10d6 dégâts en cas d’échec, la moitié sur un succès. Vous pouvez ensuite vous rendre dans n’importe quel espace dégagé de la zone.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 37
    }
  },
  {
    "id": "phi-combat-dieu-de-la-guerre",
    "nom": "Dieu de la guerre",
    "tradition": "combat",
    "voie": null,
    "type": "utilitaire",
    "rang": 10,
    "conditions": null,
    "cible": null,
    "zone": null,
    "duree": "8 h",
    "dureeNorm": {
      "type": "heures",
      "n": 8
    },
    "effet": "Un pouvoir magique coule en vous, vous transformant en dieu de la guerre. Vous devenez plus grand, plus fort et beaucoup plus menaçant. Vos yeux luisent de malfaisance et votre corps est couvert de sang. Toute créature qui peut vous voir lorsque vous vous transformez doit réussir un test de Volonté avec 3 désavantages ou gagner 1d3 Folie. Jusqu’à la fin du sort, vous bénéficiez des avantages suivants : • Vous gagnez un bonus de +50 à la Santé. • Vous ne pouvez pas cumuler de Folie. • Vous effectuez vos jets d’attaque avec 3 avantages. • Vos attaques avec des armes infligent 5d6 dégâts supplémentaires. • Vous imposez 3 désavantages aux jets d’attaque que les créatures effectuent contre vous. • À la fin de chaque round, chaque créature que vous choisissez et qui se trouve à votre portée subit 3d6 dégâts. Effet secondaire. Vous devez faire un test de Volonté avec 5 désavantages. En cas d’échec, vous gagnez 3d6 Folie et subissez un malus de –1d6 à la Puissance qui dure 1 semaine et 1 jour. Si vous devenez dément à la suite de ce gain de Folie, vous subissez la démence du combat (L’Ombre, p. 121) comme d’habitude, mais la folie ne prend fin que sur un jet de 6 et vous subissez 2d6 dégâts à la fin de chaque round jusqu’à ce que la folie prenne fin.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 37
    }
  },
  {
    "id": "phi-combat-ferveur-au-combat",
    "nom": "Ferveur au combat",
    "tradition": "combat",
    "voie": null,
    "type": "utilitaire",
    "rang": 8,
    "conditions": null,
    "cible": null,
    "zone": null,
    "duree": "1 h",
    "dureeNorm": {
      "type": "heures",
      "n": 1
    },
    "effet": "Vous améliorez vos techniques de combat pour la durée du sort. Tant qu’il fait effet, vous pouvez utiliser les actions spéciales suivantes. Avancée éclair. À votre tour, vous pouvez utiliser une action déclenchée et dépenser une utilisation de n’importe quel sort utilitaire de rang 0 pour vous déplacer jusqu’à trois fois votre Vitesse. Ce déplacement ne déclenche pas d’attaques gratuites. Parade éclair. Lorsqu’une créature dans votre champ de vision vous attaque avec une arme, vous pouvez utiliser une action déclenchée et dépenser une utilisation d’un sort offensif de rang 0 pour imposer 3 désavantages au jet d’attaque déclencheur. Esquive éclair. Lorsque vous devriez faire un test pour résister à une attaque qui affecte une zone, vous pouvez utiliser une action déclenchée et dépenser une utilisation d’un sort offensif de rang 0 pour faire le test avec 3 avantages. Si le sort inflige des dégâts, vous n’en subissez aucun sur un succès et la moitié seulement sur un échec. Attaque éclair. À votre tour, vous pouvez utiliser une action déclenchée et dépenser l’utilisation d’un sort offensif de rang 0. Jusqu’à la fin du round, lorsque vous attaquez avec une arme, vous faites le jet d’attaque avec 3 avantages.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 37
    }
  },
  {
    "id": "phi-convocation-investiture-du-guetteur",
    "nom": "Investiture du Guetteur",
    "tradition": "convocation",
    "voie": null,
    "type": "utilitaire",
    "rang": 0,
    "conditions": "Vous devez posséder un talisman du Guetteur",
    "cible": null,
    "zone": null,
    "duree": "10 min",
    "dureeNorm": {
      "type": "minutes",
      "n": 10
    },
    "effet": "Vos yeux et vos oreilles grandissent, ce qui vous confère 2 avantages sur tous les jets de Perception que vous effectuez pendant la durée du sort. Effet secondaire. Vous devez réussir un test d’Intellect ou gagner 1 Folie.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 38
    }
  },
  {
    "id": "phi-convocation-investiture-du-messager",
    "nom": "Investiture du Messager",
    "tradition": "convocation",
    "voie": null,
    "type": "utilitaire",
    "rang": 0,
    "conditions": "Vous devez posséder un talisman du Messager.",
    "cible": null,
    "zone": null,
    "duree": "10 min",
    "dureeNorm": {
      "type": "minutes",
      "n": 10
    },
    "effet": "Vos jambes s’allongent bizarrement, ce qui vous donne une taille deux fois supérieure à la normale. Vous disposez d’un bonus de +4 à la Vitesse pour la durée du sort. Effet secondaire. Vous devez réussir un test d’Intellect ou gagner 1 Folie.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 38
    }
  },
  {
    "id": "phi-convocation-investiture-de-la-reine-des-tempetes",
    "nom": "Investiture de la Reine des tempêtes",
    "tradition": "convocation",
    "voie": null,
    "type": "attaque",
    "rang": 1,
    "conditions": "Vous devez posséder un talisman de la Reine des tempêtes.",
    "cible": null,
    "zone": null,
    "duree": "10 min",
    "dureeNorm": {
      "type": "minutes",
      "n": 10
    },
    "effet": "Votre peau devient bleue et vos pupilles et iris disparaissent, laissant vos yeux de la couleur de la neige. Un éclair crépitant jaillit de votre corps et frappe une créature ou un objet de votre choix à portée courte. Faites un jet d’attaque d’Intellect avec 1 avantage contre l’Agilité de la créature ou de l’objet. Sur un succès, la cible subit 2d6 dégâts. De plus, la Reine des tempêtes vous accorde les avantages suivants pendant toute la durée du sort : • Vous ignorez les effets dus au déplacement en terrain difficile. • Si vous tombez, vous subissez la moitié des dégâts à l’atterrissage. • Vous pouvez utiliser une action pour lancer des éclairs sur une créature ou un objet à portée courte. Effectuez un jet d’attaque d’Intellect contre l’Agilité de la cible. Sur un succès, l’éclair touche et inflige 1d6 + 3 dégâts. Si le total de votre jet d’attaque est égal ou supérieur à 20 et dépasse d’au moins 5 le seuil de difficulté, la cible subit 1d6 dégâts supplémentaires. Effet secondaire. Vous devez réussir un test d’Intellect ou vous gagnez 1d3 Folie.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 38
    }
  },
  {
    "id": "phi-convocation-investiture-du-roi-gobelin",
    "nom": "Investiture du Roi Gobelin",
    "tradition": "convocation",
    "voie": null,
    "type": "utilitaire",
    "rang": 1,
    "conditions": "Vous devez posséder un talisman du Roi Gobelin",
    "cible": null,
    "zone": null,
    "duree": "10 min",
    "dureeNorm": {
      "type": "minutes",
      "n": 10
    },
    "effet": "Vous devenez saisissant, magnifique, avec du rouge sur les joues et des paillettes sur la peau. Des étincelles dansent dans l’air autour de vous, et lorsque vous souriez, vos dents brillent comme des perles. Le daémon du Roi Gobelin récompense votre lien en faisant apparaître deux monstres très petits (L’Ombre, p. 249) contraints aux allures de minuscules gobelins dans des espaces dégagés à portée courte. Ces monstres restent en place jusqu’à la fin du sort ou jusqu’à ce qu’ils soient détruits. De plus, le Roi Gobelin vous accorde les avantages suivants pour la durée du sort : • Vous faites les jets d’attaque pour duper dans les situations sociales et pour voler quelque chose avec 3 avantages. • Vous faites les tests pour vous cacher, ouvrir des serrures ou vous déplacer discrètement avec 3 avantages. • Vous pouvez utiliser une action pour prendre la forme d’un hibou (comme un animal très petit, L’Ombre p. 219, avec le trait volant) comme si vous aviez lancé le sort de Transformation forme animale. Effet secondaire. Vous devez réussir un test d’Intellect ou vous gagnez 1d3 Folie.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 38
    }
  },
  {
    "id": "phi-convocation-investiture-du-seigneur-nain",
    "nom": "Investiture du Seigneur nain",
    "tradition": "convocation",
    "voie": null,
    "type": "utilitaire",
    "rang": 1,
    "conditions": "Vous devez posséder un talisman du Seigneur nain.",
    "cible": null,
    "zone": null,
    "duree": "10 min",
    "dureeNorm": {
      "type": "minutes",
      "n": 10
    },
    "effet": "Une barbe de pierre vous pousse au menton tandis que votre corps s’épaissit et devient plus trapu. Le Seigneur nain accorde les bénéfices suivants pour la durée du sort : • Vous effectuez les jets d’attaque et les tests de Force avec 1 avantage. • Vous subissez un malus de –2 à la Vitesse. • Lorsque vous réussissez un jet d’attaque avec une arme, vous pouvez forcer la cible de votre attaque à faire un test de Force. En cas d’échec, vous la repoussez sur 1d3 mètres. • Lorsqu’une créature à portée courte effectue une attaque, vous pouvez utiliser une action déclenchée pour accorder à la créature déclencheur 1 avantage sur son jet d’attaque. Effet secondaire. Vous devez réussir un test d’Intellect ou vous gagnez 1d3 Folie.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 39
    }
  },
  {
    "id": "phi-convocation-investiture-du-grand-druide",
    "nom": "Investiture du Grand Druide",
    "tradition": "convocation",
    "voie": null,
    "type": "attaque",
    "rang": 2,
    "conditions": "Vous devez posséder un talisman du Grand Druide",
    "cible": null,
    "zone": null,
    "duree": "10 min",
    "dureeNorm": {
      "type": "minutes",
      "n": 10
    },
    "effet": "Votre silhouette se déforme et se modifie jusqu’à ressembler à un hybride de cerf cornu fait de lianes torsadées. Vous restez sous cette forme pendant toute la durée du sort. Le Grand Druide vous accorde les avantages suivants : • Vous avez un bonus de +2 à la Défense. • Vous pouvez utiliser une action, ou une action déclenchée à votre tour, pour faire jaillir des lianes et des herbes du sol dans un rayon de 5 m autour de vous. Les nouvelles pousses sont considérées comme un terrain difficile et restent en place jusqu’à ce que le sort prenne fin. • Vous ignorez les effets dus au déplacement en terrain difficile. • Vous pouvez utiliser une action pour faire pousser des plantes qui piègent une créature au sol à portée courte. Effectuez un jet d’attaque d’Intellect contre l’Agilité de la créature. Sur un succès, la cible subit 1d6 dégâts et est immobilisée. La cible ou une créature qui peut l’atteindre peut utiliser une action pour couper la végétation et se débarrasser de l’affliction immobilisé. Alternativement, la cible peut utiliser une action pour faire un test de Force et se débarrasser de l’affliction en cas de succès. Si le total de votre jet d’attaque est égal ou supérieur à 20 et dépasse d’au moins 5 le seuil de difficulté, la cible subit 1d6 dégâts supplémentaires. Effet secondaire. Vous devez réussir un test d’Intellect ou vous gagnez 1d6 Folie.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 39
    }
  },
  {
    "id": "phi-convocation-investiture-du-prince-rouge-gorge",
    "nom": "Investiture du prince Rouge-Gorge",
    "tradition": "convocation",
    "voie": null,
    "type": "attaque",
    "rang": 2,
    "conditions": "Vous devez posséder un talisman du prince Rouge-Gorge",
    "cible": null,
    "zone": null,
    "duree": "10 min",
    "dureeNorm": {
      "type": "minutes",
      "n": 10
    },
    "effet": "Le daémon du prince Rouge-Gorge fusionne avec votre corps, vous donnant l’apparence d’un elfe aux traits aviaires. Lorsque vous lancez ce sort, vous pouvez vous téléporter dans un espace dégagé dans votre champ de vision à portée courte et effectuer une attaque avec une arme. Vous pouvez utiliser l’Intellect à la place de l’attribut que vous utilisez normalement pour effectuer l’attaque. Sur un succès, l’attaque inflige 1d6 dégâts supplémentaires. Pour la durée du sort, le prince Rouge-Gorge vous accorde les avantages suivants : • Vous gagnez le trait vision des ombres, ce qui vous permet de voir dans des zones obscurcies par les ombres comme si elles étaient éclairées. • Vous gagnez un bonus de +4 à la Vitesse. • Vous pouvez utiliser une action, ou une action déclenchée à votre tour, pour vous téléporter dans un espace dégagé de votre champ de vision à portée moyenne. Une fois que vous avez utilisé cet avantage, vous devez attendre 1 round avant de pouvoir l’utiliser à nouveau. Effet secondaire. Vous devez réussir un test d’Intellect ou vous gagnez 1d6 Folie.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 39
    }
  },
  {
    "id": "phi-convocation-investiture-de-la-canaille-rieuse",
    "nom": "Investiture de la Canaille rieuse",
    "tradition": "convocation",
    "voie": null,
    "type": "utilitaire",
    "rang": 3,
    "conditions": "Vous devez posséder un talisman de la Canaille rieuse",
    "cible": null,
    "zone": null,
    "duree": "1 h",
    "dureeNorm": {
      "type": "heures",
      "n": 1
    },
    "effet": "Votre visage se fend d’un sourire inquiétant et le daémon vous force à hurler de rire pendant toute la durée du sort. La Canaille rieuse vous accorde les avantages suivants : • À la fin de chaque round, chaque créature que vous choisissez, qui se trouve à portée courte et qui entend votre rire doit faire un test de Volonté avec 1 désavantage. En cas d’échec, une créature gagne 1 Folie. Sur un succès, elle est immunisée contre cet effet jusqu’à ce qu’elle termine un repos. • Vous ne pouvez pas cumuler de Folie et vous êtes immunisé contre les afflictions contraint et effrayé. • Vous pouvez utiliser une action, ou une action déclenchée à votre tour, pour interrompre votre rire et raconter une horrible blague à une créature à portée courte qui peut vous voir et vous entendre. Effectuez un jet d’attaque d’Intellect contre sa Volonté. Sur un succès, la cible gagne 1 Folie et s’inflige 1d6 dégâts. Si le total de votre jet d’attaque est égal ou supérieur à 20 et dépasse d’au moins 5 le seuil de difficulté, la cible est également affaiblie pendant 1 round. Vous recommencez alors à rire. Effet secondaire. Vous devez réussir un test d’Intellect ou vous gagnez 1d6 + 1 Folie.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 39
    }
  },
  {
    "id": "phi-convocation-investiture-du-dieu-borgne",
    "nom": "Investiture du Dieu borgne",
    "tradition": "convocation",
    "voie": null,
    "type": "attaque",
    "rang": 3,
    "conditions": "Vous devez posséder un talisman du Dieu borgne.",
    "cible": null,
    "zone": null,
    "duree": "1 h",
    "dureeNorm": {
      "type": "heures",
      "n": 1
    },
    "effet": "L’un de vos yeux se transforme en un corbeau noir qui sort de votre visage et vole autour de votre tête, où il est rejoint par une volée de corbeaux hurlants. La cavité vide devient un cratère noir rempli de lumières stellaires tandis qu’une longue barbe tombe de votre menton. Lorsque vous lancez ce sort, les corbeaux frappent des ailes et du bec et griffent toutes les créatures situées dans un rayon de 5 m centré sur un point de votre espace. Toute créature présente dans la zone doit faire un test d’Agilité. Une créature qui échoue subit 3d6 dégâts ou la moitié sur un succès. Les corbeaux se dissipent ensuite. Le Dieu borgne vous accorde les avantages suivants pour la durée du sort : • Vous gagnez vision des ténèbres, qui vous permet de voir dans les zones obscurcies par les ombres ou les ténèbres à portée moyenne comme si elles étaient éclairées, et de voir dans les zones obscurcies par les ténèbres au-delà de cette portée comme si elles étaient obscurcies par les ombres. • Vous imposez 1 désavantage aux jets d’attaque effectués contre vous. • Contre les cibles blessées, vous faites vos jets d’attaque avec 2 avantages et vos attaques avec une arme infligent 1d6 dégâts supplémentaires. Effet secondaire. Vous devez réussir un test d’Intellect ou vous gagnez 1d6 + 1 Folie.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 39
    }
  },
  {
    "id": "phi-convocation-investiture-de-la-reine-de-l-ete",
    "nom": "Investiture de la Reine de l’Été",
    "tradition": "convocation",
    "voie": null,
    "type": "attaque",
    "rang": 4,
    "conditions": "Vous devez posséder un talisman de la Reine de l’Été",
    "cible": null,
    "zone": null,
    "duree": "1 h",
    "dureeNorm": {
      "type": "heures",
      "n": 1
    },
    "effet": "Vous prenez la forme d’une jeune femme séduisante, aux cheveux roux et aux yeux ardents. Jusqu’à la fin du sort, des fleurs de cerisier tourbillonnent et tombent autour de vous. Lorsque vous lancez ce sort, chaque créature que vous choisissez et qui peut vous voir doit réussir un test de Volonté avec 1 désavantage ou être étourdie pendant 1 min. Si une créature ainsi étourdie subit des dégâts, elle peut répéter le test et se débarrasser de l’affliction en cas de succès. La Reine de l’Été vous accorde les avantages suivants : • Vous êtes immunisé contre les dégâts causés par les maladies. Vous ne pouvez pas être charmé, malade, effrayé ni contraint. • Vous effectuez vos jets d’attaque en situations sociales avec 3 avantages. Si le total de votre jet d’attaque est supérieur ou égal à 20 et dépasse d’au moins 5 le seuil de difficulté, la cible est également charmée jusqu’à la fin du sort. • Vous pouvez utiliser une action pour projeter du feu sur une créature ou un objet à portée moyenne. Faites un jet d’attaque d’Intellect avec 1 avantage contre l’Agilité de la créature ou de l’objet. Sur un succès, la flamme touche et inflige 2d6 + 2 dégâts. Si le total de votre jet d’attaque est égal ou supérieur à 20 et dépasse d’au moins 5 le seuil de difficulté, la cible s’enflamme. Une créature enflammée subit 1d6 dégâts à cause du feu à la fin de chaque round jusqu’à ce qu’il soit éteint. Effet secondaire. Vous devez réussir un test d’Intellect ou vous gagnez 1d6 + 2 Folie.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 40
    }
  },
  {
    "id": "phi-convocation-investiture-du-roi-de-l-hiver",
    "nom": "Investiture du Roi de l’Hiver",
    "tradition": "convocation",
    "voie": null,
    "type": "attaque",
    "rang": 4,
    "conditions": "Vous devez posséder un talisman du Roi de l’Hiver.",
    "cible": null,
    "zone": null,
    "duree": "1 h",
    "dureeNorm": {
      "type": "heures",
      "n": 1
    },
    "effet": "Le Roi de l’Hiver fusionne son essence avec la vôtre, ce qui rend votre peau bleu vif, vos cheveux blancs et fait tourbillonner un vent glacial autour de vous jusqu’à la fin du sort. Lorsque vous lancez ce sort, vous pouvez projeter un souffle de froid dans un cône de 5 m de long partant d’un point situé à votre portée. Tout ce qui se trouve dans la zone subit 3d6 dégâts. Une créature dans la zone peut faire un test de Force avec 1 désavantage. En plus de subir les dégâts, elle est ralentie pendant 1 min en cas d’échec, tandis que sur un succès, elle subit simplement la moitié des dégâts. Le Roi de l’Hiver vous accorde les avantages suivants : • Vous êtes immunisé contre les dégâts causés par le froid. • Une neige tourbillonnante obscurcit partiellement votre espace. • Vous ignorez les effets d’un déplacement sur un terrain difficile causé par la glace ou la neige. • Vous pouvez utiliser une action pour projeter un cristal de glace tranchant comme un rasoir sur une créature ou un objet à portée moyenne. Effectuez un jet d’attaque d’Intellect contre l’Agilité de la créature ou de l’objet. Sur un succès, l’éclat touche et inflige 3d6 dégâts. Si le total de votre jet d’attaque est égal ou supérieur à 20 et dépasse d’au moins 5 le seuil de difficulté, la cible subit 1d6 dégâts supplémentaires. Effet secondaire. Vous devez réussir un test d’Intellect ou vous gagnez 1d6 + 2 Folie.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 40
    }
  },
  {
    "id": "phi-convocation-investiture-de-l-ange-de-la-mort",
    "nom": "Investiture de l’Ange de la mort",
    "tradition": "convocation",
    "voie": null,
    "type": "attaque",
    "rang": 5,
    "conditions": "Vous devez posséder un talisman de l’Ange de la mort.",
    "cible": null,
    "zone": null,
    "duree": "1 h",
    "dureeNorm": {
      "type": "heures",
      "n": 1
    },
    "effet": "L’Ange de la mort fait pourrir votre chair jusqu’à ce qu’il ne reste plus que des os. Vos yeux deviennent des émeraudes flamboyantes et une faux apparaît dans votre main. Chaque créature à portée courte qui assiste à cette transformation doit réussir un test de Volonté ou gagner 1 Folie. L’Ange de la mort vous accorde les avantages suivants : • Vous êtes immunisé contre les dégâts causés par le froid, les maladies et le poison. • Vous êtes immunisé contre les afflictions endormi, malade, fatigué et empoisonné. • À la fin de chaque round, chaque créature vivante de votre choix dans un rayon de 3 m doit réussir un test de Force ou subir 1d6 + 2 dégâts à cause de votre présence mortelle. • Vous pouvez utiliser une action et votre faux pour attaquer une créature vivante située à votre portée. Effectuez un jet d’attaque d’Intellect contre l’Agilité de la créature. Sur un succès, la cible subit 3d6 + 2 dégâts. Si le total de votre jet d’attaque est égal ou supérieur à 20 et dépasse d’au moins 5 le seuil de difficulté, la cible subit 2d6 dégâts supplémentaires. Si elle est neutralisée par ces dégâts, elle meurt et vous soignez 2d6 dégâts. Effet secondaire. Vous devez réussir un test d’Intellect ou gagner 2d6 Folie.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 40
    }
  },
  {
    "id": "phi-convocation-investiture-du-devin",
    "nom": "Investiture du Devin",
    "tradition": "convocation",
    "voie": null,
    "type": "utilitaire",
    "rang": 5,
    "conditions": "Vous devez posséder un talisman du Devin.",
    "cible": null,
    "zone": null,
    "duree": "1 h",
    "dureeNorm": {
      "type": "heures",
      "n": 1
    },
    "effet": "Lorsque vous lancez ce sort, vos yeux deviennent noirs et votre corps commence à flotter à quelques centimètres du sol, bien que vous restiez capable de vous déplacer normalement. Le Devin accorde les avantages suivants pendant toute la durée du sort : • Vous ne pouvez pas être mis à terre et vous ne subissez aucun dégât en atterrissant après une chute. • Vous imposez 3 désavantages au jet d’attaque de toute créature qui vous attaque, et vous effectuez les tests pour résister aux attaques avec 3 avantages. • Lorsqu’une créature à portée moyenne fait un jet d’attaque ou un test, vous pouvez utiliser une action déclenchée pour lui accorder 2 avantages sur le jet. • Vous pouvez utiliser une action pour faire une prophétie funeste à une créature dans votre champ de vision à portée moyenne. Effectuez un jet d’attaque d’Intellect contre sa Volonté. Sur un succès, vous imposez 3 désavantages aux jets d’attaque et aux tests de la cible pendant 1 round. Si le total de votre jet d’attaque est égal ou supérieur à 20 et dépasse le seuil de difficulté d’au moins 5, l’effet dure 1 min au lieu d’un round. • À la fin de chaque round, le MJ vous déplace d’un mètre dans une direction déterminée au hasard et parallèle au sol. Ce déplacement déclenche des attaques gratuites. Effet secondaire. Vous devez réussir un test d’Intellect ou gagner 2d6 Folie.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 40
    }
  },
  {
    "id": "phi-convocation-investiture-de-la-sombre-dame",
    "nom": "Investiture de la Sombre Dame",
    "tradition": "convocation",
    "voie": null,
    "type": "attaque",
    "rang": 6,
    "conditions": "Vous devez posséder un talisman de la Sombre Dame",
    "cible": null,
    "zone": null,
    "duree": "4 h",
    "dureeNorm": {
      "type": "heures",
      "n": 4
    },
    "effet": "La Sombre Dame vous donne l’apparence et la puanteur d’un cadavre en décomposition pendant toute la durée du sort. Chaque créature vivante témoin de votre transformation doit réussir un test de Volonté ou gagner 1 Folie. De plus, trois cadavres animés contraints (L’Ombre, p. 223) sortent du sol et se relèvent dans des espaces dégagés à portée courte. Chacun reste pour la durée du sort ou jusqu’à ce qu’il soit détruit. Ils ne sont pas pris en compte dans la limite du nombre de morts-vivants que vous pouvez contrôler. La Sombre Dame vous accorde les avantages suivants : • Vous gagnez un bonus de +10 à la Santé. • Vous êtes immunisé contre les dégâts causés par le froid, les maladies et le poison. Vous êtes immunisé contre les afflictions endormi, malade, fatigué et empoisonné. • Les créatures qui vous voient effectuent des jets d’attaque contre vous avec 1 désavantage. • Si vous avez moins de trois cadavres animés contraints à un moment donné, vous pouvez utiliser une action pour en faire sortir d’autres du sol et les relever dans des espaces dégagés à portée courte. Vous ne pouvez pas avoir plus de trois cadavres animés. • Vous pouvez utiliser une action pour envoyer une impulsion d’énergie magique à un mort-vivant dans votre champ de vision à portée moyenne. Il subit 2d6 dégâts. Si ces dégâts devraient le neutraliser, il explose, libérant une sombre énergie dans une sphère de 5 m de rayon centrée sur un point de son espace. L’énergie inflige 4d6 dégâts à tout ce qui se trouve dans la zone d’effet. Une créature se trouvant dans la zone peut effectuer un test de Force. Sur un succès, elle subit la moitié des dégâts seulement. Effet secondaire. Vous devez réussir un test d’Intellect ou gagner 2d6 + 1 Folie.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 40
    }
  },
  {
    "id": "phi-convocation-investiture-du-roi-sorcier",
    "nom": "Investiture du Roi-Sorcier",
    "tradition": "convocation",
    "voie": null,
    "type": "attaque",
    "rang": 6,
    "conditions": "Vous devez posséder un talisman du Roi-Sorcier.",
    "cible": null,
    "zone": null,
    "duree": "4 h",
    "dureeNorm": {
      "type": "heures",
      "n": 4
    },
    "effet": "L’essence du Roi-Sorcier imprègne votre corps, vous transformant en une silhouette terrifiante de feu et de ténèbres. Des visages faits d’ombres se tordent à la surface de cette silhouette et poussent des hurlements, tandis que des volutes d’ombre serpentines s’agitent dans les airs autour de vous. Toute créature témoin de votre transformation doit réussir un test de Volonté ou gagner 1 Folie. Lorsque vous lancez ce sort, des flammes noires jaillissent d’un point de votre espace dans un rayon de 5 m. Elles infligent 6d6 dégâts à tout ce qui se trouve dans la zone, à l’exception de vous. Toute créature dans cette zone doit effectuer un test d’Agilité. Elle ne subit que la moitié des dégâts sur un succès. Le Roi-Sorcier vous accorde les avantages suivants : • Votre Gabarit augmente de 1, ou devient 1 si vous étiez plus petit. • Vous gagnez vision des ténèbres, qui vous permet de voir dans les zones obscurcies par les ombres ou les ténèbres à portée moyenne comme si elles étaient éclairées, et de voir dans les zones obscurcies par les ténèbres au-delà de cette portée comme si elles étaient obscurcies par les ombres. • Les zones éclairées à portée moyenne deviennent des ombres et les ombres à cette distance deviennent des ténèbres. • Chaque fois qu’une créature subit des dégâts à cause d’un de vos sorts, elle doit réussir un test de Volonté ou gagner 1 Folie. Elle devient contrainte du fait de la Folie au lieu d’être effrayée. • Lorsque vous attaquez avec un sort issu d’une tradition de magie noire, vous effectuez le jet d’attaque avec 1 avantage et les créatures font des tests pour résister à l’attaque avec 1 désavantage. • Vous pouvez utiliser une action pour faire jaillir du feu de votre main dans un cône de 3 m de long partant d’un point situé à votre portée. Le feu inflige 3d6 dégâts à tout ce qui se trouve dans la zone d’effet. Une créature dans la zone peut faire un test d’Agilité avec 1 désavantage et subit la moitié des dégâts sur un succès. Effet secondaire. Vous devez réussir un test d’Intellect ou gagner 2d6 + 1 Folie et 1 Corruption.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 41
    }
  },
  {
    "id": "phi-convocation-investiture-de-l-archimage",
    "nom": "Investiture de l’Archimage",
    "tradition": "convocation",
    "voie": null,
    "type": "attaque",
    "rang": 7,
    "conditions": "Vous devez posséder un talisman de l’Archimage.",
    "cible": null,
    "zone": null,
    "duree": "4 h",
    "dureeNorm": {
      "type": "heures",
      "n": 4
    },
    "effet": "L’essence de l’Archimage coule en vous. Vos cheveux et vos vêtements deviennent d’un blanc immaculé et d’étranges énergies dansent sur votre corps. L’Archimage vous accorde les avantages suivants pendant toute la durée du sort : • Lorsque vous lancez un sort offensif, vous faites le jet d’attaque avec 2 avantages et les créatures font leurs tests pour résister au sort avec 2 désavantages. • Les dégâts des sorts que vous subissez sont réduits de moitié. De plus, lorsqu’une créature vous attaque avec un sort, vous imposez 1 désavantage à son jet d’attaque et faites votre test pour résister au sort avec 1 avantage. • Vous pouvez utiliser une action pour choisir un cube, d’au maximum 5 m d’arête, partant d’un point dans votre champ de vision à portée moyenne. Tous les effets magiques de rang 5 ou inférieur dans la zone prennent fin. • Vous pouvez utiliser une action déclenchée à votre tour pour lancer le sort Arcanique fléchettes infaillibles (L’Ombre, p. 117) sans dépenser une utilisation de ce sort et même si vous ne l’avez pas appris. Effet secondaire. Vous devez réussir un test d’Intellect ou gagner 2d6 + 2 Folie.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 41
    }
  },
  {
    "id": "phi-convocation-investiture-du-grand-dragon",
    "nom": "Investiture du Grand Dragon",
    "tradition": "convocation",
    "voie": null,
    "type": "attaque",
    "rang": 8,
    "conditions": "Vous devez posséder un talisman du Grand Dragon.",
    "cible": null,
    "zone": null,
    "duree": "4 h",
    "dureeNorm": {
      "type": "heures",
      "n": 4
    },
    "effet": "L’essence du Grand Dragon coule en vous, vous transformant en un terrible dragon. Chaque créature vivante qui peut vous voir doit réussir un test de Volonté avec 1 désavantage ou gagner 1 Folie. Jusqu’à la fin du sort, le Grand Dragon vous accorde les avantages suivants : • Augmentez votre Gabarit de 3, en arrondissant à l’entier le plus proche. • Vous gagnez vision des ténèbres, qui vous permet de voir dans les zones obscurcies par les ombres ou les ténèbres à portée moyenne comme si elles étaient éclairées, et de voir dans les zones obscurcies par les ténèbres au-delà de cette portée comme si elles étaient obscurcies par les ombres. • Votre Défense devient de 21 si elle n’était pas supérieure. • Vous bénéficiez d’un bonus de +10 à la Vitesse et du trait volant, qui vous permet de vous déplacer en volant. • Vous êtes immunisé contre les dégâts du feu. • Vous avez des griffes et des crocs. Vos coups à mains nues infligent 2d6 dégâts. • Vous pouvez utiliser une action, ou une action déclenchée à votre tour, pour cracher des flammes dans un cône de 10 m de long partant d’un point de votre espace. Elles infligent 8d6 dégâts à tout ce qui se trouve dans la zone d’effet. Une créature dans la zone subit seulement la moitié des dégâts si elle réussit un test d’Agilité. Une fois que vous avez utilisé cet avantage, vous devez attendre au moins 1 min avant de pouvoir l’utiliser à nouveau. Effet secondaire. Vous devez réussir un test d’Intellect ou gagner 2d6 + 3 Folie.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 42
    }
  },
  {
    "id": "phi-convocation-investiture-de-l-exalte",
    "nom": "Investiture de l’Exalté",
    "tradition": "convocation",
    "voie": null,
    "type": "attaque",
    "rang": 9,
    "conditions": "Vous devez posséder un talisman de l’Exalté",
    "cible": null,
    "zone": null,
    "duree": "4 h",
    "dureeNorm": {
      "type": "heures",
      "n": 4
    },
    "effet": "Le daémon de l’Exalté pénètre dans votre corps et le transforme en une colonne de lumière aveuglante. Chaque créature qui assiste à votre transformation doit réussir un test de Volonté avec 1 désavantage ou être aveuglée jusqu’à ce qu’elle termine un repos. L’Exalté vous accorde les avantages suivants pendant la durée du sort : • Vous émettez de la lumière à partir d’un point de votre espace dans un rayon de 100 m. • Les créatures qui vous voient effectuent leurs jets d’attaque contre vous avec 3 désavantages. • Les dégâts que vous subissez, quelle que soit leur source, sont réduits de moitié. • Vous êtes immunisé contre les afflictions endormi, aveuglé, charmé, contraint, étourdi, assourdi, malade, fatigué, saisi, immobilisé, empoisonné, à terre, ralenti, stupéfait, surpris. • Vous pouvez utiliser une action pour envoyer un faisceau de lumière radieuse sur une créature ou un objet à portée extrême. Effectuez un jet d’attaque d’Intellect avec 3 avantages contre l’Agilité de la créature ou de l’objet. Sur un succès, la lumière le frappe et lui inflige 5d6 dégâts. • Vous pouvez utiliser une action pour intensifier la lumière que vous émettez. Chaque créature douée de la vue à portée courte doit réussir un test de Force avec 1 désavantage ou être aveuglée pendant 1 min. À la fin de chaque round, vous défaites la chair de tout démon à portée longue, lui infligeant 3d6 dégâts. Effet secondaire. Vous devez réussir un test d’Intellect ou gagner 3d6 + 1 Folie.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 42
    }
  },
  {
    "id": "phi-convocation-investiture-du-diable",
    "nom": "Investiture du Diable",
    "tradition": "convocation",
    "voie": null,
    "type": "attaque",
    "rang": 10,
    "conditions": "Vous devez posséder un talisman du Diable.",
    "cible": null,
    "zone": null,
    "duree": "4 h",
    "dureeNorm": {
      "type": "heures",
      "n": 4
    },
    "effet": "L’essence du Diable vous transforme à son image. Vous grandissez, votre peau devient noire et des cornes sortent de votre front. Chaque créature qui assiste à votre transformation doit réussir un test de Volonté avec 3 désavantages ou gagner 1d6 Folie et être contrainte suite à cette Folie au lieu d’être effrayée. Le Diable vous accorde les avantages suivants pendant toute la durée du sort : • Augmentez votre Gabarit de 10, en arrondissant à l’entier le plus proche. • Vous disposez de vision véritable. Vous voyez dans les zones obscurcies par les ombres et les ténèbres comme si elles étaient éclairées. Vous pouvez également voir les créatures et les objets invisibles et vous reconnaissez automatiquement les illusions que vous voyez pour ce qu’elles sont. • Votre Défense passe à 25. • Chacun de vos attributs devient de 20. • Vous êtes immunisé contre les dégâts dus à la maladie et au poison, au gain de Folie et aux afflictions endormi, malade, effrayé et empoisonné. • Vous subissez la moitié des dégâts émanant de toutes les autres sources. • Vous pouvez utiliser une action, ou une action déclenchée à votre tour, pour ordonner à toutes les créatures qui peuvent entendre votre voix de s’agenouiller devant vous. Chacune doit obtenir un succès sur un test de Volonté avec 3 désavantages. En cas d’échec, une créature tombe à terre et ne peut pas se relever tant qu’elle n’a pas subi de dégâts. Si le total du jet est inférieur ou égal à 0, elle est également contrainte jusqu’à la fin du sort. • Vous pouvez utiliser une action pour lancer une boule de feu infernal sur une créature ou un objet à portée extrême. Effectuez un jet d’attaque d’Intellect contre l’Agilité de la créature ou de l’objet. Sur un succès, la cible subit 5d6 dégâts et s’enflamme. Une créature enflammée subit 1d6 dégâts à cause du feu à la fin de chaque round jusqu’à ce qu’il soit éteint. Effet secondaire. Vous gagnez 1d6 Corruption. Vous devez réussir un test d’Intellect ou gagner 3d6 + 3 Folie. Si le total de votre jet est inférieur ou égal à 0, le Diable apparaît dans un espace dégagé situé à votre portée, arrache votre âme à votre corps, puis retourne en Enfer, emportant votre âme et laissant votre cadavre derrière lui.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 42
    }
  },
  {
    "id": "phi-demence-reveler-l-indicible-verite",
    "nom": "Révéler l’indicible vérité",
    "tradition": "demence",
    "voie": null,
    "type": "attaque",
    "rang": 0,
    "conditions": null,
    "cible": "Une créature vivante à portée courte",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Vous murmurez une vérité sombre et troublante tandis que des mots de fumée s’échappent de votre bouche et flottent vers la cible avant de se dissiper. Si elle vous entend, faites un jet d’attaque d’Intellect contre sa Volonté. Si elle a au moins 3 Folie, vous faites le jet d’attaque avec 1 avantage. En cas de succès, la cible gagne 1 Folie. Si le total de votre jet est inférieur ou égal à 0, c’est vous qui gagnez à la place 1 Folie.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 43
    }
  },
  {
    "id": "phi-demence-serenite",
    "nom": "Sérénité",
    "tradition": "demence",
    "voie": null,
    "type": "utilitaire",
    "rang": 0,
    "conditions": null,
    "cible": null,
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Lorsque vous gagnez de la Folie, vous pouvez utiliser une action déclenchée pour lancer ce sort. Vous n’êtes pas effrayé quand vous gagnez de la Folie.",
    "declenche": "Lorsque vous gagnez de la Folie, vous pouvez utiliser une action déclenchée pour lancer ce sort. Vous n’êtes pas effrayé quand vous gagnez de la Folie.",
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 43
    }
  },
  {
    "id": "phi-demence-aide-des-dieux-exterieurs",
    "nom": "Aide des dieux extérieurs",
    "tradition": "demence",
    "voie": null,
    "type": "utilitaire",
    "rang": 1,
    "conditions": null,
    "cible": null,
    "zone": null,
    "duree": "1 min",
    "dureeNorm": {
      "type": "minutes",
      "n": 1
    },
    "effet": "Vous imposez 1 désavantage aux jets d’attaque effectués contre vous jusqu’à la fin du sort. De plus, lorsqu’une créature dans votre champ de vision vous attaque, vous pouvez utiliser une action déclenchée pour gagner 1 Folie et imposer 2 désavantages supplémentaires au jet d’attaque.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 43
    }
  },
  {
    "id": "phi-demence-souffle-noir",
    "nom": "Souffle noir",
    "tradition": "demence",
    "voie": null,
    "type": "attaque",
    "rang": 1,
    "conditions": null,
    "cible": null,
    "zone": "Un cône de 3 m de long partant d’un point de l’espace que vous occupez",
    "duree": null,
    "dureeNorm": null,
    "effet": "Vous expirez un nuage de ténèbres fétides qui se répand dans la zone. Ces ténèbres provoquent des hallucinations terrifiantes chez les créatures qui s’y trouvent. Chaque créature de la zone doit réussir un test de Volonté ou subir 1d6 dégâts et cumuler 1d3 Folie.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 43
    }
  },
  {
    "id": "phi-demence-connaissances-interdites",
    "nom": "Connaissances interdites",
    "tradition": "demence",
    "voie": null,
    "type": "utilitaire",
    "rang": 1,
    "conditions": null,
    "cible": null,
    "zone": null,
    "duree": "1 h ; voir l’effet",
    "dureeNorm": {
      "type": "autre",
      "texte": "1 h ; voir l’effet"
    },
    "effet": "Vous ouvrez votre esprit à des perspectives impossibles et à des abominations qui dépassent l’imagination des mortels. Gagnez 1d6 + 1 Folie. Si vous ne devenez pas dément après ce gain, vous gagnez un nombre de points de vision égal au montant de Folie gagné. Le sort prend fin lorsque vous dépensez le dernier de ces points. Lorsque vous faites un jet d’attaque ou un test, vous pouvez dépenser un point de vision pour faire le jet avec 2 avantages. Alternativement, tant qu’il vous reste au moins un point, vous pouvez utiliser une action pour dépenser un point et poser au MJ une question à laquelle on peut répondre par oui ou par non à propos d’un objet, d’une personne, d’un lieu ou d’un effet dans votre champ de vision. Le MJ doit répondre honnêtement, en ne disant «inconnu » que si une réponse par oui ou par non ne s’applique pas.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 43
    }
  },
  {
    "id": "phi-demence-ver-onirique",
    "nom": "Ver onirique",
    "tradition": "demence",
    "voie": null,
    "type": "attaque",
    "rang": 1,
    "conditions": null,
    "cible": "Une créature ou un cadavre humanoïde à portée courte",
    "zone": null,
    "duree": "Voir l’effet.",
    "dureeNorm": {
      "type": "autre",
      "texte": "Voir l’effet."
    },
    "effet": "Vous plongez dans une autre dimension pour en extraire un ver onirique frétillant, puis vous l’envoyez vers la cible. L’effet varie selon que vous avez choisi une cible vivante ou morte. Contre une cible vivante, faites un jet d’attaque d’Intellect contre son Agilité. Sur un succès, elle gagne 1 Folie et devient charmée pour un nombre de rounds égal à 1 + son total de Folie. Contre une cible morte, le ver s’insinue dans le défunt, le transformant en cadavre animé(L’Ombre, p. 223). La cible reste un cadavre animé jusqu’à ce qu’elle soit détruite. Chaque heure, elle subit 1d6 dégâts, dévorée de l’intérieur.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 43
    }
  },
  {
    "id": "phi-demence-antilumiere",
    "nom": "Antilumière",
    "tradition": "demence",
    "voie": null,
    "type": "utilitaire",
    "rang": 2,
    "conditions": null,
    "cible": null,
    "zone": "Une sphère de 10 m de rayon centrée sur un point de votre espace",
    "duree": "1 h",
    "dureeNorm": {
      "type": "heures",
      "n": 1
    },
    "effet": "Un éclairage surnaturel maladif, alternativement jaune pâle et gris-vert, baigne la zone pendant toute la durée du sort. Cette zone se déplace avec vous et reste centrée sur vous. Vous seul, et jusqu’à dix créatures que vous désignez à portée moyenne, pouvez percevoir cette lumière, ce qui vous permet de voir dans les zones d’ombre et de ténèbres à l’intérieur de la zone comme si elles étaient éclairées. En outre, vous et les créatures choisies pouvez voir les créatures et les objets invisibles qui s’y trouvent. De plus, les effets dans la zone créée par les sorts d’Illusion sont révélés comme tels à vous et aux créatures choisies. De temps en temps, des horreurs extra-dimensionnelles apparaissent dans la zone d’effet. Chaque fois qu’une créature de la zone obtient 0 ou moins sur un jet d’attaque ou un test, vous et chaque créature que vous avez choisie pour voir la lumière entrevoyez une terreur contre nature flotter dans les airs, vous forçant tous à faire des tests de Volonté. Ceux qui échouent cumulent 1d3 Folie.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": {
      "rayonM": 10,
      "familles": [
        "tenebres"
      ],
      "suit": true
    },
    "source": {
      "livre": "PHI",
      "page": 43
    }
  },
  {
    "id": "phi-demence-tentacule-blafard",
    "nom": "Tentacule blafard",
    "tradition": "demence",
    "voie": null,
    "type": "attaque",
    "rang": 2,
    "conditions": null,
    "cible": null,
    "zone": "Cube de 1 m d’arête, partant d’un point situé à portée courte",
    "duree": "1 min",
    "dureeNorm": {
      "type": "minutes",
      "n": 1
    },
    "effet": "Un tentacule hideusement pâle de Gabarit 1 sort d’une autre dimension et pénètre dans la zone pour toute la durée du sort. Chaque créature qui peut voir le tentacule doit réussir un test de Volonté ou gagner 1 Folie. Lorsque le tentacule apparaît, puis à la fin de chaque round, il tente de saisir une créature déterminée au hasard dans un rayon de 3 m ou il attaque une créature qu’il a déjà saisie. Lorsqu’il tente de saisir une créature, cette dernière doit réussir un test d’Agilité avec 1 désavantage ou subir 1d6 dégâts et être saisie. Le tentacule ne peut saisir qu’une seule créature à la fois et maintient sa prise aussi longtemps qu’il le peut, jusqu’à ce qu’elle meure. S’il a saisi une créature, celle-ci subit 3d6 dégâts et l’affliction saisi dure 1 round supplémentaire. La Force du tentacule est de 15 quand il s’agit d’échapper à sa prise.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 44
    }
  },
  {
    "id": "phi-demence-voyage-dimensionnel",
    "nom": "Voyage dimensionnel",
    "tradition": "demence",
    "voie": null,
    "type": "utilitaire",
    "rang": 2,
    "conditions": null,
    "cible": null,
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "En passant par une autre dimension, vous vous téléportez dans un espace dégagé à portée moyenne. Lorsque vous atteignez cet espace, faites un test de Volonté avec 1 désavantage. Sur un échec, vous obtenez 1 Folie.",
    "declenche": "À votre tour, vous pouvez utiliser une action déclenchée pour lancer ce sort.",
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 44
    }
  },
  {
    "id": "phi-demence-briser-l-esprit",
    "nom": "Briser l’esprit",
    "tradition": "demence",
    "voie": null,
    "type": "attaque",
    "rang": 3,
    "conditions": "Vous devez avoir au moins 1 Folie",
    "cible": "Une créature à portée moyenne",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Effectuez un jet d’attaque d’Intellect contre la Volonté de la cible, avec un nombre d’avantages égal à la valeur de Folie de votre cible. Sur un succès, elle subit 2d6 dégâts et gagne 2d6 Folie.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": "La cible subit 2d6 dégâts supplémentaires.",
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 44
    }
  },
  {
    "id": "phi-demence-couleurs-derangeantes",
    "nom": "Couleurs dérangeantes",
    "tradition": "demence",
    "voie": null,
    "type": "attaque",
    "rang": 3,
    "conditions": "Vous devez avoir au moins 1 Folie",
    "cible": "Jusqu’à trois créatures à portée courte",
    "zone": null,
    "duree": "1 min",
    "dureeNorm": {
      "type": "minutes",
      "n": 1
    },
    "effet": "Des couleurs étranges et impossibles tourbillonnent autour des cibles. Chacune émet donc de la lumière dans un rayon de 3 m pendant la durée du sort. La lumière se déplace avec les cibles. Chacune doit faire un test de Volonté avec 2 désavantages. En cas d’échec, la cible gagne 1d3 Folie. Tant que la cible est effrayée par ce gain, elle subit 2d6 dégâts à cause des couleurs qui se nourrissent de son essence à chaque fois qu’elle obtient un échec sur un jet d’attaque ou un test.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 44
    }
  },
  {
    "id": "phi-demence-oeil-du-dieu-exterieur",
    "nom": "Œil du dieu extérieur",
    "tradition": "demence",
    "voie": null,
    "type": "utilitaire",
    "rang": 3,
    "conditions": "Vous devez avoir au moins 1 Folie",
    "cible": null,
    "zone": null,
    "duree": "1 h",
    "dureeNorm": {
      "type": "heures",
      "n": 1
    },
    "effet": "Un œil ensanglanté s’ouvre au centre de votre front et reste ainsi pendant toute la durée du sort. Il vous permet de voir dans les zones obscurcies par les ombres ou les ténèbres comme si elles étaient éclairées. De plus, vos jets d’attaque ignorent les désavantages imposés par un abri ou l’obscurcissement. Vous pouvez utiliser une action, ou une action déclenchée à votre tour, pour tourner votre regard vers une créature qui peut vous voir et qui se trouve à portée moyenne. Elle ne peut pas détourner les yeux. Effectuez un jet d’attaque d’Intellect contre sa Volonté. Sur un succès, elle subit 1d6 dégâts et gagne 1d3 Folie. En cas d’échec, l’œil vous montre quelque chose que vous ne pouvez pas comprendre, et c’est vous qui vous gagnez 1 Folie.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 44
    }
  },
  {
    "id": "phi-demence-sombre-etoile",
    "nom": "Sombre étoile",
    "tradition": "demence",
    "voie": null,
    "type": "attaque",
    "rang": 4,
    "conditions": "Vous devez avoir au moins 2 Folie",
    "cible": null,
    "zone": "Une sphère de 2 m de rayon centrée sur un point situé à portée moyenne.",
    "duree": "1d6 min ; voir l’effet",
    "dureeNorm": {
      "type": "autre",
      "texte": "1d6 min ; voir l’effet"
    },
    "effet": "Une sphère noire solide faite des pensées solidifiées d’un dieu avorté apparaît à l’intérieur de la zone et y reste pendant toute la durée du sort. Toute créature se trouvant dans la zone lorsque la sphère apparaît doit réussir un test de Force avec 1 désavantage ou subir 4d6 dégâts et se téléporter dans un espace dégagé au choix du MJ à portée courte par rapport au point d’origine de la zone d’effet. De plus, lorsque la sphère apparaît et à la fin de chaque round jusqu’à ce que le sort prenne fin, chaque créature à portée courte de la sphère doit réussir un test de Force avec 1 désavantage ou être attirée de 1 m vers la zone et immobilisée pendant 1 round. Si une créature ou un objet pénètre dans la zone, il subit 4d6 dégâts et se téléporte dans un espace dégagé au choix du MJ, à portée courte du point d’origine de la zone d’effet. À la fin de chaque round, lancez 1d6. Sur un 6, le rayon de la sphère augmente de 1 m, soumettant les créatures à l’intérieur de la nouvelle zone d’effet élargie aux effets décrits précédemment, comme si elles y étaient entrées. Sur un 1, le rayon de la sphère diminue de 1 m. Si le rayon tombe à 0, le sort prend fin immédiatement.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 44
    }
  },
  {
    "id": "phi-demence-vers-de-la-neuvieme-dimension",
    "nom": "Vers de la neuvième dimension",
    "tradition": "demence",
    "voie": null,
    "type": "attaque",
    "rang": 4,
    "conditions": "Vous devez avoir au moins 2 Folie",
    "cible": null,
    "zone": "Cube de 2 m d’arête, partant d’un point situé à portée moyenne",
    "duree": "1 min ; voir l’effet",
    "dureeNorm": {
      "type": "autre",
      "texte": "1 min ; voir l’effet"
    },
    "effet": "Un amas d’énormes vers lumineux multicolores et sans yeux remplit la zone et y reste pendant toute la durée du sort. Chaque créature qui peut voir les vers lorsqu’ils apparaissent doit réussir un test de Volonté ou gagner 1d3 Folie. Lorsqu’une créature est effrayée pour avoir cumulé de la Folie ainsi, elle est également immobilisée. Lorsque les vers apparaissent et à la fin de chaque round suivant jusqu’à la fin du sort, la zone se déplace de 1d6 m dans la direction de votre choix, et les vers s’élancent pour mordre tout ce qu’ils peuvent atteindre. Chaque créature située à moins de 3 m de la zone doit réussir un test d’Agilité avec 1 désavantage ou subir 3d6 dégâts. À la fin de chaque round, lancez 1d6. Sur un 6, la durée du sort est prolongée de 1 min. Sur un 1, il prend fin immédiatement.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 44
    }
  },
  {
    "id": "phi-demence-flutes-dementes-de-l-obscurite-exterieure",
    "nom": "Flûtes démentes de l’obscurité extérieure",
    "tradition": "demence",
    "voie": null,
    "type": "attaque",
    "rang": 5,
    "conditions": "Vous devez avoir au moins 2 Folie",
    "cible": null,
    "zone": "Sphère de 5 m de rayon centrée sur un point à portée moyenne",
    "duree": null,
    "dureeNorm": null,
    "effet": "Le son d’étranges flûtes emplit la zone d’une musique inquiétante. Chaque créature dans la zone qui peut entendre la musique doit réussir un test de Volonté avec 2 désavantages ou gagner 1d6 + 1 Folie. Lorsqu’une créature est effrayée par ce gain, elle est étourdie et danse dans la direction de votre choix à chacun de ses tours.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 44
    }
  },
  {
    "id": "phi-demence-mettre-a-nu-les-mysteres-cosmiques",
    "nom": "Mettre à nu les mystères cosmiques",
    "tradition": "demence",
    "voie": null,
    "type": "utilitaire",
    "rang": 5,
    "conditions": "Vous devez avoir au moins 2 Folie",
    "cible": null,
    "zone": null,
    "duree": "1 h",
    "dureeNorm": {
      "type": "heures",
      "n": 1
    },
    "effet": "Lorsque vous lancez ce sort, vous devez vous concentrer pendant 10 min. Si vous y parvenez, vous projetez votre esprit dans une autre dimension, laissant votre corps à terre, inconscient, pendant toute la durée du sort. Si votre corps meurt alors qu’il est dans cet état, votre esprit se perd à jamais dans les perspectives impossibles de l’autre dimension. À votre entrée dans cette autre dimension, vous devez réussir un test de Volonté avec 3 désavantages ou gagner 3d6 Folie. Si vous devenez dément, le sort prend fin et votre esprit retourne dans votre corps, où il subit les effets de cette démence. Sinon, vous pouvez poser au MJ un nombre de questions égal à votre valeur de Puissance. Faites un test d’Intellect pour chaque question. Le MJ doit répondre honnêtement à la question en cas de succès et peut répondre honnêtement ou non en cas d’échec. Si vous posez une question pour laquelle il n’y a pas de réponse, la question est gaspillée.",
    "declenche": null,
    "sacrifice": "Vous pouvez utiliser une action et dépenser une utilisation de ce sort pour lancer le sort vers de la neuvième dimension.",
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 44
    }
  },
  {
    "id": "phi-demence-chant-des-perdus",
    "nom": "Chant des perdus",
    "tradition": "demence",
    "voie": null,
    "type": "attaque",
    "rang": 6,
    "conditions": "Vous devez avoir au moins 3 Folie",
    "cible": null,
    "zone": "Une sphère de 5 m de rayon centrée sur un point de votre espace",
    "duree": "Concentration, jusqu’à 1 min",
    "dureeNorm": {
      "type": "concentration",
      "max": "jusqu’à 1 min"
    },
    "effet": "Vous psalmodiez les mots d’une langue venue d’ailleurs, remplissant la zone d’un vacarme démentiel qui se déplace avec vous et reste centré sur un point de votre espace. Lorsque vous lancez le sort et à nouveau lorsque vous utilisez une action pour vous concentrer dessus, chaque créature dans la zone qui peut vous entendre, vous excepté, doit réussir un test de Volonté avec 1 désavantage ou gagner 1d3 Folie et subir 2d6 dégâts. Si les dégâts neutralisent une créature, sa tête explose, la tuant instantanément. Effet secondaire. Vous devez réussir un test de Volonté avec 1 désavantage ou gagner 1d3 Folie.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": {
      "rayonM": 5,
      "familles": [
        "zone"
      ],
      "suit": true
    },
    "source": {
      "livre": "PHI",
      "page": 45
    }
  },
  {
    "id": "phi-demence-bannissement-dimensionnel",
    "nom": "Bannissement dimensionnel",
    "tradition": "demence",
    "voie": null,
    "type": "attaque",
    "rang": 8,
    "conditions": "Vous devez avoir au moins 4 Folie",
    "cible": "Une créature dans votre champ de vision",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "La réalité se déforme autour de la cible. Chaque créature qui peut voir cette cible doit réussir un test de Volonté ou gagner 1 Folie. Ensuite, faites un jet d’attaque d’Intellect contre la Volonté de la cible. Vous faites le jet avec 3 avantages si elle a une valeur de Santé inférieure ou égale à 50. Vous effectuez le jet avec 1 avantage de plus si la valeur de Folie de la cible est supérieure ou égale à 1. En cas de succès, la cible disparaît, entraînée dans une dimension déroutante où elle reste jusqu’à ce qu’elle trouve le moyen de s’en libérer. À la fin de chaque round, la cible doit faire un test de Volonté avec 3 désavantages si sa Santé est inférieure ou égale à 50 et 1 désavantage de plus si elle a au moins 1 Folie. En cas d’échec, elle gagne 1d6 Folie. Si la cible devient démente à la suite de ce gain, elle est perdue à l’intérieur de cette dimension. Si la cible obtient trois succès, elle réapparaît dans l’espace qu’elle a quitté ou dans l’espace dégagé le plus proche de lui.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 45
    }
  },
  {
    "id": "phi-demence-terreurs-nocturnes",
    "nom": "Terreurs nocturnes",
    "tradition": "demence",
    "voie": null,
    "type": "attaque",
    "rang": 6,
    "conditions": "Vous devez avoir au moins 3 Folie, ainsi qu’un objet personnel ou un bout de la cible tel qu’un cheveu, de la chair, du sang ou un ongle",
    "cible": "Une créature présente dans le même monde que vous",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Lorsque vous lancez ce sort, vous devez brûler le bien ou le matériau requis dans un feu de bouse et dissiper sa fumée dans les airs, ce qui prend 1 min. Lorsque vous terminez, faites un jet d’attaque d’Intellect contre la Volonté de la cible. Sur un succès, la cible s’endort pendant 8 h et ne peut être réveillée par aucun moyen, à l’exception de ceux décrits ci-dessous. Lorsqu’elle est ainsi endormie, des entités extra-dimensionnelles à la forme monstrueuse et aux intentions sinistres tourmentent ses rêves. À la fin de chaque heure de sommeil de la cible, lancez un d6. Si le chiffre est pair, elle gagne 1d6 Folie. Chaque fois qu’elle cumule de la Folie ainsi, elle peut faire un test de Volonté avec 3 désavantages. Sur un succès, elle se réveille et l’effet prend fin. Si la cible est endormie et devient démente suite au gain de Folie, elle meurt. Effet secondaire. Vous devez réussir un test de Volonté avec 3 désavantages ou être incapable de dormir pendant un nombre de jours égal à votre total de Folie. Si vous ne pouvez pas dormir, vous ne tirez aucun bénéfice du repos et vous pouvez devenir sujet aux effets de la privation si vous n’êtes pas immunisé contre l’affliction endormi.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": "La cible gagne 1d6 Folie.",
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 45
    }
  },
  {
    "id": "phi-demence-spores-cosmiques",
    "nom": "Spores cosmiques",
    "tradition": "demence",
    "voie": null,
    "type": "attaque",
    "rang": 7,
    "conditions": "Vous devez avoir au moins 3 Folie et être en mesure de voir le ciel",
    "cible": null,
    "zone": "Cylindre de 10 m de rayon centré sur un point au sol et s’étendant vers le haut jusqu’à ce qu’il quitte l’atmosphère",
    "duree": "1 min",
    "dureeNorm": {
      "type": "minutes",
      "n": 1
    },
    "effet": "Une fine poudre blanche tombe sur toute la zone, l’obscurcissant fortement pour la durée du sort. Toutes les plantes et tous les animaux normaux de la zone subissent des dégâts égaux à leur Santé et meurent en se desséchant. Toutes les autres créatures de la zone doivent faire un test de Force avec 1 désavantage lorsque vous lancez le sort et à nouveau à la fin de chaque round où elles se trouvent dans la zone jusqu’à ce que le sort prenne fin. En cas d’échec, une créature gagne 1d6 Folie et tombe malade. Tant qu’une créature est malade à cause de cet effet, elle subit un malus de –1d6 à la Santé, ou son malus à la Santé s’aggrave de 1d6 à chaque fois qu’elle gagne de la Folie, de quelque source que ce soit. Le malus demeure jusqu’à ce que la créature ne soit plus malade à cause de cet effet. Si le malus réduit la Santé d’une créature à 0, elle meurt et un monstre terrifiant de son Gabarit s’extrait de son cadavre et joue au prochain tour disponible. Lorsqu’une créature malade à cause de ce sort termine un repos, elle peut faire un test de Force avec 1 désavantage. Elle gagne 1 Folie sur un échec. Après avoir obtenu trois succès sur ce jet, elle se débarrasse de l’affliction malade. Effet secondaire. Vous devez réussir un test de Force avec 1 désavantage ou devenir malade comme si vous aviez été affecté par ce sort. Si vous ne pouvez pas être malade, vous gagnez à la place 3d6 Folie.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 45
    }
  },
  {
    "id": "phi-demence-festin-mental",
    "nom": "Festin mental",
    "tradition": "demence",
    "voie": null,
    "type": "attaque",
    "rang": 9,
    "conditions": "Vous devez avoir au moins 4 Folie",
    "cible": null,
    "zone": "Sphère de 5 m de rayon centrée sur un point à portée moyenne",
    "duree": null,
    "dureeNorm": null,
    "effet": "Un bourdonnement emplit la zone et plonge toutes les créatures qui s’y trouvent dans la folie. Chaque créature dans la zone doit faire un test de Volonté, avec un nombre de désavantages égal à la moitié de sa valeur de Folie. Sur un échec, une créature gagne 3d6 Folie. Si ce gain devrait la rendre démente, son esprit est dévoré par des forces étrangères, ce qui la prive de ses valeurs d’Intellect et de Volonté et la condamne à mourir 1d6 jours plus tard. Sinon, une créature qui gagne de la Folie ainsi est contrainte et subit un malus de –5 à l’Intellect et à la Volonté. De plus, elle réduit sa Force de 1 à chaque fois qu’elle termine un repos. Si sa Force tombe à 0, elle meurt et son corps se décompose presque immédiatement. Chaque fois que la créature termine un repos, elle peut effectuer un test de Volonté avec 4 désavantages. Sur un succès, l’effet prend fin. Effet secondaire. Vous devez réussir un test de Volonté ou gagner 1d6 Folie. Si vous devenez dément, votre esprit est dévoré par des forces étrangères.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 45
    }
  },
  {
    "id": "phi-demence-eveil-des-anciens",
    "nom": "Éveil des anciens",
    "tradition": "demence",
    "voie": null,
    "type": "attaque",
    "rang": 10,
    "conditions": "Vous devez avoir au moins 5 Folie",
    "cible": null,
    "zone": "Une sphère de 3d6 x 1,5 km de rayon centrée sur un point de votre espace",
    "duree": "Voir l’effet",
    "dureeNorm": {
      "type": "autre",
      "texte": "Voir l’effet"
    },
    "effet": "Le ciel de la région s’assombrit jusqu’à ressembler à une ecchymose et des horreurs qui dépassent l’imagination grouillent et se tortillent dans cette étendue lugubre. Le paysage et les structures de la zone fondent et se déforment, prenant des formes étranges et inquiétantes. Enfin, un bourdonnement profond et sonore emplit l’air. Lorsque vous lancez ce sort, chaque créature de la zone doit réussir un test de Volonté avec 1 désavantage plus un nombre de désavantages supplémentaires égal à la moitié de sa valeur de Folie. Sur un échec, une créature gagne un montant de Folie égal à sa valeur de Volonté et les effets de la démence qui s’en suivent sont permanents. Lorsqu’une créature entre dans la zone et à la fin de chaque heure qu’elle passe à l’intérieur, elle doit répéter le test avec les mêmes effets que ceux décrits ci-dessus. À la fin de chaque heure, lancez 1d6. Sur un 1, le rayon de la zone rétrécit de 1d6 x 1,5 km. Le sort prend fin si le rayon tombe à 0 km. Sur un 6, le rayon augmente de 1d6 x 1,5 km. Effet secondaire. Vous gagnez 1d6 Folie. Si vous n’êtes pas dément, faites un test de Force avec un nombre de désavanatges égal à votre valeur de folie. Sur un succès, vous gagnez 2d6 Folie. Sur un échec, les dieux venus d’ailleurs vous emportent dans leur dimension, où vous resterez leur jouet jusqu’à la fin des temps.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 45
    }
  },
  {
    "id": "phi-demonologie-ecrit-dans-le-sang",
    "nom": "Écrit dans le sang",
    "tradition": "demonologie",
    "voie": null,
    "type": "utilitaire",
    "rang": 0,
    "conditions": null,
    "cible": null,
    "zone": null,
    "duree": "1 min",
    "dureeNorm": {
      "type": "minutes",
      "n": 1
    },
    "effet": "Vous subissez 1 dégât. Partout sur votre corps, votre chair se fend pour former un texte immonde en sombre parler. Vous subissez un malus de –5 à la Santé qui persiste toute la durée du sort. Tant que vous subissez ce malus, vous imposez 2 désavantages aux jets d’attaque effectués contre vous et vous faites vos tests pour résister aux attaques avec 2 avantages.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 46
    }
  },
  {
    "id": "phi-demonologie-hurlement-surnaturel",
    "nom": "Hurlement surnaturel",
    "tradition": "demonologie",
    "voie": null,
    "type": "attaque",
    "rang": 0,
    "conditions": null,
    "cible": null,
    "zone": "Un cône de 3 m de long partant d’un point de l’espace que vous occupez",
    "duree": null,
    "dureeNorm": null,
    "effet": "Vous subissez 1 dégât. Vos yeux deviennent des puits de ténèbres et de minuscules mains noires sortent de votre gorge pour vous ouvrir la bouche de force et laisser jaillir un cri assourdissant. Chaque créature présente dans la zone doit réussir un test de Volonté ou recevoir 1 Folie et être assourdie pendant 1 min.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 46
    }
  },
  {
    "id": "phi-demonologie-demon-mineur",
    "nom": "Démon mineur",
    "tradition": "demonologie",
    "voie": null,
    "type": "utilitaire",
    "rang": 1,
    "conditions": null,
    "cible": null,
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Vous subissez 1d3 dégâts et choisissez l’un des effets suivants. Libérer un démon très petit. Choisissez un cube d’un mètre d’arête, reposant sur une surface solide et partant d’un point à portée courte Concentrez-vous pendant une heure, au cours de laquelle vous psalmodiez en vous balançant d’avant en arrière et vous transpercez la chair avec des aiguilles barbelées. À la fin de l’heure, un trou s’ouvre dans la réalité pour libérer un démon très petit(L’Ombre, p. 230) qui demeure jusqu’à ce qu’il soit détruit ou jusqu’à ce que vous utilisiez à nouveau cette fonction du sort. Lorsque le démon apparaît, vous faites un jet d’attaque d’Intellect contre sa Volonté. En cas de succès, le démon devient amical envers vous et vous accompagne. Il obéit à vos ordres, mais seulement s’ils sont donnés en sombre parler. Vous pouvez ordonner au démon d’attaquer, de garder un lieu ou d’accomplir toute autre tâche, même si cela implique qu’il sera détruit. En cas d’échec, le démon est hostile envers vous et toutes les autres créatures. Soigner un démon. Un démon de votre choix situé à portée courte guérit de 3d6 dégâts. Tourmenter un démon. Effectuez un jet d’attaque de Volonté contre l’Agilité d’un démon très petit situé dans votre champ de vision et à portée courte. Sur un succès, il subit 3d6 dégâts et vous récupérez une utilisation d’un sort de rang 0.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 46
    }
  },
  {
    "id": "phi-demonologie-marque-de-la-bete",
    "nom": "Marque de la bête",
    "tradition": "demonologie",
    "voie": null,
    "type": "attaque",
    "rang": 1,
    "conditions": null,
    "cible": "Une créature à votre portée",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Vous subissez 1d3 dégâts. La peau qui recouvre l’un de vos doigt se pèle comme un fruit pour révéler la chair, les vaisseaux sanguins et les os, puis se remet en place. Effectuez un jet d’attaque d’Intellect contre l’Agilité de la cible. Sur un succès, vous la touchez avec votre doigt ensanglantée, laissant derrière vous une trainée de sang qui reste pendant 1 min. Tant que la cible est ainsi salie, elle doit utiliser une action pour attaquer à chacun de ses tours, en chargeant si nécessaire. Si elle dispose de plusieurs cibles, elle en choisit une au hasard. De plus, à la fin de chaque round, elle doit réussir un test de Volonté ou subir 1 Folie, bien qu’elle ne soit pas effrayée à la suite de ce gain de Folie. Si la cible devient démente à cause de ce gain, elle gagne 1 Corruption puis réduit son total de Folie de 1d3.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": "La cible gagne 1d3 Folie au lieu de 1 lorsqu’elle obtient un échec sur son test de Volonté.",
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 46
    }
  },
  {
    "id": "phi-demonologie-octroyer-la-marque-des-tenebres",
    "nom": "Octroyer la marque des ténèbres",
    "tradition": "demonologie",
    "voie": null,
    "type": "attaque",
    "rang": 2,
    "conditions": null,
    "cible": "Une créature à portée moyenne",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Vous subissez 1d6 dégâts. Effectuez un jet d’attaque d’Intellect contre la Volonté de la cible. Sur un succès, la cible gagne 1 Corruption et obtient automatiquement une marque des ténèbres aléatoire (L’Ombre, p. 36). La cible est alors charmée par votre personne pendant 1 min. Lorsqu’elle se débarrasse de l’affliction, elle se souvient que l’avez charmée.",
    "declenche": null,
    "sacrifice": "Vous pouvez utiliser une action et dépenser une utilisation de ce sort pour qu’un démon situé à portée courte guérissent de 3d6 dégâts.",
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 46
    }
  },
  {
    "id": "phi-demonologie-recolte-sanglante",
    "nom": "Récolte sanglante",
    "tradition": "demonologie",
    "voie": null,
    "type": "attaque",
    "rang": 2,
    "conditions": null,
    "cible": "Jusqu’à trois créatures à portée courte",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Vous subissez 1d6 dégâts. Chaque cible doit effectuer un test de Force avec 1 désavantage. Sur un échec, une créature subit 3d6 dégâts tandis que des lacérations sanglantes s’ouvrent sur tout son corps. Vous gagnez 1d6 points de sang par créature ayant raté son test. Lorsque vous lancez un sort de Démonologie et que vous devriez subir des dégâts pour ce faire, vous pouvez éviter 1 dégât pour chaque point de sang dépensé. Tant que vous avez au moins 1 point de sang, vos yeux pleurent du sang.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 46
    }
  },
  {
    "id": "phi-demonologie-semence-demoniaque",
    "nom": "Semence démoniaque",
    "tradition": "demonologie",
    "voie": null,
    "type": "attaque",
    "rang": 3,
    "conditions": null,
    "cible": "Une créature vivante à portée courte",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Vous subissez 1d6 + 1 dégâts. Vous envoyez une énorme goutte de liquide visqueux sur la cible. Effectuez un jet d’attaque d’Intellect contre l’Agilité de la cible. En cas de succès, le liquide la touche et se fait absorber par son corps. À la fin de chaque round, la cible doit effectuer un test de Force avec 1 désavantage. En cas d’échec, elle subit 1d6 dégâts tandis que son ventre se gonfle jusqu’à ce que sa chair commence à se déchirer, du sang suintant par les fissures. Si la cible obtient trois succès, son ventre se dégonfle et une rivière de fluides corrompus s’écoule de son corps pendant quelques minutes. Si la cible obtient trois échecs, son ventre éclate, libérant un démon très petit dans un espace dégagé situé à moins d’un mètre d’elle. La cible subit alors 3d6 dégâts et gagne un montant de Folie égal à sa valeur de Volonté. Le démon agit selon sa nature dès le prochain tour disponible et demeure en ce monde jusqu’à ce qu’il soit détruit.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 46
    }
  },
  {
    "id": "phi-demonologie-vision-de-nulle-part",
    "nom": "Vision de nulle part",
    "tradition": "demonologie",
    "voie": null,
    "type": "attaque",
    "rang": 3,
    "conditions": null,
    "cible": "Une créature à portée moyenne",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Vous subissez 1d6 + 1 dégâts. Effectuez un jet d’attaque d’Intellect contre la Volonté de la cible. En cas de succès, vous assaillez l’esprit de la cible avec une vague de néant issu du Vide, ce qui lui fait gagner 2d6 Folie. Si elle devient démente suite à ce gain de Folie et qu’elle est neutralisée alors qu’elle souffre des effets de la démence, elle meurt et son âme est entraînée en hurlant dans le Vide, où elle est détruite.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": "La cible tombe également à terre.",
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 47
    }
  },
  {
    "id": "phi-demonologie-gueule-demoniaque",
    "nom": "Gueule démoniaque",
    "tradition": "demonologie",
    "voie": null,
    "type": "utilitaire",
    "rang": 4,
    "conditions": null,
    "cible": "Un cube de 2 m d’arête, partant d’un point à portée longue",
    "zone": null,
    "duree": "Concentration, jusqu’à 1 min",
    "dureeNorm": {
      "type": "concentration",
      "max": "jusqu’à 1 min"
    },
    "effet": "Vous subissez 1d6 + 2 dégâts. Une gueule béante apparaît à l’intérieur de la zone et y reste pendant toute la durée du sort. Lorsque la gueule apparaît et à chaque fois que vous utilisez une action pour vous concentrer sur le sort, vous pouvez la déplacer d’au maximum 5 m et attaquer une créature située à moins de 1 m d’elle. Effectuez un jet d’attaque de Volonté avec 1 avantage contre la Défense de la cible. Sur un succès, la gueule se referme sur la créature, lui infligeant 4d6 dégâts. Il est possible d’attaquer la gueule. Elle a une Défense de 15, une Santé de 40 et fonctionne comme un objet. Le sort prend fin immédiatement si elle est détruite.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": "La gueule avale la créature, l’attirant dans son espace, où elle disparaît. Une créature avalée est maintenue dans une bulle s’étendant dans le Vide. Elle bénéficie d’un abri total et elle est aveuglée, assourdie et immobilisée. À la fin de chaque round, elle doit réussir un test de Volonté ou gagner 1 Folie. Si elle meurt alors qu’elle est avalée, son corps est aspiré par le Vide et perdu à jamais. Si la créature est encore en vie lorsque le sort prend fin, elle est recrachée à terre à l’intérieur de la zone du sort. Pour le reste, la gueule fonctionne comme décrit précédemment.",
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 47
    }
  },
  {
    "id": "phi-demonologie-interroger-le-vide",
    "nom": "Interroger le vide",
    "tradition": "demonologie",
    "voie": null,
    "type": "attaque",
    "rang": 4,
    "conditions": null,
    "cible": "Une créature vulnérable ou inconsciente à portée moyenne",
    "zone": null,
    "duree": "6 min",
    "dureeNorm": {
      "type": "minutes",
      "n": 6
    },
    "effet": "Vous subissez 1d6 + 2 dégâts. La cible soigne 1 point de dégâts, se voit retirer les afflictions vulnérable et inconscient, et se fait posséder par un démon pour la durée du sort. Jusqu’à la fin du sort, le démon exerce un contrôle total sur le corps de la cible et peut parler par sa bouche. Vous pouvez poser jusqu’à trois questions au démon. Chaque fois que vous l’interrogez, le MJ lance secrètement 3d6 et consulte le tableau suivant pour voir ce que fait le démon. 3d6 Réaction Un démon moyen (L’Ombre, p. 228) s’extrait du corps de la cible, la tuant sur-le-champ, puis at3 taque la créature la plus proche. Le démon agit alors selon sa nature et demeure jusqu’à ce qu’il soit détruit. Le démon viole le corps qu’il occupe et le force 4–5 à vomir des fluides verts nocifs et à déféquer les mêmes. 6–8 Le démon répond, mais il ment. 9–12 Le démon révèle une autre information liée à la question sans y répondre. 13–15 Le démon répond honnêtement à la question. 16–17 18 Le démon répond honnêtement à la question et peut fournir des informations supplémentaires à la discrétion du MJ. Un démon moyen contraint (L’Ombre, p. 228) émerge du corps de la cible, la tuant instantanément. Vous le contraignez jusqu’à ce que vous lanciez à nouveau ce sort, que vous soyez neutralisé ou qu’il soit détruit.",
    "declenche": null,
    "sacrifice": "Vous pouvez utiliser une action et dépenser une utilisation de ce sort pour lancer le sort possession (Compagnon du Seigneur Démon, p. 41).",
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 47
    }
  },
  {
    "id": "phi-demonologie-choeur-impie",
    "nom": "Chœur impie",
    "tradition": "demonologie",
    "voie": null,
    "type": "attaque",
    "rang": 5,
    "conditions": null,
    "cible": "Jusqu’à huit créatures situé dans votre champ de vision et à portée longue",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Vous subissez 2d6 dégâts. Chaque cible doit effectuer un test de Volonté avec 1 désavantage. Sur un échec, une créature gagne 1 Corruption et est stupéfaite pendant un nombre de rounds égal à 1 + son total de Corruption. Lorsqu’elle est ainsi stupéfaite, la créature rejette la tête en arrière et fait un vacarme épouvantable qui ressemble vaguement à un chant. À la fin de chaque round, toute créature située à moins de 3 m d’une créature chantante doit réussir un test de Volonté ou gagner 1d6 Folie. Une créature ou un objet se trouvant dans la zone de plus d’une créature chantante effectue le jet avec 1 désavantage pour chaque créature en plus de la première. Si une créature stupéfaite subit des dégâts, elle se débarrasse de l’affliction.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 47
    }
  },
  {
    "id": "phi-demonologie-voler-la-forme-de-toute-substance",
    "nom": "Voler la forme de toute substance",
    "tradition": "demonologie",
    "voie": null,
    "type": "attaque",
    "rang": 5,
    "conditions": null,
    "cible": null,
    "zone": "Une sphère de 5 m de rayon centrée sur un point à portée longue",
    "duree": "1 min",
    "dureeNorm": {
      "type": "minutes",
      "n": 1
    },
    "effet": "Vous subissez 2d6 dégâts et créez un champ d’instabilité dans la zone pour la durée du sort. Les démons présents en son sein effectuent leurs jets d’attaque avec 2 avantages et leurs attaques infligent 1d6 dégâts supplémentaires. De plus, lorsque vous lancez le sort, chaque objet dans la zone subit 30 dégâts. Les objets détruits par ces dégâts se liquéfient en une gelée informe. Les créatures qui se trouvent dans la zone lorsque vous lancez le sort doivent effectuer un test de Force. Une créature subit 6d6 dégâts en cas d’échec, la moitié sur un succès. Toute créature neutralisée par ces dégâts meurt, se liquéfiant en une flaque de gelée informe. La gelée créée par ce sort s’évapore dans le Vide au bout d’une heure.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 47
    }
  },
  {
    "id": "phi-demonologie-appel-d-un-demon-superieur",
    "nom": "Appel d’un démon supérieur",
    "tradition": "demonologie",
    "voie": null,
    "type": "utilitaire",
    "rang": 6,
    "conditions": null,
    "cible": null,
    "zone": "Cube de 3 m d’arête, partant d’un point à portée courte",
    "duree": null,
    "dureeNorm": null,
    "effet": "Vous subissez 4d6 dégâts. Vous forez un trou dans la réalité à l’intérieur de la zone d’effet. Lancez un d6 et consultez le tableau suivant pour savoir ce qui se passe. d6 Effet Un démon énorme (L’Ombre, p. 228) sort du trou et 1 s’installe sur la surface solide la plus proche de la zone d’effet. Un grand démon (L’Ombre, p. 228) sort du trou et 2–5 s’installe sur la surface solide la plus proche de la zone d’effet. 6 Il ne se passe rien. Le trou se referme ensuite. Un démon qui émerge du trou agit selon sa nature, dès le prochain tour disponible, et demeure jusqu’à ce qu’il soit détruit.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 47
    }
  },
  {
    "id": "phi-demonologie-creer-des-rejetons-du-demon",
    "nom": "Créer des rejetons du démon",
    "tradition": "demonologie",
    "voie": null,
    "type": "attaque",
    "rang": 6,
    "conditions": null,
    "cible": "Une créature vivante à portée longue",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Vous subissez 4d6 dégâts. Des filaments d’énergie noire jaillissent de votre bouche béante en direction de la cible. Si cette dernière n’est pas consentante, faites un jet d’attaque de Volonté avec 1 avantage contre sa Force. Si elle a une valeur Santé de 40 ou moins, vous effectuez le jet d’attaque avec 3 avantages. Sur un succès, la cible devient un rejeton du démon pendant 1 h. Contre une cible consentante, vous obtenez automatiquement un succès. Le rejeton du démon est amical envers vous et peut obéir à vos ordres oraux. Jusqu’à la fin du sort, la cible bénéficie des avantages et inconvénients suivants. • Elle gagne le trait terrifiant et son descripteur devient monstre. • Elle bénéficie d’un bonus de +2 à la Perception • Elle gagne vision des ténèbres (elle voit dans les zones à portée moyenne obscurcies par les ombres et les ténèbres comme si elles étaient éclairées et dans les zones obscurcies par les ténèbres au-delà de cette distance comme si elles étaient seulement obscurcies par les ombres). • Elle gagne un bonus de +2 à la Défense • Elle gagne un bonus à la Santé égal à la moitié de sa valeur de Santé initiale. • Elle gagne un bonus de +1 à la Force et à l’Agilité • Elle subit un malus de –3 à l’Intellect et à la Volonté • Elle gagne un bonus de +2 à la Vitesse • Elle ne peut pas cumuler de Folie • Elle subit la moitié des dégâts émanant des sorts, impose 1 désavantage aux jets d’attaque contre elle issus d’un sort et elle effectue ses tests pour résister aux sorts offensifs avec 1 avantage. • Elle effectue ses jets d’attaque avec des armes naturelles avec 1 avantage et inflige 1d6 dégâts supplémentaires avec ces attaques. Si la cible n’a pas d’arme naturelle, elle en gagne une dotée de la propriété finesse qui inflige 1d6 dégâts si la cible est de Gabarit 1/4 ou moins, 2d6 si elle est de Gabarit 1/2, 3d6 si elle est de Gabarit 1, 4d6 si elle est de Gabarit 2 ou 5d6 si elle est de Gabarit 3 ou plus.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": "L’effet est permanent.",
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 48
    }
  },
  {
    "id": "phi-demonologie-horde-demoniaque",
    "nom": "Horde démoniaque",
    "tradition": "demonologie",
    "voie": null,
    "type": "utilitaire",
    "rang": 7,
    "conditions": null,
    "cible": null,
    "zone": "Voir l’effet",
    "duree": null,
    "dureeNorm": null,
    "effet": "Vous subissez 6d6 dégâts. Vous ouvrez des déchirures dans la réalité pour libérer 1d3 + 1 troupes de petits démons (voir p. 136) qui se déplacent dans des espaces dégagés sur des surfaces solides choisies par le du MJ et situées au-delà d’une portée courte mais sans dépasser une portée moyenne. Les troupes restent en place jusqu’à ce que tous les petits démons créés à l’aide du trait dispersion aient été détruits. Les déchirurent se referment ensuite. Les démons agissent selon leur nature, dès le prochain tour disponible, et restent jusqu’à ce qu’ils soient détruits.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 48
    }
  },
  {
    "id": "phi-demonologie-dans-le-vide",
    "nom": "Dans le Vide",
    "tradition": "demonologie",
    "voie": null,
    "type": "attaque",
    "rang": 8,
    "conditions": null,
    "cible": "Une créature située dans votre champ de vision et à portée moyenne",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Vous subissez 8d6 dégâts. Effectuez un jet d’attaque d’Intellect contre la Force de la cible. Sur un succès, vous forez un trou dans la réalité, qui aspire alors la cible dans le Vide. Il y a peu de chance de revoir une cible ainsi emportée. Vous gagnez alors 1 Corruption. Effectuez un test de Volonté avec 4 désavantages. En cas d’échec, vous gagnez 1d3 Corruption de plus et 3d6 Folie. Un démon qui émerge du trou agit selon sa nature, dès le prochain tour disponible, et demeure jusqu’à ce qu’il soit détruit.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": "Un ou plusieurs démons sortent du trou avant qu’il ne se referme. Le MJ peut effectuer un jet dans le tableau suivant pour déterminer le nombre et le type des démons. (Le démon titanesque est présenté au chapitre 2 ; tous les autres se trouvent dans L’Ombre, p. 227). d6 Effet 1 1 démon titanesque 2 1 démon énorme 3 1d3 grands démons 4 1d6 démons moyens 5 2d6 petits démons 6 3d6 démons très petits",
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 48
    }
  },
  {
    "id": "phi-demonologie-appel-d-un-demon-titanesque",
    "nom": "Appel d’un démon titanesque",
    "tradition": "demonologie",
    "voie": null,
    "type": "utilitaire",
    "rang": 9,
    "conditions": null,
    "cible": null,
    "zone": "Cube de 6 m d’arête partant d’un point situé à portée courte",
    "duree": null,
    "dureeNorm": null,
    "effet": "Lorsque vous lancez ce sort, vous devez vous concentrer pendant 1 h, durant laquelle vous devez violer votre corps. Lorsque vous avez terminé, vous subissez 10d6 dégâts, gagnez 1d6 Corruption et ouvrez une déchirure dans la réalité à l’intérieur de la zone d’effet. Lancez un d6 et consultez le tableau suivant pour savoir ce qui se passe. d6 Effet 1d3 démons titanesques (voir p. 142) sortent de la 1 déchirure et se placent sur la surface solide la plus proche. 2–5 Un démon titanesque émerge de la déchirure et se place sur la surface solide la plus proche. 6 Il ne se passe rien. La déchirure se referme ensuite. Un démon qui émerge agit selon sa nature, dès le prochain tour disponible, et demeure jusqu’à ce qu’il soit détruit. Effet secondaire. Effectuez un test de Volonté avec 4 désavantages. En cas d’échec, vous êtes possédé par un énorme démon (L’Ombre, p.228).",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 48
    }
  },
  {
    "id": "phi-demonologie-heraut-du-seigneur-demon",
    "nom": "Héraut du Seigneur Démon",
    "tradition": "demonologie",
    "voie": null,
    "type": "utilitaire",
    "rang": 10,
    "conditions": null,
    "cible": null,
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Lorsque vous utilisez une action pour lancer ce sort, vous devez effectuer un test de Force avec un nombre de désavantages égal à votre valeur de Corruption. En cas d’échec, vous subissez des dégâts égaux à votre Santé et Diabolus lui-même vient réclamer votre âme. Il la place dans un réceptacle spécial dont elle ne pourra s’échapper tant qu’il resta ne serait-ce qu’une seule étoile dans le ciel nocturne. De plus, tout ce qui se trouve dans un rayon de 1,5 km autour de vous subit 15 dégâts dus aux flammes qui émanent de Diabolus lorsqu’il foule Urth. Il retourne ensuite en Enfer. En cas de succès, vous devez vous concentrer pendant 1 h. Vous devez faire un test de Volonté toutes les 10 min de concentration. À chaque échec, vous recevez 1d6 Folie. Si vous vous concentrez pendant toute l’heure, vous déchirez la réalité pour lâcher un prince démon contraint sur votre monde. Vous pouvez choisir quel prince apparaîtra parmi les options présentées dans Les Arcanes du Seigneur Démon ou parmi celles que vous et votre MJ aurez créées ensemble. À la fin de chaque round, faites un test de Volonté avec 5 désavantages. En cas d’échec, le prince démon se débarrasse de l’affliction contraint et devient hostile à tout, faisant de son mieux pour préparer l’arrivée de son terrifiant seigneur. Effet secondaire. Vous gagnez 3d6 Corruption.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 48
    }
  },
  {
    "id": "phi-destruction-eclatement",
    "nom": "Éclatement",
    "tradition": "destruction",
    "voie": null,
    "type": "attaque",
    "rang": 0,
    "conditions": null,
    "cible": "Un objet de Gabarit 1 ou moins situé dans votre champ de vision et à portée courte",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Vous subissez 1 dégât. Effectuez un test de Volonté. Sur un succès, l’objet subit 2d6 dégâts. Si ces dégâts le détruisent, il explose, infligeant la moitié des dégâts qu’il a subis à tout ce qui se trouve à moins d’un mètre de lui. Une créature dans la zone peut faire un test d’Agilité. Sur un succès, elle ne subit aucun dégât.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": "La cible subit 1d6 dégâts supplémentaires.",
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 49
    }
  },
  {
    "id": "phi-destruction-eclats",
    "nom": "Éclats",
    "tradition": "destruction",
    "voie": null,
    "type": "attaque",
    "rang": 0,
    "conditions": "Vous devez tenir un objet de Gabarit 1/4 ou 1/8 dans votre main.",
    "cible": null,
    "zone": "Un cône de 3 m de long partant d’un point de l’espace que vous occupez",
    "duree": null,
    "dureeNorm": null,
    "effet": "Vous subissez 1 dégât et l’objet que vous tenez se brise, projetant des éclats dans toute la zone d’effet. Ils infligent 1d6 + 2 dégâts à tout ce qui se trouve dedans. Toute créature dans cette zone doit effectuer un test d’Agilité. Elle ne subit que la moitié des dégâts sur un succès.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 49
    }
  },
  {
    "id": "phi-destruction-fracture",
    "nom": "Fracture",
    "tradition": "destruction",
    "voie": null,
    "type": "attaque",
    "rang": 1,
    "conditions": null,
    "cible": "Une créature à portée courte et dotée d’un squelette",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Vous subissez 2 dégâts et faites un geste de torsion en direction de la cible. Faites un jet d’attaque de Volonté contre sa Force. Sur un succès, un de ses os se brise, lui infligeant 2d6 dégâts. Elle est ralentie pendant 1 min.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": "La cible est également étourdie pendant 1 round.",
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 49
    }
  },
  {
    "id": "phi-destruction-mutiler",
    "nom": "Mutiler",
    "tradition": "destruction",
    "voie": null,
    "type": "attaque",
    "rang": 1,
    "conditions": null,
    "cible": "Une créature vivante à portée courte",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Vous subissez 2 dégâts et libérez une explosion d’énergie destructrice sur la cible. Faites un jet d’attaque de Volonté contre sa Force. Sur un succès, elle subit 2d6 + 1 dégâts. Toute créature amicale avec la cible et qui peut la voir doit faire un test de Volonté ou être effrayée pendant 1 min. Une créature effrayée par cet effet peut effectuer un test de Volonté à la fin de chaque round. Sur un succès, elle se débarrasse de l’affliction.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": "La cible subit 1d6 dégâts supplémentaires.",
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 49
    }
  },
  {
    "id": "phi-destruction-degager-le-chemin",
    "nom": "Dégager le chemin",
    "tradition": "destruction",
    "voie": null,
    "type": "attaque",
    "rang": 2,
    "conditions": null,
    "cible": null,
    "zone": "Un cône de 5 m de long partant d’un point situé à votre portée",
    "duree": null,
    "dureeNorm": null,
    "effet": "Vous subissez 3 dégâts et frappez le sol du poing, projetant une vague d’énergie destructrice qui se répand dans la zone d’effet. Chaque objet qui s’y trouve subit 15 dégâts tandis que les créatures présentes doivent faire un test de Force. Une créature subit 4d6 dégâts et tombe à terre en cas d’échec. Sur un succès, elle subit seulement la moitié des dégâts. Le sol sous le cône devient un terrain difficile jusqu’à ce qu’il soit déblayé.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 49
    }
  },
  {
    "id": "phi-destruction-presence-devastatrice",
    "nom": "Présence dévastatrice",
    "tradition": "destruction",
    "voie": null,
    "type": "attaque",
    "rang": 2,
    "conditions": null,
    "cible": null,
    "zone": "Une sphère de 2 m de rayon centrée sur un point votre espace",
    "duree": "1 min",
    "dureeNorm": {
      "type": "minutes",
      "n": 1
    },
    "effet": "Vous subissez 3 dégâts. Vous émettez des ondes d’énergie destructrice dans la zone pendant la durée du sort. La zone se déplace avec vous, en restant centrée sur un point de votre espace. Lorsque vous lancez le sort et à la fin de chaque round jusqu’à ce qu’il prenne fin, tout ce qui se trouve dans la zone subit 1d6 dégâts, vous excepté. Une créature dans la zone peut faire un test de Force et ne subit aucun dégât en cas de succès. De plus, vous pouvez utiliser une action pour supprimer l’effet du sort pendant 1 round et envoyer une vague d’énergie destructrice sur une créature ou un objet à portée courte. Faites un jet d’attaque de Volonté contre l’Agilité de la créature ou de l’objet. Sur un succès, la vague le frappe et lui inflige 2d6 + 1 dégâts.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": "La cible subit 1d6 dégâts supplémentaires.",
    "aura": {
      "rayonM": 2,
      "familles": [
        "zone"
      ],
      "suit": true
    },
    "source": {
      "livre": "PHI",
      "page": 49
    }
  },
  {
    "id": "phi-destruction-fendre-la-terre",
    "nom": "Fendre la terre",
    "tradition": "destruction",
    "voie": null,
    "type": "attaque",
    "rang": 3,
    "conditions": null,
    "cible": null,
    "zone": "Cylindre de 10 m de haut et 3 m de rayon, centré sur un point à portée longue",
    "duree": null,
    "dureeNorm": null,
    "effet": "Vous subissez 4 dégâts. Une force destructrice s’abat alors sur la zone d’effet. Tout ce qui se trouve à l’intérieur subit 5d6 dégâts. Une créature qui subit ces dégâts doit effectuer un test de Force. Une créature volante le fait avec 1 désavantage. Une créature tombe à terre en cas d’échec en plus de subir les dégâts. Sur un succès, elle subit seulement la moitié des dégâts. Le sol sous la zone devient un terrain difficile jusqu’à ce qu’il soit déblayé.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 50
    }
  },
  {
    "id": "phi-destruction-voie-de-la-destruction",
    "nom": "Voie de la destruction",
    "tradition": "destruction",
    "voie": null,
    "type": "attaque",
    "rang": 3,
    "conditions": null,
    "cible": null,
    "zone": "Une ligne façonnable de 10 m de long, 2 m de haut et 2 m de large, partant d’un point situé à votre portée",
    "duree": null,
    "dureeNorm": null,
    "effet": "Vous subissez 4 dégâts pour envoyer une vague de force destructrice dans la zone d’effet. Les objets situés en son sein subissent 20 dégâts. Les créatures doivent faire un test de Force. Sur un échec, une créature subit 4d6 dégâts, est projetée de 1d3 m le long de la ligne, puis tombe à terre. Sur un succès, elle subit seulement la moitié des dégâts.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 50
    }
  },
  {
    "id": "phi-destruction-dechirer",
    "nom": "Déchirer",
    "tradition": "destruction",
    "voie": null,
    "type": "attaque",
    "rang": 4,
    "conditions": null,
    "cible": "Une créature située dans votre champ de vision et à portée moyenne",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Vous subissez 5 dégâts et faites un jet d’attaque de Volonté contre la Force de la cible. Sur un succès, elle s’élève de 2d6 m dans les airs, subit 7d6 dégâts, puis retombe. Si la cible est blessée suite à ces dégâts, elle en subit 3d6 de plus. Si elle est neutralisée suite à ces dégâts, le sort la déchiquète, la tuant sur-le-champ.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": "La cible subit 3d6 dégâts supplémentaires.",
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 50
    }
  },
  {
    "id": "phi-destruction-fragilite",
    "nom": "Fragilité",
    "tradition": "destruction",
    "voie": null,
    "type": "attaque",
    "rang": 4,
    "conditions": null,
    "cible": "Jusqu’à cinq créatures de votre choix à portée moyenne",
    "zone": null,
    "duree": "1 min",
    "dureeNorm": {
      "type": "minutes",
      "n": 1
    },
    "effet": "Vous subissez 5 dégâts et chaque cible est affaiblie pendant 1 min. Chacune doit ensuite effectuer un test de Force avec 1 désavantage. En cas d’échec, une créature subit des dégâts doublés tant qu’elle est affaiblie. Une cible affectée peut utiliser une action pour faire un test de Volonté avec 1 désavantage. Sur un succès, elle se débarrasse de l’affliction affaibli.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 50
    }
  },
  {
    "id": "phi-destruction-commotion-brutale",
    "nom": "Commotion brutale",
    "tradition": "destruction",
    "voie": null,
    "type": "attaque",
    "rang": 5,
    "conditions": null,
    "cible": null,
    "zone": "Une sphère de 5 m de rayon centrée sur un point à portée longue",
    "duree": null,
    "dureeNorm": null,
    "effet": "Vous subissez 6 dégâts. Une vague de force écrasant s’abat sur la zone d’effet. Chaque objet en son sein subit 30 dégâts. Les créatures doivent faire un test de Force. Une créature subit 6d6 dégâts en cas d’échec, la moitié sur un succès. Si la créature est blessée suite aux dégâts infligés, elle doit également réussir un test de Volonté avec 1 désavantage ou être stupéfaite pendant 1 min.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 50
    }
  },
  {
    "id": "phi-destruction-demolition",
    "nom": "Démolition",
    "tradition": "destruction",
    "voie": null,
    "type": "attaque",
    "rang": 5,
    "conditions": null,
    "cible": "Un objet de Gabarit 10 ou inférieur situé dans votre champ de vision à portée longue",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Vous subissez 6 dégâts et la cible 100. Si les dommages la détruisent, elle s’effondre. Toute créature se trouvant sous l’objet ou à l’intérieur lorsqu’il s’effondre doit effectuer un test d’Agilité. Sur un échec, une créature subit 1d6 dégâts par point de Gabarit de la cible et tombe à terre. Sur un succès, elle subit seulement la moitié des dégâts.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 50
    }
  },
  {
    "id": "phi-destruction-avalanche-de-destruction",
    "nom": "Avalanche de destruction",
    "tradition": "destruction",
    "voie": null,
    "type": "attaque",
    "rang": 6,
    "conditions": null,
    "cible": "Une créature à votre portée",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Vous subissez 8 dégâts et faites un jet d’attaque de Volonté contre l’Agilité de la cible. Sur un succès, vous la touchez et déclenchez une vibration dont l’intensité augmente pendant une minute. La cible subit immédiatement 2d6 dégâts. À la fin de chaque round, elle subit 1d6 dégâts plus 1d6 par round où vous vous êtes concentré sur l’effet. Chaque fois que la cible subit ces dégâts, elle peut effectuer un test de Force. Sur un succès, elle subit seulement la moitié des dégâts. Si la cible obtient trois succès destinés à réduire ces dégâts de moitié, elle met fin à l’effet.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": "La cible est également affaiblie jusqu’à la fin du sort. Tant que la cible est affectée par le sort, elle est également ralentie.",
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 50
    }
  },
  {
    "id": "phi-destruction-obliterer",
    "nom": "Oblitérer",
    "tradition": "destruction",
    "voie": null,
    "type": "attaque",
    "rang": 6,
    "conditions": null,
    "cible": null,
    "zone": "Une sphère de 10 m de rayon centrée sur un point de votre choix à portée moyenne",
    "duree": null,
    "dureeNorm": null,
    "effet": "Vous subissez 8 dégâts et provoquez une explosion de force destructrice dans la zone, infligeant 8d6 dégâts à tout ce qui s’y trouve. Les créatures doivent faire un test de Force. Sur un échec, une créature est projetée à 1d6 m du point d’origine et tombe à terre. Sur un succès, elle subit seulement la moitié des dégâts. Les objets non arrimés de Gabarit 2 ou inférieur situés dans la zone sont projetés à 1d6 m du point d’origine. Tout ce qui se trouve sur la trajectoire d’un tel objet doit réussir un test d’Agilité ou subir 2d6 dégâts et tomber à terre.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 50
    }
  },
  {
    "id": "phi-destruction-mettre-a-bas",
    "nom": "Mettre à bas",
    "tradition": "destruction",
    "voie": null,
    "type": "attaque",
    "rang": 7,
    "conditions": null,
    "cible": "Jusqu’à quatre points distincts situés au sol à portée extrême",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Vous subissez 12 dégâts. Une vague de force écrasante s’abat sur chaque cible. Chaque vague forme un cylindre de 20 m de haut et 5 m de rayon. Tout ce qui se trouve dans au moins une des zones subit 8d6 dégâts. Une créature se trouvant dans au moins une des zones doit faire un test de Force. Elle le fait avec 1 désavantage pour chaque zone dans laquelle elle se trouve. Elle effectue également le jet avec 1 désavantage si elle est en vol. Sur un échec, elle tombe à terre et est stupéfaite pendant 1 min. Sur un succès, elle subit seulement la moitié des dégâts.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 50
    }
  },
  {
    "id": "phi-destruction-annihiler",
    "nom": "Annihiler",
    "tradition": "destruction",
    "voie": null,
    "type": "attaque",
    "rang": 8,
    "conditions": null,
    "cible": null,
    "zone": "Sphère de 10 m de rayon centrée sur un point situé dans votre champ de vision et dans un rayon de 1,5 km",
    "duree": null,
    "dureeNorm": null,
    "effet": "Vous subissez 18 dégâts. Une vague d’énergie destructrice s’abat sur la zone d’effet. Tout ce qui s’y trouve et dont la valeur de Santé est inférieure ou égale à 30 subit des dégâts égaux à sa Santé, meurt ou est détruit, puis disparaît, effacé de l’existence. Tout ce qui se trouve dans la zone avec une valeur de Santé plus élevée doit faire un test de Force, subissant 10d6 dégâts en cas d’échec, ou la moitié sur un succès. Tous les objets détruits par les dégâts et toutes les créatures neutralisées par les dégâts disparaissent, anéantis. Effet secondaire. Effectuez un test de Volonté avec 4 désavantages. En cas d’échec, vous êtes vulnérable pendant 1d6 + 1 jours.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 50
    }
  },
  {
    "id": "phi-destruction-cataclysme",
    "nom": "Cataclysme",
    "tradition": "destruction",
    "voie": null,
    "type": "attaque",
    "rang": 9,
    "conditions": null,
    "cible": null,
    "zone": "Un cercle d’un rayon de 1,5 km centré sur un point situé dans votre champ de vision et dans un rayon de 15 km",
    "duree": null,
    "dureeNorm": null,
    "effet": "Vous subissez 26 dégâts. Tout ce qui se trouve sous la zone subit 25 dégâts. Effet secondaire. Vous devez réussir un test de Volonté avec 4 désavantages ou subir 25 dégâts et subir également le double de dégâts de toutes sources pendant 1d6 jours.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 50
    }
  },
  {
    "id": "phi-destruction-raser",
    "nom": "Raser",
    "tradition": "destruction",
    "voie": null,
    "type": "attaque",
    "rang": 10,
    "conditions": null,
    "cible": "Un objet de Gabarit 300 ou inférieur situé dans votre champ de vision",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "La cible subit des dégâts égaux à sa Santé et disparaît. Effet secondaire. Vous devez réussir un test de Volonté avec 5 désavantages, ou ouvrir une déchirure donnant sur le Vide à un endroit situé à votre portée. Chaque créature et objet non arrimé dans un rayon de 1,5 km autour de la cible doit réussir un test de Force avec 5 désavantages ou être entraîné à travers la déchirure, perdu dans le domaine du Seigneur Démon avant que l’ouverture ne se referme.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 50
    }
  },
  {
    "id": "phi-divination-attaque-precognitive",
    "nom": "Attaque précognitive",
    "tradition": "divination",
    "voie": null,
    "type": "utilitaire",
    "rang": 0,
    "conditions": null,
    "cible": null,
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Lorsque vous faites un jet d’attaque contre une créature ou un objet dans votre champ de vision, vous pouvez utiliser une action déclenchée pour lancer ce sort. Vous effectuez le jet d’attaque avec 1 avantage.",
    "declenche": "Lorsque vous faites un jet d’attaque contre une créature ou un objet dans votre champ de vision, vous pouvez utiliser une action déclenchée pour lancer ce sort. Vous effectuez le jet d’attaque avec 1 avantage.",
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 51
    }
  },
  {
    "id": "phi-divination-defense-precognitive",
    "nom": "Défense précognitive",
    "tradition": "divination",
    "voie": null,
    "type": "utilitaire",
    "rang": 0,
    "conditions": null,
    "cible": null,
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Lorsqu’une créature dans votre champ de vision vous attaque, vous pouvez utiliser une action déclenchée pour lancer ce sort. Vous imposez 1 désavantage au jet d’attaque de la créature déclencheur et vous faites le test pour résister à l’attaque avec 1 avantage.",
    "declenche": "Lorsqu’une créature dans votre champ de vision vous attaque, vous pouvez utiliser une action déclenchée pour lancer ce sort. Vous imposez 1 désavantage au jet d’attaque de la créature déclencheur et vous faites le test pour résister à l’attaque avec 1 avantage.",
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 51
    }
  },
  {
    "id": "phi-divination-perception-du-peril",
    "nom": "Perception du péril",
    "tradition": "divination",
    "voie": null,
    "type": "utilitaire",
    "rang": 1,
    "conditions": null,
    "cible": null,
    "zone": "Une sphère de 5 m de rayon centrée sur un point de votre espace",
    "duree": "Concentration, jusqu’à 1 h",
    "dureeNorm": {
      "type": "concentration",
      "max": "jusqu’à 1 h"
    },
    "effet": "Vous harmonisez vos sens de manière à percevoir le danger dans la zone pendant la durée du sort. La zone se déplace avec vous, en restant centrée sur le point de votre espace. Vous apprenez instantanément l’emplacement de toute créature cachée, toute source de maladie et toute créature ou tout objet empoisonné dans la zone d’effet. Enfin, vous pouvez utiliser une action supplémentaire pendant le premier round d’un combat.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": {
      "rayonM": 5,
      "familles": [
        "zone"
      ],
      "suit": true
    },
    "source": {
      "livre": "PHI",
      "page": 51
    }
  },
  {
    "id": "phi-divination-reveler-le-destin",
    "nom": "Révéler le destin",
    "tradition": "divination",
    "voie": null,
    "type": "attaque",
    "rang": 1,
    "conditions": null,
    "cible": "Une créature vivante située dans votre champ de vision à portée courte",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "La magie vous révèle une terrible vérité sur l’avenir de la cible et vous pouvez la rendre folle en lui révélant cette possibilité. Si la cible peut vous entendre et vous comprendre, elle doit réussir un test de Volonté avec 1 désavantage ou gagner 1d3 Folie.",
    "declenche": null,
    "sacrifice": "Vous pouvez utiliser une action et dépenser une utilisation de ce sort pour imposer 1 désavantage à tous les jets d’attaque effectués contre vous jusqu’à la fin du round.",
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 51
    }
  },
  {
    "id": "phi-divination-anticipation-des-attaques",
    "nom": "Anticipation des attaques",
    "tradition": "divination",
    "voie": null,
    "type": "utilitaire",
    "rang": 2,
    "conditions": null,
    "cible": null,
    "zone": null,
    "duree": "1 min",
    "dureeNorm": {
      "type": "minutes",
      "n": 1
    },
    "effet": "Vous recevez de brèves visions du futur, voyant chaque attaque qui sera faite contre vous dans instants à venir. Pendant la durée du sort, vous imposez 2 désavantages aux jets d’attaque effectués contre vous et vous faites les tests pour résister aux attaques avec 2 avantages.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 51
    }
  },
  {
    "id": "phi-divination-eclaireur",
    "nom": "Éclaireur",
    "tradition": "divination",
    "voie": null,
    "type": "utilitaire",
    "rang": 2,
    "conditions": null,
    "cible": null,
    "zone": null,
    "duree": "Concentration",
    "dureeNorm": {
      "type": "concentration",
      "max": ""
    },
    "effet": "Lorsque vous lancez ce sort, choisissez l’un des effets suivants : Trouver le chemin. Nommez une destination que vous avez vue sur une carte ou que vous avez déjà visitée. Si elle se trouve dans un rayon de 1,5 km, vous connaissez l’itinéraire le plus court et le plus direct pour vous y rendre pendant la durée du sort. Percevoir les voyageurs. Vous plongez dans le passé récent pour savoir si quelqu’un est passé dans la zone. Vous connaissez les cinq dernières créatures à avoir traversé une sphère de 5 m de rayon centrée sur un point de votre espace au cours des dernières 24 h. Vous connaissez le descripteur de chacune et son total de Corruption. Pendant toute la durée du sort, vous pouvez suivre l’itinéraire qu’une créature identifiée a emprunté une fois sortie de la zone, ce qui vous permet de la suivre sans erreur.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 51
    }
  },
  {
    "id": "phi-divination-passe-revele",
    "nom": "Passé révélé",
    "tradition": "divination",
    "voie": null,
    "type": "utilitaire",
    "rang": 3,
    "conditions": null,
    "cible": null,
    "zone": "Cube de 10 m d’arête, partant d’un point à portée moyenne",
    "duree": "Concentration, jusqu’à 4 h",
    "dureeNorm": {
      "type": "concentration",
      "max": "jusqu’à 4 h"
    },
    "effet": "Pour chaque minute de concentration, vous percevez les événements qui se sont déroulés pendant l’heure précédant le lancement du sort, tels qu’ils se sont produits, mais à l’envers. Par exemple, si vous vous concentrez pendant 60 min en observant la zone, vous verrez les événements arrivés dans cet espace pendant les 60 dernières heures se dérouler à l’envers. La scène change rapidement, à tel point que les paroles prononcées dans la zone ressemblent à du charabia.",
    "declenche": null,
    "sacrifice": "Vous pouvez utiliser une action et dépenser une utilisation de ce sort pour lancer le sort lecture (L’Ombre, p.124).",
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 51
    }
  },
  {
    "id": "phi-divination-voir-la-fin",
    "nom": "Voir la fin",
    "tradition": "divination",
    "voie": null,
    "type": "utilitaire",
    "rang": 3,
    "conditions": null,
    "cible": "Une créature dans votre champ de vision",
    "zone": null,
    "duree": "1 min",
    "dureeNorm": {
      "type": "minutes",
      "n": 1
    },
    "effet": "Vous voyez l’une des nombreuses façons dont la cible pourrait mourir et vous pouvez orchestrer les événements de manière à ce que cela se produise. Pendant toute la durée du sort, vous effectuez vos jets d’attaque contre la cible avec 1 avantage. De plus, lorsqu’une créature capable de vous entendre et de vous comprendre attaque la cible, vous pouvez utiliser une action déclenchée pour lui accorder 3 avantages au jet d’attaque. Si la créature réussit son jet d’attaque, elle inflige 1d6 dégâts supplémentaires.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 52
    }
  },
  {
    "id": "phi-divination-troisieme-oeil",
    "nom": "Troisième œil",
    "tradition": "divination",
    "voie": null,
    "type": "utilitaire",
    "rang": 4,
    "conditions": null,
    "cible": null,
    "zone": null,
    "duree": "1 h",
    "dureeNorm": {
      "type": "heures",
      "n": 1
    },
    "effet": "Un œil supplémentaire s’ouvre sur votre front et y reste pendant toute la durée du sort. Tant qu’il est ouvert, vous bénéficiez des avantages suivants : • Vous imposez 2 désavantages aux jets d’attaque contre vous. • Vous effectuez vos tests pour résister aux attaques et autres effets dangereux avec 2 avantages. • Les créatures situées à portée courte ne peuvent pas vous être cachées. • Vous ne pouvez pas être surpris, aveuglé ni assourdi. • Vous effectuez tous vos tests de Perception avec 2 avantages.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 52
    }
  },
  {
    "id": "phi-divination-vraie-nature",
    "nom": "Vraie nature",
    "tradition": "divination",
    "voie": null,
    "type": "attaque",
    "rang": 4,
    "conditions": null,
    "cible": "Une créature vivante située dans votre champ de vision à portée courte",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Vous mettez en œuvre la plénitude de vos pouvoirs divinatoires pour percevoir la cible telle qu’elle est. Effectuez un test d’Intellect. En cas de succès, le MJ doit vous montrer le bloc de statistiques de la cible. En outre, vous apprenez une chose vraie sur elle. C’est au MJ de décider de la nature de cette information véridique qui peut être une action particulière, une vulnérabilité ou un détail important sur la personnalité, les désirs, les objectifs ou l’histoire de la cible.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 52
    }
  },
  {
    "id": "phi-divination-echapper-au-destin",
    "nom": "Échapper au destin",
    "tradition": "divination",
    "voie": null,
    "type": "utilitaire",
    "rang": 5,
    "conditions": null,
    "cible": null,
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Lorsque vous obtenez un échec sur un test ou un jet d’attaque ou que vous subissez des dégâts issus d’une source autre qu’un sort que vous lancez (y compris l’effet secondaire d’un sort que vous lancez), vous pouvez utiliser une action déclenchée pour lancer ce sort. Vous transformez l’échec en succès ou faites passer les dégâts subis à 1.",
    "declenche": "Lorsque vous obtenez un échec sur un test ou un jet d’attaque ou que vous subissez des dégâts issus d’une source autre qu’un sort que vous lancez (y compris l’effet secondaire d’un sort que vous lancez), vous pouvez utiliser une action déclenchée pour lancer ce sort. Vous transformez l’échec en succès ou faites passer les dégâts subis à 1.",
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 52
    }
  },
  {
    "id": "phi-divination-esquiver-le-danger",
    "nom": "Esquiver le danger",
    "tradition": "divination",
    "voie": null,
    "type": "utilitaire",
    "rang": 5,
    "conditions": null,
    "cible": null,
    "zone": null,
    "duree": "1 min",
    "dureeNorm": {
      "type": "minutes",
      "n": 1
    },
    "effet": "Pendant la durée du sort, vous avez une capacité surnaturelle à anticiper le danger. Vous imposez 5 désavantages aux jets d’attaque effectués contre vous, et vous faites vos tests pour résister aux attaques et aux effets néfastes avec 5 avantages. Si le jet d’attaque est un échec ou si le test est un succès, vous pouvez vous déplacer d’un maximum de 2 m sans déclencher d’attaques gratuites, à condition que votre Vitesse soit au moins égale à 2.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 52
    }
  },
  {
    "id": "phi-divination-lien-fatidique",
    "nom": "Lien fatidique",
    "tradition": "divination",
    "voie": null,
    "type": "utilitaire",
    "rang": 6,
    "conditions": null,
    "cible": "Jusqu’à cinq créatures à votre portée",
    "zone": null,
    "duree": "Jusqu’à ce que vous terminiez un repos",
    "dureeNorm": {
      "type": "autre",
      "texte": "Jusqu’à ce que vous terminiez un repos"
    },
    "effet": "Vous touchez chaque cible Pendant toute la durée du sort, vous connaissez toujours la position exacte de chaque cible, le montant de dégâts, de Folie et de Corruption qu’elle a cumulé et vous connaissez les afflictions dont elle souffre éventuellement. De plus, vous pouvez lancer n’importe quel sort utilitaire affectant les créatures que vous touchez sur toute cible affectée par ce sort sans avoir besoin de la toucher, quelle que soit la distance qui vous sépare.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 52
    }
  },
  {
    "id": "phi-divination-palais-mental",
    "nom": "Palais mental",
    "tradition": "divination",
    "voie": null,
    "type": "utilitaire",
    "rang": 6,
    "conditions": null,
    "cible": null,
    "zone": null,
    "duree": "4 h",
    "dureeNorm": {
      "type": "heures",
      "n": 4
    },
    "effet": "Vous explorez votre palais mental pour vous remémorer des informations sur n’importe quel sujet. Pendant la durée du sort, faites comme si vous exerciez chaque domaine d’érudition comme profession.",
    "declenche": null,
    "sacrifice": "Vous pouvez utiliser une action et dépenser une utilisation de ce sort pour faire vos jets d’attaque et tests d’Intellect avec 2 avantages pendant 1 h.",
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 52
    }
  },
  {
    "id": "phi-divination-premonition",
    "nom": "Prémonition",
    "tradition": "divination",
    "voie": null,
    "type": "utilitaire",
    "rang": 7,
    "conditions": null,
    "cible": null,
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Vous fixez dans votre esprit une question concernant un événement ou une activité spécifique qui se produira dans les dix prochains jours. Posez une question en rapport avec votre aventure actuelle. Le MJ doit répondre en toute sincérité. S’il ne peut pas vous donner une réponse fiable ou ne connaît pas la réponse, vous ignorez l’effet secondaire. Effet secondaire. Vous devez réussir un test d’Intellect avec 3 désavantages ou gagner 1d6 Folie.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 52
    }
  },
  {
    "id": "phi-divination-predire-l-avenir",
    "nom": "Prédire l’avenir",
    "tradition": "divination",
    "voie": null,
    "type": "utilitaire",
    "rang": 8,
    "conditions": null,
    "cible": "Une boule de cristal, un miroir ou toute autre surface réfléchissante à votre portée",
    "zone": null,
    "duree": "Concentration",
    "dureeNorm": {
      "type": "concentration",
      "max": ""
    },
    "effet": "Vous touchez la cible et visualisez un endroit dans le monde. Si le lieu que vous avez visualisé existe, la surface réfléchissante vous montre, pendant la durée du sort, une zone de ce lieu centrée sur un point de votre choix situé dans un rayon de 100 m autour du lieu que vous avez visualisé. Vous pouvez faire un zoom sur ce point pour observer un cube d’environ 1 m d’arête ou dézoomer à partir de ce point pour voir un cube d’environ 3 km d’arête. Le changement de niveau de zoom est une activité mineure (L’Ombre, p. 50). En outre, un son émane de la zone que vous observez, s’amplifiant ou s’affaiblissant en fonction de votre niveau de zoom. La surface réfléchissante montre le lieu pendant la durée du sort à toute personne qui la regarde.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 52
    }
  },
  {
    "id": "phi-divination-decouverte-assuree",
    "nom": "Découverte assurée",
    "tradition": "divination",
    "voie": null,
    "type": "utilitaire",
    "rang": 9,
    "conditions": null,
    "cible": null,
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Nommez une créature, un objet ou un lieu. Si le sujet nommé existe en ce monde, vous savez où le trouver.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 52
    }
  },
  {
    "id": "phi-divination-conscience-cosmique",
    "nom": "Conscience cosmique",
    "tradition": "divination",
    "voie": null,
    "type": "utilitaire",
    "rang": 10,
    "conditions": null,
    "cible": null,
    "zone": null,
    "duree": "24 h ou jusqu’à ce que vous lanciez à nouveau ce sort",
    "dureeNorm": {
      "type": "autre",
      "texte": "24 h ou jusqu’à ce que vous lanciez à nouveau ce sort"
    },
    "effet": "Votre esprit s’ouvre à tous les mystères de l’univers. Pendant la durée du sort, vous bénéficiez de tous les avantages suivants : • Vous ne pouvez pas être surpris. • Vos déplacements ne déclenchent pas d’attaques gratuites. • Vous imposez 5 désavantages à tout jet d’attaque effectué contre vous. • Vous recevez 5 avantages sur chaque test effectué pour résister à une attaque ou à un autre effet néfaste. • Une fois par round, lorsque vous faites un jet d’attaque ou un test, vous pouvez choisir de le faire avec 5 avantages. • Les créatures et les objets situés à portée longue ne peuvent pas vous être cachés. • Vous voyez dans les zones obscurcies par les ombres ou les ténèbres comme si elles étaient éclairées. • Vous voyez les créatures et les objets invisibles. • Vous discernez automatiquement toute illusion. • Vous percez n’importe quel déguisement à jour et vous discernez ce que sont vraiment les créatures qui ont changé de forme. Effet secondaire. Vous devez réussir un test d’Intellect avec 5 désavantages ou gagner 3d6 Folie.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 52
    }
  },
  {
    "id": "phi-eau-givre",
    "nom": "Givre",
    "tradition": "eau",
    "voie": null,
    "type": "utilitaire",
    "rang": 0,
    "conditions": null,
    "cible": null,
    "zone": "Cube de 2 m d’arête, reposant sur une surface plane et provenant d’un point à portée courte",
    "duree": "1 min",
    "dureeNorm": {
      "type": "minutes",
      "n": 1
    },
    "effet": "De la glace se forme sur toutes les surfaces de la zone et reste en place pendant toute la durée du sort. Toute créature entrant ou sortant de la zone doit réussir un test d’Agilité ou tomber à terre. De plus, chaque fois qu’une créature dans la zone subit des dégâts de froid, elle en subit 1d6 de plus.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 53
    }
  },
  {
    "id": "phi-eau-stalactite-de-glace",
    "nom": "Stalactite de glace",
    "tradition": "eau",
    "voie": null,
    "type": "attaque",
    "rang": 0,
    "conditions": null,
    "cible": "Une créature à portée courte",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Vous formez un glaçon acéré dans votre main et le lancez sur la cible. Faites un jet d’attaque de Volonté contre l’Agilité de la cible. Sur un succès, le stalactite touche et inflige 1d6 dégâts plus 1d3 dégâts de froid.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": "La cible subit 1d6 dégâts supplémentaires dus au froid.",
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 53
    }
  },
  {
    "id": "phi-eau-averse",
    "nom": "Averse",
    "tradition": "eau",
    "voie": null,
    "type": "utilitaire",
    "rang": 1,
    "conditions": null,
    "cible": null,
    "zone": "Un cylindre d’eau de 10 m de haut et de 20 m de rayon, centré sur un point situé à portée moyenne",
    "duree": "1 h",
    "dureeNorm": {
      "type": "heures",
      "n": 1
    },
    "effet": "De fortes pluies (ou de la neige, dans un environnement froid) tombent depuis le haut de la zone pendant toute la durée du sort. Les précipitations obscurcissent partiellement la zone d’effet. Elles éteignent les flammes ordinaires ainsi que les flammes magiques créées par des sorts de rang 1 ou moins. De plus, vous pouvez utiliser une action, ou une action déclenchée à votre tour, pour déplacer la zone jusqu’à 5 m dans n’importe quelle direction. Si vous déplacez le centre de la zone au-delà de votre portée moyenne, le sort prend fin.",
    "declenche": null,
    "sacrifice": "Vous pouvez utiliser une action et dépenser une utilisation de ce sort pour lancer le sort stalactite de glace.",
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 53
    }
  },
  {
    "id": "phi-eau-explosion-aqueuse",
    "nom": "Explosion aqueuse",
    "tradition": "eau",
    "voie": null,
    "type": "attaque",
    "rang": 1,
    "conditions": null,
    "cible": "Cube d’eau d’un mètre d’arête au maximum, partant d’un point situé à portée courte",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "La cible explose avec une force considérable. Tout objet non arrimé de Gabarit 1/2 ou moins situé à moins de 3 m de la cible est emporté sur 1d6 m en ligne droite par le déferlement d’eau. Chaque créature située à moins de 3 m de la cible subit 1d6 + 3 dégâts. Une créature peut effectuer un jet de Force, subissant la moitié des dégâts sur un succès. Sur un échec, elle tombe à terre en plus de subir la totalité des dégâts. L’eau qui jaillit de la zone éteint toutes les flammes ordinaires dans un rayon de 5 m autour de la cible.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 53
    }
  },
  {
    "id": "phi-eau-brume-tourbillonnante",
    "nom": "Brume tourbillonnante",
    "tradition": "eau",
    "voie": null,
    "type": "utilitaire",
    "rang": 2,
    "conditions": null,
    "cible": null,
    "zone": "Une sphère de 5 m de rayon centrée sur un point à votre portée",
    "duree": "1 min",
    "dureeNorm": {
      "type": "minutes",
      "n": 1
    },
    "effet": "Un nuage de brume se répand dans la zone, l’obscurcissant partiellement pour la durée du sort. Le vent créé par un sort de rang 2 ou plus disperse la brume. Tant que vous êtes dans la zone, votre corps est enveloppé par la brume et vous êtes invisible pour toute créature se trouvant à plus d’un mètre de vous. De plus, vous subissez la moitié des dégâts quelle que soit leur source, vos déplacements ne déclenchent jamais d’attaques gratuites et vous pouvez vous déplacer dans les espaces occupés par d’autres créatures.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 53
    }
  },
  {
    "id": "phi-eau-serpent-aqueux",
    "nom": "Serpent aqueux",
    "tradition": "eau",
    "voie": null,
    "type": "attaque",
    "rang": 2,
    "conditions": null,
    "cible": null,
    "zone": "Un cube d’un mètre d’arête, partant d’un point à portée moyenne",
    "duree": "1 min",
    "dureeNorm": {
      "type": "minutes",
      "n": 1
    },
    "effet": "Un serpent fait d’eau apparaît à l’intérieur de la zone et y reste pendant toute la durée du sort. Vous pouvez utiliser une action, ou une action déclenchée à votre tour, pour le déplacer d’au maximum 5 m et attaquer une créature à moins de 2 m de lui. Effectuer un jet d’attaque de Volonté avec 1 avantage contre l’Agilité de la créature. Sur un succès, la créature subit 2d6 + 3 dégâts et ne peut s’éloigner du serpent aqueux pendant 1 round. Si le total de votre jet d’attaque est égal ou supérieur à 20 et dépasse d’au moins 5 le seuil de difficultée, la créature subit 1d6 dégâts supplémentaires.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 53
    }
  },
  {
    "id": "phi-eau-eaux-nourricieres",
    "nom": "Eaux nourricières",
    "tradition": "eau",
    "voie": null,
    "type": "utilitaire",
    "rang": 3,
    "conditions": null,
    "cible": null,
    "zone": "Un hémisphère de 3 m de rayon centré sur un point situé à votre portée",
    "duree": null,
    "dureeNorm": null,
    "effet": "Une eau scintillante jaillit de l’endroit que vous touchez et tombe en pluie sur tout ce qui se trouve dans la zone. Chaque créature de la zone est abreuvée comme si elle avait bu son content d’eau, elle se débarrasse des afflictions malade et empoisonné et elle guérit d’un montant de dégâts égal à sa vitesse de guérison. De plus, pendant la minute qui suit, elle guérit de 1d6 dégâts supplémentaires à chaque fois qu’elle reçoit des soins.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 53
    }
  },
  {
    "id": "phi-eau-inondation",
    "nom": "Inondation",
    "tradition": "eau",
    "voie": null,
    "type": "attaque",
    "rang": 3,
    "conditions": null,
    "cible": null,
    "zone": "Un cône de 40 m de long partant d’un point situé à votre portée",
    "duree": "1 round",
    "dureeNorm": {
      "type": "rounds",
      "n": 1
    },
    "effet": "L’eau jaillit de votre main et déferle dans la zone. Elle éteint toutes les flammes ordinaires, ainsi que les flammes magiques créées par des sorts de rang 3 ou inférieur. Les objets non arrimés de Gabarit 1 ou moins sont emportés à 4d6 m de leur point d’origine, et les portes et portails non verrouillés de la zone sont ouverts de force. La force de l’eau inflige 2d6 dégâts à tout ce qui se trouve dans la zone d’effet. Une créature dans la zone peut faire un test de Force. Une créature de Gabarit 2 ou plus fait le jet avec un nombre d’avantages égal à son Gabarit - 1. Une créature tombe en plus à terre, emportée sur 4d6 m vers l’extrémité opposée de la zone en cas d’échec. Sur un succès, elle subit simplement la moitié des dégâts.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 53
    }
  },
  {
    "id": "phi-eau-forme-aqueuse",
    "nom": "Forme aqueuse",
    "tradition": "eau",
    "voie": null,
    "type": "utilitaire",
    "rang": 4,
    "conditions": null,
    "cible": null,
    "zone": null,
    "duree": "1 h",
    "dureeNorm": {
      "type": "heures",
      "n": 1
    },
    "effet": "Vous vous transformez, avec tout ce que vous transportez et avez équipé, en un être fait d’eau propre et pure. Vous conservez votre Gabarit et votre forme, mais vous êtes transparent. Vous pouvez utiliser les objets que vous transportez bien qu’ils soient faits d’eau. Jusqu’à la fin du sort, vous obtenez les avantages et désavantages suivants : • Les dégâts que vous subissez, quelle que soit leur source, sont réduits de moitié. • Vous possédez le trait nageur. • Vous respirez aussi bien dans l’eau qu’à l’air libre. • Vous êtes invisible lorsque vous êtes immergé dans un liquide. • Vous effectuez vos jets d’attaque et vos tests d’Agilité et de Force avec 1 avantage. • Vous pouvez traverser des espaces occupés par d’autres créatures, mais vous ne pouvez pas y terminer votre déplacement. Vous pouvez également franchir des trous juste assez larges pour permettre l’écoulement de l’eau. • Vos sorts de l’Eau infligent 1d6 dégâts supplémentaires.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 53
    }
  },
  {
    "id": "phi-eau-mur-de-glace",
    "nom": "Mur de glace",
    "tradition": "eau",
    "voie": null,
    "type": "utilitaire",
    "rang": 4,
    "conditions": null,
    "cible": null,
    "zone": "Ligne modelable de 10 m de long, 5 m de haut et 1 m de large, partant d’un point à portée longue",
    "duree": "1 h ; voir l’effet",
    "dureeNorm": {
      "type": "autre",
      "texte": "1 h ; voir l’effet"
    },
    "effet": "La glace remplit la zone et y reste pour la durée du sort ou jusqu’à ce qu’elle fonde. Toute créature se trouvant dans la zone lorsque la glace apparaît doit effectuer un test d’Agilité. Sur un succès, une créature s’éloigne à 1 m du mur d’un côté ou de l’autre, tandis que sur un échec, elle subit 3d6 dégâts et est immobilisée. A la fin de chaque round, une créature immobilisée par le sort subit 1d6 dégâts de froid. Chaque section de 2 m de long du mur a une Défense de 5 et une Santé de 15. Si une section du mur est détruite, toute créature immobilisée à l’intérieur se débarrasse de l’affliction. De plus, à la fin de chaque round jusqu’à la fin du sort, toute créature se trouvant à moins de 5 m du mur doit réussir un test de Force ou subir 1d6 dégâts dus au froid glacial qu’il génère.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 54
    }
  },
  {
    "id": "phi-eau-assechement",
    "nom": "Assèchement",
    "tradition": "eau",
    "voie": null,
    "type": "attaque",
    "rang": 5,
    "conditions": null,
    "cible": null,
    "zone": "Sphère de 5 m de rayon centrée sur un point à portée moyenne",
    "duree": null,
    "dureeNorm": null,
    "effet": "Ce sort permet d’évacuer toute l’humidité de la zone d’effet. Toutes les brumes, brouillards et vapeurs ordinaires, ainsi que les phénomènes créés par des sorts de rang 5 ou inférieur, disparaissent dans la zone d’effet. Chaque créature de chair et de sang présente dans la zone doit effectuer un test de Force. Sur un échec, une créature subit 4d6 + 6 dégâts et devient affaiblie jusqu’à ce qu’elle termine un repos. Sur un succès, elle subit simplement la moitié des dégâts.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 54
    }
  },
  {
    "id": "phi-eau-eaux-caustiques",
    "nom": "Eaux caustiques",
    "tradition": "eau",
    "voie": null,
    "type": "attaque",
    "rang": 5,
    "conditions": null,
    "cible": null,
    "zone": "Un cône de 10 m de long partant d’un point à votre portée",
    "duree": null,
    "dureeNorm": null,
    "effet": "Un liquide hautement corrosif s’échappe de votre main et éclabousse tout ce qui se trouve dans la zone. Les objets de la zone faits de bois, de cuir ou d’autres matériaux organiques subissent des dégâts égaux à leur Santé. L’acide inflige 5d6 dégâts à tout ce qui se trouve d’autre dans la zone d’effet. Chaque créature dans la zone doit effectuer un test d’Agilité. Elle ne subit que la moitié des dégâts sur un succès. De plus, chaque créature touchée par l’acide subit 1d6 dégâts à la fin de chaque round jusqu’à ce qu’elle utilise une action pour laver l’acide qui la couvre. Une créature peut aussi débarrasser quelqu’un ou quelque chose d’autre de son acide.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 54
    }
  },
  {
    "id": "phi-eau-controle-de-l-eau",
    "nom": "Contrôle de l’eau",
    "tradition": "eau",
    "voie": null,
    "type": "utilitaire",
    "rang": 6,
    "conditions": null,
    "cible": "L’eau à l’intérieur d’un cube de 100 m d’arête partant d’un point situé à votre portée",
    "zone": null,
    "duree": "Concentration, jusqu’à 1 h",
    "dureeNorm": {
      "type": "concentration",
      "max": "jusqu’à 1 h"
    },
    "effet": "Vous prenez le contrôle de toute l’eau de la zone pendant la durée du sort. Choisissez l’un des effets suivants. Ouvrir les eaux. Vous ouvrez un passage dans les eaux de la zone pour créer une ligne d’espace dégagé de 10 m de haut, 20 m de large et 100 m de long. Les créatures situées dans la zone affectée sont déplacées avec les eaux d’un côté ou de l’autre (au choix du MJ). Une créature peut se déplacer de la zone affectée vers l’eau et inversement. Lorsque le sort prend fin, l’eau s’écoule lentement dans la zone jusqu’à ce qu’elle atteigne à nouveau son niveau précédent. Monter des eaux. Vous élevez la surface de l’eau d’au maximum 20 m. L’eau ainsi soulevée peut provoquer des inondations, emporter un pont ou faire chavirer un navire flottant à la surface, à la discrétion du MJ. Abaisser les eaux Vous abaissez la surface de l’eau d’au maximum 20 m. Si la zone est entièrement entourée d’une grande étendue d’eau, cet effet crée un tourbillon qui dure jusqu’à la fin du sort. Tout véhicule flottant à la surface de l’étendue d’eau est entraîné dans le vortex et subit 1d6 dégâts à la fin de chaque round. Un pilote empêche son véhicule d’être entraîné dans le tourbillon s’il réussit un test d’Agilité avec 3 désavantages.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 54
    }
  },
  {
    "id": "phi-eau-mer-bouillonnante",
    "nom": "Mer bouillonnante",
    "tradition": "eau",
    "voie": null,
    "type": "attaque",
    "rang": 6,
    "conditions": null,
    "cible": "Cube d’eau de 100 m d’arête partant d’un point situé à portée courte",
    "zone": null,
    "duree": "1 min",
    "dureeNorm": {
      "type": "minutes",
      "n": 1
    },
    "effet": "Vous portez rapidement l’eau ciblée à ébullition. L’air au-dessus d’elle se remplit de vapeur qui obscurcit fortement la zone jusqu’à 10 m au-dessus de l’eau. L’eau bouillante et écumante inflige 10d6 dégâts à tout ce qui s’y trouve. Une créature se trouvant dans l’eau ciblée au moment où vous lancez le sort peut effectuer un test de Force et subit la moitié des dégâts sur un succès. De plus, à la fin de chaque round jusqu’à la fin du sort, l’eau bouillante inflige 2d6 dégâts à tout ce qui s’y trouve. Là encore, une créature dans l’eau peut effectuer un test de Force et subit la moitié des dégâts sur un succès.",
    "declenche": null,
    "sacrifice": "Vous pouvez utiliser une action et dépenser une utilisation de ce sort pour lancer le sort eaux corrosives.",
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 55
    }
  },
  {
    "id": "phi-eau-glace-elementaire",
    "nom": "Glace élémentaire",
    "tradition": "eau",
    "voie": null,
    "type": "utilitaire",
    "rang": 7,
    "conditions": null,
    "cible": "Point à la surface d’un volume d’eau à votre portée",
    "zone": null,
    "duree": "24 h ; voir l’effet",
    "dureeNorm": {
      "type": "autre",
      "texte": "24 h ; voir l’effet"
    },
    "effet": "Vous touchez l’eau et faites geler sa surface dans un rayon de 75 km jusqu’à une profondeur de 1,8 m. Toute créature ou objet se trouvant dans la zone est pris au piège. Une créature qui devrait être prise au piège peut faire un test d’Agilité. En cas de succès, elle n’est pas piégée et sort à la surface de la glace. Une créature piégée dans la glace est vulnérable. Tant qu’elle est ainsi vulnérable, elle est immobilisée et subit 2d6 dégâts de froid à la fin de chaque round. Une créature piégée peut tenter de se libérer de la glace en utilisant une action pour faire un test de Force avec 3 désavantages. Chaque succès inflige 1d6 dégâts au cube de glace de 2 m d’arête dans lequel elle est piégée. La glace reste en place pendant toute la durée du sort, bien qu’un feu créé par un sort de rang 7 ou plus puisse faire fondre la glace dans chacune de ses zones. Chaque cube de glace de 2 m d’arête a une Défense de 5 et une Santé de 30.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 55
    }
  },
  {
    "id": "phi-eau-devenir-la-mer",
    "nom": "Devenir la mer",
    "tradition": "eau",
    "voie": null,
    "type": "utilitaire",
    "rang": 8,
    "conditions": null,
    "cible": null,
    "zone": null,
    "duree": "Concentration, jusqu’à 1 h",
    "dureeNorm": {
      "type": "concentration",
      "max": "jusqu’à 1 h"
    },
    "effet": "Vous prenez la forme d’un mur d’eau de Gabarit 3 et restez sous cette forme pendant toute la durée du sort. Vous reprenez votre forme normale à la fin du sort, apparaissant n’importe où dans l’espace du mur. Lorsque vous êtes sous forme aqueuse, vous bénéficiez des avantages et inconvénients suivants. Aveugle. Vous vous fiez à d’autres sens que la vue pour percevoir votre environnement et vous pouvez localiser avec précision chaque créature et objet se trouvant à portée longue. Les créatures situées dans cette zone ne peuvent pas se cacher vis-à-vis de vous et vous ignorez les désavantages imposés par l’obscurcissement sur les jets effectués pour percevoir quelque chose. Vous n’êtes pas soumis à l’affliction aveuglé. Immunité aux dégâts issus de l’acide, de la maladie ou du poison ; aux afflictions aveuglé, étourdi, assourdi, malade, fatigué, effrayé, immobilisé, empoisonné, à terre, ralenti, stupéfait et à tout effet visant à vous faire changer de forme Forme aqueuse. Vous subissez la moitié des dégâts émanant des armes. Forme gelée. Lorsque vous subissez des dégâts dus au froid, vous bénéficiez d’un bonus de +1d6 à la Défense et votre Vitesse est réduite de moitié. Cet effet dure 1 round ou jusqu’à ce que vous subissiez des dégâts dus au feu. Vulnérabilité au feu. Vous faites vos tests pour résister aux sorts offensifs de Feu avec 1 désavantage et vous subissez le double de dégâts des sorts de Feu. Amorphe. Vous pouvez franchir librement des ouvertures suffisamment larges pour permettre le passage de l’eau et vous pouvez traverser des espaces occupés par d’autres créatures. Puissance de l’eau. Lorsque vous devriez subir des dégâts émanant d’un sort de l’Eau, vous ajoutez à la place le montant de ces dégâts à votre Santé sous forme de bonus. Ce bonus dure 1 min. Force de la marée. Lorsque vous utilisez une action pour vous concentrer sur ce sort, chaque créature à portée moyenne doit faire un test de Force. Une créature flottante ou immergée dans un liquide effectue le jet avec 2 désavantages. Sur un échec, la créature est repoussée à 1d6 m de vous si elle se trouve à moins de 10 m de vous ou bien attirée de 2d6 m vers vous si elle se trouve à plus de 10 m de vous. Si une créature heurte un obstacle avant d’avoir parcouru la totalité de la distance, elle subit 1 dégât pour chaque mètre qu’elle aurait dû parcourir. Vague déferlante. A votre tour, vous pouvez utiliser une action déclenchée pour écraser une créature ou un objet dans un rayon de 3 m autour de vous. Effectuez un jet d’attaque de Volonté avec 1 avantage contre l’Agilité de la cible. Si la cible est en contact avec un liquide, vous effectuez le jet avec 3 avantages au lieu de 1. Sur un succès, la cible subit 5d6 dégâts et doit réussir un test de Force ou tomber à terre.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 55
    }
  },
  {
    "id": "phi-eau-le-nom-de-l-eau",
    "nom": "Le nom de l’eau",
    "tradition": "eau",
    "voie": null,
    "type": "utilitaire",
    "rang": 9,
    "conditions": null,
    "cible": null,
    "zone": null,
    "duree": "1 h",
    "dureeNorm": {
      "type": "heures",
      "n": 1
    },
    "effet": "Vous prononcez le nom secret de l’eau et maîtrisez son pouvoir. Pendant la durée du sort, vous pouvez lancer des sorts de l’Eau de rang 3 ou inférieur que vous avez appris sans avoir à dépenser d’utilisation. De plus, vous pouvez lancer n’importe quel sort de l’Eau de rang 0, que vous l’ayez appris ou non.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 55
    }
  },
  {
    "id": "phi-eau-tsunami",
    "nom": "Tsunami",
    "tradition": "eau",
    "voie": null,
    "type": "attaque",
    "rang": 10,
    "conditions": "Vous devez être en mesure de voir une étendue d’eau suffisamment grande pour couvrir la zone du sort.",
    "cible": null,
    "zone": "Une ligne d’eau de 7,5 km de long et de 800 m de large, partant d’un point dans votre champ de vision",
    "duree": "Voir l’effet",
    "dureeNorm": {
      "type": "autre",
      "texte": "Voir l’effet"
    },
    "effet": "L’eau de la zone s’élève jusqu’à devenir une vague de 600 m de haut qui se déplace dans la direction de votre choix jusqu’à ce qu’elle touche terre. Tant qu’elle traverse des eaux d’une profondeur d’au moins 6 km, elle se déplace à une vitesse de 750 km/h. Dans les eaux moins profondes, elle se déplace à 150 km/h. Tout ce qui se trouve sur le chemin de la vague est emporté et se déplace avec elle, à moins de disposer d’une méthode raisonnable pour s’échapper, par exemple en s’envolant ou en utilisant la magie de Téléportation. Lorsque la vague touche terre, elle s’écrase en infligeant 20d6 dégâts à tout ce qui se trouve sur sa longueur dans un rayon de 100 m autour du rivage, ainsi qu’à tout ce qu’elle a emporté en chemin. Tout ce qui se trouve entre 100 et 500 m du rivage subit 10d6 dégâts et tout ce qui se trouve entre 500 et 1 000 m du rivage subit 5d6 dégâts. Une créature se trouvant dans l’une des zones affectées peut effectuer un test de Force avec 3 désavantages, subissant la moitié des dégâts sur un succès. Les navires et autres embarcations subissent des dégâts doublés émanant de ce sort. Les effets exacts de la vague dépendent du MJ, mais on peut s’attendre à des inondations généralisées, à la destruction de structures et à des changements significatifs du littoral. Effet secondaire. Vous devez effectuer un test de Force avec 5 désavantages. Vous subissez 10d6 dégâts en cas d’échec, la moitié sur un succès.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 55
    }
  },
  {
    "id": "phi-enchantement-distraction",
    "nom": "Distraction",
    "tradition": "enchantement",
    "voie": null,
    "type": "attaque",
    "rang": 0,
    "conditions": null,
    "cible": "Une créature à portée courte qui peut vous voir",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Effectuez un jet d’attaque d’Intellect contre la Volonté de la cible. Si la cible a une valeur de Santé de 20 ou plus, vous effectuez le jet d’attaque avec 2 désavantages. Sur un succès, la cible est surprise pendant 1 round ou jusqu’à ce qu’elle subisse des dégâts.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": "La cible accorde également 1 avantage aux jets d’attaque effectués contre elle pendant 1 round.",
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 56
    }
  },
  {
    "id": "phi-enchantement-propos-convainquants",
    "nom": "Propos convainquants",
    "tradition": "enchantement",
    "voie": null,
    "type": "attaque",
    "rang": 0,
    "conditions": null,
    "cible": "Une créature à portée courte qui vous voit et vous entend",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Effectuez un jet d’attaque d’Intellect contre la Volonté de la cible. Sur un succès, la cible est charmée pendant 1 round.",
    "declenche": "À votre tour, vous pouvez utiliser une action déclenchée pour lancer ce sort.",
    "sacrifice": null,
    "permanence": null,
    "jet20": "La cible est charmée pendant 1 min.",
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 56
    }
  },
  {
    "id": "phi-enchantement-attraction",
    "nom": "Attraction",
    "tradition": "enchantement",
    "voie": null,
    "type": "attaque",
    "rang": 1,
    "conditions": null,
    "cible": "Une créature à portée courte qui peut vous voir",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Effectuez un test d’Intellect contre la Volonté de la cible. Si vous, ou un membre de votre groupe, avez attaqué la cible depuis la dernière fois que vous vous êtes reposé, vous effectuez le jet d’attaque avec 1 désavantage. Sur un succès, la cible vous trouve attirant pendant 1 min ou jusqu’à ce qu’elle subisse des dégâts d’une attaque de votre part. Jusqu’à la fin de l’effet, vous effectuez vos jets d’attaque contre la cible avec 2 avantages et elle est affaiblie tant qu’elle se trouve à plus de 5 m de vous.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": "La cible est affaiblie tant qu’elle vous voit.",
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 56
    }
  },
  {
    "id": "phi-enchantement-degout",
    "nom": "Dégoût",
    "tradition": "enchantement",
    "voie": null,
    "type": "attaque",
    "rang": 1,
    "conditions": null,
    "cible": null,
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Cible primaire. Une créature à portée moyenne Cible secondaire. Une créature ou un objet à portée courte de la cible primaire Un sentiment de dégoût et d’antipathie s’empare de la cible primaire. Effectuez un jet d’attaque d’Intellect avec 1 avantage contre son Intellect. En cas de succès, elle éprouve un sentiment de dégoût intense envers la cible secondaire pendant 1 min. Tant que la cible primaire reste à portée courte de la cible secondaire, elle est affaiblie. Elle peut se débarrasser de cette affliction en réussissant un jet d’attaque contre la cible secondaire. Elle effectue son jet d’attaque avec 3 avantages et son attaque inflige 2d6 dégâts supplémentaires.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": "L’affaiblissement impose 1 désavantage supplémentaire aux jets d’attaque et aux tests de la cible primaire.",
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 56
    }
  },
  {
    "id": "phi-enchantement-eveiller-la-passion",
    "nom": "Éveiller la passion",
    "tradition": "enchantement",
    "voie": null,
    "type": "utilitaire",
    "rang": 2,
    "conditions": null,
    "cible": "Jusqu’à trois créatures à portée courte",
    "zone": null,
    "duree": "Concentration, jusqu’à 1 min ; voir l’effet",
    "dureeNorm": {
      "type": "concentration",
      "max": "jusqu’à 1 min ; voir l’effet"
    },
    "effet": "Chaque cible devient passionnée pour la durée du sort. Jusqu’à la fin de l’effet, la cible effectue ses jets d’attaque et ses tests avec 2 avantages. Lorsqu’une cible obtient un échec sur un jet d’attaque ou un test, elle peut transformer cet échec en succès, mais le sort prend alors fin immédiatement pour toutes les cibles affectées par le sort.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 56
    }
  },
  {
    "id": "phi-enchantement-revulsion",
    "nom": "Révulsion",
    "tradition": "enchantement",
    "voie": null,
    "type": "attaque",
    "rang": 2,
    "conditions": null,
    "cible": "Une créature ou un objet à portée moyenne au maximum",
    "zone": null,
    "duree": "1 min",
    "dureeNorm": {
      "type": "minutes",
      "n": 1
    },
    "effet": "Pour la durée du sort, la cible devient répugnante aux yeux de toute créature. Chaque fois qu’une créature se trouve à moins de 5 m de la cible et qu’elle peut la voir, cette créature doit réussir un test d’Intellect sinon elle est affaiblie tant qu’elle reste à moins de 5 m de la cible. Vous pouvez utiliser une action déclenchée à tout moment pour immuniser le nombre de créatures de votre choix à portée moyenne contre les effets de ce sort.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 56
    }
  },
  {
    "id": "phi-enchantement-haine-irraisonnee",
    "nom": "Haine irraisonnée",
    "tradition": "enchantement",
    "voie": null,
    "type": "attaque",
    "rang": 3,
    "conditions": null,
    "cible": "Une créature située dans votre champ de vision et à portée moyenne",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Effectuez un jet d’attaque d’Intellect contre la Volonté de la cible. Sur un succès, la cible déborde de haine envers une créature ou un objet que vous choisissez situé à portée moyenne. La cible ressent cette haine pendant 1 min. Jusqu’à la fin du sort, elle effectue ses jets d’attaque contre l’objet de sa haine avec 3 avantages et ses jets d’attaque contre tout autre objet avec 3 désavantages. Vous pouvez utiliser une action déclenchée à votre tour pour changer l’objet de la haine de la créature et la rediriger vers une autre créature ou un autre objet situé dans votre champ de vision et à portée moyenne.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": "La cible gagne 1d6 Folie. Elle n’est pas effrayée lorsqu’elle cumule de la Folie ainsi.",
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 56
    }
  },
  {
    "id": "phi-enchantement-peine",
    "nom": "Peine",
    "tradition": "enchantement",
    "voie": null,
    "type": "attaque",
    "rang": 3,
    "conditions": null,
    "cible": "Jusqu’à cinq créatures situées à portée moyenne et dans votre champ de vision",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Chaque cible doit réussir un jet de Volonté avec 1 désavantage ou être submergée par le chagrin pendant 1 min. Lorsqu’elle est affligée de cette manière, la cible effectue ses jets d’attaque et ses tests avec 1 désavantage. De plus, chaque fois qu’elle obtient un échec sur un jet d’attaque ou un test, le nombre de désavantages sur ses jets augmente de 1 jusqu’à la fin du sort.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 56
    }
  },
  {
    "id": "phi-enchantement-attirance",
    "nom": "Attirance",
    "tradition": "enchantement",
    "voie": null,
    "type": "attaque",
    "rang": 4,
    "conditions": null,
    "cible": "Jusqu’à cinq créatures situées à portée moyenne et dans votre champ de vision",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Lorsque vous lancez ce sort, choisissez d’abord une zone à l’intérieur d’un cube d’au maximum 5 m d’arête, reposant sur le sol et partant d’un point situé dans votre champ de vision à portée moyenne. Chaque cible doit réussir un test d’Intellect ou devenir obsédée par la zone choisie pendant 1 min. Tant qu’une cible est obsédée et qu’elle ne se trouve pas dans la zone, elle effectue ses jets d’attaque et ses tests avec 3 désavantages et considère le sol comme un terrain difficile chaque fois qu’elle se déplace sans se diriger directement vers la zone d’effet. Si une cible entre dans la zone ou s’y trouve lorsque vous lancez le sort, elle peut immédiatement faire un test de Volonté avec 1 désavantage. Sur un succès, le sort prend fin pour elle.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 56
    }
  },
  {
    "id": "phi-enchantement-interdire",
    "nom": "Interdire",
    "tradition": "enchantement",
    "voie": null,
    "type": "attaque",
    "rang": 4,
    "conditions": null,
    "cible": "Une créature située dans votre champ de vision et à portée moyenne",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Effectuez un jet d’attaque d’Intellect contre la Volonté de la cible. Vous effectuez le jet d’attaque avec 1 avantage si la cible a une valeur de Santé de 25 ou moins, ou avec 1 désavantage si la cible a une valeur de Santé de 50 ou plus. Elle est charmée en cas de succès. Lorsqu’elle est ainsi charmée, vous pouvez choisir une action telle qu’attaquer, se défendre, aider ou se préparer... (voir L’Ombre, p. 48, pour une liste complète) et lui interdire de l’utiliser. Lorsque la cible voudrait utiliser l’action interdite, elle doit effectuer un test d’Intellect avec 3 désavantages. Sur un succès, elle peut utiliser l’action, mais fait tous les jets d’attaque et tests liés avec 3 désavantages. En cas d’échec, la cible est étourdie jusqu’à la fin du round. À la fin de chaque round, elle peut effectuer un test de Volonté avec 1 désavantage. Sur un succès, le sort prend fin.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": "La cible est stupéfaite au lieu d’être étourdie lorsqu’elle obtient un échec au jet effectué pour réaliser l’action interdite.",
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 56
    }
  },
  {
    "id": "phi-enchantement-susciter-l-horreur",
    "nom": "Susciter l’horreur",
    "tradition": "enchantement",
    "voie": null,
    "type": "attaque",
    "rang": 5,
    "conditions": null,
    "cible": "Jusqu’à dix créatures dans votre champ de vision et à portée moyenne",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Chaque cible gagne 1 Folie. Une cible doit alors réussir un test d’Intellect ou effectuer tous ses jets d’attaque avec 1 désavantage pendant 1 h. De plus, tant qu’elle est ainsi affectée, elle effectue ses tests pour résister aux effets des traits effrayant et terrifiant avec 3 désavantages.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 56
    }
  },
  {
    "id": "phi-enchantement-zele",
    "nom": "Zèle",
    "tradition": "enchantement",
    "voie": null,
    "type": "utilitaire",
    "rang": 5,
    "conditions": null,
    "cible": "Jusqu’à trois créatures consentantes à portée courte et dans votre champ de vision",
    "zone": null,
    "duree": "1 min",
    "dureeNorm": {
      "type": "minutes",
      "n": 1
    },
    "effet": "Si la cible n’est pas blessée, elle éprouve des sentiments intenses de confiance et de concentration pendant toute la durée du sort. Elle fait ses jets d’attaque et ses tests avec 3 avantages, elle ne peut pas cumuler de Folie et ses attaques infligent 2d6 dégâts supplémentaires. Si une cible est blessée, l’effet prend fin pour elle et elle doit réussir un test de Volonté ou gagner 1 Folie et être étourdie pendant 1 round.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 57
    }
  },
  {
    "id": "phi-enchantement-devotion",
    "nom": "Dévotion",
    "tradition": "enchantement",
    "voie": null,
    "type": "attaque",
    "rang": 6,
    "conditions": null,
    "cible": "Jusqu’à dix créatures à portée courte qui peuvent vous voir et vous entendre.",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Chaque cible doit effectuer un test de Volonté. Vous imposez 1 désavantage aux cibles dont la valeur de Santé est inférieure ou égale à 30. Les cibles dont la valeur de Santé est supérieure ou égale à 60 effectuent le jet avec 1 avantage plus 1 autre pour chaque tranche de 20 points de Santé au-dessus de 60. En cas d’échec, la cible est contrainte pendant 1 h. Lorsqu’une créature contrainte par ce sort subit des dégâts, elle peut effectuer un test de Volonté avec 2 désavantages. Sur un succès, elle se débarrasse de l’affliction contraint.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 57
    }
  },
  {
    "id": "phi-enchantement-reveiller-le-heros",
    "nom": "Réveiller le héros",
    "tradition": "enchantement",
    "voie": null,
    "type": "utilitaire",
    "rang": 6,
    "conditions": null,
    "cible": "Une créature autre que vous à portée longue",
    "zone": null,
    "duree": "1 h ; voir l’effet",
    "dureeNorm": {
      "type": "autre",
      "texte": "1 h ; voir l’effet"
    },
    "effet": "La cible éprouve des sentiments d’héroïsme, de courage et de puissance qui persistent pendant toute la durée du sort ou jusqu’à ce qu’elle soit neutralisée. Lorsqu’elle est sous l’effet de ce sort, elle subit seulement la moitié des dégâts et ne peut être charmée, contrainte ou effrayée. Elle effectue ses jets d’attaque et ses tests avec 3 avantages et ses attaques infligent 1d6 dégâts supplémentaires. Effet secondaire. Vous devez réussir un test de Force avec 3 désavantages ou être fatigué pendant 1d6 h.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 57
    }
  },
  {
    "id": "phi-enchantement-ennui",
    "nom": "Ennui",
    "tradition": "enchantement",
    "voie": null,
    "type": "attaque",
    "rang": 7,
    "conditions": null,
    "cible": "Jusqu’à quatre créatures dans votre champ de vision et à portée longue.",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "La cible éprouve de la léthargie et de l’apathie. Effectuez un jet d’attaque d’Intellect contre celui de la cible. Si la cible a une valeur de Santé inférieure ou égale à 50, vous effectuez le jet d’attaque avec 3 avantages. Sur un succès, la cible est étourdie et ralentie jusqu’à ce qu’elle se repose. Lorsqu’elle effectue un tour, elle peut effectuer un test de Volonté avec 3 désavantages. Sur un succès, elle se débarrasse de l’affliction étourdi jusqu’à la fin du round.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": "Chaque fois que la cible obtient un échec sur un test de Volonté, elle gagne 1d6 Folie. Si la cible devient folle à la suite d’un tel gain, elle subit des dégâts égaux à sa Santé.",
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 57
    }
  },
  {
    "id": "phi-enchantement-autodestruction",
    "nom": "Autodestruction",
    "tradition": "enchantement",
    "voie": null,
    "type": "attaque",
    "rang": 8,
    "conditions": null,
    "cible": "Une créature vivante dans votre champ de vision à portée longue",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Effectuez un jet d’attaque d’Intellect contre la Volonté de la cible. Si la cible a une valeur de Santé inférieure ou égale à 50, vous effectuez le jet d’attaque avec 3 avantages. Si la cible a une valeur de Santé égale ou supérieure à 100, vous effectuez le jet avec 3 désavantages. Elle est charmée en cas de succès. Lorsqu’elle est ainsi charmée, elle est prise d’une envie irrésistible de s’autodétruire. Elle accorde 3 avantages aux jets d’attaque effectués contre elle et le montant de tous les dégâts qu’elle subit est doublé. Si la cible est armée au moment où elle effectue son tour, elle doit réussir un jet de Volonté avec 2 désavantages ou utiliser l’arme qu’elle brandit pour se tuer, à moins d’en être empêchée d’une manière ou d’une autre. Sinon, la cible peut agir normalement jusqu’à la fin de l’effet. À la fin de chaque round, elle peut effectuer un test de Volonté avec 3 désavantages. En cas de succès, elle se débarrasse de l’affliction charmé.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": "La cible acquiert un montant de Folie égal à sa valeur de Volonté.",
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 57
    }
  },
  {
    "id": "phi-enchantement-charmer-les-foules",
    "nom": "Charmer les foules",
    "tradition": "enchantement",
    "voie": null,
    "type": "attaque",
    "rang": 9,
    "conditions": null,
    "cible": "Chaque créature dotée de 20 Santé dans votre champ de vision",
    "zone": null,
    "duree": "1 mois, 1 semaine et 1 jour",
    "dureeNorm": {
      "type": "autre",
      "texte": "1 mois, 1 semaine et 1 jour"
    },
    "effet": "Chaque cible est charmée pour la durée du sort. Effet secondaire. Vous devez réussir un test de Force avec 4 désavantages ou subir un malus de –10 à la Santé pendant 1 mois, 1 semaine et 1 jour.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 57
    }
  },
  {
    "id": "phi-enchantement-grand-amour",
    "nom": "Grand amour",
    "tradition": "enchantement",
    "voie": null,
    "type": "attaque",
    "rang": 10,
    "conditions": null,
    "cible": "Une créature qui peut vous voir et vous entendre",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Vous faites appel à la forme la plus puissante de la magie d’Enchantement pour lier la cible à vous. Effectuez un jet d’attaque d’Intellect contre la Volonté de la cible. Si vous avez de la Corruption et que la cible n’en a pas, le jet se solde automatiquement par un échec. Si la cible n’est pas normalement attirée sexuellement par un membre de votre sexe ou de votre ascendance, vous faites le jet avec 3 désavantages. La cible est charmée en cas de succès. Lorsqu’elle est ainsi charmée, elle vous considère comme son véritable amour. Elle prend tous les risques pour vous aider, même si elle doit y laisser sa vie. Si vous mourez, elle le sait et gagne immédiatement un montant de Folie égal à sa valeur de Volonté. De plus, à chaque fois que la cible passe 24h sans vous voir, elle doit faire un test de Volonté avec 1 désavantage, plus 1 désavantage pour chaque tranche de 24 h qu’elle a passées sans vous voir jusqu’à présent. En cas de succès, rien ne se passe. En cas d’échec, la cible est affaiblie. Si elle est déjà affaiblie, elle subit un malus de –5 à la Santé qui s’aggrave de 5 pour chaque échec à un test de Volonté. Si le malus réduit la Santé de la cible à 0 ou moins, elle meurt. Si la cible vous voit, elle se débarrasse de l’affliction affaibli et annule les malus de Santé qu’elle a subies en ne vous voyant pas. Vous ne pouvez pas mettre fin à ce sort et ses effets sont permanents. Effet secondaire. Effectuez un test de Volonté avec 5 désavantages. En cas d’échec, vous êtes charmé par la cible comme si elle vous avait lancé ce sort. Vous subissez les effets du sort à la place de la cible.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 57
    }
  },
  {
    "id": "phi-feerie-piqure",
    "nom": "Piqûre",
    "tradition": "feerie",
    "voie": null,
    "type": "attaque",
    "rang": 0,
    "conditions": null,
    "cible": "Une créature à portée courte dans votre champ de vision",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Effectuez un jet d’attaque d’Intellect contre la Force de la cible. Sur un succès, la cible subit 1 dégât et devient affaiblie pendant 1 round.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": "La cible est affaiblie pendant 1d3 rounds.",
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 58
    }
  },
  {
    "id": "phi-feerie-mettre-a-terre",
    "nom": "Mettre à terre",
    "tradition": "feerie",
    "voie": null,
    "type": "attaque",
    "rang": 0,
    "conditions": null,
    "cible": "Une créature située dans votre champ de vision et à portée moyenne",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Effectuez un jet d’attaque d’Intellect contre l’Agilité de la cible. Sur un succès, la cible tombe à terre et ne peut se relever pendant 1 round.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": "La cible ne peut pas se lever pendant 1d3 rounds.",
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 58
    }
  },
  {
    "id": "phi-feerie-guide-follet",
    "nom": "Guide follet",
    "tradition": "feerie",
    "voie": null,
    "type": "utilitaire",
    "rang": 1,
    "conditions": null,
    "cible": null,
    "zone": "Cube de 1 m d’arête, partant d’un point situé à portée courte",
    "duree": "Voir l’effet",
    "dureeNorm": {
      "type": "autre",
      "texte": "Voir l’effet"
    },
    "effet": "Un follet contraint (voir p. 138) apparaît dans la zone et y reste pendant 1 min. Si vous réussissez un jet d’attaque d’Intellect contre la Volonté du follet, vous le convainquez de rester, ce qui fait passer la durée à 1 h. Si vous lui offrez un cadeau, vous effectuez le jet d’attaque avec 1 ou plusieurs avantages en fonction de la qualité du cadeau.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 58
    }
  },
  {
    "id": "phi-feerie-maladresse",
    "nom": "Maladresse",
    "tradition": "feerie",
    "voie": null,
    "type": "attaque",
    "rang": 1,
    "conditions": null,
    "cible": "Jusqu’à trois créatures à portée courte et dans votre champ de vision",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "La cible doit réussir un test d’Agilité avec 2 désavantages ou laisser tomber ce qu’elle tient. L’objet glisse à 1 m d’elle. Si le total du jet de la cible est inférieur ou égal à 0, la cible tombe également à terre.",
    "declenche": "Lorsqu’une créature dégaine une arme ou sort un objet d’une poche ou d’un récipient, vous pouvez utiliser une action déclenchée pour lancer ce sort. Au lieu de l’effet normal, faites un jet d’attaque d’Intellect contre l’Agilité de la cible. En cas de succès, elle laisse échapper l’objet qui a déclenché l’utilisation du sort. Si le total de votre jet d’attaque est égal ou supérieur à 20 et dépasse d’au moins 5 le seuil de difficulté, la cible tombe également à terre.",
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 58
    }
  },
  {
    "id": "phi-feerie-du-fer-au-bois",
    "nom": "Du fer au bois",
    "tradition": "feerie",
    "voie": null,
    "type": "utilitaire",
    "rang": 2,
    "conditions": null,
    "cible": null,
    "zone": "Cube de 3 m d’arête, partant d’un point à portée moyenne",
    "duree": "24 h",
    "dureeNorm": {
      "type": "heures",
      "n": 24
    },
    "effet": "Chaque objet en fer de Gabarit 1 ou moins (environs le Gabarit d’une porte ou moins) qui se trouve dans la zone et n’est pas sous l’effet de la magie se transforme en bois. Une arme affectée par ce sort inflige la moitié des dégâts.",
    "declenche": null,
    "sacrifice": "Vous pouvez utiliser une action et dépenser une utilisation de ce sort pour vous téléporter dans un espace dégagé situé dans votre champ de vision et à portée courte.",
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 58
    }
  },
  {
    "id": "phi-feerie-repousser-le-fer",
    "nom": "Repousser le fer",
    "tradition": "feerie",
    "voie": null,
    "type": "attaque",
    "rang": 2,
    "conditions": null,
    "cible": "Jusqu’à cinq créatures à portée moyenne qui portent une armure en fer ou en alliage de fer, qui sont fabriquées à partir de ces métaux ou qui manient ou portent une arme fabriquée à partir de ces métaux.",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Chaque créature doit effectuer un test de Force. Si la cible porte une armure en fer ou en alliage de fer, elle effectue le jet avec 1 désavantage. Sur un échec, une cible portant une armure métallique est projetée de 2d6 m en ligne droite loin de vous et tombe à terre. Une arme portée ou rangée dans un fourreau se détache de la cible et vole à 2d6 m d’elle sur un échec, tombant à terre lorsqu’elle a parcouru la distance totale ou heurté une surface solide avant. Si les deux effets s’appliquent à la même cible, ils se produisent en même temps.",
    "declenche": null,
    "sacrifice": "Vous pouvez utiliser une action et dépenser une utilisation de ce sort pour lancer le sort maladresse (précédemment).",
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 58
    }
  },
  {
    "id": "phi-feerie-conciliabule-de-brownies",
    "nom": "Conciliabule de brownies",
    "tradition": "feerie",
    "voie": null,
    "type": "utilitaire",
    "rang": 3,
    "conditions": null,
    "cible": null,
    "zone": "Cube de 2 m d’arête partant d’un point à portée courte",
    "duree": "1d3 + 1 h (le MJ lance le dé et garde la durée secrète)",
    "dureeNorm": {
      "type": "autre",
      "texte": "1d3 + 1 h (le MJ lance le dé et garde la durée secrète)"
    },
    "effet": "Vous devez faire une offrande de lait dans un petit bol puis vous concentrer pendant 1 min. Lorsque vous avez terminé, 1d3 + 1 brownies (voir p. 135) apparaissent dans la zone, venant d’un Royaume Caché Ils sont amicaux envers vous et vous pouvez les convaincre de vous aider à accomplir une tâche, d’affronter le danger avec vous ou de vous accompagner dans vos voyages. Ils restent avec vous pendant toute la durée du sort ou jusqu’à ce qu’ils soient neutralisés, après quoi ils disparaissent.",
    "declenche": null,
    "sacrifice": "Vous pouvez utiliser une action, ou une action déclenchée à votre tour, et dépenser une utilisation de ce sort pour vous téléporter dans un espace dégagé à portée moyenne.",
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 58
    }
  },
  {
    "id": "phi-feerie-habits-d-etoiles",
    "nom": "Habits d’étoiles",
    "tradition": "feerie",
    "voie": null,
    "type": "utilitaire",
    "rang": 3,
    "conditions": null,
    "cible": "Les vêtements ou l’armure que vous portez",
    "zone": null,
    "duree": "4 h ; voir l’effet",
    "dureeNorm": {
      "type": "autre",
      "texte": "4 h ; voir l’effet"
    },
    "effet": "Vous modifiez l’apparence de vos vêtements et de votre armure afin de paraître vêtu d’une parure exquise. Une couronne de points lumineux ceint votre front. Le sort persiste pendant toute sa durée ou jusqu’à ce que vous enleviez vos vêtements. Jusqu’à ce qu’il prenne fin, vous bénéficiez des avantages suivants : Présence envoûtante. Vous pouvez utiliser une action pour forcer chaque créature à portée courte qui peut vous voir à faire un test de Volonté. Sur un succès, une créature est immunisée contre votre utilisation de Présence envoûtante jusqu’à ce qu’elle termine un repos. En cas d’échec, elle est charmée pendant 1 h ou jusqu’à ce qu’elle ne soit plus à portée courte. Épaississement des ombres. Vous êtes invisible lorsque vous vous trouvez dans des zones obscurcies par les ombres ou les ténèbres. Porte dérobée. Vous pouvez utiliser une action, ou une action déclenchée à votre tour, pour vous téléporter dans un espace dégagé situé dans votre champ de vision et à portée longue. Une fois que vous avez utilisé cet effet, le sort prend fin.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 58
    }
  },
  {
    "id": "phi-feerie-la-vengeance-des-minuscules-hommes-libres",
    "nom": "La vengeance des minuscules hommes libres",
    "tradition": "feerie",
    "voie": null,
    "type": "attaque",
    "rang": 4,
    "conditions": null,
    "cible": "Jusqu’à cinq créatures à portée courte.",
    "zone": null,
    "duree": "1 min",
    "dureeNorm": {
      "type": "minutes",
      "n": 1
    },
    "effet": "Un essaim de fées minuscules et invisibles assaille les cibles. Lorsque vous lancez le sort et à chacun de vos tours pendant sa durée, chaque cible doit faire un test d’Agilité avec 1 désavantage. En cas d’échec, la cible subit 2d6 + 2 dégâts tandis que les fées invisibles la tiraillent, la déchirent et la frappent. Elle est également déplacée de 1d3 m dans la direction de votre choix et se trouve affaiblie pendant 1 round.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 59
    }
  },
  {
    "id": "phi-feerie-maudits-soient-vos-yeux",
    "nom": "Maudits soient vos yeux",
    "tradition": "feerie",
    "voie": null,
    "type": "utilitaire",
    "rang": 4,
    "conditions": null,
    "cible": null,
    "zone": null,
    "duree": "1 min",
    "dureeNorm": {
      "type": "minutes",
      "n": 1
    },
    "effet": "Vous tissez autour de vous une magie qui empêche autrui de poser le regard sur vous. Pendant la durée du sort, chaque fois que vous voyez une créature, elle doit effectuer un test de Volonté. En cas d’échec, vous devenez invisible à ses yeux jusqu’à ce que vous utilisiez une action pour attaquer. Tant que vous êtes invisible pour la créature, vous lui êtes caché, même si vous parlez ou faites quelque chose d’autre susceptible d’attirer l’attention sur votre position. Sur un succès, la créature est immunisée contre cette utilisation de ce sort.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 59
    }
  },
  {
    "id": "phi-feerie-appeler-une-licorne",
    "nom": "Appeler une licorne",
    "tradition": "feerie",
    "voie": null,
    "type": "utilitaire",
    "rang": 5,
    "conditions": null,
    "cible": null,
    "zone": "Cube de 2 m d’arête, reposant sur une surface solide et partant d’un point à portée courte",
    "duree": "8 h ; voir l’effet",
    "dureeNorm": {
      "type": "autre",
      "texte": "8 h ; voir l’effet"
    },
    "effet": "Une licorne (voir p. 141) surgit au galop et apparaît à l’intérieur de la zone d’effet. Si vous avez une valeur de Corruption de 0, la licorne est amicale envers vous et vous accompagnera, affrontera le danger avec vous et vous aidera de son mieux, à une exception près : elle acceptera seulement une vierge comme cavalière. La licorne reste pour la durée du sort ou jusqu’à ce qu’elle soit neutralisée, après quoi elle disparaît. Si vous avez une valeur de Corruption supérieure à 0, vous devez faire un jet d’attaque d’Intellect contre la Volonté de la licorne. En cas de succès, la licorne est contrainte pendant 1 h, après quoi le sort prend fin et l’animal disparaît. En cas d’échec, la licorne devient hostile à votre égard et utilise le prochain tour disponible pour vous attaquer, vous et les autres membres de votre groupe.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 59
    }
  },
  {
    "id": "phi-feerie-etranges-illusions",
    "nom": "Étranges illusions",
    "tradition": "feerie",
    "voie": null,
    "type": "utilitaire",
    "rang": 5,
    "conditions": null,
    "cible": "Jusqu’à dix créatures dans votre champ de vision et à portée moyenne",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "La cible doit faire un test d’Intellect avec 3 désavantages, mais une créature ayant une valeur d’Intellect de 7 ou moins le fait avec 3 avantages à la place. Sur un succès, la cible est affaiblie pendant 1 min. Elle peut effectuer un test de Volonté à la fin de chaque round et se débarrasse de l’affliction en cas de succès. En cas d’échec, elle croit que vous l’avez transformée en un petit animal de votre choix pendant 1d3 heures. Jusqu’à la fin du sort, son Intellect passe à 5 et elle se comporte comme si elle était cet animal, bien que ses autres statistiques restent inchangées. Elle peut utiliser des actions uniquement pour faire des choses que l’animal pourrait normalement faire. L’effet prend fin pour une cible si elle est neutralisée.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 59
    }
  },
  {
    "id": "phi-feerie-miroir-d-eau",
    "nom": "Miroir d’eau",
    "tradition": "feerie",
    "voie": null,
    "type": "utilitaire",
    "rang": 6,
    "conditions": null,
    "cible": "Une étendue d’eau calme à votre portée",
    "zone": null,
    "duree": "Concentration, jusqu’à 4 h",
    "dureeNorm": {
      "type": "concentration",
      "max": "jusqu’à 4 h"
    },
    "effet": "Visualisez un lieu que vous avez déjà visité ou que vous avez trouvé sur une carte. La surface de l’eau se met à le refléter. Si le lieu est à l’extérieur, vous le voyez comme si vous le regardiez d’une hauteur de 10 m. Si l’endroit est à l’intérieur, vous le voyez comme si vous regardiez de la même hauteur ou du plafond, selon ce qui est le plus bas. La taille de la zone reflétée dépend de celle de votre étendue d’eau et vous entendez des sons émaner de l’eau comme si vous étiez à l’endroit que vous observez. L’effet persiste pour la durée du sort. Tant que l’eau reflète l’endroit visualisé, les créatures situées de votre côté de l’image peuvent entrer dans l’onde pour apparaître à la destination indiquée, en tombant de 10 m si elle se trouve en extérieur ou du plafond si elle est en intérieur. Si vous entrez dans le bassin, vous voyagez jusqu’à la destination, mais le sort prend fin immédiatement. Effet secondaire Vous êtes fatigué jusqu’à ce que vous terminiez un repos. Si vous êtes déjà fatigué, vous subissez un malus de –2d6 à la Santé qui dure jusqu’à ce que vous ne soyez plus fatigué.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 59
    }
  },
  {
    "id": "phi-feerie-sommeil-profond",
    "nom": "Sommeil profond",
    "tradition": "feerie",
    "voie": null,
    "type": "attaque",
    "rang": 6,
    "conditions": null,
    "cible": "Un nombre quelconque de créatures à portée moyenne",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Une cible doit effectuer un test de Volonté. Une créature dont la valeur de Santé est inférieure ou égale à 30 subit automatiquement un échec. Une créature dont la valeur de Santé est inférieure ou égale à 50 fait le jet avec 1 désavantage. En cas d’échec, la créature tombe à terre et s’endort pour 1d6 ans. Tant qu’elle est affectée par ce sort, elle n’a pas besoin de manger ni de boire et ne vieillit pas. Elle se débarrasse de l’affliction endormi si elle subit des dégâts ou si vous utilisez une action pour mettre fin à l’effet sur elle, à condition que vous la voyez.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 59
    }
  },
  {
    "id": "phi-feerie-mesdames-et-messieurs",
    "nom": "Mesdames et messieurs",
    "tradition": "feerie",
    "voie": null,
    "type": "utilitaire",
    "rang": 7,
    "conditions": "Vous devez faire des offrandes faites de sang, de beauté et de flammes ; voir l’effet",
    "cible": null,
    "zone": "Cube de 10 m d’arête, reposant sur une surface solide et partant d’un point situé à portée courte",
    "duree": null,
    "dureeNorm": null,
    "effet": "Vous devez faire trois offrandes pour lancer ce sort. L’offrande de sang consiste à infliger au moins 1 dégât à une créature vivante situé à votre portée. L’offrande de beauté doit être une œuvre d’art d’une valeur d’au moins 10 co. L’offrande de flamme doit être composée de sept bougies allumées. Vous devez ensuite vous concentrer pendant 1 min. Lorsque vous avez terminé, 3d6 elfes (L’Ombre, p. 232) apparaissent dans la zone d’effet. Ils sont neutres à votre égard, mais intéressés par ce que vous avez à dire. Vous pourrez peut-être les convaincre de vous aider ou de vous accompagner si votre cause pique leur intérêt, si elle s’accompagne d’une récompense pour eux ou si elle leur permet de jouer de mauvais tours. Si vous ne parvenez pas à convaincre les elfes de rester, ils disparaissent et retournent dans le Royaume Caché d’où ils sont venus. Sinon, ils restent jusqu’à ce que vous terminiez un repos ou qu’ils se fassent neutraliser, auquel cas ils disparaissent.",
    "declenche": null,
    "sacrifice": "Vous pouvez utiliser une action, ou une action déclenchée à votre tour, et dépenser une utilisation de ce sort pour vous téléporter dans un espace dégagé situé à portée extrême.",
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 59
    }
  },
  {
    "id": "phi-feerie-don-d-immortalite",
    "nom": "Don d’immortalité",
    "tradition": "feerie",
    "voie": null,
    "type": "utilitaire",
    "rang": 8,
    "conditions": null,
    "cible": "Une créature mortelle consentante située à votre portée",
    "zone": null,
    "duree": "Permanente",
    "dureeNorm": {
      "type": "autre",
      "texte": "Permanente"
    },
    "effet": "Vous réduisez votre Santé de 1d6. Cette réduction est permanente. Vous touchez ensuite la cible et la transformez en fée. Dans le cadre de la transformation, vous décidez de trois modifications de son apparence. Toutes ces modifications sont cosmétiques et n’affectent donc pas ses statistiques. La cible bénéficie alors de tous les avantages suivants. Vision des ombres. La cible gagne vision des ombres (si elle ne l’a pas déjà), ce qui lui permet de voir dans les zones obscurcies par les ombres comme si elles étaient éclairées. Immunité. La cible devient immunisée contre les dégâts causés par les maladies et contre les afflictions charmé et malade. Défense contre les sorts. La cible subit seulement la moitié des dégâts des sorts. Elle fait ses tests pour résister aux sorts offensifs avec 1 avantage tandis que les créatures qui l’attaquent avec des sorts font leurs jets d’attaque avec 1 désavantage. Présence envoutante. La cible effectue ses jets d’attaque dans les situations sociales avec 1 avantage. Vulnérabilité au fer. La cible est affaiblie au contact du fer. De plus, si elle touche du fer ou est touchée par du fer, elle perd sa défense contre les sorts et sa présence envoûtante pendant 1 min. Immortel. La cible conserve le physique de son âge actuel jusqu’à ce qu’elle meure. Effet secondaire. Vous devez réussir un test de Force avec 4 désavantages ou subir des dégâts égaux à votre Santé.",
    "declenche": null,
    "sacrifice": "Vous pouvez utiliser une action et dépenser une utilisation de ce sort pour soigner tous vos dégâts et vous débarrasser de 1 Folie.",
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 60
    }
  },
  {
    "id": "phi-feerie-grotte-onirique",
    "nom": "Grotte onirique",
    "tradition": "feerie",
    "voie": null,
    "type": "utilitaire",
    "rang": 9,
    "conditions": null,
    "cible": null,
    "zone": "Cube de 2 m d’arête, partant d’un point situé à portée courte",
    "duree": "Permanente",
    "dureeNorm": {
      "type": "autre",
      "texte": "Permanente"
    },
    "effet": "Une porte apparaît à l’intérieur de la zone et reste en place pendant toute la durée du sort. Elle ouvre sur une grotte onirique , qui est un espace extra-dimensionnel de 4 m de large, 4 m de haut et 8 m de profondeur. Vous décidez de son aspect intérieur. Le temps ne s’écoule pas au sein de la grotte tant que la porte est fermée, de sorte que toute créature laissée à l’intérieur ne ressent pas le passage du temps et n’a pas besoin de manger, dormir, respirer ni boire. Il est impossible de détecter les créatures et les objets qui se trouvent dans une grotte onirique, par quelque moyen que ce soit. Effet secondaire. Vous devez réussir un test de Volonté avec 4 désavantages ou gagner 3d6 Folie. Si vous devenez dément à cause de ce gain, lorsque vous faites un jet pour mettre fin à l’effet de la démence, vous devez faire trois jets et utiliser le pire.",
    "declenche": null,
    "sacrifice": "Vous pouvez utiliser une action et dépenser une utilisation de ce sort pour ouvrir une porte vers n’importe quelle grotte onirique que vous avez déjà créée avec ce sort.",
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 60
    }
  },
  {
    "id": "phi-feerie-imaginer-un-royaume-cache",
    "nom": "Imaginer un Royaume Caché",
    "tradition": "feerie",
    "voie": null,
    "type": "utilitaire",
    "rang": 10,
    "conditions": "Vous devez être dans un monde et non dans un Royaume Caché ou dans un espace extra-dimensionnel.",
    "cible": "Un point situé à votre portée",
    "zone": null,
    "duree": "Permanente",
    "dureeNorm": {
      "type": "autre",
      "texte": "Permanente"
    },
    "effet": "Lorsque vous lancez ce sort, vous devez vous concentrer pendant 24 h, durant lesquelles vous visualisez tout un monde. Lorsque vous terminez, vous créez un lieu extra-dimensionnel, connu sous le nom de Royaume Caché, qui est rattaché à la réalité. Il s’agit d’un cube de 1,5 km d’arête, partant de la cible. Vous décidez de l’apparence de ce lieu, en créant le ciel, le sol et toute autre caractéristique que vous souhaitez. Vous pouvez créer des animaux et des plantes ordinaires pour habiter cet endroit, mais toutes ces créations disparaissent si elles quittent le Royaume Caché. Lorsque vous achevez votre Royaume Caché, vous créez également une orée, qui permet aux créatures et aux objets d’entrer et de sortir du royaume que vous avez créé. Cette orée peut être une simple porte ou plus complexe, comme un banc de brouillard permanent. L’orée doit s’inscrire dans un cube de 100 m d’arête. Lorsque vous créez l’orée, vous décidez également si et comment les créatures peuvent la traverser pour pénétrer dans le Royaume Caché, ainsi que comment en sortir pour regagner la réalité à laquelle elle est rattachée. Par exemple, vous pouvez dire que l’orée n’autorise le passage qu’à la lumière de la pleine lune ou si une créature vivante est tuée en son sein. Travaillez avec votre MJ pour définir tous les détails pertinents de ce lieu, en vous rappelant que c’est le MJ qui a le dernier mot sur ce qui est possible de faire avec ce sort. Effet secondaire. Vous devez réussir un test d’Intellect avec 5 désavantages ou subir 5d6 dégâts, baisser votre Intellect et votre Volonté à 5 et gagner 3d6 Folie. La réduction de l’Intellect et de la Volonté dure 1 mois, 1 semaine et 1 jour. Enfin, vous oubliez ce sort et ne pouvez plus le lancer, pas même à l’aide d’une incantation.",
    "declenche": null,
    "sacrifice": "Vous pouvez utiliser une action et dépenser une utilisation de ce sort pour agrandir un Royaume Caché que vous avez créé avec ce sort. Vous devez être en mesure d’atteindre la cible du sort précédent et de vous concentrer pendant 24 h. À la fin de cette période, vous augmentez la taille du Royaume Caché de 1,5 km dans chaque direction. Vous êtes toujours soumis à l’effet secondaire du sort.",
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 60
    }
  },
  {
    "id": "phi-feu-fumee-etouffante",
    "nom": "Fumée étouffante",
    "tradition": "feu",
    "voie": null,
    "type": "utilitaire",
    "rang": 0,
    "conditions": null,
    "cible": null,
    "zone": "Un cône de 3 m de long partant d’un point situé à votre portée",
    "duree": "1 min",
    "dureeNorm": {
      "type": "minutes",
      "n": 1
    },
    "effet": "Un nuage de fumée s’échappe du bout de votre doigt et se répand dans la zone d’effet. La fumée obscurcit fortement la zone pendant toute la durée du sort ou jusqu’à ce qu’elle soit dispersée par les vents. Chaque créature vivante qui respire et se trouve dans la zone où la fumée apparaît ou qui entre dans la fumée doit réussir un test de Force avec 1 avantage ou être fatiguée tant qu’elle reste dans la zone et pendant 1 round par la suite.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 61
    }
  },
  {
    "id": "phi-feu-manipuler-la-flamme",
    "nom": "Manipuler la flamme",
    "tradition": "feu",
    "voie": null,
    "type": "utilitaire",
    "rang": 0,
    "conditions": null,
    "cible": "Une flamme de Gabarit 1/2 ou inférieur à portée moyenne",
    "zone": null,
    "duree": "1 h",
    "dureeNorm": {
      "type": "heures",
      "n": 1
    },
    "effet": "Lorsque vous lancez ce sort, choisissez l’un des effets suivants, qui persiste pendant toute la durée du sort : • Vous doublez la portée de l’éclairage créé par la flamme. • Vous réduisez de moitié la portée de l’éclairage créé par la flamme. • Vous faites prendre à la flamme une forme particulière. Vous pouvez modifier la forme de la flamme par une activité mineure (L’Ombre, p. 50) à condition d’être à portée. • Vous faites en sorte que la flamme vole vers vous et se pose sur le bout de votre doigt, où elle diffuse la même quantité de lumière qu’auparavant. Vous pouvez utiliser une action déclenchée à votre tour pour mettre fin au sort et envoyer la flamme vers un objet inflammable à portée courte, qui prend feu et brûle jusqu’à ce qu’il soit éteint.",
    "declenche": "À votre tour, vous pouvez utiliser une action déclenchée pour lancer ce sort.",
    "sacrifice": "Lorsque vous subissez des dégâts dus au feu ou à la chaleur, vous pouvez utiliser une action déclenchée et dépenser une utilisation de ce sort pour subir seulement la moitié des dégâts.",
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 61
    }
  },
  {
    "id": "phi-feu-colonnes-ardentes",
    "nom": "Colonnes ardentes",
    "tradition": "feu",
    "voie": null,
    "type": "attaque",
    "rang": 1,
    "conditions": null,
    "cible": "Jusqu’à quatre espaces d’un mètre carré au sol à portée moyenne",
    "zone": null,
    "duree": "1 min ; voir l’effet",
    "dureeNorm": {
      "type": "autre",
      "texte": "1 min ; voir l’effet"
    },
    "effet": "Une colonne de flammes de 2 m de haut apparaît sur chaque cible et remplit sa surface. Les flammes brûlent pendant toute la durée du sort ou jusqu’à ce qu’on les éteigne. Elles émettent de la lumière dans un rayon de 10 m. Elles infligent 1d6 dégâts aux créatures et objets dans leur zone lorsqu’elles apparaissent et à la fin de chaque round jusqu’à ce que le sort prenne fin. Une créature dans la zone peut faire test jet d’Agilité. Sur un de succès, elle subit la moitié des dégâts et se déplace de 1 m hors de la zone d’effet.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 62
    }
  },
  {
    "id": "phi-feu-epee-de-feu",
    "nom": "Épée de feu",
    "tradition": "feu",
    "voie": null,
    "type": "attaque",
    "rang": 1,
    "conditions": null,
    "cible": null,
    "zone": null,
    "duree": "1 min ; voir l’effet",
    "dureeNorm": {
      "type": "autre",
      "texte": "1 min ; voir l’effet"
    },
    "effet": "Une flamme en forme d’épée jaillit de l’une de vos mains ouvertes et reste là pendant toute la durée du sort ou jusqu’à ce que vous la lâchiez, ce qui met fin au sort. L’épée de feu éclaire comme une torche et compte comme une arme. Vous pouvez attaquer avec elle lorsque vous lancez ce sort et à nouveau lors des tours suivants lorsque vous utilisez une action pour le faire. Lorsque vous attaquez avec, faites un test de Volonté contre l’Agilité d’une créature situé à votre portée. Sur un succès, la lame enflammée touche et inflige 1d6 + 2 dégâts.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": "La cible de votre attaque subit 1d6 dégâts supplémentaires.",
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 62
    }
  },
  {
    "id": "phi-feu-embrasement",
    "nom": "Embrasement",
    "tradition": "feu",
    "voie": null,
    "type": "utilitaire",
    "rang": 2,
    "conditions": null,
    "cible": "Un nombre quelconque d’objets inflammables à portée courte",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Chaque cible subit 1d6 dégâts et s’enflamme. Elle continue à subir ces dégâts à la fin de chaque round jusqu’à ce qu’elle soit détruite ou que le feu soit éteint.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 62
    }
  },
  {
    "id": "phi-feu-marche-embrasee",
    "nom": "Marche embrasée",
    "tradition": "feu",
    "voie": null,
    "type": "utilitaire",
    "rang": 2,
    "conditions": null,
    "cible": null,
    "zone": null,
    "duree": "1 min",
    "dureeNorm": {
      "type": "minutes",
      "n": 1
    },
    "effet": "Vous êtes immunisé contre les dégâts du feu pour la durée du sort. De plus, chaque fois que vous entrez dans un espace contenant un feu de Gabarit 1 ou plus, vous devenez conscient de l’emplacement de chaque autre feu situé à portée moyenne, et vous pouvez immédiatement émerger d’un autre cube de feu de Gabarit identique ou supérieur situé à portée moyenne du feu dans lequel vous êtes entré.",
    "declenche": "À votre tour, vous pouvez utiliser une action déclenchée pour lancer ce sort.",
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 62
    }
  },
  {
    "id": "phi-feu-manteau-de-braises",
    "nom": "Manteau de braises",
    "tradition": "feu",
    "voie": null,
    "type": "attaque",
    "rang": 3,
    "conditions": null,
    "cible": null,
    "zone": null,
    "duree": "1 min",
    "dureeNorm": {
      "type": "minutes",
      "n": 1
    },
    "effet": "Un tourbillon de braises ardentes vous entoure pendant toute la durée du sort. Il se déplace pour rester autour de vous et vous immunise contre les dégâts du feu. Vous pouvez projeter une partie des braises dans un cône de 5 m de long à partir d’un point situé à votre portée lorsque vous lancez le sort et à nouveau lorsque vous utilisez une action pour ce faire. Les braises infligent 2d6 dégâts à tout ce qui se trouve dans la zone d’effet. Les objets inflammables présents dedans s’enflamment. Une créature dans la zone peut faire un test d’Agilité. Sur un succès, elle ne subit aucun dégât. Ensuite, les braises reviennent tourbillonner autour de vous.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 62
    }
  },
  {
    "id": "phi-feu-voir-a-travers-la-flamme",
    "nom": "Voir à travers la flamme",
    "tradition": "feu",
    "voie": null,
    "type": "utilitaire",
    "rang": 3,
    "conditions": null,
    "cible": "Une flamme situé à votre portée",
    "zone": null,
    "duree": "1 h",
    "dureeNorm": {
      "type": "heures",
      "n": 1
    },
    "effet": "Lorsque vous lancez ce sort, vous devez vous concentrer pendant 1 min, durant laquelle vous plongez votre regarde dans la cible. Lorsque vous avez terminé, vous avez connaissance de toutes les flammes qui se trouvent dans un rayon de 1,5 km autour de vous. Choisissez l’une d’elles. Vous pouvez voir à travers comme si vous occupiez son espace. Vous pouvez utiliser une action pour choisir une flamme différente dans un rayon de 1,5 km autour de vous.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 62
    }
  },
  {
    "id": "phi-feu-brasier-vivant",
    "nom": "Brasier vivant",
    "tradition": "feu",
    "voie": null,
    "type": "attaque",
    "rang": 4,
    "conditions": null,
    "cible": null,
    "zone": null,
    "duree": "1 min",
    "dureeNorm": {
      "type": "minutes",
      "n": 1
    },
    "effet": "Des flammes rugissantes vous enveloppent pendant toute la durée du sort. Elles sont chaudes, mais elles ne vous blessent pas, pas plus que les objets que vous portez ou transportez. Elles éclairent dans un rayon de 20 m. Vous subissez la moitié des dégâts dus au froid et lorsqu’une créature vous touche ou obtient un succès contre vous sur un jet d’attaque effectué avec une arme de mêlée, elle subit 1d6 dégâts. Lorsque vous lancez ce sort et à la fin de chaque round jusqu’à ce qu’il prenne fin, chaque créature située dans un rayon de 1 m doit réussir un test d’Agilité ou subir 2d6 dégâts. Enfin, vos autres sorts de Feu infligent 1d6 dégâts supplémentaires. Spécial. Si vous lancez le sort voile enflammé alors que vous êtes sous l’effet de ce sort, celui-ci inflige 2d6 dégâts supplémentaires.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 62
    }
  },
  {
    "id": "phi-feu-lutins-de-feu",
    "nom": "Lutins de feu",
    "tradition": "feu",
    "voie": null,
    "type": "utilitaire",
    "rang": 4,
    "conditions": null,
    "cible": null,
    "zone": "Cube de 3 m d’arête, partant d’un point à portée courte",
    "duree": "1 h ; voir l’effet",
    "dureeNorm": {
      "type": "autre",
      "texte": "1 h ; voir l’effet"
    },
    "effet": "Cinq lutins de feu contraints (voir p. 141) apparaissent dans la zone. Chacun d’entre eux disparaît à la fin du sort ou lorsqu’il est neutralisé.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 62
    }
  },
  {
    "id": "phi-feu-cercle-de-feu",
    "nom": "Cercle de feu",
    "tradition": "feu",
    "voie": null,
    "type": "attaque",
    "rang": 5,
    "conditions": null,
    "cible": null,
    "zone": "Cercle d’un rayon de 5 m centré sur un point au sol à portée longue",
    "duree": "1 min",
    "dureeNorm": {
      "type": "minutes",
      "n": 1
    },
    "effet": "Un cercle de feu intense recouvre le sol de la zone pendant toute la durée du sort. Lorsque les flammes apparaissent, puis à la fin de chaque round jusqu’à la fin du sort, tout ce qui se trouve dans la zone subit 3d6 + 5 dégâts. Une créature dans la zone et à moins de 1 m de sa périphérie peut faire un test d’Agilité. Sur un succès, elle subit la moitié des dégâts et tombe à terre dans l’espace le plus proche en dehors de la zone d’effet.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 62
    }
  },
  {
    "id": "phi-feu-pluie-de-feu",
    "nom": "Pluie de feu",
    "tradition": "feu",
    "voie": null,
    "type": "attaque",
    "rang": 5,
    "conditions": null,
    "cible": "Un point à portée longue",
    "zone": null,
    "duree": "1 min",
    "dureeNorm": {
      "type": "minutes",
      "n": 1
    },
    "effet": "Un nuage noir menaçant de 2 m de haut se propage à partir de la cible jusqu’à atteindre un rayon de 10 m. Jusqu’à ce que le sort prenne fin, des pierres enflammées tombent du nuage, obscurcissant partiellement la zone sous celui-ci. Lorsque vous lancez le sort et à la fin de chaque round jusqu’à ce qu’il prenne fin, les pierres enflammées infligent 5d6 dégâts à tout ce qui se trouve sous le nuage et qui n’a pas d’abri. Chaque créature qui devrait subir ces dégâts peut effectuer un test d’Agilité. Une créature s’enflamme en cas d’échec. Sur un succès, elle subit simplement la moitié des dégâts. Une créature enflammée subit 1d6 dégâts à cause du feu à la fin de chaque round jusqu’à ce qu’il soit éteint.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 63
    }
  },
  {
    "id": "phi-feu-feu-de-foret",
    "nom": "Feu de forêt",
    "tradition": "feu",
    "voie": null,
    "type": "attaque",
    "rang": 6,
    "conditions": null,
    "cible": "Un cube de 10 m d’arête, partant d’un point à portée longue",
    "zone": null,
    "duree": "Concentration, jusqu’à 1 min",
    "dureeNorm": {
      "type": "concentration",
      "max": "jusqu’à 1 min"
    },
    "effet": "Des flammes rugissantes envahissent la zone, infligeant 5d6 dégâts à tout ce qui s’y trouve. Les créatures et les objets inflammables s’enflamment. Une créature peut faire un test d’Agilité: en cas de succès, elle subit la moitié des dégâts seulement et ne s’enflamme pas. Les flammes brûlent pendant toute la durée du sort. Chaque round où vous utilisez une action pour vous concentrer sur le sort, vous pouvez déplacer le cube d’un maximum de 10 m, avec les mêmes conséquences que ci-dessus. Une créature ne peut subir les dégâts de ce sort qu’une seule fois par round, quel que soit le nombre de fois où elle pénètre dans la zone d’effet.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 63
    }
  },
  {
    "id": "phi-feu-sang-de-la-terre",
    "nom": "Sang de la terre",
    "tradition": "feu",
    "voie": null,
    "type": "attaque",
    "rang": 6,
    "conditions": null,
    "cible": "Point au sol à portée longue",
    "zone": null,
    "duree": "1 min",
    "dureeNorm": {
      "type": "minutes",
      "n": 1
    },
    "effet": "Le sol situé à moins de 3 m de la cible s’effondre tandis que la lave en jaillit. Si vous choisissez un point sur une surface relativement plate, la lave s’étend en une mare croissant à partir de la cible, agrandissant de 1 m son rayon de départ qui est de 3 m à la fin de chaque round pendant toute la durée du sort. Sinon, la lave s’écoule sur 1 m à la fin de chaque round en formant une coulée de 3 m de large qui suit la pente. Tout ce qui est en contact avec la lave lorsqu’elle apparaît ou qui entre ensuite en contact avec elle subit 8d6 dégâts et s’enflamme. Une créature qui devrait subir ces dégâts peut faire un test d’Agilité. Sur un échec elle s’enflamme en plus de subir les dégâts tandis que sur une réussite, elle subit seulement la moitié des dégâts. Une créature enflammée subit 1d6 dégâts à cause du feu à la fin de chaque round jusqu’à ce qu’il soit éteint. Si la lave est exposée à un sort infligeant des dégâts de froid, elle se durcit immédiatement pour devenir de la roche solide susceptible de piéger des créatures et des objets. Une créature ou un objet ainsi piégé ne peut être libéré qu’en creusant la roche, ce qui demande 1d6 min de travail à l’aide d’outils.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 63
    }
  },
  {
    "id": "phi-feu-nuee-de-boules-de-feu",
    "nom": "Nuée de boules de feu",
    "tradition": "feu",
    "voie": null,
    "type": "attaque",
    "rang": 7,
    "conditions": null,
    "cible": "Jusqu’à cinq points à portée longue",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Vous lancez un globe de feu sur chaque cible Lorsqu’un globe de feu atteint sa cible ou heurte une surface solide avant, il explose dans un rayon de 5 m centré sur la cible ou le point d’impact. Les flammes infligent 5d6 dégâts à tout ce qui se trouve dans la zone d’effet. Si une créature ou un objet se trouve dans plusieurs zones, il subit 1d6 dégâts supplémentaires pour chaque zone se chevauchant avec la première. Toute créature dans cette zone doit effectuer un test d’Agilité. Elle ne subit que la moitié des dégâts sur un succès.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 63
    }
  },
  {
    "id": "phi-feu-devenir-la-conflagration",
    "nom": "Devenir la conflagration",
    "tradition": "feu",
    "voie": null,
    "type": "utilitaire",
    "rang": 8,
    "conditions": null,
    "cible": null,
    "zone": null,
    "duree": "Concentration, jusqu’à 1 h",
    "dureeNorm": {
      "type": "concentration",
      "max": "jusqu’à 1 h"
    },
    "effet": "Vous prenez la forme d’une boule de flammes de Gabarit 3 et restez sous cette forme pendant toute la durée du sort. Vous reprenez votre forme normale à la fin du sort, apparaissant n’importe où dans l’espace de la boule. Jusqu’à la fin du sort, vous bénéficiez des avantages suivants. Aveugle. Vous vous fiez à d’autres sens que la vue pour percevoir votre environnement et vous pouvez localiser avec précision chaque créature et chaque objet situé à portée longue. Les créatures situées dans cette zone ne peuvent pas se cacher vis-à-vis de vous et vous ignorez les désavantages imposés par l’obscurcissement sur les jets effectués pour percevoir quelque chose. Vous n’êtes pas soumis à l’affliction aveuglé. Sauter de feu en feu. Lorsque vous entrez dans un espace de votre Gabarit ou plus rempli de feu, vous pouvez instantanément sortir d’un autre espace rempli de feu de même Gabarit ou plus situé à portée moyenne. Immunité. Vous êtes immunisé contre les dégâts de maladie, de feu et de poison, ainsi que contre les afflictions suivantes : aveuglé, étourdi, assourdi, malade, fatigué, effrayé, immobilisé, empoisonné, à terre, ralenti et stupéfait. Forme ardente. Vous subissez la moitié des dégâts émanant des armes. En outre, vous diffusez de la lumière dans un rayon de 15 m. Vulnérabilité à l’eau. Vous ne pouvez pas vous déplacer à travers ou dans l’eau ou la glace, vous faites des tests pour résister aux sorts de l’Eau avec 1 désavantage et vous subissez le double de dégâts des sorts de l’Eau. Puissance du feu. Lorsque vous subissez des dégâts d’un sort de Feu, vous ajoutez ces dégâts à votre Santé sous forme de bonus. Ce bonus dure 1 min. Flamboyer. Lorsque vous utilisez une action pour vous concentrer sur ce sort, vous pouvez choisir de faire flamboyer les flammes qui émanent de votre corps, obligeant chaque créature située à moins de 3 m de vous à effectuer un test d’Agilité. Une créature subit 5d6 dégâts et s’enflamme en cas d’échec. Sur un succès, elle subit seulement la moitié des dégâts. Une créature enflammée subit 1d6 dégâts à cause du feu à la fin de chaque round jusqu’à ce qu’il soit éteint.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 63
    }
  },
  {
    "id": "phi-feu-le-nom-du-feu",
    "nom": "Le nom du feu",
    "tradition": "feu",
    "voie": null,
    "type": "utilitaire",
    "rang": 9,
    "conditions": null,
    "cible": null,
    "zone": null,
    "duree": "1 h",
    "dureeNorm": {
      "type": "heures",
      "n": 1
    },
    "effet": "Vous prononcez le nom secret de la flamme et maîtrisez son pouvoir. Pendant la durée du sort, vous pouvez lancer des sorts de Feu de rang 3 ou inférieur que vous avez appris sans dépenser d’utilisation. De plus, vous pouvez lancer n’importe quel sort de Feu de rang 0, que vous l’ayez appris ou non.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 63
    }
  },
  {
    "id": "phi-feu-faire-tomber-la-montagne",
    "nom": "Faire tomber la montagne",
    "tradition": "feu",
    "voie": null,
    "type": "attaque",
    "rang": 10,
    "conditions": "Vous devez être à l’extérieur",
    "cible": "Point au sol dans votre champ de vision",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Un énorme météore enflammé tombe du ciel et atterrit sur la cible, où il explose dans un rayon de 1,5 km. Tout ce qui se trouve dans la zone subit 20d6 dégâts dus aux flammes et aux débris enflammés et s’enflamme. Une créature enflammée subit 1d6 dégâts à cause du feu à la fin de chaque round jusqu’à ce qu’il soit éteint. Toute créature présente dans la zone peut faire un test d’Agilité avec 3 désavantages. En cas de succès, elle subit seulement la moitié des dégâts. Effet secondaire. Vous devez réussir un jet de Volonté avec 5 désavantages, ou vous mourrez, explosant dans une gerbe de flammes qui infligent 10d6 dégâts à tout ce qui se trouve à moins de 100 m de vous. Une créature dans la zone peut faire un test d’Agilité avec 5 désavantages et subit la moitié des dégâts en cas de succès.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 63
    }
  },
  {
    "id": "phi-illusion-dissimuler-un-objet",
    "nom": "Dissimuler un objet",
    "tradition": "illusion",
    "voie": null,
    "type": "utilitaire",
    "rang": 0,
    "conditions": null,
    "cible": "Un objet de Gabarit 1/2 ou inférieur à portée courte",
    "zone": null,
    "duree": "1 min",
    "dureeNorm": {
      "type": "minutes",
      "n": 1
    },
    "effet": "Vous faites en sorte que l’objet soit caché pour la durée du sort. Lorsqu’une créature devrait prendre conscience de la cible par l’intermédiaire de l’un de ses sens, par exemple en la touchant ou en la voyant, elle doit faire un test de Perception avec 1 désavantage. Sur un succès, elle perçoit l’objet normalement. Sur un échec, elle ne peut plus le percevoir jusqu’à la fin du sort.",
    "declenche": null,
    "sacrifice": "Lorsqu’une créature dans votre champ de vision vous attaque, vous pouvez utiliser une action déclenchée et dépenser une utilisation de ce sort pour imposer 1 désavantage au jet d’attaque déclencheur.",
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 64
    }
  },
  {
    "id": "phi-illusion-nuage-obscurcissant",
    "nom": "Nuage obscurcissant",
    "tradition": "illusion",
    "voie": null,
    "type": "utilitaire",
    "rang": 0,
    "conditions": null,
    "cible": null,
    "zone": "Une sphère de 2 m de rayon centrée sur un point votre espace",
    "duree": "1 min",
    "dureeNorm": {
      "type": "minutes",
      "n": 1
    },
    "effet": "Un nuage de fumée de la couleur de votre choix s’étend dans la zone et l’obscurcit fortement. Il reste en place pendant toute la durée du sort ou jusqu’à ce qu’il soit dispersé par le vent.",
    "declenche": "À votre tour, vous pouvez utiliser une action déclenchée pour lancer ce sort.",
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 64
    }
  },
  {
    "id": "phi-illusion-delire",
    "nom": "Délire",
    "tradition": "illusion",
    "voie": null,
    "type": "attaque",
    "rang": 1,
    "conditions": null,
    "cible": "Une créature vivante située dans votre champ de vision à portée courte",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Vous remplissez l’esprit de la cible de fausses certitudes quant à ses capacités. Choisissez un des effets suivants. • Vous permettez à la cible de parler, lire ou écrire une langue qu’elle ne connaît pas ou d’acquérir une profession qu’elle n’a pas. L’effet dure 1 h. • La cible est affaiblie pendant 1 min.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 64
    }
  },
  {
    "id": "phi-illusion-perturbation",
    "nom": "Perturbation",
    "tradition": "illusion",
    "voie": null,
    "type": "attaque",
    "rang": 1,
    "conditions": null,
    "cible": "Une créature vivante à portée courte",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Vous tissez des illusions mineures autour de la cible qui la laissent perplexe. Effectuez un jet d’attaque d’Intellect contre sa Perception. En cas de succès, elle effectue ses tests de Perception avec 3 désavantages pendant 1 min. Pendant cette période, elle accorde également 1 avantage aux jets d’attaque effectués contre elle.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": "La cible tombe également à terre.",
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 64
    }
  },
  {
    "id": "phi-illusion-guerison-factice",
    "nom": "Guérison factice",
    "tradition": "illusion",
    "voie": null,
    "type": "utilitaire",
    "rang": 2,
    "conditions": null,
    "cible": "Une créature à votre portée",
    "zone": null,
    "duree": "1 min",
    "dureeNorm": {
      "type": "minutes",
      "n": 1
    },
    "effet": "Vous touchez la cible et lui faites croire qu’elle a soigné ses dégâts. Jusqu’à la fin du sort, la cible bénéficie d’un bonus de +10 à la Santé. Effet secondaire. La cible subit 1d6 dégâts dus au surmenage.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 64
    }
  },
  {
    "id": "phi-illusion-image-durable",
    "nom": "Image durable",
    "tradition": "illusion",
    "voie": null,
    "type": "utilitaire",
    "rang": 2,
    "conditions": null,
    "cible": null,
    "zone": "Un cube de 2 m d’arête ayant pour origine un point de votre champ de vision à portée courte",
    "duree": "24 h",
    "dureeNorm": {
      "type": "heures",
      "n": 24
    },
    "effet": "Vous créez une illusion dans la zone qui persiste toute la durée du sort. Elle a une composante auditive et une composante visuelle si vous le désirez, mais vous pouvez aussi choisir l’une ou l’autre. La magie du sort vous permet de décider comment l’image se déplace (si elle le fait) et quels sons elle émet. Les mouvements et les sons créés par le sort se poursuivent pendant 1 h avant de reprendre au début, comme si vous veniez de le lancer. Bien que réaliste, l’illusion est inoffensive et sa nature illusoire est révélée à toute créature entrant dans la zone d’effet.",
    "declenche": null,
    "sacrifice": null,
    "permanence": "Vous devez lancer ce sort dans la même zone chaque jour pendant 1 an et 1 jour.",
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 64
    }
  },
  {
    "id": "phi-illusion-faux-semblant",
    "nom": "Faux-semblant",
    "tradition": "illusion",
    "voie": null,
    "type": "utilitaire",
    "rang": 3,
    "conditions": null,
    "cible": "Jusqu’à cinq créatures à l’intérieur d’une sphère de 5 m de rayon centrée sur un point à portée moyenne",
    "zone": null,
    "duree": "8 h",
    "dureeNorm": {
      "type": "heures",
      "n": 8
    },
    "effet": "Vous revêtez chaque cible d’un déguisement illusoire qui persiste toute la durée du sort. Vous pouvez modifier la taille et le poids d’une cible d’au maximum 50 %, mais son Gabarit ne change pas. Vous pouvez la faire passer pour un membre d’une autre ascendance et vous pouvez modifier l’apparence de ses vêtements et de son équipement. Le sort masque tout bruit lié au physique réel de la cible ou à son équipement et modifie également le son de sa voix pour l’adapter à sa nouvelle apparence. Si vous êtes à portée moyenne d’une cible affectée par ce sort, vous pouvez utiliser une action pour modifier le déguisement ou en créer un nouveau.",
    "declenche": null,
    "sacrifice": "Vous pouvez utiliser une action et dépenser une utilisation de ce sort pour lancer le sort fantasmagorie(L’Ombre, p. 129).",
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 64
    }
  },
  {
    "id": "phi-illusion-tourments-hallucinatoires",
    "nom": "Tourments hallucinatoires",
    "tradition": "illusion",
    "voie": null,
    "type": "attaque",
    "rang": 3,
    "conditions": null,
    "cible": "Une créature située dans votre champ de vision et à portée moyenne",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Vous assaillez l’esprit de la cible avec des bruits et des visions troublants. Effectuez un jet d’attaque d’Intellect avec 1 avantage contre sa Perception. Sur succès, elle est affaiblie pendant 1 min. Lorsqu’elle est ainsi affaiblie, à chaque fois qu’elle obtient un échec sur un jet d’attaque ou un test, elle est effrayée pendant 1 round. De plus, elle accorde 2 avantages aux jets d’attaque effectués contre elle jusqu’à la fin du sort.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": "La cible gagne également 1d3 Folie.",
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 64
    }
  },
  {
    "id": "phi-illusion-deplacer",
    "nom": "Déplacer",
    "tradition": "illusion",
    "voie": null,
    "type": "utilitaire",
    "rang": 4,
    "conditions": null,
    "cible": null,
    "zone": null,
    "duree": "1 h",
    "dureeNorm": {
      "type": "heures",
      "n": 1
    },
    "effet": "Vous faites en sorte que les autres vous voient là où vous n’êtes pas. Pendant toute la durée du sort, vous imposez 2 désavantages aux jets d’attaque effectués contre vous. Lorsqu’un jet d’attaque effectué contre vous se solde par un échec, vous pouvez vous téléporter dans un espace dégagé situé à moins de 2 m de l’espace que vous occupez.",
    "declenche": "Lorsqu’une créature dans votre champ de vision vous attaque, vous pouvez utiliser une action déclenchée pour lancer ce sort.",
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 64
    }
  },
  {
    "id": "phi-illusion-envoye",
    "nom": "Envoyé",
    "tradition": "illusion",
    "voie": null,
    "type": "utilitaire",
    "rang": 4,
    "conditions": null,
    "cible": null,
    "zone": "Un cube, d’un nombre de mètres d’arête égal à votre Gabarit, partant d’un point que vous avez déjà vu ou visité",
    "duree": "1 h",
    "dureeNorm": {
      "type": "heures",
      "n": 1
    },
    "effet": "Vous faites apparaître une copie illusoire de vous-même dans la zone. Elle y reste pendant toute la durée du sort. Vous pouvez percevoir les choses à partir de la zone d’effet comme si vous y étiez, tout en continuant de percevoir ce qui se passe autour de l’espace que vous occupez réellement. Le chevauchement de la vue et de l’ouïe qui en résulte imposent 2 désavantages aux jets de Perception que vous effectuez jusqu’à ce que le sort prenne fin. La copie imite vos mouvements et vos paroles, mais elle ne peut pas quitter la zone d’effet. Elle est immunisée contre tous les dégâts.",
    "declenche": null,
    "sacrifice": "Vous pouvez utiliser une action et dépenser une utilisation de ce sort pour lancer le sort fantasme (L’Ombre, p. 129).",
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 65
    }
  },
  {
    "id": "phi-illusion-blessure-factice",
    "nom": "Blessure factice",
    "tradition": "illusion",
    "voie": null,
    "type": "attaque",
    "rang": 5,
    "conditions": null,
    "cible": "Jusqu’à cinq créatures dans votre champ de vision à portée moyenne",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Votre illusion s’attaque à l’esprit de vos cibles, leur faisant croire qu’elles ont subi une blessure effroyable. Pour chaque cible, faites un jet d’attaque d’Intellect avec 1 avantage contre sa Perception. Sur un succès, elle subit un malus de –4d6 à la Santé pendant 1 min. Une cible qui meurt à cause de cette réduction de Santé a cru avoir subi une blessure mortelle.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 65
    }
  },
  {
    "id": "phi-illusion-cauchemar-eveille",
    "nom": "Cauchemar éveillé",
    "tradition": "illusion",
    "voie": null,
    "type": "attaque",
    "rang": 5,
    "conditions": null,
    "cible": "Une créature située dans votre champ de vision et à portée moyenne",
    "zone": null,
    "duree": "1 min",
    "dureeNorm": {
      "type": "minutes",
      "n": 1
    },
    "effet": "Vous plongez dans l’esprit de la cible pour y découvrir sa plus grande peur, puis vous la lui faites vivre sous la forme d’un cauchemar qui apparaît devant elle et persiste toute la durée du sort. La cible est la seule à percevoir le cauchemar et il la suit où qu’elle aille. Lorsqu’il apparaît et à nouveau à la fin de chaque round, il attaque la cible. Effectuez un jet d’attaque d’Intellect avec 2 avantages contre la Perception de la cible. Sur un succès, le cauchemar fait gagner à la cible 1d3 Folie et lui inflige 1d6 dégâts. Si ce gain rend la cible démente, elle meurt. Une cible affectée peut utiliser une action pour se défendre contre le cauchemar. Elle effectue un jet d’attaque de Perception avec 1 désavantage contre votre Intellect. Sur un succès, elle impose 1 désavantage aux jets d’attaque que vous effectuez contre elle en utilisant le cauchemar. Les désavantages imposés par les efforts de la cible pour se défendre sont cumulatifs.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 65
    }
  },
  {
    "id": "phi-illusion-dissimulation-de-masse",
    "nom": "Dissimulation de masse",
    "tradition": "illusion",
    "voie": null,
    "type": "attaque",
    "rang": 6,
    "conditions": null,
    "cible": "Jusqu’à trente créatures à portée moyenne",
    "zone": null,
    "duree": "Concentration, jusqu’à 1 h",
    "dureeNorm": {
      "type": "concentration",
      "max": "jusqu’à 1 h"
    },
    "effet": "Chaque cible devient invisible pour la durée du sort.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 65
    }
  },
  {
    "id": "phi-illusion-sort-improvise",
    "nom": "Sort improvisé",
    "tradition": "illusion",
    "voie": null,
    "type": "utilitaire",
    "rang": 6,
    "conditions": null,
    "cible": null,
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Choisissez un sort de rang 5 ou inférieur dans n’importe quelle tradition. Vous le lancez. S’il inflige des dégâts, il n’en inflige que la moitié. S’il exige que vous fassiez un jet d’attaque, vous le faites avec 1 désavantage. S’il permet aux créatures de faire un test, elles le font avec 1 avantage.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 66
    }
  },
  {
    "id": "phi-illusion-double-maudit",
    "nom": "Double maudit",
    "tradition": "illusion",
    "voie": null,
    "type": "utilitaire",
    "rang": 7,
    "conditions": null,
    "cible": "Une créature située dans votre champ de vision et à portée moyenne",
    "zone": null,
    "duree": "1 min ; voir l’effet",
    "dureeNorm": {
      "type": "autre",
      "texte": "1 min ; voir l’effet"
    },
    "effet": "Vous utilisez la magie pour créer une copie de la cible à l’intérieur d’un espace dégagé à portée courte de cette cible. Le double reste pour la durée du sort ou jusqu’à ce qu’il soit neutralisé. Il possède les valeurs d’attributs et de caractéristiques de la cible, à l’exception de la Folie et de la Corruption. Il a accès à tous les talents de la cible, ainsi qu’à tous les sorts de rang 5 ou moins qu’elle a appris. Il joue un tour lorsqu’il apparaît et recommence à chaque fois que vous-même jouez un tour. Lors de son tour, le double peut utiliser une action ou se déplacer au maximum à sa Vitesse. Si la cible tente d’identifier la nature illusoire du double, le sort lui impose 2 désavantages au jet de Perception, en plus des désavantages normalement encourus pour discerner l’illusion.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 66
    }
  },
  {
    "id": "phi-illusion-paysage-illusoire",
    "nom": "Paysage illusoire",
    "tradition": "illusion",
    "voie": null,
    "type": "utilitaire",
    "rang": 8,
    "conditions": null,
    "cible": null,
    "zone": "Cube de 1,5 km d’arête, partant d’un point de votre champ de vision",
    "duree": "24 h",
    "dureeNorm": {
      "type": "heures",
      "n": 24
    },
    "effet": "Vous masquez le terrain, les objets et les créatures de la zone derrière une puissante illusion qui demeure pour la durée du sort. C’est vous qui décidez de l’aspect, du son, de l’odeur et de la sensation du terrain. Vous pouvez rendre les créatures ou les objets de la zone invisibles ou modifier leur apparence pour qu’elle corresponde à la description de votre choix. Les créatures et objets affectés conservent leur apparence illusoire jusqu’à la fin du sort ou jusqu’à ce qu’ils quittent la zone d’effet. En outre, vous pouvez masquer les caractéristiques du terrain et leurs effets visuels. Par exemple, le sort peut rendre un feu et sa fumée invisibles, bien que le feu continue de produire de la chaleur et d’infliger des dégâts lorsqu’on le touche.",
    "declenche": null,
    "sacrifice": "Vous pouvez utiliser une action et dépenser une utilisation de ce sort pour regagner des utilisations de sorts d’Illusion que vous avez dépensées. Le total de rangs des sorts récupérés ne peut excéder 8, sachant que les sorts de rang 0 comptent pour 0,5 rang.",
    "permanence": "Vous devez lancer ce sort pour créer la même illusion dans la même zone chaque jour pendant 1 an et 1 jour.",
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 66
    }
  },
  {
    "id": "phi-illusion-armee-d-un-seul",
    "nom": "Armée d’un seul",
    "tradition": "illusion",
    "voie": null,
    "type": "utilitaire",
    "rang": 9,
    "conditions": null,
    "cible": null,
    "zone": "Jusqu’à dix espaces dégagés de votre Gabarit dans votre champ de vision à portée moyenne",
    "duree": "1 h ; voir l’effet",
    "dureeNorm": {
      "type": "autre",
      "texte": "1 h ; voir l’effet"
    },
    "effet": "Un double illusoire de vous-même apparaît dans chaque zone d’effet et y reste pendant toute la durée du sort. Chaque double est une copie parfaite de vous et de tout ce que vous portez et transportez, sauf des objets enchantés, des potions, des reliques et autres objets magiques qui ne sont pas reproduits par ce sort. Chaque double possède vos attributs et vos caractéristiques, mais il a la moitié de votre valeur de Santé. Un double ignore toutes les afflictions et ne peut pas gagner de Folie ou de Corruption. Il disparaît s’il est neutralisé. Lorsque le dernier double disparaît, le sort s’achève. Lorsque vous vous déplacez, vous pouvez également déplacer chaque double créé par ce sort de sa Vitesse au maximum. Chaque double peut également utiliser une action, et il a accès à tous vos talents, sorts et autres capacités. Si la copie lance un sort, elle dépense une de vos utilisations, et si le sort inflige des dégâts, il n’en inflige que la moitié.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 66
    }
  },
  {
    "id": "phi-illusion-faconner-la-realite",
    "nom": "Façonner la réalité",
    "tradition": "illusion",
    "voie": null,
    "type": "utilitaire",
    "rang": 10,
    "conditions": null,
    "cible": null,
    "zone": "Cube de 1,5 km d’arête, partant d’un point situé à votre portée",
    "duree": "1 mois",
    "dureeNorm": {
      "type": "autre",
      "texte": "1 mois"
    },
    "effet": "La réalité de votre environnement se conforme à votre imagination. L’illusion efface le paysage, les structures, les objets non magiques et les caractéristiques de la zone et les remplace par ceux que vous choisissez. Vous pouvez créer une montagne là où il n’y en avait pas, ou supprimer des collines pour faire place à un lac. Vous pouvez créer une ville ou en faire disparaître une. Bien que l’effet soit techniquement une illusion, les créatures perçoivent la zone comme étant réelle et interagissent avec les objets, les structures et les forces qui s’y trouvent comme s’ils existaient vraiment. Par exemple, si vous donnez la forme d’un champignon géant à ce qui était un rocher, une créature peut en découper un morceau et le manger. Les objets illusoires créés par le sort ne peuvent pas avoir de propriétés ou d’effets magiques et, s’ils sont retirés de la zone, ils disparaissent ou reprennent leur apparence normale. Vous pouvez également modifier l’apparence des créatures présentes dans la zone lorsque vous lancez le sort. Une telle créature doit réussir un jet de Volonté avec 3 désavantages, ou être affectée comme si vous lui aviez lancé le sort déguisement (L’Ombre, p. 128), avec des effets qui durent jusqu’à ce que le sort prenne fin ou que la créature quitte la zone d’effet. Effet secondaire. Vous devez réussir un jet de Volonté avec 5 désavantages ou gagner 3d6 Folie. Si vous devenez dément après ce gain, chaque fois que vous lancez les dés pour mettre fin à la démence, vous lancez deux dés et vous utilisez le plus petit nombre obtenu.",
    "declenche": null,
    "sacrifice": "Vous pouvez utiliser une action et dépenser une utilisation de ce sort pour regagner des utilisations de sorts d’Illusion que vous avez dépensées. Le total des rangs des sorts récupérés ne peut excéder 10 et les sorts de rang 0 comptent pour 0,5 rang.",
    "permanence": "Vous devez lancer ce sort dans la même zone d’effet et de la même manière une fois par mois pendant 1 an et 1 jour.",
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 66
    }
  },
  {
    "id": "phi-interdit-defigurer",
    "nom": "Défigurer",
    "tradition": "interdit",
    "voie": null,
    "type": "utilitaire",
    "rang": 0,
    "conditions": null,
    "cible": null,
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Cible Une créature dotée d’un visage située à votre portée Vous griffez la cible. Effectuez un jet d’attaque d’Intellect contre l’Agilité de la cible. Sur un succès, vous lui lacérez le visage, lui infligeant 1d6 dégâts. Chaque créature autre que vous située à moins d’un mètre de la cible doit réussir un test de Volonté ou gagner 1 Folie.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": "La cible subit 1 dégât supplémentaire et toute créature qui peut la voir doit faire un test de Volonté.",
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 67
    }
  },
  {
    "id": "phi-interdit-sculpter-la-chair",
    "nom": "Sculpter la chair",
    "tradition": "interdit",
    "voie": null,
    "type": "attaque",
    "rang": 0,
    "conditions": null,
    "cible": "Une créature vivante à portée courte",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Vous recourbez vos doigts comme si vous vouliez déchirer la peau de la cible. Effectuez un jet d’attaque d’Intellect contre la Force de la cible. Sur un succès, la cible subit 1d3 + 2 dégâts, sa chair déchirée de telle sorte qu’il lui restera une cicatrice.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": "La cible subit 1d3 dégâts supplémentaires.",
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 67
    }
  },
  {
    "id": "phi-interdit-langue-de-serpent",
    "nom": "Langue de serpent",
    "tradition": "interdit",
    "voie": null,
    "type": "attaque",
    "rang": 1,
    "conditions": null,
    "cible": null,
    "zone": null,
    "duree": "1 min",
    "dureeNorm": {
      "type": "minutes",
      "n": 1
    },
    "effet": "Votre langue s’allonge et s’extirpe de votre bouche avant de se fendre pour former deux pointes d’où dégouline du venin. Elle reste ainsi pendant toute la durée du sort, et vous ne pouvez pas parler tant que le sort n’est pas terminé. Vous pouvez utiliser votre langue pour attaquer une créature située à votre portée lorsque vous lancez le sort, et à nouveau en utilisant une action à votre tour pour ce faire. Effectuez un jet d’attaque d’Intellect contre l’Agilité de la cible. Sur un succès, les pointes de votre langue frappent la cible et lui infligent 1d6 + 2 dégâts. Si la cible est vivante, elle doit réussir un test de Force ou subir 1d6 dégâts de poison et être empoisonnée pendant 1 min. Si elle est déjà empoisonnée, elle subit à la place 1d6 dégâts supplémentaires.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 67
    }
  },
  {
    "id": "phi-interdit-sceller-la-cavite",
    "nom": "Sceller la cavité",
    "tradition": "interdit",
    "voie": null,
    "type": "attaque",
    "rang": 1,
    "conditions": null,
    "cible": "Une créature vivante de Gabarit 1 ou inférieur à portée courte",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Vous passez vos doigts sur votre visage en entonnant le sort. Effectuez un jet d’attaque d’Intellect contre la Force de la cible. Sur un succès, un volet de peau recouvre certaines parties du corps de la cible. Choisissez parmi les effets décrits ci-dessous. L’effet dure jusqu’à ce que la cible ou une autre créature utilise une action pour exciser la peau superflue avec une lame, ce qui inflige 1d6 dégâts à la cible. Sceller le nez et la bouche. La cible ne peut pas parler, lancer des sorts nécessitant la parole ni respirer. Elle risque de suffoquer (L’Ombre, p. 204). Sceller les yeux et les oreilles. La cible est aveuglée et assourdie. Sceller les parties génitales et l’anus. La cible est affaiblie. Lorsqu’elle est ainsi affaiblie, elle est aussi fatiguée et ralentie. La cible subit 2d6 dégâts au bout de 1d6 + 2 heures, puis à la fin de chaque heure, en raison de la pression qui s’accumule dans ses entrailles. Si la cible est neutralisée par ces dégâts, elle meurt tandis que sa vessie et ses intestins éclatent à l’intérieur de son corps. Effet secondaire. Vous devez effectuer un test de Force. En cas d’échec, vous êtes soumis à l’un des effets de ce sort, au choix du MJ.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": "La cible est soumise à deux des trois effets au lieu d’un.",
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 67
    }
  },
  {
    "id": "phi-interdit-fantasmes-grotesques",
    "nom": "Fantasmes grotesques",
    "tradition": "interdit",
    "voie": null,
    "type": "attaque",
    "rang": 2,
    "conditions": null,
    "cible": "Une créature vivante à portée courte",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Vous faites un geste grossier et immonde à l’intention de la cible, éveillant dans son esprit des images répugnantes et dérangeantes d’ordre sexuel. Effectuez un jet d’attaque d’Intellect contre la Volonté de la cible. En cas de succès, elle est étourdie pendant 1 min. Tant qu’elle est ainsi étourdie, la cible accorde 2 avantages aux jets d’attaque effectués contre elle. À la fin de chaque round, elle peut faire un test de Volonté avec 1 désavantage. Sur un succès, elle se débarrasse de l’affliction étourdi. En cas d’échec, la cible gagne 1 Folie.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": "La cible subit 1d3 dégâts à la fin de chaque round en raison des violences qu’elle inflige à ses organes sexuels.",
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 68
    }
  },
  {
    "id": "phi-interdit-visage-effroyable",
    "nom": "Visage effroyable",
    "tradition": "interdit",
    "voie": null,
    "type": "attaque",
    "rang": 2,
    "conditions": null,
    "cible": "Une créature à portée courte dans votre champ de vision et dépourvue du trait terrifiant",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Effectuez un jet d’attaque d’Intellect contre la Force de la cible. Sur un succès, la créature subit une transformation hideuse qui persiste 1 min. Jusqu’à la fin de l’effet, la créature possède le trait terrifiant. Vous et les membres de votre groupe que vous choisissez lorsque vous lancez ce sort êtes immunisés contre le trait terrifiant de cette créature.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": "Les autres créatures font des tests pour résister aux effets du trait terrifiant de la cible avec 3 désavantages.",
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 68
    }
  },
  {
    "id": "phi-interdit-organes-indociles",
    "nom": "Organes indociles",
    "tradition": "interdit",
    "voie": null,
    "type": "attaque",
    "rang": 3,
    "conditions": null,
    "cible": "Une créature vivante de chair et de sang située dans votre champ de vision et à portée moyenne",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Vous vous saisissez le ventre et tirez sur la peau. Effectuez un jet d’attaque d’Intellect contre la Force de la cible. En cas de succès, vous accordez aux organes de la cible une conscience malveillante et la capacité de bouger. Ils se tortillent alors pour tenter de se libérer. La cible subit 2d6 dégâts. A la fin de chaque round pendant 1 min, la cible doit réussir un jet de Force avec 1 désavantage ou subir 2d6 dégâts supplémentaires. Si elle est neutralisée à cause de ces dégâts, elle tombe à terre, subit des dégâts égaux à sa Santé et donne naissance à 1d6 monstres très petits (L’Ombre, p. 249) qui jouent au prochain tour disponible. Les monstres sont hostiles à toutes les autres créatures.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": "La cible subit 2d6 dégâts supplémentaires.",
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 68
    }
  },
  {
    "id": "phi-interdit-vivisection",
    "nom": "Vivisection",
    "tradition": "interdit",
    "voie": null,
    "type": "attaque",
    "rang": 3,
    "conditions": null,
    "cible": "Une créature située dans votre champ de vision et à portée moyenne",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Effectuez un jet d’attaque d’Intellect contre la Force de la cible. Sur un succès, la cible subit 5d6 dégâts à cause de lames invisibles qui traversent son corps. Si ces dégâts neutralisent la cible, elle meurt et tombe au sol, découpée en tranches bien nettes de 2 cm d’épaisseur et toute créature assistant à cet événement doit réussir un test de Volonté avec 1 désavantage ou gagner 1 Folie.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": "La cible subit 2d6 dégâts supplémentaires.",
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 68
    }
  },
  {
    "id": "phi-interdit-expulsion-spectaculaire",
    "nom": "Expulsion spectaculaire",
    "tradition": "interdit",
    "voie": null,
    "type": "attaque",
    "rang": 4,
    "conditions": null,
    "cible": "Jusqu’à trois créatures vivantes à portée courte.",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Des nausées intenses frappent les cibles. Chacune doit réussir un test de Force avec 2 désavantages ou subir 2d6 dégâts et cracher un vomi corrosif dans un cône de 3 m de long partant de sa bouche dans une direction aléatoire. Le vomi inflige 3d6 dégâts à tout ce qui se trouve dans la zone d’effet. Une créature qui devrait subir ces dégâts doit faire un test d’Agilité. Sur un échec, elle vomit aussi comme décrit ci-dessus, sur un succès elle subit simplement la moitié des dégâts. Après avoir vomi, une créature est étourdie pendant 1 round.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 68
    }
  },
  {
    "id": "phi-interdit-greffe-innommable",
    "nom": "Greffe innommable",
    "tradition": "interdit",
    "voie": null,
    "type": "utilitaire",
    "rang": 4,
    "conditions": "Vous devez disposez d’une partie de corps, comme un œil, un doigt, une main ou une jambe, prélevée sur une créature vivante encore en vie.",
    "cible": "Une créature à votre portée",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Vous mettez la partie du corps prélevée en contact avec l’endroit où elle se devrait se trouver sur le corps de la cible. Si cette partie de corps ne manque pas à cible, vous devez lui retirer la partie appropriée pour que le sort fasse effet. Si vous vous concentrez pendant 1 min, pendant laquelle vous devez maintenir le contact avec la cible, vous greffez la partie au corps, permettant à la cible de l’utiliser pleinement. Si la partie du corps greffée dispose de caractéristiques spéciales, comme des griffes, la capacité de voir dans l’obscurité, etc. la cible en bénéficie. La cible gagne 1 Corruption. La créature sur laquelle la partie du corps a été prélevée reçoit toujours les informations perçues par cette partie, de sorte qu’elle peut ressentir ce que ressent une main greffée ou voir ce que voit un œil greffé. Bien que cette extension de la perception sensorielle puisse avoir divers avantages, elle provoque une grande détresse mentale chez la créature sur laquelle la partie a été prélevée et chez la créature qui a reçu la greffe. Chaque fois que l’une des deux créatures termine un repos, elle doit réussir un jet de Volonté avec 1 désavantage ou gagner 1d3 Folie. Une fois qu’une créature a terminé trois repos, cet effet prend fin pour elle. Si la créature sur laquelle vous avez prélevé la partie du corps meurt, lancez un d6. Sur un 1–3, greffe meurt au bout de 1d3 min.",
    "declenche": null,
    "sacrifice": "Vous pouvez utiliser une action et dépenser une utilisation de ce sort pour lancer le sort désossage (L’Ombre, p. 131).",
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 68
    }
  },
  {
    "id": "phi-interdit-conferer-de-la-corruption",
    "nom": "Conférer de la corruption",
    "tradition": "interdit",
    "voie": null,
    "type": "attaque",
    "rang": 5,
    "conditions": null,
    "cible": "Jusqu’à trois créatures vivantes à portée courte.",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Vous fouillez dans le corps de la cible et réveillez la nature démoniaque de son âme. Chaque cible doit réussir un jet de Volonté avec 1 désavantage ou gagner 1d6 Corruption. Une cible qui gagne 3 Corruption ou plus obtient automatiquement une marque des ténèbres (L’Ombre, p. 36). Une cible qui gagne ainsi de la Corruption est également contrainte pour un nombre de rounds égal à son total de Corruption. Si une cible contrainte est neutralisée, elle meurt et son âme sort de son corps pour devenir un démon (L’Ombre, p.228) de même Gabarit qu’elle. Le démon peut jouer au prochain tour disponible et se montre hostile envers toutes les créatures autres que vous.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 68
    }
  },
  {
    "id": "phi-interdit-crochet-de-l-ame",
    "nom": "Crochet de l’âme",
    "tradition": "interdit",
    "voie": null,
    "type": "attaque",
    "rang": 5,
    "conditions": null,
    "cible": "Une créature vivante et mortelle dans votre champ de vision à portée moyenne.",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Vous tendez la main et recroquevillez vos doigts en forme de crochets. Effectuez un jet d’attaque d’Intellect contre la Volonté de la cible. Vous effectuez le test avec 3 désavantages contre une cible ayant une valeur de Santé de 50 ou plus. Sur un succès, la cible gagne 2d6 Folie. Si ce gain rend la cible démente, vous arrachez son âme de son corps, la tuant instantanément et transformant l’âme en une ombre (L’Ombre, p. 252) qui apparaît à l’intérieur d’un espace dégagé situé à moins d’un mètre de la cible. L’ombre peut jouer au prochain tour disponible et se montre hostile envers toutes les créatures autres que vous. Si la cible reste en vie, elle est contrainte pendant un nombre de rounds égal à sa valeur de Folie. Lorsqu’elle est contrainte de cette façon, elle ne peut pas s’éloigner volontairement à plus de 20 m de vous. Si elle est déplacée de force au-delà de cette distance, elle tombe à terre et devient inconsciente jusqu’à ce qu’elle soit à nouveau dans un rayon de 20 m autour de vous. Lorsque la cible se débarrasse de l’affliction contraint, elle gagne 1 Corruption.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": "La cible gagne 1d6 Folie supplémentaire.",
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 68
    }
  },
  {
    "id": "phi-interdit-boue-pestilentielle",
    "nom": "Boue pestilentielle",
    "tradition": "interdit",
    "voie": null,
    "type": "attaque",
    "rang": 6,
    "conditions": null,
    "cible": "Une créature vivante à portée moyenne",
    "zone": null,
    "duree": "1 h",
    "dureeNorm": {
      "type": "heures",
      "n": 1
    },
    "effet": "Une odeur nauséabonde émane de votre corps. Effectuez un jet d’attaque d’Intellect contre la Force de la cible. Sur un succès, la cible est vulnérable pendant 1 round tandis qu’une rivière d’immondices s’écoule de sa bouche et de son anus, se répandant sur le sol jusqu’à atteindre un rayon de 10 m. La zone d’immondices est un terrain difficile. Lorsqu’une créature se trouvant dedans subit des dégâts, elle doit réussir un test d’Agilité ou tomber à terre. Toute créature vivante qui doit respirer et se trouve dans la zone ou à moins de 10 m de celle-ci est affaiblie tant qu’elle reste à cette distance. De plus, à la fin de chaque round, chaque créature vivante qui respire affectée par ce sort doit réussir un test de Force avec 2 désavantages ou vomir au point d’être étourdie jusqu’à la fin du prochain round. Vous êtes immunisé contre les effets de votre utilisation de ce sort.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 69
    }
  },
  {
    "id": "phi-interdit-separation-de-l-ame-et-de-la-chair",
    "nom": "Séparation de l’âme et de la chair",
    "tradition": "interdit",
    "voie": null,
    "type": "attaque",
    "rang": 6,
    "conditions": null,
    "cible": "Une créature vivante et mortelle à portée moyenne",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Des filaments de ténèbres jaillissent de votre main et volent vers la cible. Effectuez un jet d’attaque d’Intellect contre la Volonté de la cible. Sur un succès, les ténèbres enveloppent la cible, qui subit 10d6 dégâts. Si les dégâts neutralisent la cible, son âme se détache de la chair et devient une âme en peine (voir p. 133). La créature meurt et l’âme en peine joue au prochain tour disponible. Elle est hostile envers toutes les créatures.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": "La cible subit 4d6 dégâts supplémentaires.",
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 69
    }
  },
  {
    "id": "phi-interdit-profaner",
    "nom": "Profaner",
    "tradition": "interdit",
    "voie": null,
    "type": "utilitaire",
    "rang": 7,
    "conditions": null,
    "cible": null,
    "zone": "Sphère de 100 m de rayon centrée sur un point de votre champ de vision à portée longue",
    "duree": "24 h",
    "dureeNorm": {
      "type": "heures",
      "n": 24
    },
    "effet": "Une brume jaune nauséabonde se répand dans la zone et y reste, l’obscurcissant partiellement pendant toute la durée du sort. Les créatures situées dedans ne peuvent pas soigner les dégâts et font leurs tests pour résister à la Folie avec 3 désavantages. Si une créature passe 1 h ou plus dans la zone, elle doit réussir un test de Force avec 3 désavantages ou être malade. Lorsqu’elle est ainsi malade, elle subit des dégâts doublés, quelle que soit leur origine. Une créature peut se débarrasser de l’affliction malade en réussissant un test de Force avec 3 désavantages lorsqu’elle termine un repos en dehors de la zone du sort. Tous les esprits, morts-vivants, démons et créatures dotées de Corruption effectuent leurs test et jets d’attaque avec 2 avantages et gagnent un bonus de +10 à la Santé tant qu’ils se trouvent dans la zone d’effet.",
    "declenche": null,
    "sacrifice": null,
    "permanence": "Vous devez lancer le sort sur la même zone chaque jour pendant 1 mois et 1 jour.",
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 69
    }
  },
  {
    "id": "phi-interdit-pollution",
    "nom": "Pollution",
    "tradition": "interdit",
    "voie": null,
    "type": "attaque",
    "rang": 8,
    "conditions": null,
    "cible": null,
    "zone": "Cube de 100 m d’arête, partant d’un point situé à portée extrême",
    "duree": "1 h",
    "dureeNorm": {
      "type": "heures",
      "n": 1
    },
    "effet": "Une épaisse fumée nocive envahit la zone et y reste pendant toute la durée du sort. Elle obscurcit fortement sa zone et, à la fin de chaque round, cette zone dérive de 1d6 m dans la direction de votre choix. La fumée étant plus lourde que l’air, elle s’enfonce dans les fissures du sol. Lorsqu’elle apparaît et à la fin de chaque round suivant, toutes les plantes de la zone subissent 3d6 dégâts et tous les bâtiments et objets de la zone subissent 1d6 dégâts. Les créatures vivantes dans la zone doivent faire un test de Force avec 3 désavantages. L’effet d’un échec dépend du nombre d’échecs obtenus jusqu’à présent. Échecs 1 2 Effet La créature subit un malus de –2d6 à la Santé qui persiste jusqu’à ce qu’elle termine un repos. La créature est fatiguée et ralentie. 3 Le malus de Santé empire de 2d6. 4 La créature est affaiblie et gagne 1d6 Folie. 5+ Le malus de Santé empire de 2d6.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 69
    }
  },
  {
    "id": "phi-interdit-ruine-absolue",
    "nom": "Ruine absolue",
    "tradition": "interdit",
    "voie": null,
    "type": "attaque",
    "rang": 9,
    "conditions": null,
    "cible": "Une créature vivante dans votre champ de vision à portée moyenne",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "La cible est immobilisée pendant 1 round. Si la cible est aveuglée, vous lui retirez cette affliction. L’image de quelqu’un ou de quelque chose que la cible aime apparaît à l’intérieur d’un espace dégagé situé à votre portée. Le sort donne l’impression que le sujet est tué ou détruit d’une manière graphique et abjecte, puis que ses restes tombent sur le sol sous l’espace. Le sort intensifie la réaction émotionnelle de la cible, l’obligeant à faire un test de Volonté avec 3 désavantages. Elle gagne 1d6 Folie sur un succès, ou 3d6 Folie sur un échec. Si ce gain la rend démente, une lame apparaît dans sa main et elle s’en sert pour se trancher la gorge, ce qui lui inflige des dégâts égaux à sa Santé.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 69
    }
  },
  {
    "id": "phi-interdit-extinction",
    "nom": "Extinction",
    "tradition": "interdit",
    "voie": null,
    "type": "attaque",
    "rang": 10,
    "conditions": null,
    "cible": null,
    "zone": "Sphère d’un rayon de 15 km centrée sur un point de votre champ de vision",
    "duree": null,
    "dureeNorm": null,
    "effet": "Chaque créature âgée de 12 ans ou moins subit des dégâts égaux à sa Santé. Toute créature âgée de plus de 12 ans devient stérile. Effet secondaire. Gain de 2d6 Corruption. Effectuez un test de Volonté avec 4 désavantages. En cas d’échec, vous gagnez 1d6 Corruption et 4d6 Folie supplémentaires.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 69
    }
  },
  {
    "id": "phi-invocation-invocationd-un-monstre-tres-petit",
    "nom": "Invocationd’un monstre très petit",
    "tradition": "invocation",
    "voie": null,
    "type": "utilitaire",
    "rang": 0,
    "conditions": null,
    "cible": null,
    "zone": "Cube de 1 m d’arête, partant d’un point situé à portée courte",
    "duree": "1 min ; voir l’effet",
    "dureeNorm": {
      "type": "autre",
      "texte": "1 min ; voir l’effet"
    },
    "effet": "Un monstre très petit contraint (L’Ombre, p. 249) apparaît sur une surface solide au sein de la zone et y reste pour la durée du sort ou jusqu’à ce qu’il soit neutralisé.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 70
    }
  },
  {
    "id": "phi-invocation-explosion-d-energie",
    "nom": "Explosion d’énergie",
    "tradition": "invocation",
    "voie": null,
    "type": "attaque",
    "rang": 0,
    "conditions": null,
    "cible": null,
    "zone": "Une sphère de 1 m de rayon centrée sur un point à portée courte",
    "duree": null,
    "dureeNorm": null,
    "effet": "Une énergie crépitante explose dans la zone, infligeant 1d6 dégâts à tout ce qui s’y trouve. Toute créature dans cette zone doit effectuer un test d’Agilité. Elle ne subit que la moitié des dégâts sur un succès.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 70
    }
  },
  {
    "id": "phi-invocation-invocation-de-serviteur",
    "nom": "Invocation de serviteur",
    "tradition": "invocation",
    "voie": null,
    "type": "utilitaire",
    "rang": 1,
    "conditions": null,
    "cible": null,
    "zone": "Un cube de 1 m d’arête partant d’un point à votre portée",
    "duree": "1 h ; voir l’effet",
    "dureeNorm": {
      "type": "autre",
      "texte": "1 h ; voir l’effet"
    },
    "effet": "Un serviteur sans visage (voir p. 143) apparaît sur une surface solide au sein de la zone et y reste pour la durée du sort ou jusqu’à ce qu’il soit neutralisé. Il peut accomplir des tâches banales, comme cuisiner, nettoyer, plier le linge, monter ou démonter le camp, etc. Il obéit à vos ordres oraux, effectue son tour lorsque vous le décidez et fait de son mieux pour vous obéir.",
    "declenche": null,
    "sacrifice": "Vous pouvez utiliser une action et dépenser une utilisation de ce sort pour soigner une créature artificielle que vous avez créée avec un sort d’Invocation d’un montant de 1d6 dégâts.",
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 70
    }
  },
  {
    "id": "phi-invocation-poignards-volants",
    "nom": "Poignards volants",
    "tradition": "invocation",
    "voie": null,
    "type": "attaque",
    "rang": 1,
    "conditions": null,
    "cible": null,
    "zone": "Cube de 2 m d’arête partant d’un point à portée courte",
    "duree": "1 min",
    "dureeNorm": {
      "type": "minutes",
      "n": 1
    },
    "effet": "Des poignards volants apparaissent et volent à l’intérieur de la zone pendant la durée du sort. Ils disparaissent à la fin de celui-ci. Toute créature se trouvant dans la zone ou y pénétrant doit réussir un test d’Agilité ou subir 1d6 dégâts. Une créature ne fait ce jet qu’une fois par round et par utilisation de ce sort, quel que soit le nombre de fois où elle entre dans la zone d’effet. Vous pouvez utiliser une action, ou une action déclenchée à votre tour, pour déplacer les poignards volants d’au maximum 5 m dans n’importe quelle direction.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 70
    }
  },
  {
    "id": "phi-invocation-brins-collants",
    "nom": "Brins collants",
    "tradition": "invocation",
    "voie": null,
    "type": "attaque",
    "rang": 2,
    "conditions": null,
    "cible": null,
    "zone": "Un cube de 5 m d’arête, partant d’un point à portée moyenne ; voir l’effet",
    "duree": "Voir l’effet",
    "dureeNorm": {
      "type": "autre",
      "texte": "Voir l’effet"
    },
    "effet": "Des brins épais et collants s’étendent dans la zone d’effet. Chaque créature à l’intérieur doit réussir un test d’Agilité avec 1 désavantage ou être immobilisée pendant 1 min. Une créature peut utiliser une action pour faire un test de Force. Sur un succès, elle se débarrasse de l’affliction immobilisé. Si la zone où apparaissent les fils touche au moins deux surfaces solides, parallèles ou perpendiculaires l’une à l’autre, le sort dure 1 min. Sinon, les fils qui n’immobilisent pas une créature disparaissent lorsqu’ils sont brisés. Si une créature se déplace dans la zone alors qu’il reste des fils, elle doit faire un test d’Agilité quand elle entre dedans ou quand elle se déplace d’un point à un autre à l’intérieur. Une créature se déplace normalement en cas de succès. Sur un échec, elle est immobilisée, comme décrit précédemment. Une créature qui se déplace seulement de 1 m dans la zone lors de son tour effectue le test avec 3 avantages. Les flammes qui touchent les brins les détruisent instantanément et infligent 1d6 dégâts à tout ce qui se trouve dans la zone qu’ils occupent.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 70
    }
  },
  {
    "id": "phi-invocation-creation",
    "nom": "Création",
    "tradition": "invocation",
    "voie": null,
    "type": "utilitaire",
    "rang": 2,
    "conditions": null,
    "cible": null,
    "zone": "Un cube de 1 m d’arête partant d’un point à votre portée",
    "duree": "Voir l’effet",
    "dureeNorm": {
      "type": "autre",
      "texte": "Voir l’effet"
    },
    "effet": "Vous remplissez la zone, ou une partie de celle-ci, de matière. (Une matière comestible fournit de la nourriture comme s’il s’agissait de la vraie matière.) La matière reste pour une période basée sur sa composition, comme indiqué dans le tableau suivant. Ensuite, elle disparaît si elle ne s’est pas déjà dissipée et n’a pas été consommée. La matière peut prendre n’importe quelle forme, mais elle ne peut pas comporter de parties mobiles. Vous pouvez, par exemple, lancer ce sort pour créer une épée de fer ou remplir de bière tous les récipients de la zone ou encore envelopper la zone d’un épais brouillard. Vous pouvez créer un bouchon pour réparer temporairement un trou dans une digue ou sceller un passage pour bloquer des poursuivants. Matériau (exemples) Durée Brouillard ou vapeur Liquide, non magique et non toxique (eau, bière, tord-boyaux) Bois, chair ou autres matières organiques (bois de construction, bois de chauffage, nourriture) Objet en pierre ordinaire (statue, barrière) Objet en métal commun (épée, masse) 8 h ou jusqu’à dispersion par le vent. Le brouillard s’étend de 1 m dans toutes les directions à la fin de chaque round jusqu’à ce qu’il remplisse un cube de 10 m d’arête. La zone embrumée est fortement obscurcie. 4 h, mais s’il n’est pas dans un récipient, il s’écoule dans toutes les directions. 1 h 10 min 1 min Objet en métal précieux (couronne en or) 1 round",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 70
    }
  },
  {
    "id": "phi-invocation-cage-de-fer",
    "nom": "Cage de fer",
    "tradition": "invocation",
    "voie": null,
    "type": "attaque",
    "rang": 3,
    "conditions": null,
    "cible": null,
    "zone": "Cube de 4 m d’arête, partant d’un point à portée moyenne",
    "duree": "1 h ; voir l’effet",
    "dureeNorm": {
      "type": "autre",
      "texte": "1 h ; voir l’effet"
    },
    "effet": "Une cage en fer enferme complètement la zone d’effet. Toute créature présente en son sein peut tenter de s’échapper en effectuant un test d’Agilité avec 1 désavantage. Sur un succès, la créature gagne l’espace dégagé le plus proche à l’extérieur de la cage et ne peut pas se déplacer lors de son prochain tour. La cage reste en place pendant 1 h ou jusqu’à ce qu’elle soit détruite. Ses barreaux sont suffisamment rapprochés pour empêcher une créature de Gabarit 1/2 ou plus de se glisser entre eux. Chaque section d’un mètre carré de la cage a une Défense de 5 et une Santé de 30.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 71
    }
  },
  {
    "id": "phi-invocation-invocation-d-un-monstre-superieur",
    "nom": "Invocation d’un monstre supérieur",
    "tradition": "invocation",
    "voie": null,
    "type": "utilitaire",
    "rang": 3,
    "conditions": null,
    "cible": null,
    "zone": "Cube de 2 m d’arête, partant d’un point situé à portée moyenne",
    "duree": "1 min ; voir l’effet",
    "dureeNorm": {
      "type": "autre",
      "texte": "1 min ; voir l’effet"
    },
    "effet": "Un monstre moyen contraint ou deux petits monstres contraints (L’Ombre, p. 248) apparaissent dans la zone et y restent pour la durée du sort ou jusqu’à ce qu’ils soient neutralisés. Vous pouvez accorder l’un des avantages suivants aux créatures créées par ce sort : • Le trait volant • +5 Santé et le trait grimpeur ou nageur • +3 Santé et le trait effrayant • Le trait terrifiant",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 71
    }
  },
  {
    "id": "phi-invocation-foret-de-pieux",
    "nom": "Forêt de pieux",
    "tradition": "invocation",
    "voie": null,
    "type": "attaque",
    "rang": 4,
    "conditions": null,
    "cible": null,
    "zone": "Cube de 8 m d’arête, partant d’un point à portée moyenne",
    "duree": "1 min",
    "dureeNorm": {
      "type": "minutes",
      "n": 1
    },
    "effet": "Un amas de pieux de fer, de 8 m de long chacun, se forme à l’intérieur de la zone et reste en place pendant toute la durée du sort. Toute créature se trouvant dans la zone lorsque vous lancez le sort doit réussir un test d’Agilité avec 1 désavantage ou se faire empaler sur un pieu. Elle subit 3d6 dégâts et reste immobilisée jusqu’à la fin du sort . La destruction du pieu empalant une créature supprime l’affliction immobilisé. Un pieu a une Défense de 5 et une Santé de 10. Ils fournissent un abri à tout ce qui se trouve dans la zone et derrière elle. Une créature de Gabarit 1 ou moins peut se faufiler en toute sécurité dans la zone d’effet. Les créatures plus grandes doivent détruire les pieux pour pouvoir se déplacer. En outre, une créature peut grimper sur un côté de la zone et la traverser par au-dessus, s’il reste assez de place pour ce faire.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 71
    }
  },
  {
    "id": "phi-invocation-invocation-d-objets",
    "nom": "Invocation d’objets",
    "tradition": "invocation",
    "voie": null,
    "type": "utilitaire",
    "rang": 4,
    "conditions": null,
    "cible": null,
    "zone": "Un cube de 3 m d’arête se manifestant à partir d’un point à votre portée",
    "duree": "Jusqu’à ce que vous terminiez un repos",
    "dureeNorm": {
      "type": "autre",
      "texte": "Jusqu’à ce que vous terminiez un repos"
    },
    "effet": "Vous faites apparaître des objets à l’intérieur de la zone d’effet. Ils persistent pendant toute la durée du sort. Vous pouvez choisir n’importe quels objets ordinaires, à condition que leur valeur totale ne dépasse pas 10 co. Ce sort ne peut pas être utilisé pour créer des objets enchantés, des potions, des objets alchimiques ou des incantations. Bien que les objets soient fonctionnels, ils n’ont pas de valeur réelle et ne peuvent pas être vendus.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 71
    }
  },
  {
    "id": "phi-invocation-invocation-de-transport",
    "nom": "Invocation de transport",
    "tradition": "invocation",
    "voie": null,
    "type": "utilitaire",
    "rang": 5,
    "conditions": null,
    "cible": null,
    "zone": "Cube de 10 m d’arête, partant d’un point à portée moyenne",
    "duree": "12 h ; voir l’effet",
    "dureeNorm": {
      "type": "autre",
      "texte": "12 h ; voir l’effet"
    },
    "effet": "Un véhicule apparaît sur une surface solide ou liquide à l’intérieur de la zone d’effet. Si vous avez choisi une surface solide, il s’agit d’une calèche tirée par quatre chevaux (L’Ombre, p. 252). Si vous avez choisi une surface liquide, il s’agit d’un bateau. Le véhicule reste pendant toute la durée du sort ou jusqu’à ce qu’il soit détruit, auquel cas il disparaît dans un nuage d’étincelles. Les deux véhicules sont des objets de Gabarit 6 avec 100 Santé, capables de contenir des créatures et des objets d’un Gabarit total de 20 au maximum. Leur Vitesse maximale est de 20 (accélération 4/décélération 2) en combat ou de 45 km/h hors combat. Ils se déplacent selon vos instructions (nul besoin de faire une action) et obéissent au dernier ordre donné jusqu’à ce que vous leur en donniez un nouveau.",
    "declenche": null,
    "sacrifice": "Vous pouvez utiliser une action et dépenser une utilisation de ce sort pour lancer le sort invocation de grand monstre (L’Ombre, p. 132).",
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 71
    }
  },
  {
    "id": "phi-invocation-traversee",
    "nom": "Traversée",
    "tradition": "invocation",
    "voie": null,
    "type": "utilitaire",
    "rang": 5,
    "conditions": null,
    "cible": "Point d’une surface solide ou liquide à portée longue",
    "zone": null,
    "duree": "1 h",
    "dureeNorm": {
      "type": "heures",
      "n": 1
    },
    "effet": "Vous ouvrez un passage dans la surface qui contient la cible. Il se compose de 60 cubes, d’un mètre d’arête chacun, que vous pouvez disposer comme vous le souhaitez pour créer un chemin. Il reste pendant la durée du sort. Lorsque le sort prend fin, le passage disparaît et redevient solide ou liquide. Si vous avez créé un espace dans une surface solide, tous les objets qui se trouvent dedans à la fin du sort fusionnent avec la substance solide ou liquide. Une créature dans une telle situation doit faire un test d’Agilité avec 3 désavantages. Sur un succès, elle subit 3d6 dégâts et sort dans l’espace dégagé le plus proche de la zone d’effet. Sur un échec, elle subit des dégâts égaux à sa Santé tandis qu’elle fusionne avec la substance.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 71
    }
  },
  {
    "id": "phi-invocation-invocation-de-section",
    "nom": "Invocation de section",
    "tradition": "invocation",
    "voie": null,
    "type": "utilitaire",
    "rang": 6,
    "conditions": null,
    "cible": "Un cube de 10 m d’arête, partant d’un point à portée longue",
    "zone": null,
    "duree": "8 h ; voir l’effet",
    "dureeNorm": {
      "type": "autre",
      "texte": "8 h ; voir l’effet"
    },
    "effet": "Huit vétérans (L’Ombre, p. 264) apparaissent dans la zone d’effet. Ils existent pour la durée du sort seulement. Si un vétéran invoqué par ce sort est neutralisé, il disparaît. Les vétérans peuvent avoir l’apparence de votre choix. Ils se montrent amicaux envers vous et obéissent à vos ordres, même si c’est suicidaire. À votre tour, vous pouvez utiliser une action déclenchée pour percevoir brièvement les environs comme si vous occupiez l’espace occupé par un vétéran, à condition d’être à moins de 1,5 km de lui. Vous pouvez lui donner un ordre lorsque vous percevez ainsi les choses depuis son espace. Vos sens reviennent dans votre corps lorsque vous avez terminé votre tour.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 71
    }
  },
  {
    "id": "phi-invocation-simulacre",
    "nom": "Simulacre",
    "tradition": "invocation",
    "voie": null,
    "type": "utilitaire",
    "rang": 6,
    "conditions": "Vous devez avoir un miroir en argent d’une valeur de 1 co",
    "cible": null,
    "zone": "Un cube suffisamment grand pour accueillir une créature de votre Gabarit, partant d’un point à votre portée",
    "duree": "Voir l’effet",
    "dureeNorm": {
      "type": "autre",
      "texte": "Voir l’effet"
    },
    "effet": "Le miroir disparaît et une copie nue de vous-même apparaît dans la zone d’effet. Votre conscience se déplace dans cette copie de vous, où elle reste jusqu’à ce que le corps créé soit neutralisé, ce qui met fin au sort et fait disparaître la copie dans une gerbe d’étincelles. La copie utilise tous vos attributs et caractéristiques, à l’exception de la Santé, qui est égale à la moitié de votre valeur de Santé normale. En revanche, à sa formation, elle n’a aucun des dégâts que votre corps réel a éventuellement subis. La copie peut utiliser tous vos talents et traits et a accès à tous les sorts que vous avez appris. Au final, vous créez un deuxième vous (sans, bien sûr, vos vêtements et autres possessions). Tant que votre conscience occupe la copie, votre corps d’origine est inconscient. Si vous vous trouvez à moins de 1,5 km de votre corps d’origine, vous pouvez utiliser une action pour déplacer votre conscience de la copie à votre corps d’origine et vice versa. Le corps que votre conscience quitte devient inconscient jusqu’à ce que vous y reveniez. Lorsque votre conscience se déplace de cette façon, vous devenez vulnérable pendant 1 min. Lorsque vous transférez votre conscience, vous laissez derrière vous les dégâts subis et les marques des ténèbres gagnées par le corps, mais vous emportez avec vous Folie, Corruption et utilisations de sorts restantes. Si votre conscience occupe votre copie et que cette dernière meurt, votre conscience retourne infailliblement dans votre corps d’origine ou dans la copie la plus proche. Votre conscience désincarnée se déplace à une vitesse de 15 km/h. Elle ne peut pas utiliser d’actions, ne perçoit pas son environnement, est immunisée contre tous les dégâts et effets et peut se déplacer à travers des objets solides. Vous gagnez 1 Folie par heure pendant laquelle votre conscience reste à l’extérieur d’un corps. Si cela vous rend dément, votre conscience vole en éclats et ne revient jamais dans votre corps abandonné. Si votre corps d’origine meurt, la copie occupée par votre conscience devient votre nouveau corps permanent. Vous êtes affaibli lorsque votre conscience occupe une copie de votre corps et se trouve à portée courte d’une autre de vos copies. Lorsque vous avez fini de lancer le sort, vous devez réussir un test de Volonté avec 3 désavantages ou recevoir 1d3 Folie.",
    "declenche": null,
    "sacrifice": "Vous pouvez utiliser une action et dépenser une utilisation de ce sort pour permettre à votre copie de soigner tous ses dégâts.",
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 72
    }
  },
  {
    "id": "phi-invocation-invocation-de-monstre-titanesque",
    "nom": "Invocation de monstre titanesque",
    "tradition": "invocation",
    "voie": null,
    "type": "utilitaire",
    "rang": 7,
    "conditions": null,
    "cible": null,
    "zone": "Cube de 5 m d’arête partant d’un point à portée moyenne",
    "duree": "1 min ; voir l’effet",
    "dureeNorm": {
      "type": "autre",
      "texte": "1 min ; voir l’effet"
    },
    "effet": "Un monstre titanesque contraint (voir p. 142) apparaît sur une surface solide au sein de la zone et y reste pour la durée du sort ou jusqu’à ce qu’il soit neutralisé.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 72
    }
  },
  {
    "id": "phi-invocation-puissante-forteresse",
    "nom": "Puissante forteresse",
    "tradition": "invocation",
    "voie": null,
    "type": "utilitaire",
    "rang": 8,
    "conditions": null,
    "cible": null,
    "zone": "Cube de 100 m d’arête, reposant sur une surface solide et provenant d’un point situé au maximum à une distance extrême.",
    "duree": "24 h",
    "dureeNorm": {
      "type": "heures",
      "n": 24
    },
    "effet": "Lorsque vous lancez ce sort, vous devez vous concentrer pendant 1 h. Lorsque vous avez terminé, une forteresse apparaît sur une surface solide de la zone et reste en place pendant toute la durée du sort. Elle est en pierre et se compose de trois tourelles reliées par trois murs, créant un espace triangulaire entre elles. À l’intérieur se trouvent une tour centrale, une écurie et un atelier. Vous décidez des dimensions exactes des éléments de la structure, mais aucun ne peut dépasser de la zone d’effet. Vous pouvez placer autant de portes et de fenêtres que vous le souhaitez dans la structure et diviser la tour centrale en autant d’étages et de pièces que vous le souhaitez. Vous pouvez également désigner une fonction aux pièces, qui sont alors meublées en conséquence. Par exemple, une chambre à coucher comporte un lit, une table, des bougies et une cheminée, tandis qu’une salle à manger possède des tables et des chaises. Vous pouvez également ajouter des décorations et d’autres détails cosmétiques. La forteresse fournit de la nourriture et des boissons de toutes sortes, en quantité suffisante pour accueillir une centaine de personnes. De plus, la structure crée un serviteur sans visage (voir p. 143) qui obéit à vos ordres ou à ceux de toute créature à laquelle il est assigné pour chaque groupe de cinq créatures à l’intérieur de la forteresse. Effet secondaire. Effectuez un test de Force avec 4 désavantages. Sur un succès, vous êtes fatigué jusqu’à ce que vous terminiez un repos. Si vous êtes déjà fatigué, vous subissez un malus de –3d6 à la Santé. En cas d’échec, vous subissez un malus égal à la moitié de votre Santé pendant 1 semaine et 1 jour. Si le total de votre jet est inférieur ou égal à 0, vous subissez un malus égal à votre valeur de Santé et vous mourez.",
    "declenche": null,
    "sacrifice": "Vous pouvez utiliser une action et dépenser une utilisation de ce sort pour en prolonger la durée de 24 h.",
    "permanence": "Vous devez prolonger la durée du sort tous les jours pendant 1 an et 1 jour.",
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 72
    }
  },
  {
    "id": "phi-invocation-invocation-d-une-horde-monstrueuse",
    "nom": "Invocation d’une horde monstrueuse",
    "tradition": "invocation",
    "voie": null,
    "type": "utilitaire",
    "rang": 9,
    "conditions": null,
    "cible": null,
    "zone": "Cube de 10 m d’arête, partant d’un point à portée extrême",
    "duree": "8 h",
    "dureeNorm": {
      "type": "heures",
      "n": 8
    },
    "effet": "Neuf troupes contraintes de monstres moyens (voir p. 143) apparaissent sur les surfaces solides à l’intérieur de la zone et restent pendant toute la durée du sort. Si une troupe est neutralisée, elle utilise le trait Dispersion. Les créatures qui apparaissent alors sont également contraintes. Les créatures individuelles qui composent la troupes disparaissent lorsqu’elles sont neutralisées.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 72
    }
  },
  {
    "id": "phi-invocation-invocation-ultime",
    "nom": "Invocation ultime",
    "tradition": "invocation",
    "voie": null,
    "type": "utilitaire",
    "rang": 10,
    "conditions": null,
    "cible": null,
    "zone": "Un cube de 50 m d’arête partant d’un point à votre portée",
    "duree": "Permanente",
    "dureeNorm": {
      "type": "autre",
      "texte": "Permanente"
    },
    "effet": "Lorsque vous lancez ce sort, vous devez vous concentrer pendant 8 h. À la fin de chaque heure, vous devez réussir un test de Volonté ou recevoir 1 Folie. Si vous vous concentrez pendant les 8 h, vous invoquez une créature ou un objet à l’intérieur de la zone, à condition qu’elle soit assez grande pour son Gabarit. Vous pouvez invoquer n’importe quelle créature de difficulté 1 000 ou moins ou n’importe quel objet d’une valeur de 10 000 co ou moins. La créature ou l’objet est réel et demeure jusqu’à ce qu’il soit tué ou détruit. Effet secondaire. Recevez 1d6 Folie puis faites un test de Force avec 5 désavantages. En cas d’échec, vous subissez 10d6 dégâts. De plus, vous subissez un malus de –1d6 à la Puissance et êtes fatigué pendant 1 semaine et 1 jour. Si ces dégâts vous neutralisent, vous mourez et votre corps s’évapore sous forme de volutes d’énergie magique.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 72
    }
  },
  {
    "id": "phi-malediction-echec",
    "nom": "Échec",
    "tradition": "malediction",
    "voie": null,
    "type": "attaque",
    "rang": 0,
    "conditions": null,
    "cible": "Une créature à portée courte qui peut vous voir",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Effectuez un jet d’attaque d’Intellect contre celui de la cible. Sur un succès, la créature est maudite pendant 1 min. Lorsqu’une créature maudite par ce sort obtient un succès sur un test ou un jet d’attaque et que vous êtes à portée courte, vous pouvez utiliser une action déclenchée pour mettre fin au sort et transformer son succès en échec.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": "Lorsque vous utilisez une action déclenchée pour transformer le succès en échec, lancez un d6. Sur un 4 ou plus, le sort ne prend pas fin.",
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 73
    }
  },
  {
    "id": "phi-malediction-paroles-deformees",
    "nom": "Paroles déformées",
    "tradition": "malediction",
    "voie": null,
    "type": "attaque",
    "rang": 0,
    "conditions": null,
    "cible": "Une créature vivante située dans votre champ de vision à portée courte",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Effectuez un jet d’attaque d’Intellect contre la Volonté de la cible. Sur un succès, la créature est maudite aussi longtemps que vous vous concentrez, jusqu’à 1 min. Lorsqu’elle est ainsi maudite, elle ne peut pas dire la vérité et doit mentir chaque fois qu’elle parle.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": "La malédiction dure 1 min sans nécessiter de concentration.",
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 73
    }
  },
  {
    "id": "phi-malediction-insomnie",
    "nom": "Insomnie",
    "tradition": "malediction",
    "voie": null,
    "type": "attaque",
    "rang": 1,
    "conditions": null,
    "cible": "Une créature vivante située dans votre champ de vision à portée courte",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Effectuez un jet d’attaque d’Intellect contre la Force de la cible. Sur un succès, cette dernière est immunisée contre l’affliction endormi pendant 1d6 jours. Une cible qui ne dort pas est soumise aux effets de la privation (L’Ombre, p. 202).",
    "declenche": null,
    "sacrifice": "Vous pouvez utiliser une action et dépenser une utilisation de ce sort pour lancer le sort maléfice (L’Ombre, p. 133).",
    "permanence": null,
    "jet20": "La malédiction dure 3d6 jours ou jusqu’à ce que vous la leviez.",
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 73
    }
  },
  {
    "id": "phi-malediction-rire-dement",
    "nom": "Rire dément",
    "tradition": "malediction",
    "voie": null,
    "type": "attaque",
    "rang": 1,
    "conditions": null,
    "cible": "Une créature à portée courte qui peut vous voir",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Effectuez un jet d’attaque d’Intellect contre la Volonté de la cible. Sur un succès, la créature cumule 1 Folie et se retrouve maudite pendant 1 min. Tant qu’elle est ainsi maudite, elle crie et hurle de rire, ce qui l’étourdit. À la fin de chaque round, elle peut effectuer un test de Volonté avec 1 désavantage. Elle se débarrasse de l’affliction étourdi pendant 1 round en cas de succès.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": "La créature visée effectue le test avec 2 désavantages.",
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 73
    }
  },
  {
    "id": "phi-malediction-malediction-de-la-main-d-emeraude",
    "nom": "Malédiction de la main d’émeraude",
    "tradition": "malediction",
    "voie": null,
    "type": "attaque",
    "rang": 2,
    "conditions": null,
    "cible": "Une créature à portée moyenne",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Effectuez un jet d’attaque d’Intellect contre la Force de la cible. Sur un succès, la cible est maudite pendant 1 h. Lorsqu’elle est ainsi maudite, elle est empoisonnée. Jusqu’à la fin de la malédiction, lorsqu’une créature touche la cible, cette créature doit réussir un test de Force avec 1 désavantage ou subir 1d6 dégâts et être empoisonnée pendant 1 min.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": "La cible est empoisonnée jusqu’à ce qu’elle termine un repos.",
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 73
    }
  },
  {
    "id": "phi-malediction-puanteur-eternelle",
    "nom": "Puanteur éternelle",
    "tradition": "malediction",
    "voie": null,
    "type": "attaque",
    "rang": 2,
    "conditions": null,
    "cible": "Une créature située dans votre champ de vision et à portée moyenne",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Effectuez un jet d’attaque d’Intellect contre la Force de la cible. Sur un succès, la cible est maudite pendant 1 h. Tant qu’elle est ainsi maudite, elle émet une terrible puanteur qui affaiblit les créatures vivantes et douées de respiration tant qu’elles restent à portée courte.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": "La malédiction dure jusqu’à ce que vous mouriez ou que vous utilisiez une action pour la lever.",
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 74
    }
  },
  {
    "id": "phi-malediction-malediction-de-l-amour-fou",
    "nom": "Malédiction de l’amour fou",
    "tradition": "malediction",
    "voie": null,
    "type": "attaque",
    "rang": 3,
    "conditions": null,
    "cible": "Une créature située dans votre champ de vision et à portée moyenne",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Effectuez un jet d’attaque d’Intellect contre la Volonté de la cible. En cas de succès, elle est maudite pendant 1 min. Choisissez une autre créature située dans votre champ de vision et à portée moyenne. Elle sera l’objet de son affection. Lorsque la cible est ainsi maudite, elle est charmée par l’objet de son affection. La malédiction accorde 3 avantages aux jets d’attaque que la créature effectue en situation sociale pour interagir avec la cible maudite. Enfin, si la cible maudite se trouve à plus de 5 m de l’objet de son affection à la fin d’un round, elle doit réussir un test de Volonté ou recevoir 1 Folie.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": "La malédiction dure jusqu’à ce que vous mouriez ou que vous utilisiez une action pour la lever.",
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 74
    }
  },
  {
    "id": "phi-malediction-rage",
    "nom": "Rage",
    "tradition": "malediction",
    "voie": null,
    "type": "attaque",
    "rang": 3,
    "conditions": null,
    "cible": "Une créature à portée moyenne qui peut vous voir",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Effectuez un jet d’attaque d’Intellect contre la Volonté de la cible. En cas de succès, elle est maudite pendant 1 min. Lorsque la cible est ainsi maudite, elle se laisse consumer par la rage : elle fait tous ses tests et jets d’attaque avec 3 désavantages, mais inflige 2d6 dégâts supplémentaires sur les attaques qu’elle effectue avec une arme. À chaque tour, elle doit utiliser une action pour attaquer, sinon elle reçoit 1 Folie.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": "La malédiction dure jusqu’à ce que vous mouriez ou que vous utilisiez une action pour la lever.",
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 74
    }
  },
  {
    "id": "phi-malediction-gastro",
    "nom": "Gastro",
    "tradition": "malediction",
    "voie": null,
    "type": "attaque",
    "rang": 4,
    "conditions": null,
    "cible": "Jusqu’à cinq créatures vivantes à portée moyenne",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Les cibles sont prises de violentes nausées. Chacune doit effectuer un test de Volonté avec 1 désavantage. Une créature est fatiguée pendant 1 min sur un succès, ou malade pendant 1 h en cas d’échec. Lorsqu’elle est ainsi malade, la cible se vide dans un festival de vomissements et de diarrhée explosive, devenant étourdie, fatiguée et ralentie. À la fin de chaque round, elle peut faire un test de Volonté. Sur un succès, elle cesse d’être malade pendant 1 round. Le sort prend fin pour toute cible qui remporte trois succès.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 74
    }
  },
  {
    "id": "phi-malediction-malediction-de-la-danse-sans-fin",
    "nom": "Malédiction de la danse sans fin",
    "tradition": "malediction",
    "voie": null,
    "type": "attaque",
    "rang": 4,
    "conditions": null,
    "cible": "Une créature à portée courte qui peut vous voir",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Une étrange musique s’élève tandis que vous lancez cette malédiction. Effectuez un jet d’attaque d’Intellect contre la Volonté de la cible. En cas de succès, elle est maudite pendant 1 min. Tant que la cible est ainsi maudite, elle se livre à une danse singulière et erratique. Elle ne peut effectuer que des tours lents et doit utiliser son déplacement à chacun de ses tours pour se déplacer jusqu’à la moitié de sa Vitesse dans la direction de votre choix ou dans une direction aléatoire si vous ne pouvez pas la voir pour choisir sa direction.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": "La malédiction dure jusqu’à ce que vous mourriez ou que vous la leviez. De plus, après chaque heure victime de la malédiction, la cible doit réussir un test de Force ou se trouver fatiguée. Si elle est déjà fatiguée, elle subit un malus cumulatif de –1d6 à la Santé. Le malus disparaît lorsque la cible n’est plus maudite par ce sort.",
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 74
    }
  },
  {
    "id": "phi-malediction-malediction-de-l-eclatementde-la-chair",
    "nom": "Malédiction de l’éclatementde la chair",
    "tradition": "malediction",
    "voie": null,
    "type": "attaque",
    "rang": 5,
    "conditions": null,
    "cible": "Une créature vivante située dans votre champ de vision et à portée courte",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Vous murmurez une ignoble malédiction, promettant à la cible une mort sanglante et douloureuse. Effectuez un jet d’attaque d’Intellect contre la Volonté de la cible. Sur un succès, son corps se remplit de liquide jusqu’à ce qu’elle soit complètement boursouflée. Elle est affaiblie et ralentie. De plus, chaque fois qu’elle subit des dégâts, elle en subit 4d6 supplémentaires tandis qu’un liquide nauséabond jaillit violement de la plaie. Il asperge tout ce qui se trouve dans un cône de 3 m de long partant d’un point situé dans l’espace de la cible et s’étendant dans la direction de votre choix. Chaque créature qui se tient au sol dans la zone concernée ou en-dessous doit réussir un test d’Agilité avec 1 désavantage ou glisser sur le sol mouillé et tomber à terre. Si la cible maudite est neutralisée, son corps explose dans une sphère de 5 m de rayon centrée sur un point de son espace. Les débris projetés infligent 1d6 dégâts à tout ce qui se trouve dans la zone d’effet. Une créature qui s’y trouve doit faire un test d’Agilité et un test de Volonté. Sur un succès au test d’Agilité, elle subit seulement la moitié des dégâts. Sur un échec au test de Volonté, elle reçoit 1 Folie.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": "La cible subit 2d6 dégâts en plus d’être maudite.",
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 74
    }
  },
  {
    "id": "phi-malediction-terreur",
    "nom": "Terreur",
    "tradition": "malediction",
    "voie": null,
    "type": "attaque",
    "rang": 5,
    "conditions": null,
    "cible": null,
    "zone": "Une sphère de 5 m de rayon centrée sur un point à votre portée",
    "duree": null,
    "dureeNorm": null,
    "effet": "Une vague de terreur se répand dans la région. Chaque créature de la zone avec une valeur de Santé de 10 ou moins subit des dégâts égaux à sa Santé et meurt de peur. Toutes les autres créatures de votre choix situées dans la zone doivent faire un test de Volonté. Celles qui échouent tombent à terre, effrayées pendant 1 min. Une créature ainsi effrayée ne peut pas se mettre debout, accorde 2 avantages à tous les jets d’attaque effectués contre elle et effectue ses propres jets d’attaque avec 2 désavantage. De plus, chaque fois qu’une créature effrayée subit des dégâts, la durée de l’affliction est prolongée de 1 round. Si le total du jet de la créature est inférieur ou égal à 0, elle subit également 3d6 dégâts dus au choc.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 74
    }
  },
  {
    "id": "phi-malediction-terre-maudite",
    "nom": "Terre maudite",
    "tradition": "malediction",
    "voie": null,
    "type": "attaque",
    "rang": 6,
    "conditions": null,
    "cible": null,
    "zone": "Un cercle d’un rayon de 8 km centré sur un point au sol situé dans votre champ de vision et dans un rayon de 8 km",
    "duree": null,
    "dureeNorm": null,
    "effet": "Les terres de la zone sont maudites. Toute créature vivante qui se trouve dans cette zone et possède une valeur de Santé de 15 ou moins ne peut plus la quitter volontairement. Toute créature vivante dont la valeur de Santé est supérieure à 15 doit réussir un test de Volonté, sinon elle ne peut plus quitter la zone non plus pendant la durée du sort. En outre, les effets suivants s’appliquent dans la zone d’effet. • Toutes les plantes ordinaires de la zone se flétrissent et meurent au bout de 1d6 jours. Les plantes ordinaires introduites dans la zone font de même. • Chaque jour au coucher du soleil, chaque créature vivante ayant passé au moins 4 h dans la zone au cours de la journée précédente doit réussir un test de Force ou subir 1d6 dégâts dus à la malédiction. • L’eau et les autres liquides présents dans la zone ou introduits dans celle-ci se corrompent au bout de 1d6 heures. Quiconque boit un liquide corrompu subit 1d6 dégâts et est empoisonné pendant 1 h. Une créature déjà empoisonnée, subit 1d6 dégâts supplémentaires. • Les créatures ne récupèrent pas les utilisations de sorts dépensées et ne guérissent plus de leurs dégâts lorsqu’elles se reposent dans la zone d’effet. • Toute la lumière de la zone se transforme en ombre et toutes les ombres deviennent ténèbres. • Chaque fois qu’une créature de la zone reçoit de la Folie, elle en gagne 1 de plus.",
    "declenche": null,
    "sacrifice": "Vous pouvez utiliser une action et dépenser une utilisation de ce sort pour lancer le sort terreur.",
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 74
    }
  },
  {
    "id": "phi-malediction-porteur-de-peste",
    "nom": "Porteur de peste",
    "tradition": "malediction",
    "voie": null,
    "type": "attaque",
    "rang": 6,
    "conditions": null,
    "cible": "Jusqu’à trois créatures vivantes à portée longue",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Vous lancez une malédiction qui contamine les cibles avec la peste. Pour chacune, faites un jet d’attaque d’Intellect avec 1 avantage contre sa Force. Si la valeur de Santé de la cible est inférieure ou égale à 50, vous effectuez le jet d’attaque avec 3 avantages à la place. Sur un succès, la cible subit 6d6 dégâts dus à la maladie. La cible qui subit ces dégâts est également maudite, acquiert le trait terrifiant et se retrouve malade jusqu’à ce que la malédiction soit levée. Lorsqu’une autre créature touche une cible affectée, elle doit réussir un test de Force avec 1 désavantage ou subir 1d6 dégâts et être soumise à la même malédiction que la cible. À la fin de chaque round, une cible maudite par ce sort doit effectuer un test de Volonté et un test de Force. En cas d’échec au test de Volonté, vous contraignez la cible pendant 1 round. Le résultat du test de Force varie comme suit : 20 ou plus. La créature n’est plus maudite. Succès. Il ne se passe rien. Échec. La créature subit 1d6 dégâts. 0 ou moins. La créature subit 3d6 dégâts.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": "La cible fait le test de Volonté à la fin de chaque round avec 3 désavantages.",
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 75
    }
  },
  {
    "id": "phi-malediction-sommeil-eternel",
    "nom": "Sommeil éternel",
    "tradition": "malediction",
    "voie": null,
    "type": "attaque",
    "rang": 7,
    "conditions": null,
    "cible": "Jusqu’à dix créatures à portée longue",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Vous condamnez les cibles à s’endormir pour toujours. Chaque cible doit effectuer un test de Volonté. Une cible dont la valeur de Santé est inférieure ou égal à 30 obtient automatiquement un échec tandis qu’une cible dont la valeur de Santé est supérieure ou égale à 31 et inférieure ou égale à 60 effectue le test avec 3 désavantages. Sur un échec, la créature tombe à terre et se retrouve maudite. Tant qu’elle est ainsi maudite, elle est endormie, n’a pas besoin de manger ni de dormir et ne vieillit pas.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 75
    }
  },
  {
    "id": "phi-malediction-malediction-des-huit-tourments",
    "nom": "Malédiction des huit tourments",
    "tradition": "malediction",
    "voie": null,
    "type": "attaque",
    "rang": 8,
    "conditions": null,
    "cible": "Jusqu’à huit créatures vivantes situées dans votre champ de vision et à portée longue",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "D’une voix grinçante, vous énoncez les horribles châtiments que vous voudriez infliger à ceux qui vous ont fait du tort. Pour chaque cible, faites un jet d’attaque d’Intellect contre sa Volonté. Si la valeur de Santé de la cible est inférieure ou égale à 60, vous effectuez le jet d’attaque avec 3 avantages. Sur un succès, la cible est maudite. Attribuez l’un des tourments suivants à chaque créature maudite. Horrible introspection. La cible traite tout ce qui se trouve au-delà d’une portée courte comme totalement obscurci. Santé mentale fragile. Chaque fois que la cible gagne de la Folie, elle en reçoit 1d6 de plus. Santé fragile. Chaque fois que la cible subit des dégâts, elle en subit 2d6 de plus. Malédiction éternelle. Chaque fois que la cible meurt, elle revient à la vie 1 h plus tard, en soignant 1 dégât et en recevant 1d6 Folie. Nulle bonne action. Si la cible utilise une action, elle doit réussir un test de Volonté ou gagner 1 Folie. Récolter ce qui est semé. Si la cible inflige des dégâts à une autre créature, elle doit réussir un test de Force ou subir la moitié des dégâts qu’elle a infligés. Pas d’échappatoire. Si la cible parcourt plus de 1,5 km par jour, elle est fatiguée jusqu’à ce qu’elle termine un repos. Si elle est déjà fatiguée, elle subit 3d6 dégâts. Elle subit 1d6 dégâts par kilomètre supplémentaire parcouru. Pas de réconfort. La cible ne peut ni manger, ni boire, ni dormir, ni avoir de relations sexuelles de quelque sorte. Elle ne souffre cependant pas des effets de la privation. Effet secondaire. Vous subissez un malus de –10 à la Santé jusqu’à ce que vous leviez cette malédiction. Vous êtes affaibli tant que vous subissez ce malus.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 75
    }
  },
  {
    "id": "phi-malediction-plongee-dans-la-folie",
    "nom": "Plongée dans la folie",
    "tradition": "malediction",
    "voie": null,
    "type": "attaque",
    "rang": 9,
    "conditions": null,
    "cible": "Un nombre quelconque de créatures à portée extrême",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Chaque cible doit effectuer un test de Volonté. Une cible dont la valeur de Santé est inférieure ou égale à 50 obtient automatiquement un échec, tandis qu’une cible dont la valeur de Santé est supérieure ou égale à 51 mais inférieure ou égale à 100 effectue le test avec 3 désavantage. En cas d’échec, la cible gagne un montant de Folie égal à sa valeur de Volonté. Les créatures qui deviennent démentes à cause de ce sort mettent fin à la démence(L’Ombre, p.35) sur un 6 uniquement. Une fois la crise de démence terminée, la créature réduit son total de Folie de 1. Effet secondaire. Vous gagnez 2d6 Folie. Tant que vous êtes effrayé pour avoir cumulé de la Folie ainsi, vous subissez 1d6 dégâts à la fin de chaque round.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 75
    }
  },
  {
    "id": "phi-malediction-condamnation",
    "nom": "Condamnation",
    "tradition": "malediction",
    "voie": null,
    "type": "attaque",
    "rang": 10,
    "conditions": null,
    "cible": null,
    "zone": "Un hémisphère d’un rayon de 8 km centré sur un point situé dans votre champ de vision et un rayon de 8 km",
    "duree": null,
    "dureeNorm": null,
    "effet": "Le malheur s’abat sur les créatures vivantes de la zone d’effet. Chacune doit réussir un test de Force ou subir des effets dépendant de sa Santé, comme indiqué plus loin. Une créature dont la valeur de Santé est inférieure ou égale à 50 effectue le jet avec 3 désavantages. Santé 10 ou moins. La créature subit des dégâts égaux à sa Santé et se transforme en sel qui s’effrite au moindre contact. Santé 11–20. La créature est maudite, subit des dégâts égaux à la moitié de sa Santé et gagne un montant de Folie égal à sa valeur de Volonté. Santé 21–40. La créature est maudite, subit des dégâts égaux à un quart de sa Santé (ou à sa vitesse de guérison, si elle est inférieure) et cumule un montant de Folie égal à sa valeur de Volonté. Santé 41–80. La créature est maudite et gagne 1d6 Folie. Santé 81 ou plus. La créature est maudite. Une créature maudite par ce sort ne peut pas soigner de dégâts, est fatiguée et ralentie, et se couvre de furoncles et de cloques supurantes. Effet secondaire. Vous devez effectuer un test de Force avec 5 désavantages. Sur un succès, vous gagnez 2d6 Folie, sur un échec vous subissez des dégâts égaux à votre Santé et vous vous transformez en sel qui s’effrite au moindre contact. La malédiction est automatiquement levée 24 h plus tard.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 75
    }
  },
  {
    "id": "phi-metal-defaut-de-l-acier",
    "nom": "Défaut de l’acier",
    "tradition": "metal",
    "voie": null,
    "type": "attaque",
    "rang": 0,
    "conditions": null,
    "cible": "Un objet non magique de Gabarit 1/2 (un objet qui peut être tenu à deux mains) en métal dans votre champ de vision à portée courte. Il peut être équipé ou transporté.",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Vous trouvez les failles de la cible et les exploitez. Si vous prenez pour cible un objet qui n’est pas équipé ou transporté, il est automatiquement affecté, comme décrit ci-dessous. Si vous lancez ce sort sur une cible portée ou maniée par une créature, vous devez effectuer un jet d’attaque de Volonté contre l’Agilité de son détenteur. Sur un succès, vous affectez la cible comme suit. Sur un échec, elle n’est pas affectée. Si la cible est une arme, elle se brise la prochaine fois qu’elle inflige des dégâts. Si la cible est une armure, elle se brise la prochaine fois qu’elle ou son porteur subit des dégâts. Si la cible est un autre type d’objet, elle se brise après sa prochaine utilisation, les effets exacts étant déterminés par le MJ.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 76
    }
  },
  {
    "id": "phi-metal-peau-d-acier",
    "nom": "Peau d’acier",
    "tradition": "metal",
    "voie": null,
    "type": "utilitaire",
    "rang": 0,
    "conditions": null,
    "cible": "Une créature à votre portée",
    "zone": null,
    "duree": "1 min",
    "dureeNorm": {
      "type": "minutes",
      "n": 1
    },
    "effet": "Vous touchez la cible et faites durcir sa chair jusqu’à ce qu’elle devienne comme de l’acier. Pour la durée, la Défense de la cible devient égale à 12 + votre modificateur de Volonté. Si la Défense de la cible est déjà supérieure à cette valeur, elle bénéficie d’un bonus de +1 à la Défense.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 76
    }
  },
  {
    "id": "phi-metal-pointe-immobilisatrice",
    "nom": "Pointe immobilisatrice",
    "tradition": "metal",
    "voie": null,
    "type": "utilitaire",
    "rang": 1,
    "conditions": null,
    "cible": "Une créature à portée moyenne",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Vous créez une lance en fer magique et la lancez sur la cible. Effectuez un jet d’attaque de Volonté avec 1 avantage contre la Défense de la cible. Sur un succès, la lance touche et inflige 2d6 + 1 dégâts.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": "La lance empale la cible et l’immobilise. Lorsqu’elle est ainsi immobilisée, la cible ne peut être déplacée par des moyens non magiques. La cible ou une créature qui peut l’atteindre peut utiliser une action pour retirer la lance, et avec elle l’affliction.",
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 76
    }
  },
  {
    "id": "phi-metal-tirer-le-fer",
    "nom": "Tirer le fer",
    "tradition": "metal",
    "voie": null,
    "type": "utilitaire",
    "rang": 1,
    "conditions": "Vous devez vous trouver sur une surface naturelle",
    "cible": "Un point au sol situé à votre portée",
    "zone": null,
    "duree": "1 h",
    "dureeNorm": {
      "type": "heures",
      "n": 1
    },
    "effet": "Vous touchez la cible et en sortez une arme de mêlée à une main de votre choix faite de fer. Elle vous accorde 1 avantage aux jets d’attaque que vous effectuez avec elle. Lorsque le sort prend fin, l’arme rouille jusqu’à se désagréger.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 76
    }
  },
  {
    "id": "phi-metal-bouclier-protecteur",
    "nom": "Bouclier protecteur",
    "tradition": "metal",
    "voie": null,
    "type": "utilitaire",
    "rang": 2,
    "conditions": null,
    "cible": null,
    "zone": null,
    "duree": "1 h",
    "dureeNorm": {
      "type": "heures",
      "n": 1
    },
    "effet": "Un petit bouclier de fer magique apparaît dans les airs devant vous, se déplaçant pour bloquer les attaques contre vous pendant la durée du sort. Lorsqu’une créature utilise une arme pour vous attaquer, le bouclier impose 1 désavantage au jet d’attaque.",
    "declenche": "Lorsqu’une créature utilise une arme pour vous attaquer, vous pouvez utiliser une action déclenchée pour lancer ce sort. Vous imposez 3 désavantages au jet d’attaque déclencheur et le sort prend fin.",
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 76
    }
  },
  {
    "id": "phi-metal-memoire-de-la-forge",
    "nom": "Mémoire de la forge",
    "tradition": "metal",
    "voie": null,
    "type": "attaque",
    "rang": 2,
    "conditions": null,
    "cible": "Jusqu’à trois objets métalliques de Gabarit 1 ou moins, situés dans votre champ de vision et à portée courte. Ils peuvent être équipés ou transportés",
    "zone": null,
    "duree": "1 min",
    "dureeNorm": {
      "type": "minutes",
      "n": 1
    },
    "effet": "Vous rappelez à chaque cible la chaleur utilisée pour la forger, ce qui la rend brûlante pour la durée du sort. Toute créature qui la touche subit 1d6 dégâts. Une créature ne subit ces dégâts qu’une seule fois par round, quel que soit le nombre de fois qu’elle touche l’objet. Si vous avez pris pour cible un objet porté par une créature, celle-ci peut choisir de laisser tomber la cible, auquel cas elle doit réussir un test d’Agilité ou subir 1d6 dégâts avant de lâcher l’objet. Si une créature porte plusieurs objets que vous voulez affecter, elle peut choisir de laisser tomber chacun d’eux. Si elle décide de ne pas laisser tomber un objet ciblé, elle subit 1d6 dégâts, quel que soit le nombre d’objets ciblés qu’elle porte. Enfin, une créature portant un ou plusieurs objets ciblés doit effectuer un test de Force avec 1 désavantage. Elle subit 1d6 dégâts en cas d’échec, la moitié sur un succès. Si la créature obtient des échecs sur deux tests pour résister à cet effet, elle s’enflamme. Une créature enflammée subit 1d6 dégâts à cause du feu à la fin de chaque round jusqu’à ce qu’il soit éteint.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 76
    }
  },
  {
    "id": "phi-metal-enigme-de-l-acier",
    "nom": "Énigme de l’acier",
    "tradition": "metal",
    "voie": null,
    "type": "utilitaire",
    "rang": 3,
    "conditions": null,
    "cible": "Une arme de mêlée en fer situé à votre portée, qui peut être équipée ou transportée.",
    "zone": null,
    "duree": "1 min",
    "dureeNorm": {
      "type": "minutes",
      "n": 1
    },
    "effet": "Vous imprégnez la cible d’une magie qui réveille les propriétés cachées de l’acier. Les attaques avec l’arme infligent 2d6 dégâts supplémentaires pour la durée du sort. De plus, chaque fois qu’une créature réussit un jet d’attaque avec cette arme, elle effectue son prochain jet d’attaque avant la fin du round suivant avec 2 avantages.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 76
    }
  },
  {
    "id": "phi-metal-nuage-de-limaille",
    "nom": "Nuage de limaille",
    "tradition": "metal",
    "voie": null,
    "type": "attaque",
    "rang": 3,
    "conditions": null,
    "cible": "Toutes les créatures dans un cône de 5 m de long à partir d’un point situé à votre portée",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Vous projetez en l’air de la limaille de fer magique qui recouvre chaque cible Chaque créature présente dans la zone doit faire un test de Force avec 1 désavantage. Les fées font le jet avec 2 désavantages. En cas d’échec, une créature est aveuglée. Si une fée obtient un échec à ce jet, elle subit également 3d6 dégâts. Une créature ainsi aveuglée peut utiliser une action à son tour pour faire un test d’Agilité avec 1 désavantage. En cas de succès, elle essuie le fer de ses yeux et se débarrasse de l’affliction.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 76
    }
  },
  {
    "id": "phi-metal-animer-le-metal",
    "nom": "Animer le métal",
    "tradition": "metal",
    "voie": null,
    "type": "attaque",
    "rang": 4,
    "conditions": null,
    "cible": "Jusqu’à cinq objets métalliques à l’intérieur d’un cube de 3 m d’arête partant d’un point situé à portée moyenne",
    "zone": null,
    "duree": "1 min ; voir l’effet",
    "dureeNorm": {
      "type": "autre",
      "texte": "1 min ; voir l’effet"
    },
    "effet": "Vous éveillez les cibles et les transformez en créatures artificielles contraintes (L’Ombre, p. 227) de leur Gabarit. Vous pouvez affecter tous les objets métalliques de la zone tant que leur Gabarit total ne dépasse pas 3, mais vous ne pouvez pas créer plus de cinq créatures artificielles avec ce sort. Les armes et autres objets pouvant être équipés deviennent de petites créatures artificielles. Chaque créature artificielle bénéficie d’un bonus de +2 à la Défense et d’un bonus à la Santé égal à son Gabarit x 10.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 76
    }
  },
  {
    "id": "phi-metal-projection-de-pointes",
    "nom": "Projection de pointes",
    "tradition": "metal",
    "voie": null,
    "type": "attaque",
    "rang": 4,
    "conditions": null,
    "cible": "Un point dans votre champ de vision à portée moyenne",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Une boule d’acier hérissée de pointes apparaît sur la cible puis explose, projetant des éclats dentelés dans une sphère de 4 m de rayon centrée sur la cible. Chaque créature ou objet dans cette zone subit 6d6 dégâts. Les objets fragiles de la zone subissent des dégâts doublés. Chaque créature dans la zone doit effectuer un test d’Agilité. Elle ne subit que la moitié des dégâts sur un succès.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 77
    }
  },
  {
    "id": "phi-metal-chaines-incassables",
    "nom": "Chaînes incassables",
    "tradition": "metal",
    "voie": null,
    "type": "attaque",
    "rang": 5,
    "conditions": null,
    "cible": "Jusqu’à cinq créatures dans votre champ de vision à portée moyenne, toutes de Gabarit 3 ou inférieur",
    "zone": null,
    "duree": "1 h ; voir l’effet",
    "dureeNorm": {
      "type": "autre",
      "texte": "1 h ; voir l’effet"
    },
    "effet": "De lourdes chaînes de fer incassable jaillissent du sol et serpentent vers les cibles. Pour chaque cible, faites un jet d’attaque de Volonté contre son Agilité. Sur un succès, une chaîne s’enroule autour d’elle et l’immobilise pour la durée du sort ou jusqu’à ce qu’elle se libère. Si la cible était en vol, elle tombe. Lorsqu’elle est immobilisée ainsi, la cible accorde 1 avantage aux jets d’attaque contre sa Défense ou son Agilité. Une cible ainsi immobilisée peut utiliser une action pour faire un test d’Agilité avec 3 désavantages. Sur un succès, elle se libère de ses chaînes et se débarrasse de l’affliction immobilisé. En cas d’échec, les chaînes se resserrent et lui infligent 5d6 dégâts. D’autres méthodes peuvent permettre d’échapper aux chaînes, à la discrétion du MJ, comme lancer un sort ou utiliser un talent qui permet à la cible de se téléporter.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 77
    }
  },
  {
    "id": "phi-metal-panoplie-invincible",
    "nom": "Panoplie invincible",
    "tradition": "metal",
    "voie": null,
    "type": "utilitaire",
    "rang": 5,
    "conditions": null,
    "cible": "Une créature de Gabarit 2 ou inférieur dans votre champ de vision à portée moyenne",
    "zone": null,
    "duree": "1 min",
    "dureeNorm": {
      "type": "minutes",
      "n": 1
    },
    "effet": "Des plaques de fer apparaissent et se fixent sur le corps de la cible. Jusqu’à la fin du sort, sa Défense passe à 25, sa Vitesse à 6 et ses attaques à mains nues infligent 1d6 dégâts supplémentaires. Si la cible possède le trait vulnérabilité au fer, en plus d’appliquer ses effets, elle doit faire un test de Force avec 1 désavantage à la fin de chaque round jusqu’à ce que le sort prenne fin. Elle subit 1d6 dégâts par échec. Lorsque le sort prend fin, le fer rouille et se désagrège.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 77
    }
  },
  {
    "id": "phi-metal-esclaves-de-minerai",
    "nom": "Esclaves de minerai",
    "tradition": "metal",
    "voie": null,
    "type": "utilitaire",
    "rang": 6,
    "conditions": null,
    "cible": null,
    "zone": "Un cube de 4 m d’arête partant d’un point à portée moyenne",
    "duree": "4 h ; voir l’effet",
    "dureeNorm": {
      "type": "autre",
      "texte": "4 h ; voir l’effet"
    },
    "effet": "1d3 + 2 esclaves de minerai contraints (voir p. 137) apparaissent dans la zone. Ce sont des êtres de forme humanoïde formés à partir de métal brut. Ils restent pendant toute la durée du sort ou jusqu’à ce qu’ils soient détruits.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 77
    }
  },
  {
    "id": "phi-metal-rempart-de-fer",
    "nom": "Rempart de fer",
    "tradition": "metal",
    "voie": null,
    "type": "utilitaire",
    "rang": 6,
    "conditions": null,
    "cible": null,
    "zone": "Une ligne de 40 m de long, 10 m de haut et 4 m de large, partant d’un point situé à portée longue",
    "duree": "Permanent ; voir l’effet.",
    "dureeNorm": {
      "type": "autre",
      "texte": "Permanent ; voir l’effet."
    },
    "effet": "Une solide barrière de fer surgit dans la zone. La barrière peut avoir n’importe quelle disposition, à condition qu’au moins la moitié de sa longueur repose sur une surface solide ou que deux de ses côtés reposent sur des surfaces solides. Chaque cube de 1 m d’arête de la barrière a une Défense de 5, une Santé de 40 et subit la moitié des dégâts des armes. Lorsque vous lancez ce sort, vous pouvez décider si des ouvertures apparaissent dans la barrière. Ces ouvertures peuvent avoir la forme et les dimensions de votre choix, à condition qu’elles ne sortent pas de la zone du sort. La barrière est permanente, à moins qu’une section ne soit séparée du reste, auquel cas cette partie se corrode et se désagrège en un tas de rouille.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 77
    }
  },
  {
    "id": "phi-metal-detruire-le-metal",
    "nom": "Détruire le métal",
    "tradition": "metal",
    "voie": null,
    "type": "attaque",
    "rang": 7,
    "conditions": null,
    "cible": null,
    "zone": "Sphère de 10 m de rayon centrée sur un point à portée moyenne",
    "duree": null,
    "dureeNorm": null,
    "effet": "Chaque objet métallique non magique que vous désignez dans la zone, y compris ceux équipés ou transportés par des créatures, subit des dégâts égaux à sa Santé et tombe en poussière. Les objets de nature magique ou sous l’effet d’un sort ne sont pas affectés. Vous pouvez choisir d’épargner les effets de ce sort à un nombre quelconque d’objets de la zone.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 77
    }
  },
  {
    "id": "phi-metal-impenetrable",
    "nom": "Impénétrable",
    "tradition": "metal",
    "voie": null,
    "type": "utilitaire",
    "rang": 8,
    "conditions": null,
    "cible": null,
    "zone": null,
    "duree": "Jusqu’à ce que vous terminiez un repos",
    "dureeNorm": {
      "type": "autre",
      "texte": "Jusqu’à ce que vous terminiez un repos"
    },
    "effet": "Votre peau prend une couleur noire métallique qui dure jusqu’à la fin du sort. Vos attaques à mains nues infligent 2d6 dégâts supplémentaires et vous subissez la moitié des dégâts de toutes les attaques avec une arme. De plus, lorsqu’une créature réussit un jet d’attaque contre vous en utilisant une arme ou une munition, l’arme ou la munition subit des dégâts égaux à sa Santé et est détruite après avoir infligé ses dégâts. Effet secondaire. Vous devez réussir un test de Force avec 4 désavantages ou vous êtes ralenti pendant 1 semaine et 1 jour. Lorsque vous êtes ainsi ralenti, vous effectuez vos jets de Perception avec 2 désavantages car vos sens sont émoussés.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 77
    }
  },
  {
    "id": "phi-metal-gardien-de-fer",
    "nom": "Gardien de fer",
    "tradition": "metal",
    "voie": null,
    "type": "utilitaire",
    "rang": 9,
    "conditions": null,
    "cible": null,
    "zone": "Un cube de 5 m d’arête, posé sur le sol, dont le point d’origine est à portée courte",
    "duree": "8 h ; voir l’effet",
    "dureeNorm": {
      "type": "autre",
      "texte": "8 h ; voir l’effet"
    },
    "effet": "Un gardien de fer contraint (voir p. 139) apparaît dans la zone et y reste pour la durée du sort ou jusqu’à ce qu’il soit détruit. Effet secondaire. Vous devez réussir un test de Force avec 4 désavantages ou subir un malus de –2d6 à la Santé qui dure jusqu’à ce que vous vous terminiez un repos.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 77
    }
  },
  {
    "id": "phi-metal-riviere-de-metal-en-fusion",
    "nom": "Rivière de métal en fusion",
    "tradition": "metal",
    "voie": null,
    "type": "attaque",
    "rang": 10,
    "conditions": null,
    "cible": null,
    "zone": "Un carré sur le sol, de 10 m d’arête, partant d’un point dans votre champ de vision",
    "duree": "1 h",
    "dureeNorm": {
      "type": "heures",
      "n": 1
    },
    "effet": "Une rivière de métal en fusion jaillit du sol, infligeant 10d6 dégâts à tous les objets de la zone d’effet. Les objets inflammables s’enflamment et subissent 1d6 dégâts à la fin de chaque round jusqu’à ce que les flammes soient éteintes. Chaque créature présente dans la zone lorsque vous lancez le sort peut effectuer un test d’Agilité avec 3 désavantages. Une créature subit 10d6 dégâts en cas d’échec. Sur un succès, elle subit la moitié des dégâts et peut utiliser une action déclenchée pour se déplacer au maximum de la moitié de sa Vitesse vers le bord de la zone, en empruntant le chemin le plus court possible. À la fin de chaque round et jusqu’à la fin du sort, chaque objet de la zone subit 10d6 dégâts et s’enflamme s’il est inflammable. Toute créature qui entre dans la zone ou s’y trouve à la fin de chaque round jusqu’à la fin du sort subit 10d6 dégâts et s’enflamme, subissant 3d6 dégâts à la fin de chaque round jusqu’à ce qu’elle ou une créature utilise une action pour éteindre les flammes. Si la zone est sur une surface plane, le métal en fusion s’étend de 1 m dans toutes les directions sur le sol à la fin de chaque round. Si la zone est en pente, il forme une rivière de 5 m de large qui s’écoule sur 4 m en aval et s’élargit de 1 m à la fin de chaque tour. Si le terrain sur sa trajectoire s’aplanit, il s’étend sur la zone plane comme décrit ci-dessus. Le métal en fusion qui s’écoule sur des surfaces plus complexes le fait à la discrétion du MJ. Lorsque le sort prend fin, le sol revient à son état initial. Effet secondaire. Vous devez réussir un jet de Force avec 5 désavantages ou vous vous embrasez, subissant 3d6 dégâts plus 3d6 dégâts à la fin de chaque round jusqu’à ce que vous ou une créature pouvant vous atteindre utilisiez une action pour éteindre les flammes.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 77
    }
  },
  {
    "id": "phi-mort-linceul",
    "nom": "Linceul",
    "tradition": "mort",
    "voie": null,
    "type": "utilitaire",
    "rang": 0,
    "conditions": null,
    "cible": null,
    "zone": null,
    "duree": "1 min",
    "dureeNorm": {
      "type": "minutes",
      "n": 1
    },
    "effet": "Jusqu’à la fin du sort, vous êtes invisible aux yeux des créatures artificielles, des esprits et des morts-vivants.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 78
    }
  },
  {
    "id": "phi-mort-visage-de-la-mort",
    "nom": "Visage de la mort",
    "tradition": "mort",
    "voie": null,
    "type": "attaque",
    "rang": 0,
    "conditions": null,
    "cible": "Une créature à portée courte qui peut vous voir",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Votre visage devient un crâne ricanant. La cible doit réussir un test de Volonté ou s’éloigner à 2 m de vous et être effrayée pendant 1 round.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 78
    }
  },
  {
    "id": "phi-mort-fleche-finale",
    "nom": "Flèche finale",
    "tradition": "mort",
    "voie": null,
    "type": "attaque",
    "rang": 1,
    "conditions": "Vous devez posséder une flèche taillée dans l’os et gravée de runes anathèmes ; la flèche coûte 2 sc",
    "cible": "Une créature vivante à portée courte ; voir l’effet",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Vous projetez la flèche sur la cible ou vous la tirez avec un arc, un arc long ou une arbalète. Faites un jet d’attaque de Volonté contre l’Agilité de la cible. Sur un succès, la flèche frappe la cible et lui inflige 2d6 dégâts. Si la cible est blessée à cause de cela, elle subit 2d6 dégâts supplémentaires.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": "La cible subit 1d6 dégâts supplémentaires.",
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 78
    }
  },
  {
    "id": "phi-mort-saper-la-constitution",
    "nom": "Saper la constitution",
    "tradition": "mort",
    "voie": null,
    "type": "attaque",
    "rang": 1,
    "conditions": null,
    "cible": "Une créature vivante à portée courte",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Vous envoyez des vrilles sombres drainer la vitalité de la cible. Faites un jet d’attaque de Volonté contre sa Force. Sur un succès, la cible est affaiblie pendant 1 min. Lorsqu’elle est ainsi affaiblie, elle effectue ses test et jets d’attaque de Force avec 2 désavantages pendant 1 min. De plus, elle subit le double des dégâts dus à la maladie et au poison.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": "La cible subit également un malus de –2 à la Vitesse",
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 78
    }
  },
  {
    "id": "phi-mort-manteau-de-thanatos",
    "nom": "Manteau de Thanatos",
    "tradition": "mort",
    "voie": null,
    "type": "utilitaire",
    "rang": 2,
    "conditions": null,
    "cible": null,
    "zone": null,
    "duree": "1 min",
    "dureeNorm": {
      "type": "minutes",
      "n": 1
    },
    "effet": "Les ombres s’accrochent à votre corps, vous obscurcissant partiellement pendant la durée du sort. Lorsqu’une créature vivante vous touche ou réussit un jet d’attaque avec une arme de mêlée, elle doit réussir un test de Force ou subir 2d6 dégâts.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 78
    }
  },
  {
    "id": "phi-mort-mort-en-sursis",
    "nom": "Mort en sursis",
    "tradition": "mort",
    "voie": null,
    "type": "attaque",
    "rang": 2,
    "conditions": null,
    "cible": "Une créature vivante à portée moyenne",
    "zone": null,
    "duree": "3 rounds",
    "dureeNorm": {
      "type": "rounds",
      "n": 3
    },
    "effet": "Les ténèbres mouvantes s’insinuent dans le corps de la cible. Jusqu’à la fin du sort, cette dernière est ralentie, mais immunisée contre tous les dégâts quelle que soit leur origine. Lorsque le sort prend fin, la cible doit effectuer un test de Force. Elle subit 6d6 dégâts sur un échec, la moitié seulement sur un succès. Si la cible devrait être blessée à cause de ces dégâts, elle en subit 2d6 de plus. Si les dégâts devraient la neutraliser, elle meurt.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 79
    }
  },
  {
    "id": "phi-mort-arracher-l-ame",
    "nom": "Arracher l’âme",
    "tradition": "mort",
    "voie": null,
    "type": "attaque",
    "rang": 3,
    "conditions": null,
    "cible": "Une créature vivante et mortelle à portée moyenne",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Vous recroquevillez vos doigts pour former un poing. Faites un jet d’attaque de Volonté contre la Volonté de la cible. Si la valeur de Santé de la cible est inférieure ou égale à 10, vous faites le jet avec 2 avantages. Si elle est supérieure ou égale à 30, vous l’effectuez avec 2 désavantages. Sur un succès, vous extirpez l’âme du corps de la cible. Ce dernier tombe à terre, inconscient. Si le corps est encore en vie à la fin du round, la cible peut effectuer un test de Volonté. Sur un succès, l’âme réintègre le corps et la cible se débarrasse de l’affliction inconscient. Sur un échec, le corps subit 1d6 dégâts.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": "Vous imposez 1 désavantage au test de Volonté effectué pour ramener l’âme dans son corps.",
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 79
    }
  },
  {
    "id": "phi-mort-hurlements-du-royaume-des-morts",
    "nom": "Hurlements du Royaume des morts",
    "tradition": "mort",
    "voie": null,
    "type": "utilitaire",
    "rang": 3,
    "conditions": null,
    "cible": null,
    "zone": "Sphère de 5 m de rayon centrée sur un point à portée moyenne",
    "duree": "1 min",
    "dureeNorm": {
      "type": "minutes",
      "n": 1
    },
    "effet": "Des cris et des hurlements horrifiants emplissent la zone, émanant des malheureux piégés au Royaume des morts. Ces cris sont accompagnés d’ombres qui se répandent dans la zone et y restent pendant toute la durée du sort. Ces ombres obscurcissent partiellement la zone et étouffent la lumière provenant de sources naturelles. Lorsqu’une créature dans la zone subit des dégâts, elle en subit 2d6 dégâts de plus.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 79
    }
  },
  {
    "id": "phi-mort-detruire-les-esprits",
    "nom": "Détruire les esprits",
    "tradition": "mort",
    "voie": null,
    "type": "attaque",
    "rang": 4,
    "conditions": null,
    "cible": "Chaque créature vivante et mortelle à portée courte et chaque esprit à portée moyenne",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Une cible doit effectuer un test de Volonté. Une cible vivante et mortelle fait le jet avec 1 avantage, tandis qu’un esprit le fait avec 1 désavantage. La cible subit 3d6 dégâts et se retrouve affaiblie pendant 1 min en cas d’échec tandis qu’elle ne subit que la moitié des dégâts sur un succès. Si un esprit blessé subit ces dégâts, il en subit 3d6 de plus.",
    "declenche": null,
    "sacrifice": "Vous pouvez utiliser une action et dépenser une utilisation de ce sort pour lancer le sort festin des âmes (Compagnon du Seigneur Démon, p. 42).",
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 79
    }
  },
  {
    "id": "phi-mort-gardien-du-royaume-des-morts",
    "nom": "Gardien du Royaume des morts",
    "tradition": "mort",
    "voie": null,
    "type": "utilitaire",
    "rang": 4,
    "conditions": null,
    "cible": null,
    "zone": "Cube de 1 m d’arête, partant d’un point à portée longue",
    "duree": "1 min",
    "dureeNorm": {
      "type": "minutes",
      "n": 1
    },
    "effet": "Une silhouette de Gabarit 1 apparaît dans la zone et y reste pendant toute la durée du sort. Elle obscurcit fortement son espace. Lorsqu’elle apparaît, chaque créature vivante à portée courte qui peut la voir doit réussir un test de Volonté ou être effrayée pendant 1 min. Jusqu’à la fin du sort, chaque fois qu’une créature se déplace à moins de 3 m de la silhouette, vous pouvez utiliser une action déclenchée pour déplacer la silhouette dans un espace situé à moins de 1 m de la créature déclencheur et faire un jet d’attaque de Volonté avec 1 avantage contre l’Agilité de cette créature. Sur un succès, elle subit 3d6 dégâts dus au toucher glacial de la silhouette.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": "Une seconde silhouette de Gabarit 1 apparaît dans un cube de 1 m d’arête partant d’un point à portée longue.",
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 79
    }
  },
  {
    "id": "phi-mort-non-vie",
    "nom": "Non-vie",
    "tradition": "mort",
    "voie": null,
    "type": "utilitaire",
    "rang": 5,
    "conditions": null,
    "cible": null,
    "zone": null,
    "duree": "4 h",
    "dureeNorm": {
      "type": "heures",
      "n": 4
    },
    "effet": "La magie de la Mort circule dans votre corps et vous place entre les vivants et les morts. Pendant la durée du sort, vous bénéficiez de tous les avantages suivants : • Vous ne comptez pas comme une créature vivante vis-à-vis des sorts et autres effets. • Vous ne subissez aucun dégât dus à la maladie ou au poison. • Vous êtes immunisé contre les afflictions suivantes : endormi, charmé, étourdi, malade, fatigué, effrayé, empoisonné et stupéfait. • Vous êtes invisible aux yeux des esprits et des créatures mortes-vivantes jusqu’à ce que vous les attaquiez. • Lorsque vous effectuez une attaque à mains nues, vous effectuez le jet d’attaque avec 2 avantages. Sur un succès contre une cible vivante, l’attaque inflige 2d6 dégâts supplémentaires. • Lorsque vous lancez un sort offensif de la Mort, vous faites le jet d’attaque avec 1 avantage et les créatures font leurs tests pour résister avec 1 désavantage. Effet secondaire. Vous devez effectuer un test de Force avec 2 désavantages. En cas d’échec, vous gagnez 1d3 Folie.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 79
    }
  },
  {
    "id": "phi-mort-sonner-le-glas",
    "nom": "Sonner le glas",
    "tradition": "mort",
    "voie": null,
    "type": "attaque",
    "rang": 5,
    "conditions": null,
    "cible": null,
    "zone": "Une sphère de 5 m de rayon centrée sur un point à votre portée",
    "duree": null,
    "dureeNorm": null,
    "effet": "Le son lugubre d’une cloche retentit dans la zone d’effet. Chaque créature vivante dans la zone autre que vous doit faire un test de Force avec 1 désavantage. Une créature subit 3d6 + 10 dégâts et se retrouve fatiguée pendant 1 h en cas d’échec, mais ne subit que la moitié des dégâts sur un succès. Lorsqu’une créature est ainsi fatiguée, elle est également assourdie.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 79
    }
  },
  {
    "id": "phi-mort-poids-des-ans",
    "nom": "Poids des ans",
    "tradition": "mort",
    "voie": null,
    "type": "attaque",
    "rang": 6,
    "conditions": null,
    "cible": "Une créature vivante et mortelle à votre portée",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Votre main devient flétrie et tavelée lorsque vous la tendez pour toucher la cible, puis reprend son apparence normale. Faites un jet d’attaque de Volonté contre l’Agilité de la cible. Sur un succès, vous faites visiblement vieillir la cible, de sorte qu’un enfant gagne en taille et en stature, tandis qu’un adulte grisonne et se fragilise. Le MJ détermine la catégorie d’âge de départ de la cible (généralement adulte), puis la cible vieillit de 1d3 catégories. (Les catégories sont : enfant, adolescent, jeune adulte, adulte, adulte d’âge moyen, adulte âgé, adulte vénérable et cadavre). La cible doit également faire un test de Force avec 1 malus plus 1 malus par catégorie d’âge. En cas d’échec, la cible subit des dégâts égaux à sa Santé suite au choc du vieillissement.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 79
    }
  },
  {
    "id": "phi-mort-siphon-de-vie",
    "nom": "Siphon de vie",
    "tradition": "mort",
    "voie": null,
    "type": "attaque",
    "rang": 6,
    "conditions": null,
    "cible": "Jusqu’à cinq créatures vivantes à portée moyenne",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Des volutes noires émergent de votre poitrine et s’étendent pour toucher vos cibles. Chaque créature effectue un test d’Agilité avec 1 désavantage. Sur un échec, une cible subit 1d6 dégâts et se retrouve immobilisée aussi longtemps que vous vous concentrez. Pour chaque cible qui subit ces dégâts, vous gagnez un bonus cumulatif à votre valeur de Santé égal aux dégâts infligés à la cible par ce sort. Lorsque vous utilisez une action pour continuer à vous concentrer sur le sort, chaque créature immobilisée par celui-ci subit 1d6 dégâts et vous gagnez un bonus cumulatif à la Santé égal à ces dégâts. Une cible immobilisée peut utiliser une action pour faire un test de Force avec 1 désavantage. Sur un succès, elle se débarrasse de l’affliction immobilisé. Tant qu’au moins une cible est immobilisée par ce sort, vous êtes également immobilisé. Si un effet vous déplace au-delà de la portée moyenne d’une cible immobilisée, cette dernière n’est plus immobilisée. Le bonus à votre Santé se dissipe lorsque vous terminez un repos.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 79
    }
  },
  {
    "id": "phi-mort-ange-de-la-mort",
    "nom": "Ange de la mort",
    "tradition": "mort",
    "voie": null,
    "type": "utilitaire",
    "rang": 7,
    "conditions": null,
    "cible": null,
    "zone": null,
    "duree": "1 h",
    "dureeNorm": {
      "type": "heures",
      "n": 1
    },
    "effet": "Votre corps s’écroule et se retrouve inconscient, tandis que votre âme s’envole, telle une sombre copie de votre personne physique. Elle est semi-solide et difficile à repérer dans les ombres et les ténèbres. Elle n’est plus assujettie à votre corps pendant toute la durée du sort. Si votre corps est encore en vie lorsque le sort prend fin, votre âme le rejoint instantanément et il n’est plus inconscient. • Lorsque votre conscience se trouve dans votre âme séparée de votre corps, vous bénéficiez des avantages et des inconvénients suivants : • Vous disposez de vision des ténèbres si ce n’était pas déjà le cas. Cela vous permet de voir dans les zones obscurcies par les ombres et les ténèbres situées à portée moyenne comme si elles étaient éclairées et dans les zones obscurcies par les ténèbres situées au-delà de cette distance comme si elles étaient seulement obscurcies par les ombres. • Vous êtes immunisé contre les dégâts causés par le froid, la maladie, le feu et le poison. Vous ne pouvez pas cumuler de Folie. Vous êtes immunisé contre les afflictions endormi, aveuglé, assourdi, malade, fatigué, immobilisé, empoisonné et ralenti. • Les armes vous infligent seulement la moitié dégâts. • Vous pouvez vous déplacer à travers des obstacles solides et dans des espaces occupés par d’autres créatures. Vous ignorez les effets dus au déplacement en terrain difficile. • Vous devenez invisible lorsque vous êtes obscurci par les ombres ou les ténèbres. • Vous n’avez pas de valeur de Force. Vous ne pouvez pas faire de jet d’attaque ni de test de Force et vous êtes immunisé contre tout effet qui vise la Force ou nécessite un jet basé sur la Force. • Vous pouvez utiliser une action pour toucher une créature située à votre portée. Faites un jet d’attaque de Volonté contre l’Agilité de la cible. Sur un succès, la cible subit 3d6 dégâts et subit un malus cumulatif de –6 à sa valeur de Santé. Tant qu’elle subit ce malus, elle est affaiblie. Il persiste jusqu’à ce qu’elle termine un repos. Si la cible est neutralisée alors qu’elle souffre de ce malus, elle périt. • Votre âme et votre corps partagent les mêmes statistiques, mais les dommages subis s’appliquent séparément. Ainsi, si votre âme subit 6 dégâts, votre corps ne les subira pas. Si votre âme est neutralisée, votre corps doit faire un test de Force avec 3 désavantages. En cas d’échec, il meurt et votre âme est totalement détruite. • Si votre corps est neutralisé, vous devez faire un test de Volonté avec 3 désavantages. En cas d’échec, votre âme revient immédiatement dans votre corps, quelle que soit la distance. Si votre corps périt, votre âme devient une ombre sous le contrôle du MJ et ne conserve aucune de ses statistiques d’origine.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 80
    }
  },
  {
    "id": "phi-mort-inhumer",
    "nom": "Inhumer",
    "tradition": "mort",
    "voie": null,
    "type": "attaque",
    "rang": 8,
    "conditions": null,
    "cible": "Jusqu’à dix créatures debout au sol à portée longue",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Des cris emplissent l’air tandis que des mains squelettiques surgissent sous chaque cible et tentent de l’entraîner sous terre. Une cible doit réussir un test d’Agilité avec 3 désavantages ou être tirée sous terre, enterrée vivante à 1,80 m de profondeur (moins si le sort a été lancé sur un sol moins profond). Une cible ensevelie subit 1d6 dégâts et se retrouve aveuglée et assourdie. À la fin de chaque round, elle subit 1d6 dégâts jusqu’à ce qu’elle ne soit plus ensevelie. Elle peut utiliser une action pour se dégager en effectuant un test de Force avec 1 désavantage. Sur un succès, elle remonte de 60 cm vers la surface. Une créature peut libérer une cible enterrée en creusant. Elle peut utiliser ses mains, ou d’autres appendices, pour creuser sur une profondeur de 30 cm par round de travail. Si elle utilise des outils, comme une pelle, elle creuse de 80 cm par round de travail. Si la cible est ensevelie dans la pierre, une créature peut creuser seulement en utilisant des outils et gagne alors 2,5 cm par round passé à travailler ainsi. Plusieurs créatures travaillant ensemble peuvent libérer les cibles plus rapidement. Certains sorts peuvent accélérer l’exhumation des cibles affectées, à la discrétion du MJ.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 80
    }
  },
  {
    "id": "phi-mort-desagreger",
    "nom": "Désagréger",
    "tradition": "mort",
    "voie": null,
    "type": "attaque",
    "rang": 9,
    "conditions": null,
    "cible": "Une créature avec une Santé inférieure ou égale à 100 et qui se trouve dans votre champ de vision et à portée extrême",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Faites un jet d’attaque de Volonté contre sa Force. Si elle a une valeur de Santé de 50 ou moins, vous obtenez un succès automatique. Sur un succès, la cible subit des dégâts égaux à sa Santé et son corps se désagrège tandis que son âme s’enfonce en hurlant dans le Royaume des morts ou en Enfer. Effet secondaire. Vous devez réussir un test de Force avec 4 désavantages ou subir 5d6 dégâts. Si le total de votre jet est inférieur ou égal à 0, vous subissez des dégâts égaux à votre Santé.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": "Vous ne subissez pas l’effet secondaire de ce sort.",
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 80
    }
  },
  {
    "id": "phi-mort-tuez-les-tous",
    "nom": "Tuez-les tous",
    "tradition": "mort",
    "voie": null,
    "type": "attaque",
    "rang": 10,
    "conditions": null,
    "cible": null,
    "zone": "Sphère d’un rayon de 8 km centrée sur un point situé à moins de 15 km",
    "duree": null,
    "dureeNorm": null,
    "effet": "Lorsque vous lancez ce sort, vous devez vous concentrer pendant 1 min, durant laquelle vous murmurez des paroles abjectes. Lorsque vous terminez, toutes les créatures de la zone ressentent de vives douleurs. Elles subissent 20 dégâts chacune tandis que leur visage devient gris et cireux. Une créature neutralisée par ce sort périt. Effet secondaire. Vous devez réussir un test de Force avec 5 désavantages ou subir un malus permanent de –10 à votre Santé. Si le total de votre jet est inférieur ou égal à 0, Père Trépas apparaît dans un espace dégagé situé à votre portée, arrache votre âme et l’emporte au Royaume des morts. Vous mourez.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 80
    }
  },
  {
    "id": "phi-nature-feuilles-mortes",
    "nom": "Feuilles mortes",
    "tradition": "nature",
    "voie": null,
    "type": "utilitaire",
    "rang": 0,
    "conditions": null,
    "cible": null,
    "zone": "Une sphère de 2 m de rayon centrée sur un point à portée courte",
    "duree": "1 min",
    "dureeNorm": {
      "type": "minutes",
      "n": 1
    },
    "effet": "Des feuilles apparaissent et tombent dans la zone, l’obscurcissant partiellement pendant la durée du sort.",
    "declenche": "À votre tour, vous pouvez utiliser une action déclenchée pour lancer ce sort.",
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 81
    }
  },
  {
    "id": "phi-nature-pousses-agrippantes",
    "nom": "Pousses agrippantes",
    "tradition": "nature",
    "voie": null,
    "type": "attaque",
    "rang": 0,
    "conditions": null,
    "cible": "Une créature dotée d’un corps physique et se trouvant au sol à portée courte",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Des plantes grimpantes s’élèvent pour agripper les membres de la cible. Faites un jet d’attaque de Volonté contre sa Force. En cas de succès, elle est ralentie pendant 1 min. Si la cible n’est pas en contact avec le sol à la fin du round, elle se débarrasse de l’affliction ralenti. Elle perd également l’affliction si elle subit des dégâts de feu.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 81
    }
  },
  {
    "id": "phi-nature-bouffee-de-pollen",
    "nom": "Bouffée de pollen",
    "tradition": "nature",
    "voie": null,
    "type": "attaque",
    "rang": 1,
    "conditions": null,
    "cible": null,
    "zone": "Un cube de 4 m d’arête, partant d’un point situé à portée moyenne",
    "duree": "1 min",
    "dureeNorm": {
      "type": "minutes",
      "n": 1
    },
    "effet": "Une poussière jaune-vert se répand dans la zone et y reste pendant toute la durée du sort. Toute créature respirante qui se trouve dans la zone lorsque vous lancez le sort ou qui y entre avant la fin du sort doit réussir un test de Force avec 1 désavantage ou être affaiblie jusqu’à la fin du sort. Lorsqu’elle est ainsi affaiblie, elle effectue ses tests de Perception avec 2 désavantages. Tout vent dans la zone disperse la poussière et met fin au sort. Lorsque le sort prend fin, si le sol sous la zone est fait de terre, des plantes fleuries s’y étendent et forment un terrain difficile jusqu’à ce qu’elles soient éliminées.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 81
    }
  },
  {
    "id": "phi-nature-langue-verte",
    "nom": "Langue verte",
    "tradition": "nature",
    "voie": null,
    "type": "utilitaire",
    "rang": 1,
    "conditions": null,
    "cible": null,
    "zone": null,
    "duree": "1 min",
    "dureeNorm": {
      "type": "minutes",
      "n": 1
    },
    "effet": "Pendant la durée du sort, vous pouvez communiquer avec n’importe quelle plante, y compris les créatures végétales, que vous touchez. La communication avec les plantes ordinaires n’est possible que si les questions sont simples. Une plante typique ne connaît que son environnement immédiat et son existence en tant que plante, et ses réponses sont généralement vagues.",
    "declenche": null,
    "sacrifice": "Vous pouvez utiliser une action et dépenser une utilisation de ce sort pour soigner des dégâts égaux à la moitié de votre vitesse de guérison.",
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 81
    }
  },
  {
    "id": "phi-nature-lierre-veneneux",
    "nom": "Lierre vénéneux",
    "tradition": "nature",
    "voie": null,
    "type": "attaque",
    "rang": 2,
    "conditions": null,
    "cible": null,
    "zone": "Cercle de 10 m de rayon au sol centré sur un point situé à portée moyenne",
    "duree": null,
    "dureeNorm": null,
    "effet": "Les plantes rampantes feuillues poussent en abondance au centre du cercle et prolifèrent dans la zone d’effet, qui devient un terrain difficile jusqu’à ce qu’elles soient éliminées. Toute créature se trouvant dans la zone lorsqu’elles apparaissent ou qui y pénètre doit réussir un test de Force avec 1 désavantage ou être empoisonnée jusqu’à ce qu’elle termine un repos. Lorsqu’une créature est ainsi empoisonnée, elle est également affaiblie.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 81
    }
  },
  {
    "id": "phi-nature-peau-epineuse",
    "nom": "Peau épineuse",
    "tradition": "nature",
    "voie": null,
    "type": "attaque",
    "rang": 2,
    "conditions": null,
    "cible": null,
    "zone": null,
    "duree": "1 h",
    "dureeNorm": {
      "type": "heures",
      "n": 1
    },
    "effet": "Une profusion de vilaines épines et de plantes grimpantes tordues jaillit de votre peau et recouvre votre corps pendant toute la durée du sort. Cette végétation vous offre les avantages suivants : • Vous gagnez un bonus de +2 en Défense. • Vous ne pouvez pas être déplacé contre votre volonté ou mis à terre lorsque vous êtes debout sur le sol. • Vous effectuez vos jets d’attaque avec des armes de mêlée avec 1 avantage. • Vos attaques en mêlée infligent 1d6 dégâts supplémentaires grâce aux épines qui sortent de votre corps. • Lorsque vous subissez des dégâts venant d’une créature située à moins d’un mètre de vous ou qu’une créature réussit un jet d’attaque pour vous saisir, l’assaillant doit réussir un test d’Agilité avec 3 désavantages ou subir 2d6 dégâts. Si une créature qui vous a saisi subit ces dégâts, vous vous débarrassez de l’affliction saisi. Spécial. Si vous êtes sous l’effet du sort peau de chêne (L’Ombre, p. 134) en plus de celui-ci, augmentez le bonus total à votre Défense accordé par chaque sort de +5.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 81
    }
  },
  {
    "id": "phi-nature-allie-vegetal",
    "nom": "Allié végétal",
    "tradition": "nature",
    "voie": null,
    "type": "utilitaire",
    "rang": 3,
    "conditions": null,
    "cible": "Une plante vivante ordinaire de Gabarit 1 ou inférieur, enracinée dans le sol et située à portée moyenne",
    "zone": null,
    "duree": "1 h",
    "dureeNorm": {
      "type": "heures",
      "n": 1
    },
    "effet": "La cible s’extrait du sol et devient une plante animée contrainte (voir p. 143) pour la durée du sort, après quoi elle s’enracine à l’endroit où elle se trouve et redevient une plante ordinaire. La plante est amicale envers vous, utilise une action et se déplace selon vos instructions (nul besoin de faire une action), à condition que vous soyez à portée moyenne. Si la plante est neutralisée, elle meurt et le sort prend fin.",
    "declenche": "A votre tour, vous pouvez utiliser une action déclenchée pour lancer ce sort, mais la durée devient 1 min.",
    "sacrifice": "Vous pouvez utiliser une action et dépenser une utilisation de ce sort pour lancer le sort vignes entravantes (L’Ombre, p. 135).",
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 81
    }
  },
  {
    "id": "phi-nature-vesses-de-loup-tumescentes",
    "nom": "Vesses-de-loup tumescentes",
    "tradition": "nature",
    "voie": null,
    "type": "utilitaire",
    "rang": 3,
    "conditions": null,
    "cible": null,
    "zone": "Jusqu’à cinq cubes, d’un mètre de côté, reposant sur le sol et partant de points situés à portée courte",
    "duree": "1 min ; voir l’effet",
    "dureeNorm": {
      "type": "autre",
      "texte": "1 min ; voir l’effet"
    },
    "effet": "Une vesse-de-loup géante apparaît à l’intérieur de chaque zone d’effet et y reste pendant toute la durée du sort ou jusqu’à ce qu’elle soit détruite. Une vesse est un objet de Gabarit 1 avec une Défense de 5 et une Santé de 20. Chaque fois qu’une créature se déplace à moins de 3 m d’une vesse-de-loup ou qu’un objet solide en frappe une, elle libère un nuage de spores dans un rayon de 3 m centré sur un point de son espace. Ce nuage obscurcit fortement sa zone et reste en place pendant 1 round ou jusqu’à ce qu’il soit dispersé par le vent. Chaque créature vivante qui respire dans la zone où le nuage apparaît ou qui y pénètre doit réussir un test de Force avec 1 désavantage ou subir 2d6 dégâts et être empoisonnée pendant 1 min. Si une créature est déjà empoisonnée par ce sort, elle subit 2d6 dégâts supplémentaires à la place.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 81
    }
  },
  {
    "id": "phi-nature-bosquet-sacre",
    "nom": "Bosquet sacré",
    "tradition": "nature",
    "voie": null,
    "type": "utilitaire",
    "rang": 4,
    "conditions": null,
    "cible": null,
    "zone": "Un hémisphère de 10 m de rayon centré sur un point au sol à portée moyenne",
    "duree": "8 h",
    "dureeNorm": {
      "type": "heures",
      "n": 8
    },
    "effet": "Vous insufflez de la magie dans la zone, ce qui rend les couleurs plus vives, les plantes plus fleuries et plus luxuriantes et les animaux pacifiques et amicaux. De plus, l’air devient agréable et odorant, tandis que des pétales blancs tombent du ciel avant de se fondre dans l’herbe. Tant que vous êtes dans la zone, les autres créatures ne peuvent pas percevoir l’intérieur si elles se trouvent à l’extérieur. Si vous êtes conscient lorsqu’une créature tente d’entrer dans la zone, vous pouvez lui refuser le passage et la téléporter à l’autre bout de la zone d’effet. Quatre fois avant la fin du sort, vous pouvez choisir d’appliquer l’un des effets suivants à toute créature dans la zone : soit la créature guérit d’un montant de dégâts égal à sa vitesse de guérison, soit vous lui retirez l’affliction malade ou empoisonné.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 83
    }
  },
  {
    "id": "phi-nature-pousses-toxiques",
    "nom": "Pousses toxiques",
    "tradition": "nature",
    "voie": null,
    "type": "utilitaire",
    "rang": 4,
    "conditions": "La zone doit contenir des plantes vivantes enracinées dans le sol",
    "cible": null,
    "zone": "Cercle de 10 m de rayon au sol centré sur un point situé à portée moyenne",
    "duree": "1 h",
    "dureeNorm": {
      "type": "heures",
      "n": 1
    },
    "effet": "Les feuilles, les tiges, les plantes rampantes et les fleurs poussent bien plus dru, transformant la zone en un terrain difficile qui reste ainsi jusqu’à ce qu’il soit déblayé. Si la zone contenait déjà un terrain difficile, toute créature qui tente de se déplacer à travers doit réussir un test de Force ou être immobilisée pendant 1 round. Les plantes de la zone exsudent des toxines pendant toute la durée du sort. À la fin de chaque round, chaque créature vivante dans la zone doit réussir un test de Force avec 1 désavantage ou être empoisonnée pendant 2d6 heures. Une créature déjà empoisonnée par ce sort subit 3d6 dégâts et la durée de l’affliction empoisonnée est prolongée de 1d6 heures. Une créature empoisonnée de cette manière est également ralentie.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 83
    }
  },
  {
    "id": "phi-nature-haie-de-ronces",
    "nom": "Haie de ronces",
    "tradition": "nature",
    "voie": null,
    "type": "utilitaire",
    "rang": 5,
    "conditions": null,
    "cible": null,
    "zone": "Jusqu’à vingt cubes, chacun de 4 m d’arête, partant de points de votre choix à portée longue et disposés de manière à former une barrière continue",
    "duree": "1 h",
    "dureeNorm": {
      "type": "heures",
      "n": 1
    },
    "effet": "Une haie d’épineux remplit la zone, offrant un abri à tout ce qui se trouve derrière elle pendant toute la durée du sort. Chaque cube de haie a une Défense de 5, une Santé de 15 et subit le double des dégâts dus au feu. Lorsqu’une créature effectue une attaque en mêlée contre la haie, elle doit réussir un test d’Agilité ou subir 1d6 dégâts. Une créature peut pénétrer dans la haie, mais elle doit faire un test de Force avec 1 désavantage. Sur un succès, elle peut continuer à se déplacer, mais considère la zone comme un terrain difficile. Sur un échec, elle ne progresse pas et ne peut plus se déplacer jusqu’à la fin du round. Lorsqu’une créature entre dans un cube de haie ou grimpe sur une haie, elle doit effectuer un test d’Agilité. En cas d’échec, elle subit 3d6 dégâts si elle se trouve à l’intérieur de la haie ou 2d6 dégâts si elle grimpe à sa surface. Une créature ne subit ces dégâts qu’une fois par round pour chaque cube avec lequel elle entre en contact. Lorsque le sort prend fin, la haie se dessèche et laisse derrière elle un amas de feuilles et de brindilles sèches.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 83
    }
  },
  {
    "id": "phi-nature-reincarnation",
    "nom": "Réincarnation",
    "tradition": "nature",
    "voie": null,
    "type": "utilitaire",
    "rang": 5,
    "conditions": null,
    "cible": "L’esprit d’une créature morte résidant au Royaume des morts ou en Enfer.",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Vous prononcez le nom de l’esprit. S’il demeure au Royaume des morts, vous le sommez d’apparaîte dans un espace dégagé à portée courte. S’il se trouve en Enfer, vous devez faire un test de Volonté avec un nombre de désavantages égal à sa valeur de Corruption (si elle est inconnue, c’est au MJ d’en décider). L’esprit d’une créature ayant une valeur de Corruption de 6 ou plus ne peut être affecté par ce sort. Sur un succès, l’esprit apparaît dans un espace dégagé à portée courte. Une fois l’esprit apparu, vous devez vous concentrer pendant 8 h, au cours desquelles vous façonnez un nouveau corps pour la créature à partir de boue, de bâtons et d’autres matériaux naturels. Lorsque vous terminez, le corps devient celui d’un humain, d’un nain, d’un halfelin ou d’une autre créature mortelle dépourvue du trait Puissante ascendance. L’esprit entre alors dans le corps qui prend vie. Vous prenez toutes les décisions concernant le nouveau corps, y compris son apparence et son âge apparent. Le corps a des valeurs moyennes de Force et d’Agilité et possède les valeurs d’Intellect et de Volonté de l’esprit. Si l’esprit est celui d’un membre décédé du groupe, il revient avec tous les bénéfices de ses choix de voie et de niveau du groupe. Il commence avec les valeurs d’attributs de sa nouvelle ascendance, puis les augmente en fonction des voies choisies précédemment. Si l’esprit appartenait à quelqu’un d’autre, il possède les talents, les sorts et les autres qualités que cette personne avait de son vivant (à la discrétion du MJ). Une fois que l’esprit s’est installé dans son nouveau corps, la créature doit réussir un test de Volonté avec 3 désavantages ou gagner 1d6 Folie. Effet secondaire. Vous devez effectuer un test de Force avec 2 désavantages. En cas d’échec, vous gagnez 1d6 Folie et êtes fatigué jusqu’à ce que vous terminiez un repos.",
    "declenche": null,
    "sacrifice": "Vous pouvez utiliser une action et dépenser une utilisation de ce sort pour choisir une créature située à votre portée. Vous la touchez, ce qui la guérit tous ses dégâts et la débarrasse des afflictions malade et empoisonné.",
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 83
    }
  },
  {
    "id": "phi-nature-appelez-le-protecteur-de-la-nature",
    "nom": "Appelez le protecteur de la nature",
    "tradition": "nature",
    "voie": null,
    "type": "utilitaire",
    "rang": 6,
    "conditions": null,
    "cible": null,
    "zone": "Cube de 3 m d’arête reposant sur le sol et partant d’un point situé à portée moyenne",
    "duree": "8 h ; voir l’effet",
    "dureeNorm": {
      "type": "autre",
      "texte": "8 h ; voir l’effet"
    },
    "effet": "Un liéchi (L’Ombre, p. 244) sort du sol et apparaît dans la zone. Il y reste pendant toute la durée du sort. Lorsqu’il apparaît, vous pouvez lui expliquer pourquoi vous l’avez appelé et quel service il peut vous rendre. Si vous décrivez un service qui permettrait de protéger ou d’aider la nature d’une manière ou d’une autre, il accepte de vous aider. Sinon, vous pouvez lui offrir un cadeau ou un service en échange de son aide. Bien entendu, si votre demande offense le liéchi, il devient hostile et vous attaque, vous et vos compagnons. S’il accepte de servir, il vous accompagne pendant toute la durée du sort, tout en restant sous le contrôle du MJ. Tant qu’il est à votre service, il ne peut pas utiliser son action spéciale Éveil de la forêt, mais ses attaques infligent 2d6 dégâts supplémentaires. Si le liéchi meurt, le sort prend fin et il retourne à la terre. Sinon, lorsque le sort prend fin, il vous fait ses adieux et s’éloigne.",
    "declenche": null,
    "sacrifice": "Vous pouvez utiliser une action et dépenser une utilisation de ce sort pour lancer le sort forme de chêne gardien (L’Ombre, p. 135).",
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 83
    }
  },
  {
    "id": "phi-nature-passage-des-saisons",
    "nom": "Passage des saisons",
    "tradition": "nature",
    "voie": null,
    "type": "utilitaire",
    "rang": 6,
    "conditions": null,
    "cible": null,
    "zone": null,
    "duree": "8 h",
    "dureeNorm": {
      "type": "heures",
      "n": 8
    },
    "effet": "Vous êtes en harmonie avec les saisons jusqu’à ce que le sort prenne fin. La première saison à laquelle vous vous harmonisez correspond à celle dans laquelle vous vous trouvez, donc si c’est l’hiver, vous êtes en harmonie avec l’hiver. Vous pouvez utiliser une action à tout moment pour changer de saison. La saison à laquelle vous vous harmonisez vous confère certains avantages : Automne. Vos cheveux, si vous en avez, deviennent un tourbillon de rouges et d’or tandis que vous devenez l’automne. Lorsque vous êtes en harmonie avec cette saison, vous ne pouvez pas être charmé, contraint, étourdi ni stupéfait. Si vous aviez ces afflictions, elles sont réprimées jusqu’à la fin du sort ou jusqu’à ce que vous changiez de saison. De plus, vous pouvez utiliser une action pour toucher une créature et lui accorder un bonus de +5 à la Santé qui dure jusqu’à ce que vous changiez de saison ou que le sort prenne fin. Printemps. Vos cheveux, si vous en avez, deviennent d’un vert éclatant lorsque le printemps s’installe en vous. Lorsque vous êtes en harmonie avec cette saison, chaque fois que vous effectuez un tour rapide, vous effectuez tous les jets d’attaque et les tests avec 1 avantage pendant 1 round. De plus, vous bénéficiez d’un bonus de +5 à la Santé. Été. Vos cheveux, si vous en avez, deviennent d’un jaune éclatant, presque aussi luisants que le soleil. Lorsque vous êtes en harmonie avec cette saison, vous émettez de la lumière dans une sphère de 5 m de rayon centrée sur un point de votre espace, et vos attaques infligent 1d6 dégâts supplémentaires. De plus, vous bénéficiez d’un bonus de +10 à la Santé. Hiver. Vos cheveux, si vous en avez, deviennent d’un blanc de neige. Lorsque vous êtes en harmonie avec cette saison, à chaque fois que vous faites un tour lent, vous effectuez tous les jets d’attaque et les tests avec 1 avantage pendant 1 round. De plus, vous irradiez un froid mordant dans un rayon de 5 m centré sur un point de votre espace. À la fin de chaque round, chaque créature que vous choisissez au sein de la zone doit réussir un test de Force ou subir 2d6 dégâts.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 84
    }
  },
  {
    "id": "phi-nature-abondance",
    "nom": "Abondance",
    "tradition": "nature",
    "voie": null,
    "type": "utilitaire",
    "rang": 7,
    "conditions": null,
    "cible": null,
    "zone": "Sphère d’un rayon de 1,5 km centrée sur un point au sol dans votre champ de vision",
    "duree": "Permanente",
    "dureeNorm": {
      "type": "autre",
      "texte": "Permanente"
    },
    "effet": "Vous imprégnez la zone d’une magie enrichissante, de sorte qu’au cours des 1d6 h suivantes, toutes les plantes poussent jusqu’à atteindre le double de leur taille normale. La zone devient un terrain difficile. De plus, toute culture ou plante comestible voit sa production doubler. Effet secondaire. Vous devez réussir un test de Volonté avec 3 désavantages ou être fatigué jusqu’à ce que vous terminiez un repos.",
    "declenche": null,
    "sacrifice": "Vous pouvez utiliser une action et dépenser une utilisation de ce sort pour guérir tous vos dégâts.",
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 84
    }
  },
  {
    "id": "phi-nature-eveiller-les-bois",
    "nom": "Éveiller les bois",
    "tradition": "nature",
    "voie": null,
    "type": "utilitaire",
    "rang": 8,
    "conditions": null,
    "cible": "Jusqu’à dix arbres vivants à l’intérieur d’un cube de 10 m d’arête, reposant sur le sol et partant d’un point dans votre champ de vision à portée longue",
    "zone": null,
    "duree": "1 h",
    "dureeNorm": {
      "type": "heures",
      "n": 1
    },
    "effet": "Vous transformez chaque cible en arbre animé contraint (voir p. 134) pour la durée du sort, après quoi l’arbre s’enracine là où il se trouve et redevient un arbre ordinaire. Chaque arbre est amical envers vous, utilise une action et se déplace selon vos instructions (nul besoin d’action), à condition que vous soyez à portée longue. Si un arbre est neutralisé, il meurt et le sort prend fin pour lui.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 84
    }
  },
  {
    "id": "phi-nature-incarner-la-nature",
    "nom": "Incarner la nature",
    "tradition": "nature",
    "voie": null,
    "type": "utilitaire",
    "rang": 9,
    "conditions": null,
    "cible": null,
    "zone": "Un carré sur le sol, de 5 m de côté, partant d’un point dans votre champ de vision",
    "duree": "12 h",
    "dureeNorm": {
      "type": "heures",
      "n": 12
    },
    "effet": "La terre s’agite dans la zone et se soulève pour devenir une incarnation de la nature (voir p. 140) qui se dresse dans la zone et y reste pour la durée du sort ou jusqu’à ce qu’elle soit neutralisée, ce qui met fin au sort. Lorsque la créature apparaît, vous devez effectuer un jet d’attaque de Volonté avec 1 désavantage contre sa Volonté. En cas de succès, l’incarnation est contrainte tant que vous vous concentrez. En cas d’échec, elle est libre d’agir comme elle l’entend. Elle se montre hostile envers toutes les créatures autres que les animaux et les plantes. Si elle n’est pas contrainte, il profite du prochain tour disponible pour attaquer la créature la plus proche qu’elle assimile à une menace. Lorsque le sort prend fin, l’incarnation s’effondre au sol dans son espace et y nourrit la terre pendant 1d6 ans. Jusqu’à la fin de cet effet, toutes les plantes de la zone triplent de taille et la zone est considérée comme un terrain difficile. Effet secondaire. Vous devez faire un test de Volonté avec 4 désavantages. En cas d’échec, vous subissez un malus de –1d6 à la Puissance qui dure 1 mois et 1 jour. Si le total de votre jet est inférieur ou égal à 0, vous êtes transformé en arbre ordinaire et restez sous cette forme jusqu’à ce que vous soyez abattu, ce qui vous tue.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 84
    }
  },
  {
    "id": "phi-nature-guerir-la-terre",
    "nom": "Guérir la terre",
    "tradition": "nature",
    "voie": null,
    "type": "utilitaire",
    "rang": 10,
    "conditions": null,
    "cible": null,
    "zone": "Un carré au sol, de 15 km de côté, partant d’un point dans votre champ de vision",
    "duree": null,
    "dureeNorm": null,
    "effet": "Lorsque vous lancez ce sort, vous devez vous concentrer pendant 24 h, au cours desquelles vous devez être capable de voir la zone d’effet. La terre doit avoir subi un effet dommageable pour être affectée par ce sort. Lorsque vous avez terminé, vous imprégnez la zone avec une magie curative pour réparer les dommages causés. Une plaine desséchée devient une prairie verdoyante, une forêt brûlée se remplit d’arbres sains, les cratères produits par la magie disparaissent, etc. Le sort supprime également tout stigmate du Vide (Arcanes du seigneur Démon) dans la zone et ferme tous les trous, brèches ou fissures qui mènent au Vide. Effet secondaire. Vous devez effectuer un test de Force avec 5 désavantages. En cas d’échec, vous êtes fatigué. À la fin de chaque septième jour, vous pouvez répéter le jet et vous débarrasser de l’affliction en cas de succès. Il n’y a pas d’autre moyen d’éliminer cette affliction. Chaque fois que vous ratez votre jet pour vous en débarrasser, vous subissez un malus cumulatif de –10 à la Santé.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 84
    }
  },
  {
    "id": "phi-necromancie-marque-du-necromancien",
    "nom": "Marque du nécromancien",
    "tradition": "necromancie",
    "voie": null,
    "type": "attaque",
    "rang": 0,
    "conditions": null,
    "cible": "Une créature à votre portée",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Votre main noircit alors que vous la tendez vers la cible. Effectuez un jet d’attaque d’Intellect contre l’Agilité de la cible. En cas de succès, vous la touchez et laissez l’empreinte d’une main noire à l’endroit touché. Pendant 1 round, lorsque la cible subit des dégâts, elle en subit 1d6 de plus.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": "La cible est également affaiblie pendant 1 round.",
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 85
    }
  },
  {
    "id": "phi-necromancie-voler-le-visage",
    "nom": "Voler le visage",
    "tradition": "necromancie",
    "voie": null,
    "type": "utilitaire",
    "rang": 0,
    "conditions": null,
    "cible": "Une créature morte située à votre portée, de forme humanoïde et dont la tête est encore intacte",
    "zone": null,
    "duree": "1 h",
    "dureeNorm": {
      "type": "heures",
      "n": 1
    },
    "effet": "Vous touchez la cible et faites en sorte que son visage se détache de son crâne et s’attache au vôtre, où il reste pour la durée du sort. Il fusionne avec le vôtre pour donner l’impression d’être fait de tissus vivants, ce qui vous permet de vous faire passer pour la créature décédée. Lorsque le sort prend fin, le visage pourrit et se détache de votre tête.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 85
    }
  },
  {
    "id": "phi-necromancie-armure-d-os",
    "nom": "Armure d’os",
    "tradition": "necromancie",
    "voie": null,
    "type": "utilitaire",
    "rang": 1,
    "conditions": null,
    "cible": null,
    "zone": null,
    "duree": "1 h",
    "dureeNorm": {
      "type": "heures",
      "n": 1
    },
    "effet": "Des os s’extraient du sol sous vos pieds et remontent le long de votre corps jusqu’à vous recouvrir entièrement. Pour la durée du sort, vous avez une Défense de 15 et vous fonctionnez comme si vous portiez une armure légère. Lorsque vous portez cette armure, chaque fois qu’une créature située à moins de 1 m de vous vous attaque avec une arme et réussit son jet d’attaque, des éclats d’os volent vers l’assaillant, l’obligeant à faire un test d’Agilité. En cas d’échec, il subit 1d3 dégâts.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 85
    }
  },
  {
    "id": "phi-necromancie-puanteur-du-charnier",
    "nom": "Puanteur du charnier",
    "tradition": "necromancie",
    "voie": null,
    "type": "attaque",
    "rang": 1,
    "conditions": null,
    "cible": null,
    "zone": "Un cône de 5 m de long ayant pour origine un point de l’espace que vous occupez",
    "duree": null,
    "dureeNorm": null,
    "effet": "Vous soufflez un nuage brun nauséabond qui se répand dans la zone avant de se dissiper. Chaque créature vivante qui respire dans la zone doit réussir un test de Force avec 1 désavantage ou être étourdie pendant 1 round et affaiblie pendant 1 min par la suite.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 85
    }
  },
  {
    "id": "phi-necromancie-linceul-funeraire",
    "nom": "Linceul funéraire",
    "tradition": "necromancie",
    "voie": null,
    "type": "utilitaire",
    "rang": 2,
    "conditions": null,
    "cible": null,
    "zone": null,
    "duree": "1 min",
    "dureeNorm": {
      "type": "minutes",
      "n": 1
    },
    "effet": "Des ombres apparaissent et se rassemblent autour de vous, vous obscurcissant partiellement pour la durée du sort. Ces ombres vous accordent 1 avantage sur les jets d’attaque que vous effectuez en lançant des sorts offensifs de Nécromancie et vous imposent 1 désavantage sur les tests que vous effectuez pour résister à ces sorts. De plus, à tout moment, une fois par round, vous pouvez utiliser une action déclenchée pour faire en sorte que les ombres émettent un bruit strident. Chaque créature dans un rayon de 3 m autour de vous (vous excepté) doit faire un test de Volonté. Une créature qui échoue subit 1 Folie. Sur un succès, elle devient immunisée contre cet effet de votre linceul funéraire jusqu’à ce qu’elle termine un repos.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 85
    }
  },
  {
    "id": "phi-necromancie-pouvoir-necromantique",
    "nom": "Pouvoir nécromantique",
    "tradition": "necromancie",
    "voie": null,
    "type": "utilitaire",
    "rang": 2,
    "conditions": null,
    "cible": null,
    "zone": null,
    "duree": "Jusqu’à ce que vous terminiez un repos",
    "dureeNorm": {
      "type": "autre",
      "texte": "Jusqu’à ce que vous terminiez un repos"
    },
    "effet": "La magie noire imprègne votre corps et améliore votre contrôle des morts-vivants que vous créez. Le nombre de morts-vivants que vous pouvez contraindre est doublé jusqu’à la fin de ce sort.",
    "declenche": null,
    "sacrifice": "Vous pouvez utiliser une action et dépenser une utilisation de ce sort pour récupérer une utilisation d’un sort de Nécromancie de rang 1 ou inférieur que vous avez appris.",
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 86
    }
  },
  {
    "id": "phi-necromancie-lamentation",
    "nom": "Lamentation",
    "tradition": "necromancie",
    "voie": null,
    "type": "utilitaire",
    "rang": 3,
    "conditions": null,
    "cible": null,
    "zone": "Un cône de 10 m de long ayant pour origine un point de l’espace que vous occupez",
    "duree": null,
    "dureeNorm": null,
    "effet": "Vous poussez un cri terrifiant qui retentit dans toute la zone. Toute créature vivante en son sein doit faire un test de Force. Une créature subit 4d6 dégâts, gagne 1 Folie et est assourdie pendant 1 min en cas d’échec. Sur un succès, elle subit seulement la moitié des dégâts.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 86
    }
  },
  {
    "id": "phi-necromancie-faux-spectrale",
    "nom": "Faux spectrale",
    "tradition": "necromancie",
    "voie": null,
    "type": "attaque",
    "rang": 3,
    "conditions": "Vous devez tenir votre focale à deux mains",
    "cible": null,
    "zone": null,
    "duree": "1 h",
    "dureeNorm": {
      "type": "heures",
      "n": 1
    },
    "effet": "Des ombres mouvantes transforment votre focale en une faux que vous pouvez utiliser pendant toute la durée du sort. Lorsque la faux apparaît, et à chacun de vos tours jusqu’à la fin du sort, vous pouvez l’utiliser pour attaquer une créature située à votre portée. Elle fonctionne comme une arme de finesse à deux mains qui inflige 2d6 + 2 dégâts. Vous pouvez utiliser l’Intellect à la place de l’attribut que vous utiliseriez normalement pour attaquer avec elle. Enfin, lorsqu’une créature est neutralisée par une attaque que vous portez avec cette arme, elle meurt.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 86
    }
  },
  {
    "id": "phi-necromancie-fleau-de-l-ame",
    "nom": "Fléau de l’âme",
    "tradition": "necromancie",
    "voie": null,
    "type": "attaque",
    "rang": 4,
    "conditions": null,
    "cible": null,
    "zone": null,
    "duree": "1 min",
    "dureeNorm": {
      "type": "minutes",
      "n": 1
    },
    "effet": "Des volutes de ténèbres s’élèvent de votre corps pendant toute la durée du sort. Lorsque vous le lancez et à chaque fois que vous utilisez une action déclenchée à votre tour pour le faire, vous pouvez flétrir l’âme d’une créature dotée d’une âme et située dans votre champ de vision à portée moyenne. Effectuez un jet d’attaque d’Intellect contre sa Volonté. Sur un succès, l’âme de la créature est flétrie pendant 1 min. Tant que son âme est ainsi flétrie, une créature est affaiblie et chaque fois qu’elle subit des dégâts d’une attaque émanant de vous ou d’un mort-vivant sous votre contrôle, elle gagne 1 Folie et vous ou une créature à portée courte guérissez de 2d6 dégâts.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 86
    }
  },
  {
    "id": "phi-necromancie-noyes-sous-les-asticots",
    "nom": "Noyés sous les asticots",
    "tradition": "necromancie",
    "voie": null,
    "type": "attaque",
    "rang": 4,
    "conditions": null,
    "cible": null,
    "zone": "Cercle d’un rayon de 3 m centré sur un point du sol à portée longue",
    "duree": "1 min",
    "dureeNorm": {
      "type": "minutes",
      "n": 1
    },
    "effet": "Des asticots grouillants sortent du sol. Ils obscurcissent partiellement la zone et transforment le sol en terrain difficile pour la durée du sort. Toute créature dans la zone quand les asticots apparaissent ou qui y pénètre ensuite doit faire un test de Force et un test de Volonté. Un échec au test de Force indique que la créature subit 3d6 dégâts, mâchée par les asticots, et qu’elle est affaiblie pendant 1 round. Un échec au jet de Volonté indique que la créature gagne 1 Folie.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 86
    }
  },
  {
    "id": "phi-necromancie-animation-d-enorme-cadavre",
    "nom": "Animation d’énorme cadavre",
    "tradition": "necromancie",
    "voie": null,
    "type": "utilitaire",
    "rang": 5,
    "conditions": null,
    "cible": "Un cadavre de Gabarit 3 ou inférieur à votre portée",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Lorsque vous lancez ce sort, vous devez vous concentrer pendant 1 min, durant laquelle vous maintenez un contact physique avec la cible. Lorsque vous terminez, elle devient un cadavre animé contraint de son Gabarit (appliquez l’archétype de cadavre animé du chapitre 2 à la créature de base). Une créature de Gabarit 2 compte pour un mort-vivant et demi, et une créature de Gabarit 3 compte pour deux morts-vivants quand il s’agit de déterminer le nombre de morts-vivants que vous pouvez contraindre. Créer un enchaîné. Si vous avez suffisamment de cadavres pour remplir un cube de 3 m d’arête et au moins quatre chaînes solides, vous pouvez utiliser ce sort pour créer un enchaîné contraint (L’Ombre, p. 233) au lieu d’un cadavre animé. Créer un chœur effroyable. Si vous avez récolté suffisamment de visages sur des cadavres pour les étaler sur une surface plane de 3 m de côté, vous pouvez utiliser ce sort pour créer un chœur épouvantable contraint (L’Ombre, p. 225) à la place d’un cadavre animé.",
    "declenche": null,
    "sacrifice": "Vous pouvez utiliser une action et dépenser une utilisation de ce sort pour qu’un mort-vivant que vous contraignez et qui se trouve à portée courte soigne 3d6 dégâts ou que deux créatures de ce type soignent 2d6 dégâts.",
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 86
    }
  },
  {
    "id": "phi-necromancie-appel-de-la-tombe",
    "nom": "Appel de la tombe",
    "tradition": "necromancie",
    "voie": null,
    "type": "attaque",
    "rang": 5,
    "conditions": null,
    "cible": "Jusqu’à six créatures dans votre champ de vision à portée longue",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Des fils d’énergie nécromantique jaillissent de votre main tendue et se dirigent vers les cibles. Pour chaque cible, faites un jet d’attaque d’Intellect contre son Agilité. Sur un succès, une cible subit 4d6 + 5 dégâts et tombe malade. Si elle est neutralisée alors qu’elle est ainsi malade, elle meurt et, 1 round plus tard, elle se relève sous la forme d’un cadavre animé contraint de son Gabarit (appliquez lui l’archétype de cadavre animé du chapitre 2). À chaque fois qu’une cible malade à cause de ce sort termine un repos, elle doit faire un test de Force. Elle subit un malus de –1d6 à la Santé en cas d’échec et se débarasse de l’affliction malade après sa troisième réussite. Le malus liée à cet effet est cumulatif et permanent.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": "La cible subit 2d6 dégâts supplémentaires.",
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 86
    }
  },
  {
    "id": "phi-necromancie-eveil-des-tombeaux",
    "nom": "Éveil des tombeaux",
    "tradition": "necromancie",
    "voie": null,
    "type": "utilitaire",
    "rang": 6,
    "conditions": null,
    "cible": null,
    "zone": "Cercle de 10 m de rayon centré sur un point du sol à portée longue",
    "duree": null,
    "dureeNorm": null,
    "effet": "1d3 + 1 troupes de cadavres animés contraints (voir p. 135) et 1d6 cadavres animés contraints (L’Ombre, p. 223) sortent du sol. Chaque troupe de cadavres compte comme une créature morte-vivante pour déterminer le nombre de morts-vivants que vous pouvez contraindre.",
    "declenche": null,
    "sacrifice": "Vous pouvez utiliser une action et dépenser une utilisation de ce sort pour guérir 4d6 dégâts à tous les morts-vivants à portée moyenne que vous contraignez.",
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 86
    }
  },
  {
    "id": "phi-necromancie-incarnation-de-la-mort",
    "nom": "Incarnation de la mort",
    "tradition": "necromancie",
    "voie": null,
    "type": "utilitaire",
    "rang": 6,
    "conditions": null,
    "cible": null,
    "zone": null,
    "duree": "1 h",
    "dureeNorm": {
      "type": "heures",
      "n": 1
    },
    "effet": "Vous libérez les ténèbres qui sont en vous pour devenir l’incarnation de la mort pour la durée du sort. Sous cette forme, vous bénéficiez des avantages et des inconvénients suivants. • Vous disposez du trait terrifiant. • Les ombres obscurcissent partiellement votre espace. • Lorsqu’une créature à portée courte est neutralisée, elle meurt et, 1 round plus tard, elle se relève sous la forme d’un cadavre animé contraint de son Gabarit (appliquez l’archétype de cadavre animé du chapitre 2 à la créature de base). • À la fin du round, chaque créature vivante à portée courte doit réussir un test de Force avec 1 désavantage ou subir 1d6 dégâts. Effet secondaire. Vous devez réussir un test de Force avec 3 désavantages ou subir 2d6 dégâts.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 86
    }
  },
  {
    "id": "phi-necromancie-abandon-de-l-enveloppe-mortelle",
    "nom": "Abandon de l’enveloppe mortelle",
    "tradition": "necromancie",
    "voie": null,
    "type": "utilitaire",
    "rang": 7,
    "conditions": "Vous devez avoir une âme",
    "cible": null,
    "zone": null,
    "duree": "Voir l’effet",
    "dureeNorm": {
      "type": "autre",
      "texte": "Voir l’effet"
    },
    "effet": "Lorsque vous lancez ce sort, vous devez vous concentrer pendant 1 min. Lorsque vous avez terminé, votre corps tombe à terre et votre âme se détache de la chair. Vous la contrôlez comme s’il s’agissait de votre corps, alors que ce dernier est considéré comme endormi. Le sort prend fin lorsque votre âme retourne dans l’espace occupé par votre corps. Pendant la durée du sort, votre âme est équivalente à vous, et vous bénéficiez des avantages et inconvénients suivants : Vision des ténèbres. Vous gagnez vision des ténèbres si vous ne la possédez pas déjà. Cela vous permet de voir dans les zones obscurcies par les ombres et les ténèbres situées à portée moyenne comme si elles étaient éclairées et dans les zones obscurcies par les ténèbres situées au-delà de cette distance comme si elles étaient seulement obscurcies par les ombres. Invisible. Vous êtes invisible pour toutes les créatures autres que les esprits, les animaux et les enfants. Force. Vous n’avez pas de valeur de Force, ce qui vous immunise contre les attaques contre votre Force ou les effets qui nécessitent un jet de Force. Vous ne pouvez cependant pas interagir avec des objets physiques. Santé. Tout dégât subi par votre corps ou votre âme est décompté de votre valeur de Santé. Intangible. Vous subissez la moitié des dégâts des armes, vous pouvez vous déplacer à travers des objets solides et d’autres créatures et vous ignorez les effets des déplacements en terrain difficile. Posséder un cadavre. Si vous vous déplacez dans un espace occupé par un cadavre, vous pouvez le posséder. Vous fusionnez pour devenir un zombi (L’Ombre, p. 261) jusqu’à ce que vous utilisiez une action pour quitter le cadavre, auquel cas il redevient un cadavre ordinaire. Si le zombi est neutralisé, votre âme est expulsée et vous ne pouvez plus posséder ce cadavre. Posséder un vivant. Vous pouvez utiliser une action pour tenter de posséder une créature située à votre portée et dotée d’une âme. Effectuez un jet d’attaque d’Intellect contre sa Volonté. En cas de succès, votre âme se déplace dans le corps de la créature. Tant que vous possédez la créature, vous conservez votre Intellect, votre Volonté et votre Santé, vos langues, vos professions et tous vos talents issus des voies et des sorts, mais vous gagnez les traits d’ascendance de votre victime. De plus, vous remplacez la personnalité de la créature par la vôtre. Lorsque vous possédez une créature, vous pouvez utiliser une action pour puisez dans les souvenirs et les expériences de votre victime. Effectuez un test d’Intellect. Sur un succès, vous pouvez poser une question à l’âme et recevoir une réponse sincère. Vous pouvez utiliser une action pour abandonner le corps et retourner à votre état d’âme. Par ailleurs, si le corps meurt alors que votre âme l’habite, vous pouvez soit utiliser l’option posséder un cadavre, soit quitter le corps. Neutralisé. Si vous êtes neutralisé alors que vous vous trouvez sous l’effet de ce sort, lancez un d6. Sur un 4 ou plus, votre âme retourne dans votre corps. Sur un 3 ou moins, votre corps meurt et votre âme devient une ombre (L’Ombre, p. 252), ne conservant aucune des statistiques que vous aviez de votre vivant. Quoi qu’il en soit, le sort s’achève. Effet secondaire. Vous devez réussir un test de Volonté avec 3 désavantages ou gagner 3d6 Folie.",
    "declenche": null,
    "sacrifice": "Vous pouvez utiliser une action et dépenser une utilisation de ce sort pour lancer le sort éveil des tombeaux.",
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 86
    }
  },
  {
    "id": "phi-necromancie-dechainement-de-la-machine-macabre",
    "nom": "Déchaînement de la machine macabre",
    "tradition": "necromancie",
    "voie": null,
    "type": "utilitaire",
    "rang": 8,
    "conditions": null,
    "cible": "Une pile d’os située à votre portée",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Lorsque vous lancez ce sort, vous devez vous concentrer pendant 1 h. Lorsque vous avez terminé, la cible fusionne pour devenir une machine macabre (L’Ombre, p. 245).",
    "declenche": null,
    "sacrifice": "Vous pouvez utiliser une action et dépenser une utilisation de ce sort pour que les morts-vivants à portée moyenne que vous avez contraints guérissent de tous leurs dégâts.",
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 87
    }
  },
  {
    "id": "phi-necromancie-legion-des-morts",
    "nom": "Légion des morts",
    "tradition": "necromancie",
    "voie": null,
    "type": "utilitaire",
    "rang": 9,
    "conditions": "Vous devez vous trouver dans un cimetière, un champ de bataille ou un site similaire contenant une quantité importante de cadavres",
    "cible": null,
    "zone": "Un carré sur le sol, de 100 m de côté, partant d’un point situé à votre portée",
    "duree": null,
    "dureeNorm": null,
    "effet": "Lorsque vous lancez ce sort, vous devez vous concentrer pendant 12 h. Le sol de la zone tremble et s’agite tandis que des cadavres s’en extraient. Ce sort crée une armée de 1d6 x 100 cadavres animés contraints (L’Ombre, p. 223). L’armée compte comme une seule créature morte-vivante pour déterminer le nombre de morts-vivants que vous pouvez contraindre. Effet secondaire. Vous devez réussir un test de Volonté avec 4 désavantages ou gagner 4d6 Folie. De plus, vous ne pouvez pas relancer ce sort tant que chaque créature créée par ce sort n’a pas été détruite.",
    "declenche": null,
    "sacrifice": "Vous pouvez utiliser une action et dépenser une utilisation de ce sort pour soigner tous les dégâts subis par vous-même et chaque mort-vivant créé par ce sort.",
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 87
    }
  },
  {
    "id": "phi-necromancie-fleau-mort-vivant",
    "nom": "Fléau mort-vivant",
    "tradition": "necromancie",
    "voie": null,
    "type": "utilitaire",
    "rang": 10,
    "conditions": null,
    "cible": null,
    "zone": "Sphère d’un rayon de 15 km centrée sur un point de votre champ de vision",
    "duree": "1 an et 1 jour",
    "dureeNorm": {
      "type": "autre",
      "texte": "1 an et 1 jour"
    },
    "effet": "Une sinistre obscurité se répand dans la zone, rendant toute vision en noir et blanc pour la durée du sort. Les créatures vivantes qui se trouvent dans la zone au moment où vous lancez le sort ne peuvent pas la quitter. Les énergies sombres qui imprègnent l’endroit empêchent l’âme des morts de s’en aller. Lorsqu’une créature mortelle périt dans la zone, son âme émerge de son corps mais ne peut se rendre au Royaume des morts ni en Enfer. Lancez un d6. L’âme devient une apparition (voir p. 134) sur un 1–5 ou un fantôme (L’Ombre, p. 233) sur un 6. De plus, les énergies nécromantiques relèvent le nouveau cadavre qui devient un mort-vivant 1d6 min après sa mort. Lancez un d6. Le cadavre devient un cadavre animé (L’Ombre, p. 223) sur un résultat de 1 à 5 ou un zombi (L’Ombre, p. 261) sur un 6. Les esprits et les morts-vivants créés par ce sort sont amicaux envers vous et obéissent à vos ordres, mais ils ne sont pas contraints. Effet secondaire. Vous devez réussir un test de Force avec 5 désavantages ou subir 10d6 dégâts. Si les dégâts vous neutralisent, Père Trépas apparaît dans un espace situé à moins d’un mètre de vous, s’empare de votre âme et la livre personnellement à l’Enfer. De plus, vous devez réussir un test de Volonté avec 5 désavantages ou subir un malus de –1d6 à la Puissance. À la fin de chaque semaine, le malus diminue de 1 jusqu’à atteindre 0.",
    "declenche": null,
    "sacrifice": null,
    "permanence": "Vous devez lancer ce sort sur la même zone une fois par an pendant 10 années consécutives.",
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 87
    }
  },
  {
    "id": "phi-ombre-habits-d-obscurcissement",
    "nom": "Habits d’obscurcissement",
    "tradition": "ombre",
    "voie": null,
    "type": "utilitaire",
    "rang": 0,
    "conditions": null,
    "cible": null,
    "zone": null,
    "duree": "1 h",
    "dureeNorm": {
      "type": "heures",
      "n": 1
    },
    "effet": "Les ombres se rassemblent autour de votre corps et y restent pendant toute la durée du sort. Vous êtes partiellement obscurci par les ombres lorsque vous vous trouvez dans des zones éclairées ou totalement obscurci par les ténèbres lorsque vous vous trouvez dans des zones d’ombre.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 88
    }
  },
  {
    "id": "phi-ombre-voler-l-ombre",
    "nom": "Voler l’ombre",
    "tradition": "ombre",
    "voie": null,
    "type": "attaque",
    "rang": 0,
    "conditions": null,
    "cible": "Une créature située à portée courte et dans votre champ de vision",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Vous tendez la main pour saisir l’ombre de la cible. Effectuez un jet d’attaque d’Intellect contre l’Agilité de la cible. Sur un succès, vous lui arrachez son ombre. Elle fusionne avec vous pendant 1 min, après quoi elle retourne auprès de la cible. Tant que vous possédez son ombre, vous effectuez vos jets d’attaque contre la cible avec 1 avantage, vous imposez 1 désavantage aux jets d’attaque qu’elle effectue contre vous et elle ne peut pas vous être cachée.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 88
    }
  },
  {
    "id": "phi-ombre-lames-obscures",
    "nom": "Lames obscures",
    "tradition": "ombre",
    "voie": null,
    "type": "attaque",
    "rang": 1,
    "conditions": null,
    "cible": null,
    "zone": "Un cône de 3 m de long partant d’un point situé à votre portée",
    "duree": null,
    "dureeNorm": null,
    "effet": "D’un geste vif de la main, vous criblez la zone d’éclats de ténèbres solidifiées. Chaque créature dans la zone doit faire un tests d’Agilité, avec 1 désavantage si elle est partiellement obscurcie par les ombres ou avec 2 désavantages si elle est totalement obscurcie par les ténèbres. Une créature qui échoue subit 2d6 dégâts, mais la moitié seulement si elle réussit.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 88
    }
  },
  {
    "id": "phi-ombre-tache-aveuglante",
    "nom": "Tache aveuglante",
    "tradition": "ombre",
    "voie": null,
    "type": "attaque",
    "rang": 1,
    "conditions": null,
    "cible": "Une créature située à portée courte et dans votre champ de vision",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Vous projetez un amas d’ombre sur la cible. Effectuez un jet d’attaque d’Intellect contre sa Perception. Sur un succès, les ténèbres s’accrochent à ses yeux et elle est aveuglée pendant 1 min. À la fin de chaque round, elle peut effectuer un test de Perception et mettre fin à l’effet sur un succès.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": "La cible est également affaiblie pendant 1 min.",
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 88
    }
  },
  {
    "id": "phi-ombre-lame-de-penombre",
    "nom": "Lame de pénombre",
    "tradition": "ombre",
    "voie": null,
    "type": "utilitaire",
    "rang": 2,
    "conditions": null,
    "cible": null,
    "zone": null,
    "duree": "1 min",
    "dureeNorm": {
      "type": "minutes",
      "n": 1
    },
    "effet": "Vous rassemblez une boule de ténèbres dans vos mains, puis vous l’étirez pour former une lame noire solide qui reste pendant toute la durée du sort ou jusqu’à ce que vous la lâchiez. Vous pouvez attaquer avec cette lame lorsque vous lancez ce sort et à nouveau lorsque vous utilisez une action pour ce faire. Vous faites le jet d’attaque en utilisant votre Intellect et la lame inflige 2d6 + 2 dégâts. Si la cible de l’attaque est obscurcie par les ombres ou les ténèbres, elle subit 1d6 dégâts supplémentaires.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 88
    }
  },
  {
    "id": "phi-ombre-serpents-d-ombre",
    "nom": "Serpents d’ombre",
    "tradition": "ombre",
    "voie": null,
    "type": "attaque",
    "rang": 2,
    "conditions": null,
    "cible": null,
    "zone": "Un cercle de 5 m de rayon centré sur un point d’une surface plane à portée moyenne",
    "duree": "1 min",
    "dureeNorm": {
      "type": "minutes",
      "n": 1
    },
    "effet": "Des serpents faits d’ombre se faufilent à l’intérieur de la zone pour la durée du sort. Lorsqu’ils apparaissent et à la fin de chaque round jusqu’à la fin du sort, chaque créature dans la zone doit réussir un test d’Agilité ou subir 1d6 dégâts et être affaiblie jusqu’à la fin du sort. À tout moment avant la fin du sort, vous pouvez utiliser une action, ou une action déclenchée à votre tour, pour déplacer les serpents d’au maximum 5 m.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 88
    }
  },
  {
    "id": "phi-ombre-ce-qui-grouille-dans-le-noir",
    "nom": "Ce qui grouille dans le noir",
    "tradition": "ombre",
    "voie": null,
    "type": "attaque",
    "rang": 3,
    "conditions": null,
    "cible": null,
    "zone": "Sphère de 5 m de rayon centrée sur un point à portée moyenne",
    "duree": "1 min",
    "dureeNorm": {
      "type": "minutes",
      "n": 1
    },
    "effet": "Des ténèbres magiques se répandent dans la zone et y restent pour la durée du sort. Elles obscurcissent totalement la zone d’effet. Si une partie de la zone est éclairée par la lumière créée par un sort Céleste de rang 3 ou plus, le sort d’Ombre prend fin. Lorsque les ténèbres apparaissent et à la fin de chaque round jusqu’à ce que le sort prenne fin, chaque créature dans la zone doit faire un test de Volonté avec 1 désavantage. Une créature gagne 1d3 Folie en cas d’échec. Sur un succès, elle devient immunisée contre cette utilisation du sort. Si une créature devient démente à la suite d’un tel gain, elle doit réussir un test de Force ou subir des dégâts égaux à sa Santé, car elle meurt de peur. Une créature immunisée contre l’affliction effrayé obtient automatiquement un succès sur ce test de Force.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 88
    }
  },
  {
    "id": "phi-ombre-jumeau-etrangleur",
    "nom": "Jumeau étrangleur",
    "tradition": "ombre",
    "voie": null,
    "type": "attaque",
    "rang": 3,
    "conditions": null,
    "cible": "Une ombre projetée par une créature à portée courte.",
    "zone": null,
    "duree": "1 min",
    "dureeNorm": {
      "type": "minutes",
      "n": 1
    },
    "effet": "Vous insufflez à la cible une magie qui l’anime. Lorsque vous lancez le sort, et à nouveau à la fin de chaque round, l’ombre animée attaque la créature qui la projette. Cette dernière doit réussir un test d’Agilité ou être saisie jusqu’à la fin du prochain round. Elle effectue le test avec 1 désavantage si elle se trouve dans une zone obscurcie par les ombres. Si la créature est déjà saisie, elle subit 3d6 dégâts tandis que l’ombre resserre son étreinte autour de son cou. Si l’ombre animée se déplace dans une zone éclairée, ou si vous commencez votre tour avec l’ombre animée dans une zone éclairée, vous devez réussir un test d’Intellect ou le sort prend fin immédiatement.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 88
    }
  },
  {
    "id": "phi-ombre-tenebres-glacantes",
    "nom": "Ténèbres glaçantes",
    "tradition": "ombre",
    "voie": null,
    "type": "attaque",
    "rang": 4,
    "conditions": null,
    "cible": null,
    "zone": "Cylindre de 10 m de haut et 5 m de rayon, centré sur un point situé à portée moyenne",
    "duree": null,
    "dureeNorm": null,
    "effet": "L’obscurité glaciale d’un ciel sans étoiles s’abat sur la zone, puis se dissipe. Chaque créature dans la zone subit 3d6 dégâts dus au froid et doit faire un test de Perception avec 2 désavantages. En cas d’échec, les yeux de la créature deviennent noirs, ce qui la rend aveuglée pendant 1 min. Tant qu’elle est ainsi aveuglée, elle est également affaiblie et ralentie. A la fin de chaque round, une créature aveuglée par ce sort peut faire un test de Perception avec 2 désavantages. Sur un succès, elle se débarrasse de l’affliction.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 88
    }
  },
  {
    "id": "phi-ombre-tentacules-du-vide",
    "nom": "Tentacules du Vide",
    "tradition": "ombre",
    "voie": null,
    "type": "attaque",
    "rang": 4,
    "conditions": null,
    "cible": "Un point à portée moyenne",
    "zone": null,
    "duree": "Concentration, jusqu’à 1 min",
    "dureeNorm": {
      "type": "concentration",
      "max": "jusqu’à 1 min"
    },
    "effet": "Des tentacules épais et rugueux, faits de ténèbres solidifiées, serpentent à 5 m de la cible et restent en place pendant toute la durée du sort. Lorsque vous lancez le sort et à nouveau lorsque vous utilisez une action pour vous concentrer dessus, choisissez jusqu’à cinq créatures situées à moins de 5 m de la cible. Chaque créature choisie doit réussir un test d’Agilité avec 1 désavantage. Une créature est saisie pendant 1 round en cas d’échec. Si une créature est déjà saisie de cette manière, elle subit un échec automatique au test d’Agilité et doit réussir un test de Force sous peine de subir 3d6 dégâts. Si une créature est blessée après avoir subi ces dégâts, elle est déplacée de 1 m vers la cible et subit 3d6 dégâts supplémentaires. Toute créature neutralisée par ces dégâts est aspirée par le point qui a servi de cible au sort et disparaît dans le Vide, où les démons la mettent en pièces. Une créature saisie par un tentacule peut l’attaquer. Un tentacule a une Défense de 5, une Santé de 20, une Force de 14 et une Agilité de 11. Si un tentacule est détruit, la créature qu’il saisissait est libérée et vous choisissez une créature de moins lorsque vous utilisez une action pour vous concentrer sur ce sort. Si le nombre de tentacules tombe à 0, le sort prend fin immédiatement.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 88
    }
  },
  {
    "id": "phi-ombre-horreur-d-ombre",
    "nom": "Horreur d’ombre",
    "tradition": "ombre",
    "voie": null,
    "type": "utilitaire",
    "rang": 5,
    "conditions": null,
    "cible": null,
    "zone": "Un cube de 2 m d’arête partant d’un point à portée longue.",
    "duree": "1 h ; voir l’effet",
    "dureeNorm": {
      "type": "autre",
      "texte": "1 h ; voir l’effet"
    },
    "effet": "Des volutes d’ombre se rassemblent pour former un grand monstre contraint (L’Ombre, p. 249) qui reste en place pour la durée du sort ou jusqu’à ce qu’il soit neutralisé, auquel cas il disparaît et le sort prend fin. La créature possède les traits terrifiant et volant ainsi qu’un bonus de +20 à la Santé. Vous êtes immunisé contre le trait horrifiant de cette créature. L’horreur d’ombre peut avoir l’apparence de votre choix.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 89
    }
  },
  {
    "id": "phi-ombre-obscurite-affaiblissante",
    "nom": "Obscurité affaiblissante",
    "tradition": "ombre",
    "voie": null,
    "type": "attaque",
    "rang": 5,
    "conditions": null,
    "cible": "Un cube de 5 m d’arête partant d’un point situé à portée longue",
    "zone": null,
    "duree": "Concentration, jusqu’à 1 min",
    "dureeNorm": {
      "type": "concentration",
      "max": "jusqu’à 1 min"
    },
    "effet": "Des vrilles de ténèbres traversent la zone, la rendant totalement obscurcie pour la durée du sort. Les ténèbres bloquent toute vision non magique. Lorsque vous utilisez une action pour vous concentrer sur ce sort, vous pouvez déplacer la zone de 5 m au maximum. Lorsque vous lancez le sort, et à nouveau lorsque vous utilisez une action pour vous concentrer dessus, les vrilles s’enroulent autour des créatures situées dans la zone, drainant leur vitalité. Chaque créature présente dans la zone doit faire un test de Force avec 1 désavantage. Lorsqu’une créature obtient un échec à ce jet, elle subit un malus de –10 à la Santé, qui s’aggrave de 10 à chaque nouvel échec. Le malus dure jusqu’à la fin du sort. Lorsqu’une créature subit un malus à la Santé à cause de ce sort, elle est affaiblie et ralentie. Pour chaque créature pénalisée par ce sort, vous bénéficiez d’un bonus de +3 à votre valeur de Santé. Le bonus obtenu grâce à cet effet dure 1 h.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 89
    }
  },
  {
    "id": "phi-ombre-serpents-d-obsidienne",
    "nom": "Serpents d’obsidienne",
    "tradition": "ombre",
    "voie": null,
    "type": "attaque",
    "rang": 6,
    "conditions": null,
    "cible": null,
    "zone": null,
    "duree": "Concentration, jusqu’à 1 min",
    "dureeNorm": {
      "type": "concentration",
      "max": "jusqu’à 1 min"
    },
    "effet": "Quatre vrilles de ténèbres solidifiées émergent de votre corps et restent en place pendant toute la durée du sort. Lorsque vous lancez le sort, et à nouveau lorsque vous utilisez une action pour vous concentrer dessus, vous pouvez attaquer avec vos vrilles. Pour chacune, choisissez une créature différente dans un rayon de 10 m et faites un jet d’attaque d’Intellect contre l’Agilité de la créature. En cas de succès, vous pouvez choisir l’un des effets suivants : • La créature subit 4d6 dégâts. • La créature subit 3d6 dégâts et est saisie par la vrille (Force 14). • La créature subit 3d6 + 2 dégâts et se fait repousser en ligne droite à 6 m de vous. • La créature subit 3d6 + 2 dégâts et se fait attirer vers vous jusqu’à ce qu’elle soit à 1 m de votre personne. • Une vrille peut être attaquée. Chacune a une valeur de Défense et de Santé égale à votre valeur d’Intellect. Les vrilles sont immunisées contre toute attaque ciblant un attribut et ne peuvent pas être victimes d’une affliction. Si une vrille est neutralisée, elle disparaît et le nombre d’attaques que vous pouvez effectuer avec ce sort est réduit de 1. Si les quatre vrilles disparaissent, le sort prend fin.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 89
    }
  },
  {
    "id": "phi-ombre-tombee-de-la-nuit",
    "nom": "Tombée de la nuit",
    "tradition": "ombre",
    "voie": null,
    "type": "utilitaire",
    "rang": 6,
    "conditions": null,
    "cible": null,
    "zone": "Sphère de 100 m de rayon centrée sur un point à portée extrême",
    "duree": "8 h",
    "dureeNorm": {
      "type": "heures",
      "n": 8
    },
    "effet": "Des ténèbres étouffantes s’échappent du centre de la zone et se répandent à l’intérieur, l’obscurcissant totalement pour la durée du sort. Les ténèbres bloquent toutes les formes de vision non magiques. Elles éteignent toute lumière magique présente dans la zone et toute lumière magique créée par un sort de rang 5 ou moins amenée dans cette zone. Tant que vous êtes dans la zone de ténèbres créée par ce sort, chaque fois que vous lancez un sort offensif d’Ombre, vous faites le jet d’attaque avec 3 avantages et vous imposez 3 désavantages aux tests effectués pour résister au sort. Vos sorts offensifs d’Ombre infligent 2d6 dégâts supplémentaires et les créatures créées par vos sorts d’Ombre infligent 1d6 dégâts supplémentaires lors de leurs attaques. Les esprits et les morts-vivants présents dans la zone y voient comme si elle était obscurcie par des ténèbres ordinaires. De plus, ces créatures effectuent leurs jets d’attaque et leurs tests avec 3 avantages et infligent 2d6 dégâts supplémentaires lors de leurs attaques.",
    "declenche": null,
    "sacrifice": "Vous pouvez utiliser une action et dépenser une utilisation de ce sort pour lancer le sort horreur d’ombre.",
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 89
    }
  },
  {
    "id": "phi-ombre-porte-d-ombre",
    "nom": "Porte d’ombre",
    "tradition": "ombre",
    "voie": null,
    "type": "utilitaire",
    "rang": 7,
    "conditions": null,
    "cible": "Un point à votre portée",
    "zone": null,
    "duree": "8 h",
    "dureeNorm": {
      "type": "heures",
      "n": 8
    },
    "effet": "Une tache noire apparaît sur la cible, puis s’agrandit verticalement jusqu’à devenir un disque noir d’un rayon de 3 m qui reste en place pendant toute la durée du sort. Cette porte d’ombre ne se voit pas si on la regarde de côté et obscurcit totalement tout ce qui se trouve derrière elle. Toute créature qui franchit la porte entre dans un royaume d’ombre, qui existe dans l’espace étroit entre la réalité et le Vide, et y reste jusqu’à la fin du sort. Elle est alors expulsée dans la réalité dans un espace dégagé au choix du MJ dans un rayon de 5 m autour de la porte. Le royaume apparaît exactement comme le monde normal, sauf que tout est en noir et blanc. Les voyageurs qui franchissent la porte trouvent les structures telles qu’elles apparaissent dans le monde réel et voient les créatures présentes dans la réalité comme si elles étaient intangibles et faites de fumée. Les créatures de la réalité ne peuvent en aucun cas être affectées par les créatures présentes dans le royaume d’ombre et vice versa. Les sons émanant de ces projections d’ombre ne sont pas audibles à plus d’un mètre des créatures qui les produisent, et même de près, ils sont sourds et étouffés. Une créature qui voyage dans le royaume d’ombres se déplace à une vitesse cinq fois supérieure à la normale, de sorte que les voyageurs peuvent parcourir 22,5 km à l’heure en marchant ou 60 km à l’heure en courant. Bien qu’aucune créature ne soit originaire de ce royaume frontalier, les voyageurs aperçoivent parfois des démons flottant à la périphérie de leur vision, spectacles choquants de ces êtres atroces désireux d’entrer dans notre monde. À tout moment avant la fin du sort, vous pouvez utiliser une action pour créer une sortie au royaume d’ombres. Elle prend la forme d’un disque blanc de 5 m de rayon qui reste en place jusqu’à la fin du sort. Toute créature qui la franchit retourne dans la réalité.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 89
    }
  },
  {
    "id": "phi-ombre-penombre",
    "nom": "Pénombre",
    "tradition": "ombre",
    "voie": null,
    "type": "utilitaire",
    "rang": 8,
    "conditions": null,
    "cible": null,
    "zone": null,
    "duree": "4 h",
    "dureeNorm": {
      "type": "heures",
      "n": 4
    },
    "effet": "Les ténèbres enveloppent votre corps et vous vous transformez en une ombre vivante. La transformation affecte également tout ce que vous avez équipé et transportez, bien que l’on considère que vous maniez une focale lorsqu’il s’agit de lancer des sorts. Jusqu’à la fin du sort, vous bénéficiez des avantages suivants lorsque vous êtes sous cette forme. • Vous disposez de vision des ténèbres si ce n’était pas déjà le cas. Cela vous permet de voir dans les zones obscurcies par les ombres et les ténèbres situées à portée moyenne comme si elles étaient éclairées et dans les zones obscurcies par les ténèbres situées au-delà de cette distance comme si elles étaient seulement obscurcies par les ombres. • Vous êtes immunisé contre les dégâts causés par le froid, la maladie, le feu ou le poison. • Vous êtes immunisé contre les afflictions suivantes : endormi, aveuglé, assourdi, malade, fatigué, immobilisé, empoisonné et ralenti. • Vous subissez la moitié des dégâts des attaques venant d’une arme. • Vous traversez les objets solides et les autres créatures. Vous ignorez les effets dus au déplacement en terrain difficile. • Vous êtes invisible lorsque vous vous trouvez dans des zones obscurcies par des ombres ou des ténèbres. • Vous n’avez pas de valeur de Force. Vous ne pouvez pas interagir physiquement avec les objets et vous êtes immunisé contre toute attaque visant votre Force ou à laquelle vous pouvez résister par un test de Force. • Vous pouvez utiliser une action pour toucher une créature situé à votre portée. Effectuez un jet d’attaque d’Intellect contre l’Agilité de la créature. Sur un succès, vous touchez la créature et votre contact glacial lui inflige 6d6 dégâts. Effet secondaire. Vous devez faire un test de Volonté avec 4 désavantages. En cas d’échec, vous gagnez 1 Corruption, ou 1d3 Corruption si le total de votre jet est inférieur ou égal à 0.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 89
    }
  },
  {
    "id": "phi-ombre-eclipse",
    "nom": "Éclipse",
    "tradition": "ombre",
    "voie": null,
    "type": "utilitaire",
    "rang": 9,
    "conditions": null,
    "cible": "Le soleil ou la lune",
    "zone": null,
    "duree": "Voir l’effet",
    "dureeNorm": {
      "type": "autre",
      "texte": "Voir l’effet"
    },
    "effet": "Un disque d’ombre cache la cible tant qu’elle reste dans le ciel et que vous voyez sa position. Chaque créature qui peut voir l’effet gagne 1 Folie. Si la cible était le soleil, il apparaît maintenant comme un disque noir avec une couronne ardente. Si la cible était la lune, elle apparaît maintenant comme un disque gris, presque invisible dans le ciel nocturne. Toutes les zones qui seraient éclairées par le soleil sont maintenant partiellement obscurcies par des ombres, tandis que toutes les zones éclairées par la lune sont maintenant fortement obscurcies par des ombres épaisses. Le sort prend fin lorsque le soleil ou la lune n’est plus dans le ciel. Jusqu’à la fin du sort, les créatures qui lancent des sorts Célestes ou d’autres sorts qui créeraient des zones de lumière constatent que les sorts n’ont aucun effet, même si leurs utilisations sont dépensées normalement.",
    "declenche": null,
    "sacrifice": "Vous pouvez utiliser une action et dépenser une utilisation de ce sort pour lancer le sort pénombre.",
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 90
    }
  },
  {
    "id": "phi-ombre-tache-affamee",
    "nom": "Tache affamée",
    "tradition": "ombre",
    "voie": null,
    "type": "attaque",
    "rang": 10,
    "conditions": null,
    "cible": null,
    "zone": "Sphère d’un mètre de diamètre partant d’un point situé à portée courte",
    "duree": "Concentration, jusqu’à 1 h ; voir l’effet",
    "dureeNorm": {
      "type": "concentration",
      "max": "jusqu’à 1 h ; voir l’effet"
    },
    "effet": "Une boule de ténèbres absolues ondoyantes apparaît à l’intérieur de la zone et y reste pendant toute la durée du sort. Lorsque vous utilisez une action pour vous concentrer sur ce sort, vous pouvez déplacer la zone d’au maximum 10 m dans n’importe quelle direction. Si ce mouvement fait entrer une créature dans la zone, la créature peut plonger hors de la trajectoire à condition de réussir un test d’Agilité. Toute créature ou objet de Gabarit 1 ou inférieur entrant dans la zone subit des dégâts égaux à sa Santé et disparaît. Une créature de Gabarit 2 ou 3 qui entre dans la zone subit des dégâts égaux à la moitié de sa Santé et la partie de son corps qui est entrée en contact avec la zone disparaît. Une créature plus grande peut éviter d’entrer en contact avec la zone en réussissant un test d’Agilité lorsqu’elle la traverse. La zone efface des portions d’objets de Gabarit 2 ou plus qui la rencontrent, de sorte que le sort peut anéantir un pan de mur ou une partie d’une grande statue. Si votre concentration est interrompue, le sort ne prend pas fin. Au lieu de cela, la sphère se déplace de 2d6 m en ligne droite vers vous à la fin de chaque round. Le sort prend fin lorsque sa durée arrive à son terme, lorsque vous utilisez une action pour mettre fin au sort tout en vous concentrant dessus ou lorsque vous êtes détruit par le sort. Effet secondaire. Vous devez effectuer un test de Force avec 5 désavantages. En cas d’échec, vous subissez des dégâts égaux à votre Santé et disparaissez de l’existence comme si vous étiez entré dans la zone du sort.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 90
    }
  },
  {
    "id": "phi-ordre-choisir-le-resultat",
    "nom": "Choisir le résultat",
    "tradition": "ordre",
    "voie": null,
    "type": "utilitaire",
    "rang": 0,
    "conditions": null,
    "cible": null,
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Vous tentez d’exercer votre volonté sur la réalité pour y mettre de l’ordre. Effectuez un jet de Volonté avec 2 désavantages. Sur un succès, la prochaine fois que vous faites un jet d’attaque ou un test avant la fin du prochain round, vous pouvez faire de ce jet un succès. En cas d’échec, vous êtes affaibli pendant 1 round.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 91
    }
  },
  {
    "id": "phi-ordre-frappe-ordonnee",
    "nom": "Frappe ordonnée",
    "tradition": "ordre",
    "voie": null,
    "type": "utilitaire",
    "rang": 0,
    "conditions": null,
    "cible": null,
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Lorsque vous réussissez un jet d’attaque pour une attaque qui inflige un montant de dégâts variable, vous pouvez utiliser une action déclenchée pour lancer ce sort. Ne lancez pas les dés, faites comme si vous aviez obtenu 4 sur chacun.",
    "declenche": "Lorsque vous réussissez un jet d’attaque pour une attaque qui inflige un montant de dégâts variable, vous pouvez utiliser une action déclenchée pour lancer ce sort. Ne lancez pas les dés, faites comme si vous aviez obtenu 4 sur chacun.",
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 91
    }
  },
  {
    "id": "phi-ordre-defense-ordonnee",
    "nom": "Défense ordonnée",
    "tradition": "ordre",
    "voie": null,
    "type": "utilitaire",
    "rang": 1,
    "conditions": null,
    "cible": null,
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "À votre tour, vous pouvez utiliser une action déclenchée pour lancer ce sort. Pendant 1 round, chaque fois qu’une créature fait un jet d’attaque contre vous ou que vous devez faire un test pour résister à une attaque, vous ne lancez pas le d20 et faites comme si vous aviez obtenu un 10.",
    "declenche": "À votre tour, vous pouvez utiliser une action déclenchée pour lancer ce sort. Pendant 1 round, chaque fois qu’une créature fait un jet d’attaque contre vous ou que vous devez faire un test pour résister à une attaque, vous ne lancez pas le d20 et faites comme si vous aviez obtenu un 10.",
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 91
    }
  },
  {
    "id": "phi-ordre-prison-de-logique",
    "nom": "Prison de logique",
    "tradition": "ordre",
    "voie": null,
    "type": "attaque",
    "rang": 1,
    "conditions": null,
    "cible": "Une créature de Gabarit 2 ou moins dans votre champ de vision à portée courte",
    "zone": null,
    "duree": "Voir l’effet",
    "dureeNorm": {
      "type": "autre",
      "texte": "Voir l’effet"
    },
    "effet": "Des chaînes de mots se dirigent à toute vitesse vers la cible. Faites un jet d’attaque de Volonté contre l’Agilité de la cible. Sur un succès, elle est piégée dans une prison de logique pendant 1 min. Tant qu’elle est ainsi piégée, elle ne peut pas utiliser d’actions ni d’actions déclenchées, et elle ne peut pas se déplacer. De plus, elle est immunisée contre les dégâts et les afflictions provenant de l’extérieur de son espace. À la fin de chaque round, la cible peut effectuer un test d’Intellect avec 1 désavantage. En cas de succès, elle s’échappe de la prison de logique et met fin au sort.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 91
    }
  },
  {
    "id": "phi-ordre-exigence",
    "nom": "Exigence",
    "tradition": "ordre",
    "voie": null,
    "type": "attaque",
    "rang": 2,
    "conditions": null,
    "cible": "Une créature à portée courte qui peut vous entendre",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Décrivez une activité que vous comptez voir la cible faire et qui demande de faire une action ou de se déplacer. La prochaine fois que la cible effectue un tour avant la fin du prochain round, elle peut faire ce que vous avez décrit, auquel cas elle effectue tous les jets associés à l’activité avec 3 avantages. Si elle ne veut pas, elle doit faire un test de Volonté avec 1 désavantage. Sur un succès, elle ignore votre ordre, sur un échec elle subit 3d6 dégâts et reçoit 1d3 Folie en plus de devoir obéir à votre ordre.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 92
    }
  },
  {
    "id": "phi-ordre-zone-interdite",
    "nom": "Zone interdite",
    "tradition": "ordre",
    "voie": null,
    "type": "utilitaire",
    "rang": 2,
    "conditions": null,
    "cible": null,
    "zone": "Cube de 3 m d’arête, partant d’un point à portée moyenne",
    "duree": "1 min",
    "dureeNorm": {
      "type": "minutes",
      "n": 1
    },
    "effet": "Vous tentez d’empêcher les créatures d’entrer dans la zone pendant la durée du sort. Toute créature se trouvant dans la zone au moment où vous lancez le sort peut la quitter librement. Mais si une créature tente d’entrer dans la zone, elle doit faire un test de Force avec 1 désavantage. En cas d’échec, elle subit 4d6 dégâts et cesse de se déplacer une fois arrivée au bord de la zone d’effet. Sur un succès, elle ignore les effets de ce sort.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 92
    }
  },
  {
    "id": "phi-ordre-imposer-la-verite",
    "nom": "Imposer la vérité",
    "tradition": "ordre",
    "voie": null,
    "type": "attaque",
    "rang": 3,
    "conditions": null,
    "cible": "Une créature à portée courte qui peut vous entendre",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Faites un jet d’attaque de Volonté avec 1 avantage contre la Volonté de la cible. En cas de succès, vous obligez la cible à dire la vérité pendant 1 min. Une cible ainsi affectée sait que si elle ment ou dit une contre-vérité, les conséquences seront terribles : elle subira 1d6 dégâts et recevra 1d3 Folie. Cela ne peut se produire qu’une seule fois par round, quel que soit le nombre de mensonges qu’elle raconte. Si elle devient démente après ce gain de Folie, elle subit la forme de démence de votre choix.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": "L’effet dure 1 h au lieu de 1 min.",
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 92
    }
  },
  {
    "id": "phi-ordre-protection",
    "nom": "Protection",
    "tradition": "ordre",
    "voie": null,
    "type": "utilitaire",
    "rang": 3,
    "conditions": null,
    "cible": "Une créature située dans votre champ de vision et à portée moyenne",
    "zone": null,
    "duree": "1 min ; voir l’effet",
    "dureeNorm": {
      "type": "autre",
      "texte": "1 min ; voir l’effet"
    },
    "effet": "Des glyphes incandescents sortent de votre bouche et se rassemblent autour de la cible, tournant lentement autour d’elle pendant la durée du sort. Ces glyphes ont une Santé de 30. Chaque fois que la cible devrait subir des dégâts, ils sont appliqués aux glyphes. Si le total des dégâts est égal ou supérieur à la Santé des glyphes, ces derniers disparaissent et le sort prend fin.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 92
    }
  },
  {
    "id": "phi-ordre-perte-de-puissance",
    "nom": "Perte de puissance",
    "tradition": "ordre",
    "voie": null,
    "type": "attaque",
    "rang": 4,
    "conditions": null,
    "cible": "Une créature à portée moyenne",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Vous entonnez des mots de création fragmentés pour priver la cible de sa capacité à manier la magie. Faites un jet d’attaque de Volonté contre la Volonté de la cible. En cas de succès, elle est affaiblie pendant 1 h. Tant qu’elle est ainsi affaiblie, elle subit un malus de –1d6 à la Puissance (avec une valeur minimum de 0). Une cible affectée peut utiliser une action pour faire un test de Volonté avec 3 désavantages. En cas de succès, elle se débarrasse de l’affliction et met fin au sort.",
    "declenche": null,
    "sacrifice": "Vous pouvez utiliser une action et dépenser une utilisation de ce sort pour soigner tous vos dégâts et vous débarrasser de 1 Folie.",
    "permanence": null,
    "jet20": "La cible est également stupéfaite pendant 1 round.",
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 92
    }
  },
  {
    "id": "phi-ordre-stabilite-mentale",
    "nom": "Stabilité mentale",
    "tradition": "ordre",
    "voie": null,
    "type": "utilitaire",
    "rang": 4,
    "conditions": null,
    "cible": "Jusqu’à cinq créatures à portée courte",
    "zone": null,
    "duree": "1 min",
    "dureeNorm": {
      "type": "minutes",
      "n": 1
    },
    "effet": "Vous réorganisez les pensées de chaque cible pour favoriser leur stabilité et leur santé mentale. Jusqu’à la fin du sort, une cible ne peut pas cumuler de Folie et elle est immunisée contre les afflictions charmé, contraint et effrayé.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 92
    }
  },
  {
    "id": "phi-ordre-espace-ordonne",
    "nom": "Espace ordonné",
    "tradition": "ordre",
    "voie": null,
    "type": "utilitaire",
    "rang": 5,
    "conditions": null,
    "cible": null,
    "zone": "Un cube de 10 m d’arête partant d’un point à portée longue",
    "duree": "1 h",
    "dureeNorm": {
      "type": "heures",
      "n": 1
    },
    "effet": "Des symboles lumineux imbriqués les uns dans les autres apparaissent en périphérie de la zone pour former une barrière solide. Cette barrière est immunisée contre tous les dégâts. Les créatures et les objets ne peuvent en aucun cas la traverser. La barrière émet également un champ invisible qui s’étend sur 20 m de part et d’autre. Ce champ impose l’ordre et interfère avec la magie de Téléportation et d’autres formes de voyage magique. Si une créature souhaite utiliser la magie pour se rendre dans un espace situé à l’intérieur du champ, elle doit effectuer un test de Volonté avec 3 désavantages. Sur un échec, la créature subit 5d6 dégâts et réapparaît dans l’espace qu’elle a quitté. Sur un succès, elle subit seulement la moitié des dégâts et franchit la barrière.",
    "declenche": null,
    "sacrifice": "Vous pouvez utiliser une action et dépenser une utilisation de ce sort pour lancer le sort dictat (Compagnon du Seigneur Démon, p. 94).",
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 92
    }
  },
  {
    "id": "phi-ordre-puissant-appel",
    "nom": "Puissant appel",
    "tradition": "ordre",
    "voie": null,
    "type": "attaque",
    "rang": 5,
    "conditions": null,
    "cible": "Une créature dans votre champ de vision",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Lorsque vous prononcez le mot d’appel, un glyphe tombe de votre langue et se dissout dans l’air. Faites un jet d’attaque de Volonté contre la Volonté de la cible. Si la cible a une valeur de Santé de 50 ou moins, vous effectuez le jet avec 1 avantage. Sur un succès, la cible se téléporte dans un espace dégagé situé à votre portée, tombe à terre et est immobilisée pendant 1 h. Tant qu’elle est ainsi immobilisée, elle est également affaiblie. A la fin de chaque round, la cible peut effectuer un jet de Volonté avec 2 désavantages et mettre fin à l’effet sur elle-même en cas de succès.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": "La cible subit également 3d6 dégâts.",
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 92
    }
  },
  {
    "id": "phi-ordre-eradiquer-l-infestation",
    "nom": "Éradiquer l’infestation",
    "tradition": "ordre",
    "voie": null,
    "type": "attaque",
    "rang": 6,
    "conditions": null,
    "cible": "Jusqu’à cinq créatures dans votre champ de vision à portée moyenne",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Vous prononcez des mots de pouvoir pour purger la zone de vos ennemis. Chaque cible doit effectuer un test de Force. Une fée le fait avec 1 désavantage, un démon avec 2 désavantages et un monstre avec 3 désavantages. Une cible subit 6d6 dégâts en cas d’échec, la moitié sur un succès. Un monstre subit 4d6 dégâts supplémentaires.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 93
    }
  },
  {
    "id": "phi-ordre-la-force-de-l-ordre",
    "nom": "La force de l’ordre",
    "tradition": "ordre",
    "voie": null,
    "type": "utilitaire",
    "rang": 6,
    "conditions": null,
    "cible": null,
    "zone": null,
    "duree": "1 h",
    "dureeNorm": {
      "type": "heures",
      "n": 1
    },
    "effet": "La magie s’infiltre dans votre corps, lui conférant force et vigueur pour faire régner l’ordre dans le monde. Le sort a différents effets décrits ci-après, qui durent tous pendant toute la durée du sort. Imposer l’ordre. Lorsqu’une créature contrôlée par le joueur ou le MJ et située à portée courte lance un d20, vous pouvez utiliser une action déclenchée pour effectuer un test de Volonté. En cas de succès, vous remplacez le nombre obtenu par un 1 ou un 20. Magie affaiblie. Lorsqu’une créature à portée moyenne lance un sort offensif, vous pouvez imposer 1 désavantage au jet d’attaque et accorder 1 avantage aux tests effectués par d’autres créatures pour résister à l’attaque. Lorsque vous le faites, le sort déclencheur inflige la moitié des dégâts. Emprise de l’ordre. Vous pouvez utiliser une action pour faire un jet d’attaque de Volonté contre une créature dans votre champ de vision à portée moyenne. Sur un succès, la créature est immobilisée. Elle reste immobilisée jusqu’à ce qu’elle utilise une action pour faire un test de Force avec 1 désavantage et le réussisse.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 93
    }
  },
  {
    "id": "phi-ordre-purger-le-chaos",
    "nom": "Purger le chaos",
    "tradition": "ordre",
    "voie": null,
    "type": "utilitaire",
    "rang": 7,
    "conditions": null,
    "cible": null,
    "zone": "Une sphère de 50 m de rayon centrée sur un point à votre portée",
    "duree": "1 h",
    "dureeNorm": {
      "type": "heures",
      "n": 1
    },
    "effet": "Une lumière grise jaillit du point que vous touchez et y reste pendant toute la durée du contact, transformant l’obscurité en ombres et les ombres en lumière dans toute la zone. Le sort dispose des effets décrits ci-dessous, qui persistent tous pendant toute la durée du sort. Résultats statiques. Lorsque vous lancez le sort et à la fin de chaque round suivant, lancez un d20 et un d6. Chaque jet effectué par une créature dans la zone à l’aide d’un d20 ou d’un d6 utilise le résultat de vos jets à la place des jets qu’elle a effectués. Lamentation des monstruosités. Tout démon, fée ou monstre présent dans la zone au moment où vous lancez le sort ou qui y pénètre ensuite doit réussir un test de Force avec 3 désavantages ou subir 3d6 dégâts et être affaibli jusqu’à quitter la zone d’effet. Toute créature neutralisée par ces dégâts est totalement effacée de l’existence. Suspension de la magie. Les sorts qui font effet dans la zone infligent la moitié des dégâts. A la fin de chaque round, vous pouvez utiliser une action déclenchée pour mettre fin à un effet de sort actif et durable qui affecte une créature, un objet ou une zone dans la zone de ce sort. Enfin, chaque créature présente dans la zone subit un malus de –3 à la Puissance tant qu’elle y reste. Annihiler le Chaos. Les sorts de la tradition du Chaos n’ont aucun effet lorsqu’ils sont lancés dans la zone ou lorsqu’ils affectent des cibles ou des zones à l’intérieur de la zone d’effet. Effet secondaire. Vous devez faire un jet de Volonté avec 3 désavantages. Sur un succès, vous êtes fatigué jusqu’à ce que vous vous reposiez, sur un échec vous subissez 6d6 dégâts et êtes stupéfait pendant 1d6 h.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 93
    }
  },
  {
    "id": "phi-ordre-emprisonne-par-une-logique-infaillible",
    "nom": "Emprisonné par une logique infaillible",
    "tradition": "ordre",
    "voie": null,
    "type": "attaque",
    "rang": 8,
    "conditions": null,
    "cible": "Une créature ou un objet de Gabarit 3 ou inférieur situé à votre portée",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Vous touchez l’objet ou effectuez un jet d’attaque de Volonté contre l’Agilité de la créature. Contre un objet ou sur un succès contre une créature, vous emprisonnez la cible dans une prison de logique, où elle reste pendant 1 an et 1 jour. Tant qu’elle est enfermée dans cette prison, elle ne vieillit pas, n’a ni faim ni soif et est immunisée contre les dégâts, la Folie et toutes les afflictions. La cible ne peut être déplacée de son espace et y reste jusqu’à la fin du sort. Effet secondaire. Vous devez faire un test de Volonté avec 4 désavantages. En cas d’échec, vous ne pouvez pas récupérer d’utilisation de ce sort par quelque moyen que ce soit jusqu’à ce que l’effet prenne fin.",
    "declenche": null,
    "sacrifice": "Vous pouvez utiliser une action et dépenser une utilisation de ce sort pour récupérer des utilisations de sorts d’Ordre que vous avez dépensées. Le total de rangs des sorts récupérés ne peut excéder 8, sachant que les sorts de rang 0 comptent pour 0,5 rang.",
    "permanence": "Vous devez lancer ce sort une fois par an pendant 10 années consécutives sur une créature ou un objet encore affecté par un lancement précédent de ce sort. Vous obtenez une réussite automatique au jet d’attaque à chaque fois que vous lancez le sort, mais vous devez faire face à l’effet secondaire comme d’habitude.",
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 93
    }
  },
  {
    "id": "phi-ordre-voix-de-l-autorite-supreme",
    "nom": "Voix de l’autorité suprême",
    "tradition": "ordre",
    "voie": null,
    "type": "utilitaire",
    "rang": 9,
    "conditions": null,
    "cible": null,
    "zone": null,
    "duree": "Jusqu’à ce que vous terminiez un repos",
    "dureeNorm": {
      "type": "autre",
      "texte": "Jusqu’à ce que vous terminiez un repos"
    },
    "effet": "Vous parlez avec l’autorité ultime que vous confère votre engagement envers l’ordre. Jusqu’à la fin du sort, vous pouvez utiliser une action pour donner un ordre à une créature à portée moyenne qui peut vous entendre. Si la valeur de Volonté de la créature est inférieure ou égale à 15, elle devient contrainte jusqu’à la fin du sort ou jusqu’à ce qu’elle devienne démente ou soit neutralisée. Si la valeur de Volonté de la créature est supérieure à 15, vous devez effectuer un jet d’attaque de Volonté contre la sienne. Sur un succès, la créature est contrainte pendant 1 h, sur un échec, elle est immunisée contre les effets de cette utilisation du sort.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 93
    }
  },
  {
    "id": "phi-ordre-restaurer-la-realite",
    "nom": "Restaurer la réalité",
    "tradition": "ordre",
    "voie": null,
    "type": "attaque",
    "rang": 10,
    "conditions": null,
    "cible": null,
    "zone": "Sphère d’un rayon de 1,5 km centrée sur un point de votre champ de vision",
    "duree": null,
    "dureeNorm": null,
    "effet": "Vous prononcez les mots de création pour annuler les signes du chaos et des bouleversements dans la zone, avec les effets suivants. Arrêter les créatures artificielles. Chaque créature artificielle dans la zone devient un objet de son Gabarit, incapable d’utiliser des actions, de se déplacer ou de percevoir son environnement. Éradiquer les monstres. Chaque monstre de la zone subit 1d6 × 10 dégâts. Un monstre neutralisé par ces dégâts se transforme en poussière qui se disperse à la fin du round suivant. Bannir les démons. Chaque démon de la zone ayant une valeur de Santé inférieure ou égale à 50 se dissout, son essence étant renvoyée en hurlant dans le Vide. Les corps des démons noircissent et éclatent. Tout démon dans la zone ayant une valeur de Santé supérieure à 50 doit réussir un jet de Volonté avec 4 désavantages ou être détruit et renvoyé dans le Vide comme décrit précédemment. Tourmenter les fées. Chaque fée de la zone dont la valeur de Santé est inférieure ou égale à 50 est entravée par des menottes de fer qui restent en place pendant 1 semaine et 1 jour. Les menottes sont immunisées contre les dégâts et ne peuvent être enlevées par aucun moyen. Annulation de la magie. Tout effet magique en cours sur une créature, un objet ou un lieu de la zone, créé par un sort de rang 8 ou inférieur, prend fin immédiatement. Sceller la brèche. Toute brèche du Vide dans la zone se referme instantanément. Effet secondaire. Vous devez réussir un test de Volonté avec 5 désavantages ou subir 10d6 dégâts. Si vous êtes neutralisé, vous mourez et vous transformez immédiatement en statue de pierre.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 93
    }
  },
  {
    "id": "phi-primordiale-lecher-ses-plaies",
    "nom": "Lécher ses plaies",
    "tradition": "primordiale",
    "voie": null,
    "type": "utilitaire",
    "rang": 0,
    "conditions": null,
    "cible": null,
    "zone": null,
    "duree": "1 h",
    "dureeNorm": {
      "type": "heures",
      "n": 1
    },
    "effet": "Vous soignez un montant de dégâts égal à la moitié de votre vitesse de guérison. Pendant la durée du sort, vous effectuez vos jets pour éviter d’être malade ou empoisonné avec 1 avantage.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 94
    }
  },
  {
    "id": "phi-primordiale-puissance-primordiale",
    "nom": "Puissance primordiale",
    "tradition": "primordiale",
    "voie": null,
    "type": "utilitaire",
    "rang": 0,
    "conditions": null,
    "cible": null,
    "zone": null,
    "duree": "1 h",
    "dureeNorm": {
      "type": "heures",
      "n": 1
    },
    "effet": "Vous bénéficiez d’un bonus de +3 à la Santé pendant toute la durée du sort. Spécial. Si vous êtes sous l’effet de bête intérieure (L’Ombre, p. 137) lorsque vous lancez ce sort, vous ajoutez 1 h à sa durée. Si vous êtes sous l’effet de lécher vos plaies lorsque vous lancez ce sort, le bonus à la Santé de ce sort passe à +6. Enfin, si vous êtes sous l’effet de se cacher des animaux (L’ombre, p. 138), la durée de ce sort passe à 1 h et il ne prend pas fin même si vous attaquez un animal.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 94
    }
  },
  {
    "id": "phi-primordiale-cri-primal",
    "nom": "Cri primal",
    "tradition": "primordiale",
    "voie": null,
    "type": "attaque",
    "rang": 1,
    "conditions": null,
    "cible": null,
    "zone": "Un cube de 5 m d’arête partant d’un point à votre portée",
    "duree": null,
    "dureeNorm": null,
    "effet": "Toute la rage et la fureur de votre magie s’expriment à travers votre cri, qui s’entend dans un rayon de 1,5 km. Chaque créature de la zone doit faire un test de Force et un test de Volonté. Un échec au test de Force rend la créature assourdie pendant 1 min. Un échec au test de Volonté la rend effrayée pendant 1 min. Lorsqu’elle est ainsi effrayée, elle accorde 1 avantage aux jets d’attaque effectués contre elle. Spécial. Si vous êtes sous l’effet de puissance primordiale lorsque vous lancez ce sort, vous imposez 1 désavantage au test effectué pour lui résister.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 94
    }
  },
  {
    "id": "phi-primordiale-crochets-venimeux",
    "nom": "Crochets venimeux",
    "tradition": "primordiale",
    "voie": null,
    "type": "utilitaire",
    "rang": 1,
    "conditions": null,
    "cible": null,
    "zone": null,
    "duree": "1 min",
    "dureeNorm": {
      "type": "minutes",
      "n": 1
    },
    "effet": "Vos dents s’allongent pour former des crochets venimeux qui restent en place pendant toute la durée du sort. Attaquez avec. Ce sont des armes naturelles dotées de la propriété finesse qui infligent 1d6 + 1 dégâts. Lorsque vous réussissez un jet d’attaque avec vos crochets contre une créature, celle-ci doit réussir un test de Force avec 1 désavantage ou subir 1d6 dégâts dus au poison et être empoisonnée pendant 1 min. Si la créature est déjà empoisonnée, elle subit 1d6 dégâts supplémentaires.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 94
    }
  },
  {
    "id": "phi-primordiale-griffe-rapide",
    "nom": "Griffe rapide",
    "tradition": "primordiale",
    "voie": null,
    "type": "attaque",
    "rang": 2,
    "conditions": "Vous devez être sous l’effet du sort bête intérieure.",
    "cible": null,
    "zone": null,
    "duree": "Voir l’effet.",
    "dureeNorm": {
      "type": "autre",
      "texte": "Voir l’effet."
    },
    "effet": "Vous bénéficiez d’un bonus de +2 à la Vitesse jusqu’à la fin de l’effet de bête intérieure. Lorsque vous lancez ce sort et à nouveau en utilisant une action déclenchée à votre tour, vous pouvez vous déplacer jusqu’à votre Vitesse sans déclencher d’attaques gratuites et effectuer une attaque à mains nues ou une attaque avec une arme naturelle contre une créature située à votre portée pendant votre déplacement. Vous effectuez le jet d’attaque avec 2 avantages et l’attaque inflige 2d6 dégâts supplémentaires.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 94
    }
  },
  {
    "id": "phi-primordiale-nuee-d-animaux",
    "nom": "Nuée d’animaux",
    "tradition": "primordiale",
    "voie": null,
    "type": "utilitaire",
    "rang": 2,
    "conditions": null,
    "cible": null,
    "zone": "Carré de 3 m de côté, partant d’un point situé à portée moyenne et reposant sur une surface solide",
    "duree": "1 min ; voir l’effet",
    "dureeNorm": {
      "type": "autre",
      "texte": "1 min ; voir l’effet"
    },
    "effet": "Accompagnés de cris et de hurlements puissants, 1d3 + 1 nuées d’animaux contraints (L’Ombre, p. 217) apparaissent dans la zone et y restent pour la durée. Les animaux appelés sont appropriés à l’environnement dans lequel vous lancez ce sort. Le sort prend fin si toutes les nuées sont neutralisées.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 94
    }
  },
  {
    "id": "phi-primordiale-bete-enragee",
    "nom": "Bête enragée",
    "tradition": "primordiale",
    "voie": null,
    "type": "utilitaire",
    "rang": 3,
    "conditions": null,
    "cible": "Tous les animaux de votre choix à portée moyenne",
    "zone": null,
    "duree": "1 min ; voir l’effet",
    "dureeNorm": {
      "type": "autre",
      "texte": "1 min ; voir l’effet"
    },
    "effet": "Une cible gagne 1d6 Folie et se retrouve l’écume à la bouche. Elle n’est pas effrayée par ce cumul de Folie. Au lieu de cela, elle bénéficie d’un bonus de +10 à la Santé, fait ses jets d’attaque avec 1 avantage et inflige 1d6 dégâts supplémentaires sur les attaques qu’elle porte avec des armes naturelles ou à mains nues. Jusqu’à la fin de cet effet, elle doit utiliser une action à chacun de ses tours pour attaquer ou charger.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 94
    }
  },
  {
    "id": "phi-primordiale-bete-resistante",
    "nom": "Bête résistante",
    "tradition": "primordiale",
    "voie": null,
    "type": "utilitaire",
    "rang": 3,
    "conditions": null,
    "cible": "Vous ou un animal situé à votre portée",
    "zone": null,
    "duree": "1 min ; voir l’effet",
    "dureeNorm": {
      "type": "autre",
      "texte": "1 min ; voir l’effet"
    },
    "effet": "Vous touchez la cible, ce qui la rend plus résistante, plus forte et plus féroce. L’effet persiste toute la duré du sort ou jusqu’à ce que la cible soit neutralisée. Le sort lui accorde un bonus de +2 à la Défense et à la Vitesse. La cible effectue ses jets d’attaque et ses tests de Force avec 1 avantage. Enfin, à la fin de chaque round, elle peut utiliser une action déclenchée pour soigner des dégâts égaux à la moitié de sa vitesse de guérison.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 94
    }
  },
  {
    "id": "phi-primordiale-ailes-de-l-aigle",
    "nom": "Ailes de l’aigle",
    "tradition": "primordiale",
    "voie": null,
    "type": "utilitaire",
    "rang": 4,
    "conditions": "Vous devez être sous l’effet du sort bête intérieure.",
    "cible": null,
    "zone": null,
    "duree": "1 h",
    "dureeNorm": {
      "type": "heures",
      "n": 1
    },
    "effet": "À votre tour, vous pouvez utiliser une action déclenchée pour lancer ce sort. Vous bénéficiez d’un bonus de +4 à la Vitesse pour la durée. Tant que vous avez ce bonus, vous pouvez vous déplacer en volant, et si vous attaquez en volant, votre déplacement après l’attaque ne déclenche pas d’attaques gratuites. Enfin, vos attaques avec des armes naturelles ou à mains nues infligent 1d6 dégâts supplémentaires.",
    "declenche": "À votre tour, vous pouvez utiliser une action déclenchée pour lancer ce sort. Vous bénéficiez d’un bonus de +4 à la Vitesse pour la durée. Tant que vous avez ce bonus, vous pouvez vous déplacer en volant, et si vous attaquez en volant, votre déplacement après l’attaque ne déclenche pas d’attaques gratuites. Enfin, vos attaques avec des armes naturelles ou à mains nues infligent 1d6 dégâts supplémentaires.",
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 94
    }
  },
  {
    "id": "phi-primordiale-bete-legendaire",
    "nom": "Bête légendaire",
    "tradition": "primordiale",
    "voie": null,
    "type": "utilitaire",
    "rang": 4,
    "conditions": null,
    "cible": "Vous (si vous êtes sous l’effet du sort bête intérieure) ou un animal à portée moyenne.",
    "zone": null,
    "duree": "Voir l’effet",
    "dureeNorm": {
      "type": "autre",
      "texte": "Voir l’effet"
    },
    "effet": "La cible devient une énorme bête vicieuse pendant 1 min si vous avez ciblé un animal ou jusqu’à la fin de l’effet de bête intérieure si vous vous êtes ciblé vous-même. Le Gabarit de la cible augmente de 2 tandis que ses attaques avec des armes naturelles ou à mains nues infligent 2d6 dégâts supplémentaires. Lorsque la cible inflige des dégâts à une créature plus petite qu’elle, cette dernière doit réussir un test de Force ou tomber à terre.",
    "declenche": "Si vous êtes sous l’effet du sort bête sanguinaire (L’Ombre, p. 138), vous pouvez utiliser une action déclenchée à votre tour pour lancer ce sort.",
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 94
    }
  },
  {
    "id": "phi-primordiale-bete-primordiale",
    "nom": "Bête primordiale",
    "tradition": "primordiale",
    "voie": null,
    "type": "utilitaire",
    "rang": 5,
    "conditions": "Vous devez être sous l’effet du sort bête intérieure.",
    "cible": null,
    "zone": null,
    "duree": "1 h",
    "dureeNorm": {
      "type": "heures",
      "n": 1
    },
    "effet": "Vous subissez une transformation étonnante, devenant une bête brutale déformée par des forces primitives. Vous bénéficiez des avantages suivants pendant toute la durée du sort : • Votre utilisation de bête intérieure ne prend fin qu’à la fin de ce sort. • Vous disposez de vision des ténèbres si ce n’était pas déjà le cas. Cela vous permet de voir dans les zones obscurcies par les ombres et les ténèbres situées à portée moyenne comme si elles étaient éclairées et dans les zones obscurcies par les ténèbres situées au-delà de cette distance comme si elles étaient seulement obscurcies par les ombres. • Votre Gabarit passe à 3 s’il était inférieur. • Vous bénéficiez d’un bonus de +20 à la Santé et d’un bonus de +2 à la Vitesse. • Vous effectuez vos jets d’attaque avec 1 avantage. • Vos attaques avec des armes naturelles et à mains nues infligent 2d6 dégâts supplémentaires. • Chaque fois que vous obtenez un 20 ou plus sur une attaque avec une arme naturelle ou à mains nues et que vous dépassez le seuil de difficulté de 5 ou plus, votre attaque inflige 2d6 dégâts supplémentaires. Effet secondaire. Vous devez réussir un test de Force avec 2 désavantages ou être fatigué pendant 1 min.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 95
    }
  },
  {
    "id": "phi-primordiale-sauvagerie",
    "nom": "Sauvagerie",
    "tradition": "primordiale",
    "voie": null,
    "type": "attaque",
    "rang": 5,
    "conditions": null,
    "cible": "Jusqu’à cinq animaux que vous contraignez et qui se trouvent à portée moyenne",
    "zone": null,
    "duree": "1 min",
    "dureeNorm": {
      "type": "minutes",
      "n": 1
    },
    "effet": "Chaque cible se déplace de sa Vitesse au maximum sans déclencher d’attaques gratuites. À n’importe quel moment de son déplacement, elle peut attaquer avec son arme naturelle, effectuant le jet d’attaque avec 2 avantage et infligeant 3d6 dégâts supplémentaires. Jusqu’à la fin du sort, chaque cible bénéficie d’un bonus de +2 à la Défense et de +10 à la Santé.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 95
    }
  },
  {
    "id": "phi-primordiale-appeler-le-champion-primordial",
    "nom": "Appeler le champion primordial",
    "tradition": "primordiale",
    "voie": null,
    "type": "utilitaire",
    "rang": 6,
    "conditions": null,
    "cible": null,
    "zone": "Un cube de 3 m d’arête partant d’un point à portée moyenne et reposant sur une surface solide",
    "duree": "1 h ; voir l’effet",
    "dureeNorm": {
      "type": "autre",
      "texte": "1 h ; voir l’effet"
    },
    "effet": "Un champion primordial (voir p. 136) apparaît à l’intérieur de la zone et y reste pendant toute la durée du sort. S’il est neutralisé, il disparaît et le sort prend fin immédiatement. Le champion est amical envers vous. Il utilise une action et se déplace selon vos instructions (nul besoin d’action), à condition que vous soyez à portée longue.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 95
    }
  },
  {
    "id": "phi-primordiale-appeler-un-destrier-arion",
    "nom": "Appeler un destrier arion",
    "tradition": "primordiale",
    "voie": null,
    "type": "utilitaire",
    "rang": 6,
    "conditions": null,
    "cible": null,
    "zone": "Un cube de 2 m d’arête partant d’un point à portée moyenne et reposant sur une surface solide",
    "duree": "Permanente",
    "dureeNorm": {
      "type": "autre",
      "texte": "Permanente"
    },
    "effet": "Un destrier arion (voir p. 136) apparaît dans la zone d’effet. Il est amical envers vous et vous considère comme un compagnon et un allié de confiance. Il vous obéit. Il reste à vos côtés jusqu’à ce qu’il se fasse tuer ou que vous lanciez à nouveau ce sort.",
    "declenche": null,
    "sacrifice": "Vous pouvez utiliser une action et dépenser une utilisation de ce sort pour que votre destrier guérisse de tous ses dégâts si vous le voyez et qu’il est à portée moyenne.",
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 96
    }
  },
  {
    "id": "phi-primordiale-debandade",
    "nom": "Débandade",
    "tradition": "primordiale",
    "voie": null,
    "type": "attaque",
    "rang": 7,
    "conditions": null,
    "cible": null,
    "zone": "Un cube de 20 m d’arête partant d’un point du sol situé à portée moyenne",
    "duree": "Concentration, jusqu’à 1 min",
    "dureeNorm": {
      "type": "concentration",
      "max": "jusqu’à 1 min"
    },
    "effet": "Un grand troupeau d’animaux apparaît sur des surfaces solides dans la zone et reste pendant toute la durée du sort. Lorsque vous lancez le sort et à nouveau lorsque vous utilisez une action pour vous concentrer dessus, vous pouvez déplacer les animaux dans une cavalcade qui piétene le sol sur un maximum de 20 m en ligne droite. Cette cavalcade est soumise aux effets du déplacement en terrain difficile. Elle ignore les fosses et les terrains dangereux plus petits que son espace. Elle cesse de se déplacer si elle rencontre un obstacle plus grand que son espace, comme le bord d’une falaise. Toute créature se trouvant dans la zone où le sort est lancé doit effectuer un test de Force avec 1 désavantage. Une créature subit 6d6 dégâts et tombe à terre en cas d’échec. Sur un succès, elle subit seulement la moitié des dégâts. Chaque fois que la cavalcade entre dans l’espace d’une autre créature lors de son déplacement, cette créature doit faire un test de Force avec les conséquences décrites ci-dessus. Une créature ne peut subir ces dégâts qu’une seule fois par round. Toute créature se trouvant dans l’espace de la cavalcade lorsque celle-ci cesse de se déplacer doit réussir un test d’Agilité ou subir 3d6 dégâts. Effet secondaire. Effectuez un test de Volonté avec 3 désavantages. En cas d’échec, vous êtes fatigué jusqu’à ce que vous terminiez un repos.",
    "declenche": null,
    "sacrifice": "Vous pouvez utiliser une action et dépenser une utilisation de ce sort pour soigner tous vos dégâts.",
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 96
    }
  },
  {
    "id": "phi-primordiale-regent-primordial",
    "nom": "Régent primordial",
    "tradition": "primordiale",
    "voie": null,
    "type": "utilitaire",
    "rang": 8,
    "conditions": null,
    "cible": null,
    "zone": null,
    "duree": "Jusqu’à ce que vous terminiez un repos",
    "dureeNorm": {
      "type": "autre",
      "texte": "Jusqu’à ce que vous terminiez un repos"
    },
    "effet": "La magie primordiale imprègne votre être, vous donnant l’autorité d’un régent aux yeux des animaux qui peuvent vous voir. Jusqu’à la fin du sort, les animaux ne vous attaquent plus, pas même pour se défendre. Ils s’approchent de vous lorsque vous les appelez et vous laissent les manipuler. De plus, vous pouvez utiliser une action, ou une action déclenchée, à votre tour pour sympathiser avec un animal dans votre champ de vision. Effectuez un jet d’attaque de Volonté avec 1 avantage contre la Volonté de l’animal. Sur un succès, l’animal est contraint jusqu’à la fin du sort. Vous pouvez avoir un nombre d’animaux contraints par ce sort égal à 1 + votre valeur de Puissance.",
    "declenche": null,
    "sacrifice": "Vous pouvez utiliser une action et dépenser une utilisation de ce sort pour que tous les animaux situés à moins de 1,5 km de vous guérissent de tous leurs dégâts.",
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 96
    }
  },
  {
    "id": "phi-primordiale-faveur-du-seigneur-cornu",
    "nom": "Faveur du Seigneur Cornu",
    "tradition": "primordiale",
    "voie": null,
    "type": "utilitaire",
    "rang": 9,
    "conditions": "Vous devez être sous l’effet du sort bête intérieure.",
    "cible": null,
    "zone": null,
    "duree": "8 h",
    "dureeNorm": {
      "type": "heures",
      "n": 8
    },
    "effet": "Vous gagnez les faveurs du Seigneur Cornu, ce qui vous transforme en une gigantesque silhouette humanoïde cornue, avec des yeux verts luisants et des runes gravées sur votre épaisse peau. En tant qu’avatar de ce dieu, vous bénéficiez des avantages suivants pour la durée du sort. • Votre utilisation de bête intérieure ne prend fin qu’à la fin de ce sort. • Vous gagnez vision véritable si vous ne l’avez pas déjà. Vous voyez dans les zones obscurcies par les ombres et les ténèbres comme si elles étaient éclairées. Vous pouvez également voir les créatures et les objets invisibles et vous reconnaissez automatiquement les illusions que vous voyez pour ce qu’elles sont. • Votre Gabarit passe à 4 s’il était inférieur. • Vous bénéficiez d’un bonus de +50 à la Santé et de +6 à la Vitesse. • Vous effectuez vos jets d’attaque avec 2 avantages. • Vos attaques avec des armes naturelles et à mains nues infligent 3d6 dégâts supplémentaires. • Chaque fois que vous obtenez un 20 ou plus sur une attaque avec une arme naturelle ou à mains nues et que vous dépassez le seuil de difficulté de 5 ou plus, votre attaque inflige 2d6 dégâts supplémentaires. • Tous les animaux à votre portée font leurs jets d’attaque avec 1 avantage et infligent 1d6 dégâts supplémentaires. • Vous pouvez utiliser une action et dépenser une utilisation d’un sort Primordial que vous avez appris pour permettre à une créature de votre choix à portée longue de guérir d’un montant de dégâts égal au double de sa vitesse de guérison. Effet secondaire. Effectuez un test de Volonté avec 4 désavantages. En cas d’échec, vous gagnez 2d6 Folie. Si ce gain vous rend dément, vous vous transformez définitivement en animal (L’Ombre, p. 219) de votre Gabarit et ne conservez aucune de vos statistiques d’origine et aucun de vos souvenirs.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 96
    }
  },
  {
    "id": "phi-primordiale-creer-la-vie",
    "nom": "Créer la vie",
    "tradition": "primordiale",
    "voie": null,
    "type": "utilitaire",
    "rang": 10,
    "conditions": null,
    "cible": null,
    "zone": "Cube de 6 mètres d’arête partant d’un point à votre portée et reposant sur une surface en terre",
    "duree": "Permanente",
    "dureeNorm": {
      "type": "autre",
      "texte": "Permanente"
    },
    "effet": "Lorsque vous lancez ce sort, vous devez vous concentrer pendant 24 h, au cours desquelles vous modelez la terre sous la zone afin qu’elle prenne la forme de deux animaux. Lorsque vous avez terminé, vous insufflez la vie dans leurs narines, les transformant en créatures vivantes, l’une mâle et l’autre femelle, d’une espèce entièrement nouvelle. Ces animaux peuvent avoir un Gabarit allant jusqu’à 3. Ils disposent des statistiques des animaux de leur Gabarit, mais c’est vous qui prenez toutes les autres décisions les concernant : leur habitat, leur régime alimentaire, leur cycle d’activité, etc. Ces animaux sont bien disposés l’un envers l’autre et, s’ils sont autorisés à se reproduire, ils ont une descendance. Ils sont toujours amicaux envers vous et ne vous font jamais de mal, pas même en cas de légitime défense. Effet secondaire. Effectuez un test de Volonté avec 5 désavantages. En cas d’échec, vous ne pouvez plus lancer ce sort pendant 10 ans, 10 mois et 10 jours.",
    "declenche": null,
    "sacrifice": "Vous pouvez utiliser une action et dépenser l’utilisation de ce sort pour ramener à la vie un animal mort que vous pouvez toucher. L’animal ne se souvient pas d’être mort, mais il est amical envers vous pour le reste de sa vie naturelle. Lorsque vous utilisez le sort de cette manière, vous n’êtes pas soumis à son effet secondaire.",
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 96
    }
  },
  {
    "id": "phi-protection-objet-intouchable",
    "nom": "Objet intouchable",
    "tradition": "protection",
    "voie": null,
    "type": "utilitaire",
    "rang": 0,
    "conditions": null,
    "cible": "Un objet de Gabarit 1/2 situé à votre portée",
    "zone": null,
    "duree": "1 h ; voir l’effet",
    "dureeNorm": {
      "type": "autre",
      "texte": "1 h ; voir l’effet"
    },
    "effet": "Vous touchez la cible et lui conférez une protection mineure. Jusqu’à la fin du sort, aucune créature autre que vous ne peut la toucher. Elle peut toujours être endommagée par des objets et des effets, mais il est impossible aux créatures d’établir un contact physique, pas même avec des gants.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 97
    }
  },
  {
    "id": "phi-protection-sens-du-danger",
    "nom": "Sens du danger",
    "tradition": "protection",
    "voie": null,
    "type": "utilitaire",
    "rang": 0,
    "conditions": null,
    "cible": "Vous et jusqu’à cinq créatures à portée courte",
    "zone": null,
    "duree": "1 min",
    "dureeNorm": {
      "type": "minutes",
      "n": 1
    },
    "effet": "Aucune des cibles ne peut être surprise pendant la durée du sort.",
    "declenche": "Si vous êtes surpris, vous pouvez utiliser une action déclenchée pour lancer ce sort, mais il n’affecte que vous.",
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 97
    }
  },
  {
    "id": "phi-protection-cible-parfaite",
    "nom": "Cible parfaite",
    "tradition": "protection",
    "voie": null,
    "type": "attaque",
    "rang": 1,
    "conditions": null,
    "cible": "Une créature consentante dans votre champ de vision à portée courte",
    "zone": null,
    "duree": "1 min ; voir l’effet",
    "dureeNorm": {
      "type": "autre",
      "texte": "1 min ; voir l’effet"
    },
    "effet": "Une faible lumière éclaire la cible pour la durée, accordant à toute créature attaquant sa Défense ou son Agilité un avantage à son jet d’attaque. Si la cible subit des dégâts à cause d’une attaque, le sort prend fin, libérant une vague d’énergie destructrice dans un rayon de 3 m centré sur un point de l’espace de la cible. Chaque créature dans cette zone à l’exception de la cible et vous subit 3d6 dégâts. Toute créature dans cette zone doit effectuer un test d’Agilité. Elle ne subit que la moitié des dégâts sur un succès.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 97
    }
  },
  {
    "id": "phi-protection-entraves",
    "nom": "Entraves",
    "tradition": "protection",
    "voie": null,
    "type": "attaque",
    "rang": 1,
    "conditions": null,
    "cible": "Une créature à moins de 1 m du sol dans votre champ de vision à portée moyenne",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "De lourdes chaînes de fer jaillissent de votre personne en direction de la cible. Effectuez un jet d’attaque d’Intellect avec 1 avantage contre l’Agilité de la cible. Sur un succès, les chaînes s’enroulent autour de la cible et s’ancrent à un point du sol que vous choisissez à moins de 3 m d’elle. Pendant 1 min, la cible ne peut pas s’éloigner à plus de 3 m de ce point. Une cible affectée par ce sort peut utiliser une action pour faire un test de Force avec 3 désavantages et met fin au sort sur un succès.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": "La cible subit également 1d6 dégâts à cause des chaînes qui se resserrent.",
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 97
    }
  },
  {
    "id": "phi-protection-ecran",
    "nom": "Écran",
    "tradition": "protection",
    "voie": null,
    "type": "utilitaire",
    "rang": 2,
    "conditions": null,
    "cible": null,
    "zone": "Une sphère de 5 m de rayon centrée sur un point à votre portée",
    "duree": "8 h",
    "dureeNorm": {
      "type": "heures",
      "n": 8
    },
    "effet": "Un champ intangible, semblable à un miroir, apparaît à la périphérie de la zone et reste en place pendant toute la durée du sort. Les créatures situées en dehors de la zone ne peuvent pas utiliser leurs sens pour percevoir ce qui se trouve dans la zone, et ne peuvent pas non plus choisir des points d’origine à l’intérieur de la zone pour les sorts qu’elles lancent, à moins que ce choix ne se base pas sur la vue. Les sons émanant de l’intérieur de la zone ne franchissent pas ses limites. En dehors de cela, les créatures peuvent entrer et sortir librement de la zone d’effet. En outre, les créatures qui se trouvent à l’intérieur de la zone peuvent voir au-delà des limites de la zone, comme si le champ n’existait pas. Enfin, le sort empêche la magie de Divination et les sorts similaires de percevoir ou de détecter quoi que ce soit à l’intérieur de la zone d’effet.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 97
    }
  },
  {
    "id": "phi-protection-electrifier",
    "nom": "Électrifier",
    "tradition": "protection",
    "voie": null,
    "type": "utilitaire",
    "rang": 2,
    "conditions": null,
    "cible": "Une créature ou un objet à portée moyenne",
    "zone": null,
    "duree": "1 h",
    "dureeNorm": {
      "type": "heures",
      "n": 1
    },
    "effet": "La cible émet un léger bourdonnement pendant la durée du sort. Si la cible est une créature et qu’elle attaque avec une arme en métal, l’attaque inflige 1d6 dégâts dus à une décharge électrique en plus des dégâts normaux de l’arme. De plus, toute créature qui touche la cible directement, se fait toucher par la cible ou la touche avec une arme en métal subit 1d6 dégâts dus à une décharge d’électricité. Une créature qui subit ces dégâts doit faire un test d’Agilité. Sur un succès, elle subit la moitié des dégâts. En cas d’échec, elle est repoussée à 1d6 m de la cible et tombe à terre.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 97
    }
  },
  {
    "id": "phi-protection-piege-magique",
    "nom": "Piège magique",
    "tradition": "protection",
    "voie": null,
    "type": "utilitaire",
    "rang": 3,
    "conditions": null,
    "cible": "Un point à votre portée sur une surface solide",
    "zone": null,
    "duree": "8 h ; voir l’effet",
    "dureeNorm": {
      "type": "autre",
      "texte": "8 h ; voir l’effet"
    },
    "effet": "Vous touchez la cible et laissez derrière vous une marque lumineuse qui s’estompe au bout d’un moment. Lorsque vous lancez ce sort, vous pouvez désigner un nombre quelconque de créatures dans votre champ de vision pour les immuniser contre les effets du sort. Jusqu’à la fin du sort, quand une créature autre que celles que vous avez désignées approche à moins de 2 m de la cible, la marque explose dans un rayon de 5 m centré sur elle et le sort prend fin. Le souffle de feu généré par le sort inflige 6d6 dégâts à tout ce qui se trouve dans la zone d’effet. Toute créature dans cette zone doit effectuer un test d’Agilité. Elle ne subit que la moitié des dégâts sur un succès. Le bruit de l’explosion s’entend dans un rayon de 1,5 km. Chaque créature située à moins de 20 m du point doit réussir un test de Force ou être assourdie pendant 1 min.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 97
    }
  },
  {
    "id": "phi-protection-violente-rebuffade",
    "nom": "Violente rebuffade",
    "tradition": "protection",
    "voie": null,
    "type": "attaque",
    "rang": 3,
    "conditions": null,
    "cible": null,
    "zone": "Toutes les créatures de votre choix dans un rayon de 2 m autour de vous",
    "duree": null,
    "dureeNorm": null,
    "effet": "Un souffle soudain de force magique s’abat sur chaque créature choisie et lui inflige 4d6 dégâts. Une créature qui subit ces dégâts doit faire un test de Force avec 1 désavantage. En cas d’échec, le souffle repousse la créature à 5 m de vous en ligne droite et la fait tomber à terre.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 97
    }
  },
  {
    "id": "phi-protection-bouclier-de-force",
    "nom": "Bouclier de force",
    "tradition": "protection",
    "voie": null,
    "type": "utilitaire",
    "rang": 4,
    "conditions": null,
    "cible": null,
    "zone": null,
    "duree": "4 h",
    "dureeNorm": {
      "type": "heures",
      "n": 4
    },
    "effet": "Un bouclier lumineux de force magique d’un mètre de diamètre naît à un endroit situé à votre portée et y flotte verticalement pendant la durée du sort. Il se déplace avec vous et tourne autour de vous pour dévier les attaques. Jusqu’à la fin du sort, il impose 2 désavantages aux jets d’attaque effectués contre votre Défense ou votre Agilité. De plus, vous pouvez utiliser l’attaque spéciale suivante. Coup de bouclier. Vous pouvez utiliser une action pour attaquer avec le bouclier. Effectuez un jet d’attaque d’Intellect avec 1 avantage contre l’Agilité d’une créature située à votre portée. Sur un succès, la créature subit 3d6 + 2 dégâts et se fait repousser à 1d3 m de vous. Si le total de votre jet d’attaque est égal ou supérieur à 20 et dépasse d’au moins 5 le seuil de difficulté, la créature tombe également à terre.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 97
    }
  },
  {
    "id": "phi-protection-protection-energetique",
    "nom": "Protection énergétique",
    "tradition": "protection",
    "voie": null,
    "type": "utilitaire",
    "rang": 4,
    "conditions": null,
    "cible": "Jusqu’à trois créatures à portée courte",
    "zone": null,
    "duree": "1 h",
    "dureeNorm": {
      "type": "heures",
      "n": 1
    },
    "effet": "Vous protégez les cibles avec un champ de magie, les immunisant contre les dégâts dus au froid, à la chaleur, au feu ou à la foudre pour la durée du sort.",
    "declenche": "Si vous subissez des dégâts dus au froid, à la chaleur, au feu ou à la foudre vous pouvez utiliser une action déclenchée pour lancer ce sort. Le sort prend fin après avoir réduit les dégâts à 0.",
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 97
    }
  },
  {
    "id": "phi-protection-globe-piege",
    "nom": "Globe piégé",
    "tradition": "protection",
    "voie": null,
    "type": "attaque",
    "rang": 5,
    "conditions": null,
    "cible": "Une créature de Gabarit 2 ou inférieur dans votre champ de vision à portée moyenne",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Des bandes d’énergie magique filent vers la cible. Effectuez un jet d’attaque d’Intellect contre l’Agilité de la cible. En cas de succès, les bandes s’enroulent autour d’elle pour former une sphère creuse suffisamment grande pour l’envelopper pendant 1 h. La sphère est insensible aux dégâts et rien de plus dense ni de plus lourd que l’air ne peut la traverser. Jusqu’à la fin de l’effet, vous pouvez utiliser une action pour déplacer la sphère et tout ce qu’elle contient de 10 m au maximum dans n’importe quelle direction, mais pas à plus de 100 m de vous. Si la sphère se trouve plus loin, le sort prend fin immédiatement. Une cible piégée à l’intérieur de la sphère est aveuglée et assourdie par rapport à tout ce qui se trouve à l’extérieur. Elle peut cependant utiliser une action pour faire rouler la sphère depuis l’intérieur de celle-ci, ce qui a pour effet de la déplacer d’un nombre de mètres égal au modificateur de Force de la cible (minimum 1 m) dans une direction déterminée de façon aléatoire. La sphère cesse de se déplacer si elle heurte une créature ou un objet solide.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": "Vous pouvez immédiatement déplacer la sphère de 10 m au maximum.",
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 98
    }
  },
  {
    "id": "phi-protection-protection-contre-la-corruption",
    "nom": "Protection contre la corruption",
    "tradition": "protection",
    "voie": null,
    "type": "utilitaire",
    "rang": 5,
    "conditions": null,
    "cible": "Une créature à votre portée",
    "zone": null,
    "duree": "8 h",
    "dureeNorm": {
      "type": "heures",
      "n": 8
    },
    "effet": "Jusqu’à la fin du sort, la cible ne peut pas gagner de Corruption à cause d’autres créatures. Le sort impose également un certain nombre de désavantages aux jets d’attaque effectués contre la cible par des créatures atteintes de Corruption et lui accorde un certain nombre d’avantages aux tests effectués pour résister aux attaques de ces créatures. Le nombre d’avantages ou de désavantages est égal à la moitié de la valeur de Corruption de l’assaillant.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 98
    }
  },
  {
    "id": "phi-protection-deni",
    "nom": "Déni",
    "tradition": "protection",
    "voie": null,
    "type": "utilitaire",
    "rang": 6,
    "conditions": null,
    "cible": null,
    "zone": "Un cercle de 5 m de rayon au sol centré sur un point de votre espace",
    "duree": "1 min",
    "dureeNorm": {
      "type": "minutes",
      "n": 1
    },
    "effet": "Des lignes sinueuses s’étendent sur le sol de la zone et restent en place pendant toute la durée du sort. Les créatures situées en dehors de la zone considèrent son sol comme un terrain difficile. De plus, lorsqu’une créature autre que vous ou un membre de votre groupe termine son tour dans la zone, que ce soit au sol ou à moins de 5 m du sol, elle doit réussir un test de Volonté avec 1 désavantage ou être stupéfaite pendant 1 round.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 98
    }
  },
  {
    "id": "phi-protection-solide-defenseur",
    "nom": "Solide défenseur",
    "tradition": "protection",
    "voie": null,
    "type": "utilitaire",
    "rang": 6,
    "conditions": null,
    "cible": null,
    "zone": "Un cube de 2 m d’arête partant d’un point à votre portée",
    "duree": "1 h",
    "dureeNorm": {
      "type": "heures",
      "n": 1
    },
    "effet": "Des symboles mystiques apparaissent dans la zone et s’agglutinent pour former un solide défenseur (voir p. 143) qui reste en place pendant toute la durée du sort ou jusqu’à ce qu’il soit détruit.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 98
    }
  },
  {
    "id": "phi-protection-cube-reflecteur",
    "nom": "Cube réflecteur",
    "tradition": "protection",
    "voie": null,
    "type": "utilitaire",
    "rang": 7,
    "conditions": null,
    "cible": null,
    "zone": "Un cube de 2 m d’arête partant d’un point à votre portée",
    "duree": "1 h",
    "dureeNorm": {
      "type": "heures",
      "n": 1
    },
    "effet": "Un cube semi-transparent de force magique apparaît le long du périmètre de la zone et reste en place pendant toute la durée du sort. Toutes les attaques portées depuis l’extérieur de la zone contre des cibles situées à l’intérieur sont automatiquement renvoyées vers les attaquants. Résolvez ces attaques comme si l’attaquant s’était choisi lui-même comme cible. Pour les attaques qui affectent des zones, l’espace à l’intérieur du cube est exclu de la zone de l’effet. Une créature peut tenter de pénétrer dans la zone depuis l’extérieur, à condition de pouvoir se déplacer d’au moins 2 m. Elle doit faire un jet de Force avec 3 désavantages. En cas d’échec, elle subit 2d6 dégâts et cesse de se déplacer. Sur un succès, elle peut franchir le bord de la barrière comme si elle s’était déplacée de 2 m. Une créature à l’intérieur de la zone peut librement attaquer les cibles à l’extérieur de celle-ci. Si une créature à l’intérieur de la zone en sort, elle est soumise aux effets de la zone.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 98
    }
  },
  {
    "id": "phi-protection-securite-ultime",
    "nom": "Sécurité ultime",
    "tradition": "protection",
    "voie": null,
    "type": "utilitaire",
    "rang": 8,
    "conditions": null,
    "cible": "Un bâtiment ou un véhicule dans votre champ de vision",
    "zone": null,
    "duree": "Jusqu’à ce que vous terminiez un repos",
    "dureeNorm": {
      "type": "autre",
      "texte": "Jusqu’à ce que vous terminiez un repos"
    },
    "effet": "Lorsque vous lancez ce sort, vous devez vous concentrer pendant 1 h, au cours de laquelle vous psalmodiez des mots mystiques, faisant jaillir de votre bouche une rivière de signes lumineux en direction de la cible. Lorsque vous terminez et à tout moment avant la fin du sort, vous pouvez décider qu’un nombre quelconque de créatures dans votre champ de vision est immunisé contre les effets du sort. Jusqu’à ce que le sort prenne fin, il a les effets suivants sur la cible. Terrain. Le terrain situé à moins de 100 m de la cible devient un terrain difficile. En outre, un épais brouillard s’élève à 50 m du sol et obscurcit fortement cet espace. Murs, plafonds et sols. Ce sort double la Santé des murs, plafonds et sols de la cible ou d’une partie de ces éléments. Fenêtres et portes. Chaque porte, fenêtre ou autre élément similaire qui peut être ouvert ou fermé se ferme et se verrouille. De tels éléments ne peuvent être ouverts par personne d’autre que vous ou l’une des personnes désignées après avoir lancé le sort. Il est toutefois possible de les détruire. Salles et couloirs. Un épais brouillard se répand et obscurcit partiellement les lieux. À la fin de chaque round qu’une créature passe dans ces zones, elle doit effectuer un test de Volonté. Si sa valeur de Santé est inférieure ou égale à 20, elle subit automatiquement un échec: elle tombe à terre et s’endort jusqu’à la fin du sort. Escaliers. Une substance épaisse et glissante couvre chaque marche de tous les escaliers. Chaque mètre parcouru par une créature pour monter ou descendre l’escalier compte comme si elle s’était déplacée de 3 m. Toute créature qui tente de monter ou de descendre les escaliers doit effectuer un test d’Agilité avec 2 désavantages (sauf vous ou toute personne que vous avez désignée). Sur un échec, elle tombe à terre. Sur un jet de 0 ou moins, elle glisse et tombe au bas de l’escalier, subissant 1d6 dégâts tous les 2 m. Salles. Le sort crée un monstre énorme, deux grands monstres et quatre monstres moyens(L’Ombre, p. 249). Vous pouvez répartir ces monstres comme bon vous semble entre les pièces de la cible. Ils ne vous attaquent pas, ni les créatures que vous avez désignées, mais ils attaquent toute autre personne qui entre dans les pièces tant qu’elle y reste. Les monstres ne quittent cependant pas leur pièce et disparaissent à la fin du sort ou lorsqu’ils sont tués.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 99
    }
  },
  {
    "id": "phi-protection-refuge",
    "nom": "Refuge",
    "tradition": "protection",
    "voie": null,
    "type": "utilitaire",
    "rang": 9,
    "conditions": null,
    "cible": "Jusqu’à dix créatures consentantes situées à votre portée",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Vous et chaque cible vous téléportez dans des espaces dégagés à l’intérieur d’un lieu que vous avez visité au moins une fois. Lorsqu’une cible apparaît à cet endroit, le sort soigne tous les dégâts qu’elle a subis, lui enlève 1d3 Folie et supprime toutes les afflictions qu’elle avait. Effet secondaire. Vous devez effectuer un test de Force avec 4 désavantages. En cas d’échec, vous êtes fatigué pendant 1 semaine et 1 jour. Vous ne pouvez pas vous débarrasser de cette affliction par quelque moyen que ce soit. Si vous êtes déjà fatigué, vous subissez un malus de 5d6 à la Santé qui dure jusqu’à ce que vous ne soyez plus fatigué.",
    "declenche": "Lorsque des dégâts devraient vous blesser ou vous neutraliser, vous pouvez utiliser une action déclenchée pour lancer ce sort.",
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 99
    }
  },
  {
    "id": "phi-protection-protection-ultime",
    "nom": "Protection ultime",
    "tradition": "protection",
    "voie": null,
    "type": "utilitaire",
    "rang": 10,
    "conditions": null,
    "cible": "Une créature à votre portée",
    "zone": null,
    "duree": "1 mois",
    "dureeNorm": {
      "type": "autre",
      "texte": "1 mois"
    },
    "effet": "Vous touchez la cible et l’imprégnez d’une magie protectrice qui persiste toute la durée du sort. Ce dernier lui confère les avantages suivants : • Elle subit la moitié des dégâts. • Elle ne peut pas mourir. Si elle est neutralisée, elle devient inconsciente pendant 1 min, puis soigne 1 dégât. Tant qu’elle est ainsi inconsciente, elle est immunisée contre les dégâts. • Elle est immunisée contre les effets de la privation et n’a pas besoin de boire, de manger ni de dormir. • Elle ne peut pas gagner de Folie ou de Corruption. • Chaque fois qu’elle devrait subir une affliction, lancez un d6. Sur un chiffre pair, elle s’en débarrasse. Si elle souffre déjà d’une affliction, elle peut lancer un d6 à la fin de chaque round et s’en débarrasse sur un chiffre pair. Effet secondaire. Effectuez un test de Volonté avec 5 désavantages. En cas d’échec, vous ne pouvez plus lancer ce sort tant qu’il n’a pas pris fin.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 99
    }
  },
  {
    "id": "phi-runique-rune-de-souffrance",
    "nom": "Rune de souffrance",
    "tradition": "runique",
    "voie": null,
    "type": "utilitaire",
    "rang": 1,
    "conditions": null,
    "cible": "Une créature à votre portée",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Effectuez un jet d’attaque d’Intellect contre l’Agilité de la cible. Si vous réussissez, vous touchez la cible et laissez derrière vous une rune étincelante qui la rend affaiblie pendant 1 min. Une cible ainsi affaiblie doit effectuer un jet de Volonté à chaque fois qu’elle subit des dégâts. Sur un échec, elle tombe à terre.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 100
    }
  },
  {
    "id": "phi-runique-rune-de-detonation",
    "nom": "Rune de détonation",
    "tradition": "runique",
    "voie": null,
    "type": "utilitaire",
    "rang": 2,
    "conditions": null,
    "cible": "Une créature à votre portée",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Effectuez un jet d’attaque d’Intellect contre l’Agilité de la cible. En cas de succès, vous touchez le corps de la cible et y laissez un symbole rouge animé d’une légère pulsation qui reste en place pendant 1 min ou jusqu’à ce qu’il explose. À la fin de chaque round, lancez 1d6. Si le chiffre est pair, la rune explose et forme une sphère de 5 m de rayon centrée sur un point de l’espace de la cible. Tout ce qui se trouve dans la zone subit 3d6 dégâts, plus 1d6 dégâts pour chaque round où la rune n’a pas explosé. Une créature dans la zone, autre que la cible, peut faire un test d’Agilité. Elle subit la moitié des dégâts en cas de succès.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 100
    }
  },
  {
    "id": "phi-runique-rune-de-prohibition",
    "nom": "Rune de prohibition",
    "tradition": "runique",
    "voie": null,
    "type": "utilitaire",
    "rang": 0,
    "conditions": null,
    "cible": null,
    "zone": "Cube de 2 mètres d’arête, partant d’un point à votre portée",
    "duree": "1 min",
    "dureeNorm": {
      "type": "minutes",
      "n": 1
    },
    "effet": "Une rune brillante apparaît à l’intérieur de la zone et reste en place pendant toute la durée du sort. Jusqu’à la fin du sort, chaque fois qu’une créature vivante tente d’entrer dans la zone, elle doit faire un test de Volonté avec 1 désavantage. Sur un succès, elle est immunisée contre ce sort, sur un échec, elle ne peut pas entrer dans la zone par quelque moyen que ce soit jusqu’à ce que le sort prenne fin.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 100
    }
  },
  {
    "id": "phi-runique-rune-d-invisibilite",
    "nom": "Rune d’invisibilité",
    "tradition": "runique",
    "voie": null,
    "type": "utilitaire",
    "rang": 0,
    "conditions": null,
    "cible": "Un objet à votre portée",
    "zone": null,
    "duree": "1 min",
    "dureeNorm": {
      "type": "minutes",
      "n": 1
    },
    "effet": "Vous inscrivez une rune sur la cible. Jusqu’à la fin du sort, la cible est invisible pour toutes les créatures autres que vous",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 100
    }
  },
  {
    "id": "phi-runique-rune-de-force",
    "nom": "Rune de force",
    "tradition": "runique",
    "voie": null,
    "type": "utilitaire",
    "rang": 1,
    "conditions": null,
    "cible": "Une arme situé à votre portée ; elle peut être équipée ou transportée par une créature autre que vous",
    "zone": null,
    "duree": "1 min",
    "dureeNorm": {
      "type": "minutes",
      "n": 1
    },
    "effet": "Une rune étincelante apparaît quelque part sur l’arme et reste en place pendant toute la durée du sort. Chaque fois qu’une créature réussit un jet d’attaque avec l’arme, la cible de l’attaque subit 1d3 dégâts supplémentaires et se fait repousser de 1d3 m en ligne droite loin du porteur de l’arme. Si le total du jet d’attaque est égal ou supérieur à 20 et dépasse le seuil de difficulté d’au moins 5, la cible de l’attaque tombe également à terre",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 100
    }
  },
  {
    "id": "phi-runique-rune-de-venin",
    "nom": "Rune de venin",
    "tradition": "runique",
    "voie": null,
    "type": "utilitaire",
    "rang": 2,
    "conditions": null,
    "cible": "Une arme situé à votre portée ; elle peut être équipée ou transportée par une créature autre que vous",
    "zone": null,
    "duree": "1 min",
    "dureeNorm": {
      "type": "minutes",
      "n": 1
    },
    "effet": "Vous inscrivez une rune luisante sur l’arme, qui devient venimeuse pour la durée du sort. Une créature qui subit les dégâts d’une attaque effectuée avec l’arme doit réussir un test de Force ou subir 2d6 dégâts à cause du poison et être empoisonnée pendant 1 min. Tant qu’elle est empoisonnée ainsi, elle est affaiblie. Si elle était déjà empoisonnée, elle subit 2d6 dégâts supplémentaires.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 100
    }
  },
  {
    "id": "phi-runique-mur-de-runes",
    "nom": "Mur de runes",
    "tradition": "runique",
    "voie": null,
    "type": "utilitaire",
    "rang": 3,
    "conditions": null,
    "cible": null,
    "zone": "Une ligne de 20 m de long, 5 m de haut et 5 m de large, partant d’un point à portée longue",
    "duree": "1 h",
    "dureeNorm": {
      "type": "heures",
      "n": 1
    },
    "effet": "Vous psalmodiez un poème mystique, faisant apparaître un mur de runes scintillantes dans la zone. Il y demeure pour la durée du sort. Il offre un abri partiel à tout ce qui se trouve derrière. Chaque créature se trouvant dans la zone lors de l’apparition du mur doit réussir un test de Force ou être immobilisée jusqu’à la fin du sort. Une créature ainsi immobilisée peut utiliser une action pour faire un test de Force avec 1 désavantage et se débarrasser de l’affliction en cas de succès. Les créatures peuvent entrer et sortir de la zone, mais elles la considèrent comme un terrain difficile. De plus, si une créature entre dans la zone depuis l’extérieur, elle doit réussir un test de Force ou être immobilisée comme décrit précédemment.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 100
    }
  },
  {
    "id": "phi-runique-rune-d-appel",
    "nom": "Rune d’appel",
    "tradition": "runique",
    "voie": null,
    "type": "utilitaire",
    "rang": 3,
    "conditions": null,
    "cible": "Un objet à votre portée",
    "zone": null,
    "duree": "24 h",
    "dureeNorm": {
      "type": "heures",
      "n": 24
    },
    "effet": "Vous touchez la cible, et une rune tordue apparaît à l’endroit touché pour la durée du sort. Vous pouvez utiliser une action, ou une action déclenchée à votre tour, pour faire en sorte que la cible se téléporte de son emplacement actuel dans votre main (ou à vos pieds si vous avez les mains prises) à tout moment avant la fin du sort. La cible se téléporte vers vous, quelle que soit la distance qui vous sépare d’elle.",
    "declenche": null,
    "sacrifice": "Vous pouvez utiliser une action et dépenser une utilisation de ce sort pour vous téléporter dans un espace dégagé situé à moins de 1 m d’une cible affectée par ce sort.",
    "permanence": "Vous devez lancer ce sort chaque jour sur la même cible pendant 100 jours.",
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 100
    }
  },
  {
    "id": "phi-runique-glyphe-palpitant",
    "nom": "Glyphe palpitant",
    "tradition": "runique",
    "voie": null,
    "type": "utilitaire",
    "rang": 4,
    "conditions": null,
    "cible": "Un point dans votre champ de vision à portée courte",
    "zone": null,
    "duree": "1 min",
    "dureeNorm": {
      "type": "minutes",
      "n": 1
    },
    "effet": "Un glyphe scintillant apparaît sur la cible et reste en place pendant toute la durée du sort. Lorsqu’il apparaît, puis à la fin de chaque round jusqu’à ce que le sort prenne fin, il libère une impulsion d’énergie qui se propage dans un rayon de 5 m. Chaque créature présente dans la zone doit faire un test de Force avec 1 désavantage. Sur un échec, une créature subit 3d6 dégâts, est repoussée à 1d3 + 1 m du glyphe et tombe à terre. Sur un succès, elle subit simplement la moitié des dégâts.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 101
    }
  },
  {
    "id": "phi-runique-rune-du-tonnerre",
    "nom": "Rune du tonnerre",
    "tradition": "runique",
    "voie": null,
    "type": "utilitaire",
    "rang": 4,
    "conditions": null,
    "cible": "Une arme situé à votre portée ; elle peut être équipée ou transportée par une créature autre que vous",
    "zone": null,
    "duree": "1 h",
    "dureeNorm": {
      "type": "heures",
      "n": 1
    },
    "effet": "Une rune luisante et ondulante qui émet un grondement sourd apparaît sur l’arme et reste en place pendant toute la durée du sort. Lorsqu’une créature réussit un jet d’attaque avec l’arme, un fracas de tonnerre en émane. Toute créature située à moins de 1 m de l’arme, en dehors de son porteur, doit réussir un test de Force ou subir 2d6 + 3 dégâts dus au tonnerre et être assourdie pendant 1 min.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 101
    }
  },
  {
    "id": "phi-runique-rune-de-vitesse",
    "nom": "Rune de vitesse",
    "tradition": "runique",
    "voie": null,
    "type": "utilitaire",
    "rang": 5,
    "conditions": null,
    "cible": "Une créature consentante à votre portée",
    "zone": null,
    "duree": "1 h",
    "dureeNorm": {
      "type": "heures",
      "n": 1
    },
    "effet": "Vous touchez la cible et laissez derrière vous une rune brillante qui reste pendant la durée du sort et permet à la cible de se déplacer à une vitesse stupéfiante. La rune confère tous les avantages suivants : • La cible gagne un bonus de +4 en Vitesse. • Elle effectue ses jets d’attaque avec 1 avantage. • Elle effectue ses tests d’Agilité pour résister aux attaques avec 2 avantages. • Si elle effectue un tour rapide, elle peut utiliser une action et se déplacer de sa Vitesse au maximum. Si elle effectue un tour lent, elle peut utiliser une action et se déplacer de deux fois sa Vitesse au maximum. • Lorsque le sort prend fin, elle peut immédiatement se déplacer de sa Vitesse au maximum et utiliser une action.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 101
    }
  },
  {
    "id": "phi-runique-rune-du-geant",
    "nom": "Rune du géant",
    "tradition": "runique",
    "voie": null,
    "type": "utilitaire",
    "rang": 5,
    "conditions": null,
    "cible": "Une créature consentante de Gabarit 3 ou inférieur située à votre portée",
    "zone": null,
    "duree": "1 h",
    "dureeNorm": {
      "type": "heures",
      "n": 1
    },
    "effet": "Vous touchez la cible et laissez sur elle une rune étincelante qui reste en place pendant toute la durée du sort. Lorsque la rune apparaît, elle fait grandir la cible, qui bénéficie d’un bonus de +2 au Gabarit (maximum Gabarit 4). La rune affecte également tout ce que la cible équipe ou transporte et donne à ces objets une taille appropriée. Tant que la cible dispose de ce bonus au Gabarit, elle a également un bonus de +2 à la Vitesse et un bonus de +20 à la Santé.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 101
    }
  },
  {
    "id": "phi-runique-rune-inexpugnable",
    "nom": "Rune inexpugnable",
    "tradition": "runique",
    "voie": null,
    "type": "utilitaire",
    "rang": 6,
    "conditions": null,
    "cible": "Un point à votre portée sur une surface solide",
    "zone": null,
    "duree": "Jusqu’à ce que vous terminiez un repos",
    "dureeNorm": {
      "type": "autre",
      "texte": "Jusqu’à ce que vous terminiez un repos"
    },
    "effet": "Lorsque vous lancez ce sort, vous pouvez désigner un nombre quelconque de créatures dans votre champ de vision à portée courte qui ignoreront ses effets. Une rune dorée apparaît sur la cible et reste en place pendant toute la durée du sort. Chaque objet situé à moins de 10 m de la rune est immunisé contre les dégâts. Les portes situées à cette distance se ferment et ne peuvent être ouvertes par personne d’autre que vous ou une créature désignée. Les créatures et les objets de la zone sont immunisés contre tout sort de Divination qui permettrait de les observer. Enfin, les créatures situées à plus de 10 m de la rune ne peuvent pas utiliser de sorts ou d’effets qui leur permettraient de se téléporter dans un espace situé à moins de 10 m d’elle. Ces effets échouent simplement.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 102
    }
  },
  {
    "id": "phi-runique-rune-de-protection",
    "nom": "Rune de protection",
    "tradition": "runique",
    "voie": null,
    "type": "utilitaire",
    "rang": 6,
    "conditions": null,
    "cible": "Un point à votre portée sur une surface solide",
    "zone": null,
    "duree": "Jusqu’au déclenchement",
    "dureeNorm": {
      "type": "autre",
      "texte": "Jusqu’au déclenchement"
    },
    "effet": "Lorsque vous lancez ce sort, vous pouvez désigner un nombre quelconque de créatures dans votre champ de vision à portée courte qui ignoreront ses effets. Vous touchez la cible. Si vous vous concentrez pendant 1 min, vous laissez derrière vous une rune magique qui reste en place pendant toute la durée du sort. Sinon, le sort se termine sans effet. La rune est un piège magique. Si une créature autre que vous ou une créature désignée approche à moins de 2 m de la rune, celle-ci s’illumine d’un vilain rouge qui éclaire dans un rayon de 5 m jusqu’à la fin du round ou jusqu’à ce qu’aucune créature autre que celles que vous avez désignées ne se trouve à cette distance. Si une créature que vous n’avez pas désignée se trouve dans la zone éclairée à la fin du round, la rune explose, mettant fin au sort. Cette explosion inflige 10d6 dégâts à tout ce qui se trouve à moins de 5 m de la rune. Une créature peut effectuer un test d’Agilité avec 1 désavantage. Elle ne subit que la moitié des dégâts en cas de succès.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 102
    }
  },
  {
    "id": "phi-runique-rune-de-demence",
    "nom": "Rune de démence",
    "tradition": "runique",
    "voie": null,
    "type": "attaque",
    "rang": 7,
    "conditions": null,
    "cible": "Un point dans votre champ de vision à portée moyenne",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Choisissez un nombre quelconque de créatures dans un rayon de 5 m autour de vous. Ces créatures ne peuvent pas voir la rune créée par ce sort. Une rune obscène composée de lignes vertes et noires grouillantes apparaît sur la cible et fait des ravages dans l’esprit des créatures qui peuvent la voir, avant de disparaître. Chaque créature (autre que celles que vous avez choisies) située à moins de 20 m de la rune et pouvant la voir doit réussir un test de Volonté avec 1 désavantage ou gagner un montant de Folie égale à sa valeur de Volonté et devenir démente.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 102
    }
  },
  {
    "id": "phi-runique-inscription-runique",
    "nom": "Inscription runique",
    "tradition": "runique",
    "voie": null,
    "type": "utilitaire",
    "rang": 8,
    "conditions": null,
    "cible": "Point visible sur une surface solide",
    "zone": null,
    "duree": "Jusqu’au déclenchement",
    "dureeNorm": {
      "type": "autre",
      "texte": "Jusqu’au déclenchement"
    },
    "effet": "Lorsque vous lancez ce sort, vous pouvez désigner un nombre quelconque de créatures dans votre champ de vision à portée courte. Elles ignoreront les effets de ce sort. Vous inscrivez un symbole complexe sur la cible. Vous devez ensuite vous concentrer pendant 1 h. Lorsque vous avez terminé, vous conférez un pouvoir au symbole. Choisissez l’un des effets suivants qui se produira lorsqu’il sera déclenché. Le symbole se déclenche lorsqu’une créature autre que vous ou une créature désignée approche à moins de 2 m de lui. Mort. Une énergie noire jaillit du symbole, obligeant chaque créature dans un rayon de 5 m à faire un test de Force avec 3 désavantages. Une créature subit 10d6 dégâts en cas d’échec ou bien des dégâts égaux à sa Santé si le total de son jet est inférieur ou égal à 0. Sur un succès, elle subit seulement la moitié des dégâts. Démence. Une impulsion de lumière multicolore jaillit du symbole. Chaque créature située dans un rayon de 10 m doit réussir un test de Volonté avec 3 désavantages ou gagner un montant de Folie égal à sa valeur de Volonté. Douleur. Une vague de vilaine lumière rouge se propage à partir du symbole. Toute créature située à moins de 10 m doit réussir un test de Force avec 3 désavantages ou subir 2d6 dégâts et être affaiblie jusqu’à ce qu’elle termine un repos. Une créature ainsi affaiblie est ralentie et subit des dégâts doublés, quelle que soit leur origine. Sommeil. Le symbole émet une douce musique. Toute créature située dans un rayon de 5 m doit réussir un jet de Volonté ou tomber à terre et s’endormir pendant 2d6 jours. Une créature qui subit des dégâts se débarrasse immédiatement de l’affliction endormi. Convocation. Le symbole disparaît dans un grand bruit et un énorme démon (L’Ombre, p. 229) apparaît dans un espace dégagé à moins de 10 m de l’endroit où se trouvait le symbole. Il est hostile à toutes les créatures et joue au prochain tour disponible.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 102
    }
  },
  {
    "id": "phi-runique-rune-de-lumiere-maudite",
    "nom": "Rune de lumière maudite",
    "tradition": "runique",
    "voie": null,
    "type": "utilitaire",
    "rang": 9,
    "conditions": null,
    "cible": "Une créature consentante à votre portée",
    "zone": null,
    "duree": "1 h",
    "dureeNorm": {
      "type": "heures",
      "n": 1
    },
    "effet": "Vous touchez la cible, ce qui fait apparaître une rune blanche à l’endroit touché. La rune émet un éclat blanc et maléfique qui remplit de lumière une zone de 10 m de rayon autour de la cible. Lorsque la rune apparaît et à la fin de chaque round jusqu’à ce que le sort prenne fin, chaque créature ayant une valeur de Santé de 20 ou moins qui se trouve dans la zone de lumière (en dehors de la créature portant la rune) subit des dégâts égaux à sa Santé. Les autres créatures se trouvant dans la zone de lumière doivent effectuer un test de Force avec 1 désavantage. Une créature subit 6d6 dégâts en cas d’échec, ou devient immunisée contre l’effet de la rune sur un succès. Une créature neutralisée par les dégâts du sort périt.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 102
    }
  },
  {
    "id": "phi-runique-rune-d-annihilation",
    "nom": "Rune d’annihilation",
    "tradition": "runique",
    "voie": null,
    "type": "attaque",
    "rang": 10,
    "conditions": null,
    "cible": "Une créature ou un objet à votre portée",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Effectuez un jet d’attaque d’Intellect contre l’Agilité de la cible. Sur un succès, vous touchez la cible et laissez la rune d’annihilation à l’endroit touché. La cible subit 1d6 dégâts lorsque la rune apparaît et à la fin de chaque round jusqu’à ce qu’elle meure. Une cible tuée par ce sort se désagrège et disparaît complètement. Tout ce qu’elle avait équipé ou transportait tombe en tas dans l’espace qu’elle occupait. Effet secondaire. Effectuez un test d’Intellect avec 5 désavantages. En cas d’échec, la rune d’annihilation apparaît quelque part sur votre corps avec les mêmes effets que ceux décrits ci-dessus.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 102
    }
  },
  {
    "id": "phi-spiritualisme-esprit-effrayant",
    "nom": "Esprit effrayant",
    "tradition": "spiritualisme",
    "voie": null,
    "type": "utilitaire",
    "rang": 0,
    "conditions": null,
    "cible": null,
    "zone": "Cube de 1 m d’arête, partant d’un point situé à portée courte",
    "duree": "1 round",
    "dureeNorm": {
      "type": "rounds",
      "n": 1
    },
    "effet": "Une silhouette fantomatique apparaît à l’intérieur de la zone et y reste pendant toute la durée du sort. Toute créature située à moins d’un mètre de la zone et qui peut la voir effectue ses jets d’attaque et ses tests avec 1 désavantage. Une créature immunisée contre l’affliction effrayé est immunisée contre cet effet.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 103
    }
  },
  {
    "id": "phi-spiritualisme-regarder-dans-le-monde-des-esprits",
    "nom": "Regarder dans le monde des esprits",
    "tradition": "spiritualisme",
    "voie": null,
    "type": "utilitaire",
    "rang": 0,
    "conditions": null,
    "cible": null,
    "zone": null,
    "duree": "1 min",
    "dureeNorm": {
      "type": "minutes",
      "n": 1
    },
    "effet": "Vous pouvez voir toutes les créatures et objets invisibles à portée courte comme s’ils étaient visibles.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 103
    }
  },
  {
    "id": "phi-spiritualisme-appeler-un-poltergeist",
    "nom": "Appeler un poltergeist",
    "tradition": "spiritualisme",
    "voie": null,
    "type": "utilitaire",
    "rang": 1,
    "conditions": null,
    "cible": null,
    "zone": "Cube de 1 m d’arête, partant d’un point situé à portée courte",
    "duree": "1 min",
    "dureeNorm": {
      "type": "minutes",
      "n": 1
    },
    "effet": "Vous provoquez l’apparition d’un poltergeist (L’Ombre, p. 253) dans la zone et vous le forcez à utiliser son action spéciale Manifestation. Il reste pour la durée du sort ou jusqu’à ce qu’il soit neutralisé, après quoi il retourne d’où il vient. Lorsque le poltergeist apparaît, faites un jet d’attaque de Volonté contre la sienne. Sur un succès, il est contraint pour la durée du sort. Sur un échec, il agit conformément à sa nature.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 103
    }
  },
  {
    "id": "phi-spiritualisme-esprit-contrariant",
    "nom": "Esprit contrariant",
    "tradition": "spiritualisme",
    "voie": null,
    "type": "attaque",
    "rang": 1,
    "conditions": null,
    "cible": "Une créature vivante située dans votre champ de vision à portée courte",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Faites un jet d’attaque de Volonté contre la Volonté de la cible. Sur un succès, un esprit ténébreux apparaît et plonge dans le corps de la cible, où il reste pendant 1 min. Jusqu’à la fin de l’effet, la cible est effrayée et chaque fois qu’elle obtient un échec sur un test ou un jet d’attaque, vous pouvez la déplacer d’au maximum 3 m dans n’importe quelle direction où elle peut normalement se déplacer.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": "La cible gagne également 1d3 Folie.",
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 103
    }
  },
  {
    "id": "phi-spiritualisme-esclave-spirituel",
    "nom": "Esclave spirituel",
    "tradition": "spiritualisme",
    "voie": null,
    "type": "utilitaire",
    "rang": 2,
    "conditions": null,
    "cible": null,
    "zone": null,
    "duree": "1 h ; voir l’effet",
    "dureeNorm": {
      "type": "autre",
      "texte": "1 h ; voir l’effet"
    },
    "effet": "Un esprit fantomatique apparaît dans votre espace. Il est relié à vous par une corde intangible. Il a une Défense de 10, une Santé de 20 et est immunisé contre la Folie et toutes les afflictions. Il se déplace avec vous, en restant dans votre espace. Il reste pour la durée ou jusqu’à ce que le total de ses dégâts égale sa Santé. Chaque fois que vous subissez des dégâts, vous en appliquez la moitié à l’esprit créé par ce sort. Si le sort prend fin parce que le total des dégâts de l’esprit est égal à sa Santé, il hurle et disparaît. Vous et chaque créature à portée courte qui entendez le cri devez chacun faire un test de Volonté, gagnant 1 Folie en cas d’échec.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 103
    }
  },
  {
    "id": "phi-spiritualisme-esprit-du-lion",
    "nom": "Esprit du lion",
    "tradition": "spiritualisme",
    "voie": null,
    "type": "utilitaire",
    "rang": 2,
    "conditions": null,
    "cible": "Une créature située à portée courte et dans votre champ de vision",
    "zone": null,
    "duree": "1 min",
    "dureeNorm": {
      "type": "minutes",
      "n": 1
    },
    "effet": "Un lion fantomatique apparaît dans les airs et saute dans le corps de la cible, où il reste pour la durée du sort. Il lui accorde un bonus de +5 à la Santé, de +2 à la Vitesse et de +2 aux jets de dégâts avec une arme. De plus, lorsque la cible utilise une action pour charger, elle peut utiliser une action déclenchée à tout moment avant la fin de son tour pour attaquer avec une arme.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 103
    }
  },
  {
    "id": "phi-spiritualisme-appeler-un-fantome",
    "nom": "Appeler un fantôme",
    "tradition": "spiritualisme",
    "voie": null,
    "type": "utilitaire",
    "rang": 3,
    "conditions": null,
    "cible": null,
    "zone": "Un cube d’un mètre d’arête, partant d’un point à portée moyenne",
    "duree": "1 min",
    "dureeNorm": {
      "type": "minutes",
      "n": 1
    },
    "effet": "Vous faites apparaître un fantôme (L’Ombre, p. 233) dans la zone et vous le forcez à utiliser son action spéciale Manifestation. Le fantôme reste en place pendant toute la durée du sort ou jusqu’à ce qu’il soit neutralisé, après quoi il retourne là d’où il vient. Lorsque le fantôme apparaît, faites un jet d’attaque de Volonté contre la Volonté du fantôme. Sur un succès, il est contraint pour la durée du sort. Sur un échec, il agit conformément à sa nature.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 103
    }
  },
  {
    "id": "phi-spiritualisme-esprits-terrifiants",
    "nom": "Esprits terrifiants",
    "tradition": "spiritualisme",
    "voie": null,
    "type": "attaque",
    "rang": 3,
    "conditions": null,
    "cible": null,
    "zone": "Sphère de 5 m de rayon centrée sur un point à portée moyenne",
    "duree": "1 round",
    "dureeNorm": {
      "type": "rounds",
      "n": 1
    },
    "effet": "Des esprits hideux libérés du Royaume des morts se répandent et volent dans la zone pendant toute la durée du sort. Chaque créature qui se trouve dedans ou qui y pénètre doit effectuer un test de Volonté. Une créature subit 3d6 dégâts et gagne 1d3 Folie en cas d’échec. Sur un succès, elle subit seulement la moitié des dégâts. Lorsqu’une créature est effrayée par ce gain de Folie, elle doit utiliser son action pour s’éloigner du point d’origine du sort en sprintant par le chemin le plus sûr à chacun de ses tours.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 104
    }
  },
  {
    "id": "phi-spiritualisme-horde-d-esprits",
    "nom": "Horde d’esprits",
    "tradition": "spiritualisme",
    "voie": null,
    "type": "utilitaire",
    "rang": 4,
    "conditions": null,
    "cible": null,
    "zone": null,
    "duree": "Jusqu’à ce que vous terminiez un repos ou que vous utilisiez le dernier esprit",
    "dureeNorm": {
      "type": "autre",
      "texte": "Jusqu’à ce que vous terminiez un repos ou que vous utilisiez le dernier esprit"
    },
    "effet": "Vous entrez en contact avec le monde des esprits et 2d6 esprits s’installent dans votre corps et y restent pour la durée du sort ou jusqu’à ce que vous le lanciez à nouveau. Lorsqu’une créature dans votre champ de vision vous attaque, vous pouvez dépenser un esprit pour imposer 1 désavantage sur le jet d’attaque déclencheur ou pour vous accorder 1 avantage sur le test pour résister à l’attaque. De plus, lorsque vous devriez être neutralisé, vous pouvez dépenser un esprit pour soigner un montant de dégâts égal à votre vitesse de guérison. Enfin, vous pouvez utiliser une action déclenchée pour dépenser un esprit et l’envoyer attaquer une créature dans votre champ de vision à portée moyenne. Effectuez un jet d’attaque de Volonté contre la Volonté de la créature. Sur un succès, elle subit 2d6 dégâts, gagne 1 Folie et devient effrayée pendant 1 min.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 104
    }
  },
  {
    "id": "phi-spiritualisme-l-horreur-du-monde-des-esprits",
    "nom": "L’horreur du monde des esprits",
    "tradition": "spiritualisme",
    "voie": null,
    "type": "attaque",
    "rang": 4,
    "conditions": null,
    "cible": "Une créature située dans votre champ de vision et à portée moyenne",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Des mains spectrales se tendent vers la cible pour la saisir. Faites un jet d’attaque de Volonté contre l’Agilité de la cible. Sur un succès, elle est entraînée dans le Royaume des morts, où elle reste pendant 1d6 rounds. Sur un échec, elle subit 2d6 dégâts en se libérant des mains qui l’agrippent. Une cible entraînée au Royaume des morts gagne 1d3 Folie à chaque round qu’elle y passe. À la fin de chaque round, elle peut effectuer un test de Force avec 2 désavantages. Sur un succès, elle met fin à l’effet. Lorsque le temps est écoulé ou que la cible met fin à l’effet, elle retourne dans l’espace qu’elle a quitté et subit les effets du gain de Folie à partir de là. Tant qu’elle est effrayée par ce gain de Folie, elle est également affaiblie.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 104
    }
  },
  {
    "id": "phi-spiritualisme-appeler-une-ame-en-peine",
    "nom": "Appeler une âme en peine",
    "tradition": "spiritualisme",
    "voie": null,
    "type": "utilitaire",
    "rang": 5,
    "conditions": null,
    "cible": null,
    "zone": "Cube de 1 m d’arête, partant d’un point situé à portée courte",
    "duree": "1 min",
    "dureeNorm": {
      "type": "minutes",
      "n": 1
    },
    "effet": "Vous faites apparaître une âme en peine (voir p. 133) dans la zone et l’obligez à utiliser sa capacité Manifestation. Elle reste toute la durée du sort ou jusqu’à ce qu’elle soit neutralisée, auquel cas elle retourne là d’où elle vient. Lorsque l’âme en peine apparaît, faites un jet d’attaque de Volonté contre sa Volonté. Sur un succès, elle est contrainte pour la durée du sort. Sur un échec, elle agit conformément à sa nature.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 104
    }
  },
  {
    "id": "phi-spiritualisme-esprit-tourmenteur",
    "nom": "Esprit tourmenteur",
    "tradition": "spiritualisme",
    "voie": null,
    "type": "attaque",
    "rang": 5,
    "conditions": null,
    "cible": "Une créature située dans votre champ de vision et à portée moyenne",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Vous invoquez un esprit vicieux et l’envoyez harceler la cible. Faites un jet d’attaque de Volonté contre la Volonté de la cible. Sur un succès, l’esprit s’enfonce partiellement dans son corps. Il lui impose 2 désavantages à tous ses jets d’attaque et ses tests et lui fait subir 4d6 dégâts à la fin de chaque round jusqu’à ce que le sort prenne fin. Une cible affectée par ce sort peut effectuer un test de Volonté à la fin de chaque round. Le sort prend fin après deux succès. Si le jet d’attaque est un échec, l’esprit devient un spectre (L’Ombre, p. 257) qui apparaît dans un espace dégagé à moins de 2 m de la cible. Il joue au prochain tour disponible et agit conformément à sa nature. Il demeure jusqu’à ce qu’il soit détruit.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 104
    }
  },
  {
    "id": "phi-spiritualisme-esprit-lie",
    "nom": "Esprit lié",
    "tradition": "spiritualisme",
    "voie": null,
    "type": "attaque",
    "rang": 6,
    "conditions": null,
    "cible": "Une créature vivante et mortelle dans votre champ de vision à portée courte",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Un esprit du Royaume des morts répond à votre appel et tente d’envahir le corps de la cible. Faites un jet d’attaque de Volonté contre la Volonté de la cible. Celle-ci est charmée en cas de succès. Tant qu’elle est charmée ainsi, l’esprit que vous avez appelé domine son âme avec les effets indiqués plus loin. En cas d’échec, l’esprit devient une âme en peine (voir p. 133) qui apparaît dans un espace dégagé à moins de 2 m de la cible. Elle agit conformément à sa nature et demeure jusqu’à ce qu’elle soit détruite. Une cible charmée devient possédée par l’esprit. Il exerce un contrôle total sur le corps de son hôte et décide du moment où il agit, des actions qu’il entreprend et de la manière dont il se déplace. Il peut puiser dans les souvenirs et les expériences du corps de l’hôte, de sorte qu’il peut utiliser n’importe quel talent ou trait de caractère de cet hôte. Apportez les modifications suivantes aux statistiques de l’hôte : • Lancez 2d6 + 3 deux fois ; remplacez l’Intellect de la cible par un résultat et sa Volonté par l’autre. • Donner à la cible deux professions aléatoires. Une fois que l’esprit possède la cible, celle-ci devient amicale envers vous. Elle peut jouer au prochain tour disponible, se bat à vos côtés et tente de vous aider. À la fin de chaque round, la cible peut effectuer un test de Volonté, en utilisant son modificateur de Volonté d’origine. Sur un succès, l’effet du sort est supprimé pendant 1 round. Après le troisième succès, le sort prend fin et l’esprit retourne au Royaume des morts. Si la cible obtient trois échecs, son âme d’origine est chassée de son corps et envoyée au Royaume des morts, ce qui rend l’effet du sort permanent.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 104
    }
  },
  {
    "id": "phi-spiritualisme-esprits-utiles",
    "nom": "Esprits utiles",
    "tradition": "spiritualisme",
    "voie": null,
    "type": "utilitaire",
    "rang": 6,
    "conditions": null,
    "cible": null,
    "zone": null,
    "duree": "Jusqu’à ce que vous terminiez un repos ; voir l’effet",
    "dureeNorm": {
      "type": "autre",
      "texte": "Jusqu’à ce que vous terminiez un repos ; voir l’effet"
    },
    "effet": "Tout autour de vous, 2d6 + 3 esprits venus du Royaume des morts surgissent du sol. Ils pénètre tous dans votre corps en passant par votre bouche, chacun à leur tour. Chaque créature à portée courte qui peut voir ce phénomène doit réussir un jet de Volonté ou gagner 1 Folie. Tant que vous avez au moins un esprit en vous, vous effectuez tous vos tests de Perception avec 2 avantages. De plus, vous pouvez dépenser un esprit, qui sort alors de votre bouche et retourne au Royaume des morts, afin d’obtenir certains avantages, comme décrit plus loin. Esprit de folie. Vous pouvez utiliser une action pour dépenser un esprit et l’envoyer attaquer une créature de votre choix à portée moyenne. Effectuez un jet d’attaque de Volonté contre la Volonté de la créature. Sur un succès, elle gagne 1d6 Folie. Esprit de mutilation. Vous pouvez utiliser une action pour dépenser un esprit et l’envoyer attaquer une créature de votre choix à portée moyenne. Effectuez un jet d’attaque de Volonté contre la Force de la créature. Sur un succès, elle subit 3d6 dégâts. Esprit éclaireur. Vous pouvez utiliser une action pour dépenser un esprit et lui demander d’aller jusqu’à 100 m de vous et de revenir. Une minute plus tard, l’esprit revient et vous raconte ce qu’il a vu. Il peut percevoir les créatures, les portes, les pièges, les dangers et tout autre détail, caché ou non. L’esprit disparaît ensuite. Aide spirituelle. Lorsque vous faites un jet d’attaque ou un test, vous pouvez utiliser une action déclenchée pour dépenser un esprit et faire le jet avec 1d3 avantages. Effet secondaire. Vous devez effectuer un test de Force avec 3 désavantages. Sur un échec, vous êtes fatigué pendant 1 h.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 104
    }
  },
  {
    "id": "phi-spiritualisme-esprit-du-heros",
    "nom": "Esprit du héros",
    "tradition": "spiritualisme",
    "voie": null,
    "type": "utilitaire",
    "rang": 7,
    "conditions": null,
    "cible": "Une créature située dans votre champ de vision et à portée moyenne",
    "zone": null,
    "duree": "1 h",
    "dureeNorm": {
      "type": "heures",
      "n": 1
    },
    "effet": "L’esprit d’un héros mort apparaît à proximité et plonge dans le corps de la cible, où il reste pour la durée du sort. Cette cible bénéficie d’un bonus de +2 à la Défense et d’un bonus de +20 à la Santé ; elle effectue ses jets d’attaque et ses test avec 3 avantages ; ses attaques avec une arme infligent 2d6 dégâts supplémentaires ; elle ne peut être charmée, contrainte ou effrayée. A la fin du sort, la cible doit réussir un jet de Volonté avec 3 désavantages ou gagner 1d6 Folie.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 105
    }
  },
  {
    "id": "phi-spiritualisme-vision-du-royaume-des-morts",
    "nom": "Vision du Royaume des morts",
    "tradition": "spiritualisme",
    "voie": null,
    "type": "attaque",
    "rang": 8,
    "conditions": null,
    "cible": "Un cube de 5 m d’arête partant d’un point situé à portée longue",
    "zone": null,
    "duree": "10 min",
    "dureeNorm": {
      "type": "minutes",
      "n": 10
    },
    "effet": "Vous ouvrez une fenêtre sur le Royaume des morts à l’intérieur de la zone. Elle reste ouverte pendant toute la durée du sort. Chaque créature vivante et mortelle qui peut voir la zone (à part vous et les membres de votre groupe) doit réussir un jet de Volonté avec 2 désavantages ou gagner 1d6 Folie. De plus, toute créature ayant obtenu un échec au jet est effrayée tant qu’elle peut voir la zone d’effet. Toute créature qui pénètre dans la zone est entraînée au Royaume des morts. Une créature emportée là gagne 1d3 Folie par round qu’elle y passe. À la fin de chaque round, elle peut effectuer un test de Force avec 2 désavantages. En cas de succès, elle met fin à l’effet. Lorsque le temps est écoulé ou que la créature met fin à l’effet, elle retourne dans l’espace qu’elle a quitté et subit les effets du gain de Folie à partir de cet instant. Tant qu’elle est effrayée par ce gain de Folie, elle est également affaiblie. Tant que vous êtes à portée moyenne de la zone, vous pouvez utiliser une action déclenchée à votre tour pour lancer n’importe quel sort de Spiritualisme que vous avez appris et qui nécessite normalement une action pour être lancé. De plus, lorsque vous lancez un sort offensif de Spiritualisme, vous effectuez le jet d’attaque avec 2 avantages et vous imposez 2 désavantages aux tests effectués pour résister à vos sorts offensifs de Spiritualisme. Enfin, les esprits à portée moyenne de la zone font leurs jets d’attaque avec 2 avantages et leurs attaques infligent 2d6 dégâts supplémentaires.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 105
    }
  },
  {
    "id": "phi-spiritualisme-esprit-du-dragon",
    "nom": "Esprit du dragon",
    "tradition": "spiritualisme",
    "voie": null,
    "type": "utilitaire",
    "rang": 9,
    "conditions": null,
    "cible": "Une créature dans votre champ de vision à portée longue",
    "zone": null,
    "duree": "10 min",
    "dureeNorm": {
      "type": "minutes",
      "n": 10
    },
    "effet": "L’esprit d’un dragon mort apparaît à proximité et plonge dans le corps de la cible, où il reste pour la durée du sort. Il lui confère les avantages suivants. • La cible gagne le trait d’effrayant (L’Ombre, p. 216). • La cible bénéficie d’un bonus de +5 à la Perception. • La cible gagne vision véritable. Elle peut voir dans les zones obscurcies par les ombres et les ténèbres comme si ces zones étaient éclairées. Elle peut également voir des créatures et des objets invisibles et elle identifie automatiquement les illusions. • La cible bénéficie d’un bonus de +6 à la Vitesse et peut se déplacer en volant. • Lorsque la cible se déplace en volant après avoir effectué une attaque, son déplacement ne déclenche pas d’attaques gratuites. • La cible subit la moitié des dégâts des sorts et fait ses tests pour résister aux sorts offensifs avec 1 avantage. De plus, la cible impose 1 désavantage aux jets d’attaque avec des sorts effectués contre elle. • Les attaques de mêlée de la cible infligent 2d6 dégâts supplémentaires. • La cible peut utiliser une action pour cracher du feu dans un cône de 10 m de long partant d’un point à sa portée. Les flammes infligent 4d6 + 5 dégâts à tout ce qui se trouve dans la zone d’effet. Toute créature présente dans la zone peut faire un test d’Agilité avec 2 désavantages. Une créature subit 4d6 + 5 dégâts supplémentaires et s’enflamme en cas d’échec. Une créature enflammée subit 1d6 dégâts à cause du feu à la fin de chaque round jusqu’à ce qu’il soit éteint. Une fois que la cible a craché du feu, elle doit attendre 1 round avant de pouvoir le faire à nouveau. A la fin du sort, la cible doit réussir un jet de Volonté avec 4 désavantages ou gagner 1d6 Folie.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 105
    }
  },
  {
    "id": "phi-spiritualisme-ouvrez-les-portes-du-royaume-des-morts",
    "nom": "Ouvrez les portes du Royaume des morts",
    "tradition": "spiritualisme",
    "voie": null,
    "type": "attaque",
    "rang": 10,
    "conditions": null,
    "cible": null,
    "zone": "Cube de 3 m d’arête, partant d’un point visible à portée longue",
    "duree": "1 h",
    "dureeNorm": {
      "type": "heures",
      "n": 1
    },
    "effet": "Une grande porte en fer apparaît à l’intérieur de la zone et reste en place pendant toute la durée du sort. Elle s’ouvre lorsqu’elle apparaît, révélant une route obscure qui s’enfonce dans le Royaume des morts. Chaque créature vivante ou mortelle qui peut voir la porte doit réussir un test de Volonté avec 3 désavantages ou gagner 1d6 Folie. Lorsque le portail apparaît puis après chaque minute écoulée, lancez un d6 et consultez le tableau suivant pour voir ce qui émerge du portail ouvert. d6 Créatures 1 1d6 mânes (L’Ombre, p. 246) 2 1d6 troupes de mânes (voir p. 141) 3 2d6 troupes de mânes 4 1d6 troupes de fantômes (voir p. 137) 5 2d6 troupes de fantômes 6 1 faucheuse (voir p. 137) De plus, tous les esprits dans un rayon de 1,5 km autour de la zone gagnent un bonus de +2 à la Défense et un bonus de +20 à la santé, font leurs jets d’attaque et leurs tests avec 3 avantages et infligent 2d6 dégâts supplémentaires lors de leurs attaques. Les créatures vivantes situées dans un rayon de 1,5 km autour de la zone qui sont ou deviennent neutralisées, malades ou empoisonnées meurent immédiatement. Effet secondaire. Vous devez faire un test de Volonté avec 5 désavantages. Sur un succès, vous gagnez 1 Corruption et êtes stupéfait pendant 1 h. En cas d’échec, vous gagnez 1d3 Corruption et 2d6 Folie et vous ne pouvez plus lancer ce sort pendant 1 an et 1 jour.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 105
    }
  },
  {
    "id": "phi-technomancie-briseur",
    "nom": "Briseur",
    "tradition": "technomancie",
    "voie": null,
    "type": "utilitaire",
    "rang": 0,
    "conditions": null,
    "cible": null,
    "zone": "Cube de 1 m d’arête partant d’un point à votre portée",
    "duree": "1 h",
    "dureeNorm": {
      "type": "heures",
      "n": 1
    },
    "effet": "Vous construisez un dispositif de Gabarit 1/8 qui conserve sa puissance pour la durée du sort. Il possède 5 en Défense et 5 en Santé. Vous pouvez utiliser une action pour mettre le dispositif en contact avec un objet situé à votre portée et qui n’est pas équipé ni transporté par une créature autre que vous. Le dispositif adhère à l’objet et commence à vibrer. À la fin du round au cours duquel le dispositif a été utilisé, l’objet auquel il était fixé subit 4d6 dégâts et le sort prend fin.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 107
    }
  },
  {
    "id": "phi-technomancie-traqueur-infaillible",
    "nom": "Traqueur infaillible",
    "tradition": "technomancie",
    "voie": null,
    "type": "attaque",
    "rang": 0,
    "conditions": null,
    "cible": "Une créature ou un objet à portée courte",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Vous lancez un capteur sur la cible. Effectuez un jet d’attaque d’Intellect contre son Agilité. En cas de succès, le capteur atteint la cible et se colle sur elle. Si vous avez visé une créature, celle-ci ignore l’existence du capteur à moins qu’elle le découvre en réussissant un test de Perception. Pendant 1 h, si la cible se trouve à moins de 1,5 km de vous, vous connaissez sa position exacte, ce qui l’empêche de se cacher à vos yeux. Une créature peut utiliser une action pour retirer le capteur.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 107
    }
  },
  {
    "id": "phi-technomancie-bombe-incandescente",
    "nom": "Bombe incandescente",
    "tradition": "technomancie",
    "voie": null,
    "type": "utilitaire",
    "rang": 1,
    "conditions": null,
    "cible": null,
    "zone": null,
    "duree": "4 h ; voir l’effet",
    "dureeNorm": {
      "type": "autre",
      "texte": "4 h ; voir l’effet"
    },
    "effet": "Vous construisez un petit engin explosif. Vous, ou toute autre créature tenant le dispositif, pouvez utiliser une action pour le lancer sur un point à portée moyenne. Lorsque le dispositif atteint ce point ou qu’il heurte une surface solide avant cela, il explose dans un rayon de 3 m, infligeant 2d6 dégâts à tout ce qui se trouve dans la zone d’effet. Une créature dans la zone peut faire un test d’Agilité. Sur un échec, elle est également aveuglée pendant 1 min, sur un succès, elle subit simplement la moitié des dégâts. Le sort se termine quand sa durée arrive à expiration ou que le dispositif explose.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 107
    }
  },
  {
    "id": "phi-technomancie-chaine-electrifiee",
    "nom": "Chaîne électrifiée",
    "tradition": "technomancie",
    "voie": null,
    "type": "attaque",
    "rang": 1,
    "conditions": null,
    "cible": null,
    "zone": null,
    "duree": "1 min",
    "dureeNorm": {
      "type": "minutes",
      "n": 1
    },
    "effet": "Vous fabriquez une chaîne en cuivre et y envoyez un courant électrique. La chaîne reste en place pendant toute la durée du sort. Vous pouvez attaquer avec la chaîne lorsque vous lancez le sort et à nouveau lorsque vous utilisez une action pour ce faire. Elle fonctionne comme un fouet qui inflige 2d6 dégâts d’électricité en plus de ses dégâts normaux. Vous pouvez substituer l’Intellect à l’attribut que vous utiliseriez normalement pour effectuer cette attaque. De plus, si vous attaquez avec la chaîne et que le total de votre jet d’attaque est supérieur à 20 et dépasse le seuil de difficulté d’au moins 5, la cible de votre attaque est également étourdie pendant 1 round.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 107
    }
  },
  {
    "id": "phi-technomancie-billes-de-detonation",
    "nom": "Billes de détonation",
    "tradition": "technomancie",
    "voie": null,
    "type": "attaque",
    "rang": 2,
    "conditions": null,
    "cible": "Une créature ou un objet au sol à portée courte",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Vous lancez des billes de métal sur le sol, afin qu’elles roulent vers la cible. Effectuez un jet d’attaque d’Intellect avec 1 avantage contre l’Agilité de la cible. Sur un succès, les billes remontent le long de la cible afin de la recouvrir et restent sur elle pendant 1 round. Tant qu’elle est couverte de billes, la cible est affaiblie et ralentie. A la fin de l’effet, les billes explosent, infligeant 3d6 dégâts à la cible et à tout ce qui se trouve à moins d’un mètre d’elle. Toute créature dans cette zone doit effectuer un test d’Agilité. Elle ne subit que la moitié des dégâts sur un succès.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": "La cible subit 1d6 dégâts de plus.",
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 107
    }
  },
  {
    "id": "phi-technomancie-mines",
    "nom": "Mines",
    "tradition": "technomancie",
    "voie": null,
    "type": "utilitaire",
    "rang": 2,
    "conditions": null,
    "cible": null,
    "zone": "Le sol à l’intérieur d’un cube de 10 m d’arête partant d’un point situé à portée moyenne",
    "duree": "1 h ; voir l’effet",
    "dureeNorm": {
      "type": "autre",
      "texte": "1 h ; voir l’effet"
    },
    "effet": "Vous dissimulez 5 mines sous des espaces de la zone d’effet. Lorsqu’une créature se déplace dans la zone, vous pouvez décider de déclencher une mine, ce qui la fait exploser dans un rayon de 3 m et inflige 2d6 dégâts à tout ce qui se trouve dans la zone d’effet. Chaque créature dans la zone doit effectuer un test d’Agilité. Elle ne subit que la moitié des dégâts sur un succès. Une même créature ne peut pas déclencher plus d’une mine par round. Lorsque la dernière mine explose, le sort prend fin.",
    "declenche": null,
    "sacrifice": "Vous pouvez utiliser une action et dépenser une utilisation de ce sort pour lancer le sort bombe incandescente .",
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 107
    }
  },
  {
    "id": "phi-technomancie-casque-de-l-obscurite",
    "nom": "Casque de l’obscurité",
    "tradition": "technomancie",
    "voie": null,
    "type": "utilitaire",
    "rang": 3,
    "conditions": null,
    "cible": null,
    "zone": null,
    "duree": "4 h",
    "dureeNorm": {
      "type": "heures",
      "n": 4
    },
    "effet": "Lorsque vous lancez ce sort, vous devez vous concentrer pendant 1 min, durant laquelle vous utilisez une trousse à outils pour travailler avec des pièces détachées. Lorsque vous avez terminé, vous disposez d’un casque qui peut s’adapter à votre tête ou à celle d’une créature de Gabarit similaire. Le casque conserve sa puissance pendant la durée du sort, puis se démantèle et tombe en pièces détachées lorsque le sort prend fin. Une créature qui porte le casque bénéficie d’un bonus de +1 à la Défense, gagne le trait vision des ténèbres et effectue tous ses jets de Perception avec 2 bonus.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 107
    }
  },
  {
    "id": "phi-technomancie-yeux-attentifs",
    "nom": "Yeux attentifs",
    "tradition": "technomancie",
    "voie": null,
    "type": "utilitaire",
    "rang": 3,
    "conditions": null,
    "cible": "Jusqu’à cinq points dans un rayon de 5 m autour de vous",
    "zone": null,
    "duree": "12 h ; voir l’effet",
    "dureeNorm": {
      "type": "autre",
      "texte": "12 h ; voir l’effet"
    },
    "effet": "Vous créez jusqu’à cinq petits automates en forme d’yeux qui se dirigent chacun vers un point différent et y restent pendant toute la durée du sort. Pour repérer l’un de ces capteurs, il faut réussir un test de Perception avec 1 désavantage. Lorsque vous lancez ce sort, vous pouvez désigner un nombre quelconque de créatures qui ne déclenchent pas les yeux. Lorsqu’une créature que vous n’avez pas désignée se déplace à moins de 1 m d’un capteur, ce dernier pousse un cri aigu qui peut être entendu jusqu’à 1,5 km de distance, puis se précipite pour percuter le corps de la créature. Cette dernière doit réussir test jet d’Agilité avec 1 désavantage ou être frappée par le capteur et subir 2d6 + 3 dégâts. De plus, toute créature se trouvant à moins de 20 m du capteur doit réussir un jet de Force ou être assourdie pendant 1 min. Que la créature touchée par un capteur obtienne un succès ou un échec, le capteur est détruit lorsqu’il est ainsi déclenché. Le sort prend fin lorsque le dernier capteur est détruit.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 107
    }
  },
  {
    "id": "phi-technomancie-bottes-en-fer",
    "nom": "Bottes en fer",
    "tradition": "technomancie",
    "voie": null,
    "type": "utilitaire",
    "rang": 4,
    "conditions": null,
    "cible": null,
    "zone": null,
    "duree": "4 h",
    "dureeNorm": {
      "type": "heures",
      "n": 4
    },
    "effet": "Vous fabriquez une paire de chaussures mécanisées et les mettez à vos pieds ou à ceux d’une créature consentante à votre portée. Les chaussures restent en place pendant la durée du sort, après quoi elles tombent en pièces détachées. Avec les bottes aux pieds, vous ou un autre bénéficiaire disposez d’un bonus de +4 à la Vitesse et pouvez accomplir les actes suivants. Saut étonnant. Une fois par round, lorsque vous vous déplacez, vous pouvez sauter de 3d6 m au maximum dans n’importe quelle direction et atterrir en toute sécurité. La distance parcourue lors de ce saut n’est pas décomptée de la distance maximale que vous pouvez parcourir lors de votre tour. Coup de pied fracassant. Vous pouvez utiliser une action pour donner un coup de pied à une créature située à votre portée, en traitant les bottes comme une arme. Effectuez un jet d’attaque d’Intellect avec 1 avantage contre la Défense de la créature. Sur un succès, la créature subit 3d6 dégâts, est repoussée à 3d6 + 6 m de vous et tombe à terre. Si la créature ne peut pas s’éloigner de vous sur toute la distance parce qu’elle heurte une surface solide, la créature et la surface qu’elle touchée subissent chacune 1 dégât par tranche de 3 m sur lesquels la cible n’a pas pu se déplacer. Lorsque vous utilisez cette option, lancez un d6. Sur un 1, les bottes se brisent et le sort prend fin.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 107
    }
  },
  {
    "id": "phi-technomancie-tourelles-d-artillerie",
    "nom": "Tourelles d’artillerie",
    "tradition": "technomancie",
    "voie": null,
    "type": "attaque",
    "rang": 4,
    "conditions": null,
    "cible": null,
    "zone": "Jusqu’à trois cubes, chacun d’un mètre d’arête, reposant sur une surface solide et partant de points à votre portée",
    "duree": "1 min",
    "dureeNorm": {
      "type": "minutes",
      "n": 1
    },
    "effet": "Une tourelle d’artillerie de Gabarit 1 apparaît dans chaque zone d’effet et reste en place pendant toute la durée du sort ou jusqu’à ce qu’elle soit détruite. Une tourelle a une Défense de 5 et une Santé égale à 5 + votre valeur d’Intellect. À la fin de chaque round et jusqu’à la fin du sort, chaque tourelle charge un carreau et le tire sur une créature ou un objet à portée longue. Pour chaque tourelle, faites un jet d’attaque d’Intellect avec 1 avantage contre la Défense de la créature ou de l’objet. Sur un succès, le projectile touche sa cible et lui inflige 2d6 + 3 dégâts.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": "La créature ou l’objet subit 1d6 dégâts supplémentaires.",
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 108
    }
  },
  {
    "id": "phi-technomancie-gatling",
    "nom": "Gatling",
    "tradition": "technomancie",
    "voie": null,
    "type": "utilitaire",
    "rang": 5,
    "conditions": null,
    "cible": null,
    "zone": null,
    "duree": "1 h ; voir l’effet",
    "dureeNorm": {
      "type": "autre",
      "texte": "1 h ; voir l’effet"
    },
    "effet": "Vous construisez une puissante arme à feu à un canon rotatif qui reste en place pendant toute la durée du sort. L’arme crée magiquement ses propres munitions. Vous pouvez utiliser une action pour attaquer avec la gatling, tirant un déluge de balles sur une ligne de 2 m de large et de 60 m de long jusqu’à la fin du round. Les balles infligent 4d6 dégâts à tout ce qui se trouve sur cette ligne et à toute créature qui y pénètre, bien qu’une créature ne puisse subir ces dégâts qu’une seule fois par round. Une créature se trouvant sur la ligne lorsque le sort est lancé peut faire un test d’Agilité avec 1 désavantage. Sur un succès, elle ne subit aucun dégât. Chaque fois que vous attaquez avec l’arme, lancez un d6. Sur un 2, l’arme s’enraye et vous devez utiliser une action pour la débloquer avant de pouvoir l’utiliser à nouveau. Sur un 1, l’arme explose, mettant fin au sort et infligeant 3d6 dégâts à vous et à tout ce qui se trouve dans une sphère de 5 m centrée sur un point de votre espace. Une créature autre que vous située dans la sphère peut faire un test d’Agilité avec 1 désavantage et subit seulement la moitié des dégâts sur un succès.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 108
    }
  },
  {
    "id": "phi-technomancie-tourniquet-tranchant",
    "nom": "Tourniquet tranchant",
    "tradition": "technomancie",
    "voie": null,
    "type": "attaque",
    "rang": 5,
    "conditions": null,
    "cible": null,
    "zone": "Un cube de 1 m d’arête partant d’un point à votre portée",
    "duree": "1 min ; voir effet",
    "dureeNorm": {
      "type": "autre",
      "texte": "1 min ; voir effet"
    },
    "effet": "Vous construisez un dispositif muni de lames à l’intérieur de la zone. Il reste en place pour la durée du sort ou jusqu’à ce qu’il soit détruit. Le tourniquet tranchant a une Défense égale à votre valeur d’Intellect et une Santé égale à deux fois cette valeur. A la fin de chaque round et jusqu’à ce que le sort prenne fin, le tourniquet tourne et se déplace de 2d6 m selon la trajectoire de votre choix. Chaque créature se trouvant à moins de 1 m de lui lorsqu’il se déplace doit réussir un test d’Agilité ou subir 4d6 dégâts infligés par les lames tranchantes. Une créature ne fait ce test qu’une seule fois par round et par utilisation de ce sort, quel que soit le nombre de fois où le tourniquet passe près d’elle.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 108
    }
  },
  {
    "id": "phi-technomancie-bombe-brise-pierre",
    "nom": "Bombe brise-pierre",
    "tradition": "technomancie",
    "voie": null,
    "type": "utilitaire",
    "rang": 6,
    "conditions": null,
    "cible": null,
    "zone": "Un cube de 1 m d’arête partant d’un point à votre portée",
    "duree": "8 h ; voir l’effet",
    "dureeNorm": {
      "type": "autre",
      "texte": "8 h ; voir l’effet"
    },
    "effet": "Lorsque vous lancez ce sort, vous devez vous concentrer pendant 1 h, durant laquelle vous utilisez vos outils pour créer un engin explosif. Si vous terminez, vous créez une bombe instable dans la zone, qui reste en place pendant toute la durée du sort ou jusqu’à ce que vous la déclenchiez. La bombe a une Défense de 5 et une Santé égale à votre valeur d’Intellect. Elle compte comme trois articles quand il s’agit de déterminer votre restriction de charge. Si la bombe est détruite, elle explose comme décrit plus loin. À tout moment avant la fin du sort, vous pouvez régler le minuteur de la bombe pour qu’elle explose au moment que vous aurez spécifié. Si vous décidez de ne pas régler le minuteur, le dispositif cesse de fonctionner lorsque le sort prend fin. Le moment choisi peut se situer n’importe où entre dans 1 round et dans 8 h. Lorsque le temps spécifié s’est écoulé, la bombe explose, infligeant 10d6 dégâts à tout ce qui se trouve dans une sphère de 30 m de rayon centrée sur un point de son espace. Les objets inflammables présents dans la zone s’enflamment. Les créatures situées dans la zone doivent effectuer des tests d’Agilité, subissant la moitié des dégâts sur un succès. Sur un échec, ils s’enflamment en plus de subir la totalité des dégâts.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 108
    }
  },
  {
    "id": "phi-technomancie-mur-d-engrenages",
    "nom": "Mur d’engrenages",
    "tradition": "technomancie",
    "voie": null,
    "type": "utilitaire",
    "rang": 6,
    "conditions": null,
    "cible": null,
    "zone": "Une ligne de 30 m de long, 6 m de haut et 3 m de large, partant d’un point à portée longue",
    "duree": "1 h",
    "dureeNorm": {
      "type": "heures",
      "n": 1
    },
    "effet": "Un mur formé d’engrenages grinçants se forme à l’intérieur de la zone et reste en place pendant toute la durée du sort. Il offre un abri total à tout ce qui se trouve derrière. Chaque section de mur d’un mètre a une Santé de 25. Lorsque le mur apparaît, tout ce qui se trouve dans son espace subit 6d6 dégâts. Une créature dans la zone subit seulement la moitié des dégâts si elle réussit un test d’Agilité. Les créatures peuvent traverser la zone, mais elles la considèrent comme un terrain difficile. Lorsqu’une créature entre dans un nouvel espace à l’intérieur de la zone ou si elle se trouve à l’intérieur de la zone à la fin du round, elle doit réussir un test d’Agilité ou subir 3d6 dégâts. À la fin de chaque tour, le mur se déplace. Pour chaque tranche de 10 m de long, lancez un d6. Sur un chiffre impair, le pan de mur se déplace de 1d3 m vers vous. Sur un chiffre pair, le pan de mur s’éloigne de vous de 1d3 m. Tout ce qui se trouve dans l’espace où se déplace la section d’un mur subit 4d6 dégâts. Les créatures ne subissent que la moitié des dégâts si elles réussissent un test d’Agilité. Enfin, tout automate se trouvant sous forme d’objet à la fin du round à moins d’un mètre du mur voit sa clé tourner automatiquement.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 108
    }
  },
  {
    "id": "phi-technomancie-titans-d-acier",
    "nom": "Titans d’acier",
    "tradition": "technomancie",
    "voie": null,
    "type": "utilitaire",
    "rang": 7,
    "conditions": "Des pièces détachées, du placage métallique, des engrenages et d’autres objets d’une valeur totale de 10 co.",
    "cible": null,
    "zone": "Trois cubes de 3 m d’arête partant de points situés à votre portée",
    "duree": "8 h ; voir l’effet",
    "dureeNorm": {
      "type": "autre",
      "texte": "8 h ; voir l’effet"
    },
    "effet": "Lorsque vous lancez ce sort, vous devez vous concentrer pendant 1 h, durant laquelle vous utilisez vos outils pour créer trois titans d’acier. Si vous terminez, une créature artificielle énorme contrainte (L’Ombre, p. 227) apparaît à l’intérieur de chaque zone et reste pour la durée du sort ou jusqu’à ce qu’elle soit détruite, auquel cas elle se désagrège et devient un tas de ferraille.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 108
    }
  },
  {
    "id": "phi-technomancie-forteresse-mobile",
    "nom": "Forteresse mobile",
    "tradition": "technomancie",
    "voie": null,
    "type": "utilitaire",
    "rang": 8,
    "conditions": null,
    "cible": null,
    "zone": "Un cube de 10 m d’arête reposant sur une surface solide et partant d’un point à votre portée",
    "duree": "Jusqu’à ce que vous terminiez un repos ; voir l’effet",
    "dureeNorm": {
      "type": "autre",
      "texte": "Jusqu’à ce que vous terminiez un repos ; voir l’effet"
    },
    "effet": "Une forteresse mobile apparaît à l’intérieur de la zone et y reste pendant toute la durée du sort. C’est un objet de Gabarit 8 avec une Santé de 150. Elle ne subit pas de dégâts dus au froid et subit la moitié des dégâts de toutes les autres sources. La Vitesse maximale de ce véhicule est de 20 (accélération 5/décélération 2) et il ignore les effets du déplacement en terrain difficile. Le véhicule est autopropulsé, mais il a besoin d’un conducteur. Les créatures peuvent entrer et sortir du véhicule par l’une de ses deux trappes. La forteresse peut contenir des créatures et des objets dont le Gabarit total n’excède pas 20 et aucune créature de Gabarit supérieur à 2. La forteresse est également équipée d’un canon lourd. Une créature à l’intérieur peut utiliser une action pour tirer avec ce canon, envoyant un projectile vers un point à portée extrême. Lorsque le projectile atteint ce point ou heurte une surface solide avant cela, il explose dans un rayon de 10 m, infligeant 8d6 dégâts à tout ce qui se trouve dans cette zone. Toute créature dans la zone doit effectuer un test d’Agilité. Elle ne subit que la moitié des dégâts sur un succès. Une fois le canon utilisé ainsi, vous devez attendre au moins 1 min avant de pouvoir tirer à nouveau. Si la forteresse est détruite, elle explose dans une sphère de 10 m de rayon centrée sur un point de son espace, infligeant 10d6 dégâts à tout ce qui se trouve dans la zone d’effet. Toute créature dans cette zone doit effectuer un test d’Agilité. Elle ne subit que la moitié des dégâts sur un succès. Lorsque le sort prend fin, la forteresse s’effondre et forme un terrain difficile qui demeure jusqu’à ce qu’il soit nettoyé. Effet secondaire. Vous devez effectuer un test de Force avec 4 désavantages. Sur un succès, vous êtes affaibli pendant 1d3 heures. Sur un échec, vous êtes affaibli pendant 1d6 jours. Tant que vous êtes ainsi affaibli, vous subissez un malus de –3 à votre valeur de Puissance.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 108
    }
  },
  {
    "id": "phi-technomancie-dirigeable",
    "nom": "Dirigeable",
    "tradition": "technomancie",
    "voie": null,
    "type": "utilitaire",
    "rang": 9,
    "conditions": null,
    "cible": null,
    "zone": "Un cube de 10 m d’arête reposant sur une surface solide et partant d’un point à votre portée",
    "duree": "Jusqu’à ce que vous terminiez un repos ; voir l’effet",
    "dureeNorm": {
      "type": "autre",
      "texte": "Jusqu’à ce que vous terminiez un repos ; voir l’effet"
    },
    "effet": "Vous gagnez la profession de pilote et un aéronef (Compagnon du Seigneur Démon p. 36) apparaît dans la zone et existe pour la durée du sort. Lorsque le sort prend fin, l’aéronef se désagrège et forme un terrain difficile qui reste jusqu’à ce qu’il soit déblayé. Si l’aéronef est en vol lorsque le sort prend fin, ce terrain difficile tombe en pluie sur le sol situé sous son espace, infligeant un montant de dégâts égal à 2d6 plus 2d6 supplémentaires par tranche de 5 m de chute des débris (dégâts maximums 20d6) à chaque créature et objet se trouvant sous lui. Une créature se trouvant dans la zone de chute des débris peut effectuer un test d’Agilité. Elle subit la moitié des dégâts sur un succès.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 109
    }
  },
  {
    "id": "phi-technomancie-bombe-briseuse-de-monde",
    "nom": "Bombe briseuse de monde",
    "tradition": "technomancie",
    "voie": null,
    "type": "utilitaire",
    "rang": 10,
    "conditions": null,
    "cible": null,
    "zone": "Cube de 1 m d’arête reposant sur une surface solide et partant d’un point situé à votre portée",
    "duree": "Jusqu’à ce qu’elle soit déclenchée que vous lanciez à nouveau ce sort",
    "dureeNorm": {
      "type": "autre",
      "texte": "Jusqu’à ce qu’elle soit déclenchée que vous lanciez à nouveau ce sort"
    },
    "effet": "Lorsque vous lancez ce sort, vous devez vous concentrer pendant 1 h, durant laquelle vous utilisez vos outils pour créer un engin explosif. Si vous terminez, vous créez une bombe instable dans la zone, qui reste en place pendant toute la durée du sort ou jusqu’à ce que vous la déclenchiez. La bombe a une Défense de 5 et une Santé égale à votre valeur d’Intellect. Elle compte comme trois articles quand il s’agit de déterminer votre restriction de charge. Si la bombe est détruite, elle explose comme décrit plus loin. À tout moment avant la fin du sort, vous pouvez régler le minuteur de la bombe pour qu’elle explose au moment que vous aurez spécifié. Le moment choisi peut se situer n’importe où entre dans 1 round et dans 24 h. L’explosion a trois effets : le souffle, la chaleur et le poison, qui sont décrits ci-dessous. Souffle. L’explosion est si puissante qu’elle anéantit tout ce qui se trouve dans ses environs immédiats et cause des dégâts effroyables à tout ce qui l’entoure. Tout ce qui se trouve dans une sphère de 200 m de rayon centrée sur l’espace de la bombe subit 20d6 dégâts. Tout ce qui se trouve à plus de 200 m de l’espace de la bombe mais à moins de 600 m de celle-ci subit 10d6 dégâts. Une créature qui subirait ces dégâts peut faire un test d’Agilité avec 3 désavantages. Sur un succès, elle subit seulement la moitié des dégâts. Tout ce qui se trouve à plus de 600 m de l’espace de la bombe mais à moins de 1,5 km de celle-ci subit 5d6 dégâts. Une créature subissant ces dégâts peut effectuer un test d’Agilité avec 1 désavantage pour les réduire de moitié en cas de succès. Chaleur. Une chaleur intense émane de l’explosion. Toutes les créatures et tous les objets inflammables situés dans une sphère de 500 m de rayon centrée sur l’espace de la bombe subissent 20d6 dégâts de feu et s’enflamment. Une créature enflammée subit 1d6 dégâts à cause du feu à la fin de chaque round jusqu’à ce qu’il soit éteint. Tout ce qui se trouve à plus de 500 m de l’espace de la bombe mais à moins de 600 m de celle-ci subit 10d6 dégâts. Une créature dans la zone doit faire un test d’Agilité avec 3 désavantages. Elle subit la moitié des dégâts sur un succès. Sur un échec, elle subit la totalité des dégâts et s’enflamme. Tout ce qui se trouve à plus de 600 m de l’espace de la bombe mais dans un rayon de 800 m subit 5d6 dégâts. Une créature se trouvant dans cette zone doit effectuer un test d’Agilité avec 1 désavantage et subit la moitié des dégâts sur un succès. Poison. L’explosion recouvre la zone qui l’entoure de toxines mortelles. Toutes les créatures vivantes situées dans un rayon de 1,5 km autour de la bombe subissent 10d6 dégâts et sont empoisonnées. Tant qu’elle est ainsi empoisonnée, une créature subit 1d6 dégâts à la fin de chaque minute jusqu’à ce qu’elle meure. Chaque créature vivante située dans un rayon de 2,5 km autour de la bombe subit 5d6 dégâts dus au poison et doit effectuer un test de Force avec 3 désavantages. Une créature subit la moitié des dégâts sur un succès. Sur un échec, elle subit la totalité des dégâts et elle est empoisonnée. Tant qu’elle est ainsi empoisonnée, elle doit réussir un test de Force avec 3 désavantages à la fin de chaque heure ou subir 1d6 dégâts dus au poison. Après trois succès, la créature se débarrasse de l’affliction empoisonnée. Effet secondaire. Vous devez effectuer un test de Force avec 5 désavantages. Sur un succès, vous subissez 5d6 dégâts et vous êtes affaibli pendant 3d6 semaines. Tant que vous êtes ainsi affaibli, vous ne pouvez pas soigner vos dégâts et à chaque fois que vous terminez un repos, vous devez réussir un test de Force avec 2 désavantages ou subir 3d6 dégâts. En cas d’échec, vous subissez des dégâts égaux à votre Santé et votre corps se dissout dans une flaque nauséabonde qui ne séchera jamais.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 109
    }
  },
  {
    "id": "phi-telekinesie-intercepter-les-armes",
    "nom": "Intercepter les armes",
    "tradition": "telekinesie",
    "voie": null,
    "type": "utilitaire",
    "rang": 0,
    "conditions": null,
    "cible": null,
    "zone": null,
    "duree": "1 min",
    "dureeNorm": {
      "type": "minutes",
      "n": 1
    },
    "effet": "Un champ de force invisible vous entoure et vous aide à dévier les attaques. Lancer 1d3. Le nombre obtenu devient votre bonus à la Défense pour la durée du sort. De plus, lorsqu’une créature dans votre champ de vision vous attaque, vous pouvez utiliser une action déclenchée pour mettre fin au sort et imposer 2 désavantages au jet d’attaque déclencheur.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 110
    }
  },
  {
    "id": "phi-telekinesie-trainer",
    "nom": "Traîner",
    "tradition": "telekinesie",
    "voie": null,
    "type": "attaque",
    "rang": 0,
    "conditions": null,
    "cible": "Une créature ou un objet de Gabarit 1 ou inférieur à portée moyenne",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Vous étendez votre esprit en direction de la cible pour l’attraper. Faites un jet d’attaque de Volonté contre sa Force. Sur un succès, vous la déplacez d’au maximum 1d6 + 5 m vers vous.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": "La cible tombe également à terre.",
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 110
    }
  },
  {
    "id": "phi-telekinesie-champ-de-deviation",
    "nom": "Champ de déviation",
    "tradition": "telekinesie",
    "voie": null,
    "type": "utilitaire",
    "rang": 1,
    "conditions": null,
    "cible": null,
    "zone": null,
    "duree": "1 min",
    "dureeNorm": {
      "type": "minutes",
      "n": 1
    },
    "effet": "Un champ flexible de force télékinétique vous entoure pour la durée du sort. Lorsque vous subissez des dégâts vous réduisez le montant des dégâts de 1d6 (jusqu’à un minimum de 0) quelle que soit leur source.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 110
    }
  },
  {
    "id": "phi-telekinesie-saisir",
    "nom": "Saisir",
    "tradition": "telekinesie",
    "voie": null,
    "type": "attaque",
    "rang": 1,
    "conditions": null,
    "cible": "Un objet de Gabarit 1 ou moins, situé dans votre champ de vision à une portée moyenne ; il peut être équipé ou transporté.",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Vous saisissez la cible avec votre esprit et l’arrachez à la créature qui la tient. Si la cible n’est pas équipée ou transportée par une créature, vous rapprochez l’objet d’un maximum de 20 m dans votre direction et, si la cible est quelque chose que vous pourriez tenir dans vos mains et que vous avez les mains suffisamment libres pour la tenir, vous pouvez la prendre. Si la cible est portée ou équipée par une créature, vous devez effectuer un jet d’attaque de Volonté contre la Force de cette créature ; en cas de succès, l’objet se déplace vers vous comme décrit. La force du mouvement est suffisante pour rompre les cordes, les cordages et les fixation similaires.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 110
    }
  },
  {
    "id": "phi-telekinesie-fracasser",
    "nom": "Fracasser",
    "tradition": "telekinesie",
    "voie": null,
    "type": "attaque",
    "rang": 2,
    "conditions": null,
    "cible": "Une créature ou un objet à portée moyenne",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Vous envoyez une impulsion de force télékinétique pour détruire la cible. Si vous visez un objet, il subit 15 dégâts. Si vous visez une créature, faites un jet d’attaque de Volonté contre sa Force. En cas de succès, la cible subit 3d6 dégâts et elle est affaiblie pendant 1 round.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 110
    }
  },
  {
    "id": "phi-telekinesie-saut-telekinetique",
    "nom": "Saut télékinétique",
    "tradition": "telekinesie",
    "voie": null,
    "type": "utilitaire",
    "rang": 2,
    "conditions": null,
    "cible": null,
    "zone": null,
    "duree": "1 round",
    "dureeNorm": {
      "type": "rounds",
      "n": 1
    },
    "effet": "Vous gagnez un bonus de + 3 à la Défense pendant la durée de l’effet. À tout moment avant la fin du sort, vous pouvez utiliser une action déclenchée pour voler sur nombre de mètres au maximum égal au double de votre valeur de Volonté. Vous devez atterrir à la fin de ce mouvement, sinon vous tombez. Ce déplacement ne déclenche pas d’attaques gratuites.",
    "declenche": null,
    "sacrifice": "Vous pouvez utiliser une action et dépenser une utilisation de ce sort pour lancer le sort broyage (Compagnon du Seigneur Démon, p. 44).",
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 110
    }
  },
  {
    "id": "phi-telekinesie-attraper-les-projectiles",
    "nom": "Attraper les projectiles",
    "tradition": "telekinesie",
    "voie": null,
    "type": "attaque",
    "rang": 3,
    "conditions": null,
    "cible": null,
    "zone": null,
    "duree": "Concentration, jusqu’à 1 min",
    "dureeNorm": {
      "type": "concentration",
      "max": "jusqu’à 1 min"
    },
    "effet": "Pour la durée du sort, chaque fois qu’une créature de Gabarit 2 ou moins dans votre champ de vision utilise une arme à distance ou une arme de jet pour vous attaquer, vous interceptez le projectile ou l’arme lancée avec votre esprit, de sorte qu’il ou elle s’arrête et reste suspendu en l’air dans un espace dégagé à 1 m de vous, dans la direction d’où venait l’attaque. Une créature qui peut atteindre le projectile ou l’arme peut s’en saisir. Les projectiles et les armes de jet arrêtés par ce sort tombent au sol à la fin du round. Tant que vous avez au moins un projectile ou une arme de jet tenu en l’air grâce à ce sort, vous pouvez utiliser une action déclenchée à tout moment pour envoyer un ou tous ces projectiles ou armes de jet sur les cibles de votre choix à portée moyenne. Pour chaque projectile ou arme lancé, faites un jet d’attaque de Volonté contre la Défense de la cible. Sur un succès, le projectile ou l’arme touche et inflige 1d6 dégâts.",
    "declenche": "Lorsqu’une créature utilise une arme à distance ou une arme de jet pour vous attaquer, vous pouvez utiliser une action déclenchée pour lancer ce sort. Vous interceptez le projectile ou l’arme avec votre esprit et le renvoyez vers la créature déclencheur. Effectuer un jet d’attaque de Volonté avec 1 avantage contre la Défense de la créature. Sur un succès, le projectile ou l’arme touche et la créature subit 4d6 dégâts au lieu des dégâts normaux infligés par le projectile ou l’arme.",
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 110
    }
  },
  {
    "id": "phi-telekinesie-missile-de-force",
    "nom": "Missile de force",
    "tradition": "telekinesie",
    "voie": null,
    "type": "attaque",
    "rang": 3,
    "conditions": null,
    "cible": "Une créature ou un objet dans votre champ de vision à portée longue",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Vous concentrez votre esprit, rassemblez une boule ondulante de force invisible et l’envoyez vers la cible. Effectuez un jet d’attaque de Volonté avec 1 avantage contre son Agilité. Sur un succès, elle subit 4d6 dégâts, est repoussée à 1d6 m de vous et tombe à terre.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": "La cible subit 2d6 dégâts supplémentaires.",
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 110
    }
  },
  {
    "id": "phi-telekinesie-ecarter",
    "nom": "Écarter",
    "tradition": "telekinesie",
    "voie": null,
    "type": "attaque",
    "rang": 4,
    "conditions": null,
    "cible": null,
    "zone": "Un cube de 5 m d’arête partant d’un point à votre portée",
    "duree": null,
    "dureeNorm": null,
    "effet": "Vous balayez la zone d’un revers de votre esprit, forçant toutes les créatures de votre choix présentes en son sein à faire un test de Force avec 1 désavantage. Sur un échec, une créature subit 5d6 dégâts, est repoussée d’un maximum de 5 m dans la direction de votre choix et tombe à terre. Sur un succès, elle subit seulement la moitié des dégâts.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 110
    }
  },
  {
    "id": "phi-telekinesie-survoler",
    "nom": "Survoler",
    "tradition": "telekinesie",
    "voie": null,
    "type": "utilitaire",
    "rang": 4,
    "conditions": null,
    "cible": null,
    "zone": null,
    "duree": "1 h",
    "dureeNorm": {
      "type": "heures",
      "n": 1
    },
    "effet": "Vous vous enveloppez de bandelettes de force télékinétique et vous élevez dans les airs. Vous pouvez vous déplacer en volant pendant toute la durée du sort. De plus, chaque fois qu’une créature dans votre champ de vision obtient un échec sur un jet d’attaque contre votre Défense ou votre Agilité, vous pouvez utiliser une action déclenchée pour vous déplacer jusqu’à la moitié de votre Vitesse. Ce déplacement ne déclenche pas d’attaques gratuites.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 111
    }
  },
  {
    "id": "phi-telekinesie-d-ennemi-en-arme",
    "nom": "D’ennemi en arme",
    "tradition": "telekinesie",
    "voie": null,
    "type": "attaque",
    "rang": 5,
    "conditions": null,
    "cible": "Une créature de Gabarit 1 ou moins à portée courte",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Vous saisissez la cible grâce à la télékinésie. Effectuez un jet d’attaque de Volonté avec 2 avantages contre la Force de la cible. Sur un succès, elle est saisie aussi longtemps que vous vous concentrez, jusqu’à 1 min. L’affliction saisi persiste quelle que soit la distance qui vous sépare de la cible. Si la cible utilise une action pour échapper à la saisie, elle doit faire un jet d’attaque contre votre Volonté et l’effectue avec 2 désavantages. Lorsque vous saisissez la cible, et à nouveau lorsque vous utilisez une action pour vous concentrer sur le sort, vous pouvez déplacer la cible d’au maximum 10 m et l’utiliser comme une arme contre une créature ou un objet situé à moins de 1 m d’elle. Dans ce cas, effectuez un jet d’attaque de Volonté contre l’Agilité de la créature que vous attaquez. Sur un succès, la cible saisie et la créature attaquée subissent chacune 4d6 + 1 dégâts.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": "Vous effectuez vos jets d’attaque lorsque vous utilisez la cible comme une arme avec 2 avantages.",
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 111
    }
  },
  {
    "id": "phi-telekinesie-poing-spirituel",
    "nom": "Poing spirituel",
    "tradition": "telekinesie",
    "voie": null,
    "type": "attaque",
    "rang": 5,
    "conditions": null,
    "cible": "Une créature dans votre champ de vision à portée longue",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Vous dirigez une rafale de force mentale vers la cible. Faites un jet d’attaque de Volonté contre sa Force. Sur un succès, elle subit 5d6 + 10 dégâts, est repoussée à 1d6 m de vous, tombe à terre et est étourdie pendant 1 round.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": "La cible subit 3d6 dégâts supplémentaires.",
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 111
    }
  },
  {
    "id": "phi-telekinesie-exploser",
    "nom": "Exploser",
    "tradition": "telekinesie",
    "voie": null,
    "type": "attaque",
    "rang": 6,
    "conditions": null,
    "cible": "Jusqu’à trois créatures dotées d’un corps physique à portée moyenne",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Vous utilisez votre esprit pour déchiqueter chaque cible Si une cible a une valeur de Santé de 20 ou moins, elle explose, aspergeant tout ce qui se trouve dans un rayon de 2 m de débris de la matière dont elle est faite. Si une cible a une valeur de Santé supérieure à 20, faites un jet d’attaque de Volonté contre sa Force. En cas de succès, elle subit 6d6 dégâts. Si la cible est blessée à cause de ces dégâts, elle subit 2d6 dégâts supplémentaires. Si elle est neutralisée, elle explose et meurt instantanément.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": "La cible subit 2d6 dégâts supplémentaires.",
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 111
    }
  },
  {
    "id": "phi-telekinesie-puissance-telekinetique",
    "nom": "Puissance télékinétique",
    "tradition": "telekinesie",
    "voie": null,
    "type": "attaque",
    "rang": 6,
    "conditions": null,
    "cible": null,
    "zone": null,
    "duree": "1 h",
    "dureeNorm": {
      "type": "heures",
      "n": 1
    },
    "effet": "Vous puisez dans le pouvoir de votre esprit. Jusqu’à la fin du sort, vous bénéficiez des avantages suivants. Marteau mental. Vous pouvez utiliser une action pour effectuer un jet d’attaque de Volonté contre la Force d’une créature située dans votre champ de vision à portée moyenne. Sur un succès, vous frappez la créature avec une force télékinétique, lui infligeant 5d6 dégâts. Si le total de votre jet d’attaque est égal ou supérieur à 20 et dépasse d’au moins 5 le seuil de difficulté, la créature subit 2d6 dégâts supplémentaires. Dispersion. Vous pouvez utiliser une action pour forcer chaque créature de votre choix se trouvant à portée courte à faire un test de Force avec 1 désavantage. En cas d’échec, la créature est repoussée loin de vous sur un nombre de mètres égal à 1d6 + votre valeur de Puissance. Si elle rate son jet de 5 ou plus, elle tombe également à terre. Déplacer des objets. Vous pouvez utiliser une action, ou une action déclenchée à votre tour, pour déplacer jusqu’à trois objets de Gabarit 1 ou inférieurs situés dans votre champ de vision à portée moyenne sur un maximum de 5 m dans la direction de votre choix. Si vous ne terminez pas le mouvement de l’objet sur une surface solide, il reste suspendu dans les airs jusqu’à ce que vous le déplaciez à nouveau ou que le sort prenne fin. S’élever. Vous pouvez vous déplacer en volant.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 111
    }
  },
  {
    "id": "phi-telekinesie-armure-mentale",
    "nom": "Armure mentale",
    "tradition": "telekinesie",
    "voie": null,
    "type": "utilitaire",
    "rang": 7,
    "conditions": null,
    "cible": null,
    "zone": null,
    "duree": "Jusqu’à ce que vous terminiez un repos ; voir l’effet",
    "dureeNorm": {
      "type": "autre",
      "texte": "Jusqu’à ce que vous terminiez un repos ; voir l’effet"
    },
    "effet": "Vous vous entourez d’un champ de force invisible pour toute la durée du sort. Ce champ utilise votre Défense et a une valeur de Santé égale à la vôtre. Lorsque vous subissez des dégâts, ceux-ci s’appliquent au champ. Si le total des dégâts du champ est égal ou supérieur à sa Santé, le sort prend fin. Tous les dégâts que le champ devrait subir au-delà de sa Santé s’appliquent à vous. Vous pouvez utiliser une action, ou une action déclenchée à votre tour, et dépenser une utilisation d’un sort de Télékinésie pour éviter que le champ ne subisse un certain montant de dégâts. Vous retirez 1d6 dégâts pour chaque rang du sort dépensé (les sorts de rang 0 comptent comme des sorts de rang 1).",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 111
    }
  },
  {
    "id": "phi-telekinesie-arreter",
    "nom": "Arrêter",
    "tradition": "telekinesie",
    "voie": null,
    "type": "attaque",
    "rang": 8,
    "conditions": null,
    "cible": "Un nombre de créatures de votre choix à portée moyenne",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Des bandes de force invisible enserrent les cibles. Chacune doit réussir un test de Force avec 1 désavantage ou être vulnérable aussi longtemps que vous vous concentrez, jusqu’à 1 h. Tant qu’une cible est ainsi vulnérable, elle est également immobilisée. Une créature dont la valeur de Santé est inférieure ou égal à 30 obtient automatiquement un échec à son jet. Lorsqu’une créature vulnérable à cause de ce sort subit des dégâts, elle peut effectuer un test de Force avec 1 désavantage. Sur un succès, elle se débarrasse de l’affliction.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 111
    }
  },
  {
    "id": "phi-telekinesie-implosion",
    "nom": "Implosion",
    "tradition": "telekinesie",
    "voie": null,
    "type": "attaque",
    "rang": 9,
    "conditions": null,
    "cible": "Une créature dans votre champ de vision à portée longue",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Vous enveloppez la cible d’une force invisible qui la fait s’effondrer sur elle-même. Faites un jet d’attaque de Volonté contre sa Force. Si elle a une valeur de Santé de 50 ou moins, vous obtenez un succès automatique. Sur un succès, la cible subit 50 dégâts. Si les dégâts la neutralisent, elle meurt, s’effondrant sur elle-même au point d’être méconnaissable.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": "La cible subit 20 dégâts supplémentaires.",
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 111
    }
  },
  {
    "id": "phi-telekinesie-explosion-catastrophique",
    "nom": "Explosion catastrophique",
    "tradition": "telekinesie",
    "voie": null,
    "type": "attaque",
    "rang": 10,
    "conditions": null,
    "cible": null,
    "zone": "Un cône de 1,5 km de long partant d’un point de votre espace",
    "duree": null,
    "dureeNorm": null,
    "effet": "Une vague de force déferle sur la zone, infligeant 20d6 dégâts à toutes les créatures qui s’y trouvent. Les objets de la zone subissent 120 dégâts à la place. Les créatures de la zone effectuent un test de Force. Sur un échec, une créature est en plus repoussée à 5d20 m de vous en ligne droite, tombe à terre et est stupéfaite pendant 1 min. Sur un succès, elle subit simplement la moitié des dégâts. Effet secondaire. Vous devez faire un test d’Intellect avec 5 désavantages. Vous êtes stupéfait pendant 1d6 rounds sur un succès. Sur un échec, vous gagnez 3d6 Folie. Si vous devenez dément à cause de ce gain de Folie, votre tête explose et vous mourez instantanément.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 111
    }
  },
  {
    "id": "phi-telepathie-a-travers-les-yeux-de-l-ennemi",
    "nom": "À travers les yeux de l’ennemi",
    "tradition": "telepathie",
    "voie": null,
    "type": "attaque",
    "rang": 0,
    "conditions": null,
    "cible": "Une créature à portée moyenne",
    "zone": null,
    "duree": "Concentration, jusqu’à 1 min",
    "dureeNorm": {
      "type": "concentration",
      "max": "jusqu’à 1 min"
    },
    "effet": "Vous projetez votre esprit dans le corps de la cible, ce qui vous permet de voir et d’entendre depuis son espace pendant la durée du sort. Vous êtes aveuglé et asssourdi au niveau de votre propre corps. Vous pouvez mettre fin au sort à tout moment, sans utiliser d’action pour le faire.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 112
    }
  },
  {
    "id": "phi-telepathie-vide-mental",
    "nom": "Vide mental",
    "tradition": "telepathie",
    "voie": null,
    "type": "utilitaire",
    "rang": 0,
    "conditions": null,
    "cible": null,
    "zone": null,
    "duree": "1 min",
    "dureeNorm": {
      "type": "minutes",
      "n": 1
    },
    "effet": "Vous faites le vide dans votre esprit pour vous prémunir contre les influences mentales. Pendant toute sa durée, ce sort vous accorde 2 avantages sur les test d’Intellect et de Volonté pour résister aux attaques et impose 2 désavantages sur les jets d’attaque effectués contre votre Intellect ou votre Volonté.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 112
    }
  },
  {
    "id": "phi-telepathie-anticipation",
    "nom": "Anticipation",
    "tradition": "telepathie",
    "voie": null,
    "type": "utilitaire",
    "rang": 1,
    "conditions": null,
    "cible": null,
    "zone": null,
    "duree": "1 min",
    "dureeNorm": {
      "type": "minutes",
      "n": 1
    },
    "effet": "Vous entendez mentalement les pensées et les émotions des personnes qui vous entourent. Pour la durée du sort, vous imposez 1 désavantage aux jets d’attaque effectués contre vous par des créatures à portée courte et vous effectuez vos tests pour résister aux attaques de ces créatures avec 1 avantage. De plus, chaque fois qu’une créature à portée courte obtient un échec sur un jet d’attaque contre vous ou que vous réussissez un test pour résister à l’attaque d’une telle créature, vous pouvez vous déplacer d’un nombre de mètres égal à votre modificateur d’Intellect (minimum 1 m) sans déclencher d’attaque gratuite. Ce sort prend fin immédiatement si vous êtes vulnérable, immobilisé ou ralenti.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 112
    }
  },
  {
    "id": "phi-telepathie-protection-mentale",
    "nom": "Protection mentale",
    "tradition": "telepathie",
    "voie": null,
    "type": "utilitaire",
    "rang": 1,
    "conditions": null,
    "cible": null,
    "zone": null,
    "duree": "10 min",
    "dureeNorm": {
      "type": "minutes",
      "n": 10
    },
    "effet": "Vous concentrez vos pensées pour protéger votre esprit. Pendant la durée du sort, vous ne pouvez pas être charmé, étourdi, effrayé ou stupéfait.",
    "declenche": null,
    "sacrifice": "Vous pouvez utiliser une action et dépenser une utilisation de ce sort pour lancer le sort poignard mental (L’Ombre, p. 142).",
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 112
    }
  },
  {
    "id": "phi-telepathie-defense-intellectuelle",
    "nom": "Défense intellectuelle",
    "tradition": "telepathie",
    "voie": null,
    "type": "utilitaire",
    "rang": 2,
    "conditions": null,
    "cible": null,
    "zone": null,
    "duree": "1 h",
    "dureeNorm": {
      "type": "heures",
      "n": 1
    },
    "effet": "Vos processus mentaux s’accélèrent pour vous aider à éviter le danger. Pour la durée du sort, chaque fois qu’une créature qui n’est pas cachée à vos yeux devrait faire un jet d’attaque contre votre Défense ou l’un de vos attributs, vous pouvez l’obliger à faire ce jet d’attaque contre votre Intellect. De plus, lorsque vous faites un test pour résister à une attaque ou à un effet néfaste, vous pouvez remplacer l’attribut que vous utiliseriez normalement par l’Intellect. Enfin, vous imposez 1 désavantage aux jets d’attaque effectués contre votre Intellect et vous effectuez vos tests d’Intellect pour résister aux attaques avec 1 avantage.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 112
    }
  },
  {
    "id": "phi-telepathie-laceration-mentale",
    "nom": "Lacération mentale",
    "tradition": "telepathie",
    "voie": null,
    "type": "attaque",
    "rang": 2,
    "conditions": null,
    "cible": "Une créature à portée moyenne",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Vos pensées deviennent des couteaux que vous utilisez pour déchirer l’esprit de la cible. Effectuez un jet d’attaque d’Intellect contre la Volonté de la cible. En cas de succès, la cible cumule 1d6 Folie. Tant que la cible est effrayée par ce gain de Folie, elle effectue ses tests et jets d’attaque d’Intellect et de Volonté avec 3 désavantages et elle ne peut pas lancer de sorts.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": "La cible est également étourdie pendant 1 round.",
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 112
    }
  },
  {
    "id": "phi-telepathie-esprits-proteges",
    "nom": "Esprits protégés",
    "tradition": "telepathie",
    "voie": null,
    "type": "utilitaire",
    "rang": 3,
    "conditions": null,
    "cible": null,
    "zone": "Une sphère de 5 m de rayon centrée sur un point de votre espace",
    "duree": "10 min",
    "dureeNorm": {
      "type": "minutes",
      "n": 10
    },
    "effet": "Vous diffusez votre force mentale dans toute la zone, créant une barrière contre les attaques qui persiste toute la durée du sort. La zone se déplace avec vous, en restant centrée sur un point de votre espace. La barrière impose 3 désavantages aux jets d’attaque effectués par des créatures extérieures à la zone contre l’Intellect ou la Volonté des créatures présentes à l’intérieur. De plus, les créatures de la zone font leurs jets d’Intellect et de Volonté pour résister aux attaques avec 3 avantages et elles ne peuvent pas cumuler de Folie.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": {
      "rayonM": 5,
      "familles": [
        "zone"
      ],
      "suit": true
    },
    "source": {
      "livre": "PHI",
      "page": 112
    }
  },
  {
    "id": "phi-telepathie-fugue",
    "nom": "Fugue",
    "tradition": "telepathie",
    "voie": null,
    "type": "attaque",
    "rang": 3,
    "conditions": null,
    "cible": "Une créature à portée moyenne",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Vous assaillez l’esprit de la cible avec des sentiments d’insignifiance et d’échec. Effectuez un jet d’attaque d’Intellect contre sa Volonté. Sur un succès, elle est affaiblie pendant 1 h. Tant qu’elle est ainsi affectée, elle est également ralentie et accorde un avantage aux jets d’attaque effectués contre elle. De plus, chaque fois qu’elle obtient un échec sur un jet d’attaque ou un test, elle tombe à terre. Chaque fois que la cible obtient un succès sur un jet d’attaque ou un test, elle peut faire un test de Volonté. Qu’elle obtienne un succès ou un échec, il ne se passe rien, mais après elle se débarrasse de l’affliction au bout de trois succès.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": "Vous récupérez une utilisation de ce sort.",
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 112
    }
  },
  {
    "id": "phi-telepathie-briser-l-esprit",
    "nom": "Briser l’esprit",
    "tradition": "telepathie",
    "voie": null,
    "type": "attaque",
    "rang": 4,
    "conditions": null,
    "cible": "Une créature à portée moyenne",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Vous inondez l’esprit de votre cible de pensées négatives. Effectuez un jet d’attaque d’Intellect contre le sien. Sur un succès, elle cumule un montant de Folie égal à sa valeur de Volonté.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": "La cible est également stupéfaite pendant 1 round.",
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 112
    }
  },
  {
    "id": "phi-telepathie-rupture-sensorielle",
    "nom": "Rupture sensorielle",
    "tradition": "telepathie",
    "voie": null,
    "type": "attaque",
    "rang": 4,
    "conditions": null,
    "cible": "Une créature à portée moyenne",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Vous pénétrez dans l’esprit de la cible pour la couper de ses sens. Effectuez un jet d’attaque d’Intellect contre le sien. Sur un succès, la valeur de Perception de la cible devient 0 pendant 1 min. Tant qu’elle est à 0, la cible est aveuglée et assourdie.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": "L’effet dure 1 h.",
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 112
    }
  },
  {
    "id": "phi-telepathie-esprit-inattaquable",
    "nom": "Esprit inattaquable",
    "tradition": "telepathie",
    "voie": null,
    "type": "utilitaire",
    "rang": 5,
    "conditions": null,
    "cible": null,
    "zone": null,
    "duree": "1 min",
    "dureeNorm": {
      "type": "minutes",
      "n": 1
    },
    "effet": "Vous construisez un rempart autour de votre esprit pour en faire une forteresse imprenable. Pendant la durée du sort, chaque fois qu’une créature fait un jet d’attaque contre votre Intellect ou votre Volonté, elle doit faire deux fois le jet et utiliser le résultat le plus bas. De plus, vous ne pouvez pas cumuler de Folie et vous êtes immunisé contre les afflictions charmé, contraint, étourdi, effrayé et stupéfait.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 113
    }
  },
  {
    "id": "phi-telepathie-explosion-cranienne",
    "nom": "Explosion crânienne",
    "tradition": "telepathie",
    "voie": null,
    "type": "attaque",
    "rang": 5,
    "conditions": null,
    "cible": "Jusqu’à trois créatures à portée moyenne.",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Des pensées hostiles envahissent l’esprit de chaque cible, provoquant une surchauffe de leur cerveau. Chaque cible doit effectuer un test de Volonté. Une cible dont la valeur de Santé est inférieure ou égale à 20 subit un échec automatique. Une cible ayant une valeur de Santé de 40 ou plus effectue le test avec 1 avantage. En cas d’échec, la cible gagne 1d6 Folie et devient affaiblie pendant 1 min. A la fin de chaque round où la cible est affaiblie, elle doit réussir un jet de Volonté avec 1 désavantage ou gagner 1d6 Folie. Si une cible devient démente à force de gagner de la Folie de cette manière, sa tête (ou un organe similaire) explose, ce qui la tue instantanément.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 113
    }
  },
  {
    "id": "phi-telepathie-effacer-l-esprit",
    "nom": "Effacer l’esprit",
    "tradition": "telepathie",
    "voie": null,
    "type": "attaque",
    "rang": 6,
    "conditions": null,
    "cible": "Une créature à portée moyenne",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Vous tendez la main pour vider l’esprit de la cible. Effectuez un jet d’attaque d’Intellect contre la Volonté de la cible. Si elle a une valeur de Santé de 40 ou plus, vous effectuez le jet d’attaque avec 3 désavantages. Sur un succès, les valeurs d’Intellect et de Volonté de la cible passent à 1 pendant 1 h. Une cible ainsi affectée est incapable de parler, perd toutes ses professions, n’utilise des actions ou des mouvements que lorsqu’on lui en donne l’ordre et ne conserve aucun souvenir des événements qui l’ont impliquée pendant qu’elle était sous l’effet du sort. La valeur de Perception de la cible reste cependant inchangée.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": "L’effet dure 24 h.",
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 113
    }
  },
  {
    "id": "phi-telepathie-restaurer-l-esprit",
    "nom": "Restaurer l’esprit",
    "tradition": "telepathie",
    "voie": null,
    "type": "utilitaire",
    "rang": 6,
    "conditions": null,
    "cible": "Une créature autre que vous dans votre champ de vision à portée courte",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Lorsque vous lancez ce sort, vous devez vous concentrer pendant 1 h, durant laquelle votre esprit entre dans celui de la cible. Si la cible se déplace hors de portée avant que vous n’ayez terminé, cette utilisation du sort est gâchée. Si vous terminez le lancement du sort, vous réduisez le total de Folie de la cible de 1d6 ou la débarrassez d’une manie .",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 113
    }
  },
  {
    "id": "phi-telepathie-lesions-cerebrales",
    "nom": "Lésions cérébrales",
    "tradition": "telepathie",
    "voie": null,
    "type": "attaque",
    "rang": 7,
    "conditions": null,
    "cible": "Une créature à portée longue",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Vous pénétrez dans l’esprit de la cible pour le détruire. Effectuez un jet d’attaque d’Intellect contre la Volonté de la cible. Pour chaque tranche de 60 points de Santé de la cible, vous subissez 2 désavantages au jet d’attaque. Sur un succès, la cible gagne 2d6 Folie. Si ce gain devrait la rendre démente, ne faites pas de jet dans le tableau de la démence. Au lieu de cela, la cible devient vulnérable jusqu’à ce qu’elle n’ait absolument plus de Folie. Effet secondaire. Vous devez réussir un jet de Volonté avec 3 désavantages ou gagner 1d6 Folie.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": "La cible gagne 1d6 Folie de plus.",
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 113
    }
  },
  {
    "id": "phi-telepathie-controle-de-l-esprit",
    "nom": "Contrôle de l’esprit",
    "tradition": "telepathie",
    "voie": null,
    "type": "attaque",
    "rang": 8,
    "conditions": null,
    "cible": "Jusqu’à cinq créatures à portée moyenne",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Vous prenez le contrôle temporaire des cibles. Chaque cible doit effectuer un test de Volonté. Une cible dont la valeur de Santé est inférieure ou égale à 30 subit un échec automatique. En cas d’échec, la cible est contrainte pendant 1 h.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 113
    }
  },
  {
    "id": "phi-telepathie-domination",
    "nom": "Domination",
    "tradition": "telepathie",
    "voie": null,
    "type": "attaque",
    "rang": 9,
    "conditions": null,
    "cible": "Une créature à portée longue ayant une valeur de Santé inférieure ou égale à 50",
    "zone": null,
    "duree": "Permanente",
    "dureeNorm": {
      "type": "autre",
      "texte": "Permanente"
    },
    "effet": "La cible est contrainte pour la durée du sort ou jusqu’à ce que vous le lanciez à nouveau. Lorsque la cible est contrainte de cette façon, vous la contrôlez complètement, comme si vous étiez elle. Vous remplacez l’Intellect et la Volonté de la cible par les vôtres, ce qui modifie sa Perception. Vous savez tout ce que la cible sait, y compris les sorts qu’elle a appris. Jusqu’à ce que le sort prenne fin, vous effectuez un tour supplémentaire à chaque round. Vous effectuez votre tour normal et un autre tour en utilisant le corps de la cible. Si elle est en capacité de lancer des sorts (c’est-à-dire qu’elle peut parler et qu’elle dispose d’une focale) et qu’elle a appris un ou plusieurs sorts, vous pouvez lancer un sort que la cible a appris ou que vous avez appris de façon à ce qu’il provienne de votre corps ou de celui de la cible. Si la cible est neutralisée, le sort prend fin et vous devez effectuer un test de Volonté. Sur un échec, vous recevez un montant de Folie égal à votre valeur de Volonté.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 113
    }
  },
  {
    "id": "phi-telepathie-cerveau-en-feu",
    "nom": "Cerveau en feu",
    "tradition": "telepathie",
    "voie": null,
    "type": "attaque",
    "rang": 10,
    "conditions": null,
    "cible": "Chaque créature dans un rayon de 1,5 km autour de vous",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Une cible dont la valeur de Santé est inférieure ou égale à 80 gagne un montant de Folie égal à sa valeur de Volonté. Les autres cibles doivent réussir un test de Volonté ou gagner un montant de Folie égal à leur valeur de Volonté. Toute créature qui devient démente après avoir gagné de la Folie ainsi s’enflamme et subit 2d6 dégâts supplémentaires à chaque round jusqu’à ce que les flammes s’éteignent. Effet secondaire. Vous devez réussir un test de Volonté avec 5 désavantages ou gagner un montant de Folie égal à votre valeur de Volonté.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 113
    }
  },
  {
    "id": "phi-teleportation-clignotement",
    "nom": "Clignotement",
    "tradition": "teleportation",
    "voie": null,
    "type": "utilitaire",
    "rang": 0,
    "conditions": null,
    "cible": null,
    "zone": null,
    "duree": "1 round",
    "dureeNorm": {
      "type": "rounds",
      "n": 1
    },
    "effet": "Vous vous téléportez rapidement sur place à maintes reprises pendant la durée du sort, imposant 3 désavantages aux jets d’attaque effectués contre vous.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 114
    }
  },
  {
    "id": "phi-teleportation-saut-de-puce",
    "nom": "Saut de puce",
    "tradition": "teleportation",
    "voie": null,
    "type": "utilitaire",
    "rang": 0,
    "conditions": null,
    "cible": null,
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Vous vous téléportez dans un espace dégagé dans un rayon de 5 m.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 114
    }
  },
  {
    "id": "phi-teleportation-enterrer-la-hache-de-guerre",
    "nom": "Enterrer la hache de guerre",
    "tradition": "teleportation",
    "voie": null,
    "type": "attaque",
    "rang": 1,
    "conditions": "Vous devez tenir un objet de Gabarit 1/4 ou inférieur",
    "cible": "Une créature vivante à portée courte",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Vous tentez de téléporter l’objet que vous tenez dans le corps de la cible. Effectuez un jet d’attaque d’Intellect contre l’Agilité de la cible. Sur un succès, l’objet se téléporte à l’intérieur du corps de la cible. Elle subit 2d6 dégâts et devient affaiblie jusqu’à ce que l’objet soit retiré. En cas d’échec, l’objet se téléporte dans un espace dégagé à 1 m de la cible. Une créature qui peut atteindre la cible peut retirer l’objet incrusté en utilisant une action pour faire un test d’Intellect avec 3 désavantages. Sur un succès, elle retire l’objet. Succès ou échec, la cible subit 1d6 dégâts dus aux efforts pour retirer le corps étranger. Alternativement, une créature peut passer 1 h à travailler sur la cible à l’aide d’une trousse de soins pour enlever l’objet. Une fois l’heure écoulée, elle retire l’objet et supprime l’affliction affaibli de la cible.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": "La cible subit 2d6 dégâts supplémentaires.",
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 114
    }
  },
  {
    "id": "phi-teleportation-plier-l-espace",
    "nom": "Plier l’espace",
    "tradition": "teleportation",
    "voie": null,
    "type": "utilitaire",
    "rang": 1,
    "conditions": null,
    "cible": null,
    "zone": "Une sphère de 10 m de rayon centrée sur un point de votre espace",
    "duree": "1 min",
    "dureeNorm": {
      "type": "minutes",
      "n": 1
    },
    "effet": "Vous pouvez vous téléporter de n’importe quel endroit de la zone à n’importe quel autre espace dégagé de la zone d’effet lorsque vous lancez le sort et chaque fois que vous utilisez une action déclenchée à votre tour pour le faire jusqu’à la fin du sort. La zone se déplace avec vous, tout en restant centrée sur un point de votre espace.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": {
      "rayonM": 10,
      "familles": [
        "zone"
      ],
      "suit": true
    },
    "source": {
      "livre": "PHI",
      "page": 114
    }
  },
  {
    "id": "phi-teleportation-deplacer-un-objet",
    "nom": "Déplacer un objet",
    "tradition": "teleportation",
    "voie": null,
    "type": "utilitaire",
    "rang": 2,
    "conditions": null,
    "cible": "Un objet de Gabarit 2 ou moins dans votre champ de vision à portée courte",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Choisissez un espace dégagé dans votre champ de vision à moins de 10 m. La cible se téléporte dedans. Si vous téléportez la cible de façon à ce qu’elle tombe, toute créature se trouvant directement sous elle peut effectuer un test d’Agilité. Sur un succès, la créature s’éloigne de 1 m de l’endroit où l’objet atterrit. Sur un échec, la créature est touchée par l’objet lorsqu’il tombe. L’objet inflige 1d6 dégâts à tout ce qu’il touche pour chaque tranche de 2 m de chute.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 114
    }
  },
  {
    "id": "phi-teleportation-franchir-la-distance",
    "nom": "Franchir la distance",
    "tradition": "teleportation",
    "voie": null,
    "type": "utilitaire",
    "rang": 2,
    "conditions": null,
    "cible": "Jusqu’à cinq créatures consentantes à portée courte",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Pour chaque cible, choisissez un espace dégagé dans un rayon de 20 m autour d’elle. Elle se téléporte dedans.",
    "declenche": "À votre tour, vous pouvez utiliser une action déclenchée pour lancer ce sort. Résolvez le sort normalement, mais chaque espace dégagé que vous choisissez doit se trouver à moins de 5 m de la cible.",
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 114
    }
  },
  {
    "id": "phi-teleportation-dephasage",
    "nom": "Déphasage",
    "tradition": "teleportation",
    "voie": null,
    "type": "attaque",
    "rang": 3,
    "conditions": null,
    "cible": "Une créature dotée d’un corps physique dans votre champ de vision à portée moyenne",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Vous tentez de déloger la cible de cette dimension. Effectuez un jet d’attaque d’Intellect contre la Volonté de la cible. En cas de succès, elle est déphasée pendant 1 min. Lorsqu’elle est déphasée, elle est ralentie, inflige des dégâts réduits de moitié, soigne moitié moins de dégâts et subit des dégâts réduits de moitié quelle que soit leur source. Elle peut se déplacer à travers des objets solides et d’autres créatures et elle ignore les effets du déplacement en terrain difficile. À la fin de chaque round et jusqu’à ce que le sort prenne fin, elle doit effectuer un test de Volonté. En cas d’échec, elle disparaît dans une autre dimension jusqu’à la fin du round suivant, où elle réapparaît dans l’espace qu’elle a quitté et gagne 1d3 Folie. Tant qu’elle est ainsi disparue, elle ne peut pas utiliser d’actions ou d’actions déclenchées, se déplacer, effectuer des activités mineures ou être la cible d’un quelconque effet.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": "La cible gagne également 1d3 Folie.",
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 114
    }
  },
  {
    "id": "phi-teleportation-sequestrer",
    "nom": "Séquestrer",
    "tradition": "teleportation",
    "voie": null,
    "type": "utilitaire",
    "rang": 3,
    "conditions": null,
    "cible": null,
    "zone": null,
    "duree": "8 h",
    "dureeNorm": {
      "type": "heures",
      "n": 8
    },
    "effet": "Vous disparaissez et entrez dans une poche dimensionnelle, où vous pouvez rester pour la durée du sort. Dans cette poche, vous ne percevez rien du monde que vous avez quitté, mais vous êtes toujours conscient du temps qui passe. Lorsque le sort prend fin ou lorsque vous utilisez une action déclenchée pour mettre prématurément fin au sort, vous retournez dans l’espace que vous avez quitté ou dans l’espace dégagé le plus proche.",
    "declenche": "À votre tour, vous pouvez utiliser une action déclenchée pour lancer ce sort. La durée devient alors de 1 min.",
    "sacrifice": "Vous pouvez utiliser une action et dépenser une utilisation de ce sort pour lancer le sort raccourci ou utiliser une action déclenchée et dépenser une utilisation de ce sort pour lancer l’effet déclenché du sort raccourci (L’Ombre, p. 143).",
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 114
    }
  },
  {
    "id": "phi-teleportation-demembrer",
    "nom": "Démembrer",
    "tradition": "teleportation",
    "voie": null,
    "type": "attaque",
    "rang": 4,
    "conditions": null,
    "cible": "Une créature dans votre champ de vision à portée moyenne",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Vous tentez de téléporter des parties du corps de la cible loin d’elle-même. Effectuez un jet d’attaque d’Intellect contre la Force de la cible. Sur un succès, la cible subit 6d6 dégâts et devient affaiblie jusqu’à ce qu’elle guérisse des dégâts. Si elle est neutralisée à la suite des dégâts du sort, elle meurt, son corps entier étant dispersé dans un large périmètre.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": "La cible subit 3d6 dégâts supplémentaires.",
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 114
    }
  },
  {
    "id": "phi-teleportation-portail-portatif",
    "nom": "Portail portatif",
    "tradition": "teleportation",
    "voie": null,
    "type": "utilitaire",
    "rang": 4,
    "conditions": null,
    "cible": null,
    "zone": null,
    "duree": "1 h",
    "dureeNorm": {
      "type": "heures",
      "n": 1
    },
    "effet": "Vous formez dans vos mains un anneau brillant d’environ 15 cm de diamètre qui reste en place pendant toute la durée du sort. Vous pouvez utiliser une action pour le fixer sur une surface plane situé à votre portée et l’étirer de manière à ce qu’il atteigne un diamètre d’un mètre. Vous pouvez également réduire l’anneau lorsqu’il est fixé à une surface afin qu’il reprenne sa taille normale, puis le retirer de la surface sur laquelle il était fixé. Lorsque l’anneau repose sur une surface solide, il crée un portail de la même taille en un point de l’espace que vous occupiez lorsque vous avez lancé ce sort. Vous, les autres créatures et les objets pouvez franchir librement l’anneau et sortir par le portail et vice versa.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 114
    }
  },
  {
    "id": "phi-teleportation-stabilite-dimensionnelle",
    "nom": "Stabilité dimensionnelle",
    "tradition": "teleportation",
    "voie": null,
    "type": "utilitaire",
    "rang": 5,
    "conditions": null,
    "cible": null,
    "zone": "Une sphère de 20 m de rayon centrée sur un point à votre portée",
    "duree": "7 jours",
    "dureeNorm": {
      "type": "autre",
      "texte": "7 jours"
    },
    "effet": "Vous stabilisez la réalité dans toute la zone pour empêcher les créatures de se téléporter à l’intérieur, à l’extérieur ou au sein de la zone pendant la durée du sort.",
    "declenche": null,
    "sacrifice": "Vous pouvez utiliser une action et dépenser une utilisation de ce sort pour vous téléporter dans un espace dégagé à portée extrême.",
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 115
    }
  },
  {
    "id": "phi-teleportation-exil",
    "nom": "Exil",
    "tradition": "teleportation",
    "voie": null,
    "type": "attaque",
    "rang": 5,
    "conditions": null,
    "cible": "Jusqu’à cinq créatures dans votre champ de vision à portée moyenne",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Vous tentez de chasser les cibles de la réalité. Pour chaque cible, faites un jet d’attaque d’Intellect contre sa Volonté. En cas de succès, la cible disparaît de la réalité pendant 1 min. Lorsqu’elle est ainsi retirée de la réalité, elle ne peut pas utiliser d’actions, utiliser des actions déclenchées, se déplacer, effectuer des activités mineures ou être la cible d’un effet. Lorsque l’effet prend fin, la cible retourne dans l’espace d’où elle a disparu ou dans l’espace le plus proche. Elle doit réussir un jet de Volonté avec 1 désavantage ou gagner 1d3 Folie.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": "La cible disparaît pendant 1 h au lieu de 1 min et gagne 1d6 Folie au lieu de 1d3 Folie si elle rate son test de Volonté.",
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 115
    }
  },
  {
    "id": "phi-teleportation-anneau-des-symboles",
    "nom": "Anneau des symboles",
    "tradition": "teleportation",
    "voie": null,
    "type": "utilitaire",
    "rang": 6,
    "conditions": "Vous devez disposer d’un kit d’écriture",
    "cible": null,
    "zone": "Un cercle de 5 m de rayon centré sur un point à votre portée sur une surface plane",
    "duree": "Jusqu’à ce que vous terminiez un repos",
    "dureeNorm": {
      "type": "autre",
      "texte": "Jusqu’à ce que vous terminiez un repos"
    },
    "effet": "Lorsque vous lancez ce sort, vous devez vous concentrer pendant 1 min, durant laquelle vous gravez une série de symboles autour du périmètre de la zone qui décrit un endroit que vous avez visité au moins une fois. Lorsque vous terminez, vous pouvez utiliser une action déclenchée à tout moment pour vous téléporter, ainsi que toutes les autres créatures de la zone, dans des espaces dégagés à l’endroit décrit par les symboles.",
    "declenche": null,
    "sacrifice": "Vous pouvez utiliser une action et dépenser une utilisation de ce sort pour lancer le sort voyage (L’Ombre, p. 144).",
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 115
    }
  },
  {
    "id": "phi-teleportation-supprimer-l-obstacle",
    "nom": "Supprimer l’obstacle",
    "tradition": "teleportation",
    "voie": null,
    "type": "utilitaire",
    "rang": 6,
    "conditions": null,
    "cible": "Un objet de Gabarit 10 ou inférieur",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Vous téléportez l’objet dans un espace dégagé de son Gabarit situé dans votre champ de vision à portée extrême. Si vous téléportez l’objet en l’air, il tombe. Lorsqu’il atterrit, il inflige 1d6 dégâts à tout ce qu’il touche pour chaque tranche de 2 m de chute (maximum 20d6). Une créature située directement sous l’objet peut effectuer un test d’Agilité. Sur un succès, elle subit seulement la moitié des dégâts de la chute de l’objet et tombe à terre. Si le total du test de la créature est supérieur ou égal à 20, elle ne tombe pas à terre. Effet secondaire. Effectuez un test de Force avec 3 désavantages. En cas d’échec, vous êtes affaibli jusqu’à ce que vous terminiez un repos.",
    "declenche": null,
    "sacrifice": "Vous pouvez utiliser une action et dépenser une utilisation de ce sort pour lancer le sort exil.",
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 115
    }
  },
  {
    "id": "phi-teleportation-demanteler",
    "nom": "Démanteler",
    "tradition": "teleportation",
    "voie": null,
    "type": "attaque",
    "rang": 7,
    "conditions": null,
    "cible": "Chaque créature et objet que vous choisissez à l’intérieur d’une sphère de 10 m de rayon centrée sur un point dans votre champ de vision à portée longue",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Vous libérez la magie pour démanteler les cibles. Chaque objet ciblé subit 20 dégâts. Si ces dommages le détruisent, il s’effondre en une pile de blocs de 2,5 cm. Chaque créature ciblée dont la valeur de Santé est inférieure ou égale à 20 s’effondre de la même manière en un tas de blocs de 2,5 cm. Enfin, chaque créature ciblée dont la valeur de Santé est supérieure à 20 doit effectuer un test de Force avec 1 désavantage. Une créature subit 8d6 dégâts en cas d’échec, la moitié sur un succès. Une créature neutralisée à cause de ces dégâts s’effondre en un tas de blocs de 2,5 cm et meurt.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 115
    }
  },
  {
    "id": "phi-teleportation-appel",
    "nom": "Appel",
    "tradition": "teleportation",
    "voie": null,
    "type": "attaque",
    "rang": 8,
    "conditions": null,
    "cible": "Une créature que vous avez déjà vue ou dont vous avez appris le véritable nom",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Vous essayez d’appeler la cible pour qu’elle apparaisse à l’intérieur d’un espace dégagé reposant sur une surface solide à portée courte. Effectuez un jet d’attaque d’Intellect contre la Volonté de la cible. En cas de succès, la cible apparaît à l’intérieur de l’espace. Si vous avez appris le vrai nom de la cible et que sa Difficulté est inférieure ou égale à 500, vous obtenez un succès automatique.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": "La cible est également charmée jusqu’à ce qu’elle termine un repos.",
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 115
    }
  },
  {
    "id": "phi-teleportation-passage",
    "nom": "Passage",
    "tradition": "teleportation",
    "voie": null,
    "type": "utilitaire",
    "rang": 9,
    "conditions": "Vous devez avoir des matériaux de construction et des encres spéciales d’une valeur de 1 000 co",
    "cible": null,
    "zone": null,
    "duree": "Permanente",
    "dureeNorm": {
      "type": "autre",
      "texte": "Permanente"
    },
    "effet": "Surface Cube de 3 m d’arête reposant sur le sol et partant d’un point à votre portée Lorsque vous lancez ce sort, vous devez vous concentrer pendant 24 h, au cours desquelles vous utilisez les matériaux nécessaires pour construire une arche. Lorsque vous avez terminé, elle s’imprègne de magie, devenant un portail vers une destination que vous avez déjà visitée ou vue sur une carte. Elle est visible depuis la destination. Les créatures, objets et effets peuvent passer librement d’un côté à l’autre de l’arche. Effet secondaire. Vous devez effectuer un test de Force avec 4 désavantages. Vous êtes affaibli pendant 1 mois et 1 jour sur un succès, ou vous devenez inconscient pendant 1d6 mois en cas d’échec.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 115
    }
  },
  {
    "id": "phi-teleportation-changement-de-realite",
    "nom": "Changement de réalité",
    "tradition": "teleportation",
    "voie": null,
    "type": "utilitaire",
    "rang": 10,
    "conditions": null,
    "cible": "Jusqu’à dix créatures consentantes situées à votre portée",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Vous et chaque cible devez vous tenir la main tandis que vous vous concentrez pendant 1 min, durant laquelle vous visualisez une autre réalité. Si vous avez déjà été dans cette réalité, vous pouvez la visualiser dans votre esprit. Sinon, vous envisagez une nouvelle réalité dans laquelle vous voudriez vous rendre. Lorsque vous avez terminé, vous devez faire un test d’Intellect avec 5 désavantages. Sur un succès, vous et chaque cible disparaissez de la réalité actuelle, instantanément transportés dans la réalité que vous avez imaginée ou dans une autre si elle n’existe pas, au bon vouloir du MJ. En cas d’échec, vous et chaque cible disparaissez dans le Vide et personnne ne vous reverra jamais.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 115
    }
  },
  {
    "id": "phi-tempete-peau-d-anguille-electrique",
    "nom": "Peau d’anguille électrique",
    "tradition": "tempete",
    "voie": null,
    "type": "utilitaire",
    "rang": 0,
    "conditions": null,
    "cible": null,
    "zone": null,
    "duree": "1 min",
    "dureeNorm": {
      "type": "minutes",
      "n": 1
    },
    "effet": "Pour la durée du sort, lorsqu’une créature vous touche ou vous inflige des dégâts avec une arme de mêlée en métal, elle doit réussir un test d’Agilité ou subir 1d6 dégâts et laisser tomber ce qu’elle tient. Cet objet glisse à 1d6 m dans la direction de votre choix.",
    "declenche": "Lorsqu’une créature vous touche ou vous inflige des dégâts avec une arme de mêlée en métal, vous pouvez utiliser une action déclenchée pour lancer ce sort. La créature déclencheur doit réussir un test d’Agilité avec 3 désavantages ou subir 1d3 + 1 dégâts et être étourdie pendant 1 round. Le sort s’achève alors.",
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 116
    }
  },
  {
    "id": "phi-tempete-tremper",
    "nom": "Tremper",
    "tradition": "tempete",
    "voie": null,
    "type": "utilitaire",
    "rang": 0,
    "conditions": null,
    "cible": null,
    "zone": "Cylindre de 10 m de haut pour 5 m de rayon, centré sur un point situé à portée moyenne",
    "duree": "1 round",
    "dureeNorm": {
      "type": "rounds",
      "n": 1
    },
    "effet": "De fortes pluies s’abattent sur la zone pendant la durée du sort. Elles obscurcissent fortement la zone et éteignent toutes les flammes naturelles non protégées. Elles peuvent avoir d’autres effets, à la discrétion du MJ.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 116
    }
  },
  {
    "id": "phi-tempete-decharge",
    "nom": "Décharge",
    "tradition": "tempete",
    "voie": null,
    "type": "attaque",
    "rang": 1,
    "conditions": null,
    "cible": "Une créature à votre portée",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Des éclairs crépitent sur votre main alors que vous la tendez pour toucher la cible. Faites un jet d’attaque de Volonté contre l’Agilité de la cible. Si la cible est en métal ou porte une armure de métal, vous effectuez le jet d’attaque avec 1 avantage. Sur un succès, vous touchez la cible, ce qui lui inflige 1d6 + 3 dégâts dus au choc électrique. Elle est repoussée à 1d3 m de vous et tombe à terre.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": "La cible subit 1d6 dégâts supplémentaires.",
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 116
    }
  },
  {
    "id": "phi-tempete-neige-fondue",
    "nom": "Neige fondue",
    "tradition": "tempete",
    "voie": null,
    "type": "utilitaire",
    "rang": 1,
    "conditions": null,
    "cible": null,
    "zone": "Cylindre de 20 m de haut et de 10 m de rayon, centré sur un point à portée longue",
    "duree": "1 h",
    "dureeNorm": {
      "type": "heures",
      "n": 1
    },
    "effet": "De la neige fondue tombe depuis le haut de la zone et recouvre le sol en dessous. La zone est partiellement obscurcie pendant toute la durée du sort. Au début du tour suivant, les surfaces couvertes par la neige fondue deviennent glissantes. Toute créature qui se déplace d’au moins 2 m sur une telle surface doit réussir un test d’Agilité ou tomber à terre et cesser de se déplacer pendant ce tour. Enfin, le sort renforce les sorts offensifs de la Tempête et de l’Eau lancés depuis la zone ou à l’intérieur de celle-ci. Lorsqu’une créature lance un sort offensif de l’une ou l’autre de ces traditions, il accorde 1 avantage sur le jet d’attaque ou impose 1 désavantage sur les tests effectués pour lui résister.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 116
    }
  },
  {
    "id": "phi-tempete-benediction-des-tempetes",
    "nom": "Bénédiction des tempêtes",
    "tradition": "tempete",
    "voie": null,
    "type": "utilitaire",
    "rang": 2,
    "conditions": null,
    "cible": null,
    "zone": null,
    "duree": "1 h",
    "dureeNorm": {
      "type": "heures",
      "n": 1
    },
    "effet": "Pour la durée du sort, vous bénéficiez d’un bonus de +4 à la Vitesse et vous subissez la moitié des dégâts issus du froid, de la foudre et du tonnerre. À moins que vous n’en décidiez autrement, les précipitations normales ne vous touchent pas, le vent léger ne vous affecte pas et vous n’êtes pas incommodé par un froid ou une chaleur mineur.",
    "declenche": "À votre tour, vous pouvez utiliser une action déclenchée pour lancer ce sort. La durée passe à 1 min.",
    "sacrifice": "Vous pouvez utiliser une action et dépenser une utilisation de ce sort pour lancer le sort décharge.",
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 117
    }
  },
  {
    "id": "phi-tempete-chevaucher-la-foudre",
    "nom": "Chevaucher la foudre",
    "tradition": "tempete",
    "voie": null,
    "type": "attaque",
    "rang": 2,
    "conditions": "Vous devez être à l’extérieur",
    "cible": "Deux points, l’un dans votre espace et l’autre sur une surface plane à portée moyenne",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Un éclair jaillit à l’endroit où vous vous trouvez et s’élève dans le ciel, vous emportant avec lui. Il inflige 1d6 + 3 dégâts à tout ce qui se trouve à moins de 2 m de lui. Une créature qui obtient un succès à un test d’Agilité subit la moitié des dégâts. Ensuite, un deuxième éclair s’abat du ciel sur le deuxième point, infligeant 2d6 dégâts à tout ce qui se trouve dans un rayon de 2 m. Une créature qui obtient un succès à un test d’Agilité subit la moitié des dégâts. Vous réapparaissez alors en toute sécurité dans un espace dégagé à moins de 2 m du deuxième point.",
    "declenche": null,
    "sacrifice": "Vous pouvez utiliser une action et dépenser une utilisation de ce sort pour lancer le sort fourche foudroyante (L’Ombre, p. 144).",
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 117
    }
  },
  {
    "id": "phi-tempete-coup-de-tonnerre",
    "nom": "Coup de tonnerre",
    "tradition": "tempete",
    "voie": null,
    "type": "attaque",
    "rang": 3,
    "conditions": null,
    "cible": null,
    "zone": "Sphère de 3 m de rayon centrée sur un point à portée moyenne",
    "duree": null,
    "dureeNorm": null,
    "effet": "Un bruit assourdissant tonne au centre de la zone et s’entend jusqu’à 1,5 km de distance. Chaque créature dans la zone qui peut entendre le bruit doit faire un test de Force avec 2 désavantages. Sur un échec, une créature tombe à terre, est stupéfaite pendant 1 round et devient assourdie. Elle est seulement affaiblie pendant 1 round sur un succès. Chaque créature située dans un rayon de 20 m autour de la zone doit réussir un test de Force ou être assourdie pendant 1 min.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 117
    }
  },
  {
    "id": "phi-tempete-deluge",
    "nom": "Déluge",
    "tradition": "tempete",
    "voie": null,
    "type": "utilitaire",
    "rang": 3,
    "conditions": "Vous devez être à l’extérieur",
    "cible": null,
    "zone": "Cylindre d’un rayon de 800 m qui s’élève jusqu’au ciel, centré sur un point du sol à votre portée",
    "duree": "1 h",
    "dureeNorm": {
      "type": "heures",
      "n": 1
    },
    "effet": "Des nuages noirs s’amoncellent au-dessus de la zone et libèrent une pluie torrentielle qui se déverse pendant toute la durée du sort. La zone est fortement obscurcie et le terrain devient difficile. La pluie éteint toutes les flammes, naturelles et magiques, dans la zone. Le sort peut avoir des effets supplémentaires à la discrétion du MJ. Enfin, le sort renforce les sorts offensifs de la Tempête et de l’Eau lancés depuis la zone ou à l’intérieur de celle-ci. Lorsqu’une créature lance un sort offensif de l’une ou l’autre de ces traditions, il accorde 1 avantage sur le jet d’attaque ou impose 1 désavantage sur les tests effectués pour lui résister.",
    "declenche": null,
    "sacrifice": "Vous pouvez utiliser une action et dépenser une utilisation de ce sort pour lancer le sort brouillard empoisonné (L’Ombre, p. 144).",
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 117
    }
  },
  {
    "id": "phi-tempete-brouillard-pollue",
    "nom": "Brouillard pollué",
    "tradition": "tempete",
    "voie": null,
    "type": "attaque",
    "rang": 4,
    "conditions": null,
    "cible": null,
    "zone": "Un cône de 12 m de long partant d’un point situé à votre portée",
    "duree": "1 min ; voir l’effet",
    "dureeNorm": {
      "type": "autre",
      "texte": "1 min ; voir l’effet"
    },
    "effet": "D’épais nuages de fumée nauséabonde s’échappent de votre main et envahissent la zone d’effet. À la fin de chaque round jusqu’à ce que le sort prenne fin, la fumée s’étend sur 1d3 m à partir de la zone d’effet. Elle obscurcit fortement la zone et rend le terrain difficile. Lorsque vous lancez le sort et à la fin de chaque round suivant, chaque créature vivante et respirante dans la zone doit faire un test de Force avec 1 désavantage. Une créature subit 2d6 + 1 dégâts dus aux vapeurs toxiques et est empoisonnée pendant 1 min en cas d’échec. Tant qu’elle est ainsi empoisonnée, elle est également fatiguée. Si elle est déjà empoisonnée, elle subit 2d6 dégâts supplémentaires. Sur un succès, la créature ne subit que la moitié des dégâts. Effet secondaire. Toutes les plantes ordinaires de la zone se flétrissent et meurent.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 117
    }
  },
  {
    "id": "phi-tempete-char-de-nuages",
    "nom": "Char de nuages",
    "tradition": "tempete",
    "voie": null,
    "type": "utilitaire",
    "rang": 4,
    "conditions": null,
    "cible": null,
    "zone": "Cube de 5 m d’arête partant d’un point situé à portée courte",
    "duree": "1 h",
    "dureeNorm": {
      "type": "heures",
      "n": 1
    },
    "effet": "Les nuages se rassemblent à l’intérieur de la zone jusqu’à ce qu’ils prennent la forme d’un char tiré par quatre chevaux ailés. Le char et les chevaux comptent comme un seul objet avec une Santé de 50. Le char peut contenir des créatures et des objets dont le Gabarit total ne dépasse pas 8. La Vitesse maximale de ce véhicule est de 40 km/h (accélération 6/ décélération 6) en combat ou de 100 km/h hors combat. Le véhicule peut se déplacer en volant. Le char se déplace en fonction des ordres vocaux que vous lui donnez et suit le plus récent tant que vous ne lui en avez pas donné un nouveau. Le char offre un abri à tous ses occupants et son espace est partiellement obscurci par les nuages. Si le sort prend fin alors que le char est en l’air, ses occupants tombent.",
    "declenche": null,
    "sacrifice": "Vous pouvez utiliser une action et dépenser une utilisation de ce sort pour lancer le sort tempête de grêle (L’Ombre, p. 145).",
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 117
    }
  },
  {
    "id": "phi-tempete-eclair-dansant",
    "nom": "Éclair dansant",
    "tradition": "tempete",
    "voie": null,
    "type": "attaque",
    "rang": 5,
    "conditions": null,
    "cible": null,
    "zone": "Un cône de 20 m de long partant d’un point situé à votre portée",
    "duree": null,
    "dureeNorm": null,
    "effet": "Vous libérez un flot d’éclairs crépitants qui infligent 6d6 dégâts à tout ce qui se trouve dans la zone d’effet. Toute créature portant une armure métallique subit des dégâts doublés. Une créature se trouvant dans la zone peut effectuer un test de Force ; elle subit la moitié des dégâts sur un succès, mais tombe à terre et devient vulnérable pendant 1 round en cas d’échec.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 117
    }
  },
  {
    "id": "phi-tempete-lier-un-genie-de-la-tempete",
    "nom": "Lier un génie de la tempête",
    "tradition": "tempete",
    "voie": null,
    "type": "utilitaire",
    "rang": 5,
    "conditions": null,
    "cible": "Cube rempli de fumée, de vapeur ou de brouillard, de 2 m d’arête partant d’un point situé à portée longue",
    "zone": null,
    "duree": "1 min",
    "dureeNorm": {
      "type": "minutes",
      "n": 1
    },
    "effet": "A la fin du round au cours duquel vous lancez ce sort, la cible devient un génie de la tempête de Gabarit 2 (voir p. 139). Vous ne pouvez pas mettre volontairement un terme à ce sort. Quand le génie apparaît, effectuez un jet d’attaque de Volonté contre sa Volonté. Sur un succès, il est contraint pendant la durée du sort, sur un échec, il est hostile envers vous.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 117
    }
  },
  {
    "id": "phi-tempete-appeler-la-tempete",
    "nom": "Appeler la tempête",
    "tradition": "tempete",
    "voie": null,
    "type": "utilitaire",
    "rang": 6,
    "conditions": "Vous devez être en extérieur, voir le ciel et vous concentrer pendant 10 min",
    "cible": "Point dans le ciel à moins de 1,5 km directement au-dessus de vous.",
    "zone": null,
    "duree": "1d6 h",
    "dureeNorm": {
      "type": "autre",
      "texte": "1d6 h"
    },
    "effet": "Lorsque vous finissez de vous concentrer, des vents puissants poussent de gros nuages dans le ciel au-dessus de vous. Ils forment une ligne de 15 km de long et 3 de large. De fortes pluies (ou de la neige, en fonction de la température de l’air) tombent au sol sous les nuages pendant toute la durée du sort, après quoi les nuées d’orage se dissipent. Les précipitations obscurcissent fortement la zone située sous l’orage. Des vents violents soufflent dans la zone située sous les nuages. Ils imposent 3 désavantages sur les jets d’attaque effectués avec des armes à distance (sauf celles qui tirent des balles). De plus, toute créature qui tente de lancer un sort dans la zone doit réussir un test de Volonté, sinon le sort échoue et son utilisation est gaspillée. Au bout d’une heure, le sol sous les nuages se transforme en boue (ou est recouvert de neige) et devient un terrain difficile jusqu’à ce qu’il sèche. La tempête pourrait également provoquer des inondations et d’autres dégâts, au gré du MJ. Foudre. Si vous pouvez voir l’orage, vous pouvez utiliser une action pour appeler un éclair qui frappera un point du sol sous l’orage à une portée extrême. Quand il frappe ce point, il inflige 3d6 dégâts à tout ce qui se trouve dans un rayon de 2 m. Une créature doit faire un test de Force. Sur un succès, elle subit la moitié des dégâts, sur un échec, elle tombe à terre en plus de subir les dégats et est étourdie pendant 1 round. Œil de la tempête. Vous pouvez utiliser une action déclenchée à votre tour pour créer une zone de calme dans la tempête. Cet œil est une sphère de 10 m de rayon centrée sur un point de votre espace. La zone de l’œil est exclue des effets du sort pendant 1 min.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 117
    }
  },
  {
    "id": "phi-tempete-puissance-de-la-tempete",
    "nom": "Puissance de la tempête",
    "tradition": "tempete",
    "voie": null,
    "type": "utilitaire",
    "rang": 6,
    "conditions": null,
    "cible": null,
    "zone": null,
    "duree": "1 h",
    "dureeNorm": {
      "type": "heures",
      "n": 1
    },
    "effet": "Vous captez l’énergie de la tempête et l’ajoutez à la vôtre. Pendant toute la durée du sort, vous avez un bonus de +2 à la Vitesse et vous pouvez vous déplacer en volant. Lorsque vous lancez un sort offensif de Tempête, vous effectuez le jet d’attaque avec 2 avantages et vous imposez 2 désavantages aux jets effectués par les créatures pour lui résister. De plus, vos sorts offensifs de Tempête infligent 2d6 dégâts supplémentaires.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 118
    }
  },
  {
    "id": "phi-tempete-orage",
    "nom": "Orage",
    "tradition": "tempete",
    "voie": null,
    "type": "attaque",
    "rang": 7,
    "conditions": null,
    "cible": "Jusqu’à 10 créatures ou objets à portée longue",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Des éclairs jaillissent de votre corps et se dirigent vers les cibles. Les objets visés subissent 8d6 dégâts. Chaque créature visée doit faire un test d’Agilité avec 1 désavantage ou 3 désavantages si elle porte du métal ou est faite de métal. La créature subit 8d6 dégâts, tombe à terre et est stupéfaite pendant 1 min en cas d’échec. Sur un succès, elle tombe à terre et subit la moitié des dégâts. Une cible stupéfaite par ce sort peut effectuer un test de Volonté à la fin de chaque round et se débarrasser de l’affliction en cas de succès. Un fracas de tonnerre émane ensuite de vous. Chaque créature à portée moyenne doit réussir un test de Force avec 1 désavantage ou tomber à terre, assourdie pendant 1 min.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 118
    }
  },
  {
    "id": "phi-tempete-au-coeur-de-l-hiver",
    "nom": "Au cœur de l’hiver",
    "tradition": "tempete",
    "voie": null,
    "type": "attaque",
    "rang": 8,
    "conditions": "Vous devez être en plein air, voir le ciel et vous concentrer pendant 10 min.",
    "cible": null,
    "zone": "Cylindre d’un rayon de 15 km qui s’étend jusqu’au ciel, centré sur un point du sol à votre portée",
    "duree": "3d6 jours",
    "dureeNorm": {
      "type": "autre",
      "texte": "3d6 jours"
    },
    "effet": "Lorsque vous avez fini de vous concentrer, la température de l’air descend bien en dessous du point de congélation. Des nuages sombres s’amoncellent, masquant le soleil, et déversent une neige abondante qui tombe sur le sol de la zone et s’y amoncelle, provoquant l’accumulation de 1d3 x 0,5 m de neige chaque jour jusqu’à ce que le sort prenne fin. Le blizzard obscurcit totalement la zone et toutes les surfaces couvertes de neige sont des terrains difficiles. Les vents violents empêchent de voler et d’attaquer avec des armes à distance qui n’utilisent pas de balles. Les créatures exposées dans la zone qui ne portent pas de vêtements de protection subissent 1d6 dégâts à la fin de chaque round. Les créatures exposées portant des vêtements de protection doivent effectuer un test de Force à la fin de chaque minute passée dehors. En cas d’échec, elles subissent 1d3 dégâts. Effet secondaire. Vous devez faire un jet de Volonté avec 4 désavantages. En cas d’échec, vous subissez 6d6 dégâts et vous ne pouvez plus lancer ce sort pendant 1 mois et 1 jour.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 118
    }
  },
  {
    "id": "phi-tempete-ouragan",
    "nom": "Ouragan",
    "tradition": "tempete",
    "voie": null,
    "type": "utilitaire",
    "rang": 10,
    "conditions": "Vous devez être capable de voir le ciel et vous concentrer pendant 1 h.",
    "cible": "Point du ciel situé dans votre champ de vision",
    "zone": null,
    "duree": "3d6 heures",
    "dureeNorm": {
      "type": "autre",
      "texte": "3d6 heures"
    },
    "effet": "Lorsque vous avez fini de vous concentrer, une masse tournoyante de nuages noirs et menaçants se répand à partir de la cible jusqu’à ce qu’elle atteigne un rayon de 300 km. Les nuées se muent alors en ouragan. La tempête se déplace à 75 km/h dans la direction de votre choix. De fortes pluies (ou de la neige, en fonction de la température de l’air) tombent au sol sous les nuages pendant toute la durée du sort. Les précipitations obscurcissent fortement la zone située sous l’ouragan. Des vents violents soufflant jusqu’à 260 km/h s’abattent sur la zone située sous les nuages. Les jets d’attaque effectués avec des armes de jet ou à distance se soldent automatiquement par des échecs. Les jets d’attaque effectués avec des armes de siège sont effectués avec 5 désavantages. Les créatures volantes et les véhicules sont emportés et retombent plus loin. Compte tenu de l’ampleur des effets de ce sort, le MJ doit en décrire une grande partie : l’ouragan abat les structures, provoque des inondations généralisées, déracine les arbres, projette les objets non sécurisés et fait généralement des ravages jusqu’à ce qu’il s’apaise. La violence de la tempête signifie également des pertes humaines importantes : des personnes pourraient se noyer, être ensevelies sous des bâtiments effondrés ou être frappées par des débris volants. Là encore, c’est au MJ de décider de ce qui se passe exactement en fonction de l’endroit où l’ouragan s’abat. Les créatures dans la tempête doivent faire face aux vents. À la fin de chaque round, une créature non protégée se trouvant dans la zone doit effectuer un test de Force. Une créature de Gabarit 1 ou inférieur effectue le jet avec 3 désavantages. Sur un échec, une créature ne peut pas se déplacer contre le vent ; de plus, les créatures de Gabarit 1 ou moins tombent à terre et sont déplacées de 3d6 m dans la direction où souffle le vent. De plus, à la fin du round, les débris volants peuvent frapper les créatures qui se trouvent à proximité de vous. Partez du principe que 1d6 débris frappent des créatures déterminées au hasard dans la zone. Une créature menacée par des débris volants doit réussir un test d’Agilité ou subir 4d6 dégâts et tomber à terre. Effet secondaire. Vous devez réussir un test de Volonté avec 5 désavantages ou vous gagnez 3d6 Folie et subissez 10d6 dégâts. Si ces dégâts vous neutralisent, vous explosez et mourez. Vous devez attendre au moins 1 an et 1 jour avant de pouvoir lancer à nouveau ce sort.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 118
    }
  },
  {
    "id": "phi-tempete-le-nom-de-la-tempete",
    "nom": "Le nom de la tempête",
    "tradition": "tempete",
    "voie": null,
    "type": "utilitaire",
    "rang": 9,
    "conditions": null,
    "cible": null,
    "zone": null,
    "duree": "1 h",
    "dureeNorm": {
      "type": "heures",
      "n": 1
    },
    "effet": "Vous prononcez le nom secret des tempêtes. Pendant la durée du sort, vous pouvez lancer les sorts de Tempête de rang 3 ou inférieur que vous avez appris sans dépenser d’utilisation. De plus, vous pouvez lancer n’importe quel sort de Tempête de rang 0, que vous l’ayez appris ou non.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 118
    }
  },
  {
    "id": "phi-temps-consequence",
    "nom": "Conséquence",
    "tradition": "temps",
    "voie": null,
    "type": "utilitaire",
    "rang": 0,
    "conditions": null,
    "cible": null,
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Lorsque vous effectuez un jet d’attaque ou un test, vous pouvez utiliser une action déclenchée pour regarder l’avenir et voir les conséquences de votre effort. Vous effectuez ensuite le jet déclencheur avec 1d3 avantages. Si le jet est raté, vous êtes étourdi pendant 1 round.",
    "declenche": "Lorsque vous effectuez un jet d’attaque ou un test, vous pouvez utiliser une action déclenchée pour regarder l’avenir et voir les conséquences de votre effort. Vous effectuez ensuite le jet déclencheur avec 1d3 avantages. Si le jet est raté, vous êtes étourdi pendant 1 round.",
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 119
    }
  },
  {
    "id": "phi-temps-reessayer",
    "nom": "Réessayer",
    "tradition": "temps",
    "voie": null,
    "type": "utilitaire",
    "rang": 0,
    "conditions": null,
    "cible": null,
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Effet secondaire. Vous devez effectuer un test de Volonté. En cas d’échec, la prochaine fois que vous ferez un jet d’attaque ou un test avant la fin du prochain round, vous devrez ignorer le résultat et refaire le jet.",
    "declenche": "Lorsque le résultat d’un jet d’attaque ou d’un test effectué par une créature à portée courte se solde par une réussite ou un échec, vous pouvez utiliser une action déclenchée pour lancer ce sort. Vous créez une ondulation dans le temps, qui oblige la créature à ignorer le résultat du jet déclencheur et à le relancer.",
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 119
    }
  },
  {
    "id": "phi-temps-boucle-temporelle",
    "nom": "Boucle temporelle",
    "tradition": "temps",
    "voie": null,
    "type": "attaque",
    "rang": 1,
    "conditions": null,
    "cible": "Une créature située à portée courte et dans votre champ de vision",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Vous tentez de piéger la cible dans une boucle temporelle de courte durée. Effectuez un jet d’attaque d’Intellect contre la Volonté de la cible. Sur un succès, la cible est piégée dans une boucle temporelle pendant 1 min. Tant qu’elle est ainsi piégée, la cible doit refaire ce qu’elle a fait lors de son tour précédent. Si elle a effectué un tour rapide, elle doit effectuer un tour rapide à chaque round jusqu’à ce que l’effet prenne fin, si elle a effectué un tour lent, elle devra effectuer un tour lent jusqu’à ce que l’effet prenne fin. Si la cible a utilisé une action lors de son tour précédent, elle doit utiliser une action pour effectuer la même tâche à chaque round jusqu’à ce que l’effet prenne fin. Si la tâche était une attaque, la cible doit attaquer la même cible en utilisant la même arme. Si elle ne peut pas atteindre la cible, elle attaque l’espace le plus proche qu’elle peut atteindre. Si la tâche était un sort, la cible doit lancer le même sort contre la même cible ou la même zone. Si elle est à court d’utilisations, elle tente quand même de lancer le sort et échoue. A la fin de chaque round, la cible peut effectuer un jet de Volonté avec 1 désavantage et mettre fin à l’effet sur elle-même en cas de succès.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 119
    }
  },
  {
    "id": "phi-temps-temps-emprunte",
    "nom": "Temps emprunté",
    "tradition": "temps",
    "voie": null,
    "type": "utilitaire",
    "rang": 1,
    "conditions": null,
    "cible": null,
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Lors de votre tour, vous pouvez utiliser une action déclenchée pour lancer ce sort. Pendant 1 min, vous augmentez de 1 le nombre d’actions que vous pouvez utiliser à votre tour et vous bénéficiez d’un bonus à la Vitesse égal à votre valeur de Vitesse. À la fin de chaque round jusqu’à ce que l’effet prenne fin, vous devez réussir un test de Volonté ou être stupéfait pendant 1 round. Vous ne pouvez pas mettre fin volontairement à cet effet une fois que vous avez lancé le sort.",
    "declenche": "Lors de votre tour, vous pouvez utiliser une action déclenchée pour lancer ce sort. Pendant 1 min, vous augmentez de 1 le nombre d’actions que vous pouvez utiliser à votre tour et vous bénéficiez d’un bonus à la Vitesse égal à votre valeur de Vitesse. À la fin de chaque round jusqu’à ce que l’effet prenne fin, vous devez réussir un test de Volonté ou être stupéfait pendant 1 round. Vous ne pouvez pas mettre fin volontairement à cet effet une fois que vous avez lancé le sort.",
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 119
    }
  },
  {
    "id": "phi-temps-avertissement-opportun",
    "nom": "Avertissement opportun",
    "tradition": "temps",
    "voie": null,
    "type": "utilitaire",
    "rang": 2,
    "conditions": null,
    "cible": null,
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "À la fin de chaque round suivant, vous devez effectuer un test de Volonté avec 1 désavantage. En cas d’échec, vous vous transportez dans le passé pour délivrer l’avertissement, disparaissant et réapparaissant dans l’espace que vous occupiez 1 round plus tard, ce qui met fin au sort. Si vous êtes neutralisé avant d’avoir pu lancer l’avertissement, vous et la créature déclencheur gagnez chacun 1d6 Folie alors que le temps s’effiloche momentanément.",
    "declenche": "Lorsqu’une créature à portée moyenne dans votre champ de vision devrait subir des dégâts ou gagner une affliction, vous pouvez utiliser une action déclenchée pour lancer ce sort. Vous marquez dans votre esprit le moment exact où cet événement s’est produit, puis votre moi de quelques instants plus loin dans le temps revient en arrière juste avant l’événement pour donner un avertissement à la créature déclencheur. Les dégâts qu’elle aurait dû subir passent à 0 ou elle échape à l’affliction qu’elle aurait dû recevoir.",
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 119
    }
  },
  {
    "id": "phi-temps-saut-temporel",
    "nom": "Saut temporel",
    "tradition": "temps",
    "voie": null,
    "type": "utilitaire",
    "rang": 2,
    "conditions": null,
    "cible": null,
    "zone": null,
    "duree": "1 min",
    "dureeNorm": {
      "type": "minutes",
      "n": 1
    },
    "effet": "Vous déstabilisez votre ligne temporelle et sautez rapidement du présent au futur et vice-versa pour la durée du sort. Vous semblez exister un instant et disparaître le suivant, des échos de votre passé apparaissant autour de vous puis disparaissant eux aussi. Jusqu’à la fin du sort, vous imposez 2 désavantages aux jets d’attaque effectués contre vous et vous faites vos jets d’attaque avec 2 avantages. Effet secondaire. Effectuer un test de Force avec 1 désavantage. Sur un échec, lancez un d6. Si le nombre est impair, vous semblez rajeunir un peu. Si le nombre est pair, vous semblez vieillir un peu.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 119
    }
  },
  {
    "id": "phi-temps-arret-du-temps",
    "nom": "Arrêt du temps",
    "tradition": "temps",
    "voie": null,
    "type": "utilitaire",
    "rang": 3,
    "conditions": null,
    "cible": null,
    "zone": "Une sphère de 4 m de rayon centrée sur un point à votre portée",
    "duree": "1 min ; voir l’effet",
    "dureeNorm": {
      "type": "autre",
      "texte": "1 min ; voir l’effet"
    },
    "effet": "Le temps s’arrête dans la zone pendant la durée du sort. Chaque créature autre que vous dans la zone ne perçoit plus rien, est incapable d’utiliser des actions ou des actions déclenchées et ne peut pas se déplacer. Les créatures, les objets et les effets extérieurs à la zone ne peuvent y pénétrer, ils s’arrêtent à sa périphérie et y restent jusqu’à ce que le sort prenne fin. Les créatures et les objets de la zone ne peuvent être attaqués, déplacés ou affectés par quelque effet que ce soit. Les effets en cours qui s’appliquent aux créatures et aux objets de la zone sont suspendus jusqu’à la fin du sort. Vous n’êtes cependant pas affecté par le sort et pouvez vous déplacer librement dans la zone, la quitter et y revenir. Vous pouvez mettre fin à l’effet à tout moment sans utiliser d’action pour ce faire. Une fois le sort terminé, le temps s’écoule plus rapidement dans la zone affectée jusqu’à ce qu’il rattrape son cours normal. Deux rounds s’écoulent à l’intérieur de la sphère pour chaque round qui s’écoule à l’extérieur, jusqu’à ce que le temps s’écoule à nouveau de la même manière dans les deux endroits. Si le sort a duré trois rounds, par exemple, le temps accéléré dure trois rounds. Chaque tour supplémentaire qui s’écoule à l’intérieur de la sphère se produit entre chaque paire de tours qui s’écoulent à l’extérieur de celle-ci. Toute créature se trouvant dans la sphère pendant l’un de ces rounds supplémentaires peut effectuer un tour. Si une créature quitte la sphère à son tour pendant l’un de ces rounds supplémentaires, elle entre dans le temps normal et son tour s’achève immédiatement. Une telle créature doit réussir un test de Volonté ou gagner 1 Folie. Les attaques et autres effets provenant de l’intérieur de la sphère et qui affecteraient des cibles ou des zones situées à l’extérieur sont résolus à la fin du round supplémentaire. De plus, les créatures à l’intérieur de la zone effectuent leurs jets d’attaque contre les cibles situées à l’extérieur avec 3 avantages, tandis que les cibles situées à l’extérieur de la sphère effectuent leurs tests pour résister aux effets néfastes avec 3 désavantages.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 119
    }
  },
  {
    "id": "phi-temps-paradoxe-majeur",
    "nom": "Paradoxe majeur",
    "tradition": "temps",
    "voie": null,
    "type": "attaque",
    "rang": 3,
    "conditions": null,
    "cible": "Jusqu’à cinq créatures dans votre champ de vision à portée moyenne",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Vous tentez de nouer la ligne temporelle de chaque cible de façon à ce que chacune n’existe pas dans le présent. Chaque cible doit réussir un test d’Intellect avec 1 désavantage ou disparaître, retirée de l’existence pendant 1 min. Pendant qu’elle est retirée de l’existence, elle ne perçoit rien, ne peut pas utiliser d’actions ni d’actions déclenchées et ne peut pas se déplacer. Lorsque l’effet prend fin pour une cible, elle retourne dans l’espace d’où elle a disparu ou dans l’espace dégagé le plus proche de son choix.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 120
    }
  },
  {
    "id": "phi-temps-excellente-aventure",
    "nom": "Excellente aventure",
    "tradition": "temps",
    "voie": null,
    "type": "utilitaire",
    "rang": 4,
    "conditions": null,
    "cible": null,
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Décrivez une activité simple que vous auriez pu raisonnablement effectuer dans un rayon de 10 m autour de vous, à un moment donné au cours de la dernière heure. Il peut s’agir de cacher une clé sous un rocher, de mettre du poison dans une tasse, de fourrer un déguisement dans un placard voisin ou autre, à condition que l’activité n’implique pas de blesser directement une créature ou un objet. Le résultat de l’activité devient alors réel, comme si vous l’aviez vraiment effectuée : la clé est sous la pierre ou la coupe contient maintenant du poison. Si vous êtes encore en vie à la fin de l’activité, vous remontez instantanément dans le temps jusqu’à une heure avant de lancer ce sort et vous réalisez l’activité. Lorsque vous avez terminé, vous disparaissez et revenez à votre place normale dans le temps. Si vous n’êtes pas en mesure de terminer l’activité, soit parce que vous êtes mort, soit parce que vous n’avez pas pu faire ce que vous aviez dit, vous créez un paradoxe, puisque vous n’êtes pas en mesure de remonter dans le temps et de réaliser l’activité que vous avez décrite. À cause de votre incapacité à fermer cette boucle dans le flux temporel, l’issue d’un événement ou d’une situation dans lequel ou laquelle vous et les membres de votre groupe avez été impliqués change, à la discrétion du MJ.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 120
    }
  },
  {
    "id": "phi-temps-instants-voles",
    "nom": "Instants volés",
    "tradition": "temps",
    "voie": null,
    "type": "attaque",
    "rang": 4,
    "conditions": null,
    "cible": "Jusqu’à deux créatures dans votre champ de vision à portée moyenne",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Vous tentez de voler du temps à chaque cible et d’en faire profiter d’autres créatures de votre choix. Pour chaque cible, faites un jet d’attaque d’Intellect contre sa Volonté. Sur un succès, la cible ne peut pas effectuer de tour pendant 1 min et se retrouve vulnérable. Tant que la cible est vulnérable, elle est également immobilisée. L’effet prend fin immédiatement si la cible subit des dégâts. La cible peut effectuer un test de Volonté à la fin de chaque round et met fin à l’effet sur elle-même en cas de succès. Pour chaque cible affectée par ce sort, choisissez une créature dans votre champ de vision à portée courte. Chaque créature que vous choisissez peut effectuer un tour supplémentaire chaque round jusqu’à ce que l’effet se termine sur la cible à qui vous volez les tours.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 120
    }
  },
  {
    "id": "phi-temps-modifier-la-chance",
    "nom": "Modifier la chance",
    "tradition": "temps",
    "voie": null,
    "type": "utilitaire",
    "rang": 5,
    "conditions": null,
    "cible": null,
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Effet secondaire. Vous devez réussir un test de Force avec 2 désavantages ou être fatigué pendant 1 h.",
    "declenche": "À la fin du round, vous pouvez utiliser une action déclenchée pour lancer ce sort. Vous disparaissez, retiré du temps. Au cours du prochain round, chaque fois qu’une créature située à un nombre de mètres de l’espace que vous avez quitté égal à la moitié de votre Vitesse effectue un jet d’attaque ou un test, vous pouvez transformer le résultat du jet en succès ou en échec, en vous déplaçant entre les instants pour intervenir sur ce qui se passe. Vous pouvez utiliser cet effet jusqu’à trois fois pendant le round. À la fin du round, vous réapparaissez dans un espace dégagé situé à un nombre de mètres de l’espace que vous avez quitté égal à votre Vitesse.",
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 120
    }
  },
  {
    "id": "phi-temps-perturbation-du-temps",
    "nom": "Perturbation du temps",
    "tradition": "temps",
    "voie": null,
    "type": "utilitaire",
    "rang": 5,
    "conditions": null,
    "cible": null,
    "zone": "Sphère de 10 m de rayon centrée sur un point à portée moyenne",
    "duree": "1 min",
    "dureeNorm": {
      "type": "minutes",
      "n": 1
    },
    "effet": "Vous enchevêtrez les lignes temporelles des créatures de la zone. Chaque créature dans la zone doit faire un test de Volonté avec 3 désavantages. En cas d’échec, une créature gagne 1d3 Folie et est stupéfaite pendant 1 min. À la fin de chaque round jusqu’à ce que l’effet prenne fin pour elle, elle peut répéter le test de Volonté. Sur un succès, elle se débarrasse de l’affliction stupéfait mais ne peut faire que des tours lents et doit se déplacer ou effectuer une action à chacun de ses tours pour le reste de la durée du sort.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 120
    }
  },
  {
    "id": "phi-temps-briser-la-ligne-temporelle",
    "nom": "Briser la ligne temporelle",
    "tradition": "temps",
    "voie": null,
    "type": "attaque",
    "rang": 6,
    "conditions": null,
    "cible": "Une créature située dans votre champ de vision et à portée moyenne",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Vous étudiez la ligne temporelle de la cible, à la recherche du meilleur endroit pour la couper. Effectuez un jet d’attaque d’Intellect contre la Volonté de la cible. Si elle a une valeur de Santé de 50 ou moins, vous obtenez un succès automatique. Si elle a une valeur de Santé de 100 ou plus, vous effectuez le jet avec 3 désavantages. Sur un succès, vous coupez la ligne temporelle de la cible qui n’est plus que partiellement présente dans la réalité pendant 1 min. Pendant ce temps, elle est affaiblie et ralentie, ses attaques infligent la moitié des dégâts et elle subit la moitié des dégâts de toutes les attaques. À la fin de chaque round, la cible doit effectuer un test de Volonté avec 3 désavantages. Si elle obtient trois succès, l’effet prend fin et la ligne temporelle de la cible est restaurée. Sinon, au bout de la minute, la cible disparaît et son cadavre apparaît à terre dans l’espace qu’elle occupait auparavant. Bien que la mort de la cible n’affecte pas ce qui s’est passé depuis son décès, tous ceux qui l’ont rencontrée depuis l’oublient et leur esprit invente d’autres explications à l’influence qu’elle a pu avoir sur eux pendant cette période.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 120
    }
  },
  {
    "id": "phi-temps-dilatation-temporelle",
    "nom": "Dilatation temporelle",
    "tradition": "temps",
    "voie": null,
    "type": "utilitaire",
    "rang": 6,
    "conditions": null,
    "cible": "Jusqu’à cinq créatures dans votre champ de vision à portée courte",
    "zone": null,
    "duree": "1 min",
    "dureeNorm": {
      "type": "minutes",
      "n": 1
    },
    "effet": "Vous accélérez le temps pour chaque cible pendant la durée du sort. Chacune peut effectuer un tour rapide et un tour lent, effectue ses jets d’attaque et ses tests avec 1 avantage et bénéficie d’un bonus à la Vitesse égal à la moitié de sa valeur de Vitesse de base. Effet secondaire. Chaque cible doit faire un test de Volonté avec 3 désavantages. Sur un échec, la cible subit 2d6 dégâts et devient fatiguée pendant 1 min. Tant qu’elle est ainsi fatiguée, elle est également ralentie.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 120
    }
  },
  {
    "id": "phi-temps-bulle-temporelle",
    "nom": "Bulle temporelle",
    "tradition": "temps",
    "voie": null,
    "type": "utilitaire",
    "rang": 7,
    "conditions": null,
    "cible": null,
    "zone": "Une sphère de 5 m de rayon centrée sur un point à votre portée",
    "duree": "8 h",
    "dureeNorm": {
      "type": "heures",
      "n": 8
    },
    "effet": "Vous délogez la zone et tout ce qui s’y trouve du flux temporel. Pendant la durée du sort, le temps s’écoule normalement dans la zone, mais en dehors de celle-ci, il s’écoule à un huitième de la vitesse normale, de sorte qu’à la fin du sort, il ne se sera écoulé qu’une heure de temps réel. Le bord extérieur de la zone ondule à cause des distorsions temporelles, obscurcissant fortement tout ce qui se trouve derrière. Des vents forts soufflent à l’intérieur de la zone et à moins de 5 m de celle-ci. Une créature ou un objet traversant la barrière subit 10d6 dégâts dus au stress généré par l’entrée dans un flux temporel plus lent ou plus rapide. Une créature peut effectuer un test de Force avec 2 désavantages. Elle ne subit que la moitié des dégâts en cas de succès.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 120
    }
  },
  {
    "id": "phi-temps-effacer-de-l-existence",
    "nom": "Effacer de l’existence",
    "tradition": "temps",
    "voie": null,
    "type": "attaque",
    "rang": 8,
    "conditions": null,
    "cible": null,
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Choisissez une créature vivante de chair et de sang dans votre champ de vision à portée moyenne. Vous remontez le temps pour tuer l’un de ses ancêtres. Effectuez un test d’intelligence avec 4 désavantages. Si le total de votre jet est inférieur ou égal à 0, vous êtes tué lors de votre tentative et votre corps gît mort quelque part dans le passé. Sur un échec, vous ne parvenez pas à tuer l’ancêtre de la créature et vous retournez à l’endroit que vous avez quitté avec 2d6 dégâts et 1 Folie. Si vous obtenez un succès sur un jet de 19 ou moins, vous ne parvenez pas à tuer l’ancêtre, mais votre tentative a suffisamment changé l’histoire pour que la créature choisie ne se trouve plus au même endroit que vous dans le présent, ayant suivi un chemin différent dans la vie. Enfin, si le total de votre test est supérieur ou égal à 20, vous tuez l’ancêtre et la créature choisie disparaît entièrement, n’ayant jamais vu le jour. Vous retournez à l’endroit que vous avez quitté et vous et chaque créature à moins de 20 m de vous devez faire un test de Volonté avec 4 désavantages. En cas d’échec, une créature gagne 1d6 Folie. En outre, vous créez des ondes de choc à travers le temps, la réalité s’efforçant de tenir compte des changements que vous avez opérés. Le MJ décide des effets exacts du changement de réalité en fonction de la nature de la créature choisie, de son histoire et de ses effets sur le monde. Il est possible que certaines personnes ne soient jamais nées, que l’histoire récente soit modifiée, que certains lieux soient déplacés, etc. Effet secondaire. Vous devez faire un test de Volonté avec 4 désavantages. En cas d’échec, vous gagnez un montant de Folie égal à votre Volonté, vous oubliez ce sort et vous ne pouvez plus l’apprendre ni le lancer.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 120
    }
  },
  {
    "id": "phi-temps-figer-le-temps",
    "nom": "Figer le temps",
    "tradition": "temps",
    "voie": null,
    "type": "utilitaire",
    "rang": 9,
    "conditions": null,
    "cible": null,
    "zone": null,
    "duree": "1d3 + 1 rounds",
    "dureeNorm": {
      "type": "autre",
      "texte": "1d3 + 1 rounds"
    },
    "effet": "Le temps s’arrête complètement pour tout et tous dans tout le cosmos, à l’exception de vous et d’un maximum de cinq créatures que vous touchez lorsque vous lancez ce sort. Vous et les créatures touchées pouvez agir normalement et interagir avec votre environnement comme vous le souhaitez. Vous traitez toutes les autres créatures comme si elles étaient inconscientes. Effet secondaire. Vous et chaque créature affectée devez faire un jet de Force avec 4 désavantages. Une créature subit 9d6 dégâts en cas d’échec à cause du traumatisme lié au temps qui reprend son cours ou la moitié en cas de succès.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 121
    }
  },
  {
    "id": "phi-temps-portail-temporel",
    "nom": "Portail temporel",
    "tradition": "temps",
    "voie": null,
    "type": "utilitaire",
    "rang": 10,
    "conditions": null,
    "cible": null,
    "zone": "Un cube de 2 m d’arête partant d’un point à votre portée",
    "duree": null,
    "dureeNorm": null,
    "effet": "La lumière se courbe et se déforme à l’intérieur de la zone d’effet. Lorsque vous lancez ce sort, vous devez vous concentrer pendant 1 h, durant laquelle vous focalisez votre esprit sur un moment précis du passé ou du futur. À la fin de chaque période de 10 min que vous passez à vous concentrer, vous devez faire un test de Force avec 1 désavantage, subissant 1d6 dégâts et gagnant 1 Folie en cas d’échec. Si vous vous concentrez pendant toute l’heure, un portail s’ouvre à l’intérieur de la zone et reste ouvert pendant 10 min, après quoi il se referme. Le portail a un devant et un derrière, mais n’a pas de côtés. En regardant à travers, vous voyez la zone affectée par le sort telle qu’elle apparaît à l’époque passée ou future que vous avez spécifiée. Vous et les créatures de votre époque pouvez traverser le portail dans les deux sens tant qu’il reste ouvert. Lorsque vous traversez le portail, vous restez au même endroit, mais au moment spécifié. Effet secondaire. Vous devez faire un test de Volonté avec 5 désavantages. Sur un échec, vous recevez un montant de Folie égal à votre valeur de Volonté.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 121
    }
  },
  {
    "id": "phi-terre-arpenteur-de-la-terre",
    "nom": "Arpenteur de la terre",
    "tradition": "terre",
    "voie": null,
    "type": "utilitaire",
    "rang": 0,
    "conditions": null,
    "cible": null,
    "zone": null,
    "duree": "1 min",
    "dureeNorm": {
      "type": "minutes",
      "n": 1
    },
    "effet": "Pendant la durée du sort, lorsque vous vous déplacez, vous ignorez les effets du terrain difficile créé par la terre, le sable, la pierre ou un matériau similaire. De plus, si un effet devrait vous mettre à terre, vous ne tombez que si vous le décidez.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 122
    }
  },
  {
    "id": "phi-terre-gantelet-de-pierre",
    "nom": "Gantelet de pierre",
    "tradition": "terre",
    "voie": null,
    "type": "utilitaire",
    "rang": 0,
    "conditions": null,
    "cible": null,
    "zone": null,
    "duree": "1 min",
    "dureeNorm": {
      "type": "minutes",
      "n": 1
    },
    "effet": "De la pierre recouvre votre main et votre avant-bras pendant toute la durée du sort, après quoi elle s’effrite. Ce revêtement de pierre vous confère un bonus de +1 à la Défense et de +2 aux dégâts lorsque vous attaquez à mains nues.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 122
    }
  },
  {
    "id": "phi-terre-parapet",
    "nom": "Parapet",
    "tradition": "terre",
    "voie": null,
    "type": "utilitaire",
    "rang": 1,
    "conditions": null,
    "cible": null,
    "zone": "Une ligne de 4 m de long, 1 m de haut et 1 m d’épaisseur, partant d’un point à votre portée",
    "duree": "1 min ; voir l’effet",
    "dureeNorm": {
      "type": "autre",
      "texte": "1 min ; voir l’effet"
    },
    "effet": "Vous faites surgir du sol un mur de terre qui remplit la zone d’effet. Il a une Défense de 5 et une Santé de 20. La terre remplit complètement son espace et y reste pour la durée du sort ou jusqu’à ce qu’il soit détruit. Si le mur est détruit, il s’effondre et remplit le sol dans son espace qui devient un terrain difficile restant en place jusqu’à la fin du sort.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 122
    }
  },
  {
    "id": "phi-terre-pieger",
    "nom": "Piéger",
    "tradition": "terre",
    "voie": null,
    "type": "attaque",
    "rang": 1,
    "conditions": null,
    "cible": "Une créature de Gabarit 2 ou inférieur située au sol à portée courte",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Vous faites en sorte que la terre se transforme en tentacule et saisisse le pied ou un autre appendice de la cible. Faites un jet d’attaque de Volonté contre l’Agilité de la cible. Sur un succès, la cible subit 1d6 dégâts et est saisie pendant 1 min. Une cible saisie par ce sort peut utiliser une action pour s’échapper, mais elle effectue son jet d’attaque contre votre Volonté. De plus, si elle obtient un échec sur son jet d’attaque pour s’échapper, elle subit 1d6 dégâts.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": "La cible subit 1d6 dégâts supplémentaires.",
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 122
    }
  },
  {
    "id": "phi-terre-appeler-les-pierres",
    "nom": "Appeler les pierres",
    "tradition": "terre",
    "voie": null,
    "type": "utilitaire",
    "rang": 2,
    "conditions": "Vous devez vous trouver sur une surface en terre ou en pierre",
    "cible": null,
    "zone": "Ligne de 10 m de long et 1 m de large, partant d’un point situé à portée moyenne",
    "duree": null,
    "dureeNorm": null,
    "effet": "Les pierres roulent depuis les environs ou remontent du sol pour former un chemin en pierres dans la zone d’effet. Ce chemin peut former un pont par-dessus un fossé, une surface liquide etc.",
    "declenche": null,
    "sacrifice": "Vous pouvez utiliser une action et dépenser une utilisation de ce sort pour lancer le sort secousse (L’Ombre, p. 146).",
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 122
    }
  },
  {
    "id": "phi-terre-vague-de-terre",
    "nom": "Vague de terre",
    "tradition": "terre",
    "voie": null,
    "type": "attaque",
    "rang": 2,
    "conditions": null,
    "cible": null,
    "zone": "Un carré de 5 m de côté, partant d’un point situé au sol à portée courte",
    "duree": null,
    "dureeNorm": null,
    "effet": "Le sol se soulève, formant une vague qui se déplace d’un bord à l’autre de la zone d’effet. Chaque créature au sol dans la zone doit réussir un jet d’Agilité ou tomber à terre et être projetées à 1d6 m du point d’origine, subissant 1d6 dégâts pour chaque mètre parcouru ainsi. Les objets non utilisés et non arrimés de Gabarit 1 ou inférieur reposant sur le sol de la zone basculent et roulent, tout comme les créatures, mais ils ne subissent pas de dégâts. Les structures, les objets de Gabarit 2 ou plus et les objets ancrés au sol subissent 4d6 dégâts. Une structure détruite par ces dégâts s’effondre et tout ce qui se trouve dessus, dedans ou dessous subit 4d6 + 10 dégâts. De plus, les créatures qui se trouvent sur la structure peuvent subir des dommages dus à la chute lorsqu’elle s’écroule.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 122
    }
  },
  {
    "id": "phi-terre-secret-de-la-pierre",
    "nom": "Secret de la pierre",
    "tradition": "terre",
    "voie": null,
    "type": "utilitaire",
    "rang": 3,
    "conditions": null,
    "cible": "Un objet fait de terre, de sable ou de pierre à votre portée",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Vous touchez la cible et lui posez trois questions. Elles doivent porter sur tout ce qui pourrait être vrai ou pourrait s’être produit à portée courte de l’objet. Voici quelques questions possibles : «Qu’y a-t-il de l’autre côté ? », «Qui est passé par ici au cours de la dernière journée? », etc. Si vous posez une question à laquelle la cible ne peut pas répondre, vous n’obtenez pas de réponse et la question est perdue.",
    "declenche": null,
    "sacrifice": "Vous pouvez utiliser une action et dépenser une utilisation de ce sort pour lancer le sort avalanche (L’Ombre, p. 146).",
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 122
    }
  },
  {
    "id": "phi-terre-soldats-de-granit",
    "nom": "Soldats de granit",
    "tradition": "terre",
    "voie": null,
    "type": "utilitaire",
    "rang": 3,
    "conditions": null,
    "cible": "Un nombre quelconque de rochers de Gabarit 1/2 ou plus dont le Gabarit totale n’excède pas 2 et qui se trouvent à portée moyenne.",
    "zone": null,
    "duree": "1 min ; voir l’effet",
    "dureeNorm": {
      "type": "autre",
      "texte": "1 min ; voir l’effet"
    },
    "effet": "Vous imprégnez chaque cible du pouvoir de la terre, la transformant en une créature artificielle contrainte (L’Ombre, p. 227) pour la durée du sort ou jusqu’à ce qu’elle soit détruite. Une cible de Gabarit 1/2 devient une petite créature artificielle, une cible de Gabarit 1 devient une créature artificielle moyenne et une cible de Gabarit 2 devient une énorme créature artificielle. Vous pouvez également combiner des pierres pour réaliser une créature artificielle plus grande. Vous pouvez fusionner deux roches de Gabarit 1/2 pour créer une créature artificielle moyenne, par exemple.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 122
    }
  },
  {
    "id": "phi-terre-fusion-avec-la-pierre",
    "nom": "Fusion avec la pierre",
    "tradition": "terre",
    "voie": null,
    "type": "utilitaire",
    "rang": 4,
    "conditions": null,
    "cible": null,
    "zone": null,
    "duree": "Concentration",
    "dureeNorm": {
      "type": "concentration",
      "max": ""
    },
    "effet": "Pendant cette durée, vous pouvez franchir la surface d’objets en terre ou en pierre de votre Gabarit ou plus. Lorsque vous le faites, vous et tout ce que vous portez et transportez vous coulez dans l’objet tandis qu’une paire de fissures ressemblant à des yeux apparaît sur la surface à l’endroit où vous êtes entré. À l’intérieur de l’objet, vous voyez et entendez normalement, et vous pouvez parler, bien qu’une bouche apparaisse alors à la surface, juste sous les yeux. Vous pouvez également vous déplacer sous la surface à la moitié de votre Vitesse, à condition que cette surface soit toujours en terre ou en pierre. Si vous vous trouvez dans un objet et que celui-ci est détruit, vous subissez des dégâts égaux à votre Santé et vous mourez.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 122
    }
  },
  {
    "id": "phi-terre-terre-vorace",
    "nom": "Terre vorace",
    "tradition": "terre",
    "voie": null,
    "type": "attaque",
    "rang": 4,
    "conditions": null,
    "cible": null,
    "zone": "Un cercle de 5 m de rayon centré sur un point au sol à portée moyenne",
    "duree": "1 min",
    "dureeNorm": {
      "type": "minutes",
      "n": 1
    },
    "effet": "Des dizaines de gueules béantes apparaissent sur le sol à l’intérieur de la zone, transformant celle-ci en un terrain difficile pendant toute la durée du sort. Lorsque vous lancez le sort et à la fin de chaque round jusqu’à ce qu’il prenne fin, chaque créature au sol dans la zone doit réussir un test d’Agilité ou subir 2d6 dégâts suite aux morsures d’une de ces gueules. Une créature neutralisée par ces dégâts meurt, dévorée par la terre affamée.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 122
    }
  },
  {
    "id": "phi-terre-eclats-de-cristal",
    "nom": "Éclats de cristal",
    "tradition": "terre",
    "voie": null,
    "type": "attaque",
    "rang": 5,
    "conditions": null,
    "cible": null,
    "zone": "Cercle d’un rayon de 5 m centré sur un point au sol à portée longue",
    "duree": "1 h",
    "dureeNorm": {
      "type": "heures",
      "n": 1
    },
    "effet": "Des pointes cristallines jaillissent du sol à l’intérieur de la zone d’effet. Chaque créature au sol ou jusqu’à 2 m au-dessus du sol doit faire un test d’Agilité. Sur un échec, une créature subit 2d6 dégâts et est empalée. Sur un succès, elle subit seulement la moitié des dégâts. Une créature empalée par ce sort est immobilisée et subit 1d6 dégâts à la fin de chaque round. Une créature peut se libérer en détruisant la pointe qui l’empale (Défense 5, Santé 15) ou en s’en extirpant, ce qui nécessite un succès sur un test de Force. Les pointes restent en place pendant toute la durée du sort, puis se rétractent. Elles fournissent un abri mineur à tout ce qui se trouve dans la zone et derrière, et elles transforment la zone en terrain difficile.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 122
    }
  },
  {
    "id": "phi-terre-morasse",
    "nom": "Morasse",
    "tradition": "terre",
    "voie": null,
    "type": "utilitaire",
    "rang": 5,
    "conditions": null,
    "cible": null,
    "zone": "Un carré de 20 m de côté, partant d’un point au sol situé dans votre champ de vision et à portée longue",
    "duree": "1d3 h",
    "dureeNorm": {
      "type": "autre",
      "texte": "1d3 h"
    },
    "effet": "Vous modifiez la consistance des surfaces de terre, de sable et de pierre dans la zone, les faisant ressembler à de la boue pour la durée du sort, après quoi le matériau retrouve sa dureté normale. Les surfaces de terre, de sable et de pierre de la zone se transforment en mares de boue d’une profondeur de 2 m. Toute créature se tenant sur une telle surface s’enfonce dedans et doit gagner un bord à la nage avant de pouvoir en sortir. S’il y a un espace dégagé dans les 3 m sous la zone affectée, la boue s’y écoule jusqu’à ce qu’elle le remplisse ou jusqu’à ce que la zone soit vidée de sa boue. Tout objet en terre, en sable ou en pierre reposant à la surface s’enfonce dans la boue. Selon la zone choisie, ce sort peut affaiblir ou endommager des structures, faire effondrer un pont ou un murs ou même faire affaisser un bâtiment.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 123
    }
  },
  {
    "id": "phi-terre-fissure",
    "nom": "Fissure",
    "tradition": "terre",
    "voie": null,
    "type": "attaque",
    "rang": 6,
    "conditions": "Vous devez être debout sur le sol",
    "cible": null,
    "zone": "Ligne façonnable de 30 m de long et 2 m de large, sur le sol, partant d’un point situé dans votre champ de vision et à portée moyenne",
    "duree": null,
    "dureeNorm": null,
    "effet": "Une fissure s’ouvre dans la zone d’effet. Toute créature de Gabarit 2 ou inférieur se trouvant au sol dans la zone doit effectuer un test d’Agilité. Sur un jet de 20 ou plus, elle se déplace vers l’espace dégagé sur la terre ferme le plus proche d’elle. Sur un succès avec un jet de 19 ou moins, elle manque tomber dans la fissure, mais s’accroche au bord et peut utiliser son déplacement pour se hisser. En cas d’échec, elle tombe dans la fissure, subissant 5d6 dégâts et atterrissant à terre à 3d6 m de profondeur. Une créature peut grimper hors de la fissure en utilisant son déplacement. La fissure reste indéfiniment ouverte. Toute créature qui y tombe subit les effets décrits ci-dessus.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 123
    }
  },
  {
    "id": "phi-terre-mur-de-pierre",
    "nom": "Mur de pierre",
    "tradition": "terre",
    "voie": null,
    "type": "utilitaire",
    "rang": 6,
    "conditions": null,
    "cible": null,
    "zone": "Ligne façonnable de 30 m de long, 10 m de haut et 4 m de large, partant d’un point situé à portée longue",
    "duree": "Permanente",
    "dureeNorm": {
      "type": "autre",
      "texte": "Permanente"
    },
    "effet": "Un mur de pierre se dresse dans la zone d’effet. Il peut avoir n’importe quelle disposition, tant que soit la moitié de sa longueur repose sur une surface solide, soit deux de ses côtés reposent sur des surfaces solides. Ainsi, vous pouvez lancer ce sort pour servir de barrière ou de pont pour franchir un fossé. Chaque cube de mur de 1 m d’arête a une Défense de 5, une Santé de 20 et subit la moitié des dégâts des armes seulement. Si un cube de mur est détruit, son espace devient un terrain difficile jusqu’à ce que les décombres soient déblayés.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 123
    }
  },
  {
    "id": "phi-terre-tremblement-de-terre-majeur",
    "nom": "Tremblement de terre majeur",
    "tradition": "terre",
    "voie": null,
    "type": "attaque",
    "rang": 7,
    "conditions": null,
    "cible": null,
    "zone": null,
    "duree": "1d6 min",
    "dureeNorm": {
      "type": "autre",
      "texte": "1d6 min"
    },
    "effet": "Cible ou zone d’effet. Un cercle de 4,5 km de rayon au sol centré sur un point dans votre champ de vision Le sol à l’intérieur de la zone tremble et se soulève violemment pendant toute la durée du sort. Il devient un terrain difficile. Lorsque vous lancez le sort et à la fin de chaque round jusqu’à ce qu’il prenne fin, chaque créature se trouvant sur la zone doit réussir un test d’Agilité ou subir 1d6 dégâts et tomber à terre. De plus, lorsque vous lancez le sort et à la fin de chaque round jusqu’à ce qu’il prenne fin, toute structure reposant sur la zone subit 4d6 dégâts. Toute structure détruite par ces dégâts s’effondre et tout ce qui se trouve dessus, dedans ou dessous subit 4d6 + 10 dégâts. Les créatures se trouvant au sommet d’une structure en train de s’effondrer peuvent également subir des dégâts de chute.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 123
    }
  },
  {
    "id": "phi-terre-devenir-une-montagne",
    "nom": "Devenir une montagne",
    "tradition": "terre",
    "voie": null,
    "type": "utilitaire",
    "rang": 8,
    "conditions": null,
    "cible": null,
    "zone": null,
    "duree": "Concentration, jusqu’à 1 h",
    "dureeNorm": {
      "type": "concentration",
      "max": "jusqu’à 1 h"
    },
    "effet": "Vous prenez la forme d’une brute massive de Gabarit 3 faite de terre et de pierre, et vous restez sous cette forme pendant toute la durée du sort. Vous reprenez votre forme normale à la fin du sort, apparaissant n’importe où dans l’espace de la brute. Jusqu’à la fin du sort, vous bénéficiez des avantages suivants : Aveugle. Vous vous fiez à d’autres sens que la vue pour percevoir votre environnement et vous pouvez localiser avec précision chaque créature et chaque objet situé à portée longue. Les créatures situées dans cette zone ne peuvent pas se cacher vis-à-vis de vous et vous ignorez les désavantages imposés par l’obscurcissement sur les jets effectués pour percevoir quelque chose. Vous n’êtes pas soumis à l’affliction aveuglé. Attributs. Votre force devient 20. Caractéristiques. Vous bénéficiez d’un bonus de +40 à la Santé. Déplacement terrestre. Vous ignorez les effets des déplacements sur les terrains difficiles créés par la terre, le sable ou la pierre. Vous pouvez également vous déplacer au travers d’ obstacles solides faits de terre, de sable ou de pierre et y rester indéfiniment. Si l’obstacle est détruit alors que vous êtes dedans, vous apparaissez dans son espace. Immunité aux dégâts de maladie et de poison ; aveuglé, étourdi, assourdi, malade, fatigué, effrayé, immobilisé, empoisonné, à terre, ralenti, stupéfait. Résilience. Vous subissez la moitié des dégâts venant des armes. Poing destructeur. Lorsque vous vous concentrez sur ce sort, vous pouvez porter un coup à mains nues contre une créature ou un objet situé à votre portée. Sur un succès, votre attaque inflige 6d6 dégâts, ou 36 dégâts à un objet. Turbulence terrestre. À la fin de chaque round, chaque créature au sol qui n’est pas un génie et se trouve à portée courte doit réussir un test d’Agilité avec 1 désavantage ou tomber à terre. Si la créature est déjà à terre, elle subit 2d6 dégâts. Tout objet au sol dans la zone subit 2d6 dégâts.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 123
    }
  },
  {
    "id": "phi-terre-nom-de-la-montagne",
    "nom": "Nom de la montagne",
    "tradition": "terre",
    "voie": null,
    "type": "utilitaire",
    "rang": 9,
    "conditions": null,
    "cible": null,
    "zone": null,
    "duree": "1 h",
    "dureeNorm": {
      "type": "heures",
      "n": 1
    },
    "effet": "Vous prononcez le nom secret de la terre et puisez dans son pouvoir. Pendant cette durée, vous pouvez lancer les sorts de Terre de rang 3 ou inférieur que vous avez appris sans dépenser d’utilisation. De plus, vous pouvez lancer n’importe quel sort de Terre de rang 0, que vous l’ayez appris ou non.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 123
    }
  },
  {
    "id": "phi-terre-fendre-le-monde",
    "nom": "Fendre le monde",
    "tradition": "terre",
    "voie": null,
    "type": "utilitaire",
    "rang": 10,
    "conditions": null,
    "cible": "Point à la surface d’un terrain fait de terre, de sable ou de pierre dans votre champ de vision",
    "zone": null,
    "duree": "Voir effet",
    "dureeNorm": {
      "type": "autre",
      "texte": "Voir effet"
    },
    "effet": "Une énorme fissure, d’une largeur et d’une profondeur allant jusqu’à 800 m, s’étend de la cible sur une longueur de 9 km. Tout ce qui se trouve dans la zone où la fissure apparaît tombe dedans et subit des dégâts égaux à sa Santé, sauf les créatures dotées du trait volant qui ne chutent pas. Le sol dans un rayon de 5d20 x 1,5 km autour de la fissure tremble violemment pendant 1d6 min, transformant la surface en terrain difficile. Lorsque le sol commence à trembler et à la fin de chaque round suivant jusqu’à ce qu’il s’arrête, chaque créature se t rouvant dans la zone doit réussir un test d’Agilité ou subir 1d6 dégâts et tomber à terre. Lorsque vous lancez le sort et à la fin de chaque minute jusqu’à ce qu’il prenne fin, toute structure reposant sur la zone subit 4d6 dégâts. Toute structure détruite par ces dégâts s’effondre et tout ce qui se trouve dessus, dedans ou dessous subit 4d6 + 10 dégâts. Les créatures se trouvant au sommet d’une structure en train de s’effondrer peuvent également subir des dégâts de chute. Lorsque le séisme s’arrête, lancez un d6 pour déterminer le nombre d’heures qui s’écoulent avant que la réplique ne frappe. Au bout de ce temps, le sol se remet à trembler pendant 1 min avec les mêmes effets que ceux décrits ci-dessus. Effet secondaire. Vous devez réussir un test de Volonté avec 5 désavantages ou subir des dégâts égaux à votre Santé et vous transformer en statue de pierre, devenant un objet de votre Gabarit.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 123
    }
  },
  {
    "id": "phi-theurgie-frappe-vertueuse",
    "nom": "Frappe vertueuse",
    "tradition": "theurgie",
    "voie": null,
    "type": "attaque",
    "rang": 0,
    "conditions": null,
    "cible": null,
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Vous demandez à votre dieu de guider votre attaque. Effectuez une attaque avec une arme que vous brandissez. Vous pouvez remplacer l’attribut que vous utiliseriez normalement par la Volonté. Sur un succès, l’attaque inflige 1d6 dégâts supplémentaires. En cas d’échec, vous dépensez une utilisation supplémentaire de ce sort. S’il ne vous en reste plus aucune, vous devez réussir un test de Volonté ou gagner 1 Folie.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": "Vous effectuez vos jets d’attaque avec 1 avantage pendant 1 round.",
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 124
    }
  },
  {
    "id": "phi-theurgie-triomphe-de-la-foi",
    "nom": "Triomphe de la foi",
    "tradition": "theurgie",
    "voie": null,
    "type": "utilitaire",
    "rang": 0,
    "conditions": null,
    "cible": null,
    "zone": null,
    "duree": "1 min",
    "dureeNorm": {
      "type": "minutes",
      "n": 1
    },
    "effet": "Vous vous réfugiez dans votre foi. Pendant toute la durée du sort, chaque fois que vous devriez subir une affliction, vous pouvez utiliser une action déclenchée pour faire un test de Volonté. En cas de succès, vous n’obtenez pas l’affliction.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 124
    }
  },
  {
    "id": "phi-theurgie-censure",
    "nom": "Censure",
    "tradition": "theurgie",
    "voie": null,
    "type": "attaque",
    "rang": 1,
    "conditions": null,
    "cible": null,
    "zone": "Une sphère de 5 m de rayon centrée sur un point à votre portée",
    "duree": null,
    "dureeNorm": null,
    "effet": "Vous brandissez votre symbole sacré, des écritures sacrées ou une autre représentation physique de votre foi et vous libérez une vague de puissance sainte qui se répand dans toute la zone d’effet. Chaque démon, diable, fée, esprit ou mort-vivant dans la zone doit réussir un test de Volonté ou être affaibli pendant 1 min. Une créature affaiblie ainsi ne peut pas effectuer de tours rapides.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 124
    }
  },
  {
    "id": "phi-theurgie-manteau-de-saintete",
    "nom": "Manteau de sainteté",
    "tradition": "theurgie",
    "voie": null,
    "type": "utilitaire",
    "rang": 1,
    "conditions": null,
    "cible": null,
    "zone": null,
    "duree": "1 min",
    "dureeNorm": {
      "type": "minutes",
      "n": 1
    },
    "effet": "Vous affichez un signe de faveur divine sur votre personne, comme une langue de feu brûlant au-dessus de votre front ou un nimbe de lumière auréolant votre corps. Pendant la durée du sort, vous effectuez vos jets d’attaque avec 1 avantage ou avec 2 avantages contre des cibles ayant une valeur de Corruption de 1 ou plus. De plus, vous imposez 1 désavantage aux jets d’attaque effectués contre vous par les démons, les diables, les fées, les esprits ou les morts-vivants. A tout moment, vous pouvez utiliser une action déclenchée pour mettre prématurément fin à ce sort et soigner des dégâts égaux à la moitié de votre vitesse de guérison.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 124
    }
  },
  {
    "id": "phi-theurgie-presage",
    "nom": "Présage",
    "tradition": "theurgie",
    "voie": null,
    "type": "utilitaire",
    "rang": 1,
    "conditions": null,
    "cible": null,
    "zone": "Cube d’un mètre d’arête partant d’un point visible à portée moyenne",
    "duree": "Concentration, jusqu’à 1 min",
    "dureeNorm": {
      "type": "concentration",
      "max": "jusqu’à 1 min"
    },
    "effet": "Un signe de votre foi apparaît à l’intérieur de la zone et reste en place pendant toute la durée du sort. Chaque créature que vous choisissez, qui peut voir le signe et se trouve à portée courte de la zone, fait ses jets d’attaque et ses tests avec 2 avantages, ne peut pas cumuler de Folie et est immunisée contre les afflictions charmé et effrayé tant qu’elle reste à portée. Effet secondaire. Effectuez un test de Force. En cas d’échec, vous êtes fatigué pendant 1 min.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 124
    }
  },
  {
    "id": "phi-theurgie-arsenal-sacre",
    "nom": "Arsenal sacré",
    "tradition": "theurgie",
    "voie": null,
    "type": "utilitaire",
    "rang": 2,
    "conditions": null,
    "cible": null,
    "zone": null,
    "duree": "1 min",
    "dureeNorm": {
      "type": "minutes",
      "n": 1
    },
    "effet": "Vous laissez tomber ce que vous tenez. Un bouclier étincelant orné du symbole de votre dieu apparaît à votre bras tandis qu’une lame étincelante apparaît dans votre main. Ces deux objets diffusent de la lumière dans un rayon de 5 m et restent en place pendant toute la durée du sort ou jusqu’à ce que vous laissiez tomber l’un d’entre eux ou les deux, ce qui met fin au sort. Vous pouvez attaquer avec l’épée ou le bouclier pendant le round où vous lancez le sort. Le bouclier est un grand bouclier sans condition de Force. Tant que vous le maniez, il impose 1 désavantage aux jets d’attaque effectués contre vous. Les attaques avec le bouclier infligent 1d6 + 2 dégâts. La lame est une épée sans condition de Force et vous confère 1 avantage aux jets d’attaque effectués avec elle. Ses attaques infligent 2d6 + 2 dégâts. Lorsque vous attaquez avec le bouclier ou l’épée, vous pouvez utiliser la Volonté à la place de l’attribut que vous utiliseriez normalement pour effectuer l’attaque. Les attaques que vous portez avec l’une ou l’autre de ces armes infligent 2d6 dégâts supplémentaires aux démons, diables, fées, esprits et morts-vivants. Enfin, si le total de votre jet d’attaque est égal ou supérieur à 20 et dépasse d’au moins 5 le seuil de difficulté, votre attaque a un effet supplémentaire. Si vous avez porté l’attaque avec le bouclier, la cible est étourdie pendant 1 round. Si vous avez porté l’attaque avec l’épée, la cible subit 2d6 dégâts supplémentaires.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 124
    }
  },
  {
    "id": "phi-theurgie-bouclier-divin",
    "nom": "Bouclier divin",
    "tradition": "theurgie",
    "voie": null,
    "type": "utilitaire",
    "rang": 2,
    "conditions": null,
    "cible": null,
    "zone": null,
    "duree": "Fin du round",
    "dureeNorm": {
      "type": "fin-du-round"
    },
    "effet": "Un rai de lumière dorée tombe sur vous pendant toute la durée du sort, illuminant les alentours dans un rayon de 5 m centré sur un point de votre espace. Tant que vous êtes baigné dans cette lumière, vous êtes immunisé contre les dégâts, peu importe leur source, et vous ne pouvez pas subir d’afflictions, bien que vous souffriez toujours de celles qui vous affligeaient avant de lancer le sort. Lorsque le sort prend fin, vous guérissez d’un nombre de dégâts égal à votre vitesse de guérison.",
    "declenche": "Lorsqu’une créature vous attaque, vous pouvez utiliser une action déclenchée pour lancer ce sort. Les dégâts de l’attaque tombent à 0 et vous ignorez les afflictions qu’elle vous aurait infligées. Le sort s’achève alors.",
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 124
    }
  },
  {
    "id": "phi-theurgie-aide-angelique",
    "nom": "Aide angélique",
    "tradition": "theurgie",
    "voie": null,
    "type": "utilitaire",
    "rang": 3,
    "conditions": null,
    "cible": null,
    "zone": "Cube d’un mètre d’arête partant d’un point visible à portée courte",
    "duree": "1 min",
    "dureeNorm": {
      "type": "minutes",
      "n": 1
    },
    "effet": "Le son des trompettes emplit l’air tandis qu’une douce lumière apparaît dans la zone, augmentant en intensité jusqu’à devenir un ange (voir p. 133). Il reste pour la durée du sort ou jusqu’à ce qu’il soit neutralisé, auquel cas il disparaît. Il est amical envers vous et se bat en votre nom.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 124
    }
  },
  {
    "id": "phi-theurgie-salut",
    "nom": "Salut",
    "tradition": "theurgie",
    "voie": null,
    "type": "utilitaire",
    "rang": 3,
    "conditions": null,
    "cible": "Une créature située dans votre champ de vision et à portée moyenne",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Une lumière brillante tourbillonne autour de la cible et la fait disparaître de son espace. Elle est téléportée dans un espace dégagé situé à votre portée et guérit d’un nombre de dégâts égal au double de sa vitesse de guérison.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 124
    }
  },
  {
    "id": "phi-theurgie-autel-de-la-foi",
    "nom": "Autel de la foi",
    "tradition": "theurgie",
    "voie": null,
    "type": "utilitaire",
    "rang": 4,
    "conditions": null,
    "cible": null,
    "zone": "Cube de 1 m d’arête, partant d’un point situé à portée courte",
    "duree": "1 h",
    "dureeNorm": {
      "type": "heures",
      "n": 1
    },
    "effet": "Un autel luisant, en pierre blanche, sculpté d’images importantes pour votre religion, apparaît dans la zone et reste en place pour la durée du sort. Une puissance sacrée en jaillit dans une sphère de 5 m de rayon. L’autel confère les avantages suivants aux créatures que vous choisissez présentes dans la sphère. Prière intensifiée.Lorsqu’une créature utilise le talent Prière, elle accorde 1 avantage supplémentaire et, s’il concerne un jet d’attaque, cette attaque inflige 1d6 dégâts supplémentaires. Supplier les dieux. Lorsqu’une créature devrait faire un test pour résister à une attaque ou se débarrasser d’une affliction, elle peut utiliser une action déclenchée pour prier, après quoi elle effectue le jet déclencheur avec 3 avantages. Ennemis du divin. Les démons, diables, fées, esprits et morts-vivants dans un rayon de 5 m autour de l’autel effectuent leurs tests et jets d’attaque contre les créatures présentes dans la sphère avec 1 désavantage et subissent 1d6 dégâts supplémentaires à chaque fois qu’ils subissent des dégâts. De plus, les démons situés à cette distance perdent le trait Ombres démoniaques.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 124
    }
  },
  {
    "id": "phi-theurgie-onction-des-fideles",
    "nom": "Onction des fidèles",
    "tradition": "theurgie",
    "voie": null,
    "type": "utilitaire",
    "rang": 4,
    "conditions": null,
    "cible": "Jusqu’à trois créatures à votre portée",
    "zone": null,
    "duree": "1 min",
    "dureeNorm": {
      "type": "minutes",
      "n": 1
    },
    "effet": "Vous touchez chaque cible sur le front, laissant un symbole de votre dieu à l’endroit touché. Il persiste pour la durée du sort. Les yeux et la bouche d’une cible affectée brillent de lumière, signalant à tous qu’elle a été ointe par votre dieu pour combattre en son nom. Chaque cible bénéficie d’un bonus de +10 à la Santé et effectue ses jets d’attaque et ses tests avec 1 avantage. Les créatures font leurs tests pour résister aux attaques de la cible avec 1 désavantage, et les attaques de la cible infligent 2d6 dégâts supplémentaires. Lorsque le sort prend fin pour une cible, elle doit réussir un test de Volonté avec 2 désavantages ou gagner 1d3 Folie.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 125
    }
  },
  {
    "id": "phi-theurgie-conversion-forcee",
    "nom": "Conversion forcée",
    "tradition": "theurgie",
    "voie": null,
    "type": "attaque",
    "rang": 5,
    "conditions": null,
    "cible": "Jusqu’à cinq créatures dotées d’une âme dans votre champ de vision à portée courte",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Chaque cible doit effectuer un test de Volonté. Une cible dont la valeur de Santé est inférieure ou égale à 30 effectue le jet avec 2 désavantages. Sur un succès, une cible est charmée pendant 1 round, sur un échec, elle est contrainte pendant 1 min. Si le total du jet de la cible est inférieur ou égal à 0, la cible est également charmée de manière permanente. Une cible charmée ou contrainte ainsi devient un croyant fanatique dévoué à votre religion jusqu’à la fin de l’effet et pendant 1 h par la suite. Ce fanatisme la rend amicale envers tous les fidèles de votre religion.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 125
    }
  },
  {
    "id": "phi-theurgie-justice-divine",
    "nom": "Justice divine",
    "tradition": "theurgie",
    "voie": null,
    "type": "attaque",
    "rang": 5,
    "conditions": null,
    "cible": "Une créature située dans votre champ de vision et à portée moyenne",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Vous invoquez votre dieu pour qu’il punisse la cible. Faites un jet d’attaque de Volonté contre la Volonté de la cible. Vous effectuez le jet d’attaque avec un nombre d’avantages égal à la valeur de Corruption de la cible. Si la cible est un démon, un diable, une fée, un esprit ou un mort-vivant, vous effectuez le jet d’attaque avec 3 avantages. Sur un succès, la cible subit 8d6 + 8 dégâts et doit réussir un test de Volonté ou être stupéfaite pendant 1 round. Si vous ratez le jet d’attaque, vous gagnez 1d6 Folie en réalisant que vous avez mal jugé la cible ou que votre dieu n’a pas écouté votre prière.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 125
    }
  },
  {
    "id": "phi-theurgie-parangon-de-la-foi",
    "nom": "Parangon de la foi",
    "tradition": "theurgie",
    "voie": null,
    "type": "utilitaire",
    "rang": 6,
    "conditions": null,
    "cible": null,
    "zone": null,
    "duree": "1 h",
    "dureeNorm": {
      "type": "heures",
      "n": 1
    },
    "effet": "Vous sentez l’esprit de votre dieu vous traverser et vous transformer en parangon de foi. Pendant toute la durée du sort, vous restez sous cette forme et bénéficiez des avantages suivants. Ailes plumeuses. Une paire d’ailes plumeuses émerge de votre dos, vous conférant un bonus de +6 à la Vitesse et vous permettant de vous déplacer en volant. De plus, vos mouvements pendant que vous volez de cette façon ne déclenchent jamais d’attaques gratuites. Armes rayonnantes. Toute arme que vous maniez brille d’une lumière sacrée, émettant de la lumière dans un rayon de 5 m. Cette lumière confère 1 avantage aux jets d’attaque effectués avec l’arme qui inflige 2d6 dégâts supplémentaires. Si le total de votre jet d’attaque est égal ou supérieur à 20 et dépasse le seuil de difficulté d’au moins 5, la cible de l’attaque doit également réussir un test d’Agilité ou être aveuglée pendant 1 round. Effet secondaire. Vous devez réussir un test de Volonté avec 3 désavantages ou gagner 1 Folie.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 125
    }
  },
  {
    "id": "phi-theurgie-sol-sacre",
    "nom": "Sol sacré",
    "tradition": "theurgie",
    "voie": null,
    "type": "utilitaire",
    "rang": 6,
    "conditions": null,
    "cible": null,
    "zone": "Un cube de 10 m d’arête partant d’un point à votre portée",
    "duree": "4 h",
    "dureeNorm": {
      "type": "heures",
      "n": 4
    },
    "effet": "Un temple étincelant dédié à votre religion apparaît à l’intérieur de la zone et y reste pendant toute la durée du sort. Vous décidez de l’apparence du temple et des pièces qu’il contient, mais au moins une pièce doit abriter un autel ou une idole de votre dieu ou de la puissance que vous servez. Imprégné d’énergies sacrées, le temple est immunisé contre les dégâts et les créatures dont la valeur de Corruption est supérieure à 3 ne peuvent y pénétrer. Les démons, les diables, les fées, les esprits et les morts-vivants sont affaiblis lorsqu’ils se trouvent à portée moyenne de la zone et subissent 4d6 dégâts quand ils pénètrent à l’intérieur, puis 2d6 dégâts à la fin de chaque round passé dedans. Toute autre créature entrant dans le temple guérit d’un montant de dégâts égal à sa vitesse de guérison et se débarrasse de 1 Folie à la fin de chaque heure passée dans le temple. Le temple impose 3 désavantages à tout jet d’attaque effectué par une créature à l’extérieur du temple contre une cible en son sein. De plus, le temple accorde 3 avantages sur les tests effectués par les créatures qui se trouvent à l’intérieur pour résister aux attaques provenant de l’extérieur. Les créatures présentes dans le temple possédant une tradition associée à votre religion font leurs jets d’attaque et leurs tests avec 3 avantages, gagnent un bonus de +15 à la Santé et gagnent un bonus de +2 à la Défense tant qu’elles restent dedans. Effet secondaire. Vous devez réussir un test de Volonté avec 3 désavantages ou être fatigué pendant 24 h. Si vous êtes déjà fatigué, vous subissez à la place un malus de –2d6 à la Santé qui dure tout aussi longtemps. Spécial. Lorsqu’une créature à portée moyenne lance un sort de l’Interdit, vous devez faire un test de Volonté. Si le rang du sort est supérieur à votre Puissance, vous effectuez le jet avec un nombre de désavantages égal à la différence entre les deux. Si le rang du sort est inférieur à votre Puissance, vous effectuez le jet avec un nombre d’avantages égal à la différence entre les deux. En cas d’échec, les effets du sort sol sacré prennent fin immédiatement. Sur un succès, la créature qui lance le sort de l’Interdit doit réussir un test de Force ou être affaiblie pendant 1 min.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 125
    }
  },
  {
    "id": "phi-theurgie-purifier-les-impurs",
    "nom": "Purifier les impurs",
    "tradition": "theurgie",
    "voie": null,
    "type": "attaque",
    "rang": 7,
    "conditions": null,
    "cible": "Chaque élémentaire, démon, diable, fée, génie, monstre, esprit, mort-vivant et créature avec une Corruption de 1 ou plus que vous choisissez et qui se trouve à portée moyenne",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Vous brandissez le symbole de votre foi et canalisez le mépris de votre dieu pour les abominations qui envahissent le monde. Des silhouettes éphémères apparaissent dans les airs, tournoient autour de votre tête, puis hurlent en se précipitant sur leurs cibles. Une cible doit effectuer un test de Force avec 3 désavantages. Elle subit 8d6 dégâts et est stupéfaite pendant 1 min en cas d’échec. Sur un succès, elle subit seulement la moitié des dégâts. Une cible neutralisée par ces dégâts est totalement annihilée et effacée de ce monde. Une cible ainsi stupéfaite peut répéter le test à la fin de chaque round et se débarrasser de l’affliction en cas de succès. Effet secondaire. Le sol sous vos pieds se fissure et se soulève, créant un cercle de 20 m de rayon de terrain difficile centré sur un point du sol dans votre espace. Vous devez réussir un test de Volonté avec 3 désavantages ou être stupéfait pendant 1 min. Vous pouvez répéter le test à la fin de chaque round et vous débarrasser de l’affliction en cas de succès.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 125
    }
  },
  {
    "id": "phi-theurgie-ost-celeste",
    "nom": "Ost céleste",
    "tradition": "theurgie",
    "voie": null,
    "type": "attaque",
    "rang": 8,
    "conditions": null,
    "cible": null,
    "zone": "Jusqu’à huit cubes, chacun d’un mètre d’arête, partant de points situés à portée moyenne",
    "duree": "1 h ; voir l’effet",
    "dureeNorm": {
      "type": "autre",
      "texte": "1 h ; voir l’effet"
    },
    "effet": "Les trompettes retentissent, un chœur entonne un chant mélodieux et un ange (voir p. 133) apparaît dans chaque zone d’effet. Il reste pour toute la durée du sort ou jusqu’à ce qu’il soit neutralisé, auquel cas il disparaît. Une fois les anges apparus, vous pouvez leur ordonner d’attaquer une ou plusieurs cibles. Ils jouent alors au prochain tour disponible et s’efforcent de détruire les cibles que vous avez indiquées. Ils se battent jusqu’à ce qu’eux ou leurs ennemis soient détruits. Les anges se montrent amicaux envers vous et vos compagnons. Effet secondaire. Vous devez faire un test de Volonté avec 4 désavantages. En cas d’échec, vous gagnez 1d6 + 3 Folie.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 125
    }
  },
  {
    "id": "phi-theurgie-miracle",
    "nom": "Miracle",
    "tradition": "theurgie",
    "voie": null,
    "type": "utilitaire",
    "rang": 9,
    "conditions": null,
    "cible": null,
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Une lumière divine émane de vos yeux et de votre bouche lorsque vous invoquez votre dieu, vos divinités ou ce en quoi vous croyez pour modifier la réalité selon vos désirs. Choisissez l’un des effets suivants. • Vous pouvez lancer un sort de rang 7 ou inférieur issu de n’importe quelle tradition. Si le sort a des conditions ou un effet secondaire, vous les ignorez. • Vous pouvez créer un nombre quelconque d’objets dont le Gabarit total ne dépasse pas 20, dont la valeur totale ne dépasse pas 50 000 co et qui n’ont aucune propriété magique (contrairement aux potions, objets alchimiques, objets enchantés et reliques). L’objet ou les objets apparaissent à l’intérieur d’un espace dégagé sur une surface solide située dans votre champ de vision et à portée longue. • Vous pouvez faire en sorte que jusqu’à cent créatures dans votre champ de vision à portée longue guérissent de tous leurs dégâts et se débarrassent de toutes leurs afflictions. • Vous pouvez forcer une créature dans votre champ de vision à faire un test de Force avec 4 désavantages. En cas d’échec, elle subit des dégâts égaux à sa Santé et est annihilée. • Vous pouvez obliger jusqu’à vingt créatures dans votre champ de vision à portée longue à faire un test de Volonté avec 4 désavantages. En cas d’échec, une créature gagne un montant de Folie égal à sa Volonté. En plus des effets décrits ci-dessus, vous pouvez formuler une requête, demandant à votre divinité protectrice d’accomplir un autre miracle. Vous pouvez demander tout ce que vous pouvez imaginer, mais c’est le MJ qui décide si votre protecteur accède à votre demande ou non, et comment il s’y prend. Le MJ est encouragé à accepter les demandes raisonnables. Il peut s’agir, par exemple, de faire apparaître soudainement un pont pour enjamber un gouffre ou de séparer les eaux de la mer. Suite à une demande déraisonnable (souhaits illimités, possession d’un empire éternel, extinction du soleil) la divinité peut faire la sourde oreille ou répondre à la demande d’une manière aussi préjudiciable qu’utile. Effet secondaire. Vous devez faire un jet de Force avec 4 désavantages et un jet de Volonté avec 4 désavantages. Si vous ratez le test de Force, vous subissez des dégâts égaux à votre Santé. Si vous obtenez un échec au test de Volonté, vous gagnez un montant de Folie égal à votre Volonté et lorsque vous faites un jet pour mettre fin aux effets de la démence qui en résulte, vous devez faire deux jets et utiliser le résultat le plus bas.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 126
    }
  },
  {
    "id": "phi-theurgie-apocalypse",
    "nom": "Apocalypse",
    "tradition": "theurgie",
    "voie": null,
    "type": "utilitaire",
    "rang": 10,
    "conditions": null,
    "cible": null,
    "zone": "Sphère d’un rayon de 300 km centré sur un point situé à votre portée",
    "duree": "Concentration, jusqu’à sept jours",
    "dureeNorm": {
      "type": "concentration",
      "max": "jusqu’à sept jours"
    },
    "effet": "Vous condamnez tout ce qui se trouve dans la zone à subir sept événements apocalyptiques. Chaque créature qui se trouve dans la zone au moment où vous lancez le sort ou qui y entre ensuite ne peut plus la quitter avant la fin du sort. Une fois toutes les 24 h jusqu’à la fin du sort, vous appliquez l’un des événements apocalyptiques suivants, en commençant par l’Enlèvement et en terminant par la Ruine, à tout ce qui se trouve dans la zone d’effet. Notez que lorsque vous vous concentrez sur ce sort, vous pouvez être sujet aux effets de la privation de sommeil (L’Ombre, p. 202). Enlèvement. L’obscurité efface la lune et les étoiles au-dessus de la région, tandis que le son des trompettes retentit suffisamment fort pour atteindre les oreilles des peuples de toutes les nations et de tous les pays. Chaque créature dans la zone qui a une valeur de Santé de 10 ou moins et qui a 0 Corruption subit des dégâts égaux à sa Santé. Toute créature ayant une valeur de Santé supérieur à 10 et 0 Corruption doit réussir un test de Volonté ou subir des dégâts égaux à sa Santé. Si une créature choisit de gagner 1 Corruption, elle obtient un succès automatique à ce jet. Famine. Le soleil devient noir pendant la durée du sort et les trompettes retentissent une seconde fois. Tous les aliments de la zone se gâtent et deviennent immangeables. Les restes de toute créature de chair et de sang ayant vécu dans la zone se putréfient immédiatement et deviennent immangeables. Pestilence. Les trompettes retentissent une troisième fois alors qu’une maladie infâme s’abat sur la région. Chaque créature présente devient malade jusqu’à la fin du sort. Lorsqu’une créature est malade à cause de ce sort, des cloques et des bubons nauséabonds apparaissent sur tout son corps et son haleine empeste la mort. Pluie de météorites. Les trompettes retentissent une quatrième fois, appelant les étoiles à tomber du ciel, chacune laissant une traînée multicolore derrière elle lorsqu’elle se consume. Choisissez cinq points dans la zone d’effet. Une grande météorite frappe chaque point, explosant dans un rayon de 1 000 m au moment de l’impact. L’explosion inflige 10d6 dégâts à tout ce qui se trouve dans la zone d’effet. Une créature dans la zone doit faire un test de Force avec 2 désavantages. Sur un succès, elle subit simplement la moitié des dégâts tandis que sur un échec, elle est empoisonnée jusqu’à la fin du sort en plus de subir la totalité des dégâts. Guerre. Les trompettes retentissent une cinquième fois pour annoncer le début de la guerre. Chaque créature dans la zone qui a une valeur de Santé de 20 ou moins gagne un montant de Folie égal à sa valeur de Volonté. Toute créature ayant une valeur de Santé supérieure à 20 peut effectuer un test de Volonté avec 2 désavantages. En cas d’échec, elle gagne un montant de Folie égal à sa valeur de Volonté. Une créature rendue démente par cet effet ne fait pas de jet dans le tableau des démences (L’Ombre, p. 35). Au lieu de cela, elle applique automatiquement le résultat Violence et ne peut pas mettre fin à cette démence avant la fin du sort. Mort. Les trompettes retentissent une sixième fois, invitant la mort à rôder dans la zone. Une créature sur quatre dans la zone subit des dégâts égaux à sa Santé. Au MJ de décider quelles créatures meurent. Ruine. Les trompettes retentissent pour la septième et dernière fois, infligeant à chaque structure de la zone des dégâts égaux à sa Santé. Toute créature se trouvant à l’intérieur d’une structure subit un nombre de dégâts égal à 1d6 x le Gabarit de la structure. Une créature qui devrait subir ces dégâts peut effectuer un test de Force avec 2 désavantages et n’en subir que la moitié sur un succès. En outre, toutes les plantes naturelles de la zone se flétrissent et meurent. Toutes les eaux de la zone se transforment en sang. Rien de ce qui sera planté sur ces terres au cours des 5d20 prochaines années ne poussera. Effet secondaire. Lorsque le sort se termine, tous les effets magiques en cours sur vous prennent fin et vous subissez des dégâts égaux à votre Santé. Votre âme, si vous en avez une, se rend auprès de votre divinité protectrice, où vous devez justifier le lancement de ce sort. S’il est justifié, votre âme va en Élysée (Compagnon du Seigneur Démon), où elle reste jusqu’à la fin des temps. Si vos actions sont jugées injustifiées, vous gagnez 20 Corruption et votre âme sombre en Enfer, où vous bénéficiez à jamais des attentions de Diabolus lui-même.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 126
    }
  },
  {
    "id": "phi-transformation-appendice-arme",
    "nom": "Appendice armé",
    "tradition": "transformation",
    "voie": null,
    "type": "attaque",
    "rang": 0,
    "conditions": null,
    "cible": null,
    "zone": null,
    "duree": "1 min",
    "dureeNorm": {
      "type": "minutes",
      "n": 1
    },
    "effet": "L’un de vos membres se transforme en lame qui compte comme une arme naturelle basique dotée de la propriété finesse et inflige 1d6 + 1 dégâts. Vous pouvez substituer la Volonté à l’attribut que vous utiliseriez normalement pour attaquer avec cette arme. Enfin, si le total de votre jet d’attaque est égal ou supérieur à 20 et dépasse le seuil de difficulté d’au moins 5, votre attaque avec l’appendice inflige 1d6 dégâts supplémentaires. Vous pouvez effectuer une attaque avec l’appendice au moment où vous lancez le sort.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 128
    }
  },
  {
    "id": "phi-transformation-cameleon",
    "nom": "Caméléon",
    "tradition": "transformation",
    "voie": null,
    "type": "utilitaire",
    "rang": 0,
    "conditions": null,
    "cible": null,
    "zone": null,
    "duree": "1 h",
    "dureeNorm": {
      "type": "heures",
      "n": 1
    },
    "effet": "Vous modifiez votre apparence physique pour vous fondre dans votre environnement. Pendant la durée du sort, vous faites vos jets pour devenir caché avec 3 avantages.",
    "declenche": "Lorsque vous cessez de vous déplacer, vous pouvez utiliser une action déclenchée pour lancer ce sort. Votre apparence change pour s’adapter à votre environnement. Vous pouvez faire un test d’Agilité avec 3 avantages pour vous cacher sans avoir besoin d’utiliser une action pour le faire et même si vous êtes observé. Lorsque vous cessez d’être caché, le sort prend fin.",
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 128
    }
  },
  {
    "id": "phi-transformation-degeneration",
    "nom": "Dégénération",
    "tradition": "transformation",
    "voie": null,
    "type": "utilitaire",
    "rang": 1,
    "conditions": null,
    "cible": null,
    "zone": null,
    "duree": "1 h",
    "dureeNorm": {
      "type": "heures",
      "n": 1
    },
    "effet": "Vous prenez une apparence bestiale et sauvage, devenant une version plus primitive de votre espèce et restez sous cette forme pendant toute la durée du sort. Votre nouvelle forme présente les avantages et les inconvénients suivants. • Vous effectuez vos jets d’attaque et vos tests d’Agilité et de Force avec 1 avantage. • Vous ignorez les effets du déplacement en terrain difficile lorsque vous grimpez ou nagez. • Vous faites vos jets d’attaque et vos tests d’Intellect et de Volonté avec 2 désavantages. • Vous ne pouvez pas parler.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 128
    }
  },
  {
    "id": "phi-transformation-forme-venimeuse",
    "nom": "Forme venimeuse",
    "tradition": "transformation",
    "voie": null,
    "type": "utilitaire",
    "rang": 1,
    "conditions": null,
    "cible": null,
    "zone": null,
    "duree": "1 h",
    "dureeNorm": {
      "type": "heures",
      "n": 1
    },
    "effet": "Pendant la durée du sort, chaque fois que vous prenez la forme d’un animal suite à l’utilisation d’un sort de Transformation, vous gagnez le trait venimeux (L’Ombre, p. 265) tant que vous êtes sous cette forme.",
    "declenche": null,
    "sacrifice": "Vous pouvez utiliser une action et dépenser une utilisation de ce sort pour lancer le sort forme fluide (L’Ombre, p. 148).",
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 128
    }
  },
  {
    "id": "phi-transformation-forme-de-vase",
    "nom": "Forme de vase",
    "tradition": "transformation",
    "voie": null,
    "type": "utilitaire",
    "rang": 2,
    "conditions": null,
    "cible": null,
    "zone": "Cube d’un mètre d’arête partant d’un point de votre espace",
    "duree": "1 min",
    "dureeNorm": {
      "type": "minutes",
      "n": 1
    },
    "effet": "Vous prenez la forme d’une vase (voir p. 144) occupant la zone et restez sous cette forme pour la durée du sort.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 128
    }
  },
  {
    "id": "phi-transformation-forme-vegetale",
    "nom": "Forme végétale",
    "tradition": "transformation",
    "voie": null,
    "type": "utilitaire",
    "rang": 2,
    "conditions": null,
    "cible": null,
    "zone": "Cube d’un mètre d’arête partant d’un point de votre espace",
    "duree": "1 min",
    "dureeNorm": {
      "type": "minutes",
      "n": 1
    },
    "effet": "Vous prenez la forme d’une plante animée (voir p. 143) occupant la zone et restez sous cette forme pour la durée du sort.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 128
    }
  },
  {
    "id": "phi-transformation-forme-de-grand-felin",
    "nom": "Forme de grand félin",
    "tradition": "transformation",
    "voie": null,
    "type": "utilitaire",
    "rang": 3,
    "conditions": null,
    "cible": null,
    "zone": "Cube de 2 m d’arête partant d’un point de votre espace",
    "duree": "10 min",
    "dureeNorm": {
      "type": "minutes",
      "n": 10
    },
    "effet": "Vous prenez la forme d’un grand félin (L’Ombre, p. 238) occupant la zone et restez sous cette forme pour la durée du sort. Au moment où vous prenez cette nouvelle forme, vous pouvez utiliser ses options d’attaque ou ses attaques spéciales.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 128
    }
  },
  {
    "id": "phi-transformation-forme-d-ours",
    "nom": "Forme d’ours",
    "tradition": "transformation",
    "voie": null,
    "type": "utilitaire",
    "rang": 3,
    "conditions": null,
    "cible": null,
    "zone": "Cube de 3 m d’arête partant d’un point de votre espace",
    "duree": "1 min",
    "dureeNorm": {
      "type": "minutes",
      "n": 1
    },
    "effet": "Vous prenez la forme d’un ours (L’Ombre, p. 253) occupant la zone et restez sous cette forme pour la durée du sort.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 128
    }
  },
  {
    "id": "phi-transformation-animaux-abondants",
    "nom": "Animaux abondants",
    "tradition": "transformation",
    "voie": null,
    "type": "utilitaire",
    "rang": 4,
    "conditions": null,
    "cible": null,
    "zone": null,
    "duree": "1 h",
    "dureeNorm": {
      "type": "heures",
      "n": 1
    },
    "effet": "Votre corps se transforme en un groupe de six petits animaux (L’Ombre, p. 219) qui restent pour la durée du sort. Vous pouvez attribuer à chaque animal l’un des traits suivants : grimpeur, volant ou nageur. Vous contrôlez chaque animal séparément et pouvez percevoir les choses simultanément depuis leurs espaces respectifs. Le sort prend fin si le dernier des six animaux est neutralisé. Vous reprenez alors votre forme normale dans l’espace de cet animal.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 128
    }
  },
  {
    "id": "phi-transformation-mastodonte",
    "nom": "Mastodonte",
    "tradition": "transformation",
    "voie": null,
    "type": "utilitaire",
    "rang": 4,
    "conditions": null,
    "cible": null,
    "zone": null,
    "duree": "1 h",
    "dureeNorm": {
      "type": "heures",
      "n": 1
    },
    "effet": "Condition requise. Vous devez vous trouver dans un espace suffisamment grand pour accueillir une créature de votre Gabarit + 1 (maximum 4). Vous devenez une énorme monstruosité pour la durée du sort. Sous cette forme, vous bénéficiez des avantages et des inconvénients suivants : • Votre Gabarit augmente de 1 (maximum Gabarit 4). • Vous bénéficiez d’un bonus de +40 à la Santé. • Vous effectuez vos jets d’attaque et vos tests de force avec 2 avantages. • Vous effectuez vos jets d’attaque et vos tests d’Agilité avec 1 désavantage. • Vos attaques avec une arme infligent 2d6 dégâts supplémentaires. • Lorsque vous attaquez une créature, celle-ci doit effectuer un test de Volonté. Elle est effrayée pendant 1 min en cas d’échec, ou immunisée contre cet effet de cette utilisation du sort sur un succès.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 129
    }
  },
  {
    "id": "phi-transformation-forme-de-griffon",
    "nom": "Forme de griffon",
    "tradition": "transformation",
    "voie": null,
    "type": "utilitaire",
    "rang": 5,
    "conditions": null,
    "cible": null,
    "zone": "Cube de 2 m d’arête partant d’un point de votre espace",
    "duree": "8 h",
    "dureeNorm": {
      "type": "heures",
      "n": 8
    },
    "effet": "Vous prenez la forme d’un griffon (L’Ombre, p. 239) occupant la zone et restez sous cette forme pour la durée du sort. Sous cette forme, vous bénéficiez d’un bonus de +30 à la Santé et vos attaques infligent 1d6 dégâts supplémentaires.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 129
    }
  },
  {
    "id": "phi-transformation-forme-monstrueuse",
    "nom": "Forme monstrueuse",
    "tradition": "transformation",
    "voie": null,
    "type": "utilitaire",
    "rang": 5,
    "conditions": null,
    "cible": null,
    "zone": "Cube de 3 m d’arête partant d’un point de votre espace",
    "duree": "1 h",
    "dureeNorm": {
      "type": "heures",
      "n": 1
    },
    "effet": "Vous prenez la forme d’un monstre énorme de Gabarit 3 (L’Ombre, p. 248) occupant la zone et restez sous cette forme pour la durée du sort. Sous cette forme, vous avez le trait effrayant (L’Ombre, p. 216).",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 129
    }
  },
  {
    "id": "phi-transformation-forme-de-geant",
    "nom": "Forme de géant",
    "tradition": "transformation",
    "voie": null,
    "type": "utilitaire",
    "rang": 6,
    "conditions": null,
    "cible": null,
    "zone": "Cube de 3 m d’arête partant d’un point de votre espace",
    "duree": "1 min",
    "dureeNorm": {
      "type": "minutes",
      "n": 1
    },
    "effet": "Vous prenez la forme d’un géant de Gabarit 3 (L’Ombre, p. 234) occupant la zone et restez sous cette forme pour la durée du sort. Sous cette forme, vous n’avez pas le trait de stupidité.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 129
    }
  },
  {
    "id": "phi-transformation-metamorphe",
    "nom": "Métamorphe",
    "tradition": "transformation",
    "voie": null,
    "type": "utilitaire",
    "rang": 6,
    "conditions": null,
    "cible": null,
    "zone": "Cube de 3 m d’arête partant d’un point de votre espace",
    "duree": "4 h",
    "dureeNorm": {
      "type": "heures",
      "n": 4
    },
    "effet": "Vous déstabilisez votre forme afin de pouvoir vous transformer facilement en d’autres créatures. Pour la durée du sort, vous pouvez utiliser une action, ou une action déclenchée à votre tour, pour prendre la forme d’un énorme animal, d’un grand animal, d’un animal moyen, d’un petit animal ou d’un animal très petit(L’Ombre, p. 219) occupant la zone ou pour reprendre votre forme normale. Lorsque vous prenez une forme animale, vous pouvez également gagner le trait grimpeur, volant ou nageur. Bien que vous puissiez changer de forme animale librement, votre total de dégâts reste le même pour toutes les formes animales que vous adoptez lorsque vous lancez ce sort. De plus, lorsque vous attaquez, vous pouvez dépenser une utilisation d’un sort de Transformation que vous avez appris. L’attaque inflige 1d6 dégâts supplémentaires par rang du sort dépensé (1d3 pour un sort de rang 0).",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 129
    }
  },
  {
    "id": "phi-transformation-forme-de-vouivre",
    "nom": "Forme de vouivre",
    "tradition": "transformation",
    "voie": null,
    "type": "utilitaire",
    "rang": 7,
    "conditions": null,
    "cible": null,
    "zone": "Cube de 3 m d’arête partant d’un point de votre espace",
    "duree": "1 h",
    "dureeNorm": {
      "type": "heures",
      "n": 1
    },
    "effet": "Vous prenez la forme d’une vouivre (voir p. 144) occupant la zone et restez sous cette forme pour la durée du sort.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 129
    }
  },
  {
    "id": "phi-transformation-forme-de-basilic",
    "nom": "Forme de basilic",
    "tradition": "transformation",
    "voie": null,
    "type": "utilitaire",
    "rang": 8,
    "conditions": null,
    "cible": null,
    "zone": "Cube de 3 m d’arête partant d’un point de votre espace",
    "duree": "4 h",
    "dureeNorm": {
      "type": "heures",
      "n": 4
    },
    "effet": "Vous prenez la forme d’un basilic (L’Ombre, p. 221) occupant la zone et restez sous cette forme pour la durée du sort. Au moment où vous prenez cette nouvelle forme, vous pouvez utiliser l’une de ses options d’attaque et vous résolvez immédiatement l’effet du trait apparence fascinante.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 129
    }
  },
  {
    "id": "phi-transformation-forme-de-dragon",
    "nom": "Forme de dragon",
    "tradition": "transformation",
    "voie": null,
    "type": "utilitaire",
    "rang": 9,
    "conditions": null,
    "cible": null,
    "zone": "Cube de 4 m d’arête partant d’un point de votre espace",
    "duree": "8 h",
    "dureeNorm": {
      "type": "heures",
      "n": 8
    },
    "effet": "Vous prenez la forme d’un dragon de Gabarit 4 (L’Ombre, p. 230) occupant la zone et restez sous cette forme pour la durée du sort. Lorsque vous êtes sous cette forme, chaque fois que vous subissez des dégâts, vous les réduisez de 5.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 129
    }
  },
  {
    "id": "phi-transformation-devenir",
    "nom": "Devenir",
    "tradition": "transformation",
    "voie": null,
    "type": "utilitaire",
    "rang": 10,
    "conditions": null,
    "cible": null,
    "zone": null,
    "duree": "Jusqu’à ce que vous terminiez un repos",
    "dureeNorm": {
      "type": "autre",
      "texte": "Jusqu’à ce que vous terminiez un repos"
    },
    "effet": "Vous assouplissez les limites de votre forme pour pouvoir en adopter une multitude d’autres. Pour la durée du sort, vous pouvez utiliser une action ou une action déclenchée pour prendre la forme de n’importe quelle créature vivante dans votre champ de vision et rester ainsi jusqu’à ce que vous repreniez votre forme normale ou que vous preniez une forme différente. Contrairement aux autres sorts de Transformation, votre total de dégâts reste le même quelle que soit la forme que vous prenez.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 129
    }
  },
  {
    "id": "phi-vie-detruire-la-mort",
    "nom": "Détruire la mort",
    "tradition": "vie",
    "voie": null,
    "type": "attaque",
    "rang": 0,
    "conditions": null,
    "cible": "Une créature à portée courte dans votre champ de vision",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Vous imprégnez la cible d’énergie curative. Si elle est vivante, elle guérit de 1d3 dégâts. S’il s’agit d’un mort-vivant, faites un jet d’attaque de Volonté contre sa Force. Sur un succès, l’énergie curative affaiblit la magie qui soutient l’existence non naturelle de la créature, ce qui inflige à la cible 1d6 + 2 dégâts.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": "La cible subit 1d6 dégâts supplémentaires.",
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 130
    }
  },
  {
    "id": "phi-vie-protection-contre-la-mort",
    "nom": "Protection contre la mort",
    "tradition": "vie",
    "voie": null,
    "type": "utilitaire",
    "rang": 0,
    "conditions": null,
    "cible": "Une créature à votre portée",
    "zone": null,
    "duree": "1 h",
    "dureeNorm": {
      "type": "heures",
      "n": 1
    },
    "effet": "Vous touchez la cible. Pendant toute la durée du sort, chaque fois que la cible effectue un jet de destinée (L’Ombre, p. 40), elle peut lancer un dé supplémentaire et utiliser le résultat le plus élevé.",
    "declenche": "Lorsqu’une créature dans votre champ de vision à portée courte est sur le point de mourir, vous pouvez utiliser une action déclenchée pour lancer ce sort. Elle ne meurt pas, cesse de faire des jets de destinée et devient inconsciente pendant 1d3 heures. À la fin de ce délai, elle guérit de 1 dégâts.",
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 130
    }
  },
  {
    "id": "phi-vie-pic-de-vitalite",
    "nom": "Pic de vitalité",
    "tradition": "vie",
    "voie": null,
    "type": "utilitaire",
    "rang": 1,
    "conditions": null,
    "cible": "Une créature à votre portée",
    "zone": null,
    "duree": "1 min",
    "dureeNorm": {
      "type": "minutes",
      "n": 1
    },
    "effet": "Vous touchez la cible et lui faites guérir un montant de dégâts égal à la moitié de sa vitesse de guérison. Jusqu’à la fin du sort, elle effectue ses jets d’attaque et ses tests avec 1 avantage.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 130
    }
  },
  {
    "id": "phi-vie-vitalite-abondante",
    "nom": "Vitalité abondante",
    "tradition": "vie",
    "voie": null,
    "type": "utilitaire",
    "rang": 1,
    "conditions": null,
    "cible": "Une créature à votre portée",
    "zone": null,
    "duree": "1 h ; voir l’effet",
    "dureeNorm": {
      "type": "autre",
      "texte": "1 h ; voir l’effet"
    },
    "effet": "Vous touchez la cible, l’imprégnant d’une énergie curative qui persiste toute la durée du sort. Chaque fois que la cible soigne des dégâts, elle en soigne 1d3 de plus. Si la cible est blessée, elle guérit immédiatement un montant de dégâts égal à la moitié de sa vitesse de guérison et le sort prend fin.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 130
    }
  },
  {
    "id": "phi-vie-graine-de-vie",
    "nom": "Graine de vie",
    "tradition": "vie",
    "voie": null,
    "type": "utilitaire",
    "rang": 2,
    "conditions": null,
    "cible": "Jusqu’à trois créatures à votre portée",
    "zone": null,
    "duree": "1 h ; voir l’effet",
    "dureeNorm": {
      "type": "autre",
      "texte": "1 h ; voir l’effet"
    },
    "effet": "Vous touchez chaque cible et plantez dans leurs corps une graine de la vie. La graine confère à la cible un bonus de +2d6 à la Santé pendant toute la durée du sort. Si la cible est blessée, elle guérit immédiatement d’un montant de dégâts égal à sa vitesse de guérison et le sort prend fin pour elle.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 130
    }
  },
  {
    "id": "phi-vie-vitalite-accrue",
    "nom": "Vitalité accrue",
    "tradition": "vie",
    "voie": null,
    "type": "utilitaire",
    "rang": 2,
    "conditions": null,
    "cible": "Une créature à votre portée",
    "zone": null,
    "duree": "1 h",
    "dureeNorm": {
      "type": "heures",
      "n": 1
    },
    "effet": "Vous touchez la cible et l’emplissez d’énergie curative. Pendant la durée du sort, la cible bénéficie des avantages suivants : • Elle subit la moitié des dégâts dus à la maladies et au poison. • Elle effectue ses jets pour résister aux afflictions malade et empoisonné ou les supprimer de sa personne avec 2 avantages. • Chaque fois qu’elle fait un jet de destinée (L’Ombre, p. 40), elle peut lancer un dé supplémentaire et utiliser le résultat le plus élevé. • Le sort impose 1 désavantage aux jets d’attaque effectués contre la cible par les esprits et les morts-vivants.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 130
    }
  },
  {
    "id": "phi-vie-eradiquer-les-impuretes",
    "nom": "Éradiquer les impuretés",
    "tradition": "vie",
    "voie": null,
    "type": "attaque",
    "rang": 3,
    "conditions": null,
    "cible": null,
    "zone": "Une sphère de 5 m de rayon centrée sur un point à votre portée",
    "duree": null,
    "dureeNorm": null,
    "effet": "Une énergie curative se répand dans la zone et se dissipe ensuite. Chaque créature morte-vivante dans la zone subit 4d6 dégâts. Une créature qui subit ces dégâts peut effectuer un test de Force. Sur un succès, elle subit la moitié des dégâts seulement. Les créatures contagieuses et venimeuses de la zone perdent la capacité de transmettre des maladies ou du poison par leurs attaques, à moins qu’elles ne réussissent un test de Force avec 1 désavantage. Enfin, les morts-vivants dans la zone doivent réussir un test de Volonté avec 1 désavantage ou être repoussés à 5 m de vous et se trouver incapables de vous approcher dans un rayon de 5 m pendant 1 min. Si une telle créature est déplacée de force à moins de 5 m de vous, elle devient affaiblie jusqu’à ce qu’elle ne soit plus à cette distance.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 130
    }
  },
  {
    "id": "phi-vie-vie-ephemere",
    "nom": "Vie éphémère",
    "tradition": "vie",
    "voie": null,
    "type": "utilitaire",
    "rang": 3,
    "conditions": null,
    "cible": "Une créature morte depuis moins de 7 jours",
    "zone": null,
    "duree": "8 h",
    "dureeNorm": {
      "type": "heures",
      "n": 8
    },
    "effet": "Vous touchez la cible et lui redonnez vie. Elle devient une créature vivante avec une valeur de Santé de 10 et aucun dégât. Elle conserve par ailleurs tous ses talents et traits, ainsi que les sorts qu’elle a appris. Si elle est neutralisée, le sort prend fin. Lorsque le sort prend fin, la cible s’écroule à terre et redevient un cadavre.",
    "declenche": null,
    "sacrifice": "Vous pouvez utiliser une action et dépenser une utilisation de ce sort pour lancer le sort soins modérés (L’Ombre, p. 150).",
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 130
    }
  },
  {
    "id": "phi-vie-guerison-de-masse",
    "nom": "Guérison de masse",
    "tradition": "vie",
    "voie": null,
    "type": "utilitaire",
    "rang": 4,
    "conditions": null,
    "cible": null,
    "zone": "Une sphère de 5 m de rayon centrée sur un point à portée courte.",
    "duree": null,
    "dureeNorm": null,
    "effet": "Vous libérez une vague d’énergie curative dans la zone. Choisissez un nombre quelconque de créatures en son sein. Chaque créature choisie guérit. La quantité de dégâts soignés dépend du nombre de créatures que vous choisissez. Si vous en choisissez une ou deux, elles soignent chacune un montant égal à trois fois leur vitesse de guérison. Si vous en choisissez trois à cinq, elles soignent chacune un montant égal au double de leur vitesse de guérison. Si vous en choisissez six ou plus, elles soignent chacune un montant égal à leur vitesse de guérison.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 130
    }
  },
  {
    "id": "phi-vie-revigorer-le-corps",
    "nom": "Revigorer le corps",
    "tradition": "vie",
    "voie": null,
    "type": "utilitaire",
    "rang": 4,
    "conditions": null,
    "cible": "Une créature à votre portée",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Vous touchez la cible et lui faites guérir un montant de dégâts égal à sa vitesse de guérison. Si vous vous concentrez ensuite pendant 1 min et maintenez le contact pendant toute cette durée, vous restaurez un membre, un organe ou une extrémité qu’elle a perdu.",
    "declenche": null,
    "sacrifice": "Vous pouvez utiliser une action et dépenser une utilisation de ce sort pour lancer le sort soins majeurs (L’Ombre, p. 150).",
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 130
    }
  },
  {
    "id": "phi-vie-mettre-fin-a-la-souffrance",
    "nom": "Mettre fin à la souffrance",
    "tradition": "vie",
    "voie": null,
    "type": "utilitaire",
    "rang": 5,
    "conditions": null,
    "cible": "Une créature à votre portée",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Vous touchez la cible et lui faites guérir un montant de dégâts égal au double de sa vitesse de guérison. De plus, vous la débarrassez des afflictions suivantes : aveuglé, charmé, contraint, étourdi, assourdi, malade, fatigué, effrayé, affaibli, empoisonné, stupéfait.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 131
    }
  },
  {
    "id": "phi-vie-revigorer",
    "nom": "Revigorer",
    "tradition": "vie",
    "voie": null,
    "type": "utilitaire",
    "rang": 5,
    "conditions": null,
    "cible": "Une créature à votre portée",
    "zone": null,
    "duree": "1 h",
    "dureeNorm": {
      "type": "heures",
      "n": 1
    },
    "effet": "Vous touchez la cible et l’imprégnez d’énergie vitale. Elle guérit de tous ses dégâts. Ensuite, jusqu’à la fin du sort, elle effectue ses jets d’attaque et ses tests avec 2 avantages.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 131
    }
  },
  {
    "id": "phi-vie-guerir-l-ame",
    "nom": "Guérir l’âme",
    "tradition": "vie",
    "voie": null,
    "type": "attaque",
    "rang": 6,
    "conditions": null,
    "cible": "Une créature avec au moins 1 Corruption située à votre portée",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Vous touchez la cible. Si vous vous concentrez pendant 1 min pendant laquelle vous restez en contact avec la cible, faites un jet d’attaque de Volonté contre la Volonté de la cible. Sur un succès, vous lui retirez 1 Corruption. Ensuite, lancez un d6. Sur un 1, elle reçoit 1d6 Folie. Sur un 6, elle se débarrasse d’une marque de ténèbres qui l’affecte, si elle en a. Sur un autre résultat, il ne se passe rien.",
    "declenche": null,
    "sacrifice": "Vous pouvez utiliser une action et dépenser une utilisation de ce sort pour effectuer un jet d’attaque de Volonté contre la Volonté d’un esprit dans votre champ de vision à portée moyenne. Sur un succès, il subit 10d6 dégâts. Si cela le neutralise, il est renvoyé à sa place, soit au Royaume des morts, soit en Enfer.",
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 131
    }
  },
  {
    "id": "phi-vie-tout-guerir",
    "nom": "Tout guérir",
    "tradition": "vie",
    "voie": null,
    "type": "utilitaire",
    "rang": 6,
    "conditions": null,
    "cible": null,
    "zone": "Une sphère de 20 m de rayon centrée sur un point à votre portée",
    "duree": null,
    "dureeNorm": null,
    "effet": "Une douce lumière s’échappe de vous et imprègne les créatures qui vous entourent. Chaque créature située à moins de 1 m de vous guérit de tous ses dégâts. Chaque créature à portée courte guérit d’un montant de dégâts égal au double de sa vitesse de guérison. Chaque créature au-delà d’une portée courte guérit d’un montant de dégâts égal à sa vitesse de guérison. Effet secondaire. Effectuez un test de Force avec 3 désavantages. Sur un échec, vous êtes fatigué pendant 1 h.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 131
    }
  },
  {
    "id": "phi-vie-maison-des-soins",
    "nom": "Maison des soins",
    "tradition": "vie",
    "voie": null,
    "type": "utilitaire",
    "rang": 7,
    "conditions": null,
    "cible": null,
    "zone": "Cube, jusqu’à 20 m d’arête, partant d’un point à votre portée",
    "duree": "8 h",
    "dureeNorm": {
      "type": "heures",
      "n": 8
    },
    "effet": "Lorsque vous lancez ce sort, vous devez vous concentrer pendant 1 h. Lorsque vous avez terminé, une structure scintillante et intangible faite de lumière remplit la zone, l’inondant d’énergies curatives qui demeurent pendant toute la durée du sort. Vous décidez de l’apparence de cette structure. Lorsqu’une créature se repose à l’intérieur de la maison des soins, elle guérit de 1d6 dégâts par heure complète de repos. Si elle se repose pendant 8 h, elle se débarrasse également des afflictions malade et empoisonné et récupère les membres, les doigts et les organes éventuellement perdus. De plus, les cicatrices et les imperfections de la créature s’estompent jusqu’à disparaître. Effet secondaire. Effectuez un test de Volonté avec 3 désavantages. En cas d’échec, vous êtes fatigué et subissez un malus de –1d6 à la Puissance qui dure 1 semaine et 1 jour.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 131
    }
  },
  {
    "id": "phi-vie-ressusciter-les-morts",
    "nom": "Ressusciter les morts",
    "tradition": "vie",
    "voie": null,
    "type": "utilitaire",
    "rang": 8,
    "conditions": null,
    "cible": null,
    "zone": "Une sphère de 5 m de rayon centrée sur un point à votre portée",
    "duree": null,
    "dureeNorm": null,
    "effet": "Chaque créature de la zone morte depuis moins de 7 jours revient à la vie. Si l’âme de la créature réside au Royaume des morts, elle retourne dans son corps et la créature est ramenée à la vie. Elle guérit de tous ses dégâts, mais elle est fatiguée jusqu’à ce qu’elle termine un repos. Si l’âme de la créature se trouve en Enfer, faites un jet de Volonté avec un nombre de désavantages égal à sa valeur de Corruption. Sur un succès, vous lui redonnez vie comme décrit ci-dessus. Sur un échec, les diables en possession de l’âme refusent de la libérer et la créature ne peut être ramenée à la vie par quelque moyen que ce soit. Les restes d’un élémentaire et le cadavre d’une fée ou d’une créature immortelle situés dans la zone reviennent à la vie comme si leur âme résidait au Royaume des morts. Effet secondaire. Effectuez un test de Volonté avec 4 désavantages. En cas d’échec, vous subissez des dégâts égaux à votre Santé et vous mourez, échangeant votre âme contre celles que vous avez ramenées dans leur corps.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 131
    }
  },
  {
    "id": "phi-vie-des-cendres-aux-cendres",
    "nom": "Des cendres aux cendres",
    "tradition": "vie",
    "voie": null,
    "type": "attaque",
    "rang": 9,
    "conditions": null,
    "cible": null,
    "zone": "Sphère d’un rayon de 1,5 km centrée sur un point à votre portée",
    "duree": null,
    "dureeNorm": null,
    "effet": "Vous libérez un flot d’énergie curative qui se répand dans la zone d’effet. Chaque créature vivante dans la zone guérit de tous ses dégâts. Tous les esprits de la zone dont la valeur de Santé est inférieure ou égale à 100 se dissipent et retournent au Royaume des morts ou en Enfer. Chaque mort-vivant de la zone dont la valeur de Santé est inférieure ou égale à 100 subit des dégâts égaux à sa Santé. Effet secondaire. Effectuez un test de Force avec 4 désavantages. En cas d’échec, vous subissez 8d6 dégâts et êtes fatigué jusqu’à ce que vous terminiez un repos.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 131
    }
  },
  {
    "id": "phi-vie-deuxieme-vie",
    "nom": "Deuxième vie",
    "tradition": "vie",
    "voie": null,
    "type": "utilitaire",
    "rang": 10,
    "conditions": null,
    "cible": "Une créature vivante ou morte situé à votre portée",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Vous touchez la cible. Vous devez alors vous concentrer pendant 1 h, au cours de laquelle vous devez maintenir le contact avec elle. Lorsque vous terminez, une cible vivante guérit de tous ses dégâts, supprime toute Folie, toute Corruption et toute marque de ténèbres, perd toutes ses afflictions, se voit retirer toute blessure permanente et lève toutes ses malédictions. Les effets du vieillissement sont neutralisés de sorte qu’elle devient un jeune adulte. Une créature morte est ramenée à la vie, apparaissant telle qu’elle était à l’instant de sa mort et guérit de tous les dégâts qu’elle a subis. Effet secondaire. Effectuez un test de Force avec 5 désavantages. Sur un échec, vous subissez des dégâts égaux à votre Santé, échangeant votre vie contre celle que vous avez offerte.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "PHI",
      "page": 131
    }
  }
]);
