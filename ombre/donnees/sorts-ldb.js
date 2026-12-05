// Fichier généré par `node tools/ombre/extraire-sorts.mjs` — ne pas éditer à la main.
// Sorts du livre de base (LDB) de L'Ombre du Seigneur Démon, extraits de 1173_osd_01_ombre_seigneur_demon_web_v1.txt
// (8 sorts de voies p. 56-96, 341 sorts des 31 traditions p. 115-150 ; page imprimée = page PDF - 2).
export const SORTS_LDB = Object.freeze([
  {
    "id": "magicien-perception-de-la-magie",
    "nom": "Perception de la magie",
    "tradition": null,
    "voie": "magicien",
    "type": "utilitaire",
    "rang": 0,
    "conditions": null,
    "cible": null,
    "zone": "Une sphère de 5 m de rayon centrée sur un point de votre espace.",
    "duree": null,
    "dureeNorm": null,
    "effet": "Vous savez s’il y a des effets magiques actifs dans la zone et d’où ils proviennent.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "LDB",
      "page": 56
    }
  },
  {
    "id": "sorcelieur-arme-sorceliee",
    "nom": "Arme sorceliée",
    "tradition": null,
    "voie": "sorcelieur",
    "type": "utilitaire",
    "rang": 0,
    "conditions": null,
    "cible": null,
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Vous touchez une arme à portée de votre allonge et vous l’imprégnez d’énergie magique pendant 4 h. Jusqu’à la fin du sort, vous gagnez les avantages suivants avec l’arme affectée. • L’arme est considérée comme votre focale. • Vos jets d’attaques avec cette arme bénéficient de 1 avantage. • Si l’arme est à une distance maximale de 1 500 m de vous, vous pouvez utiliser une action pour la téléporter dans votre main ou à vos pieds si vous avez les mains prises. • Vous pouvez utiliser une action pour toucher l’arme affectée et annuler tous les dégâts qu’elle a subis même si elle a été détruite tant que vous avez au moins un morceau d’elle.",
    "declenche": null,
    "sacrifice": "Vous pouvez utiliser une action déclenchée pour dépenser une utilisation d’un sort. Jusqu’à la fin du round, vos attaques avec cette arme infligent des dégâts supplémentaires égaux à votre Puissance.",
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "LDB",
      "page": 74
    }
  },
  {
    "id": "sorcier-flammes-ensorcelees",
    "nom": "Flammes ensorcelées",
    "tradition": null,
    "voie": "sorcier",
    "type": "attaque",
    "rang": 1,
    "conditions": null,
    "cible": null,
    "zone": null,
    "duree": "Concentration, jusqu’à 1 min",
    "dureeNorm": {
      "type": "concentration",
      "max": "jusqu’à 1 min"
    },
    "effet": "Pendant toute la durée de ce sort, vous devenez invisible et une sphère de flammes vertes apparaît centrée sur un point à portée de votre allonge. Quand l’effet se termine, vous vous téléportez sur un espace libre de votre choix dans un rayon de 1 m autour de la boule de flammes. Quand vous lancez ce sort, et à chaque fois que vous utilisez une action pour vous concentrer dessus, vous pouvez la déplacer de 10 m et attaquer une créature située à 1 m d’elle. Effectuez un jet d’attaque d’Intellect ou de Volonté contre l’Agilité de la cible. En cas de succès, elle subit 2d6 dégâts.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": "La cible subit 1d6 dégâts supplémentaires.",
    "aura": null,
    "source": {
      "livre": "LDB",
      "page": 75,
      "complementImage": true
    }
  },
  {
    "id": "exorciste-exorcisme",
    "nom": "Exorcisme",
    "tradition": null,
    "voie": "exorciste",
    "type": "attaque",
    "rang": 1,
    "conditions": null,
    "cible": "Une créature charmée, contrainte, effrayée ou possédée jusqu’à portée courte.",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Si la cible était charmée, contrainte ou effrayée, vous la débarrassez de cette affliction. Si la cible est possédée, vous devez vous concentrer pendant 1 min, durée pendant laquelle la cible doit demeurer à portée, puis vous effectuez un jet d’attaque de Volonté contre la Volonté de la créature qui la possède. Si vous obtenez un succès, la possession se termine et la créature qui possédait la cible apparaît dans un espace dégagé jusqu’à portée courte en étant étourdie pendant 1 round.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": "La créature ayant possédé la cible est à la place stupéfaite pendant 1 round.",
    "aura": null,
    "source": {
      "livre": "LDB",
      "page": 86
    }
  },
  {
    "id": "necromancien-commander-les-morts-vivants",
    "nom": "Commander les morts-vivants",
    "tradition": null,
    "voie": "necromancien",
    "type": "attaque",
    "rang": 1,
    "conditions": null,
    "cible": "Une créature morte-vivante jusqu’à portée courte",
    "zone": null,
    "duree": "1 min",
    "dureeNorm": {
      "type": "minutes",
      "n": 1
    },
    "effet": "Effectuez un jet d’attaque d’Intellect contre la Volonté de la cible. En cas de succès, la cible est contrainte pendant la durée du sort.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": "Vous regagnez une utilisation de ce sort.",
    "aura": null,
    "source": {
      "livre": "LDB",
      "page": 93
    }
  },
  {
    "id": "technomancien-animation-d-objet",
    "nom": "Animation d’objet",
    "tradition": null,
    "voie": "technomancien",
    "type": "utilitaire",
    "rang": 1,
    "conditions": null,
    "cible": "Un objet de Gabarit 2 ou inférieur jusqu’à portée courte.",
    "zone": null,
    "duree": "1 min",
    "dureeNorm": {
      "type": "minutes",
      "n": 1
    },
    "effet": "Pendant la durée du sort, la cible devient une créature artificielle contrainte. Elle ne change pas de Gabarit. Si elle était rivée au sol, sa Vitesse est de 0.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "LDB",
      "page": 96
    }
  },
  {
    "id": "templier-temple-consacre",
    "nom": "Temple consacré",
    "tradition": null,
    "voie": "templier",
    "type": "utilitaire",
    "rang": 0,
    "conditions": null,
    "cible": null,
    "zone": "Une sphère de 5 m de rayon centrée sur un point à portée de votre allonge. Si le point désigné est une idole, un autel ou un sanctuaire en lien avec votre religion, le rayon est augmenté à 10 m.",
    "duree": "1 min ou jusqu’à ce que vous quittiez la zone",
    "dureeNorm": {
      "type": "autre",
      "texte": "1 min ou jusqu’à ce que vous quittiez la zone"
    },
    "effet": "La zone est imprégnée d’une puissance sanctifiée pendant toute la durée du sort. Quand une créature pénètre dans la zone à partir de l’extérieur, vous pouvez utiliser une action déclenchée pour vous déplacer à votre Vitesse vers elle et l’attaquer avec votre arme. En cas de succès, la cible est immobilisée pendant 1 round.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "LDB",
      "page": 96
    }
  },
  {
    "id": "tenebriste-forme-d-ombre",
    "nom": "Forme d’ombre",
    "tradition": null,
    "voie": "tenebriste",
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
    "effet": "Vous prenez une apparence ténébreuse et indistincte pendant la durée du sort en gagnant les avantages suivants. • Les créatures attaquant votre Défense ou votre Agilité effectuent leurs jets d’attaque avec 1 désavantage et, si elles ratent, vous pouvez utiliser une action déclenchée pour vous déplacer à votre Vitesse. Ce déplacement ne déclenche pas d’attaques gratuites. • Vous êtes invisible tant que vous êtes dans des zones obscurcies par les ombres et les ténèbres. • Vous pouvez vous déplacer à travers des espaces occupés par d’autres créatures.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "LDB",
      "page": 96
    }
  },
  {
    "id": "air-brise",
    "nom": "Brise",
    "tradition": "air",
    "voie": null,
    "type": "utilitaire",
    "rang": 0,
    "conditions": null,
    "cible": null,
    "zone": "Une sphère de 2 m de rayon centrée sur un point à portée de votre allonge.",
    "duree": "1 min",
    "dureeNorm": {
      "type": "minutes",
      "n": 1
    },
    "effet": "Vous créez une légère brise dans la zone d’effet qui se déplace avec vous pendant la durée du sort. La brise éloigne les odeurs et la poussière, disperse les objets les plus légers comme le papier, éteint les bougies et fait danser et vaciller les plus grandes flammes. Les créatures dans la zone d’effet qui vous attaquent avec des armes de jet ou à distance effectuent leurs jets d’attaque avec 1 désavantage.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": {
      "rayonM": 2,
      "familles": [
        "zone"
      ],
      "suit": true
    },
    "source": {
      "livre": "LDB",
      "page": 115
    }
  },
  {
    "id": "air-rafale",
    "nom": "Rafale",
    "tradition": "air",
    "voie": null,
    "type": "attaque",
    "rang": 0,
    "conditions": null,
    "cible": "Une créature ou un objet à portée courte.",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "La cible est affectée par un vent puissant. Faites un jet d’attaque de Volonté contre la Force de la cible. En cas de succès, elle est repoussée et s’éloigne de vous de 1d6 mètres.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": "La cible tombe à terre à la fin de ce déplacement.",
    "aura": null,
    "source": {
      "livre": "LDB",
      "page": 115
    }
  },
  {
    "id": "air-bourrasque",
    "nom": "Bourrasque",
    "tradition": "air",
    "voie": null,
    "type": "attaque",
    "rang": 1,
    "conditions": null,
    "cible": null,
    "zone": "Un cône de 3 m de long ayant pour origine un point situé à portée courte.",
    "duree": null,
    "dureeNorm": null,
    "effet": "Un vent rugissant disperse les vapeurs, le brouillard, la fumée et les gaz dans la zone d’effet. Les flammes non protégées sont soufflées et les objets légers sont repoussés jusqu’aux limites les plus proches de la zone. Chaque créature dans la zone d’effet doit réussir un test de Force ou être déplacée de 1d6 mètres en s’éloignant du point d’origine. Les créatures volantes effectuent ce jet avec 1 désavantage.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "LDB",
      "page": 115
    }
  },
  {
    "id": "air-depecage",
    "nom": "Dépeçage",
    "tradition": "air",
    "voie": null,
    "type": "attaque",
    "rang": 1,
    "conditions": null,
    "cible": "Une créature ou un objet à portée courte.",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Le vent charrie des gravillons qui écharpent votre cible. Faites un jet d’attaque de Volonté contre la Force de la cible. En cas de succès, elle subit 2d6 + 3 dégâts. Une créature vivante neutralisée par ces dégâts meurt instantanément, sa chair (si elle en a) ayant été arrachée de ses os.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": "La cible subit 2d6 dégâts supplémentaires.",
    "aura": null,
    "source": {
      "livre": "LDB",
      "page": 115
    }
  },
  {
    "id": "air-vol-plane",
    "nom": "Vol plané",
    "tradition": "air",
    "voie": null,
    "type": "utilitaire",
    "rang": 1,
    "conditions": null,
    "cible": "Une créature à portée longue",
    "zone": null,
    "duree": "1 min",
    "dureeNorm": {
      "type": "minutes",
      "n": 1
    },
    "effet": "Vous utilisez une action déclenchée pour lancer ce sort quand vous voyez la cible tomber. Pendant la durée de l’effet, la cible ne subit aucun dégât après une chute. Si elle continue à tomber après la fin de l’effet, elle subit des dégâts en se basant sur sa nouvelle hauteur de chute.",
    "declenche": "Vous utilisez une action déclenchée pour lancer ce sort quand vous voyez la cible tomber. Pendant la durée de l’effet, la cible ne subit aucun dégât après une chute. Si elle continue à tomber après la fin de l’effet, elle subit des dégâts en se basant sur sa nouvelle hauteur de chute.",
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "LDB",
      "page": 115
    }
  },
  {
    "id": "air-air-immobile",
    "nom": "Air immobile",
    "tradition": "air",
    "voie": null,
    "type": "utilitaire",
    "rang": 2,
    "conditions": null,
    "cible": null,
    "zone": "Une sphère de 4 m de rayon centrée sur un point situé jusqu’à portée moyenne.",
    "duree": "1 h",
    "dureeNorm": {
      "type": "heures",
      "n": 1
    },
    "effet": "Pendant la durée de l’effet, aucun son ne peut pénétrer ou sortir de la zone d’effet. Les créatures dans la zone sont assourdies et sont immunisées contre les attaques basées sur le son comme le sort coup de tonnerre par exemple.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "LDB",
      "page": 115
    }
  },
  {
    "id": "air-coup-de-tonnerre",
    "nom": "Coup de tonnerre",
    "tradition": "air",
    "voie": null,
    "type": "attaque",
    "rang": 2,
    "conditions": null,
    "cible": null,
    "zone": "Une sphère de 10 m de rayon centrée sur un point situé jusqu’à portée moyenne.",
    "duree": null,
    "dureeNorm": null,
    "effet": "Une vague de sons assourdissants se propage à partir du centre de la zone infligeant 1d6 + 1 dégâts à tout ce qui s’y trouve. Chaque créature dans la zone doit effectuer un test de Force et, en cas de réussite, ne subit que la moitié des dégâts. En cas d’échec, une créature est assourdie pendant 1 min.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "LDB",
      "page": 115
    }
  },
  {
    "id": "air-don-du-vol",
    "nom": "Don du vol",
    "tradition": "air",
    "voie": null,
    "type": "utilitaire",
    "rang": 3,
    "conditions": null,
    "cible": "Une créature à portée de votre allonge",
    "zone": null,
    "duree": "1 h",
    "dureeNorm": {
      "type": "heures",
      "n": 1
    },
    "effet": "Vous touchez une cible. Elle peut voler à sa Vitesse normale pendant la durée de l’effet.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "LDB",
      "page": 116
    }
  },
  {
    "id": "alteration-apparence-trouble",
    "nom": "Apparence trouble",
    "tradition": "alteration",
    "voie": null,
    "type": "utilitaire",
    "rang": 0,
    "conditions": null,
    "cible": "Une créature à portée de votre allonge",
    "zone": null,
    "duree": "1 min",
    "dureeNorm": {
      "type": "minutes",
      "n": 1
    },
    "effet": "Vous touchez une cible qui devient indistincte. Pour la durée du sort, quand la cible tente de se cacher, elle effectue le test d’Agilité avec 1 avantage et les créatures qui peuvent la voir et attaquer sa Défense ou son Agilité effectuent leurs jets d’attaque avec 1 désavantage.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "LDB",
      "page": 116
    }
  },
  {
    "id": "air-projection",
    "nom": "Projection",
    "tradition": "air",
    "voie": null,
    "type": "attaque",
    "rang": 3,
    "conditions": null,
    "cible": null,
    "zone": "Un cylindre de 4 m de hauteur avec un rayon de 4 m centré sur un point jusqu’à portée longue.",
    "duree": null,
    "dureeNorm": null,
    "effet": "Une puissante rafale de vent jaillit du point d’origine. Chaque créature dans la zone d’effet doit effectuer un test de Force ; les créatures de Gabarit 1 ou inférieur effectuent ce jet avec 1 désavantage. Une créature qui échoue tombe à terre et elle est déplacée de 5d6 mètres en s’éloignant du point d’origine. Si elle rencontre une surface solide avant d’avoir parcouru toute la distance, la surface percutée et la créature subissent chacune 1d6 dégâts plus 1d6 dégâts supplémentaires par 5 m restant à parcourir (arrondit à l’inférieur).",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "LDB",
      "page": 116
    }
  },
  {
    "id": "air-invocation-d-un-cyclone",
    "nom": "Invocation d’un cyclone",
    "tradition": "air",
    "voie": null,
    "type": "attaque",
    "rang": 4,
    "conditions": null,
    "cible": null,
    "zone": "Une ligne de 20 m de long, 10 m de hauteur et 2 m de large ayant pour origine un point situé jusqu’à portée longue.",
    "duree": null,
    "dureeNorm": null,
    "effet": "Un puissant tourbillon d’air apparaît à une extrémité de la zone d’effet et se déplace tout le long en infligeant 3d6 dégâts à tout ce qui se trouve dans les espaces qu’il traverse. Tout objet non sécurisé endommagé de cette manière est déplacé de 1d6 mètres dans la direction de votre choix. Toute créature qui subit des dégâts de cette manière doit faire un test de Force. En cas d’échec, elle est déplacée de 1d6 mètres dans la direction de votre choix et tombe à terre. En cas de succès, elle subit juste la moitié des dégâts.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "LDB",
      "page": 116
    }
  },
  {
    "id": "alteration-comprehension",
    "nom": "Compréhension",
    "tradition": "alteration",
    "voie": null,
    "type": "utilitaire",
    "rang": 0,
    "conditions": null,
    "cible": "Une créature à portée de votre allonge",
    "zone": null,
    "duree": "Concentration, jusqu’à 1 min",
    "dureeNorm": {
      "type": "concentration",
      "max": "jusqu’à 1 min"
    },
    "effet": "Vous touchez une cible. Si elle connaît au moins un langage, que vous parliez ou non la même langue, vous pouvez communiquer avec elle pendant la durée de l’effet tant que vous maintenez un contact physique avec elle.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "LDB",
      "page": 116
    }
  },
  {
    "id": "alteration-adaptation-sous-marine",
    "nom": "Adaptation sous-marine",
    "tradition": "alteration",
    "voie": null,
    "type": "utilitaire",
    "rang": 1,
    "conditions": null,
    "cible": "Une créature à portée de votre allonge",
    "zone": null,
    "duree": "1 h",
    "dureeNorm": {
      "type": "heures",
      "n": 1
    },
    "effet": "Vous touchez une cible. Pendant la durée de l’effet, elle peut respirer dans l’eau aussi facilement qu’elle respire de l’air, se déplacer à sa pleine Vitesse en nageant et n’a jamais besoin d’effectuer un test pour nager.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "LDB",
      "page": 116
    }
  },
  {
    "id": "alteration-escalade-arachneenne",
    "nom": "Escalade arachnéenne",
    "tradition": "alteration",
    "voie": null,
    "type": "utilitaire",
    "rang": 1,
    "conditions": null,
    "cible": "Une créature à portée de votre allonge",
    "zone": null,
    "duree": "1 h",
    "dureeNorm": {
      "type": "heures",
      "n": 1
    },
    "effet": "Vous touchez une cible. Pendant la durée de l’effet, elle peut se déplacer à sa Vitesse sur les murs, les plafonds et les surplombs et elle n’a jamais à effectuer de test pour escalader.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "LDB",
      "page": 116
    }
  },
  {
    "id": "air-lier-un-genie-des-vents",
    "nom": "Lier un génie des vents",
    "tradition": "air",
    "voie": null,
    "type": "utilitaire",
    "rang": 5,
    "conditions": null,
    "cible": "Un cube d’air de 2 m de côté, ayant pour origine un point jusqu’à portée longue.",
    "zone": null,
    "duree": "1 min",
    "dureeNorm": {
      "type": "minutes",
      "n": 1
    },
    "effet": "À la fin du round durant lequel vous avez lancé ce sort, le cube ciblé devient un génie des vents de Gabarit 2. Vous ne pouvez pas révoquer volontairement ce sort. Quand le génie apparaît, effectuez un jet d’attaque de Volonté contre sa Volonté. En cas de réussite, le génie est contraint, pendant la durée de l’effet. En cas d’échec, il est hostile.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "LDB",
      "page": 116
    }
  },
  {
    "id": "alteration-sens-amplifies",
    "nom": "Sens amplifiés",
    "tradition": "alteration",
    "voie": null,
    "type": "utilitaire",
    "rang": 1,
    "conditions": null,
    "cible": "Une créature à portée de votre allonge",
    "zone": null,
    "duree": "1 h",
    "dureeNorm": {
      "type": "heures",
      "n": 1
    },
    "effet": "Vous touchez une cible. Pendant la durée de l’effet, elle gagne un bonus de +5 en Perception et peut voir dans des zones obscurcies par les ombres ou les ténèbres comme si elles étaient éclairées ; cependant, elle effectue ses tests avec 1 désavantage pour résister aux afflictions aveuglé ou assourdi.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "LDB",
      "page": 116
    }
  },
  {
    "id": "alteration-attribut-renforce",
    "nom": "Attribut renforcé",
    "tradition": "alteration",
    "voie": null,
    "type": "utilitaire",
    "rang": 2,
    "conditions": null,
    "cible": "Une créature à portée de votre allonge",
    "zone": null,
    "duree": "1 min",
    "dureeNorm": {
      "type": "minutes",
      "n": 1
    },
    "effet": "Vous touchez une cible. Choisissez la Force, l’Agilité, l’Intellect ou la Volonté. Pendant la durée de l’effet, quand la cible effectue un jet d’attaque ou un test avec l’attribut choisi, elle effectue ce jet avec 1 avantage.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "LDB",
      "page": 116
    }
  },
  {
    "id": "alteration-defense-renforcee",
    "nom": "Défense renforcée",
    "tradition": "alteration",
    "voie": null,
    "type": "utilitaire",
    "rang": 2,
    "conditions": null,
    "cible": "Une créature à portée de votre allonge",
    "zone": null,
    "duree": "1 min",
    "dureeNorm": {
      "type": "minutes",
      "n": 1
    },
    "effet": "Vous touchez une cible. Pendant la durée de l’effet, la cible gagne un bonus de +5 en Santé et les jets d’attaque contre elle sont effectués avec 1 désavantage.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "LDB",
      "page": 116
    }
  },
  {
    "id": "alteration-modification-du-gabarit",
    "nom": "Modification du gabarit",
    "tradition": "alteration",
    "voie": null,
    "type": "utilitaire",
    "rang": 3,
    "conditions": null,
    "cible": "Une créature à portée de votre allonge",
    "zone": null,
    "duree": "1 min",
    "dureeNorm": {
      "type": "minutes",
      "n": 1
    },
    "effet": "Vous touchez une cible qui rapetisse ou grandit et conserve son nouveau Gabarit pendant la durée de l’effet. Tout ce qu’elle porte sur elle grandit ou rapetisse pour s’adapter à sa nouvelle forme mais si elle lâche un de ces objets il reprend immédiatement sa taille normale. Si la cible grandit, son Gabarit est doublé et elle gagne un bonus de +10 en Santé. Ses attaques avec des armes\ninfligent 1d6 dégâts supplémentaires si son nouveau Gabarit est de 3 ou moins ou 2d6 dégâts supplémentaires si son nouveau Gabarit est de 4 ou plus. Si l’espace occupé par la cible n’est pas assez grand pour son nouveau Gabarit, elle subit 5d6 dégâts et l’effet se termine immédiatement. Si la cible rapetisse, son Gabarit est réduit de moitié. Elle inflige la moitié des dégâts avec ses attaques avec des armes, effectue ses jets d’attaque et ses tests de Force avec 1 désavantage et ses jets d’attaque et ses tests d’Agilité avec 1 avantage.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "LDB",
      "page": 116
    }
  },
  {
    "id": "alteration-regeneration",
    "nom": "Régénération",
    "tradition": "alteration",
    "voie": null,
    "type": "utilitaire",
    "rang": 3,
    "conditions": null,
    "cible": "Une créature vivante à portée de votre allonge",
    "zone": null,
    "duree": "1 min",
    "dureeNorm": {
      "type": "minutes",
      "n": 1
    },
    "effet": "Vous touchez une cible. À la fin de chaque round pendant la durée de l’effet, la cible soigne des dégâts égaux à la moitié de sa vitesse de guérison.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "LDB",
      "page": 117
    }
  },
  {
    "id": "alteration-malleabilite",
    "nom": "Malléabilité",
    "tradition": "alteration",
    "voie": null,
    "type": "utilitaire",
    "rang": 4,
    "conditions": null,
    "cible": "Une créature à portée de votre allonge",
    "zone": null,
    "duree": "1 h",
    "dureeNorm": {
      "type": "heures",
      "n": 1
    },
    "effet": "Vous touchez une cible. Pendant la durée de l’effet, elle peut se déplacer à pleine Vitesse sur les terrains difficiles, traverser des espaces occupés par d’autres créatures quel que soit leur Gabarit et franchir librement des ouvertures d’au moins 2,5 cm de large. De plus, pendant la durée de l’effet, la cible ne peut tomber à terre et elle est immunisée contre les afflictions saisi, immobilisé et ralenti.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "LDB",
      "page": 117
    }
  },
  {
    "id": "arcanique-bouclier-arcanique",
    "nom": "Bouclier arcanique",
    "tradition": "arcanique",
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
    "effet": "Pendant la durée du sort, une barrière d’énergie vous protège, imposant 1 désavantage aux jets d’attaque contre votre Défense ou votre Agilité.",
    "declenche": "Quand une créature effectue un jet d’attaque contre votre Défense ou votre Agilité, vous pouvez utiliser une action déclenchée pour lancer ce sort. La créature ayant déclenché l’effet effectue son jet d’attaque avec 3 désavantages puis l’effet se termine.",
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "LDB",
      "page": 117
    }
  },
  {
    "id": "arcanique-flechettes-infaillibles",
    "nom": "Fléchettes infaillibles",
    "tradition": "arcanique",
    "voie": null,
    "type": "attaque",
    "rang": 1,
    "conditions": null,
    "cible": "Jusqu’à trois créatures ou objets jusqu’à portée longue.",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Vous projetez du bout des doigts sept fléchettes magiques que vous répartissez comme vous le souhaitez entre différentes cibles. Chaque fléchette touche automatiquement tant qu’il n’y a aucun obstacle entre vous et la cible. Une cible subit 1 dégât par fléchette qui la touche.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "LDB",
      "page": 117
    }
  },
  {
    "id": "arcanique-vision-arcanique",
    "nom": "Vision arcanique",
    "tradition": "arcanique",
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
    "effet": "Pour la durée du sort, vous voyez une aura autour des créatures, des objets et des zones affectées par la magie. À la discrétion du MJ, vous pouvez aussi connaître la tradition à laquelle appartient cette magie.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "LDB",
      "page": 117
    }
  },
  {
    "id": "alteration-eveil-du-potentiel",
    "nom": "Éveil du potentiel",
    "tradition": "alteration",
    "voie": null,
    "type": "utilitaire",
    "rang": 5,
    "conditions": null,
    "cible": "Une créature à portée de votre allonge",
    "zone": null,
    "duree": "1 h",
    "dureeNorm": {
      "type": "heures",
      "n": 1
    },
    "effet": "Vous touchez une cible. Choisissez entre la Force, l’Agilité, l’Intellect ou la Volonté et lancez 1d6. Pendant la durée du sort, la cible gagne un bonus à l’attribut choisi égal au résultat obtenu sans pouvoir dépasser la valeur maximale de 20. Cette augmentation affecte également toutes les caractéristiques associées à l’attribut.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "LDB",
      "page": 117
    }
  },
  {
    "id": "arcanique-armure-arcanique",
    "nom": "Armure arcanique",
    "tradition": "arcanique",
    "voie": null,
    "type": "utilitaire",
    "rang": 0,
    "conditions": "Vous ne devez pas porter d’armure.",
    "cible": null,
    "zone": null,
    "duree": "4 h",
    "dureeNorm": {
      "type": "heures",
      "n": 4
    },
    "effet": "Un champ de force invisible vous enveloppe et vous octroie un bonus de +2 à votre Défense pendant la durée du sort. De plus, pendant cette même durée, les précipitations normales ne vous touchent pas, la brise légère ne vous affecte pas et vous n’êtes pas gêné par le froid ou le chaud même si vous subissez tout de même des dégâts de froid et de feu.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "LDB",
      "page": 117
    }
  },
  {
    "id": "arcanique-flechette-magique",
    "nom": "Fléchette magique",
    "tradition": "arcanique",
    "voie": null,
    "type": "attaque",
    "rang": 0,
    "conditions": null,
    "cible": "Une créature ou un objet à portée longue.",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Une fléchette magique jaillit du bout d’un de vos doigts. La fléchette touche automatiquement tant qu’il n’y a aucun obstacle entre vous et la cible. Cette dernière subit 1d3 + 1 dégâts.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "LDB",
      "page": 117
    }
  },
  {
    "id": "arcanique-flechettes-explosives",
    "nom": "Fléchettes explosives",
    "tradition": "arcanique",
    "voie": null,
    "type": "attaque",
    "rang": 2,
    "conditions": null,
    "cible": "Jusqu’à trois créatures ou objets jusqu’à portée longue.",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Vous projetez du bout des doigts trois fléchettes magiques que vous répartissez comme vous le souhaitez entre différentes cibles. Chaque fléchette touche automatiquement tant qu’il n’y a aucun obstacle entre vous et la cible. Chaque fléchette inflige 1 dégât à sa cible puis explose dans une zone d’effet de 1 m de rayon centrée sur un point de l’espace occupé par la cible. Tout ce qui se trouve dans la zone subit 1d6 + 1 dégâts ou la moitié en réussissant un test d’Agilité.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "LDB",
      "page": 118
    }
  },
  {
    "id": "arcanique-magie-amplifiee",
    "nom": "Magie amplifiée",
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
    "effet": "Pendant la durée du sort, quand vous lancez un sort d’attaque, vous effectuez tout jet d’attaque requis avec 1 avantage et les tests pour résister aux effets du sort sont effectués avec 1 désavantage.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "LDB",
      "page": 118
    }
  },
  {
    "id": "arcanique-destruction-de-la-magie",
    "nom": "Destruction de la magie",
    "tradition": "arcanique",
    "voie": null,
    "type": "utilitaire",
    "rang": 3,
    "conditions": null,
    "cible": null,
    "zone": "Un cube de 5 m de côté ayant pour origine un point jusqu’à portée moyenne.",
    "duree": null,
    "dureeNorm": null,
    "effet": "Tous les effets générés par des sorts de rang 3 ou inférieur qui affectent ce qui se trouve dans la zone cessent immédiatement d’agir.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "LDB",
      "page": 118
    }
  },
  {
    "id": "arcanique-eclair-arcanique",
    "nom": "Éclair arcanique",
    "tradition": "arcanique",
    "voie": null,
    "type": "attaque",
    "rang": 3,
    "conditions": null,
    "cible": null,
    "zone": "Un cône de 5 m de long ayant pour origine un point à portée de votre allonge.",
    "duree": null,
    "dureeNorm": null,
    "effet": "L’éclair inflige 5d6 dégâts à tout ce qui se trouve dans la zone. Chaque créature présente doit effectuer un test d’Agilité et, en cas de réussite, elle ne subit que la moitié des dégâts.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "LDB",
      "page": 118
    }
  },
  {
    "id": "arcanique-canalisation-de-la-magie",
    "nom": "Canalisation de la magie",
    "tradition": "arcanique",
    "voie": null,
    "type": "utilitaire",
    "rang": 4,
    "conditions": null,
    "cible": null,
    "zone": null,
    "duree": "Voir l’effet.",
    "dureeNorm": {
      "type": "autre",
      "texte": "Voir l’effet."
    },
    "effet": "Lancez 1d6 + 3 pour déterminer combien de points d’énergie magique vous canalisez. Vous conservez ces points jusqu’à ce que vous vous reposiez ou que vous les dépensiez. Tant qu’il vous reste des points, vous ne pouvez pas lancer de nouveau canalisation de la magie. Vous pouvez lancer un sort que vous avez appris en dépensant un nombre de points d’énergie magique égal à son rang (minimum 1) sans dépenser une utilisation de ce sort.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "LDB",
      "page": 118
    }
  },
  {
    "id": "arcanique-chatiment-arcanique",
    "nom": "Châtiment arcanique",
    "tradition": "arcanique",
    "voie": null,
    "type": "attaque",
    "rang": 5,
    "conditions": null,
    "cible": null,
    "zone": null,
    "duree": "4 h ; voir l’effet",
    "dureeNorm": {
      "type": "autre",
      "texte": "4 h ; voir l’effet"
    },
    "effet": "Vous gagnez un bonus de + 5 à la Défense pendant la durée de l’effet. La prochaine fois qu’une créature jusqu’à portée courte de vous obtient un succès à un jet d’attaque avec une arme contre vous, cet effet cesse et ce succès devient automatiquement un échec. La cible qui a déclenché cet effet doit effectuer un test de Force. Si elle rate, elle subit 10d6 dégâts, elle est repoussée de 2d6 mètres par rapport à vous et elle tombe à terre. En cas de réussite, elle subit la moitié des dégâts.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "LDB",
      "page": 118
    }
  },
  {
    "id": "celeste-lumiere",
    "nom": "Lumière",
    "tradition": "celeste",
    "voie": null,
    "type": "utilitaire",
    "rang": 0,
    "conditions": null,
    "cible": "Un objet à portée de votre allonge",
    "zone": null,
    "duree": "1 h",
    "dureeNorm": {
      "type": "heures",
      "n": 1
    },
    "effet": "Vous touchez la cible et elle irradie de la lumière dans un rayon de 5 m pendant la durée du sort.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "LDB",
      "page": 118
    }
  },
  {
    "id": "celeste-rayon-incandescent",
    "nom": "Rayon incandescent",
    "tradition": "celeste",
    "voie": null,
    "type": "attaque",
    "rang": 0,
    "conditions": null,
    "cible": "Une créature ou un objet à portée moyenne.",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Un rayon incandescent jaillit de votre main. Faites un jet d’attaque de Volonté contre son Agilité. S’il réussit, la cible subit 1d6 dégâts.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": "La cible est également aveuglée pendant 1 round.",
    "aura": null,
    "source": {
      "livre": "LDB",
      "page": 118
    }
  },
  {
    "id": "celeste-eclat-d-arc-en-ciel",
    "nom": "Éclat d’arc-en-ciel",
    "tradition": "celeste",
    "voie": null,
    "type": "attaque",
    "rang": 1,
    "conditions": null,
    "cible": "Un point dans un espace situé à portée moyenne",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Un grain lumineux jaillit du bout de vos doigts et se dirige en ligne droite vers la cible. Quand il atteint ce point, ou s’il rencontre une créature ou un objet solide avant, il explose en lumières colorées. Ces lumières se dispersent dans une sphère de 1 m de rayon centrée sur la cible ou autour d’un point dans l’espace occupé par la créature ou l’objet. Chaque créature dotée de la vue dans la zone d’effet doit réussir un test de Perception ou être étourdie pendant 1 round.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "LDB",
      "page": 118
    }
  },
  {
    "id": "celeste-flash",
    "nom": "Flash",
    "tradition": "celeste",
    "voie": null,
    "type": "attaque",
    "rang": 1,
    "conditions": null,
    "cible": "Une créature dotée de la vue à portée courte",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Un flash de lumière brillante apparaît devant la cible. Faites un jet d’attaque de Volonté contre la Perception de la cible. En cas de succès, la cible est aveuglée pendant 1 round.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": "La cible est à la place aveuglée pendant 1 min.",
    "aura": null,
    "source": {
      "livre": "LDB",
      "page": 118
    }
  },
  {
    "id": "celeste-lumiere-persistante",
    "nom": "Lumière persistante",
    "tradition": "celeste",
    "voie": null,
    "type": "utilitaire",
    "rang": 1,
    "conditions": null,
    "cible": "Un objet à portée de votre allonge",
    "zone": null,
    "duree": "8 h",
    "dureeNorm": {
      "type": "heures",
      "n": 8
    },
    "effet": "Vous touchez la cible et elle irradie de la lumière dans un rayon de 10 m pendant la durée du sort.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "LDB",
      "page": 119
    }
  },
  {
    "id": "celeste-aube",
    "nom": "Aube",
    "tradition": "celeste",
    "voie": null,
    "type": "utilitaire",
    "rang": 2,
    "conditions": null,
    "cible": null,
    "zone": "Une sphère de 10 m de rayon centrée sur un point situé jusqu’à portée longue.",
    "duree": "1 h",
    "dureeNorm": {
      "type": "heures",
      "n": 1
    },
    "effet": "La lumière du soleil se déverse dans la zone d’effet pendant la durée du sort, balayant les ombres et ténèbres magiques créées par des sorts de rang 2 ou inférieur.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "LDB",
      "page": 119
    }
  },
  {
    "id": "celeste-rayons-solaires",
    "nom": "Rayons solaires",
    "tradition": "celeste",
    "voie": null,
    "type": "attaque",
    "rang": 2,
    "conditions": null,
    "cible": "Jusqu’à trois créatures ou objets jusqu’à portée moyenne.",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Vous projetez d’une de vos mains trois rayons flamboyants que vous répartissez comme vous le souhaitez entre différentes cibles. Pour chaque rayon, faites un jet d’attaque de Volonté contre l’Agilité de la cible. S’il réussit, la cible subit 1d6 dégâts. Si elle peut voir, elle est aussi affaiblie pendant 1 round.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": "La cible subit 1d3 dégâts supplémentaires.",
    "aura": null,
    "source": {
      "livre": "LDB",
      "page": 119
    }
  },
  {
    "id": "celeste-chute-celeste",
    "nom": "Chute céleste",
    "tradition": "celeste",
    "voie": null,
    "type": "attaque",
    "rang": 3,
    "conditions": null,
    "cible": "Un point dans un espace situé à portée moyenne",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Un grain de lumière blanche apparaît n’importe où à portée et file vers la cible. Quand il atteint ce point, ou s’il rencontre une créature ou un objet solide avant, il explose. Les flammes se répandent dans une sphère de 3 m de rayon centrée sur la cible ou autour d’un point dans l’espace occupé par la créature ou l’objet, infligeant 2d6 + 2 dégâts à tout ce qui se trouve dans la zone. Toute créature présente doit faire un test de Force. Une créature est affaiblie pendant 1 round en cas d’échec ou subit juste la moitié des dégâts en cas de succès.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "LDB",
      "page": 119
    }
  },
  {
    "id": "celeste-radiation",
    "nom": "Radiation",
    "tradition": "celeste",
    "voie": null,
    "type": "attaque",
    "rang": 3,
    "conditions": null,
    "cible": null,
    "zone": "Une sphère de 3 m de rayon centrée sur un point situé jusqu’à portée longue.",
    "duree": "1 min",
    "dureeNorm": {
      "type": "minutes",
      "n": 1
    },
    "effet": "Une lueur verte tamisée se répand dans la zone d’effet, transformant les ténèbres en ombres pour la durée du sort. Tout ce qui se trouve dans la zone subit 1d6 dégâts quand vous lancez le sort puis à la fin de chaque round pendant toute la durée du sort. Toute créature qui subit des dégâts de cette manière doit faire un test de Force. En cas d’échec, elle est fatiguée pendant 1 round et, tant qu’elle est fatiguée de cette manière, elle est aussi ralentie. En cas de succès, elle subit la moitié des dégâts.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "LDB",
      "page": 119
    }
  },
  {
    "id": "celeste-nova",
    "nom": "Nova",
    "tradition": "celeste",
    "voie": null,
    "type": "attaque",
    "rang": 4,
    "conditions": null,
    "cible": null,
    "zone": "Une sphère de 8 m de rayon centrée sur un point à portée de votre allonge.",
    "duree": null,
    "dureeNorm": null,
    "effet": "Une lumière vive explose et se répand dans toute la zone. Chaque créature qui s’y trouve, excepté vous, subit 2d6 + 2 dégâts et doit effectuer un test de Force. Une créature est aveuglée pendant 1 round en cas d’échec ou subit juste la moitié des dégâts en cas de succès.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "LDB",
      "page": 119
    }
  },
  {
    "id": "chant-chant-d-amitie",
    "nom": "Chant d’amitié",
    "tradition": "chant",
    "voie": null,
    "type": "attaque",
    "rang": 0,
    "conditions": null,
    "cible": "Chaque créature que vous choisissez jusqu’à portée courte et qui peut vous entendre",
    "zone": null,
    "duree": "1 h ; voir l’effet",
    "dureeNorm": {
      "type": "autre",
      "texte": "1 h ; voir l’effet"
    },
    "effet": "Vous vous concentrez pendant 1 min en chantant. Quand vous avez terminé, chaque cible doit effectuer un test de Volonté. En cas d’échec, elle est charmée pendant 1 h ou jusqu’à ce qu’elle subisse des dégâts.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "LDB",
      "page": 119
    }
  },
  {
    "id": "chant-projection-de-la-voix",
    "nom": "Projection de la voix",
    "tradition": "chant",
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
    "effet": "Pendant la durée de ce sort, tout ce que vous dites, ou que vous chantez, peut être entendu jusqu’à 1,5 km de distance.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "LDB",
      "page": 119
    }
  },
  {
    "id": "chant-chant-de-bravoure",
    "nom": "Chant de bravoure",
    "tradition": "chant",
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
    "effet": "Quand vous lancez ce sort, et à chacun de vos tours pendant la durée de l’effet, choisissez une créature jusqu’à portée courte de vous qui peut vous entendre. La cible inflige 1d6 dégâts supplémentaires avec ses attaques avec une arme pendant 1 round. L’effet cesse immédiatement si vous cessez de chanter ou si vous lancez un autre sort.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "LDB",
      "page": 119
    }
  },
  {
    "id": "chant-chant-de-courage",
    "nom": "Chant de courage",
    "tradition": "chant",
    "voie": null,
    "type": "utilitaire",
    "rang": 1,
    "conditions": null,
    "cible": "Chaque créature que vous choisissez jusqu’à portée courte et qui peut vous entendre",
    "zone": null,
    "duree": "1 min",
    "dureeNorm": {
      "type": "minutes",
      "n": 1
    },
    "effet": "Pendant la durée du sort, chaque cible ne peut être charmée, contrainte ou effrayée tant qu’elle reste jusqu’à portée courte de vous et peut vous entendre. L’effet cesse immédiatement si vous cessez de chanter ou si vous lancez un autre sort.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "LDB",
      "page": 119
    }
  },
  {
    "id": "chant-chant-d-inspiration",
    "nom": "Chant d’inspiration",
    "tradition": "chant",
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
    "effet": "Quand vous lancez ce sort, et à chacun de vos tours pendant la durée de l’effet, choisissez une créature jusqu’à portée courte de vous qui peut vous entendre. La cible effectue son prochain jet d’attaque ou son prochain test avec 2 avantages. L’effet cesse immédiatement si vous cessez de chanter ou si vous lancez un autre sort.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "LDB",
      "page": 119
    }
  },
  {
    "id": "chant-chant-de-guerison",
    "nom": "Chant de guérison",
    "tradition": "chant",
    "voie": null,
    "type": "utilitaire",
    "rang": 2,
    "conditions": null,
    "cible": "Chaque créature que vous choisissez jusqu’à portée courte et qui peut vous entendre",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Vous vous concentrez pendant 1 min en chantant. Quand vous avez fini, chaque cible qui est restée jusqu’à portée courte de vous pendant toute votre performance soigne autant de dégâts que sa vitesse de guérison.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "LDB",
      "page": 119
    }
  },
  {
    "id": "celeste-eclat-solaire",
    "nom": "Éclat solaire",
    "tradition": "celeste",
    "voie": null,
    "type": "attaque",
    "rang": 5,
    "conditions": null,
    "cible": null,
    "zone": "Une ligne de 25 m de long et de 1 m de large provenant d’un point situé à portée de votre allonge.",
    "duree": null,
    "dureeNorm": null,
    "effet": "Vous projetez de votre main un rayon de lumière éclatante et incandescente qui inflige 3d6 + 3 dégâts à tout ce qui se trouve dans la zone. Toute créature qui subit des dégâts de cette manière doit faire un test de Force. Une créature est aveuglée pendant 1 min en cas d’échec ou subit juste la moitié des dégâts en cas de succès.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "LDB",
      "page": 119
    }
  },
  {
    "id": "chant-chant-d-envoutement",
    "nom": "Chant d’envoûtement",
    "tradition": "chant",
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
    "effet": "Quand vous lancez ce sort, et quand vous utilisez une action pour vous concentrer dessus, choisissez une créature jusqu’à portée courte de vous qui peut vous entendre. La cible doit réussir un test de Volonté ou être charmée pendant la durée de l’effet. Tant qu’elle est ainsi charmée, elle ne peut prendre que des tours lents et doit se déplacer vers vous à son tour si elle se trouve à plus de 10 m de vous. L’effet cesse immédiatement si vous cessez de chanter ou si vous lancez un autre sort.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "LDB",
      "page": 120
    }
  },
  {
    "id": "chant-chant-grivois",
    "nom": "Chant grivois",
    "tradition": "chant",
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
    "effet": "Quand vous lancez ce sort, et quand vous utilisez une action pour vous concentrer dessus, choisissez une créature jusqu’à portée courte de vous qui peut vous entendre. La cible doit effectuer un test de Volonté. Si elle réussit, elle est immunisée contre cette utilisation du sort ; si elle échoue, elle est affaiblie pendant la durée de l’effet. Tant qu’elle est ainsi affaiblie, la créature est aussi ralentie.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "LDB",
      "page": 120
    }
  },
  {
    "id": "chant-chant-de-terreur",
    "nom": "Chant de terreur",
    "tradition": "chant",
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
    "effet": "Quand vous lancez ce sort, et quand vous utilisez une action pour vous concentrer dessus, choisissez une créature jusqu’à portée courte de vous qui peut vous entendre. La cible doit effectuer un test de Volonté. Si elle réussit, elle est immunisée contre cette utilisation du sort ; si elle échoue, elle est effrayée pendant la durée de l’effet. Tant qu’elle est ainsi effrayée, la créature doit utiliser son action à chaque tour pour vous fuir par le chemin le plus sûr. Si la créature ne peut pas vous entendre à la fin d’un round, elle se débarrasse de cette affliction.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "LDB",
      "page": 120
    }
  },
  {
    "id": "chant-chant-de-torpeur",
    "nom": "Chant de torpeur",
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
    "effet": "Quand vous lancez ce sort, et quand vous utilisez une action pour vous concentrer dessus, choisissez une créature jusqu’à portée courte de vous qui peut vous entendre. La cible doit effectuer un test de Volonté. Si elle réussit, elle est immunisée contre cette utilisation du sort ; si elle échoue, elle est ralentie pendant la durée de l’effet. Tant qu’elle est ainsi ralentie, la créature est aussi fatiguée. Si la créature ne peut pas vous entendre à la fin d’un round, elle se débarrasse de ces afflictions. Si la cible est déjà ralentie, à la place elle s’endort pendant 1 h.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "LDB",
      "page": 120
    }
  },
  {
    "id": "chant-chant-des-heros",
    "nom": "Chant des héros",
    "tradition": "chant",
    "voie": null,
    "type": "utilitaire",
    "rang": 5,
    "conditions": null,
    "cible": "Un maximum de trois créatures jusqu’à portée courte et qui peuvent vous entendre",
    "zone": null,
    "duree": "1 min",
    "dureeNorm": {
      "type": "minutes",
      "n": 1
    },
    "effet": "Pendant la durée du sort, ou jusqu’à ce qu’elle ne puisse plus vous entendre, chaque cible gagne un bonus de +20 en Santé et de +2 à sa Vitesse et effectue ses jets d’attaque et ses tests avec 2 avantages. L’effet cesse immédiatement si vous cessez de chanter ou si vous lancez un autre sort.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "LDB",
      "page": 120
    }
  },
  {
    "id": "chaos-faveur-chaotique",
    "nom": "Faveur chaotique",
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
    "effet": "Pendant la durée du sort, vous lancez un dé du chaos (d6) à chaque fois que vous effectuez un test ou un jet d’attaque. Appliquez un résultat impair comme malus au d20 et un résultat pair comme bonus à ce jet.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "LDB",
      "page": 120
    }
  },
  {
    "id": "chaos-projection-erratique",
    "nom": "Projection erratique",
    "tradition": "chaos",
    "voie": null,
    "type": "attaque",
    "rang": 0,
    "conditions": null,
    "cible": "Une créature ou un objet à portée moyenne.",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Une bulle de couleurs étincelantes et crépitantes jaillit de votre main. Faites un jet d’attaque de Volonté contre son Agilité. S’il réussit, la cible subit 1d6 dégâts. Après le jet d’attaque, lancez 1d6. Sur un 6, répétez cette attaque contre une cible différente, amie ou ennemie, jusqu’à portée moyenne de la précédente cible. Vous choisissez la cible s’il y en a plusieurs.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": "La cible subit 1d6 dégâts supplémentaires.",
    "aura": null,
    "source": {
      "livre": "LDB",
      "page": 120
    }
  },
  {
    "id": "chaos-bouclier-iridescent",
    "nom": "Bouclier iridescent",
    "tradition": "chaos",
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
    "effet": "Un champ coloré et étincelant apparaît autour de vous. Lancez 1d6 et ajoutez le résultat en tant que bonus de Défense. À chaque fois qu’une créature effectue une attaque contre votre Défense, réduisez ce bonus de 1 jusqu’à un minimum de, 0 ce qui met un terme à cet effet.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "LDB",
      "page": 121
    }
  },
  {
    "id": "chaos-devastation-capricieuse",
    "nom": "Dévastation capricieuse",
    "tradition": "chaos",
    "voie": null,
    "type": "attaque",
    "rang": 1,
    "conditions": null,
    "cible": "Une créature ou un objet à portée moyenne.",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Une sphère d’énergie scintillante jaillit de votre main. Faites un jet d’attaque de Volonté contre l’Agilité de la cible et lancez 1d6. Appliquez un résultat impair comme malus au jet d’attaque et un résultat pair comme bonus à ce jet. En cas de succès, la cible subit 2d6 dégâts, plus 2d6 dégâts supplémentaires si vous avez subi un malus au jet d’attaque à cause du sort.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": "De plus, la cible est téléportée de 1d6 mètres vers un espace libre dans la direction de votre choix.",
    "aura": null,
    "source": {
      "livre": "LDB",
      "page": 121
    }
  },
  {
    "id": "chaos-replier-l-espace",
    "nom": "Replier l’espace",
    "tradition": "chaos",
    "voie": null,
    "type": "utilitaire",
    "rang": 1,
    "conditions": null,
    "cible": null,
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Lancez 2d6. Vous vous téléportez vers un espace dégagé de votre choix à une distance en mètres égale au total du jet de dés.",
    "declenche": "Vous pouvez utiliser une action déclenchée pour utiliser ce sort à votre tour. Si vous le faites, lancez 1d6 au lieu de 2d6 pour déterminer la distance de téléportation.",
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "LDB",
      "page": 121
    }
  },
  {
    "id": "chaos-clignotement",
    "nom": "Clignotement",
    "tradition": "chaos",
    "voie": null,
    "type": "utilitaire",
    "rang": 2,
    "conditions": null,
    "cible": null,
    "zone": null,
    "duree": "1d6 minutes",
    "dureeNorm": {
      "type": "autre",
      "texte": "1d6 minutes"
    },
    "effet": "Vous apparaissez et disparaissez. À la fin de chaque round pendant la durée du sort, lancez 1d6. Vous vous téléportez vers un espace dégagé situé à une distance en mètres égale au résultat obtenu. Si le résultat était impair, le MJ choisit où vous réapparaissez. S’il était pair, vous choisissez.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "LDB",
      "page": 121
    }
  },
  {
    "id": "chaos-couleur-de-la-magie",
    "nom": "Couleur de la magie",
    "tradition": "chaos",
    "voie": null,
    "type": "attaque",
    "rang": 2,
    "conditions": null,
    "cible": "Un point dans un espace situé à portée moyenne",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Un globe coloré jaillit de votre main vers une cible. Quand il atteint ce point, ou s’il rencontre une créature ou un objet solide avant, il explose. Des énergies chaotiques et colorées se dispersent dans une sphère de 1 m de rayon centrée sur la cible ou un point dans l’espace occupé par la créature ou l’objet. Tout ce qui se trouve dans la zone subit 1d6 + 1 dégâts. Si vous avez obtenu un chiffre impair au dé de dégâts, tout ce qui se trouve dans la zone subit 3d6 dégâts supplémentaires.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "LDB",
      "page": 121
    }
  },
  {
    "id": "chaos-lance-chaotique",
    "nom": "Lance chaotique",
    "tradition": "chaos",
    "voie": null,
    "type": "attaque",
    "rang": 3,
    "conditions": null,
    "cible": null,
    "zone": "Une ligne façonnable de 15 m de long et de 2 m de large provenant d’un point situé à portée de votre allonge.",
    "duree": null,
    "dureeNorm": null,
    "effet": "Un déluge d’énergie colorée se déverse dans la zone. Toute créature qui s’y trouve doit faire un test de Volonté. Une créature subit 5d6 + 5 dégâts en cas d’échec ou soigne 2d6 + 5 dégâts en cas de succès.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "LDB",
      "page": 121
    }
  },
  {
    "id": "chaos-magie-sauvage",
    "nom": "Magie sauvage",
    "tradition": "chaos",
    "voie": null,
    "type": "utilitaire",
    "rang": 3,
    "conditions": null,
    "cible": null,
    "zone": "Une sphère avec un rayon égal à 1d6 mètre centrée sur un point à portée de votre allonge.",
    "duree": null,
    "dureeNorm": null,
    "effet": "D’étranges lumières, des sons bizarres et d’autres choses curieuses affectent la zone d’effet. Lancez 1d20 pour savoir ce qui se produit.\nMagie sauvage\nd20 Effet\n1\n1d6 petits démons apparaissent dans des espaces dégagés de la zone d’effet. Ils ne sont pas amicaux.\n2–3\nChaque créature dans la zone d’effet obtient 1 en Folie.\nChaque créature dans la zone d’effet effectue 4–5 ses jets d’attaque et ses tests avec 1 désavantage pendant 1 round.\n6–8\nChaque créature dans la zone d’effet subit 3d6 + 5 dégâts ou la moitié en réussissant un test de Force.\n9–13 Vous regagnez une utilisation de ce sort.\n14–15\nChaque créature dans la zone d’effet soigne 3d6 + 5 dégâts.\nChaque créature dans la zone d’effet effectue 16–17 ses jets d’attaque et ses tests avec 1 avantage pendant 1 round.\nChaque créature dans la zone d’effet peut effectuer 18–19 un tour supplémentaire avant la fin du prochain round.\n20\nVous regagnez une utilisation d’un sort de rang 3 ou inférieur.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "LDB",
      "page": 121
    }
  },
  {
    "id": "chaos-champ-miroir",
    "nom": "Champ miroir",
    "tradition": "chaos",
    "voie": null,
    "type": "utilitaire",
    "rang": 4,
    "conditions": null,
    "cible": null,
    "zone": "Une ligne façonnable de 10 m de long, 5 m de hauteur et 1 m de large ayant pour origine un point situé jusqu’à portée moyenne.",
    "duree": "1 min",
    "dureeNorm": {
      "type": "minutes",
      "n": 1
    },
    "effet": "Une barrière semblable à un miroir occupe la zone d’effet pendant la durée du sort, obscurcissant totalement ce qui se trouve derrière. Quand une créature entre dans son espace, lancez 1d6. Sur un résultat pair, la créature se déplace de 1 m à travers la barrière vers un espace dégagé de l’autre côté (elle choisit la direction). Sur un résultat impair, la créature est téléportée vers un espace dégagé de votre choix sur une surface horizontale solide située à un nombre de mètres égal au résultat obtenu.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "LDB",
      "page": 121
    }
  },
  {
    "id": "chaos-singularite",
    "nom": "Singularité",
    "tradition": "chaos",
    "voie": null,
    "type": "attaque",
    "rang": 5,
    "conditions": null,
    "cible": null,
    "zone": "Une sphère de 10 m de rayon centrée sur un point d’un espace situé jusqu’à portée longue.",
    "duree": "1 round",
    "dureeNorm": {
      "type": "rounds",
      "n": 1
    },
    "effet": "Un caillot ondulant de couleurs apparaît au point d’origine et y demeure pendant la durée de l’effet. Quand vous lancez ce sort, les objets qui ne sont pas sécurisés dans la zone affectée sont déplacés de 2d6 mètres vers le point d’origine. Chaque créature dans la zone d’effet quand vous lancez le sort, ou qui y pénètre, doit effectuer un test de Force avec 1 désavantage. En cas d’échec, la créature est déplacée de 2d6 mètres vers le point d’origine et ne peut s’en éloigner pendant la durée de l’effet. Toute créature ou tout objet qui atteint ce point subit 10d6 dégâts. Si elle est neutralisée par ces dégâts, elle est effacée de l’existence, son corps et son âme sont anéantis à tout jamais. Quand l’effet se termine, le caillot explose et inflige 4d6 dégâts à tout ce qui se trouve dans la zone d’effet. Toute créature présente doit faire un test de Force. Si une créature échoue, elle tombe à terre ou subit juste la moitié des dégâts si elle réussit.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "LDB",
      "page": 121
    }
  },
  {
    "id": "combat-attaque-amplifiee",
    "nom": "Attaque amplifiée",
    "tradition": "combat",
    "voie": null,
    "type": "attaque",
    "rang": 0,
    "conditions": null,
    "cible": null,
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Pour lancer ce sort, vous portez une attaque avec une arme. Vous effectuez le jet d’attaque avec 1 avantage et vous pouvez utiliser l’Intellect au lieu de votre attribut d’attaque normal.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "LDB",
      "page": 122
    }
  },
  {
    "id": "combat-celerite",
    "nom": "Célérité",
    "tradition": "combat",
    "voie": null,
    "type": "utilitaire",
    "rang": 0,
    "conditions": null,
    "cible": null,
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Vous vous déplacez au double de votre Vitesse. Ce déplacement ne déclenche pas d’attaques gratuites.",
    "declenche": "Vous pouvez utiliser une action déclenchée à votre tour pour lancer ce sort. Si vous le faites, à la place, vous vous déplacez à votre Vitesse sans déclencher d’attaques gratuites.",
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "LDB",
      "page": 122
    }
  },
  {
    "id": "combat-attaque-en-puissance",
    "nom": "Attaque en puissance",
    "tradition": "combat",
    "voie": null,
    "type": "attaque",
    "rang": 1,
    "conditions": null,
    "cible": null,
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Pour lancer ce sort, vous portez une attaque avec une arme. Vous effectuez le jet d’attaque avec 1 avantage et vous pouvez utiliser l’Intellect au lieu de votre attribut d’attaque normal. En cas de succès, la cible subit 2d6 dégâts supplémentaires.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "LDB",
      "page": 122
    }
  },
  {
    "id": "combat-attaque-etourdissante",
    "nom": "Attaque étourdissante",
    "tradition": "combat",
    "voie": null,
    "type": "attaque",
    "rang": 1,
    "conditions": null,
    "cible": null,
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Pour lancer ce sort, vous portez une attaque avec une arme. Vous effectuez le jet d’attaque avec 1 avantage et vous pouvez utiliser l’Intellect au lieu de votre attribut d’attaque normal. En cas de succès, la cible subit normalement des dégâts et elle est étourdie pendant 1 round.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "LDB",
      "page": 122
    }
  },
  {
    "id": "combat-impact-massif",
    "nom": "Impact massif",
    "tradition": "combat",
    "voie": null,
    "type": "attaque",
    "rang": 2,
    "conditions": null,
    "cible": null,
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Vous volez à deux fois votre Vitesse avant d’atterrir. Quand vous atterrissez, une onde de choc se propage au sol dans un rayon de 4 m centré autour d’un point de votre espace. Chaque créature au sol doit faire un test d’Agilité. Une créature qui échoue subit 2d6 dégâts et tombe à terre.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "LDB",
      "page": 122
    }
  },
  {
    "id": "combat-assaut-meteorique",
    "nom": "Assaut météorique",
    "tradition": "combat",
    "voie": null,
    "type": "attaque",
    "rang": 3,
    "conditions": null,
    "cible": null,
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Vous vous déplacez à deux fois votre Vitesse en ligne droite. Pendant ce déplacement, vous pouvez effectuer un jet d’attaque avec une arme contre chaque créature à portée de votre allonge mais pas plus d’une fois par créature. Pour chaque attaque après la première, vous effectuez votre jet d’attaque avec 1 désavantage et chaque attaque inflige 1d6 dégâts supplémentaires. Vous pouvez utiliser l’Intellect au lieu de votre attribut d’attaque normal.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "LDB",
      "page": 122
    }
  },
  {
    "id": "combat-prouesse-de-combat",
    "nom": "Prouesse de combat",
    "tradition": "combat",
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
    "effet": "Vous amplifiez votre compétence de combat. Pendant la durée de l’effet, quand vous attaquez avec une arme, vous pouvez effectuer deux fois votre jet d’attaque et choisir le meilleur résultat. De plus, vos attaques avec une arme infligent 1d6 dégâts supplémentaires pendant la durée du sort.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "LDB",
      "page": 122
    }
  },
  {
    "id": "combat-mur-d-epees",
    "nom": "Mur d’épées",
    "tradition": "combat",
    "voie": null,
    "type": "attaque",
    "rang": 4,
    "conditions": null,
    "cible": null,
    "zone": "Une ligne de 20 m de long, 5 m de hauteur et 2 m de large ayant pour origine un point situé jusqu’à portée longue.",
    "duree": "1 h",
    "dureeNorm": {
      "type": "heures",
      "n": 1
    },
    "effet": "Un mur d’épées tranchantes se forme dans la zone et y demeure pendant toute la durée du sort. Il offre un abri total pour tout ce qui se trouve derrière. Quand le mur apparaît, tout ce qui se trouve dans la zone d’effet subit 5d6 dégâts. Les créatures ne subissent que la moitié des dégâts si elles réussissent un test d’Agilité. Les créatures peuvent traverser la zone en la considérant comme un terrain difficile. Quand une créature y entre, ou si elle s’y trouve à la fin du round, elle doit obtenir un succès à un test d’Agilité ou subir 3d6 dégâts.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "LDB",
      "page": 122
    }
  },
  {
    "id": "combat-frappe-eclair",
    "nom": "Frappe éclair",
    "tradition": "combat",
    "voie": null,
    "type": "attaque",
    "rang": 5,
    "conditions": null,
    "cible": null,
    "zone": "Une sphère avec un rayon égal à la moitié de votre Vitesse centrée sur un point à portée de votre allonge.",
    "duree": null,
    "dureeNorm": null,
    "effet": "Vous vous déplacez à la vitesse de l’éclair en frappant furieusement ce qui se trouve sur votre passage. Chaque créature de votre choix dans la zone doit faire un test d’Agilité avec 1 désavantage. En cas d’échec, elle subit 4d6 + 3 dégâts. Puis vous vous déplacez à la moitié de votre Vitesse. Ce déplacement ne déclenche pas d’attaques gratuites.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "LDB",
      "page": 122
    }
  },
  {
    "id": "combat-refermer-les-blessures",
    "nom": "Refermer les blessures",
    "tradition": "combat",
    "voie": null,
    "type": "utilitaire",
    "rang": 1,
    "conditions": null,
    "cible": null,
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Vous soignez autant de dégâts que votre vitesse de guérison.",
    "declenche": "Vous pouvez utiliser une action déclenchée à votre tour pour lancer ce sort. Si vous le faites, à la place, vous soignez autant de dégâts que la moitié de votre vitesse de guérison.",
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "LDB",
      "page": 122
    }
  },
  {
    "id": "combat-arc-de-mort",
    "nom": "Arc de mort",
    "tradition": "combat",
    "voie": null,
    "type": "attaque",
    "rang": 2,
    "conditions": null,
    "cible": "Chaque créature que vous choisissez à portée de votre allonge",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Vous faites tournoyer votre arme de mêlée atour de vous en un arc dévastateur infligeant 3d6 + 3 dégâts à chaque cible au lieu des dégâts normaux de cette arme. Les cibles ne subissent que la moitié des dégâts si elles réussissent un test d’Agilité.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "LDB",
      "page": 122
    }
  },
  {
    "id": "destruction-briser",
    "nom": "Briser",
    "tradition": "destruction",
    "voie": null,
    "type": "attaque",
    "rang": 0,
    "conditions": null,
    "cible": "Un objet de Gabarit 1/2 ou inférieur à portée courte.",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Subissez 1 dégât. La cible subit des dégâts égaux à sa Santé.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "LDB",
      "page": 123
    }
  },
  {
    "id": "destruction-destruction",
    "nom": "Destruction",
    "tradition": "destruction",
    "voie": null,
    "type": "attaque",
    "rang": 0,
    "conditions": null,
    "cible": "Une créature ou un objet à portée courte.",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Subissez 1 dégât. La cible subit 1d6 dégâts ; s’il s’agit d’une créature, elle doit réussir un test de Force ou être fatiguée pendant 1 min.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "LDB",
      "page": 123
    }
  },
  {
    "id": "destruction-dechirer",
    "nom": "Déchirer",
    "tradition": "destruction",
    "voie": null,
    "type": "attaque",
    "rang": 1,
    "conditions": null,
    "cible": "Une créature vivante que vous pouvez voir jusqu’à portée courte.",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Subissez 2 dégâts. Faites un jet d’attaque de Volonté contre son Agilité. En cas de succès, elle subit 3d6 + 1 dégâts.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": "La cible subit 2d6 dégâts supplémentaires.",
    "aura": null,
    "source": {
      "livre": "LDB",
      "page": 123
    }
  },
  {
    "id": "destruction-dissolution",
    "nom": "Dissolution",
    "tradition": "destruction",
    "voie": null,
    "type": "attaque",
    "rang": 1,
    "conditions": null,
    "cible": "Une créature avec un corps physique à portée de votre allonge.",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Subissez 2 dégâts. Faites un jet d’attaque de Volonté contre la Force de la cible. En cas de succès, elle subit 1d6 + 1 dégâts à cause de votre contact corrosif et elle est affaiblie pendant 1 min. Si la cible est neutralisée par ces dégâts, elle meurt instantanément et se dissout en une bouillie immonde laissant tout ce qu’elle portait par terre dans l’espace qu’elle occupait.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": "La cible subit 1d6 dégâts supplémentaires.",
    "aura": null,
    "source": {
      "livre": "LDB",
      "page": 123
    }
  },
  {
    "id": "destruction-fracasser",
    "nom": "Fracasser",
    "tradition": "destruction",
    "voie": null,
    "type": "attaque",
    "rang": 1,
    "conditions": null,
    "cible": "Un objet en verre, en métal ou en pierre que vous pouvez voir jusqu’à portée moyenne.",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Subissez 2 dégâts et la cible encaisse 3d6 dégâts. Si les dégâts la détruisent, elle explose dans un rayon de 2 m à partir d’un point de son espace, infligeant 1d6 dégâts à tout ce qui se trouve dans la zone affectée par les éclats. Chaque créature affectée qui obtient un succès à un test d’Agilité subit la moitié des dégâts.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "LDB",
      "page": 123
    }
  },
  {
    "id": "destruction-erosion",
    "nom": "Érosion",
    "tradition": "destruction",
    "voie": null,
    "type": "attaque",
    "rang": 2,
    "conditions": null,
    "cible": "Une créature avec un corps physique que vous pouvez voir à portée courte.",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Subissez 3 dégâts. Faites un jet d’attaque de Volonté contre son Agilité. En cas de succès, elle est affaiblie pendant 1 min. Tant qu’elle est affaiblie de cette manière, à la fin de chaque round la cible subit 1d6 dégâts.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": "La cible subit 1d6 dégâts supplémentaires à la fin de chaque round tant qu’elle est affaiblie de cette manière.",
    "aura": null,
    "source": {
      "livre": "LDB",
      "page": 123
    }
  },
  {
    "id": "destruction-puissance-entropique",
    "nom": "Puissance entropique",
    "tradition": "destruction",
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
    "effet": "Subissez 3 dégâts. Pendant la durée du sort, les créatures qui subissent des dégâts à cause d’un sort d’attaque encaissent 1d6 dégâts supplémentaires.",
    "declenche": "Quand vous lancez un sort d’attaque qui inflige des dégâts, vous pouvez utiliser une action déclenchée pour lancer ce sort, qui se termine à la fin du round. Si la cible subit des dégâts à cause de votre sort, elle encaisse 2d6 dégâts supplémentaires.",
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "LDB",
      "page": 123
    }
  },
  {
    "id": "destruction-evaporation",
    "nom": "Évaporation",
    "tradition": "destruction",
    "voie": null,
    "type": "attaque",
    "rang": 3,
    "conditions": null,
    "cible": "Une créature avec un corps physique ou un objet à portée de votre allonge.",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Subissez 4 dégâts. Faites un jet d’attaque de Volonté contre son Agilité. En cas de succès, elle commence à s’évaporer et subit 6d6 dégâts. Un objet détruit par ces dégâts se transforme en une fine brume. Une créature neutralisée par ces dégâts meurt instantanément et devient un nuage pourpre qui obscurcit partiellement l’espace qu’elle occupait pendant 1 round.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": "La cible subit 2d6 dégâts supplémentaires.",
    "aura": null,
    "source": {
      "livre": "LDB",
      "page": 123
    }
  },
  {
    "id": "destruction-explosion",
    "nom": "Explosion",
    "tradition": "destruction",
    "voie": null,
    "type": "attaque",
    "rang": 3,
    "conditions": null,
    "cible": "Un objet de Gabarit 1 ou plus petit qui n’a jamais été une créature que vous pouvez voir jusqu’à portée moyenne.",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Subissez 4 dégâts. La cible subit des dégâts égaux à sa Santé puis explose dans un rayon de 4 m centré autour d’un point dans son espace, infligeant 6d6 dégâts à tout ce qui se trouve dans la zone affectée par les débris. Chaque créature affectée qui obtient un succès à un test d’Agilité subit la moitié des dégâts.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "LDB",
      "page": 123
    }
  },
  {
    "id": "destruction-aneantir",
    "nom": "Anéantir",
    "tradition": "destruction",
    "voie": null,
    "type": "attaque",
    "rang": 4,
    "conditions": null,
    "cible": "Une créature ou un objet de Gabarit 3 ou inférieur que vous pouvez voir à portée moyenne.",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Subissez 5 dégâts. La cible subit 30 dégâts.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "LDB",
      "page": 123
    }
  },
  {
    "id": "destruction-desintegration",
    "nom": "Désintégration",
    "tradition": "destruction",
    "voie": null,
    "type": "attaque",
    "rang": 5,
    "conditions": null,
    "cible": "Une créature avec un corps physique ou un objet jusqu’à portée longue.",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Subissez 6 dégâts. Faites un jet d’attaque de Volonté contre son Agilité. S’il réussit, elle subit 9d6 dégâts. Une créature neutralisée par ces dégâts meurt instantanément et il n’en reste plus qu’un petit tas de cendres dans l’espace qu’elle occupait.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": "La cible subit 3d6 dégâts supplémentaires.",
    "aura": null,
    "source": {
      "livre": "LDB",
      "page": 123
    }
  },
  {
    "id": "divination-epiphanie",
    "nom": "Épiphanie",
    "tradition": "divination",
    "voie": null,
    "type": "utilitaire",
    "rang": 0,
    "conditions": null,
    "cible": null,
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Vous pouvez utiliser une action déclenchée pour lancer ce sort quand vous effectuez un test ou un jet d’attaque. Vous lancez le d20 deux fois et vous choisissez le meilleur résultat.",
    "declenche": "Vous pouvez utiliser une action déclenchée pour lancer ce sort quand vous effectuez un test ou un jet d’attaque. Vous lancez le d20 deux fois et vous choisissez le meilleur résultat.",
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "LDB",
      "page": 124
    }
  },
  {
    "id": "divination-indiscretion",
    "nom": "Indiscrétion",
    "tradition": "divination",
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
    "effet": "Choisissez un point dans un espace que vous pouvez voir à portée longue. Pendant la durée du sort, vous pouvez entendre comme si vous vous trouviez à l’emplacement du point choisi.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "LDB",
      "page": 124
    }
  },
  {
    "id": "divination-augure",
    "nom": "Augure",
    "tradition": "divination",
    "voie": null,
    "type": "utilitaire",
    "rang": 1,
    "conditions": "Vous devez utiliser une focale de divination comme des cartes, un dé, des feuilles de thé ou des bâtonnets crantés.",
    "cible": null,
    "zone": null,
    "duree": "Concentration, jusqu’à 1 min.",
    "dureeNorm": {
      "type": "concentration",
      "max": "jusqu’à 1 min"
    },
    "effet": "Tant que vous vous concentrez, vous utilisez les outils de divination pour avoir un aperçu du futur. Au bout de ce temps, posez une question au MJ à laquelle il doit répondre par « oui » ou « non ». Le MJ doit répondre sincèrement.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "LDB",
      "page": 124
    }
  },
  {
    "id": "divination-presage",
    "nom": "Présage",
    "tradition": "divination",
    "voie": null,
    "type": "utilitaire",
    "rang": 1,
    "conditions": null,
    "cible": "Une créature vivante que vous pouvez voir jusqu’à portée courte.",
    "zone": null,
    "duree": "Concentration, jusqu’à 1 min.",
    "dureeNorm": {
      "type": "concentration",
      "max": "jusqu’à 1 min"
    },
    "effet": "Pendant la durée de l’effet, quand la cible effectue un jet d’attaque ou un test et qu’elle peut vous entendre, elle effectue ce jet avec 3 avantages.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "LDB",
      "page": 124
    }
  },
  {
    "id": "divination-psychometrie",
    "nom": "Psychométrie",
    "tradition": "divination",
    "voie": null,
    "type": "utilitaire",
    "rang": 1,
    "conditions": null,
    "cible": "Un objet à portée de votre allonge",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Vous touchez la cible et vous découvrez 1d6 faits la concernant comme l’identité de son précédent propriétaire ; si l’objet est ou non maudit, possédé ou magique ; comment un précédent propriétaire l’a obtenu ou l’a perdu ; et où il a été construit.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "LDB",
      "page": 124
    }
  },
  {
    "id": "divination-lecture",
    "nom": "Lecture",
    "tradition": "divination",
    "voie": null,
    "type": "utilitaire",
    "rang": 2,
    "conditions": null,
    "cible": "Une créature à portée de votre allonge",
    "zone": null,
    "duree": "Concentration, jusqu’à 1 min",
    "dureeNorm": {
      "type": "concentration",
      "max": "jusqu’à 1 min"
    },
    "effet": "En vous concentrant, vous lisez les lignes de la main de la cible. À la fin de la durée, vous lui révélez des éléments de son avenir. Cette cible gagne six intuitions qu’elle conserve pendant 1 h ou jusqu’à ce qu’elle les ait toutes dépensées. Si elle effectue un jet d’attaque ou un test, elle peut dépenser une intuition pour effectuer ce jet avec 2 avantages.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "LDB",
      "page": 124
    }
  },
  {
    "id": "divination-perception-de-la-verite",
    "nom": "Perception de la vérité",
    "tradition": "divination",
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
    "effet": "Pendant la durée de ce sort, vous comprenez tous les langages parlés et vous savez reconnaître la vérité.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "LDB",
      "page": 124
    }
  },
  {
    "id": "divination-localisation",
    "nom": "Localisation",
    "tradition": "divination",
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
    "effet": "Vous vous concentrez pendant 1 min pour visualiser une créature ou un objet. Vous pouvez visualiser une chose précise, comme le dernier gobelet dans lequel le roi a bu, ou une catégorie générale comme des pièges. Quand vous avez terminé, pendant la durée du sort, vous savez où se trouve la créature ou l’objet choisi quand vous êtes à portée moyenne de la chose visualisée. Elle ne peut être cachée à vos yeux pendant la durée du sort. Cette connaissance vous permet aussi de savoir quel chemin emprunter pour l’atteindre. Si plusieurs sujets correspondent à la description, vous connaissez la localisation de chacun d’eux.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "LDB",
      "page": 124
    }
  },
  {
    "id": "divination-vision-de-l-avenir",
    "nom": "Vision de l’avenir",
    "tradition": "divination",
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
    "effet": "Pendant la durée du sort, vos déplacements ne déclenchent pas d’attaques gratuites, vous imposez 2 désavantages aux jets d’attaque contre vous et vous effectuez vos tests d’Agilité avec 2 avantages pour résister aux attaques et aux effets néfastes.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "LDB",
      "page": 124
    }
  },
  {
    "id": "divination-vision",
    "nom": "Vision",
    "tradition": "divination",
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
    "effet": "Pendant la durée du sort, vous bénéficiez des avantages suivants : • Vous voyez dans des zones d’ombres et de ténèbres comme si elles étaient éclairées. • Vous voyez à travers tout ce qui peut dissimuler des choses, les déguiser ou les rendre invisibles. • Vous percevez les auras autour des objets affectés par la magie et vous identifiez automatiquement ce qui a été créé par des sorts d’illusion. • Vous voyez les créatures sous l’effet de sorts de Transformation telles qu’elles sont réellement. • Tant que vous vous concentrez, vous pouvez utiliser une action pour focaliser votre vision afin de voir à travers des obstacles solides. Vous pouvez voir à travers 1 m de bois, 30 cm de pierre et 2,5 cm de métal.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "LDB",
      "page": 124
    }
  },
  {
    "id": "divination-clairvoyance",
    "nom": "Clairvoyance",
    "tradition": "divination",
    "voie": null,
    "type": "utilitaire",
    "rang": 5,
    "conditions": null,
    "cible": "Une boule de cristal à portée de votre allonge",
    "zone": null,
    "duree": "Concentration, jusqu’à 1 h ; voir l’effet",
    "dureeNorm": {
      "type": "concentration",
      "max": "jusqu’à 1 h ; voir l’effet"
    },
    "effet": "Vous touchez la cible et vous vous concentrez pendant 1 min ; pendant ce temps, vous visualisez un endroit que vous avez vu au moins une fois d’un volume d’environ 10 m de côté et qui se situe jusqu’à 1 500 m de vous. Au bout de ce temps, la boule de cristal se remplit de fumée qui se dissipe pour vous révéler le lieu visualisé. La boule de cristal révèle ce lieu à tous ceux qui peuvent le voir pendant toute la durée du sort.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "LDB",
      "page": 125
    }
  },
  {
    "id": "eau-gel",
    "nom": "Gel",
    "tradition": "eau",
    "voie": null,
    "type": "attaque",
    "rang": 0,
    "conditions": null,
    "cible": "Une créature vivante à portée courte",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "La température chute autour de la cible. Faites un jet d’attaque de Volonté contre son Agilité. En cas de succès, elle subit 1d3 dégâts et elle est immobilisée pendant 1 round.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": "La cible subit 1d3 dégâts supplémentaires.",
    "aura": null,
    "source": {
      "livre": "LDB",
      "page": 125
    }
  },
  {
    "id": "eau-production-d-eau",
    "nom": "Production d’eau",
    "tradition": "eau",
    "voie": null,
    "type": "utilitaire",
    "rang": 0,
    "conditions": null,
    "cible": "Une coupe, un bol ou un récipient similaire à portée de votre allonge.",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Vous touchez la cible qui se remplit d’eau fraîche et propre.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "LDB",
      "page": 125
    }
  },
  {
    "id": "eau-noyade",
    "nom": "Noyade",
    "tradition": "eau",
    "voie": null,
    "type": "attaque",
    "rang": 1,
    "conditions": null,
    "cible": "Une créature à portée courte qui respire de l’air",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "De l’eau s’accumule dans les poumons de la cible ou dans un organe similaire. Elle doit réussir un test de Force ou subir 1d6 + 2 dégâts et être affaiblie. À la fin de chaque round durant lequel la cible est ainsi affaiblie, elle doit effectuer un test de Force avec 1 avantage et se débarrasse de cette affliction si elle réussit. Après trois échecs, elle suffoque et meurt.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "LDB",
      "page": 125
    }
  },
  {
    "id": "eau-projection-de-glace",
    "nom": "Projection de glace",
    "tradition": "eau",
    "voie": null,
    "type": "attaque",
    "rang": 1,
    "conditions": null,
    "cible": null,
    "zone": "Un cône de 3 m de long ayant pour origine un point à portée de votre allonge.",
    "duree": null,
    "dureeNorm": null,
    "effet": "Vous projetez des fragments tranchants de glace qui infligent 2d6 + 2 dégâts à tout ce qui se trouve dans la zone d’effet ou la moitié en cas de succès à un test d’Agilité. Le sol dans la zone devient un terrain difficile pendant 1 round.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "LDB",
      "page": 125
    }
  },
  {
    "id": "eau-source-de-vie",
    "nom": "Source de vie",
    "tradition": "eau",
    "voie": null,
    "type": "utilitaire",
    "rang": 1,
    "conditions": null,
    "cible": null,
    "zone": "Un hémisphère de 2 m de rayon centré sur un point au sol situé jusqu’à portée courte.",
    "duree": "1 min",
    "dureeNorm": {
      "type": "minutes",
      "n": 1
    },
    "effet": "Des eaux curatives obscurcissent partiellement la zone pendant la durée du sort. Chaque créature vivante qui s’y trouve n’a plus besoin de boire de l’eau jusqu’à la fin de son prochain repos. De plus, quand une créature dans la zone soigne des dégâts, elle en soigne 1d3 de plus.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "LDB",
      "page": 125
    }
  },
  {
    "id": "eau-geyser",
    "nom": "Geyser",
    "tradition": "eau",
    "voie": null,
    "type": "attaque",
    "rang": 2,
    "conditions": null,
    "cible": null,
    "zone": "Un cercle de 5 m de rayon centré sur un point au sol situé jusqu’à portée moyenne.",
    "duree": null,
    "dureeNorm": null,
    "effet": "Une colonne d’eau bouillante jaillit dans la zone et s’élève de 2d6 mètres avant de retomber en pluie dans un rayon égal\nà la moitié de cette hauteur hors de la zone d’effet. Cela éteint toutes les flammes non protégées. La force de l’eau déplace tous les objets non sécurisés de Gabarit 1 ou inférieur de 1d6 mètres à l’opposé du point d’origine ; de plus chaque créature dans la zone subit 2d6 + 2 dégâts à cause l’eau chaude et doit effectuer un test d’Agilité. Si une créature échoue, elle tombe à terre ou subit juste la moitié des dégâts si elle réussit.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "LDB",
      "page": 125
    }
  },
  {
    "id": "eau-vague",
    "nom": "Vague",
    "tradition": "eau",
    "voie": null,
    "type": "attaque",
    "rang": 2,
    "conditions": null,
    "cible": null,
    "zone": "Une ligne de 10 m de long, 10 m de hauteur et 1 m de large ayant pour origine un point au sol situé jusqu’à portée moyenne.",
    "duree": "1 round",
    "dureeNorm": {
      "type": "rounds",
      "n": 1
    },
    "effet": "L’eau se déverse dans la zone pendant la durée du sort. L’eau octroie un obscurcissement partiel et un abri mineur à tout ce qui se trouve dans son espace et derrière. De plus, elle éteint toutes les flammes dans la zone d’effet. Quand l’effet cesse, la ligne d’eau vacille et s’affaisse vers vous ou à l’opposé (vous choisissez) pour couvrir une zone de 10 m de long et de 10 de large. Chaque créature dans cette zone subit 1d6 dégâts et doit effectuer un test de Force. Si une créature échoue, elle tombe à terre ou subit juste la moitié des dégâts si elle réussit. Puis l’eau se répand de 10 m dans toutes les directions en éteignant les flammes avec lesquelles elle entre en contact.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "LDB",
      "page": 125
    }
  },
  {
    "id": "eau-force-de-la-maree",
    "nom": "Force de la marée",
    "tradition": "eau",
    "voie": null,
    "type": "attaque",
    "rang": 3,
    "conditions": null,
    "cible": "N’importe quel nombre de créatures jusqu’à portée moyenne.",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Chaque cible doit effectuer un test de Force avec 1 désavantage. Une créature qui échoue est déplacée de 2d6 mètres vers vous ou loin de vous (vous choisissez) et elle est étourdie pendant 1 round. Si elle réussit, elle est juste déplacée de la moitié de cette distance.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "LDB",
      "page": 125
    }
  },
  {
    "id": "eau-sphere-d-eau",
    "nom": "Sphère d’eau",
    "tradition": "eau",
    "voie": null,
    "type": "attaque",
    "rang": 3,
    "conditions": null,
    "cible": null,
    "zone": "Une sphère de 3 m de rayon centrée sur un point situé jusqu’à portée moyenne.",
    "duree": "Concentration, jusqu’à 1 min",
    "dureeNorm": {
      "type": "concentration",
      "max": "jusqu’à 1 min"
    },
    "effet": "La zone d’effet est remplie d’eau pendant toute la durée du sort. À chaque fois que vous utilisez une action pour vous concentrer sur ce sort, vous pouvez déplacer la sphère et tout ce qui se trouve dedans de 5 m dans n’importe quelle direction. Chaque créature dans la zone quand vous lancez le sort est piégée dans la sphère ainsi que toute créature dans un espace où elle pénètre. À la fin de chaque round jusqu’à ce que l’effet cesse, chaque créature respirant de l’air prise au piège de cette manière doit réussir un test de Force ou subir 2d6 dégâts. Une créature piégée de cette manière peut utiliser une action pour effectuer un test de Force. Si elle réussit, elle se libère en nageant et tombe à terre dans un espace dégagé de son choix à 1 m de la sphère.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "LDB",
      "page": 125
    }
  },
  {
    "id": "eau-froid-intense",
    "nom": "Froid intense",
    "tradition": "eau",
    "voie": null,
    "type": "attaque",
    "rang": 4,
    "conditions": null,
    "cible": null,
    "zone": "Un cône de 8 m de long ayant pour origine un point à portée de votre allonge.",
    "duree": null,
    "dureeNorm": null,
    "effet": "Un froid mortel se répand dans la zone d’effet gelant instantanément l’eau et les liquides à base d’eau, y compris les potions. Le froid inflige 7d6 dégâts à tout ce qui se trouve dans la zone. Chaque créature dans la zone d’effet qui obtient un succès à un test de Force subit la moitié des dégâts. Une créature neutralisée par ces dégâts est congelée et meurt instantanément.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "LDB",
      "page": 125
    }
  },
  {
    "id": "eau-lier-un-genie-des-eaux",
    "nom": "Lier un génie des eaux",
    "tradition": "eau",
    "voie": null,
    "type": "utilitaire",
    "rang": 5,
    "conditions": null,
    "cible": "Un cube de glace, de neige ou d’eau de 2 m de côté, ayant pour origine un point jusqu’à portée longue.",
    "zone": null,
    "duree": "1 min",
    "dureeNorm": {
      "type": "minutes",
      "n": 1
    },
    "effet": "À la fin du round durant lequel vous avez lancé ce sort, le cube devient un génie des eaux de Gabarit 2. Vous ne pouvez pas révoquer volontairement ce sort. Quand le génie apparaît, effectuez un jet d’attaque de Volonté contre sa Volonté. En cas de réussite, le génie est contraint, pendant la durée de l’effet. En cas d’échec, il est hostile.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "LDB",
      "page": 126
    }
  },
  {
    "id": "enchantement-envoutement",
    "nom": "Envoûtement",
    "tradition": "enchantement",
    "voie": null,
    "type": "attaque",
    "rang": 0,
    "conditions": null,
    "cible": "Une créature qui peut vous voir jusqu’à portée longue.",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Effectuez un jet d’attaque d’Intellect contre celui de la cible. En cas de succès, elle est déplacée de sa Vitesse.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": "Vous regagnez une utilisation de ce sort.",
    "aura": null,
    "source": {
      "livre": "LDB",
      "page": 126
    }
  },
  {
    "id": "enchantement-presence",
    "nom": "Présence",
    "tradition": "enchantement",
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
    "effet": "Pendant la durée du sort, les créatures habituellement attirées par des membres de votre espèce effectuent leurs jets d’attaque contre vous avec 1 désavantage.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "LDB",
      "page": 126
    }
  },
  {
    "id": "enchantement-charme",
    "nom": "Charme",
    "tradition": "enchantement",
    "voie": null,
    "type": "attaque",
    "rang": 1,
    "conditions": null,
    "cible": "Une créature à portée courte qui peut vous voir",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Effectuez un jet d’attaque d’Intellect contre la Volonté de la cible. Si vous, ou un membre de votre groupe avez attaqué la cible depuis la dernière fois que vous vous êtes reposé, vous effectuez le jet d’attaque avec 1 désavantage. Sur un succès, elle est charmée pendant 1 h ou jusqu’à ce qu’elle subisse des dégâts.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": "La cible est à la place charmée pendant 1d6 heures ou jusqu’à ce qu’elle subisse des dégâts.",
    "aura": null,
    "source": {
      "livre": "LDB",
      "page": 126
    }
  },
  {
    "id": "enchantement-domination",
    "nom": "Domination",
    "tradition": "enchantement",
    "voie": null,
    "type": "attaque",
    "rang": 1,
    "conditions": null,
    "cible": "Une créature à portée courte qui peut vous entendre.",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Effectuez un jet d’attaque d’Intellect contre la Volonté de la cible. Si la cible est charmée, vous faites le jet d’attaque avec 1 avantage. En cas de succès, elle est contrainte pendant 1 round.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": "Vous regagnez une utilisation de ce sort.",
    "aura": null,
    "source": {
      "livre": "LDB",
      "page": 126
    }
  },
  {
    "id": "enchantement-question",
    "nom": "Question",
    "tradition": "enchantement",
    "voie": null,
    "type": "attaque",
    "rang": 1,
    "conditions": null,
    "cible": "Une créature à portée courte qui peut vous entendre, vous voir et vous comprendre",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Vous posez une question à la cible et vous faites un jet d’attaque d’Intellect contre sa Volonté. En cas de succès, elle doit vous répondre sincèrement et au mieux de sa connaissance.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": "La cible est effrayée pendant 1 round.",
    "aura": null,
    "source": {
      "livre": "LDB",
      "page": 126
    }
  },
  {
    "id": "enchantement-asservissement-de-l-esprit",
    "nom": "Asservissement de l’esprit",
    "tradition": "enchantement",
    "voie": null,
    "type": "attaque",
    "rang": 2,
    "conditions": null,
    "cible": "Une créature à portée moyenne qui peut vous voir et vous entendre",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Effectuez un jet d’attaque d’Intellect contre la Volonté de la cible. Si vous, ou un membre de votre groupe avez attaqué la cible depuis la dernière fois que vous vous êtes reposé, vous effectuez le jet d’attaque avec 1 désavantage. Sur un succès, elle est étourdie pendant 1 min ou jusqu’à ce qu’elle subisse des dégâts. Tant qu’elle est étourdie de cette manière, vous effectuez vos jets d’attaque avec 1 avantage pour interagir socialement avec elle.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": "La cible est stupéfaite tant qu’elle est étourdie de cette manière.",
    "aura": null,
    "source": {
      "livre": "LDB",
      "page": 126
    }
  },
  {
    "id": "enchantement-contrainte",
    "nom": "Contrainte",
    "tradition": "enchantement",
    "voie": null,
    "type": "attaque",
    "rang": 2,
    "conditions": null,
    "cible": "Une créature à portée moyenne qui peut vous voir",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Effectuez un jet d’attaque d’Intellect contre la Volonté de la cible. Si vous, ou un membre de votre groupe avez attaqué la cible depuis la dernière fois que vous vous êtes reposé, vous effectuez le jet d’attaque avec 1 désavantage. Sur un succès, la cible est contrainte pendant 1 min ou jusqu’à ce qu’elle subisse des dégâts.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": "La cible est à la place charmée pendant 1 h ou jusqu’à ce qu’elle subisse des dégâts.",
    "aura": null,
    "source": {
      "livre": "LDB",
      "page": 126
    }
  },
  {
    "id": "enchantement-stupefaction",
    "nom": "Stupéfaction",
    "tradition": "enchantement",
    "voie": null,
    "type": "attaque",
    "rang": 3,
    "conditions": null,
    "cible": "Une créature à portée moyenne",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Effectuez un jet d’attaque d’Intellect contre la Volonté de la cible. Sur un succès, elle est immobilisée pendant 1 min ; tant qu’elle est immobilisée de cette manière, elle est aussi effrayée. Une fois par round quand la cible subit des dégâts, elle peut effectuer un test de Volonté et se débarrasse de l’affliction immobilisé en cas de succès.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": "La cible tombe à terre et ne peut plus se relever tant qu’elle est immobilisée de cette manière.",
    "aura": null,
    "source": {
      "livre": "LDB",
      "page": 126
    }
  },
  {
    "id": "enchantement-suggestion",
    "nom": "Suggestion",
    "tradition": "enchantement",
    "voie": null,
    "type": "attaque",
    "rang": 3,
    "conditions": null,
    "cible": "Une créature à portée courte qui peut vous voir et vous entendre",
    "zone": null,
    "duree": "Concentration, jusqu’à 1 min ; voir l’effet",
    "dureeNorm": {
      "type": "concentration",
      "max": "jusqu’à 1 min ; voir l’effet"
    },
    "effet": "Effectuez un jet d’attaque d’Intellect contre la Volonté de la cible. Sur un succès, elle est stupéfaite pendant la durée de l’effet ou jusqu’à ce qu’elle subisse des dégâts. Si vous vous concentrez pendant 1 min entière, décrivez une activité qui n’est pas de toute évidence suicidaire et qui peut être résumée en une phrase ou deux. Puis décrivez ce qui déclenche cette activité, comme atteindre un endroit précis ou entendre un mot ou une phrase. Si l’activité suggérée peut potentiellement être préjudiciable à la cible, à un être aimé ou à ses possessions, elle peut effectuer un test de Volonté et n’est pas affectée en cas de succès. Sinon, elle doit effectuer l’activité décrite si le déclencheur se produit à n’importe quel moment dans les huit heures qui suivent. Une fois que la cible a accompli l’activité, l’effet cesse.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "LDB",
      "page": 126
    }
  },
  {
    "id": "enchantement-seduction",
    "nom": "Séduction",
    "tradition": "enchantement",
    "voie": null,
    "type": "attaque",
    "rang": 4,
    "conditions": null,
    "cible": "N’importe quel nombre de créatures jusqu’à portée courte.",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Chaque cible doit effectuer un test de Volonté avec 1 désavantage. Une créature qui échoue est charmée jusqu’à ce que vous l’attaquiez ou que vous vous reposiez. Tant qu’elle est ainsi charmée, elle est affaiblie si elle se trouve au-delà d’une portée courte de vous.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "LDB",
      "page": 126
    }
  },
  {
    "id": "enchantement-asservissement",
    "nom": "Asservissement",
    "tradition": "enchantement",
    "voie": null,
    "type": "attaque",
    "rang": 5,
    "conditions": null,
    "cible": "Une créature à portée moyenne",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Effectuez un jet d’attaque d’Intellect contre la Volonté de la cible. Si vous, ou un membre de votre groupe avez attaqué la cible depuis la dernière fois que vous vous êtes reposé, vous effectuez le jet d’attaque avec 1 désavantage. En cas de succès, elle est charmée. Elle ne vieillit pas tant qu’elle est ainsi charmée. Quand elle subit des dégâts, elle peut effectuer un test de Volonté et elle se débarrasse de cette affliction si elle le réussit. Tant que vous êtes jusqu’à portée longue de la cible et qu’elle est charmée de cette manière, vous pouvez utiliser une action pour effectuer un jet d’attaque d’Intellect contre sa Volonté. En cas de succès, elle est contrainte pendant 1 min.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": "Si le total du jet d’attaque initial est égal à 20 ou plus et qu’il excède le seuil de difficulté de 5, vous effectuez les jets d’attaque de Volonté secondaires contre la cible charmée avec 2 avantages.",
    "aura": null,
    "source": {
      "livre": "LDB",
      "page": 127
    }
  },
  {
    "id": "feu-controle-des-flammes",
    "nom": "Contrôle des flammes",
    "tradition": "feu",
    "voie": null,
    "type": "utilitaire",
    "rang": 0,
    "conditions": null,
    "cible": "Un objet inflammable de Gabarit 1 ou inférieur jusqu’à portée courte.",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "La cible prend feu ou vous éteignez le feu qui la consume.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "LDB",
      "page": 127
    }
  },
  {
    "id": "feu-projectile-de-feu",
    "nom": "Projectile de feu",
    "tradition": "feu",
    "voie": null,
    "type": "attaque",
    "rang": 0,
    "conditions": null,
    "cible": "Une créature ou un objet à portée longue.",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Vous projetez un missile ardent sur une cible. Faites un jet d’attaque de Volonté contre son Agilité. En cas de succès, la cible subit 1d6 dégâts.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": "La cible subit 1d6 dégâts supplémentaires.",
    "aura": null,
    "source": {
      "livre": "LDB",
      "page": 127
    }
  },
  {
    "id": "feu-meteore",
    "nom": "Météore",
    "tradition": "feu",
    "voie": null,
    "type": "attaque",
    "rang": 1,
    "conditions": null,
    "cible": "Un point dans un espace situé à portée moyenne",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Vous projetez une pierre incandescente. Quand elle atteint la cible, ou si elle rencontre une créature ou un objet solide avant, elle explose. Les flammes se répandent dans une sphère de 1 m de rayon centrée sur la cible ou autour d’un point dans l’espace occupé par la créature ou l’objet, infligeant 2d6 + 2 dégâts à tout ce qui se trouve dans la zone. Les créatures présentes dans la zone subissent seulement la moitié des dégâts si elles réussissent un test d’Agilité.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "LDB",
      "page": 127
    }
  },
  {
    "id": "feu-protection-contre-les-flammes",
    "nom": "Protection contre les flammes",
    "tradition": "feu",
    "voie": null,
    "type": "utilitaire",
    "rang": 1,
    "conditions": null,
    "cible": "Une créature à portée de votre allonge",
    "zone": null,
    "duree": "1 h",
    "dureeNorm": {
      "type": "heures",
      "n": 1
    },
    "effet": "Vous touchez une cible. Pour toute la durée de l’effet, elle ne subit que la moitié des dégâts du feu.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "LDB",
      "page": 127
    }
  },
  {
    "id": "feu-souffle-de-feu",
    "nom": "Souffle de feu",
    "tradition": "feu",
    "voie": null,
    "type": "attaque",
    "rang": 1,
    "conditions": null,
    "cible": null,
    "zone": "Un cône de 3 m de long ayant pour origine un point à portée de votre allonge.",
    "duree": null,
    "dureeNorm": null,
    "effet": "Des flammes jaillissent de votre main infligeant 3d6 dégâts à tout ce qui se trouve dans la zone. Les créatures présentes subissent seulement la moitié des dégâts si elles réussissent un test d’Agilité.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "LDB",
      "page": 127
    }
  },
  {
    "id": "feu-salve-ardente",
    "nom": "Salve ardente",
    "tradition": "feu",
    "voie": null,
    "type": "attaque",
    "rang": 2,
    "conditions": null,
    "cible": "Jusqu’à trois créatures ou objets jusqu’à portée moyenne.",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Vous projetez trois missiles ardents que vous répartissez entre les cibles. Pour chaque missile, faites un jet d’attaque de Volonté contre l’Agilité de la cible choisie. En cas de succès, elle subit 1d6 + 1 dégâts.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": "La cible subit 1d3 dégâts supplémentaires.",
    "aura": null,
    "source": {
      "livre": "LDB",
      "page": 127
    }
  },
  {
    "id": "feu-voile-enflamme",
    "nom": "Voile enflammé",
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
    "effet": "Vous êtes enveloppé par les flammes pendant la durée du sort. Elles émettent de la lumière dans un rayon de 10 m autour de vous. Elles sont chaudes mais elles ne vous affectent pas, ni ce que vous portez. Pendant la durée du sort, vous subissez la moitié des dégâts du froid et vous ne pouvez pas être fatigué à cause d’une exposition à des températures froides. De plus, quand une créature vous touche ou obtient un succès à un jet d’attaque contre vous avec une arme de mêlée, elle subit 1d6 dégâts de feu.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": {
      "rayonM": 10,
      "familles": [
        "lumiere"
      ],
      "suit": true
    },
    "source": {
      "livre": "LDB",
      "page": 127
    }
  },
  {
    "id": "feu-boule-de-feu",
    "nom": "Boule de feu",
    "tradition": "feu",
    "voie": null,
    "type": "attaque",
    "rang": 3,
    "conditions": null,
    "cible": "Un point dans un espace situé à portée longue",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Vous projetez une sphère de feu. Quand elle atteint la cible, ou si elle rencontre une créature ou un objet solide avant, elle explose. Les flammes se répandent dans une sphère de 5 m de rayon centrée sur la cible ou autour d’un point dans l’espace occupé par la créature ou l’objet, infligeant 5d6 dégâts à tout ce qui se trouve dans la zone. Les créatures présentes subissent seulement la moitié des dégâts si elles réussissent un test d’Agilité.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "LDB",
      "page": 127
    }
  },
  {
    "id": "feu-immolation",
    "nom": "Immolation",
    "tradition": "feu",
    "voie": null,
    "type": "attaque",
    "rang": 3,
    "conditions": null,
    "cible": "Une créature ou un objet à portée moyenne.",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "La créature se consume et menace de prendre feu. Faites un jet d’attaque de Volonté contre son Agilité. Si l’attaque réussit, elle subit 4d6 dégâts et prend feu.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": "La cible subit 2d6 dégâts supplémentaires.",
    "aura": null,
    "source": {
      "livre": "LDB",
      "page": 127
    }
  },
  {
    "id": "feu-mur-de-feu",
    "nom": "Mur de feu",
    "tradition": "feu",
    "voie": null,
    "type": "attaque",
    "rang": 4,
    "conditions": null,
    "cible": null,
    "zone": "Une ligne façonnable de 10 m de long, 5 m de hauteur et 1 m de large ayant pour origine un point situé jusqu’à portée longue.",
    "duree": "1 min",
    "dureeNorm": {
      "type": "minutes",
      "n": 1
    },
    "effet": "Des flammes se répandent dans la zone pendant la durée du sort obscurcissant partiellement tout ce qui se trouve dedans ou derrière. Les créatures et les objets dans la zone d’effet quand vous lancez le sort ou qui y pénètrent subissent 3d6 dégâts. À la fin de chaque round, pendant la durée du sort, chaque créature et objet inflammable dans la zone d’effet subissent 3d6 dégâts et tout ce qui se trouve jusqu’à portée courte des limites de la zone subit 1d6 dégâts à moins de réussir un test de Force.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "LDB",
      "page": 127
    }
  },
  {
    "id": "feu-lier-un-genie-de-flammes",
    "nom": "Lier un génie de flammes",
    "tradition": "feu",
    "voie": null,
    "type": "utilitaire",
    "rang": 5,
    "conditions": null,
    "cible": "Un cube de feu de 2 m de côté, ayant pour origine un point jusqu’à portée longue.",
    "zone": null,
    "duree": "1 min",
    "dureeNorm": {
      "type": "minutes",
      "n": 1
    },
    "effet": "À la fin du round durant lequel vous avez lancé ce sort, le cube ciblé devient un génie des flammes de Gabarit 2. Vous ne pouvez pas révoquer volontairement ce sort. Quand le génie apparaît, effectuez un jet d’attaque de Volonté contre sa Volonté. En cas de réussite, le génie est contraint, pendant la durée de l’effet. En cas d’échec, il est hostile.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "LDB",
      "page": 127
    }
  },
  {
    "id": "illusion-clameur",
    "nom": "Clameur",
    "tradition": "illusion",
    "voie": null,
    "type": "utilitaire",
    "rang": 0,
    "conditions": null,
    "cible": "Un point dans un espace situé jusqu’à portée moyenne",
    "zone": null,
    "duree": "1 min",
    "dureeNorm": {
      "type": "minutes",
      "n": 1
    },
    "effet": "Un son de votre choix est émis à partir du point ciblé. Il peut s’agir d’un bruit ou d’une voix qui s’exprime dans une langue que vous connaissez et son volume peut être aussi doux qu’un murmure ou aussi bruyant qu’un coup de tonnerre. Pendant la durée du sort, vous pouvez modifier le son pour simuler des effets comme des épées qui s’entrechoquent, une conversation ou des bruits de pas qui approchent ou s’éloignent.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "LDB",
      "page": 128
    }
  },
  {
    "id": "illusion-deguisement",
    "nom": "Déguisement",
    "tradition": "illusion",
    "voie": null,
    "type": "utilitaire",
    "rang": 0,
    "conditions": null,
    "cible": "Une créature à portée de votre allonge",
    "zone": null,
    "duree": "1 h",
    "dureeNorm": {
      "type": "heures",
      "n": 1
    },
    "effet": "Vous touchez la cible pour lui conférer un déguisement illusoire qui dure pendant la durée du sort. Vous décidez à quoi ressemble ce déguisement. Vous pouvez augmenter ou réduire la taille et le poids apparents de la cible de 25 %. Vous pouvez modifier l’apparence des vêtements et des équipements mais l’effet ne masque pas le bruit qu’ils font normalement.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "LDB",
      "page": 128
    }
  },
  {
    "id": "illusion-bonneteau",
    "nom": "Bonneteau",
    "tradition": "illusion",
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
    "effet": "Quatre doubles illusoires apparaissent dans des espaces dégagés à portée de votre allonge. Pendant la durée de l’effet, ces doubles se déplacent avec vous et changent continuellement de place pour qu’un observateur ne puisse savoir où vous êtes réellement. Les déplacements des doubles ne déclenchent pas d’attaques gratuites. Quand une créature obtient un succès sur un jet d’attaque contre votre Défense, votre Force ou votre Agilité, lancez 1d20 pour savoir si elle vous affecte vous ou un de vos doubles. Si elle affecte un des doubles, réduisez leur nombre de 1. L’effet cesse quand le dernier double disparaît.\nBonneteau\nNombre de doubles Touche un double sur un résultat de...\n4\n16 ou moins\n3\n15 ou moins\n2\n14 ou moins\n1\n10 ou moins",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": {
      "rayonM": null,
      "familles": [
        "zone"
      ],
      "suit": true
    },
    "source": {
      "livre": "LDB",
      "page": 129
    }
  },
  {
    "id": "illusion-chimere",
    "nom": "Chimère",
    "tradition": "illusion",
    "voie": null,
    "type": "utilitaire",
    "rang": 1,
    "conditions": null,
    "cible": null,
    "zone": "Un cube de 2 m de côté ayant pour origine un point que vous pouvez voir jusqu’à portée courte.",
    "duree": "1 h ; voir l’effet",
    "dureeNorm": {
      "type": "autre",
      "texte": "1 h ; voir l’effet"
    },
    "effet": "Une illusion visuelle et silencieuse d’une créature, d’un objet ou d’une force quelconque apparaît dans la zone d’effet. Si vous créez l’illusion d’une créature, elle se déplace et se comporte de manière réaliste pendant la durée du sort. Si l’illusion est attaquée, ou si vous ne pouvez pas la voir à la fin du round, l’effet cesse immédiatement.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "LDB",
      "page": 129
    }
  },
  {
    "id": "illusion-vertige",
    "nom": "Vertige",
    "tradition": "illusion",
    "voie": null,
    "type": "attaque",
    "rang": 1,
    "conditions": null,
    "cible": "Une créature vivante à portée courte",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "La cible voit son environnement tournoyer autour d’elle. Effectuez un jet d’attaque d’Intellect contre sa Perception. Sur un succès, elle est prise de vertiges pendant 1 min. Si elle se déplace de plus de 2 m au cours de son tour alors qu’elle est soumise à cet effet, elle doit effectuer un test d’Agilité. En cas d’échec, elle tombe à terre et termine son tour.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": "Tant qu’elle est prise de vertiges, la cible tombe également à terre quand elle subit des dégâts.",
    "aura": null,
    "source": {
      "livre": "LDB",
      "page": 129
    }
  },
  {
    "id": "illusion-fantasmagorie",
    "nom": "Fantasmagorie",
    "tradition": "illusion",
    "voie": null,
    "type": "utilitaire",
    "rang": 2,
    "conditions": null,
    "cible": null,
    "zone": "Un cube de 2 m de côté ayant pour origine un point que vous pouvez voir jusqu’à portée courte.",
    "duree": "1 h ; voir l’effet",
    "dureeNorm": {
      "type": "autre",
      "texte": "1 h ; voir l’effet"
    },
    "effet": "Une illusion visuelle et auditive d’une créature, d’un objet ou d’une force quelconque apparaît dans la zone d’effet. Si vous ne pouvez la voir à la fin du round, l’effet cesse immédiatement. Si vous créez l’illusion d’une force dangereuse, comme du feu ou de l’eau bouillante, une créature se déplaçant dans cet espace doit réussir un test de Perception ou subir 2d6 dégâts. Si vous créez l’illusion d’une créature, elle se déplace et se comporte de manière réaliste et utilise votre valeur d’Intellect pour ses caractéristiques, sa Défense et sa Santé. Elle ignore toutes les afflictions et disparaît quand elle est neutralisée, ce qui met un terme à l’effet. Pendant la durée du sort, vous pouvez utiliser une action pour déplacer l’illusion jusqu’à 10 m et attaquer une créature à 1 m d’elle qui peut la voir et qui pense qu’elle est réelle. Effectuez un jet d’attaque d’Intellect contre sa Perception. Sur un succès, la cible croit qu’elle a été blessée, brûlée ou affectée d’une autre manière par l’illusion et subit 2d6 dégâts.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": "La cible subit 2d6 dégâts supplémentaires.",
    "aura": null,
    "source": {
      "livre": "LDB",
      "page": 129
    }
  },
  {
    "id": "illusion-invisibilite",
    "nom": "Invisibilité",
    "tradition": "illusion",
    "voie": null,
    "type": "utilitaire",
    "rang": 2,
    "conditions": null,
    "cible": "Une créature ou un objet à portée de votre allonge",
    "zone": null,
    "duree": "1 min",
    "dureeNorm": {
      "type": "minutes",
      "n": 1
    },
    "effet": "Vous touchez la cible qui devient invisible pour la durée du sort.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "LDB",
      "page": 129
    }
  },
  {
    "id": "illusion-fantasme",
    "nom": "Fantasme",
    "tradition": "illusion",
    "voie": null,
    "type": "utilitaire",
    "rang": 3,
    "conditions": null,
    "cible": null,
    "zone": "Un cube de 4 m de côté ayant pour origine un point que vous pouvez voir jusqu’à portée longue.",
    "duree": "1 h ; voir l’effet",
    "dureeNorm": {
      "type": "autre",
      "texte": "1 h ; voir l’effet"
    },
    "effet": "Une illusion d’une créature, d’un objet ou d’une force qui semble en tous points réelle apparaît dans la zone. Si vous ne pouvez la voir à la fin du round, l’effet cesse immédiatement. Si vous créez l’illusion d’une force dangereuse, comme du feu ou de l’eau bouillante, une créature se déplaçant dans cet espace doit réussir un test de Perception ou subir 3d6 dégâts. Si vous créez l’illusion d’une créature, elle se déplace et se comporte de manière réaliste et utilise votre valeur d’Intellect pour ses caractéristiques, sa Défense et sa Santé. Elle ignore toutes les afflictions et disparaît quand elle est neutralisée, ce qui met un terme à l’effet. Pendant la durée du sort, vous pouvez utiliser une action pour déplacer l’illusion jusqu’à 10 m et attaquer une créature à 1 m d’elle qui peut la voir et qui pense qu’elle est réelle. Effectuez un jet d’attaque d’Intellect contre sa Perception. Sur un succès, la cible croit qu’elle a été blessée, brûlée ou affectée d’une autre manière par l’illusion et subit 4d6 dégâts.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": "La cible subit 2d6 dégâts supplémentaires.",
    "aura": null,
    "source": {
      "livre": "LDB",
      "page": 129
    }
  },
  {
    "id": "illusion-leurre",
    "nom": "Leurre",
    "tradition": "illusion",
    "voie": null,
    "type": "utilitaire",
    "rang": 3,
    "conditions": null,
    "cible": null,
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Vous pouvez utiliser une action déclenchée pour lancer ce sort quand une créature obtient un succès à un jet d’attaque contre vous. Le succès devient un échec et vous vous téléportez sur un espace dégagé de votre choix jusqu’à portée courte.",
    "declenche": "Vous pouvez utiliser une action déclenchée pour lancer ce sort quand une créature obtient un succès à un jet d’attaque contre vous. Le succès devient un échec et vous vous téléportez sur un espace dégagé de votre choix jusqu’à portée courte.",
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "LDB",
      "page": 129
    }
  },
  {
    "id": "illusion-mirage",
    "nom": "Mirage",
    "tradition": "illusion",
    "voie": null,
    "type": "utilitaire",
    "rang": 4,
    "conditions": null,
    "cible": null,
    "zone": "Un cylindre de 5 m de hauteur et de 10 m de rayon centré sur un point situé jusqu’à portée longue.",
    "duree": "Jusqu’à ce que vous vous soyez reposé.",
    "dureeNorm": {
      "type": "autre",
      "texte": "Jusqu’à ce que vous vous soyez reposé."
    },
    "effet": "Un terrain illusoire apparaît dans la zone d’effet et y reste pendant toute la durée du sort. Il semble réel à tous points de vue. Vous pouvez complètement modifier l’aspect du terrain actuel ou incorporer ses éléments dans l’illusion. L’illusion peut totalement masquer n’importe quel élément du terrain réel et dissimuler ses effets visuels. Par exemple, vous pouvez rendre un feu invisible et complètement masquer la lumière qu’il émet ; cependant, il dégage toujours de la chaleur et inflige des dégâts aux créatures qui entrent en contact avec lui.",
    "declenche": null,
    "sacrifice": "Vous pouvez dépenser une utilisation de ce sort pour lancer fantasme.",
    "permanence": "Si vous lancez ce sort dans la même zone tous les jours pendant un mois et un jour, l’effet devient permanent.",
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "LDB",
      "page": 129
    }
  },
  {
    "id": "illusion-double-illusoire",
    "nom": "Double illusoire",
    "tradition": "illusion",
    "voie": null,
    "type": "utilitaire",
    "rang": 5,
    "conditions": null,
    "cible": null,
    "zone": "Un cube suffisamment volumineux pour accommoder une créature de votre Gabarit, ayant pour origine un point jusqu’à portée courte.",
    "duree": "1 h ; voir l’effet",
    "dureeNorm": {
      "type": "autre",
      "texte": "1 h ; voir l’effet"
    },
    "effet": "Une copie illusoire de vous apparaît dans la zone d’effet. Cette copie est identique à vous à tous points de vue. Elle utilise vos attributs et vos caractéristiques. Cependant, elle ignore toutes les afflictions et disparaît quand elle est neutralisée, ce qui met un terme à l’effet. Quand vous vous déplacez, vous pouvez déplacer votre copie à votre Vitesse dans n’importe quelle direction et avec\nun mode de déplacement que vous pouvez utiliser. Vous pouvez choisir de lancer des sorts à partir de votre espace ou de celui de votre copie. Quand une créature obtient un succès à un jet d’attaque contre vous, vous pouvez utiliser une action déclenchée pour changer immédiatement de position avec votre copie et en faire la cible de l’attaque à votre place.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "LDB",
      "page": 129
    }
  },
  {
    "id": "interdit-langue-noire",
    "nom": "Langue noire",
    "tradition": "interdit",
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
    "effet": "Pendant la durée du sort, vous effectuez vos jets d’attaque d’Intellect et de Volonté avec 1 avantage contre les démons, les diables, les esprits et les morts-vivants.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "LDB",
      "page": 130
    }
  },
  {
    "id": "interdit-prejudice",
    "nom": "Préjudice",
    "tradition": "interdit",
    "voie": null,
    "type": "attaque",
    "rang": 0,
    "conditions": null,
    "cible": "Une créature vivante que vous pouvez voir jusqu’à portée courte.",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Des barbillons invisibles déchirent le corps d’une cible. Effectuez un jet d’attaque d’Intellect contre sa Force. Sur un succès, la cible subit un malus de –5 à sa Santé pendant 1 min.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": "Le malus à la Santé est de –10.",
    "aura": null,
    "source": {
      "livre": "LDB",
      "page": 130
    }
  },
  {
    "id": "interdit-odieuse-defecation",
    "nom": "Odieuse défécation",
    "tradition": "interdit",
    "voie": null,
    "type": "attaque",
    "rang": 1,
    "conditions": null,
    "cible": "Une créature vivante avec un corps physique jusqu’à portée moyenne.",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Les tripes de la cible se tordent et gargouillent bruyamment. Si sa Santé est de 10 ou moins, elle meurt instantanément, des flots de sang et d’excréments se répandant par tous ses orifices. Si sa Santé est supérieure à 10, effectuez un jet d’attaque d’Intellect contre sa Force. En cas de succès, elle subit 1d6 + 2 dégâts et elle est étourdie pendant 1 round tandis qu’elle expulse violemment et de manière spectaculaire le contenu de son estomac. Si ces dégâts neutralisent la cible, ses excréments, ses organes et son sang explosent à l’intérieur de son corps ce qui la tue. Chaque créature dans un rayon de 2 m autour d’un point de l’espace occupé par la cible doit effectuer un test de Volonté ; en cas d’échec, la créature est affaiblie pendant 1 round.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": "La cible subit 1d6 dégâts supplémentaires.",
    "aura": null,
    "source": {
      "livre": "LDB",
      "page": 130
    }
  },
  {
    "id": "interdit-soumission",
    "nom": "Soumission",
    "tradition": "interdit",
    "voie": null,
    "type": "attaque",
    "rang": 1,
    "conditions": null,
    "cible": "Une créature vivante jusqu’à portée courte",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Vous vous liez à l’âme de la victime. Effectuez un jet d’attaque d’Intellect contre sa Volonté. Sur un succès, pour la prochaine minute, la cible doit choisir à la fin de chaque round soit de subir 1d6 dégâts soit d’être contrainte pendant 1 round.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "LDB",
      "page": 130
    }
  },
  {
    "id": "interdit-vol-de-langue",
    "nom": "Vol de langue",
    "tradition": "interdit",
    "voie": null,
    "type": "attaque",
    "rang": 1,
    "conditions": null,
    "cible": "Une créature capable de parler jusqu’à portée courte.",
    "zone": null,
    "duree": "Concentration, jusqu’à 1 h",
    "dureeNorm": {
      "type": "concentration",
      "max": "jusqu’à 1 h"
    },
    "effet": "Vous crachez sur une cible. Effectuez un jet d’attaque d’Intellect contre sa Volonté. En cas de succès, votre langue se scinde en deux et vous prenez le contrôle de la bouche de la victime aussi longtemps que vous vous concentrez jusqu’à une durée maximale de 1 h. Jusqu’à la fin de l’effet, à chaque fois que vous parlez, vous pouvez utiliser votre bouche ou celle de la cible tant que cette dernière est au maximum à 1,5 km de vous. Quand vous parlez par la bouche de votre victime, elle s’exprime avec sa voix.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": "Vous n’avez pas besoin de vous concentrer.",
    "aura": null,
    "source": {
      "livre": "LDB",
      "page": 130
    }
  },
  {
    "id": "interdit-asticots-affames",
    "nom": "Asticots affamés",
    "tradition": "interdit",
    "voie": null,
    "type": "attaque",
    "rang": 2,
    "conditions": null,
    "cible": "Une créature vivante à portée moyenne",
    "zone": null,
    "duree": "1 min",
    "dureeNorm": {
      "type": "minutes",
      "n": 1
    },
    "effet": "Des asticots affamés emplissent le ventre de la cible et lui infligent 2d6 dégâts. À la fin de chaque round pendant la durée du sort, elle doit effectuer un test de Force ; si elle échoue, elle subit 1d6 dégâts et elle est affaiblie pendant 1 round. Si elle réussit, il n’y a pas d’effet ; après trois réussites, la cible vomit des asticots grouillants et l’effet cesse. Une cible qui est neutralisée par les effets de ce sort meurt instantanément et une nuée de mouches noires se répand dans une sphère de 5 m de rayon autour d’un point de son espace. La zone est fortement obscurcie par les mouches pendant 1 min ou jusqu’à ce qu’elles soient dispersées par le feu ou par le vent.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "LDB",
      "page": 130
    }
  },
  {
    "id": "interdit-occultation-de-la-vision",
    "nom": "Occultation de la vision",
    "tradition": "interdit",
    "voie": null,
    "type": "attaque",
    "rang": 2,
    "conditions": null,
    "cible": "Une créature dotée de la vue à portée courte",
    "zone": null,
    "duree": "Concentration, jusqu’à 1 min ; voir l’effet",
    "dureeNorm": {
      "type": "concentration",
      "max": "jusqu’à 1 min ; voir l’effet"
    },
    "effet": "Les yeux de la victime gonflent et font pression dans sa tête. Si sa Santé est de 15 ou moins, elle subit 2d6 dégâts, ses yeux explosent et elle devient aveugle. Si sa Santé est supérieure à 15, effectuez un jet d’Intellect contre sa Force ; le jet d’attaque s’effectue avec 1 désavantage si sa Santé est d’au moins 30. En cas de succès, la cible est aveuglée tant que vous vous concentrez jusqu’à un maximum de 1 min. À la fin de chaque round, jusqu’à la fin de l’effet, la cible doit réussir un test de Force ou subir 1d6 dégâts. Si elle obtient trois échecs avant la fin de l’effet, l’affliction aveuglé devient permanente, ses yeux ont explosé et son visage est maculé de ce qu’il en reste.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": "Vous n’avez pas besoin de vous concentrer.",
    "aura": null,
    "source": {
      "livre": "LDB",
      "page": 130
    }
  },
  {
    "id": "interdit-desir-envole",
    "nom": "Désir envolé",
    "tradition": "interdit",
    "voie": null,
    "type": "attaque",
    "rang": 3,
    "conditions": null,
    "cible": "Une créature vivante jusqu’à portée courte",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "La cible ressent une douleur interne aiguë. Effectuez un jet d’attaque d’Intellect contre sa Force. Sur un succès, la cible subit 3d6 dégâts et est étourdie pendant 1d6 rounds tandis que ce qui reste de son organe reproducteur tombe de son corps.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": "La cible subit 3d6 dégâts supplémentaires et tombe à terre ; elle ne peut se relever tant qu’elle est étourdie de cette manière.",
    "aura": null,
    "source": {
      "livre": "LDB",
      "page": 131
    }
  },
  {
    "id": "interdit-desossage",
    "nom": "Désossage",
    "tradition": "interdit",
    "voie": null,
    "type": "attaque",
    "rang": 3,
    "conditions": null,
    "cible": "Une créature avec un squelette jusqu’à portée moyenne",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Les os de la cible bougent sous sa peau. Effectuez un jet d’attaque d’Intellect contre sa Force. En cas de succès, elle subit 6d6 dégâts. Si la cible est neutralisée par ces dégâts, elle meurt instantanément ; ses os s’arrachent à sa chair pour devenir un cadavre animé du Gabarit de la cible qui apparaît dans l’espace qu’elle occupait. Le cadavre animé attaque la créature la plus proche à chaque round, en la déterminant aléatoirement s’il y en a plusieurs.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": "La cible subit 2d6 dégâts supplémentaires.",
    "aura": null,
    "source": {
      "livre": "LDB",
      "page": 131
    }
  },
  {
    "id": "interdit-permutation-d-ames",
    "nom": "Permutation d’âmes",
    "tradition": "interdit",
    "voie": null,
    "type": "attaque",
    "rang": 4,
    "conditions": null,
    "cible": "Deux créatures mortelles vivantes jusqu’à portée moyenne.",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Vous saisissez l’âme des cibles. Effectuez un jet d’attaque d’Intellect contre la Volonté de chacune d’elles. En cas de succès, la cible est étourdie pendant 1 min.\nSpécial. Si vous obtenez un succès contre les deux cibles, la permutation d’âme est permanente. Chacune d’elles cumule 1d6 en Folie. Chaque âme apporte les éléments suivants à son nouveau corps et, pour le reste, utilise les attributs, caractéristiques et capacités de son hôte : • Toutes les langues et professions • Valeurs d’Intellect et de volonté (recalculer sa Perception si nécessaire) • Valeurs de Folie et de Corruption • Tous les talents gagnés grâce aux voies • Toutes les traditions découvertes et tous les sorts connus",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": "La cible est également stupéfaite tant qu’elle est étourdie de cette manière.",
    "aura": null,
    "source": {
      "livre": "LDB",
      "page": 131
    }
  },
  {
    "id": "interdit-epouvantable-fusion",
    "nom": "Épouvantable fusion",
    "tradition": "interdit",
    "voie": null,
    "type": "attaque",
    "rang": 5,
    "conditions": null,
    "cible": "Deux créatures que vous pouvez voir à portée courte l’une de l’autre et jusqu’à portée moyenne de vous",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "La forme des cibles devient indistincte pendant un moment. Effectuez un jet d’attaque d’Intellect contre la Force de chacune d’elles. En cas de succès, la cible subit 3d6 dégâts et elle est affaiblie pendant 1 round.\nSpécial. Si vous obtenez un succès contre les deux cibles, leurs corps fusionnent de manière permanente en une seule créature qui est affaiblie jusqu’à la fin de son prochain repos. Il vous revient de déterminer l’apparence de la créature fusionnée. Elle combine les attributs, les caractéristiques et les autres capacités des cibles comme suit :\n• Elle a la valeur de Force la plus élevée des deux et la valeur d’Agilité la plus faible. Chaque cible conserve son propre Intellect et sa propre Volonté. • Elle cumule 2d6 en Folie à la place des valeurs de Folie des deux cibles (si elles en avaient une). Leurs valeurs de Corruption sont cumulées (si elles en ont une). • Les cibles occupent le même espace et cumulent leur Gabarit. Ajoutez la valeur de Santé la plus élevée à la moitié de la valeur de Santé la plus faible. La Vitesse de la créature fusionnée est de 6. • La créature fusionnée a les talents et les traits des deux cibles et si aucune des deux ne l’a déjà, elle gagne le trait terrifiant. • Bien qu’elles partagent le même corps, chaque cible peut effectuer un tour par round. L’une d’elles doit prendre un tour rapide et l’autre un tour lent ; si elles ne parviennent pas à se mettre d’accord, chacune d’elles lance 1d6 et celle qui obtient le meilleur résultat choisit.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": "La cible subit 3d6 dégâts supplémentaires.",
    "aura": null,
    "source": {
      "livre": "LDB",
      "page": 131
    }
  },
  {
    "id": "invocation-invocation-d-arme",
    "nom": "Invocation d’arme",
    "tradition": "invocation",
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
    "effet": "Une arme, ou des munitions, apparaît dans votre ou vos mains ou à vos pieds si vous n’avez pas les mains libres.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "LDB",
      "page": 132
    }
  },
  {
    "id": "invocation-invocation-de-festin",
    "nom": "Invocation de festin",
    "tradition": "invocation",
    "voie": null,
    "type": "utilitaire",
    "rang": 1,
    "conditions": null,
    "cible": null,
    "zone": "Un cube de 2 m de côté se manifestant à partir d’un point à portée de votre allonge.",
    "duree": "1 h ; voir l’effet",
    "dureeNorm": {
      "type": "autre",
      "texte": "1 h ; voir l’effet"
    },
    "effet": "Un somptueux festin apparaît sur une surface horizontale dans la zone d’effet. Il peut nourrir jusqu’à cinq créatures pour une journée. Tout ce qui n’est pas mangé disparaît une fois l’effet terminé.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "LDB",
      "page": 132
    }
  },
  {
    "id": "invocation-invocation-de-petit-monstre",
    "nom": "Invocation de petit monstre",
    "tradition": "invocation",
    "voie": null,
    "type": "utilitaire",
    "rang": 1,
    "conditions": null,
    "cible": null,
    "zone": "Un cube de 1 m de côté à partir d’un point jusqu’à portée moyenne et apparaissant sur une surface solide.",
    "duree": "1 min",
    "dureeNorm": {
      "type": "minutes",
      "n": 1
    },
    "effet": "Un petit monstre contraint apparaît dans la zone d’effet.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "LDB",
      "page": 132
    }
  },
  {
    "id": "invocation-invocation-directe",
    "nom": "Invocation directe",
    "tradition": "invocation",
    "voie": null,
    "type": "utilitaire",
    "rang": 0,
    "conditions": null,
    "cible": "Une créature à portée courte créée par votre utilisation d’un sort d’invocation",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Vous déplacez la cible de la moitié de sa Vitesse.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "LDB",
      "page": 132
    }
  },
  {
    "id": "invocation-invocation-d-objets-utiles",
    "nom": "Invocation d’objets utiles",
    "tradition": "invocation",
    "voie": null,
    "type": "utilitaire",
    "rang": 0,
    "conditions": null,
    "cible": null,
    "zone": "Un cube de 1 m de côté se manifestant à partir d’un point à portée de votre allonge.",
    "duree": "1 min",
    "dureeNorm": {
      "type": "minutes",
      "n": 1
    },
    "effet": "Un objet de Gabarit 1 ou inférieur non magique et d’une valeur inférieure ou égale à 1 ca apparaît dans la zone.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "LDB",
      "page": 132
    }
  },
  {
    "id": "invocation-invocation-de-destriers",
    "nom": "Invocation de destriers",
    "tradition": "invocation",
    "voie": null,
    "type": "utilitaire",
    "rang": 2,
    "conditions": null,
    "cible": null,
    "zone": "Un cube de 10 m de côté à partir d’un point jusqu’à portée moyenne et apparaissant sur une surface solide.",
    "duree": "2 h",
    "dureeNorm": {
      "type": "heures",
      "n": 2
    },
    "effet": "Un groupe de 1d6 destriers (comme des chevaux) apparaît dans la zone. Ils ont l’apparence de votre choix. Les destriers invoqués sont amicaux et sont contraints par toute créature qui les chevauche.",
    "declenche": null,
    "sacrifice": "Vous pouvez dépenser une utilisation de ce sort pour lancer invocation de petit monstre.",
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "LDB",
      "page": 132
    }
  },
  {
    "id": "invocation-invocation-de-monstre-moyen",
    "nom": "Invocation de monstre moyen",
    "tradition": "invocation",
    "voie": null,
    "type": "utilitaire",
    "rang": 2,
    "conditions": null,
    "cible": null,
    "zone": "Un cube de 2 m de côté à partir d’un point jusqu’à portée moyenne et apparaissant sur une surface solide.",
    "duree": "1 min",
    "dureeNorm": {
      "type": "minutes",
      "n": 1
    },
    "effet": "Vous invoquez dans la zone soit un monstre moyen contraint, soit deux petits monstres contraints.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "LDB",
      "page": 132
    }
  },
  {
    "id": "invocation-invocation-de-grand-monstre",
    "nom": "Invocation de grand monstre",
    "tradition": "invocation",
    "voie": null,
    "type": "utilitaire",
    "rang": 3,
    "conditions": null,
    "cible": null,
    "zone": "Un cube de 2 m de côté à partir d’un point jusqu’à portée moyenne et apparaissant sur une surface solide.",
    "duree": "1 min",
    "dureeNorm": {
      "type": "minutes",
      "n": 1
    },
    "effet": "Vous invoquez dans la zone soit un grand monstre contraint, soit deux monstres moyens contraints.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "LDB",
      "page": 132
    }
  },
  {
    "id": "invocation-invocation-de-mur",
    "nom": "Invocation de mur",
    "tradition": "invocation",
    "voie": null,
    "type": "utilitaire",
    "rang": 3,
    "conditions": null,
    "cible": null,
    "zone": "Une ligne façonnable de 10 m de long, de 5 m de haut et de 2 m de large, à partir d’un point situé dans la direction de votre choix et jusqu’à maximum portée longue tant qu’au moins deux côtés du mur reposent sur une surface solide.",
    "duree": "1 h ; voir l’effet",
    "dureeNorm": {
      "type": "autre",
      "texte": "1 h ; voir l’effet"
    },
    "effet": "Un mur de pierre occupe la zone pendant la durée de l’effet ou jusqu’à ce qu’il soit détruit. Il offre un abri total pour tout ce qui se trouve derrière. Chaque section de 1 m du mur a une Défense de 5 et une Santé de 50 et disparaît quand elle est détruite.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "LDB",
      "page": 133
    }
  },
  {
    "id": "invocation-invocation-d-abri",
    "nom": "Invocation d’abri",
    "tradition": "invocation",
    "voie": null,
    "type": "utilitaire",
    "rang": 4,
    "conditions": null,
    "cible": null,
    "zone": "Un cube de 20 m de côté à partir d’un point jusqu’à portée longue et apparaissant sur une surface solide ou liquide.",
    "duree": "12 h ; voir l’effet",
    "dureeNorm": {
      "type": "autre",
      "texte": "12 h ; voir l’effet"
    },
    "effet": "Vous devez vous concentrer pendant 1 min pour visualiser un bâtiment ou une île. Au bout de ce temps, ce que vous avez visualisé apparaît dans la zone d’effet et y reste pendant toute la durée du sort. Si vous invoquez un bâtiment, vous décidez à quoi il ressemble en définissant ses entrées, ses fenêtres et son nombre de pièces. Il inclut des lits pour un maximum de dix personnes, des chaises, des tables, de quoi manger et boire pour dix personnes et une cheminée avec un feu allumé. Si vous invoquez une île, vous pouvez y héberger jusqu’à dix personnes comme si vous aviez créé un bâtiment mais il s’agira de bungalows et de huttes.",
    "declenche": null,
    "sacrifice": "Vous pouvez dépenser une utilisation de ce sort pour lancer invocation de grand monstre.",
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "LDB",
      "page": 133
    }
  },
  {
    "id": "invocation-invocation-de-monstre-enorme",
    "nom": "Invocation de monstre énorme",
    "tradition": "invocation",
    "voie": null,
    "type": "utilitaire",
    "rang": 5,
    "conditions": null,
    "cible": null,
    "zone": "Un cube de 4 m de côté à partir d’un point jusqu’à portée moyenne et apparaissant sur une surface solide.",
    "duree": "1 min",
    "dureeNorm": {
      "type": "minutes",
      "n": 1
    },
    "effet": "Vous invoquez dans la zone soit un monstre énorme contraint, soit deux grands monstres contraints.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "LDB",
      "page": 133
    }
  },
  {
    "id": "malediction-malefice",
    "nom": "Maléfice",
    "tradition": "malediction",
    "voie": null,
    "type": "attaque",
    "rang": 0,
    "conditions": null,
    "cible": "Une créature à portée courte qui peut vous voir",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Effectuez un jet d’attaque d’Intellect contre la Volonté de la cible. Sur un succès, la cible est maudite pendant 1 min ou jusqu’à ce qu’elle subisse des dégâts. Tant qu’elle est maudite, la cible est affaiblie et vous effectuez vos jets d’attaque contre elle avec 1 avantage.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": "La cible est également étourdie pendant 1 round.",
    "aura": null,
    "source": {
      "livre": "LDB",
      "page": 133
    }
  },
  {
    "id": "malediction-variole",
    "nom": "Variole",
    "tradition": "malediction",
    "voie": null,
    "type": "attaque",
    "rang": 0,
    "conditions": null,
    "cible": "Une créature vivante jusqu’à portée courte",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Effectuez un jet d’attaque d’Intellect contre la Force de la cible. En cas de succès, son corps se couvre de pustules vertes et suintantes. La cible subit 1d3 dégâts à cause de la maladie et elle est effrayée pendant 1 round.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": "La cible est effrayée pendant 1 min.",
    "aura": null,
    "source": {
      "livre": "LDB",
      "page": 133
    }
  },
  {
    "id": "malediction-effroi",
    "nom": "Effroi",
    "tradition": "malediction",
    "voie": null,
    "type": "attaque",
    "rang": 1,
    "conditions": null,
    "cible": "Une créature à portée courte qui peut vous voir",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Effectuez un jet d’attaque d’Intellect contre la Volonté de la cible. En cas de succès, elle est effrayée pendant 1 min. Tant qu’elle est effrayée de cette manière, elle peut utiliser une action pour effectuer un test de Volonté et se débarrasser de cette affliction en cas de succès.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": "Tant qu’elle est effrayée de cette manière, la cible est également affaiblie.",
    "aura": null,
    "source": {
      "livre": "LDB",
      "page": 133
    }
  },
  {
    "id": "malediction-entrave",
    "nom": "Entrave",
    "tradition": "malediction",
    "voie": null,
    "type": "attaque",
    "rang": 1,
    "conditions": null,
    "cible": "Une créature vivante à portée courte",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Effectuez un jet d’attaque d’Intellect contre la Force de la cible. En cas de succès, elle est ralentie pendant 1 min.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": "La cible tombe à terre et ne peut plus se relever tant qu’elle est ralentie de cette manière.",
    "aura": null,
    "source": {
      "livre": "LDB",
      "page": 133
    }
  },
  {
    "id": "malediction-douleur",
    "nom": "Douleur",
    "tradition": "malediction",
    "voie": null,
    "type": "attaque",
    "rang": 1,
    "conditions": null,
    "cible": "Une créature vivante à portée courte",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Effectuez un jet d’attaque d’Intellect contre la Force de la cible. En cas de succès, pendant 1 min, à chaque fois qu’elle subit des dégâts, elle encaisse 1d6 dégâts supplémentaires.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": "De plus, pendant 1 min, à chaque fois que la cible subit des dégâts, elle est étourdie pendant 1 round.",
    "aura": null,
    "source": {
      "livre": "LDB",
      "page": 133
    }
  },
  {
    "id": "malediction-faiblesse",
    "nom": "Faiblesse",
    "tradition": "malediction",
    "voie": null,
    "type": "attaque",
    "rang": 2,
    "conditions": null,
    "cible": "Une créature à portée moyenne",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Effectuez un jet d’attaque d’Intellect contre la Force de la cible. En cas de succès, elle est maudite pendant 1 min. Tant qu’elle est maudite, la cible subit un malus de –10 à sa Santé et effectue ses jets d’attaque et ses tests de Force et d’Agilité avec 1 désavantage.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": "La malédiction dure jusqu’à ce que vous mourriez ou que vous la leviez.",
    "aura": null,
    "source": {
      "livre": "LDB",
      "page": 133
    }
  },
  {
    "id": "malediction-vulnerabilite",
    "nom": "Vulnérabilité",
    "tradition": "malediction",
    "voie": null,
    "type": "attaque",
    "rang": 2,
    "conditions": null,
    "cible": "Une créature à portée moyenne.",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Effectuez un jet d’attaque d’Intellect contre la Force de la cible. En cas de succès, elle est maudite pendant 1 min. Tant que la cible est maudite, les jets d’attaque contre elle sont effectués avec 1 avantage et elle effectue ses tests pour résister aux attaques avec 1 désavantage.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": "La malédiction dure jusqu’à ce que vous mourriez ou que vous la leviez.",
    "aura": null,
    "source": {
      "livre": "LDB",
      "page": 134
    }
  },
  {
    "id": "malediction-epouvante",
    "nom": "Épouvante",
    "tradition": "malediction",
    "voie": null,
    "type": "attaque",
    "rang": 3,
    "conditions": null,
    "cible": null,
    "zone": "Un cône de 10 m de long ayant pour origine un point à portée de votre allonge.",
    "duree": null,
    "dureeNorm": null,
    "effet": "Une vague de terreur déferle dans la zone d’effet. Chaque créature qui s’y trouve doit réussir un test de Volonté ou être effrayée pendant 1 min. Tant qu’elle est effrayée de cette manière, une créature doit choisir un tour rapide à chaque tour, en utilisant une action pour vous fuir par le chemin le moins dangereux. À la fin de chaque round, s’il n’y a aucun passage dégagé entre vous et la cible et qu’elle ne peut plus vous voir, elle peut effectuer un test de Volonté et se débarrasser de cette affliction en cas de succès.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "LDB",
      "page": 134
    }
  },
  {
    "id": "malediction-metamorphose-porcine",
    "nom": "Métamorphose porcine",
    "tradition": "malediction",
    "voie": null,
    "type": "attaque",
    "rang": 3,
    "conditions": null,
    "cible": "Jusqu’à trois créatures vivantes que vous pouvez voir jusqu’à portée moyenne.",
    "zone": null,
    "duree": "1 min ; voir l’effet",
    "dureeNorm": {
      "type": "autre",
      "texte": "1 min ; voir l’effet"
    },
    "effet": "Chaque créature doit effectuer un test de Force. En cas d’échec, une cible, ainsi que toutes ses affaires, est transformée en cochon (un petit animal) pendant la durée du sort. Tant qu’elle est transformée de cette manière, elle est effrayée et doit choisir un tour rapide à chaque tour, en utilisant une action pour vous fuir par le chemin le moins dangereux. L’effet cesse immédiatement si la cible subit des dégâts.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "LDB",
      "page": 134
    }
  },
  {
    "id": "malediction-crapaud",
    "nom": "Crapaud",
    "tradition": "malediction",
    "voie": null,
    "type": "attaque",
    "rang": 4,
    "conditions": null,
    "cible": "Une créature vivante que vous pouvez voir jusqu’à portée moyenne.",
    "zone": null,
    "duree": "Concentration, jusqu’à 1 min ; voir l’effet",
    "dureeNorm": {
      "type": "concentration",
      "max": "jusqu’à 1 min ; voir l’effet"
    },
    "effet": "Effectuez un jet d’attaque d’Intellect contre la Force de la cible ; effectuez ce jet avec 3 avantages si elle a une Santé de 40 ou moins. En cas de succès, elle est transformée en un crapaud inoffensif (un animal très petit) et reste sous cette forme tant que vous vous concentrez, jusqu’à un maximum d’une minute. Si votre concentration n’est pas interrompue pendant 1 min, la malédiction dure jusqu’à votre mort ou jusqu’à ce que vous utilisiez une action pour la lever. La malédiction est aussi levée si une vierge embrasse volontairement le crapaud.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": "La malédiction dure automatiquement jusqu’à votre mort ou jusqu’à ce que vous utilisiez une action pour la lever alors que la créature est à portée moyenne.",
    "aura": null,
    "source": {
      "livre": "LDB",
      "page": 134
    }
  },
  {
    "id": "malediction-petrification",
    "nom": "Pétrification",
    "tradition": "malediction",
    "voie": null,
    "type": "attaque",
    "rang": 5,
    "conditions": null,
    "cible": "Une créature jusqu’à portée moyenne qui a un corps physique.",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Effectuez un jet d’attaque d’Intellect contre la Force de la cible ; effectuez ce jet avec 3 avantages si elle a une Santé de 50 ou moins. En cas de succès, elle subit 7d6 + 10 dégâts et elle est ralentie pendant 1 min. Si la cible est neutralisée par ces dégâts, elle meurt instantanément et est transformée en statue de pierre.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": "La cible subit 3d6 dégâts supplémentaires.",
    "aura": null,
    "source": {
      "livre": "LDB",
      "page": 134
    }
  },
  {
    "id": "nature-glands-magiques",
    "nom": "Glands magiques",
    "tradition": "nature",
    "voie": null,
    "type": "attaque",
    "rang": 0,
    "conditions": null,
    "cible": "Jusqu’à cinq glands, noisettes ou graines à portée de votre allonge.",
    "zone": null,
    "duree": "1 h ; voir l’effet",
    "dureeNorm": {
      "type": "autre",
      "texte": "1 h ; voir l’effet"
    },
    "effet": "Vous touchez les cibles que vous imprégnez de magie pendant la durée du sort ou jusqu’à ce qu’une créature attaque avec. Une créature attaque avec un gland en le jetant sur une cible ou un objet à portée courte et en effectuant un jet d’attaque d’Agilité contre l’Agilité de cette cible. En cas de succès, cette dernière subit 1d3 dégâts et elle est ralentie pendant 1 round. Si elle est neutralisée par ces dégâts, elle est enracinée au sol et se transforme de manière permanente en jeune arbre.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": "La cible subit 1d6 dégâts supplémentaires.",
    "aura": null,
    "source": {
      "livre": "LDB",
      "page": 134
    }
  },
  {
    "id": "nature-peau-de-chene",
    "nom": "Peau de chêne",
    "tradition": "nature",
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
    "effet": "Pour la durée du sort, vous gagnez un bonus de +2 en Défense et quand vous tentez de vous cacher dans un environnement forestier, vous effectuez votre test d’Agilité avec 1 avantage.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "LDB",
      "page": 134
    }
  },
  {
    "id": "nature-baies-curatives",
    "nom": "Baies curatives",
    "tradition": "nature",
    "voie": null,
    "type": "utilitaire",
    "rang": 1,
    "conditions": null,
    "cible": "Jusqu’à trois baies fraîches à portée de votre allonge.",
    "zone": null,
    "duree": "8 h ; voir l’effet",
    "dureeNorm": {
      "type": "autre",
      "texte": "8 h ; voir l’effet"
    },
    "effet": "Vous touchez les cibles que vous imprégnez de magie pendant la durée du sort ou jusqu’à ce qu’elles soient consommées. Une créature vivante peut utiliser une action pour avaler une des baies ce qui lui permet de soigner un nombre de dégâts égal à la moitié de sa vitesse de guérison.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "LDB",
      "page": 134
    }
  },
  {
    "id": "nature-gourdin",
    "nom": "Gourdin",
    "tradition": "nature",
    "voie": null,
    "type": "utilitaire",
    "rang": 1,
    "conditions": null,
    "cible": "Une massue ou un bâton que vous tenez.",
    "zone": null,
    "duree": "1 h ; voir l’effet",
    "dureeNorm": {
      "type": "autre",
      "texte": "1 h ; voir l’effet"
    },
    "effet": "Vous imprégnez l’arme ciblée de magie pendant la durée du sort ou jusqu’à ce que vous la lâchiez. Tant que vous tenez l’arme ciblée, vous gagnez un bonus de +2 en Vitesse et vos attaques avec elle infligent 1d6 dégâts supplémentaires.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "LDB",
      "page": 134
    }
  },
  {
    "id": "nature-proliferation",
    "nom": "Prolifération",
    "tradition": "nature",
    "voie": null,
    "type": "utilitaire",
    "rang": 1,
    "conditions": null,
    "cible": null,
    "zone": "Un cercle de 10 m de rayon centré sur un point situé jusqu’à portée moyenne.",
    "duree": "1 h",
    "dureeNorm": {
      "type": "heures",
      "n": 1
    },
    "effet": "Des plantes grimpantes et des mauvaises herbes se répandent dans toute la zone qui devient un terrain difficile pendant la durée du sort. Quand l’effet cesse, ces plantes flétrissent et meurent.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "LDB",
      "page": 135
    }
  },
  {
    "id": "nature-vignes-entravantes",
    "nom": "Vignes entravantes",
    "tradition": "nature",
    "voie": null,
    "type": "attaque",
    "rang": 2,
    "conditions": null,
    "cible": "Jusqu’à cinq créatures à portée moyenne.",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Des vignes jaillissent sous les cibles. Chacune d’elles doit réussir un jet d’Agilité ou être immobilisée pendant 1 min. Une cible peut utiliser une action pour se débarrasser de cette affliction en arrachant les vignes.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "LDB",
      "page": 135
    }
  },
  {
    "id": "nature-pommes-de-pin-incandescentes",
    "nom": "Pommes de pin incandescentes",
    "tradition": "nature",
    "voie": null,
    "type": "attaque",
    "rang": 2,
    "conditions": null,
    "cible": "Jusqu’à 5 pommes de pin, noisettes ou graines à portée de votre allonge.",
    "zone": null,
    "duree": "8 h ; voir l’effet",
    "dureeNorm": {
      "type": "autre",
      "texte": "8 h ; voir l’effet"
    },
    "effet": "Vous touchez les cibles que vous imprégnez de magie pendant la durée du sort ou jusqu’à ce qu’une créature attaque avec. Un objet imprégné de magie dégage de la lumière dans un rayon de 5 m. Une créature attaque avec en le jetant sur une cible ou un objet à portée moyenne et en effectuant un jet d’attaque d’Agilité contre l’Agilité de cette cible. En cas de succès, la cible subit 1d6 dégâts et tout ce qui se trouve à 1 m d’elle subit 1d3 dégâts à cause des projections enflammées.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": "La cible de l’attaque subit 1d6 dégâts supplémentaires.",
    "aura": null,
    "source": {
      "livre": "LDB",
      "page": 135
    }
  },
  {
    "id": "nature-arpenteur-des-forets",
    "nom": "Arpenteur des forêts",
    "tradition": "nature",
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
    "effet": "Vous, et tout ce que vous portez, devenez vert clair pendant toute la durée du sort. Le temps que dure cet effet, vous pouvez entrer dans un espace occupé par une plante de votre Gabarit ou plus grande et instantanément ressortir par un espace libre adjacent à une autre plante de votre Gabarit ou plus grande située jusqu’à portée moyenne de votre point de départ.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "LDB",
      "page": 135
    }
  },
  {
    "id": "nature-ronces",
    "nom": "Ronces",
    "tradition": "nature",
    "voie": null,
    "type": "utilitaire",
    "rang": 3,
    "conditions": null,
    "cible": null,
    "zone": "Un cercle de 10 m de rayon centré sur un point situé jusqu’à portée moyenne.",
    "duree": "1 min",
    "dureeNorm": {
      "type": "minutes",
      "n": 1
    },
    "effet": "Des ronces avec des épines tranchantes comme des rasoirs se répandent dans la zone qui devient un terrain difficile pendant la durée du sort. Quand l’effet cesse, les ronces flétrissent et meurent. Toute créature qui entre dans cette zone ou qui la traverse doit réussir un test d’Agilité avec 1 désavantage ou subir 1d6 dégâts.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "LDB",
      "page": 135
    }
  },
  {
    "id": "nature-forme-de-chene-gardien",
    "nom": "Forme de chêne gardien",
    "tradition": "nature",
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
    "effet": "Vous vous transformez en un puissant arbre animé. Pendant la durée du sort, vous ne pouvez pas lancer de sorts mais vous gagnez les avantages suivants : • Vous gagnez un bonus de +3 en Défense, de +15 en Santé et vous doublez votre Gabarit. • Vous effectuez vos jets d’attaque et vos tests de Force avec 1 avantage. • Vos branches sont considérées comme des armes de mêlée qui infligent 3d6 dégâts. • Vous pouvez utiliser une action déclenchée à votre tour pour dépenser une utilisation d’un sort de Nature. Si vous le faites, vous étendez la durée de ce sort d’un nombre de minutes égal au rang du sort.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "LDB",
      "page": 135
    }
  },
  {
    "id": "necromancie-emprise-spectrale",
    "nom": "Emprise spectrale",
    "tradition": "necromancie",
    "voie": null,
    "type": "attaque",
    "rang": 0,
    "conditions": null,
    "cible": "Une créature à portée moyenne",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Une ombre indistincte file vers la cible. Effectuez un jet d’attaque d’Intellect contre son Agilité. En cas de succès, elle subit 1d3 dégâts et effectue ses jets d’attaque avec 1 désavantage pendant 1 round.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": "La cible subit 1d6 dégâts supplémentaires.",
    "aura": null,
    "source": {
      "livre": "LDB",
      "page": 135
    }
  },
  {
    "id": "necromancie-se-cacher-des-morts-vivants",
    "nom": "Se cacher des morts-vivants",
    "tradition": "necromancie",
    "voie": null,
    "type": "utilitaire",
    "rang": 0,
    "conditions": null,
    "cible": null,
    "zone": null,
    "duree": "1 min ; voir l’effet",
    "dureeNorm": {
      "type": "autre",
      "texte": "1 min ; voir l’effet"
    },
    "effet": "Vous êtes caché des morts-vivants pendant la durée du sort. Cet effet cesse immédiatement si vous effectuez une attaque.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "LDB",
      "page": 135
    }
  },
  {
    "id": "necromancie-animation-de-cadavre",
    "nom": "Animation de cadavre",
    "tradition": "necromancie",
    "voie": null,
    "type": "utilitaire",
    "rang": 1,
    "conditions": null,
    "cible": "Un cadavre de Gabarit 1/2 ou 1 à portée de votre allonge.",
    "zone": null,
    "duree": "Concentration, jusqu’à 1 min",
    "dureeNorm": {
      "type": "concentration",
      "max": "jusqu’à 1 min"
    },
    "effet": "Vous touchez une cible. Si vous vous concentrez et maintenez le contact avec elle pendant 1 min, elle devient un cadavre animé contraint de son Gabarit.",
    "declenche": null,
    "sacrifice": "Vous pouvez dépenser une utilisation de ce sort pour lancer emprise spectrale.",
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "LDB",
      "page": 135
    }
  },
  {
    "id": "nature-colere-de-la-nature",
    "nom": "Colère de la nature",
    "tradition": "nature",
    "voie": null,
    "type": "attaque",
    "rang": 4,
    "conditions": null,
    "cible": "Jusqu’à cinq créatures à portée moyenne.",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Des vignes comme des fouets jaillissent et infligent 3d6 dégâts à chaque cible. Chacune d’elles doit effectuer un test d’Agilité. En cas d’échec, elle est déplacée de 6 m dans la direction de votre choix et immobilisée pendant 1 min. Une cible peut utiliser une action pour se débarrasser de cette affliction en réussissant un test de Force avec 1 désavantage.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "LDB",
      "page": 135
    }
  },
  {
    "id": "necromancie-emprise-du-tombeau",
    "nom": "Emprise du tombeau",
    "tradition": "necromancie",
    "voie": null,
    "type": "attaque",
    "rang": 1,
    "conditions": null,
    "cible": null,
    "zone": "Un cercle au sol de 5 m de rayon centré sur un point situé jusqu’à portée courte.",
    "duree": "1 min",
    "dureeNorm": {
      "type": "minutes",
      "n": 1
    },
    "effet": "Pendant la durée du sort, des ténèbres se répandent dans la zone ; des griffes osseuses et des mains pourrissantes jaillissent du sol qui devient un terrain difficile. Chaque créature dans la zone quand vous lancez ce sort ou qui s’y trouve à la fin d’un round doit effectuer un test d’Agilité. Une cible qui échoue subit 1d6 dégâts et elle est immobilisée pendant la durée de l’effet. Si elle était déjà immobilisée, elle subit 1d6 dégâts supplémentaires à la place. La créature peut utiliser une action pour se libérer ce qui met fin à cette affliction.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "LDB",
      "page": 136
    }
  },
  {
    "id": "necromancie-moisson-de-l-ame",
    "nom": "Moisson de l’âme",
    "tradition": "necromancie",
    "voie": null,
    "type": "attaque",
    "rang": 1,
    "conditions": null,
    "cible": "Une créature tuée depuis au maximum 1 round à portée courte.",
    "zone": null,
    "duree": "4 h ; voir l’effet",
    "dureeNorm": {
      "type": "autre",
      "texte": "4 h ; voir l’effet"
    },
    "effet": "Une sphère de lumière ténue s’élève au-dessus de la cible et vole vers vous pour tourner autour de votre corps pendant la durée du sort. Vous pouvez utiliser une action pour mettre un terme à cet effet et soigner autant de dégâts que votre vitesse de guérison. Jusqu’à ce que l’effet cesse, la créature ciblée ne peut être ramenée à la vie d’aucune manière.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "LDB",
      "page": 136
    }
  },
  {
    "id": "necromancie-crane-hurlant",
    "nom": "Crâne hurlant",
    "tradition": "necromancie",
    "voie": null,
    "type": "attaque",
    "rang": 2,
    "conditions": null,
    "cible": "Un point à portée de votre allonge.",
    "zone": null,
    "duree": "1 min ; voir l’effet",
    "dureeNorm": {
      "type": "autre",
      "texte": "1 min ; voir l’effet"
    },
    "effet": "Un crâne humain apparaît dans les airs, centré sur le point. Il a le trait volant, une Défense de 20 et une Santé de 10. Quand il subit autant de dégâts que sa Santé, il tombe en poussière et l’effet cesse immédiatement. Quand vous lancez ce sort, vous pouvez faire voler le crâne de 10 m et le faire hurler ; vous pouvez aussi le faire en utilisant une action ou une action déclenchée à votre tour pendant la durée du sort. Le hurlement se répand dans une sphère de 3 m de rayon centrée sur le crâne. Chaque créature qui peut entendre dans la zone d’effet doit réussir un test de Force ou subir 1d6 + 1 dégâts.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "LDB",
      "page": 136
    }
  },
  {
    "id": "necromancie-fracture",
    "nom": "Fracture",
    "tradition": "necromancie",
    "voie": null,
    "type": "attaque",
    "rang": 2,
    "conditions": null,
    "cible": "Une créature avec un squelette jusqu’à portée moyenne",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Effectuez un jet d’attaque d’Intellect contre la Force de la cible. En cas de succès, elle subit 3d6 + 5 dégâts. Si elle est neutralisée par ces dégâts, elle meurt instantanément et les os de son corps explosent dans un cône de 3 m de long provenant d’un point de son espace. Tout ce qui se trouve dans la zone d’effet subit 1d6 dégâts ; une créature qui réussit un test d’Agilité ne subit aucun dégât.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": "La cible subit 2d6 dégâts supplémentaires.",
    "aura": null,
    "source": {
      "livre": "LDB",
      "page": 136
    }
  },
  {
    "id": "necromancie-cannibalisation-de-la-magie",
    "nom": "Cannibalisation de la magie",
    "tradition": "necromancie",
    "voie": null,
    "type": "attaque",
    "rang": 3,
    "conditions": null,
    "cible": "Une créature à portée moyenne",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Effectuez un jet d’attaque d’Intellect contre la Force de la cible. En cas de succès, elle subit 3d6 dégâts et vous regagnez une utilisation d’un sort de rang 1 ou inférieur.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": "La cible subit 2d6 dégâts supplémentaires et, à la place, vous regagnez une utilisation d’un sort de rang 2 ou inférieur.",
    "aura": null,
    "source": {
      "livre": "LDB",
      "page": 136
    }
  },
  {
    "id": "necromancie-puits-de-sombre-puissance",
    "nom": "Puits de sombre puissance",
    "tradition": "necromancie",
    "voie": null,
    "type": "utilitaire",
    "rang": 3,
    "conditions": null,
    "cible": null,
    "zone": "Un cercle au sol de 5 m de rayon centré sur un point situé jusqu’à portée moyenne.",
    "duree": "1 min",
    "dureeNorm": {
      "type": "minutes",
      "n": 1
    },
    "effet": "Un glyphe apparaît sur le point désigné. Pendant toute la durée du sort, quand une créature dans la zone d’effet subit des dégâts, elle encaisse 2d6 dégâts supplémentaires.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "LDB",
      "page": 136
    }
  },
  {
    "id": "necromancie-sceau-des-portes-du-royaume-des-morts",
    "nom": "Sceau des portes du royaume des morts",
    "tradition": "necromancie",
    "voie": null,
    "type": "attaque",
    "rang": 4,
    "conditions": null,
    "cible": null,
    "zone": "Une sphère de 10 m de rayon centrée sur un point situé jusqu’à portée moyenne.",
    "duree": "1 min",
    "dureeNorm": {
      "type": "minutes",
      "n": 1
    },
    "effet": "Des vrilles d’énergie nécromantique se répandent dans la zone d’effet. Pendant la durée du sort, les morts-vivants dans la zone effectuent leurs jets d’attaque et leurs tests avec 1 avantage et les créatures vivantes autres que vous avec 1 désavantage. De plus, les créatures vivantes de Gabarit 1 ou 1/2 qui meurent dans la zone deviennent des cadavres animés contraints.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "LDB",
      "page": 136
    }
  },
  {
    "id": "necromancie-armee-des-morts",
    "nom": "Armée des morts",
    "tradition": "necromancie",
    "voie": null,
    "type": "utilitaire",
    "rang": 5,
    "conditions": null,
    "cible": null,
    "zone": "Un cercle au sol de 2 m de rayon centré sur un point situé jusqu’à portée moyenne.",
    "duree": "1 h",
    "dureeNorm": {
      "type": "heures",
      "n": 1
    },
    "effet": "La zone d’effet devient un terrain difficile pour la durée du sort. À la fin du round au cours duquel vous avez lancé ce sort, 2d6 cadavres animés contraints jaillissent du sol et se redressent. Tous les cadavres animés créés par ce sort sont considérés comme une seule créature pour déterminer combien de créatures mortes-vivantes contraintes vous pouvez contrôler. L’effet cesse quand le dernier de ces cadavres animés est détruit.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "LDB",
      "page": 136
    }
  },
  {
    "id": "ombre-lame-du-crepuscule",
    "nom": "Lame du crépuscule",
    "tradition": "ombre",
    "voie": null,
    "type": "utilitaire",
    "rang": 0,
    "conditions": null,
    "cible": null,
    "zone": null,
    "duree": "1 min ; voir l’effet",
    "dureeNorm": {
      "type": "autre",
      "texte": "1 min ; voir l’effet"
    },
    "effet": "Des volutes de ténèbres forment une lame solide dans votre main pour la durée du sort ou jusqu’à ce que vous la lâchiez. Cette lame fonctionne comme une arme secondaire rapide avec la propriété finesse qui inflige 1d6 dégâts. Elle inflige 1d6 dégâts supplémentaires quand vous obtenez un succès à un jet d’attaque contre une cible dans une zone obscurcie par les ombres ou les ténèbres. Quand vous lancez ce sort, vous pouvez immédiatement porter une attaque avec la lame créée par ce sort.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "LDB",
      "page": 137
    }
  },
  {
    "id": "ombre-mur-de-tenebres",
    "nom": "Mur de ténèbres",
    "tradition": "ombre",
    "voie": null,
    "type": "utilitaire",
    "rang": 0,
    "conditions": null,
    "cible": null,
    "zone": "Un cercle au sol de 2 m de rayon, dans n’importe quelle orientation, centré sur un point situé jusqu’à portée moyenne.",
    "duree": "1 min",
    "dureeNorm": {
      "type": "minutes",
      "n": 1
    },
    "effet": "La zone d’effet devient opaque pendant la durée du sort et obscurcit totalement ce qui se trouve derrière ou à l’intérieur, bloquant toutes les lumières générées par des sources naturelles.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "LDB",
      "page": 137
    }
  },
  {
    "id": "ombre-flechette-d-obscurite",
    "nom": "Fléchette d’obscurité",
    "tradition": "ombre",
    "voie": null,
    "type": "attaque",
    "rang": 1,
    "conditions": null,
    "cible": "Une créature à portée moyenne",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Un projectile de ténèbres jaillit de votre main. Effectuez un jet d’attaque d’Intellect contre l’Agilité de la cible. En cas de succès, elle subit 2d6 dégâts et effectue ses tests de Perception avec 3 désavantages pendant 1 min.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "LDB",
      "page": 137
    }
  },
  {
    "id": "ombre-tenebres",
    "nom": "Ténèbres",
    "tradition": "ombre",
    "voie": null,
    "type": "utilitaire",
    "rang": 1,
    "conditions": null,
    "cible": null,
    "zone": "Une sphère de 5 m de rayon centrée sur un point jusqu’à portée courte.",
    "duree": "1 min",
    "dureeNorm": {
      "type": "minutes",
      "n": 1
    },
    "effet": "Des ténèbres se déversent dans la zone d’effet, l’obscurcissant totalement pendant la durée du sort. Elles annulent la lumière provenant de sources naturelles et celles créées par des sorts de rang 0 et elles bloquent toute vision non magique autre que vision véritable. Si vous lancez ce sort sur un objet que vous touchez, la zone de ténèbres se déplace avec lui. Si vous couvrez complètement l’objet, l’effet du sort est suspendu jusqu’à ce que vous le découvriez.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "LDB",
      "page": 137
    }
  },
  {
    "id": "ombre-vision-des-tenebres",
    "nom": "Vision des ténèbres",
    "tradition": "ombre",
    "voie": null,
    "type": "utilitaire",
    "rang": 1,
    "conditions": null,
    "cible": "Une créature que vous touchez",
    "zone": null,
    "duree": "1 h",
    "dureeNorm": {
      "type": "heures",
      "n": 1
    },
    "effet": "Vous touchez la cible qui gagne vision des ténèbres pour la durée du sort.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "LDB",
      "page": 137
    }
  },
  {
    "id": "ombre-foulee-des-ombres",
    "nom": "Foulée des ombres",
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
    "effet": "Pendant la durée du sort, quand vous pénétrez dans un espace obscurci par des ombres ou des ténèbres, vous pouvez instantanément ressortir par un espace obscurci par des ombres ou des ténèbres jusqu’à portée moyenne de votre point d’origine. Vous pouvez vous déplacer ainsi une fois par round.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "LDB",
      "page": 137
    }
  },
  {
    "id": "ombre-monstre-de-l-ombre",
    "nom": "Monstre de l’ombre",
    "tradition": "ombre",
    "voie": null,
    "type": "utilitaire",
    "rang": 2,
    "conditions": null,
    "cible": null,
    "zone": "Un cube de 1 m de côté ayant pour origine un point jusqu’à portée moyenne.",
    "duree": "1 min",
    "dureeNorm": {
      "type": "minutes",
      "n": 1
    },
    "effet": "Des filaments de ténèbres se concentrent dans la zone pour former un monstre moyen contraint avec le trait volant. Ce monstre peut avoir l’apparence de votre choix. S’il est neutralisé, l’effet cesse.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "LDB",
      "page": 137
    }
  },
  {
    "id": "ombre-eclairs-noirs-du-royaume-des-morts",
    "nom": "Éclairs noirs du royaume des morts",
    "tradition": "ombre",
    "voie": null,
    "type": "attaque",
    "rang": 3,
    "conditions": null,
    "cible": "Jusqu’à trois créatures à portée moyenne.",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Trois projectiles de ténèbres crépitantes jaillissent de votre main, que vous répartissez comme bon vous semble entre les cibles. Pour chaque missile, faites un jet d’attaque d’Intellect contre l’Agilité de la cible désignée. En cas de succès, elle subit 2d6 dégâts et elle est éloignée de vous de 1d6 m.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": "La cible subit 1d6 dégâts supplémentaires.",
    "aura": null,
    "source": {
      "livre": "LDB",
      "page": 137
    }
  },
  {
    "id": "ombre-magie-des-ombres",
    "nom": "Magie des ombres",
    "tradition": "ombre",
    "voie": null,
    "type": "utilitaire",
    "rang": 3,
    "conditions": null,
    "cible": null,
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Choisissez un de vos sorts de rang 2 ou inférieur d’une autre tradition que celle de l’Ombre. Vous lancez ce sort sans dépenser une de ses utilisations et même s’il ne vous en reste aucune.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "LDB",
      "page": 137
    }
  },
  {
    "id": "ombre-sombres-portails",
    "nom": "Sombres portails",
    "tradition": "ombre",
    "voie": null,
    "type": "utilitaire",
    "rang": 4,
    "conditions": null,
    "cible": null,
    "zone": "Six cubes, d’un mètre de côté chacun, jusqu’à portée longue",
    "duree": "1 min",
    "dureeNorm": {
      "type": "minutes",
      "n": 1
    },
    "effet": "Chaque cube est empli de ténèbres, obscurcissant totalement son espace et bloquant toute vision non magique autre que vision véritable. Assignez un chiffre entre 1 et 6 à chaque cube. Quand une créature entre dans un des cubes, elle doit effectuer un test d’Intellect pour choisir par lequel elle veut ressortir. Si elle réussit, elle ressort instantanément dans un espace dégagé adjacent au cube choisi. Si elle rate, la créature lance 1d6 pour déterminer par lequel elle ressort. Dans les deux cas, la créature décide dans quelle direction elle quitte le cube.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "LDB",
      "page": 137
    }
  },
  {
    "id": "ombre-affaiblissement",
    "nom": "Affaiblissement",
    "tradition": "ombre",
    "voie": null,
    "type": "attaque",
    "rang": 5,
    "conditions": null,
    "cible": "Une créature vivante jusqu’à portée longue",
    "zone": null,
    "duree": "1 h",
    "dureeNorm": {
      "type": "heures",
      "n": 1
    },
    "effet": "Un rayon noir jaillit de la paume de votre main. Effectuez un jet d’attaque d’Intellect contre l’Agilité de la cible. Sur un succès, elle subit un malus de −20 à sa Santé pendant 1 h. Tant que ce malus s’applique, elle est également affaiblie.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": "Le malus est, à la place, de –30.",
    "aura": null,
    "source": {
      "livre": "LDB",
      "page": 137
    }
  },
  {
    "id": "primordiale-bete-interieure",
    "nom": "Bête intérieure",
    "tradition": "primordiale",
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
    "effet": "Vous yeux brillent, votre peau se couvre de fourrure, vos ongles grandissent et vos dents se transforment en crocs. Pendant la durée du sort, vous gagnez vision des ténèbres, un bonus de +2 en Vitesse et vos attaques à mains nues et vos armes naturelles infligent 1d6 dégâts supplémentaires.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "LDB",
      "page": 137
    }
  },
  {
    "id": "primordiale-se-cacher-des-animaux",
    "nom": "Se cacher des animaux",
    "tradition": "primordiale",
    "voie": null,
    "type": "utilitaire",
    "rang": 0,
    "conditions": null,
    "cible": null,
    "zone": null,
    "duree": "1 min ; voir l’effet",
    "dureeNorm": {
      "type": "autre",
      "texte": "1 min ; voir l’effet"
    },
    "effet": "Vous êtes caché des animaux pendant la durée du sort. Cet effet cesse immédiatement si vous effectuez une attaque.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "LDB",
      "page": 138
    }
  },
  {
    "id": "primordiale-amitie-animale",
    "nom": "Amitié animale",
    "tradition": "primordiale",
    "voie": null,
    "type": "attaque",
    "rang": 1,
    "conditions": null,
    "cible": "Un animal que vous pouvez voir jusqu’à portée courte.",
    "zone": null,
    "duree": "Jusqu’à ce que vous vous reposiez ; voir l’effet",
    "dureeNorm": {
      "type": "autre",
      "texte": "Jusqu’à ce que vous vous reposiez ; voir l’effet"
    },
    "effet": "Faites un jet d’attaque de Volonté contre sa Volonté. Vous effectuez le jet d’attaque avec 1 avantage si vous êtes sous l’effet du sort langue bestiale. Si la Santé de la cible est supérieure à la vôtre, le sort échoue et son utilisation est gâchée. En cas de succès, elle est charmée jusqu’à ce que vous vous reposiez. Elle vous accompagne pendant vos aventures et vous aide du mieux qu’elle peut, mais elle reste sous le contrôle du MJ. Vous pouvez avoir un nombre d’animaux ainsi charmés égal à votre valeur de Puissance. Si vous excédez ce nombre en lançant ce sort, l’effet cesse immédiatement pour l’animal le plus longuement affecté.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": "La cible est charmée de manière permanente.",
    "aura": null,
    "source": {
      "livre": "LDB",
      "page": 138
    }
  },
  {
    "id": "primordiale-appel-d-un-petit-animal",
    "nom": "Appel d’un petit animal",
    "tradition": "primordiale",
    "voie": null,
    "type": "utilitaire",
    "rang": 1,
    "conditions": null,
    "cible": null,
    "zone": "Un cube de 1 m de côté à partir d’un point jusqu’à portée moyenne et apparaissant sur une surface solide.",
    "duree": "1 h",
    "dureeNorm": {
      "type": "heures",
      "n": 1
    },
    "effet": "Un petit animal contraint, ou un animal très petit, apparaît dans la zone. Un animal très petit peut avoir un des traits suivants : grimpeur, volant, venimeux ou nageur. L’animal est d’une espèce appropriée pour l’environnement dans lequel vous avez lancé le sort. Quand l’effet se termine, ou si l’animal est neutralisé, il retourne d’où il est venu.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "LDB",
      "page": 138
    }
  },
  {
    "id": "primordiale-langue-bestiale",
    "nom": "Langue bestiale",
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
    "effet": "Pendant la durée du sort, vous pouvez communiquer avec les animaux qui peuvent vous entendre.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "LDB",
      "page": 138
    }
  },
  {
    "id": "primordiale-appel-d-un-animal-moyen",
    "nom": "Appel d’un animal moyen",
    "tradition": "primordiale",
    "voie": null,
    "type": "utilitaire",
    "rang": 2,
    "conditions": null,
    "cible": null,
    "zone": "Un cube de 1 m de côté à partir d’un point jusqu’à portée moyenne et apparaissant sur une surface solide.",
    "duree": "1 h",
    "dureeNorm": {
      "type": "heures",
      "n": 1
    },
    "effet": "Le sort fonctionne comme appel d’un petit animal mais c’est un animal moyen contraint, un petit animal ou un animal très petit qui apparaît dans la zone d’effet. Un animal très petit ou petit peut avoir un des traits suivants : grimpeur, volant, venimeux ou nageur.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "LDB",
      "page": 138
    }
  },
  {
    "id": "primordiale-bete-sanguinaire",
    "nom": "Bête sanguinaire",
    "tradition": "primordiale",
    "voie": null,
    "type": "utilitaire",
    "rang": 2,
    "conditions": null,
    "cible": "Vous ou un animal à portée courte.",
    "zone": null,
    "duree": "1 min",
    "dureeNorm": {
      "type": "minutes",
      "n": 1
    },
    "effet": "La cible devient une bête sauvage. Pendant la durée du sort, son Gabarit augmente à 1, ou augmente de 1 si elle a un Gabarit supérieur ou égal à 1, et ses attaques à mains nues et avec ses armes naturelles infligent 1d6 dégâts supplémentaires.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "LDB",
      "page": 138
    }
  },
  {
    "id": "primordiale-appel-d-un-grand-animal",
    "nom": "Appel d’un grand animal",
    "tradition": "primordiale",
    "voie": null,
    "type": "utilitaire",
    "rang": 3,
    "conditions": null,
    "cible": null,
    "zone": "Un cube de 2 m de côté à partir d’un point jusqu’à portée moyenne et apparaissant sur une surface solide.",
    "duree": "1 h",
    "dureeNorm": {
      "type": "heures",
      "n": 1
    },
    "effet": "Le sort fonctionne comme appel d’un petit animal mais c’est un grand animal contraint, un animal moyen ou un petit animal qui apparaît dans la zone d’effet. Un animal moyen ou petit peut avoir un des traits suivants : grimpeur, volant, venimeux ou nageur.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "LDB",
      "page": 138
    }
  },
  {
    "id": "primordiale-bond",
    "nom": "Bond",
    "tradition": "primordiale",
    "voie": null,
    "type": "attaque",
    "rang": 3,
    "conditions": "Vous devez être sous l’effet du sort bête intérieure.",
    "cible": null,
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Vous vous déplacez au double de votre Vitesse. À n’importe quel moment de votre déplacement, vous pouvez effectuer une attaque avec une arme naturelle ou à mains nues contre une cible à portée de votre allonge en utilisant la Volonté à la place de l’attribut normalement utilisé pour cette attaque. En cas de succès, la cible subit les dégâts de l’attaque plus 4d6 dégâts supplémentaires et tombe à terre.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "LDB",
      "page": 138
    }
  },
  {
    "id": "primordiale-appel-de-la-nature",
    "nom": "Appel de la nature",
    "tradition": "primordiale",
    "voie": null,
    "type": "utilitaire",
    "rang": 4,
    "conditions": null,
    "cible": "Jusqu’à cinq créatures à portée courte.",
    "zone": null,
    "duree": "1 min",
    "dureeNorm": {
      "type": "minutes",
      "n": 1
    },
    "effet": "Les cibles gagnent des traits bestiaux. Pendant la durée du sort, chacune d’elles bénéficie d’un bonus de +10 en Santé et de +2 en Vitesse et ses attaques à mains nues et avec ses armes naturelles infligent 1d6 dégâts supplémentaires.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "LDB",
      "page": 138
    }
  },
  {
    "id": "primordiale-appel-d-un-animal-enorme",
    "nom": "Appel d’un animal énorme",
    "tradition": "primordiale",
    "voie": null,
    "type": "utilitaire",
    "rang": 5,
    "conditions": null,
    "cible": null,
    "zone": "Un cube de 3 m de côté à partir d’un point jusqu’à portée moyenne et apparaissant sur une surface solide.",
    "duree": "1 h",
    "dureeNorm": {
      "type": "heures",
      "n": 1
    },
    "effet": "Le sort fonctionne comme appel d’un petit animal mais c’est un animal énorme contraint, un grand animal ou un animal moyen qui apparaît dans la zone d’effet. Un animal moyen ou grand peut avoir un des traits suivants : grimpeur, volant, venimeux ou nageur.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "LDB",
      "page": 138
    }
  },
  {
    "id": "protection-verrou-magique",
    "nom": "Verrou magique",
    "tradition": "protection",
    "voie": null,
    "type": "utilitaire",
    "rang": 0,
    "conditions": null,
    "cible": "Un objet à portée courte qui peut être ouvert ou fermé comme une porte, un coffre ou une fenêtre.",
    "zone": null,
    "duree": "1 min",
    "dureeNorm": {
      "type": "minutes",
      "n": 1
    },
    "effet": "La cible se ferme et se verrouille. Pendant la durée du sort, elle ne peut être ouverte par des moyens non magiques par une autre créature que vous mais elle peut être détruite.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "LDB",
      "page": 138
    }
  },
  {
    "id": "protection-site-securise",
    "nom": "Site sécurisé",
    "tradition": "protection",
    "voie": null,
    "type": "utilitaire",
    "rang": 0,
    "conditions": null,
    "cible": null,
    "zone": "Une sphère de 10 m de rayon centrée sur un point à portée de votre allonge.",
    "duree": "6 h",
    "dureeNorm": {
      "type": "heures",
      "n": 6
    },
    "effet": "Un champ invisible apparaît autour de la zone d’effet. Pendant la durée du sort, vous savez si une créature de Gabarit 1/2 ou supérieur entre dans la zone. Cela vous réveille si vous êtes endormi.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "LDB",
      "page": 138
    }
  },
  {
    "id": "protection-champ-de-force",
    "nom": "Champ de force",
    "tradition": "protection",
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
    "effet": "Un champ de force invisible vous enveloppe et se déplace avec vous. Le champ a une Santé de 10. Pendant la durée du sort, si vous devez subir des dégâts, c’est le champ qui les absorbe. Si les dégâts encaissés par le champ sont égaux à sa Santé, l’effet cesse immédiatement.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": {
      "rayonM": null,
      "familles": [
        "zone"
      ],
      "suit": true
    },
    "source": {
      "livre": "LDB",
      "page": 138
    }
  },
  {
    "id": "protection-fuite",
    "nom": "Fuite",
    "tradition": "protection",
    "voie": null,
    "type": "utilitaire",
    "rang": 1,
    "conditions": null,
    "cible": null,
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Vous vous déplacez à quatre fois votre Vitesse sans déclencher d’attaques gratuites",
    "declenche": "Vous pouvez utiliser une action déclenchée pour lancer ce sort quand vous subissez des dégâts. Si vous le faites, à la place, vous vous déplacez au double de votre Vitesse sans déclencher d’attaques gratuites.",
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "LDB",
      "page": 139
    }
  },
  {
    "id": "protection-sanctuaire",
    "nom": "Sanctuaire",
    "tradition": "protection",
    "voie": null,
    "type": "utilitaire",
    "rang": 1,
    "conditions": null,
    "cible": "Une créature à portée de votre allonge",
    "zone": null,
    "duree": "1 min ; voir l’effet",
    "dureeNorm": {
      "type": "autre",
      "texte": "1 min ; voir l’effet"
    },
    "effet": "Vous touchez la cible qui est cachée de toutes les créatures jusqu’à la fin de l’effet. L’effet cesse immédiatement si elle attaque.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "LDB",
      "page": 139
    }
  },
  {
    "id": "protection-vigilance-renforcee",
    "nom": "Vigilance renforcée",
    "tradition": "protection",
    "voie": null,
    "type": "utilitaire",
    "rang": 2,
    "conditions": null,
    "cible": "Une créature à portée de votre allonge",
    "zone": null,
    "duree": "4 h",
    "dureeNorm": {
      "type": "heures",
      "n": 4
    },
    "effet": "Vous touchez la cible, ce qui augmente sa vigilance et sa réactivité. Pendant la durée du sort, elle effectue ses tests de Perception avec 1 avantage et ne peut être charmée, contrainte, effrayée, surprise ou endormie par magie.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "LDB",
      "page": 139
    }
  },
  {
    "id": "protection-vigueur",
    "nom": "Vigueur",
    "tradition": "protection",
    "voie": null,
    "type": "utilitaire",
    "rang": 2,
    "conditions": null,
    "cible": "Une créature à portée de votre allonge",
    "zone": null,
    "duree": "1 h",
    "dureeNorm": {
      "type": "heures",
      "n": 1
    },
    "effet": "Vous touchez la cible et lui octroyez un bonus de +10 en Santé pour la durée du sort.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "LDB",
      "page": 139
    }
  },
  {
    "id": "protection-champ-protecteur",
    "nom": "Champ protecteur",
    "tradition": "protection",
    "voie": null,
    "type": "utilitaire",
    "rang": 3,
    "conditions": null,
    "cible": null,
    "zone": "Une sphère de 3 m de rayon centrée sur un point à portée de votre allonge.",
    "duree": "1 min",
    "dureeNorm": {
      "type": "minutes",
      "n": 1
    },
    "effet": "Une barrière de protection immobile isole la zone pendant toute la durée de l’effet. Quand vous lancez ce sort, vous désignez un certain nombre de créatures jusqu’à portée moyenne de vous. Les créatures désignées peuvent librement se déplacer ou attaquer à travers la barrière. Aucune autre créature ne peut la franchir ou attaquer avec des armes de mêlée des cibles de l’autre côté.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "LDB",
      "page": 139
    }
  },
  {
    "id": "protection-protection-contre-les-sorts",
    "nom": "Protection contre les sorts",
    "tradition": "protection",
    "voie": null,
    "type": "utilitaire",
    "rang": 3,
    "conditions": null,
    "cible": "Une créature à portée de votre allonge",
    "zone": null,
    "duree": "1 h",
    "dureeNorm": {
      "type": "heures",
      "n": 1
    },
    "effet": "Vous touchez la cible et lui octroyez une protection contre les sorts pendant la durée de l’effet. Tant que dure le sort, les créatures qui attaquent la cible avec des sorts effectuent leurs jets d’attaque avec 1 désavantage. De plus, la cible effectue ses tests pour y résister avec 1 avantage.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "LDB",
      "page": 139
    }
  },
  {
    "id": "protection-invulnerabilite",
    "nom": "Invulnérabilité",
    "tradition": "protection",
    "voie": null,
    "type": "utilitaire",
    "rang": 4,
    "conditions": null,
    "cible": "Une créature à portée de votre allonge",
    "zone": null,
    "duree": "Concentration, jusqu’à 1 min",
    "dureeNorm": {
      "type": "concentration",
      "max": "jusqu’à 1 min"
    },
    "effet": "Vous touchez la cible qui devient immunisée contre tous les dégâts pendant la durée du sort.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "LDB",
      "page": 139
    }
  },
  {
    "id": "protection-globe-de-negation",
    "nom": "Globe de négation",
    "tradition": "protection",
    "voie": null,
    "type": "utilitaire",
    "rang": 5,
    "conditions": null,
    "cible": null,
    "zone": "Une sphère de 5 m de rayon centrée sur un point à portée de votre allonge.",
    "duree": "1 min",
    "dureeNorm": {
      "type": "minutes",
      "n": 1
    },
    "effet": "Une barrière de protection immobile isole la zone pendant toute la durée de l’effet. Les jets d’attaque avec des sorts de rang 5 ou inférieur contre les cibles situées derrière la barrière échouent automatiquement. De plus, la zone isolée par la barrière est exclue de la zone d’effet de tout sort de\nrang 5 ou inférieur. Enfin, les sorts lancés à l’intérieur de la barrière ne peuvent avoir un point d’origine situé en dehors de ses limites.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "LDB",
      "page": 139
    }
  },
  {
    "id": "runique-rune-de-localisation",
    "nom": "Rune de localisation",
    "tradition": "runique",
    "voie": null,
    "type": "utilitaire",
    "rang": 0,
    "conditions": null,
    "cible": "Une créature ou un objet à portée de votre allonge",
    "zone": null,
    "duree": "1 h",
    "dureeNorm": {
      "type": "heures",
      "n": 1
    },
    "effet": "Vous touchez la cible désormais marquée d’un symbole pendant la durée du sort. Vous savez toujours exactement où se trouve l’objet ou la créature portant ce symbole.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "LDB",
      "page": 139
    }
  },
  {
    "id": "runique-traduction-universelle",
    "nom": "Traduction universelle",
    "tradition": "runique",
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
    "effet": "Pendant la durée du sort, vous pouvez lire toutes les inscriptions que vous voyez.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "LDB",
      "page": 139
    }
  },
  {
    "id": "runique-bouclier-runique",
    "nom": "Bouclier runique",
    "tradition": "runique",
    "voie": null,
    "type": "utilitaire",
    "rang": 1,
    "conditions": null,
    "cible": "Un bouclier à portée de votre allonge",
    "zone": null,
    "duree": "1 min",
    "dureeNorm": {
      "type": "minutes",
      "n": 1
    },
    "effet": "Vous inscrivez une rune sur la cible qui y demeure pendant la durée du sort. Les créatures qui lancent des attaques avec des armes contre le porteur du bouclier effectuent leurs jets d’attaque avec 1 désavantage.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "LDB",
      "page": 140
    }
  },
  {
    "id": "runique-glyphe-de-feu",
    "nom": "Glyphe de feu",
    "tradition": "runique",
    "voie": null,
    "type": "attaque",
    "rang": 1,
    "conditions": null,
    "cible": "Un point dans un espace situé à portée courte",
    "zone": null,
    "duree": "1 min",
    "dureeNorm": {
      "type": "minutes",
      "n": 1
    },
    "effet": "Un glyphe incandescent apparaît sur la cible pour la durée de l’effet. Quand vous lancez ce sort, et à la fin de chaque round pendant toute sa durée, le glyphe génère des flammes qui se répandent dans une sphère de 2 m de rayon centrée sur un point dans l’espace de la cible et infligent 1d6 + 2 dégâts à tout ce qui s’y trouve. Chaque créature dans la zone doit effectuer un test d’Agilité avec 1 désavantage et en cas de réussite, elle ne subit aucun dégât.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "LDB",
      "page": 140
    }
  },
  {
    "id": "runique-marque-funeste",
    "nom": "Marque funeste",
    "tradition": "runique",
    "voie": null,
    "type": "attaque",
    "rang": 1,
    "conditions": null,
    "cible": "Une créature vivante à portée courte",
    "zone": null,
    "duree": "1 min",
    "dureeNorm": {
      "type": "minutes",
      "n": 1
    },
    "effet": "Effectuez un jet d’attaque d’Intellect contre l’Agilité de la cible. En cas de succès, vous la marquez d’une rune pendant 1 min. Une fois par round, pendant la durée du sort, quand la cible subit des dégâts, elle encaisse 1d6 dégâts supplémentaires à cause de la rune.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "LDB",
      "page": 140
    }
  },
  {
    "id": "runique-glyphe-d-emprisonnement",
    "nom": "Glyphe d’emprisonnement",
    "tradition": "runique",
    "voie": null,
    "type": "attaque",
    "rang": 2,
    "conditions": null,
    "cible": "Une créature vivante que vous pouvez voir jusqu’à portée moyenne.",
    "zone": null,
    "duree": "1 min",
    "dureeNorm": {
      "type": "minutes",
      "n": 1
    },
    "effet": "Un anneau de glyphes ardents entoure la cible pendant toute la durée du sort. Si la cible quitte cet espace et traverse les runes, elle doit effectuer un test de Force avec 1 désavantage. Si elle échoue, elle subit 6d6 dégâts ou la moitié si elle réussit.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "LDB",
      "page": 140
    }
  },
  {
    "id": "runique-rune-de-dissimulation",
    "nom": "Rune de dissimulation",
    "tradition": "runique",
    "voie": null,
    "type": "utilitaire",
    "rang": 2,
    "conditions": null,
    "cible": "Une créature à portée de votre allonge",
    "zone": null,
    "duree": "1 h",
    "dureeNorm": {
      "type": "heures",
      "n": 1
    },
    "effet": "Vous touchez une cible et une rune apparaît sur elle. Pendant la durée du sort, la cible ne peut être perçue par magie et si elle se trouve dans une zone obscurcie à la fin du round, elle est automatiquement cachée jusqu’à ce qu’elle utilise une action ou se déplace.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "LDB",
      "page": 140
    }
  },
  {
    "id": "runique-rune-de-puissance",
    "nom": "Rune de puissance",
    "tradition": "runique",
    "voie": null,
    "type": "utilitaire",
    "rang": 3,
    "conditions": null,
    "cible": "Une créature à portée de votre allonge",
    "zone": null,
    "duree": "1 min",
    "dureeNorm": {
      "type": "minutes",
      "n": 1
    },
    "effet": "Une rune étincelante apparaît sur une cible là où vous la touchez. Pendant la durée du sort, elle effectue ses jets d’attaque et ses tests de Force avec 2 avantages et ses attaques avec des armes de mêlée infligent 2d6 dégâts de plus.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "LDB",
      "page": 140
    }
  },
  {
    "id": "runique-sceau-piege",
    "nom": "Sceau piégé",
    "tradition": "runique",
    "voie": null,
    "type": "utilitaire",
    "rang": 3,
    "conditions": null,
    "cible": null,
    "zone": "Un cercle de 4 m de rayon centré sur un point au sol situé jusqu’à portée moyenne.",
    "duree": "1 min",
    "dureeNorm": {
      "type": "minutes",
      "n": 1
    },
    "effet": "Une rune apparaît au point d’origine et y demeure pendant la durée du sort. Quand une créature pénètre dans la zone, et à la fin de chaque round pendant la durée de l’effet, des éclairs jaillissent de la rune et infligent 2d6 dégâts à tout ce qui s’y trouve. Toute créature présente dans la zone doit faire un test d’Agilité. Une créature est immobilisée pendant 1 round en cas d’échec ou subit juste la moitié des dégâts en cas de succès.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "LDB",
      "page": 140
    }
  },
  {
    "id": "runique-arme-runique",
    "nom": "Arme runique",
    "tradition": "runique",
    "voie": null,
    "type": "utilitaire",
    "rang": 4,
    "conditions": null,
    "cible": "Une arme à portée de votre allonge",
    "zone": null,
    "duree": "1 min",
    "dureeNorm": {
      "type": "minutes",
      "n": 1
    },
    "effet": "Vous tracez une rune étincelante sur l’arme ciblée. Pendant la durée du sort, l’arme inflige 3d6 dégâts de plus.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "LDB",
      "page": 140
    }
  },
  {
    "id": "runique-rune-de-pouvoir",
    "nom": "Rune de pouvoir",
    "tradition": "runique",
    "voie": null,
    "type": "utilitaire",
    "rang": 5,
    "conditions": null,
    "cible": "Une créature à portée de votre allonge",
    "zone": null,
    "duree": "1 h",
    "dureeNorm": {
      "type": "heures",
      "n": 1
    },
    "effet": "Une rune étincelante apparaît sur une cible là où vous la touchez. Pendant la durée du sort, elle effectue ses jets d’attaque et ses tests avec 2 avantages, gagne un bonus de +20 en Santé et inflige 1d6 dégâts supplémentaires avec ses attaques qui infligent des dégâts.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "LDB",
      "page": 140
    }
  },
  {
    "id": "technomancie-clef-a-molette-magique",
    "nom": "Clef à molette magique",
    "tradition": "technomancie",
    "voie": null,
    "type": "attaque",
    "rang": 0,
    "conditions": null,
    "cible": "Une créature ou un objet à portée courte.",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Vous créez et lancez une clef à molette. Effectuez un jet d’attaque d’Intellect contre la Défense de la cible. Si l’attaque réussit, la cible subit 1d6 + 1 dégâts et tombe à terre.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": "La cible est également affaiblie jusqu’à la fin du round.",
    "aura": null,
    "source": {
      "livre": "LDB",
      "page": 141
    }
  },
  {
    "id": "technomancie-rafistolage",
    "nom": "Rafistolage",
    "tradition": "technomancie",
    "voie": null,
    "type": "utilitaire",
    "rang": 0,
    "conditions": null,
    "cible": "Un objet de Gabarit 2 ou plus petit qui a subi au moins 1 dégât, mais qui n’est pas détruit, et qui est à portée de votre allonge.",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Vous touchez la cible qui récupère de 1d6 points de dégâts.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "LDB",
      "page": 141
    }
  },
  {
    "id": "technomancie-arbaleteur",
    "nom": "Arbalèteur",
    "tradition": "technomancie",
    "voie": null,
    "type": "attaque",
    "rang": 1,
    "conditions": null,
    "cible": null,
    "zone": "Un cube de 1 m de côté à partir d’un point jusqu’à portée de votre allonge et apparaissant sur une surface solide.",
    "duree": "1 min",
    "dureeNorm": {
      "type": "minutes",
      "n": 1
    },
    "effet": "Vous créez dans la zone d’effet une tourelle de Gabarit 1 armée d’une arbalète. La tourelle a une Défense de 5 et une Santé égale à votre valeur d’Intellect. Elle persiste pendant toute la durée du sort ou jusqu’à ce qu’elle soit détruite. À la fin de chaque round, la tourelle tire sur une créature ou objet situé jusqu’à portée longue. Effectuez un jet d’attaque d’Intellect contre la Défense de la cible. En cas de succès, elle subit 2d6 dégâts.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": "La cible subit 1d6 dégâts supplémentaires.",
    "aura": null,
    "source": {
      "livre": "LDB",
      "page": 141
    }
  },
  {
    "id": "technomancie-bouclier-foudroyant",
    "nom": "Bouclier foudroyant",
    "tradition": "technomancie",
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
    "effet": "Vous créez un bouclier magique sur votre bras qui y reste pendant la durée du sort. Une fois par round, quand une créature réussit contre vous une attaque avec une arme de mêlée, le bouclier produit des étincelles et la créature attaquante doit effectuer un test d’Agilité. Si elle échoue, elle subit 1d6 dégâts et elle est repoussée de 1d3 mètres par rapport à vous avant de tomber à terre à la fin de ce déplacement.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "LDB",
      "page": 141
    }
  },
  {
    "id": "technomancie-chausse-trappes",
    "nom": "Chausse-trappes",
    "tradition": "technomancie",
    "voie": null,
    "type": "utilitaire",
    "rang": 1,
    "conditions": null,
    "cible": null,
    "zone": "Un cercle au sol de 5 m de rayon centré sur un point situé jusqu’à portée moyenne.",
    "duree": "1 min",
    "dureeNorm": {
      "type": "minutes",
      "n": 1
    },
    "effet": "Des fragments métalliques tranchants et pointus jaillissent à partir du point d’origine et recouvrent toutes les surfaces horizontales de la zone d’effet pendant la durée du sort. Une créature qui entre ou traverse la zone doit réussir un test d’Agilité ou subir 1d6 + 1 dégâts et être ralentie. Si la créature était déjà ralentie de cette manière, elle tombe à terre et est immobilisée. La créature se débarrasse de la condition ralentie ou immobilisée en soignant des dégâts.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "LDB",
      "page": 141
    }
  },
  {
    "id": "technomancie-grenades",
    "nom": "Grenades",
    "tradition": "technomancie",
    "voie": null,
    "type": "attaque",
    "rang": 2,
    "conditions": null,
    "cible": "Maximum de trois créatures jusqu’à portée courte.",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Vous lancez trois grenades en les répartissant comme vous le voulez entre les cibles. Quand une grenade atteint la cible, ou si elle rencontre une créature ou un objet solide avant, elle explose. L’explosion inflige 1d6 + 1 dégâts de feu à tout ce qui se trouve dans une sphère de 1 m de rayon centrée sur la cible ou un point dans l’espace occupé par la créature ou l’objet. Chaque créature affectée qui obtient un succès à un test d’Agilité subit la moitié des dégâts.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "LDB",
      "page": 141
    }
  },
  {
    "id": "technomancie-lance-flammes",
    "nom": "Lance-flammes",
    "tradition": "technomancie",
    "voie": null,
    "type": "utilitaire",
    "rang": 2,
    "conditions": null,
    "cible": null,
    "zone": null,
    "duree": "Voir l’effet.",
    "dureeNorm": {
      "type": "autre",
      "texte": "Voir l’effet."
    },
    "effet": "Vous créez un lance-flammes avec six charges. Il apparaît dans vos mains ou à vos pieds si vous n’avez pas les mains libres. Une fois la dernière charge utilisée, le lance-flammes se démantèle en pièces détachées. Une créature utilisant le lance-flammes peut utiliser une action pour dépenser une charge ; cela libère une ligne de feu de 5 m de long et de 1 m de large à partir d’un point à portée de l’allonge de la créature. Les flammes infligent 2d6 dégâts à tout ce qui se trouve dans la zone ; une créature qui réussit un test d’Agilité ne subit que la moitié des dégâts. Le lance-flammes explose si la créature qui l’utilise subit de dégâts de feu ou de foudre. Les flammes englobent une sphère de 5 m de rayon centrée sur un point dans l’espace de la créature, infligeant 1d6 dégâts par charge non utilisée à tout ce qui se trouve dans la zone. Chaque créature affectée qui obtient un succès à un test d’Agilité subit la moitié des dégâts.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "LDB",
      "page": 141
    }
  },
  {
    "id": "technomancie-lames-volantes",
    "nom": "Lames volantes",
    "tradition": "technomancie",
    "voie": null,
    "type": "attaque",
    "rang": 3,
    "conditions": null,
    "cible": "Jusqu’à trois créatures ou objets jusqu’à portée moyenne.",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Cinq lames jaillissent d’une de vos mains que vous répartissez comme vous le souhaitez entre les cibles. Pour chaque lame, faites un jet d’attaque d’Intellect contre la Défense de la cible désignée. En cas de succès, elle subit 2d6 dégâts.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": "La cible subit 1d6 dégâts supplémentaires.",
    "aura": null,
    "source": {
      "livre": "LDB",
      "page": 141
    }
  },
  {
    "id": "technomancie-reparation",
    "nom": "Réparation",
    "tradition": "technomancie",
    "voie": null,
    "type": "utilitaire",
    "rang": 3,
    "conditions": null,
    "cible": "Un objet de Gabarit 3 ou plus petit qui a subi au moins 1 dégât, mais qui n’est pas détruit, et qui est à portée de votre allonge.",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Vous touchez la cible et réparez tous les dégâts qu’elle a subis.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "LDB",
      "page": 141
    }
  },
  {
    "id": "technomancie-armure-de-combat",
    "nom": "Armure de combat",
    "tradition": "technomancie",
    "voie": null,
    "type": "utilitaire",
    "rang": 4,
    "conditions": null,
    "cible": null,
    "zone": "Un cube de 3 m de côté se manifestant à partir d’un point à portée de votre allonge.",
    "duree": "Jusqu’à ce que vous vous reposiez ; voir l’effet",
    "dureeNorm": {
      "type": "autre",
      "texte": "Jusqu’à ce que vous vous reposiez ; voir l’effet"
    },
    "effet": "Vous vous concentrez pendant une heure pour fabriquer dans la zone une armure de combat alimentée en énergie, une créature artificielle énorme. La créature artificielle perdure pendant l’effet du sort ou jusqu’à ce qu’elle soit neutralisée. Elle ne peut utiliser d’action ou se déplacer de manière autonome ; vous devez vous installer dans son cockpit pour la contrôler. Tant que vous êtes à l’intérieur, vous considérez les valeurs de Défense et de Santé de la créature artificielle comme étant les vôtres, vous vous déplacez à sa Vitesse et vous pouvez utiliser ses options d’attaque et d’actions à la place des vôtres.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "LDB",
      "page": 141
    }
  },
  {
    "id": "technomancie-objet-magique",
    "nom": "Objet magique",
    "tradition": "technomancie",
    "voie": null,
    "type": "utilitaire",
    "rang": 5,
    "conditions": null,
    "cible": "Un objet à portée de votre allonge",
    "zone": null,
    "duree": "1 h",
    "dureeNorm": {
      "type": "heures",
      "n": 1
    },
    "effet": "Vous touchez la cible pour l’imprégner d’une puissance magique. Pendant toute la durée du sort, les jets d’attaque et les tests pour toute tâche effectuée avec la cible sont effectués avec 1 avantage. Si l’objet est une arme, ses attaques infligent 1d6 dégâts supplémentaires. Si c’est une armure, son porteur gagne un bonus de +1 en Défense.",
    "declenche": null,
    "sacrifice": null,
    "permanence": "Si vous utilisez des ingrédients rares d’une valeur de 1 co en lançant ce sort, ses effets durent jusqu’à ce que vous vous reposiez. Si vous lancez ce sort de cette manière sur la même cible chaque jour pendant 1 mois, une semaine et un jour, l’effet est permanent.",
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "LDB",
      "page": 142
    }
  },
  {
    "id": "telepathie-perception-des-pensees",
    "nom": "Perception des pensées",
    "tradition": "telepathie",
    "voie": null,
    "type": "utilitaire",
    "rang": 0,
    "conditions": null,
    "cible": null,
    "zone": "Une sphère de 10 m de rayon centrée sur un point à portée de votre allonge",
    "duree": "1 min",
    "dureeNorm": {
      "type": "minutes",
      "n": 1
    },
    "effet": "Vous détectez l’emplacement de chaque créature dotée d’une valeur d’Intellect présente dans la zone d’effet. Une créature détectée ne peut pas se cacher de vous. La zone d’effet se déplace avec vous pour rester centrée sur un point à portée de votre allonge.",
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
      "livre": "LDB",
      "page": 142
    }
  },
  {
    "id": "telepathie-pensees-partagees",
    "nom": "Pensées partagées",
    "tradition": "telepathie",
    "voie": null,
    "type": "utilitaire",
    "rang": 0,
    "conditions": null,
    "cible": "Une créature avec un Intellect de 5 ou plus située à portée moyenne",
    "zone": null,
    "duree": "1 min ou jusqu’à ce que la cible s’éloigne de vous et passe au-delà d’une portée moyenne",
    "dureeNorm": {
      "type": "autre",
      "texte": "1 min ou jusqu’à ce que la cible s’éloigne de vous et passe au-delà d’une portée moyenne"
    },
    "effet": "Pendant toute la durée du sort, la cible et vous pouvez communiquer sans parler et sans même avoir un langage en commun.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "LDB",
      "page": 142
    }
  },
  {
    "id": "telepathie-interferences-mentales",
    "nom": "Interférences mentales",
    "tradition": "telepathie",
    "voie": null,
    "type": "attaque",
    "rang": 1,
    "conditions": null,
    "cible": null,
    "zone": "Un cube de 3 m de côté se manifestant à partir d’un point à portée de votre allonge.",
    "duree": "1 min ou jusqu’à ce que vous tombiez inconscient",
    "dureeNorm": {
      "type": "autre",
      "texte": "1 min ou jusqu’à ce que vous tombiez inconscient"
    },
    "effet": "Des interférences mentales se propagent dans la zone et restent actives pendant la durée du sort. Les créatures présentes dans cette zone effectuent leurs jets d’attaque et leurs tests d’Intellect, de Volonté et de Perception avec 2 désavantages.",
    "declenche": "Quand une créature effectue un jet d’attaque contre votre Intellect, votre Volonté ou votre Perception, vous pouvez utiliser une action déclenchée pour lancer ce sort. Il dure alors seulement 1 round.",
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "LDB",
      "page": 142
    }
  },
  {
    "id": "telepathie-message",
    "nom": "Message",
    "tradition": "telepathie",
    "voie": null,
    "type": "utilitaire",
    "rang": 1,
    "conditions": null,
    "cible": "Une créature que vous avez vue et qui se trouve dans un rayon de 150 km",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Vous transmettez un message directement dans l’esprit de la cible. Il fait au maximum 25 mots ou il peut s’agir de l’image d’un lieu, d’un objet ou d’une créature que vous voyez. La cible reçoit le message et peut vous répondre par un message similaire. Elle comprend votre message, même si vous ne partagez aucune langue commune.",
    "declenche": null,
    "sacrifice": "Vous pouvez dépenser une utilisation de ce sort pour lancer pensées partagées, même si vous n’avez jamais appris ce sort.",
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "LDB",
      "page": 142
    }
  },
  {
    "id": "telepathie-poignard-mental",
    "nom": "Poignard mental",
    "tradition": "telepathie",
    "voie": null,
    "type": "attaque",
    "rang": 1,
    "conditions": null,
    "cible": "Une créature avec un Intellect de 5 ou plus située à portée moyenne",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Faites un jet d’attaque d’Intellect contre l’Intellect de la cible. Sur un succès, elle subit 1d6 + 6 dégâts.",
    "declenche": "À votre tour, vous pouvez utiliser une action déclenchée pour lancer ce sort, mais en cas de succès, la cible reçoit seulement la moitié des dégâts.",
    "sacrifice": null,
    "permanence": null,
    "jet20": "La cible subit 1d6 dégâts supplémentaires.",
    "aura": null,
    "source": {
      "livre": "LDB",
      "page": 142
    }
  },
  {
    "id": "telepathie-lire-les-pensees",
    "nom": "Lire les pensées",
    "tradition": "telepathie",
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
    "effet": "Pendant la durée du sort, vous entendez les pensées et ressentez les émotions des créatures situées à portée moyenne. Tant que le sort vous affecte, vous faites vos tests de Perception avec 1 désavantage à cause de ce brouhaha psychique. Votre conscience traverse les barrières allant jusqu’à 1 m de bois, 30 cm de pierre et 2,5 cm de métal. Les créatures dont vous entendez les pensées ne peuvent pas se cacher de vous. Quand vous vous concentrez sur ce sort, vous pouvez pénétrer dans l’esprit d’une créature située au maximum à portée moyenne. Effectuez un jet d’attaque d’Intellect contre la Volonté de la cible. Sur un succès, vous apprenez ce qui occupe à présent son esprit, ce qui l’inquiète le plus, ce qu’elle désire le plus ou son état émotionnel dominant. À chaque fois que vous réussissez votre jet contre une même cible, vous apprenez une information supplémentaire parmi celles que vous recherchez, à condition que la cible l’ait à l’esprit.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "LDB",
      "page": 142
    }
  },
  {
    "id": "telepathie-repulsion",
    "nom": "Répulsion",
    "tradition": "telepathie",
    "voie": null,
    "type": "attaque",
    "rang": 2,
    "conditions": null,
    "cible": null,
    "zone": "Une sphère de 2 m de rayon centrée sur un point à portée de votre allonge",
    "duree": "1 min ou jusqu’à ce que vous tombiez inconscient",
    "dureeNorm": {
      "type": "autre",
      "texte": "1 min ou jusqu’à ce que vous tombiez inconscient"
    },
    "effet": "Des pensées hostiles se propagent dans la zone pendant la durée du sort. Les créatures autres que vous se trouvant dans la zone ont envie de la quitter et font leurs jets d’attaque et leurs tests avec 2 désavantages. La zone d’effet se déplace avec vous pour rester centrée sur un point à portée de votre allonge.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": {
      "rayonM": 2,
      "familles": [
        "zone"
      ],
      "suit": true
    },
    "source": {
      "livre": "LDB",
      "page": 142
    }
  },
  {
    "id": "telepathie-assaut-emotionnel",
    "nom": "Assaut émotionnel",
    "tradition": "telepathie",
    "voie": null,
    "type": "attaque",
    "rang": 3,
    "conditions": null,
    "cible": "Une créature à portée moyenne",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Des émotions négatives assaillent la cible. Effectuez un jet d’attaque d’Intellect contre sa Volonté. En cas de succès, elle est étourdie pendant 1 min. À la fin de chaque round, une cible ainsi étourdie doit effectuer un test d’Intellect. Si elle réussit, elle se débarrasse de cette affliction.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "LDB",
      "page": 142
    }
  },
  {
    "id": "telepathie-effacer-sa-presence",
    "nom": "Effacer sa présence",
    "tradition": "telepathie",
    "voie": null,
    "type": "attaque",
    "rang": 3,
    "conditions": null,
    "cible": "Jusqu’à cinq créatures à portée moyenne.",
    "zone": null,
    "duree": "1 min",
    "dureeNorm": {
      "type": "minutes",
      "n": 1
    },
    "effet": "Chacune d’elles doit effectuer un test d’Intellect. Sur un échec, la cible vous considère comme invisible tant que vous êtes à portée moyenne.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "LDB",
      "page": 142
    }
  },
  {
    "id": "telepathie-coquille-vide",
    "nom": "Coquille vide",
    "tradition": "telepathie",
    "voie": null,
    "type": "attaque",
    "rang": 4,
    "conditions": null,
    "cible": "Une créature à portée moyenne",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Effectuez un jet d’attaque d’Intellect contre la Volonté de la cible. Sur un succès, elle subit 6d6+3 dégâts. Si cela la neutralise, elle devient complètement décérébrée : elle perd sa valeur d’Intellect et oublie à jamais toutes ses professions et toutes les langues qu’elle maîtrisait.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "LDB",
      "page": 143
    }
  },
  {
    "id": "telepathie-deflagration-mentale",
    "nom": "Déflagration mentale",
    "tradition": "telepathie",
    "voie": null,
    "type": "attaque",
    "rang": 5,
    "conditions": null,
    "cible": null,
    "zone": "Un cône de 8 m de long ayant pour origine un point à portée de votre allonge",
    "duree": null,
    "dureeNorm": null,
    "effet": "Une vague de dévastation télépathique déferle dans la zone d’effet. Toute créature qui s’y trouve et possède une Santé de 20 ou moins périt lorsque sa tête explose. Si une créature affectée a une Santé de 21 ou plus, elle doit faire un test de Volonté, avec 1 avantage si elle a une Santé de 40 ou plus. En cas d’échec, elle est stupéfaite pendant 1d3+1 rounds. Effectuez un jet d’attaque d’Intellect contre celui de la cible. En cas de succès, la cible subit 1d6+6 dégâts.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": "La cible subit 1d6 dégâts supplémentaires.",
    "aura": null,
    "source": {
      "livre": "LDB",
      "page": 143
    }
  },
  {
    "id": "teleportation-recuperation",
    "nom": "Récupération",
    "tradition": "teleportation",
    "voie": null,
    "type": "utilitaire",
    "rang": 0,
    "conditions": null,
    "cible": "Un objet que vous pouvez tenir à une main jusqu’à portée moyenne.",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "La cible se téléporte dans votre main ou tombe à vos pieds si vous avez les mains prises.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "LDB",
      "page": 143
    }
  },
  {
    "id": "teleportation-renvoi",
    "nom": "Renvoi",
    "tradition": "teleportation",
    "voie": null,
    "type": "utilitaire",
    "rang": 0,
    "conditions": null,
    "cible": "Un objet de Gabarit 1 ou inférieur que vous tenez.",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "La cible est téléportée sur un espace libre jusqu’à portée moyenne.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "LDB",
      "page": 143
    }
  },
  {
    "id": "teleportation-division",
    "nom": "Division",
    "tradition": "teleportation",
    "voie": null,
    "type": "attaque",
    "rang": 1,
    "conditions": null,
    "cible": "Une créature vivante que vous pouvez voir jusqu’à portée courte.",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Effectuez un jet d’attaque d’Intellect contre la Force de la cible. Si elle réussit, la cible subit 3d6 dégâts. Si la cible est neutralisée par ces dégâts, son corps tombe en morceaux, ce qui la tue immédiatement.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": "La cible subit 1d6 dégâts supplémentaires.",
    "aura": null,
    "source": {
      "livre": "LDB",
      "page": 143
    }
  },
  {
    "id": "teleportation-permutation",
    "nom": "Permutation",
    "tradition": "teleportation",
    "voie": null,
    "type": "utilitaire",
    "rang": 1,
    "conditions": null,
    "cible": "Une créature à portée longue",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "En vous téléportant, vous échangez votre position avec une cible. Si cette dernière n’est pas consentante, elle peut effectuer un test de Volonté et annule l’effet si elle le réussit.",
    "declenche": "Vous pouvez utiliser une action déclenchée à votre tour pour lancer ce sort. Si vous le faites, la cible doit être à portée courte.",
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "LDB",
      "page": 143
    }
  },
  {
    "id": "teleportation-portails-de-gloire",
    "nom": "Portails de gloire",
    "tradition": "teleportation",
    "voie": null,
    "type": "utilitaire",
    "rang": 1,
    "conditions": null,
    "cible": null,
    "zone": "Deux cubes, d’un mètre de côté chacun, jusqu’à portée moyenne",
    "duree": "1 min",
    "dureeNorm": {
      "type": "minutes",
      "n": 1
    },
    "effet": "Un portail de 1 m de large s’ouvre au centre de chaque cube et y reste pendant la durée du sort. Les portails n’ont aucune épaisseur ; tout ce qui est placé dans l’un ressort\ninstantanément par l’autre. Quand l’effet cesse, les portails se ferment, tranchant tout ce qui pourrait se trouver entre eux (à la discrétion du MJ).",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "LDB",
      "page": 143
    }
  },
  {
    "id": "teleportation-expulsion",
    "nom": "Expulsion",
    "tradition": "teleportation",
    "voie": null,
    "type": "attaque",
    "rang": 2,
    "conditions": null,
    "cible": "Une créature à portée de votre allonge",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Effectuez un jet d’attaque d’Intellect contre l’Agilité de la cible. En cas de succès, vous la touchez et elle est téléportée vers un espace dégagé sur une surface solide que vous pouvez voir jusqu’à portée moyenne.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": "L’espace dégagé est situé jusqu’à portée extrême.",
    "aura": null,
    "source": {
      "livre": "LDB",
      "page": 143
    }
  },
  {
    "id": "teleportation-raccourci",
    "nom": "Raccourci",
    "tradition": "teleportation",
    "voie": null,
    "type": "utilitaire",
    "rang": 2,
    "conditions": null,
    "cible": null,
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Vous vous téléportez jusqu’à un espace dégagé que vous pouvez voir jusqu’à portée longue.",
    "declenche": "Vous pouvez utiliser une action déclenchée à votre tour pour lancer ce sort. Si vous le faites, l’espace dégagé doit se trouver jusqu’à portée moyenne.",
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "LDB",
      "page": 143
    }
  },
  {
    "id": "teleportation-foulee-illimitee",
    "nom": "Foulée illimitée",
    "tradition": "teleportation",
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
    "effet": "À chacun de vos tours pendant la durée du sort, vous pouvez utiliser une action déclenchée pour vous téléporter sur un espace dégagé que vous pouvez voir jusqu’à portée moyenne.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "LDB",
      "page": 143
    }
  },
  {
    "id": "teleportation-fusion",
    "nom": "Fusion",
    "tradition": "teleportation",
    "voie": null,
    "type": "attaque",
    "rang": 3,
    "conditions": null,
    "cible": "Une créature à portée moyenne",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Effectuez un jet d’attaque d’Intellect contre la Volonté de la cible. Sur un succès, elle est téléportée sur un espace dégagé dans une surface solide avec laquelle elle fusionne partiellement jusqu’à portée moyenne de vous. Elle subit 6d6 dégâts et elle est immobilisée. Le seul moyen de se débarrasser de cette affliction est soit de détruire l’objet avec lequel la cible a fusionné, soit d’utiliser une action pour trancher le membre emprisonné (ce qui inflige des dégâts à la cible égaux à deux fois sa vitesse de guérison).",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": "La cible subit 2d6 dégâts supplémentaires et elle est également stupéfaite pendant 1 round.",
    "aura": null,
    "source": {
      "livre": "LDB",
      "page": 144
    }
  },
  {
    "id": "teleportation-portails",
    "nom": "Portails",
    "tradition": "teleportation",
    "voie": null,
    "type": "utilitaire",
    "rang": 4,
    "conditions": null,
    "cible": null,
    "zone": "Deux cubes, chacun de 2 m de côté, l’un à partir d’un point à portée de votre allonge et l’autre à partir d’un point situé jusqu’à portée extrême.",
    "duree": "1 min",
    "dureeNorm": {
      "type": "minutes",
      "n": 1
    },
    "effet": "Un portail s’ouvre au centre de chaque cube et y reste pendant la durée du sort. Chaque portail est large de 1 m et haut de 2 m mais n’a aucune profondeur. Un portail a un recto et un verso et peut avoir n’importe quelle orientation. Tout ce qui entre par le recto d’un des portails ressort instantanément par le verso de l’autre et vice-versa.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "LDB",
      "page": 144
    }
  },
  {
    "id": "teleportation-voyage",
    "nom": "Voyage",
    "tradition": "teleportation",
    "voie": null,
    "type": "utilitaire",
    "rang": 5,
    "conditions": null,
    "cible": "Jusqu’à cinq créatures à portée de votre allonge.",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Vous touchez chaque cible et désignez une destination. Effectuez un test d’Intellect. Le MJ peut imposer un ou plusieurs désavantages à ce jet en fonction de votre familiarité avec la destination. Si vous nommez un endroit qui n’existe pas, le sort échoue et son utilisation est gâchée. En cas de succès, les cibles se téléportent à destination. En cas d’échec, chaque cible est téléportée séparément dans un lieu choisi par le MJ situé à 1,5 x 1d20 kilomètres de la destination. Si le total du jet est de 0 ou moins, le sort a très mal fonctionné et chaque cible subit également 10d6 dégâts et obtient 1 en Folie. Si l’espace de destination n’est pas assez grand pour accueillir une cible, cette dernière subit 5d6 dégâts, obtient 1 en Folie et retourne dans l’espace qu’elle a quitté. Une créature neutralisée par ces dégâts est tuée en arrivant ; il n’en reste plus qu’un tas d’os et de tissus sanguinolents. Si l’espace de destination n’est pas dégagé, comme à l’intérieur d’un mur, la cible fusionne avec le matériau et meurt instantanément.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "LDB",
      "page": 144
    }
  },
  {
    "id": "tempete-brouillard",
    "nom": "Brouillard",
    "tradition": "tempete",
    "voie": null,
    "type": "utilitaire",
    "rang": 0,
    "conditions": null,
    "cible": null,
    "zone": "Un cylindre de 3 m de hauteur et de 5 m de rayon centré sur un point situé jusqu’à portée moyenne.",
    "duree": "1 h ; voir l’effet",
    "dureeNorm": {
      "type": "autre",
      "texte": "1 h ; voir l’effet"
    },
    "effet": "Un brouillard se répand et obscurcit partiellement la zone pendant la durée de l’effet ou jusqu’à ce qu’il soit dispersé par le vent.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "LDB",
      "page": 144
    }
  },
  {
    "id": "tempete-choc",
    "nom": "Choc",
    "tradition": "tempete",
    "voie": null,
    "type": "attaque",
    "rang": 0,
    "conditions": null,
    "cible": "Une créature vivante à portée courte",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Faites un jet d’attaque de Volonté contre son Agilité. Vous effectuez le jet d’attaque avec 1 avantage si elle est constituée de métal ou si elle en porte sur elle. S’il réussit, la cible subit 1d6 dégâts.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": "La cible est également étourdie jusqu’à la fin du round.",
    "aura": null,
    "source": {
      "livre": "LDB",
      "page": 144
    }
  },
  {
    "id": "tempete-brouillard-givrant",
    "nom": "Brouillard givrant",
    "tradition": "tempete",
    "voie": null,
    "type": "attaque",
    "rang": 1,
    "conditions": null,
    "cible": null,
    "zone": "Un cylindre de 3 m de hauteur et de 5 m de rayon centré sur un point situé jusqu’à portée moyenne.",
    "duree": "1 min ; voir l’effet",
    "dureeNorm": {
      "type": "autre",
      "texte": "1 min ; voir l’effet"
    },
    "effet": "Un brouillard se répand et obscurcit partiellement la zone pendant la durée de l’effet ou jusqu’à ce qu’il soit dispersé par le vent. Le sol dans la zone devient glissant et est considéré comme un terrain difficile jusqu’à la fin du sort. Pendant toute la durée de l’effet, toute créature présente dans la zone quand vous lancez ce sort ou à la fin d’un round doit effectuer un test de Force. Une créature qui échoue subit 1d3 dégâts et elle est ralentie pendant 1 round.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "LDB",
      "page": 144
    }
  },
  {
    "id": "tempete-flamme-de-sainte-astrid",
    "nom": "Flamme de sainte astrid",
    "tradition": "tempete",
    "voie": null,
    "type": "utilitaire",
    "rang": 1,
    "conditions": null,
    "cible": "Un maximum de trois créatures ou objets jusqu’à portée courte.",
    "zone": null,
    "duree": "1 min",
    "dureeNorm": {
      "type": "minutes",
      "n": 1
    },
    "effet": "Des flammes vertes inoffensives enveloppent chaque cible pendant la durée du sort. Chacune d’elles dégage de la lumière dans un rayon de 1 m et ne peut devenir invisible ou se cacher des créatures qui la voient. De plus, les créatures effectuent leurs jets d’attaque contre ces cibles avec 1 avantage.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "LDB",
      "page": 144
    }
  },
  {
    "id": "tempete-fourche-foudroyante",
    "nom": "Fourche foudroyante",
    "tradition": "tempete",
    "voie": null,
    "type": "attaque",
    "rang": 1,
    "conditions": null,
    "cible": "Maximum de deux créatures ou objets jusqu’à portée courte l’un de l’autre et jusqu’à portée moyenne de vous",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Pour chaque cible, faites un jet d’attaque de Volonté contre son Agilité. Vous effectuez le jet d’attaque avec 1 avantage si elle est constituée de métal ou si elle en porte sur elle. En cas de succès, la cible subit 1d6 + 2 dégâts.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": "La cible subit 1d6 dégâts supplémentaires.",
    "aura": null,
    "source": {
      "livre": "LDB",
      "page": 144
    }
  },
  {
    "id": "tempete-appel-de-la-foudre",
    "nom": "Appel de la foudre",
    "tradition": "tempete",
    "voie": null,
    "type": "attaque",
    "rang": 2,
    "conditions": "Vous devez être à l’extérieur.",
    "cible": "Un point au sol jusqu’à portée longue",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Un éclair s’abat du ciel et frappe la cible en infligeant 3d6 + 5 dégâts à tout ce qui se trouve dans un rayon de 3 m de ce point. Toute créature qui subit des dégâts de cette manière doit faire un test de Force. Une créature est assourdie pendant 1 h en cas d’échec ou subit juste la moitié des dégâts en cas de succès.",
    "declenche": null,
    "sacrifice": "Vous pouvez dépenser une utilisation de ce sort pour lancer fourche foudroyante.",
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "LDB",
      "page": 144
    }
  },
  {
    "id": "tempete-brouillard-empoisonne",
    "nom": "Brouillard empoisonné",
    "tradition": "tempete",
    "voie": null,
    "type": "attaque",
    "rang": 2,
    "conditions": null,
    "cible": null,
    "zone": "Un cylindre de 2 m de hauteur et de 5 m de rayon centré sur un point situé jusqu’à portée moyenne.",
    "duree": "1 min ; voir l’effet",
    "dureeNorm": {
      "type": "autre",
      "texte": "1 min ; voir l’effet"
    },
    "effet": "Un brouillard pourpre se répand et obscurcit fortement la zone pendant la durée de l’effet ou jusqu’à ce qu’il soit dispersé par le vent. Le brouillard est plus lourd que l’air, aussi il s’engouffre dans les fissures et les ouvertures au sol. À la fin de chaque round pendant la durée du sort, lancez 1d6. Sur un résultat pair, le nuage s’éloigne de vous d’un nombre de mètres égal à la moitié de ce résultat. Quand le brouillard apparaît, et à la fin de chaque round pendant la durée du sort, chaque créature dans la zone d’effet doit réussir un test de Force ou subir 1d6 dégâts et être empoisonnée pendant 1 round. Tant qu’elle est empoisonnée de cette manière, la cible est aussi immobilisée.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "LDB",
      "page": 144
    }
  },
  {
    "id": "tempete-eclair",
    "nom": "Éclair",
    "tradition": "tempete",
    "voie": null,
    "type": "attaque",
    "rang": 3,
    "conditions": null,
    "cible": null,
    "zone": "Une ligne de 30 m de long et de 1 m de large provenant d’un point situé à portée de votre allonge.",
    "duree": null,
    "dureeNorm": null,
    "effet": "Un éclair se propage de 5d6 m le long de la zone d’effet. S’il rencontre un objet solide avant d’atteindre l’autre extrémité de la ligne, il rebondit et revient vers vous en ligne droite sur la distance qui lui reste à parcourir. L’éclair inflige 5d6 dégâts à tout ce qui se trouve dans la zone. Chaque créature sur la trajectoire doit effectuer un test d’Agilité avec 1 désavantage si elle est constituée de métal ou en porte sur elle. Une créature sur la trajectoire d’un éclair qui rebondit effectue ce test deux fois. En cas de succès, elle subit la moitié des dégâts.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "LDB",
      "page": 145
    }
  },
  {
    "id": "tempete-tempete-de-grele",
    "nom": "Tempête de grêle",
    "tradition": "tempete",
    "voie": null,
    "type": "attaque",
    "rang": 3,
    "conditions": null,
    "cible": null,
    "zone": "Un cylindre de 2 m de hauteur et de 5 m de rayon centré sur un point situé jusqu’à portée longue.",
    "duree": "1 min",
    "dureeNorm": {
      "type": "minutes",
      "n": 1
    },
    "effet": "De la grêle tombe de nuages qui couvrent la zone et y demeurent pendant la durée du sort. La zone d’effet est également partiellement obscurcie par ce phénomène. Pendant toute la durée, les créatures présentes et celles qui se trouvent jusqu’à 5 m de ses limites sont assourdies. Le sol dans la zone affectée est considéré comme un terrain difficile jusqu’à ce que la grêle fonde. Quand vous lancez le sort, et à la fin de chaque round pendant toute sa durée, la grêle inflige 3d6 dégâts à tout ce qui se trouve dans la zone et qui ne bénéficie pas d’un abri. Toute créature qui subit des dégâts de cette manière doit faire un test d’Agilité. Si une créature échoue, elle tombe à terre ou subit juste la moitié des dégâts si elle réussit.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "LDB",
      "page": 145
    }
  },
  {
    "id": "temps-celerite",
    "nom": "Célérité",
    "tradition": "temps",
    "voie": null,
    "type": "utilitaire",
    "rang": 0,
    "conditions": null,
    "cible": "Une créature qui n’est pas fatiguée à portée de votre allonge.",
    "zone": null,
    "duree": "1 min",
    "dureeNorm": {
      "type": "minutes",
      "n": 1
    },
    "effet": "Vous touchez la cible et lui octroyez un bonus de +10 en Vitesse pour la durée du sort. Quand l’effet cesse, la cible est fatiguée pendant 1 min.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "LDB",
      "page": 145
    }
  },
  {
    "id": "temps-temporisation",
    "nom": "Temporisation",
    "tradition": "temps",
    "voie": null,
    "type": "attaque",
    "rang": 0,
    "conditions": null,
    "cible": "Une créature vivante que vous pouvez voir jusqu’à portée courte.",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Effectuez un jet d’attaque d’Intellect contre la Volonté de la cible. En cas de succès, elle est ralentie pendant 1 min.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": "La cible est également affaiblie tant qu’elle est ralentie de cette manière.",
    "aura": null,
    "source": {
      "livre": "LDB",
      "page": 145
    }
  },
  {
    "id": "temps-paradoxe-mineur",
    "nom": "Paradoxe mineur",
    "tradition": "temps",
    "voie": null,
    "type": "attaque",
    "rang": 1,
    "conditions": null,
    "cible": "Une créature vivante que vous pouvez voir jusqu’à portée courte.",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Effectuez un jet d’attaque d’Intellect contre celui de la cible. En cas de succès, elle cesse d’exister pendant 1 round. Elle réapparaît dans l’espace qu’elle occupait ou, si ce n’est pas possible, dans l’espace libre le plus proche.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": "Vous regagnez une utilisation de ce sort.",
    "aura": null,
    "source": {
      "livre": "LDB",
      "page": 145
    }
  },
  {
    "id": "temps-ralentissement",
    "nom": "Ralentissement",
    "tradition": "temps",
    "voie": null,
    "type": "attaque",
    "rang": 1,
    "conditions": null,
    "cible": "Jusqu’à cinq créatures à portée moyenne.",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Chaque cible doit effectuer un test de Volonté. En cas d’échec, la victime est ralentie pendant 1 min.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "LDB",
      "page": 145
    }
  },
  {
    "id": "tempete-pluie-acide",
    "nom": "Pluie acide",
    "tradition": "tempete",
    "voie": null,
    "type": "attaque",
    "rang": 4,
    "conditions": null,
    "cible": null,
    "zone": "Un cylindre de 2 m de hauteur et de 5 m de rayon centré sur un point situé jusqu’à portée longue.",
    "duree": "1 min",
    "dureeNorm": {
      "type": "minutes",
      "n": 1
    },
    "effet": "Une pluie acide verte tombe de nuages qui couvrent la zone et y demeurent pendant la durée du sort. La zone d’effet est également partiellement obscurcie par ce phénomène. Quand vous lancez le sort, et à la fin de chaque round pendant toute sa durée, la pluie inflige 5d6 dégâts à tout ce qui se trouve dans la zone et qui ne bénéficie pas d’un abri. Chaque créature qui subit des dégâts de cette manière doit effectuer un test de Force et, en cas de réussite, elle ne subit que la moitié des dégâts.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "LDB",
      "page": 145
    }
  },
  {
    "id": "tempete-chaine-d-eclairs",
    "nom": "Chaîne d’éclairs",
    "tradition": "tempete",
    "voie": null,
    "type": "attaque",
    "rang": 5,
    "conditions": null,
    "cible": "Une créature à portée longue ; voir l’effet.",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Vous projetez un éclair contre une cible. Faites un jet d’attaque de Volonté contre son Agilité. Vous effectuez le jet d’attaque avec 1 avantage si elle est constituée de métal ou si elle en porte sur elle. En cas de succès, la cible subit 8d6 dégâts et vous pouvez recommencer l’attaque contre une cible différente située jusqu’à portée longue de la première. À chaque fois que vous le faites, vous devez choisir une cible que vous n’avez pas encore attaquée avec cette utilisation du sort et vous réduisez les dégâts infligés de 2d6. Quand le nombre de dés de dégâts tombe à 0, l’effet cesse.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "LDB",
      "page": 145
    }
  },
  {
    "id": "temps-reecriture-de-l-instant",
    "nom": "Réécriture de l’instant",
    "tradition": "temps",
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
    "effet": "Une fois par round pendant la durée du sort, quand vous lancez un dé, vous pouvez ignorer le résultat et le relancer. Vous devez utiliser le second résultat obtenu.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "LDB",
      "page": 145
    }
  },
  {
    "id": "temps-precognition",
    "nom": "Précognition",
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
    "effet": "Pendant la durée du sort, les jets d’attaque contre vous sont effectués avec 1 désavantage. De plus, vous effectuez vos tests pour résister aux attaques avec 1 avantage.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "LDB",
      "page": 145
    }
  },
  {
    "id": "temps-saut-temporel",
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
    "effet": "Vous faites un saut dans l’avenir et disparaissez de l’espace que vous occupez. À n’importe quel moment pendant la durée du sort, vous pouvez réapparaître dans l’espace que vous avez quitté ou, si ce n’est pas possible, dans l’espace dégagé le plus proche. Sinon, vous réapparaissez à la fin du round durant lequel l’effet cesse.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "LDB",
      "page": 145
    }
  },
  {
    "id": "temps-acceleration",
    "nom": "Accélération",
    "tradition": "temps",
    "voie": null,
    "type": "utilitaire",
    "rang": 3,
    "conditions": null,
    "cible": "Une créature à portée de votre allonge",
    "zone": null,
    "duree": "1 min",
    "dureeNorm": {
      "type": "minutes",
      "n": 1
    },
    "effet": "Vous touchez une cible. Pendant la durée du sort, elle peut effectuer à chaque round un tour rapide et un tour lent. Quand l’effet cesse, la cible est fatiguée pendant 1d6 minutes.\nCette magie permet de contrôler l’écoulement du temps. L’utilisation des sorts du Temps peut modifier votre ligne temporelle et provoquer d’étranges phénomènes qui vous affectent. Vous pouvez, par exemple, apparaître et disparaître pendant votre sommeil, ou, d’un jour à l’autre, paraître plus vieux ou plus jeune.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "LDB",
      "page": 145
    }
  },
  {
    "id": "temps-deceleration",
    "nom": "Décélération",
    "tradition": "temps",
    "voie": null,
    "type": "attaque",
    "rang": 3,
    "conditions": null,
    "cible": null,
    "zone": "Une sphère de 3 m de rayon centrée sur un point situé jusqu’à portée moyenne.",
    "duree": null,
    "dureeNorm": null,
    "effet": "Chaque créature dans la zone doit réussir un test de Volonté ou être ralentie pendant 1 min. Tant qu’une créature est ainsi ralentie, quand elle prend un tour lent elle peut utiliser une action ou se déplacer mais pas les deux.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "LDB",
      "page": 145
    }
  },
  {
    "id": "temps-double-temporel",
    "nom": "Double temporel",
    "tradition": "temps",
    "voie": null,
    "type": "utilitaire",
    "rang": 4,
    "conditions": null,
    "cible": null,
    "zone": "Un cube suffisamment grand pour contenir une créature de votre Gabarit à partir d’un point situé jusqu’à un nombre de mètres égal à votre Vitesse.",
    "duree": "1 min ; voir l’effet",
    "dureeNorm": {
      "type": "autre",
      "texte": "1 min ; voir l’effet"
    },
    "effet": "Vous faites apparaître une version future de vous-même dans la zone et elle y reste pendant toute la durée du sort. Jusqu’à la fin de l’effet, vous et votre double temporel pouvez chacun effectuer un tour à chaque round mais le paradoxe provoqué par votre coexistence vous impose 1 désavantage à vos jets d’attaque et à vos tests. Vous avez des attributs et des caractéristiques identiques. Bien que vous puissiez agir séparément, vous ne comptez que pour une seule créature en ce qui concerne les effets que vous pouvez subir ou les ressources dont vous disposez. Ainsi, si l’un subit des dégâts ou cumule de la Folie, cela s’applique aux deux personnages. Si l’un dépense l’utilisation d’un sort, cette utilisation est dépensée pour les deux. Si l’un de vous subit une affliction ou bénéficie d’un effet persistant, l’affliction, ou l’effet, s’applique au deux. Votre double temporel dispose des mêmes équipements que vous portez ou que vous transportez, avec deux exceptions. Premièrement, si vous ou votre double dépensez ou consommez un objet, comme une potion de soins, cet objet est perdu pour tous les deux. De plus, si vous avez une relique, vous devez indiquer lequel des deux en est équipé. Si vous ou votre double temporel êtes neutralisé, l’autre l’est aussi. Si vous mourez, votre double disparaît. Quand l’effet cesse, vous disparaissez tous les deux. Vous réapparaissez 1 min plus tard dans l’espace occupé par votre double futur ou, si ce n’est pas possible, dans l’espace le plus proche",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "LDB",
      "page": 146
    }
  },
  {
    "id": "temps-voyage-temporel",
    "nom": "Voyage temporel",
    "tradition": "temps",
    "voie": null,
    "type": "utilitaire",
    "rang": 5,
    "conditions": null,
    "cible": null,
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Choisissez un moment du temps jusqu’à un maximum de 100 ans dans l’avenir. Vous cessez d’exister. Quand le temps dans le jeu atteint la période temporelle que vous avez choisie, vous réapparaissez immédiatement dans l’espace que vous avez quitté ou, si ce n’est pas possible, dans l’espace le plus proche.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "LDB",
      "page": 146
    }
  },
  {
    "id": "terre-echarde-terrestre",
    "nom": "Écharde terrestre",
    "tradition": "terre",
    "voie": null,
    "type": "attaque",
    "rang": 0,
    "conditions": null,
    "cible": "Une créature au sol à portée courte.",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Une pointe effilée jaillit du sol sous la cible. Faites un jet d’attaque de Volonté contre son Agilité. Si l’attaque réussit, la cible subit 1d6 dégâts et tombe à terre.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": "La cible subit 1d6 dégâts supplémentaires.",
    "aura": null,
    "source": {
      "livre": "LDB",
      "page": 146
    }
  },
  {
    "id": "terre-faconner-la-terre-et-la-pierre",
    "nom": "Façonner la terre et la pierre",
    "tradition": "terre",
    "voie": null,
    "type": "utilitaire",
    "rang": 0,
    "conditions": null,
    "cible": "Un objet de Gabarit 1 ou inférieur constitué de terre ou de pierre à portée de votre allonge.",
    "zone": null,
    "duree": "Permanente",
    "dureeNorm": {
      "type": "autre",
      "texte": "Permanente"
    },
    "effet": "Vous pouvez façonner la cible comme si elle était faite d’argile après quoi elle reprend sa solidité normale.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "LDB",
      "page": 146
    }
  },
  {
    "id": "terre-armure-de-pierre",
    "nom": "Armure de pierre",
    "tradition": "terre",
    "voie": null,
    "type": "utilitaire",
    "rang": 1,
    "conditions": null,
    "cible": null,
    "zone": null,
    "duree": "Concentration, jusqu’à 1 min",
    "dureeNorm": {
      "type": "concentration",
      "max": "jusqu’à 1 min"
    },
    "effet": "De la roche se répand sur votre corps pour vous envelopper entièrement. Pour la durée du sort, les jets d’attaque contre votre Défense, votre Force ou votre Agilité sont effectués avec 1 désavantage et les armes vous infligent moitié dégâts. Quand l’effet cesse, la roche qui vous enveloppe explose dans une sphère de 1 m de rayon centrée autour d’un point à portée de votre allonge, infligeant à tout ce qui se trouve dans la zone, à part vous, 1d6 dégâts par round de concentration au moment de lancer le sort. Chaque autre créature dans la zone doit effectuer un test d’Agilité et, en cas de réussite, elle ne subit que la moitié des dégâts.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "LDB",
      "page": 146
    }
  },
  {
    "id": "terre-lames-de-pierre",
    "nom": "Lames de pierre",
    "tradition": "terre",
    "voie": null,
    "type": "attaque",
    "rang": 1,
    "conditions": null,
    "cible": null,
    "zone": "Un cône de 3 m de long ayant pour origine un point à portée de votre allonge.",
    "duree": null,
    "dureeNorm": null,
    "effet": "Vous projetez des éclats de pierre qui infligent 2d6 dégâts à tout ce qui se trouve dans la zone d’effet. Chaque créature présente doit effectuer un test d’Agilité et, en cas de réussite, elle ne subit que la moitié des dégâts. En cas d’échec, la créature subit une blessure hémorragique et subit 1d6 dégâts à la fin de chaque round jusqu’à ce qu’elle soigne au moins 1 dégât ou jusqu’à ce qu’elle, ou une autre créature, utilise une action pour stopper l’hémorragie.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "LDB",
      "page": 146
    }
  },
  {
    "id": "terre-secousse",
    "nom": "Secousse",
    "tradition": "terre",
    "voie": null,
    "type": "attaque",
    "rang": 1,
    "conditions": null,
    "cible": null,
    "zone": "Une sphère avec un rayon de 4 m centrée sur un point à portée de votre allonge.",
    "duree": "1 round",
    "dureeNorm": {
      "type": "rounds",
      "n": 1
    },
    "effet": "Le sol tremble et se soulève. Toutes les créatures, sauf vous, qui se tiennent sur la surface affectée ou qui s’y déplacent doivent effectuer un test d’Agilité. En cas d’échec, une créature tombe à terre et ne peut se relever pendant toute la durée du sort.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "LDB",
      "page": 146
    }
  },
  {
    "id": "terre-avalanche",
    "nom": "Avalanche",
    "tradition": "terre",
    "voie": null,
    "type": "attaque",
    "rang": 2,
    "conditions": null,
    "cible": null,
    "zone": "Un cercle au sol d’un rayon de 2 m centré sur un point à portée de votre allonge et un cône de 5 m de long ayant pour origine un point à portée de votre allonge.",
    "duree": null,
    "dureeNorm": null,
    "effet": "Vous soulevez la couche supérieure du sol dans un cercle et vous la projetez dans un cône. Le sol dans les deux zones affectées devient un terrain difficile jusqu’à ce que les débris soient déblayés. Tout ce qui se trouve dans le cône subit 4d6 dégâts. Les créatures présentes subissent seulement la moitié des dégâts si elles réussissent un test d’Agilité.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "LDB",
      "page": 146
    }
  },
  {
    "id": "terre-modeler-la-terre-et-la-pierre",
    "nom": "Modeler la terre et la pierre",
    "tradition": "terre",
    "voie": null,
    "type": "utilitaire",
    "rang": 2,
    "conditions": null,
    "cible": null,
    "zone": "Un cube de terre ou de pierre de 4 m de côté à partir d’un point à portée de votre allonge.",
    "duree": "Permanent ; voir l’effet.",
    "dureeNorm": {
      "type": "autre",
      "texte": "Permanent ; voir l’effet."
    },
    "effet": "Quand vous lancez ce sort, vous devez vous concentrer et rester en contact avec la surface affectée pendant 1 min. Au bout de ce temps, vous remodelez la pierre et la terre de cette zone comme si elles étaient faites d’argile. Puis ces substances reprennent leur solidité normale. Vous pouvez lancer ce sort pour créer des ouvertures dans des murs en pierre, pour sceller une porte, créer une arme en pierre ou dégager les éboulis d’un passage.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "LDB",
      "page": 146
    }
  },
  {
    "id": "terre-cloue-au-sol",
    "nom": "Cloué au sol",
    "tradition": "terre",
    "voie": null,
    "type": "attaque",
    "rang": 3,
    "conditions": null,
    "cible": null,
    "zone": "Un cube de 10 m de côté ayant pour origine un point jusqu’à portée longue.",
    "duree": "1 min",
    "dureeNorm": {
      "type": "minutes",
      "n": 1
    },
    "effet": "La gravité augmente soudain dans la zone d’effet qui devient un terrain difficile pendant toute la durée du sort. Chaque créature qui s’y trouve ou qui y pénètre doit effectuer un test de Force avec 1 désavantage ; en cas d’échec, elle tombe à terre et est immobilisée pendant toute la durée. Tant qu’elle est immobilisée de cette manière, la créature ne peut pas se relever. Si elle vole, elle tombe et les dégâts de chute sont doublés.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "LDB",
      "page": 147
    }
  },
  {
    "id": "terre-eruption",
    "nom": "Éruption",
    "tradition": "terre",
    "voie": null,
    "type": "attaque",
    "rang": 3,
    "conditions": null,
    "cible": null,
    "zone": "Un cylindre de 10 m de hauteur avec un rayon de 2 m centré sur un point au sol jusqu’à portée moyenne.",
    "duree": null,
    "dureeNorm": null,
    "effet": "Le sol se soulève en projetant des gravats dans les airs qui infligent 5d6 dégâts en retombant à tout ce qui se trouve dans la zone d’effet. Les créatures et les objets présents sont également repoussés de 1d6 mètres par rapport au point d’origine. Toute créature présente doit faire un test de Force. Si une créature échoue, elle tombe à terre ou subit juste la moitié des dégâts si elle réussit. Puis, le sol dans un rayon de 5 m autour du point d’origine est couvert de gravats et devient un terrain difficile jusqu’à ce qu’il soit dégagé.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "LDB",
      "page": 147
    }
  },
  {
    "id": "terre-tremblement-de-terre",
    "nom": "Tremblement de terre",
    "tradition": "terre",
    "voie": null,
    "type": "attaque",
    "rang": 4,
    "conditions": null,
    "cible": null,
    "zone": "Un cercle au sol avec un rayon de 20 m centré sur un point jusqu’à portée longue.",
    "duree": "1 min",
    "dureeNorm": {
      "type": "minutes",
      "n": 1
    },
    "effet": "Le sol tremble et se soulève violemment dans la zone affectée qui devient un terrain difficile pendant la durée du sort. Quand vous lancez le sort et à la fin de chaque round pendant toute sa durée, chaque créature debout dans la zone d’effet doit effectuer un test d’Agilité. Une créature qui échoue subit 1d6 dégâts et tombe à terre. De plus, quand vous lancez le sort et à la fin de chaque round pendant sa durée, toute structure en contact avec la zone d’effet subit 2d6 dégâts. Une structure détruite par ces dégâts s’effondre et tout ce qui se trouve à l’intérieur ou dessous subit 4d6 + 10 dégâts. Les créatures au sommet de la structure peuvent subir des dégâts de chute quand elle s’effondre.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "LDB",
      "page": 147
    }
  },
  {
    "id": "terre-lier-un-genie-de-la-terre",
    "nom": "Lier un génie de la terre",
    "tradition": "terre",
    "voie": null,
    "type": "utilitaire",
    "rang": 5,
    "conditions": null,
    "cible": "Un cube de terre de 2 m de côté, ayant pour origine un point jusqu’à portée longue.",
    "zone": null,
    "duree": "1 min",
    "dureeNorm": {
      "type": "minutes",
      "n": 1
    },
    "effet": "À la fin du round durant lequel vous avez lancé ce sort, le cube ciblé devient un génie de la terre de Gabarit 2. Vous ne pouvez pas révoquer volontairement ce sort. Quand l’effet cesse, le génie se désagrège, transformant le sol de son espace en terrain difficile. Quand le génie apparaît, effectuez un jet d’attaque de Volonté contre sa Volonté. En cas de réussite, le génie est contraint, pendant la durée de l’effet. En cas d’échec, il est hostile.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "LDB",
      "page": 147
    }
  },
  {
    "id": "theurgie-condamnation",
    "nom": "Condamnation",
    "tradition": "theurgie",
    "voie": null,
    "type": "attaque",
    "rang": 0,
    "conditions": null,
    "cible": "Une créature à portée courte qui peut vous voir et vous entendre",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Vous brandissez votre symbole sacré face à la cible. Faites un jet d’attaque de Volonté contre sa Volonté. En cas de succès, elle est effrayée pendant 1 round.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": "La cible tombe également à terre.",
    "aura": null,
    "source": {
      "livre": "LDB",
      "page": 147
    }
  },
  {
    "id": "theurgie-creation-de-symbole-sacre",
    "nom": "Création de symbole sacré",
    "tradition": "theurgie",
    "voie": null,
    "type": "utilitaire",
    "rang": 0,
    "conditions": null,
    "cible": null,
    "zone": null,
    "duree": "1 min ; voir l’effet",
    "dureeNorm": {
      "type": "autre",
      "texte": "1 min ; voir l’effet"
    },
    "effet": "Un symbole sacré étincelant apparaît dans votre main et y reste pendant toute la durée du sort ou jusqu’à ce que vous le lâchiez. Ce symbole sacré vous octroie 1 avantage à vos jets d’attaque avec des sorts Théurgiques.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "LDB",
      "page": 147
    }
  },
  {
    "id": "theurgie-benediction",
    "nom": "Bénédiction",
    "tradition": "theurgie",
    "voie": null,
    "type": "utilitaire",
    "rang": 1,
    "conditions": null,
    "cible": "N’importe quel nombre de créatures à portée de votre allonge.",
    "zone": null,
    "duree": "1 min",
    "dureeNorm": {
      "type": "minutes",
      "n": 1
    },
    "effet": "Vous touchez chaque cible en la bénissant. Pendant la durée du sort, chaque cible touchée effectue ses jets d’attaque et ses tests avec 1 avantage et ne peut être effrayée.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "LDB",
      "page": 147
    }
  },
  {
    "id": "theurgie-censure",
    "nom": "Censure",
    "tradition": "theurgie",
    "voie": null,
    "type": "attaque",
    "rang": 1,
    "conditions": null,
    "cible": null,
    "zone": "Une sphère de 5 m de rayon centrée sur un point à portée de votre allonge.",
    "duree": null,
    "dureeNorm": null,
    "effet": "Vous brandissez votre symbole sacré, des écritures sacrées ou une autre représentation physique de votre foi et vous libérez une vague de puissance sainte qui se répand dans toute la zone. Chaque démon, diable, fée, esprit et mort-vivant dans la zone doivent réussir un test de Volonté ou être affaiblis pendant 1 min. Une créature affaiblie ainsi ne peut pas effectuer de tours rapides.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "LDB",
      "page": 147
    }
  },
  {
    "id": "theurgie-aide-divine",
    "nom": "Aide divine",
    "tradition": "theurgie",
    "voie": null,
    "type": "utilitaire",
    "rang": 3,
    "conditions": null,
    "cible": "Toutes les créatures de votre choix jusqu’à portée courte.",
    "zone": null,
    "duree": "1 h",
    "dureeNorm": {
      "type": "heures",
      "n": 1
    },
    "effet": "Chaque cible bénéficie d’un bonus de +15 en Santé pendant la durée du sort.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "LDB",
      "page": 148
    }
  },
  {
    "id": "theurgie-colere-divine",
    "nom": "Colère divine",
    "tradition": "theurgie",
    "voie": null,
    "type": "attaque",
    "rang": 3,
    "conditions": null,
    "cible": "Un point au sol jusqu’à portée moyenne",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Un éclair frappe la cible et inflige 2d6 + 2 dégâts à chaque créature située à 1d6 mètres du point. Toute créature qui subit des dégâts de cette manière doit faire un test d’Agilité. Une créature est étourdie pendant 1 round en cas d’échec ou subit juste la moitié des dégâts en cas de succès.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "LDB",
      "page": 148
    }
  },
  {
    "id": "theurgie-avatar",
    "nom": "Avatar",
    "tradition": "theurgie",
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
    "effet": "Vous êtes submergé par la puissance divine. Pendant toute la durée du sort, vous ne subissez que la moitié des dégâts quelle que soit leur origine, vous effectuez vos jets d’attaque avec 1 avantage et vous infligez 2d6 dégâts supplémentaires avec vos attaques avec des armes.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "LDB",
      "page": 148
    }
  },
  {
    "id": "theurgie-zone-sanctifiee",
    "nom": "Zone sanctifiée",
    "tradition": "theurgie",
    "voie": null,
    "type": "utilitaire",
    "rang": 1,
    "conditions": null,
    "cible": null,
    "zone": "Un hémisphère de 3 m de rayon centré sur un point au sol situé jusqu’à portée courte.",
    "duree": "Concentration, jusqu’à 1 min ; voir l’effet",
    "dureeNorm": {
      "type": "concentration",
      "max": "jusqu’à 1 min ; voir l’effet"
    },
    "effet": "Un dôme transparent et immobile scintille pendant toute la durée du sort. Rien de ce qui se trouve à l’extérieur ne peut le franchir et la zone à l’intérieur n’est pas prise en compte pour les effets de zone de sorts. Les créatures et les objets à l’intérieur sont cachés de tout ce qui se trouve à l’extérieur sauf vous. Une créature à l’intérieur peut librement quitter le dôme, mais elle ne peut plus y entrer. L’effet cesse immédiatement si une créature à l’intérieur du dôme effectue une attaque.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "LDB",
      "page": 148
    }
  },
  {
    "id": "theurgie-marteau-divin",
    "nom": "Marteau divin",
    "tradition": "theurgie",
    "voie": null,
    "type": "attaque",
    "rang": 2,
    "conditions": null,
    "cible": "Un point dans un espace situé à portée moyenne",
    "zone": null,
    "duree": "1 min",
    "dureeNorm": {
      "type": "minutes",
      "n": 1
    },
    "effet": "Un étincelant marteau doré apparaît à l’endroit ciblé et flotte dans les airs. Pendant la durée du sort, vous pouvez utiliser une action déclenchée à votre tour pour déplacer le marteau de 10 m et attaquer une créature à 1 m de lui. Effectuez un jet d’attaque de Volonté avec 1 avantage contre la Défense de la cible. En cas de succès, elle subit 2d6 dégâts.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": "La cible subit 2d6 dégâts supplémentaires.",
    "aura": null,
    "source": {
      "livre": "LDB",
      "page": 148
    }
  },
  {
    "id": "theurgie-revelation",
    "nom": "Révélation",
    "tradition": "theurgie",
    "voie": null,
    "type": "utilitaire",
    "rang": 2,
    "conditions": null,
    "cible": "Une créature à portée de votre allonge",
    "zone": null,
    "duree": "1 min ; voir l’effet",
    "dureeNorm": {
      "type": "autre",
      "texte": "1 min ; voir l’effet"
    },
    "effet": "Vous touchez la cible en lui accordant sept révélations qui durent jusqu’à la fin de la durée du sort ou jusqu’à ce qu’elle les ait toutes utilisées. Quand la cible effectue un jet d’attaque ou un test, elle peut dépenser n’importe quel nombre de révélations qu’elle possède encore. Pour chaque révélation utilisée, la cible effectue son jet avec 2 avantages.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "LDB",
      "page": 148
    }
  },
  {
    "id": "theurgie-feux-celestes",
    "nom": "Feux célestes",
    "tradition": "theurgie",
    "voie": null,
    "type": "attaque",
    "rang": 5,
    "conditions": null,
    "cible": null,
    "zone": "Un cylindre vertical de 25 m de hauteur et de 5 m de rayon centré sur un point au sol situé jusqu’à portée extrême.",
    "duree": null,
    "dureeNorm": null,
    "effet": "Des flammes se déversent dans la zone d’effet et infligent 7d6 dégâts à toutes les créatures qui s’y trouvent. Une créature qui obtient un succès à un test de Volonté subit la moitié des dégâts. Toute créature neutralisée par ces dégâts disparaît, effacée du tissu même de la réalité.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "LDB",
      "page": 148
    }
  },
  {
    "id": "transformation-forme-fluide",
    "nom": "Forme fluide",
    "tradition": "transformation",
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
    "effet": "Pendant la durée du sort, vous pouvez traverser des espaces occupés par d’autres créatures, quel que soit leur Gabarit.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "LDB",
      "page": 148
    }
  },
  {
    "id": "transformation-masque",
    "nom": "Masque",
    "tradition": "transformation",
    "voie": null,
    "type": "utilitaire",
    "rang": 0,
    "conditions": null,
    "cible": null,
    "zone": null,
    "duree": "1 h ; voir l’effet",
    "dureeNorm": {
      "type": "autre",
      "texte": "1 h ; voir l’effet"
    },
    "effet": "Vous modifiez votre apparence pour ressembler à quelqu’un d’autre pendant la durée du sort ou jusqu’à ce que vous soyez inconscient. Vous pouvez grandir ou rapetisser d’un maximum de 30 cm, augmenter ou réduire votre poids d’un maximum de 25 % et effectuer quelques autres modifications cosmétiques si vous le souhaitez. Vos caractéristiques, vos attributs et vos autres capacités ne sont pas modifiés et vous ne pouvez pas choisir une ascendance différente de la vôtre.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "LDB",
      "page": 148
    }
  },
  {
    "id": "transformation-etourneaux",
    "nom": "Étourneaux",
    "tradition": "transformation",
    "voie": null,
    "type": "utilitaire",
    "rang": 1,
    "conditions": null,
    "cible": null,
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Vous vous transformez en une nuée d’étourneaux et vous pouvez voler au double de votre Vitesse sans déclencher d’attaques gratuites ; vous pouvez traverser des espaces occupés par d’autres créatures, quel que soit leur Gabarit. À la fin de ce déplacement, vous reprenez votre forme normale.",
    "declenche": "Vous pouvez utiliser une action déclenchée pour lancer ce sort quand vous subissez des dégâts. Si vous le faites, vous subissez la moitié des dégâts de l’attaque ayant déclenché cet effet et vous vous déplacez de la moitié de votre Vitesse comme indiqué ci-dessus.",
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "LDB",
      "page": 149
    }
  },
  {
    "id": "transformation-forme-animale",
    "nom": "Forme animale",
    "tradition": "transformation",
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
    "effet": "Vous prenez la forme d’un animal moyen, d’un petit animal ou d’un animal très petit pendant la durée du sort. Si vous prenez la forme d’un animal très petit, vous pouvez gagner un des traits suivants : grimpeur, volant ou nageur.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "LDB",
      "page": 149
    }
  },
  {
    "id": "transformation-pas-bondissant",
    "nom": "Pas bondissant",
    "tradition": "transformation",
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
    "effet": "Pendant la durée du sort, vous gagnez un bonus de +4 en Vitesse et vous pouvez utiliser une action pour sauter de 3d6 mètres en retombant sur vos pieds sans problème.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "LDB",
      "page": 149
    }
  },
  {
    "id": "transformation-forme-animale-amelioree",
    "nom": "Forme animale améliorée",
    "tradition": "transformation",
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
    "effet": "Vous prenez la forme d’un grand animal, d’un animal moyen, d’un petit animal ou d’un animal très petit pendant la durée du sort. Si vous prenez la forme d’un animal petit ou très petit, vous pouvez gagner un des traits suivants : grimpeur, volant ou nageur.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "LDB",
      "page": 149
    }
  },
  {
    "id": "transformation-forme-de-brume",
    "nom": "Forme de brume",
    "tradition": "transformation",
    "voie": null,
    "type": "utilitaire",
    "rang": 3,
    "conditions": null,
    "cible": null,
    "zone": null,
    "duree": "Concentration, jusqu’à 1 h",
    "dureeNorm": {
      "type": "concentration",
      "max": "jusqu’à 1 h"
    },
    "effet": "Vous devenez un nuage de brume de votre Gabarit pendant la durée du sort. Jusqu’à la fin de cet effet, vous bénéficiez des avantages suivants : • Vous êtes immunisé contre les dégâts. • Vous ignorez les effets des jets d’attaque contre votre Force ou qui nécessitent un test de Force.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "LDB",
      "page": 149
    }
  },
  {
    "id": "transformation-forme-d-objet",
    "nom": "Forme d’objet",
    "tradition": "transformation",
    "voie": null,
    "type": "utilitaire",
    "rang": 2,
    "conditions": null,
    "cible": null,
    "zone": null,
    "duree": "Concentration, jusqu’à 8 h",
    "dureeNorm": {
      "type": "concentration",
      "max": "jusqu’à 8 h"
    },
    "effet": "Vous prenez la forme d’un objet de votre Gabarit ou plus petit pendant la durée du sort ; il est impossible de vous différencier physiquement d’un objet similaire. Vous prenez toutes les décisions concernant l’apparence de votre nouvelle forme. Jusqu’à la fin de l’effet, vous ne pouvez pas parler et vous ne pouvez utiliser qu’une action pour vous concentrer sur ce sort. Cependant, vos percevez les choses en utilisant vos sens normaux. L’effet cesse si vous subissez des dégâts.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "LDB",
      "page": 149
    }
  },
  {
    "id": "transformation-soins-rapides",
    "nom": "Soins rapides",
    "tradition": "transformation",
    "voie": null,
    "type": "utilitaire",
    "rang": 3,
    "conditions": null,
    "cible": null,
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Vous devez vous concentrer pendant 1 min en lançant ce sort. Si vous n’êtes pas déconcentré, au bout de ce temps, vous soignez des dégâts égaux à deux fois votre vitesse de guérison et vous vous débarrassez d’une des afflictions suivantes qui vous affecte : malade, fatigué ou empoisonné.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "LDB",
      "page": 149
    }
  },
  {
    "id": "transformation-metallicus",
    "nom": "Metallicus",
    "tradition": "transformation",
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
    "effet": "Votre corps devient comme du métal. Pendant la durée du sort, votre Défense est de 20, vous gagnez un bonus de +10 en Santé, vous êtes immunisé contre les afflictions endormi, aveuglé, assourdi, malade, fatigué et empoisonné et vous ne pouvez pas être déplacé contre votre volonté. De plus, les armes, le feu et le froid vous infligent demi-dégâts. Cependant, vous êtes ralenti et vous ne pouvez pas manger, boire ou nager.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "LDB",
      "page": 149
    }
  },
  {
    "id": "transformation-forme-animale-superieure",
    "nom": "Forme animale supérieure",
    "tradition": "transformation",
    "voie": null,
    "type": "utilitaire",
    "rang": 5,
    "conditions": null,
    "cible": null,
    "zone": null,
    "duree": "1 h",
    "dureeNorm": {
      "type": "heures",
      "n": 1
    },
    "effet": "Vous prenez la forme d’un animal énorme, d’un grand animal, d’un animal moyen, d’un petit animal ou d’un animal très petit pendant la durée du sort. Si vous prenez la forme d’un animal moyen, petit ou très petit, vous pouvez gagner un des traits suivants : grimpeur, volant ou nageur.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "LDB",
      "page": 149
    }
  },
  {
    "id": "vie-soins-legers",
    "nom": "Soins légers",
    "tradition": "vie",
    "voie": null,
    "type": "utilitaire",
    "rang": 1,
    "conditions": null,
    "cible": "Une créature à portée de votre allonge",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Vous touchez une cible, ce qui la soigne d’un nombre de dégâts égal à sa vitesse de guérison.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "LDB",
      "page": 150
    }
  },
  {
    "id": "vie-source-de-vie",
    "nom": "Source de vie",
    "tradition": "vie",
    "voie": null,
    "type": "utilitaire",
    "rang": 1,
    "conditions": null,
    "cible": null,
    "zone": "Une sphère de 2 m de rayon centrée sur un point à portée de votre allonge.",
    "duree": "1 min",
    "dureeNorm": {
      "type": "minutes",
      "n": 1
    },
    "effet": "Des énergies curatives se répandent dans la zone d’effet qui se déplace avec vous pendant la durée du sort. Quand une créature vivante dans la zone d’effet soigne des dégâts, elle soigne en plus autant de dégâts que votre Puissance.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": {
      "rayonM": 2,
      "familles": [
        "zone"
      ],
      "suit": true
    },
    "source": {
      "livre": "LDB",
      "page": 150
    }
  },
  {
    "id": "vie-elan-de-vitalite",
    "nom": "Élan de vitalité",
    "tradition": "vie",
    "voie": null,
    "type": "utilitaire",
    "rang": 2,
    "conditions": null,
    "cible": "Jusqu’à trois créatures à portée courte.",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Chaque cible soigne un nombre de dégâts égal à sa vitesse de guérison.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "LDB",
      "page": 150
    }
  },
  {
    "id": "vie-soins-moderes",
    "nom": "Soins modérés",
    "tradition": "vie",
    "voie": null,
    "type": "utilitaire",
    "rang": 2,
    "conditions": null,
    "cible": "Une créature à portée de votre allonge",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Vous touchez une cible, ce qui la soigne d’un nombre de dégâts égal à deux fois sa vitesse de guérison.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "LDB",
      "page": 150
    }
  },
  {
    "id": "vie-guerison-superieure",
    "nom": "Guérison supérieure",
    "tradition": "vie",
    "voie": null,
    "type": "utilitaire",
    "rang": 3,
    "conditions": null,
    "cible": "Jusqu’à trois créatures à portée de votre allonge.",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Vous touchez chaque cible et octroyez un des avantages suivants (vous pouvez en choisir un différent pour chacune d’elles) : •\t\tVous la débarrassez d’une des afflictions suivantes : malade, fatigué, affaibli ou empoisonné. •\t\tVous réduisez sa Folie de 1. •\t\tVous la débarrassez de tout malus à sa Santé. •\t\tCette cible soigne un nombre de dégâts égal à sa vitesse de guérison.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "LDB",
      "page": 150
    }
  },
  {
    "id": "vie-soins-majeurs",
    "nom": "Soins majeurs",
    "tradition": "vie",
    "voie": null,
    "type": "utilitaire",
    "rang": 3,
    "conditions": null,
    "cible": "Une créature à portée de votre allonge",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Vous touchez une cible, ce qui la soigne d’un nombre de dégâts égal à trois fois sa vitesse de guérison.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "LDB",
      "page": 150
    }
  },
  {
    "id": "vie-perception-de-la-vie",
    "nom": "Perception de la vie",
    "tradition": "vie",
    "voie": null,
    "type": "utilitaire",
    "rang": 0,
    "conditions": null,
    "cible": null,
    "zone": "Une sphère de 5 m de rayon centrée sur un point de votre espace.",
    "duree": "1 min",
    "dureeNorm": {
      "type": "minutes",
      "n": 1
    },
    "effet": "Vous connaissez la localisation de toutes les créatures vivantes dans la zone d’effet. Elles ne peuvent être cachées à vos yeux pendant la durée du sort.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "LDB",
      "page": 150
    }
  },
  {
    "id": "vie-soins-mineurs",
    "nom": "Soins mineurs",
    "tradition": "vie",
    "voie": null,
    "type": "utilitaire",
    "rang": 0,
    "conditions": null,
    "cible": "Une créature à portée de votre allonge",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Vous touchez une cible, ce qui la soigne d’un nombre de dégâts égal à la moitié de sa vitesse de guérison.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "LDB",
      "page": 150
    }
  },
  {
    "id": "vie-guerison",
    "nom": "Guérison",
    "tradition": "vie",
    "voie": null,
    "type": "utilitaire",
    "rang": 1,
    "conditions": null,
    "cible": "Une créature à portée de votre allonge",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Vous touchez une cible et lui octroyez un des avantages suivants : • Vous la débarrassez d’une des afflictions suivantes : ma- lade, fatigué, affaibli ou empoisonné. • Vous réduisez sa Folie de 1. • Vous la débarrassez de tout malus à sa Santé. • La cible soigne autant de dégâts que la moitié de sa vi- tesse de guérison.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "LDB",
      "page": 150
    }
  },
  {
    "id": "vie-soins-absolus",
    "nom": "Soins absolus",
    "tradition": "vie",
    "voie": null,
    "type": "utilitaire",
    "rang": 4,
    "conditions": null,
    "cible": "Une créature à portée de votre allonge",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Vous touchez une cible, ce qui soigne tous ses dégâts.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "LDB",
      "page": 150
    }
  },
  {
    "id": "vie-resurrection",
    "nom": "Résurrection",
    "tradition": "vie",
    "voie": null,
    "type": "utilitaire",
    "rang": 5,
    "conditions": null,
    "cible": "Une créature à portée de votre allonge qui n’est pas morte depuis plus de 24 h",
    "zone": null,
    "duree": "Concentration, jusqu’à 1 h",
    "dureeNorm": {
      "type": "concentration",
      "max": "jusqu’à 1 h"
    },
    "effet": "Vous touchez une cible. Vous devez vous concentrer pendant 1 h en maintenant un contact physique avec elle. Si votre concentration n’est pas interrompue pendant une heure, la cible revient à la vie. Si son âme est dans le Royaume des morts, elle revient dans son corps et elle est ressuscitée. Elle soigne 1 dégât et elle est fatiguée et affaiblie jusqu’à ce qu’elle se soit reposée. Si son âme est en Enfer, effectuez un test de Volonté avec un nombre de désavantages égal à sa Corruption. En cas de succès, vous lui rendez la vie comme décrit précédemment. En cas d’échec, son âme est perdue à jamais. Elle ne peut revenir dans son corps en lançant à nouveau ce sort.",
    "declenche": null,
    "sacrifice": "Vous pouvez dépenser une utilisation de ce sort pour lancer soins absolus.",
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "LDB",
      "page": 150
    }
  }
]);
