/**
 * Cthulhu : ce que la carte montre pour chaque arme, action, pouvoir et geste (`js/core/rattachement-effets.js`), lu par
 * `projection-carte.js` et par l'interface. Dessins gardés par David le 26/12/2026 ; ce qui reste à vérifier au livre est dans
 * `docs/CADRAGE-EFFETS-COMMUNS-2026-12-26.md`, lot 5.
 */
import { EFFETS_COMMUNS } from '../js/data/effets-communs.js';
import { montre, aucun, rattacher, precisionsDe } from '../js/core/rattachement-effets.js';
import { CREATURES_DEPART } from './donnees-depart.js';
import { ARMES_TABLE_XVII } from './armes-table-xvii.js';

const arme = effet => montre('fx.attack', 'weapon', effet);
const trait = effet => montre('fx.trait', 'trait', effet);
const action = effet => montre('fx.action', 'action', effet);

/** Armes du tableau (Table XVII) à dessiner ainsi : arc et arbalète, fouet, fusils de chasse, autres armes à feu, reste. */
const duTableau = test => Object.values(ARMES_TABLE_XVII).filter(test).map(a => a.id);
const DE_TRAIT = ['arc', 'arbalete'], DE_CHASSE = 'Fusils de chasse';

/** Armes de départ, par identifiant (`ARMES_DEPART`). */
export const ARMES_CTHULHU = rattacher([
  [aucun('Coup de mêlée ordinaire : le dessin de base suffit.'), ['couteau-petit', 'couteau-cuisine', 'couteau-grand', 'gourdin-petit', 'gourdin-grand', 'harpon']],
  [arme('brawl'), ['poing', 'coups-ghast', 'coups-momie']],
  [arme('slugs'), ['revolver-32', 'revolver-38', 'automatique-45']],
  [arme('claws'), ['griffes-goule', 'pinces-yith', 'pinces-mi-go', 'pattes-maigre-bete', 'mains-profond', 'crocs-loup-garou']],
  [arme('yith'), ['arme-foudre']],
  [arme('tentacles'), ['tentacules-polype']],
  [arme('arrow'), DE_TRAIT],
  [arme('whip'), ['fouet']],
  [arme('thrown'), ['shuriken']],
  [arme('chain'), ['tronconneuse']],
  [arme('scatter'), duTableau(a => a.categorie === DE_CHASSE)],
  [arme('bomb'), duTableau(a => a.rayon > 0)],
  [arme('flamer'), duTableau(a => a.enflamme && !(a.rayon > 0))],
  [arme('shock'), duTableau(a => a.etourdit && a.natures?.includes('electricite'))],
  [arme('slugs'), duTableau(a => a.type === 'feu' && a.categorie !== DE_CHASSE && !DE_TRAIT.includes(a.id) && a.id !== 'shuriken' && !(a.rayon > 0) && !a.enflamme && !a.etourdit)],
  [aucun('Coup de mêlée ordinaire : le dessin de base suffit.'), duTableau(a => a.type === 'melee' && !['fouet', 'tronconneuse'].includes(a.id) && !a.enflamme && !(a.etourdit && a.natures?.includes('electricite')))],
]);

/** Dessins que le MJ choisit pour une arme qu'il crée : ceux que David a gardés pour Cthulhu. Identifiant → nom français. */
export const EFFETS_AU_CHOIX = Object.freeze(Object.fromEntries(['slugs', 'scatter', 'sniper', 'burst', 'flamer', 'yith', 'bomb', 'arrow', 'thrown', 'whip', 'chain', 'shock', 'claws', 'tentacles', 'brawl']
  .map(id => [id, EFFETS_COMMUNS['fx.attack'].weapon[id]])));

/** Actions du moteur (fonctions exportées par `rencontre.js` qui reçoivent l'état). */
export const ACTIONS_CTHULHU = rattacher([
  [montre('fx.attack', 'outcome', 'hit'), ['attaquerMelee', 'tirer', 'resoudreEnAttente']],
  [action('reload'), ['recharger']],
  [action('first-aid'), ['premiersSoins']],
  [montre('fx.point', 'point', 'fortune'), ['depenserChanceEnAttente', 'chanceSurDernierTest']],
  [trait('reveal'), ['revelerCreature']],
  [montre('fx.point', 'point', 'sanity'), ['jetSan']],
  [montre('fx.death', 'cause', 'banished'), ['renvoyerCreature']],
  [montre('fx.spell', 'domain', 'mythos', { outcome: 'cast' }), ['lancerSort', 'redoublerSort']],
  [aucun('Réglage des PM, préparation d’un sort instantané (+50 DEX), décision d’interruption ou gestion des effets actifs de sorts : rien à montrer aux joueurs (une interruption montre le geste « Rater un sort »).'), ['fixerPm', 'recupererPm', 'basculerSortPret', 'deciderInterruption', 'arreterEffetSort', 'configurerEffetSort']],
  [aucun('Montre le pouvoir ou le geste choisi, rattaché dans POUVOIRS_CTHULHU et GESTES_CTHULHU ; viser montre le geste « Viser ».'), ['montrerSurLaCarte', 'viser']],
  [aucun('Choix du Gardien sur le tir en attente : rien à montrer avant la résolution (une panne résolue montre le geste « Arme enrayée »).'), ['choisirEnAttente']],
  [aucun('Annonce ou arrêt d’une série de tirs (tirs multiples, rafale, automatique) : sans dé, rien à montrer ; chaque test de la série montre son tir, une salve par dessin.'), ['annoncerTirs', 'arreterTirs']],
  [action('cover'), ['plongerACouvert']],
  [montre('fx.attack', 'outcome', 'hit'), ['declencher']],
  [aucun('Éteindre une cible qui brûle : le Gardien retire la flamme, rien à montrer aux joueurs.'), ['eteindre']],
  [aucun('Manœuvre de mêlée (p. 94-95) : sans dégâts, ses effets se lisent sur le pion par les marques « À terre » et « Entravé ou saisi » ; le coup rendu, s’il y en a un, part comme toute attaque.'), ['manoeuvrer', 'seLiberer']],
  [aucun('Réglage du Gardien (lever la perte d’attaque d’un plongeon, retirer un désavantage durable, dire l’impuissance de Tourmenter finie), arme ramassée ou prise relâchée : rien à montrer aux joueurs.'), ['leverCouvert', 'retirerDesavantage', 'leverImpuissance', 'ramasserArme', 'lacher']],
  [aucun('Réparer une arme enrayée : travail et test, rien à montrer aux joueurs.'), ['reparer']],
  [aucun('L’état se voit sur le pion : marque Mourant, mort, ou marque posée par le MJ.'), ['jetMourant', 'basculerMarque']],
  [aucun('Test sans coup porté : son résultat se lit au journal du MJ.'), ['testLibre', 'testOppose', 'trancherEgalite', 'redoublerDernierTest']],
  [aucun('Gestion du tour ou calcul : rien à montrer aux joueurs (la régénération du début de round part comme le pouvoir « Régénération », la fonte d’un tir comme le geste « Arme de Yith qui fond »).'), ['commencerRound', 'passerTour', 'basculerArmePrete', 'coutChance', 'offresChance', 'annulerEnAttente', 'parametresDegats', 'coupEnAttente', 'zoneDeLAttente']],
]);

/** Pouvoirs que les notes des créatures décrivent et que l'outil ne résout pas (Manuel du Gardien) : le MJ les montre par un bouton. */
export const POUVOIRS_CTHULHU = rattacher([
  [trait('sunburn'), ['Brûlure du soleil']],                 // ghast, p. 292
  [trait('venom'), ['Morsure venimeuse']],                   // peuple serpent, p. 304
  [trait('gust'), ['Bourrasque']],                           // polype volant, p. 305
  [trait('unseen'), ['Invisibilité']],                       // polype volant, p. 305
  [trait('mind-assault'), ['Assaut mental']],                // fantôme, p. 337
  [trait('shapeshift'), ['Transformation']],                 // loup-garou, p. 338
  [trait('regeneration'), ['Régénération']],                 // loup-garou, p. 338
]);

/** Pouvoirs de chaque créature de départ. Une créature que le MJ a créée les propose tous : rien ne dit lesquels sont les siens. */
export const POUVOIRS_DES_CREATURES = Object.freeze({
  ghast: ['Brûlure du soleil'], 'peuple-serpent': ['Morsure venimeuse'], 'polype-volant': ['Bourrasque', 'Invisibilité'], 'loup-garou': ['Transformation', 'Régénération'],
});

/** Gestes et sorts sans règle dans l'outil : ils se montrent, le MJ applique la sienne. */
export const GESTES_CTHULHU = rattacher([
  [action('cover'), ['Se mettre à couvert']],
  [action('aim'), ['Viser']],
  [montre('fx.attack', 'mishap', 'jam'), ['Arme enrayée']],
  [montre('fx.attack', 'mishap', 'melt', { weapon: 'yith' }), ['Arme de Yith qui fond']],
  [montre('fx.spell', 'domain', 'mythos', { outcome: 'cast' }), ['Lancer un sort']],
  [montre('fx.spell', 'domain', 'mythos', { outcome: 'failed' }), ['Rater un sort']],
  [montre('fx.spell', 'domain', 'mythos', { outcome: 'cast', form: 'summon' }), ['Invoquer une créature']],
]);

/** Marques que le MJ pose lui-même sur un pion (contrat §5) : l'outil n'en tire aucune règle. */
export const MARQUES_CTHULHU = Object.freeze({ ablaze: 'En feu', poisoned: 'Empoisonné', prone: 'À terre', entangled: 'Entravé ou saisi', stunned: 'Sonné', blinded: 'Aveuglé' });

/** Mort sur le coup, selon le dessin de l'arme (contrat §9.2). L'explosion démembre : c'est le dessin gardé par David. */
export const MORT_PAR_ARME = Object.freeze({ flamer: 'fire', bomb: 'dismemberment' });

/** Dessin d'une arme de la rencontre : `{ weapon }`, vide pour un coup ordinaire. Le choix du MJ l'emporte ; une arme à feu sans précision tire des balles. */
export function dessinDeLArme(a) {
  if (Object.hasOwn(EFFETS_AU_CHOIX, a?.effet ?? '')) return { weapon: a.effet };
  if (Object.hasOwn(ARMES_CTHULHU, a?.id ?? '')) return precisionsDe(ARMES_CTHULHU[a.id]);
  return a?.type === 'feu' ? { weapon: 'slugs' } : {};
}

/** Ligne d'un pouvoir ou d'un geste montrable, `null` sinon. */
export const ligneMontrable = nom => (Object.hasOwn(POUVOIRS_CTHULHU, nom) ? POUVOIRS_CTHULHU[nom] : Object.hasOwn(GESTES_CTHULHU, nom) ? GESTES_CTHULHU[nom] : null);

/** Ces effets ne se montrent que vers quelqu'un. */
export const cibleRequise = nom => ligneMontrable(nom)?.message === 'fx.attack' || ['Morsure venimeuse', 'Bourrasque', 'Assaut mental'].includes(nom);

/** Pouvoirs et gestes que le MJ peut montrer pour ce participant ; `armeTir` : son arme à feu dans la rencontre. */
export function montrablesDe(participant, armeTir = null) {
  const connue = CREATURES_DEPART.some(creature => creature.id === participant?.profilId);
  const pouvoirs = Object.hasOwn(POUVOIRS_DES_CREATURES, participant?.profilId ?? '') ? POUVOIRS_DES_CREATURES[participant.profilId]
    : participant?.kind === 'CREATURE' && !connue ? Object.keys(POUVOIRS_CTHULHU) : [];
  const deYith = armeTir && dessinDeLArme(armeTir).weapon === 'yith';
  return [...pouvoirs, 'Se mettre à couvert', ...(armeTir ? ['Viser', deYith ? 'Arme de Yith qui fond' : 'Arme enrayée'] : []), 'Lancer un sort', 'Rater un sort', 'Invoquer une créature'];
}
