# Reikland Miscellanea (L31) — inventaire

Généré le 17/12/2026 pour le MJ. Aucun code de jeu écrit ; rien n'est intégré. Données de sorts : `REIKLAND_INVENTAIRE.json`. Plan : `PLAN_INTEGRATION.md`.

## A. Le livre

- **Édition : V4** (Warhammer Fantasy Roleplay 4th Edition, © Games Workshop 2023 ; Cubicle 7 ; « Last Updated : 29th September 2023 »). Preuve : crédits imprimés p. 2. Les règles sont à adapter au socle V5 de l'outil.
- **Pagination** : décalage 0, la page imprimée est la page physique (143 pages). Vérifié sur toutes les pages à texte (folio imprimé lu en bas de page 1-135 et 142-143) et par l'image sur les p. 107 et 130. Pages 136-141 : cartes, sans texte. Pages 142-143 : publicités.
- **Corpus** : entrée L31 dans `docs/divin/DIVIN_CORPUS_LIVRES_COMPLEMENT.json` (44 307 026 octets, SHA-256 `f16e917d…454bd` recalculé et confirmé).
- **Contenu** : I Patrons du Vieux Monde (p. 4-34) · II Bâtiments (p. 35-46) · III Cinq one-shots (p. 47-79) · IV Monuments (p. 80-93) · V Sanctuaires de Sigmar (p. 94-106) · VI « Sullasara's Spells of Unrivalled Utility » (p. 107-115) · VII « Blood and Bramble » (p. 116-135) · Appendice : cartes (p. 136-141).

## B. Sorts (chapitres VI et VII, p. 107-135)

**49 sorts décrits** : 39 nouveaux, 10 variantes, 0 doublons. 37 portent un mécanisme chiffré (dégâts, États, bonus/malus ou difficulté de test, table) ; 12 sont narratifs. 7 ont une règle de surpuissance propre (« +DR »).

Répartition : Domaine des Bêtes 4 · Domaine de la Mort 3 · Domaine du Feu 3 · Domaine des Cieux 3 · Domaine du Métal 3 · Domaine de la Vie 3 · Domaine de la Lumière 3 · Domaine des Ombres 3 · Hedgecraft (magie des haies) 12 · Witchcraft (sorcellerie) 12.

Définitions : **nouveau** = aucun sort de même nom ni de même effet dans l'outil ; **variante** = un sort de l'outil couvre le même concept avec un effet voisin (à rapprocher, jamais une équivalence mécanique automatique) ; **doublon** = même sort déjà présent. « Dans l'outil » vient d'une recherche dans `js/`, `js/data/v5-spell-contracts.json` (400 contrats), `tools/`, `docs/lot3/`, `docs/`. Les valeurs d'en-tête (CN, portée, cible, durée) sont celles imprimées, traduites au format de l'outil (yards → mètres, même valeur). « CN » = NI dans l'outil ; « DR » = « SL » du livre V4 ; « Fortune » du livre = « Chance » dans l'outil.

### Points à signaler

- Le livre annonce p. 108 « eight lists of eight spells » ; il en imprime **3 ou 4 par Vent (25 au total)**, plus 12 de Hedgecraft et 12 de Witchcraft. Rien n'est absent du texte extrait : aucune page de sorts n'est sans texte (pages 136-141 seulement).
- **Hedgecraft : les 12 sorts sont à CN 0**, ingrédients obligatoires (p. 119) ; l'outil traite déjà Hedgecraft L02 (CN 0 à 10) et Hedgecraft du livre V5 (p. 255-256).
- Le livre cite trois sorts de Hedgecraft/Witchcraft **sans les décrire** : Nepenthe, Part the Branches (p. 132) et Curse of Ill-Fortune (p. 134). Ils existent déjà dans l'outil (doublons, voir plus bas).
- Wyssan's Ally (p. 108) : Imprimé Fear (10) p. 108 ; coquille corrigée en Fear (1) par le MJ (décision 7 du 17/12). Renvoi « Gathering Food and Herbs on page 127 » (p. 119) non résolu dans ce livre.
- Texte extrait par pdftotext avec paragraphes mélangés sur p. 111, 113, 119-123 et 130 : rattachements vérifiés en mode `-layout` ; le tableau de Nameless Summons est lu sur l'image de la page 130.

### Règles de domaine (en tête de chaque Domaine / tradition)

Elles s'appliquent à tous les sorts de la liste ; ce sont des règles V4 à adapter au socle V5 (le moteur de l'outil gère déjà ses règles de domaine V5).

| Domaine | p. | Règle |
|---|---|---|
| Domaine des Bêtes | 108 | Après un sort de Bêtes réussi, le lanceur peut gagner le Trait Peur (1) pendant 1d10 Rounds. |
| Domaine de la Mort | 109 | Chaque cible vivante affectée peut recevoir +1 État Exténué (un seul État de cette source à la fois). |
| Domaine du Feu | 110 | Chaque cible reçoit +1 État Enflammé, sauf si elle a le Talent Arcane Magic (Fire) ; chaque Enflammé dans un rayon de Bonus de Force Mentale mètres ajoute +10 aux tests de Canalisation et d'incantation avec Aqshy. |
| Domaine des Cieux | 111 | Les dégâts ignorent les PA de métal et sautent vers les autres cibles à 2 mètres (sauf Arcane Magic (Heavens)) : touche à Dégâts = Bonus de Force Mentale, traitée comme un projectile magique. |
| Domaine du Métal | 112 | Les dégâts ignorent les PA de métal et infligent en plus les PA de métal portés sur la localisation touchée. |
| Domaine de la Vie | 113 | Une cible vivante (ni Daemonic ni Undead) perd tous ses États Exténué et Hémorragique après les autres effets ; un Undead subit Dégâts = Bonus de Force Mentale, ignorant Bonus d'Endurance et PA. |
| Domaine de la Lumière | 114 | Chaque cible reçoit 1 État Aveuglé, sauf Arcane Magic (Light) ; un Daemonic ou Undead subit en plus une touche à Dégâts = Bonus d'Intelligence, ignorant Bonus d'Endurance et PA. |
| Domaine des Ombres | 115 | Les sorts de protection donnent +20 aux tests de Discrétion ; les dégâts ignorent tous les PA non magiques. |
| Hedgecraft (magie des haies) | 119 | Aucun sort ne se lance sans ingrédients : 1 + DR sur un test de foin/herbes avec Lore (Herbalism), ou 5 pennies de laiton. Renvoi imprimé « page 127 » non résolu dans ce livre (p. 127 = Mirrored Abyss). |
| Witchcraft (sorcellerie) | 118 | Sorts souvent teintés de Dhar (magie noire mêlée qui corrompt) ; malédictions surtout. Les sorts des deux traditions « s'apprennent avec le Talent de Lore approprié » (p. 118). |

### Domaine des Bêtes — Ghur (Ambre) (p. 108) — 4 sorts

| N° | Sort | CN | Portée | Cible | Durée | Effet (résumé) | Méca. | Surpuissance | p. | Dans l'outil |
|---|---|---|---|---|---|---|---|---|---|---|
| 01 | **Beast Made Well** *(nom FR proposé : Bête rétablie)* | 3 | Contact | 1 | Instantané | Soigne une créature au Trait Bestial de Bonus de Force Mentale + DR Blessures ; +20 aux tests de Charme animal sur la créature récemment soignée. | chiffré | +DR Blessures soignées | 108 | nouveau |
| 02 | **Cruelty’s Deserts** *(nom FR proposé : Juste salaire de la cruauté)* | 2 | Contact | 1 | Bonus de Force Mentale jours | Marque une créature Bestiale comme alliée : les autres Bestiaux l'évitent sauf attaque ; Intuition Difficile (−20) pour sentir sa protection ; qui la blesse subit −10 en Sociabilité pendant la durée et son espèce devient agressive envers lui. | chiffré | — | 108 | nouveau |
| 03 | **Wyssan’s Ally** *(nom FR proposé : Allié de Wyssan)* | 4 | Contact | 1 | Bonus de Force Mentale Rounds | Donne à une créature Bestiale un Trait au choix parmi Arboreal, Armour (2), Belligerent, Big, Bite (BF+1), Clever, Fast, Fear (1) [imprimé Fear (10) p. 108, coquille corrigée par le MJ], Fury, Magical, Weapon (BF+2) ; un Trait de plus par +DR. *« Fear (10) » imprimé tel quel (peut-être une coquille pour Fear (1) : à ne pas corriger sans le MJ).* | chiffré | +1 Trait par +DR | 108 | nouveau [voisins : Incarnation de Wyssan / Forme Sauvage de Wyssan (Bêtes) : transformation du lanceur, pas d'un tiers] |
| 04 | **Wildercall** *(nom FR proposé : Appel sauvage)* | 2 | Vous | ZdE (Bonus de Force Mentale miles) | Instantané | Cri propre à une espèce Bestiale : appel général (« nourriture ici ») ; les bêtes qui ont une raison de venir viennent, sans contrôle ; ou ciblé sur une créature déjà visée par Maître des Bêtes. | narratif | — | 108 | nouveau [voisins : Maître des Bêtes (Beast Master) : contrôle, non repris ici] |

### Domaine de la Mort — Shyish (Améthyste) (p. 109) — 3 sorts

| N° | Sort | CN | Portée | Cible | Durée | Effet (résumé) | Méca. | Surpuissance | p. | Dans l'outil |
|---|---|---|---|---|---|---|---|---|---|---|
| 05 | **Stay Death’s Hand** *(nom FR proposé : Retenir la main de la Mort)* | 3 | Contact | 1 | Bonus de Force Mentale Rounds | Diffère la mort d'une cible vivante ou tout juste morte tant qu'elle ne subit plus de dégâts ; neutralise le risque de mort par Hémorragie mais pas Enflammé ; à la fin, sans soin elle meurt aussitôt. | chiffré | — | 109 | nouveau [voisins : Délivrance de la Mort (Mort ; contrat du catalogue p. 123) : effet différent (détache un esprit)] |
| 06 | **Deathsight** *(nom FR proposé : Vue de la Mort)* | 2 | Contact | 1 | Bonus de Force Mentale Rounds | Seconde Vue limitée à Shyish : la cible voit les esprits des défunts ; si elle n'était pas prévenue, Calme Intermédiaire (+0) ou 1 État Brisé (difficulté accrue près d'un lieu de mort). | chiffré | — | 109 | nouveau |
| 07 | **Preservation** *(nom FR proposé : Préservation)* | 5 | Contact | 1 | Bonus de Force Mentale jours | Protège un objet (provisions, tonneau, véhicule ou bâtiment jusqu'à un gros bateau de rivière) de la pourriture et de l'usure ; ne donne pas la Qualité Unbreakable. | narratif | — | 109 | variante — Conservation (Conserve, Magie mineure ; V5 livre de base p. 240) : même idée à petite échelle (une journée de rations) |

### Domaine du Feu — Aqshy (Rouge) (p. 110) — 3 sorts

| N° | Sort | CN | Portée | Cible | Durée | Effet (résumé) | Méca. | Surpuissance | p. | Dans l'outil |
|---|---|---|---|---|---|---|---|---|---|---|
| 08 | **Comfort** *(nom FR proposé : Confort)* | 3 | Force Mentale mètres | ZdE (Bonus de Force Mentale mètres) | Bonus de Force Mentale heures | Zone de chaleur douce : annule l'exposition au froid (WFRP p. 181) et dévie vents et intempéries ; la difficulté des tests de Survie en extérieur pour camper ne dépasse pas Facile (+20). | chiffré | — | 110 | variante — Zone de Confort (Aqshy & Ghur) (supplément elfe, contrat p. 82) : protection personnelle contre le froid, effet voisin ; Le nom « Comfort » figure dans le profil de Sergov Pfeiffer (bestiaire L17 p. 133) sans contrat de sort |
| 09 | **Flashcook** *(nom FR proposé : Cuisson éclair)* | 2 | Contact | 1 | Instantané | Cuit instantanément un plat ; sur un vivant : projectile magique +3 Dégâts et 1 État Sonné (si la cible sent la douleur) ; au bras : Endurance Intermédiaire (+0) ou lâcher ce qu'il tient. | chiffré | — | 110 | nouveau [voisins : Goût de Feu (Feu ; contrat du catalogue p. 137) : transforme un plat en nourriture épicée, autre effet] |
| 10 | **Ceaseless Flame** *(nom FR proposé : Flamme éternelle)* | 2 | Contact | 1 | Bonus de Force Mentale heures | Une flamme de bougie jaillit d'un objet inflammable et brûle sans combustible, inextinguible (même immergée) ; peut allumer d'autres feux, naturels et éteignables. | narratif | — | 110 | variante — Flamme Inextinguible (Feu ; contrat du catalogue p. 136) : même concept (feu qui ne s'éteint pas, sans consommer de combustible) |

### Domaine des Cieux — Azyr (Bleu) (p. 111) — 3 sorts

| N° | Sort | CN | Portée | Cible | Durée | Effet (résumé) | Méca. | Surpuissance | p. | Dans l'outil |
|---|---|---|---|---|---|---|---|---|---|---|
| 11 | **Birdspeech** *(nom FR proposé : Langue des oiseaux)* | 4 | Vous | Vous | Bonus de Force Mentale minutes | Comprendre et parler avec les oiseaux ordinaires (rumeur sur Commérage Intermédiaire (+0)) ; le lanceur ne peut plus que gazouiller pendant la durée. | chiffré | — | 111 | variante — Langue des Bêtes (Beast Tongue ; V5 livre de base p. 246) : toutes les créatures Bestiales ; Parler avec un Animal (Azyr & Ghur) (supplément elfe, contrat p. 82) |
| 12 | **Weathervane** *(nom FR proposé : Girouette)* | 2 | Vous | Vous | Instantané | Connaître la météo du jour et du lendemain sur place, y compris événements notables ; chaque palier de +2 DR étend la prévision (semaine, mois, saison). | narratif | +2 DR : semaine ; +4 DR : mois ; +6 DR : saison | 111 | variante — Almanach (Vie ; contrat du catalogue p. 86) : prévisions saisonnières et météo de l'année, lancé sur une journée |
| 13 | **Gale** *(nom FR proposé : Bourrasque)* | 5 | Force Mentale mètres | ZdE (Bonus de Force Mentale mètres) | Spécial (Bonus de Force Mentale Rounds/heures) | Rafales : éteint torches et feux, retire 1 Enflammé par round, emporte les petits objets ; Endurance Intermédiaire (+0) ou projeté de 1d10 mètres en arrière et À terre. Variante douce (Bonus de Force Mentale heures) : vent dans la direction voulue, dissipe fumée/brouillard/gaz, pousse un navire à vitesse maximale. | chiffré | — | 111 | nouveau [voisins : Coup de vent (Gust, Magie mineure ; V5 livre de base p. 241) et Que les Quatre Vents Soufflent ! (Cieux ; contrat du catalogue p. 100) : vent mais autres effets] |

### Domaine du Métal — Chamon (Or) (p. 112) — 3 sorts

| N° | Sort | CN | Portée | Cible | Durée | Effet (résumé) | Méca. | Surpuissance | p. | Dans l'outil |
|---|---|---|---|---|---|---|---|---|---|---|
| 14 | **Tale of Metal** *(nom FR proposé : Récit du métal)* | 3 | Contact | 1 | Instantané | Un objet métallique raconte son histoire (forge, réparations, usage dans la dernière journée). | narratif | — | 112 | nouveau |
| 15 | **Rigor of Steel** *(nom FR proposé : Rigueur de l’acier)* | 3 | Contact | 1 | Bonus de Force Mentale minutes | Donne à un objet non métallique les propriétés d'un métal au choix (épée de bois tranchante, tissu aussi protecteur que la maille, cuir ou bois comme la plate) avec Qualités et Défauts correspondants ; à la fin : 1d10, 2-3 objet dégradé (détruit à la 2e fois), 1 il s'effondre, 4-10 rien ; inapplicable aux objets déjà enchantés. | chiffré | — | 112 | nouveau [voisins : Armure d'étain / Écaille d'acier (Métal) : autres effets] |
| 16 | **Sense Metal** *(nom FR proposé : Sens du métal)* | 1 | Force Mentale mètres | Vous | Bonus de Force Mentale Rounds | Perçoit tout métal important à portée (nature, forme grossière, position), à travers pierre ou bois mais pas le métal massif ; détails (alliage, nombre de pièces) sur Perception Intermédiaire (+0). | chiffré | — | 112 | nouveau |

### Domaine de la Vie — Ghyran (Jade) (p. 113) — 3 sorts

| N° | Sort | CN | Portée | Cible | Durée | Effet (résumé) | Méca. | Surpuissance | p. | Dans l'outil |
|---|---|---|---|---|---|---|---|---|---|---|
| 17 | **Ferment** *(nom FR proposé : Fermentation)* | 3 | Contact | 1 | Instantané | Fait mûrir instantanément ce qui fermente ou s'affine (bière, fromage, viande séchée) ; un test de Commerce adapté donne un produit supérieur. | narratif | — | 113 | nouveau |
| 18 | **Timbervault** *(nom FR proposé : Chambre forte de bois)* | 4 | Contact | 1 | Instantané | L'objet visé passe dans un royaume lié aux arbres ; un second lancement le récupère depuis tout arbre de la même espèce ; un être vivant est perdu à jamais ; les objets d'un autre mage ne se récupèrent pas en général. *Texte de base : objet de 1 Enc ; +1 Enc par DR supplémentaire (p. 113).* | chiffré | +1 Enc transportable par +DR | 113 | variante — Poches Profondes (Ombres ; contrat du catalogue p. 111) : stockage dans une dimension de poche, Encombrement 1, +1 par +2 DR |
| 19 | **Track’s Tale Told** *(nom FR proposé : Le récit des traces)* | 3 | Vous | 1 | Spécial (voir texte) | Test de Pistage immédiat avec +2 DR : repère les traces passées dans un rayon de Bonus de Force Mentale mètres ; +2 DR aux tests suivants pour suivre la piste (eau courante, roche nue) ; seulement en milieu naturel rural ; finit quand la proie est trouvée ou la piste atteint route ou ville. | chiffré | — | 113 | nouveau [voisins : Suivi de l'Odeur (Bêtes ; Winds of Magic, contrat p. 148) : +2 DR Pistage à l'odorat] |

### Domaine de la Lumière — Hysh (Blanc) (p. 114) — 3 sorts

| N° | Sort | CN | Portée | Cible | Durée | Effet (résumé) | Méca. | Surpuissance | p. | Dans l'outil |
|---|---|---|---|---|---|---|---|---|---|---|
| 20 | **Cleansing Glow** *(nom FR proposé : Éclat purificateur)* | 3 | Contact | 1 | Instantané | Remet un objet à l'état neuf (saleté, rouille, lames émoussées, tissu déchiré, même brisé si toutes les pièces sont là) ; sur un vivant : bain rapide mais 1 Blessure par point de Corruption. | chiffré | — | 114 | variante — Enlever la Saleté (Magie mineure elfique ; supplément elfe, contrat p. 81) : partie « nettoyage » seulement |
| 21 | **Disgust** *(nom FR proposé : Dégoût)* | 5 | Contact | 1 | Bonus de Force Mentale heures | Un objet devient répugnant pour les Daemonic, Undead et quiconque a 3 Corruption ou plus ; cacher sa réaction : Calme opposé à l'Intuition de l'observateur. | chiffré | — | 114 | nouveau |
| 22 | **Illuminate** *(nom FR proposé : Éclairer)* | 3 | Force Mentale mètres | 1 | Bonus de Force Mentale Rounds | Fait briller une source de lumière bien plus fort sans chaleur (bougie → feu de camp, feu → plein jour) ; dans le noir, Initiative Intermédiaire (+0) pour fermer les yeux, sinon 1 Aveuglé (sauf Arcane Magic (Light)) le premier round. | chiffré | — | 114 | nouveau [voisins : Illuminer l'édifice (Lumière ; contrat du catalogue p. 64) : éclaire un bâtiment, autre effet] |

### Domaine des Ombres — Ulgu (Gris) (p. 115) — 3 sorts

| N° | Sort | CN | Portée | Cible | Durée | Effet (résumé) | Méca. | Surpuissance | p. | Dans l'outil |
|---|---|---|---|---|---|---|---|---|---|---|
| 23 | **Cloak Activity** *(nom FR proposé : Voile d’activité)* | 6 | Vous | Vous | Bonus de Force Mentale minutes | Illusion visuelle de ses actions : les observateurs voient l'action décrite à part par le joueur (lire un livre) alors que le personnage en fait une autre ; les sons ne sont pas masqués. | narratif | — | 115 | nouveau |
| 24 | **Shadows of Splendour** *(nom FR proposé : Ombres de splendeur)* | 4 | Contact | 1 | Bonus de Force Mentale minutes | Un objet jusqu'à 70 Enc paraît précieux (jusqu'à 5 fois la valeur du Guide du consommateur WFRP p. 288) ou sans valeur ; Intuition Intermédiaire (+0) pour qui interagit avec la personne ; Seconde Vue : Intuition Difficile (−20) pour percevoir l'enchantement. | chiffré | — | 115 | nouveau [voisins : Or des fous (Métal) : apparence d'or] |
| 25 | **Pall of Darkness** *(nom FR proposé : Linceul de ténèbres)* | 5 | Force Mentale mètres | ZdE (Bonus de Force Mentale mètres) | Bonus de Force Mentale Rounds | Épaissit les ombres : obscurité totale, les créatures dans la zone subissent 3 États Aveuglé tant qu'elles y restent. | chiffré | — | 115 | nouveau |

### Hedgecraft (magie des haies) — aucun Vent ; ingrédients obligatoires (p. 119-123) — 12 sorts

| N° | Sort | CN | Portée | Cible | Durée | Effet (résumé) | Méca. | Surpuissance | p. | Dans l'outil |
|---|---|---|---|---|---|---|---|---|---|---|
| 26 | **Badwill** *(nom FR proposé : Mauvaise Volonté)* | 0 | Vous | ZdE (Bonus de Sociabilité mètres) | Bonus de Force Mentale Rounds | Atmosphère de haine : −10 à tous les tests de Sociabilité dans la zone, Préjugé devient Haine ; le lanceur peut s'exclure ; attire des esprits malveillants. | chiffré | — | 119 | variante — Bonne Volonté (Goodwill, Hedgecraft ; V5 livre de base p. 255) : effet inverse (+10 aux tests de Sociabilité) |
| 27 | **Bonesetter** *(nom FR proposé : Rebouteux)* | 0 | Contact | 1 | Instantané | Réduit de 1d10 jours la guérison d'un Os brisé (WFRP p. 179), +1d10 par +DR, minimum 1 jour ; une seule fois par os, dans la semaine de la blessure. | chiffré | +1d10 jours par +DR | 119 | nouveau |
| 28 | **Cleanslate** *(nom FR proposé : Table rase)* | 0 | Contact | 1 | Instantané | Cible plongée dans l'eau courante ou aspergée d'eau de source : résolu comme une Dissipation (WFRP p. 237) réussie avec tous les DR requis en un round ; sans effet sur les objets portés ni sur les États non magiques ; révèle les épreuves requises pour les grandes malédictions. | chiffré | — | 119 | nouveau [voisins : Dissipation (règle générale)] |
| 29 | **Fertilise** *(nom FR proposé : Fertilisation)* | 0 | Contact | 1 | Instantané | Garantit une récolte au moins moyenne la saison suivante ; paiement traditionnel : un vingtième du rendement. | narratif | — | 120 | variante — Doigt Vert (Magie mineure elfique ; supplément elfe, contrat p. 80) : croissance des plantes, effet voisin |
| 30 | **Fetterfetch** *(nom FR proposé : Quête de l’attache)* | 0 | Contact | 1 | Bonus de Force Mentale heures | Instrument de radiesthésie attuné à un esprit nommé : Navigation étendue Difficile (−10), 1 h par test, de 5 à 15 DR cumulés, mène à son attache (fetter) ; un fantôme défendant son attache reçoit le Trait Regenerate (décision MJ). | chiffré | — | 120 | nouveau |
| 31 | **Geistbane** *(nom FR proposé : Fléau des esprits)* | 0 | Contact | 1 | Bonus de Force Mentale heures | Onguent d'huile et d'herbes : un esprit doit réussir Volonté Difficile (−20) pour entrer dans un logis enduit ; sur une arme, elle compte comme magique contre esprits et morts-vivants (sinon Qualité Damaging) ; fin si elle blesse un vivant. | chiffré | — | 121 | nouveau |
| 32 | **Kindle** *(nom FR proposé : Feu de bivouac)* | 0 | Contact | 1 | Bonus de Force Mentale heures | Feu qu'on ne peut éteindre par des moyens normaux tant qu'il a du combustible ; +20 aux tests d'Endurance contre le froid ; la nourriture cuite dessus ne brûle jamais et devient saine. | chiffré | — | 121 | nouveau [voisins : Flamme Inextinguible (Feu ; contrat du catalogue p. 136)] |
| 33 | **Onerion** *(nom FR proposé : Onirion)* | 0 | Contact | 1 | Bonus de Force Mentale minutes | Poudre dans une boisson : influence le prochain rêve du buveur (agréable, cauchemar, message) ; un cauchemar peut valoir 1 État Exténué le lendemain. | narratif | +1 boisson traitée par +DR | 122 | nouveau |
| 34 | **Stout Spirit** *(nom FR proposé : Cœur vaillant)* | 0 | Contact | 1 | Bonus de Force Mentale heures | Bouteille d'alcool fort (10 gorgées) : chaque buveur réussit automatiquement son premier test de Peur ; une fois par aube. | chiffré | — | 122 | nouveau |
| 35 | **Trankraft** *(nom FR proposé : Bouillon de veille)* | 0 | Contact | 1 | Bonus de Force Mentale heures | Bouillon revigorant : le buveur ignore les États Exténué dus à l'effort ou à l'exposition (pas ceux de magie) ; ils reviennent à la fin jusqu'à repos correct. *Nom imprimé « Tankraft » dans la liste d'Old Mar (p. 132), coquille.* | chiffré | — | 122 | variante — Revigorer (Invigorate, Hedgecraft ; AOTE3/L02 p. 63) : ignore les Exténué ; l'outil applique la décision du MJ du 22/10 (retrait d'un seul niveau) |
| 36 | **Woecharm** *(nom FR proposé : Bijou de malheur)* | 0 | Contact | 1 bijou | Bonus de Force Mentale jours | Bijou imprégné de malveillance : une fois porté volontairement, −10 aux tests de Jeu, −10 aux tests pour résister à une magie nocive, +20 aux jets de gravité de tous les Coups Critiques ; indétectable à la Seconde Vue sauf en usage ; Detect Artefact le révèle. | chiffré | — | 123 | nouveau [voisins : Malédiction de malchance (Sorcellerie ; V5 livre de base p. 257) : −1 DR aux tests] |
| 37 | **Godspakt** *(nom FR proposé : Pacte des dieux)* | 0 | Vous | Vous | Instantané | Invoque un esprit de la Haie, lieu de résonance requis, pour une tâche précise ; l'esprit exige une contrepartie (pactes d'antan) ; trois esprits détaillés p. 124 : Morock the Bonetaker, Brück Who Babbles, The Shrike of Unterdell (sans profil). | narratif | — | 123 | nouveau |

### Witchcraft (sorcellerie) — Dhar (magie noire mêlée) (p. 125-130) — 12 sorts

| N° | Sort | CN | Portée | Cible | Durée | Effet (résumé) | Méca. | Surpuissance | p. | Dans l'outil |
|---|---|---|---|---|---|---|---|---|---|---|
| 38 | **Banishment of Böl** *(nom FR proposé : Bannissement de Böl)* | 8 | Contact | 1 | Bonus de Force Mentale minutes | Détourne l'attention d'un Daemonic ou Undead : si sa Volonté est inférieure à la vôtre, il se tourne vers une autre cible ; sinon Calme opposé ; revient quand la nouvelle cible est morte ; un souvenir (mèche, fiole de sang) désigne la cible. | chiffré | — | 125 | nouveau [voisins : Bannissement (Lumière ; V5 livre de base p. 251)] |
| 39 | **Bonesnapper** *(nom FR proposé : Pierre brise-os)* | 6 | Bonus de Force Mentale mètres | 1 | Bonus de Force Mentale Rounds | Pierre d'une ruine enduite de sang, lancée ou utilisée en arme improvisée : si elle inflige au moins 1 Blessure, Endurance Difficile (−10) ou Os brisé (mineur) (WFRP p. 179), sans Coup Critique ; l'effet cesse après un os brisé. | chiffré | — | 125 | nouveau |
| 40 | **Congeal** *(nom FR proposé : Coagulation)* | 4 | Contact | 1 | Bonus de Force Mentale minutes | Retire 1 + DR États Hémorragique ; pour chacun retiré, le lanceur peut infliger 1 État Exténué ; Endurance Intermédiaire (+0) ou la cible tombe Inconsciente. | chiffré | 1 + DR États Hémorragique retirés | 126 | nouveau |
| 41 | **Curse of the Treacherous Tongue** *(nom FR proposé : Malédiction de la langue perfide)* | 6 | Force Mentale mètres | 1 | Instantané | Calme Difficile (−20) sinon le lanceur choisit la prochaine phrase de la cible, dite avec sa voix ; sans contrainte de croire ni de se dédire. | chiffré | — | 126 | nouveau |
| 42 | **Fatethief** *(nom FR proposé : Voleur de destin)* | 9 | Bonus de Force Mentale mètres | 1 | Bonus de Force Mentale jours | Endurance Difficile (−20) : réussite, la cible perd 1 point de Fortune (Chance dans l'outil) ; échec, elle en perd 1 et n'en regagne aucun pendant la durée. *Nom imprimé « Fatetheif » dans la liste de Marius Childers (p. 134), coquille. « Fortune » du livre = « Chance » dans l'outil.* | chiffré | — | 126 | nouveau |
| 43 | **Lodestone** *(nom FR proposé : Pierre d’aimant)* | 6 | Contact | Spécial | Bonus de Force Mentale jours | Une pierre d'aimant trempée dans du sang frais (moins d'un jour) indique la direction (pas la distance) du propriétaire du sang tant qu'il vit ; la cible du sort est la pierre, Resistance (Magic) sans effet. | narratif | — | 126 | nouveau |
| 44 | **Mirrored Abyss** *(nom FR proposé : Abîme miroir)* | 16 | Contact | 1 | Bonus de Force Mentale Rounds | Une surface réfléchissante (jusqu'à Bonus de Force Mentale mètres) devient portail vers un vide : qui le franchit est piégé, Endurance Intermédiaire (+0) par jour ou disparition définitive ; Calme Intermédiaire (+0) pour apparaître dans un reflet ; un 2e lancement libère ; dissiper ne fait que fermer le portail. *CN le plus élevé du chapitre (16).* | chiffré | — | 127 | nouveau |
| 45 | **Outcast’s Curse** *(nom FR proposé : Malédiction du paria)* | 6 | Bonus de Force Mentale mètres | 1 | Bonus de Force Mentale jours | Volonté Intermédiaire (+0) sinon malaise chez tous ceux qui croisent la victime : −20 aux tests de Sociabilité ; l'essence de Dhar trahit la sorcellerie à la Seconde Vue. | chiffré | — | 127 | nouveau |
| 46 | **Pactbind** *(nom FR proposé : Lien du pacte)* | 5 | Vous | Vous | Jusqu'à la mort ou l'accomplissement | Pacte scellé par le sang et une lame préparée : celui qui accepte est lié à la lettre des termes (un avertissement douloureux avant l'infraction) ; si rompu : fragilité (toute perte de Blessures donne 1 Hémorragique, Exténué doublé, +40 aux jets de gravité critique) jusqu'à réparation ; non dissipable (WFRP p. 237), levé par les effets qui brisent les malédictions. | chiffré | — | 128 | nouveau |
| 47 | **Painjar** *(nom FR proposé : Bocal de douleur)* | 7 | Bonus de Force Mentale mètres | 1 | Bonus de Force Mentale Rounds | Calme Difficile (−20) sinon la cible subit un Coup Critique fictif (localisation et table tirées) : effets ressentis pendant la durée (membre perdu inutilisable, Sonné, À terre) sans blessure ni Hémorragie réelles ; le MJ peut ajouter un Sonné après coup. | chiffré | — | 129 | nouveau |
| 48 | **Wayward Path** *(nom FR proposé : Sentier égaré)* | 13 | Vous | 1 | Bonus de Force Mentale heures | Un chemin parcouru par le lanceur (herbes et abats mâchés) devient inextricable : ceux qui l'empruntent se perdent et reviennent à leur point de départ. | narratif | — | 129 | nouveau [voisins : Égarer (Ombres ; contrat du catalogue p. 110) : confusion d'une cible] |
| 49 | **Nameless Summons** *(nom FR proposé : Invocation innommée)* | 10 | Bonus de Force Mentale mètres | Spécial | Spécial | Invocation sans contrôle dans un cercle de Bonus de Force Mentale mètres ; Calme Intermédiaire (+0) puis 1d10 modifié par les DR de ce test, table à 5 lignes : ≤ −5 un membre d'un grand démon entraîne le lanceur (Hostile, don : chair, sang et âme) ; −4 à 0 démon mineur ou esprit puissant (Hostile, 1d10 sacrifices) ; +0 à +4 id. (Neutre, 1 sacrifice) ; +5 à +9 id. (Favorable, promesse de sacrifice ou service) ; ≥ +10 grand démon (Neutre si exigences satisfaites, sinon Hostile ; grand service futur + essence à la mort). *Table lue sur l'image de la p. 130 (colonne « Attitude » brouillée dans le texte extrait).* | chiffré | — | 130 | nouveau |

### Sorts cités par nom, sans description dans ce livre

| Sort | p. | Où | Statut | Dans l'outil |
|---|---|---|---|---|
| Nepenthe | 132 | Old Mar of Diesdorf (liste Hedgecraft) | doublon | Nepenthés (Hedgecraft ; V5 livre de base p. 256), déjà dans js/data/v5-spell-contracts.json ; description absente de ce livre |
| Part the Branches | 132 | Old Mar of Diesdorf (liste Hedgecraft) | doublon | Séparer les branches (Hedgecraft ; V5 livre de base p. 256), déjà dans js/data/v5-spell-contracts.json ; description absente de ce livre |
| Curse of Ill-Fortune | 134 | Marius Childers (liste Witchcraft) | doublon | Malédiction de malchance (Sorcellerie ; V5 livre de base p. 257), déjà dans js/data/v5-spell-contracts.json ; description absente de ce livre |
| Magie mineure : Drop, Light, Protection from Rain (Old Mar p. 132) ; Shock, Warning (Marius p. 134) | 132, 134 | listes de PNJ | doublon | Chute, Lumière, Protection contre la pluie, Choc, Alerte : présents |
| Arcane : Aethyric Armour, Entangle, Mundane Aura, Terrifying, Ward (Marius p. 134) | 134 | liste de PNJ | doublon | Armure aethyrique, Enchevêtrement, Aura ordinaire, Terrifiant, Protection : présents |

### Rituels et sorts propres à un PNJ

Aucun rituel étiqueté ni sort propre à un PNJ n'est décrit dans les chapitres VI-VII. Pour le reste du livre : voir le tableau « Sorts, rituels ou pouvoirs hors du chapitre des sorts » plus bas (listes de noms, rituels et formules cités sans mécanique).

## C. Le reste du livre (hors chapitres de sorts)

Page imprimée = page physique. Texte lu intégralement ; blocs de caractéristiques revérifiés en mode `-layout` p. 13, 20, 34, 53, 60, 73, 92, 98 ; les autres lus dans le texte brut. Toute valeur vient du livre ; « — » = tiret imprimé. La recherche « dans l'outil » porte sur `js/`, `js/data/`, `tools/`, `docs/`, `imperium/`, `ombre/`.

### C1. Une ligne par chapitre

- **I Patrons du Vieux Monde (p. 4-34)** — huit patrons avec profil, lieu, accroches, aventure de prestige, Endeavour : Shelley Thorncobble p. 5-7 ; Farforian Whiteshore p. 8-12 ; Nayadaryn « Bonemonger » Frostweald p. 13-16 ; Guttra Morbinssniz p. 17-19 ; Wilhelm von Vaulk p. 20-23 ; Angela Hedamme p. 24-27 ; Bryannah « der Briekäse » Rosendorn p. 28-31 ; Diel Ulricsson p. 32-34 (+ Bog Mummy p. 34).
- **II Bâtiments du Reikland (p. 35-46)** — Fromagerie Harzert p. 35-36 ; entrepôt Oldenhaller p. 36-37 ; ferme Limburg p. 37-38 ; pension de la veuve Hurkle p. 39 ; auberge Pouncing Pegasus p. 39-41 ; taverne Drum and Hat p. 41 ; écluse de Hartsklein p. 42-43 ; tour de signaux NG-163-HY p. 43-44 ; péage de Pfieffer p. 44 ; temple de Walen p. 45-46 ; sanctuaire Diesdorf Table p. 46. Lieux + accroches, sans règles.
- **III One shots (p. 47-79)** — Come Drown With Me p. 48-53 (écluse hantée, Kurgorn) ; The Lock In p. 54-60 (sorcier-chasseur Malthus Brunner, auberge assiégée) ; The Siege of Walen Temple p. 61-67 (Bray-Shaman Krezok) ; Curd Your Enthusiasm p. 68-73 (fromage à la pierre-warp, Skaven Squitshank) ; A Sheep in Wolf's Clothing p. 74-80 (faux noble, tante prophétesse).
- **IV Monuments (p. 81-93)** — statue du Burgomeister Rauck p. 82-83 ; mémorial d'Auerswald p. 84-86 ; tour horlogère von Plotzkanal p. 87-88 ; Faucon de Mackenstein p. 89-90 ; colonne Paranoth p. 91-93.
- **V Sanctuaires de Sigmar (p. 94-106)** — Steinplatz p. 95-96 ; Uathach p. 97-99 ; Hammer's Stand p. 100-101 ; Lowengen p. 102-103 ; Sumpftor p. 104-106 (p. 105 : page sans texte hors folio).
- **VI Sullasara (p. 107-115)** — traité par ailleurs (sorts).
- **VII Blood and Bramble hors sorts** — p. 116-117 : texte d'ambiance (Witchunter Guttfried Sunnigson) ; p. 118 : pratiques Hedgecraft / Witchcraft, règle générale « sorts divisés également entre les deux Lores, apprenables avec le Talent de Lore voulu » ; p. 124 : les Pact Keepers (Morock the Bonetaker, Brück Who Babbles, The Shrike of Unterdell : esprits-pactes, tâches et contreparties narratives, sans profil) ; p. 131 : page de chapitre « Foul and Fair » ; p. 132-133 : Old Mar of Diesdorf + Töll Jagerfund ; p. 134-135 : Marius Childers + la Toison de la Brebis Noire.
- **Appendice I Cartes (p. 136-141)** — pages sans texte (cartes). **p. 142-143** : publicités Cubicle 7 (Up in Arms, Soldiers of All Stripes).

### C2. Tableaux par type

#### a) Profils de créatures / PNJ avec bloc de caractéristiques

Colonnes de caractéristiques dans l'ordre imprimé : M WS BS S T I Agi Dex Int WP Fel W.
Reco : **intégrer** = profil générique réutilisable au bestiaire ; **à la demande** = PNJ unique (bestiaire seulement si le MJ veut ses patrons) ; **narratif** = rien à ajouter.

| Nom | Page | Type / Statut | Caractéristiques (imprimées) | Traits / Talents notables | Reco | Dans l'outil |
|---|---|---|---|---|---|---|
| Sceallah « Shelley » Thorncobble | 5 | Halfling Noble Détective (Or 2), unique | 3 14 42 17 25 82 72 85 77 85 90 11 | Afraid (Rats), Mutation (Chaotic Dreams), Weapon (Punch Dagger) +3 ; Perception 120, Charm 110 | à la demande | absent |
| Farforian Whiteshore | 8 | Haut Elfe Ambassadeur (Or 5), unique | 6 55 48 23 42 75 62 41 60 45 51 14 | pas de ligne Traits ; Intuition 90, Perception 90 | à la demande | absent |
| Captain Ophelion | 9 | Haut Elfe, capitaine Sea Guard, unique | 5 59 60 34 53 65 44 49 46 63 46 19 | Armour (Arms, Body, Head) 3, Shield 2, Weapon (Spear) +7, Ranged (Elf Bow) +8 | à la demande | absent |
| Lothern Sea Guard | 9 | Haut Elfe, garde, **générique** | 5 45 45 30 35 50 45 45 40 50 35 14 | Armour 3, Shield 2, Spear +7, Elf Bow +7 ; Drilled, Sea Legs | **intégrer** | absent |
| Nayadaryn « Bonemonger » Frostweald | 13 | Elfe sylvestre Contrebandier (Argent 4), unique | 5 45 36 53 34 79 68 71 64 56 51 19 | Animosity (Humans), Weapon (Sword) +9 ; Kingpin, Wealthy 3 | à la demande | absent |
| Guttra Morbinssniz | 17 | Humaine Championne judiciaire (Or 3), unique | 4 82 68 44 56 56 61 61 32 67 52 20 | Armour (Leather) 1, Ranged (Pistol) +8, Weapon (Main Gauche) +6, Weapon (Rapier) +8 ; Combat Master, Dual Wielder, Master of Disguise | à la demande | absent |
| Wilhelm von Vaulk | 20 | Humain Professeur (Or 1), unique | 3† 57 29 39 59 80 51 52 84 79 63 20 († assis en fauteuil roulant) | Hatred (Military Officials), **Null**, Spellcaster (Ulgu), Weapons (Sword) ; compétences/Talents de magie « inutilisables tant que Null » (‡ dans le livre) | **intégrer** (porte le Trait Null) | absent |
| Angela Hedamme | 24 | Humaine Hedgewise (Laiton 5), unique | 4 27 29 32 46 77 52 73 83 85 76 21 | Spellcaster (Hedgecraft + Arcane, listes de sorts p. 24, voir §3), Weapon (Staff) +7 ; Arcane Magic (Hedgecraft), Petty Magic | à la demande | absent |
| Bryannah « der Briekäse » Rosendorn | 28 | Humaine Ancienne des fleuves (Argent 2), unique | 4 52 35 35 50 82 69 67 62 48 76 17 | Afraid (Chaos), Animosity (Aristocrats), Spellcaster (Azyr, voir §3), Ward 9+, Weapon (Quarter Staff) +7 ; Witch!, Holy Visions | à la demande | absent |
| Diel Ulricsson | 32 | Humain Prêtre-capitaine (Argent 4), unique | 4 60 31 45 72 79 48 36 61 84 81 26 | Armour (Heavy) 5, Hatred (Beastmen), Mutation (Lonely Spirit), Weapon (Censer-Flail) +9, Weapon (Hammer) +8 ; Bless (Sigmar), Invoke (Sigmar), Holy Hatred | à la demande | absent |
| Bog Mummy | 34 | créature, **générique** | 4 25 — 25 50 5 10 15 — — — 14 | Breath 1 (Poison), Construct, Corruption (Minor), Dark Vision, Fear 3, Infected, Infestation, Painless, **Swap-strider**, Territorial, Undead, Unstable, Weapon +6 | **intégrer** | absent |
| Unkindness of Ravens | 53 | nuée spectrale, générique | 2 25 — 6 15 25 40 — 15 20 15 10 | Fear 2, Fly 150, Skittish, Swarm, Weapon (Beak and claws) +1 ; spécial : lire/parler Classical rudimentaire le temps de l'aventure | **intégrer** | absent |
| Henrietta Garland | 53 | Halfling Gardienne d'écluse (Laiton 5), unique | 3 25 45 28 31 34 25 35 45 35 45 9 | Size (Small), Ranged (Sling) +7 | narratif | absent |
| Kurgorn Three-Eyes | 53 | chef Unberogen mort-vivant, unique | 4 75 — 40 50 30 30 30 45 55 25 20 | Armour 3 (8), Champion, Dark Vision, Fear 3, Painless, Spellcaster (Arcane, Necromancy), Undead, Weapon (Sword) +8 ; objet Band of the Three-Eyed ; sorts Reanimate, Screaming Skull, Vanhel's Call | à la demande | absent |
| Malthus Brunner | 60 | Humain Chasseur de sorcières (Argent 3), unique | 4 44 61 38 47 32 31 42 27 56 47 16 | Armour (Leather Jack) 1, Weapon (Club) +7, Weapon (Silvered Sword) +7, Weapon (Pistol) +9 ; Dual Wielder, Menacing, Public Speaker | à la demande | absent |
| Cultists of the Pouncing Pegasus | 60 | cultistes (Sebastien, Harald, Maria), **générique** | 4 35 35 35 35 35 35 35 35 45 35 13 | Spellcaster (Chaos), Weapon (Dagger) +6 | **intégrer** | absent |
| Grumbles the Bear | 60 | ours, générique | 4 35 - 55 45 20 25 15 10 15 - 56 | Armour 1 (5), Bestial, Bite +9, Night Vision, Size (Enormous), Skittish, Stride, Weapon +8 ; texte : doubles dégâts et Terror 2 contre Average, triples dégâts et Terror 3 contre Small | **intégrer** (profil d'ours manque ?) | absent (ours du livre de base non vérifié) |
| Disc of Tzeentch | 60 | monture daemonique, générique | 1(50) 40 — 51 56 55 44 25 44 58 — 20 | Armour 1, Corruption (Moderate), Daemonic 9+, Fear 2, Flight 50, Night Vision, Unstable, Weapon +9 | **intégrer** | absent |
| Krezok Soulflayer | 67 | Bray-Shaman (Chaos), unique | 4 40 — 34 45 40 35 25 37 50 30 16 | Corruption (Minor), Fury, Horns +6, Night Vision, Spellcaster (Beasts, Chaos), Weapon +8 ; Instinctive Diction 2 ; sorts cités, voir §3 | à la demande | absent |
| Squitshank (Stormvermin du Clan Skab) | 73 | Skaven, unique | 4 65 — 51 56 55 44 25 44 58 — 20 | Armour 4 (9), Clever, Elite, Leader, Night Vision, Stealthy, Weapon (Sword) +9 ; objet Amulet of Dead Echoes | **intégrer** (variante Stormvermin) | absent |
| Heinrich Christoff von Trapp (alias) | 80 | Charlatan, ex-comédien (Laiton 3), unique | 4 34 25 34 35 55 45 37 45 28 56 11 | Weapon (Shiv) +6 ; Etiquette (Nobles), Mimic, Public-Speaking | narratif | absent |
| Karl and Hugo | 80 | Chasseurs de primes niv. 2 (Argent 3), un seul bloc pour les deux | 4 42 37 49 35 30 45 34 33 34 43 13 | Armour (Leather Jack) 1, Ranged (Crossbow) +9, Weapon (Mace) +7 ; Break and Enter, Strike to Stun, Marksman | à la demande | absent |
| Holst Belbmann | 86 | Prêtre de Ranald / capitaine du Guet, unique | 4 35 33 37 34 25 24 37 36 40 30 13 | Armour (Leather Jack) 1, Weapon (Club) +7 ; Bless (Ranald) | narratif | absent |
| Bloodsedge | 92 | plante carnivore, **générique** | - 35 - 35 40 60 10 - - - - 23 (M tiret imprimé) | Armour 1, Hardy 3, 4 Tentacles (+5) ; règle spéciale (critique tranche un tentacule), comportement (attaque 4 cibles à 5 mètres, dégâts de digestion 8 Blessures) | **intégrer** | absent (le livre L04 cite un autre Bloodsedge p. 117, voir AUDIT_REGLES F-L04-0387/0388 : « absent » du moteur) |
| Storm Rider (Uathach) | 98 | squelette conducteur de char, générique | 4 45 25 30 30 20 20 25 — — — 12 | Armour 2, Construct, Dark Vision, Fear 2, Painless, Undead, Unstable, Weapon +7 ; charge : +1d10 dégâts après Avantage | **intégrer** | absent |
| Skeletal Horse | 98 | cheval squelette, générique | 7 20 — 45 35 10 25 — — — — 20 | Bestial, Dark Vision, Fear 2, Painless, Undead, Unstable, Size (Large), Stride, Weapon +7 | **intégrer** | absent |
| Cursed Uathach | 98 | chef maudit, unique | 4 65 25 40 40 30 20 25 — — — 16 | Armour 2, Champion, Construct, Dark Vision, Fear 2, Hatred (Dwarfs), Painless, Undead, Unstable, Weapon +9 | à la demande | absent |
| Halenna Grahl (Whispering Mask) | 101 | Humaine hors-la-loi (Laiton 3), unique | 4 42 46 39 41 38 41 40 32 32 48 18 | Armour (Body) 1, Ranged (Blunderbuss) +8, Weapon (Hammer) +7 ; Hardy | narratif | absent |
| The Mask's Band | 101 | bandits (six), **générique** | 4 33 36 34 36 30 32 35 28 31 34 12 | Armour (Body) 1, Ranged (Pistol) +8, Weapon (Sword) +7 | **intégrer** | absent |
| Crataegra, Dryad of Lowengen | 103 | esprit-arbre, unique | 5 58 24 47 49 53 43 40 53 40 60 20 | Arboreal, Armour 2, Cunning, Dark Vision, Die Hard, Fury, Hardy, Territorial, Tough, Weapon (Claws +10) ; parle Eltharin, Reikspiel, Bretonnian, Malla-room-ba-larin | à la demande | absent |
| Old Mar of Diesdorf | 132 | Humaine Maître-Haie (Laiton 3), unique | 4 31 28 25 52 41 31 25 56 61 42 18 | Weapon (Dagger) +6 ; Arcane Magic (Hedgecraft), Petty Magic ; listes de sorts, voir §3 | à la demande | absent |
| Toll Jagerfund | 133 | Humain Chasseur de sorcières (Argent 3), unique | 4 56 41 51 38 39 43 40 38 39 25 14 | Weapon (Sword) +9, Ranged (Crossbow Pistol) +7 (10) ; Doomed (…), Magical Sense, Marksman | à la demande | absent |
| Marius Childers | 134 | Humain Sorcier, ex-marchand (Argent 3), unique | 4 41 29 36 41 28 33 35 47 39 38 14 | Weapon (Sword) +7 ; Arcane Magic (Witchery), Petty Magic ; listes de sorts, voir §3 | à la demande | absent |

Sans bloc de caractéristiques propre : Helga Schauer et Helga Brun, Hilde, Old Hamish, Else Frink, famille Limburg, Tomas Grunwel, Frau Duschen, Gustav Klosch, etc. : le livre renvoie au profil « Humain » du livre de base (« WFRP p. 311 ») avec compétences additionnelles (p. 60, 67, 73, 79). Hierotitan *Devoted of Ualatp* (p. 89-90) : « No characteristics are presented here » (volontairement sans profil).

#### b) Traits de créature nouveaux ou inédits

| Trait | Page | Effet résumé | Reco | Dans l'outil |
|---|---|---|---|---|
| **Null** (« NEW CREATURE TRAIT ») | 20 | La créature ne peut lancer aucun sort et ne peut être la cible d'aucun sort ; les sorts dans les 30 ft ont leur CN doublé ou porté à 4 (le pire des deux). Variante « Null atténué » : p. 23 (Endeavour The Null Hypothesis) : le premier sort qui vous cible échoue et les sorts à 30 ft demandent 1 DR de plus ; au 3e échec, Null permanent. | **intégrer** (Trait + règle d'Endeavour) | absent (`creature-trait-names.js` : pas de Null) |
| **Swap-strider** | 34 | Mentionné dans le profil de la Bog Mummy ; aucune définition dans ce livre. Reste « illisible p. 34 » pour l'effet, à ne pas inventer. | à trancher (déf. dans un autre livre ?) | absent |
| Spiderborn (40 à 80), **Warded** (7+ à 9+) | 15 | Qualités d'objet (voir d) | intégrer | absent |
| Traits déjà catalogués (aucune action) | — | Unstable, Swarm, Skittish, Construct, Infestation, Infected, Territorial, Elite, Champion, Daemonic, Arboreal, Ward, Web, Tentacles, Breath, Fly, Horns, Stealthy, Clever, Leader, Cunning, Die Hard, Mutation, Spellcaster : présents dans `js/data/creature-trait-names.js` | déjà présent | présent |

#### c) Talents nouveaux
Aucun talent nouveau détecté : tous (Kingpin, Tower of Memories, Impassioned Zeal, Instinctive Diction, etc.) sont des talents du livre de base ou de suppléments. À confirmer par le MJ si un doute porte sur « Pure Soul », « War Wizard », « Witch! » (non vérifiés dans l'outil) : *narratif seulement*, aucune intégration.

#### d) Objets, armes, armures, Qualités, drogues

| Nom | Page | Description | Reco | Dans l'outil |
|---|---|---|---|---|
| Skitter | 6 | Drogue : test d'Endurance Très Difficile (–30), Inconscient pendant 2×(–SL) h (min. 4) ; Corruption mineure (modérée si > 8 h) ; ensuite Endurance Difficile (–20) ou Fatigué 3 jours. Prix « 2/– », 0 Enc, Scarce | **intégrer** | absent |
| Censer-Flail (2H) | 33 | Fléau exotique : 5 GC, 2 Enc, Exotic, Long Reach, +SB+5 Dégâts ; Dangerous, Distract, Impact, Tiring, Wrap ; la cible touchée reçoit +SL Ablaze | **intégrer** | absent |
| Spiderborn (40 à 80) | 15 | Qualité d'arme eonir : l'arme compte comme ayant le Trait Web (Rating) et est Magique | **intégrer** | absent |
| Warded (7+ à 9+) | 15 | Qualité d'armure eonir : le porteur compte comme ayant le Trait Ward (Rating) | **intégrer** | absent |
| Rattus Rex Conspiratus | 7 | Livre : l'étudier ajoute Lore (Skaven) à la carrière ; première étude : 1d10 Avances en Lore (Skaven) | narratif | absent |
| Amulet of Dead Echoes | 73 | Amulette skaven : une goutte de sang change la voix du porteur ; Corruption mineure à chaque usage | à la demande | absent |
| Band of the Three-Eyed | 53 | Bandeau : voit les Vents de Magie (Second Sight) mais aveugle le porteur (sauf Kurgorn) | narratif | absent |
| Wyssan's Weighted Dice | 85 | Dés magiques : +1 SL aux jets de Gamble avec dés ; une fois par séance, inverser dizaines/unités d'un jet (tout jet) ; après usage, test d'un d100 : si doublé, les dés deviennent inertes | à la demande | absent (« Wyssan » n'apparaît que dans des sorts) |
| Balles enchantées de Gacht | 96 | Pas de +1 dégât, ignorent l'armure magique, –8 DR aux tests de lancement jusqu'à extraction (Heal étendu Difficile 0, 8 DR, un test par demi-heure, Talent Surgery) | à la demande | absent |
| Beltran's Grimoire | 93 | Grimoire : Cerulean Shield, Fate's Fickle Fingers, The First Portent of Amul, The Second Portent of Amul (sorts du Lore des Cieux du livre de base, « p. 249 ») ; livres The Matter of Lokratia (1 Avance Lore (Magick)) et The Celestine Book of Divination | narratif | absent |
| Anneau de laiton, Tablette sans nom, Carte simple | 16 | Reliques de coffre (idées narratives, aucune règle) | narratif | — |

#### e) Carrières
Aucune nouvelle carrière. Les intitulés des profils (Noble Detective, Judicial Champion, River Elder…) sont des carrières existantes du livre de base ou de suppléments (non vérifiés dans l'outil) ; *narratif*.

#### f) Règles optionnelles / Endeavours / adjonctions

| Nom | Page | Contenu | Reco | Dans l'outil |
|---|---|---|---|---|
| A Study in Skaven | 7 | Research Lore dans la bibliothèque de Shelley : +10 en Lore (Skaven) ; Impressive Success (+6 DR) : trouve Rattus Rex Conspiratus | à la demande | absent |
| Only the Best | 12 | Commission jusqu'à Exotic sans source connue, –20 % ; d10 = 6 : objet fonctionnel mais Corruption mineure + reconnaissance par les cultistes | à la demande | absent |
| The Null Hypothesis | 23 | Consult an Expert avec Wilhelm ; Endurance Facile (+40), durcissant à chaque fois ; 3 échecs = Null permanent | **intégrer** avec le Trait Null | absent |
| Hedge School | 27 | Training/Unusual Learning chez Angela ; d100 ≤ points de Destin restants : vision (Calme +0), +1 Destin | à la demande | absent |
| No Use for Visionaries | 31 | Foment Dissent avec Rosendorn : Gossip/Charm –1 degré de difficulté ; Entertain (Prophecy) Difficile : objet utile, +5 DR une fois ; Fumble : –10 Calme | à la demande | absent |
| Bear Witness | 34 | Research Lore chez Ulricsson ; Intelligence Difficile (–10) sans lecture ; d10 1-3 blasphème ; d100 ≤ Destin : tout marteau compte comme Magique | à la demande | absent |
| Nightmare Visions / événements de la maison d'écluse | 52 | Règle de repos impossible sans test d'Endurance (p. 50), cauchemars | narratif | — |
| Aventures de prestige (une par patron) | 7, 11, 15, 19, 23, 26, 30, 34 | Accroches de campagne longues | narratif | — |

#### g) Maladies, poisons
Aucune nouvelle maladie. Rappels du livre de base (p. 51 Nausea, Galloping Trots ; p. 34/26 etc.) : aucun ajout. Poison : Skitter (voir d) ; fromage à la pierre-warp (Corruption majeure, p. 71) ; Bloodsedge (digestion, p. 92).

#### h) Tables aléatoires (hors chapitre sorts)

| Table | Page | Dés | Reco |
|---|---|---|---|
| Rauckplatz : émotion | 83 | d10 (5 résultats) | à la demande |
| Sorts spontanés dans la place Rauckplatz | 83 | 30 %/h puis 1d10 min ; Lores Métal, Ombres, Sorcellerie, puis Démonologie/Nécromancie | narratif |
| Touched by the Mind of Tzeentch | 87 | d100 (11 lignes, avec Corruption) | à la demande |
| Prier à Steinplatz | 96 | d100 (5 résultats) | à la demande |
| Prier au sanctuaire d'Uathach | 99 | d100 (5 résultats) | à la demande |
| Prier au Hammer's Stand | 101 | d100 (5 résultats) | à la demande |
| Prier à Lowengen | 103 | d100 (5 résultats) | à la demande |
| Prier au Sumpftor | 106 | d100 (6 résultats, Corruption) | à la demande |
| Nameless Summons | 130 | d1d10 + DR de Calme | traité avec les sorts |

Recommandation générale : **narratif seulement**, sauf si le MJ veut des tables jouables dans l'outil.

#### i) Lieux à plans
Les plans sont dans l'appendice p. 136-141 (aucun texte ; cartes à lire à l'image, non inventoriées). Mentions de plan dans le texte : maison d'éclusier (pièces numérotées 1-12, p. 50-52), Pouncing Pegasus (pièces 5, 8, 9, 16, p. 57-58), temple de Walen (zone 9, p. 64), cave Harzert (p. 71-72), ferme Limburg (p. 77-78), carte de Heinrich (p. 77). *Narratif.*

### C3. Sorts, rituels ou pouvoirs hors du chapitre des sorts

| Nom | Page | Contenu |
|---|---|---|
| Listes de sorts d'Angela Hedamme | 24 | Hedgecraft (mineurs) : Animal Friend, Bearings, Drain, Gust, Open Lock, Protection from Rain, Purify Water, Rot, Sleep, Spring, Sly Hands ; Arcane : Chain Attack, Dark Vision, Dome, Entangle, Fearsome, Teleport, Ward. Noms seulement. |
| Rosendorn | 28 | Azyr : Bearings, Careful Step, Eavesdrop, Protection from Rain, Sleep, Warning. Noms seulement. |
| Kurgorn | 53 | Reanimate, Screaming Skull, Vanhel's Call. Noms seulement. |
| Krezok | 67 | Treason of Tzeentch (« WFRP p. 257 »), Flock of Doom (« p. 245 »), The Amber Spear (« p. 246 »), Breath (« p. 243 », flammes noires : Ablaze ; voit les esprits des victimes et gagne Afraid (Krezok) à vie). Renvois à d'autres ouvrages, sans mécanique ici sauf le dernier. |
| Cultistes du Pegasus | 59-60 | Manifest Lesser Daemon (« WFRP p. 256 ») pour invoquer un Disc de Tzeentch ; Spellcaster (Chaos). |
| Paranoth's Hastened Sprouting | 92 | Sort cité (la végétation envahit la tour de Beltran), aucune mécanique. |
| The Invocation of the Storm | 99 | Rituel nécromantique cité, invoque l'hôte d'Uathach ; aucune mécanique. |
| Rituel de transfert d'Angela (« Hickory, Oak, Pine and Weed ») | 26 | Réincarner l'esprit d'Angela dans un PJ ; ingrédients laissés au MJ ; aucune mécanique. |
| Aksho tseph | 104 | Formule en Langue Sombre qui supprime l'illusion de la statue (Sumpftor) ; illusion permanente décrite, aucune mécanique. |
| Old Mar (Petty : Drop, Light, Protection from Rain ; Hedgecraft : Badwill, Bonesetter, Cleanslate, Fertilise, Fetterfetch, Geistbane, Kindle, **Nepenthe**, Onerion, **Part the Branches**, Stout Spirit, « Tankraft » [sic], Woecharm, Godspakt) | 132 | Nepenthe et Part the Branches sont listés mais **non décrits dans ce livre** (le complément `LOT4_TRADITIONS_SUPPLEMENTS` les signale en L02 p. 63) ; « Tankraft » = Trankraft (coquille). |
| Marius Childers (Petty : Shock, Warning ; Arcane : Aethyric Armour, Entangle, Mundane Aura, Terrifying, Ward ; Witchcraft : Banishment of Böl, **Curse of Ill-Fortune**, « Fatetheif » [sic], Nameless Summons) | 134 | Curse of Ill-Fortune listé mais **non décrit dans ce livre** ; Fatetheif = Fatethief (coquille). |

### C4. Doutes de lecture

- Pas de brouillage de colonnes dans les blocs de caractéristiques : vérifiés en `-layout` p. 13, 20, 34, 53, 60, 73, 92, 98 (valeurs identiques au texte brut). Autres blocs (p. 5, 8, 9, 17, 24, 28, 32, 67, 80, 86, 101, 103, 132-134) lus dans le texte brut, ligne unique et cohérente, non revérifiés en layout.
- **Renvois « page @@ »** non résolus dans le livre : p. 26 (« Fimir (WFRP page @@) ») et p. 50 (« Nightmare Visions, page @@ », en réalité p. 52). Illisible p. 26 et p. 50.
- **Swap-strider** (p. 34) : effet illisible / absent du livre ; ne pas inventer.
- **Grumbles** (p. 60) : W 56 et M 4, tiret BS/Fel, imprimés ainsi (vérifié) ; incohérence possible avec le Trait Size (Enormous), à ne pas corriger sans le MJ.
- **Aunt Mags** (p. 79) : compétences « Gossip 95, Trade (Poisoner) 75 » identiques à Frau Duschen (p. 73) ; probable copier-coller du livre, reproduit tel quel.
- **Henrietta/Frau Duschen/Tomas** : « 11 children, three of their spouses, two grandchildren » p. 73 contre 16 personnes p. 36 : incohérences narratives du livre, sans effet sur les profils.
- **Wilhelm** (p. 20) : marques † et ‡ perdues en `-layout` mais présentes dans le texte brut (compétences de magie inutilisables tant que Null) ; interprétation retenue : toutes les entrées marquées ‡ (Channelling 99, Aethyric Attunement, Arcane Magic (Ulgu), Magical Sense, Petty Magic, Second Sight, War Wizard) sont inactives tant que Null.
- **Karl and Hugo** (p. 80) : un seul bloc pour les deux ; ni Karl ni Hugo n'ont de profil séparé.
- **Coquilles d'impression** dans les noms : Guttchilder/Guttra, Liebwitz/Leibwitz, Sunnigson/Sunnigston, Toll/Töll Jagerfund, Wulfstanner : reproduits à l'identique ; harmoniser seulement à l'intégration.
- **« 30 ft »** (Null, p. 20, 23) : seule règle en pieds du reste du livre ; la règle « yards = mètres » ne vaut pas pour les pieds, donc valeur laissée en ft.
- p. 105 : page sans texte hors en-tête et folio (illustration pleine page).
