// Reikland Miscellanea (L31, pp. 108-115) : 25 sorts des huit Vents (Bêtes 4, sept autres Vents 3), contrats de tradition au domaine du Vent.
// Valeurs d'en-tête lues dans le CSV du lot (reikland-source.mjs). Conversions V4 → V5 faites dans le CSV (±10 → ±1 DR, Intermédiaire +0 DR, SL → DR).
// Aucune règle de Domaine V4 (p. 108-115 : Peur (1) des Bêtes, +1 Enflammé du Feu, +20 Discrétion des Ombres…) : le moteur gère les attributs V5 (décision 6 du MJ).
// Automatisé seulement ce que le moteur sait déjà faire ; le reste est un reçu chiffré ou un rappel (« assisté »).
import {fact} from './helpers.mjs';
import {reikland} from './reikland-source.mjs';

const lore=(domain,wind)=>(canonical,effects,assisted,more)=>reikland(canonical,domain,wind,effects,assisted,more);
const BEASTS=lore('beasts','Ghur'),DEATH=lore('death','Shyish'),FIRE=lore('fire','Aqshy'),HEAVENS=lore('heavens','Azyr'),
 METAL=lore('metal','Chamon'),LIFE=lore('life','Ghyran'),LIGHT=lore('light','Hysh'),SHADOW=lore('shadow','Ulgu');
const BESTIAL={requiredAnyTrait:['bestial']};
// Allié de Wyssan (p. 108) : un Trait au choix. Fear (10) imprimé est corrigé en Peur (1) par le MJ (décision 7).
const WYSSAN_TRAITS=[['arboreal','Arboreal','Arboreal'],['armour','Armour (2)','Armour (2)'],['belligerent','Belligerent','Belligerent'],['big','Big','Big'],['bite','Bite (BF+1)','Bite (BF+1)'],
 ['clever','Clever','Clever'],['fast','Fast','Fast'],['fear','Peur (1)','Peur (1)'],['fury','Fury','Fury'],['magical','Magical','Magical'],['weapon','Weapon (BF+2)','Weapon (BF+2)']];

export const REIKLAND_VENTS=[
 BEASTS('Beast Made Well',{type:'healing',healing:{amountFormula:'BFM+DR'},targetRule:BESTIAL,receiptFormulas:{charmeAnimalDR:2}},
  'Soin = Bonus de Force Mentale + DR du Test d’incantation (la surpuissance est dans la formule). Créature possédant le Trait Bestial seulement. +2 DR aux Tests de Charme animal du lanceur envers une créature récemment soignée (rappel chiffré).'),
 BEASTS('Cruelty’s Deserts',{type:'special',targetRule:BESTIAL,receiptFormulas:{intuitionVoirDR:-2,sociabiliteDuBlesseurDR:-1}},
  'Créature vivante au Trait Bestial seulement. Test d’Intuition à −2 DR en la voyant ; qui la blesse subit −1 DR en Sociabilité pendant la durée (appliqué par le MJ) ; les créatures de son espèce l’évitent ou deviennent agressives.'),
 BEASTS('Wyssan’s Ally',{type:'traits',targetRule:BESTIAL,facts:[fact('wyssanTrait','Allié de Wyssan : Trait donné','select',{options:WYSSAN_TRAITS.map(([id,label])=>[id,label])})],
   factModes:{fact:'wyssanTrait',values:Object.fromEntries(WYSSAN_TRAITS.map(([id,,trait])=>[id,{traits:[trait]}]))}},
  'Un Trait de créature donné pour la durée (celui choisi ici) ; chaque +DR de surpuissance en donne un de plus, au choix dans la même liste (à ajouter à la main). Bite et Weapon : le Bonus de Force du porteur s’ajoute (valeur à lire sur le profil). Incarnation de Wyssan / Forme Sauvage de Wyssan transforment le lanceur ; ce sort agit sur un tiers.',
  {overcastSpecific:[{id:'trait',cost:1,repeat:true,kind:'reminder',label:'Un Trait de plus',reminder:'{pas} Trait(s) de plus au choix dans la liste (à ajouter à la main).'}]}),
 BEASTS('Wildercall',{type:'narrative'},
  'Appel général propre à une espèce Bestiale, sans contrôle. Voisin : Maître des Bêtes (contrôle, non repris ici).'),
 DEATH('Stay Death’s Hand',{type:'special'},
  'Créature vivante ou tout juste morte : la mort est écartée tant qu’elle ne subit plus de dégâts ; le risque de mort par État Hémorragique cesse, un État Enflammé continue de brûler. À la fin du sort, sans soins suffisants ni guérison magique, la cible meurt aussitôt (suivi par le MJ). Voisin : Délivrance de la Mort (effet différent).'),
 DEATH('Deathsight',{type:'special',secondaryTest:{actor:'target',mandatory:true,skill:'Calme',stat:'FM',modifierSl:0,rollField:'resistanceRoll',failCondition:'Brisé',whenFact:'unwarned'},
   facts:[fact('unwarned','Vue de la Mort : la cible n’était pas prévenue (Test de Calme)','boolean',{perTarget:true,optional:true})]},
  'Si la cible a été prévenue, aucun effet fâcheux ; sinon Test de Calme Intermédiaire (+0 DR) ou 1 État Brisé. Le MJ peut durcir ce Test dans un lieu chargé de Shyish (champ de bataille récent, abattoir). Prévenir la cible avant de lancer est la règle du livre.'),
 DEATH('Preservation',{type:'narrative'},
  'Objet, provisions ou bâtiment jusqu’à la taille d’un grand bateau de rivière protégés de la pourriture, des intempéries et de l’usure normale ; sans la Qualité Unbreakable.'),
 FIRE('Comfort',{type:'narrative',receiptFormulas:{survieCampPireDR:2}},
  'Annule l’Exposition au froid (WFRP p. 181) et dévie vents forts et intempéries ; les Tests de Survie en extérieur pour établir un camp ne sont jamais pires que +2 DR.'),
 FIRE('Flashcook',{type:'magic-missile',missile:{damage:3},conditions:['Sonné']},
  'Sur de la nourriture : cuisson parfaite, sans assaisonnement (un Test de Commerce (Cuisinier) reste nécessaire pour un vrai repas) ; aucun effet moteur. Sur une créature vivante : projectile magique de +3 Dégâts, 1 État Sonné si elle ressent la douleur (retirez-le sinon) ; si la touche est au bras, Test d’Endurance Intermédiaire (+0 DR) ou elle lâche ce qu’elle tenait (suivi par le MJ). Voisin : Goût de Feu.'),
 FIRE('Ceaseless Flame',{type:'narrative'},
  'Flamme de la taille d’une bougie qui brûle sans combustible et ne peut être éteinte, même immergée ; les feux qu’elle allume sont naturels.'),
 HEAVENS('Birdspeech',{type:'narrative'},
  'Comprendre et parler aux oiseaux ordinaires, mais ne parler plus qu’en gazouillis ; Test de Commérage Intermédiaire (+0 DR) pour tirer une rumeur d’une volée.'),
 HEAVENS('Weathervane',{type:'narrative'},
  'Météo exacte du lieu pour le reste de la journée et le lendemain. +2 DR : la semaine suivante ; +4 DR : le mois ; +6 DR : la saison.',
  {overcastSpecific:[{id:'week',cost:2,repeat:false,kind:'reminder',label:'Prévision à la semaine suivante',reminder:'Météo de la semaine suivante.'},
   {id:'month',cost:4,repeat:false,kind:'reminder',label:'Prévision au mois suivant',reminder:'Météo du mois suivant.'},
   {id:'season',cost:6,repeat:false,kind:'reminder',label:'Prévision à la saison',reminder:'Météo du reste de la saison.'}]}),
 HEAVENS('Gale',{type:'special',aoe:true,secondaryTest:{actor:'target',mandatory:true,skill:'Endurance',stat:'E',modifierSl:0,rollField:'resistanceRoll',failCondition:'À Terre'}},
  'Tempête pendant Bonus de Force Mentale Rounds : torches et feux s’éteignent, une cible Enflammée perd 1 État Enflammé au début de chaque Round dans la zone (suivi par le MJ), les petits objets non tenus s’envolent ; Test d’Endurance Intermédiaire (+0 DR) ou la cible est projetée de 1d10 mètres en arrière (tiré par le MJ) et gagne À terre. Variante : vent doux dans la direction voulue pendant Bonus de Force Mentale heures, sans danger. Voisins : Coup de vent (Magie mineure), Que les Quatre Vents Soufflent !'),
 METAL('Tale of Metal',{type:'narrative'},
  'Un objet métallique vous conte son histoire (forge, bris, usage de la dernière journée), du point de vue de l’objet.'),
 METAL('Rigor of Steel',{type:'special'},
  'Un objet qui n’est pas en métal acquiert les Qualités et Défauts d’un objet métallique de ce type (vous choisissez le métal), à noter par le MJ. À la fin : 1d10 — 2-3, objet dégradé (détruit s’il est de nouveau ciblé) ; 1, il tombe en pièces ; 4-10, aucun effet (jet de table, non converti). Sans effet sur un objet déjà enchanté. Un vêtement devenu armure gêne l’incantation avec un autre Vent que Chamon (rappel du livre).'),
 METAL('Sense Metal',{type:'narrative'},
  'Percevoir tout métal notable à portée, à travers la pierre et le bois mais pas un métal massif ; Test de Perception Intermédiaire (+0 DR) pour les détails (alliage exact, nombre de pièces d’une bourse).'),
 LIFE('Ferment',{type:'narrative'},
  'Alcools, fromages, viandes séchées mûrissent aussitôt ; un Test de Commerce adapté, lancé en même temps, donne une version de qualité supérieure.'),
 LIFE('Timbervault',{type:'narrative'},
  'Objet de 1 Enc au plus, +1 Enc par +DR de surpuissance ; un second lancement le récupère depuis un arbre de la même espèce, sans DR de plus. Une créature vivante est perdue pour toujours ; un objet déposé par un autre mage ne se récupère généralement pas.',
  {overcastSpecific:[{id:'enc',cost:1,repeat:true,kind:'reminder',label:'+1 Encombrement transportable',reminder:'Encombrement maximal augmenté de {pas}.'}]}),
 LIFE('Track’s Tale Told',{type:'special',receiptFormulas:{pistageLancementDR:2,pistageSuiviDR:2,rayonMetres:'BFM'}},
  'Test de Pistage immédiat à +2 DR ; en cas de réussite, traces repérées à moins de Bonus de Force Mentale mètres. Le sort dure tant que vous suivez une piste : +2 DR aux Tests de Pistage pour la suivre, même à travers un cours d’eau ou de la roche nue. Milieu rural naturel seulement ; fin quand vous trouvez la proie ou que la piste croise une route ou entre dans un lieu bâti. Voisin : Suivi de l’Odeur.'),
 LIGHT('Cleansing Glow',{type:'special'},
  'Sur un objet : saleté et rouille disparaissent, lames affûtées, tissu réparé (pièces manquantes non reformées). Sur une créature vivante : toilette rapide, mais 1 Blessure par point de Corruption (calculée par le MJ sur la fiche).'),
 LIGHT('Disgust',{type:'narrative'},
  'Objet répugnant pour Daemonic, Undead et toute personne ayant 3 points de Corruption ou plus ; Test de Calme opposé à l’Intuition de l’observateur pour cacher sa réaction (joué par le MJ).'),
 LIGHT('Illuminate',{type:'special',receiptFormulas:{initiativeTestDR:0}},
  'Test d’Initiative Intermédiaire (+0 DR) de qui regarde la source quand elle s’avive, dans un lieu sombre : un échec donne 1 État Aveuglé (sauf Magie des Arcanes (Lumière)), seulement le Round où la source s’illumine. La cible du sort est la source de lumière, pas les observateurs : le MJ désigne ceux qui font le Test et applique l’État. Voisin : Illuminer l’édifice.'),
 SHADOW('Cloak Activity',{type:'narrative'},
  'Chaque Round, vous décrivez au MJ votre action réelle et l’action que vous semblez faire. Les sons ne sont pas masqués.'),
 SHADOW('Shadows of Splendour',{type:'special',receiptFormulas:{intuitionTestDR:0,intuitionSecondeVueDR:-2,valeurMaxFois:5}},
  'Objet jusqu’à 70 Enc qui paraît très précieux (jusqu’à 5 fois la valeur du Guide du consommateur) ou sans valeur ; qui interagit avec vous à son sujet fait un Test d’Intuition Intermédiaire (+0 DR), automatique si vous l’attaquez ; avec Seconde Vue, Test d’Intuition à −2 DR pour reconnaître l’enchantement. Voisin : Or des fous.'),
 SHADOW('Pall of Darkness',{type:'condition',aoe:true,conditions:['Aveuglé','Aveuglé','Aveuglé']},
  'Obscurité totale dans la zone : 3 États Aveuglé aux créatures à l’intérieur tant qu’elles n’en sortent pas (retirés par le MJ à la sortie de la zone).')
];
