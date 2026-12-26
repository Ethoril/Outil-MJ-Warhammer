/**
 * Imperium Maledictum : ce que la carte montre pour chaque arme, discipline psychique, résultat de table et action de la rencontre
 * (`js/core/rattachement-effets.js`), lu par `projection-carte.js`. Une arme rattachée par son identifiant (`ARMES_IMPERIUM`) passe
 * avant sa famille ; une arme inventée par le MJ suit sa famille ou sa spécialisation. `aucun` : le tir ou le coup ordinaire de la carte.
 */
import { montre, aucun, rattacher, effetDe } from '../js/core/rattachement-effets.js';

const arme = effet => montre('fx.attack', 'weapon', effet);

/** Armes de tir, par `famille`. */
export const TIRS_IMPERIUM = rattacher([
  [arme('bolter'), ['bolter']],
  [arme('flamer'), ['flammes']],
  [arme('laser'), ['las']],
  [arme('bomb'), ['lanceur', 'grenades']],
  [arme('melta'), ['melta']],
  [arme('plasma'), ['plasma', 'omnissien']], // bâton omnissien : « utilisable comme un fusil plasma » (Mechanicus Joueur p. 76)
  [arme('slugs'), ['projectiles-solides']],
  [arme('scatter'), ['fusil-a-pompe']],
  [arme('arc'), ['arc']],
  [arme('phosphor'), ['phosphore']],
  [arme('radium'), ['radium']],
  [arme('arrow'), ['arbalete']],
  [arme('graviton'), ['graviton']],
  [arme('pulse'), ['impulsion', 'kroot']], // fusil kroot : impulsions de plasma chargées (Inquisition Joueur p. 84, 86)
  [arme('shuriken'), ['shuriken']],
  [arme('needles'), ['flechettes', 'eclats']], // éclats de neurotoxines cristallisées (Inquisition Joueur p. 87)
  [aucun('Aucun dessin gardé par David pour cette famille : tir ordinaire.'), ['galvanique', 'fusee', 'malefique', 'specialisee', 'a-classer']],
]);

/** Armes de tir dont la fiche n'a pas de `famille` : identifiant → famille que dit leur nom ; `a-classer` : ni la fiche ni le nom ne tranchent. */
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

/** Armes de mêlée, par spécialisation : seules les mains nues ont un dessin commun, les autres se rattachent une par une. */
export const MELEES_IMPERIUM = rattacher([
  [arme('brawl'), ['Mêlée (Mains nues)']],
  [aucun('Lame, masse ou hampe ordinaire : le dessin de base suffit.'), ['Mêlée (Une main)', 'Mêlée (Deux mains)']],
]);

/** Armes dont le dessin ne suit pas la famille ou la spécialisation, par identifiant. */
export const ARMES_IMPERIUM = rattacher([
  // Tir
  [arme('sniper'), ['fusil-de-sniper', 'fusil-de-precision-osmodia', 'fusil-de-sniper-kroot', 'arquebus-transuranique', 'fusil-long-aeldari']],
  [arme('needles'), ['pistolet-a-aiguilles', 'fusil-a-aiguilles', 'arme-digitale-aiguilles', 'pistolet-a-aiguilles-infiltrateur']],
  [arme('web'), ['pistolet-a-toile', 'toilleur']],
  [arme('laser'), ['arme-digitale-laser']],
  [arme('melta'), ['arme-digitale-inferno']],
  [arme('plasma'), ['caliver-plasma']],
  [arme('volkite'), ['pistolet-eradication', 'rayon-eradication', 'blaster-volkite']],
  [arme('arc'), ['soudeuse-a-orage']],
  [arme('scatter'), ['scattergun-kroot']],
  [arme('rocket'), ['lance-missiles', 'missile-frag', 'missile-krak']],
  [arme('breath'), ['flammes-coruscantes', 'souffle-soufre', 'flammes-de-forge']],
  [aucun('Grenade spéciale : effet écarté par David le 26/12/2026.'), ['grenade-suffocante', 'grenade-photonique', 'grenade-fumigene', 'grenade-a-toile', 'grenade-a-arc',
    'grenade-cant', 'grenade-haywire', 'grenade-scrambler-mentale', 'grenade-gaz-effroi', 'mine-cerebrale-empyrienne', 'grenade-hallucinogene', 'grenade-psychotroke',
    'grenade-psyk-out-ipg', 'grenade-psyk-out', 'grenade-rad', 'fusee-de-secours']],
  // Armes de la réserve de départ : leur fiche n'a pas de famille (`donnees-depart.js`)
  [arme('laser'), ['pistolet-laser', 'fusil-laser']],
  [arme('slugs'), ['pistolet-automatique', 'fusil-automatique', 'revolver-automatique', 'pistolet-automatique-lourd', 'canon-a-main']],
  [arme('scatter'), ['fusil-a-pompe']],
  [arme('bolter'), ['pistolet-bolter']],
  [arme('plasma'), ['pistolet-plasma']],
  [arme('bomb'), ['grenade-fragmentation']],
  // Mêlée
  [arme('chain'), ['hache-a-chaine', 'epee-tronconneuse', 'eviscerateur', 'tronconneuse-burnout-tranlo', 'hallebarde-a-chaine-viridan-mk-ii', 'foreuse-de-roche-lourde',
    'scie-de-roche-lourde', 'perceuse-de-breche', 'tronconneuses-infernales']],
  [arme('power'), ['hache-de-pouvoir', 'poing-de-pouvoir', 'couteau-de-pouvoir', 'masse-de-pouvoir', 'epee-energetique', 'hache-omnissienne', 'hache-omnissienne-deux-mains',
    'glaive-omnissien', 'baton-omnissien', 'masse-de-pouvoir-de-conformite', 'epee-de-pouvoir-regimentaire-macharienne', 'epee-de-pouvoir-aeldari', 'pieu-de-pouvoir',
    'lame-de-pouvoir-de-culte', 'hache-plasma', 'couteau-plasma', 'couteau-plasma-igg']],
  [arme('force'), ['baton-de-force', 'epee-de-force', 'baton-de-force-primaris', 'baton-de-force-sanctionne', 'marteau-nemesis-une-main', 'marteau-nemesis-deux-mains']],
  [arme('shock'), ['flail-electrique', 'electro-matraque', 'masse-d-arc', 'lance-taser-skitarii', 'gantelets-electrostatiques', 'baton-sangsue-electrique', 'aiguillon-taser',
    'gantelets-de-choc', 'baton-de-choc', 'griffe-a-arc', 'masse-a-choc-skitarii', 'matraque-a-choc']],
  [arme('whip'), ['fouet', 'lash-prehensile']],
  [arme('claws'), ['griffe-a-cordes', 'serres-de-pteraxii', 'griffe-servo-mrg', 'griffe-venimeuse-scythienne', 'servoclaw', 'griffes-warp', 'griffes-et-ergots',
    'griffes-et-dents-maladives', 'griffes-perforantes', 'griffes-demoniaques', 'pattes-griffues', 'griffe-serviteur-combat', 'griffes-tech-spawn', 'griffes-retractables',
    'servo-claw', 'morsure-ou-griffe-gyrinx', 'bec-ou-griffes-psyber-eagle', 'morsure-ou-griffe-razorwing', 'morsure-ou-griffe-wyvach', 'griffes-serrees', 'griffes-rendantes',
    'griffe-serviteur', 'griffes-du-warp']],
  [arme('bite'), ['morsure', 'morsure-cyber-mastiff', 'morsure-lamproie', 'crocs-dechireurs']],
  [arme('tentacles'), ['tentacule-flagellant']],
  [arme('vomit'), ['globule-acide-biologique']],
  [aucun('Attaque de créature ou outil sans dessin gardé par David : coup ordinaire.'), ['vivisecteur', 'mutations-hideuses', 'pinces-hydrauliques', 'instruments-medicaux', 'bras-serviteur']],
]);

const SOUFFLES_DE_FEU = new Set(['flammes-coruscantes', 'souffle-soufre', 'flammes-de-forge']);
const FAMILLE_A_BALLES = new Set(['slugs', 'burst']);

/** Dessin d'une arme de la rencontre : `{ weapon?, element? }`. `mode` = mode de tir ; Rafale et Tir rapide balaient, le plasma se surcharge (p. 124-125). */
export function dessinDeLArme(fiche, mode = 'normal') {
  if (!fiche) return {};
  let weapon = Object.hasOwn(ARMES_IMPERIUM, fiche.id) ? effetDe(ARMES_IMPERIUM, fiche.id)
    : fiche.type === 'tir' ? effetDe(TIRS_IMPERIUM, fiche.famille || FAMILLE_DES_TIRS_SANS_FAMILLE[fiche.id]) : effetDe(MELEES_IMPERIUM, fiche.specialisation);
  if (weapon === 'plasma' && mode === 'surcharger') weapon = 'overcharge';
  if (FAMILLE_A_BALLES.has(weapon) && ['rafale', 'rapide-spread', 'rapide-degats'].includes(mode)) weapon = 'burst';
  return { ...(weapon ? { weapon } : {}), ...(SOUFFLES_DE_FEU.has(fiche.id) ? { element: 'fire' } : {}) };
}

/** Cause de la mort d'après le dessin de l'arme (contrat §9.2) ; absente : effondrement ordinaire. */
export const MORT_PAR_ARME = Object.freeze({
  flamer: 'fire', melta: 'fire', phosphor: 'fire', volkite: 'fire', breath: 'fire',
  bolter: 'dismemberment', bomb: 'dismemberment', rocket: 'dismemberment', force: 'magic', needles: 'poison', vomit: 'poison',
});

/** Pouvoirs psychiques, par discipline (p. 166-185). */
export const POUVOIRS_IMPERIUM = rattacher([
  ['psychic', 'mineur'], ['biomancy', 'biomancie'], ['divination', 'divination'], ['pyromancy', 'pyromancie'], ['telekinesis', 'telekinesis'], ['telepathy', 'telepathie'],
].map(([effet, discipline]) => [montre('fx.spell', 'domain', effet), [discipline]]));

/** Phénomènes psychiques (p. 164), par identifiant de la table. */
export const PHENOMENES_IMPERIUM = rattacher([
  ...[['frost', 'givre'], ['banshee', 'hurlement-banshee'], ['blood-tears', 'larmes-de-sang'], ['breath-leech', 'sangsue-respiratoire'], ['omen', 'sombre-presage'],
    ['reflection', 'reflet-deforme'], ['upward-fall', 'chute-vers-le-haut'], ['deep-cold', 'froid-glacial'], ['memory-worm', 'ver-memoire'], ['paranoia', 'paranoia-montante'],
    ['rot', 'pourriture'], ['gloom', 'voile-de-tenebres'], ['echoes', 'echos-du-warp']].map(([effet, id]) => [montre('fx.spell', 'phenomenon', effet), [id]]),
  [aucun('Rien ne se produit, ou le résultat se relance : c’est le résultat final qui se montre.'), ['aucun', 'perforation-psychique', 'perils-du-warp']],
]);

/** Périls du Warp (p. 165), par identifiant de la table ; neuf résultats discrets partagent un même crépitement, choix de David. */
export const PERILS_IMPERIUM = rattacher([
  ...[['warplight', 'cascade-warplight'], ['backlash', 'backlash'], ['locked-in', 'locked-in'], ['shockwave', 'concussive-blast'], ['blood-rain', 'blood-rain'],
    ['timeslip', 'timeslip'], ['emergence', 'daemonic-emergence'], ['cataclysm', 'cataclysmic-blast'], ['daemonhost', 'daemonhost'], ['eye-of-terror', 'eye-of-terror'],
  ].map(([effet, id]) => [montre('fx.spell', 'peril', effet), [id]]),
  [montre('fx.spell', 'peril', 'surge'), ['rattled', 'gritted-teeth', 'decharge-psychique', 'stolen-tongue', 'photosensibilite', 'feature-creep', 'gibbering-wreck', 'soul-sear', 'mass-possession']],
]);

/** Actions du moteur (fonctions exportées par `rencontre.js` qui reçoivent l'état). */
export const ACTIONS_IMPERIUM = rattacher([
  [montre('fx.attack', 'outcome', 'hit'), ['attaquerMelee', 'attaquerDistance', 'attaquerZone', 'choisirInversion', 'choisirTirEnMelee', 'trancherEgalite']],
  [montre('fx.action', 'action', 'aim'), ['viser']],
  [montre('fx.action', 'action', 'guard'), ['esquiver']],
  [montre('fx.action', 'action', 'cover'), ['seMettreACouvert']],
  [montre('fx.action', 'action', 'disengage'), ['seDesengager']],
  [montre('fx.action', 'action', 'flee'), ['fuir']],
  [montre('fx.action', 'action', 'initiative'), ['prendreInitiative']],
  [montre('fx.action', 'action', 'reload'), ['recharger']],
  [montre('fx.action', 'action', 'aid'), ['aider']],
  [montre('fx.action', 'action', 'first-aid'), ['premiersSoins', 'traiterCritique']],
  [montre('fx.action', 'action', 'rite'), ['executerRiteBinaire']],
  [montre('fx.action', 'action', 'noosphere'), ['connecterNoosphere', 'duelNoospherique']],
  [montre('fx.point', 'point', 'destiny'), ['depenserDestin']],
  [montre('fx.point', 'point', 'destiny-burnt'), ['brulerDestin']],
  [montre('fx.point', 'point', 'corruption'), ['exposerCorruption', 'corruptionDaemonblade', 'resisterPossession', 'dechainerDemon', 'tirerDaemonblade']],
  [montre('fx.trait', 'trait', 'mutation'), ['testerSeuilCorruption', 'choisirForgerAme']],
  [montre('fx.trait', 'trait', 'possession'), ['initierPossession']],
  [montre('fx.trait', 'trait', 'exorcism'), ['exorciserDemon']],
  [montre('fx.spell', 'outcome', 'cast'), ['manifesterPouvoir']],
  [montre('fx.spell', 'form', 'purge'), ['purgerWarp']],
  [montre('fx.spell', 'peril', 'surge'), ['nullRodSurPsyker', 'warpBuffer']],
  [aucun('Le pouvoir nié se voit au Test de manifestation que l’abjuration fait rater.'), ['abjurerSorcier', 'opposerAttaqueDaemonhost']],
  [aucun('Fin d’un pouvoir maintenu : il cesse de se montrer au tour du psyker.'), ['cesserPouvoirSoutenu']],
  [aucun('Lien ou invocation d’un démon : le MJ pose le pion, puis peut jouer son apparition.'), ['lierDemon', 'resoudreInvocationDemon']],
  [aucun('Le champ de force et le bouclier se voient quand un coup les frappe.'), ['basculerChampForce', 'parerBouclierZone', 'fortifySanctity']],
  [aucun('Grenades spéciales écartées par David le 26/12/2026.'), ['mineCerebrale', 'psykOutGrenade', 'dissiperNuage']],
  [aucun('Un véhicule n’a pas de pion sur la carte (contrat §9.3).'), ['reprendreControleVehicule', 'ajouterVehicule', 'embarquerVehicule', 'descendreVehicule', 'deplacerVehicule',
    'attaquerVehicule', 'manoeuvreEvasiveVehicule', 'eperonnerVehicule', 'reparerVehicule', 'effetsTraitsVehicule', 'critiqueVehicule', 'actionVehicule', 'testEjectionHorsDeControle']],
  [aucun('L’état, la monture ou les Blessures qui en résultent se voient sur le pion.'), ['appliquerEtat', 'retirerEtat', 'resoudreEntreeZone', 'terminerEffetTemporaire',
    'monterSurCreature', 'descendreDeMonture']],
  [aucun('Déplacement ou engagement : le MJ bouge le pion.'), ['deplacerZone', 'engager', 'desengager']],
  [aucun('Test sans coup porté : son résultat se lit au journal du MJ.'), ['testLibre', 'testOppose', 'relancerScroll', 'changerInstinctTechThrall', 'evaluerObeissanceFamilier',
    'verifierEntretienImpayeFamilier']],
  [aucun('Gestion de la partie ou du tour : rien à montrer aux joueurs.'), ['ajusterSuperiorite', 'definirOptionsRegles', 'ajouterRenfort', 'commencerRound', 'resoudreEgaliteInitiative',
    'passerTour', 'definirTraitsZone']],
]);
