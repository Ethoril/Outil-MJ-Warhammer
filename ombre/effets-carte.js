/**
 * L'Ombre du Seigneur Démon : ce que la carte montre pour chaque arme, attaque de créature, tradition de magie, action de la rencontre
 * et pouvoir du bestiaire (`js/core/rattachement-effets.js`). Lu par `projection-carte.js` et par le bouton « Montrer sur la carte ».
 * L'aspect des traditions est une proposition gardée par David le 26/12/2026 : aucun livre ne le décrit ici.
 */
import { montre, aucun, rattacher, precisionsDe } from '../js/core/rattachement-effets.js';
import { ARMES_LDB } from './donnees/armes-ldb.js';
import { armeARecharger, nomDArme as plat } from './rechargement.js';

const arme = (effet, element = null) => montre('fx.attack', 'weapon', effet, element ? { element } : null);
const MELEE = aucun('Coup de mêlée ordinaire : le dessin de base suffit.');
const FLECHE = arme('arrow');
/** Aussi une arme de mêlée : le dessin ne vaut que lancée (`dessinDeLAttaque`). */
const JET = arme('thrown');
const POUDRE = arme('powder');
const FOUET = arme('whip');
const LUTTE = arme('brawl');
const FEU = montre('fx.attack', 'element', 'fire');
const POISON = montre('fx.attack', 'element', 'poison');

/** Armes du livre de base, par identifiant (`ARMES_LDB`). */
export const ARMES_OMBRE = rattacher([
  [MELEE, ['baton', 'faucille-ou-lance', 'hache', 'massue', 'grand-bouclier', 'petit-bouclier', 'coutille-hallebarde-ou-hache-d-armes', 'epee-batarde-ou-marteau-de-guerre-militaire',
    'hache-de-bataille-fleau-morgenstern-pique-ou-epee', 'lance-d-arcon', 'lance', 'masse-d-armes', 'pique', 'trident', 'chaine-coutelas-long-couteau-fleau-ou-petite-epee',
    'rapiere-sabre-ou-cimeterre', 'epee-batarde-ou-marteau-de-guerre-lourde', 'grande-hache-epee-a-deux-mains-ou-maillet-d-armes']],
  [LUTTE, ['coup-a-mains-nues']],
  [JET, ['dague-ou-couteau', 'flechette', 'javelot', 'marteau-ou-hachette']],
  [FLECHE, ['arbalete-de-poing', 'arbalete', 'arc-long', 'arc']],
  [arme('sling'), ['fronde']],
  [POUDRE, ['fusil', 'pistolet']],
  [arme('blowpipe'), ['sarbacane']],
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
  [arme('claws'), ['Griffes', 'Griffe', 'Griffes et morsure', 'Griffes et crocs', 'Griffes et bec', 'Serres', 'Serres et crocs', 'Serres souillées', 'Orteils griffus', 'Ongles', 'Arme naturelle',
    'Armes naturelles', 'Pinces', 'Pince']],
  [arme('bite'), ['Crocs', 'Crocs ruisselants', 'Morsure', 'Bouches', 'Bec', 'Crochets', 'Mandibules', 'Gueule', 'Dents', 'Dents et sabots', 'Mâchoires']],
  [arme('bite', 'corrosion'), ['Dents suintantes']],
  [arme('horns'), ['Cornes', 'Corne', 'Défenses']],
  [arme('tail'), ['Queue', 'Dard', 'Aiguillon']],
  [arme('brawl'), ['Sabots', 'Sabots et morsure']],
  [arme('thrown'), ['Épine', 'Épines']],
  [arme('tentacles'), ['Appendice', 'Pseudopode', 'Vrille', 'Branche', 'Branches', 'Vignes', 'Tentacule', 'Tentacules', 'Tentacule crochu', 'Contact enracinant']],
  [arme('tentacles', 'corrosion'), ['Appendices suintants']],
  [arme('tentacles', 'poison'), ['Filaments']],
  [arme('whip'), ['Langue', 'Linges ensanglantés']],
  [LUTTE, ['Poing', 'Poing dodu', 'Mains nues', 'Frappe à mains nues', 'Ceste']],
  [FLECHE, ['Arbalète de poing', 'Arc', 'Arc long', 'Arbalète', 'Arc incandescent']],
  [JET, ['Rocher', 'Pierre']],
  [POUDRE, ['Fusil', 'Pistolet', 'Canon de bras']],
  [FOUET, ['Fouet', 'Chat à neuf queues', 'Chaîne']],
  [FEU, ['Lame ardente', 'Contact ardent', 'Torche', 'Épée enflammée', 'Épée de la flamme noire', 'Bâton ardent']],
  [montre('fx.attack', 'element', 'corrosion'), ['Toucher brûlant']], // Asraï, SEC p. 90 : dégâts d'acide
  [arme('chill'), ['Contact glacial']],
  [POISON, ['Lance empoisonnée', 'Dague empoisonnée']],
  [aucun('La fiche ne dit ni arme ni élément : le dessin de base suffit.'), ['Absorption par contact', 'Assaut télékinétique', 'Contact', 'Toucher', 'Toucher l’âme', 'Vent frappeur']],
]);

/** Sorts, par tradition ; `sans-tradition` : le livre n'en donne pas. */
export const TRADITIONS_OMBRE = rattacher([
  ...Object.entries({
    // Traditions proches d'un domaine que la carte dessinait déjà.
    demonologie: 'daemonology', feu: 'fire', eau: 'sea', tempete: 'heavens', celeste: 'light', metal: 'metal', nature: 'life', primordiale: 'beasts', ombre: 'shadow',
    necromancie: 'necromancy', mort: 'death',
    air: 'air', alteration: 'alteration', arcanique: 'arcana', chant: 'song', chaos: 'chaos', combat: 'battle', destruction: 'destruction', divination: 'foresight',
    enchantement: 'enchantment', illusion: 'illusion', interdit: 'forbidden', invocation: 'conjuration', malediction: 'hex', protection: 'protection', runique: 'runes',
    technomancie: 'technomancy', telepathie: 'mindspeech', teleportation: 'teleportation', temps: 'time', terre: 'earth', theurgie: 'theurgy', transformation: 'transformation',
    vie: 'vitality', alchimie: 'alchemy', ame: 'soul', convocation: 'convocation', demence: 'madness', feerie: 'faerie', ordre: 'order', spiritualisme: 'spiritualism',
    telekinesie: 'levitation', sang: 'blood',
  }).map(([tradition, domaine]) => [montre('fx.spell', 'domain', domaine), [tradition]]),
  [aucun('Sort de voie, sans tradition : il part avec le dessin de sort par défaut.'), ['sans-tradition']],
]);

/** Actions du moteur (fonctions exportées par `rencontre.js` qui reçoivent l'état), et ce que `pouvoirsDeLaRencontre` en envoie. */
export const ACTIONS_OMBRE = rattacher([
  [montre('fx.attack', 'outcome', 'hit'), ['attaquer']],
  [montre('fx.spell', 'outcome', 'cast'), ['lancerSortEnCombat']],
  [montre('fx.spell', 'form', 'concentrate'), ['seConcentrerSur', 'testerConcentration']],
  [montre('fx.action', 'action', 'epic'), ['utiliserActionEpique']],
  [montre('fx.action', 'action', 'first-aid'), ['stabiliser']],
  [montre('fx.action', 'action', 'reload'), ['rechargerArme']], // `reload-bolt` pour une arbalète
  [aucun('Correction ou réparation notée par le MJ : l’état de l’arme se lit à son tableau.'), ['viderArme', 'reparerArme']],
  [montre('fx.trait', 'trait', 'reveal'), ['premiereVue']],
  [montre('fx.point', 'point', 'madness'), ['gagnerFolieEnCombat']],
  [montre('fx.point', 'point', 'blight'), ['gagnerCorruptionEnCombat']],
  [montre('fx.point', 'point', 'doom-dying'), ['finirRound', 'commencerCombat']],
  [aucun('Montre le pouvoir ou le geste choisi, rattaché dans POUVOIRS_OMBRE et GESTES_OMBRE.'), ['montrerSurLaCarte']],
  [aucun('Fin voulue par le lanceur : la durée du sort se lit au tableau du MJ.'), ['revoquerEffet']],
  [aucun('L’affliction, les dégâts ou le soin qui en résultent se voient sur le pion.'), ['appliquerDegatsDirects', 'lancerDegats', 'soigner', 'poserAffliction', 'retirerAffliction']],
  [aucun('Test sans coup porté : son résultat se lit au journal du MJ.'), ['testAttribut']],
  [aucun('Gestion du tour ou calcul : rien à montrer aux joueurs.'), ['talentsApplicables', 'basculerTalent', 'actionsDeTalents', 'choisirTour', 'participantsAttendus',
    'finirTour', 'passerPhase', 'utiliserActionDeclenchee', 'desavantagesAttaque', 'nomEffet']],
]);

/** Résultats de la table des démences (p. 35), par identifiant de `regles.DEMENCES`. */
export const DEMENCES_OMBRE = rattacher(Object.entries({
  mort: 'madness-death', catatonie: 'madness-catatonia', automutilation: 'madness-self-harm', horrifie: 'madness-horror', ecoeure: 'madness-disgust',
  hallucinations: 'madness-visions', violence: 'madness-violence', panique: 'madness-panic', confusion: 'madness-confusion', rage: 'madness-rage',
  resolu: 'madness-resolve', revelation: 'madness-revelation',
}).map(([demence, point]) => [montre('fx.point', 'point', point), [demence]]));

const trait = effet => montre('fx.trait', 'trait', effet);

/**
 * Pouvoirs du bestiaire que l'outil ne résout pas, par nom imprimé (`traits`, `finDuRound`, attaques et actions spéciales, effets d'attaque) :
 * le MJ les montre par un bouton. Un pouvoir absent d'ici n'a pas de dessin gardé par David.
 */
export const POUVOIRS_OMBRE = rattacher([
  [arme('breath', 'fire'), ['Souffle de feu', 'Lance-flammes', 'Projection de feu']],
  [arme('breath', 'poison'), ['Souffle empoisonné', 'Nuage empoisonné']],
  [arme('breath', 'corrosion'), ['Phéromones corrosives']],
  [arme('breath', 'cold'), ['Vortex polaire']],
  [arme('vomit'), ['Régurgitation', 'Projection d’acide', 'Crachat immonde']],
  [arme('gaze'), ['Regard pétrifiant']],
  [arme('howl'), ['Hurlement', 'Lamentation', 'Rugissement terrifiant', 'Rugissement démoniaque']],
  [arme('horns'), ['Balayage avec les cornes']],
  [montre('fx.attack', 'move', 'charge', { weapon: 'horns' }), ['Charge du taureau']],
  [arme('bomb'), ['Explosifs']],
  [arme('tentacles'), ['Déluge de tentacules', 'Coup de tentacule']],
  [arme('net'), ['Filet']],
  [arme('whip'), ['Coup de fouet douloureux']],
  [arme('thrown'), ['Salve d’épines']],
  [trait('regeneration'), ['Régénération', 'Régénération aquatique', 'Auto-réparation']],
  [trait('sunburn'), ['Brûlé par le soleil', 'Brûlée par le soleil', 'Détruite par le soleil']],
  [trait('void-step'), ['Pas du Vide', 'Saut du Vide']],
  [trait('manifest'), ['Manifestation']],
  [trait('split'), ['Division']],
  [trait('corrosive'), ['Spores corrosives', 'Corps corrosif']],
  [trait('intangible'), ['Intangible', 'Insubstantiel']],
  [trait('possession'), ['Possession']],
  [trait('unseen'), ['Invisibilité naturelle', 'Forme invisible', 'Disparition', 'Se fondre avec la nuit']],
  [trait('vanish'), ['Dissimulation dans l’ombre', 'Fusion avec les ombres']],
  [trait('drain'), ['Absorption de sang', 'Drain de sang', 'Siphon de sang']],
  [trait('trample'), ['Piétinement', 'Piétiner']],
  [trait('swallow'), ['Avaler', 'Dévorer']],
  // ARC p. 90 : ne se dessine pas seul, dit comment meurt la prochaine victime de ce coup.
  [montre('fx.death', 'cause', 'decapitation'), ['Décapitation']],
]);

/**
 * Gestes que l'outil ne résout pas : la visée, que le livre ne chiffre pas, et le rechargement ou l'enrayage d'une arme à poudre hors du
 * livre de base (« Canon de bras ») ; ses propres armes passent par `rencontre.js`.
 */
export const GESTES_OMBRE = rattacher([
  [montre('fx.action', 'action', 'aim'), ['Viser']],
  [montre('fx.action', 'action', 'reload'), ['Recharger l’arme à poudre']],
  [montre('fx.attack', 'mishap', 'jam'), ['Arme enrayée']],
]);

/** Traits qui disent comment meurt leur porteur (contrat §9.2). */
export const MORT_PAR_TRAIT = Object.freeze({ 'Détonation': 'explosion', 'Mort explosive': 'explosion', 'Mort ardente': 'explosion', 'Consumé par le feu de l’Enfer': 'fire' });

const PAR_NOM = new Map(Object.entries(ATTAQUES_OMBRE).map(([nom, ligne]) => [plat(nom), ligne]));
/** Armes du livre par nom, seules ou en liste (« Dague ou couteau »). */
const ARMES_PAR_NOM = new Map([['six-coups', ARMES_OMBRE.pistolet], // LDB p. 94
  ...ARMES_LDB.flatMap(({ id, nom }) => [nom, ...nom.split(/, | ou /)].map(n => [plat(n), ARMES_OMBRE[id]]))]);

/** Dessin d'une ligne d'attaque `{ nom, type }` : `{ weapon?, element? }`, vide pour un coup ordinaire. Une arme de jet n'en a un que lancée. */
export function dessinDeLAttaque({ nom, type } = {}) {
  const propre = PAR_NOM.get(plat(nom));
  const ligne = propre?.effet ? propre : ARMES_PAR_NOM.get(plat(nom));
  if (!ligne?.effet || (ligne.effet === 'thrown' && type !== 'distance')) return {};
  return precisionsDe(ligne);
}

/** Noms de tous les pouvoirs et effets d'attaque imprimés sur une fiche. */
export const pouvoirsImprimes = fiche => [...new Set([...(fiche?.traits ?? []), ...(fiche?.finDuRound ?? []), ...(fiche?.attaquesSpeciales ?? []), ...(fiche?.actionsSpeciales ?? []),
  ...(fiche?.attaques ?? []).flatMap(attaque => attaque.talents ?? [])].map(pouvoir => pouvoir?.nom).filter(Boolean))];

/** Ligne d'un pouvoir ou d'un geste montrable, `null` sinon. */
export const ligneMontrable = nom => (Object.hasOwn(POUVOIRS_OMBRE, nom) ? POUVOIRS_OMBRE[nom] : Object.hasOwn(GESTES_OMBRE, nom) ? GESTES_OMBRE[nom] : null);

/** Un coup ou une mise à mort ne se montre que vers quelqu'un. */
export const cibleRequise = nom => ['fx.attack', 'fx.death'].includes(ligneMontrable(nom)?.message);

/** Pouvoirs et gestes que le MJ peut montrer pour ce participant : ceux de sa fiche, puis ceux de ses armes à distance. */
export function montrablesDe(participant) {
  const tirs = (participant?.attaques ?? []).filter(attaque => attaque?.type === 'distance');
  const aLaMain = tirs.filter(attaque => !armeARecharger(attaque)).map(attaque => dessinDeLAttaque(attaque).weapon);
  return [
    ...pouvoirsImprimes(participant).filter(nom => Object.hasOwn(POUVOIRS_OMBRE, nom)),
    ...(tirs.length ? ['Viser'] : []),
    ...(aLaMain.includes('powder') ? ['Recharger l’arme à poudre', 'Arme enrayée'] : []),
  ];
}
