// Ascendances du livre de base de L'Ombre du Seigneur Démon (chapitre 1, p. 11-22 ; page imprimée = page PDF − 2),
// saisies à la main d'après les blocs « Créer un <ascendance> » et « Expert <ascendance> niveau 4 » du livre,
// par Mistral, vérifiées par Claude. Textes copiés verbatim (apostrophe typographique ’ ; mots coupés par une
// césure en fin de ligne recollés). `page` = page imprimée du bloc « Créer un … » ; `niveau4.page` = page du bloc
// « Expert … niveau 4 ». La forme d’objet de l’automate (FORME D’OBJET, p. 13) n’est pas un trait : elle est à
// part dans `formeObjet`. Clés de leurs talents dans `effets-talents-ldb.js` : « ascendance/<id>/<nom> »
// (traits : niveau 0 ; talent d’expert du niveau 4 : niveau 4).
export const ASCENDANCES_LDB = Object.freeze([
  {
    "id": "humain",
    "nom": "Humain",
    "page": 12,
    "attributs": { "force": 10, "agilite": 10, "intellect": 10, "volonte": 10 },
    "perceptionBonus": 0,
    "santeBonus": 0,
    "defenseFixe": null,
    "attributAuChoix": 1,
    "gabarit": "1/2 ou 1",
    "vitesse": 10,
    "corruption": 0,
    "langues": "Vous parlez la langue commune et vous pouvez soit parler une autre langue, soit ajouter une profession aléatoire.",
    "traits": [],
    "niveau4": {
      "page": 12,
      "sante": 5,
      "talent": { "nom": "Déterminé", "texte": "Quand vous obtenez un 1 sur un dé d’avantage, vous pouvez relancer le dé et choisir d’utiliser le nouveau résultat." },
      "alternative": "sort"
    }
  },
  {
    "id": "automate",
    "nom": "Automate",
    "page": 13,
    "attributs": { "force": 9, "agilite": 8, "intellect": 9, "volonte": 9 },
    "perceptionBonus": 0,
    "santeBonus": 0,
    "defenseFixe": 13,
    "attributAuChoix": 0,
    "gabarit": "1",
    "vitesse": 8,
    "corruption": 0,
    "langues": "Vous parlez la langue commune.",
    "traits": [
      { "nom": "Immunités", "texte": "dégâts des maladies et du poison ; endormi, malade, fatigué, empoisonné" },
      { "nom": "Clef", "texte": "Vous avez une clef quelque part sur votre corps que vous ne pouvez atteindre. Cette clef détermine si vous êtes une créature ou un objet. Si la clef tourne, vous êtes une créature et vous utilisez vos statistiques normales. Si la clef ne tourne pas, vous êtes un objet et vous utilisez les statistiques indiquées dans la description suivante au lieu de vos statistiques normales (votre Santé devient la Santé de départ de l’objet). Votre clef cesse de tourner quand vous êtes neutralisé ou à la fin d’un round où vous obtenez 0 ou moins à un jet d’attaque ou à un test. Les dégâts subis en excès de votre Santé affectent votre Santé sous votre forme d’objet ; si vous subissez des dégâts égaux à votre Santé sous forme d’objet, vous êtes détruit." },
      { "nom": "Corps mécanique", "texte": "Vous ne mangez pas, ne buvez pas et ne respirez pas. Vous ne vieillissez pas et vous ne pouvez pas être transformé en mort-vivant. À cause de votre corps mécanique, il vous est impossible de nager aussi, si vous vous retrouvez dans un liquide, vous coulez jusqu’au fond." }
    ],
    "formeObjet": { "texte": "Gabarit comme votre forme de créature. Perception —. Défense 5 ; Santé 15. Force 0 (–10), Agilité 0 (–10), Intellect —, Volonté —. Vitesse 0. Immunités jets d’attaque contre l’Intellect, la Volonté ou la Perception ; les jets d’attaque qui autorisent un test pour résister en utilisant l’Intellect, la Volonté ou la Perception. Afflictions suspendues. Toutes les afflictions que vous subissiez au moment où vous devenez un objet sont suspendues et n’ont plus d’effet tant que vous restez un objet. Cependant, les rounds passés sous forme d’objet comptent dans la durée de ces afflictions. Objet. Vous ne pouvez pas utiliser d’actions ou d’actions déclenchées et vous ne pouvez pas vous déplacer. Vous êtes totalement insensible. Défaillance de la magie. Si vous devenez un objet parce que vous avez été neutralisé, la magie qui lie votre âme à votre corps commence à se dissiper. À la fin de chaque round, lancez 1d6. 6 : la magie cesse de se dissiper et vous n’êtes plus neutralisé mais vous restez un objet jusqu’à ce qu’une autre créature utilise une action pour vous remonter grâce à votre clef. 2–5 : Défaillance magique. Si vous obtenez ce résultat trois fois, votre âme s’échappe de votre corps et vous devenez un objet de manière permanente. 1 : Explosion ! Vous explosez dans un rayon de 1d6 mètres à partir d’un point dans l’espace que vous occupez. Vous êtes détruit et tout ce qui se trouve dans la zone affectée subit 2d6 dégâts. Une créature qui obtient un succès à un test d’Agilité subit la moitié des dégâts. Remonter le mécanisme. Tant que vous êtes un objet, toute créature capable de vous atteindre peut utiliser une action pour vous remonter. Si vous n’êtes pas neutralisé, votre mécanisme se remet en marche et vous redevenez une créature à la fin du round. Si vous êtes neutralisé, lancez 1d6. Sur un résultat de 3 ou moins, vous restez neutralisé. Sur un résultat de 4 ou plus, vous soignez 1 dégât et vous redevenez une créature à la fin du round. Réparation des dégâts. Une créature peut utiliser une trousse à outils et une action pour vous réparer. Si une créature travaille sur votre corps pendant 4 h, elle peut effectuer un test d’Intellect avec 1 désavantage. En cas de succès, votre forme d’objet est soignée de 1d6+1 dégâts." },
    "niveau4": {
      "page": 13,
      "sante": 5,
      "talent": { "nom": "Pousser les engrenages", "texte": "Vous pouvez effectuer une action supplémentaire au cours de votre tour. À la fin de votre tour, lancez 1d6. Si vous obtenez un résultat impair, vous devenez un objet à la fin de votre tour." },
      "alternative": "sort"
    }
  },
  {
    "id": "changelin",
    "nom": "Changelin",
    "page": 15,
    "attributs": { "force": 9, "agilite": 10, "intellect": 10, "volonte": 10 },
    "perceptionBonus": 1,
    "santeBonus": 0,
    "defenseFixe": null,
    "attributAuChoix": 0,
    "gabarit": "1",
    "vitesse": 10,
    "corruption": 0,
    "langues": "Vous parlez la langue commune.",
    "traits": [
      { "nom": "Immunités", "texte": "dégâts des maladies ; charmé, malade" },
      { "nom": "Vulnérabilité au fer", "texte": "Vous êtes affaibli quand vous êtes en contact avec du fer." },
      { "nom": "Vision des ombres", "texte": "Vous voyez dans des zones d’ombres comme si elles étaient éclairées." },
      { "nom": "Usurpation d’identité", "texte": "Vous pouvez utiliser une action pour modifier votre apparence et prendre celle d’une créature vivante ciblée que vous pouvez voir à portée courte. La cible doit avoir un Gabarit 1 ou 1/2, une forme humanoïde et être de chair et de sang. Votre corps se transforme pour ressembler à celui de la cible mais vos vêtements et vos affaires restent les mêmes. L’effet dure jusqu’à ce que vous utilisiez de nouveau ce talent. Si vous êtes neutralisé ou que vous touchez un objet en fer, vous reprenez immédiatement votre apparence normale." }
    ],
    "niveau4": {
      "page": 15,
      "sante": 4,
      "talent": { "nom": "Atout du métamorphe", "texte": "Vous pouvez avoir recours à une action déclenchée au cours de votre tour pour utiliser Usurpation d’identité. De plus, quand vous volez l’identité d’une créature, vos jets d’attaque contre cette dernière s’effectuent avec 1 avantage tant que vous avez son apparence." },
      "alternative": "sort"
    }
  },
  {
    "id": "gobelin",
    "nom": "Gobelin",
    "page": 17,
    "attributs": { "force": 8, "agilite": 12, "intellect": 10, "volonte": 9 },
    "perceptionBonus": 1,
    "santeBonus": 0,
    "defenseFixe": null,
    "attributAuChoix": 0,
    "gabarit": "1/2",
    "vitesse": 10,
    "corruption": 0,
    "langues": "Vous parlez la langue commune et l’elfique.",
    "traits": [
      { "nom": "Immunités", "texte": "dégâts des maladies ; charmé, malade" },
      { "nom": "Vulnérabilité au fer", "texte": "Vous êtes affaibli quand vous êtes en contact avec du fer." },
      { "nom": "Vision des ombres", "texte": "Vous voyez dans des zones d’ombres comme si elles étaient éclairées." },
      { "nom": "Discret", "texte": "Quand vous effectuez un jet pour vous cacher ou vous déplacer discrètement, vous effectuez un test d’Agilité avec 1 avantage." }
    ],
    "niveau4": {
      "page": 18,
      "sante": 4,
      "talent": { "nom": "Bondir à l’abri", "texte": "Quand une créature que vous pouvez voir obtient un échec à un jet d’attaque contre votre Défense ou votre Agilité, vous pouvez utiliser une action déclenchée pour battre en retraite." },
      "alternative": "sort"
    }
  },
  {
    "id": "nain",
    "nom": "Nain",
    "page": 20,
    "attributs": { "force": 10, "agilite": 9, "intellect": 10, "volonte": 10 },
    "perceptionBonus": 1,
    "santeBonus": 4,
    "defenseFixe": null,
    "attributAuChoix": 0,
    "gabarit": "1/2",
    "vitesse": 8,
    "corruption": 0,
    "langues": "Vous parlez la langue commune et vous parlez, lisez et écrivez le nain.",
    "traits": [
      { "nom": "Vision des ténèbres", "texte": "À portée moyenne, vous voyez dans des zones d’ombres ou de ténèbres comme si elles étaient éclairées. Au-delà de cette distance, vous considérez les ténèbres comme des ombres et les ombres comme étant éclairées." },
      { "nom": "Créature honnie", "texte": "Choisissez une créature sur la table Haine. Votre haine vous octroie 1 avantage aux jets d’attaques effectués contre les créatures que vous détestez." },
      { "nom": "Robuste constitution", "texte": "Le poison vous inflige moitié moins de dégâts. Vous effectuez vos tests pour éviter ou vous débarrasser de l’affliction empoisonné avec 1 avantage." }
    ],
    "niveau4": {
      "page": 20,
      "sante": 6,
      "talent": { "nom": "Se secouer", "texte": "Vous pouvez utiliser une action pour soigner un nombre de dégâts égal à votre vitesse de guérison et pour vous débarrasser d’une des afflictions suivantes : fatigué, affaibli ou empoisonné. Une fois que vous avez utilisé ce talent, vous ne pouvez plus le faire tant que vous ne vous êtes pas reposé." },
      "alternative": "sort"
    }
  },
  {
    "id": "orc",
    "nom": "Orc",
    "page": 22,
    "attributs": { "force": 11, "agilite": 10, "intellect": 9, "volonte": 9 },
    "perceptionBonus": 1,
    "santeBonus": 0,
    "defenseFixe": null,
    "attributAuChoix": 0,
    "gabarit": "1",
    "vitesse": 12,
    "corruption": 1,
    "langues": "Vous parlez la langue commune et le Sombre parler.",
    "traits": [
      { "nom": "Vision des ombres", "texte": "Vous voyez dans des zones d’ombres comme si elles étaient éclairées." }
    ],
    "niveau4": {
      "page": 22,
      "sante": 6,
      "talent": { "nom": "Accès de fureur", "texte": "Quand vous subissez des dégâts, vous effectuez votre prochain jet d’attaque avant la fin du prochain round avec 1 avantage." },
      "alternative": "sort"
    }
  }
]);
