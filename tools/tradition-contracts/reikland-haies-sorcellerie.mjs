// Reikland Miscellanea (L31, pp. 119-130) : 12 sorts de Hedgecraft (« Domaine de la Magie naturelle », NI 0) et 12 de Sorcellerie.
// Valeurs d'en-tête lues dans le CSV du lot (reikland-source.mjs). Conversions V4 → V5 faites dans le CSV : ±10 → ±1 DR, Intermédiaire +0 DR,
// SL → DR, yards → mètres ; les jets de table (gravité des Coups Critiques +20/+40) ne sont pas convertis (précédent : grande-gueule.mjs).
// Automatisé seulement ce que le moteur sait déjà faire ; le reste est un reçu chiffré ou un rappel (« assisté »). Aucune règle de Domaine V4 (décision 6 du MJ).
import {reikland} from './reikland-source.mjs';

const H=(canonical,effects,assisted,more)=>reikland(canonical,'hedgecraft',null,effects,assisted+' '+INGREDIENTS,more);
const W=(canonical,effects,assisted,more)=>reikland(canonical,'witchcraft',null,effects,assisted,more);
// Décision 4 du MJ : les ingrédients obligatoires (p. 119) sont un simple rappel, jamais un blocage (principe de helpers.mjs).
const INGREDIENTS='Ingrédients (p. 119) : le livre les exige (1 + DR ingrédients par fourrage en Savoir (Herboristerie), ou 5 sous de cuivre) ; simple rappel, jamais un blocage.';
const TARGET_CHAOS=['demoniaque','daemonic','mort-vivant','undead'];

export const REIKLAND_HAIES=[
 H('Badwill',{type:'test-modifiers',aoe:true,testModifiers:{'carac:soc':-1}},
  'Tout Préjugé devient Haine dans la zone ; le lanceur peut s’exclure de l’effet. Bagarre probable, et des esprits malveillants alentour peuvent être attirés (aucun suivi automatique des Psychologies).'),
 H('Bonesetter',{type:'narrative'},
  'Durée de guérison d’un Os brisé réduite de 1d10 jours (+1d10 par +DR de surpuissance), minimum un jour ; un même os n’en profite qu’une fois ; soin dans la semaine suivant la blessure. Jours tirés et suivis par le MJ.',
  {overcastSpecific:[{id:'days',cost:1,repeat:true,kind:'reminder',label:'+1d10 jours de guérison retirés',reminder:'{pas}d10 jours de guérison retirés en plus (1d10 par palier payé).'}]}),
 H('Cleanslate',{type:'special'},
  'Se résout comme une Dissipation (WFRP p. 237) obtenant en un Round tous les DR requis (résolution par le MJ). Ne retire ni les effets d’un objet porté ou possédé, ni les États négatifs d’origine magique mais non magiques en eux-mêmes (Enflammé, par exemple). Cible immergée dans l’eau courante ou aspergée d’eau de source (rappel). Pour une malédiction puissante, le MJ révèle les épreuves nécessaires pour la lever.'),
 H('Fertilise',{type:'narrative'},
  'Récolte garantie au moins moyenne la saison suivante ; paiement traditionnel : un vingtième du rendement.'),
 H('Fetterfetch',{type:'narrative'},
  'Test de Navigation étendu à −1 DR, une heure par Test, entre 5 et 15 DR cumulés requis selon l’éloignement et la dissimulation de l’attache (fixés par le MJ). Un fantôme qui défend son attache reçoit le Trait Regenerate (décision du MJ).'),
 H('Geistbane',{type:'special',receiptFormulas:{volonteEntrerDR:-2}},
  'Huile d’herbes sur l’entrée d’un logis : tout esprit fait un Test de Force Mentale à −2 DR pour entrer. Sur une arme : magique contre les esprits, fantômes et morts-vivants qui ne souffrent que de cela ; si l’arme était déjà magique ou la cible vulnérable, Qualité Damaging. Le sort prend fin si l’arme blesse une créature vivante (suivi par le MJ).'),
 H('Kindle',{type:'special',receiptFormulas:{enduranceFroidDR:2}},
  'Feu que les moyens normaux ne peuvent éteindre tant qu’il a du combustible : +2 DR aux Tests d’Endurance contre le froid ; la nourriture cuite dessus ne brûle jamais et même un aliment rance ou empoisonné devient sain, sans devenir appétissant.'),
 H('Onerion',{type:'narrative'},
  'Un seul rêve est infligé, au premier sommeil suivant ; un cauchemar peut valoir 1 État Exténué le lendemain (appliqué par le MJ). Chaque +DR de surpuissance permet de traiter une boisson de plus.',
  {overcastSpecific:[{id:'drinks',cost:1,repeat:true,kind:'reminder',label:'Une boisson de plus traitée',reminder:'{pas} boisson(s) de plus traitée(s) par la poudre.'}]}),
 H('Stout Spirit',{type:'narrative'},
  'Bouteille d’alcool fort (10 gorgées au plus) : chaque buveur réussit automatiquement le premier Test de Peur qu’il doit faire pendant la durée, puis l’effet est consommé jusqu’à l’aube suivante (suivi par le MJ).'),
 H('Trankraft',{type:'special'},
  'Le buveur ignore tous les États Exténué dus à l’effort ou à l’exposition (pas ceux d’origine magique) pendant la durée ; à la fin du sort ils reviennent et restent jusqu’à un vrai repos. Suivi par le MJ (le moteur ne sait que retirer un niveau, comme Revigorer : décision du MJ du 22/10).'),
 H('Woecharm',{type:'test-modifiers',testModifiers:{'Jeu':-1},receiptFormulas:{resistanceMagieNuisibleDR:-1,graviteCoupsCritiques:20}},
  'Bijou porté de plein gré : −1 DR aux Tests de Jeu (appliqué au porteur désigné), −1 DR aux Tests pour résister à toute magie nuisible, et +20 aux jets de gravité de tous ses Coups Critiques (jet de table, non converti). La Seconde Vue ne révèle rien sauf quand l’effet joue ; Détecter un artefact le repère.'),
 H('Godspakt',{type:'narrative'},
  'Esprit de la Haie lié par d’anciens pactes, à choisir selon la tâche ; contrepartie fixée par le MJ. Le livre détaille Morock the Bonetaker, Brück Who Babbles et The Shrike of Unterdell (p. 124), sans profil de jeu.')
];

const CHAOS_TARGET={requiredAnyTrait:TARGET_CHAOS};
export const REIKLAND_SORCELLERIE=[
 W('Banishment of Böl',{type:'special',targetRule:CHAOS_TARGET},
  'Entité Daemonic ou Undead. Force Mentale de la cible inférieure à la vôtre : elle se tourne vers la cible qu’elle aurait attaquée en votre absence. Sinon, Test de Calme opposé à gagner (résolution par le MJ). Quand sa nouvelle cible est morte, elle revient vers vous ; relancez le sort. Un souvenir d’une personne (mèche de cheveux, fiole de sang) désigne la cible.'),
 W('Bonesnapper',{type:'special',receiptFormulas:{enduranceDR:-1}},
  'Pierre lancée comme un Caillou ou arme improvisée ; si elle inflige au moins 1 Blessure, la cible fait un Test d’Endurance à −1 DR ou subit un Os brisé (Mineur) à cette localisation (WFRP p. 179), sans Coup Critique. L’effet cesse après un os brisé ou à la fin du sort (suivi par le MJ).'),
 W('Congeal',{type:'special',receiptFormulas:{hemorragiquesRetires:'1 + DR',enduranceTestDR:0}},
  'La victime perd 1 + DR États Hémorragique (ce sort ne peut pas en infliger) : retirez-les (le moteur ne retire pas un nombre dépendant du DR). Pour chaque État retiré, vous pouvez infliger 1 État Exténué ; dans ce cas, la cible fait un Test d’Endurance Intermédiaire (+0 DR) ou gagne 1 État Inconscient.'),
 W('Curse of the Treacherous Tongue',{type:'special',receiptFormulas:{calmeDR:-2}},
  'La cible fait un Test de Calme à −2 DR ; en cas d’échec, vous choisissez ce qu’elle dira (une phrase, sa voix, son ton). Vous ne pouvez ni la forcer à parler, ni la faire croire ou se dédire ; elle sait ce qu’elle a dit après coup. Langue séchée de cervidé : rappel.'),
 W('Fatethief',{type:'special',receiptFormulas:{chancePerdue:1,enduranceDR:-2}},
  'La cible fait un Test d’Endurance à −2 DR. Réussite : elle perd 1 Point de Chance, sans autre effet. Échec : elle perd 1 Point de Chance et ne peut en regagner aucun pendant la durée. Le moteur ne retire pas de Chance : à reporter sur la fiche par le MJ.'),
 W('Lodestone',{type:'narrative'},
  'Sang frais de moins d’un jour. La pierre est la cible du sort : Résistance (Magie) n’a aucun effet. Elle désigne la direction de la victime tant qu’elle vit, sans la distance.'),
 W('Mirrored Abyss',{type:'special',receiptFormulas:{enduranceTestDR:0,calmeTestDR:0}},
  'Surface réfléchissante d’au plus Bonus de Force Mentale mètres. Chaque jour de piégeage, Test d’Endurance Intermédiaire (+0 DR) ou disparition définitive ; un piégé vivant tente un Test de Calme Intermédiaire (+0 DR) pour apparaître dans un reflet proche. Un second lancement libère les prisonniers ; dissiper le sort ne fait que fermer un portail ouvert.'),
 W('Outcast’s Curse',{type:'special',receiptFormulas:{forceMentaleTestDR:0,sociabiliteDR:-2}},
  'La cible fait un Test de Force Mentale Intermédiaire (+0 DR) ; en cas d’échec, −2 DR aux Tests de Sociabilité pour interagir avec elle pendant la durée (à appliquer par le MJ à la cible touchée seulement). L’essence de Dhar restante se remarque à la Seconde Vue.'),
 W('Pactbind',{type:'special',receiptFormulas:{graviteCoupsCritiques:40}},
  'Pacte entre deux sujets consentants ; avant l’infraction, un seul avertissement douloureux. Pacte rompu : toute perte de Blessures donne 1 État Hémorragique, tout Exténué gagné compte double, +40 aux jets de gravité des Coups Critiques (jet de table, non converti), jusqu’à réparation. Non dissipable (WFRP p. 237) mais levé par ce qui brise les malédictions ; le lanceur sait s’il est levé. Suivi par le MJ.'),
 W('Painjar',{type:'special',receiptFormulas:{calmeDR:-2}},
  'La cible fait un Test de Calme à −2 DR ; en cas d’échec, tirez une localisation et un Coup Critique comme s’il avait eu lieu, sans Blessure ni État Hémorragique réels. Pendant la durée, elle subit tous les autres effets (membre inutilisable, Sonné, À terre, se croire morte) ; rien n’est visible des observateurs. À la fin, tout cesse ; le MJ peut ajouter 1 État Sonné. Tirage et effets joués par le MJ.'),
 W('Wayward Path',{type:'narrative'},
  'Quiconque emprunte le chemin, même sans vous suivre, s’y perd. En ville, seuls ceux qui suivent exactement le tracé sont affectés. Ceux qui sentent les Vents le devinent et peuvent dissiper le sort.'),
 W('Nameless Summons',{type:'special',receiptFormulas:{calmeTestDR:0}},
  'Test de Calme Intermédiaire (+0 DR), puis 1d10 modifié par les DR obtenus (table du livre, non convertie) : le MJ joue l’entité (démon, esprit puissant, grand démon), son attitude et son prix. Vous ne contrôlez ni l’entité ni sa conduite.')
];
