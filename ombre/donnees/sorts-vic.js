// Fichier généré par `node tools/ombre/extraire-sorts-supplements.mjs VIC` — ne pas éditer à la main.
// Sorts de Victimes du Seigneur Démon (VIC) de L'Ombre du Seigneur Démon, extraits de 1174_osd_02_victimes_du_seigneur_demon_web_v1.txt
// (6 sorts, p. 17-109 ; page imprimée = page PDF - 2).
export const SORTS_VIC = Object.freeze([
  {
    "id": "vic-necromancie-recuperer-une-ame",
    "nom": "Récupérer une âme",
    "tradition": "necromancie",
    "voie": null,
    "type": "utilitaire",
    "rang": 2,
    "conditions": null,
    "cible": "Un bol ornementé valant au moins 1 co rempli de sang frais que vous pouvez atteindre",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Le sang s’évapore tandis qu’une présence fantomatique l’absorbe. Au bout d’une minute, une mânes apparaît. Elle se tient dans une zone dégagée de votre choix, au sol, dans un rayon de 1 m autour de la cible. S’il n’y a pas d’endroit adéquat, le sort échoue et vous recevez 1 Folie. La mânes peut jouer le prochain tour disponible et agir en fonction de sa nature.",
    "declenche": null,
    "sacrifice": "Vous pouvez dépenser une utilisation de ce sort pour lancer moisson de l’âme, de la tradition de la Nécromancie.",
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "VIC",
      "page": 17
    }
  },
  {
    "id": "vic-technomancie-lier-une-ame-a-la-machine",
    "nom": "Lier une âme à la machine",
    "tradition": "technomancie",
    "voie": null,
    "type": "utilitaire",
    "rang": 6,
    "conditions": "Vous devez avoir 1 Corruption ou plus.",
    "cible": "Un automate et une mânes devant se trouver à portée courte.",
    "zone": null,
    "duree": "Permanente",
    "dureeNorm": {
      "type": "autre",
      "texte": "Permanente"
    },
    "effet": "Une fois que vous avez lancé ce sort, vous devez vous concentrer pendant 1 h durant laquelle les deux cibles doivent rester à portée. Ensuite, la mânes se dissout en un nuage de fumée blanche qui s’insinue dans l’automate cible et y demeure. À la fin du round, la cible devient un automate sans souvenir du temps passé sous forme d’esprit. Il reste en dormance jusqu’à ce que quelqu’un tourne sa clef de remontage.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "VIC",
      "page": 18
    }
  },
  {
    "id": "vic-runique-rune-durable",
    "nom": "Rune durable",
    "tradition": "runique",
    "voie": null,
    "type": "utilitaire",
    "rang": 0,
    "conditions": null,
    "cible": "Une créature ou un objet à votre portée qui se trouve sous l’effet d’un sort Runique d’une durée de 1 min ou plus",
    "zone": null,
    "duree": null,
    "dureeNorm": null,
    "effet": "Vous touchez la cible. Si la durée normale du sort est de moins d’une heure, mais d’au moins une minute, elle passe à une heure. Si elle est supérieure à une heure, elle est doublée.",
    "declenche": null,
    "sacrifice": "Lorsque vous faites un jet d’attaque avec une arme, vous pouvez utiliser une action déclenchée pour dépenser une utilisation de ce sort. Si le jet se solde par un succès, l’attaque inflige 1d3 dégâts supplémentaires.",
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "VIC",
      "page": 109
    }
  },
  {
    "id": "vic-runique-rune-de-camouflage",
    "nom": "Rune de camouflage",
    "tradition": "runique",
    "voie": null,
    "type": "utilitaire",
    "rang": 1,
    "conditions": null,
    "cible": "Un objet à votre portée",
    "zone": null,
    "duree": "1 min",
    "dureeNorm": {
      "type": "minutes",
      "n": 1
    },
    "effet": "Vous tracez une rune luisante sur la cible. Pendant toute la durée, l’objet est invisible aux yeux de tous sauf vous.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "VIC",
      "page": 109
    }
  },
  {
    "id": "vic-runique-rune-de-force",
    "nom": "Rune de force",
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
    "effet": "Vous tracez une rune luisante sur l’arme ciblée. Pendant toute la durée, lorsqu’une créature obtient un succès à un jet d’attaque alors qu’elle utilise cette arme, la cible de l’attaque est déplacée de 1d3 mètres à l’opposé d’elle. De plus, si le jet d’attaque est de 20 ou plus et dépasse le seuil de difficulté de 5 ou plus, la cible de l’attaque tombe à terre.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "VIC",
      "page": 109
    }
  },
  {
    "id": "vic-runique-mur-de-runes",
    "nom": "Mur de runes",
    "tradition": "runique",
    "voie": null,
    "type": "utilitaire",
    "rang": 3,
    "conditions": null,
    "cible": null,
    "zone": "Une ligne de 20 m de long, 5 m de hauteur et 2 m de large ayant pour origine un point situé jusqu’à portée longue.",
    "duree": "1 h",
    "dureeNorm": {
      "type": "heures",
      "n": 1
    },
    "effet": "Une barrière de runes luisantes se forme dans la zone et y demeure pendant toute la durée du sort. Elle offre un abri partiel à tout ce qui se trouve derrière. Lorsque le mur apparaît, tout ce qui se trouve dans la zone d’effet doit obtenir un succès à un test de Force ou être immobilisé jusqu’à la fin du sort. Une créature ainsi immobilisée peut utiliser une action pour faire un test de Force avec 1 désavantage et se débarrasser de cette affliction sur un succès. Les créatures peuvent traverser la zone du mur en la considérant comme un terrain difficile. Si une créature pénètre dans la zone depuis l’extérieur, elle doit obtenir un succès sinon elle est immobilisée comme indiqué précédemment. et de haches avec lesquels rendre justice pour les torts causés à leur peuple. Certains portent d’énormes livres dans lesquels sont consignés chaque insulte et chaque tort faits à l’encontre de leur peuple, tandis que d’autres entonnent des litanies de noms afin de ne jamais oublier leur devoir envers les leurs et la vengeance qu’ils méritent. Pour choisir cette voie, vous devez vénérer les Morts honorés. d3 Développement de l’histoire L’un de vos ancêtres s’est matérialisé devant vous 1 et vous a révélé que votre destin était d’être le champion de votre peuple. Vous avez découvert un livre contenant la liste de 2 tous les torts faits à votre peuple. Furieux, vous avez juré de consacrer votre vie à les rectifier.",
    "declenche": null,
    "sacrifice": null,
    "permanence": null,
    "jet20": null,
    "aura": null,
    "source": {
      "livre": "VIC",
      "page": 109
    }
  }
]);
