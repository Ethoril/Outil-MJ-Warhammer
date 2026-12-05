// Fichier généré par `node tools/ombre/extraire-sorts-supplements.mjs CMP` — ne pas éditer à la main.
// Sorts de Compagnon du Seigneur Démon (CMP) de L'Ombre du Seigneur Démon, extraits de OSD_05_Compagnon_du_Seigneur_Demon_web_v1a.txt
// (112 sorts, p. 15-94 ; page imprimée = page PDF - 2).
export const SORTS_CMP = Object.freeze([
  {
    "id": "cmp-chaman-esprit-lie",
    "nom": "Esprit lié",
    "tradition": null,
    "voie": "chaman",
    "type": "utilitaire",
    "rang": 1,
    "conditions": null,
    "cible": null,
    "zone": "Un cube de 2 m de côté se manifestant à partir d’un point à portée de votre allonge.",
    "duree": "1 min, jusqu’à ce que vous ou l’esprit soyez neutralisé ou jusqu’à ce que vous lanciez à nouveau ce sort.",
    "dureeNorm": {
      "type": "autre",
      "texte": "1 min, jusqu’à ce que vous ou l’esprit soyez neutralisé ou jusqu’à ce que vous lanciez à nouveau ce sort."
    },
    "effet": "Des vapeurs ectoplasmiques se rassemblent dans la zone pour former l’esprit auquel vous êtes lié. L’esprit y demeure pendant toute la durée. Tant que l’esprit est présent, chaque fois que vous effectuez un tour, vous pouvez le déplacer jusqu’à sa Vitesse. À chaque fois que vous lancez un sort, vous pouvez le faire à partir de votre espace ou à partir de celui occupé par votre esprit. Quand c’est votre tour, vous pouvez utiliser une action déclenchée pour utiliser les sens de l’esprit à la place des vôtres pendant 1 round. Si votre esprit est neutralisé, vous devez effectuer un test de Force. Sur un échec, vous subissez des dégâts égaux à votre vitesse de guérison. ESPRIT LIÉ Esprit de Gabarit 1 Perception 10 (+0) ; vision des ténèbres Défense votre valeur de Volonté ; Santé votre vitesse de guérison Force —, Agilité 10 (+0), Intellect 10 (+0), Volonté10 (+0) Vitesse 10 Immunités dégâts des maladies, du feu, du froid et du poi- son ; cumul de Folie ; assourdi, aveuglé, empoisonné, endormi, fatigué, immobilisé, malade, ralenti Intangible. Les dégâts des armes sont réduits de moitié contre les esprits liés. De plus, ils peuvent traverser des objets solides et d’autres créatures et ignorent les effets des terrains difficiles. Lien renforcé. Tant que l’esprit est au maximum à portée moyenne de vous, il ne peut être charmé, contraint ou effrayé.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "CMP",
      "page": 15
    }
  },
  {
    "id": "cmp-gardien-frappe-d-immobilisation",
    "nom": "Frappe d’immobilisation",
    "tradition": null,
    "voie": "gardien",
    "type": "attaque",
    "rang": 1,
    "conditions": "Vous ne devez pas porter d’armure moyenne ou lourde.",
    "cible": null,
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Effectuez une attaque avec une arme. Vous effectuez le jet d’attaque avec 1 avantage et vous pouvez utiliser votre Volonté à la place de l’attribut que vous utiliseriez normalement. En cas de succès, en plus de subir les dégâts normaux, la cible est immobilisée pendant 1 min. Une créature immobilisée de cette manière peut utiliser une action pour effectuer un test de Force. Si elle réussit, elle se débarrasse de cette affliction.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "CMP",
      "page": 18
    }
  },
  {
    "id": "cmp-gardien-protection-des-terres",
    "nom": "Protection des terres",
    "tradition": null,
    "voie": "gardien",
    "type": "utilitaire",
    "rang": 1,
    "conditions": "Vous ne devez pas porter d’armure moyenne ou lourde et vous devez être au contact du sol.",
    "cible": null,
    "zone": "Un cercle au sol de 3 m de rayon centré sur un point à portée de votre allonge.",
    "duree": "1 min",
    "dureeNorm": {
      "type": "minutes",
      "n": 1
    },
    "effet": "Vous êtes immobilisé, enraciné sur place pour la durée du sort. Tant que vous êtes ainsi immobilisé, vous bénéficiez d’un bonus de +1 à votre Défense et, contre les créatures dans cette zone d’effet, vous effectuez vos jets d’attaque avec 2 avantages. De plus, une épaisse végétation se répand dans toute la zone et la transforme en terrain difficile. Caractéristiques. Santé +4 Magie. Vous découvrez une tradition ou vous appre- nez un sort. Magie du gardien renforcée. Vos attaques avec une arme infligent 1d6 dégâts supplémentaires aux cibles que vous avez immobilisées avec frappe d’immobilisation. De plus, augmentez la zone d’effet de protection des terres à 5 m de rayon. Caractéristiques. Santé +4, Puissance +1 Magie du gardien supérieure. Vous apprenez le sort gardien de la nature.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "CMP",
      "page": 18
    }
  },
  {
    "id": "cmp-gardien-gardien-de-la-nature",
    "nom": "Gardien de la nature",
    "tradition": null,
    "voie": "gardien",
    "type": "utilitaire",
    "rang": 2,
    "conditions": "Vous ne devez pas porter d’armure moyenne ou lourde.",
    "cible": null,
    "zone": null,
    "duree": "1 min",
    "dureeNorm": {
      "type": "minutes",
      "n": 1
    },
    "effet": "Vous vous transformez en gardien de la nature, un être immense doté d’une force et d’un pouvoir redoutables. Des bois de cerf poussent sur votre front, vos yeux s’embrasent d’une lumière émeraude et vos jambes se couvrent d’une épaisse fourrure verte. Chaque créature, autre que vous et les membres de votre groupe, qui voit votre transformation doit obtenir un succès à un test de Volonté ou être effrayée pendant 1 round. Vous conservez cette forme pendant la durée du sort. Tant que vous êtes transformé, vous gagnez les avantages suivants : • Votre Gabarit augmente de 1, pour un minimum de 2. • Vous gagnez un bonus de +2 en Défense. • Vous gagnez un bonus de +10 en Santé. • Vous gagnez un bonus de +2 en Vitesse. • Vos attaques avec une arme infligent 1d6 dégâts supplémentaires. Qu’ils le réalisent ou non, tous les mystiques suivent la voie de l’illumination, une transcendance du physique vers les royaumes spirituels. Ils découvrent en eux une source de puissance, une énergie qui provient de la région de l’âme appelée le Qi. En canalisant cette énergie, les mystiques repoussent leurs limites, se déplacent plus vite, soignent leurs propres blessures et combattent avec une force et une rapidité surnaturelles. Pendant des milliers d’années, des individus ont recherché l’éveil promis par la voie du mystique. Pour la plupart, c’est un voyage solitaire de découverte de soi avec de longues heures de méditation et d’entraînement. Certains parviennent à trouver des maîtres mystiques qui ont renoncé au confort de la civilisation afin d’accéder à une plus grande illumination dans l’isolement. Dans des temples retirés, des mystiques se rassemblent pour préserver les traditions transmises de génération en génération. On peut convaincre les occupants de ces temples d’enseigner ce qu’ils savent à d’autres. N’importe quel type de personnage peut devenir mystique. Les guerriers ont l’endurance et l’entraînement requis pour les champs de bataille, une solide fondation sur laquelle ils peuvent s’appuyer pour maîtriser les arts martiaux. Les prêtres désabusés par les divinités peuvent chercher des réponses au-delà de la foi et découvrir que la magie peut provenir d’eux-mêmes et non pas d’une divinité distante. Les roublards peuvent vouloir améliorer leurs compétences de combat, tandis que les magiciens qui deviennent mystiques parviennent à tisser leurs sorts avec des coups de pied et des frappes. d6 Développement de l’histoire Vous avez subi de grandes pertes ou de grandes souffrances et vous vous êtes réfugié dans un 1 monastère isolé. Après avoir terminé votre entraînement, vous êtes de nouveau prêt à affronter le monde. 2 Vous avez cherché et trouvé un maître mystique afin d’améliorer vos compétences de combat. Vous avez appris à mêler votre entraînement ma3 gique aux arts martiaux afin de développer votre propre style de combat. 4 vrir qu’en vous se trouvait une source de puissance magique. Vos talents sont le reflet de votre maîtrise grandissante de vos capacités cachées. Vous cherchez à transcender les limites de votre 5 corps et de votre esprit afin d’atteindre la véritable illumination. 6 d’assassins. Dans le cadre de votre initiation dans l’organisation, vous avez appris à maîtriser vos talents.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "CMP",
      "page": 19
    }
  },
  {
    "id": "cmp-alchimie-globe-acide",
    "nom": "Globe acide",
    "tradition": "alchimie",
    "voie": null,
    "type": "attaque",
    "rang": 0,
    "conditions": null,
    "cible": "Une créature ou un objet à portée courte",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Un globe luisant de matière corrosive apparaît dans votre main et vous le lancez sur une cible. Effectuez un jet d’attaque d’Intellect contre son Agilité. En cas de succès, elle subit 1d6 +2 dégâts.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": "La cible subit 1d6 dégâts supplémentaires.",
    "aura": null,
    "source": {
      "livre": "CMP",
      "page": 38
    }
  },
  {
    "id": "cmp-alchimie-identification-de-substance",
    "nom": "Identification de substance",
    "tradition": "alchimie",
    "voie": null,
    "type": "utilitaire",
    "rang": 0,
    "conditions": null,
    "cible": "Une substance que vous pouvez voir à portée courte.",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Vous découvrez le nom de la cible et ce qu’elle fait. Si la cible est une potion, vous découvrez aussi la formule pour la préparer avec le sort concoction de potion.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "CMP",
      "page": 38
    }
  },
  {
    "id": "cmp-alchimie-concoction-de-colle-superieure",
    "nom": "Concoction de colle supérieure",
    "tradition": "alchimie",
    "voie": null,
    "type": "utilitaire",
    "rang": 1,
    "conditions": "Vous devez avoir une trousse d’alchimiste et un petit récipient vide.",
    "cible": null,
    "zone": null,
    "duree": "8 heures ou jusqu’à utilisation",
    "dureeNorm": {
      "type": "autre",
      "texte": "8 heures ou jusqu’à utilisation"
    },
    "effet": "Concentrez-vous pendant 1 min en travaillant avec votre trousse d’alchimiste. Une fois ce délai écoulé, vous remplissez le récipient avec une colle supérieure (voir chapitre 3) qui conserve son pouvoir pendant toute la durée du sort.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "CMP",
      "page": 38
    }
  },
  {
    "id": "cmp-alchimie-concoction-de-potion",
    "nom": "Concoction de potion",
    "tradition": "alchimie",
    "voie": null,
    "type": "utilitaire",
    "rang": 1,
    "conditions": "Vous devez avoir une trousse d’alchimiste, un petit récipient vide et des ingrédients spéciaux d’une valeur égale à la moitié du prix de la potion.",
    "cible": null,
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Choisissez une potion que vous avez précédemment identifiée avec une utilisation du sort identification de substance puis concentrez-vous pendant 1 heure en travaillant avec votre trousse d’alchimiste. Une fois ce délai écoulé, vous remplissez le récipient avec une dose de la potion choisie.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "CMP",
      "page": 38
    }
  },
  {
    "id": "cmp-alchimie-concoction-de-remede",
    "nom": "Concoction de remède",
    "tradition": "alchimie",
    "voie": null,
    "type": "utilitaire",
    "rang": 1,
    "conditions": "Vous devez avoir une trousse d’alchimiste et un petit récipient vide.",
    "cible": null,
    "zone": null,
    "duree": "8 heures ou jusqu’à consommation",
    "dureeNorm": {
      "type": "autre",
      "texte": "8 heures ou jusqu’à consommation"
    },
    "effet": "Concentrez-vous pendant 1 min en travaillant avec votre trousse d’alchimiste. Une fois ce délai écoulé, vous remplissez le récipient avec un remède magique qui conserve son pouvoir pendant toute la durée du sort. Le remède est une potion. Toute créature qui l’ingère soigne autant de dégâts que la moitié de sa vitesse de guérison. Si celui qui l’ingère est malade, fatigué ou empoisonné, il peut effectuer un test de Force. En cas de succès, il se débarrasse d’une de ces afflictions.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "CMP",
      "page": 39
    }
  },
  {
    "id": "cmp-alchimie-concoction-de-fumee-liquide",
    "nom": "Concoction de fumée liquide",
    "tradition": "alchimie",
    "voie": null,
    "type": "utilitaire",
    "rang": 2,
    "conditions": "Vous devez avoir une trousse d’alchimiste et un petit récipient vide.",
    "cible": null,
    "zone": null,
    "duree": "8 heures ou jusqu’à utilisation",
    "dureeNorm": {
      "type": "autre",
      "texte": "8 heures ou jusqu’à utilisation"
    },
    "effet": "Concentrez-vous pendant 1 min en travaillant avec votre trousse d’alchimiste. Une fois ce délai écoulé, vous remplissez le récipient avec de la fumée liquide (voir chapitre 3) qui conserve son pouvoir pendant toute la durée du sort.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "CMP",
      "page": 39
    }
  },
  {
    "id": "cmp-alchimie-flechettes-acides",
    "nom": "Fléchettes acides",
    "tradition": "alchimie",
    "voie": null,
    "type": "attaque",
    "rang": 2,
    "conditions": null,
    "cible": "Jusqu’à trois créatures ou objets jusqu’à portée moyenne",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Vous projetez trois globes gélatineux de votre main. Répartissez ces globes comme vous le voulez entre les cibles. Pour chaque globe, effectuez un jet d’attaque d’Intellect contre l’Agilité de la cible désignée. En cas de succès, la cible subit 1d6 dégâts et, à la fin du round, subit 1d3 dégâts supplémentaires à moins d’utiliser une action pour se débarrasser de l’acide.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": "La cible subit 1d3 dégâts supplémentaires à la fin de chaque round pendant 1 min ou jusqu’à ce qu’elle utilise une action pour se débarrasser de l’acide.",
    "aura": null,
    "source": {
      "livre": "CMP",
      "page": 39
    }
  },
  {
    "id": "cmp-alchimie-concoction-de-poison-alchimique",
    "nom": "Concoction de poison alchimique",
    "tradition": "alchimie",
    "voie": null,
    "type": "utilitaire",
    "rang": 3,
    "conditions": "Vous devez avoir une trousse d’alchimiste et un petit récipient vide.",
    "cible": null,
    "zone": null,
    "duree": "8 heures ou jusqu’à utilisation",
    "dureeNorm": {
      "type": "autre",
      "texte": "8 heures ou jusqu’à utilisation"
    },
    "effet": "Concentrez-vous pendant 1 min en travaillant avec votre trousse d’alchimiste. Une fois ce délai écoulé, vous remplissez le récipient avec une substance magique qui conserve son pouvoir pendant toute la durée du sort ou jusqu’à ce qu’il soit utilisé. Une créature tenant le récipient peut utiliser une action pour le verser dans de la nourriture ou une boisson à portée de son allonge ou pour en enduire la lame d’une arme pointue ou tranchante ou pour en enduire trois flèches, carreaux ou fléchettes. Une créature qui ingère le poison ou qui subit des dégâts d’une arme empoisonnée doit réussir un test de Force avec 2 désavantages ou subir 5d6 + 10 dégâts et être empoisonnée pendant 1 min. Tant qu’elle est ainsi empoisonnée, la créature effectue un test de Force avec 2 désavantages à la fin de chaque round. À chaque fois qu’elle rate ce test, elle subit 1d6 dégâts.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "CMP",
      "page": 39
    }
  },
  {
    "id": "cmp-alchimie-concoction-de-potions-merveilleuses",
    "nom": "Concoction de potions merveilleuses",
    "tradition": "alchimie",
    "voie": null,
    "type": "utilitaire",
    "rang": 3,
    "conditions": "Vous devez avoir une trousse d’alchimiste et un petit récipient vide.",
    "cible": null,
    "zone": null,
    "duree": "8 heures ou jusqu’à utilisation",
    "dureeNorm": {
      "type": "autre",
      "texte": "8 heures ou jusqu’à utilisation"
    },
    "effet": "Constituant une société secrète basée à Lij, ces alchimistes ont créé cette organisation pour découvrir les secrets de la transmutation afin de transformer les métaux de base en or. Ils ont choisi le secret puisqu’ils pensent que leur travail pourrait provoquer la colère du Coffre qui contrôle la bourse et l’économie. L’or alchimique pourrait provoquer la dévaluation de la monnaie et plonger les marchés dans le chaos. Malgré tous les efforts pour s’assurer que les sorts d’Alchimie restent cachés, les secrets de cette tradition sont désormais connus d’individus qui sont beaucoup moins soucieux de maintenir le statu quo. Concentrez-vous pendant 1 min en travaillant avec votre trousse d’alchimiste. Une fois ce délai écoulé, vous remplissez le récipient d’un liquide magique qui conserve son pouvoir pendant toute la durée du sort. La concoction est une potion. Toute créature qui l’ingère soigne autant de dégâts que sa vitesse de guérison. De plus, pendant 1 min, celui qui l’a ingérée gagne un bonus de +2 en Vitesse et effectue ses jets d’attaque et ses tests avec 2 avantages.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "CMP",
      "page": 39
    }
  },
  {
    "id": "cmp-alchimie-liquefaction",
    "nom": "Liquéfaction",
    "tradition": "alchimie",
    "voie": null,
    "type": "attaque",
    "rang": 4,
    "conditions": null,
    "cible": "Une créature ou un objet à portée courte",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Vous projetez un puissant acide contre une cible. Effectuez un jet d’attaque d’Intellect contre son Agilité. En cas de succès contre une cible qui a une forme physique, celle-ci subit 3d6 + 5 dégâts. De plus, pendant 1 min ou jusqu’à ce que la cible utilise une action pour se débarrasser de l’acide, elle subit 2d6 dégâts à la fin de chaque round. Une créature neutralisée par les dégâts de ce sort se décompose en une masse de fluides visqueux et meurt.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": "La cible subit 2d6 dégâts supplémentaires.",
    "aura": null,
    "source": {
      "livre": "CMP",
      "page": 39
    }
  },
  {
    "id": "cmp-alchimie-pierre-philosophale",
    "nom": "Pierre philosophale",
    "tradition": "alchimie",
    "voie": null,
    "type": "utilitaire",
    "rang": 5,
    "conditions": "Vous devez avoir spécialement préparé une pierre pour lancer ce sort. Vous préparez la pierre en travaillant avec une trousse d’alchimiste pendant 1 heure et en utilisant des matériaux spéciaux pour une valeur de 10 co.",
    "cible": "La pierre que vous avez préparée",
    "zone": null,
    "duree": "24 heures ou jusqu’à utilisation",
    "dureeNorm": {
      "type": "autre",
      "texte": "24 heures ou jusqu’à utilisation"
    },
    "effet": "Vous touchez la cible et vous l’imprégnez de pouvoir pendant toute la durée de l’effet. Une créature tenant la pierre peut utiliser une action pour la mettre en contact avec une créature ou un objet à portée de son allonge. La pierre tombe en poussière et l’utilisateur applique un des effets suivants à la cible : • Une créature soigne tous ses dégâts. • Un objet est réparé et redevient entièrement fonctionnel. • Une créature se débarrasse de toutes ses afflictions. • Une créature réduit sa Folie de 1d6 et se débarrasse d’une manie. • Une créature morte revient à la vie avec des dégâts égaux à sa Santé -1. Une créature revenue à la vie de cette manière est affaiblie jusqu’à ce qu’elle se soit reposée. • 1,5 kg d’un objet est transformé en or. La valeur de 1,5 kg d’or est de 10 co.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "CMP",
      "page": 39
    }
  },
  {
    "id": "cmp-demonologie-griffes-de-tenebres",
    "nom": "Griffes de ténèbres",
    "tradition": "demonologie",
    "voie": null,
    "type": "attaque",
    "rang": 0,
    "conditions": null,
    "cible": "Une créature à portée courte",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Subissez 1 dégât. Une griffe noire se matérialise dans les airs et griffe la cible. Effectuez un jet d’attaque d’Intellect contre son Agilité. Sur un succès, la cible subit un montant de dégâts égal à 1d3 + votre valeur de Corruption.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": "De plus, vous déplacez la cible de 1 m et elle est affaiblie pendant 1 round.",
    "aura": null,
    "source": {
      "livre": "CMP",
      "page": 40
    }
  },
  {
    "id": "cmp-demonologie-soutien-demoniaque",
    "nom": "Soutien démoniaque",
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
    "effet": "Subissez 1 dégât. Pendant la durée du sort, vous effectuez tous vos jets d’attaque et vos tests avec 1 avantage. À chaque fois que vous échouez, vous gagnez 1 point de Folie. Vous ne devenez pas effrayé si vous gagnez des points de Folie de cette manière. Déclenchée. Quand vous effectuez un jet d’attaque ou un test, vous pouvez utiliser une action déclenchée pour lancer ce sort. Vous effectuez ce jet avec 2 avantages, mais si vous ratez, vous subissez 1d6 dégâts et vous gagnez 1 point de Folie. Après ce jet, le sort se termine.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "CMP",
      "page": 41
    }
  },
  {
    "id": "cmp-demonologie-faveur-du-seigneur-demon",
    "nom": "Faveur du seigneur démon",
    "tradition": "demonologie",
    "voie": null,
    "type": "utilitaire",
    "rang": 1,
    "conditions": null,
    "cible": null,
    "zone": null,
    "duree": "Voir l’effet",
    "dureeNorm": {
      "type": "autre",
      "texte": "Voir l’effet"
    },
    "effet": "Subissez 1d3 dégâts. L’ombre du Seigneur Démon tombe sur vous. Gagnez 1d6 points de Folie. À moins de devenir fou, vous augmentez votre Santé de 4d6 et vous effectuez tous vos jets d’attaque et vos tests avec 1 avantage. À la fin de chaque round, lancez 1d6. Sur un résultat de 6, l’effet se termine.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "CMP",
      "page": 41
    }
  },
  {
    "id": "cmp-demonologie-offrande-de-sang",
    "nom": "Offrande de sang",
    "tradition": "demonologie",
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
    "effet": "Subissez 1d3 dégâts. Pendant la durée du sort, quand vous utilisez un sort d’attaque, vous effectuez le jet d’attaque avec 1 avantage et les créatures effectuent leurs tests pour y résister avec 1 désavantage.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "CMP",
      "page": 41
    }
  },
  {
    "id": "cmp-demonologie-soumission-de-demon",
    "nom": "Soumission de démon",
    "tradition": "demonologie",
    "voie": null,
    "type": "attaque",
    "rang": 1,
    "conditions": null,
    "cible": "Un démon que vous pouvez voir à portée courte",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Subissez 1d3 dégâts et effectuez un jet d’attaque contre la Volonté de la cible. Si vous avez provoqué l’apparition de la cible en lançant un sort de Démonologie, vous effectuez ce jet avec 1 avantage. En cas de succès, la cible est contrainte pendant 1 min. En cas d’échec, le démon effectue ses jets d’attaque contre vous avec 1 avantage et est immunisé contre vos utilisations de ce sort.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": "Le démon est contraint jusqu’à ce que vous vous reposiez.",
    "aura": null,
    "source": {
      "livre": "CMP",
      "page": 41
    }
  },
  {
    "id": "cmp-demonologie-appel-d-un-demon-inferieur",
    "nom": "Appel d’un démon inférieur",
    "tradition": "demonologie",
    "voie": null,
    "type": "utilitaire",
    "rang": 2,
    "conditions": null,
    "cible": null,
    "zone": "Un cube d’espace de 1 m de côté à partir d’un point et reposant sur une surface solide à portée courte.",
    "duree": null,
    "dureeNorm": null,
    "effet": "Subissez 1d6 dégâts, ce qui provoque une déchirure dans la réalité au centre de la zone d’effet. Lancez 1d6 et consultez le tableau suivant : 6 Un démon moyen émerge de la déchirure qui se referme. 2–5 Un petit démon émerge de la déchirure qui se referme. 1 La déchirure se referme. Un démon qui émerge de la déchirure agit selon sa nature et reste sur le monde jusqu’à ce qu’il soit détruit.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "CMP",
      "page": 41
    }
  },
  {
    "id": "cmp-demonologie-murmures-du-vide",
    "nom": "Murmures du vide",
    "tradition": "demonologie",
    "voie": null,
    "type": "utilitaire",
    "rang": 2,
    "conditions": null,
    "cible": null,
    "zone": null,
    "duree": "Jusqu’à ce que vous terminiez une période de repos ou que vous utilisiez le dernier murmure",
    "dureeNorm": {
      "type": "autre",
      "texte": "Jusqu’à ce que vous terminiez une période de repos ou que vous utilisiez le dernier murmure"
    },
    "effet": "Subissez 1d6 dégâts. Vous entendez des murmures démentiels, des voix du Vide qui vous incitent à commettre d’épouvantables actes maléfiques. Pour chaque point de dégâts que vous avez subis, vous gagnez un murmure. À chaque fois que vous ratez un jet d’attaque ou un test, vous pouvez gagner 1 point de Folie pour dépenser un murmure afin de transformer cet échec en succès.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "CMP",
      "page": 41
    }
  },
  {
    "id": "cmp-demonologie-possession",
    "nom": "Possession",
    "tradition": "demonologie",
    "voie": null,
    "type": "attaque",
    "rang": 3,
    "conditions": null,
    "cible": "Une créature qui n’est pas un démon à portée courte",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Subissez 1d6 + 1 dégâts. Vous appelez un démon du Vide pour qu’il envahisse le corps de la cible. Effectuez un jet d’attaque d’Intellect contre la Volonté de la cible. Si elle a des points de Corruption, vous faites le jet d’attaque avec 1 avantage. En cas de succès, la cible gagne 1 point de Corruption et est possédée par le démon. Une cible ainsi possédée doit effectuer un tour rapide à chaque round et utiliser une action pour attaquer la créature la plus proche, en ayant recours à l’action Charger si cela est nécessaire. Si la cible ne peut pas attaquer, elle subit 2d6 dégâts et elle est stupéfaite pendant 1 round. À la fin de chaque round, lancez 1d6. Sur un résultat de 1, la victime se débarrasse de son affliction possédé.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": "Tant que la cible est possédée, elle bénéficie d’un bonus de +10 en Santé.",
    "aura": null,
    "source": {
      "livre": "CMP",
      "page": 41
    }
  },
  {
    "id": "cmp-demonologie-ombre-du-vide",
    "nom": "Ombre du vide",
    "tradition": "demonologie",
    "voie": null,
    "type": "utilitaire",
    "rang": 3,
    "conditions": null,
    "cible": null,
    "zone": "Obscurci par des ombres ou des ténèbres, un cube d’espace de 1 m de côté à partir d’un point et reposant sur une surface solide jusqu’à portée moyenne.",
    "duree": "1 min ou jusqu’à ce que l’ombre soit détruite",
    "dureeNorm": {
      "type": "autre",
      "texte": "1 min ou jusqu’à ce que l’ombre soit détruite"
    },
    "effet": "Subissez 1d6 + 1 dégâts. Une ombre apparaît dans la zone d’effet ; elle est contrainte par vous et perdure pendant la durée du sort. Chaque créature qui voit l’ombre pour la première fois doit effectuer un test de Volonté avec 1 désavantage. Une créature qui rate ce test est effrayée pendant la durée de l’effet.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "CMP",
      "page": 41
    }
  },
  {
    "id": "cmp-demonologie-appel-d-un-demon",
    "nom": "Appel d’un démon",
    "tradition": "demonologie",
    "voie": null,
    "type": "utilitaire",
    "rang": 4,
    "conditions": null,
    "cible": null,
    "zone": "Un cube d’espace de 2 m de côté à partir d’un point et reposant sur une surface solide à portée courte.",
    "duree": null,
    "dureeNorm": null,
    "effet": "Subissez 1d6 + 2 dégâts, ce qui provoque une déchirure dans la réalité au centre de la zone d’effet. Lancez 1d6 et consultez le tableau suivant : 6 Un grand démon émerge de la déchirure qui se referme. 2–5 Un démon moyen émerge de la déchirure qui se referme. 1 La déchirure se referme. Un démon qui émerge de la déchirure agit selon sa nature et reste sur le monde jusqu’à ce qu’il soit détruit.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "CMP",
      "page": 41
    }
  },
  {
    "id": "cmp-demonologie-ombre-du-seigneur-demon",
    "nom": "Ombre du seigneur démon",
    "tradition": "demonologie",
    "voie": null,
    "type": "attaque",
    "rang": 5,
    "conditions": null,
    "cible": null,
    "zone": "Une sphère avec un rayon égal à 3d6 m centrée sur un point à portée de votre allonge.",
    "duree": "3d6 rounds, ne peut se terminer avant",
    "dureeNorm": {
      "type": "autre",
      "texte": "3d6 rounds, ne peut se terminer avant"
    },
    "effet": "Subissez 2d6 dégâts. Des ténèbres magiques se répandent dans la zone qui est totalement obscurcie. Aucun mode de vision et aucune lumière ne peut percer ces ténèbres. Quand vous lancez le sort et à la fin de chaque round pendant toute sa durée, chaque créature vivante dans la zone d’effet doit effectuer un test de Volonté. Une créature effectue ce jet avec 1 désavantage pour chaque point de Corruption qu’elle possède. En cas d’échec, la créature subit 1 point de Folie. Si ce gain de Folie rend folle la créature, à la place, elle est possédée comme avec le sort possession. De plus, à la fin de chaque round pendant la durée du sort, le MJ choisit 1d6 créatures dans la zone d’effet. Chacune d’elles doit effectuer un test d’Agilité. Une créature qui échoue subit 2d6 + 3 dégâts ou la moitié si elle réussit. Une créature neutralisée par ces dégâts est aspirée dans le Vide et à jamais anéantie.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "CMP",
      "page": 41
    }
  },
  {
    "id": "cmp-mort-protection-contre-la-mort",
    "nom": "Protection contre la mort",
    "tradition": "mort",
    "voie": null,
    "type": "utilitaire",
    "rang": 0,
    "conditions": null,
    "cible": "Une créature vivante à portée de votre allonge",
    "zone": null,
    "duree": "1 h",
    "dureeNorm": {
      "type": "heures",
      "n": 1
    },
    "effet": "Vous touchez la cible et vous laissez sur sa peau un symbole en forme de crâne qui perdure pendant la durée de l’effet. Pendant ce temps, la cible effectue ses tests pour résister aux sorts de Mort avec 1 avantage et les jets d’attaque des sorts de Mort dirigés contre la cible s’effectuent avec 1 désavantage. De plus, quand la cible effectue un jet de destinée, elle peut lancer le dé deux fois et choisir le meilleur résultat.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "CMP",
      "page": 42
    }
  },
  {
    "id": "cmp-mort-toucher-mortel",
    "nom": "Toucher mortel",
    "tradition": "mort",
    "voie": null,
    "type": "attaque",
    "rang": 0,
    "conditions": null,
    "cible": "Une créature vivante à portée de votre allonge",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Un de vos doigts noircit tandis que vous le tendez pour toucher une cible. Faites un jet d’attaque de Volonté contre l’Agilité de la cible. En cas de succès, vous touchez la cible. Lancez 3d6. Si le total est supérieur ou égal à sa Santé, elle meurt. Sinon, elle est fatiguée pendant 1 round.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "CMP",
      "page": 42
    }
  },
  {
    "id": "cmp-mort-blessure",
    "nom": "Blessure",
    "tradition": "mort",
    "voie": null,
    "type": "attaque",
    "rang": 1,
    "conditions": null,
    "cible": "Une créature vivante à portée courte",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Des filaments d’énergie noire se rassemblent autour de la cible. Faites un jet d’attaque de Volonté contre sa Force. En cas de succès, elle subit 2d6 + 3 dégâts.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": "La cible subit 1d6 dégâts supplémentaires.",
    "aura": null,
    "source": {
      "livre": "CMP",
      "page": 42
    }
  },
  {
    "id": "cmp-mort-drain-de-vie",
    "nom": "Drain de vie",
    "tradition": "mort",
    "voie": null,
    "type": "attaque",
    "rang": 1,
    "conditions": null,
    "cible": "Une créature vivante à portée courte",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Vous tentez d’aspirer la vie d’une cible. Faites un jet d’attaque de Volonté contre sa Force. En cas de succès, la cible subit 1d6 + 3 dégâts et vous soignez la même valeur de dégâts.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": "La cible subit 1d6 dégâts supplémentaires et vous soignez la même valeur de dégâts.",
    "aura": null,
    "source": {
      "livre": "CMP",
      "page": 42
    }
  },
  {
    "id": "cmp-mort-stase",
    "nom": "Stase",
    "tradition": "mort",
    "voie": null,
    "type": "utilitaire",
    "rang": 1,
    "conditions": null,
    "cible": "Une créature vivante et consentante à portée de votre allonge",
    "zone": null,
    "duree": "8 h",
    "dureeNorm": {
      "type": "heures",
      "n": 8
    },
    "effet": "Vous touchez la cible et elle tombe à terre en étant vulnérable pendant toute la durée de l’effet. La cible semble morte pour toutes les créatures, sauf pour vous. Tant qu’elle est dans cet état, elle est immunisée contre les afflictions malade et empoisonnée, elle ne peut pas gagner de points de Folie et les dégâts qu’elle subit sont réduits de moitié. La cible ne peut rien voir, mais elle peut entendre et elle reste consciente du passage du temps.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "CMP",
      "page": 42
    }
  },
  {
    "id": "cmp-mort-decomposition",
    "nom": "Décomposition",
    "tradition": "mort",
    "voie": null,
    "type": "attaque",
    "rang": 2,
    "conditions": null,
    "cible": "Une créature avec un corps physique ou un objet à portée de votre allonge",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Faites un jet d’attaque de Volonté contre l’Agilité de la cible. En cas de succès, vous la touchez et vous lui infligez 2d6 dégâts tout en l’infectant avec une nécrose. Tant que vous vous concentrez, à la fin de chaque round, jusqu’à une durée maximale de 1 min, la cible subit 1d6 dégâts. Une créature neutralisée par ces dégâts meurt et se dissout en une mare de limon noir qui sèche après 1d6 heures. Les objets détruits par ces dégâts tombent en poussière.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": "La cible subit 1d6 dégâts supplémentaires.",
    "aura": null,
    "source": {
      "livre": "CMP",
      "page": 42
    }
  },
  {
    "id": "cmp-mort-souffle-empoisonne",
    "nom": "Souffle empoisonné",
    "tradition": "mort",
    "voie": null,
    "type": "attaque",
    "rang": 2,
    "conditions": null,
    "cible": null,
    "zone": "Un cône de 5 m de long ayant pour origine un point à portée de votre allonge.",
    "duree": null,
    "dureeNorm": null,
    "effet": "Vous exhalez un nuage de vapeur fétide qui se répand dans la zone d’effet avant de se dissiper. Toute créature présente dans la zone doit faire un test de Force. En cas d’échec, une créature subit 2d6 dégâts et est empoisonnée ; en cas de succès, elle ne subit que 1d6 dégâts. Une créature empoisonnée de cette manière doit obtenir un succès à un test de Force à la fin de chaque round ou subir 1d6 dégâts. Au bout du troisième test réussi, elle se débarrasse de cette affliction.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "CMP",
      "page": 42
    }
  },
  {
    "id": "cmp-mort-festin-des-ames",
    "nom": "Festin des âmes",
    "tradition": "mort",
    "voie": null,
    "type": "attaque",
    "rang": 3,
    "conditions": null,
    "cible": null,
    "zone": "Une sphère de 3 m de rayon centrée sur un point situé jusqu’à portée moyenne.",
    "duree": null,
    "dureeNorm": null,
    "effet": "Des filaments frémissants de ténèbres se répandent dans la zone d’effet et se dissipent. Toute créature vivante présente dans la zone doit faire un test de Force. Une créature qui échoue subit 5d6 dégâts ou la moitié si elle réussit. Une créature meurt si elle est neutralisée par ces dégâts. Si au moins une créature meurt à cause de ce sort, vous gagnez un bonus de 2d6 en Santé qui dure 1 heure.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "CMP",
      "page": 42
    }
  },
  {
    "id": "cmp-mort-toucher-du-lepreux",
    "nom": "Toucher du lépreux",
    "tradition": "mort",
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
    "effet": "Une de vos mains devient verte et des volutes de vapeur toxique s’en dégagent pendant toute la durée de l’effet. Quand vous effectuez une attaque à mains nues avec cette main, vous l’effectuez avec 1 avantage. En cas de succès, grâce au sort, la cible est malade. Tant qu’elle est malade à cause de ce sort, la cible ne peut plus soigner ses dégâts. De plus, la créature doit obtenir un succès à un test de Force à la fin de chaque round ou subir 3d6 dégâts. Au bout du troisième test réussi, elle se débarrasse de cette affliction. Les créatures rendues malades par ce sort peuvent répandre ce fléau par contact physique. Une créature sujette à un tel contact doit effectuer un test de Force. En cas d’échec, elle est rendue malade par le sort.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "CMP",
      "page": 42
    }
  },
  {
    "id": "cmp-mort-brume-mortelle",
    "nom": "Brume mortelle",
    "tradition": "mort",
    "voie": null,
    "type": "attaque",
    "rang": 4,
    "conditions": null,
    "cible": null,
    "zone": "Un cube en contact avec le sol, de 8 m de côté, s’étendant à partir d’un point jusqu’à portée longue.",
    "duree": "Concentration, jusqu’à 1 min",
    "dureeNorm": {
      "type": "concentration",
      "max": "jusqu’à 1 min"
    },
    "effet": "Une brume verte toxique se répand dans la zone d’effet et y demeure pendant toute la durée de l’effet ou jusqu’à ce qu’elle soit dispersée par le vent. La zone affectée est fortement obscurcie. À chaque fois que vous vous concentrez sur l’effet, vous pouvez déplacer la zone affectée de 5 m. Quand la brume apparaît, puis à la fin de chaque round, chaque créature vivante dans la zone d’effet doit effectuer un test de Force. La créature effectue son test avec 1 désavantage si elle est blessée. Une créature subit 3d6 dégâts et est empoisonnée pendant 1 round en cas d’échec et elle ne subit que la moitié des dégâts en cas de succès.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "CMP",
      "page": 42
    }
  },
  {
    "id": "cmp-mort-arret-du-c-ur",
    "nom": "Arrêt du cœur",
    "tradition": "mort",
    "voie": null,
    "type": "attaque",
    "rang": 5,
    "conditions": null,
    "cible": "Une créature vivante jusqu’à portée moyenne",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "La cible subit 30 dégâts.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "CMP",
      "page": 42
    }
  },
  {
    "id": "cmp-spiritualisme-esprit-vengeur",
    "nom": "Esprit vengeur",
    "tradition": "spiritualisme",
    "voie": null,
    "type": "attaque",
    "rang": 0,
    "conditions": null,
    "cible": "Une créature à portée courte dans votre champ de vision",
    "zone": null,
    "duree": "1 min",
    "dureeNorm": {
      "type": "minutes",
      "n": 1
    },
    "effet": "Un esprit vengeur se lie à la cible pendant la durée de l’effet. Une fois par round pendant cette durée, à chaque fois que la cible inflige des dégâts à une autre créature, cette dernière doit effectuer un test de Volonté. En cas d’échec, la créature subit 1 dégât supplémentaire et elle est effrayée pendant 1 round.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "CMP",
      "page": 43
    }
  },
  {
    "id": "cmp-spiritualisme-fleau-spirituel",
    "nom": "Fléau spirituel",
    "tradition": "spiritualisme",
    "voie": null,
    "type": "utilitaire",
    "rang": 0,
    "conditions": null,
    "cible": "Une arme à portée de votre allonge",
    "zone": null,
    "duree": "1 min",
    "dureeNorm": {
      "type": "minutes",
      "n": 1
    },
    "effet": "Vous touchez la cible. Pour toute la durée de l’effet, les attaques réussies avec la cible infligent des dégâts normaux aux esprits et aux autres créatures qui, normalement, ne subissent que la moitié des dégâts des armes.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "CMP",
      "page": 43
    }
  },
  {
    "id": "cmp-spiritualisme-controle-des-esprits",
    "nom": "Contrôle des esprits",
    "tradition": "spiritualisme",
    "voie": null,
    "type": "utilitaire",
    "rang": 1,
    "conditions": null,
    "cible": "Un esprit ou une créature (sous l’effet d’un sort de Spiritualisme que vous avez lancé) que vous pouvez voir à portée courte",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Effectuez un test de Volonté. En cas de succès, vous déplacez la cible jusqu’à la moitié de sa Vitesse et elle effectue une attaque contre une créature à portée de son allonge.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "CMP",
      "page": 43
    }
  },
  {
    "id": "cmp-spiritualisme-esprit-de-l-ours",
    "nom": "Esprit de l’ours",
    "tradition": "spiritualisme",
    "voie": null,
    "type": "utilitaire",
    "rang": 1,
    "conditions": null,
    "cible": "Une créature à portée courte dans votre champ de vision",
    "zone": null,
    "duree": "1 min",
    "dureeNorm": {
      "type": "minutes",
      "n": 1
    },
    "effet": "Un ours spectral apparaît et se déplace avec la cible pendant toute la durée de l’effet. Pendant ce temps, la cible gagne un bonus de +5 en Santé et elle effectue ses tests et ses jets d’attaque de Force avec 1 avantage.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "CMP",
      "page": 43
    }
  },
  {
    "id": "cmp-spiritualisme-esprit-du-loup",
    "nom": "Esprit du loup",
    "tradition": "spiritualisme",
    "voie": null,
    "type": "utilitaire",
    "rang": 1,
    "conditions": null,
    "cible": "Une créature à portée courte dans votre champ de vision",
    "zone": null,
    "duree": "1 min",
    "dureeNorm": {
      "type": "minutes",
      "n": 1
    },
    "effet": "Un loup spectral apparaît et se déplace avec la cible pendant toute la durée. Pendant la durée de cet effet, la cible effectue ses tests de Perception avec 1 avantage et ses attaques avec des armes infligent 1d6 dégâts supplémentaires.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "CMP",
      "page": 43
    }
  },
  {
    "id": "cmp-spiritualisme-esprit-de-l-aigle",
    "nom": "Esprit de l’aigle",
    "tradition": "spiritualisme",
    "voie": null,
    "type": "utilitaire",
    "rang": 2,
    "conditions": null,
    "cible": "Une créature à portée courte dans votre champ de vision",
    "zone": null,
    "duree": "1 min",
    "dureeNorm": {
      "type": "minutes",
      "n": 1
    },
    "effet": "Un aigle spectral apparaît et se déplace avec la cible pendant toute la durée. Pendant la durée de cet effet, la cible gagne un bonus de +4 en Vitesse, se déplace à pleine Vitesse sur les terrains difficiles et effectue ses tests et ses jets d’attaque d’Agilité avec 1 avantage.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "CMP",
      "page": 43
    }
  },
  {
    "id": "cmp-spiritualisme-esprit-du-tourment",
    "nom": "Esprit du tourment",
    "tradition": "spiritualisme",
    "voie": null,
    "type": "attaque",
    "rang": 2,
    "conditions": null,
    "cible": "Une créature que vous pouvez voir jusqu’à portée moyenne",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Un esprit haineux apparaît et attaque la cible. Faites un jet d’attaque de Volonté contre la Volonté de la cible. En cas de succès, l’esprit envahit le corps de la cible pendant 1 min. Pendant ce temps, la cible subit un malus de –5 en Santé, elle est affaiblie et ralentie.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": "Le malus à la Santé est de –10.",
    "aura": null,
    "source": {
      "livre": "CMP",
      "page": 43
    }
  },
  {
    "id": "cmp-spiritualisme-esprit-de-guerison",
    "nom": "Esprit de guérison",
    "tradition": "spiritualisme",
    "voie": null,
    "type": "utilitaire",
    "rang": 3,
    "conditions": null,
    "cible": "Une créature que vous pouvez voir jusqu’à portée moyenne",
    "zone": null,
    "duree": "1 min",
    "dureeNorm": {
      "type": "minutes",
      "n": 1
    },
    "effet": "Des lumières pâles apparaissent autour de la cible et se déplacent avec elle pendant la durée du sort. La cible soigne autant de dégâts que sa vitesse de guérison et, jusqu’à ce que le sort se termine, elle récupère de 1d6 dégâts supplémentaires à chaque fois qu’elle soigne des dégâts.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "CMP",
      "page": 43
    }
  },
  {
    "id": "cmp-spiritualisme-seance",
    "nom": "Séance",
    "tradition": "spiritualisme",
    "voie": null,
    "type": "utilitaire",
    "rang": 3,
    "conditions": "Vous devez faire un petit feu et saupoudrer une poudre spéciale d’une valeur de 1 sc dans ses flammes, qui deviennent vertes.",
    "cible": null,
    "zone": null,
    "duree": "Jusqu’à ce que vous terminiez une période de repos ou que vous utilisiez le dernier esprit",
    "dureeNorm": {
      "type": "autre",
      "texte": "Jusqu’à ce que vous terminiez une période de repos ou que vous utilisiez le dernier esprit"
    },
    "effet": "Vous respirez la fumée du feu et 2d6 esprits entrent en vous pendant la durée du sort. À chaque fois que vous effectuez un jet d’attaque ou un test, vous pouvez dépenser un esprit pour effectuer ce jet avec 1 avantage. Vous pouvez aussi utiliser une action pour dépenser trois esprits et poser une question au MJ à laquelle il ne peut répondre que par oui ou par non. Le MJ doit répondre sincèrement.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "CMP",
      "page": 43
    }
  },
  {
    "id": "cmp-spiritualisme-hurlement-du-wendigo",
    "nom": "Hurlement du wendigo",
    "tradition": "spiritualisme",
    "voie": null,
    "type": "attaque",
    "rang": 4,
    "conditions": null,
    "cible": null,
    "zone": "Une sphère de 10 m de rayon centrée sur un point que vous pouvez voir jusqu’à portée longue.",
    "duree": null,
    "dureeNorm": null,
    "effet": "L’esprit d’un wendigo, une monstruosité sauvage et terrifiante, apparaît au centre de la zone d’effet, hurle et disparaît. Chaque créature dans la zone d’effet qui peut entendre le cri doit effectuer un test de Volonté. Une créature subit 3d6 dégâts et est assourdie et effrayée pendant 1 round en cas d’échec et elle ne subit que la moitié des dégâts en cas de succès.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "CMP",
      "page": 43
    }
  },
  {
    "id": "cmp-spiritualisme-esprits-haineux",
    "nom": "Esprits haineux",
    "tradition": "spiritualisme",
    "voie": null,
    "type": "attaque",
    "rang": 5,
    "conditions": null,
    "cible": null,
    "zone": "Une sphère de 5 m de rayon centrée sur un point jusqu’à portée longue.",
    "duree": "1 round",
    "dureeNorm": {
      "type": "rounds",
      "n": 1
    },
    "effet": "Des esprits haineux se dispersent en volant à partir du centre de la zone d’effet et y restent jusqu’à la fin du sort. Toute créature qui s’y trouve ou qui y entre doit faire un test de Volonté. En cas d’échec, la créature subit 5d6 dégâts, est effrayée pendant 1 round et doit s’éloigner à sa pleine Vitesse du centre de la zone par le chemin le plus sûr. En cas de succès, elle ne subit que la moitié des dégâts et n’est pas affectée par les autres effets.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "CMP",
      "page": 43
    }
  },
  {
    "id": "cmp-telekinesie-controle-de-la-matiere",
    "nom": "Contrôle de la matière",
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
    "effet": "Pendant la durée du sort, vous pouvez utiliser une action pour déplacer un objet non tenu ou fixé de Gabarit 1 ou inférieur à portée courte de vous sur une distance maximale de 5 m. Vous pouvez aussi suspendre cet objet dans les airs en vous concentrant dessus.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "CMP",
      "page": 44
    }
  },
  {
    "id": "cmp-telekinesie-poussee-energique",
    "nom": "Poussée énergique",
    "tradition": "telekinesie",
    "voie": null,
    "type": "attaque",
    "rang": 0,
    "conditions": null,
    "cible": "Une créature ou un objet jusqu’à portée moyenne",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Vous concentrez votre pensée pour pousser la cible. Faites un jet d’attaque de Volonté contre sa Force. Si elle est plus grande que vous, vous effectuez le test avec 1 désavantage. En cas de succès, vous l’éloignez de vous d’un nombre de mètres égal à 1d3 + votre Puissance.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "CMP",
      "page": 44
    }
  },
  {
    "id": "cmp-telekinesie-arme-dansante",
    "nom": "Arme dansante",
    "tradition": "telekinesie",
    "voie": null,
    "type": "utilitaire",
    "rang": 1,
    "conditions": null,
    "cible": "Une arme que vous maniez ou que vous transportez, ou une arme à portée courte qui n’est ni maniée ni portée par une créature.",
    "zone": null,
    "duree": "1 min",
    "dureeNorm": {
      "type": "minutes",
      "n": 1
    },
    "effet": "La cible flotte à 2 m au-dessus du sol pendant la durée de l’effet. Quand vous lancez le sort, vous pouvez la déplacer d’une distance maximale de 10 m et attaquer une créature ou un objet à 1 m d’elle. Vous pouvez utiliser une action ou une action déclenchée pour répéter ce déplacement et cette attaque au cours des tours suivants. Vous attaquez comme si vous maniez l’arme en effectuant un jet d’attaque de Volonté.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "CMP",
      "page": 44
    }
  },
  {
    "id": "cmp-telekinesie-bouclier-telekinetique",
    "nom": "Bouclier télékinétique",
    "tradition": "telekinesie",
    "voie": null,
    "type": "utilitaire",
    "rang": 1,
    "conditions": null,
    "cible": null,
    "zone": null,
    "duree": "1 min ou jusqu’à ce que les dégâts infligés au bouclier soient égaux à votre Santé",
    "dureeNorm": {
      "type": "autre",
      "texte": "1 min ou jusqu’à ce que les dégâts infligés au bouclier soient égaux à votre Santé"
    },
    "effet": "Un bouclier invisible de force télékinétique vous enveloppe. Lancez 4d6. Le total est la Santé du bouclier. Pendant la durée de l’effet, tous les dégâts qui vous sont infligés affectent la Santé du bouclier.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "CMP",
      "page": 44
    }
  },
  {
    "id": "cmp-telekinesie-broyage",
    "nom": "Broyage",
    "tradition": "telekinesie",
    "voie": null,
    "type": "attaque",
    "rang": 1,
    "conditions": null,
    "cible": "Une créature ou un objet à portée courte",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Des bandes de force télékinétique s’enroulent autour de la cible et la broient. Faites un jet d’attaque de Volonté contre sa Force. En cas de succès, la cible subit 3d6 dégâts et doit obtenir un succès à un test de Force ou être affaiblie pendant 1 round.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": "La cible subit 1d6 dégâts supplémentaires.",
    "aura": null,
    "source": {
      "livre": "CMP",
      "page": 44
    }
  },
  {
    "id": "cmp-telekinesie-immobilisation",
    "nom": "Immobilisation",
    "tradition": "telekinesie",
    "voie": null,
    "type": "attaque",
    "rang": 2,
    "conditions": null,
    "cible": "Une créature jusqu’à portée moyenne",
    "zone": null,
    "duree": "Concentration, jusqu’à 1 min ou jusqu’à ce que la cible subisse des dégâts",
    "dureeNorm": {
      "type": "concentration",
      "max": "jusqu’à 1 min ou jusqu’à ce que la cible subisse des dégâts"
    },
    "effet": "Des bandes de force invisibles enveloppent la cible. Faites un jet d’attaque de Volonté contre sa Force. En cas de succès, la cible est vulnérable pendant la durée.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "CMP",
      "page": 44
    }
  },
  {
    "id": "cmp-telekinesie-levitation",
    "nom": "Lévitation",
    "tradition": "telekinesie",
    "voie": null,
    "type": "utilitaire",
    "rang": 2,
    "conditions": null,
    "cible": "Une créature ou un objet avec un Gabarit inférieur ou égal à 2 que vous pouvez voir jusqu’à portée moyenne",
    "zone": null,
    "duree": "Concentration, jusqu’à 1 min",
    "dureeNorm": {
      "type": "concentration",
      "max": "jusqu’à 1 min"
    },
    "effet": "Vous saisissez la cible avec une force télékinétique et vous la soulevez de 3 m dans les airs pendant la durée de l’effet. Si la cible n’est pas consentante ou si l’objet est en possession d’une autre créature, le sort devient une attaque. Vous n’affectez la cible que si vous obtenez un succès à un jet d’attaque de Volonté contre la Force de la cible ou la Force de la créature qui la tient. Tant qu’elle est suspendue dans les airs, la cible ne peut se déplacer quand s’aidant d’une surface qu’elle peut atteindre. Les jets d’attaque contre la Défense de la cible ou son Agilité s’effectuent avec 1 avantage. Quand vous vous concentrez sur cet effet, vous pouvez réduire ou augmenter l’altitude de la cible de 3 m.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "CMP",
      "page": 44
    }
  },
  {
    "id": "cmp-telekinesie-barriere-de-force",
    "nom": "Barrière de force",
    "tradition": "telekinesie",
    "voie": null,
    "type": "utilitaire",
    "rang": 3,
    "conditions": null,
    "cible": null,
    "zone": "Une ligne, jusqu’à 10 m de long, 10 m de hauteur et de 2,50 cm d’épaisseur, ayant pour origine un point situé jusqu’à portée longue.",
    "duree": "1 h",
    "dureeNorm": {
      "type": "heures",
      "n": 1
    },
    "effet": "Une barrière télékinétique invisible se forme dans la zone et y demeure pendant toute la durée. Rien ne peut la franchir physiquement et elle est immunisée contre tous les dégâts.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "CMP",
      "page": 44
    }
  },
  {
    "id": "cmp-telekinesie-vague-de-force",
    "nom": "Vague de force",
    "tradition": "telekinesie",
    "voie": null,
    "type": "attaque",
    "rang": 3,
    "conditions": null,
    "cible": null,
    "zone": "Une sphère de 3 m de rayon centrée sur un point situé jusqu’à portée moyenne.",
    "duree": null,
    "dureeNorm": null,
    "effet": "Une vague de force se propage à partir du centre de la zone d’effet. Tout ce qui se trouve dans la zone subit 5d6 dégâts et chaque créature et objet non tenu ou scellé est repoussé du centre de 1d6 m. Une créature qui obtient un succès à un test de Force subit la moitié des dégâts et n’est pas déplacée.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "CMP",
      "page": 44
    }
  },
  {
    "id": "cmp-telekinesie-bulle-de-force",
    "nom": "Bulle de force",
    "tradition": "telekinesie",
    "voie": null,
    "type": "attaque",
    "rang": 4,
    "conditions": null,
    "cible": "Une créature ou un objet avec un Gabarit inférieur ou égal à 2 jusqu’à portée longue",
    "zone": null,
    "duree": "Concentration, jusqu’à 1 min ou jusqu’à ce que vous éloigniez la bulle de vous au-delà d’une porte longue",
    "dureeNorm": {
      "type": "concentration",
      "max": "jusqu’à 1 min ou jusqu’à ce que vous éloigniez la bulle de vous au-delà d’une porte longue"
    },
    "effet": "Faites un jet d’attaque de Volonté contre l’Agilité de la cible. En cas de succès, la cible est piégée à l’intérieur d’une sphère de force invisible qui perdure pendant toute la durée du sort. La sphère est immunisée à tous les dégâts et rien de physique ne peut la franchir. À chaque fois que vous utilisez une action pour vous concentrer sur cet effet, vous pouvez déplacer la sphère et tout ce qui se trouve dedans de 5 m dans n’importe quelle direction.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "CMP",
      "page": 44
    }
  },
  {
    "id": "cmp-telekinesie-deflagration-telekinetique",
    "nom": "Déflagration télékinétique",
    "tradition": "telekinesie",
    "voie": null,
    "type": "attaque",
    "rang": 5,
    "conditions": null,
    "cible": null,
    "zone": "Une sphère de 5 m de rayon centrée sur un point à portée de votre allonge.",
    "duree": null,
    "dureeNorm": null,
    "effet": "Une force télékinétique, à laquelle vous êtes immunisé, explose à partir du centre de la zone d’effet. Tout ce qui se trouve dans la zone subit 5d6 dégâts et chaque créature et objet non tenu ou scellé est repoussé du centre de 1d6 m avant de tomber à terre. Une créature qui obtient un succès à un test de Force subit la moitié des dégâts et elle ne tombe pas à terre.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "CMP",
      "page": 44
    }
  },
  {
    "id": "cmp-nature-ligne-directrice",
    "nom": "Ligne directrice",
    "tradition": "nature",
    "voie": null,
    "type": "utilitaire",
    "rang": 1,
    "conditions": "Vous devez être à l’extérieur dans un environnement naturel.",
    "cible": null,
    "zone": null,
    "duree": "8 h",
    "dureeNorm": {
      "type": "heures",
      "n": 8
    },
    "effet": "Nommez une destination qui selon vous peut se trouver à une distance maximale de 100 km. Si c’est le cas, vous remarquez un chemin qui y mène. Ce chemin reste visible pour vous pendant la durée de l’effet. Tant que vous restez sur ce chemin, vous vous déplacez avec ceux qui vous suivent à deux fois votre déplacement normal. De plus, ce chemin masque vos traces et celles d’un maximum de dix autres créatures qui vous accompagnent.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "CMP",
      "page": 45
    }
  },
  {
    "id": "cmp-necromancie-perception-macabre",
    "nom": "Perception macabre",
    "tradition": "necromancie",
    "voie": null,
    "type": "utilitaire",
    "rang": 1,
    "conditions": null,
    "cible": "Une créature morte-vivante jusqu’à portée longue",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Effectuez un test d’Intellect. En cas de succès, vous projetez votre esprit dans le corps de la cible et vous pouvez percevoir votre environnement à partir de votre espace ou du sien. Vous pouvez utiliser une action pour passer d’un corps à l’autre. Si la cible est contrainte par vous, vous pouvez aussi faire en sorte que les sorts que vous lancez proviennent de son corps quand vous centrez vos perceptions sur elle.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "CMP",
      "page": 45
    }
  },
  {
    "id": "cmp-primordiale-espion-animal",
    "nom": "Espion animal",
    "tradition": "primordiale",
    "voie": null,
    "type": "utilitaire",
    "rang": 2,
    "conditions": null,
    "cible": "Un animal de Gabarit 1/2 ou inférieur que vous pouvez voir jusqu’à portée moyenne",
    "zone": null,
    "duree": "Jusqu’à ce que la cible soit inconsciente ou que vous soyez inconscient ; voir l’effet",
    "dureeNorm": {
      "type": "autre",
      "texte": "Jusqu’à ce que la cible soit inconsciente ou que vous soyez inconscient ; voir l’effet"
    },
    "effet": "Votre esprit s’immisce dans le corps de la cible et y reste pendant la durée de l’effet. Tant que vous vous y trouvez, vous utilisez toutes ses statistiques sauf son Intellect, sa Volonté, sa Folie et sa Corruption. Vous conservez vos talents et la connaissance de vos sorts. À moins que le corps que vous habitez puisse s’exprimer, vous ne pouvez lancer que des sorts qui ne nécessitent pas de parler et vous ne pouvez vous servir que des talents que ce corps peut utiliser. Votre corps est dans un état catatonique jusqu’au retour de votre esprit. Pendant que votre esprit réside dans la cible, à la fin de chaque heure, vous devez effectuer un test de Volonté. En cas d’échec, vous obtenez 1 point de Folie. Si ce gain de Folie vous fait devenir fou, votre esprit est détruit et votre corps reste en état catatonique jusqu’à ce qu’il meure.",
    "declenche": null,
    "sacrifice": "Vous pouvez dépenser une utilisation de ce sort pour lancer un sort Primordial de rang 1 ou inférieur que vous avez appris.",
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "CMP",
      "page": 45
    }
  },
  {
    "id": "cmp-divination-prophetie",
    "nom": "Prophétie",
    "tradition": "divination",
    "voie": null,
    "type": "utilitaire",
    "rang": 2,
    "conditions": null,
    "cible": null,
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Décrivez une activité qui peut se produire au cours de l’heure qui suit. Puis vous devez vous concentrer. Si vous le faites pendant au moins une minute, vous savez si cette activité se déroulera bien, se déroulera mal ou si ses conséquences sont incertaines.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "CMP",
      "page": 45
    }
  },
  {
    "id": "cmp-necromancie-rappel-de-l-ame",
    "nom": "Rappel de l’âme",
    "tradition": "necromancie",
    "voie": null,
    "type": "utilitaire",
    "rang": 2,
    "conditions": null,
    "cible": "Un corps qui n’a jamais été pris pour cible par ce sort. Vous savez s’il a déjà été affecté par ce sort en le touchant",
    "zone": null,
    "duree": "1 min ou jusqu’à ce que vous obteniez la réponse à votre troisième question",
    "dureeNorm": {
      "type": "autre",
      "texte": "1 min ou jusqu’à ce que vous obteniez la réponse à votre troisième question"
    },
    "effet": "Prononcez à voix haute le nom d’une créature morte en touchant le corps. Si l’âme de la créature nommée se trouve dans le Royaume des morts, elle s’insinue dans le corps et l’anime juste assez pour qu’il puisse parler, s’il dispose encore d’un moyen de s’exprimer. Vous pouvez lui poser jusqu’à trois questions. Il y répond en fonction de ce que l’âme savait quand elle était vivante. Une fois le sort terminé, l’âme quitte le corps. Si l’âme se trouve en Enfer, vous devez effectuer un test de Volonté avec un nombre de désavantages égal à sa Corruption, généralement 1d6 + 3. En cas de succès, vous attirez l’âme dans le corps, mais, avant de poser la première question, elle hurle et évoque les horreurs qu’elle subit en Enfer. Toute créature qui peut entendre ces sinistres révélations doit obtenir un succès à un test de Volonté ou gagner 1 point de Folie. Pour le reste, l’effet est semblable à une âme provenant du Royaume des morts, mais lorsque l’âme quitte le corps, le MJ lance secrètement 1d6. Sur un 6, l’âme jaillit du corps et devient un spectre qui vous attaque vous et vos compagnons.",
    "declenche": null,
    "sacrifice": "Vous pouvez dépenser une utilisation de ce sort pour lancer un sort de Nécromancie de rang 1 ou inférieur que vous avez appris.",
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "CMP",
      "page": 45
    }
  },
  {
    "id": "cmp-runique-rune-destructrice",
    "nom": "Rune destructrice",
    "tradition": "runique",
    "voie": null,
    "type": "utilitaire",
    "rang": 2,
    "conditions": "Vous devez utiliser un kit d’écriture et des encres rares pour un total de 1 co pour tracer une rune sur la cible.",
    "cible": "Un point sur un objet qui peut être ouvert ou fermé à portée de votre allonge",
    "zone": null,
    "duree": "1 jour ou jusqu’à déclenchement",
    "dureeNorm": {
      "type": "autre",
      "texte": "1 jour ou jusqu’à déclenchement"
    },
    "effet": "Vous touchez la rune et elle disparaît. Quand une créature autre que vous ouvre l’objet marqué par la rune, une déflagration de feu se propage dans un cône de 6 m de long à partir de la cible. Tout ce qui se trouve dans la zone subit 3d6 + 5 dégâts. Une créature qui obtient un succès à un test d’Agilité subit la moitié des dégâts.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "CMP",
      "page": 45
    }
  },
  {
    "id": "cmp-protection-pentagramme-d-emprisonnement",
    "nom": "Pentagramme d’emprisonnement",
    "tradition": "protection",
    "voie": null,
    "type": "utilitaire",
    "rang": 3,
    "conditions": "Vous devez passer 1 min à utiliser un kit d’écriture et de rares ingrédients d’une valeur d’au moins 1 ca pour tracer un pentagramme centré autour d’un point situé sur une surface horizontale que vous pouvez atteindre. Le pentagramme est à l’intérieur d’un cercle de 1 m de rayon.",
    "cible": "Le pentagramme que vous avez tracé",
    "zone": null,
    "duree": "24 heures ou jusqu’à déclenchement",
    "dureeNorm": {
      "type": "autre",
      "texte": "24 heures ou jusqu’à déclenchement"
    },
    "effet": "Le pentagramme devient invisible. Quand une créature autre que vous se déplace dans l’espace occupé par le pentagramme invisible, ce dernier redevient visible et émet une intense lumière rouge. La créature qui l’a déclenché est immobilisée et il n’y a aucun moyen de lui faire quitter cet espace. Tant que la créature demeure immobilisée de cette manière, à la fin de chaque heure, elle peut effectuer un test d’Intellect. En cas de succès, elle se débarrasse de l’affliction et le pentagramme disparaît.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "CMP",
      "page": 45
    }
  },
  {
    "id": "cmp-nature-secrets-de-la-terre",
    "nom": "Secrets de la terre",
    "tradition": "nature",
    "voie": null,
    "type": "utilitaire",
    "rang": 3,
    "conditions": null,
    "cible": null,
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Touchez un élément naturel tel qu’un arbre ancien, un énorme rocher, un profond gouffre ou une formation rocheuse. Si vous maintenez le contact et que vous vous concentrez pendant 1 min, vous apprenez trois informations exactes au sujet de la zone qui vous entoure sur une distance maximale de 15 km.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "CMP",
      "page": 45
    }
  },
  {
    "id": "cmp-theurgie-expiation",
    "nom": "Expiation",
    "tradition": "theurgie",
    "voie": null,
    "type": "utilitaire",
    "rang": 6,
    "conditions": "Vous devez avoir une fiole d’eau bénite et un symbole sacré.",
    "cible": "Une créature",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Vous touchez la cible. Si vous maintenez le contact et que vous vous concentrez pendant 1 min, la cible doit effectuer un test de Volonté. En cas de succès, elle réduit sa Corruption de 1d3. En cas d’échec, vous et la cible subissez 1d6 points de dégâts par point de Corruption qu’elle possède. Ce chapitre pour les maîtres de jeu contient des ressources supplémentaires pour créer des aventures pour L’Ombre du Seigneur Démon. La magie imprègne le monde, un champ invisible d’énergie qui permet de lancer des sorts, d’effectuer des incantations ou de bénéficier d’autres capacités surnaturelles. Certains lieux sont plus imprégnés de magie que d’autres, comme les sites regorgeant d’une ancienne puissance, des endroits où se sont produites de terribles destructions ou des localités sous l’influence de forces surnaturelles et étranges. Un site magique peut être limité à quelques mètres ou aussi vaste qu’un château. Vous pouvez ajouter les éléments suivants à certains sites pour les rendre magiques. Un tel lieu est hanté par la mort, généralement après avoir été le théâtre de terribles crimes sanglants. Les actes qui y ont été perpétrés sont si horribles que les esprits des morts y sont confinés, condamnés à revivre encore et encore leurs derniers instants jusqu’à la fin du monde. Dans un site hanté, chaque fois que le total d’un jet d’attaque ou d’un test est égal à 0 ou moins, lancez 1d6 et consultez le tableau Hantises pour voir ce qui se passe. La hantise provient d’un point de votre choix à portée courte de la créature qui la déclenche. 1 Une apparition se manifeste pendant 1d6 rounds. 2 trouve à portée courte et qui peut l’entendre doit réussir un test de Volonté ou être effrayée pendant 1 round. 3 5 m de rayon et perdure pendant 1 round. Les créatures dans la zone d’effet effectuent leurs tests de Perception avec 1 désavantage. 4 chute pendant 1 min. Les liquides dans la zone d’effet, y compris les potions, gèlent. Ils décongèlent 1 min après avoir été retirés de la zone d’effet. 5 Une zone de 1d3 m de rayon se couvre de sang, d’excréments ou d’autres matériaux organiques. Des esprits tentent de posséder les vivants. Chaque créature à portée courte de la hantise doit réussir un test de Volonté ou être contrainte pendant 1 round. 6 Une créature contrainte utilise ses actions pour attaquer ses alliés. À la fin de chaque round, une créature contrainte peut effectuer un jet de Volonté. Si elle réussit, elle se débarrasse de cette affliction.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "CMP",
      "page": 45
    }
  },
  {
    "id": "cmp-ame-se-rappeler-un-succes-passe",
    "nom": "Se rappeler un succès passé",
    "tradition": "ame",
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
    "effet": "La prochaine fois que vous faites un jet d’attaque ou un test avant la fin du sort, vous faites le jet avec 2 avantages.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "CMP",
      "page": 88
    }
  },
  {
    "id": "cmp-ame-surmonter-une-affliction",
    "nom": "Surmonter une affliction",
    "tradition": "ame",
    "voie": null,
    "type": "utilitaire",
    "rang": 0,
    "conditions": null,
    "cible": null,
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Effectuez un test de Volonté. En cas de succès, vous supprimez une affliction dont vous êtes victime.",
    "declenche": "Quand vous obtenez une affliction, vous pouvez utiliser une action déclenchée pour lancer ce sort. Faites un test de Volonté avec 1 désavantage. En cas de succès, vous n’obtenez pas l’affliction.",
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "CMP",
      "page": 88
    }
  },
  {
    "id": "cmp-ordre-frapper-l-ame",
    "nom": "Frapper l’âme",
    "tradition": "ordre",
    "voie": null,
    "type": "attaque",
    "rang": 1,
    "conditions": null,
    "cible": "Une créature à portée de votre allonge",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Quand vous lancez ce sort, vous attaquez la cible en la frappant à mains nues. Vous effectuez le jet d’attaque avec 3 avantages et vous pouvez utiliser votre Volonté à la place de l’attribut que vous utiliseriez normalement. En cas de succès, la cible subit 1d6 dégâts supplémentaires. Si la cible est vivante, de chair et de sang et si elle possède une âme, elle cumule également 1 point de Folie et devient affaiblie pendant 1 round.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": "Les dégâts supplémentaires s’élèvent à 2d6.",
    "aura": null,
    "source": {
      "livre": "CMP",
      "page": 88
    }
  },
  {
    "id": "cmp-ame-ouvrir-le-troisieme-il",
    "nom": "Ouvrir le troisième œil",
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
    "effet": "Pendant toute la durée du sort, vos jets d’attaque ignorent les désavantages imposés par l’obscurcissement ou l’invisibilité. De plus, vous ne pouvez pas être aveuglé.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "CMP",
      "page": 88
    }
  },
  {
    "id": "cmp-ame-supprimer-les-blessures",
    "nom": "Supprimer les blessures",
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
    "effet": "Pendant toute la durée du sort, dès que vous subissez des dégâts, vous réduisez leur montant de 1d3 (minimum 0).",
    "declenche": "Quand vous subissez des dégâts, vous pouvez utiliser une action déclenchée pour lancer ce sort. Vous réduisez à 0 les dégâts et le sort prend fin.",
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "CMP",
      "page": 88
    }
  },
  {
    "id": "cmp-ame-arpenter-le-ciel",
    "nom": "Arpenter le ciel",
    "tradition": "ame",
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
    "effet": "Vous pouvez vous déplacer en volant pendant toute la durée du sort. À la fin de chaque round, vous pouvez utiliser une action déclenchée pour prolonger la durée de 1 round (jusqu’à un maximum de 1 min).",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "CMP",
      "page": 88
    }
  },
  {
    "id": "cmp-ame-coup-fracassant",
    "nom": "Coup fracassant",
    "tradition": "ame",
    "voie": null,
    "type": "attaque",
    "rang": 2,
    "conditions": null,
    "cible": "Une créature ou un objet à portée de votre allonge",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Quand vous lancez ce sort, vous attaquez la cible en la frappant à mains nues. Vous effectuez le jet d’attaque avec 3 avantages et vous pouvez utiliser votre Volonté à la place de l’attribut que vous utiliseriez normalement. En cas de succès, la cible subit 2d6 dégâts supplémentaires. Si la cible est une créature artificielle ou un objet, les dégâts supplémentaires s’élèvent à 2d6.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": "Les dégâts supplémentaires s’élèvent à 3d6.",
    "aura": null,
    "source": {
      "livre": "CMP",
      "page": 88
    }
  },
  {
    "id": "cmp-ame-dephasage",
    "nom": "Déphasage",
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
    "effet": "Pendant toute la durée du sort, les dégâts des armes que vous subissez sont réduits de moitié et vos attaques infligent des dégâts réduits de moitié. Vous pouvez vous déplacer à travers des créatures et des objets solides, et vous ignorez les effets des terrains difficiles que vous traversez.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "CMP",
      "page": 88
    }
  },
  {
    "id": "cmp-ame-velocite",
    "nom": "Vélocité",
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
    "effet": "Quand vous lancez ce sort, vous pouvez à nouveau utiliser une action lors du même tour. Pendant toute la durée du sort, quand vous faites un tour rapide, vous pouvez vous déplacer d’une distance maximale égale à votre Vitesse et utiliser une action quand vous voulez lors de votre déplacement. Quand vous faites un tour lent, vous pouvez vous déplacer d’une distance maximale égale à deux fois votre Vitesse et utiliser une action quand vous voulez lors de votre déplacement. Vous pouvez utiliser deux actions déclenchées par round et vous imposez 1 désavantage aux jets d’attaque effectués contre vous.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "CMP",
      "page": 88
    }
  },
  {
    "id": "cmp-ame-dechiqueter-l-ame",
    "nom": "Déchiqueter l’âme",
    "tradition": "ame",
    "voie": null,
    "type": "attaque",
    "rang": 4,
    "conditions": null,
    "cible": "Une créature ou un objet à portée de votre allonge",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Quand vous lancez ce sort, vous attaquez la cible en la frappant à mains nues. Vous effectuez le jet d’attaque avec 3 avantages et vous pouvez utiliser votre Volonté à la place de l’attribut que vous utiliseriez normalement. En cas de succès, la cible subit 2d6 dégâts supplémentaires. Si la cible est de chair et de sang, vivante et si c’est un être mortel, elle obtient également 2d6 points de Folie et doit réussir un test de Volonté ou être stupéfaite pendant 1 min.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": "Les dégâts supplémentaires s’élèvent à 4d6.",
    "aura": null,
    "source": {
      "livre": "CMP",
      "page": 88
    }
  },
  {
    "id": "cmp-ame-recuperation-transcendante",
    "nom": "Récupération transcendante",
    "tradition": "ame",
    "voie": null,
    "type": "utilitaire",
    "rang": 5,
    "conditions": null,
    "cible": null,
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Vous faites appel à la puissance de votre âme pour restaurer votre santé et votre vitalité. Vous soignez tous vos dégâts, supprimez toutes vos afflictions, tous vos malus à vos attributs et vos caractéristiques, et vous réduisez votre total de Folie de 1d3. Effet secondaire. Pendant une minute après la fin du sort, vous effectuez vos tests et jets d’attaque avec 1 avantage.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "CMP",
      "page": 88
    }
  },
  {
    "id": "cmp-convocation-investiture-de-la-brute",
    "nom": "Investiture de la brute",
    "tradition": "convocation",
    "voie": null,
    "type": "utilitaire",
    "rang": 0,
    "conditions": "Vous devez avoir un talisman de la Brute.",
    "cible": null,
    "zone": null,
    "duree": "1 min",
    "dureeNorm": {
      "type": "minutes",
      "n": 1
    },
    "effet": "Vous assujettissez le daémon appelé la Brute, ce qui vous donne une apparence étrange et difforme. Vous bénéficiez d’un bonus de +4 à votre Santé jusqu’à la fin du sort. Effet secondaire. Vous devez réussir un test d’Intellect ou vous gagnez 1 point de Folie.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "CMP",
      "page": 89
    }
  },
  {
    "id": "cmp-convocation-investiture-du-robuste",
    "nom": "Investiture du robuste",
    "tradition": "convocation",
    "voie": null,
    "type": "utilitaire",
    "rang": 0,
    "conditions": "Vous devez avoir un talisman du Robuste.",
    "cible": null,
    "zone": null,
    "duree": "1 min",
    "dureeNorm": {
      "type": "minutes",
      "n": 1
    },
    "effet": "Vous assujettissez le daémon appelé le Robuste, ce qui fait apparaître des excroissances bosselées partout sur votre corps. Vous bénéficiez d’un bonus de +1 à votre Défense jusqu’à la fin du sort. Effet secondaire. Vous devez réussir un test d’Intellect ou vous cumulez 1 point de Folie.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "CMP",
      "page": 89
    }
  },
  {
    "id": "cmp-convocation-investiture-du-champion-radieux",
    "nom": "Investiture du champion radieux",
    "tradition": "convocation",
    "voie": null,
    "type": "attaque",
    "rang": 1,
    "conditions": "Vous devez avoir un talisman du Champion radieux.",
    "cible": null,
    "zone": null,
    "duree": "1 min",
    "dureeNorm": {
      "type": "minutes",
      "n": 1
    },
    "effet": "Vous assujettissez le daémon appelé le Champion radieux pour que de la lumière irradie de votre corps et que vos armes se mettent à briller. Quand vous assujettissez le daémon, de la lumière vive jaillit d’un point dans votre espace dans un rayon de 1,50 m. Chaque créature dotée de la vue dans la zone d’effet doit réussir un test d’Agilité ou elle est affaiblie pendant 1 round. Jusqu’à la fin du sort, vous bénéficiez des avantages suivants : • Les zones plongées dans les ombres et les ténèbres à 5 m ou moins de vous deviennent des zones éclairées. • Quand vous faites une attaque avec une arme, la lumière de l’arme s’intensifie et votre attaque inflige 1d3 dégâts supplémentaires. Effet secondaire. Vous devez réussir un test d’Intellect ou vous gagnez 1d3 points de Folie.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "CMP",
      "page": 90
    }
  },
  {
    "id": "cmp-convocation-investiture-du-prince-de-feu",
    "nom": "Investiture du prince de feu",
    "tradition": "convocation",
    "voie": null,
    "type": "attaque",
    "rang": 1,
    "conditions": "Vous devez avoir un talisman du Prince de Feu.",
    "cible": null,
    "zone": null,
    "duree": "1 min",
    "dureeNorm": {
      "type": "minutes",
      "n": 1
    },
    "effet": "Vous assujettissez le daémon appelé le Prince de Feu, ce qui fait disparaître la peau de votre visage et apparaître une couronne de feu brûlante sur votre tête. Quand vous lancez le sort, du feu se répand dans un rayon de 2 m autour d’un point dans votre espace. Le feu inflige 1d6 dégâts à tout ce qui se trouve dans la zone, vous excepté. Chaque créature dans la zone d’effet qui obtient un succès à un test d’Agilité subit la moitié des dégâts. Jusqu’à la fin du sort, vous bénéficiez des avantages suivants : • Les dégâts de feu que vous subissez sont réduits de moitié. • Vous pouvez utiliser une action pour lancer un projectile de feu sur une créature ou un objet à portée courte. Effectuez un jet d’attaque d’Intellect contre son Agilité. En cas de succès, le projectile atteint la cible et lui inflige 1d6 + 2 dégâts. Effet secondaire. Vous devez réussir un test d’Intellect ou vous cumulez 1d3 points de Folie.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "CMP",
      "page": 90
    }
  },
  {
    "id": "cmp-convocation-investiture-du-traitre",
    "nom": "Investiture du traître",
    "tradition": "convocation",
    "voie": null,
    "type": "utilitaire",
    "rang": 1,
    "conditions": "Vous devez avoir un talisman du Traître.",
    "cible": null,
    "zone": null,
    "duree": "1 min",
    "dureeNorm": {
      "type": "minutes",
      "n": 1
    },
    "effet": "Vous assujettissez le daémon appelé le Traître, ce qui enveloppe votre corps d’ombres. Jusqu’à la fin du sort, vous bénéficiez des avantages suivants : • Vous gagnez le trait vision des ombres, ce qui vous permet de voir dans des zones obscurcies par les ombres comme si elles étaient éclairées. • Des ombres magiques s’étendent depuis un point dans votre espace dans un rayon de 1,50 m. Les ombres obscurcissent partiellement les espaces qu’elles recouvrent. • Quand le résultat de votre jet d’attaque est un échec, vous pouvez transformer cet échec en succès. Le cas échéant, vous ou un membre de votre groupe que vous désignez subissez 1d6 + 1 dégâts. Effet secondaire. Vous devez réussir un test d’Intellect ou vous cumulez 1d3 points de Folie.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "CMP",
      "page": 90
    }
  },
  {
    "id": "cmp-convocation-investiture-de-l-imposteur",
    "nom": "Investiture de l’imposteur",
    "tradition": "convocation",
    "voie": null,
    "type": "attaque",
    "rang": 2,
    "conditions": "Vous devez avoir un talisman de l’Imposteur.",
    "cible": null,
    "zone": null,
    "duree": "1 min",
    "dureeNorm": {
      "type": "minutes",
      "n": 1
    },
    "effet": "Vous assujettissez le daémon appelé l’Imposteur ; vous devenez ainsi bizarrement grand et incroyablement fin, et vous vous déplacez comme une araignée. Jusqu’à la fin du sort, vous bénéficiez des avantages suivants : • Vous effectuez vos jets d’attaque en situations sociales avec 3 avantages. En outre, quand le total du jet d’attaque est de 20 ou plus et qu’il dépasse le seuil de difficulté de 5 ou plus, la cible est également charmée pendant 1 min. • À la fin du round, grâce aux paroles que vous leur murmurez, vous déplacez d’un maximum de 2 m chaque créature de votre choix dans un rayon de 2 m autour de vous. • Vous pouvez utiliser une action pour effectuer un jet d’attaque d’Intellect contre la Volonté d’une créature à portée courte qui peut vous voir. En cas de succès, elle est effrayée pendant 1 min. Effet secondaire. Vous devez réussir un test d’Intellect ou vous cumulez 1d6 points de Folie.",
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
      "livre": "CMP",
      "page": 90
    }
  },
  {
    "id": "cmp-convocation-investiture-du-seigneur-de-guerre",
    "nom": "Investiture du seigneur de guerre",
    "tradition": "convocation",
    "voie": null,
    "type": "utilitaire",
    "rang": 2,
    "conditions": "Vous devez avoir un talisman du Seigneur de guerre.",
    "cible": null,
    "zone": null,
    "duree": "1 min",
    "dureeNorm": {
      "type": "minutes",
      "n": 1
    },
    "effet": "Vous assujettissez le daémon appelé le Seigneur de guerre ; du sang se met à dégouliner de vos pores le long de votre corps. Jusqu’à la fin du sort, vous bénéficiez des avantages suivants : • Chaque créature dans un rayon de 2 m autour de vous inflige 1d6 dégâts supplémentaires avec ses attaques d’arme. • Vous pouvez utiliser une action déclenchée à votre tour pour désigner une créature à portée courte qui peut vous voir et vous entendre. La créature ciblée peut utiliser une action déclenchée pour porter une attaque avec une arme. Cette attaque inflige 1d6 dégâts supplémentaires. Effet secondaire. Vous devez réussir un test d’Intellect ou vous gagnez 1d6 points de Folie.",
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
      "livre": "CMP",
      "page": 90
    }
  },
  {
    "id": "cmp-convocation-investiture-de-la-vierge-de-la-lune",
    "nom": "Investiture de la vierge de la lune",
    "tradition": "convocation",
    "voie": null,
    "type": "utilitaire",
    "rang": 3,
    "conditions": "Vous devez avoir un talisman de la Vierge de la Lune.",
    "cible": null,
    "zone": null,
    "duree": "10 min",
    "dureeNorm": {
      "type": "minutes",
      "n": 10
    },
    "effet": "Vous assujettissez le daémon de la Vierge de la Lune, ce qui fait tournoyer des particules de lumière stellaire autour de vous. Jusqu’à la fin du sort, vous bénéficiez des avantages suivants : • Si une créature utilise un sort pour vous attaquer ou pour attaquer une autre créature à portée courte de vous, vous pouvez imposer 1 désavantage au jet d’attaque ou conférer 1 avantage au test pour y résister. • À chaque fois que vous lancez un sort offensif, vous effectuez votre jet d’attaque avec 1 avantage et les créatures effectuent leurs tests pour y résister avec 1 désavantage. • Quand une créature vous attaque avec une arme et rate son jet d’attaque, vous pouvez utiliser une action déclenchée pour vous téléporter vers un espace dégagé dans votre champ de vision à portée courte. Effet secondaire. Vous devez réussir un test d’Intellect ou vous cumulez 1d6 + 1 points de Folie.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "CMP",
      "page": 90
    }
  },
  {
    "id": "cmp-convocation-investiture-du-desir-incarne",
    "nom": "Investiture du désir incarné",
    "tradition": "convocation",
    "voie": null,
    "type": "attaque",
    "rang": 3,
    "conditions": "Vous devez avoir un talisman du Désir incarné.",
    "cible": null,
    "zone": null,
    "duree": "10 min",
    "dureeNorm": {
      "type": "minutes",
      "n": 10
    },
    "effet": "Vous assujettissez le daémon appelé Désir incarné, ce qui incite autrui à vous percevoir comme un individu extrêmement beau. Quand vous lancez le sort, chaque créature à portée courte qui peut vous voir doit réussir un test de Volonté ou être charmée jusqu’à la fin du sort ou jusqu’à ce qu’elle subisse le moindre dégât. Jusqu’à la fin du sort, vous bénéficiez des avantages suivants : • Vous effectuez vos jets d’attaque en situations sociales avec 3 avantages. En outre, si le total de votre jet est de 20 ou plus et qu’il dépasse le seuil de difficulté de 5 ou plus, la cible est également charmée jusqu’à la fin du sort ou jusqu’à ce qu’elle subisse le moindre dégât. • Quand une créature vous attaque avec une arme, vous pouvez utiliser une action déclenchée pour effectuer un jet d’attaque d’Intellect contre sa Volonté. En cas de succès, la créature est charmée pendant 1 round. Effet secondaire. Vous devez réussir un test d’Intellect ou vous cumulez 1d6 + 1 points de Folie.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "CMP",
      "page": 90
    }
  },
  {
    "id": "cmp-convocation-investiture-du-cornu",
    "nom": "Investiture du cornu",
    "tradition": "convocation",
    "voie": null,
    "type": "attaque",
    "rang": 4,
    "conditions": "Vous devez avoir un talisman du Cornu.",
    "cible": null,
    "zone": null,
    "duree": "10 min",
    "dureeNorm": {
      "type": "minutes",
      "n": 10
    },
    "effet": "Vous assujettissez le daémon appelé le Cornu, ce qui fait apparaître une grande corne de chaque côté de votre tête et de la fourrure sur vos jambes. De plus, vos pieds deviennent des sabots. Quand vous assujettissez le daémon, s’il y a une créature jusqu’à portée moyenne, vous vous déplacez immédiatement jusqu’à ce qu’elle soit à portée de votre allonge et vous effectuez un jet d’attaque d’Intellect avec 3 avantages contre sa Défense. En cas de réussite, la cible subit 5d6 dégâts, elle s’éloigne de vous de 1d6 m en ligne droite puis tombe à terre. Jusqu’à la fin du sort, vous bénéficiez des avantages suivants : • Votre Gabarit augmente de 1, en arrondissant à l’entier le plus proche. • Vous gagnez un bonus de +10 en Santé. • Vous pouvez utiliser une action pour frapper une cible à portée de votre allonge avec vos cornes. Effectuez un jet d’attaque d’Intellect avec 2 avantages contre la Défense de la cible. En cas de succès, vous frappez la cible avec vos cornes et lui infligez 2d6 dégâts. Vous la déplacez ensuite d’un maximum de 3 m dans la direction de votre choix. Effet secondaire. Vous devez réussir un test d’Intellect ou vous cumulez 1d6 + 2 points de Folie.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "CMP",
      "page": 91
    }
  },
  {
    "id": "cmp-convocation-investiture-de-la-mere-de-tout",
    "nom": "Investiture de la mère de tout",
    "tradition": "convocation",
    "voie": null,
    "type": "utilitaire",
    "rang": 5,
    "conditions": "Vous devez avoir un talisman de la Mère de Tout.",
    "cible": null,
    "zone": null,
    "duree": "10 min",
    "dureeNorm": {
      "type": "minutes",
      "n": 10
    },
    "effet": "Vous assujettissez le daémon appelé la Mère de Tout, ce qui vous donne l’aspect d’une femme massive, nue et dotée d’une douzaine de seins. Quand vous lancez le sort, une vague d’énergie revigorante jaillit de vous. Chaque créature vivante dans un rayon de 5 m autour de vous gagne un bonus de +10 à sa Santé jusqu’à la fin du sort. En outre, une créature ne peut pas être fatiguée tant qu’elle bénéficie de ce bonus. Jusqu’à la fin du sort, vous bénéficiez des avantages suivants : • Vous gagnez un bonus de +10 en Santé. • Vous pouvez utiliser une action à votre tour pour sup- primer l’une des afflictions suivantes sur une créature à portée courte dans votre champ de vision : aveuglé, charmé, contraint, étourdi, assourdi, malade, fatigué, effrayé, affaibli, empoisonné ou stupéfait. • À la fin de chaque round, vous pouvez désigner jusqu’à trois créatures blessées à portée courte. Chaque créature désignée soigne un nombre de dégâts égal à sa vitesse de guérison. Effet secondaire. Vous devez réussir un test d’Intellect ou vous cumulez 2d6 points de Folie. Les origines de la tradition du Métal remontent aux premiers pratiquants de la magie de la Terre, quand les sorts du Métal étaient considérés comme une spécialité au sein de cette antique tradition. Pratiquée par les nains, les taupéens et les gnomes, la magie du Métal s’est avérée utile pour fabriquer rapidement des objets métalliques et pour renforcer les défenses. Quand certains utilisateurs de magie comprirent que la découverte de cette tradition ne les obligeait pas à négocier avec un génie pour obtenir les noms secrets du fer et d’autres métaux, le Métal commença à être traité comme une tradition à part entière et clairement distincte des traditions élémentaires. L’utilisation de la magie du Métal a peu à peu disparu de la surface du monde après les terribles pertes subies par les nains contre les monstres souterrains et l’abandon de cette tradition par les gnomes, qui préféraient approfondir leur compréhension de la magie de la Terre. Seuls les taupéens ont conservé les secrets et ont rétabli la tradition, d’une certaine façon, lors de leur émergence à la surface. Ceux qui étudient la magie du Métal constatent que leur savoir les change au fur et à mesure qu’il grandit. Au début, ils perçoivent une forte odeur de métal flotter dans l’air et sentent même parfois son goût sur le bout de leur langue. Les utilisateurs les plus avertis voient également leur chair changer en prenant la teinte du fer ou de la rouille. D’anciennes légendes affirment que les véritables maîtres ont abandonné chair et sang pour approfondir leur compréhension de cette magie et sont devenus des créatures de fer compact. Personne, cependant, n’a jamais pu confirmer la véracité de ces légendes.",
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
      "livre": "CMP",
      "page": 91
    }
  },
  {
    "id": "cmp-metal-faconner-le-metal",
    "nom": "Façonner le métal",
    "tradition": "metal",
    "voie": null,
    "type": "utilitaire",
    "rang": 0,
    "conditions": null,
    "cible": "Un objet métallique à portée de votre allonge que vous pourriez tenir à deux mains.",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Vous touchez la cible qui prend alors la consistance du mastic dans vos mains tant que vous restez en contact physique avec elle. Vous pouvez donner à l’objet la forme de votre choix en la modelant, en la tordant ou en lui retirant des morceaux. Toute partie de la cible qui n’est pas en contact physique avec vous retrouve sa solidité normale.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "CMP",
      "page": 91
    }
  },
  {
    "id": "cmp-metal-incassable",
    "nom": "Incassable",
    "tradition": "metal",
    "voie": null,
    "type": "utilitaire",
    "rang": 0,
    "conditions": null,
    "cible": "Un objet à portée de votre allonge",
    "zone": null,
    "duree": "1 min",
    "dureeNorm": {
      "type": "minutes",
      "n": 1
    },
    "effet": "Vous touchez la cible. Pendant toute la durée du sort, la Santé de la cible est doublée et elle ne subit que la moitié des dégâts que lui infligent les armes.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "CMP",
      "page": 91
    }
  },
  {
    "id": "cmp-metal-aiguiser",
    "nom": "Aiguiser",
    "tradition": "metal",
    "voie": null,
    "type": "utilitaire",
    "rang": 1,
    "conditions": null,
    "cible": "Une arme à portée de votre allonge qui a un tranchant ou une pointe en métal.",
    "zone": null,
    "duree": "1 min",
    "dureeNorm": {
      "type": "minutes",
      "n": 1
    },
    "effet": "Vous touchez la cible pour qu’elle devienne extraordinairement aiguisée pendant toute la durée du sort. Dès qu’une créature attaque avec l’arme, obtient un résultat de 20 ou plus à son jet d’attaque et dépasse le seuil de difficulté de 5 ou plus, la cible de l’attaque subit 1d6 dégâts supplémentaires.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "CMP",
      "page": 91
    }
  },
  {
    "id": "cmp-metal-peau-barbelee",
    "nom": "Peau barbelée",
    "tradition": "metal",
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
    "effet": "Des barbelures en acier émergent de votre peau jusqu’à vous recouvrir entièrement de pointes acérées. Ces pointes restent pendant toute la durée du sort, après quoi elles se rétractent dans votre chair et disparaissent. Jusqu’à la fin du sort, vos attaques à mains nues infligent 1d6 dégâts supplémentaires. En outre, une créature subit 1d6 dégâts quand elle vous saisit.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "CMP",
      "page": 91
    }
  },
  {
    "id": "cmp-metal-rouille",
    "nom": "Rouille",
    "tradition": "metal",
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
    "effet": "La peau sur l’une de vos mains rougit et s’effrite comme de la rouille au moindre de vos mouvements. Ce changement reste effectif pendant toute la durée du sort. Vous pouvez toucher plusieurs objets en fer à portée de votre allonge. Vous devez utiliser une action pour chaque objet touché de la sorte avant la fin du sort. Vous pouvez également tenter de toucher un objet en fer porté ou transporté par une créature autre que vous, mais vous devez pour cela réussir un jet d’attaque de Force ou d’Agilité contre l’Agilité de la cible. Quand vous touchez un tel objet, celui-ci subit 2d6 dégâts à cause de la rouille qui se propage sur sa surface. Si les dégâts détruisent l’objet, celui-ci se désintègre.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "CMP",
      "page": 92
    }
  },
  {
    "id": "cmp-metal-force-d-acier",
    "nom": "Force d’acier",
    "tradition": "metal",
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
    "effet": "Vous touchez la cible et lui conférez une force d’acier. Pendant toute la durée du sort, la cible gagne un bonus de +1 en Défense, un bonus de +5 en Santé et elle inflige 1d6 dégâts supplémentaires avec ses attaques d’armes de mêlée. De plus, la Vitesse de la cible tombe à 2 si elle n’est pas déjà inférieure à 2 et les créatures qui l’attaquent gagnent 1 avantage à leurs jets d’attaque.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "CMP",
      "page": 92
    }
  },
  {
    "id": "cmp-metal-fusillade",
    "nom": "Fusillade",
    "tradition": "metal",
    "voie": null,
    "type": "attaque",
    "rang": 2,
    "conditions": null,
    "cible": null,
    "zone": "Un cône de 5 m de long ayant pour origine un point à portée de votre allonge.",
    "duree": null,
    "dureeNorm": null,
    "effet": "92 Un déferlement d’aiguilles de fer jaillit de vos doigts tendus en infligeant 2d6 + 1 dégâts à tout ce qui se trouve dans la zone d’effet. Chaque créature dans la zone d’effet doit effectuer un test d’Agilité ; elle ne subit que la moitié des dégâts en cas de réussite. Les fées dans la zone d’effet effectuent le test avec 1 désavantage et subissent 1d6 dégâts supplémentaires en cas d’échec ou de succès.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "CMP",
      "page": 92
    }
  },
  {
    "id": "cmp-metal-cage-de-fer",
    "nom": "Cage de fer",
    "tradition": "metal",
    "voie": null,
    "type": "attaque",
    "rang": 3,
    "conditions": null,
    "cible": null,
    "zone": "Un cube de 3 m de côté, posé sur le sol, dont le point d’origine se trouve à portée courte.",
    "duree": "1 h (voir l’effet)",
    "dureeNorm": {
      "type": "autre",
      "texte": "1 h (voir l’effet)"
    },
    "effet": "Vous créez une cage aux barreaux de fer, dont les bords correspondent à ceux de la zone d’effet, et qui perdure pendant toute la durée du sort. La cage a un Gabarit de 3, une Défense de 5 et une Santé de 60. Le sort prend fin immédiatement dès qu’elle est détruite. Les créatures de Gabarit 1/2 ou plus petites peuvent se faufiler entre les barreaux. Une créature qui réussit un test de Force avec 3 désavantages peut tordre les barreaux pour créer un espace plus important. Une créature dans la zone d’effet quand vous lancez le sort peut utiliser une action déclenchée pour effectuer un test d’Agilité. En cas de succès, elle bondit hors de la zone d’effet avant que la cage ne se forme, en se déplaçant vers un espace inoccupé adjacent à la zone d’effet. S’il n’y a aucun espace inoccupé, la créature se déplace dans un espace occupé au choix du MJ puis tombe à terre.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "CMP",
      "page": 92
    }
  },
  {
    "id": "cmp-metal-magnetiser",
    "nom": "Magnétiser",
    "tradition": "metal",
    "voie": null,
    "type": "attaque",
    "rang": 3,
    "conditions": null,
    "cible": "Un objet métallique jusqu’à portée moyenne dans votre champ de vision, porté ou transporté par une créature autre que vous.",
    "zone": null,
    "duree": "1 min",
    "dureeNorm": {
      "type": "minutes",
      "n": 1
    },
    "effet": "Vous créez un puissant champ magnétique centré sur l’objet et qui émane de lui pendant toute la durée du sort. Tous les objets métalliques de Gabarit 1/2 ou plus petits dans un rayon de 5 m autour de la cible, qui ne sont ni portés ni transportés par une créature, volent infailliblement vers la cible, à condition que la trajectoire en ligne droite qu’ils empruntent soit dégagée. Ces objets se collent sur la cible et ne peuvent être détachés, à moins qu’une créature réussisse un test de Force avec 2 désavantages par objet. Si la cible est portée par une créature, celle-ci subit 1 dégât par objet qui la frappe. La cible et toutes les créatures dans un rayon de 10 m autour d’elle se déplacent à mi-Vitesse si elles portent une armure entièrement ou partiellement métallique. Les créatures dans un rayon de 10 m autour de la cible qui attaquent avec une arme de mêlée composée de métal effectuent leurs jets d’attaque avec 3 désavantages. Enfin, les attaques à distance effectuées contre la cible avec des munitions composées même partiellement de métal sont automatiquement réussies. Toutefois, le sort impose 3 désavantages aux jets d’attaque effectués contre des créatures et des objets dans un rayon de 10 m autour de la cible avec des armes à distance utilisant des munitions métalliques.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "CMP",
      "page": 92
    }
  },
  {
    "id": "cmp-metal-repousser-le-metal",
    "nom": "Repousser le métal",
    "tradition": "metal",
    "voie": null,
    "type": "utilitaire",
    "rang": 4,
    "conditions": null,
    "cible": null,
    "zone": "Une sphère de 3 m de rayon centrée sur un point jusqu’à portée longue.",
    "duree": null,
    "dureeNorm": null,
    "effet": "Vous tentez d’expulser de la zone d’effet tous les objets métalliques et les créatures composées de métal, comme décrit ci-après. Créatures et armures. Toutes les créatures composées de métal ou portant une armure métallique doivent faire un test de Force avec 3 désavantages. En cas d’échec, une créature s’éloigne de 1d6 + 3 m en ligne droite du point d’origine de la zone d’effet. Pour chaque mètre qu’elle ne peut franchir de cette façon à cause d’une surface solide sur sa trajectoire, elle subit 1d6 dégâts à cause de l’impact. Objets non arrimés. Les objets métalliques non arrimés s’éloignent de 2d6 + 3 m en ligne droite du point d’origine de la zone d’effet. Une créature sur la trajectoire d’un objet doit réussir un test d’Agilité ou subir 1d6 dégâts à cause de l’impact. Les objets métalliques arrimés, tels que ceux que l’on tient en main ou ceux entreposés dans des contenants ou fixés d’une façon ou d’une autre sur une surface solide, peuvent se tordre ou se déformer dans la direction opposée au point d’origine en fonction de leur composition, à la discrétion du MJ. Objets métalliques portés ou transportés. Le sort peut arracher les objets métalliques que portent ou transportent des créatures dans la zone d’effet. Une créature qui tient un objet en main doit réussir un test de Force avec 3 désavantages ou l’objet s’éloigne en volant, comme décrit dans le paragraphe Objets non arrimés ci-dessus. De plus, les bijoux, les bourses contenant des pièces de monnaie et les munitions métalliques sont tous arrachés des créatures qui les portent, selon les mêmes effets que ceux décrits précédemment.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "CMP",
      "page": 93
    }
  },
  {
    "id": "cmp-metal-chair-en-fer",
    "nom": "Chair en fer",
    "tradition": "metal",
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
    "effet": "Votre chair prend une teinte grise et se solidifie jusqu’à devenir aussi dur que du fer, même si vous pouvez toujours bouger normalement. La transformation reste effective pendant toute la durée du sort. Jusqu’à la fin du sort, vous obtenez les avantages et désavantages suivants : • Vous gagnez un bonus de +3 à la Défense (maximum 25). • Votre Vitesse devient 4. • Vos jets d’attaque et vos tests d’Agilité et de Force su- bissent 1 désavantage. • Les dégâts que vous subissez, quelles que soient leurs sources, sont réduits de moitié. • Il est impossible de vous déplacer contre votre volonté. • Vos attaques à mains nues infligent 2d6 dégâts supplémentaires. La magie de l’Ordre est née des lois appliquées à la réalité par les génies lorsqu’ils ont donné forme à la matière. Les sorts de l’Ordre éliminent l’aléatoire, s’opposent à l’avancée du Chaos et empêchent autrui de modifier l’environnement. L’Ordre est une ancienne tradition tombée en désuétude il y a fort longtemps. Mais aujourd’hui, la démence et l’incertitude qui affectent le monde ont poussé certains individus à s’intéresser de nouveau à cette magie. Les savants de la tradition de l’Ordre sont souvent sévères, concentrés et intolérants.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "CMP",
      "page": 93
    }
  },
  {
    "id": "cmp-ordre-imposer-la-predictibilite",
    "nom": "Imposer la prédictibilité",
    "tradition": "ordre",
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
    "effet": "Vous touchez la cible. Choisissez un nombre entre 1 et 6. Une fois par round pendant toute la durée du sort, quand la cible bénéficie d’au moins 1 avantage ou désavantage, le sort remplace le nombre obtenu au dé par celui que vous avez choisi.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "CMP",
      "page": 93
    }
  },
  {
    "id": "cmp-ordre-neutraliser-le-chaos",
    "nom": "Neutraliser le chaos",
    "tradition": "ordre",
    "voie": null,
    "type": "utilitaire",
    "rang": 0,
    "conditions": null,
    "cible": "Une créature à portée courte",
    "zone": null,
    "duree": "1 min",
    "dureeNorm": {
      "type": "minutes",
      "n": 1
    },
    "effet": "Pendant toute la durée du sort, chaque fois que la cible lance un d20, elle remplace le nombre obtenu par un 10. Ou chaque 10 qu’elle obtient au dé est remplacé par un 20.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "CMP",
      "page": 93
    }
  },
  {
    "id": "cmp-ordre-bouclier-de-l-ordre",
    "nom": "Bouclier de l’ordre",
    "tradition": "ordre",
    "voie": null,
    "type": "utilitaire",
    "rang": 1,
    "conditions": null,
    "cible": "Une créature à portée de votre allonge",
    "zone": null,
    "duree": "1 min",
    "dureeNorm": {
      "type": "minutes",
      "n": 1
    },
    "effet": "Vous touchez la cible et l’entourez d’un halo de lumière pâle pendant toute la durée du sort. Jusqu’à la fin du sort, la lumière impose 2 désavantages aux jets d’attaque effectués par la cible. Le nombre de désavantages augmente de 1 si le jet d’attaque est effectué au cours de l’incantation d’un sort, et de 1 en plus si c’est un sort de Chaos.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "CMP",
      "page": 93
    }
  },
  {
    "id": "cmp-ordre-constance",
    "nom": "Constance",
    "tradition": "ordre",
    "voie": null,
    "type": "utilitaire",
    "rang": 1,
    "conditions": null,
    "cible": null,
    "zone": "Une sphère de 5 m de rayon centrée sur un point à portée de votre allonge.",
    "duree": "1 min",
    "dureeNorm": {
      "type": "minutes",
      "n": 1
    },
    "effet": "Une faible lumière grisâtre se répand dans la zone d’effet pendant toute la durée du sort. La zone d’effet se déplace avec vous en restant centrée sur un point à portée de votre allonge. Quand vous lancez ce sort, choisissez un nombre entre 1 et 6. Jusqu’à la fin du sort, vous pouvez remplacer le nombre obtenu sur les d6 des créatures dans la zone d’effet par celui que vous avez choisi.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": {
      "rayonM": 5,
      "familles": [
        "lumiere"
      ],
      "suit": true
    },
    "source": {
      "livre": "CMP",
      "page": 93
    }
  },
  {
    "id": "cmp-ordre-rationalite",
    "nom": "Rationalité",
    "tradition": "ordre",
    "voie": null,
    "type": "utilitaire",
    "rang": 1,
    "conditions": null,
    "cible": "Une créature à portée de votre allonge",
    "zone": null,
    "duree": "1 min",
    "dureeNorm": {
      "type": "minutes",
      "n": 1
    },
    "effet": "Vous touchez la cible et supprimez toutes les afflictions suivantes dont elle est victime : charmé, contraint, étourdi, effrayé et surpris. Si la cible est victime de démence, celle-ci prend fin. En outre, si elle est sous l’effet d’un trait émotionnel obtenu par le biais d’un talent ou d’un trait, tel que le talent Berserk du berserker, cet effet prend aussi fin. Par la suite et pendant toute la durée du sort, la cible ne ressent plus aucune émotion forte telle que la colère, l’amour ou la haine. La cible est immunisée contre les effets qui provoquent ces états émotionnels.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "CMP",
      "page": 93
    }
  },
  {
    "id": "cmp-ordre-conformite",
    "nom": "Conformité",
    "tradition": "ordre",
    "voie": null,
    "type": "attaque",
    "rang": 2,
    "conditions": null,
    "cible": null,
    "zone": "Une sphère de 3 m de rayon centrée sur un point dans l’espace que vous occupez.",
    "duree": "Concentration, jusqu’à 1 min",
    "dureeNorm": {
      "type": "concentration",
      "max": "jusqu’à 1 min"
    },
    "effet": "Votre bouche émet un bourdonnement pendant toute la durée du sort. Quand vous lancez le sort et à chaque fois que vous utilisez une action pour vous concentrer dessus, vous pouvez désigner l’utilisation d’une action, telle qu’attaquer avec une arme ou un sort, ou aider. Jusqu’à la fin du round, chaque créature dans la zone d’effet qui peut vous entendre fait ses jets d’attaque ou ses tests pour accomplir l’action désignée avec 3 avantages. Si ces créatures font quoi que ce soit d’autre lors de leur tour, elles effectuent leurs jets d’attaque ou leurs tests avec 3 désavantages.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "CMP",
      "page": 93
    }
  },
  {
    "id": "cmp-ordre-immobilite",
    "nom": "Immobilité",
    "tradition": "ordre",
    "voie": null,
    "type": "attaque",
    "rang": 2,
    "conditions": null,
    "cible": "Une créature jusqu’à portée courte dans votre champ de vision",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Faites un jet d’attaque de Volonté contre la Volonté de la cible. Si la Santé de la cible est égale ou inférieure à 15, faites le jet avec 1 avantage. Si elle est égale ou supérieure à 25, faites le jet avec 1 désavantage. En cas de succès, elle est immobilisée pendant 1 min. Tant qu’elle est immobilisée de cette façon, elle est également vulnérable, mais les dégâts qu’elle subit sont réduits de moitié, quelles que soient leurs sources.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "CMP",
      "page": 94
    }
  },
  {
    "id": "cmp-ordre-coup-pour-coup",
    "nom": "Coup pour coup",
    "tradition": "ordre",
    "voie": null,
    "type": "utilitaire",
    "rang": 3,
    "conditions": null,
    "cible": null,
    "zone": "Une sphère de 3 m de rayon centrée sur un point dans l’espace que vous occupez.",
    "duree": "1 min",
    "dureeNorm": {
      "type": "minutes",
      "n": 1
    },
    "effet": "Des glyphes étranges se répandent dans la zone d’effet pendant toute la durée du sort. La zone d’effet se déplace avec vous en restant centrée sur un point dans l’espace que vous occupez. Jusqu’à la fin du sort, dès qu’une créature dans la zone d’effet, vous y compris, subit des dégâts, vous pouvez désigner une créature différente dans la zone d’effet pour qu’elle subisse le même montant de dégâts.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": {
      "rayonM": 3,
      "familles": [
        "zone"
      ],
      "suit": true
    },
    "source": {
      "livre": "CMP",
      "page": 94
    }
  },
  {
    "id": "cmp-ordre-inertie",
    "nom": "Inertie",
    "tradition": "ordre",
    "voie": null,
    "type": "attaque",
    "rang": 3,
    "conditions": null,
    "cible": null,
    "zone": "Un cône de 5 m de long ayant pour origine un point dans l’espace que vous occupez.",
    "duree": null,
    "dureeNorm": null,
    "effet": "Vous criez un ordre. Chaque créature qui vous entend dans la zone d’effet doit réussir un test de Volonté ou être immobilisée pendant 1 min. Tant qu’une créature est immobilisée de la sorte, elle confère 1 avantage aux jets d’attaque effectués contre elle et elle fait ses tests d’Agilité pour résister aux attaques avec 3 désavantages.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "CMP",
      "page": 94
    }
  },
  {
    "id": "cmp-ordre-dictat",
    "nom": "Dictat",
    "tradition": "ordre",
    "voie": null,
    "type": "attaque",
    "rang": 4,
    "conditions": null,
    "cible": "Une créature jusqu’à portée moyenne qui peut vous entendre",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Décrivez un type d’activité que l’on peut accomplir en utilisant une action. Si la cible comprend ce que vous dites, effectuez un jet d’attaque de Volonté contre sa Volonté. Si sa Santé est égale ou inférieure à 30, vous réussissez automatiquement. En cas de succès, pendant une minute, dès que la cible utilise une action pour accomplir l’activité que vous avez décrite, elle doit faire un test de Volonté avec 2 désavantages. En cas de succès, elle accomplit l’activité, mais effectue les jets d’attaque ou tests associés avec 1 désavantage. En cas d’échec, la cible cumule 1d6 points de Folie et l’action n’est pas réalisée.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "CMP",
      "page": 94
    }
  },
  {
    "id": "cmp-ordre-oripeaux-de-la-loi",
    "nom": "Oripeaux de la loi",
    "tradition": "ordre",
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
    "effet": "Des glyphes luisants apparaissent dans les airs autour de vous et restent pendant toute la durée du sort, bougeant avec vous pour vous entourer. Jusqu’à la fin du sort, vous ne pouvez pas obtenir de la Folie et vous êtes immunisé contre les afflictions charmé, contraint, étourdi, effrayé, stupéfait et surpris. Vous êtes également immunisé contre les effets des sorts du Chaos. Enfin, vous imposez 1 désavantage aux jets d’attaque effectués contre vous et vous faites vos tests pour résister aux attaques avec 1 avantage.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "CMP",
      "page": 94
    }
  }
]);
