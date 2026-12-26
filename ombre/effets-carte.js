/**
 * L'Ombre du Seigneur Démon : ce que la carte montre pour chaque arme, attaque de créature, tradition de magie et action de la
 * rencontre (`js/core/rattachement-effets.js`). Table lue par le seul test de couverture tant que David n'a pas trié le catalogue
 * d'effets de ce jeu : le lot 4 la branche.
 */
import { montre, attente, aucun, rattacher } from '../js/core/rattachement-effets.js';

const MELEE = aucun('Coup de mêlée ordinaire : le dessin de base suffit.');
const FLECHE = attente(4, 'Flèche ou carreau');
const JET = attente(4, 'Arme de jet');
const POUDRE = attente(4, 'Arme à poudre');
const FOUET = attente(4, 'Fouet');
const LUTTE = attente(4, 'Mains nues');

/** Armes du livre de base, par identifiant (`ARMES_LDB`). */
export const ARMES_OMBRE = rattacher([
  [MELEE, ['baton', 'faucille-ou-lance', 'hache', 'massue', 'grand-bouclier', 'petit-bouclier', 'coutille-hallebarde-ou-hache-d-armes', 'epee-batarde-ou-marteau-de-guerre-militaire',
    'hache-de-bataille-fleau-morgenstern-pique-ou-epee', 'lance-d-arcon', 'lance', 'masse-d-armes', 'pique', 'trident', 'chaine-coutelas-long-couteau-fleau-ou-petite-epee',
    'rapiere-sabre-ou-cimeterre', 'epee-batarde-ou-marteau-de-guerre-lourde', 'grande-hache-epee-a-deux-mains-ou-maillet-d-armes']],
  [LUTTE, ['coup-a-mains-nues']],
  [JET, ['dague-ou-couteau', 'flechette', 'javelot', 'marteau-ou-hachette']],
  [FLECHE, ['arbalete-de-poing', 'arbalete', 'arc-long', 'arc']],
  [attente(4, 'Fronde'), ['fronde']],
  [POUDRE, ['fusil', 'pistolet']],
  [attente(4, 'Sarbacane'), ['sarbacane']],
  [FOUET, ['fouet']],
]);

/** Attaques du bestiaire, par nom imprimé. */
export const ATTAQUES_OMBRE = rattacher([
  [MELEE, ['Épée', 'Long couteau', 'Dague', 'Cimeterre en bronze', 'Cimeterre en os', 'Long couteau en os', 'Arme fantomatique', 'Lance', 'Cimeterre', 'Fendoir', 'Hache de bataille',
    'Grande hache', 'Ossements dentelés', 'Scalpel', 'Pioche', 'Massue', 'Morgenstern', 'Fléau', 'Marteau', 'Longue lame', 'Lame d’ombres', 'Masse d’armes', 'Bâton', 'Faucille',
    'Petite épée', 'Coup de bouclier', 'Faucille en bronze', 'Massue en pierre', 'Harpon en os', 'Couteau en os', 'Dague en os', 'Épée radieuse', 'Hachoir', 'Trident', 'Bras épée', 'Canne',
    'Rapière', 'Massues', 'Faux', 'Aiguille d’os', 'Maillet d’armes', 'Couteau sacrificiel', 'Épée à deux mains', 'Armes improvisées', 'Hachette', 'Grand bouclier', 'Hache',
    'Faiseur d’orphelins', 'Épée bâtarde', 'Sabre', 'Fil et aiguille', 'Petit bouclier', 'Voleuse d’âmes', 'Bâton des châtiments', 'Épée en os', 'Pic', 'Épée courte', 'Couteau',
    'Bâton-crâne', 'Khopesh', 'Lance longue', 'Lame de Djed', 'Arme d’hast', 'Rasoir']],
  [attente(4, 'Griffes, crocs, cornes et sabots'), ['Crocs', 'Arme naturelle', 'Morsure', 'Cornes', 'Sabots', 'Sabots et morsure', 'Bouches', 'Bec', 'Griffes', 'Crochets', 'Mandibules',
    'Griffes et morsure', 'Griffes et crocs', 'Griffes et bec', 'Gueule', 'Serres et crocs', 'Dents suintantes', 'Dard', 'Griffe', 'Défenses', 'Épines', 'Dents et sabots',
    'Orteils griffus', 'Mâchoires', 'Corne', 'Ongles', 'Aiguillon', 'Armes naturelles', 'Serres', 'Serres souillées', 'Dents', 'Queue', 'Crocs ruisselants', 'Épine', 'Pinces', 'Pince']],
  [attente(4, 'Tentacules, vrilles et appendices'), ['Appendice', 'Pseudopode', 'Vrille', 'Branche', 'Vignes', 'Langue', 'Appendices suintants', 'Tentacule', 'Filaments', 'Branches',
    'Linges ensanglantés', 'Tentacules', 'Tentacule crochu']],
  [LUTTE, ['Poing', 'Poing dodu', 'Mains nues', 'Frappe à mains nues', 'Ceste']],
  [FLECHE, ['Arbalète de poing', 'Arc', 'Arc long', 'Arbalète']],
  [JET, ['Rocher', 'Pierre']],
  [POUDRE, ['Fusil', 'Pistolet', 'Canon de bras']],
  [FOUET, ['Fouet', 'Chat à neuf queues', 'Chaîne']],
  [attente(4, 'Coup ou contact de feu'), ['Lame ardente', 'Arc incandescent', 'Contact ardent', 'Torche', 'Toucher brûlant', 'Épée enflammée', 'Épée de la flamme noire', 'Bâton ardent']],
  [attente(4, 'Contact glacial'), ['Contact glacial']],
  [attente(4, 'Arme empoisonnée'), ['Lance empoisonnée', 'Dague empoisonnée']],
  [attente(4, 'Contact ou force surnaturels, à rattacher fiche en main'), ['Contact enracinant', 'Absorption par contact', 'Assaut télékinétique', 'Contact', 'Toucher', 'Toucher l’âme', 'Vent frappeur']],
]);

/** Sorts, par tradition ; `sans-tradition` : le livre n'en donne pas. */
export const TRADITIONS_OMBRE = rattacher([
  [attente(4, 'Couleur et dessin de la tradition'), ['air', 'alteration', 'arcanique', 'celeste', 'chant', 'chaos', 'combat', 'destruction', 'divination', 'eau', 'enchantement', 'feu', 'illusion',
    'interdit', 'invocation', 'malediction', 'nature', 'necromancie', 'ombre', 'primordiale', 'protection', 'runique', 'technomancie', 'telepathie', 'teleportation', 'tempete', 'temps',
    'terre', 'theurgie', 'transformation', 'vie', 'alchimie', 'ame', 'convocation', 'demence', 'demonologie', 'feerie', 'metal', 'mort', 'ordre', 'spiritualisme', 'telekinesie', 'sang']],
  [attente(4, 'Sort sans tradition : dessin par défaut à choisir'), ['sans-tradition']],
]);

/** Actions du moteur (fonctions exportées par `rencontre.js` qui reçoivent l'état). */
export const ACTIONS_OMBRE = rattacher([
  [montre('fx.attack', 'outcome', 'hit'), ['attaquer']],
  [attente(4, 'Sort lancé, raté, concentration tenue ou rompue'), ['lancerSortEnCombat', 'seConcentrerSur', 'testerConcentration', 'revoquerEffet']],
  [attente(4, 'Action épique'), ['utiliserActionEpique']],
  [attente(4, 'Premiers secours et mourant'), ['stabiliser']],
  [attente(4, 'Effroi et créature révélée'), ['premiereVue']],
  [attente(4, 'Folie'), ['gagnerFolieEnCombat']],
  [attente(4, 'Corruption'), ['gagnerCorruptionEnCombat']],
  [aucun('L’affliction, les dégâts ou le soin qui en résultent se voient sur le pion.'), ['appliquerDegatsDirects', 'lancerDegats', 'soigner', 'poserAffliction', 'retirerAffliction']],
  [aucun('Test sans coup porté : son résultat se lit au journal du MJ.'), ['testAttribut']],
  [aucun('Gestion du tour ou calcul : rien à montrer aux joueurs.'), ['talentsApplicables', 'basculerTalent', 'actionsDeTalents', 'commencerCombat', 'choisirTour', 'participantsAttendus',
    'finirTour', 'passerPhase', 'utiliserActionDeclenchee', 'desavantagesAttaque', 'finirRound', 'nomEffet']],
]);
