/**
 * Cthulhu : ce que la carte montre pour chaque arme et chaque action de la rencontre (`js/core/rattachement-effets.js`). Table lue
 * par le seul test de couverture tant que David n'a pas trié le catalogue d'effets de ce jeu : le lot 5 la branche.
 */
import { montre, attente, aucun, rattacher } from '../js/core/rattachement-effets.js';

/** Armes de départ, par identifiant (`ARMES_DEPART`). */
export const ARMES_CTHULHU = rattacher([
  [aucun('Coup de mêlée ordinaire : le dessin de base suffit.'), ['couteau-petit', 'couteau-cuisine', 'couteau-grand', 'gourdin-petit', 'gourdin-grand', 'harpon']],
  [attente(5, 'Mains nues et coups sans arme'), ['poing', 'coups-ghast', 'coups-momie']],
  [attente(5, 'Arme à feu'), ['revolver-32', 'revolver-38', 'automatique-45']],
  [attente(5, 'Griffes, pinces et crocs'), ['griffes-goule', 'pinces-yith', 'pinces-mi-go', 'pattes-maigre-bete', 'mains-profond', 'crocs-loup-garou']],
  [attente(5, 'Arme à foudre'), ['arme-foudre']],
  [attente(5, 'Tentacules'), ['tentacules-polype']],
]);

/** Actions du moteur (fonctions exportées par `rencontre.js` qui reçoivent l'état). */
export const ACTIONS_CTHULHU = rattacher([
  [montre('fx.attack', 'outcome', 'hit'), ['attaquerMelee', 'tirer', 'resoudreEnAttente']],
  [attente(5, 'Rechargement'), ['recharger']],
  [attente(5, 'Premiers soins'), ['premiersSoins']],
  [attente(5, 'Chance dépensée'), ['depenserChanceEnAttente', 'chanceSurDernierTest']],
  [attente(5, 'Créature révélée'), ['revelerCreature']],
  [attente(5, 'Perte de Santé mentale'), ['jetSan']],
  [attente(5, 'Mourant'), ['jetMourant']],
  [aucun('Test sans coup porté : son résultat se lit au journal du MJ.'), ['testLibre', 'testOppose', 'trancherEgalite', 'redoublerDernierTest']],
  [aucun('Gestion du tour ou calcul : rien à montrer aux joueurs.'), ['commencerRound', 'passerTour', 'basculerArmePrete', 'coutChance', 'annulerEnAttente']],
]);
