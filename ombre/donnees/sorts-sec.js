// Fichier généré par `node tools/ombre/extraire-sorts-supplements.mjs SEC` — ne pas éditer à la main.
// Sorts de Secrets du Seigneur Démon (SEC) de L'Ombre du Seigneur Démon, extraits de OSD_03_Secrets_du_Seigneur_Demon_web_v1a.txt
// (87 sorts, p. 43-142 ; page imprimée = page PDF - 2).
export const SORTS_SEC = Object.freeze([
  {
    "id": "sec-pretre-consecration",
    "nom": "Consécration",
    "tradition": null,
    "voie": "pretre",
    "type": "utilitaire",
    "rang": 3,
    "conditions": null,
    "cible": "Un temple, un sanctuaire ou un monument dédié à votre religion, situé à portée courte et dans votre champ de vision.",
    "zone": null,
    "duree": "24 h",
    "dureeNorm": {
      "type": "heures",
      "n": 24
    },
    "effet": "La cible et la zone qui l’entoure dans un rayon de 5 m deviennent un sol sacré pendant la durée d’effet. Elles gagnent alors les avantages du sol sacré de votre religion. Si cette dernière ne donne pas d’avantage particulier aux terres consacrées, l’endroit bénéficie de ceci : Tant que vous vous trouvez sur le sol sacré créé par ce sort, chaque fois que vous lancez un sort offensif appartenant à une tradition liée à votre religion, vous faites votre jet d’attaque avec 1 avantage et toutes les créatures de la zone font leurs tests pour y résister avec 1 désavantage.",
    "declenche": null,
    "sacrifice": null,
    "permanence": "Si vous lancez ce sort dans la même zone tous les jours pendant un mois et un jour, l’effet devient permanent.",
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "SEC",
      "page": 43
    }
  },
  {
    "id": "sec-arcanique-reprimer-la-magie",
    "nom": "Réprimer la magie",
    "tradition": "arcanique",
    "voie": null,
    "type": "utilitaire",
    "rang": 4,
    "conditions": null,
    "cible": null,
    "zone": "Une sphère avec un rayon en mètres égal à votre Puissance centrée sur un point situé à portée courte et dans votre champ de vision.",
    "duree": "1 min",
    "dureeNorm": {
      "type": "minutes",
      "n": 1
    },
    "effet": "Vous purgez toute magie de la zone pendant la durée du sort. Les créatures présentes en son sein subissent un malus de -3 à la Puissance tant qu’elles y restent.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "SEC",
      "page": 43
    }
  },
  {
    "id": "sec-celeste-mur-de-lumiere",
    "nom": "Mur de lumière",
    "tradition": "celeste",
    "voie": null,
    "type": "utilitaire",
    "rang": 0,
    "conditions": null,
    "cible": null,
    "zone": "Un disque de 1 m de rayon, orienté comme vous le souhaitez, centré sur un point à portée moyenne.",
    "duree": "1 min",
    "dureeNorm": {
      "type": "minutes",
      "n": 1
    },
    "effet": "De la lumière brille dans toute la zone et y demeure pendant la durée du sort. Elle s’étend de chaque côté du disque dans un cône de 1,5 m de long.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "SEC",
      "page": 43
    }
  },
  {
    "id": "sec-celeste-invoquer-la-vierge-de-la-lune",
    "nom": "Invoquer la Vierge de la Lune",
    "tradition": "celeste",
    "voie": null,
    "type": "utilitaire",
    "rang": 1,
    "conditions": "Vous devez disposer du talent Prière et avoir choisi la Vierge de la Lune comme divinité protectrice.",
    "cible": "Une créature à portée courte",
    "zone": null,
    "duree": "1 min",
    "dureeNorm": {
      "type": "minutes",
      "n": 1
    },
    "effet": "La lune brille sur la cible jusqu’à la fin du round. Tant que cette dernière est ainsi illuminée, les jets d’attaque contre elle s’effectuent avec 1 désavantage. Pendant toute la durée du sort, chaque fois que vous utilisez le talent Prière pour accorder 1 avantage sur un jet d’attaque utilisant un sort ou sur un test destiné à résister à un sort offensif, vous accordez 2 avantages supplémentaires à la cible de la Prière.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "SEC",
      "page": 43
    }
  },
  {
    "id": "sec-celeste-aureole",
    "nom": "Auréole",
    "tradition": "celeste",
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
    "effet": "Une auréole céleste brille autour de votre tête pendant la durée du sort et illumine une sphère de 1,5 m de rayon centrée sur vous. Jusqu’à la fin du sort, chaque fois que vous subissez des dégâts, toutes les créatures douées du sens de la vue situées à portée courte doivent réussir un test de Perception ou être aveuglées pendant 1 round.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "SEC",
      "page": 44
    }
  },
  {
    "id": "sec-combat-elan-heroique",
    "nom": "Élan héroïque",
    "tradition": "combat",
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
    "effet": "Si vous êtes charmé ou effrayé, vous vous débarrassez de cette affliction. Pendant toute la durée du sort, vous faites vos jets d’attaques armées avec 1 avantage.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "SEC",
      "page": 44
    }
  },
  {
    "id": "sec-combat-invoquer-les-ancetres",
    "nom": "Invoquer les ancêtres",
    "tradition": "combat",
    "voie": null,
    "type": "utilitaire",
    "rang": 1,
    "conditions": "Vous devez disposer du talent Prière et avoir choisi les Morts honorés comme divinités protectrices.",
    "cible": "Une créature à portée courte",
    "zone": null,
    "duree": "1 min",
    "dureeNorm": {
      "type": "minutes",
      "n": 1
    },
    "effet": "La cible porte une attaque avec une arme. Pendant toute la durée du sort, lorsque vous utilisez le talent Prière pour donner 1 avantage sur un jet d’attaque et que ce jet se solde par un succès, la prochaine attaque que vous faites avant la fin du round inflige 1d6 dégâts supplémentaires.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "SEC",
      "page": 44
    }
  },
  {
    "id": "sec-combat-invoquer-les-dieux-sombres",
    "nom": "Invoquer les Dieux Sombres",
    "tradition": "combat",
    "voie": null,
    "type": "utilitaire",
    "rang": 1,
    "conditions": "Vous devez disposer du talent Prière et avoir choisi les Dieux Sombres comme divinités protectrices.",
    "cible": "Une créature située à portée courte et dans votre champ de vision",
    "zone": null,
    "duree": "1 min",
    "dureeNorm": {
      "type": "minutes",
      "n": 1
    },
    "effet": "Jusqu’à la fin du round, la cible effectue ses jets d’attaque avec 3 avantages. Pendant toute la durée, lorsque vous utilisez le talent Prière, vous gagnez un bonus cumulable de +1d6 à la Santé qui perdure jusqu’à la fin du sort.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "SEC",
      "page": 44
    }
  },
  {
    "id": "sec-divination-priere-du-voyant",
    "nom": "Prière du Voyant",
    "tradition": "divination",
    "voie": null,
    "type": "utilitaire",
    "rang": 1,
    "conditions": "Vous devez disposer du talent Prière et avoir choisi le Voyant comme divinité protectrice.",
    "cible": "Une créature à portée courte",
    "zone": null,
    "duree": "1 min",
    "dureeNorm": {
      "type": "minutes",
      "n": 1
    },
    "effet": "Jusqu’à la fin du round, vous transformez en échec tout succès obtenu sur un jet d’attaque contre la cible. Pendant toute la durée, lorsque vous utilisez le talent Prière et que le jet déclencheur se solde par un succès, vous faites vos jets d’attaque et vos tests avec 1 avantage jusqu’à la fin du round.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "SEC",
      "page": 44
    }
  },
  {
    "id": "sec-divination-prediction",
    "nom": "Prédiction",
    "tradition": "divination",
    "voie": null,
    "type": "utilitaire",
    "rang": 3,
    "conditions": "Vous devez utiliser une focale de divination comme des cartes, un dé, des feuilles de thé ou des bâtonnets crantés.",
    "cible": null,
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Décrivez un plan d’action, un objectif ou un événement qui se déroulera dans la semaine à venir. Si vous vous concentrez dessus pendant 1 min, le MJ vous donne un conseil utile à ce propos. Il peut vous dire quelque chose ou présenter l’information sous la forme d’une courte phrase ou de vers cryptiques.",
    "declenche": null,
    "sacrifice": "Vous pouvez dépenser une utilisation de ce sort pour lancer un sort de la tradition de la Divination de rang 2 ou moins.",
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "SEC",
      "page": 44
    }
  },
  {
    "id": "sec-feu-flammes-de-la-passion",
    "nom": "Flammes de la passion",
    "tradition": "feu",
    "voie": null,
    "type": "utilitaire",
    "rang": 1,
    "conditions": null,
    "cible": "Jusqu’à trois créatures dans votre zone d’allonge",
    "zone": null,
    "duree": "1 min",
    "dureeNorm": {
      "type": "minutes",
      "n": 1
    },
    "effet": "Vous touchez chaque cible et les embrasez de la flamme de votre foi. Pendant toute la durée du sort, chacune éclaire une zone de 1,5 m de rayon et fait ses jets d’attaque et ses tests avec 1 avantage.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "SEC",
      "page": 44
    }
  },
  {
    "id": "sec-feerie-festivite-dementielle",
    "nom": "Festivité démentielle",
    "tradition": "feerie",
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
    "effet": "Une odeur de vin emplit une sphère de 1,5 m de rayon centrée sur vous et se déplace avec vous pendant toute la durée du sort. Lorsqu’une créature vivante présente dans la zone fait un jet d’attaque, elle peut choisir de recevoir 1 Folie pour faire son jet avec 1d3 avantages. Le sort accorde les avantages uniquement aux créatures qui reçoivent la Folie. Ce cumul de Folie ne rend pas la créature effrayée. De plus, une créature qui devient folle parce qu’elle a cumulé de la Folie à cause de ce sort lance 3d6 au lieu de 1d20 pour déterminer la forme que revêt sa démence.",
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
      "livre": "SEC",
      "page": 45
    }
  },
  {
    "id": "sec-nature-cataplasme-curatif",
    "nom": "Cataplasme curatif",
    "tradition": "nature",
    "voie": null,
    "type": "utilitaire",
    "rang": 0,
    "conditions": "Vous devez passer 1 h à chercher des herbes dans un environnement sauvage où elles sont susceptibles de pousser.",
    "cible": "Les herbes récoltées",
    "zone": null,
    "duree": "24 h",
    "dureeNorm": {
      "type": "heures",
      "n": 24
    },
    "effet": "Les herbes cibles deviennent un cataplasme curatif. Quand vous le souhaitez avant de terminer un repos, vous pouvez utiliser une action pour appliquer le cataplasme sur une créature à portée. Lorsqu’une créature termine un repos en bénéficiant de ce cataplasme, elle guérit d’un montant de dégâts supplémentaires égal à la moitié de sa vitesse de guérison. Une créature ne peut pas bénéficier de plusieurs cataplasmes à la fois.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "SEC",
      "page": 45
    }
  },
  {
    "id": "sec-nature-invoquer-la-vieille-foi",
    "nom": "Invoquer la Vieille Foi",
    "tradition": "nature",
    "voie": null,
    "type": "utilitaire",
    "rang": 0,
    "conditions": "Vous devez disposer du talent Prière et avoir choisi la Vieille Foi comme religion.",
    "cible": "Une créature à portée courte",
    "zone": null,
    "duree": "1 min",
    "dureeNorm": {
      "type": "minutes",
      "n": 1
    },
    "effet": "La cible soigne un montant de dégâts égal à la moitié de sa vitesse de guérison. Pendant toute la durée du sort, chaque fois que vous utilisez le talent Prière vous pouvez faire pousser des taillis dans un carré de 2 m de côté situé à portée courte. Il devient un terrain difficile.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "SEC",
      "page": 45
    }
  },
  {
    "id": "sec-nature-visage-dans-la-foret",
    "nom": "Visage dans la forêt",
    "tradition": "nature",
    "voie": null,
    "type": "utilitaire",
    "rang": 2,
    "conditions": null,
    "cible": "Un arbre de Gabarit 2 ou inférieur dans votre zone d’allonge.",
    "zone": null,
    "duree": "Concentration, jusqu’à 1 h",
    "dureeNorm": {
      "type": "concentration",
      "max": "jusqu’à 1 h"
    },
    "effet": "Vous touchez la cible et prenez conscience de l’emplacement exact de chaque arbre dans un rayon de 1,5 km autour de lui. Cette conscience persiste pendant toute la durée du sort, lors de laquelle vous devez rester en contact avec l’arbre. Chaque fois que vous utilisez une action pour vous concentrer sur le sort, vous pouvez percevoir le monde depuis l’emplacement qu’occupe un arbre de Gabarit 2 dont vous avez appris la position grâce au sort. Votre visage apparaît dans son écorce et vous permet de voir et entendre ce qui se passe autour de l’arbre à l’aide de vos propres sens. Si cet arbre est détruit, le sort prend fin et vous recevez 1 Folie.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "SEC",
      "page": 45
    }
  },
  {
    "id": "sec-nature-appel-de-spriggans",
    "nom": "Appel de spriggans",
    "tradition": "nature",
    "voie": null,
    "type": "utilitaire",
    "rang": 4,
    "conditions": null,
    "cible": null,
    "zone": "Un cube de 3 m d’arête partant d’un point situé au maximum à portée moyenne et reposant sur une surface solide faite de terre ou de roche.",
    "duree": "1 min",
    "dureeNorm": {
      "type": "minutes",
      "n": 1
    },
    "effet": "Le sol se met à trembler dans la zone tandis que 1d3 spriggans en émergent, secouant la terre et les cailloux qui les recouvrent encore. Chacun doit faire un test de Volonté. Vous imposez 2 désavantages au test si un seul spriggan apparaît, 1 désavantage s’ils sont deux. En cas d’échec, un spriggan est contraint pendant la durée du sort. Les spriggans restent pendant toute la durée du sort, après quoi ils s’enfouissent de nouveau sous terre.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "SEC",
      "page": 45
    }
  },
  {
    "id": "sec-nature-eveiller-un-arbre",
    "nom": "Éveiller un arbre",
    "tradition": "nature",
    "voie": null,
    "type": "utilitaire",
    "rang": 5,
    "conditions": null,
    "cible": "Un arbre dans votre zone d’allonge",
    "zone": null,
    "duree": "1 min",
    "dureeNorm": {
      "type": "minutes",
      "n": 1
    },
    "effet": "Vous touchez l’arbre pour l’imprégner d’une puissance magique. Il se déracine alors et devient un monstre de son Gabarit avec les traits supplémentaires suivants : Défense +3 Immunités endormi, aveuglé, étourdi, fatigué, effrayé, stupé- fait ; il est impossible de le déplacer contre sa volonté ou de le renverser et le mettre à terre tant qu’il est en contact avec le sol. Vulnérabilité au feu. Le feu inflige double dégâts au monstre.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "SEC",
      "page": 45
    }
  },
  {
    "id": "sec-terre-ouvrir-le-passage",
    "nom": "Ouvrir le passage",
    "tradition": "terre",
    "voie": null,
    "type": "utilitaire",
    "rang": 5,
    "conditions": null,
    "cible": "Un point situé à votre portée et sur un objet d’au moins 2 m de large sur 2 m de haut.",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Vous touchez ce point et faites apparaître un cube d’espace dégagé centré sur lui. Cet espace mesure au maximum 2 m de haut sur 2 de large. Il s’étend à l’intérieur de l’objet sur une distance égale à 5 + votre valeur de Puissance ou jusqu’à ce qu’il rejoigne un autre espace dégagé.",
    "declenche": null,
    "sacrifice": "Vous pouvez dépenser une utilisation de ce sort pour lancer tremblement de terre, de la tradition de la Terre.",
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "SEC",
      "page": 45
    }
  },
  {
    "id": "sec-vie-invoquer-la-mere-de-tout",
    "nom": "Invoquer la Mère de Tout",
    "tradition": "vie",
    "voie": null,
    "type": "utilitaire",
    "rang": 1,
    "conditions": "Vous devez disposer du talent Prière et avoir choisi la Mère de Tout comme divinité protectrice.",
    "cible": "Une créature à portée courte",
    "zone": null,
    "duree": "1 min",
    "dureeNorm": {
      "type": "minutes",
      "n": 1
    },
    "effet": "La cible soigne un montant de dégâts égal à la moitié de sa vitesse de guérison. Pendant toute la durée du sort, lorsque vous utilisez le talent Prière, vous ou une créature de votre choix située à courte portée guérit d’un montant de dégâts égal à votre valeur de Puissance.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "SEC",
      "page": 45
    }
  },
  {
    "id": "sec-vie-ranimer",
    "nom": "Ranimer",
    "tradition": "vie",
    "voie": null,
    "type": "utilitaire",
    "rang": 4,
    "conditions": null,
    "cible": "Une créature dans votre zone d’allonge, morte depuis moins de 1 min",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Vous touchez une cible qui revient à la vie. Elle doit effectuer un test de Force. Sur un succès, elle guérit de 1 dégât et reçoit 1d6 Folie. Si elle échoue, elle reste morte.",
    "declenche": null,
    "sacrifice": "Vous pouvez dépenser une utilisation de ce sort pour lancer soins modérés, de la tradition de la Vie.",
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "SEC",
      "page": 45
    }
  },
  {
    "id": "sec-eau-armure-de-glace",
    "nom": "Armure de glace",
    "tradition": "eau",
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
    "effet": "Vous êtes recouvert de glace pour la durée du sort. Tant que le sort perdure, vous bénéficiez d’un bonus de +2 en Défense et êtes immunisé contre les dégâts dus au froid ou à la glace. Les prochains dégâts de feu que vous recevez sont réduits de moitié et mettent fin à cet effet.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "SEC",
      "page": 46
    }
  },
  {
    "id": "sec-eau-invoquer-le-vieil-homme-de-l-hiver",
    "nom": "Invoquer le Vieil Homme de l’Hiver",
    "tradition": "eau",
    "voie": null,
    "type": "attaque",
    "rang": 1,
    "conditions": "Vous devez disposer du talent Prière et avoir choisi le Vieil Homme de l’Hiver comme divinité protectrice.",
    "cible": "Une créature à portée courte",
    "zone": null,
    "duree": "1 min",
    "dureeNorm": {
      "type": "minutes",
      "n": 1
    },
    "effet": "Vous projetez une eau glaciale sur la cible. Faites un jet d’attaque de Volonté contre l’Agilité de la cible. En cas de succès, elle subit 1d3 dégâts et elle est immobilisée pendant 1 round. Pendant toute la durée du sort, lorsque vous utilisez le talent Prière pour donner 1 avantage sur un jet d’attaque et que ce jet se solde par un succès, une bouffée de froid mordant souffle dans un rayon de 1 m autour de la cible de l’attaque. Chaque créature présente dans cette zone subit 1d3 dégâts.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "SEC",
      "page": 46
    }
  },
  {
    "id": "sec-eau-blizzard",
    "nom": "Blizzard",
    "tradition": "eau",
    "voie": null,
    "type": "attaque",
    "rang": 5,
    "conditions": null,
    "cible": "Un cube de 10 m d’arête, ayant pour origine un point situé au maximum à portée longue.",
    "zone": null,
    "duree": "1 min",
    "dureeNorm": {
      "type": "minutes",
      "n": 1
    },
    "effet": "La neige se met à tomber et obscurcit fortement la visibilité dans la zone pendant toute la durée du sort. La zone devient un terrain difficile. Quand vous lancez le sort et à la fin de chaque round pendant toute sa durée, chaque créature dans la zone d’effet doit effectuer un test de Force. Une créature subit 5d6 dégâts et est affaiblie pendant 1 round en cas d’échec. Elle subit la moitié de ces dégâts seulement en cas de succès. Tant qu’elle est ainsi affaiblie, elle est aussi ralentie. Une créature volante qui rate ce jet tombe à terre.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "SEC",
      "page": 46
    }
  },
  {
    "id": "sec-ombre-visage-sepulcral",
    "nom": "Visage sépulcral",
    "tradition": "ombre",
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
    "effet": "Vous dissimulez votre véritable apparence derrière des ombres, de manière à passer pour un cadavre pendant toute la durée du sort. Chaque créature vivante à portée courte qui vous voit et n’est pas membre de votre groupe doit obtenir un succès à un test de Volonté ou être effrayée pendant 1 round. Jusqu’à la fin du sort, les morts-vivants ne vous attaquent pas à moins que vous ne les attaquiez en premier.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "SEC",
      "page": 46
    }
  },
  {
    "id": "sec-ombre-portail-vers-le-royaume-des-morts",
    "nom": "Portail vers le Royaume des morts",
    "tradition": "ombre",
    "voie": null,
    "type": "utilitaire",
    "rang": 4,
    "conditions": "Vous devez avoir à portée un crâne spécialement préparé d’une valeur de 1 ca.",
    "cible": "Un point situé dans votre champ de vision et au maximum à portée moyenne.",
    "zone": null,
    "duree": "1 h",
    "dureeNorm": {
      "type": "heures",
      "n": 1
    },
    "effet": "Vous devez vous concentrer pendant 1 min tandis que vous lancez ce sort. Pendant ce temps, vous devez également rester en contact avec le crâne sur lequel des runes gravées se mettent à flamboyer d’une lumière verte. À la fin de cette minute, le crâne se déplace jusqu’au point que vous avez choisi et y disparaît, laissant derrière lui une ouverture ovale menant au Royaume des morts. Elle reste ouverte pendant 1 h. Elle mesure 1 m de haut sur 1 m de large. Vous pouvez l’orienter comme vous le désirez. Elle a un devant, mais pas d’arrière. Toute lumière naturelle, y compris celle générée par un sort de rang 4 ou moins, située à portée moyenne ou moins, devient une zone d’ombre pendant la durée du sort. Une créature qui franchit l’ouverture pénètre dans le Royaume des morts. De même, une créature présente dans le Royaume des morts peut franchir l’ouverture là où elle apparaît. Tant que l’ouverture est présente, l’âme de toute créature décédée qui réside dans le Royaume des morts se présentera de son côté de cette ouverture si vous prononcez son nom. Elle arrive un round après avoir été appelée et reste jusqu’à la fin du sort. Si vous lui offrez 30 ml de sang frais, elle répondra à trois questions, mais ses connaissances se limitent à ce qu’elle se souvient de sa vie.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "SEC",
      "page": 46
    }
  },
  {
    "id": "sec-malediction-poisse",
    "nom": "Poisse",
    "tradition": "malediction",
    "voie": null,
    "type": "attaque",
    "rang": 1,
    "conditions": null,
    "cible": "Une créature à portée courte",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Effectuez un jet d’attaque d’Intellect contre la Volonté de la cible. En cas de succès, elle est maudite pendant 1 min. Tant qu’elle est maudite de la sorte, elle effectue ses tests et ses jets d’attaque avec 1 désavantage. De plus, si le jet de la cible donne un total de 0 ou moins, l’un des objets qu’elle transporte tombe au sol et glisse sur une distance de 1d6 m. Déclenchée. Quand une créature située à portée courte et dans votre champ de vision effectue un jet d’attaque ou un test, vous pouvez utiliser une action déclenchée pour lancer ce sort contre elle. Sur un succès, l’effet dure un round au lieu de 1 min.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "SEC",
      "page": 46
    }
  },
  {
    "id": "sec-mort-invoquer-pere-trepas",
    "nom": "Invoquer Père Trépas",
    "tradition": "mort",
    "voie": null,
    "type": "utilitaire",
    "rang": 1,
    "conditions": "Vous devez disposer du talent Prière et avoir choisi Père Trépas comme divinité protectrice.",
    "cible": "Une créature située au maximum à portée moyenne dans votre champ de vision",
    "zone": null,
    "duree": "1 min",
    "dureeNorm": {
      "type": "minutes",
      "n": 1
    },
    "effet": "La cible soigne un montant de dégâts égal à la moitié de sa vitesse de guérison. Pendant toute la durée du sort, chaque fois que vous utilisez Prière pour accorder à une créature 1 avantage à un jet d’attaque, cette attaque inflige 1d6 dégâts supplémentaires.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "SEC",
      "page": 46
    }
  },
  {
    "id": "sec-mort-courroux-de-thanatos",
    "nom": "Courroux de Thanatos",
    "tradition": "mort",
    "voie": null,
    "type": "attaque",
    "rang": 5,
    "conditions": null,
    "cible": "N’importe quel nombre de morts-vivants situés au maximum à portée longue",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Des volutes d’ombres jaillissent de votre poitrine et frappent vos cibles, contournant ou traversant les obstacles présents sur leur chemin. Chaque cible subit 20 dégâts. Une créature neutralisée par ces dégâts meurt immédiatement, annihilée.",
    "declenche": null,
    "sacrifice": "Vous pouvez dépenser une utilisation de ce sort pour lancer brume mortelle†, de la tradition de la Mort.",
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "SEC",
      "page": 46
    }
  },
  {
    "id": "sec-enchantement-invoquer-festivite",
    "nom": "Invoquer Festivité",
    "tradition": "enchantement",
    "voie": null,
    "type": "utilitaire",
    "rang": 1,
    "conditions": "Vous devez disposer du talent Prière et avoir choisi Festivité comme divinité protectrice.",
    "cible": "Une créature à portée courte",
    "zone": null,
    "duree": "1 min",
    "dureeNorm": {
      "type": "minutes",
      "n": 1
    },
    "effet": "Retirez une des afflictions suivantes affectant la cible : charmé, contraint ou effrayé. Pendant toute la durée du sort, lorsque vous utilisez le talent Prière pour donner 1 avantage sur un jet d’attaque et que ce jet se solde par un succès, la cible de cette attaque est charmée pendant 1 round.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "SEC",
      "page": 46
    }
  },
  {
    "id": "sec-enchantement-invoquer-la-reine-de-l-ete",
    "nom": "Invoquer la Reine de l’Été",
    "tradition": "enchantement",
    "voie": null,
    "type": "utilitaire",
    "rang": 1,
    "conditions": "Vous devez disposer du talent Prière et avoir choisi la Reine de l’Été comme divinité protectrice.",
    "cible": "Une créature à portée courte",
    "zone": null,
    "duree": "1 min",
    "dureeNorm": {
      "type": "minutes",
      "n": 1
    },
    "effet": "Pendant 1 round, tant que la cible se trouve à courte portée, les jets d’attaque à votre encontre se font avec 1 désavantage. Pendant toute la durée du sort, lorsque vous utilisez le talent Prière et que le jet déclencheur est un succès, la cible guérit de 1 dégât.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "SEC",
      "page": 47
    }
  },
  {
    "id": "sec-enchantement-seducteur",
    "nom": "Séducteur",
    "tradition": "enchantement",
    "voie": null,
    "type": "attaque",
    "rang": 4,
    "conditions": null,
    "cible": "Une créature vivante à portée courte",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Effectuez un jet d’attaque d’Intellect contre la Volonté de la cible. Si vous, ou un membre de votre groupe avez attaqué la cible depuis la dernière fois que vous vous êtes reposé, vous effectuez le jet d’attaque avec 1 désavantage. En cas de succès, elle est charmée jusqu’à ce que vous vous reposiez. Tant qu’elle est charmée de la sorte, vous pouvez utiliser une action déclenchée lorsque c’est à elle de jouer son tour à condition qu’elle se trouve à portée courte. Cela vous permet de décider de ce qu’elle fait pour ce tour.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "SEC",
      "page": 47
    }
  },
  {
    "id": "sec-enchantement-provoquer-la-demence",
    "nom": "Provoquer la démence",
    "tradition": "enchantement",
    "voie": null,
    "type": "attaque",
    "rang": 5,
    "conditions": null,
    "cible": "Une créature à portée moyenne au maximum.",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Vous brisez la réalité de la cible. Effectuez un jet d’attaque d’Intellect contre celui de la cible. Si cette cible a une Santé de 20 ou moins, votre jet d’attaque est automatiquement un succès. Si elle a une Santé de 50 ou plus, faites le jet avec 1d3 désavantages. Sur un succès, la créature cumule un montant de Folie égal à sa valeur de Volonté.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "SEC",
      "page": 47
    }
  },
  {
    "id": "sec-telepathie-marche-onirique",
    "nom": "Marche onirique",
    "tradition": "telepathie",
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
    "effet": "Le lancement de ce sort prend 1 min, pendant laquelle vous devez vous concentrer. À l’issue, vous vous endormez pour la durée du sort. Si vous teniez un bout d’ongle, de chair ou un cheveu d’une créature au moment de lancer le sort, vous entrez dans un rêve lui appartenant, quelle que soit la distance qui vous sépare. Vous entrez dans le rêve et observez ce qui s’y passe. Pendant la durée du sort, il est impossible de détecter votre présence. Vous pouvez vous rendre dans le rêve d’autant de créatures que vous le souhaitez pendant la durée du sort, mais il vous faut 10 min pour passer d’un rêve à un autre et vous devez disposer d’un échantillon d’ongle, de chair ou de cheveux de la créature à visiter en rêve. Tant que vous vous trouvez dans un rêve, vous pouvez y participer et communiquer avec le rêveur, tant qu’il connaît au moins une langue. Vous pouvez prendre le contrôle d’un rêve dans lequel vous vous trouvez si vous réussissez un jet d’attaque d’Intellect contre la Volonté du rêveur. Sur un succès, la créature rêve à ce que vous voulez. Si vous l’obligez à faire un rêve qui la perturbe beaucoup, elle a droit à un test de Volonté. Sur un succès, elle vous chasse de ses songes et peut s’éveiller si elle le désire. Sur un échec, elle reçoit 1 Folie et ne tire aucun avantage de sa période de repos lorsqu’elle finit par s’éveiller.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "SEC",
      "page": 47
    }
  },
  {
    "id": "sec-spiritualisme-esprit-du-roi-cornu",
    "nom": "Esprit du Roi Cornu",
    "tradition": "spiritualisme",
    "voie": null,
    "type": "utilitaire",
    "rang": 5,
    "conditions": null,
    "cible": "Une créature située dans votre champ de vision et au maximum à portée moyenne.",
    "zone": null,
    "duree": "1 min",
    "dureeNorm": {
      "type": "minutes",
      "n": 1
    },
    "effet": "Une ombre du Roi Cornu apparaît derrière la cible et entre dans son espace où elle disparaît. Jusqu’à la fin du sort, la cible bénéficie des avantages suivants : • Elle a vision des ténèbres. • Elle gagne un bonus de +10 en Santé. • Elle gagne un bonus de +4 en Vitesse. • Elle fait ses jets d’attaque et ses tests d’Agilité et de supplémentaires. De plus, lorsqu’une créature obtient un échec sur un jet d’attaque contre la cible, vous pouvez utiliser une action déclenchée pour déplacer la cible d’un nombre de mètres égal à deux fois votre valeur de Puissance.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "SEC",
      "page": 47
    }
  },
  {
    "id": "sec-primordiale-oeil-du-chasseur",
    "nom": "Œil du chasseur",
    "tradition": "primordiale",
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
    "effet": "Vos yeux émettent une lueur émeraude pendant toute la durée du sort. Lorsque vous lancez le sort, choisissez une créature située dans votre champ de vision et au maximum à portée moyenne. Vous effectuez vos jets d’attaque contre elle avec 1 avantage. Si elle se trouve dans une zone obscurcie, vos jets d’attaque à son encontre ignorent les désavantages imposés par l’obscurité.",
    "declenche": "Vous pouvez utiliser une action déclenchée pour lancer ce sort à votre tour. Dans ce cas, sa durée est de 1 min.",
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "SEC",
      "page": 47
    }
  },
  {
    "id": "sec-primordiale-invoquer-le-roi-cornu",
    "nom": "Invoquer le Roi Cornu",
    "tradition": "primordiale",
    "voie": null,
    "type": "utilitaire",
    "rang": 1,
    "conditions": "Vous devez disposer du talent Prière et avoir choisi le Roi Cornu comme divinité protectrice.",
    "cible": "Une créature à portée courte",
    "zone": null,
    "duree": "1 min",
    "dureeNorm": {
      "type": "minutes",
      "n": 1
    },
    "effet": "La cible effectue ses jets d’attaque avec 2 avantages jusqu’à la fin du round. Pendant toute la durée du sort, lorsque vous utilisez le talent Prière pour accorder à une créature un avantage sur un jet d’attaque, elle peut se déplacer de la moitié de Vitesse après l’attaque, sans déclencher d’attaques gratuites.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "SEC",
      "page": 47
    }
  },
  {
    "id": "sec-runique-armure-runique",
    "nom": "Armure runique",
    "tradition": "runique",
    "voie": null,
    "type": "utilitaire",
    "rang": 5,
    "conditions": null,
    "cible": "Une armure portée par une créature située dans votre zone d’allonge",
    "zone": null,
    "duree": "1 min",
    "dureeNorm": {
      "type": "minutes",
      "n": 1
    },
    "effet": "Vous inscrivez une rune scintillante sur l’armure. Elle y demeure pendant la durée du sort. Pendant ce temps, les jets d’attaque contre la créature revêtue de l’armure se font avec 2 désavantages.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "SEC",
      "page": 47
    }
  },
  {
    "id": "sec-theurgie-invoquer-le-nouveau-dieu",
    "nom": "Invoquer le Nouveau Dieu",
    "tradition": "theurgie",
    "voie": null,
    "type": "utilitaire",
    "rang": 1,
    "conditions": "Vous devez disposer du talent Prière et avoir choisi le Nouveau Dieu comme divinité protectrice.",
    "cible": "Une créature située à portée courte et dans votre champ de vision",
    "zone": null,
    "duree": "1 min",
    "dureeNorm": {
      "type": "minutes",
      "n": 1
    },
    "effet": "La cible bénéficie d’un bonus de +1d6 en Santé pendant la durée du sort. Tant qu’elle bénéficie de ce bonus, lorsque vous utilisez le talent Prière, vous pouvez, une fois par round, récupérer la possibilité d’utiliser une action déclenchée.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "SEC",
      "page": 47
    }
  },
  {
    "id": "sec-feu-creation-de-flamme",
    "nom": "Création de flamme",
    "tradition": "feu",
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
    "effet": "Vous faites apparaître une boule de feu à l’extrémité d’un objet ou dans la paume de votre main. La flamme est chaude, mais elle n’affecte ni vous ni ce que vous portez. Elle émet de la lumière dans un rayon de 3 m autour d’elle. Vous pouvez utiliser une action pour attaquer avec la flamme, ce qui met un terme au sort. Effectuez un jet d’attaque d’Agilité avec 1 avantage contre l’Agilité d’une créature à portée courte. En cas de succès, la flamme touche la cible qui subit 1d6+1 dégâts.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "SEC",
      "page": 67
    }
  },
  {
    "id": "sec-feerie-fourvoyer",
    "nom": "Fourvoyer",
    "tradition": "feerie",
    "voie": null,
    "type": "attaque",
    "rang": 0,
    "conditions": null,
    "cible": "Une créature à portée courte",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Effectuez un jet d’attaque d’Intellect contre la Perception de la cible. En cas de succès, pendant 1 min la cible effectue ses jets d’attaque avec 1 désavantage tant qu’elle est à portée courte de vous.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": "La cible est également affaiblie pendant 1 min.",
    "aura": null,
    "source": {
      "livre": "SEC",
      "page": 70
    }
  },
  {
    "id": "sec-feerie-retrecissement-d-objet",
    "nom": "Rétrécissement d’objet",
    "tradition": "feerie",
    "voie": null,
    "type": "utilitaire",
    "rang": 0,
    "conditions": null,
    "cible": "Un objet de Gabarit 1 ou inférieur à portée de votre allonge.",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Vous touchez la cible dont le Gabarit est désormais de 1/8 ou est réduit de moitié ; choisir le plus petit. L’objet conserve ce Gabarit jusqu’à ce que vous utilisiez une action pour lui rendre son Gabarit normal.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "SEC",
      "page": 70
    }
  },
  {
    "id": "sec-feerie-disparition",
    "nom": "Disparition",
    "tradition": "feerie",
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
    "effet": "Vous êtes caché pendant la durée de l’effet. L’effet se termine si vous utilisez une action ou une action déclenchée.",
    "declenche": "Quand vous subissez des dégâts, vous pouvez utiliser une action déclenchée pour lancer ce sort. La durée est de 1 round si vous lancez ce sort de cette manière.",
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "SEC",
      "page": 70
    }
  },
  {
    "id": "sec-feerie-feu-follet",
    "nom": "Feu follet",
    "tradition": "feerie",
    "voie": null,
    "type": "attaque",
    "rang": 1,
    "conditions": null,
    "cible": "Un point dans un espace situé à portée moyenne",
    "zone": null,
    "duree": "Concentration, jusqu’à 1 min",
    "dureeNorm": {
      "type": "concentration",
      "max": "jusqu’à 1 min"
    },
    "effet": "Une sphère de flammes scintillantes de 30 cm de diamètre apparaît à l’endroit visé et y reste pendant la durée du sort. Les flammes éclairent une zone de 2 m de rayon. Quand elles apparaissent, chaque créature à portée moyenne d’elles et qui peut les voir doit obtenir un succès à un test de Volonté avec 1 avantage ou être envoûtée jusqu’à la fin du sort ou jusqu’à ce qu’elle subisse des dégâts. Chaque fois que vous utilisez une action pour vous concentrer sur ce sort, vous pouvez déplacer la sphère de flammes de 5 m dans n’importe quelle direction. Tant qu’une créature est envoûtée par les flammes, chaque fois que vous déplacez la sphère, la créature doit se déplacer de la moitié de sa Vitesse vers elle.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "SEC",
      "page": 70
    }
  },
  {
    "id": "sec-feerie-ivresse",
    "nom": "Ivresse",
    "tradition": "feerie",
    "voie": null,
    "type": "attaque",
    "rang": 1,
    "conditions": null,
    "cible": null,
    "zone": "Une sphère de 2 m de rayon centrée sur un point situé jusqu’à portée moyenne.",
    "duree": null,
    "dureeNorm": null,
    "effet": "Des vapeurs magiques se répandent dans la zone d’effet avant de se dissiper. Chaque créature vivante dans la zone d’effet doit réussir un test de Force ou être enivrée pendant 1 round. Tant qu’elle est enivrée, une créature est affaiblie, réduit de moitié les dégâts qui lui sont infligés et ne peut pas gagner de points de Folie.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "SEC",
      "page": 70
    }
  },
  {
    "id": "sec-feerie-torpeur",
    "nom": "Torpeur",
    "tradition": "feerie",
    "voie": null,
    "type": "attaque",
    "rang": 2,
    "conditions": null,
    "cible": null,
    "zone": "Une sphère de 3 m de rayon centrée sur un point situé jusqu’à portée moyenne.",
    "duree": null,
    "dureeNorm": null,
    "effet": "Des petits éclats dorés et étincelants tourbillonnent dans la zone et disparaissent. Chaque créature vivante avec une Santé de 10 ou moins tombe à terre et s’endort pendant 8 heures. Chaque créature vivante avec une Santé de 11 ou plus doit effectuer un test de Volonté. Une créature effectue son test avec 1 désavantage si elle est blessée et 2 désavantages si elle est fatiguée. Une créature avec une Santé de 30 ou plus effectue le test avec 1 avantage. En cas d’échec au test, la créature tombe à terre et s’endort pendant 8 heures. Une créature endormie se réveille automatiquement si elle subit des dégâts ou si une autre créature utilise une action pour la secouer.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "SEC",
      "page": 70
    }
  },
  {
    "id": "sec-feerie-or-des-fees",
    "nom": "Or des fées",
    "tradition": "feerie",
    "voie": null,
    "type": "utilitaire",
    "rang": 2,
    "conditions": null,
    "cible": "Une feuille que vous tenez.",
    "zone": null,
    "duree": "Voir l’effet.",
    "dureeNorm": {
      "type": "autre",
      "texte": "Voir l’effet."
    },
    "effet": "La cible se transforme en pièce d’or et reste sous cette forme jusqu’à la prochaine aube, moment au cours duquel elle redevient une feuille. Quand une autre créature que vous touche la pièce, elle doit effectuer un test d’Intellect. Elle effectue ce test avec 1 désavantage si vous l’avez charmée. En cas de succès, l’effet cesse immédiatement.",
    "declenche": null,
    "sacrifice": "Vous pouvez dépenser une utilisation de ce sort pour soigner autant de dégâts que votre vitesse de guérison.",
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "SEC",
      "page": 71
    }
  },
  {
    "id": "sec-feerie-egarement",
    "nom": "Égarement",
    "tradition": "feerie",
    "voie": null,
    "type": "attaque",
    "rang": 3,
    "conditions": null,
    "cible": null,
    "zone": "Une sphère de 2 m de rayon centrée sur un point situé jusqu’à portée moyenne.",
    "duree": null,
    "dureeNorm": null,
    "effet": "Des lumières multicolores se répandent dans la zone. Toute créature vivante présente qui s’y trouve doit faire un test de Volonté. Une créature avec au moins 1 point de Folie effectue son test avec 2 désavantages. En cas d’échec, la créature est confuse pendant 1 min. En cas de succès, la créature est affaiblie pendant 1 round. Une créature confuse doit effectuer un tour rapide à chaque round et au cours de son tour doit lancer 1d6 et consulter la table suivante. 1d6 Attitude 1 La créature passe son tour à rire ou à pleurer. 2 La créature se déplace à sa Vitesse en ligne droite dans une direction déterminée aléatoirement. 3 La créature utilise une action pour charger contre la créature la plus proche d’elle. 4 La créature utilise une action pour se griffer et s’inflige 1d6 dégâts. La créature est effrayée pendant 1 round, mais, pour 5 le reste, elle décide de ce qu’elle fait au cours de son tour. 6 La créature décide de ce qu’elle fait au cours de son tour.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "SEC",
      "page": 71
    }
  },
  {
    "id": "sec-feerie-effacer-la-memoire",
    "nom": "Effacer la mémoire",
    "tradition": "feerie",
    "voie": null,
    "type": "attaque",
    "rang": 3,
    "conditions": null,
    "cible": "Une créature à portée courte qui peut vous entendre",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Vos paroles font disparaître les souvenirs récents de la cible. Effectuez un jet d’attaque d’Intellect contre celui de la cible. Vous effectuez le jet d’attaque avec 1 avantage si la cible est charmée. En cas de succès, la cible ne se souvient plus de ce qui s’est passé au cours de la minute précédant le lancer du sort. Utiliser ce sort permet aussi de purger la cible des points de Folie qu’elle a accumulés au cours de cette minute.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": "La cible est également affaiblie pendant 1 min.",
    "aura": null,
    "source": {
      "livre": "SEC",
      "page": 71
    }
  },
  {
    "id": "sec-feerie-hallucinations",
    "nom": "Hallucinations",
    "tradition": "feerie",
    "voie": null,
    "type": "attaque",
    "rang": 4,
    "conditions": null,
    "cible": "Une créature que vous pouvez voir jusqu’à portée moyenne.",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "La cible voit et entend des choses qui ne sont pas réelles. Effectuez un jet d’attaque d’Intellect contre la Perception de la cible. En cas de succès, la victime hallucine pendant 1 min. Jusqu’à la fin de l’effet, chaque fois que la cible utilise une action, elle doit d’abord effectuer un test de Perception avec 1 désavantage. En cas de succès, la cible est étourdie pendant 1 min.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "SEC",
      "page": 71
    }
  },
  {
    "id": "sec-feerie-couronne-torsadee",
    "nom": "Couronne torsadée",
    "tradition": "feerie",
    "voie": null,
    "type": "utilitaire",
    "rang": 5,
    "conditions": null,
    "cible": null,
    "zone": null,
    "duree": "Concentration, jusqu’à 1 min",
    "dureeNorm": {
      "type": "concentration",
      "max": "jusqu’à 1 min"
    },
    "effet": "Une couronne en bois torsadé apparaît sur votre tête et y reste pendant la durée du sort. Quand vous lancez ce sort, et une nouvelle fois quand vous utilisez une action pour vous concentrer dessus, chaque créature à portée courte de vous doit effectuer un test de Volonté. En cas d’échec, une créature est stupéfaite pendant 1 round ; en cas de succès, elle est immunisée contre cette utilisation de ce sort.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "SEC",
      "page": 71
    }
  },
  {
    "id": "sec-feerie-creation-de-changelin",
    "nom": "Création de changelin",
    "tradition": "feerie",
    "voie": null,
    "type": "utilitaire",
    "rang": 6,
    "conditions": "Avant de lancer ce sort, vous devez passer une heure à fabriquer un simulacre humanoïde de boue, de feuilles, de cailloux et de brindilles. Le simulacre ne peut avoir un Gabarit supérieur à 1. Une fois créé, il conserve sa puissance jusqu’à ce que vous ayez terminé une période de repos ou qu’il subisse au moins 10 dégâts.",
    "cible": "Le simulacre que vous avez créé qui est à portée de votre allonge.",
    "zone": null,
    "duree": "1d6 + 1 jours ; voir texte",
    "dureeNorm": {
      "type": "autre",
      "texte": "1d6 + 1 jours ; voir texte"
    },
    "effet": "Vous transformez la cible en changelin qui a l’apparence d’une créature vivante que vous pouvez voir à portée moyenne. Tous les attributs du changelin sont à 1. Toutes les heures, la valeur de chacun de ses attributs augmente de 1 jusqu’à ce qu’il ait les attributs suivants : Force 9, Agilité 10, Intellect 10 et Volonté 10. Quand le sort doit se terminer, lancez 1d20. Si vous obtenez un 1, l’effet est permanent. Tout autre résultat indique que le sort se termine et que le changelin se désagrège en une pile de terre, de brindilles, de feuilles et de cailloux.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "SEC",
      "page": 71
    }
  },
  {
    "id": "sec-celeste-pont-de-lune",
    "nom": "Pont de lune",
    "tradition": "celeste",
    "voie": null,
    "type": "utilitaire",
    "rang": 2,
    "conditions": "Vous ne pouvez lancer ce sort que la nuit ou sous terre.",
    "cible": null,
    "zone": "Une ligne de 10 m de long, 2 m de large et 2,5 cm d’épaisseur provenant d’un point à portée moyenne et dont chaque extrémité doit être en contact avec une surface solide.",
    "duree": "Concentration, jusqu’à 1 min",
    "dureeNorm": {
      "type": "concentration",
      "max": "jusqu’à 1 min"
    },
    "effet": "Une douce lumière se répand dans la zone d’effet pendant toute la durée du sort. La zone devient solide et peut supporter n’importe quel poids.",
    "declenche": null,
    "sacrifice": "Vous pouvez dépenser une utilisation de ce sort pour lancer le sort rayon incandescent.",
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "SEC",
      "page": 71
    }
  },
  {
    "id": "sec-chant-chant-d-ivresse",
    "nom": "Chant d’ivresse",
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
    "effet": "Quand vous lancez ce sort et quand vous utilisez une action pour vous concentrer dessus, choisissez une créature à portée courte de vous qui peut vous entendre. La cible doit réussir un test de Volonté ou être affaiblie pendant 1 min. Tant qu’elle est affaiblie, la cible doit effectuer un tour lent à chaque round et, si vous pouvez la voir, vous décidez de la manière dont elle se déplace au cours de ce tour. Une créature affectée peut utiliser une action pour effectuer un test de Volonté. Si elle réussit, elle se débarrasse de cette affliction ; si elle échoue, elle gagne 1 point de Folie.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "SEC",
      "page": 71
    }
  },
  {
    "id": "sec-chant-chant-envoutant",
    "nom": "Chant envoûtant",
    "tradition": "chant",
    "voie": null,
    "type": "attaque",
    "rang": 5,
    "conditions": null,
    "cible": "N’importe quel nombre de créatures vivantes à portée courte qui peuvent vous entendre",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Vous jouez ou chantez un air entraînant. Chaque cible doit obtenir un succès à un test de Volonté ou être envoûtée aussi longtemps que vous vous concentrez et que vous continuez à jouer, jusqu’à une durée maximale de 1 h. Une créature envoûtée est étourdie et, à chacun de ses tours, elle doit se déplacer pour rester à portée moyenne de vous. Si une créature ne peut pas vous voir ou vous entendre au cours d’un de ses tours, l’effet cesse immédiatement pour elle.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "SEC",
      "page": 72
    }
  },
  {
    "id": "sec-combat-missile-chercheur",
    "nom": "Missile chercheur",
    "tradition": "combat",
    "voie": null,
    "type": "attaque",
    "rang": 0,
    "conditions": null,
    "cible": null,
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "En lançant ce sort, effectuez une attaque avec une arme à distance ou une arme de jet. Votre attaque ignore tous les désavantages liés à toutes formes d’abris, à l’exception d’un abri total, les désavantages dus à l’invisibilité et ceux liés au fait d’attaquer des cibles dans des zones obscurcies.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "SEC",
      "page": 72
    }
  },
  {
    "id": "sec-combat-missile-desincarne",
    "nom": "Missile désincarné",
    "tradition": "combat",
    "voie": null,
    "type": "attaque",
    "rang": 1,
    "conditions": null,
    "cible": null,
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "En lançant ce sort, effectuez une attaque avec une arme à distance ou une arme de jet. Vous effectuez le jet d’attaque avec 1 avantage. Votre attaque ignore les désavantages dus aux abris et vous pouvez attaquer des cibles bénéficiant d’un abri total, mais si vous ne pouvez pas voir une cible qui en bénéficie, vous tirez comme si vous étiez aveuglé. Si vous pouvez voir une cible bénéficiant d’un abri total, vous pouvez l’attaquer comme si elle n’avait aucun abri.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "SEC",
      "page": 72
    }
  },
  {
    "id": "sec-malediction-pomme-maudite",
    "nom": "Pomme maudite",
    "tradition": "malediction",
    "voie": null,
    "type": "utilitaire",
    "rang": 3,
    "conditions": null,
    "cible": "Une pomme que vous tenez.",
    "zone": null,
    "duree": "24 heures ou jusqu’à consommation.",
    "dureeNorm": {
      "type": "autre",
      "texte": "24 heures ou jusqu’à consommation."
    },
    "effet": "Vous vous concentrez pendant 1 min, durée pendant laquelle vous devez vous piquer la main et verser un peu de votre sang sur la cible. À la fin de cette minute, vous insufflez à la cible une magie qui inflige une malédiction à quiconque la mange. La magie ainsi insufflée perdure pendant toute la durée. En lançant le sort, vous devez indiquer une action précise qui peut annuler la malédiction, comme le baiser d’un mortel au sang noble, les larmes d’une vierge ou une goutte de sang d’un enfant mortel. Vous pouvez aussi utiliser une action pour lever la malédiction de la cible si elle se trouve jusqu’à portée longue de vous. Une créature qui mange la pomme tombe à terre et est maudite. Tant qu’elle est maudite, elle est endormie, n’a pas besoin de manger ou de boire et ne vieillit pas. L’effet dure jusqu’à ce que la malédiction soit levée ou jusqu’à ce que vous mouriez.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "SEC",
      "page": 72
    }
  },
  {
    "id": "sec-nature-cercle-de-pierres",
    "nom": "Cercle de pierres",
    "tradition": "nature",
    "voie": null,
    "type": "utilitaire",
    "rang": 3,
    "conditions": null,
    "cible": "Huit points au sol à portée courte qui doivent être espacés d’au moins 2 m les uns des autres",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Vous faites jaillir une pierre levée d’un des points ciblés quand vous lancez le sort et une autre à chaque round quand vous utilisez une action pour vous concentrer sur le sort, jusqu’à un maximum de huit pierres. Chaque pierre levée est large de 2 m, épaisse de 1m et haute de 4 m avec une Défense de 5 et 100 en Santé. Les pierres perdurent jusqu’à ce qu’elles soient détruites. Une pierre qui apparaît à cause de ce sort est imprégnée d’énergie magique jusqu’à ce que vous ayez terminé de vous reposer. Vous pouvez utiliser une action ou une action déclenchée à votre tour pour choisir jusqu’à huit créatures à portée moyenne de vous que vous pouvez voir. Les pierres octroient un bonus de +1 à la Défense et 1 avantage aux jets d’attaque des créatures choisies qui se trouvent à 1 m ou moins d’une des pierres. Une créature choisie peut utiliser une action pour toucher la pierre imprégnée d’énergie magique et être déplacée dans l’espace de la pierre. Tant qu’elle est dans cet espace, elle reste consciente de son environnement et du passage du temps, mais elle ne peut rien faire d’autre qu’utiliser une action pour quitter la pierre par là où elle y est entrée. Si une pierre est détruite alors qu’une créature est à l’intérieur, cette dernière fusionne avec les débris et meurt. Si une créature est toujours à l’intérieur quand l’énergie magique d’une pierre se dissipe, elle en est éjectée et subit des dégâts égaux à deux fois sa vitesse de guérison et cumule 1d6 points de Folie.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "SEC",
      "page": 72
    }
  },
  {
    "id": "sec-enchantement-felicite",
    "nom": "Félicité",
    "tradition": "enchantement",
    "voie": null,
    "type": "attaque",
    "rang": 3,
    "conditions": null,
    "cible": "N’importe quel nombre de créatures à portée courte.",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Chaque cible doit effectuer un test de Volonté. Si la cible est charmée, elle effectue le test avec 1 désavantage. Si vous avez attaqué la cible à n’importe quel moment depuis votre dernière période de repos, elle est immunisée contre ce sort. En cas d’échec, la cible est étourdie pendant 1 min ou jusqu’à ce qu’elle subisse des dégâts.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "SEC",
      "page": 73
    }
  },
  {
    "id": "sec-protection-emprisonnement",
    "nom": "Emprisonnement",
    "tradition": "protection",
    "voie": null,
    "type": "attaque",
    "rang": 5,
    "conditions": null,
    "cible": "Une créature jusqu’à portée longue en contact avec le sol",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Des chaînes adamantines jaillissent du sol, forçant la cible à effectuer un test d’Agilité. Une cible avec une Santé égale à 50 ou moins effectue son test avec 1 désavantage par point de sa Puissance. Une créature avec une Santé de 100 ou plus effectue le test avec 1 avantage. En cas de succès, la cible est immobilisée tant que vous vous concentrez, jusqu’à un maximum de 1 min. Tant qu’elle est immobilisée, la cible peut utiliser une action pour effectuer un test de Force avec 1 désavantage plus 1 désavantage par round au cours duquel vous avez utilisé une action pour vous concentrer sur le sol. En cas de succès, la cible se débarrasse de l’affliction immobilisée et les chaînes disparaissent. Si vous vous concentrez pour maintenir l’effet pendant 1 min, les chaînes entraînent la cible 3d6 km sous terre, où elle reste enchaînée jusqu’à ce que vous utilisiez une action ou une action déclenchée pour la libérer. Tant qu’elle est ainsi enchaînée, la cible ne peut être perçue par des sorts de Divination.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "SEC",
      "page": 73
    }
  },
  {
    "id": "sec-protection-delivrance-de-la-malediction",
    "nom": "Délivrance de la malédiction",
    "tradition": "protection",
    "voie": null,
    "type": "attaque",
    "rang": 5,
    "conditions": null,
    "cible": "Une créature maudite que vous pouvez voir jusqu’à portée moyenne.",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Effectuez un test d’Intellect. En cas de succès, vous libérez la cible d’une malédiction. Si le total de votre test est de 20 ou plus, vous la débarrassez de toutes ses malédictions.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "SEC",
      "page": 73
    }
  },
  {
    "id": "sec-teleportation-bannissement",
    "nom": "Bannissement",
    "tradition": "teleportation",
    "voie": null,
    "type": "attaque",
    "rang": 3,
    "conditions": null,
    "cible": "Une créature que vous pouvez voir jusqu’à portée moyenne.",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Faites un jet d’attaque de Volonté contre la Volonté de la cible. En cas de succès, la cible est déphasée tant que vous vous concentrez jusqu’à un maximum de 1 min. Tant qu’elle est déphasée, toutes les attaques ne lui infligent que la moitié de leurs dégâts et elle n’inflige que la moitié de ses dégâts. La cible peut utiliser une action pour effectuer un test de Volonté avec 1 désavantage plus 1 désavantage par round au cours duquel vous avez utilisé une action pour vous concentrer sur le sort. En cas de succès, l’effet cesse immédiatement. Si vous vous concentrez sur l’effet pendant 1 min, la cible disparaît. Si cette dernière avait été invoquée, elle retourne d’où elle vient. Sinon, la cible se téléporte à un endroit choisi par le MJ à une distance de 7d20 km.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "SEC",
      "page": 73
    }
  },
  {
    "id": "sec-teleportation-espace-cache",
    "nom": "Espace caché",
    "tradition": "teleportation",
    "voie": null,
    "type": "utilitaire",
    "rang": 3,
    "conditions": null,
    "cible": null,
    "zone": "Un cube de 1 m de côté ayant pour origine un point jusqu’à portée moyenne.",
    "duree": "8 h",
    "dureeNorm": {
      "type": "heures",
      "n": 8
    },
    "effet": "Un portail s’ouvre au centre de la zone d’effet et y reste pendant la durée du sort. Le portail est large de 1 m et haut de 2 m, mais n’a aucune profondeur. Il a un recto et un verso et peut avoir n’importe quelle orientation. Tout ce qui traverse le devant du portail entre dans un espace interdimensionnel de 2 m de côté par point de votre valeur de Puissance. Par exemple, si vous avez une Puissance de 5, l’espace peut être un cube de 10 m de côté. Les murs, le sol et le plafond de cet espace sont solides et sont tapissés de volutes de brume argentée. Il y a suffisamment d’air pour y respirer tant que l’espace existe. Le portail est le seul moyen d’accéder aux créatures et aux objets dans cet espace. Si vous êtes à l’intérieur, vous pouvez utiliser une action pour fermer le portail afin que cet espace soit inaccessible. Quand le sort se termine, lancez 1d6 pour chaque créature et objet à l’intérieur. Sur un résultat impair, la créature ou l’objet est éjecté dans les ténèbres infinies du Vide avant d’être probablement réduit en charpie par des démons. Sur un résultat pair, la créature ou l’objet subit des dégâts égaux à la moitié de sa Santé et se retrouve à terre dans un espace dégagé au choix du MJ à portée courte de l’espace qui était occupé par le portail.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "SEC",
      "page": 73
    }
  },
  {
    "id": "sec-illusion-parente-de-l-ame",
    "nom": "Parenté de l’âme",
    "tradition": "illusion",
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
    "effet": "Pendant toute la durée, les créatures dotées de la vue et qui ont le même Gabarit ou la même catégorie de Gabarit que des membres de votre ascendance pensent que vous avez les mêmes origines qu’elles. De plus, quand vous parlez, les créatures qui vous entendent et qui connaissent au moins une langue peuvent comprendre ce que vous dites comme si vous vous exprimiez dans un langage qu’elles connaissent.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "SEC",
      "page": 73
    }
  },
  {
    "id": "sec-invocation-creation-de-porte-secrete",
    "nom": "Création de porte secrète",
    "tradition": "invocation",
    "voie": null,
    "type": "utilitaire",
    "rang": 2,
    "conditions": null,
    "cible": null,
    "zone": "Un cercle de 1 m de rayon centré autour d’un point sur une surface plane situé à portée courte.",
    "duree": "1 h",
    "dureeNorm": {
      "type": "heures",
      "n": 1
    },
    "effet": "Une porte en bois ronde, close et décorée, de 2 m de diamètre, apparaît dans la zone d’effet. La porte peut être ouverte ou fermée et se comporte comme une porte ordinaire. Derrière la porte s’ouvre un espace dégagé de 2 m de diamètre qui s’étend de 2 m à travers la surface sur laquelle le sort a été lancé. La porte et cet espace perdurent pendant la durée du sort. Si l’épaisseur de la surface est de 2 m ou moins, ouvrir la porte permet d’accéder à ce qui se trouve de l’autre côté. Quand le sort cesse, les créatures et les objets à l’intérieur de l’espace créé par le sport sont éjectés dans le Vide, disparaissant probablement à tout jamais.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "SEC",
      "page": 73
    }
  },
  {
    "id": "sec-primordiale-appel-de-destriers",
    "nom": "Appel de destriers",
    "tradition": "primordiale",
    "voie": null,
    "type": "utilitaire",
    "rang": 4,
    "conditions": null,
    "cible": null,
    "zone": "Un cercle au sol avec un rayon de 5 m centré sur un point à portée courte",
    "duree": "8 h ; voir l’effet",
    "dureeNorm": {
      "type": "autre",
      "texte": "8 h ; voir l’effet"
    },
    "effet": "À la fin du round, six chevaux apparaissent dans la zone. Ils y restent pendant la durée du sort ou jusqu’à ce qu’ils soient neutralisés, puis ils disparaissent. Les chevaux sont contraints par quiconque les monte tant qu’ils sont chevauchés.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "SEC",
      "page": 73
    }
  },
  {
    "id": "sec-diaboliste-marche-de-soufre",
    "nom": "Marche de soufre",
    "tradition": null,
    "voie": "diaboliste",
    "type": "utilitaire",
    "rang": 1,
    "conditions": "Vous devez avoir 1 point de Corruption ou plus.",
    "cible": null,
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Vous prenez la forme d’un nuage de fumée noire, puis vous déplacez d’un nombre de mètres égal à deux fois votre Vitesse. Sous forme de nuage, vous êtes immunisé aux dégâts, quelles que soient leurs sources, vos déplacements ne déclenchent aucune attaque gratuite et vous pouvez traverser les espaces occupés par d’autres créatures et franchir les ouvertures par lesquelles l’air peut passer. Quand vous arrêtez de vous déplacer, vous reprenez votre forme normale dans l’espace que vous occupez et les espaces dégagés dans un rayon de 1 m autour de vous deviennent partiellement obscurcis pendant un round ou jusqu’à dispersion par le vent.",
    "declenche": "Vous pouvez utiliser une action déclenchée à votre tour pour lancer ce sort. Le cas échéant, vous vous déplacez à la place vers un espace dégagé dans votre champ de vision à une distance maximale en mètres égale à votre Vitesse.",
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "SEC",
      "page": 138
    }
  },
  {
    "id": "sec-chant-notes-de-l-hymne-noir",
    "nom": "Notes de l’hymne noir",
    "tradition": "chant",
    "voie": null,
    "type": "attaque",
    "rang": 5,
    "conditions": "Vous devez avoir au moins 1 point de Corruption.",
    "cible": "Toutes les créatures à portée courte qui peuvent vous entendre",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Un bourdonnement résonne dans l’air, forçant chaque créature ciblée à faire un test de Volonté. Une cible avec une Santé de 10 ou moins rate automatiquement ce test. Une cible fait le test avec 1 avantage pour chaque tranche de 10 points de Santé au-dessus de 20. En cas d’échec, la cible se transforme en monstre de son Gabarit que votre magie pousse à tuer, tant que vous restez concentré jusqu’à un maximum de 1 min.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "SEC",
      "page": 139
    }
  },
  {
    "id": "sec-feu-trait-de-feu-infernal",
    "nom": "Trait de feu infernal",
    "tradition": "feu",
    "voie": null,
    "type": "attaque",
    "rang": 1,
    "conditions": "Vous devez avoir au moins 1 point de Corruption.",
    "cible": "Une créature à portée longue",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Vous lancez un trait de flammes noires sur la cible. Faites un jet d’attaque de Volonté contre son Agilité. Sur un succès, la cible subit un montant de dégâts égal à 2d6 + votre Corruption.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": "La cible subit 1d6 dégâts supplémentaires et doit réussir son test de Volonté ou elle gagne 1 point de Corruption.",
    "aura": null,
    "source": {
      "livre": "SEC",
      "page": 139
    }
  },
  {
    "id": "sec-feu-explosion-de-feu-infernal",
    "nom": "Explosion de feu infernal",
    "tradition": "feu",
    "voie": null,
    "type": "attaque",
    "rang": 3,
    "conditions": "Vous devez avoir au moins 3 points de Corruption.",
    "cible": null,
    "zone": "Un cône de 5 m de long ayant pour origine un point àportée de votre allonge.",
    "duree": null,
    "dureeNorm": null,
    "effet": "Des flammes noires jaillissent de votre main et s’étendent dans la zone d’effet. Chaque créature dans la zone doit effectuer un test d’Agilité avec 1 désavantage par point de Corruption que vous avez. Une créature subit 4d6 dégâts et gagne 1 point de Corruption en cas d’échec, ou la moitié de ces dégâts en cas de succès.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "SEC",
      "page": 139
    }
  },
  {
    "id": "sec-malediction-coercition",
    "nom": "Coercition",
    "tradition": "malediction",
    "voie": null,
    "type": "attaque",
    "rang": 3,
    "conditions": null,
    "cible": "Une créature à portée courte qui peut vous voir, vous entendre, comprendre ce que vous dites et qui n’est pas déjà maudite",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Effectuez un jet d’attaque d’Intellect contre sa Volonté. Si la Santé de la cible est égale ou inférieure à 30, vous faites le jet avec 1 avantage. En cas de succès, vous jetez une des malédictions suivantes sur la cible. Cette malédiction dure 1 mois, 1 semaine, 1 jour, 1 heure et 1 minute. Amour. Vous éveillez des sentiments amoureux et du désir chez la cible qui ne peut les contrôler ou les ignorer. Une cible maudite de cette façon est charmée et vous considère",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "SEC",
      "page": 139
    }
  },
  {
    "id": "sec-enchantement-tentation",
    "nom": "Tentation",
    "tradition": "enchantement",
    "voie": null,
    "type": "utilitaire",
    "rang": 0,
    "conditions": null,
    "cible": "Une créature vivante à portée courte qui peut vous entendre",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Vous murmurez à l’intention de la cible et faites un jet d’attaque d’Intellect contre sa Volonté. En cas de succès, vous effectuez vos jets d’attaque contre l’Intellect, la Volonté et la Perception de la cible avec 1 avantage pendant une minute.",
    "declenche": "À votre tour, vous pouvez lancer ce sort en utilisant une action déclenchée, mais l’effet d’un succès ne dure qu’un round.",
    "sacrifice": null,
    "permanence": null,
    "jet20": "Le nombre d’avantages grâce à un succès passe à 2.",
    "aura": null,
    "source": {
      "livre": "SEC",
      "page": 140
    }
  },
  {
    "id": "sec-enchantement-extase",
    "nom": "Extase",
    "tradition": "enchantement",
    "voie": null,
    "type": "attaque",
    "rang": 1,
    "conditions": null,
    "cible": "Une créature vivante à portée courte dotée d’organes génitaux qui fonctionnent",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Un intense plaisir physique submerge la cible. Effectuez un jet d’attaque d’Intellect contre sa Volonté. En cas de succès, la cible est étourdie pendant un round et ralentie le round suivant.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": "La cible tombe également à terre.",
    "aura": null,
    "source": {
      "livre": "SEC",
      "page": 140
    }
  },
  {
    "id": "sec-protection-diagramme",
    "nom": "Diagramme",
    "tradition": "protection",
    "voie": null,
    "type": "utilitaire",
    "rang": 1,
    "conditions": "Vous devez utiliser un kit d’écriture pendant 1 min pour dessiner un diagramme en forme de cercle d’un maximum de 2 m de rayon sur une surface plane à portée de votre allonge.",
    "cible": "Un cercle intact, dessiné comme décrit dans les conditions du sort, à portée courte",
    "zone": null,
    "duree": "4 h ; voir l’effet",
    "dureeNorm": {
      "type": "autre",
      "texte": "4 h ; voir l’effet"
    },
    "effet": "Vous injectez de la puissance magique dans le cercle qui dure jusqu’à la fin du sort ou jusqu’à ce que quelqu’un le brise en posant quelque chose dessus pour le recouvrir ou en l’effaçant, même partiellement. Le diagramme empêche toute créature située à l’intérieur de sortir de la zone qu’il couvre, d’attaquer des créatures à l’extérieur de la zone ou d’utiliser la magie sur quoi que ce soit à l’extérieur de la zone.",
    "declenche": null,
    "sacrifice": "Vous pouvez dépenser une utilisation de ce sort pour prolonger de 4 h la durée d’une précédente incantation du sort diagramme.",
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "SEC",
      "page": 140
    }
  },
  {
    "id": "sec-spiritualisme-trou-vers-le-royaume-des-morts",
    "nom": "Trou vers le Royaume des morts",
    "tradition": "spiritualisme",
    "voie": null,
    "type": "utilitaire",
    "rang": 2,
    "conditions": null,
    "cible": null,
    "zone": "Dans un cercle de 1 m de rayon sur le sol, centré sur un point à portée courte.",
    "duree": null,
    "dureeNorm": null,
    "effet": "La zone se remplit de ténèbres, qui se dissipent ensuite pour révéler un trou apparemment sans fond relié de manière aléatoire au Royaume des morts, à l’Enfer ou au Vide. Les objets sur la surface dans la zone d’effet tombent dans le trou et disparaissent. Chaque créature sur la surface dans la zone d’effet doit faire un test d’Agilité. Elle se déplace d’un maximum de 2 m vers l’espace dégagé le plus proche de la zone d’effet en cas de succès. Elle tombe dans le trou et disparaît en cas d’échec. Une créature qui disparaît dans le trou réapparaît dans la zone d’effet, à terre et avec 1d6 points de Folie, à la fin du round. Les objets qui ont disparu dans le trou peuvent éventuellement être récupérés si on se rend vers l’endroit auquel le trou est relié. Lorsque le trou apparaît, lancez un d6 et ajoutez votre Corruption au nombre obtenu pour voir ce qui surgit. La créature apparaît dans l’espace dégagé le plus proche de la zone d’effet.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "SEC",
      "page": 140
    }
  },
  {
    "id": "sec-illusion-desir-du-coeur",
    "nom": "Désir du cœur",
    "tradition": "illusion",
    "voie": null,
    "type": "utilitaire",
    "rang": 2,
    "conditions": null,
    "cible": "Une créature vivante à portée courte qui peut vous voir",
    "zone": null,
    "duree": "1 h",
    "dureeNorm": {
      "type": "heures",
      "n": 1
    },
    "effet": "Vous revêtez un déguisement illusoire qui vous permet de prendre l’apparence de la personne que la cible désire le plus. La puissance de l’illusion ne vous permet pas de changer votre Gabarit ou de masquer des façons de se mouvoir inhabituelles, et de telles incongruités peuvent permettre à la cible de tenter de discerner l’illusion (L’Ombre du Seigneur Démon, p. 128). Jusqu’à la fin du sort, vous faites vos jets d’attaque avec 2 avantages pour influencer la cible lors d’interactions sociales.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "SEC",
      "page": 141
    }
  },
  {
    "id": "sec-illusion-oubliette",
    "nom": "Oubliette",
    "tradition": "illusion",
    "voie": null,
    "type": "attaque",
    "rang": 4,
    "conditions": null,
    "cible": "Une créature à portée moyenne",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Les sons sont étouffés et la lumière réduite pour la cible. Effectuez un jet d’attaque d’Intellect contre la Perception de la cible. Une cible avec une Santé de 50 ou plus impose 1 désavantage à votre jet. En cas de succès, elle est aveuglée, assourdie et immobilisée pendant 1 min.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": "Les afflictions durent 1 h à la place.",
    "aura": null,
    "source": {
      "livre": "SEC",
      "page": 141
    }
  },
  {
    "id": "sec-interdit-familier",
    "nom": "Familier",
    "tradition": "interdit",
    "voie": null,
    "type": "utilitaire",
    "rang": 1,
    "conditions": null,
    "cible": null,
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Chaque fois que vous lancez ce sort, choisissez l’un des effets suivants : Convocation de familier. Choisissez un espace de 1 m de côté situé sur une surface solide à portée courte dans votre champ de vision et concentrez-vous pendant une heure. À la fin de cette heure, une volute de fumée apparaît au centre de la zone et se solidifie en prenant la forme d’un animal très petit de votre choix : chat, serpent, crapaud ou autres animaux similaires. Ce familier est à votre service jusqu’à votre mort, jusqu’à sa mort ou jusqu’à ce que vous lanciez à nouveau ce sort pour en convoquer un nouveau. Le familier est contrôlé par le MJ, mais il obéit à la plupart des ordres que vous lui donnez à voix haute. Soigner le familier. Si votre familier est à portée courte, ce sort le soigne d’un montant de dégâts égal à votre vitesse de guérison. Rappel du familier. Si votre familier est à portée extrême, il se téléporte dans le creux de votre main. Si vous n’avez aucune main de libre, le familier apparaît à la place ailleurs sur votre corps ou à vos pieds.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "SEC",
      "page": 141
    }
  },
  {
    "id": "sec-interdit-faim-atroce",
    "nom": "Faim atroce",
    "tradition": "interdit",
    "voie": null,
    "type": "attaque",
    "rang": 1,
    "conditions": null,
    "cible": "Une créature vivante dotée d’un corps physique à portée moyenne",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "La cible est victime des affres de la faim. Effectuez un jet d’attaque d’Intellect contre sa Volonté. En cas de succès, la cible est affaiblie pendant 1 h. Tant qu’elle est ainsi affaiblie, elle est aussi ralentie. Elle peut supprimer l’affliction affaibli en passant 1 min à se gaver, mais la nourriture ingurgitée ne doit pas lui appartenir. À la fin de cette minute, la cible doit réussir un test de Volonté ou gagner 1 point de Corruption.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": "La cible subit également un malus de -5 à sa Santé tant qu’elle reste affaiblie.",
    "aura": null,
    "source": {
      "livre": "SEC",
      "page": 141
    }
  },
  {
    "id": "sec-interdit-rage-incontrolable",
    "nom": "Rage incontrôlable",
    "tradition": "interdit",
    "voie": null,
    "type": "attaque",
    "rang": 1,
    "conditions": null,
    "cible": "Une créature à portée courte qui peut vous voir et vous entendre",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "La haine ronge la cible. Effectuez un jet d’attaque d’Intellect contre sa Volonté. En cas de succès, la cible est affaiblie pendant 1 min. La cible peut supprimer l’affliction jusqu’à la fin du round en utilisant une action pour porter une attaque avec une arme contre la créature la plus proche d’elle. Si elle attaque un membre de son groupe, elle fait un jet d’attaque avec 3 avantages et l’attaque inflige 1d6 dégâts supplémentaires.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "SEC",
      "page": 141
    }
  },
  {
    "id": "sec-interdit-avarice",
    "nom": "Avarice",
    "tradition": "interdit",
    "voie": null,
    "type": "attaque",
    "rang": 2,
    "conditions": null,
    "cible": "Une créature vivante dans votre champ de vision à portée courte",
    "zone": null,
    "duree": "1 min",
    "dureeNorm": {
      "type": "minutes",
      "n": 1
    },
    "effet": "Des accès d’avarice submergent l’esprit de la cible. Jusqu’à la fin de l’effet, à chaque fois qu’un des alliés de la cible à portée courte d’elle fait un test ou un jet d’attaque avec 1 avantage ou plus, la cible peut décider de dérober les avantages du jet. Les avantages dérobés de la sorte sont perdus si la cible ne les a pas utilisés au bout d’un round. À la fin de l’effet, la cible doit faire un test de Volonté si elle a dérobé au moins un avantage. En cas d’échec, elle gagne 1 point de Corruption.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "SEC",
      "page": 141
    }
  },
  {
    "id": "sec-interdit-luxure-debridee",
    "nom": "Luxure débridée",
    "tradition": "interdit",
    "voie": null,
    "type": "attaque",
    "rang": 3,
    "conditions": null,
    "cible": "Deux créatures vivantes à portée moyenne",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Faites un jet d’attaque d’Intellect contre la Volonté d’une cible qui devient ainsi la première cible. En cas de succès, elle désire la deuxième cible pendant 1 min. Jusqu’à la fin de l’effet, la première cible est charmée par la deuxième. Si la première cible s’éloigne de plus d’une distance courte de la deuxième, elle est étourdie jusqu’à ce qu’elle revienne au moins à distance courte. La première cible peut utiliser une action déclenchée à son tour pour supprimer l’affliction charmé, mais elle doit utiliser une action à chaque round pour attaquer l’autre cible jusqu’à la fin de l’effet. Une cible qui supprime l’affliction de cette manière gagne 1 point de Corruption.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": "La cible est également affaiblie jusqu’à lafin de l’effet.",
    "aura": null,
    "source": {
      "livre": "SEC",
      "page": 141
    }
  },
  {
    "id": "sec-interdit-convocation-de-gargouille",
    "nom": "Convocation de gargouille",
    "tradition": "interdit",
    "voie": null,
    "type": "utilitaire",
    "rang": 4,
    "conditions": null,
    "cible": null,
    "zone": "Un espace de 1 m de côté sur une surface solide à portée courte.",
    "duree": "1 h",
    "dureeNorm": {
      "type": "heures",
      "n": 1
    },
    "effet": "Vous devez vous concentrer pendant 1 min. À la fin de cette minute, une gargouille apparaît dans la zone ciblée et existe pendant toute la durée du sort. Quand elle apparaît, faites un jet d’attaque d’Intellect avec 1 désavantage contre sa Volonté. En cas de succès, la gargouille est contrainte jusqu’à votre mort, jusqu’à sa mort ou jusqu’à la fin du sort. En cas d’échec, elle agit en accord avec sa nature.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "SEC",
      "page": 141
    }
  },
  {
    "id": "sec-interdit-audience-infernale",
    "nom": "Audience infernale",
    "tradition": "interdit",
    "voie": null,
    "type": "utilitaire",
    "rang": 5,
    "conditions": "Seuls les mortels avec une âme peuvent lancer ce sort. Vous devez utiliser un kit d’écriture pour dessiner un diagramme sur une surface plane à portée de votre allonge, ce qui vous prend 1 min. Le diagramme doit être suffisamment grand pour contenir une créature de votre Gabarit. À tout moment par la suite, vous pouvez entrer dans le cercle et tuer une créature vivante de Gabarit 1/2 ou plus grande en utilisant un couteau sacrificiel en os. Vous vous peignez ensuite le visage avec le sang de la créature en lançant le sort.",
    "cible": null,
    "zone": null,
    "duree": "1 h",
    "dureeNorm": {
      "type": "heures",
      "n": 1
    },
    "effet": "Vous gagnez 1 point de Corruption lorsque votre âme sort de votre corps et descend en Enfer pour se rendre devant un diable supérieur. L’effroyable majesté de l’entité vous oblige à faire un test de Volonté. En cas d’échec, vous recevez 1d6 points de Folie et êtes affaibli pendant 1d6 jours. Si vous devenez fou, le diable s’empare de votre âme, ce qui laisse votre corps dans un état catatonique permanent duquel il n’émergera jamais. En cas de succès ou si vous ne devenez pas fou, vous pouvez lui poser jusqu’à trois questions. Le diable répond la vérité à l’une des questions, il ment à une autre, et il ment ou dit la vérité à la dernière. C’est le MJ qui décide comment le diable répond aux questions. Lorsqu’il a répondu à la dernière question, votre âme retourne dans votre corps, ce qui met fin au sort.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "SEC",
      "page": 142
    }
  },
  {
    "id": "sec-interdit-convocation-de-tourmenteur",
    "nom": "Convocation de tourmenteur",
    "tradition": "interdit",
    "voie": null,
    "type": "utilitaire",
    "rang": 6,
    "conditions": null,
    "cible": null,
    "zone": "Un espace de 3 m de côté sur une surface solide à portée courte.",
    "duree": "1 h",
    "dureeNorm": {
      "type": "heures",
      "n": 1
    },
    "effet": "Vous devez tuer une créature vivante avec 0 Corruption puis vous concentrer pendant 1 min. À la fin de cette minute, un tourmenteur apparaît dans la zone ciblée et existe pendant toute la durée du sort. Quand il apparaît, faites un jet d’attaque d’Intellect avec 1 désavantage contre sa Volonté. En cas de succès, le tourmenteur est contraint jusqu’à votre mort, jusqu’à sa mort ou jusqu’à la fin du sort. En cas d’échec, il agit en accord avec sa nature.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "SEC",
      "page": 142
    }
  },
  {
    "id": "sec-theurgie-chatiment",
    "nom": "Châtiment",
    "tradition": "theurgie",
    "voie": null,
    "type": "attaque",
    "rang": 2,
    "conditions": null,
    "cible": "Une créature à portée moyenne qui peut vous entendre",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Vous prononcez des imprécations contre la cible d’une voie grondante. Faites un jet d’attaque de Volonté contre la Volonté de la cible. Vous faites le jet avec 1 avantage si la cible est un démon, un diable, une fée ou un mort-vivant. En cas de succès, vous imposez 1 désavantage aux tests et aux jets d’attaque de la cible tant que vous vous concentrez jusqu’à un maximum de 1 min. Chaque fois que vous utilisez une action pour vous concentrer sur ce sort, vous augmentez de 1 le nombre de désavantages. Le sort se termine immédiatement si la cible ne peut pas entendre ce que vous dites ou si vous ne pouvez plus parler.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": "Vos malédictions proférées d’une voix tonitruante infligent 2d6 dégâts supplémentaires à la cible.",
    "aura": null,
    "source": {
      "livre": "SEC",
      "page": 142
    }
  },
  {
    "id": "sec-theurgie-damnation",
    "nom": "Damnation",
    "tradition": "theurgie",
    "voie": null,
    "type": "attaque",
    "rang": 6,
    "conditions": null,
    "cible": "Une créature sur une surface solide à portée moyenne dans votre champ de vision",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Le sol s’ouvre sous la cible en libérant des flammes et des gaz toxiques, puis se referme brusquement. La créature ciblée et tout ce qui se trouve dans un rayon de 1 m autour d’elle subissent 2d6 dégâts des flammes. La cible doit également effectuer un test d’Agilité avec un nombre de désavantages égal à sa Corruption. En cas d’échec, elle disparaît dans le trou et chute en Enfer où elle demeure jusqu’à ce que quelqu’un vienne à sa rescousse ou qu’elle parvienne à s’échapper. Si la cible a raté son test en ayant 0 Corruption, vous gagnez 1d3 points de Corruption et êtes stupéfait pendant un round.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "SEC",
      "page": 142
    }
  }
]);
