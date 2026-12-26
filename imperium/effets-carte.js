/**
 * Imperium Maledictum : ce que la carte montre pour chaque arme, discipline psychique et action de la rencontre
 * (`js/core/rattachement-effets.js`). Table lue par le seul test de couverture tant que David n'a pas trié le catalogue d'effets de
 * ce jeu : le lot 3 la branche.
 */
import { montre, attente, aucun, rattacher } from '../js/core/rattachement-effets.js';

/** Armes de tir, par `famille` ; `a-classer` : la fiche ne donne pas de famille et le nom ne tranche pas. */
export const TIRS_IMPERIUM = rattacher([
  [attente(3, 'Tir de bolter'), ['bolter']],
  [attente(3, 'Jet de flammes'), ['flammes']],
  [attente(3, 'Tir laser'), ['las']],
  [attente(3, 'Roquette et lanceur'), ['lanceur']],
  [attente(3, 'Fuseur'), ['melta']],
  [attente(3, 'Plasma'), ['plasma']],
  [attente(3, 'Balles'), ['projectiles-solides']],
  [attente(3, 'Fusil à pompe'), ['fusil-a-pompe']],
  [attente(3, 'Grenade'), ['grenades']],
  [attente(3, 'Arc électrique'), ['arc']],
  [attente(3, 'Phosphore'), ['phosphore']],
  [attente(3, 'Radium'), ['radium']],
  [attente(3, 'Arbalète'), ['arbalete']],
  [attente(3, 'Graviton'), ['graviton']],
  [attente(3, 'Tir à impulsion'), ['impulsion']],
  [attente(3, 'Shuriken'), ['shuriken']],
  [attente(3, 'Aiguilles et fléchettes'), ['flechettes']],
  [attente(3, 'Tir d’une famille sans dessin au catalogue'), ['omnissien', 'galvanique', 'fusee', 'kroot', 'malefique', 'eclats']],
  [attente(3, 'Arme à rattacher une par une, fiche en main'), ['specialisee', 'a-classer']],
]);

/** Armes de tir dont la fiche n'a pas de `famille` : identifiant → famille que dit leur nom. */
export const FAMILLE_DES_TIRS_SANS_FAMILLE = Object.freeze({
  'grenade-psyk-out': 'grenades', 'multi-melta': 'melta', 'fusil-melta-serviteur': 'melta', 'canon-plasma': 'plasma',
  'pistolet-automatique-lourd-silencieux': 'projectiles-solides', 'revolver-silencieux': 'projectiles-solides',
  'pistolet-bolter-soeur': 'bolter', 'bolter-autoch': 'bolter', 'revolver-bolt-igg': 'bolter',
  'pistolet-laser-renegat': 'las', 'lascutter-de-breche': 'las', 'las-long-homme-de-main': 'las', 'digi-laser': 'las',
  'pistolet-shuriken': 'shuriken', 'fusil-splinter': 'eclats', 'fusil-kroot': 'kroot', 'scattergun-kroot': 'kroot', 'fusil-kroot-igg': 'kroot',
  'canon-grav-lourd': 'graviton', 'blaster-phosphore': 'phosphore', 'fusil-a-arc-lourd-kataphron': 'arc', 'fusil-a-pompe-infernal': 'fusil-a-pompe',
  'combustor-incendine': 'flammes', 'igniteur-incendine': 'flammes', 'flammes-de-forge': 'flammes', 'flammes-coruscantes': 'a-classer',
  'fusil-long-aeldari': 'a-classer', 'souffle-soufre': 'a-classer', 'ballistiques-tech-spawn': 'a-classer', 'pistolet-ion': 'a-classer',
  'arme-esoterique-distance': 'a-classer', chatiment: 'a-classer', 'pistolet-a-aiguilles-infiltrateur': 'a-classer', 'fioles-chimiques': 'a-classer',
  'baleblast-igg': 'a-classer', 'pistolet-blast-igg': 'a-classer', 'canon-spectre-igg': 'a-classer', 'faux-d-igg': 'a-classer', 'pistolet-ion-igg': 'a-classer',
});

/** Armes de mêlée, par spécialisation. */
export const MELEES_IMPERIUM = rattacher([
  [attente(3, 'Tronçonneuse, arme énergétique, arme de force et arme électrique'), ['Mêlée (Une main)', 'Mêlée (Deux mains)']],
  [attente(3, 'Griffes, morsures, tentacules et mains nues'), ['Mêlée (Mains nues)']],
]);

/** Pouvoirs psychiques, par discipline. */
export const POUVOIRS_IMPERIUM = rattacher([
  [attente(3, 'Pouvoir mineur'), ['mineur']],
  [attente(3, 'Biomancie'), ['biomancie']],
  [attente(3, 'Divination'), ['divination']],
  [attente(3, 'Pyromancie'), ['pyromancie']],
  [attente(3, 'Télékinésie'), ['telekinesis']],
  [attente(3, 'Télépathie'), ['telepathie']],
]);

/** Actions du moteur (fonctions exportées par `rencontre.js` qui reçoivent l'état). */
export const ACTIONS_IMPERIUM = rattacher([
  [montre('fx.attack', 'outcome', 'hit'), ['attaquerMelee', 'attaquerDistance', 'attaquerZone', 'choisirInversion', 'choisirTirEnMelee', 'trancherEgalite']],
  [attente(3, 'Visée'), ['viser']],
  [attente(3, 'Esquive'), ['esquiver']],
  [attente(3, 'Mise à couvert'), ['seMettreACouvert']],
  [attente(3, 'Désengagement et fuite'), ['seDesengager', 'fuir']],
  [attente(3, 'Initiative prise'), ['prendreInitiative']],
  [attente(3, 'Rechargement'), ['recharger']],
  [attente(3, 'Aide'), ['aider']],
  [attente(3, 'Premiers soins'), ['premiersSoins', 'traiterCritique']],
  [attente(3, 'Destin dépensé ou brûlé'), ['depenserDestin', 'brulerDestin']],
  [attente(3, 'Pouvoir psychique, purge, pouvoir nié'), ['manifesterPouvoir', 'purgerWarp', 'cesserPouvoirSoutenu', 'abjurerSorcier', 'opposerAttaqueDaemonhost', 'nullRodSurPsyker']],
  [attente(3, 'Corruption et mutation'), ['exposerCorruption', 'testerSeuilCorruption', 'choisirForgerAme', 'corruptionDaemonblade']],
  [attente(3, 'Possession, exorcisme et invocation'), ['initierPossession', 'resisterPossession', 'dechainerDemon', 'exorciserDemon', 'lierDemon', 'tirerDaemonblade', 'resoudreInvocationDemon']],
  [attente(3, 'Rite binaire et Noosphère'), ['executerRiteBinaire', 'connecterNoosphere', 'duelNoospherique']],
  [attente(3, 'Champ de force et bouclier'), ['basculerChampForce', 'parerBouclierZone', 'fortifySanctity']],
  [aucun('Grenades spéciales écartées par David le 26/12/2026.'), ['mineCerebrale', 'psykOutGrenade', 'dissiperNuage']],
  [aucun('Un véhicule n’a pas de pion sur la carte (contrat §9.3).'), ['reprendreControleVehicule', 'ajouterVehicule', 'embarquerVehicule', 'descendreVehicule', 'deplacerVehicule',
    'attaquerVehicule', 'manoeuvreEvasiveVehicule', 'eperonnerVehicule', 'reparerVehicule', 'effetsTraitsVehicule', 'critiqueVehicule', 'actionVehicule', 'testEjectionHorsDeControle']],
  [aucun('L’état, la monture ou les Blessures qui en résultent se voient sur le pion.'), ['appliquerEtat', 'retirerEtat', 'resoudreEntreeZone', 'terminerEffetTemporaire',
    'monterSurCreature', 'descendreDeMonture', 'warpBuffer']],
  [aucun('Déplacement ou engagement : le MJ bouge le pion.'), ['deplacerZone', 'engager', 'desengager']],
  [aucun('Test sans coup porté : son résultat se lit au journal du MJ.'), ['testLibre', 'testOppose', 'relancerScroll', 'changerInstinctTechThrall', 'evaluerObeissanceFamilier',
    'verifierEntretienImpayeFamilier']],
  [aucun('Gestion de la partie ou du tour : rien à montrer aux joueurs.'), ['ajusterSuperiorite', 'definirOptionsRegles', 'ajouterRenfort', 'commencerRound', 'resoudreEgaliteInitiative',
    'passerTour', 'definirTraitsZone']],
]);
