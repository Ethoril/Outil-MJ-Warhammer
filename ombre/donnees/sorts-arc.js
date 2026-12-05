// Fichier généré par `node tools/ombre/extraire-sorts-supplements.mjs ARC` — ne pas éditer à la main.
// Sorts de Arcanes du Seigneur Démon (ARC) de L'Ombre du Seigneur Démon, extraits de OSD_08_Arcanes_du_Seigneur_Demon_web_v0.txt
// (62 sorts, p. 13-133 ; page imprimée = page PDF - 2).
export const SORTS_ARC = Object.freeze([
  {
    "id": "arc-combat-canaliser-la-demence",
    "nom": "Canaliser la démence",
    "tradition": "combat",
    "voie": null,
    "type": "utilitaire",
    "rang": 2,
    "conditions": null,
    "cible": null,
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Après l’attaque, vous cumulez un nombre de points de Folie égal à 2d6+ votre Puissance. Si vous devenez Dément à cause de ce cumul de Folie, vous souffrez de Démence du combat (OSD p. 22), vous effectuez vos jets d’attaque avec 1 avantage, vos attaques avec une arme infligent 1d6 dégâts supplémentaires et vous gagnez un bonus de +5 en Santé jusqu’à la fin de cette période de démence.",
    "declenche": "Vous pouvez utiliser une action déclenchée à votre tour pour lancer ce sort. Pour lancer ce sort, vous portez une attaque avec une arme. Vous effectuez le jet d’attaque avec 1 avantage et pouvez utiliser l’Intellect au lieu de votre attribut d’attaque normal.",
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "ARC",
      "page": 13
    }
  },
  {
    "id": "arc-combat-parade-sournoise",
    "nom": "Parade sournoise",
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
    "effet": "Vous imposez 1 désavantage aux jets d’attaque des créatures que vous pouvez voir et qui vous attaquent.",
    "declenche": "Quand une créature que vous pouvez voir obtient un succès lors d’une attaque contre vous effectuée avec une arme, vous pouvez utiliser une action déclenchée pour lancer ce sort. Vous transformez le succès en échec et le sort se termine.",
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "ARC",
      "page": 13
    }
  },
  {
    "id": "arc-combat-frappe-impressionnante",
    "nom": "Frappe impressionnante",
    "tradition": "combat",
    "voie": null,
    "type": "attaque",
    "rang": 2,
    "conditions": null,
    "cible": null,
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Pour lancer ce sort, vous portez une attaque avec une arme. Vous effectuez le jet d’attaque avec 1 avantage et pouvez utiliser l’Intellect au lieu de votre attribut d’attaque normal. Sur un succès, la cible subit 2d6 dégâts supplémentaires, est projetée à 2d6 mètres de vous et tombe à terre à la fin de son déplacement",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "ARC",
      "page": 14
    }
  },
  {
    "id": "arc-combat-impulsion-de-combat",
    "nom": "Impulsion de combat",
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
    "effet": "Pour lancer ce sort, vous portez une attaque avec une arme. Vous effectuez le jet d’attaque avec 2 avantages et pouvez utiliser l’Intellect au lieu de votre attribut d’attaque normal. Chaque fois que vous obtenez un succès à un jet d’attaque, le sort vous octroie 1 avantage supplémentaire aux jets d’attaque jusqu’à la fin de la durée du sort.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "ARC",
      "page": 14
    }
  },
  {
    "id": "arc-combat-rire-des-dieux-sombres",
    "nom": "Rire des dieux sombres",
    "tradition": "combat",
    "voie": null,
    "type": "attaque",
    "rang": 5,
    "conditions": null,
    "cible": "Vous et chaque créature à portée moyenne qui peut vous entendre",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "En rejetant votre tête en arrière et en riant comme un dément, vous cumulez 1d3 Folie. Puis, chaque cible effectue une attaque avec une arme de mêlée contre une créature déterminée aléatoirement. Si une cible n’a aucune créature à attaquer, à la place elle cumule 1d3 Folie.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "ARC",
      "page": 14
    }
  },
  {
    "id": "arc-divination-revelation-sanglante",
    "nom": "Révélation sanglante",
    "tradition": "divination",
    "voie": null,
    "type": "utilitaire",
    "rang": 2,
    "conditions": "Vous devez avoir une arme tranchante.",
    "cible": "Une créature vivante et vulnérable à portée de votre allonge",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Décrivez un événement qui se produira dans la semaine à venir, par exemple le moment où le dragon va se réveiller et attaquer, ou le moment où les armées trolls descendront des Crocs de dragon. Vous tuez la cible et lui videz les entrailles pour y trouver des réponses. Si vous vous concentrez sur les viscères pendant 1 min et que vous vous exprimez dans une langue que connaît la cible, vous pouvez poser jusqu’à trois questions au MJ au sujet de l’événement décrit. Pour chaque question, le MJ doit pouvoir répondre par oui et par non, et il doit y répondre en toute sincérité. Si la question n’est pas formulée correctement ou si le MJ ne sait tout simplement pas, vous obtenez une réponse négative et elle compte dans le nombre de questions posées.",
    "declenche": null,
    "sacrifice": "Vous pouvez dépenser une utilisation de ce sort pour lancer un sort de la tradition de la Divination de rang 2 ou moins que vous avez appris.",
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "ARC",
      "page": 14
    }
  },
  {
    "id": "arc-eau-cage-de-glace",
    "nom": "Cage de glace",
    "tradition": "eau",
    "voie": null,
    "type": "attaque",
    "rang": 2,
    "conditions": null,
    "cible": "Une créature de Gabarit 1 ou inférieur jusqu’à portée moyenne.",
    "zone": null,
    "duree": "1 min ; voir l’effet",
    "dureeNorm": {
      "type": "autre",
      "texte": "1 min ; voir l’effet"
    },
    "effet": "Une cage de glace se forme autour de la zone ciblée. Elle reste jusqu’à la fin de la durée du sort ou jusqu’à ce qu’elle soit détruite. La cage à une Défense de 5, 20 en Santé et le feu lui inflige doubles dégâts. Faites un jet d’attaque de Volonté contre l’Agilité de la cible. En cas de succès, vous piégez la cible à l’intérieur de la cage. En cas d’échec, la cible se déplace de 1 m dans la direction de son choix. Tant que la cage existe, à la fin de chaque round, chaque créature située à 1 m ou moins d’elle doit obtenir un succès à un test de Force ou subir 1d6 dégâts de froid à cause du froid intense qui en émane.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "ARC",
      "page": 14
    }
  },
  {
    "id": "arc-eau-echardes-de-glace",
    "nom": "Échardes de glace",
    "tradition": "eau",
    "voie": null,
    "type": "attaque",
    "rang": 3,
    "conditions": null,
    "cible": null,
    "zone": null,
    "duree": "1 h ou jusqu’à ce que la dernière écharde soit utilisée ; voir la description de l’effet",
    "dureeNorm": {
      "type": "autre",
      "texte": "1 h ou jusqu’à ce que la dernière écharde soit utilisée ; voir la description de l’effet"
    },
    "effet": "Cinq échardes de glace brillantes apparaissent dans les airs autour de vous et y restent pendant la durée du sort. Si vous subissez des dégâts de feu, le sort cesse immédiatement. Quand vous lancez le sort, et en tant qu’action ou action déclenchée pendant votre tour, vous projetez une des échardes sur une créature ou un objet à portée courte. Chaque fois, effectuez un jet d’attaque de Volonté avec 1 avantage contre l’Agilité de la cible. En cas de succès, l’écharde touche la cible qui subit 3d6 dégâts.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": "La cible subit 1d6 dégâts supplémentaires.",
    "aura": null,
    "source": {
      "livre": "ARC",
      "page": 14
    }
  },
  {
    "id": "arc-interdit-source-d-eitr",
    "nom": "Source d’eitr",
    "tradition": "interdit",
    "voie": null,
    "type": "utilitaire",
    "rang": 3,
    "conditions": null,
    "cible": "Un endroit par terre jusqu’à portée courte",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Un épais fluide doré suinte du point désigné pour se répandre en une flaque de 3 m de rayon qui se dissipe à la fin du round. Le fluide commence immédiatement à bouillonner tandis qu’au moins une créature s’en extrait. Lancez un 3d6 et consultez le tableau suivant pour savoir ce qui en sort. 3d6 3 4–5 6–8 9–12 13–15 16–17 18 Monstre généré 1 grand monstre 1d3 monstres moyens 1d6 petits monstres 2d6 très petits monstres 1d6 monstres moyens 1d3 grands monstres 1 énorme monstre Un monstre qui émerge du bassin reste jusqu’à ce qu’il soit détruit et peut agir immédiatement, généralement en attaquant la créature la plus proche de lui, y compris les autres monstres créés par ce sort. De plus, chaque monstre effectue ses jets d’attaque avec 1 avantage, et ses attaques infligent 1d6 dégâts supplémentaires.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "ARC",
      "page": 14
    }
  },
  {
    "id": "arc-malediction-revelation-de-la-fatalite",
    "nom": "Révélation de la fatalité",
    "tradition": "malediction",
    "voie": null,
    "type": "attaque",
    "rang": 1,
    "conditions": null,
    "cible": "Une créature à portée courte qui peut vous entendre",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Vous révélez à une cible son funeste destin. Effectuez un jet d’attaque d’Intellect contre la Volonté de la cible. En cas de succès, la cible est maudite jusqu’à ce que vous terminiez une période de repos ou que vous utilisez une action pour lever la malédiction. Tant qu’elle est ainsi maudite, chaque fois que la cible obtient un échec à un jet d’attaque ou à un test, pendant 1 round, cela accorde 1 avantage aux jets d’attaque de toutes les créatures qui l’attaquent. Une fois la malédiction levée, la cible ne se souvient plus du funeste destin qui lui a été révélé.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "ARC",
      "page": 14
    }
  },
  {
    "id": "arc-malediction-furie-sanguinaire",
    "nom": "Furie sanguinaire",
    "tradition": "malediction",
    "voie": null,
    "type": "attaque",
    "rang": 3,
    "conditions": null,
    "cible": "Une créature à portée moyenne",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "La cible ressent une intense colère qui grandit en elle. Effectuez un jet d’attaque d’Intellect contre la Volonté de la cible. En cas de succès, la cible est maudite pendant 1 h ou jusque ce que vous utilisiez une action pour lever la malédiction. Tant qu’elle est ainsi maudite, la cible doit utiliser une action à chaque round soit pour attaquer avec une arme, soit pour charger si aucune cible n’est à portée d’un tir ou d’une attaque au corps à corps. La cible effectue ce jet d’attaque avec 1 désavantage, mais elle inflige 1d6 dégâts supplémentaires. La malédiction empêche la victime de choisir les cibles de ses attaques. Elle doit toujours attaquer la créature la plus proche d’elle, en la déterminant aléatoirement s’il y a plusieurs choix possibles.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "ARC",
      "page": 14
    }
  },
  {
    "id": "arc-spiritualisme-esprit-du-guerrier",
    "nom": "Esprit du guerrier",
    "tradition": "spiritualisme",
    "voie": null,
    "type": "utilitaire",
    "rang": 2,
    "conditions": null,
    "cible": "Une créature à portée courte que vous pouvez voir",
    "zone": null,
    "duree": "1 min",
    "dureeNorm": {
      "type": "minutes",
      "n": 1
    },
    "effet": "Un guerrier fantomatique apparaît près de la cible et se confond avec elle pendant la durée du sort. Jusqu’à la fin du sort, l’esprit accorde à la cible 1 avantage aux jets d’attaque effectués avec des armes, et ces attaques infligent 1d6 dégâts supplémentaires. De plus, la cible ne peut pas être effrayée.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "ARC",
      "page": 15
    }
  },
  {
    "id": "arc-spiritualisme-appel-des-einherjar",
    "nom": "Appel des einherjar",
    "tradition": "spiritualisme",
    "voie": null,
    "type": "utilitaire",
    "rang": 5,
    "conditions": "Vous devez tenir une corne d’une valeur d’au moins 1 co.",
    "cible": null,
    "zone": "Un cône jusqu’à 10 m de long ayant pour origine un point à votre portée.",
    "duree": "1 min",
    "dureeNorm": {
      "type": "minutes",
      "n": 1
    },
    "effet": "Vous soufflez dans la corne, et 1d3 +1 einherjar apparaissent dans des espaces dégagés de votre choix à l’intérieur de la zone d’effet. Les einherjar sont amicaux envers vous et peuvent agir immédiatement, et chaque fois que vous jouerez votre tour. Quand le sort se termine, les einherjar disparaissent.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "ARC",
      "page": 15
    }
  },
  {
    "id": "arc-spiritualisme-appel-du-grand-corbeau",
    "nom": "Appel du grand corbeau",
    "tradition": "spiritualisme",
    "voie": null,
    "type": "utilitaire",
    "rang": 6,
    "conditions": null,
    "cible": "Un cube de 12 m d’arête, ayant pour origine un point situé au maximum à portée longue.",
    "zone": null,
    "duree": "4 h",
    "dureeNorm": {
      "type": "heures",
      "n": 4
    },
    "effet": "À la fin du round au cours duquel vous avez lancé le sort, un grand corbeau (comme un roc) apparaît dans la zone. Quand il apparaît, effectuez un jet d’attaque de Volonté contre sa Volonté. En cas de réussite, le grand corbeau est contraint pendant la durée de l’effet. En cas d’échec, il peut se montrer hostile envers vous.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "ARC",
      "page": 15
    }
  },
  {
    "id": "arc-primordiale-appel-de-destriers-volants",
    "nom": "Appel de destriers volants",
    "tradition": "primordiale",
    "voie": null,
    "type": "utilitaire",
    "rang": 5,
    "conditions": null,
    "cible": null,
    "zone": "Un cercle au sol avec un rayon de 10 m centré sur un point jusqu’à portée courte",
    "duree": "8 h ; voir l’effet",
    "dureeNorm": {
      "type": "autre",
      "texte": "8 h ; voir l’effet"
    },
    "effet": "Une minute après avoir lancé ce sort, six chevaux ailés apparaissent au sol dans la zone désignée. Ils restent pendant la durée du sort ou jusqu’à ce qu’ils soient neutralisés, puis ils disparaissent. Un cheval ailé est contraint par quiconque le monte, et tant qu’il est monté.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "ARC",
      "page": 15
    }
  },
  {
    "id": "arc-runique-rune-d-impact",
    "nom": "Rune d’impact",
    "tradition": "runique",
    "voie": null,
    "type": "utilitaire",
    "rang": 1,
    "conditions": null,
    "cible": "Une arme à portée",
    "zone": null,
    "duree": "1 min",
    "dureeNorm": {
      "type": "minutes",
      "n": 1
    },
    "effet": "Vous inscrivez une rune scintillante sur la cible. Elle y demeure pendant la durée du sort. Lorsqu’une créature attaque avec l’arme ciblée, et que le total du jet d’attaque est égal ou supérieur à 20 et dépasse le seuil de difficulté d’au moins 5, l’attaque inflige 1d6 dégâts supplémentaires.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "ARC",
      "page": 15
    }
  },
  {
    "id": "arc-runique-rune-de-penetration",
    "nom": "Rune de pénétration",
    "tradition": "runique",
    "voie": null,
    "type": "utilitaire",
    "rang": 1,
    "conditions": null,
    "cible": "Une arme à portée",
    "zone": null,
    "duree": "1 min",
    "dureeNorm": {
      "type": "minutes",
      "n": 1
    },
    "effet": "Vous inscrivez une rune scintillante sur la cible. Elle y demeure pendant la durée du sort. La rune octroie 2 avantages aux jets d’attaque effectués en utilisant l’arme ciblée contre des créatures en armure.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "ARC",
      "page": 15
    }
  },
  {
    "id": "arc-runique-rune-de-glace",
    "nom": "Rune de glace",
    "tradition": "runique",
    "voie": null,
    "type": "utilitaire",
    "rang": 2,
    "conditions": null,
    "cible": "Une arme à portée",
    "zone": null,
    "duree": "1 h",
    "dureeNorm": {
      "type": "heures",
      "n": 1
    },
    "effet": "Vous touchez une cible. Si vous vous concentrez pendant 1 min, tout en traçant la rune de glace sur elle, la rune apparaît dans un éclair de lumière blanche et reste pour la durée du sort. Jusqu’à ce que la rune disparaisse, l’atmosphère autour de la cible devient glaciale et les attaques avec l’arme ciblée infligent 1d6 dégâts supplémentaires. De plus, lorsqu’une créature attaque avec l’arme ciblée et que le total du jet est de 20 ou plus et surpasse d’au moins 5 le seuil de difficulté, la cible de l’attaque doit réussir un test de Force ou être immobilisée pendant 1 min.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "ARC",
      "page": 15
    }
  },
  {
    "id": "arc-runique-rune-de-vitalite",
    "nom": "Rune de vitalité",
    "tradition": "runique",
    "voie": null,
    "type": "utilitaire",
    "rang": 4,
    "conditions": null,
    "cible": "Une créature vivante à portée de votre allonge",
    "zone": null,
    "duree": "1 h",
    "dureeNorm": {
      "type": "heures",
      "n": 1
    },
    "effet": "Vous touchez la cible et faites apparaître à cet endroit une rune scintillante. Pendant toute la durée du sort, chaque fois que la cible est blessée, à la fin du round, elle soigne autant de dégâts que la moitié de sa valeur de guérison. Au sud de la Mosaïque et du Royaume des Crânes s’étend une bande de terre connue sous le nom des terres Gelées. Soumises à un hiver éternel, l’environnement y est aussi hostile envers les voyageurs et les natifs que les étranges et monstrueuses créatures qui y vivent. En journée, le soleil réchauffe à peine les cœurs et ne fait guère monter la température au-dessus de zéro. Sa lumière, quand elle parvient à traverser l’épaisse couche de nuages, est froide et aveuglante. La nuit, la température s’effondre, et dans l’obscurité des choses sortent de leur sommeil pour se remettre en quête de sang chaud et de chair fraîche. Ce sont les terres Gelées : une étendue de plaines rocailleuses balayées par des vents hurlants, dominées par d’immenses falaises et couvertes de glace et de neige. Cette région n’a jamais suscité l’intérêt des peuples du nord. Elle est trop désolée, trop froide et trop dangereuse pour que cela vaille la peine de tenter de s’y installer. Même les barons brigands et les rois autoproclamés qui se disputent et se forgent des nations dans la Mosaïque considèrent que ce domaine situé au-delà de leur territoire déchiré par la guerre n’a aucune valeur. Quant à la Sombre Dame, isolée dans sa tour d’ossements et entourée de ses armées de morts, personne ne sait vraiment ce qu’elle veut. Même le Roi-Sorcier n’a jamais songé à annexer ces terres et à les rallier à son sinistre royaume. La seule fois où un effort a été entrepris pour conquérir les terres Gelées, c’est au cours du premier siècle de l’Empire, lorsque l’empereur a déchaîné toute la colère de sa nation contre les haïssables jotuns. Et même alors, le souverain aurait pu continuer à tolérer les raids si un guerrier jotun audacieux, Varg Vileson, n’avait pas remonté la rivière Rouge avec un petit groupe de navires pour mener une attaque dans le Bas-Pays, loin à l’intérieur des terres, avant de battre en retraite. Il avait laissé sur son passage les sinistres vestiges de villages incendiés et de corps mutilés. Mais les milliers de victimes dont il était responsable n’étaient rien comparé à la mort du fils de l’Empereur. L’héritier de trône parcourait la campagne et a été massacré alors qu’il tentait de rassembler des troupes contre les envahisseurs. Cette manœuvre audacieuse a eu pour effet de soulever l’Empire tout entier contre les jotuns et leur morne nation. Toutes les forces de la nation ont été mobilisées, et un millier de navires ont fait voile vers le sud pour se venger du Blötland et mettre un terme au fléau des jotuns. L’empereur savait qu’il ne pourrait pas tenir ces terres et, en l’espace d’une génération, les dernières forces impériales se sont retirées, abandonnant les Jotuns au sort que leurs dieux leur avaient réservé.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "ARC",
      "page": 15
    }
  },
  {
    "id": "arc-celeste-invoquer-l-etoile-errante",
    "nom": "Invoquer l’étoile errante",
    "tradition": "celeste",
    "voie": null,
    "type": "attaque",
    "rang": 1,
    "conditions": "Vous devez avoir le talent Folle dévotion et appartenir au culte des Chercheurs de l’Étoile Errante",
    "cible": null,
    "zone": "Une sphère de 3 m de rayon centrée sur un point jusqu’à portée courte",
    "duree": "1 min",
    "dureeNorm": {
      "type": "minutes",
      "n": 1
    },
    "effet": "Une lugubre lumière rouge envahit la zone d’effet pendant toute la durée du sort. Quand la lumière apparaît puis à la fin de chaque round jusqu’à la fin du sort, chaque créature dans la zone doit effectuer un test de Volonté. En cas d’échec, la créature subit 1d3 points de dégâts à cause de la lumière brûlante et est effrayée pendant 1 round. À la fin de chaque round pendant la durée du sort, lancez 1d6. Sur un résultat de 1, la sphère se déplace de 1d6 m vers vous. Sur un résultat de 2 à 5, la sphère se déplace d’un nombre de mètres égal au résultat obtenu dans une direction déterminée aléatoirement. Sur un résultat de 6, la sphère se déplace de 6 m dans la direction de votre choix.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "ARC",
      "page": 82
    }
  },
  {
    "id": "arc-alchimie-flasque-de-fer",
    "nom": "Flasque de fer",
    "tradition": "alchimie",
    "voie": null,
    "type": "utilitaire",
    "rang": 5,
    "conditions": "Vous devez avoir au moins 3 Corruption et une trousse d’alchimiste",
    "cible": "Une flasque en fer (d’une valeur de 1 co) que vous pouvez tenir d’une main",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Chaque fois que vous lancez ce sort, choisissez l’un des effets suivants : Préparation de la flasque. Vous devez vous concentrer pendant 1 h, durée pendant laquelle vous utilisez votre kit d’alchimiste pour travailler sur le récipient. Quand vous avez terminé, vous pouvez utiliser la bouteille pour les autres effets de ce sort. Capture de démon. Pour cet effet, vous devez avoir une flasque préparée. Effectuez un jet d’attaque d’Intellect contre la Volonté d’un démon à portée courte. En cas de succès, le démon perd sa forme physique pour devenir une essence fumeuse qui s’écoule dans la bouteille, où elle reste jusqu’à ce qu’elle soit libérée. En tant qu’activité mineure, vous pouvez libérer le démon contenu dans la bouteille et le faire apparaître dans un espace de son choix à portée courte. La flasque ne peut contenir qu’un seul démon à la fois. Soumettre un démon en bouteille. Pour cet effet, vous devez avoir une flasque préparée. Effectuez un jet d’attaque d’Intellect contre la Volonté d’un démon à portée courte qui se trouvait dans votre flasque de fer à n’importe quel moment depuis votre dernière période de repos. En cas de succès, le démon est contraint pendant 1 min. En cas d’échec, la bouteille se brise et le démon n’y est plus lié.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "ARC",
      "page": 82
    }
  },
  {
    "id": "arc-alteration-regression",
    "nom": "Régression",
    "tradition": "alteration",
    "voie": null,
    "type": "attaque",
    "rang": 4,
    "conditions": "Vous devez avoir au moins 1 en Corruption",
    "cible": "Une créature à portée de votre allonge",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Faites un jet d’attaque de Volonté contre l’Agilité de la cible. En cas de succès, vous touchez la cible qui devient étourdie pendant 1 round. Quand cette affliction se termine, la cible doit effectuer un test de Force. Si elle a 15 en Santé ou moins, ce test échoue automatiquement. Si elle a au moins 30 en Santé, la cible effectue le jet avec 1 avantage. En cas d’échec, la cible subit une transformation atroce qui dure pendant 1 min. Toute créature qui voit cette transformation, ainsi que la cible transformée, doit réussir un jet de Volonté avec 1 désavantage ou cumuler 1 Folie. Une cible transformée par ce sort gagne un bonus de +1d3 en Force, un bonus de +3d6 en Santé et un bonus de +2 en Vitesse. Son intellect tombe à 5 et elle ne peut utiliser d’actions que pour attaquer avec une arme ou charger jusqu’à ce que le sort prenne fin. La cible peut choisir de rater ce test.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "ARC",
      "page": 82
    }
  },
  {
    "id": "arc-alchimie-creation-d-objets-de-l-interdit",
    "nom": "Création d’objets de l’interdit",
    "tradition": "alchimie",
    "voie": null,
    "type": "utilitaire",
    "rang": 2,
    "conditions": "Vous devez avoir au moins 1 Corruption et une trousse d’alchimiste",
    "cible": "Des ingrédients spéciaux à portée de main d’une valeur égale à la moitié du prix de l’objet de l’Interdit que vous voulez fabriquer",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Choisissez un objet de l’Interdit (voir chapitre 3 du Compagnon du Seigneur Démon pour quelques exemples) qui n’est pas une créature vivante, telle que l’azeen, ou dont le prix n’excède pas 5 co. Vous devez vous concentrer pendant 1 h, durée pendant laquelle vous utilisez votre kit d’alchimiste pour préparer et assembler les ingrédients spéciaux",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "ARC",
      "page": 82
    }
  },
  {
    "id": "arc-combat-invoquer-le-roi-squelette",
    "nom": "Invoquer le roi squelette",
    "tradition": "combat",
    "voie": null,
    "type": "attaque",
    "rang": 1,
    "conditions": "Vous devez avoir le talent",
    "cible": null,
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Folle dévotion et appartenir au culte des Ravageurs du Roi Squelette",
    "declenche": "Vous lancez ce sort en utilisant une action déclenchée quand une créature que vous pouvez voir à portée courte est neutralisée. Vous vous déplacez jusqu’à votre Vitesse et effectuez une attaque avec une arme à n’importe quel moment de votre déplacement. Vous effectuez le jet d’attaque avec 1 avantage.",
    "sacrifice": "Vous pouvez dépenser une utilisation de ce sort pour lancer attaque amplifiée, de la tradition du Combat.",
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "ARC",
      "page": 82
    }
  },
  {
    "id": "arc-demonologie-lier-un-demon",
    "nom": "Lier un démon",
    "tradition": "demonologie",
    "voie": null,
    "type": "attaque",
    "rang": 3,
    "conditions": "Vous devez tenir dans une main un objet qui vaut au moins 1 co",
    "cible": "Un démon que vous pouvez voir jusqu’à portée courte",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Vous brandissez l’objet vers la cible et subissez 1d6+1 dégâts. Effectuez un jet d’attaque d’Intellect contre la Volonté de la cible. Si cette dernière a un Gabarit inférieur ou égal à 1/2, vous faites le jet d’attaque avec 1 avantage. Par point de Gabarit du démon supérieur à 1, vous effectuez ce jet avec 1 désavantage. En cas de succès, le démon perd sa forme physique. Il se dissout dans l’espace qu’il occupait et son essence s’infiltre dans l’objet que vous avez brandi, où elle reste jusqu’à ce que l’objet soit détruit. Quand l’essence du démon entre dans l’objet, lancez 1d6. Sur un résultat de 1, l’objet gagne une propriété spéciale, déterminée en effectuant un jet sur le tableau des Propriétés des objets démoniaques dans le chapitre 4. Sur un résultat de 2 à 5, l’objet gagne une Propriété d’objet enchanté déterminée aléatoirement (OSD p. 210). Sur un résultat de 6, l’objet gagne 1d3 Propriétés d’objet enchanté déterminées aléatoirement. Quelles que soient les propriétés que l’objet acquiert, il est corrompu, et toute créature qui le touche doit réussir un test de Volonté ou cumuler 1 Corruption. Une fois qu’une créature a cumulé de la Corruption de cette manière, elle ne risque plus d’en cumuler à cause de cet objet. Si l’objet est détruit, le démon auquel il est lié apparaît dans un nouveau corps dans un espace dégagé au choix du MJ, à portée courte de l’objet.",
    "declenche": null,
    "sacrifice": "Avec une action, vous pouvez dépenser une utilisation de ce sort pour lancer le sort appel d’un démon inférieur de la tradition de la Démonologie.",
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "ARC",
      "page": 83
    }
  },
  {
    "id": "arc-demonologie-benediction-demoniaque",
    "nom": "Bénédiction démoniaque",
    "tradition": "demonologie",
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
    "effet": "Subissez 1d6 + 1 dégâts. Vous gagnez un talent démoniaque déterminé aléatoirement (voir chapitre 4) pendant toute la durée du sort. Si vous choisissez de cumuler 1 Corruption quand vous lancez ce sort, mais avant d’avoir déterminé le talent, la durée passe à 1 h.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "ARC",
      "page": 83
    }
  },
  {
    "id": "arc-demonologie-faire-jaillir-le-cri-de-l-ame",
    "nom": "Faire jaillir le cri de l’âme",
    "tradition": "demonologie",
    "voie": null,
    "type": "attaque",
    "rang": 5,
    "conditions": null,
    "cible": "Une créature vivante et mortelle jusqu’à portée courte",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Subissez 2d6 dégâts. Une vrille de ténèbres magiques part du centre de votre front et se dirige vers la cible. Effectuez un jet d’attaque d’Intellect contre la Volonté de la cible. Si la cible a au moins 6 en Corruption, vous faites le jet d’attaque avec 1 avantage. Si sa Santé est égale ou supérieure à 30, faites le jet d’attaque avec 1 désavantage. En cas de succès, la cible est stupéfaite tant que vous vous concentrez et pendant tout ce temps elle hurle. Si vous vous concentrez pendant 1 min, la cible meurt et vous lui arrachez son âme qui devient immédiatement une ombre. Si vous choisissez de cumuler 1 Corruption, l’ombre est contrainte pendant 1 h ou jusqu’à ce qu’elle soit neutralisée.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": "La cible meurt et vous arrachez son âme comme cela est décrit dans l’effet.",
    "aura": null,
    "source": {
      "livre": "ARC",
      "page": 83
    }
  },
  {
    "id": "arc-destruction-invoquer-l-innommable",
    "nom": "Invoquer l’innommable",
    "tradition": "destruction",
    "voie": null,
    "type": "attaque",
    "rang": 1,
    "conditions": "Vous devez avoir le talent Folle dévotion et appartenir au culte des Innommables",
    "cible": null,
    "zone": null,
    "duree": "1 min",
    "dureeNorm": {
      "type": "minutes",
      "n": 1
    },
    "effet": "Subissez 2 dégâts. Une impulsion de force destructrice jaillit de vous lorsque vous lancez le sort et à la fin de chaque round jusqu’à ce que le sort prenne fin. L’impulsion s’étend à partir d’un point de votre espace dans un rayon de 1d6 m et vous inflige 1 dégât ainsi que 1d6 dégâts à tout ce qui se trouve dans la zone. Chaque créature dans la zone d’effet peut effectuer un test d’Agilité ; elle ne subit que la moitié des dégâts en cas de réussite.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "ARC",
      "page": 83
    }
  },
  {
    "id": "arc-feerie-ecorchement",
    "nom": "Écorchement",
    "tradition": "feerie",
    "voie": null,
    "type": "attaque",
    "rang": 5,
    "conditions": "Vous devez avoir au moins 1 en Corruption",
    "cible": "Une créature vivante dont le corps est entièrement recouvert de peau",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Effectuez un jet d’attaque d’Intellect contre la Force de la cible. Si sa Santé est égale ou inférieure à 20, vous réussissez automatiquement. Si sa Santé est égale ou supérieure à 40, faites le jet d’attaque avec 1 désavantage. En cas de succès, la peau de la cible s’arrache à son corps et elle devient un écorché. La cible ne conserve aucune de ses statistiques d’origine.",
    "declenche": null,
    "sacrifice": "Vous pouvez dépenser une utilisation de ce sort pour lancer le sort hallucination, de la tradition de la Féérie.",
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "ARC",
      "page": 83
    }
  },
  {
    "id": "arc-interdit-invocation-du-prince-etincelant",
    "nom": "Invocation du prince étincelant",
    "tradition": "interdit",
    "voie": null,
    "type": "utilitaire",
    "rang": 1,
    "conditions": "Vous devez avoir le talent Folle dévotion et appartenir au culte des philosophes du Prince étincelant",
    "cible": null,
    "zone": null,
    "duree": "1 min",
    "dureeNorm": {
      "type": "minutes",
      "n": 1
    },
    "effet": "Vous subissez 1d6 dégâts en vous arrachant la chair puis, pendant la durée du sort, vous ne subissez plus que la moitié des dégâts qu’on vous inflige. Chaque fois que vous subissez des dégâts après les dégâts initiaux, vous devez obtenir un succès à un test de Volonté ou cumuler 1 Folie.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "ARC",
      "page": 83
    }
  },
  {
    "id": "arc-interdit-invocation-de-la-mere-des-monstres",
    "nom": "Invocation de la mère des monstres",
    "tradition": "interdit",
    "voie": null,
    "type": "utilitaire",
    "rang": 1,
    "conditions": "Vous devez avoir le talent Folle dévotion et appartenir au culte des Enfants de la Mère",
    "cible": null,
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Votre ventre gonfle puis se déchire pour donner naissance à un petit monstre qui a le trait terrifiant. Vous subissez des dégâts égaux à votre vitesse de guérison et êtes étourdi pendant 1 min ou jusqu’à ce que le monstre auquel vous avez donné naissance soit neutralisé. Vous contrôlez le monstre et, à chaque tour, décidez comment il agit.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "ARC",
      "page": 83
    }
  },
  {
    "id": "arc-demonologie-breche-du-vide",
    "nom": "Brèche du vide",
    "tradition": "demonologie",
    "voie": null,
    "type": "utilitaire",
    "rang": 9,
    "conditions": null,
    "cible": "Un point dans votre champ de vision et au maximum à portée extrême.",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Subissez 10d6 dégâts et cumulez autant de points de Folie que votre Volonté. Vous percez un trou dans la réalité à l’endroit visé pour créer une brèche du Vide (voir chapitre 1).",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "ARC",
      "page": 83
    }
  },
  {
    "id": "arc-ombre-invocation-de-l-ombre-eternelle",
    "nom": "Invocation de l’ombre éternelle",
    "tradition": "ombre",
    "voie": null,
    "type": "utilitaire",
    "rang": 1,
    "conditions": "Vous devez avoir le talent Folle dévotion et appartenir au culte des frères de l’Ombre éternelle",
    "cible": null,
    "zone": null,
    "duree": "1 min",
    "dureeNorm": {
      "type": "minutes",
      "n": 1
    },
    "effet": "Un liquide noir et gluant s’écoule de tous vos orifices pour se répandre sur votre corps jusqu’à ce que vous en soyez complètement recouvert. La substance reste pour toute la durée du sort. Jusqu’à la fin du sort, vous avez vision des ténèbres, vous effectuez vos tests pour vous cacher avec 3 avantages et vous êtes immunisé contre les sorts d’attaque Célestes. De plus, vous pouvez utiliser une action déclenchée ou une action à chacun de vos tours pour éteindre à portée courte une source de lumière naturelle ou une source de lumière créée par un sort de rang 0.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "ARC",
      "page": 83
    }
  },
  {
    "id": "arc-ombre-ombres-hurlantes",
    "nom": "Ombres hurlantes",
    "tradition": "ombre",
    "voie": null,
    "type": "utilitaire",
    "rang": 4,
    "conditions": "Vous devez avoir au moins 1 en Corruption",
    "cible": null,
    "zone": "Une sphère de 10 m de rayon centrée sur un point jusqu’à portée courte.",
    "duree": "1 h",
    "dureeNorm": {
      "type": "heures",
      "n": 1
    },
    "effet": "Des ténèbres glaciales envahissent la zone, la rendant totalement obscurcie pour la durée du sort. Les ténèbres annulent toute lumière provenant de sources naturelles ou créées par des sorts de rang 2 ou inférieur. Les ténèbres bloquent toutes les visions non magiques autres que vision véritable. Lorsque les ténèbres apparaissent et à la fin de chaque round jusqu’à ce que le sort prenne fin, chaque créature dans la zone doit réussir un test de Volonté ou cumuler 1 Folie. Une créature qui devient folle à cause de ce cumul de Folie est automatiquement possédée par un démon. Lancez 1d6 pour déterminer le Gabarit du démon : 1, très petit ; 2, petit ; 3, moyen ; 4, grand ; 5, énorme ; 6, titanesque. À la fin de chaque minute pendant la durée du sort, lancez 2d6. Sur un résultat de 12, le sort se termine et il se produit une brèche du Vide (voir chapitre 1).",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "ARC",
      "page": 84
    }
  },
  {
    "id": "arc-enchantement-plaisir-de-la-douleur",
    "nom": "Plaisir de la douleur",
    "tradition": "enchantement",
    "voie": null,
    "type": "attaque",
    "rang": 3,
    "conditions": "Vous devez avoir au moins 1 en Corruption",
    "cible": "Une créature vivante que vous pouvez voir jusqu’à portée moyenne",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Vous altérez les sens de la cible pour qu’elle ressente un intense plaisir quand elle devrait ressentir de la douleur. Effectuez un jet d’attaque d’Intellect contre la Volonté de la cible. Si la cible a au moins 6 en Folie, vous faites le jet d’attaque avec 1 avantage. En cas de succès, pendant 1 min, chaque fois que la cible subit des dégâts, elle encaisse 1d6 dégâts supplémentaires et, pendant 1 round, effectue ses jets d’attaque et ses tests avec 1 avantage. Les avantages gagnés ainsi sont cumulatifs.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": "La cible est également charmée jusqu’à la fin de l’effet.",
    "aura": null,
    "source": {
      "livre": "ARC",
      "page": 84
    }
  },
  {
    "id": "arc-necromancie-creation-de-zombis",
    "nom": "Création de zombis",
    "tradition": "necromancie",
    "voie": null,
    "type": "utilitaire",
    "rang": 2,
    "conditions": null,
    "cible": "Une créature morte de Gabarit 1/2 ou 1 avec une forme humanoïde et que vous pouvez atteindre",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Vous touchez la cible pour l’imprégner d’une sombre magie. Si vous vous concentrez pendant 1 min tout en restant en contact avec elle, la cible devient un zombi contraint.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "ARC",
      "page": 84
    }
  },
  {
    "id": "arc-malediction-jugement-du-fomore",
    "nom": "Jugement du fomore",
    "tradition": "malediction",
    "voie": null,
    "type": "attaque",
    "rang": 3,
    "conditions": null,
    "cible": "Un humain situé à portée courte et dans votre champ de vision",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Des tentacules d’énergie noire enveloppent la cible. Effectuez un jet d’attaque d’Intellect contre la Force de la cible. Si la Santé de la cible est égale ou inférieure à 15, faites le jet d’attaque avec 1 avantage. Si sa Santé est égale ou supérieure à 30, faites le jet d’attaque avec 1 désavantage. En cas de succès, la cible est effrayée tant que vous vous concentrez. Tant qu’elle est ainsi effrayée, la cible doit utiliser une action à chacun de ses tours pour attaquer avec une arme. Si vous vous concentrez pendant 1 min, la cible cumule 1d6 Folie et se transforme en fomore de manière permanente. Appliquez les modifications suivantes à ses statistiques.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "ARC",
      "page": 84
    }
  },
  {
    "id": "arc-protection-chaines-de-contrainte",
    "nom": "Chaînes de contrainte",
    "tradition": "protection",
    "voie": null,
    "type": "attaque",
    "rang": 5,
    "conditions": "Vous devez avoir au moins 1 en Corruption",
    "cible": "Une créature que vous pouvez voir jusqu’à portée moyenne",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Des chaînes avec des maillons noirs et brillants et des menottes se manifestent autour de la cible pour tenter de l’immobiliser. Effectuez un jet d’attaque d’Intellect contre son Agilité. Si la cible est un démon, vous faites le jet d’attaque avec 2 avantages. En cas de succès, la cible est vulnérable tant que vous vous concentrez jusqu’à un maximum de 1 min. Tant que la cible est ainsi vulnérable, elle est immunisée contre toutes les sources de dégâts à part les vôtres. Chaque fois que vous utilisez une action pour vous concentrer sur ce sort, vous pouvez infliger à la cible une agonie insupportable. Effectuez un jet d’attaque d’Intellect contre la Volonté de la cible. En cas de succès, la cible subit 2d6 dégâts et vous pouvez lui infliger une des afflictions suivantes : charmée, effrayée ou affaiblie. L’affliction dure tant que la cible est vulnérable. Si la cible était déjà charmée, à la place elle devient contrainte pendant 1 h. Si elle était déjà effrayée, à la place elle devient étourdie pendant 1 h. Si la cible était déjà affaiblie, à la place elle devient aveuglée pendant 1 h. Si à n’importe quel moment vous obtenez un échec à un jet d’attaque contre la cible affectée, le sort se termine et la cible peut agir dès le prochain tour.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "ARC",
      "page": 84
    }
  },
  {
    "id": "arc-malediction-vision-d-horreur",
    "nom": "Vision d’horreur",
    "tradition": "malediction",
    "voie": null,
    "type": "attaque",
    "rang": 4,
    "conditions": null,
    "cible": "Une créature à portée moyenne qui n’a ni le trait effrayant ni le trait terrifiant",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Effectuez un jet d’attaque d’Intellect contre la Volonté de la cible. Si la cible a au moins 3 en Folie, vous faites le jet d’attaque avec 1 avantage. En cas de succès, pendant 1 min, la cible considère que toutes les autres créatures qu’elle peut voir ont le trait terrifiant.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": "La malédiction dure jusqu’à votre mort ou jusqu’à ce que vous utilisiez une action pour la lever alors que la créature est à portée moyenne.",
    "aura": null,
    "source": {
      "livre": "ARC",
      "page": 84
    }
  },
  {
    "id": "arc-telepathie-invocation-de-la-dame-des-soupirs",
    "nom": "Invocation de la dame des soupirs",
    "tradition": "telepathie",
    "voie": null,
    "type": "attaque",
    "rang": 1,
    "conditions": "Vous devez avoir le talent Folle dévotion et appartenir au culte des Sœurs de la Main Bleue",
    "cible": "Une créature vivante jusqu’à portée courte",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Vous baignez de plaisir l’esprit de la cible jusqu’à ce qu’elle halète d’extase. Effectuez un jet d’attaque d’Intellect contre la Volonté de la cible. En cas de succès, la cible est étourdie pendant 1 min. Tant qu’elle est étourdie ainsi, la cible subit la moitié des dégâts qu’on lui inflige. À chaque tour de la cible étourdie, elle peut effectuer un test de Volonté avec 1 désavantage. Si elle réussit, elle se débarrasse de cette affliction.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "ARC",
      "page": 84
    }
  },
  {
    "id": "arc-teleportation-foulee-du-vide",
    "nom": "Foulée du vide",
    "tradition": "teleportation",
    "voie": null,
    "type": "utilitaire",
    "rang": 5,
    "conditions": "Vous devez avoir au moins 1 en Corruption",
    "cible": null,
    "zone": null,
    "duree": "1 min",
    "dureeNorm": {
      "type": "minutes",
      "n": 1
    },
    "effet": "Pendant la durée du sort, en vous déplaçant dans le Vide, vous pouvez utiliser une action, ou une action déclenchée à votre tour, pour vous téléporter dans un espace que vous pouvez voir à portée moyenne. Chaque fois que vous le faites, cumulez 1 Folie puis lancez 1d6. Sur un résultat de 1, le sort cesse.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "ARC",
      "page": 85
    }
  },
  {
    "id": "arc-demonologie-portail-du-vide",
    "nom": "Portail du vide",
    "tradition": "demonologie",
    "voie": null,
    "type": "utilitaire",
    "rang": 7,
    "conditions": "Vous ne devez pas être dans le Vide",
    "cible": null,
    "zone": "Un cube de 3 m de côté ayant pour origine un point jusqu’à portée moyenne",
    "duree": "voir l’effet",
    "dureeNorm": {
      "type": "autre",
      "texte": "voir l’effet"
    },
    "effet": "Tant que vous vous concentrez, jusqu’à 1 min, la lumière dans la zone est déformée. Si vous ne vous concentrez pas pendant 1 pleine minute, le sort cesse. Si vous vous concentrez pendant 1 min entière, un portail noir et ovale apparaît au centre de la zone et y reste pendant 1 h, plus 1 h par point de Corruption que vous avez au moment où vous lancez le sort. Le portail est haut de 3 m et large de 2 m, mais il n’a aucune épaisseur et il est invisible quand on le regarde de côté. Le portail a un recto et un verso et peut avoir n’importe quelle orientation. Toute créature qui le franchit arrive dans le Vide. Le portail est visible dans le Vide et les créatures qui y vivent peuvent le franchir et s’éloigner de la zone d’effet du sort.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "ARC",
      "page": 85
    }
  },
  {
    "id": "arc-transformation-apotheose-demoniaque",
    "nom": "Apothéose démoniaque",
    "tradition": "transformation",
    "voie": null,
    "type": "utilitaire",
    "rang": 5,
    "conditions": "Vous devez avoir au moins 4 Corruption et être une créature mortelle et vivante",
    "cible": null,
    "zone": null,
    "duree": "1 h",
    "dureeNorm": {
      "type": "heures",
      "n": 1
    },
    "effet": "Vous subissez une atroce transformation en en appelant à la Corruption de votre âme pour devenir semblable à un démon. Chaque créature à portée courte qui peut vous voir doit obtenir un succès à un test de Volonté ou cumuler 1 Folie. Ce sort octroie plusieurs avantages qui durent pendant toute sa durée. • Vous effectuez vos tests de Perception avec 1 avantage et gagnez vision des ténèbres si vous ne l’avez pas déjà. • Vous gagnez un bonus de +2 en Défense et un bonus de +1 en Santé. • Vous ne pouvez pas cumuler de points de Folie. • Les dégâts des sorts que vous subissez sont réduits de moitié. Vous effectuez également les tests pour résister aux sorts d’attaque avec 1 avantage, et une créature qui vous attaque avec un sort effectue son jet avec 1 désavantage. • Vos attaques à mains nues infligent 2d6 dégâts supplémentaires. Quand l’effet du sort se termine, effectuez un test de Volonté avec un nombre de désavantages égal à votre Corruption. En cas d’échec, vous cumulez 1d3 Folie et 1 Corruption.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "ARC",
      "page": 85
    }
  },
  {
    "id": "arc-chaos-creation-d-une-breche-du-vide",
    "nom": "Création d’une brèche du vide",
    "tradition": "chaos",
    "voie": null,
    "type": "attaque",
    "rang": 7,
    "conditions": "Vous devez avoir au moins 1 Corruption",
    "cible": "Un point situé dans votre champ de vision et au maxi- mum à portée longue.",
    "zone": null,
    "duree": "spéciale",
    "dureeNorm": {
      "type": "autre",
      "texte": "spéciale"
    },
    "effet": "La cible devient une tache de ténèbres qui s’élargit pour devenir une brèche du Vide (voir chapitre 1). Déterminez aléatoirement la durée, la zone d’influence et les créatures.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "ARC",
      "page": 85
    }
  },
  {
    "id": "arc-feu-invocation-du-seul-vrai-dieu",
    "nom": "Invocation du seul vrai dieu",
    "tradition": "feu",
    "voie": null,
    "type": "attaque",
    "rang": 1,
    "conditions": "Vous devez avoir le talent Folle dévotion et appartenir au culte des chevaliers du Seul Vrai Dieu",
    "cible": null,
    "zone": null,
    "duree": "1 min",
    "dureeNorm": {
      "type": "minutes",
      "n": 1
    },
    "effet": "Des flammes jaillissent de votre corps et infligent 1d6 dégâts à toutes les créatures et objets dans un rayon de 1 m. Chaque créature dans la zone d’effet doit effectuer un test d’Agilité et ne subit que la moitié des dégâts en cas de réussite. Pendant toute la durée du sort, une boule de flammes brûle au-dessus de votre tête, illuminant la zone dans un rayon de 2 m. Vous pouvez utiliser une action pour attaquer avec la boule de feu en la projetant sur une créature à portée courte. Faites un jet d’attaque de Volonté contre l’Agilité de la cible. S’il réussit, la cible subit 1d6 dégâts. À la fin du round durant lequel vous avez lancé la boule de feu, si le sort n’est pas terminé, elle se reforme au-dessus de votre tête. Le folklore attribue la création des hommes-bêtes au Roi Cornu, un dieu primitif de la Vieille Foi qui revendique la domination des bêtes de la terre, de la mer et du ciel. Bien que ce récit rassure ceux qui voudraient nier l’existence de l’obscurité qui hurle et qui griffe aux abords de la réalité, il s’agit, bien sûr, d’une invention des ignorants. La vérité est beaucoup plus étrange et perturbante. Les hommes-bêtes sont apparus après les guerres entre les trolls et les fées. Les trolls, en ayant recours à une terrifiante magie destructrice dans l’espoir d’éradiquer les fées haïes, ont attiré l’ombre du Seigneur Démon sur le monde. L’influence démoniaque n’a pas été assez forte pour altérer ou corrompre les fées ou les trolls, mais elle a infecté les tribus humaines disséminées sur le continent, des peuples qui vivaient là bien avant les migrations des Premiers et dont on ne sait pas grand-chose. L’influence démoniaque les a transformés en monstres voraces, jusqu’à ce que leurs têtes et leurs corps prennent les caractéristiques de chèvres, d’ours, de loups, de rats et de taureaux. Bien que certaines transformations aient provoqué l’apparition d’une fourrure sur le corps des victimes, d’une queue à l’extrémité de leur colonne vertébrale, de griffes sur leurs doigts, et bien d’autres choses encore, il était encore possible de discerner les traits de leur humanité, derniers vestiges d’un peuple innocent soumis à l’influence redoutable du Seigneur Démon. Les hommes-bêtes se sont attaqués aussi bien aux fées qu’aux trolls, compliquant considérablement la guerre entre ces deux peuples. Malgré les efforts des deux camps pour éradiquer la menace, la seule chose à laquelle ils sont parvenus, c’est à repousser les hommes-bêtes dans les endroits les plus désolés, des terres dont personne ne voulait et où les hommes-bêtes pouvaient vivre, prospérer et devenir de plus en plus nombreux. Et c’est ainsi qu’ils ont survécu pendant des milliers d’années, véritable fléau et une terrible menace pour tous. Ce chapitre complète les informations concernant les hommes-bêtes de L’Ombre du Seigneur Démon, proposant des variantes de créatures dotées de capacités et de pouvoirs supérieurs. De plus, vous trouverez des règles pour créer des personnages hommes-bêtes uniques à partir de toutes les espèces à l’exception du minotaure. Si vous voulez aborder le jeu d’une manière totalement différente, les joueurs peuvent utiliser ces règles pour créer leurs propres personnages hommes-bêtes.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "ARC",
      "page": 85
    }
  },
  {
    "id": "arc-protection-diagramme",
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
      "livre": "ARC",
      "page": 95
    }
  },
  {
    "id": "arc-fletrisseur-fletrissure",
    "nom": "Flétrissure",
    "tradition": null,
    "voie": "fletrisseur",
    "type": "attaque",
    "rang": 1,
    "conditions": "Vous devez vous trouver hors d’une zone flétrie.",
    "cible": null,
    "zone": "Une sphère avec un rayon de 5 m centrée sur un point à votre portée.",
    "duree": "voir l’effet",
    "dureeNorm": {
      "type": "autre",
      "texte": "voir l’effet"
    },
    "effet": "La zone devient flétrie pendant 1d6 ans, période pendant laquelle aucune plante ne peut y pousser. De plus, toute créature tentant de lancer un sort dans la zone flétrie doit d’abord réussir un test de Volonté. En cas d’échec, le sort n’est pas dépensé mais l’action pour lancer le sort est perdue. Lorsque vous lancez ce sort, toutes les plantes normales se transforment en des cendres qui tourbillonnent dans la zone d’effet, et cette dernière devient partiellement obscurcie pendant 1 round. En outre, chaque créature vivante dans la zone d’effet doit réussit un test de Force ou être fatiguée pendant 1 min et subir un malus de -1d3 à sa Santé jusqu’à ce qu’elle se soit reposée. Le malus de Santé se cumule si ce sort est lancé plusieurs fois. Vous augmentez de 1 le nombre d’utilisations de ce sort dont vous disposez par sort que vous avez appris dont le rang est égal ou inférieur à la moitié de votre Puissance. Vous conservez les utilisations supplémentaires tant que vous ne les dépensez pas.",
    "declenche": null,
    "sacrifice": null,
    "permanence": "Si vous lancez ce sort dans la même zone tous les jours pendant huit jours, la flétrissure devient permanente.",
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "ARC",
      "page": 130
    }
  },
  {
    "id": "arc-sang-saignement",
    "nom": "Saignement",
    "tradition": "sang",
    "voie": null,
    "type": "attaque",
    "rang": 0,
    "conditions": null,
    "cible": "Une créature vivante jusqu’à portée courte",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Des cloques se forment sur la peau de la cible. Effectuez un jet d’attaque d’Intellect ou de Volonté contre la Force de la cible. En cas de succès, les cloques éclatent et la cible subit 1d3 dégâts. En outre, à la fin de chaque round, elle doit réussir un test de Force ou subir 1 dégât. L’obtention de trois succès à ce test ou le soin d’au moins un dégât met fin à cet effet.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": "La cible subit 1d3 dégâts supplémentaires.",
    "aura": null,
    "source": {
      "livre": "ARC",
      "page": 132
    }
  },
  {
    "id": "arc-sang-restauration-des-humeurs",
    "nom": "Restauration des humeurs",
    "tradition": "sang",
    "voie": null,
    "type": "utilitaire",
    "rang": 0,
    "conditions": null,
    "cible": "Une créature vivante à votre portée",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Vous touchez la cible et effectuez un test d’Intellect ou de Volonté. En cas de succès, la cible soigne autant de dégâts que sa vitesse de guérison. En cas d’échec, la cible subit autant de dégâts que la moitié de sa vitesse de guérison.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "ARC",
      "page": 132
    }
  },
  {
    "id": "arc-sang-sang-en-eau",
    "nom": "Sang en eau",
    "tradition": "sang",
    "voie": null,
    "type": "attaque",
    "rang": 1,
    "conditions": null,
    "cible": "Une créature vivante jusqu’à portée courte",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Si la cible a une Santé de 10 ou moins, elle meurt instantanément alors que du sang aqueux s’écoule de ses orifices. Sinon, effectuez un jet d’attaque d’Intellect ou de Volonté contre sa Force. En cas de succès, elle subit 1d3 dégâts, et est étourdie et fatiguée pendant 1 round.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "ARC",
      "page": 132
    }
  },
  {
    "id": "arc-sang-transfusion",
    "nom": "Transfusion",
    "tradition": "sang",
    "voie": null,
    "type": "attaque",
    "rang": 1,
    "conditions": null,
    "cible": "Une créature vivante jusqu’à portée courte",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Un trou s’ouvre puis se referme quelque part sur le corps de la cible. Effectuez un jet d’attaque d’Intellect ou de Volonté contre la Force de la cible. Lancez 2d6 en cas de succès. Le total obtenu est un malus que vous appliquez à la Santé de la cible, et vous gagnez un bonus du même montant à votre Santé. Le bonus et le malus durent 1 min. Spécial. Si vous êtes un vampire, vous pouvez gagner 1 point de sang à la place du bonus à votre Santé.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "ARC",
      "page": 132
    }
  },
  {
    "id": "arc-sang-sang-bouillonnant",
    "nom": "Sang bouillonnant",
    "tradition": "sang",
    "voie": null,
    "type": "attaque",
    "rang": 2,
    "conditions": null,
    "cible": "Une créature vivante jusqu’à portée courte",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Le sang bout dans les veines de la cible. Si elle a une Santé de 15 ou moins, elle meurt sur le coup, son corps boursouflé et noirci. Sinon, effectuez un jet d’attaque d’Intellect ou de Volonté contre sa Force. En cas de succès, elle subit 2d6+3 dégâts. Une cible tuée par cet effet explose et pulvérise du sang bouillant dans un rayon de 3 m centré sur un point dans son 132 espace. Chaque créature vivante dans la zone d’effet doit réussir un test d’Agilité ou subir 1d6 dégâts.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": "La cible subit 1d6 dégâts supplémentaires.",
    "aura": null,
    "source": {
      "livre": "ARC",
      "page": 132
    }
  },
  {
    "id": "arc-sang-hemorragie",
    "nom": "Hémorragie",
    "tradition": "sang",
    "voie": null,
    "type": "attaque",
    "rang": 3,
    "conditions": null,
    "cible": "Une créature vivante jusqu’à portée moyenne",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Si la cible a une Santé de 20 ou moins, elle meurt instantanément alors que du sang jaillit de ses orifices. Sinon, effectuez un jet d’attaque d’Intellect ou de Volonté contre sa Force. En cas de succès, une horrible plaie apparaît quelque part sur le corps de la cible et saigne abondamment. La cible subit 5d6 dégâts et commence à saigner. Le saignement dure jusqu’à ce que la cible soigne au moins un dégât ou jusqu’à ce qu’elle, ou une créature adjacente à elle, réussisse un test d’Intellect pour stopper l’hémorragie. Tant qu’elle saigne, la cible subit 1d6 dégâts à la fin de chaque round.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": "La cible subit 2d6 dégâts supplémentaires.",
    "aura": null,
    "source": {
      "livre": "ARC",
      "page": 132
    }
  },
  {
    "id": "arc-celeste-marteau-solaire",
    "nom": "Marteau solaire",
    "tradition": "celeste",
    "voie": null,
    "type": "attaque",
    "rang": 4,
    "conditions": null,
    "cible": null,
    "zone": "Un cylindre vertical de 25 m de haut et de 2 m de rayon, centré sur un point sur le sol éclairé par le soleil jusqu’à portée extrême.",
    "duree": null,
    "dureeNorm": null,
    "effet": "Un puissant rayon solaire inflige 2d6+3 dégâts à tout ce qui se trouve dans la zone d’effet. Toute créature qui subit ces dégâts doit faire un test de Force. Elle tombe à terre et devient fatiguée pendant 1 min en cas d’échec, ou ne subit que la moitié des dégâts en cas de succès.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "ARC",
      "page": 132
    }
  },
  {
    "id": "arc-air-vague-de-chaleur",
    "nom": "Vague de chaleur",
    "tradition": "air",
    "voie": null,
    "type": "attaque",
    "rang": 1,
    "conditions": null,
    "cible": null,
    "zone": "Un cône de 3 m de long ayant pour origine un point situé à portée courte.",
    "duree": null,
    "dureeNorm": null,
    "effet": "Chaque créature vivante dans la zone d’effet doit réussir un test de Force ou être fatiguée pendant 1 round. Tant qu’elle est fatiguée de cette façon, la créature subit 1 dégât chaque fois qu’elle fait un jet d’attaque ou un test.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "ARC",
      "page": 132
    }
  },
  {
    "id": "arc-air-mur-miroitant",
    "nom": "Mur miroitant",
    "tradition": "air",
    "voie": null,
    "type": "utilitaire",
    "rang": 1,
    "conditions": null,
    "cible": null,
    "zone": "Une ligne façonnable de 5 m de long, 2 m de haut et 1 m de large ayant pour origine un point situé jusqu’à portée courte.",
    "duree": "1 min",
    "dureeNorm": {
      "type": "minutes",
      "n": 1
    },
    "effet": "Vous augmentez la température de l’air dans la zone d’effet, ce qui provoque un effet de miroitement pendant la durée du sort. Les créatures situées au-delà de la portée courte du bord de la zone d’effet font leurs jets d’attaque avec 3 désavantages contre les créatures situées derrière la zone.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "ARC",
      "page": 132
    }
  },
  {
    "id": "arc-air-lier-un-diable-de-poussiere",
    "nom": "Lier un diable de poussière",
    "tradition": "air",
    "voie": null,
    "type": "utilitaire",
    "rang": 3,
    "conditions": null,
    "cible": "Un cube de sable ou de poussière de 1 m de côté, ayant pour origine un point jusqu’à portée moyenne.",
    "zone": null,
    "duree": "1 min",
    "dureeNorm": {
      "type": "minutes",
      "n": 1
    },
    "effet": "À la fin du round durant lequel vous avez lancé ce sort, le cube devient un diable de poussière (voir le chapitre 3). Vous ne pouvez pas révoquer volontairement ce sort. Quand l’effet prend fin, le diable disparaît en recouvrant le sol sous son espace de sable ou de poussière. Quand le diable de poussière apparaît, effectuez un jet d’attaque de Volonté contre sa Volonté. En cas de réussite, le diable de poussière est contraint pendant la durée de l’effet. En cas d’échec, il est hostile.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "ARC",
      "page": 132
    }
  },
  {
    "id": "arc-terre-sables-mouvants",
    "nom": "Sables mouvants",
    "tradition": "terre",
    "voie": null,
    "type": "attaque",
    "rang": 3,
    "conditions": null,
    "cible": null,
    "zone": "Un cercle au sol avec un rayon de 4 m centré sur un point jusqu’à portée courte",
    "duree": "1 min",
    "dureeNorm": {
      "type": "minutes",
      "n": 1
    },
    "effet": "Le sol dans la zone affectée devient un terrain difficile pendant toute la durée du sort. Toute créature présente dans la zone d’effet au lancement du sort ou à la fin de chaque round doit effectuer un test de Force. Une créature est bloquée en cas d’échec. En cas de succès, elle est déplacée vers l’espace dégagé le plus proche à l’extérieur de la zone. Si une créature déjà bloquée rate ce test, elle est submergée à la place et ne peut plus respirer. Une créature bloquée est immobilisée. Elle peut utiliser une action pour se débarrasser de cette affliction en réussissant un test de Force. Une créature submergée est aveuglée et immobilisée. Elle peut utiliser une action pour faire un test de Force avec 1 désavantage. En cas de succès, elle devient bloquée à la place, ou subit 1d6 dégâts en cas d’échec. Quand le sort prend fin, le sol reprend sa consistance normale. Les créatures bloquées ou submergées dans la terre ou la boue peuvent continuer à tenter de se libérer comme décrit précédemment. Cependant, si le sol était en pierre, chaque créature bloquée reste immobilisée jusqu’à ce qu’elle soit libérée, et chaque créature submergée subit des dégâts égaux à sa Santé et agonise instantanément. Il faut infliger au moins 10 dégâts au sol dans la zone d’effet en utilisant des armes ou des outils pour libérer une créature bloquée.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "ARC",
      "page": 133
    }
  },
  {
    "id": "arc-eau-dessecher",
    "nom": "Dessécher",
    "tradition": "eau",
    "voie": null,
    "type": "attaque",
    "rang": 2,
    "conditions": null,
    "cible": "Une créature vivante jusqu’à portée courte",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Un fin nuage de brume cramoisie s’élève du corps de la cible alors que vous la soulagez de ses fluides vitaux. Faites un jet d’attaque de Volonté contre sa Force. En cas de succès, elle subit 2d6 dégâts et est fatiguée pendant 1 h. Elle doit boire 4 L d’eau multipliés par son Gabarit pour supprimer cette affliction. Si elle est déjà fatiguée, elle subit à la place 2d6 dégâts supplémentaires.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "ARC",
      "page": 133
    }
  },
  {
    "id": "arc-malediction-malediction-des-rois-du-sepulcre",
    "nom": "Malédiction des rois du sépulcre",
    "tradition": "malediction",
    "voie": null,
    "type": "attaque",
    "rang": 3,
    "conditions": null,
    "cible": "Une créature vivante que vous pouvez voir jusqu’à portée moyenne",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Faites un jet d’attaque d’Intellect contre la Force de la cible et un autre contre sa Volonté. En cas de succès contre la Force, la cible subit 2d6 dégâts alors qu’une douleur atroce parcourt son corps. En cas de succès contre la Volonté, elle est effrayée pendant 1 min. En cas de succès à la fois contre la Force et la Volonté de la cible, elle est également maudite. Tant qu’elle est maudite, elle est fatiguée et ne peut plus soigner ses dégâts.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "ARC",
      "page": 133
    }
  },
  {
    "id": "arc-necromancie-liche",
    "nom": "Liche",
    "tradition": "necromancie",
    "voie": null,
    "type": "utilitaire",
    "rang": 6,
    "conditions": "Vous devez être un mortel et ne pas avoir été créé par la magie. Avant de pouvoir lancer ce sort, vous devez passer 8 h par jour pendant 1 mois, 1 semaine et 1 jour, à créer un phylactère pour y déposer votre âme. Vous déterminez l’aspect du phylactère qui peut être une amulette, une petite boîte ou une arme, par exemple, mais les matériaux pour le fabriquer coûtent 100 co. Une fois terminé, le phylactère est un objet ayant une Défense de 25 et une Santé égale à la vôtre.",
    "cible": "Une dose de poison à votre portée",
    "zone": null,
    "duree": "1 h",
    "dureeNorm": {
      "type": "heures",
      "n": 1
    },
    "effet": "Le poison devient mortel pendant la durée du sort. Si vous le buvez avant la fin de la durée, vous subissez un montant de dégâts égal à votre Santé et mourez instantanément. Votre âme est piégée à l’intérieur du phylactère jusqu’à ce que cet objet soit détruit, auquel cas votre âme part vers l’au-delà et le destin, quel qu’il soit, qui l’attend. Huit heures après avoir bu le poison, vous devenez un mort-vivant jusqu’à ce que vous soyez détruit. Votre statut de mort-vivant n’empêche pas votre décomposition. Ainsi, à moins que vous ne preniez des mesures pour préserver votre corps, votre chair pourrit jusqu’à ce qu’il ne reste que votre squelette. En raison de votre transformation, vous acquérez les traits suivants : Valeurs des attributs Force +1, Volonté +1 Caractéristiques. Défense +1, Santé +20, Perception +2, Corruption +1d3 Immunités dégâts du froid, des maladies et du poison ; en- dormi, malade, fatigué, immobilisé, empoisonné, ralenti Vision des ténèbres. À portée moyenne, vous voyez dans des zones d’ombres ou de ténèbres comme si elles étaient éclairées. Au-delà de cette distance, vous considérez les ténèbres comme des ombres et les ombres comme étant éclairées. Phylactère. Tant que votre phylactère est intact, vous soignez les dégâts à la fin d’un repos comme d’habitude. Si vous êtes neutralisé, votre corps se transforme en poussière et se reforme dans un espace dégagé à portée courte de votre phylactère 1d20 heures plus tard. Vous revenez à la vie avec des dégâts égaux à votre Santé 1. Si votre phylactère est détruit, vous subissez immédiatement des dégâts équivalents à votre Santé et mourez instantanément. Un pied dans la tombe. Vous guérissez seulement de la moitié du montant de dégâts habituel lorsque vous bénéficiez de magie ou de potions. Contact sépulcral. Votre toucher provoque une révulsion paralysante chez les créatures vivantes. Vous pouvez utiliser une action pour attaquer une créature à votre portée. Effectuez un jet d’attaque d’Intellect ou de Volonté avec 1 avantage contre la Défense de la cible. En cas de succès, la cible subit 4d6+3 dégâts et doit réussir un test de Force ou être effrayée pendant 1 min. Tant qu’elle est effrayée ainsi, elle est aussi ralentie. Si la cible est déjà ralentie, elle devient immobilisée à la place. Si elle est déjà immobilisée, elle devient vulnérable à la place.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "ARC",
      "page": 133
    }
  },
  {
    "id": "arc-protection-adaptation-aux-elements",
    "nom": "Adaptation aux éléments",
    "tradition": "protection",
    "voie": null,
    "type": "utilitaire",
    "rang": 1,
    "conditions": null,
    "cible": "Jusqu’à cinq créatures à votre portée",
    "zone": null,
    "duree": "2 h",
    "dureeNorm": {
      "type": "heures",
      "n": 2
    },
    "effet": "Vous touchez chaque cible. Pendant la durée du sort, chaque cible est immunisée contre les effets de privation et d’exposition. Les sanglantes et détestables guerres des Trolls ont contribué à la transformation de la région au nord des Confins en désert dévasté. Les trolls, alors maîtres de la magie élémentaire, retournèrent la terre contre les fées qui répondirent avec leur propre sorcellerie. L’excès de sang, de mort et de magie imprudente des deux camps a transformé une grande jungle luxuriante en un paysage tourmenté de montagnes fracassées, de plaines poussiéreuses et de bois torturés et hantés par des choses cruelles et malveillantes. Fuie par les fées et délaissée par les trolls, la région était vouée à subir les souffrances occasionnées par le mal que les combats avaient engendré. Elle aurait pu retrouver sa vitalité alors que le souvenir des horreurs perpétrées s’estompait, mais l’humanité scella son destin. Au fil des ans, des tribus migratrices d’humains vagabondèrent jusque dans les Terres de l’Automne. Beaucoup firent la paix avec les fées qui y vivaient mais les plus belliqueux et sauvages d’entre eux refusèrent de fléchir le genou devant les êtres féériques. Au lieu de s’incliner, ils poursuivirent vers le nord et s’installèrent dans les terres brisées où ils allaient devenir les Hommes de Gog. Les tendances violentes des colons s’intensifièrent dans cet endroit maudit. Là où les Premiers vivaient aux côtés des fées et montraient un grand respect pour la nature, les Hommes de Gog se réjouissaient de la destruction. Ils bâtirent de grandes villes dans ces terres à l’agonie, et complétèrent leurs maigres récoltes en pillant le sud et en se nourrissant de la chair des créatures mutées et difformes. Tout cela leur fit perdre une partie de leur humanité, et ils devinrent aussi monstrueux que la région dans laquelle ils vivaient. Des siècles plus tard, les Hommes de Gog rassemblèrent leurs armées sous la bannière du Roi-Sorcier et marchèrent vers le sud, accompagnés de démons, de morts-vivants et d’autres monstres. La horde détruisit Édène, et asservit les terres civilisées en précipitant la période la plus sombre de l’histoire du Rûl. Les Kalasiens mirent fin à l’hégémonie du Roi-Sorcier en renversant le tyran, et en chassant ses serviteurs dans les profondeurs de la terre ou vers les bordures de l’Empire. Lentement, la corruption transformait les survivants en ces humanoïdes monstrueux qui arpentent aujourd’hui le monde : hommes-bêtes, troglodytes, arachnés, profonds et autres. Mais ceux qui fuyaient vers leur foyer ancestral disparurent dans les dunes, probablement dévorés par cette même terre qu’ils avaient contribué à détruire. Mais ces Hommes de Gog ne s’étaient pas volatilisés. Ils s’étaient affranchis de la fatalité en devenant des morts-vivants, ce qui leur laissa suffisamment de temps pour assouvir leur vengeance contre les Kalasiens et leur descendance, eux qui mirent fin leur règne. Il y a un siècle déjà, les premiers Hommes de Gog revinrent avec des lambeaux de chair parcheminés accrochés obstinément à leurs os bruns et cassants, vêtus d’armures pourries et désuètes. Ils n’étaient au départ que quelques-uns, mais ce compte-gouttes se transforma rapidement en un déluge d’horreurs non mortes dont le nombre ne cessait de croître alors que leurs victimes se relevaient d’entre les morts. Des rapports inquiétants sur l’invasion atteignirent rapidement Sixton, la capitale des Confins du nord. Le gouverneur provincial rassembla à la hâte une armée d’humains et d’orcs prêtés par l’Empire pour endiguer ce déferlement. Au même moment, la matriarche du Culte du Nouveau Dieu lança un appel à la croisade contre la menace des morts-vivants, exhortant les hommes et les femmes de tout l’Empire à protéger les innocents. Des milliers répondirent à l’appel et voyagèrent vers le nord, apportant avec eux les idées et progrès du sud. En gonflant les rangs assiégés des défenseurs, les croisés surpassèrent rapidement en nombre l’armée des Confins et finirent par prendre en main la protection de l’Empire contre les armées des morts. Aujourd’hui, des décennies plus tard, une ligne de puissantes forteresses occupées par des défenseurs dévoués de l’Empire, du Nouveau Dieu et de toutes les créatures vivantes, tiennent bon contre les morts-vivants. Ces croisés vigilants surveillent le désert à l’affût des hordes émergeant des nuages de poussière, et donnent leur vie pour renvoyer ces monstres vers l’enfer qui les a engendrés.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "ARC",
      "page": 133
    }
  }
]);
