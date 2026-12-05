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
    "nom": "Invoquer la vierge de la lune",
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
    "nom": "Invoquer les dieux sombres",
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
    "nom": "Prière du voyant",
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
    "nom": "Invoquer la vieille foi",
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
    "nom": "Invoquer la mère de tout",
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
    "nom": "Invoquer le vieil homme de l’hiver",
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
    "nom": "Portail vers le royaume des morts",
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
    "nom": "Invoquer père trépas",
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
    "nom": "Courroux de thanatos",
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
    "nom": "Invoquer festivité",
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
    "nom": "Invoquer la reine de l’été",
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
    "nom": "Esprit du roi cornu",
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
    "id": "sec-primordiale-il-du-chasseur",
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
    "nom": "Invoquer le roi cornu",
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
    "nom": "Invoquer le nouveau dieu",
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
    "effet": "Vous faites apparaître une boule de feu à l’extrémité d’un objet ou dans la paume de votre main. La flamme est chaude, mais elle n’affecte ni vous ni ce que vous portez. Elle émet de la lumière dans un rayon de 3 m autour d’elle. Vous pouvez utiliser une action pour attaquer avec la flamme, ce qui met un terme au sort. Effectuez un jet d’attaque d’Agilité avec 1 avantage contre l’Agilité d’une créature à portée courte. En cas de succès, la flamme touche la cible qui subit 1d6+1 dégâts. Caractéristiques Santé +2 Magie. Vous apprenez un sort. Regain ardent. Vous pouvez utiliser une action pour plonger votre main dans une flamme et regagner une utilisation d’un sort de Feu de rang 2 ou inférieur. Vous pouvez utiliser ce talent un nombre de fois égal à votre Puissance. Vous récupérez l’ensemble de vos utilisations possibles après un repos. Contrôle des flammes. Vous pouvez utiliser une action pour prendre le contrôle d’une flamme de Gabarit 2 ou plus petite que vous pouvez voir à portée moyenne. La flamme ciblée peut faire partie d’un feu plus grand. La flamme contrôlée devient une créature contrainte avec la forme de votre choix tant que vous vous concentrez, avec une durée maximale de 1 min. Quand l’effet se termine ou si la flamme contrôlée est neutralisée, elle disparaît. FLAMME CONTRÔLÉE Créature artificielle de Gabarit 1/2 ou inférieur Perception 5 (-5) ; vision véritable Défense 10 ; Santé 20 Force10 (+0), Agilité 14 (+4), Intellect 5 (-5), Volonté 5 (-5) Vitesse 12 Immunités dégâts des maladies, du feu ou du poison ; cumul de Folie ; endormi, aveuglé, étourdi, assourdi, malade, fatigué, effrayé, immobilisé, empoisonné, à terre, ralenti, stupéfait Forme ardente. Les armes infligent moitié moins de dégâts à une flamme contrôlée. De plus, elle flamboie légèrement et illumine une zone de 10 m autour d’elle. OPTIONS D’ATTAQUE Embrasement. La créature doit obtenir un succès à un test d’Agilité avec 1 désavantage ou prendre feu. Les gardiens éternels forment un ordre de guerriers féériques d’élite, ordre établi il y a bien longtemps pour protéger les magi- ciens dans leurs guerres contre les trolls détestés. Ils reçoivent un entraînement aussi bien martial que magique, ce qui les rend assez efficaces pour éviter que leurs protégés ne soient blessés. Bien que les guerres contre les trolls soient terminées depuis longtemps, cet ordre existe toujours et, aujourd’hui, ses membres protègent les grandes fées et les membres de leurs cours.",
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
    "effet": "Vous transformez la cible en changelin qui a l’apparence d’une créature vivante que vous pouvez voir à portée moyenne. Tous les attributs du changelin sont à 1. Toutes les heures, la valeur de chacun de ses attributs augmente de 1 jusqu’à ce qu’il ait les attributs suivants : Force 9, Agilité 10, Intellect 10 et Volonté 10. Quand le sort doit se terminer, lancez 1d20. Si vous obtenez un 1, l’effet est permanent. Tout autre résultat indique que le sort se termine et que le changelin se désagrège en une pile de terre, de brindilles, de feuilles et de cailloux. En plus de la magie de la tradition de la Féérie, les fées ont conçu de nombreux autres sorts que des personnages de n’importe quelle ascendance peuvent trouver utiles.",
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
    "effet": "Quand vous lancez ce sort et quand vous utilisez une action pour vous concentrer dessus, choisissez une créature à portée courte de vous qui peut vous entendre. La cible doit réussir un test de Volonté ou être affaiblie pendant 1 min. Tant qu’elle est affaiblie, la cible doit effectuer un tour lent à Les fées aiment la musique et insufflent souvent dans leurs chansons et leurs mélodies de la magie qui peut envoûter les mortels afin qu’ils se joignent à elles pour danser. Elles préfèrent les vielles, les harpes, les cymbales, les tambourins et les guimbardes qui leur permettent de composer la musique entraînante que les mortels trouvent enchanteresse. De nombreux chants populaires des fées sont à la base des sorts de la tradition du Chant. chaque round et, si vous pouvez la voir, vous décidez de la manière dont elle se déplace au cours de ce tour. Une créature affectée peut utiliser une action pour effectuer un test de Volonté. Si elle réussit, elle se débarrasse de cette affliction ; si elle échoue, elle gagne 1 point de Folie.",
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
    "effet": "À la fin du round, six chevaux apparaissent dans la zone. Ils y restent pendant la durée du sort ou jusqu’à ce qu’ils soient neutralisés, puis ils disparaissent. Les chevaux sont contraints par quiconque les monte tant qu’ils sont chevauchés. Les terres des fées sont partout et nulle part, toujours en contact avec le monde et n’en faisant pourtant pas partie. Ce sont des fantasmes et des cauchemars devenus réels. Elles sont cachées à la vue de tous, mais se révèlent aux honorables et aux impies, offrant aux mortels qui les découvrent la félicité, la souffrance, l’émerveillement, la folie ou la mort. Et bien que ces terres occupent un espace et soient sujettes au temps, elles changent et se modifient en fonction des caprices de leurs créateurs. Les royaumes des fées peuvent parfois être aperçus par quelqu’un qui se trouve au bon endroit au bon moment. Des tours étincelantes peuvent apparaître à travers la pluie qui tombe sur une ancienne forêt ou une légère brume peut s’écarter à la lumière de la pleine lune pour révéler une piste à travers les collines. L’aspect insaisissable de ces royaumes est dû à leur nature surnaturelle. Chacun d’eux existe dans une bulle qui flotte à la surface de la réalité et fait saillie comme un renflement dans le Vide. Leur proximité avec les Ténèbres infinies rend les royaumes des fées extrêmement instables, les lois de la nature y sont donc distordues ou même inexistantes. Bon nombre de ces « bulles » sont anciennes et ont été engendrées par la force de création à l’origine d’Urth et du reste de l’univers. D’autres sont plus récentes et ont été créées par de puissants sorts (que ce soit intentionnellement ou non). Les Royaumes Cachés les plus sûrs sont ceux qui ont été créés par les fées et incluent Alfheim, Tír na nÓg, Niflheim, l’île des Rêves, le labyrinthe du Roi Gobelin et de nombreux autres. Les grandes fées ont imaginé ces royaumes pour échapper aux horreurs du monde des mortels, des horreurs dues aux humains de Gog, à la vilenie des trolls et à l’hostilité des autres races plus jeunes. En s’isolant dans ces Royaumes Cachés, les fées ont cédé le monde des mortels à ses nouveaux héritiers moins dignes. Elles ont alors pu se préoccuper de leurs propres intérêts tout en étant séparées des myriades d’ennemis rôdant au-delà des orées de leurs nouvelles demeures magiques. Dispersés un peu partout sur les terres de Rûl et au-delà, on trouve des sites étroitement liés aux fées, parce qu’elles les ont créés ou parce qu’ils sont imprégnés de leur magie. La barrière de la réalité est assez fine dans la plupart de ces lieux et il y est souvent possible de passer du royaume des mortels vers les Royaumes Cachés et inversement. Les fées aiment la musique et la danse et leurs festivités se déroulent souvent aux mêmes endroits, nuit après nuit. Ces sites sont clairement identifiés par des anneaux de champignons que les mortels ont tout intérêt à éviter pour ne pas être envoûtés. Un rond des fées peut avoir un diamètre compris entre 1 et 10 m. Quand une créature y pénètre, elle entend une musique entraînante interprétée par des fées invisibles et doit effectuer un test de Volonté avec 1 désavantage. En cas de succès, cette créature n’entend plus la musique et elle peut quitter le cercle. En cas d’échec, la créature devient invisible à toutes celles qui se trouvent hors du rond. Elle semble avoir disparu alors qu’elle est en fait forcée à danser par cette musique surnaturelle. Après chaque minute de danse, elle doit obtenir un succès à un test de Force ou être fatiguée. Si elle l’était déjà, elle subit un malus cumulatif de −1d6 à la Santé. Quand la créature a obtenu trois succès, la musique cesse et la victime peut quitter le cercle. Elle découvre alors que pour chaque minute passée à l’intérieur du rond, il s’est écoulé une journée de temps réel. Les malus de Santé provoqués par la danse disparaissent quand la créature se repose. Une créature peut neutraliser le pouvoir d’un rond des fées en jetant un gant retourné au centre de l’anneau. Cela fait fuir les fées et libère tous les mortels piégés dans le rond. Creuser la terre dans un rond des fées permet généralement de découvrir des ossements, un ou deux objets intéressants et, généralement, un objet enchanté. Les collines creuses, ou tumulus des fées et collines des elfes, sont fréquentes dans les arrière-pays proches d’Alfheim et des autres Royaumes Cachés. Ce sont d’énormes monticules ronds couverts uniquement d’herbes et sur lesquels règne un calme absolu. Généralement, plus on approche du sommet, moins les bruits environnementaux sont perceptibles. Les animaux et même les insectes évitent ces endroits. Quand la nuit tombe, on peut parfois apercevoir des points lumineux s’élever des herbes et danser dans les airs. Sur les flancs de certaines collines s’ouvrent des portes en bois massif à travers lesquelles on peut entendre des rires, de la musique et le bruit de festivités se déroulant à l’intérieur du tumulus. Bon nombre des collines creuses sont des portails vers les Royaumes Cachés, des sites où les mortels peuvent passer de leur monde à celui des fées. Dans les collines, les elfes et d’autres fées se rassemblent pour passer la nuit à jouer et à se distraire et la journée à dormir pour se remettre de leurs excès. Les mortels peuvent accéder aux Royaumes Cachés en tournant neuf fois autour de la colline alors que Tartère est pleine dans le ciel nocturne ou en frappant sept fois à une porte s’ouvrant sur l’un des monticules. Dans de rares cas, on peut y accéder quand la colline se soulève, son sommet soutenu par des piliers en bois, afin que quiconque en approche puisse y pénétrer. Toutes les collines ne sont pas des portails. Certaines sont les tombeaux de grands guerriers et magiciens morts depuis très longtemps. D’autres sont des caveaux renfermant des trésors dans lesquels les fées entreposent des reliques dangereuses. Dans tous les cas, que ce soient des portails ou non, les collines sont magiquement protégées contre les trolls, les voleurs ou d’autres invités indésirables. Les îles, surtout celles des mers et des lacs éloignés de la civilisation, abritent parfois des fées qui refusent d’abandonner leur foyer et qui se pensent à l’abri à cause de leur isolement. De nombreuses îles des fées apparaissent par intermittence dans le monde. Une telle apparition peut être due aux mouvements des corps célestes ou une île peut aussi jaillir des profondeurs à intervalles réguliers, souvent de quelques années. Les îles des fées sont un refuge pour les amis de leur espèce, mais elles sont funestes pour leurs ennemis. Selon la légende, une île des fées pourrait demeurer dans le monde des mortels en allumant un grand feu en son centre ou en plongeant une tige en fer dans le sol au même endroit. La plupart de ces îles sont des endroits paisibles et joyeux, des refuges pour échapper aux horreurs et à la rudesse du monde. Les mortels qui s’y rendent ressentent de la joie et de la plénitude. La température y est toujours douce et agréable et ceux qui y vivent ne vieillissent pas et ne sont jamais malades. En raison de l’abondance d’eau et de nourriture, il est inutile d’y travailler. Si les habitants de l’île acceptent la présence de certaines âmes, elles y découvriront certainement l’un des lieux les plus paradisiaques que l’on puisse imaginer. Urth est parcouru par un réseau de passages invisibles qui permettent de se rendre instantanément d’un lieu à un autre. Les fées utilisent ces routes pour se déplacer librement à travers les terres des mortels. Bien que ces routes secrètes soient difficiles à détecter avec des sens ordinaires, les gens peuvent sentir leur présence par des picotements sur leur peau ou quand leurs poils se dressent sur leur nuque. Une maison construite sur une route secrète peut sembler hantée, ses occupants, la nuit, entendant des coups frappés sur les murs ou entrevoyant des apparitions dans ou aux alentours de leur demeure. À chaque extrémité d’une route secrète se dresse un portail. Bien que ces portails puissent avoir n’importe quel aspect, la plupart ressemblent à des auras de chaleur circulaires de 1 ou 2 m de diamètre. D’autres sont des bassins de couleur, des rideaux de brouillard ou ressemblent à des objets normaux comme une porte s’ouvrant sur le flanc d’un rocher. Dans la plupart des circonstances, une créature ou un objet qui franchit un portail ressort par l’autre. Certains portails n’autorisent un déplacement que dans un sens, tandis que d’autres peuvent nécessiter des conditions particulières, comme ne laisser passer que des choses vivantes, que des fées ou tout ce qui n’est pas en fer. Un portail peut ne fonctionner qu’à des moments donnés, comme à minuit ou au crépuscule. D’autres apparaissent une fois tous les deux ou trois ans ou à intervalles irréguliers. Des fragments de statues presque envahis de végétation aux monolithes gravés de runes en passant par des cercles de pierres levées, les terres de Rûl sont jonchées des débris d’anciennes civilisations. Bon nombre des plus anciens rochers et formations rocheuses y ont été abandonnés par les fées quand elles ont quitté le monde et la plupart ont été revendiqués par les prêtres de la Vielle Foi en tant que sites d’une grande importance religieuse. D’autres ont des liens évidents avec le peuple féérique et ont des portes ou des fenêtres sur leurs surfaces qui ne peuvent être ouvertes qu’à certains moments de l’année ou en prononçant des paroles mystiques. Parmi ces monuments, les plus significatifs sont les dolmens. Il n’en reste que très peu sur les terres de Rûl, principalement aux frontières de l’Empire. Chaque dolmen est constitué de deux mégalithes verticaux qui soutiennent une pierre installée horizontalement. Pour honorer leurs divinités, de nombreux fidèles de la Vieille Foi effectuent des cérémonies sur ces sites, bien que la plupart aient depuis longtemps perdu leur énergie magique. Quelques-uns, cependant, peuvent être ranimés en prononçant la bonne phrase, ce qui peut révéler un passage vers l’un des Royaumes Cachés qu’il est possible d’emprunter dans un sens ou dans l’autre en passant sous la pierre horizontale. Les escaliers infinis : à Brumebois, un escalier en pierre s’élève au milieu d’une clairière de rochers et de rocaille. Pour quiconque le voit, l’escalier semble grimper de trente-trois marches avant de s’arrêter. Grimper ou descendre ces marches révèle la nature magique de l’escalier. Quelle que soit la hauteur à laquelle on monte, il y a toujours une nouvelle marche à franchir et une créature peut ainsi aller de plus en plus haut. Mais si on retourne pour redescendre, on atteint le sol après seulement trente-trois marches, quelle que soit l’altitude atteinte par une créature. L’escalier mènerait au palais de la Vierge de la Lune et la déesse désorienterait ceux qui empruntent ces marches pour les empêcher d’atteindre son fabuleux royaume. Certains pensent qu’interpréter une chanson qui en fait l’éloge tout en grimpant cet escalier pendant trente-trois jours et nuits peut attirer son attention. Et si la voix du chanteur révèle une grande douceur et un cœur pur, elle lui ouvrira la porte de son royaume. Les fées ont laissé peu de monuments témoignant de leur présence sur le monde des mortels. Les spires pâles qui s’élancent vers le ciel dans les Confins du nord sont des traces de leur passage. Leur fonction est un mystère pour les mortels ; en vérité, les spires canalisent l’énergie magique du monde des mortels pour permettre l’existence d’Alfheim. Sans ces tours, la magie se détériorerait et le Royaume Caché d’Alfheim serait précipité sur Urth avec des conséquences désastreuses. L’énergie transmise à partir du monde des mortels est sans limites, ce qui permet à Alfheim et aux autres Royaumes Cachés d’exister à tout jamais. Mis à part les quelques dolmens occasionnels, ou les portes s’ouvrant à flanc de rocher, la plupart des fées préféraient vivre en harmonie avec la nature plutôt qu’à ses dépens et n’utilisaient leur talent pour façonner la pierre que quand cela était nécessaire. Aussi la plupart d’entre elles vivaient dans des forêts et parcouraient les collines en savourant la beauté du monde. Dans certains lieux, notamment ceux qui n’ont jamais connu la moindre morsure d’une hache en fer ou de la lame d’une charrue, les fées sont restées sur le monde, vivant comme elles le faisaient avant le grand exode vers les Royaumes Cachés. Sur ces terres, très éloignées de la puanteur de la civilisation, elles ont établi leurs demeures, de préférence au cœur des forêts, où elles vivaient dans les troncs et sur les branches des chênes, des aulnes, des sureaux, des sorbiers, des prunelliers, des noisetiers et des saules. Bien que les fées qui les ont revendiqués les protègent, leur nature magique peut parfois être apparente dans la manière dont les arbres se développent. L’écorce de ceux qui sont infestés par les fées peut être déformée par d’étranges visages humains, leurs troncs peuvent se tordre pour s’éloigner du soleil ou ils peuvent se rassembler avec plusieurs arbres, se retrouvant mêlés les uns aux autres. Le folklore avertit les gens de faire preuve de révérence envers de tels arbres. Aussi, la plupart des bûcherons y réfléchissent à deux fois avant d’abattre un arbre qui a une forme étrange. Les habitants des campagnes qui cherchent à apaiser les fées ou attirer leur attention peuvent accrocher des rubans dans les branches ou laisser des petits présents à la base d’un tronc. Arbres mobiles : l’énergie magique qui suinte des Royaumes Cachés dans le monde des mortels peut éveiller des arbres ordinaires en leur octroyant une conscience et la possibilité de se mouvoir. Cette énergie est issue de la même puissance qui a été utilisée pour façonner les Royaumes Cachés, une puissance qui, parfois, altère les régions limitrophes du monde des mortels. Les arbres affectés par les fées de cette manière peuvent devenir des liéchis, de sages protecteurs et bergers des forêts ou, pour les plus jeunes, des êtres moins évolués. Ces arbres utilisent les caractéristiques des liéchis, mais ils ont une Défense de 15 et une Santé de 50 et ils ne disposent pas de l’action spéciale Éveil de la forêt. À chaque fois que la magie des fées a éveillé des arbres de cette manière, ces êtres protègent les bois et repoussent ou détruisent tous ceux qui veulent nuire à leur domaine. Parfois, quand les grandes fées foulent le monde des mortels, elles laissent sur leur passage un peu de leur magie, ce qui peut faire s’épanouir une fleur ou faire de l’herbe une fidèle servante. L’herbe enchantée, par exemple, qui ressemble à une touffe d’herbes déracinées, peut enchevêtrer les mortels qui la foulent. Toute créature qui marche dessus doit faire un test d’Agilité avec 1 désavantage. Sur un échec, la créature est maudite. Une créature ainsi maudite est immobilisée. Elle peut lever la malédiction en offrant un présent aux herbes qui l’ont piégée, un peu de vin suffisant généralement à les amadouer. Les régions entre les Royaumes Cachés et le monde des mortels sont baignées de la puissante magie des domaines des fées. Chacune de ces orées exhibe certains traits du royaume féérique auquel elle est reliée, ce qui produit souvent des phénomènes environnementaux imprévisibles. La taille d’une orée correspond généralement à la taille du lieu à laquelle elle donne accès. Une orée qui est reliée à un lieu de la taille d’une salle cachée peut n’être rien de plus qu’une porte suspendue dans les airs, tandis que la bordure avec Alfheim, un vaste domaine, est une vaste forêt de plusieurs kilomètres plongée dans un épais brouillard argenté. De nombreux périls attendent les voyageurs qui osent explorer ces régions. Les distorsions du champ magique de ces zones embrouillent les sens, transformant un court trajet en une longue errance, perturbant les compas et poussant les explorateurs à tourner en rond et à se perdre. La perception du temps peut aussi être altérée et quelques minutes à errer dans un bois enchanté peut prendre des heures, des jours, des années ou même aucun temps du point de vue de ceux qui se trouvent dans les royaumes adjacents. Les fées considèrent les mortels qui bravent les orées comme des cibles légitimes de leurs farces et de leurs mauvais tours, qui ne sont pas toujours inoffensifs. Le plus grand danger qui menace les voyageurs dans les orées, cependant, est la présence des démons. Certaines de ces zones distordent tellement la réalité que des fissures donnant sur le Vide apparaissent, crachant des démons qui se retrouvent à leur tour pris au piège de ces sombres endroits. Un être féérique sait comment s’y retrouver dans les orées reliées au Royaume Caché d’où il vient et il n’est jamais soumis aux dangers environnementaux que doivent surmonter les autres créatures. S’il entre dans l’orée bordant un autre Royaume Caché que le sien, il effectue ses tests avec 1 avantage pour éviter ses dangers et ses périls. Les orées n’abritent pas que des fées et des démons. Les plus grands royaumes féériques se servent de spriggans pour garder ses passages cachés afin de se prémunir des intrus. Les spriggans étaient autrefois des fées qui se délectaient du mal qu’elles faisaient. Elles volaient les mortels et enlevaient leurs enfants. À cause de leur infamie, elles ont provoqué le courroux d’une grande fée qui les a transformées en créatures faites de bois et de vignes, des plantes animées massives qui sont contraintes de protéger les domaines de leur peuple. Les Royaumes Cachés des fées sont apparus après des siècles de violence qui ont débuté avec les génies, se sont poursuivis avec les trolls et se sont achevés avec les peuples mortels, plus particulièrement les nains. Chaque vie immortelle perdue a réduit le nombre des fées et quand leurs pertes ont été trop élevées, elles ont fui Urth. Les grandes fées ont fait appel à une magie issue des origines de la création. Elles s’en sont servie pour modeler de nouveaux mondes issus de leur imagination, des lieux cachés et sécurisés, des royaumes dans lesquels les fées pouvaient faire ce qu’elles désiraient. Puisque les fées ont créé les Royaumes Cachés pour en faire des refuges pour tous les êtres de leur espèce, elles protègent les accès à leurs domaines pour s’assurer que leurs ennemis ancestraux ne puissent plus leur poser de problèmes. C’est pour cette raison que trouver des points d’entrée vers les royaumes des fées est au-delà des capacités des gens ordinaires, même si les routes sont souvent parfaitement visibles. Accéder à un royaume féérique nécessite de traverser une orée. Une orée est aussi bien un lieu physique, tel qu’un domaine brumeux entre un Royaume Caché et le monde des mortels, qu’un objet qui permet le passage entre deux endroits. Il peut sembler étrange qu’une vieille botte puisse constituer une orée, mais puisque frotter la semelle trois fois dans le sens inverse des aiguilles d’une montre pourrait transporter quelqu’un du confort de sa chaise vers une sombre forêt, cette chausse est aussi significative que le mirage aperçu dans les profondeurs de la Désolation, qui dévoile une cité merveilleuse, mais hors d’atteinte. Quand une orée prend la forme d’un objet, ce dernier semble toujours des plus ordinaires, peut-être même un peu miteux, afin de s’assurer que le mortel qui le découvre ne se doute pas de son importance. Les objets qui servent d’orées ont tendance à être plus dangereux pour les fées puisqu’ils peuvent être déplacés d’un endroit à un autre. Une clef tordue, par exemple, peut être découverte coincée dans une serrure sur le flanc d’une mystérieuse tour blanche et quand on la tourne, elle peut ouvrir une porte menant à Alfheim. Mais cette clef peut être retirée et transportée ailleurs, à l’autre bout du monde, et tout de même permettre d’accéder à Alfheim. Heureusement pour les fées, les objets qui fonctionnent comme des orées sont rares et souvent protégés. Les orées les plus répandues sont des lieux qui occupent un espace sur le monde et qui ont été créés par la tension exercée par les Royaumes Cachés sur la réalité. Ces lieux sont facilement identifiables : des brumes enveloppant les arbres d’une ancienne forêt sylvestre, de la pluie tombant d’un ciel sans nuage ou une piste de montagne qui semble ne mener nulle part. La plupart des accès vers les Royaumes Cachés sont généralement soit fermés, soit restreints. Les accès fermés s’ouvrent dans certaines circonstances comme en prononçant des paroles mystiques, en présentant le symbole approprié ou en attendant la bonne heure de la journée ou le bon jour de l’année. Une fois ouvert, un accès le reste pendant 1d6 min avant de se refermer. Les accès restreints peuvent être empruntés par un groupe particulier de créatures ou certains objets. Par exemple, un accès peut ne laisser passer que des fées ou des créatures voyageant avec des fées. Un accès restreint bloque généralement les créatures ayant du fer sur elles ou au moins détruit le métal honni, qui disparaît tout simplement quand il traverse une orée vers un des Royaumes Cachés. Les Royaumes Cachés altèrent et déforment les lois de la nature en fonction des intentions de leurs créateurs et ils peuvent aussi être affectés par leur proximité avec le Vide. Un Royaume Caché peut avoir certaines caractéristiques communes avec des royaumes semblables du monde des mortels, mais ce vernis de normalité dissimule un environnement aussi imprévisible qu’étrange. Les Royaumes Cachés ont une taille variable, allant d’un petit espace, à peine plus grand qu’un placard à balai, jusqu’à un énorme domaine aussi grand qu’un continent. Dans un de ces royaumes, les lois qui gouvernent la réalité du monde des mortels ne s’appliquent pas forcément. Le ciel nocturne peut être constellé d’étoiles et de corps célestes différents, il peut s’agir d’un monde où l’été règne pour l’éternité, où les saisons ne changent jamais, ou il peut être peuplé d’animaux qui parlent comme les humains. Ou les trois à la fois ! Tout ce que l’on peut imaginer peut exister dans le domaine des fées. Certains Royaumes Cachés affectent certains objets ou phénomènes qui y sont introduits : la poudre noire ne brûle Les mortels sont confrontés à de nombreux dangers quand ils se rendent dans les royaumes des fées. L’un des plus insidieux est la maladie du dépérissement. Une créature peut l’attraper en buvant ou goûtant de la nourriture, en étant embrassée par une fée ou simplement en restant un peu trop longtemps dans cet univers féérique. La probabilité qu’un voyageur soit exposé à la maladie dépend de ses intentions et de la disposition des grandes fées à son égard. Ceux dont les objectifs s’opposent aux intérêts des fées peuvent y être confrontés constamment, tandis que ceux qui s’aventurent dans un Royaume Caché pour les aider peuvent ne jamais courir un tel danger. Quand une créature est exposée à la maladie du dépérissement, elle doit effectuer un test de Force avec 1 désavantage. Sur un succès, la créature est immunisée contre la maladie du dépérissement jusqu’à ce qu’elle termine un repos. En cas d’échec, elle est malade. Une créature ainsi malade est sujette aux effets d’une maladie mortelle (L’Ombre du Seigneur Démon, page 202), mais la maladie impose 1 désavantage supplémentaire aux tests de Force effectués pour s’en remettre. De plus, chaque échec impose 1 point de Folie à la victime en plus du malus de Santé. pas, les machines et les merveilles d’ingénierie ne fonctionnent pas ou les sorts peuvent avoir des effets imprévisibles et même dangereux. Dans les Royaumes Cachés les plus bizarres, des créatures dotées de pouvoirs magiques incroyablement puissants peuvent transformer leur environnement d’un simple effort de volonté. Elles peuvent faire en sorte que les arbres et la végétation s’écartent de leur passage, soulever ou abaisser la terre, modifier le cours d’un fleuve et refaçonner leur environnement comme elles le souhaitent en réussissant un test d’Intellect ou de Volonté. La créature effectue son jet avec un nombre de désavantages égal à 5 sa valeur de Puissance. En cas de succès, elle modifie son environnement jusqu’à portée moyenne. En cas d’échec, elle encaisse 1d3 points de Folie et ne peut plus tenter cette action tant qu’elle ne s’est pas reposée. Le MJ décide de toutes les conséquences liées à ces modifications et peut, si cela est nécessaire, demander des tests pour éviter un terrain dangereux tout en gérant les éventuels dégâts avec le tableau Dégâts de référence (L’Ombre du Seigneur Démon, page 181). Même le passage du temps, ou tout du moins la perception qu’en a un individu, est sujet aux caprices des créateurs des Royaumes Cachés. Une distorsion dans le flux du temps peut être remarquée par une créature à chaque fois qu’elle passe un peu de temps dans un de ces royaumes et qu’elle retourne d’où elle venait (généralement le monde des mortels). Dans certains Royaumes Cachés, cet effet est trop limité pour être perçu, la différence de temps passé dans le royaume féérique étant d’à peine quelques secondes par rapport à celui qui s’est écoulé sur le monde des mortels. Dans d’autres royaumes, la distorsion temporelle est significative. Par exemple, pour chaque heure passée dans le royaume, un mois s’est écoulé dans le monde des mortels, ou bien chaque heure passée dans le premier correspond à une minute dans le second. Les distorsions temporelles de cette nature peuvent poser un gros problème pour la gestion d’une campagne. C’est pour cette raison que ces effets ne doivent être pris en compte en jeu que si tout le monde est d’accord et tant que cela est cohérent avec le récit que veut raconter le MJ. ANIMAL PARLANT Intellect +1d6 Langue. Si l’animal à une valeur d’Intellect d’au moins 8, il peut parler l’elfique. S’il a une valeur d’Intellect d’au moins 10, il peut parler une langue supplémentaire de son choix. Les animaux des Royaumes Cachés sont souvent plus intelligents que ceux du monde des mortels et certains sont même capables de parler. Appliquez les modifications suivantes aux animaux rencontrés dans ces lieux. Les animaux parlants ont une personnalité correspondant à leur nature. Un lapin qui parle, par exemple, a tendance à agir nerveusement et furtivement, tandis qu’un chat parlant peut être arrogant ou cruel.",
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
    "effet": "Vous prenez la forme d’un nuage de fumée noire, puis vous déplacez d’un nombre de mètres égal à deux fois votre Vitesse. Sous forme de nuage, vous êtes immunisé aux dégâts, quelles que soient leurs sources, vos déplacements ne déclenchent aucune attaque gratuite et vous pouvez traverser les espaces occupés par d’autres créatures et franchir les ouvertures par lesquelles l’air peut passer. Quand vous arrêtez de vous déplacer, vous reprenez votre forme normale dans l’espace que vous occupez et les espaces dégagés dans un rayon de 1 m autour de vous deviennent partiellement obscurcis pendant un round ou jusqu’à dispersion par le vent. Aucune tradition n’appartient à l’Enfer. Le potentiel de nuisance à l’encontre de l’âme réside dans toute magie, les sorts décrits ici s’ajoutent donc aux traditions existantes. Plusieurs décrivent des effets magiques provenant de l’Enfer ou représentent certaines formes de magie que des mortels ont pu acquérir en négociant avec des diables ou en étudiant des grimoires blasphématoires.",
    "declenche": "Vous pouvez utiliser une action déclenchée à votre tour pour lancer ce sort. Le cas échéant, vous vous déplacez à la place vers un espace dégagé dans votre champ de vision à une distance maximale en mètres égale à votre Vitesse.",
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": {
      "rayonM": 1,
      "familles": [
        "tenebres"
      ],
      "suit": true
    },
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
    "effet": "Vous injectez de la puissance magique dans le cercle qui dure jusqu’à la fin du sort ou jusqu’à ce que quelqu’un le brise en posant quelque chose dessus pour le recouvrir ou en l’effaçant, même partiellement. Le diagramme empêche toute créature située à l’intérieur de sortir de la zone qu’il couvre, d’attaquer des créatures à l’extérieur de la zone ou d’utiliser la magie sur quoi que ce soit à l’extérieur de la zone. TROU VERS LE ROYAUME",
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
    "id": "sec-spiritualisme-des-morts",
    "nom": "Des morts",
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
    "id": "sec-illusion-desir-du-c-ur",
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
