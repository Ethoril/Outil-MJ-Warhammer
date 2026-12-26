/**
 * Warhammer : ce que la carte montre pour chaque groupe d'armes, Trait de créature, type de sort et commande du Store
 * (`js/core/rattachement-effets.js`). `map-link.js` lit les groupes d'armes ici ; le reste sert au test de couverture.
 */
import { montre, attente, aucun, rattacher, effetDe } from '../core/rattachement-effets.js';

const arme = effet => montre('fx.attack', 'weapon', effet);
const trait = effet => montre('fx.trait', 'trait', effet);
const action = effet => montre('fx.action', 'action', effet);
const point = effet => montre('fx.point', 'point', effet);
const forme = effet => montre('fx.spell', 'form', effet);
const MELEE = aucun('Coup de mêlée ordinaire : le dessin de base suffit.');

/** Groupes d'armes (`weaponSkillGroupInfo().specialty`), par genre d'attaque. */
export const ARMES_WARHAMMER = Object.freeze({
  ranged: rattacher([
    [arme('arrow'), ['Arc', 'Arbalète']],
    [arme('powder'), ['Poudre noire']],
    [arme('thrown'), ['Lancer']],
    [arme('bomb'), ['Explosifs']],
    [arme('net'), ['Entraves']],
    [arme('sling'), ['Fronde']],
    [arme('blowpipe'), ['Sarbacane']],
    // Affinés par les Atouts et le nom de l'arme : `effetDuTir`.
    [arme('cannon'), ['Siège', 'Embarquée']],
    [arme('powder'), ['Ingénierie']],
  ]),
  melee: rattacher([
    [arme('brawl'), ['Bagarre']],
    [arme('net'), ['Entraves']],
    [MELEE, ['Base', 'Cavalerie', 'Deux mains', 'Escrime', 'Fléau', 'Hast', 'Ingénierie']],
  ]),
});

const texte = valeur => String(valeur ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
/**
 * Effet d'une arme à distance : son groupe, affiné par ses Atouts (`mots`) et, pour les engins, les canons navals (rangés à la Poudre noire) et le tromblon, par son nom. `null` si rien ne le donne.
 */
export function effetDuTir(groupe, mots = [], nom = '') {
  const a = mot => mots.includes(mot), poudre = a('a-poudre-noire'), feu = poudre || groupe === 'Ingénierie';
  if (/^baliste\b/.test(texte(nom)) || (groupe === 'Arbalète' && a('equipage'))) return 'ballista';
  if (/^catapulte\b/.test(texte(nom))) return 'catapult';
  if (groupe === 'Ingénierie' && a('enflammee')) return 'flamethrower';
  if (/^(canon|mortier) naval\b/.test(texte(nom))) return 'cannon';
  if (a('dispersion') || /^tromblon\b/.test(texte(nom))) return 'scatter';
  if (a('a-repetition') || a('salve')) return feu ? 'volley' : 'repeater';
  // Un engin de siège que rien ne décrit garde le rendu de base.
  if (['Siège', 'Embarquée'].includes(groupe) && !poudre) return null;
  return effetDe(ARMES_WARHAMMER.ranged, groupe) || (poudre ? 'powder' : null);
}

/** Traits de créature, par nom anglais du catalogue (`CREATURE_TRAIT_CATALOGUE`). */
export const TRAITS_WARHAMMER = rattacher([
  [arme('breath'), ['Breath']],
  [arme('gaze'), ['Petrifying Gaze']],
  [arme('web'), ['Web']],
  [arme('vomit'), ['Vomit']],
  [arme('howl'), ['Ghostly Howl']],
  [arme('tentacles'), ['Tentacles']],
  [trait('regeneration'), ['Regeneration']],
  [trait('corrosive'), ['Corrosive Blood']],
  [trait('split'), ['Split']],
  [trait('phoenix'), ['Phoenix Reborn']],
  [montre('fx.death', 'cause', 'banished'), ['Unstable']],
  [arme('claws'), ['Creature Weapons']],
  [arme('bite'), ['Bite', 'Attach and Feed']],
  [arme('horns'), ['Horns']],
  [arme('tail'), ['Tail']],
  [arme('whip'), ['Tongue']],
  [arme('chill'), ['Chill Grasp']],
  [arme('engulf'), ['Engulf']],
  [trait('venom'), ['Venom']],
  [trait('drain'), ['Vampiric']],
  [attente(4, 'Piétinement, avec le dessin de L’Ombre'), ['Rear']],
  [aucun('L’attaque suit l’arme ou le groupe qui la porte.'), ['Ranged']],
  [aucun('Le sort ou la prière joués ont leur propre effet.'), ['Blessed', 'Coven Sorcerer', 'Miracles', 'Random Caster', 'Spellcaster', 'Tzeentch’s Fire']],
  [aucun('Seul l’état ou les Blessures qui en résultent se voient, par le marqueur ou la blessure du pion.'), ['Afraid', 'Anticoagulant Saliva', 'Constrictor',
    'Disease', 'Easily Confused', 'Fear', 'Frenzy', 'Hallucinogen', 'Hungry', 'Infected', 'Skittish', 'Stationary Attacker', 'Swarm', 'Terror', 'Wake of Fire']],
  [aucun('Aura : elle se dessine autour du pion (contrat §10.2) quand le MJ la déclare.'), ['Distracting', 'Freezing Aura']],
  [aucun('Déplacement : le MJ bouge le pion.'), ['Amphibious', 'Aquatic', 'Arboreal', 'Bounce', 'Burrow', 'Creeping', 'Fast', 'Fly', 'Marine Creature', 'Sprinter', 'Stride',
    'Striding Gait', 'Swamp-strider', 'Wallcrawler']],
  [aucun('Changement de forme : l’image du pion le montre.'), ['Formless Horror', 'Naiad War-Form', 'Shapeshifter']],
  [aucun('Modificateur ou nature de la créature : rien ne se produit à un moment précis.'), ['Analgesic Saliva', 'Animal Telepathy', 'Animosity', 'Armour',
    'Attuned to Magic', 'Bale Eye', 'Belligerent', 'Bestial', 'Big', 'Brute', 'Capricious', 'Chameleon', 'Champion', 'Clever', 'Cold-blooded', 'Companion Trait', 'Construct', 'Corruption',
    'Cunning', 'Daemonic', 'Dark Vision', 'Die Hard', 'Disruption', 'Elite', 'Ethereal', 'Fearless', 'Flammable', 'Fury', 'Grim', 'Hardy', 'Hatred', 'Immune to Psychology',
    'Immunity', 'Infestation', 'Leader', 'Magic Resistance', 'Magical', 'Many Heads', 'Mark of Chaos', 'Mark of Khorne', 'Mark of Slaanesh', 'Mental Corruption', 'Messenger',
    'Mutation', 'Night Vision', 'Null', 'Painless', 'Prejudice', 'Prey of the Dark Prince', 'Shield', 'Size', 'Spell Syphon', 'Stealthy', 'Stubborn', 'Stupid', 'Telepathy',
    'Territorial', 'Tough', 'Tracker', 'Trained', 'Undead', 'Vulnerable to Cold', 'Ward']],
]);

/**
 * Sorts dont `spellFormOf` ne donne pas la forme sans connaître les cibles, par type d'effet du contrat (`effects.type`). La carte
 * montre alors un simple éclat à la couleur du domaine, sauf quand le camp des cibles décide.
 */
export const SORTS_SANS_FORME_WARHAMMER = rattacher([
  [forme('boon'), ['traits', 'test-modifiers', 'stat-modifiers', 'transformation']],
  [forme('curse'), ['condition']],
  [aucun('Sort raconté par le MJ : éclat du domaine seulement.'), ['narrative', 'special']],
  [aucun('Dégâts sans projectile ni zone : éclat du domaine et chiffre des Blessures.'), ['damage']],
]);

/** Commandes du Store (`executeCommand`), par nom. */
export const COMMANDES_WARHAMMER = rattacher([
  [montre('fx.attack', 'outcome', 'hit'), ['apply-resolution']],
  [montre('fx.spell', 'outcome', 'cast'), ['v5-casting']],
  [forme('channel'), ['v5-channelling']],
  [montre('fx.spell', 'outcome', 'dispelled'), ['v5-dispel-casting', 'v5-dispel-persistent']],
  [montre('fx.prayer', 'outcome', 'granted'), ['v5-divine-prayer']],
  [trait('regeneration'), ['regeneration']],
  [point('rally'), ['rally-allies-v5']],
  [point('fortune'), ['set-fortune-v5', 'v5-consume-temp-fortune']],
  [point('fate'), ['set-fate-v5', 'v5-consume-temp-fate']],
  [point('momentum'), ['set-momentum']],
  [point('corruption'), ['corruption-exposure-v5', 'set-corruption-points-v5', 'declare-warpstone-daily-exposure-v5']],
  // `v5-combat-action` porte aussi la posture défensive (`guard`).
  [action('aim'), ['v5-combat-action']],
  [action('reload'), ['v5-weapon-reload']],
  [action('pavise'), ['v5-pavise-deployment']],
  [action('cover'), ['set-participant-position']],
  [action('disengage'), ['disengage-v5']],
  [aucun('Correction du MJ : personne ne s’est désengagé.'), ['disengage-participant']],
  [action('flee'), ['flee-v5', 'v5-broken-escape']],
  [action('intimidate'), ['intimidate-v5']],
  [trait('venom'), ['creature-venom']],
  [trait('drain'), ['creature-vampiric-heal']],
  [attente(4, 'Piétinement, avec le dessin de L’Ombre'), ['creature-rear-up']],
  [aucun('Remise en place ou retour en arrière : rien ne se joue.'), ['import-replace', 'launch-encounter', 'reset-combat', 'resolve-followed-character-conflict', 'restart-combat', 'restore-point', 'resume-scene',
    'sync-fiches', 'v5-map-turn-reset']],
  [aucun('Suite d’une règle : l’état, les Blessures ou la mort qui en résultent se voient sur le pion.'), ['adjust-hp', 'apply-amputation-shock-v5', 'confirm-corruption-mutation-v5', 'corruption-absolution-v5', 'corruption-threshold-test-v5',
    'creature-afraid', 'creature-animosity', 'creature-flag', 'creature-frenzy', 'creature-fresh-corpse', 'creature-psychology',
    'decide-corruption-character-loss-v5', 'decide-critical-death-v5', 'decide-excess-critical-v5', 'decide-immediate-critical-death-v5',
    'decide-state-death-v5', 'decide-sudden-death-v5', 'decline-corruption-mutation-v5', 'defer-amputation-shock-v5', 'divine-daily-wrath-close',
    'divine-daily-wrath-start', 'divine-daily-wrath-waive', 'divine-ground-enter', 'divine-ground-leave', 'divine-ground-remove', 'divine-ground-set',
    'divine-judgment-rejection', 'divine-judgment-return', 'divine-naval-event', 'divine-penance-complete', 'divine-penance-create',
    'divine-relic-remove', 'divine-relic-set', 'divine-sin-event', 'familiar-death', 'heal-critical-wound', 'mark-corruption-mutation-manifested-v5',
    'resolve-obsolete-corruption-threshold-v5', 'set-head-state', 'slann-contemplation', 'swarm-end-of-round', 'v5-beast-form-revert',
    'v5-broken-escape-visibility', 'v5-broken-midturn-decision', 'v5-burnout', 'v5-burnout-recovery', 'v5-cadai-consume', 'v5-daemonbane-restore',
    'v5-divine-absolution', 'v5-divine-access-grant', 'v5-divine-access-revoke', 'v5-divine-end', 'v5-divine-imposed-test', 'v5-divine-sin',
    'v5-divine-wrath-recovery', 'v5-divine-zone-members', 'v5-flee-free-attack-pass', 'v5-miscast', 'v5-projectile-extraction', 'v5-spell-effects-apply',
    'v5-spell-effects-expire', 'v5-spell-interaction']],
  [aucun('Gestion de la partie, des fiches ou du tour : rien à montrer aux joueurs.'), ['add-creature-keyword', 'add-dice-line', 'add-improvised-participant', 'add-participant', 'add-profile', 'add-profiles-to-combat',
    'advance-campaign-time', 'advance-scene-clock', 'append-log', 'apply-scene-event', 'apply-simulation', 'cancel-fortune-advantage-v5', 'clear-log',
    'clear-reserve', 'create-familiar', 'create-intention', 'declare-fortune-advantage-v5', 'delete-encounter', 'delete-persistent-character',
    'delete-scene-clock', 'delete-scene-event', 'discard-orphan-scene', 'duplicate-encounter', 'edit-encounter-entry', 'end-turn-v5',
    'engage-participants', 'export-reserve', 'fiche-writeback', 'fiche-writeback-conflict', 'fiche-writeback-undo', 'fiche-writeback-undo-dismissed',
    'import-reserve', 'import-text-profiles', 'initialize-combat-initiative', 'insert-reinforcement', 'link-familiar', 'move-in-order',
    'move-participant', 'next-turn', 'play-turn-now', 'rebuild-order', 'remove-dice-line', 'remove-participant', 'remove-profile',
    'resolve-reminder', 'resolve-scene-event', 'save-encounter', 'save-persistent-character', 'save-scene-clock', 'save-scene-event',
    'set-familiar-range', 'set-mount-absent', 'set-mounted', 'set-mounted-state-v5', 'set-optional-choices', 'set-order-mode',
    'set-profile-mount', 'set-round-turn', 'set-scene-circumstances', 'set-slann-aboard', 'set-sudden-death-declined-v5',
    'set-sudden-death-option-v5', 'start-combat', 'suspend-scene', 'unlink-familiar', 'update-dice-line', 'update-participant', 'update-profile']],
  [aucun('Déplacement déclaré : le MJ bouge le pion.'), ['v5-combat-movement-declared', 'v5-run-action']],
]);
