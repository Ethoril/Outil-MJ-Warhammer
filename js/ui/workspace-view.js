import {createDivinePanel} from './v5-divine-panel.js';
import {createV5CorruptionPanel} from './v5-corruption-panel.js';
import {createV5BrokenEscapePanel,isBrokenActor} from './v5-broken-escape-panel.js';
import {beastFormRestriction} from '../core/v5-magic-arbitrations.js';
import { magicActionsFor } from '../core/creature-magic.js';
import { creatureMagicTraits } from '../core/creature-magic-traits.js';
import { hasV5Talent } from '../core/v5-talent-registry.js';
import { psychologyTraits } from '../core/creature-psychology.js';
import { familiarOfOf, FAMILIAR_HEALING_SOURCES } from '../core/familiars.js';
import { canRide, linkedMountOf, mountCandidates, mountLabel, mountOfOf, declaredMountOf, mountAbsentOf } from '../core/mounts.js';
/**
 * Vue de séance E09.
 *
 * Le composant ne persiste aucun état d'interface et ne modifie jamais le Store
 * directement. `actions` sert de frontière avec main.js : le composant affiche
 * les données du Store, puis délègue les commandes au contrôleur applicatif (ou à une commande publique du Store).
 * Seul l'aperçu de résolution (lecture seule) est demandé directement au Store.
 */
import { availableV5TalentActions } from '../core/v5-talent-actions.js';
import { createV5TimedEffect } from '../core/v5-effects.js';
import { openCampaignTimeDialog } from './v5-campaign-time-dialog.js';
import { isMiscastConditionLocked } from '../core/v5-magic-miscasts.js';
import { prepareMagicOptions } from '../core/v5-magic-talents.js';
import { recoveryMethodsFor, openV5EffectInputDialog } from './v5-effect-dialog.js';
import { hasMomentum, inferV5Kind } from '../core/v5-combat-rules.js';
import { renderFrise, actorOutOfTurn } from './combat-frise.js';
import { collectDecisions, renderDecisions, rememberDecisionCount, publishedDecisions, onPublishedDecisions, publishDecision, withdrawDecision, leftMelee, leaveMeleeEntry, leaveMeleeId, leaveMeleeRemaining } from './combat-decisions.js';
import { withoutOutnumberContext as withoutOutnumberKeys, outnumberSide } from '../core/outnumbering.js';
// Surnombre, tir engagé et forçage du MJ ne valent que pour la cible où ils ont été saisis (spec engagements CA18).
const TARGET_ENGAGEMENT_KEYS = ['targetEngaged', 'engagedWithShooter', 'engagedTargetIds', 'engagedTargetRoll', 'engagedDefensesById', 'shooterEngagedElsewhere', 'engagementForced'];
const withoutOutnumberContext = context => { const rest = withoutOutnumberKeys(context); for (const key of TARGET_ENGAGEMENT_KEYS) delete rest[key]; return rest; };
import { equipmentAttackContext, weaponSkillGroupInfo, HIT_LOCATIONS } from '../core/equipment.js';
import { isArmourWorn, extensionsWithArmourWorn, equipmentWithWeaponRepaired } from '../core/armour-worn.js';
import { createMagicListPicker } from './magic-list-picker.js';
// Listes de sorts dépliées, gardées d'un rendu à l'autre (état d'affichage seulement).
const magicListOpen = new Set();
// Fiche dont le nom est en cours de saisie (`<id>:acteur|cible`) : survit aux rendus déclenchés pendant la frappe.
let renamingSheet = null;
// Refonte E3 : menu ⋯ ouvert (`{ key, id, view, focus }`) et fiche complète ouverte (`{ id, section, focus }`), gardés d'un rendu à l'autre.
let sheetMenu = null;
let fullSheet = null;
import { d100, d10 } from '../core/dice.js';
import { inferActionType, previewHpLoss, ResolutionError } from '../core/resolution.js';
import { userMessage, userError, contextMessage, refusalError } from './messages.js';
import { describeV5ReloadState, initialV5ReloadState, V5_RELOAD_REASON_LABELS } from '../core/v5-reloading.js';
import { addRollButtons } from './dice-buttons.js';
import { testRollFields } from './test-roll.js';
import { reloadTestSpec } from '../core/v5-rolled-test.js';
import { buildExcessCriticalForm, excessCriticalFormId, excessCriticalsOf } from './workspace/excess-critical.js';
import { buildPsychologyBlock, readPsychologyInputs } from './psychology-block.js';
import { buildFamiliarBlock, readFamiliarInputs, readFamiliarDeathInputs } from './familiar-block.js';
import { buildHeadsBlock, nextHeadState } from './heads-block.js';
import { buildRegenerationBlock, readRegenerationInputs } from './regeneration-block.js';
import { buildSlannBlock, readSlannInputs } from './slann-block.js';
import { dueDeathEffects } from '../core/creature-states.js';
import { buildDeathEffectForm } from './workspace/death-effects.js';
import { buildCreatureStatesBlock, readCreatureStatesInputs, buildEncounterBlock, bindEncounterBlock, buildTraitStatusBlock, buildBodyIntactControl, readBodyIntact } from './creature-states-block.js';
import { formatV5Balance } from '../core/v5-resources.js';
import { normalizeEffects } from '../core/effects.js';
import { CAMP_LABELS, normalizeCamp, participantCamp, encounterDisplayStatus, encounterSummary, sortEncountersForDisplay, orphanScenes } from '../core/encounters.js';
import { uid } from '../core/models.js';
import { renderFicheDetails, setFicheTab } from './fiche-details.js';
import { renderSilhouette, locationZone } from './silhouette.js';
import { buildParticipantReminders } from '../core/reminders.js';
import { decorerSelonNom } from './glossaire-infobulles.js';
import { deriveEngagementContext, deriveSceneContext, engagedWith } from '../core/engagements.js';
import { renderRallyForm, renderIntimidateForm } from './workspace/command-forms.js';
import { plateauZones, actionBarModel, preparedActionRows, renderActionBar, renderDisengageForm, disengageDecision } from './workspace/plateau.js';
import { renderResolutionPanel, actionKey, minusSigned, defenseOptions, defaultDefenseValue, mapContextForTarget } from './resolution-panel.js';
import { initSidePanel } from './side-panel.js';
import { rollMisfortuneDie } from './resolution-panel/dom.js';
import { castTargetIds } from './resolution-panel/magic.js';
import { retargetMultiTargets, withMultiTargetDefaults } from './resolution-panel/multi-targets.js';
import { withoutMapBand } from './combat-distance.js';
import { deduceV5GenericProjectile, V5_GENERIC_PROJECTILES } from '../core/v5-weapon-qualities.js';
import { getSpellContract, getAllSpellContracts, divineCastingModifiers } from '../core/v5-spell-contracts.js';
import { magicGrantedActions, beastFormActions } from '../core/v5-magic-combat.js';
import { transformationOvercastCost } from '../core/v5-magic-arbitrations.js';
import { effectiveSupplementalEncumbrance } from '../core/v5-supplemental-equipment.js';
import { renderTestQuestions, renderObstinateChoice } from './test-questions.js';
import { createV5AftermathPanel } from './v5-aftermath-panel.js';
import { mountCampaignWorkspace } from './campaign-workspace.js';
import { WORKSPACE_SPACES, noop, node, button, readProfiles, readEncounters, readScenes, readParticipants, readCombat, turnKey, STATE_NAMES, stateLabel, toughnessBonus, armorSummary, displayedArmorLocations, hpText, hpBar, CRITICAL_ERROR_FIELDS, DEFENDER_CRITICAL_FIELDS, criticalRollError, dispelDistance, dispelVisible, validRoll, criticalRollsChanged, profileSearchText, createShell, profileSummary, magicCastingSpell, decisionRevealTarget, matchingReasonIndex, knownSizeRank } from './workspace/helpers.js';
export { WORKSPACE_SPACES, STATE_NAMES, magicCastingSpell } from './workspace/helpers.js';

// G-CRI-5 : parties amputées (clés des séquelles) affichées en français.
const AMPUTATION_PART_LABELS={hand:'main',arm:'bras',foot:'pied',leg:'jambe','leg-left':'jambe gauche','leg-right':'jambe droite',ear:'oreille',eye:'œil',finger:'doigt',toe:'orteil',nose:'nez',teeth:'dents',tongue:'langue'};
/**
 * @param {{Store: object, Combat?: object, Bus?: object, mount?: Element, actions?: object}} options
 */
export function initWorkspaceView({ Store, Combat = {}, Bus = null, mount, actions = {}, showNavigation = true } = {}) {
  if (!mount || typeof mount.replaceChildren !== 'function') {
    throw new TypeError('workspace-view nécessite un élément mount');
  }
  if (!Store) throw new TypeError('workspace-view nécessite Store');

  const refs = createShell(mount, { showNavigation });
  const aftermathPanel = createV5AftermathPanel({ Store, refresh: () => render() });
  const campaign = mountCampaignWorkspace({ root: refs.campaign, Store, aftermathPanel, onAdvanceTime: async () => {
    try { await openCampaignTimeDialog({ Store, returnFocus: '[data-campaign-focus="advance"]' }); }
    catch (error) { actions.showToast?.(userMessage(error, 'Le temps de campagne est indisponible.'), 'error'); }
  } });
  const secondaryOpen = new Map();
  const secondaryDirty = new Set();
  // Refonte E4b : panneaux qui peuvent s'ouvrir dans la case centrale pour l'acteur affiché (prière, corruption).
  const centerPanelsAvailable = new Set();
  // Refonte E2b : questions que le rendu en cours pose au MJ (désengagement, Courroux), ajoutées à la case « À décider ».
  let renderRequests = [];
  const state = {
    // Panneau ouvert dans la case centrale à la place de la résolution : null ou { panel: 'prayer' | 'corruption', actorId }.
    centerPanel: null,
    space: 'prepare',
    // Explicit target for the current actor: null = default, 'none' or an id.
    targetChoice: null,
    carriedTarget: null,
    // Personnage actif choisi dans la piste : null = celui du tour, sinon { id, turn } (valable pour ce tour seulement).
    actorChoice: null,
    // Case « À décider » (E2) : entrées réduites par « Plus tard » et celles écartées par « Non » (réglage de mort subite).
    decisionsLater: new Set(),
    decisionsDismissed: new Set(),
    // Saisie en cours des effets à la mort (présents, nombre, camp, jours), par identifiant de décision.
    deathEffects: new Map(),
    libraryQuery: '',
    librarySection: 'profiles',
    sideQuery: '',
    lastFocus: null,
    lastFocusSpace: null,
    lastFocusAction: null,
    actionBusy: false,
    hpAmounts: {},
    healSources: {},
    stateForm: null,
    // Résolution draft: survives every Bus re-render (no keystroke lost).
    resolution: emptyResolution(null)
  };
  function emptyResolution(actorId) {
    return {
      actorId, actionKey: null, externalActionId: null, type: null, attackRoll: '', defenseStat: null, defenseBase: null, defenseSource: null, defenseRoll: '', protectionContext: {}, ammunitionId: '', ammunitionArbitrated: false,
      // Critique : jets saisis, effets décochés et erreurs de saisie par champ (l'aperçu reste affiché).
      criticalInjureRoll: '', criticalInjureSecondRoll: '', criticalInjureAlternativeRoll: '', criticalInjureSecondAlternativeRoll: '', defenderCriticalSecondRoll:'',defenderCriticalSecondAlternativeRoll:'',defenderCriticalInjureSecondRoll:'',defenderCriticalInjureSecondAlternativeRoll:'',defenderCriticalInjureRoll: '', defenderCriticalInjureAlternativeRoll: '', criticalLocationRoll: '', criticalEffectRoll: '', criticalSecondRoll: '', criticalEffectAlternativeRoll: '', criticalSecondAlternativeRoll: '', criticalDeclined: [], criticalErrors: {}, defenderCriticalLocationRoll: '', defenderCriticalEffectRoll: '', defenderCriticalEffectAlternativeRoll: '', defenderCriticalDeclined: [],
      v5Kind: null, v5SlModifier: null, v5Advantages: 0, v5Disadvantages: 0, v5Choice: null, defenseChoice: null, charging: false, extraAttack: false, reactionId: null, reactionAction: null, aimed: false, beatBlade: false, actorSize: null, targetSize: null, defenseKind: null, defenseSlModifier: null, defenseAdvantages: 0, defenseDisadvantages: 0, v5Context: {}, defenseContext: {}, combatDefensiveSkillId: '', combatAimWeaponId: '', combatAimWeaponName: '', combatAimWeaponHeldConfirmed: false, combatAimWeaponKindConfirmed: false,
      preview: null, comparison: null, error: null, busy: false, brokenEscapeVisibility:null, hideSkillId:null
    };
  }
  // Un nouvel aperçu (autre action, type, cible ou jet) repart de zéro côté critique.
  function resetCritical(draft) {
    Object.assign(draft, { criticalInjureRoll: '', criticalInjureSecondRoll: '', criticalInjureAlternativeRoll: '', criticalInjureSecondAlternativeRoll: '', defenderCriticalSecondRoll:'',defenderCriticalSecondAlternativeRoll:'',defenderCriticalInjureSecondRoll:'',defenderCriticalInjureSecondAlternativeRoll:'',defenderCriticalInjureRoll: '', defenderCriticalInjureAlternativeRoll: '', criticalLocationRoll: '', criticalEffectRoll: '', criticalSecondRoll: '', criticalEffectAlternativeRoll: '', criticalSecondAlternativeRoll: '', criticalDeclined: [], criticalErrors: {}, defenderCriticalLocationRoll: '', defenderCriticalEffectRoll: '', defenderCriticalEffectAlternativeRoll: '', defenderCriticalDeclined: [] });
  }
  // Dés saisis pour UN lancer (incidents, perte de Focalisation, dés secondaires, vortex, 3d10, épuisement, test secondaire) :
  // jamais réutilisés pour le lancer suivant, sinon la persistance du brouillon fait office de dé implicite.
  const MAGIC_DICE_KEYS = ['magicFumbleLossRoll', 'magicMiscastRoll', 'magicMiscastRoll2', 'magicMajorRoll', 'magicSecondaryDurationRoll', 'magicSecondaryDamageRoll', 'magicSecondaryDistanceRoll', 'magicSecondaryLocation', 'magicResistanceRoll', 'magicVortexDirection', 'magicVortexWillpower', 'magicVortexWillpowerRoll', 'magicVortexDirectionRoll', 'magicVortexDistance', 'magicApoCriticalTest', 'magicApoCriticalTestRoll', 'magicNoOtherTargets', 'magicRoll3d10', 'magicDurationAmount', 'magicDurationUnit', 'magicBurnoutRoll', 'magicCadaiTestRoll', 'magicCadaiMiscastRoll', 'magicCadaiBurnoutRoll', 'magicCadaiCorruptionRoll', 'magicCorruptionInitialRoll', 'magicExtraRoll1', 'magicExtraRoll2', 'magicExtraDuration1', 'magicExtraDuration2', 'magicExtraDamage1', 'magicExtraDamage2', 'magicExtraDistance1', 'magicExtraDistance2', 'magicExtraLocation1', 'magicExtraLocation2', 'magicDispelRoll', 'magicPersistentRestart', 'magicWardRoll'];
  // Réponses propres à une attaque (nature, d10 de Protection, Test de Calme) : jamais reportées sur la suivante.
  function forgetAttackAnswers(draft) {
    const { attackNature, magicWardRoll, reductionCalm, protectionCalm, supplementalPoisonTest, fellDaggerSecretRoll, freeAttackTest, testRolls, trip, tripPrimaryResolutionId, athleticsSkillId, tripFallEnduranceRoll, tripLegLocationRoll, tripLegCriticalEffectRoll, tripExtraLocationRoll, tripExtraCriticalEffectRoll, tripFallWardRoll, tripFallCalmTest, secondWeaponAttack, primaryResolutionId, extraordinaryShot, extraordinaryShotDescription, extraordinaryShotDifficulty, throwingWeapon, scatterDirectionRoll, scatterDistanceRolls, shooterTargetDistanceYards, targetEngaged, engagedWithShooter, repeaterDoubleShot, repeaterSecondShot, engagedTargetIds, engagedTargetRoll, engagedDefensesById, confirmLethalDeath, lethalIntent, pulledBlow, warpBladeEnduranceTest, f2h, ...context } = draft.v5Context || {};
    draft.v5Context = context;
    const { attackNature: defenseNature, ...defenseContext } = draft.defenseContext || {};
    draft.defenseContext = defenseContext;
  }
  function resetMagicDice(draft) {
    draft.magicCtRoll=null;
    draft.magicTestTalents = {};
    draft.magicVortexRequests = [];
    for (const key of MAGIC_DICE_KEYS) draft[key] = key === 'magicNoOtherTargets' ? false : null;
    draft.magicTargetTests = {};
    draft.magicMountedRideTests = {};
    draft.magicSecondaryRolls = {};
    draft.magicConditionContext = {};
    draft.magicSecondaryNeeds = {};
    draft.magicSecondaryContexts = {};
    draft.magicDispelConditionContext = {};
  }
  // Autre jet de critique : ses effets repartent cochés (les cases décochées visaient l'ancien tirage).
  // La localisation change aussi les dégâts, donc l'existence du second critique.
  function forgetDeclined(draft, field) {
    if (field.startsWith('defender')) {
      draft.defenderCriticalDeclined = [];
      return;
    }
    const prefixes = field === 'criticalLocationRoll' ? ['first-', 'second-'] : ['criticalEffectRoll', 'criticalEffectAlternativeRoll'].includes(field) ? ['first-'] : ['second-'];
    draft.criticalDeclined = draft.criticalDeclined.filter(id => !prefixes.some(prefix => id.startsWith(prefix)));
  }
  function previewIsStale(preview) { return Boolean(preview && typeof Store.getLocalRevision === 'function' && preview.baseRevision !== Store.getLocalRevision()); }
  function rejectStalePreview() {
    const draft=state.resolution;
    draft.preview=null;
    draft.comparison=null;
    draft.v5Choice=null;
    draft.defenseChoice=null;
    draft.error={field:'general',message:'La partie a changé depuis la comparaison : recalculez les conséquences avant de choisir.'};
    render('calculate');
  }
  function recalculateCritical() {
    const draft = state.resolution;
    if(previewIsStale(draft.preview)){
      rejectStalePreview();
      return;
    }
    if (draft.preview && !draft.busy) resolutionHandlers.calculate();
  }
  // Appui en cours (souris ou doigt) : le recalcul qui suit la sortie d'un champ de critique attend
  // le relâchement, pour que le clic atteigne le bouton visé avant qu'il soit reconstruit.
  const press = { active: false, waiting: false };
  const pressDocument = mount.ownerDocument || document;
  const release = () => {
    press.active = false;
    if (!press.waiting) return;
    press.waiting = false;
    setTimeout(recalculateCritical);
  };
  pressDocument.addEventListener('pointerdown', () => { press.active = true; }, true);
  pressDocument.addEventListener('pointerup', release, true);
  pressDocument.addEventListener('pointercancel', release, true);
  const callbacks = {
    beginEncounter: typeof actions.beginEncounter === 'function' ? actions.beginEncounter : null,
    editEncounter: typeof actions.editEncounter === 'function' ? actions.editEncounter : null,
    launchEncounter: typeof actions.launchEncounter === 'function' ? actions.launchEncounter : null,
    deleteEncounter: typeof actions.deleteEncounter === 'function' ? actions.deleteEncounter : null,
    resumeScene: typeof actions.resumeScene === 'function' ? actions.resumeScene : null,
    suspendScene: typeof actions.suspendScene === 'function' ? actions.suspendScene : null,
    discardOrphanScene: typeof actions.discardOrphanScene === 'function' ? actions.discardOrphanScene : null,
    restartCombat: typeof actions.restartCombat === 'function' ? actions.restartCombat : null,
    showPlay: typeof actions.showPlay === 'function' ? actions.showPlay : null,
    // Refonte E5 : saisie de l'initiative de départ rendue dans la zone centrale (main.js garde la saisie hors du DOM).
    renderInitiative: typeof actions.renderInitiative === 'function' ? actions.renderInitiative : null,
    endInitiative: typeof actions.endInitiative === 'function' ? actions.endInitiative : null,
    initiativeOpen: typeof actions.initiativeOpen === 'function' ? actions.initiativeOpen : null,
    spaceShown: typeof actions.spaceShown === 'function' ? actions.spaceShown : null,
    createProfile: typeof actions.createProfile === 'function' ? actions.createProfile : null,
    duplicateProfile: typeof actions.duplicateProfile === 'function' ? actions.duplicateProfile : null,
    removeProfile: typeof actions.removeProfile === 'function' ? actions.removeProfile : null,
    editProfile: typeof actions.editProfile === 'function' ? actions.editProfile : null,
    editParticipant: typeof actions.editParticipant === 'function' ? actions.editParticipant : null,
    removeParticipant: typeof actions.removeParticipant === 'function' ? actions.removeParticipant : null,
    renderRules: actions.renderRules || null,
    renderOverview: typeof actions.renderOverview === 'function' ? actions.renderOverview : null,
    renderLog: actions.renderLog || null,
    selectLibrarySection: actions.selectLibrarySection || noop,
    adjustHp: typeof actions.adjustHp === 'function' ? actions.adjustHp : null,
    enterParticipant: typeof actions.enterParticipant === 'function' ? actions.enterParticipant : null,
    setMomentum: typeof actions.setMomentum === 'function' ? actions.setMomentum : null,
    getFortune: typeof actions.getFortune === 'function' ? actions.getFortune : null,
    editFortune: typeof actions.editFortune === 'function' ? actions.editFortune : null,
    getFate: typeof actions.getFate === 'function' ? actions.getFate : null,
    editFate: typeof actions.editFate === 'function' ? actions.editFate : null,
    setStates: typeof actions.setStates === 'function' ? actions.setStates : null,
    acquireStates: typeof actions.acquireStates === 'function' ? actions.acquireStates : null,
    recoverState: typeof actions.recoverState === 'function' ? actions.recoverState : null,
    healCriticalWound: typeof actions.healCriticalWound === 'function' ? actions.healCriticalWound : Store.healCriticalWound?.bind(Store),
    applyResolution: typeof actions.applyResolution === 'function' ? actions.applyResolution : null,
    declareCombatAction: typeof actions.declareCombatAction === 'function' ? actions.declareCombatAction : null,
    declareCombatMovement: typeof actions.declareCombatMovement === 'function' ? actions.declareCombatMovement : null,
    addProfileToCombat: typeof actions.addProfileToCombat === 'function' ? actions.addProfileToCombat : null,
    addProfileToActiveCombat: typeof actions.addProfileToActiveCombat === 'function' ? actions.addProfileToActiveCombat : null
  };

  const divinePanel=createDivinePanel({Store,refresh:()=>render(),onRollChange:()=>refs.root.querySelector('[data-focus-key="roll-all-npc"]')?.dispatchEvent(new Event('refresh-npc-rolls'))});
  const corruptionPanel=createV5CorruptionPanel({Store,refresh:()=>render()});
  const brokenEscapePanel=createV5BrokenEscapePanel({Store,refresh:()=>render(),onPlayFreeAttack(enemyId,brokenId){
    // Attaque gratuite de la fuite engagée (D7) : l'attaque de mêlée de l'adversaire contre le Brisé s'ouvre sans lui prendre son Action.
    const enemy=readParticipants(Store).find(row=>row.id===enemyId&&row.zone==='active');
    if(!enemy)return;
    state.space='play';
    state.actorChoice={id:enemyId,turn:turnKey(readCombat(Store))};
    state.targetChoice=brokenId;
    state.resolution={...emptyResolution(enemyId),type:'attack',v5Kind:'melee',extraAttack:true,v5Context:{freeAttackTalent:'flee-free-attack'}};
    const actions=actorActions(enemy),index=actions.findIndex(row=>['attack','attaque'].includes(row.type)&&row.attr!=='CT');
    if(index>=0)state.resolution.actionKey=actionKey(actions[index],index);
    render('roll-attack');
  },onPrepareHide(actorId,skillId){
    const actor=readParticipants(Store).find(row=>row.id===actorId&&row.zone==='active');
    if(!actor)return;
    state.space='play';
    state.actorChoice={id:actorId,turn:turnKey(readCombat(Store))};
    state.resolution=emptyResolution(actorId);
    state.resolution.hideSkillId=skillId;
    state.resolution.type='skill';
    state.resolution.v5Context={isAction:true,runningOrHiding:true,involvesMovement:false};
    const actions=actorActions(actor),index=actions.findIndex(row=>row.id==='broken-hide:'+skillId);
    if(index>=0)state.resolution.actionKey=actionKey(actions[index],index);
    state.targetChoice='none';
    render();
  }});

  function actorActions(participant) {
    if (!participant) return [];
    const lines = typeof Store.getDiceLines === 'function' ? Store.getDiceLines().filter(line => line.participantId === participant.id) : [];
    const magicActions = magicActionsFor(participant, { channel: !beastFormRestriction(participant, 'channel'), cast: !beastFormRestriction(participant, 'cast') });
    // Équipement lâché sous forme animale : ni armes ni attaques du lanceur, seulement celles de la créature.
    const transformed = Boolean(participant.extensions?.v5?.beastForm);
    const ownActions = ((participant.actions || []).length ? participant.actions : lines).filter(action => !transformed || (!['attack', 'attaque'].includes(action.type) && !action.extensions?.fiche?.equipmentId));
    let available = [...ownActions, ...availableV5TalentActions(participant), ...(transformed ? beastFormActions(participant) : magicGrantedActions(participant)), ...magicActions];
    if(state.resolution.actorId===participant.id&&state.resolution.hideSkillId){
      const skill=(participant.skills||[]).find(row=>(row.id||row.name||row.nom)===state.resolution.hideSkillId&&row.status==='resolved');
      if(skill){
        const id='broken-hide:'+state.resolution.hideSkillId;
        available=[...available.filter(row=>row.id!==id),{id,name:(skill.name||skill.nom||skill.sourceName||'Discrétion')+' · Test facultatif Hide',type:'skill',base:Number(skill.total??skill.value),attr:skill.carac||skill.characteristic||'Ag',mod:0,qualities:[],extensions:{fiche:{skillId:state.resolution.hideSkillId},v5:{kind:'test'}}}];
      }
    }
    if (state.resolution.actorId === participant.id && state.resolution.reactionAction) {
      const bound = state.resolution.reactionAction;
      available = available.some(row => row.id === bound.id) ? available.map(row => row.id === bound.id ? bound : row) : [...available, bound];
    }
    const resumed = state.resolution.actorId === participant.id && lines.find(line => line.id === state.resolution.externalActionId);
    return resumed && !available.some(action => action.id === resumed.id) ? [...available, resumed] : available;
  }

  // Everything Jouer derives from the Store for one render: actor, target,
  // selected action and type. The draft is reset when the acting turn changes.
  function playContext() {
    const participants = readParticipants(Store);
    const combat = readCombat(Store);
    const byId = new Map(participants.map(participant => [participant.id, participant]));
    const orderIds = typeof Store.getEffectiveOrder === 'function' ? Store.getEffectiveOrder() : participants.map(participant => participant.id);
    const active = orderIds.map(id => byId.get(id)).filter(participant => participant?.zone === 'active');
    participants.forEach(participant => { if (participant.zone === 'active' && !active.includes(participant)) active.push(participant); });
    const bench = participants.filter(participant => participant.zone !== 'active');
    // Le choix de la piste ne vaut que pour le tour où il a été fait.
    const turn = turnKey(combat);
    if (state.actorChoice && state.actorChoice.turn !== turn) state.actorChoice = null;
    const turnActor = active.find(participant => participant.id === combat.currentActorId) || null;
    const chosen = state.actorChoice ? active.find(participant => participant.id === state.actorChoice.id) : null;
    if (state.actorChoice && !chosen) state.actorChoice = null;
    const actor = chosen || turnActor || active[0] || null;
    const started = Number(combat.round) > 0 && Boolean(turnActor);

    if (state.resolution.actorId !== (actor?.id || null)) {
      state.resolution = emptyResolution(actor?.id || null);
      // Frise (E1, CA5) : celui qui agit change, la cible reste celle d'avant (sauf si c'est lui-même).
      state.targetChoice = state.carriedTarget && state.carriedTarget !== actor?.id ? state.carriedTarget : null;
      state.carriedTarget = null;
    }
    const draft = state.resolution;
    const actions = actorActions(actor);
    const keys = actions.map(actionKey);
    if (!keys.includes(draft.actionKey)) {
      draft.ignoredConditions = [];
      draft.actionKey = keys[0] || null;
      draft.v5Kind = null;
      draft.v5SlModifier = null;
      draft.charging = false;
      draft.extraAttack = false;
      draft.reactionId = null;
      draft.reactionAction = null;
      draft.aimed = false;
      draft.beatBlade = false;
      draft.fortuneReroll = false;
      draft.reverseDice = false;
      draft.fortuneRerollRoll = null;
      draft.actorSize = null;
      draft.targetSize = null;
      draft.v5Advantages = 0;
      draft.v5Disadvantages = 0;
      draft.v5Context = {};
      draft.talentChoices = {};
      draft.type = null;
      draft.ammunitionId = '';
      draft.ammunitionArbitrated = false;
      draft.protectionContext = {};
    }
    const action = actions[keys.indexOf(draft.actionKey)] || null;
    const type = draft.type || (action && ['channelling', 'cast', 'dispel'].includes(action.type) ? action.type : (action ? inferActionType(action) : null));

    const camp = participant => participantCamp(participant);
    const others = active.filter(participant => participant.id !== actor?.id);
    const groups = {
      adversaries: others.filter(participant => camp(participant) !== camp(actor)),
      allies: others.filter(participant => camp(participant) === camp(actor))
    };
    let target = null;
    if (state.targetChoice && state.targetChoice !== 'none') {
      target = (state.targetChoice === actor?.id ? actor : others.find(participant => participant.id === state.targetChoice)) || null;
    }
    if (!target && state.targetChoice !== 'none' && !['skill', 'channelling'].includes(type)) {
      target = groups.adversaries[0] || others[0] || (type === 'cast' ? actor : null);
    }
    if (draft.ignoredConditions?.length && draft.ignoredTargetId !== (target?.id ?? null)) draft.ignoredConditions = [];
    if (draft.preview && !draft.preview.v5MagicKind && (draft.preview.engagedShot?.intendedTargetId ?? draft.preview.targetId ?? draft.preview.input?.targetId ?? null) !== (target?.id ?? null)) {
      draft.preview = null;
      resetCritical(draft);
    }
    // Les engagés cochés valent pour la cible où ils ont été saisis : une cible qui change sans passer par un choix les périme.
    if (draft.outnumberTargetId && draft.outnumberTargetId !== (target?.id ?? null) && draft.v5Context) draft.v5Context = withoutOutnumberContext(draft.v5Context);
    draft.outnumberTargetId = target?.id ?? null;
    // K1 : la case précochée des cibles multiples (Explosion, Dispersion) suit la cible ; les autres choix du MJ restent.
    if (draft.multiTargetOf !== undefined && draft.multiTargetOf !== (target?.id ?? null) && draft.v5Context) draft.v5Context = retargetMultiTargets(draft.v5Context, draft.multiTargetOf, target?.id ?? null);
    draft.multiTargetOf = target?.id ?? null;
    const defense = ['attack','opposition'].includes(type) && target ? defenseChoice(target, type) : null;
    if (defense) {
      // Valeur pré-remplie pour une cible, une option et sa valeur : une autre combinaison (jet disparu,
      // autre cible, CC modifiée) repart de sa propre valeur, une saisie à la main sur la même reste. « Autre » garde la saisie.
      const source = defense.option.value === 'Autre' ? 'Autre' : `${target.id}|${defense.option.value}|${defense.option.base}`;
      if (draft.defenseSource !== source) {
        draft.defenseSource = source;
        draft.defenseKind = null;
        draft.defenseSlModifier = null;
        draft.defenseContext = {};
        draft.defenseTalentChoices = {};
        draft.defenseAdvantages = 0;
        draft.defenseDisadvantages = 0;
        draft.defenseChoice = null;
        if (source !== 'Autre') draft.defenseBase = null;
        draft.protectionContext = {};
      }
      if (draft.defenseBase === null && source !== 'Autre') draft.defenseBase = defense.option.base === null ? null : String(defense.option.base);
    }
    return { participants, combat, active, bench, actor, turnActor, started, actions, action, type, target, groups, defense, camp };
  }

  // Options de défense d'une cible et choix effectif : celui du brouillon s'il existe chez elle, sinon son défaut.
  function defenseChoice(target, type) {
    const options = defenseOptions(target, actorActions(target), { includeEndurance: type === 'opposition' });
    const wanted = state.resolution.defenseStat;
    const option = options.find(item => item.value === wanted) || options.find(item => item.value === defaultDefenseValue(options, { dodgeOnly: psychologyTraits(target).some(trait => trait.key === 'bestial'), preferMeleeWeapon: hasV5Talent(target, 'talent-riposte') || creatureMagicTraits(target).some(trait => trait.key === 'champion') }));
    return { options, value: option.value, option };
  }

  function renderTabs() {
    if (!refs.nav) return;
    refs.nav.querySelectorAll('[data-workspace-space]').forEach(tab => {
      const active = tab.dataset.workspaceSpace === state.space;
      tab.classList.toggle('is-active', active);
      tab.setAttribute('aria-selected', String(active));
      tab.setAttribute('tabindex', active ? '0' : '-1');
      tab.id = `workspace-tab-${tab.dataset.workspaceSpace}`;
    });
  }

  // Refonte F1 : trois cases à zone fixe (en-tête, rencontres, réserve) ; les deux listes défilent dans leur case.
  function renderPrepare() {
    refs.prepare.replaceChildren();
    const header = node('div', 'workspace-section-heading');
    header.dataset.zone = 'prep-entete';
    const title = node('div');
    title.appendChild(node('h2', '', 'Préparer'));
    header.appendChild(title);
    const create = button('Nouveau profil', 'workspace-secondary');
    create.dataset.workspaceAction = 'create-profile';
    create.disabled = state.actionBusy || !callbacks.createProfile;
    if (!callbacks.createProfile) create.title = 'Action indisponible';
    header.appendChild(create);
    const launch = button('Nouvelle rencontre', 'workspace-primary', { 'data-focus-key': 'new-encounter' });
    launch.dataset.workspaceAction = 'begin-encounter';
    launch.disabled = state.actionBusy || !callbacks.beginEncounter;
    if (!callbacks.beginEncounter) launch.title = 'Action indisponible';
    header.appendChild(launch);
    refs.prepare.appendChild(header);

    const encounterZone = node('section', 'workspace-prepare-area is-rencontres');
    encounterZone.dataset.zone = 'prep-rencontres';
    encounterZone.appendChild(rubric('Rencontres'));
    const encounters = encounterList({ compact: false });
    if (encounters.note) encounterZone.appendChild(encounters.note);
    if (encounters.list) encounterZone.appendChild(encounters.list);
    if (encounters.empty) encounterZone.appendChild(node('p', 'workspace-muted', 'Aucune rencontre préparée : « Nouvelle rencontre » pour en composer une à l’avance.'));
    refs.prepare.appendChild(encounterZone);

    const profileZone = node('section', 'workspace-prepare-area is-profils');
    profileZone.dataset.zone = 'prep-profils';
    profileZone.appendChild(rubric('Profils'));
    refs.prepare.appendChild(profileZone);
    const profiles = readProfiles(Store);
    if (!profiles.length) {
      const empty = node('div', 'workspace-empty workspace-card');
      empty.append(node('h3', '', 'Aucun profil préparé'), node('p', '', 'Créez un profil ou chargez une sauvegarde pour préparer la séance.'));
      const library = button('Ouvrir la bibliothèque', 'workspace-secondary');
      library.dataset.workspaceSpace = 'library';
      empty.appendChild(library);
      profileZone.appendChild(empty);
      return;
    }
    const list = node('div', 'workspace-profile-grid');
    profiles.forEach(profile => {
      const card=profileSummary(profile, {
      canEdit: Boolean(callbacks.editProfile),
      canDuplicate: Boolean(callbacks.duplicateProfile),
      canRemove: Boolean(callbacks.removeProfile),
      onEdit: callbacks.editProfile,
      onDuplicate: callbacks.duplicateProfile,
      onRemove: callbacks.removeProfile
    });
      card.dataset.detailsOwner=`profile:${profile.id}`;card.appendChild(renderFicheDetails(profile));
    list.appendChild(card);
    });
    profileZone.appendChild(list);
  }

  // Cartes des rencontres enregistrées. `compact` (Jouer, sans combat) : titre,
  // statut, composition et le seul bouton principal, sans les rencontres en cours.
  function encounterList({ compact }) {
    const scenes = readScenes(Store);
    const profiles = readProfiles(Store);
    const running = scenes.activeScene?.status === 'active';
    const toutes = readEncounters(Store);
    let encounters = sortEncountersForDisplay(toutes, scenes);
    if (compact) encounters = encounters.filter(encounter => encounterDisplayStatus(encounter, scenes).key !== 'active');
    // ⭐ Scènes dont la rencontre a disparu : sans leur carte, elles n'ont AUCUNE sortie. La note
    // ci-dessous connaissait déjà le cas — « le combat en cours peut venir d'une rencontre supprimée
    // depuis » — et renvoyait pourtant vers « Suspendez-le ou supprimez la rencontre », c'est-à-dire
    // vers deux boutons qui vivent sur la carte absente. Un message qui désigne une porte murée.
    const orphelines = compact ? [] : orphanScenes(scenes, toutes);
    const orphelineActive = orphelines.some(scene => scene.status === 'active');
    const note = !compact && running
      ? node('p', 'workspace-muted workspace-encounter-note', orphelineActive
        ? `Combat en cours : « ${scenes.activeScene.title || 'Séance'} ». Sa rencontre n’existe plus : closez la scène ci-dessous pour en lancer une autre.`
        : `Combat en cours : « ${scenes.activeScene.title || 'Séance'} ». Suspendez-le ou supprimez la rencontre pour en lancer une autre.`)
      : null;
    // ⛔ `empty` dit la vérité sur les RENCONTRES, pas sur la liste : une carte de scène orpheline ne
    // doit pas faire disparaître « Aucune rencontre préparée », qui reste exact — et qui porte le
    // seul chemin vers « Nouvelle rencontre ».
    const empty = !encounters.length;
    if (!encounters.length && !orphelines.length) return { list: null, note, empty };
    const list = node('div', 'workspace-encounter-list');
    orphelines.forEach(scene => list.appendChild(orphanSceneCard(scene)));
    encounters.forEach(encounter => list.appendChild(encounterCard(encounter, {
      status: encounterDisplayStatus(encounter, scenes), summary: encounterSummary(encounter, profiles), running, compact
    })));
    return { list, note, empty };
  }

  // Carte d'une scène sans rencontre : elle ne porte qu'une action, et elle dit pourquoi elle existe.
  // ⛔ Une seule action, et c'est voulu : « Reprendre » ou « Relancer » demanderait une rencontre, qui
  // est justement ce qui manque. La seule chose honnête à offrir ici est la sortie.
  function orphanSceneCard(scene) {
    const name = scene.title || 'Séance';
    const active = scene.status === 'active';
    const card = node('article', 'workspace-encounter-card is-orphan');
    card.dataset.sceneId = scene.id;
    const head = node('div', 'workspace-encounter-head');
    head.append(
      node('h3', '', `${name} — rencontre introuvable`),
      node('span', `workspace-encounter-status is-${active ? 'active' : 'suspended'}`, active ? 'En cours' : 'Suspendue')
    );
    card.appendChild(head);
    const combattants = (scene.participants || []).length;
    card.appendChild(node('p', 'workspace-encounter-meta',
      `${combattants} combattant${combattants > 1 ? 's' : ''} · la rencontre qui a lancé cette scène n’existe plus`));
    const actions = node('div', 'workspace-encounter-actions');
    const element = button('Clore la scène', 'workspace-primary',
      { 'aria-label': `Clore la scène « ${name} »`, 'data-focus-key': `discard-orphan-scene-${scene.id}` });
    element.dataset.workspaceAction = 'discard-orphan-scene';
    element.dataset.sceneId = scene.id;
    actions.appendChild(element);
    card.appendChild(actions);
    return card;
  }

  function encounterCard(encounter, { status, summary, running, compact }) {
    const name = encounter.title || 'Rencontre sans titre';
    const card = node('article', `workspace-encounter-card${compact ? ' is-compact' : ''}`);
    card.dataset.encounterId = encounter.id;
    const head = node('div', 'workspace-encounter-head');
    head.append(node(compact ? 'h4' : 'h3', '', name), node('span', `workspace-encounter-status is-${status.key}`, status.label));
    card.appendChild(head);
    card.appendChild(node('p', 'workspace-encounter-meta', `${summary.count} combattant${summary.count > 1 ? 's' : ''}${summary.text ? ` · ${summary.text}` : ''}`));
    const firstNote = (encounter.notes || '').split('\n').map(line => line.trim()).find(Boolean);
    if (firstNote && !compact) card.appendChild(node('p', 'workspace-encounter-notes', firstNote));
    const command = (label, className, action, callback, { disabled = false, title = '', scene = false } = {}) => {
      const element = button(label, className, { 'aria-label': `${label} « ${name} »`, 'data-focus-key': `${action}-${encounter.id}` });
      element.dataset.workspaceAction = action;
      element.dataset.encounterId = encounter.id;
      if (scene) element.dataset.sceneId = status.sceneId;
      element.disabled = state.actionBusy || !callback || disabled;
      if (!callback) element.title = 'Action indisponible';
      else if (disabled) element.title = title;
      return element;
    };
    const busyTitle = 'Un combat est en cours : suspendez-le ou supprimez sa rencontre d’abord';
    const actions = node('div', 'workspace-inline-actions');
    if (status.key === 'active') {
      actions.appendChild(command('Revenir au combat', 'workspace-primary', 'show-play', callbacks.showPlay));
      if (!compact) actions.appendChild(command('Suspendre', 'workspace-secondary', 'suspend-scene', callbacks.suspendScene));
      if (!compact) actions.appendChild(command('Recommencer', 'workspace-secondary', 'restart-combat', callbacks.restartCombat));
    } else if (status.key === 'suspended') {
      actions.appendChild(command('Reprendre', 'workspace-primary', 'resume-scene', callbacks.resumeScene, { disabled: running, title: busyTitle, scene: true }));
    } else {
      actions.appendChild(command('Lancer', 'workspace-primary', 'launch-encounter', callbacks.launchEncounter, { disabled: running || summary.count === 0, title: running ? busyTitle : 'Ajoutez au moins un combattant' }));
    }
    if (!compact) {
      actions.appendChild(command('Modifier', 'workspace-secondary', 'edit-encounter', callbacks.editEncounter));
      actions.appendChild(command('Supprimer', 'workspace-secondary', 'delete-encounter', callbacks.deleteEncounter));
    }
    card.appendChild(actions);
    return card;
  }

  function rubric(text, tag = 'h3') {
    return node(tag, 'workspace-rubric', text);
  }

  function campChip(participant, camp) {
    const value = camp(participant);
    return node('span', `workspace-camp is-${value}`, CAMP_LABELS[value]);
  }

  // Plateau des mêlées (maquette B, spec engagements S1-S3) : à la place de la piste, une zone par mêlée puis Libres et
  // Hors combat (banc) ; les jetons gardent les sélecteurs de l'ancienne piste. Glisser-déposer ou « Déplacer… » : engagement
  // décidé par le MJ, sans règle ; les règles (Se désengager, Fuir, Charger) passent par la barre d'actions.
  const plateauToast = (label, error) => import('./toast.js').then(({ showToast }) => showToast(contextMessage(label, error, 'réessayez.'), 'error'));
  // Pastille « À pied / Monté » du cartouche : bascule sur la monture liée, ou choix parmi les participants actifs sans monture liée.
  function mountControl(participant, people) {
    if (!canRide(participant)) return null;
    const mounted = participant.extensions?.v5?.mounted === true;
    const apply = (value, mountId = null) => Promise.resolve().then(() => Store.setMounted(participant.id, value, { mountId }))
      .then(result => { if (result?.ok === false) throw Object.assign(new Error(result.message), { userFacing: true }); })
      .catch(error => plateauToast(value ? 'Mise en selle impossible' : 'Pied à terre impossible', error)).finally(() => render());
    const linked = Boolean(linkedMountOf(participant, people));
    if (mounted || linked) {
      const toggle = button(mountLabel(participant, people), `workspace-mount-toggle${mounted ? ' is-mounted' : ''}`, {
        'aria-pressed': String(mounted), 'data-focus-key': `mount-${participant.id}`,
        title: mounted ? 'Mettre pied à terre (la monture reste liée)' : 'Monter en selle' });
      toggle.addEventListener('click', event => { event.preventDefault(); apply(!mounted); });
      return toggle;
    }
    const candidates = mountCandidates(participant, people);
    const select = document.createElement('select');
    select.className = 'workspace-mount-toggle';
    select.setAttribute('aria-label', `Monture de ${participant.name}`);
    select.dataset.focusKey = `mount-${participant.id}`;
    select.append(new Option(mountLabel(participant, people), ''));
    for (const row of candidates) select.append(new Option(`Monter sur ${row.name}`, row.id));
    select.disabled = !candidates.length;
    if (!candidates.length) select.title = 'Aucune monture en jeu : déclarez-la dans le profil ou faites-la entrer';
    select.addEventListener('change', () => { if (select.value) apply(true, select.value); });
    return select;
  }
  // Lot G7 (R4, p. 163) : un combattant qui quitte une mêlée par un déplacement du MJ pose une décision « À décider »
  // (Se désengager / Fuir / Sans règle) ; le déplacement est déjà fait, il n'est pas refait. « Sans règle » ne change rien.
  const leaving = new Map();
  const opponentsOf = id => {
    const people = Store.listParticipants(), me = people.find(row => row.id === id);
    return me ? Store.listEngagedWith(id).filter(other => { const person = people.find(row => row.id === other); return person && outnumberSide(person) !== outnumberSide(me); }) : [];
  };
  const announceLeave = (moverId, foeIds) => {
    const people = Store.listParticipants(), mover = people.find(row => row.id === moverId);
    if (!mover || !foeIds.length) return;
    const all = [...new Set([...(leaving.get(moverId) || []), ...foeIds])];
    leaving.set(moverId, all);
    publishDecision(leaveMeleeEntry({ mover, foes: all.map(id => people.find(row => row.id === id)).filter(Boolean), onChoose: key => resolveLeave(moverId, key) }));
  };
  async function resolveLeave(moverId, key) {
    const foeIds = leaving.get(moverId) || [];
    const done = () => { leaving.delete(moverId); withdrawDecision(leaveMeleeId(moverId)); };
    if (key === 'none') { done(); render(); return; }
    const mover = Store.listParticipants().find(row => row.id === moverId);
    if (key === 'flee' && mover && isBrokenActor(mover)) { import('./toast.js').then(({ showToast }) => showToast('Brisé : utilisez la fuite de Brisé du panneau.', 'info')); return; }
    try {
      // Le déplacement est déjà fait : on rétablit les engagements quittés pour que la règle (formulaire ou Fuite) les lise.
      const active = new Set(Store.listParticipants().filter(row => row.zone === 'active').map(row => row.id));
      for (const foe of foeIds) if (active.has(foe) && !Store.listEngagedWith(moverId).includes(foe)) await Store.engageParticipants(moverId, foe);
      if (key === 'flee') await Store.applyFlee(moverId);
      else { state.commandForm = null; state.disengage = { actorId: moverId }; selectActor(moverId); }
      done();
    } catch (error) { plateauToast(key === 'flee' ? 'Fuite impossible' : 'Désengagement impossible', error); }
    render();
  }
  // Retire les décisions de départ devenues sans objet (réengagé avec les mêmes adversaires, retiré du combat).
  function pruneLeaveDecisions() {
    if (!leaving.size) return;
    const people = Store.listParticipants();
    for (const [moverId, foeIds] of [...leaving]) {
      const remaining = leaveMeleeRemaining({ moverId, foeIds }, people, Store.listEngagedWith(moverId));
      if (!remaining) { leaving.delete(moverId); withdrawDecision(leaveMeleeId(moverId)); }
      else if (remaining.length !== foeIds.length) leaving.set(moverId, remaining);
    }
  }
  const moveCommand = (participant, value) => {
    const run = value === 'free' ? () => Store.disengageParticipant(participant.id)
      : value.startsWith('engage:') ? () => Store.engageParticipants(participant.id, value.slice(7))
        : /^(surround|high|cover):(on|off)$/.test(value) ? () => Store.setParticipantPosition(participant.id, { [{ surround: 'surrounded', high: 'higherGround', cover: 'cover' }[value.split(':')[0]]]: value.endsWith(':on') }) : null;
    if (!run) return;
    const before = opponentsOf(participant.id);
    Promise.resolve().then(run).then(() => announceLeave(participant.id, leftMelee(before, opponentsOf(participant.id))))
      .catch(error => plateauToast('Déplacement impossible', error)).finally(() => render());
  };
  const dropOnZone = (zone, participantId, context) => {
    const mover = context.active.find(row => row.id === participantId);
    if (!mover) return;
    if (zone.kind === 'free') return moveCommand(mover, 'free');
    const foes = zone.members.filter(person => person.id !== mover.id && outnumberSide(person) !== outnumberSide(mover));
    // Glisser vers une autre mêlée : le combattant quitte celle qu'il tenait (adversaires absents de la zone d'arrivée).
    const before = opponentsOf(mover.id), leaves = before.filter(id => !foes.some(foe => foe.id === id));
    (leaves.length ? Promise.resolve().then(() => Store.disengageParticipant(mover.id, { otherIds: leaves })) : Promise.resolve())
      .then(() => foes.reduce((chain, foe) => chain.then(() => Store.engageParticipants(mover.id, foe.id)), Promise.resolve()))
      .then(() => announceLeave(mover.id, leftMelee(before, opponentsOf(mover.id))))
      .catch(error => plateauToast('Engagement impossible', error)).finally(() => render());
  };
  // Refonte (lot E4a) : les mêlées sont des cartouches compacts (camp, rang, PV, monture, engagements, états), groupés par
  // mêlée, les libres à part. Un clic sur un cartouche choisit la CIBLE (jamais l'acteur : cela se fait sur la frise) ; ses
  // commandes (Déplacer…, Engager avec…, Encerclé, Position haute, À couvert, monture, Retirer du combat) restent à son bord.
  function renderTrack(context) {
    const column = play.track;
    column.replaceChildren(rubric('Plateau des mêlées'));
    const board = node('div', 'workspace-plateau');
    board.dataset.part = 'melees';
    const track = node('div', 'workspace-track');
    track.setAttribute('aria-label', 'Plateau des mêlées');
    if (!context.active.length) track.appendChild(node('p', 'workspace-muted', 'Aucun combattant en jeu.'));
    const zones = context.active.length ? plateauZones(context.active) : [];
    const zoneOf = new Map();
    for (const zone of zones) {
      if (zone.kind === 'free' && !zone.members.length && zones.length > 1) continue;
      const section = node('section', `workspace-zone is-${zone.kind}`);
      section.setAttribute('aria-label', zone.title);
      const head = node('div', 'workspace-zone-head');
      head.appendChild(node('strong', '', zone.title));
      if (zone.ratio) head.appendChild(node('span', 'workspace-zone-ratio', zone.ratio));
      section.appendChild(head);
      section.addEventListener('dragover', event => { event.preventDefault(); section.classList.add('is-drop'); });
      section.addEventListener('dragleave', () => section.classList.remove('is-drop'));
      section.addEventListener('drop', event => { event.preventDefault(); section.classList.remove('is-drop'); dropOnZone(zone, event.dataTransfer?.getData('text/plain'), context); });
      for (const member of zone.members) zoneOf.set(member.id, section);
      track.appendChild(section);
    }
    const partnersOf = participant => engagedWith({ participants: context.active }, context.active, participant.id);
    context.active.forEach(participant => {
      const isActor = participant.id === context.actor?.id;
      const isCurrent = participant.id === context.combat.currentActorId;
      const isTurn = context.started && isCurrent;
      const isTarget = participant.id === context.target?.id;
      // Pas d'aria-label : le contenu (nom, PV, états) forme le nom accessible. aria-pressed = « est la cible ».
      const item = button('', `workspace-track-item is-camp-${context.camp(participant)}`, {
        'aria-pressed': String(isTarget),
        'data-focus-key': `select-${participant.id}`
      });
      item.dataset.workspaceTarget = participant.id;
      item.classList.toggle('is-actor', isActor);
      item.classList.toggle('is-turn', isTurn);
      item.classList.toggle('is-target', isTarget);
      // Comme le ▶ : pas de « tour » annoncé tant que le combat n'a pas commencé.
      if (isTurn) item.setAttribute('aria-current', 'step');
      item.addEventListener('click', event => {
        event.preventDefault();
        resolutionHandlers.select({ targetId: participant.id });
      });
      const top = node('span', 'workspace-track-top');
      const marker = node('span', 'workspace-track-marker', isTurn ? '▶' : '');
      marker.dataset.rank = String(context.active.indexOf(participant) + 1);
      // Nom court au cartouche (« Père Pedragar, prêtre de Taal » → « Père Pedragar ») : la suite reste dans le texte pour les lecteurs d'écran et au survol.
      const [, shortName = participant.name, nameRest = ''] = /^(.*?)((?: — |, ).+)$/.exec(participant.name) || [];
      const nameNode = node('strong', 'workspace-track-name combatant-name', shortName);
      if (nameRest) nameNode.appendChild(node('span', 'workspace-sr', nameRest));
      const partners = partnersOf(participant);
      const partnerNames = partners.map(id => context.active.find(row => row.id === id)?.name).filter(Boolean);
      const surrounded = participant.extensions?.v5?.position?.surrounded === true;
      const held = participant.extensions?.v5?.position || {};
      const riderName = mountOfOf(participant) && context.active.find(row => row.id === mountOfOf(participant))?.name;
      const states = normalizeEffects(participant.states);
      // Ordre du DOM = ordre de lecture (nom, PV, BE · PA, États) ; l'ordre visuel est celui du CSS (PV à droite).
      const hp = node('span', 'workspace-track-hp num', hpText(participant));
      hp.prepend(node('span', 'workspace-sr', 'PV '));
      top.append(marker, nameNode, hp, node('span', 'workspace-track-meta workspace-sr', ` BE ${toughnessBonus(participant)} · PA ${armorSummary(participant.armor, displayedArmorLocations(participant))} `));
      // Glyphes (le signe est caché aux lecteurs d'écran, le texte les renseigne) : Élan V5 (`extensions.v5.hasMomentum`), monture,
      // pion posé sur la carte, États (nombre ; la liste au survol).
      const glyph = (text, label, className = '', spoken = label) => {
        const mark = node('span', `workspace-track-glyph ${className}`.trim());
        const sign = node('span', '', text);
        sign.setAttribute('aria-hidden', 'true');
        mark.title = label;
        mark.append(sign, node('span', 'workspace-sr', ` ${spoken} `));
        top.appendChild(mark);
      };
      if (states.length) glyph(`⚑${states.length}`, `États : ${states.map(stateLabel).join(', ')}`, '', states.map(stateLabel).join(', '));
      if (hasMomentum(participant)) glyph('É', 'A l’Élan', 'is-momentum');
      if (riderName) glyph('♞', `Monture de ${riderName}`);
      if (actions.isPlacedOnMap?.(participant)) glyph('◉', 'Pion posé sur la carte');
      // Cible et acteur : anneau autour du cartouche + signe (le texte « cible » / « agit » reste, caché, pour les lecteurs d'écran).
      if (isTarget) { const role = node('span', 'workspace-track-role', 'cible'); role.title = 'Cible'; top.appendChild(role); }
      if (isActor) { const role = node('span', 'workspace-track-agit', 'agit'); role.title = 'Agit'; top.appendChild(role); }
      item.append(top, hpBar(participant, pendingHpLoss(participant)));
      // Pastilles sous la barre, seulement quand elles existent : positions tenues et monture.
      const badges = node('span', 'workspace-track-badges');
      if (surrounded) badges.appendChild(node('span', 'workspace-track-fact', 'Encerclé'));
      if (held.higherGround) badges.appendChild(node('span', 'workspace-track-fact', 'Position haute'));
      if (held.cover) badges.appendChild(node('span', 'workspace-track-fact', 'À couvert'));
      if (badges.childNodes.length) item.appendChild(badges);
      item.title = [`${participant.name} · PV ${hpText(participant)} · BE ${toughnessBonus(participant)} · PA ${armorSummary(participant.armor, displayedArmorLocations(participant))}`,
        ...(partnerNames.length ? [`Engagé avec : ${partnerNames.join(', ')}`] : []), ...(states.length ? [`États : ${states.map(stateLabel).join(', ')}`] : []), 'Clic : en faire la cible'].join('\n');
      const entry = node('div', `workspace-track-entry workspace-token is-camp-${context.camp(participant)}`);
      entry.draggable = true;
      entry.addEventListener('dragstart', event => event.dataTransfer?.setData('text/plain', participant.id));
      const move = document.createElement('select');
      move.className = 'workspace-token-move';
      move.setAttribute('aria-label', `Déplacer ${participant.name}`);
      move.dataset.focusKey = `move-${participant.id}`;
      move.append(new Option('Déplacer…', ''));
      for (const foe of context.active.filter(person => person.id !== participant.id && outnumberSide(person) !== outnumberSide(participant) && !partners.includes(person.id)))
        move.append(new Option(`Engager avec ${foe.name}`, `engage:${foe.id}`));
      if (partners.length) move.append(new Option('Libre (désengager sans règle)', 'free'));
      move.append(surrounded ? new Option('N’est plus encerclé', 'surround:off') : new Option('Encerclé', 'surround:on'));
      move.append(held.higherGround ? new Option('Quitte la position haute', 'high:off') : new Option('Position haute', 'high:on'));
      move.append(held.cover ? new Option('N’est plus à couvert', 'cover:off') : new Option('À couvert', 'cover:on'));
      move.addEventListener('change', () => moveCommand(participant, move.value));
      // Outils au bord droit du cartouche : chaque commande native (liste « Déplacer… », monture, Retirer du combat) est posée,
      // transparente, sur son signe (⋯, ♞, ✕) : rien n'est perdu et le cartouche garde sa hauteur.
      const tools = node('span', 'workspace-token-tools');
      const tool = (mark, label, control, className = '') => {
        const wrap = node('span', `workspace-token-tool ${className}`.trim());
        wrap.title = label;
        wrap.append(node('span', 'workspace-token-menu-mark', mark), control);
        tools.appendChild(wrap);
      };
      const mount = mountControl(participant, Store.listParticipants());
      if (mount) tool('♞', mount.tagName === 'SELECT' ? (mount.options[mount.selectedIndex]?.text || 'Monture') : mount.textContent, mount, participant.extensions?.v5?.mounted === true ? 'is-mounted' : '');
      tool('⋯', `Déplacer ${participant.name}…`, move);
      const remove = defeatedParticipantButton(participant, `track-remove-${participant.id}`);
      if (remove) tool('✕', `Retirer ${participant.name} du combat`, remove, 'is-remove');
      entry.style.setProperty('--tools', String(tools.childNodes.length));
      entry.append(item, tools);
      // Hors du bouton-cartouche : l'engagement en toutes lettres (lu par les lecteurs d'écran et les parcours).
      if (partnerNames.length) entry.appendChild(node('span', 'workspace-sr workspace-token-engaged', `Engagé avec : ${partnerNames.join(', ')}`));
      (zoneOf.get(participant.id) || track).appendChild(entry);
    });
    board.appendChild(track);
    column.appendChild(board);

    if (context.bench.length) {
      const bench = node('section', 'workspace-bench');
      bench.setAttribute('aria-label', 'En attente');
      bench.appendChild(rubric(`En attente (${context.bench.length})`));
      context.bench.forEach(participant => {
        const row = node('div', 'workspace-bench-item');
        const label = node('span', 'workspace-bench-label');
        label.append(node('span', 'combatant-name', participant.name), ' ', node('span', 'num workspace-muted', `PV ${hpText(participant)}`));
        const enter = button('Faire entrer', 'workspace-secondary', { 'aria-label': `Faire entrer ${participant.name}`, 'data-focus-key': `enter-${participant.id}` });
        enter.dataset.workspaceAction = 'enter-participant';
        enter.dataset.actorId = participant.id;
        enter.disabled = !callbacks.enterParticipant;
        if (!callbacks.enterParticipant) enter.title = 'Action indisponible';
        // Un capteur (extensions.sensor) reste au banc : pas de « Faire entrer ».
        if (participant.extensions?.sensor === true) row.append(label); else row.append(label, enter);
        const remove = defeatedParticipantButton(participant, `bench-remove-${participant.id}`);
        if (remove) row.appendChild(remove);
        // Rappels du participant au banc (armure inconnue du bestiaire…) : visibles avant son entrée en combat.
        const reminders = participantReminderBlock(participant);
        // Une ligne par rappel au banc : le texte entier reste au survol.
        reminders?.querySelectorAll('.actor-reminder > span').forEach(text => { text.title = text.textContent; });
        const entry = node('div', 'workspace-bench-entry');
        entry.append(row);
        if (reminders) entry.appendChild(reminders);
        bench.appendChild(entry);
      });
      board.appendChild(bench);
    }
    renderPlateauActions(context, column);
  }
  // Barre d'actions du combattant actif et formulaire de Désengagement (spec CA10-CA14).
  function renderPlateauActions(context, column) {
    const actor = context.actor;
    if (!actor || actor.zone !== 'active' || !context.started) return;
    const actions = context.actions || [], keys = actions.map(actionKey);
    const commands = {
      select: patch => {
        const { charging, ...rest } = patch;
        if (Object.keys(rest).length || charging === undefined) resolutionHandlers.select(rest);
        if (charging !== undefined) resolutionHandlers.select({ charging });
      },
      // « Autres actions » : ouvre le menu sort, prière et Test de la résolution et met le focus sur sa première entrée (G1-b).
      openOther: () => {
        const menu = play.center.querySelector('.workspace-resolution #workspace-magic-menu');
        const opener = play.center.querySelector('.workspace-resolution [data-magic-menu]');
        if (menu?.hidden) opener?.click();
        (menu?.querySelector('button:not(:disabled)') || opener)?.focus?.();
      },
      disengage: () => { state.commandForm = null; state.disengage = { actorId: actor.id }; render(); },
      rally: () => { state.disengage = null; state.commandForm = { kind: 'rally', actorId: actor.id, input: {} }; render(); },
      // La cible choisie par son cartouche est cochée d'office, si c'est un adversaire en état.
      intimidate: () => {
        const foes = Store.previewIntimidation(actor.id).foes || [], chosen = foes.find(foe => foe.id === context.target?.id) || (foes.length === 1 ? foes[0] : null);
        state.disengage = null;
        state.commandForm = { kind: 'intimidate', actorId: actor.id, input: { targetIds: chosen ? [chosen.id] : [] } };
        render();
      },
      move: () => resolutionHandlers.declareCombatMovement(),
      aim: values => resolutionHandlers.declareCombatAction('aim', values),
      // Mène au contrôle du panneau de résolution (« Viser » déclaré, puces de choix d’action).
      focus: key => {
        const target = play.center.querySelector(key === 'action' ? '.workspace-resolution [data-focus-key^="action-"], .workspace-resolution .workspace-chip' : `[data-focus-key="${key}"]`);
        for (let parent = target?.parentElement; parent; parent = parent.parentElement) if (parent.tagName === 'DETAILS') parent.open = true;
        target?.scrollIntoView?.({ block: 'center' });
        target?.focus?.();
      },
      flee: () => {
        if (isBrokenActor(actor)) {
          import('./toast.js').then(({ showToast }) => showToast('Brisé : utilisez la fuite de Brisé du panneau.', 'info'));
          return;
        }
        Promise.resolve().then(() => Store.applyFlee(actor.id)).catch(error => plateauToast('Fuite impossible', error)).finally(() => render());
      }
    };
    const rows = actionBarModel({ actor, active: context.active, actions, actionKeys: keys, previewDisengage: id => Store.previewDisengage(id), previewIntimidation: id => Store.previewIntimidation(id), turnFacts: Store.getV5TurnFacts?.(actor.id) || {}, targetId: context.target?.id ?? null, charging: state.resolution.charging === true });
    // Refonte (E4a) : actions préparées de l'acteur + « ce qu'il peut faire d'ici » dans la même barre (placée en bas par placeInZones).
    const prepared = preparedActionRows({ actor, actions, actionKeys: keys, selectedKey: state.resolution.actionKey });
    renderActionBar(column, { actor, rows, prepared, commands });
    if (state.commandForm?.actorId === actor.id) { renderCommandForm(context, column); return; }
    if (state.disengage?.actorId !== actor.id) return;
    const input = { ...state.disengage };
    delete input.actorId;
    const plan = Store.previewDisengage(actor.id, input);
    const onChange = patch => { state.disengage = { ...state.disengage, ...patch }; render(); };
    const onClose = () => { state.disengage = null; render(); };
    renderDisengageForm(column, { actor, plan, state: input, active: context.active, getObstinateStatus: id => Store.getObstinateStatus?.(id),
      onChange,
      onApply: () => Promise.resolve().then(() => Store.applyDisengage(actor.id, input)).then(() => {
        state.disengage = null;
        // Le formulaire se ferme : la distance de Fuite ! (p. 120) reste lisible dans le message, puis au journal.
        if (plan.fleeMove) import('./toast.js').then(({ showToast }) => showToast(plan.fleeMove, 'info'));
      })
        .catch(error => plateauToast('Désengagement impossible', error)).finally(() => render()),
      onClose });
    // Refonte E2b (décision 6) : encerclé ou question d'État sans réponse → case « À décider ».
    const decision = disengageDecision({ actor, plan, state: input }, { onForce: () => onChange({ force: true }), onClose,
      onAnswer: () => play.center.querySelector('.workspace-disengage select')?.focus() });
    if (decision) renderRequests.push(decision);
  }

  // « Rallier » et « Intimider » (p. 169) : même place et même fonctionnement que le Désengagement.
  function renderCommandForm(context, column) {
    const { actor } = context, { kind, input } = state.commandForm, rally = kind === 'rally';
    const plan = rally ? Store.previewRally(actor.id, input) : Store.previewIntimidation(actor.id, input);
    (rally ? renderRallyForm : renderIntimidateForm)(column, { actor, plan, state: input, active: context.active, getObstinateStatus: id => Store.getObstinateStatus?.(id),
      onChange: patch => { state.commandForm = { ...state.commandForm, input: { ...input, ...patch } }; render(); },
      onApply: () => {
        // Double clic : les boutons du formulaire sont éteints au premier clic, et la révision de l'aperçu est passée au Store.
        column.querySelectorAll('section[data-command-form] button').forEach(node => { node.disabled = true; });
        const baseRevision = plan.baseRevision ?? Store.getLocalRevision?.();
        return Promise.resolve().then(() => (rally ? Store.applyRally(actor.id, { ...input, baseRevision }) : Store.applyIntimidation(actor.id, input))).then(result => {
          if (result?.ok === false) throw refusalError(result, rally ? 'Ralliement' : 'Intimidation');
          state.commandForm = null;
          import('./toast.js').then(({ showToast }) => showToast(plan.summary, 'info'));
        }).catch(error => plateauToast(rally ? 'Ralliement impossible' : 'Intimidation impossible', error)).finally(() => render());
      },
      onClose: () => { state.commandForm = null; render(); } });
  }

  // Bloc des rappels portés par un participant (Fait / Ignorer) ; null sans rappel. Partagé par le banc et la fiche du personnage actif.
  function participantReminderBlock(participant) {
    const reminders = buildParticipantReminders(tag => node(tag, ''), Store.getParticipantReminders?.(participant.id));
    if (!reminders) return null;
    reminders.addEventListener('click', event => {
      const decision = event.target?.dataset?.decision, reminderId = event.target?.closest?.('.actor-reminder')?.dataset?.reminderId;
      if (!decision || !reminderId) return;
      event.preventDefault();
      Promise.resolve(Store.resolveParticipantReminder(participant.id, reminderId, decision)).finally(() => render());
    });
    return reminders;
  }

  // Commandes des anciennes cartes (card.js) rebranchées sur la fiche : Peur/Terreur « Au contact ou à la vue » et familiers. Mêmes blocs, mêmes appels au Store.
  function creatureCommandBlocks(participant) {
    const observe = (result, label) => Promise.resolve(result).then(value => { if (value === false || value?.ok === false) throw refusalError(value, label); return value; })
      .catch(error => import('./toast.js').then(({ showToast }) => showToast(contextMessage(`${label} impossible`, error, 'réessayez.'), 'error'))).finally(() => render());
    const toast = (message, type = 'error') => import('./toast.js').then(({ showToast }) => showToast(message, type));
    const make = tag => document.createElement(tag), id = participant.id, blocks = [];
    const psychology = buildPsychologyBlock(make, participant, Store.listParticipants());
    if (psychology) {
      psychology.addEventListener('click', event => {
        if (!event.target.matches?.('.btn-creature-psychology')) return;
        event.preventDefault();
        const { targetId } = readPsychologyInputs(psychology), kind = event.target.dataset.psychology;
        observe(Store.applyCreaturePsychology(id, kind, { targetId }), kind === 'fear' ? 'Peur' : 'Terreur');
      });
      blocks.push(psychology);
    }
    const familiar = buildFamiliarBlock(make, participant, Store.listParticipants());
    if (familiar) {
      familiar.addEventListener('click', event => {
        const clicked = event.target;
        if (clicked.matches?.('.btn-create-familiar')) {
          event.preventDefault();
          const input = readFamiliarInputs(familiar);
          if (!input.familiarId) { toast('Création de familier : choisissez le familier.'); return; }
          observe(Store.createFamiliar(id, input.familiarId, input), 'Création de familier');
        } else if (clicked.matches?.('.btn-familiar-range')) {
          event.preventDefault();
          observe(Store.setFamiliarRange(id, clicked.dataset.linkId, clicked.dataset.inRange !== 'true'), 'Portée du familier');
        } else if (clicked.matches?.('.btn-familiar-death')) {
          event.preventDefault();
          observe(Store.resolveFamiliarDeath(id, clicked.dataset.familiarId, readFamiliarDeathInputs(familiar)), 'Mort du familier');
        } else if (clicked.matches?.('.btn-unlink-familiar')) {
          event.preventDefault();
          observe(Store.unlinkFamiliar(id, clicked.dataset.linkId), 'Lien de familier');
        }
      });
      blocks.push(familiar);
    }
    // Recette G-BES-4/5 : Régénération, têtes, palanquin du Slann, Nuée et Venin, comme sur l'ancienne carte de combat.
    const regeneration = buildRegenerationBlock(make, participant);
    if (regeneration) {
      regeneration.addEventListener('click', event => {
        if (!event.target.matches?.('.btn-regeneration')) return;
        event.preventDefault();
        const { roll, fireWounds, fireCriticalIds } = readRegenerationInputs(regeneration);
        if (!Number.isInteger(roll) || roll < 1 || roll > 10) { toast('Régénération : saisissez le d10 (1 à 10).'); return; }
        observe(Store.applyRegeneration(id, roll, { fireWounds, fireCriticalIds }), 'Régénération');
      });
      blocks.push(regeneration);
    }
    const heads = buildHeadsBlock(make, participant);
    if (heads) {
      heads.addEventListener('click', event => {
        if (!event.target.matches?.('.btn-head')) return;
        event.preventDefault();
        observe(Store.setHeadState(id, event.target.dataset.headId, nextHeadState(event.target.dataset.state)), 'Tête');
      });
      blocks.push(heads);
    }
    const slann = buildSlannBlock(make, participant);
    if (slann) {
      slann.addEventListener('click', event => {
        if (event.target.matches?.('.btn-slann-aboard')) {
          event.preventDefault();
          observe(Store.setSlannAboard(id, event.target.dataset.aboard !== 'true'), 'Palanquin');
        } else if (event.target.matches?.('.btn-slann-contemplation')) {
          event.preventDefault();
          const { sl, success } = readSlannInputs(slann);
          observe(Store.applySlannContemplation(id, sl, { success }), 'Contemplation');
        }
      });
      blocks.push(slann);
    }
    const creatureStates = buildCreatureStatesBlock(make, participant, Store.listParticipants());
    if (creatureStates) {
      creatureStates.addEventListener('click', event => {
        if (event.target.matches?.('.btn-swarm-end-round')) {
          event.preventDefault();
          observe(Store.applySwarmEndOfRound(id, readCreatureStatesInputs(creatureStates).engagedIds), 'Nuée');
        } else if (event.target.matches?.('.btn-creature-venom')) {
          event.preventDefault();
          observe(Store.applyCreatureVenom(id, readCreatureStatesInputs(creatureStates).venomTargetId), 'Venin');
        }
      });
      blocks.push(creatureStates);
    }
    // Traits calculés (traits-calculs L6) : marqueurs, Rencontre et boutons ; chaque appel au Store est tolérant (`Store.methode?.()`).
    const traitStatus = buildTraitStatusBlock(make, participant);
    if (traitStatus) blocks.push(traitStatus);
    const preview = state.resolution?.preview;
    const lastWounds = preview?.input?.actor?.id === id && preview.damage ? previewHpLoss(preview) : null;
    const encounter = buildEncounterBlock(make, participant, Store.listParticipants(), { lastWounds });
    if (encounter) {
      bindEncounterBlock(encounter, { Store, participant, refresh: () => render(), notify: (message, tone) => toast(message, tone),
        ask: (result, retry) => { if (fullSheet) closeFullSheet(); return openV5EffectInputDialog(traitDiceDialog(result, retry)); } });
      blocks.push(encounter);
    }
    return blocks;
  }
  // Demande de dé d'une commande de Trait (`requires-input`) : fenêtre des effets, puis la commande rejouée avec les réponses.
  function traitDiceDialog(result, retry) {
    return { pending: { ...result, inputs: {}, baseRevision: Store.getLocalRevision?.() }, title: 'Résoudre la demande de dé',
      getCurrentRevision: () => Store.getLocalRevision?.(),
      submit: async (inputs, baseRevision) => {
        const next = await retry(inputs);
        // Seconde demande (dégâts après une Esquive ratée) : même révision que la première, rien n'a encore été écrit.
        if (next?.status === 'requires-input') return { ...next, baseRevision };
        return next?.ok === false ? { ...next, error: userError(next.message || 'Commande refusée.') } : next;
      } };
  }

  const isHomunculusParticipant = participant => familiarOfOf(participant)?.system === 'homunculus';

  function renderStateForm(participant) {
    const form = node('div', 'workspace-state-form');
    form.setAttribute('role', 'group');
    form.setAttribute('aria-label', `Ajouter un état à ${participant.name}`);
    const draft = state.stateForm;
    const name = document.createElement('select');
    name.setAttribute('aria-label', 'État');
    name.dataset.focusKey = 'state-form-name';
    STATE_NAMES.forEach(value => name.appendChild(new Option(value, value)));
    name.value = draft.name;
    name.addEventListener('change', () => { draft.name = name.value; });
    const level = document.createElement('input');
    level.type = 'number';
    level.min = '1';
    level.value = draft.level;
    level.setAttribute('aria-label', 'Niveau');
    level.dataset.focusKey = 'state-form-level';
    level.addEventListener('input', () => { draft.level = level.value; });
    const expiry = node('label', 'workspace-type', 'Échéance');
    const phase = document.createElement('select');
    phase.setAttribute('aria-label', 'Phase d’expiration');
    phase.dataset.focusKey='state-form-expiry-phase';
    phase.append(new Option('Permanent', ''),new Option('Début du Tour', 'startOfTurn'),new Option('Fin du Tour', 'endOfTurn'),new Option('Fin du Round', 'endOfRound'));
    phase.value=draft.expiryPhase||'';
    phase.addEventListener('change',()=>{
      draft.expiryPhase=phase.value;
      render('state-form-expiry-phase');
    });
    expiry.append(phase);
    const expirationFields = node('div','workspace-state-expiration');
    if(draft.expiryPhase) {
      const roundLabel=node('label','workspace-type','À partir du Round');
      const round=document.createElement('input');
      round.type='number';
      round.min='1';
      round.step='1';
      round.value=draft.expiryRound;
      round.setAttribute('aria-label','Round d’expiration');
      round.dataset.focusKey='state-form-expiry-round';
      round.addEventListener('input',()=>{draft.expiryRound=round.value;});
      roundLabel.append(round);
      expirationFields.append(roundLabel);
      if(draft.expiryPhase!=='endOfRound') {
        const actorLabel=node('label','workspace-type','Tour de');
        const actor=document.createElement('select');
        actor.setAttribute('aria-label','Acteur du Tour d’expiration');
        actor.dataset.focusKey='state-form-expiry-actor';
        readParticipants(Store).forEach(item=>actor.append(new Option(item.name,item.id)));
        actor.value=draft.expiryActorId||participant.id;
        actor.addEventListener('change',()=>{draft.expiryActorId=actor.value;});
        actorLabel.append(actor);
        expirationFields.append(actorLabel);
      }
      expirationFields.append(node('p','workspace-muted','L’effet expire lors du prochain passage à cette phase, à partir du Round indiqué.'));
    }
    const author=readParticipants(Store).find(item=>item.id===readCombat(Store).currentActorId)||participant;
    expirationFields.append(node('p','workspace-muted',`Auteur : ${author.name} · Cible : ${participant.name}`));
    // Un homoncule ne subit Hémorragique, Exténué, Empoisonné ou une maladie que d'une source magique.
    const magical = document.createElement('input');
    magical.type = 'checkbox';
    magical.checked = draft.magical === true;
    magical.dataset.focusKey = 'state-form-magical';
    magical.addEventListener('change', () => { draft.magical = magical.checked; });
    const magicalLabel = node('label', 'workspace-type', 'Source magique ');
    magicalLabel.appendChild(magical);
    const add = button('Ajouter', 'workspace-secondary', { 'data-focus-key': 'state-form-add' });
    add.dataset.workspaceAction = 'add-state';
    add.dataset.actorId = participant.id;
    const cancel = button('Annuler', 'workspace-ghost', { 'aria-label': 'Annuler l’ajout d’état', 'data-focus-key': 'state-form-cancel' });
    cancel.dataset.workspaceAction = 'cancel-state';
    if (draft.error) {
      const alert = node('p', 'workspace-field-error', draft.error);
      alert.setAttribute('role', 'alert');
      form.appendChild(alert);
    }
    form.append(name, level, expiry, expirationFields, ...(isHomunculusParticipant(participant) ? [magicalLabel] : []), add, cancel);
    return form;
  }

  function canRemoveDefeated(participant) {
    return participant && Number(participant.hp) <= 0 && participant.kind !== 'PJ' && participantCamp(participant) !== 'pj';
  }

  function defeatedParticipantButton(participant, focusKey) {
    if (!canRemoveDefeated(participant)) return null;
    const remove = button('Retirer du combat', 'workspace-secondary danger', { 'aria-label': `Retirer ${participant.name} du combat`, 'data-focus-key': focusKey });
    remove.dataset.workspaceAction = 'remove-participant';
    remove.dataset.actorId = participant.id;
    remove.disabled = !callbacks.removeParticipant;
    return remove;
  }

  // ==========================================================================================================
  // Refonte E3 · fiches compactes, menu ⋯ et panneau « Fiche complète ».
  // La fiche de la zone `acteur` et celle de la zone `droite` tiennent dans leur zone : identité, PV ±, caractéristiques,
  // PA, Élan, Chance et Destin (PJ), monture, États. Tout le reste (compétences, talents, équipement, sorts et prières,
  // rappels, blocs de créature, familier, psychologie…) est dans le panneau superposé « Fiche complète », que le menu ⋯
  // et les pastilles de la fiche ouvrent. Menu, panneau et formulaire d'état vivent dans la couche `.workspace-sheet-layer`
  // (reconstruite après chaque rendu par syncSheetLayer, appelée par placeInZones) : ils ne font défiler aucune zone.
  // ==========================================================================================================
  const PA_CELLS = [['T', 'head', 'Tête', 'head'], ['C', 'body', 'Corps', 'body'], ['BD', 'rightArm', 'Bras droit', 'arm-right'], ['BG', 'leftArm', 'Bras gauche', 'arm-left'], ['JD', 'rightLeg', 'Jambe droite', 'leg-right'], ['JG', 'leftLeg', 'Jambe gauche', 'leg-left']];
  const PA_COARSE = { head: 'head', body: 'body', rightArm: 'arms', leftArm: 'arms', rightLeg: 'legs', leftLeg: 'legs' };
  function paRow(participant, hit) {
    const precise = displayedArmorLocations(participant), coarse = participant.armor || {};
    const hitZone = hit?.location ? locationZone(hit.location) : null;
    const row = node('div', 'workspace-sheet-pa');
    row.setAttribute('role', 'group');
    row.setAttribute('aria-label', `Points d’armure de ${participant.name}`);
    row.appendChild(node('span', 'workspace-sheet-pa-label', 'PA'));
    for (const [letter, key, label, zone] of PA_CELLS) {
      const raw = precise ? precise[key] : coarse[PA_COARSE[key]];
      // G5-e : valeur nominale d'une pièce Partielle marquée « * », la règle en infobulle.
      const note = raw !== null ? precise?.conditional?.[key] : null;
      const shown = raw === null ? '?' : `${Number.isFinite(Number(raw)) ? String(Number(raw)) : '0'}${note ? '*' : ''}`;
      const cell = node('span', `workspace-sheet-pa-cell num${zone === hitZone ? ' is-hit' : ''}${note ? ' is-conditional' : ''}`);
      cell.title = `${label} : PA ${shown}${note ? ` (${note})` : ''}${zone === hitZone ? ' (zone touchée)' : ''}`;
      cell.dataset.paZone = zone;
      cell.append(node('small', '', letter), shown);
      row.appendChild(cell);
    }
    return row;
  }

  const closeSheetMenu = () => { sheetMenu = null; render(); };
  const closeFullSheet = () => {
    const id = fullSheet?.id;
    fullSheet = null;
    render();
    refs.play.querySelector(`[data-sheet-menu-button][data-menu-owner^="${id}:"]`)?.focus();
  };
  const openFullSheet = (participant, section = null, role = 'actor') => {
    sheetMenu = null;
    fullSheet = { id: participant.id, section, role, focus: true };
    if (section === 'magic') setFicheTab(participant.id, 'magic');
    render();
  };

  // Menu ⋯ : retrait, sans monture, renommer, changer de camp, fiche complète, sorts et prières.
  function renderSheetMenu(participant) {
    const key = sheetMenu.key, role = key.endsWith(':cible') ? 'target' : 'actor';
    const menu = node('div', 'workspace-sheet-menu');
    menu.setAttribute('role', 'menu');
    menu.setAttribute('aria-label', `Actions sur ${participant.name}`);
    menu.dataset.sheetMenu = '';
    const item = (label, handler, { disabled = false, title = '', className = '' } = {}) => {
      const entry = button(label, `workspace-sheet-menu-item ${className}`.trim(), { role: 'menuitem' });
      entry.disabled = disabled;
      if (title) entry.title = title;
      entry.addEventListener('click', event => { event.preventDefault(); if (!entry.disabled) handler(entry); });
      return entry;
    };
    const separator = () => { const line = node('div', 'workspace-sheet-menu-sep'); line.setAttribute('role', 'separator'); return line; };
    if (sheetMenu.view === 'camp') {
      const current = participantCamp(participant);
      menu.append(node('div', 'workspace-sheet-menu-title', `Camp de ${participant.name}`));
      for (const [value, label] of Object.entries(CAMP_LABELS)) {
        menu.appendChild(item(`${value === current ? '✓ ' : ''}${label}`, async entry => {
          entry.disabled = true;
          try {
            if (value !== current) {
              // Même écriture que la feuille « Modifier » : « neutre » est marqué explicite sur un PJ (C24).
              const live = readParticipants(Store).find(row => row.id === participant.id) || participant;
              const result = await Store.updateParticipant(participant.id, { camp: value, extensions: { ...(live.extensions || {}), campExplicit: value === 'neutre' } });
              if (result === false || result?.ok === false) throw new Error(result?.error || 'Camp non enregistré.');
            }
            closeSheetMenu();
          } catch (cause) { entry.disabled = false; plateauToast('Camp non modifié', cause); }
        }));
      }
      menu.append(separator(), item('← Retour', () => { sheetMenu = { ...sheetMenu, view: 'main', focus: true }; render(); }));
      return menu;
    }
    if (callbacks.removeParticipant) {
      menu.appendChild(item('Retirer du combat…', entry => {
        entry.disabled = true;
        // Refonte E2b : la confirmation n'est plus modale ; le menu (et son voile) se ferme avant qu'elle s'ouvre.
        sheetMenu = null;
        render();
        Promise.resolve(callbacks.removeParticipant(participant.id, { confirm: true })).then(() => render(), () => render());
      }, { className: 'is-danger workspace-sheet-remove', title: 'Retirer de la rencontre (confirmation, avec ou sans sa monture, annulable)' }));
    }
    const declared = declaredMountOf(participant);
    if (declared) {
      const absent = mountAbsentOf(participant);
      menu.appendChild(item(absent ? `Remettre la monture (${declared.name})` : 'Sans monture pour cette rencontre', entry => {
        entry.disabled = true;
        sheetMenu = null;
        Promise.resolve().then(() => Store.setMountAbsent(participant.id, !absent))
          .then(result => { if (result?.ok === false) throw Object.assign(new Error(result.message), { userFacing: true }); })
          .catch(error => plateauToast('Monture non modifiée', error)).finally(() => render());
      }, { title: absent ? `Faire revenir ${declared.name} dans la rencontre (en attente)` : `Laisser ${declared.name} hors de la rencontre : sa monture quitte le combat et la carte` }));
    }
    menu.appendChild(item('Renommer', () => { sheetMenu = null; renamingSheet = key; render(); },
      participant.kind === 'PJ' ? { disabled: true, title: 'Le nom d’un PJ vient de sa fiche' } : { title: 'Renommer pour cette rencontre (le pion suit, le bestiaire ne change pas)' }));
    menu.appendChild(item('Changer de camp', () => { sheetMenu = { ...sheetMenu, view: 'camp', focus: true }; render(); }));
    menu.append(separator(),
      item('Fiche complète', () => openFullSheet(participant, null, role), { title: 'Compétences, talents, équipement, rappels, blocs de créature…' }),
      item('Sorts et prières', () => openFullSheet(participant, 'magic', role)),
      item('Modifier…', () => { sheetMenu = null; render(); refs.play.querySelector(`[data-menu-owner="${key}"]`)?.focus(); callbacks.editParticipant?.(participant.id); }, { disabled: !callbacks.editParticipant || state.actionBusy, title: 'Feuille « Modifier » : nom, PV, initiative, zone, camp, monture, armes, états, actions' }));
    return menu;
  }

  // Fenêtre redimensionnée (tablette tournée, fenêtre réduite) : le formulaire d'état et le menu ⋯ ouverts, placés en
  // position fixe à l'ouverture, reviennent près de leur ancre au lieu de rester hors de la fenêtre.
  // Clavier virtuel d'une tablette ou d'un téléphone : seule la hauteur baisse pendant une saisie dans la couche ; la
  // fenêtre ne bouge que si le champ en saisie sort de la hauteur visible, et juste de ce qu'il faut (sinon elle sauterait
  // sous les doigts du MJ). Une rotation change la largeur. Écran Jouer masqué : rien à mesurer, le prochain rendu replace.
  let lastViewWidth = pressDocument.defaultView?.innerWidth;
  function placeSheetLayer() {
    const layer = refs.play.querySelector(':scope > .workspace-sheet-layer');
    const width = pressDocument.defaultView.innerWidth, sameWidth = width === lastViewWidth;
    lastViewWidth = width;
    if (!layer || refs.play.hidden) return;
    const active = pressDocument.activeElement;
    const typing = layer.contains(active) && active.matches?.('input, textarea, select, [contenteditable="true"]');
    if (sameWidth && typing) {
      const holder = [...layer.children].find(child => child.contains(active));
      if (holder) keepFieldInView(holder, active);
      return;
    }
    const popover = layer.querySelector(':scope > .workspace-state-popover');
    if (popover && state.stateForm) placeNear(popover, refs.play.querySelector(`[data-focus-key="state-add-${state.stateForm.participantId}"]`), { align: 'start' });
    const menu = layer.querySelector(':scope > .workspace-sheet-menu');
    if (menu && sheetMenu) placeNear(menu, refs.play.querySelector(`[data-sheet-menu-button][data-menu-owner="${sheetMenu.key}"]`));
  }
  pressDocument.defaultView?.addEventListener('resize', placeSheetLayer);

  // Décale verticalement un élément `position: fixed` du strict nécessaire pour que le champ reste dans la hauteur visible.
  function keepFieldInView(element, field) {
    const height = pressDocument.defaultView.innerHeight;
    const box = field.getBoundingClientRect(), top = element.getBoundingClientRect().top;
    const shift = box.bottom > height - 8 ? height - 8 - box.bottom : box.top < 8 ? 8 - box.top : 0;
    if (shift) element.style.top = `${top + shift}px`;
  }

  // Place un élément `position: fixed` près de son ancre sans dépasser la fenêtre (retourné au-dessus si le bas manque).
  // Ancre absente ou masquée (son rectangle vaut 0, 0) : l'élément déjà placé garde sa place, ramenée dans la fenêtre ;
  // sinon il se centre. Il ne se colle plus en (8, 8).
  function placeNear(element, anchor, { align = 'end', gap = 4 } = {}) {
    const box = anchor?.getClientRects?.().length ? anchor.getBoundingClientRect() : null;
    const view = { width: pressDocument.defaultView.innerWidth, height: pressDocument.defaultView.innerHeight };
    const size = element.getBoundingClientRect();
    const placed = !box && element.style.left !== '' && element.style.top !== '';
    const left = box ? (align === 'end' ? box.right - size.width : box.left) : placed ? size.left : (view.width - size.width) / 2;
    let top = box ? box.bottom + gap : placed ? size.top : (view.height - size.height) / 2;
    if (box && top + size.height > view.height - 8) top = Math.max(8, box.top - size.height - gap);
    element.style.left = `${Math.max(8, Math.min(left, view.width - size.width - 8))}px`;
    element.style.top = `${Math.max(8, Math.min(top, view.height - size.height - 8))}px`;
  }

  // Armure portée pour cette rencontre seulement : la fiche n'est pas modifiée.
  function armourWornBlock(participant) {
    const armourPieces = (participant.equipment || []).filter(item => item?.kind === 'armour');
    const damagedWeapons = (participant.equipment || []).filter(item => item?.kind === 'weapon' && Number(item.extensions?.v5?.damage) > 0);
    if (!armourPieces.length && !damagedWeapons.length) return null;
    const worn = node('div', 'workspace-armour-worn');
    if (armourPieces.length) worn.appendChild(rubric('Armure portée', 'p'));
    const error = node('p', 'workspace-error');
    for (const item of armourPieces) {
      const label = node('label', 'workspace-type'), check = document.createElement('input');
      check.type = 'checkbox';
      check.checked = isArmourWorn(participant, item);
      check.dataset.focusKey = `armour-worn-${participant.id}-${item.id}`;
      const zones = (item.locations || []).map(id => HIT_LOCATIONS.find(row => row.id === id)?.label || id).join(', ');
      check.setAttribute('aria-label', `${item.name} porté par ${participant.name}`);
      check.addEventListener('change', async () => {
        check.disabled = true;
        error.textContent = '';
        try {
          const fresh = readParticipants(Store).find(row => row.id === participant.id) || participant;
          const result = await Store.updateParticipant(fresh.id, { extensions: extensionsWithArmourWorn(fresh, item.id, check.checked) });
          if (result === false || result?.ok === false) throw new Error(result?.error || 'Armure non enregistrée.');
          render();
        } catch (cause) {
          error.textContent = userMessage(cause, 'Armure non enregistrée.');
          check.checked = !check.checked;
          check.disabled = false;
        }
      });
      label.append(check, ` ${item.name}${zones ? ` (${zones})` : ''}${Number.isInteger(item.ap) ? ` · PA ${item.ap}` : ''}`);
      worn.appendChild(label);
    }
    // Arme abîmée (V5 p. 164) : −1 Dégât par point ; la réparation se joue à la table (p. 153), le MJ la constate ici.
    for (const item of damagedWeapons) {
      const wear = Number(item.extensions.v5.damage), row = node('p', 'workspace-type', `${item.name} abîmée : −${wear} aux Dégâts `);
      const repair = node('button', 'workspace-secondary', 'Réparée');
      repair.type = 'button';
      repair.dataset.focusKey = `weapon-repair-${participant.id}-${item.id}`;
      repair.setAttribute('aria-label', `${item.name} de ${participant.name} réparée`);
      repair.addEventListener('click', async () => {
        repair.disabled = true;
        error.textContent = '';
        try {
          const fresh = readParticipants(Store).find(entry => entry.id === participant.id) || participant;
          const result = await Store.updateParticipant(fresh.id, { equipment: equipmentWithWeaponRepaired(fresh, item.id) });
          if (result === false || result?.ok === false) throw new Error(result?.error || 'Réparation non enregistrée.');
          render();
        } catch (cause) { error.textContent = userMessage(cause, 'Réparation non enregistrée.'); repair.disabled = false; }
      });
      row.append(repair);
      worn.appendChild(row);
    }
    worn.appendChild(error);
    return worn;
  }

  // Sorts et prières d'un PNJ pour cette rencontre (le profil n'est pas modifié) ; ceux d'un PJ viennent de sa fiche.
  function magicListBlock(participant) {
    if (participant.extensions?.ficheId || participant.ficheSnapshot) return null;
    const magic = node('details', 'workspace-magic-list');
    magic.open = magicListOpen.has(participant.id) || fullSheet?.section === 'magic';
    magic.addEventListener('toggle', () => { if (magic.open) magicListOpen.add(participant.id); else magicListOpen.delete(participant.id); });
    const count = (participant.spells?.length || 0) + (participant.prayers?.length || 0);
    magic.appendChild(node('summary', 'workspace-rubric', `Sorts et prières${count ? ` (${count})` : ' · tout le catalogue'}`));
    const error = node('p', 'workspace-error'), holder = node('div', '');
    magic.append(holder, error);
    createMagicListPicker({ container: holder, subject: participant, onChange: async value => {
      error.textContent = '';
      try {
        const result = await Store.updateParticipant(participant.id, value);
        if (result === false || result?.ok === false) throw new Error(result?.error || 'Liste non enregistrée.');
        render();
      } catch (cause) { error.textContent = userMessage(cause, 'Liste non enregistrée.'); }
    } });
    return magic;
  }

  function criticalWoundsBlock(participant) {
    const criticals = participant.extensions?.v5?.criticalWounds || [];
    if (!criticals.length) return null;
    const registry = node('div', 'workspace-critical-wounds');
    registry.appendChild(rubric('Blessures Critiques', 'p'));
    for (const critical of criticals) {
      const row = node('div', 'workspace-inline-actions');
      row.appendChild(node('span', '', `${critical.name || 'Blessure Critique'} · ${critical.location || 'Localisation inconnue'} · Round ${critical.round ?? '?'}`));
      const heal = button('Guérir', 'workspace-secondary', { 'aria-label': `Guérir ${critical.name || 'Blessure Critique'} de ${participant.name}` });
      heal.dataset.workspaceAction = 'heal-critical';
      heal.dataset.actorId = participant.id;
      heal.dataset.criticalId = critical.id;
      heal.disabled = !callbacks.healCriticalWound;
      row.appendChild(heal);
      registry.appendChild(row);
    }
    return registry;
  }

  // Panneau superposé « Fiche complète » : tout ce que la fiche compacte ne montre pas, rien n'est perdu.
  function renderFullSheet(participant) {
    const hitPreview = state.resolution.preview;
    const hit = hitPreview && !hitPreview.choiceRequired && hitPreview.targetId === participant.id ? hitPreview : null;
    const backdrop = node('div', 'workspace-fullsheet-backdrop');
    backdrop.addEventListener('click', event => { if (event.target === backdrop) closeFullSheet(); });
    const panel = node('section', 'workspace-fullsheet');
    panel.setAttribute('role', 'dialog');
    panel.setAttribute('aria-modal', 'true');
    panel.setAttribute('aria-label', `Fiche complète de ${participant.name}`);
    panel.dataset.detailsOwner = `participant:${participant.id}`;
    const head = node('div', 'workspace-fullsheet-head');
    head.append(node('h2', 'workspace-fullsheet-title', participant.name), node('span', `workspace-camp is-${participantCamp(participant)}`, CAMP_LABELS[participantCamp(participant)]),
      node('span', 'workspace-muted', `${participant.kind || ''} · ${hpText(participant)} PV`));
    const edit = button('Modifier…', 'workspace-secondary', { 'aria-label': `Modifier ${participant.name}`, 'data-focus-key': `edit-${participant.id}` });
    edit.dataset.workspaceAction = 'edit-participant';
    edit.dataset.actorId = participant.id;
    edit.disabled = state.actionBusy || !callbacks.editParticipant;
    const close = button('Fermer', 'workspace-secondary workspace-fullsheet-close', { 'data-focus-key': 'fullsheet-close' });
    close.addEventListener('click', event => { event.preventDefault(); closeFullSheet(); });
    head.append(edit, close);
    const body = node('div', 'workspace-fullsheet-body');
    const section = (key, ...children) => {
      const kids = children.filter(Boolean);
      if (!kids.length) return null;
      const block = node('div', 'workspace-fullsheet-section');
      block.dataset.fullsheetSection = key;
      block.append(...kids);
      return block;
    };
    const stateAuthors = normalizeEffects(participant.states).filter(item => item.authorId || item.v5Timing?.authorId).map(item => {
      const authorId = item.authorId || item.v5Timing.authorId;
      const author = readParticipants(Store).find(row => row.id === authorId);
      return node('p', 'workspace-muted', `${stateLabel(item)} · Auteur : ${author?.name || authorId} · Cible : ${participant.name}`);
    });
    const equipment = equipmentChips(participant, fullSheet?.role || 'actor', readParticipants(Store));
    const traits = creatureCommandBlocks(participant);
    const reminders = participantReminderBlock(participant);
    body.append(...[
      section('body', renderSilhouette({ armor: participant.armor, armorLocations: displayedArmorLocations(participant), location: hit?.location || null, name: participant.name }), armourWornBlock(participant)),
      section('states', stateAuthors.length ? rubric('États : origine', 'p') : null, ...stateAuthors),
      section('reminders', reminders ? rubric('Rappels', 'p') : null, reminders),
      section('traits', traits.length ? rubric('Traits et créature', 'p') : null, ...traits),
      section('equipment', equipment ? rubric('Équipement en jeu', 'p') : null, equipment),
      section('criticals', criticalWoundsBlock(participant)),
      section('magic', magicListBlock(participant)),
      section('fiche', renderFicheDetails(participant, { embedded: true }))
    ].filter(Boolean));
    panel.append(head, body);
    backdrop.appendChild(panel);
    return backdrop;
  }

  // Couche des fiches : menu ⋯, formulaire d'état et fiche complète, au-dessus des zones (position fixe).
  function sheetLayer() {
    let layer = refs.play.querySelector(':scope > .workspace-sheet-layer');
    if (!layer) { layer = node('div', 'workspace-sheet-layer'); refs.play.appendChild(layer); }
    return layer;
  }
  function syncSheetLayer() {
    const layer = sheetLayer();
    // Un rendu garde le défilement de la fiche complète déjà ouverte.
    const shown = layer.querySelector('.workspace-fullsheet');
    const kept = shown ? { owner: shown.dataset.detailsOwner, top: shown.querySelector('.workspace-fullsheet-body')?.scrollTop || 0 } : null;
    layer.replaceChildren();
    const people = readParticipants(Store);
    if (sheetMenu && !people.some(row => row.id === sheetMenu.id)) sheetMenu = null;
    if (fullSheet && !people.some(row => row.id === fullSheet.id)) fullSheet = null;
    if (state.stateForm && !people.some(row => row.id === state.stateForm.participantId)) state.stateForm = null;
    // Le participant reste en rencontre mais sa fiche n'est plus à l'écran (ni acteur ni cible) : plus d'ancre, le
    // formulaire d'état et le menu ⋯ se ferment au lieu de flotter seuls.
    const stateAnchor = state.stateForm && refs.play.querySelector(`[data-focus-key="state-add-${state.stateForm.participantId}"]`);
    if (state.stateForm && !stateAnchor) state.stateForm = null;
    const menuAnchor = sheetMenu && refs.play.querySelector(`[data-sheet-menu-button][data-menu-owner="${sheetMenu.key}"]`);
    if (sheetMenu && !menuAnchor) sheetMenu = null;
    if (state.stateForm) {
      const owner = people.find(row => row.id === state.stateForm.participantId);
      const popover = node('div', 'workspace-state-popover');
      popover.append(renderStateForm(owner));
      layer.appendChild(popover);
      placeNear(popover, stateAnchor, { align: 'start' });
    }
    if (fullSheet) {
      const owner = people.find(row => row.id === fullSheet.id);
      const overlay = renderFullSheet(owner);
      layer.appendChild(overlay);
      if (!fullSheet.focus && kept?.owner === `participant:${owner.id}`) overlay.querySelector('.workspace-fullsheet-body').scrollTop = kept.top;
      else if (fullSheet.section) overlay.querySelector(`[data-fullsheet-section="${fullSheet.section}"]`)?.scrollIntoView?.({ block: 'nearest' });
      if (fullSheet.focus) { fullSheet.focus = false; overlay.querySelector('.workspace-fullsheet-close')?.focus(); }
    }
    if (sheetMenu) {
      const owner = people.find(row => row.id === sheetMenu.id);
      const scrim = node('div', 'workspace-sheet-menu-scrim');
      scrim.addEventListener('click', () => closeSheetMenu());
      const menu = renderSheetMenu(owner);
      layer.append(scrim, menu);
      placeNear(menu, menuAnchor);
      if (sheetMenu.focus) { sheetMenu.focus = false; menu.querySelector('[role="menuitem"]:not(:disabled)')?.focus(); }
    }
  }

  // Pastilles de la fiche compacte qui renvoient à une section de la fiche complète (ce qui demande une décision ou un clic).
  const moreChip = (participant, key, label, count, role) => {
    const chip = button(`${label}${count > 1 ? ` ${count}` : ''}`, 'workspace-sheet-chip is-attention', { 'data-focus-key': `sheet-more-${key}-${participant.id}`, title: `${label} : ouvre la fiche complète` });
    chip.addEventListener('click', event => { event.preventDefault(); openFullSheet(participant, key, role); });
    return chip;
  };

  function renderSheet(participant, role, context) {
    const isTarget = role === 'target';
    const sheet = node('article', `workspace-actor-sheet workspace-card workspace-sheet-${role}`);
    sheet.dataset.sheetRole = role;
    const actorLabel = !context.started ? 'Personnage actif' : participant?.id === context.turnActor?.id ? 'Au tour de' : 'Agit hors tour';
    const roleLabel = rubric(isTarget ? 'Cible' : actorLabel, 'p');
    if (!participant) {
      sheet.classList.add('is-empty');
      sheet.append(roleLabel, node('p', 'workspace-muted', isTarget
        ? 'Aucune cible : choisissez-la sous « Cible » dans Résolution.'
        : 'Aucun combattant en jeu.'));
      return sheet;
    }
    sheet.dataset.actorId = participant.id;
    sheet.dataset.detailsOwner = `participant:${participant.id}`;
    const preview = state.resolution.preview;
    const hit = isTarget && preview && !preview.choiceRequired && preview.targetId === participant.id ? preview : null;

    // Identité : rôle, nom (renommable pour la rencontre), camp, menu ⋯.
    const heading = node('div', 'workspace-sheet-heading');
    const identity = node('div', 'workspace-sheet-identity');
    identity.append(roleLabel);
    const nameRow = node('div', 'workspace-sheet-name-row');
    const renameKey = `${participant.id}:${isTarget ? 'cible' : 'acteur'}`;
    if (participant.kind !== 'PJ' && renamingSheet === renameKey) {
      const input = document.createElement('input');
      input.type = 'text';
      input.value = participant.name || '';
      input.maxLength = 80;
      input.className = 'workspace-sheet-name-input';
      input.dataset.focusKey = `rename-${renameKey}`;
      input.setAttribute('aria-label', `Nouveau nom de ${participant.name}`);
      const error = node('span', 'workspace-error');
      let done = false;
      const finish = async save => {
        if (done) return;
        const name = input.value.trim().replace(/\s+/g, ' ');
        if (save && !name) { error.textContent = 'Le nom ne peut pas être vide.'; input.focus(); return; }
        done = true;
        if (save && name !== participant.name) {
          try {
            const result = await Store.updateParticipant(participant.id, { name });
            if (result === false || result?.ok === false) throw new Error(result?.error || 'Nom non enregistré.');
          } catch (cause) {
            // La saisie reste ouverte, avec le message : rien n'est perdu.
            done = false;
            error.textContent = userMessage(cause, 'Nom non enregistré.');
            return;
          }
        }
        renamingSheet = null;
        render();
      };
      input.addEventListener('keydown', event => {
        if (event.key === 'Enter') { event.preventDefault(); finish(true); }
        else if (event.key === 'Escape') { event.preventDefault(); finish(false); }
      });
      input.addEventListener('blur', () => finish(true));
      nameRow.append(input, error);
      queueMicrotask(() => { if (input.isConnected && document.activeElement !== input) { input.focus(); input.select(); } });
    } else {
      nameRow.appendChild(node('h2', 'workspace-sheet-name combatant-name', participant.name));
    }
    nameRow.appendChild(campChip(participant, context.camp));
    identity.appendChild(nameRow);
    const menuButton = button('⋯', 'workspace-secondary workspace-sheet-menu-button', {
      'aria-label': `Actions sur ${participant.name}`, 'aria-haspopup': 'menu', 'aria-expanded': String(sheetMenu?.key === renameKey),
      'data-focus-key': `sheet-menu-${renameKey}`, title: 'Retirer, sans monture, renommer, camp, fiche complète, sorts et prières' });
    menuButton.dataset.sheetMenuButton = '';
    menuButton.dataset.menuOwner = renameKey;
    menuButton.addEventListener('click', event => {
      event.preventDefault();
      sheetMenu = sheetMenu?.key === renameKey ? null : { key: renameKey, id: participant.id, view: 'main', focus: true };
      render();
    });
    heading.append(identity, menuButton);
    sheet.appendChild(heading);

    // PV : valeur, −, quantité, +, barre (perte prévisualisée).
    const hp = node('p', 'workspace-sheet-hp num');
    hp.append(node('span', 'workspace-sheet-hp-label', 'PV'), ' ', hpText(participant));
    if (hit?.damage || hit?.critical?.application?.extraWounds) hp.appendChild(node('span', 'workspace-sheet-hp-after', ` → ${minusSigned(Math.max(0, (Number(participant.hp) || 0) - previewHpLoss(hit)))}`));
    const amount = state.hpAmounts[participant.id] ?? '1';
    const hpControls = node('div', 'workspace-hp-controls');
    const minus = button('−', 'workspace-secondary', { 'data-focus-key': `hp-minus-${participant.id}` });
    const plus = button('+', 'workspace-secondary', { 'data-focus-key': `hp-plus-${participant.id}` });
    const quantity = document.createElement('input');
    quantity.type = 'number';
    quantity.min = '1';
    quantity.value = amount;
    quantity.className = 'workspace-hp-amount';
    quantity.setAttribute('aria-label', `Quantité de PV pour ${participant.name}`);
    quantity.dataset.focusKey = `hp-amount-${participant.id}`;
    const labelControls = () => {
      const value = Math.max(1, Math.floor(Number(state.hpAmounts[participant.id] ?? '1')) || 1);
      minus.setAttribute('aria-label', `−${value} PV pour ${participant.name}`);
      plus.setAttribute('aria-label', `+${value} PV pour ${participant.name}`);
      minus.dataset.hpDelta = String(-value);
      plus.dataset.hpDelta = String(value);
    };
    quantity.addEventListener('input', () => {
      state.hpAmounts[participant.id] = quantity.value;
      labelControls();
    });
    [minus, plus].forEach(control => {
      control.dataset.workspaceAction = 'adjust-hp';
      control.dataset.actorId = participant.id;
      control.disabled = state.actionBusy || !callbacks.adjustHp;
      if (!callbacks.adjustHp) control.title = 'Contrôle indisponible sans callback applicatif';
    });
    labelControls();
    hpControls.append(minus, quantity, plus);
    // Un homoncule ne guérit que par guérison naturelle ou par la magie : la source du soin se choisit avant « + ».
    if (isHomunculusParticipant(participant)) {
      const source = document.createElement('select');
      source.setAttribute('aria-label', `Source du soin pour ${participant.name}`);
      source.dataset.focusKey = `hp-source-${participant.id}`;
      source.append(new Option('Source du soin…', ''));
      FAMILIAR_HEALING_SOURCES.forEach(row => source.append(new Option(row.label, row.kind)));
      source.value = state.healSources[participant.id] || '';
      source.addEventListener('change', () => { state.healSources[participant.id] = source.value; });
      hpControls.insertBefore(source, plus);
    }
    const pvRow = node('div', 'workspace-sheet-pvrow');
    pvRow.append(hp, hpControls);
    sheet.append(pvRow, hpBar(participant, hit ? previewHpLoss(hit) : 0));

    // Caractéristiques et PA.
    const caracs = participant.caracs || {};
    const value = key => (Number.isFinite(Number(caracs[key])) && caracs[key] !== null && caracs[key] !== '' ? Number(caracs[key]) : null);
    const bonus = (key, bonusKey) => value(bonusKey) ?? (value(key) === null ? null : Math.floor(value(key) / 10));
    const pair = (key, bonusKey) => (value(key) === null ? '—' : `${value(key)} · ${bonus(key, bonusKey)}`);
    // Sans caractéristique I, l'initiative du combattant en tient lieu.
    const initiative = participant.initiative !== null && participant.initiative !== '' && Number.isFinite(Number(participant.initiative)) ? Number(participant.initiative) : '—';
    const grid = node('dl', 'workspace-caracs');
    [['CC', value('CC') ?? '—'], ['CT', value('CT') ?? '—'], ['F · BF', pair('F', 'BF')], ['E · BE', pair('E', 'BE')], ['I', value('I') ?? initiative], ['Ag', value('Ag') ?? '—']]
      .forEach(([label, content]) => {
        const cell = node('div', `workspace-carac${label === 'E · BE' ? ' is-key' : ''}`);
        cell.append(node('dt', '', label), node('dd', 'num', String(content)));
        grid.appendChild(cell);
      });
    sheet.append(grid, paRow(participant, hit));

    // Élan, Chance et Destin (PJ), Assaut féroce quand il est offert.
    const resources = node('div', 'workspace-sheet-resources');
    const momentumButton = button(`Élan : ${hasMomentum(participant) ? 'oui' : 'non'}`, 'workspace-secondary', {
      'aria-label': `Modifier l’Élan de ${participant.name}`, 'aria-pressed': String(hasMomentum(participant)),
      'data-focus-key': `momentum-${participant.id}` });
    momentumButton.dataset.workspaceAction = 'toggle-momentum';
    momentumButton.dataset.actorId = participant.id;
    momentumButton.disabled = !callbacks.setMomentum;
    resources.appendChild(momentumButton);
    if (participant.kind === 'PJ') {
      if (callbacks.getFortune || callbacks.editFortune) {
        const fortune = callbacks.getFortune?.(participant.id);
        const fortuneButton = button('Chance : ' + formatV5Balance(fortune), 'workspace-secondary', {
          'aria-label': 'Modifier la Chance de ' + participant.name, 'data-focus-key': 'fortune-' + participant.id });
        fortuneButton.dataset.workspaceAction = 'edit-fortune';
        fortuneButton.dataset.actorId = participant.id;
        fortuneButton.disabled = !callbacks.editFortune;
        resources.appendChild(fortuneButton);
      }
      if (callbacks.getFate || callbacks.editFate) {
        const fate = callbacks.getFate?.(participant.id), fateButton = button('Destin : ' + (fate?.balance ?? '?'), 'workspace-secondary', { 'aria-label': 'Modifier le Destin de ' + participant.name, 'data-focus-key': 'fate-' + participant.id });
        fateButton.dataset.workspaceAction = 'edit-fate';
        fateButton.dataset.actorId = participant.id;
        fateButton.disabled = !callbacks.editFate;
        resources.appendChild(fateButton);
      }
    }
    for (const offer of Store.getReactionOpportunities?.(participant.id) || []) {
      const use = button('Assaut féroce (1 Élan)', 'workspace-secondary', {
        'aria-label': 'Utiliser Assaut féroce de ' + participant.name, 'data-focus-key': 'reaction-' + participant.id, title: 'Assaut féroce : attaque supplémentaire (1 Élan)' });
      use.dataset.workspaceAction = 'use-reaction';
      use.dataset.actorId = participant.id;
      use.dataset.reactionId = offer.id;
      use.disabled = state.resolution.busy || state.resolution.reactionId === offer.id;
      resources.appendChild(use);
    }
    sheet.appendChild(resources);

    // Monture : bascule À pied / Monté ou choix de la monture ; « sans monture pour la rencontre » se voit ici, se change dans le menu ⋯.
    const mount = mountControl(participant, Store.listParticipants());
    const declared = declaredMountOf(participant);
    const mountOut = Boolean(declared && mountAbsentOf(participant));
    if (mount || mountOut) {
      const mountRow = node('div', 'actor-mount workspace-sheet-mount');
      mountRow.append(node('span', '', 'Monture :'));
      if (mount) mountRow.appendChild(mount);
      if (mountOut) mountRow.appendChild(node('span', 'workspace-without-mount', `${declared.name} hors de la rencontre`));
      sheet.appendChild(mountRow);
    }

    // États : puces avec × et Récupérer, « + état » (le formulaire s'ouvre dans la couche des fiches).
    const states = node('div', 'workspace-sheet-states');
    const list = node('div', 'workspace-state-list');
    list.appendChild(node('span', 'workspace-sheet-states-label', 'États'));
    normalizeEffects(participant.states).forEach((item, index) => {
      const entry = node('span', 'workspace-state-chip');
      entry.appendChild(decorerSelonNom(node('span', '', stateLabel(item)), item.name));
      const remove = button('×', 'workspace-state-remove', {
        'aria-label': `Retirer ${item.name} de ${participant.name}`,
        'data-focus-key': `state-remove-${participant.id}-${index}`
      });
      remove.dataset.workspaceAction = 'remove-state';
      remove.dataset.actorId = participant.id;
      remove.dataset.stateIndex = String(index);
      const lockedByMiscast = isMiscastConditionLocked(participant, item);
      remove.disabled = !callbacks.setStates || lockedByMiscast;
      if (lockedByMiscast) remove.title = 'Lié à un incident magique en cours : se retire à son terme';
      if (callbacks.recoverState && !lockedByMiscast && recoveryMethodsFor(item).length) {
        const recover = button('Récupérer', 'workspace-state-recover', { 'aria-label': `Récupérer ${item.name} de ${participant.name}`, 'data-focus-key': `state-recover-${participant.id}-${index}` });
        recover.dataset.workspaceAction = 'recover-state';
        recover.dataset.actorId = participant.id;
        recover.dataset.stateIndex = String(index);
        entry.appendChild(recover);
      }
      if (item.authorId || item.v5Timing?.authorId) {
        const authorId = item.authorId || item.v5Timing.authorId;
        const author = readParticipants(Store).find(actor => actor.id === authorId);
        entry.title = `Auteur : ${author?.name || authorId} · Cible : ${participant.name}`;
      }
      entry.appendChild(remove);
      list.appendChild(entry);
    });
    const formOpen = state.stateForm?.participantId === participant.id;
    const add = button('+ état', 'workspace-state-add', {
      'aria-label': `Ajouter un état à ${participant.name}`,
      'aria-expanded': String(formOpen),
      'data-focus-key': `state-add-${participant.id}`
    });
    add.dataset.workspaceAction = 'open-state-form';
    add.dataset.actorId = participant.id;
    add.disabled = !callbacks.acquireStates && !callbacks.setStates;
    list.appendChild(add);
    states.appendChild(list);
    sheet.appendChild(states);

    // Pastilles vers la fiche complète : rappels, blocs de créature, blessures Critiques, équipement en jeu.
    const more = node('div', 'workspace-sheet-more');
    const ownReminders = !isTarget ? participantReminderBlock(participant) : null;
    if (ownReminders) more.appendChild(moreChip(participant, 'reminders', 'Rappels', ownReminders.querySelectorAll('.actor-reminder').length || 1, role));
    if (creatureCommandBlocks(participant).length) more.appendChild(moreChip(participant, 'traits', 'Traits de créature', 1, role));
    const criticalCount = (participant.extensions?.v5?.criticalWounds || []).length;
    if (criticalCount) more.appendChild(moreChip(participant, 'criticals', 'Blessures Critiques', criticalCount, role));
    const equipmentRow = equipmentChips(participant, role);
    if (equipmentRow) more.appendChild(moreChip(participant, 'equipment', 'Équipement en jeu', equipmentRow.children.length, role));
    if (more.children.length) sheet.appendChild(more);
    return sheet;
  }

  function calculationError(error) {
    const field = error instanceof ResolutionError || error?.name === 'ResolutionError'
      ? (validRoll(state.resolution.attackRoll) ? 'defense' : 'attack') : 'general';
    const fallback = 'Calcul impossible : vérifiez l’action et les jets saisis.';
    const message = userMessage(error, fallback);
    // Erreur imprévue : le détail technique s'affiche, sinon seule la console le montre.
    return { field, message: message === fallback && error?.message ? `Calcul impossible (erreur interne : ${error.message}).` : message };
  }

  function declaredSources(value, prefix) {
    const count = value ?? 0;
    if (!Number.isInteger(count) || count < 0 || count > 100) throw userError('Le nombre de sources doit être un entier entre 0 et 100.');
    return Array.from({ length: count }, (_, index) => ({ id: `${prefix}-${index}`, label: `${prefix} ${index + 1}` }));
  }
  function v5Input(context, draft) {
    if (draft.v5SlModifier != null && !Number.isInteger(draft.v5SlModifier)) throw userError('Le modificateur V5 doit être un nombre entier de DR.');
    const action={...context.action,type:context.type},attack=['attack','attaque'].includes(context.type);
    const weapon=action.extensions?.equipment||context.actor?.equipment?.find(row=>row.id===action.extensions?.fiche?.equipmentId);
    const weaponContext={...(action.extensions?.v5?.initialContext||{}),...(draft.v5Context||{})};
    delete weaponContext.ignoredConditions;
    if (draft.ignoredConditions?.length) weaponContext.ignoredConditions=[...draft.ignoredConditions];
    const metadataGroup=weaponSkillGroupInfo(weapon?.category,weapon);
    const selectedGroup=!metadataGroup&&attack?weaponSkillGroupInfo(weaponContext.weaponTrainingGroup,weapon):null;
    const attackContext=equipmentAttackContext(weapon,attack?weaponContext:{});
    const kind=(attack?selectedGroup?.kind:null) || draft.v5Kind || inferV5Kind(action, attackContext);
    // Engagements durables (spec engagements CA15-CA18) : surnombre et tir engagé déduits du plateau ; une valeur forcée par le MJ l'emporte.
    if(attack&&context.target)for(const [key,value] of Object.entries(deriveEngagementContext({combat:{participants:context.participants||[]},participants:context.participants||[],actorId:context.actor?.id,targetId:context.target.id,kind})))if(weaponContext[key]===undefined&&(value===true||(Array.isArray(value)&&value.length)))weaponContext[key]=value;
    // Scène et positions durables (planche D) : valeurs par défaut, une saisie sur l'action l'emporte.
    // K1 : la cible de l'attaque compte comme cochée pour l'Explosion et la Dispersion tant que le MJ n'a rien écrit.
    if(attack&&context.target)Object.assign(weaponContext,withMultiTargetDefaults(weaponContext,action.qualities,context.target.id));
    if(attack&&context.target)for(const [key,value] of Object.entries(deriveSceneContext({scene:Store.getSceneCircumstances?.()||{},actor:context.actor,target:context.target,kind})))if(weaponContext[key]===undefined)weaponContext[key]=value;
    return { kind,
      ...(draft.v5SlModifier != null ? { slModifier: draft.v5SlModifier } : context.action.extensions?.v5?.slModifier != null ? { slModifier: context.action.extensions.v5.slModifier } : {}),
      choice: draft.v5Choice, charging: draft.charging, context: { ...weaponContext, ...(context.action.id?.startsWith('broken-hide:')?{isAction:true}: {}) },
      talentChoices: { ...(draft.talentChoices || {}), 'talent-beat-blade:replace-damage': draft.beatBlade === true },
      fortuneReroll: draft.fortuneReroll === true,
      fortuneForAdvantage: draft.fortuneForAdvantage === true,
      ...(draft.fortuneForAdvantage===true&&draft.fortuneAdvantageDeclarationId?{fortuneAdvantageDeclarationId:draft.fortuneAdvantageDeclarationId}:{}),
      ...(Array.isArray(draft.fortuneRerollRolls) && draft.fortuneRerollRolls.length ? { fortuneRerollRolls: draft.fortuneRerollRolls } : {}),
      ...(draft.reverseDice === true ? { reverseDice: true } : {}),
      ...(draft.fortuneRerollRoll != null && draft.fortuneRerollRoll !== '' ? { fortuneRerollRoll: Number(draft.fortuneRerollRoll) } : {}),
      extraAttack: draft.extraAttack === true, ...(draft.reactionId ? { reactionId: draft.reactionId } : {}), aimed: draft.aimed === true,
      // G5-d : la Taille affichée par défaut (catégorie connue) est celle envoyée ; une saisie du MJ l'emporte.
      actorSize: draft.actorSize ?? knownSizeRank(context.actor), targetSize: draft.targetSize ?? knownSizeRank(context.target),
      advantageSources: declaredSources(draft.v5Advantages, 'Avantage déclaré'), disadvantageSources: declaredSources(draft.v5Disadvantages, 'Désavantage déclaré') };
  }
  function defenseV5Input(context, draft) {
    if (draft.defenseSlModifier != null && !Number.isInteger(draft.defenseSlModifier)) throw userError('Le modificateur V5 de défense doit être un nombre entier de DR.');
    return { kind: draft.defenseKind || context.defense.option.v5?.kind || (context.defense.option.value === 'Ag' || /esquive|dodge/i.test(context.defense.option.statLabel) ? 'test' : 'melee'),
      ...(draft.defenseSlModifier != null ? { slModifier: draft.defenseSlModifier } : context.defense.option.v5?.slModifier != null ? { slModifier: context.defense.option.v5.slModifier } : {}),
      choice: draft.defenseChoice, context: { ...(draft.defenseContext || {}), ...(context.defense.option.extensions?.fiche?.skillId ? { skillId: context.defense.option.extensions.fiche.skillId } : {}) }, talentChoices: draft.defenseTalentChoices || {},
      advantageSources: declaredSources(draft.defenseAdvantages, 'Avantage déclaré en défense'),
      disadvantageSources: declaredSources(draft.defenseDisadvantages, 'Désavantage déclaré en défense') };
  }
  function clearFortuneAdvantageDraft(draft){
    const declarationId=draft.fortuneAdvantageDeclarationId,actorId=draft.actorId;
    if(declarationId&&typeof Store.declareV5FortuneAdvantage==='function')try{
      const pending=Store.declareV5FortuneAdvantage(actorId,{enabled:false,declarationId,baseRevision:Store.getLocalRevision()});
      if(pending?.catch)pending.catch(()=>{});
    }catch{}
    draft.fortuneForAdvantage=false;
    draft.fortuneAdvantageDeclarationId=null;
  }
  // U-01 : une opération ponctuelle ne s'applique qu'une fois par clé (créée au rendu) ; après succès elle reste consommée
  // jusqu'à la prochaine saisie du MJ, y compris pour un second clic tardif qui trouverait la persistance déjà finie.
  function magicOperationKey(name) {
    const draft = state.resolution;
    if (draft.magicOpSpent?.[name]) return null;
    draft.magicOpKeys = draft.magicOpKeys || {};
    return draft.magicOpKeys[name] ||= `op-${name}-${++magicOpSeq}`;
  }
  let magicOpSeq = 0;
  async function runMagicSecondary(action, fallback, onSuccess = () => {}, baseRevision = Store.getLocalRevision(), operation = null, questionsName = operation?.name || null) {
    const draft = state.resolution;
    if (draft.busy) return;
    if (operation && (!operation.key || draft.magicOpKeys?.[operation.name] !== operation.key || draft.magicOpSpent?.[operation.name])) return;
    if (previewIsStale(draft.preview)) {
      rejectStalePreview();
      return;
    }
    if (operation) draft.magicOpSpent = { ...draft.magicOpSpent, [operation.name]: true };
    draft.busy = true;
    draft.error = null;
    render();
    try {
      const result = await action(baseRevision);
      if (result?.ok === false) throw Object.assign(userError(typeof result.error === 'string' ? result.error : result.error?.message || fallback), Array.isArray(result.needsInput) ? { needsInput: result.needsInput } : {});
      draft.preview = null;
      // T10 : Test résolu : ses questions et ses réponses ne valent plus.
      if (questionsName) { draft.magicSecondaryNeeds = { ...draft.magicSecondaryNeeds, [questionsName]: [] }; draft.magicSecondaryContexts = { ...draft.magicSecondaryContexts, [questionsName]: {} }; }
      onSuccess();
    } catch (error) {
      // T10 : questions d'États ou de séquelle du Test refusé, posées par le panneau près du bouton (`magicSecondaryNeeds`).
      if (questionsName) draft.magicSecondaryNeeds = { ...draft.magicSecondaryNeeds, [questionsName]: Array.isArray(error?.needsInput) ? error.needsInput.filter(row => row && typeof row.label === 'string') : [] };
      draft.error = { field: 'general', message: userMessage(error, fallback) };
      if (operation) draft.magicOpSpent = { ...draft.magicOpSpent, [operation.name]: false };
    } finally {
      draft.busy = false;
      render();
    }
  }

  // Une seule construction alimente le calcul et la vérification des blocages.
  function buildResolutionInput(context, draft) {
    const input = {
      actor: context.actor,
      action: { ...context.action, type: context.type },
      targetId: context.target?.id || null,
      roll: String(draft.attackRoll).trim(), protectionContext: draft.protectionContext, ammunitionId: draft.ammunitionId, ammunitionArbitrated: draft.ammunitionArbitrated
    };
    if(isBrokenActor(context.actor)&&typeof draft.brokenEscapeVisibility==='boolean')input.brokenEscapeFacts={visibleToAnyEnemy:draft.brokenEscapeVisibility};
    if (['attack','opposition'].includes(context.type) && context.target && String(draft.defenseRoll).trim()) {
      input.defense = { extensions:context.defense.option.extensions,attr:context.defense.option.attr,roll: String(draft.defenseRoll).trim(), base: draft.defenseBase, mod: context.defense.option.mod || 0, qualities: context.defense.option.qualities || [], damage:context.defense.option.damage,damageFormula:context.defense.option.damageFormula, label: context.defense.option.statLabel };
    }
    // Seuls les jets de critique valides partent au moteur ; les autres montrent l'erreur sous leur champ.
    const criticalRolls = {};
    draft.criticalErrors = {};
    Object.entries(CRITICAL_ERROR_FIELDS).forEach(([key, name]) => {
      const raw = String(draft[key]).trim();
      if (!raw) return;
      if (validRoll(raw)) criticalRolls[name] = raw;
      else draft.criticalErrors[name] = criticalRollError();
    });
    if (Object.keys(criticalRolls).length) input.criticalRolls = criticalRolls;
    if (draft.criticalDeclined.length) input.criticalDeclined = [...draft.criticalDeclined];
    const defenderCriticalRolls = {};
    for (const [key, name] of Object.entries(DEFENDER_CRITICAL_FIELDS)) {
      const raw = String(draft[key] || '').trim();
      if (!raw) continue;
      if (validRoll(raw)) defenderCriticalRolls[name] = raw;
      else draft.criticalErrors[`defender${name === 'location' ? 'Location' : name === 'effectAlternative' ? 'EffectAlternative' : 'Effect'}`] = criticalRollError();
    }
    input.defenderCriticalRolls = defenderCriticalRolls;
    input.defenderCriticalDeclined = [...draft.defenderCriticalDeclined];
    if (input.defense && (input.defense.base == null || input.defense.base === '' || !Number.isInteger(Number(input.defense.base)) || Number(input.defense.base) < 0)) throw Object.assign(new ResolutionError('Saisissez un score de défense entier, supérieur ou égal à zéro.', 'INVALID_DEFENSE_SCORE'), { userFacing: true });
    input.v5 = v5Input(context, draft);
    if(draft.fortuneAdvantageDeclarationId)input.fortuneAdvantageDeclarationId=draft.fortuneAdvantageDeclarationId;
    const combatRound=readCombat(Store).round;
    let currentTurnIndex=1;
    try{currentTurnIndex=Number(Store.getTurnIndex())||1;}catch{}
    if(Number.isSafeInteger(combatRound)&&combatRound>0){
      input.round=combatRound;
      input.v5={...input.v5,context:{...(input.v5.context||{}),currentRound:combatRound,currentTurnIndex}};
    }
    if (input.defense) input.defense.v5 = defenseV5Input(context, draft);
    return input;
  }

  const resolutionHandlers = {
    npcPrayerRoll(actor) { return divinePanel.needsNpcRoll(actor); },
    ignoreCondition(id) {
      if (id !== 'divine-protection') return;
      const draft = state.resolution;
      draft.ignoredTargetId = playContext().target?.id ?? null;
      draft.ignoredConditions = [...new Set([...(draft.ignoredConditions || []), id])];
      if (draft.preview) resolutionHandlers.calculate();
      else render();
    },
    preflight(context) {
      const draft = state.resolution;
      if (draft.busy || ['channelling','cast','dispel'].includes(context.type) || typeof Store.previewResolution !== 'function' || !validRoll(draft.attackRoll)) return null;
      try { return Store.previewResolution(buildResolutionInput(context, structuredClone(draft))); } catch { return null; }
    },
    async declareCombatAction(kind, values = {}) {
      const draft = state.resolution;
      if (!callbacks.declareCombatAction || !draft.actorId || draft.busy) return;
      draft.busy = true;
      draft.error = null;
      render();
      try {
        const result = await callbacks.declareCombatAction({ actorId: draft.actorId, kind, ...values, actionId: `combat-action:${uid()}` });
        if (result?.status !== 'applied') throw new Error(result?.error || result?.reason || 'Action non enregistrée.');
      } catch (error) {
        draft.error = { field: 'general', message: userMessage(error, 'Action de combat non enregistrée.') };
      } finally {
        draft.busy = false;
        render();
      }
    },
    async declareCombatMovement() {
      const draft = state.resolution;
      if (!callbacks.declareCombatMovement || !draft.actorId || draft.busy) return;
      draft.busy = true;
      draft.error = null;
      render();
      try {
        const result = await callbacks.declareCombatMovement(draft.actorId);
        if (result?.status !== 'applied') throw new Error(result?.error || result?.reason || 'Déplacement non enregistré.');
      } catch (error) {
        draft.error = { field: 'general', message: userMessage(error, 'Déplacement non enregistré.') };
      } finally {
        draft.busy = false;
        render();
      }
    },
    setScene(patch) {
      Promise.resolve().then(() => Store.setSceneCircumstances(patch)).catch(error => import('./toast.js').then(({ showToast }) => showToast(contextMessage('Scène non enregistrée', error, 'réessayez.'), 'error'))).finally(() => render());
    },
    select(patch) {
      const draft = state.resolution;
      if (Object.hasOwn(patch,'fortuneForAdvantage')) {
        const enabled=patch.fortuneForAdvantage===true;
        if(enabled===draft.fortuneForAdvantage)return;
        if(enabled&&(String(draft.attackRoll||'').trim()||draft.preview)){
          draft.error={field:'general',message:'Chance → Avantage doit être déclaré dans le Store avant de saisir le d100.'};
          render();
          return;
        }
        if(typeof Store.declareV5FortuneAdvantage!=='function'){
          draft.error={field:'general',message:'Le Store ne peut pas enregistrer la déclaration de Chance → Avantage.'};
          render();
          return;
        }
        const priorDeclarationId=draft.fortuneAdvantageDeclarationId;
        draft.busy=true;
        draft.error=null;
        render();
        void (async()=>{
          try{
            const result=await Store.declareV5FortuneAdvantage(draft.actorId,{enabled,...(!enabled&&priorDeclarationId?{declarationId:priorDeclarationId}:{}),baseRevision:Store.getLocalRevision()});
            if(result?.status!=='applied')throw new Error(result?.reason||'Déclaration de Chance → Avantage non enregistrée.');
            draft.fortuneForAdvantage=enabled;
            draft.fortuneAdvantageDeclarationId=enabled?result.declarationId:null;
            draft.preview=null;
            draft.comparison=null;
          }catch(error){draft.error={field:'general',message:userMessage(error,'Déclaration de Chance → Avantage non enregistrée.')};}
          finally{
            draft.busy=false;
            render();
          }
        })();
        return;
      }
      draft.magicOpSpent = {};
      if ('magicDispellerId' in patch && patch.magicDispellerId !== draft.magicDispellerId) draft.magicDispelConditionContext = {};
      if ('magicSpellId' in patch && patch.magicSpellId !== draft.magicSpellId) {
        draft.magicAnsweredTestQuestions = [];
      }
      if('brokenEscapeVisibility' in patch)draft.brokenEscapeVisibility=patch.brokenEscapeVisibility;
      if ('magicSpellId' in patch && patch.magicSpellId !== draft.magicSpellId) {
        draft.magicMjChoice = '';
        draft.magicSpellFacts={};
        draft.magicInteraction={};
        resetMagicDice(draft);
        for(const key of ['magicOvercastDamage','magicOvercastTargets','magicOvercastRange','magicOvercastDuration','magicOvercastAoe','magicOvercastSpecial','magicArcaneArmorPoints'])draft[key]=0;
        draft.magicArcaneEnhancedDamage=false;
        draft.magicArcaneChooseItem=false;
        draft.magicArcaneTargets={};
        draft.magicTargetTests={};
        draft.magicSecondaryTargets={};
        draft.magicAttributeTargets={};
        draft.magicChosenStats=[];
        draft.magicHogTier='base';
        draft.magicOvercastSpecific={};
        draft.magicUnmemorized=false;
        draft.magicBeastKey='';
        draft.magicBeastTraits=[];
        draft.magicKadonMonster='';
        draft.magicKadonOther=false;
        draft.magicApoSteps=0;
        draft.magicApoCritical=false;
        draft.magicApoRaise=false;
        if (!('magicTargetIds' in patch)) draft.magicTargetIds = [];
      }
      for (const key of ['v5Kind','v5SlModifier','v5Advantages','v5Disadvantages','charging','extraAttack','reactionId','aimed','beatBlade','fortuneReroll','fortuneForAdvantage','fortuneRerollRolls','reverseDice','fortuneRerollRoll','actorSize','targetSize','defenseKind','defenseSlModifier','defenseAdvantages','defenseDisadvantages','v5Context','defenseContext','combatDefensiveSkillId','combatAimWeaponId','combatAimWeaponName','combatAimWeaponHeldConfirmed','combatAimWeaponKindConfirmed','talentChoices','defenseTalentChoices','magicChannelMode','magicChannelType','magicLore','magicFumbleLossRoll','magicMiscastRoll','magicMajorRoll','magicSecondaryDurationRoll','magicSecondaryDamageRoll','magicSecondaryDistanceRoll','magicSecondaryLocation','magicSpellId','magicArcaneArmorPoints','magicArcaneEnhancedDamage','magicArcaneChooseItem','magicArcaneTargets','magicMjChoice','magicChosenStats','magicHogTier','magicResistanceRoll','magicVortexDirection','magicVortexDistance','magicCriticalChoice','magicOvercastDamage','magicOvercastTargets','magicOvercastRange','magicOvercastDuration','magicOvercastAoe','magicOvercastSpecial','magicBeastKey','magicRoll3d10','magicTargetIds']) if (key in patch) draft[key] = patch[key];
      for(const [key,value] of Object.entries(patch))if(/^magic[A-Z]/.test(key))draft[key]=value;
      if (patch.keepChoice !== true) { draft.v5Choice = null; draft.defenseChoice = null; }
      if ('targetId' in patch) {
        draft.ignoredConditions = [];
        clearFortuneAdvantageDraft(draft);
        if (state.targetChoice !== patch.targetId) draft.contextByAction = {};
        state.targetChoice = patch.targetId;
        draft.v5Context={...(draft.v5Context||{})};
        for(const key of ['fateAction','fateChosenRoll','fateCriticalLocation','warpBladeEnduranceTest','f2h','struckPieceManual','reductionCalm','protectionCalm','supplementalPoisonTest','testRolls'])delete draft.v5Context[key];
        if(draft.v5Context.repeaterSecondShot===true){for(const key of ['repeaterDoubleShot','repeaterSecondShot','primaryResolutionId','freeAttackTalent'])delete draft.v5Context[key];draft.extraAttack=false;}
        for (const key of ['hitMorphology','hitAppendage','hitAppendageAp','spiderLegSide','fallPreventedByEquipment','mountedRestraint','mountedRideTestsById','mountedRideScoresById','mountedRideRollsById','traitInputs']) delete draft.v5Context[key];
        draft.fortuneReroll=false;
        draft.fortuneRerollRolls=[];
        draft.targetSize = null;
        draft.defenseBase = null;
        draft.defenseSource = null;
        draft.defenseKind = null;
        draft.defenseSlModifier = null;
        draft.defenseAdvantages = 0;
        draft.defenseDisadvantages = 0;
        draft.defenseContext = {};
        draft.protectionContext = {};
        // Les engagés cochés valaient pour l'ancienne cible.
        if (draft.v5Context) {
          draft.v5Context = withoutMapBand(withoutOutnumberContext(draft.v5Context));
          draft.v5Context.targetEngaged = undefined;
          draft.v5Context.engagedWithShooter = undefined;
          draft.v5Context.engagedTargetIds = undefined;
          draft.v5Context.engagedTargetRoll = undefined;
          draft.v5Context.engagedDefensesById = undefined;
          for(const key of ['lethalIntent','lethalTableEnabled','confirmLethalDeath'])delete draft.v5Context[key];
          for (const key of ['trip','tripPrimaryResolutionId','athleticsSkillId','tripFallEnduranceRoll','tripLegLocationRoll','tripLegCriticalEffectRoll','tripExtraLocationRoll','tripExtraCriticalEffectRoll','tripFallWardRoll','tripFallCalmTest']) delete draft.v5Context[key];
        }
        draft.magicTargetIds = patch.targetId && patch.targetId !== 'none' ? [patch.targetId] : [];
      }
      const actionChanged = 'actionKey' in patch && patch.actionKey !== draft.actionKey;
      if (actionChanged) {
        draft.ignoredConditions = [];
        clearFortuneAdvantageDraft(draft);
        draft.v5Kind = null;
        draft.v5SlModifier = null;
        draft.charging = false;
        draft.extraAttack = false;
        draft.reactionId = null;
        draft.reactionAction = null;
        draft.aimed = false;
        draft.beatBlade = false;
        draft.fortuneReroll = false;
        draft.fortuneRerollRoll = null;
        draft.fortuneRerollRolls=[];
        draft.reverseDice = false;
        draft.actorSize = null;
        draft.targetSize = null;
        draft.v5Advantages = 0;
        draft.v5Disadvantages = 0;
        // Les circonstances sont gardées par action pour le même acteur et la même cible (remises à zéro au changement d'acteur ou de cible).
        if (draft.actionKey) draft.contextByAction = { ...draft.contextByAction, [draft.actionKey]: draft.v5Context || {} };
        draft.v5Context = { ...(draft.contextByAction?.[patch.actionKey] || {}) };
        draft.talentChoices = {};
        draft.actionKey = patch.actionKey;
        draft.type = null;
        draft.ammunitionId = '';
        draft.ammunitionArbitrated = false;
        draft.protectionContext = {};
      }
      if ('protectionContext' in patch) draft.protectionContext = patch.protectionContext;
      if ('ammunitionId' in patch) draft.ammunitionId = patch.ammunitionId;
      if ('ammunitionArbitrated' in patch) draft.ammunitionArbitrated = patch.ammunitionArbitrated;
      if (actionChanged || ('type' in patch && patch.type !== draft.type)) resetMagicDice(draft);
      if ('type' in patch) {
        if (patch.type !== draft.type) draft.ignoredConditions = [];
        draft.type = patch.type;
        draft.v5Kind = null;
        draft.charging = false;
      }
      if ('defenseStat' in patch) {
        draft.defenseStat = patch.defenseStat;
        draft.defenseBase = null;
        draft.defenseKind = null;
        draft.defenseSlModifier = null;
        draft.defenseAdvantages = 0;
        draft.defenseDisadvantages = 0;
        draft.defenseContext = {};
      }
      resetCritical(draft);
      draft.preview = null;
      draft.comparison = null;
      draft.error = null;
      render();
    },
    input(field, value) {
      const draft = state.resolution;
      const magicalDouble=value=>Number.isInteger(Number(value)) && Number(value)>0 && Number(value)<=100 && (Number(value)===100 || Number(value)%11===0);
      const doubleBefore=magicalDouble(draft.attackRoll);
      const miniBefore=draft.magicVortexDistance!=null && Number(draft.magicVortexDistance)<=8;
      draft[field] = value;
      const miniAfter=draft.magicVortexDistance!=null && Number(draft.magicVortexDistance)<=8;
      const layoutChanged=field==='magicVortexDistance' && miniBefore!==miniAfter || field==='attackRoll' && doubleBefore!==magicalDouble(value);
      // Une saisie réarme les opérations ponctuelles consommées ; leurs boutons inactifs sont alors redessinés.
      const rearm = Object.values(draft.magicOpSpent || {}).some(Boolean);
      draft.magicOpSpent = {};
      draft.v5Choice = null;
      draft.defenseChoice = null;
      // Only the first keystroke after a result re-renders; the others just
      // feed the draft, so no character can be lost.
      if (draft.preview || draft.comparison || draft.error || rearm || layoutChanged) {
        resetCritical(draft);
        draft.preview = null;
        draft.comparison = null;
        draft.error = null;
        render();
      }
    },
    roll(field) {
      const draft = state.resolution;
      draft[field === 'attack' ? 'attackRoll' : 'defenseRoll'] = String(d100());
      draft.v5Choice = null;
      draft.defenseChoice = null;
      resetCritical(draft);
      draft.preview = null;
      draft.comparison = null;
      draft.error = null;
      render();
    },
    rollEngaged(personId) {
      const draft = state.resolution;
      const all = { ...(draft.v5Context?.engagedDefensesById || {}) };
      const defense = all[personId] || { base: null, label: 'Esquive', v5: { kind: 'test', choice: 'keep' } };
      all[personId] = { ...defense, roll: d100() };
      draft.v5Context = { ...(draft.v5Context || {}), engagedDefensesById: all };
      draft.v5Choice = null; draft.defenseChoice = null;
      resetCritical(draft);
      draft.preview = null; draft.comparison = null; draft.error = null;
      render();
    },
    rollAll(rolls) {
      const context = playContext();
      const draft = state.resolution;
      let ordinaryRollChanged = false;
      for (const roll of rolls) {
        if (roll.field === 'divine') { divinePanel.rollNpc(context.actor); continue; }
        if (roll.field === 'magic') {
          const summonedCreature = roll.creature === true && roll.key === 'magicInteraction' && ['worm', 'summon-attack'].includes(draft.magicInteraction?.kind);
          const person = summonedCreature ? { kind: 'PNJ' } : context.participants.find(row => row.id === roll.personId);
          if (!person || person.kind === 'PJ') continue;
          if (roll.key === 'fortuneRerollRolls') {
            if (!(draft.fortuneRerollRolls || []).length) draft.fortuneRerollRolls = [d100()];
          } else if (roll.key === 'magicMountedRideTests') {
            const answers = { ...(draft.magicMountedRideTests || {}) }, current = answers[person.id] || {};
            if (current.roll == null || String(current.roll).trim() === '') {
              answers[person.id] = { ...current, roll: d100() };
              draft.magicMountedRideTests = answers;
            }
          } else if (['spreadLocationRollsById', 'explosionLocationRollsById'].includes(roll.key) && roll.subjectId) {
            const v5 = { ...(draft.v5Context || {}) }, values = { ...(v5[roll.key] || {}) };
            if (values[roll.subjectId] == null || String(values[roll.subjectId]).trim() === '') { values[roll.subjectId] = d100(); v5[roll.key] = values; draft.v5Context = v5; }
          } else if (['salvoDistance', 'salvoDodge'].includes(roll.key) && /^\d+$/.test(roll.subjectId || '')) {
            const v5 = { ...(draft.v5Context || {}) }, shots = [...(v5.salvoTrajectories || [])], index = Number(roll.subjectId), shot = { ...(shots[index] || {}) };
            if (roll.key === 'salvoDistance' && (shot.distanceRoll == null || String(shot.distanceRoll).trim() === '')) shot.distanceRoll = d100();
            if (roll.key === 'salvoDodge') shot.targets = (shot.targets || []).map(row => {
              if (row.participantId !== person.id || (row.dodge?.roll != null && String(row.dodge.roll).trim() !== '')) return row;
              return { ...row, dodge: { ...(row.dodge || {}), roll: d100() } };
            });
            shots[index] = shot; v5.salvoTrajectories = shots; draft.v5Context = v5;
          } else if (roll.key === 'contextValue' && roll.property) {
            const v5 = { ...(draft.v5Context || {}) };
            if (v5[roll.property] == null || String(v5[roll.property]).trim() === '') { v5[roll.property] = d100(); draft.v5Context = v5; }
          } else if (roll.key === 'trapBladeStrengthTest') {
            const defense = { ...(draft.defenseContext || {}) }, test = { ...(defense.trapBladeStrengthTest || {}) };
            if (test.roll == null || String(test.roll).trim() === '') { test.roll = d100(); defense.trapBladeStrengthTest = test; draft.defenseContext = defense; }
          } else if (roll.key === 'warpBladeEnduranceTest') {
            const v5 = { ...(draft.v5Context || {}) }, test = { ...(v5.warpBladeEnduranceTest || {}) };
            if (test.roll == null || String(test.roll).trim() === '') { test.roll = d100(); delete test.success; v5.warpBladeEnduranceTest = test; draft.v5Context = v5; }
          } else if (roll.key === 'deafenedTests') {
            const v5 = { ...(draft.v5Context || {}) }, tests = { ...(v5.deafenedTests || {}) }, test = { ...(tests[person.id] || {}) };
            if (test.roll == null || String(test.roll).trim() === '') { test.roll = d100(); tests[person.id] = test; v5.deafenedTests = tests; draft.v5Context = v5; }
          } else if (roll.key === 'magicInteraction' && roll.property) {
            const interaction = { ...(draft.magicInteraction || {}) };
            if (interaction[roll.property] == null || String(interaction[roll.property]).trim() === '') { interaction[roll.property] = d100(); draft.magicInteraction = interaction; }
          } else if (roll.key === 'magicInteractionTargetTests' && roll.property && roll.subjectId) {
            const interaction = { ...(draft.magicInteraction || {}) }, tests = { ...(interaction.targetTests || {}) }, result = { ...(tests[roll.subjectId] || {}) };
            if (result[roll.property] == null || String(result[roll.property]).trim() === '') { result[roll.property] = d100(); tests[roll.subjectId] = result; interaction.targetTests = tests; draft.magicInteraction = interaction; }
          } else if (roll.key === 'magicArcaneTargets' && roll.property && roll.subjectId) {
            const answers = { ...(draft.magicArcaneTargets || {}) }, current = answers[roll.subjectId] || {};
            if (current[roll.property] == null || String(current[roll.property]).trim() === '') {
              answers[roll.subjectId] = { ...current, [roll.property]: d100() };
              draft.magicArcaneTargets = answers;
            }
          } else if (roll.key === 'magicTargetTests' && roll.property) {
            const answers = { ...(draft.magicTargetTests || {}) }, current = answers[person.id] || {};
            if (current[roll.property] == null || String(current[roll.property]).trim() === '') {
              answers[person.id] = { ...current, [roll.property]: d100() };
              draft.magicTargetTests = answers;
            }
          } else if (roll.key === 'magicSpellFacts' && roll.property) {
            const facts = { ...(draft.magicSpellFacts || {}) };
            if (facts[roll.property] == null || String(facts[roll.property]).trim() === '') {
              facts[roll.property] = d100();
              draft.magicSpellFacts = facts;
            }
          } else if (['magicSecondaryDurationRoll', 'magicSecondaryDamageRoll', 'magicSecondaryDistanceRoll'].includes(roll.key) && ['d10', '2d10', 'd100'].includes(roll.property)) {
            // Dé secondaire réclamé par l'incident ; sa nature (1d10, 2d10, 1d100) vient du moteur.
            if (!String(draft[roll.key] ?? '').trim()) draft[roll.key] = roll.property === 'd100' ? d100() : roll.property === '2d10' ? d10() + d10() : d10();
          } else if (['magicExtraRoll1', 'magicExtraRoll2'].includes(roll.key) && !String(draft[roll.key] ?? '').trim()) {
            draft[roll.key] = rollMisfortuneDie(d100);
          } else if (['magicMiscastRoll', 'magicMajorRoll', 'magicResistanceRoll', 'magicSecondaryDistanceRoll', 'magicExtraDistance1', 'magicExtraDistance2', 'magicMiscastRoll2', 'magicBurnoutRoll', 'magicDispelRoll', 'magicMeditationRoll', 'magicRuneKnowledgeRoll', 'magicCadaiTestRoll', 'magicCadaiMiscastRoll', 'magicCadaiBurnoutRoll', 'magicCorruptionInitialRoll', 'magicCadaiCorruptionRoll'].includes(roll.key) && !String(draft[roll.key] ?? '').trim()) {
            draft[roll.key] = d100();
          }
          continue;
        }
        if (roll.field === 'critical') {
          // Les clés admises proviennent exclusivement des champs de critique rendus.
          const key = roll.key;
          const person = key?.startsWith('defender') ? context.target : context.actor;
          if (person && person.kind !== 'PJ' && key && !String(draft[key] ?? '').trim()) { forgetDeclined(draft, key); draft[key] = String(d100()); }
          continue;
        }
        const person = roll.field === 'attack' ? context.actor : roll.field === 'defense' ? context.target : context.participants?.find(row => row.id === roll.personId);
        if (!person || person.kind === 'PJ') continue;
        if (roll.field === 'engaged') {
          const all = { ...(draft.v5Context?.engagedDefensesById || {}) };
          const defense = all[person.id] || { base: null, label: 'Esquive', v5: { kind: 'test', choice: 'keep' } };
          if (defense.roll == null || String(defense.roll).trim() === '') {
            all[person.id] = { ...defense, roll: d100() };
            ordinaryRollChanged = true;
            draft.v5Context = { ...(draft.v5Context || {}), engagedDefensesById: all };
          }
        } else {
          const key = roll.field === 'attack' ? 'attackRoll' : roll.field === 'defense' ? 'defenseRoll' : null;
          if (key && !String(draft[key] ?? '').trim()) { draft[key] = String(d100()); ordinaryRollChanged = true; }
        }
      }
      // Comme criticalRoll : un dé de critique ou de magie ne remet pas en cause le résultat choisi.
      if (ordinaryRollChanged) { draft.v5Choice = null; draft.defenseChoice = null; resetCritical(draft); draft.preview = null; }
      draft.comparison = null; draft.error = null;
      if (rolls.length && rolls.every(roll => roll.field === 'divine')) render();
      else resolutionHandlers.calculate();
    },
    // Saisie d'un jet de critique : alimente le brouillon sans vider l'aperçu ni re-rendre
    // (aucune frappe perdue) ; seule une erreur affichée sous le champ est retirée.
    criticalInput(field, value) {
      const draft = state.resolution;
      if (draft[field] !== value) forgetDeclined(draft, field);
      draft[field] = value;
      const name = field.startsWith('defender') ? `defender${DEFENDER_CRITICAL_FIELDS[field] === 'location' ? 'Location' : DEFENDER_CRITICAL_FIELDS[field] === 'effectAlternative' ? 'EffectAlternative' : 'Effect'}` : CRITICAL_ERROR_FIELDS[field];
      if (draft.criticalErrors[name]) {
        delete draft.criticalErrors[name];
        render();
      }
    },
    criticalRoll(field) {
      forgetDeclined(state.resolution, field);
      state.resolution[field] = String(d100());
      resolutionHandlers.calculate();
    },
    // Sortie d'un champ : recalcul différé, pour ne pas remplacer le bouton visé pendant le clic ;
    // un appui encore en cours (clic long) fait attendre le relâchement.
    criticalChange() {
      setTimeout(() => {
        if (press.active) press.waiting = true;
        else recalculateCritical();
      }, 200);
    },
    criticalToggle(id, checked) {
      const draft = state.resolution;
      if(previewIsStale(draft.preview)){
        rejectStalePreview();
        return;
      }
      const defending = id.startsWith('defender:');
      const key = defending ? 'defenderCriticalDeclined' : 'criticalDeclined';
      const itemId = defending ? id.slice(9) : id;
      draft[key] = draft[key].filter(item => item !== itemId);
      if (!checked) draft[key].push(itemId);
      resolutionHandlers.calculate(`critical-item-${id}`);
    },
    magicRevision(){return Store.getLocalRevision();},
    getHighMagicExecutions(actorId){return Store.getHighMagicExecutions(actorId);},
    magicOperationKey,
    magicAdventure(revision,key){return runMagicSecondary(baseRevision=>Store.startMagicAdventure({baseRevision}),'Aventure non renouvelée.',undefined,revision,{name:'adventure',key});},
    magicCorruptionRune(revision,key){
      const draft=state.resolution;
      return runMagicSecondary(baseRevision=>Store.rerollCorruptionWithCadai({baseRevision,actorId:playContext().actor.id,accessible:Boolean(draft.magicCadaiAccessible),castExecutionId:draft.magicCorruptionExecutionId,corruptionId:draft.magicCorruptionId || undefined,firstRoll:draft.magicCorruptionInitialRoll,reroll:draft.magicCadaiCorruptionRoll,slModifier:draft.magicCorruptionModifier,conditionContext:draft.magicSecondaryContexts?.['corruption-rune'] || {}}),'Relance de Corruption non appliquée.',()=>{
        draft.magicUseCadaiRune=false;
        draft.magicCadaiCorruptionRoll=null;
        draft.magicCorruptionInitialRoll=null;
      },revision,{name:'corruption-rune',key});
    },
    magicMindOverBody(revision,key){return runMagicSecondary(baseRevision=>Store.activateMindOverBody(playContext().actor.id,{baseRevision}),'Activation non appliquée.',undefined,revision,{name:'mind-over-body',key});},
    magicMeditation(revision,key){
      const draft=state.resolution;
      return runMagicSecondary(baseRevision=>Store.applyMagicMeditation({baseRevision,conditionContext:draft.magicSecondaryContexts?.meditation || {},actorId:playContext().actor?.id,talentId:draft.magicMeditationId,name:draft.magicMeditationId,minutes:draft.magicMeditationMinutes,roll:draft.magicMeditationRoll,durationRolls:String(draft.magicMeditationDice || '').trim().split(/\s+/).filter(Boolean).map(Number)}),'Méditation non appliquée.',()=>{
        draft.magicMeditationMinutes=null;
        draft.magicMeditationRoll=null;
        draft.magicMeditationDice='';
      },revision,{name:'meditation',key});
    },
    magicRune(mode,revision,key){
      const draft=state.resolution;
      return runMagicSecondary(baseRevision=>Store.deployCadaiRune({baseRevision,actorId:playContext().actor?.id,reset:mode==='reset',roll:draft.magicRuneKnowledgeRoll,conditionsConfirmed:draft.magicRuneMaterials,conditionContext:draft.magicSecondaryContexts?.['rune-deploy'] || {}}),'Rune non déployée.',()=>{if(mode!=='reset'){
        draft.magicRuneKnowledgeRoll=null;
        draft.magicRuneMaterials=false;
      }},revision,{name:mode==='reset'?'rune-reset':'rune-deploy',key});
    },
    magicSpellInteraction(input,revision){
      const draft=state.resolution;
      const ward=value=>{
        if(typeof value!=='string')return value;
        const dice=value.trim().split(/[\s,;]+/).filter(Boolean).map(Number);
        return dice.length===1?dice[0]:dice;
      };
      input={...input,wardRoll:ward(input.wardRoll),targetTests:Object.fromEntries(Object.entries(input.targetTests || {}).map(([id,data])=>[id,{...data,wardRoll:ward(data.wardRoll)}]))};
      // T10 : réponses aux questions d'États ou de séquelle de chaque testeur (`testContexts[id]`), posées par le panneau après un refus.
      return runMagicSecondary(baseRevision=>Store.applySpellInteraction({...input,testContexts:draft.magicInteraction?.testContexts || input.testContexts || {},baseRevision}),'Clause du sort impossible.',()=>{draft.magicInteraction={...(draft.magicInteraction || {}),testContexts:{}};},revision,null,'interaction');
    },
    magicRecovery(revision,key){return runMagicSecondary(baseRevision=>{
      const actorId=playContext().actor?.id;
      return Store.applyBurnoutRecovery(Store.previewBurnoutRecovery({actorId}),{actorId,baseRevision});
    },'Récupération impossible.',undefined,revision,{name:'recovery',key});},
    async openCampaignTime(){try{await openCampaignTimeDialog({Store});}catch(error){
      state.resolution.error={field:'general',message:userMessage(error,'Le temps de campagne est indisponible.')};
      render();
    }},
    startTalentSession(){return runMagicSecondary(baseRevision=>Store.startTalentSession({baseRevision}),'Séance non renouvelée.');},
    situationalCritical(id,key,value){
      if(previewIsStale(state.resolution.preview)){
        rejectStalePreview();
        return;
      }
      const draft=state.resolution,context=draft.v5Context||{};
      draft.v5Context={...context,whirlwindRolls:{...context.whirlwindRolls,[id]:{...context.whirlwindRolls?.[id],[key]:value}}};
      resolutionHandlers.calculate();
    },
    situationalCriticalChoose(id,key,value){
      if(previewIsStale(state.resolution.preview)){
        rejectStalePreview();
        return;
      }
      const draft=state.resolution,context=draft.v5Context||{};
      draft.v5Context={...context,whirlwindChoices:{...context.whirlwindChoices,[id]:{...context.whirlwindChoices?.[id],[key]:value}}};
      resolutionHandlers.calculate();
    },
    criticalChoose(role,key,value){
      if(previewIsStale(state.resolution.preview)){
        rejectStalePreview();
        return;
      }
      const field=role==='defender'?'defenseTalentChoices':'talentChoices';
      state.resolution[field]={...state.resolution[field],[key]:value};
      resolutionHandlers.calculate();
    },
    chooseV5(role, optionId) {
      if(previewIsStale(state.resolution.preview)){
        rejectStalePreview();
        return;
      }
      state.resolution[role === 'actor' ? 'v5Choice' : 'defenseChoice'] = optionId;
      resolutionHandlers.calculate(`v5-choice-${role}-${optionId}`);
    },
    calculate(focusKey = null) {
      const context = playContext();
      const draft = state.resolution;
      if (!context.actor || !context.action || draft.busy) return;
      if (['channelling','cast','dispel'].includes(context.type)) {
        draft.error = null;
        draft.comparison = null;
        try {
          const rollRaw = String(draft.attackRoll).trim();
          if (!validRoll(rollRaw)) throw Object.assign(new ResolutionError('Saisissez un jet sur d100 entre 1 et 100.', 'INVALID_ROLL'), { userFacing: true });
          const secondaryRolls = {
            ...(draft.magicSecondaryDurationRoll ? { duration1d10: draft.magicSecondaryDurationRoll, conditions1d10: draft.magicSecondaryDurationRoll } : {}),
            ...(draft.magicSecondaryDamageRoll ? { damage1d10: draft.magicSecondaryDamageRoll, slLoss1d10: draft.magicSecondaryDamageRoll } : {}),
            ...(draft.magicSecondaryDistanceRoll ? { distance1d10: draft.magicSecondaryDistanceRoll } : {}),
            ...(draft.magicSecondaryLocation ? { location: draft.magicSecondaryLocation } : {}),
            ...(draft.magicNoOtherTargets ? { noOtherTargets: true } : {})
          };
          // L-07 : jets supplémentaires de l'incident 91-95 (deux résultats de 1 à 90, sans modificateurs) et leurs dés secondaires.
          if ([1, 2].some(n => draft['magicExtraRoll' + n] != null)) {
            secondaryRolls.additionalRolls = [1, 2].map(n => draft['magicExtraRoll' + n] ?? null);
            secondaryRolls.additionalSecondaryRolls = [1, 2].map(n => ({
              ...(draft['magicExtraDuration' + n] != null ? { duration1d10: draft['magicExtraDuration' + n], conditions1d10: draft['magicExtraDuration' + n] } : {}),
              ...(draft['magicExtraDamage' + n] != null ? { damage1d10: draft['magicExtraDamage' + n], slLoss1d10: draft['magicExtraDamage' + n] } : {}),
              ...(draft['magicExtraDistance' + n] != null ? { distance1d10: draft['magicExtraDistance' + n] } : {}),
              ...(draft['magicExtraLocation' + n] ? { location: draft['magicExtraLocation' + n] } : {})
            }));
          }
          // HEPG p. 84 : une rune par jet distinct ; un champ rempli = une relance demandée (payée seulement si le jet sert).
          const cadaiRerolls = draft.magicUseCadaiRune
            ? [['test', draft.magicCadaiTestRoll], ['miscast', draft.magicCadaiMiscastRoll], ...(context.type === 'cast' ? [['burnout', draft.magicCadaiBurnoutRoll]] : [])]
              .filter(([, roll]) => roll != null && roll !== '').map(([purpose, roll]) => ({ purpose, roll }))
            : [];
          const extraMagicInput={
            senseFacts:draft.magicSenseFacts || {},conditionContext:draft.magicConditionContext || {},testTalents:draft.magicTestTalents || {},requireExplicitDice:true,distraction:Boolean(draft.magicDistraction),yenluiPenalty:draft.magicYenluiPenalty,
            magicDefianceTargets:draft.magicDefianceTargets || [],
            suffusedBy:draft.magicSuffusedId?[{id:draft.magicSuffusedId,distance:draft.magicSuffusedDistance}]:[],
            choice:draft.magicTestChoice || 'keep',
            assistantId:draft.magicAssistantId,assistantLinked:Boolean(draft.magicAssistantLinked),
            unmemorized:Boolean(draft.magicUnmemorized),overcastSpecific:draft.magicOvercastSpecific || undefined,
            instinctiveDiction:Boolean(draft.magicInstinctiveDiction),miscastRoll2:draft.magicMiscastRoll2,miscastChoice:draft.magicMiscastChoice,
            ...(cadaiRerolls.length ? {cadaiRerolls,cadaiAccessible:Boolean(draft.magicCadaiAccessible)} : {}),
            burnoutRoll:draft.magicBurnoutRoll,warWizard:Boolean(draft.magicWarWizard),targetTests:draft.magicTargetTests || {},chosenLore:draft.magicChosenLore || null,
            ...(draft.magicDispellerId ? {dispelReaction:{dispellerId:draft.magicDispellerId,roll:draft.magicDispelRoll,distance:dispelDistance(draft.magicDispelDistance),visible:dispelVisible(draft.magicDispelVisible),conditionContext:draft.magicDispelConditionContext || {}}} : {})
          };
          if (context.type === 'dispel') {
            const effect=Store.listParticipants().flatMap(p=>p.extensions?.v5?.spellEffects || []).find(e=>e.id===draft.magicPersistentId);
            if(!effect)throw new Error('Choisir un effet magique persistant.');
            const preview=Store.previewDispelPersistent(effect,{dispellerId:context.actor.id,conditionContext:draft.magicConditionContext || {},roll:Number(rollRaw),distance:dispelDistance(draft.magicPersistentDistance),visible:dispelVisible(draft.magicPersistentVisible),...(draft.magicPersistentRestart ? {restartAttempt:true} : {})});
            draft.preview={...preview,v5MagicKind:'dispel',actorId:context.actor.id,baseRevision:Store.getLocalRevision()};
          } else if (context.type === 'channelling') {
            const magicInput = {
              ...extraMagicInput,
              actorId: context.actor.id,
              mode: draft.magicChannelMode || 'channel',
              type: draft.magicChannelType || 'winds',
              wind: draft.magicLore || context.actor.extensions?.v5?.magic?.lore || 'fire',
              roll: Number(rollRaw),
              slModifier: draft.v5SlModifier || 0,
              lossRoll: draft.magicFumbleLossRoll,
              miscastRoll: draft.magicMiscastRoll,
              ...(draft.magicMajorRoll ? { majorRoll: draft.magicMajorRoll } : {}),
              ...(Object.keys(secondaryRolls).length ? { secondaryRolls } : {}),
              advantageSources: declaredSources(draft.v5Advantages, 'Avantage déclaré'),
              disadvantageSources: declaredSources(draft.v5Disadvantages, 'Désavantage déclaré')
            };
            const channellingPreview = Store.previewChannelling(magicInput);
            draft.preview = {
              ...channellingPreview,
              v5MagicKind: 'channelling',
              actorId: context.actor.id,
              targetId: context.target?.id || null,
              baseRevision: typeof Store.getLocalRevision === 'function' ? Store.getLocalRevision() : undefined,
              magicInput
            };
          } else {
            const contracts = getAllSpellContracts();
            const firstActorSpell = context.actor.spells?.[0];
            const defaultSpell = firstActorSpell
              ? ((getSpellContract(firstActorSpell.id) || getSpellContract(firstActorSpell.name || firstActorSpell.nom || firstActorSpell))?.id || firstActorSpell.id || firstActorSpell.name || contracts[0]?.id)
              : contracts[0]?.id;
            const spellId = draft.magicSpellId || defaultSpell;
            const contract = getSpellContract(spellId);
            const channelType = contract?.domain === 'Qhaysh' || contract?.domain === 'Haute Magie' || /haute magie|high/i.test(contract?.type || '') ? 'high' : 'winds';
            const isSelfSpell = /^vous$/i.test((contract?.target || '').trim()) || /^vous$/i.test((contract?.range || '').trim());
            const isAllyOnlySpell = ['hand-of-glory', 'shield-of-saphery', 'twist-of-fate', 'hunters-moons', 'timewarp', 'ox-stands'].includes(contract?.effects?.special);
            const isAllyExcludingCaster = contract?.effects?.special === 'monstrous-regiment';
            let defaultTargets;
            if(contract?.effects?.excludeCaster){defaultTargets=[(context.target&&context.target.id!==context.actor.id?context.target:Store.listParticipants().find(p=>p.id!==context.actor.id&&p.zone==='active'))?.id].filter(Boolean);}
            else if (isSelfSpell) {
              defaultTargets = [context.actor.id];
            } else if (isAllyExcludingCaster) {
              defaultTargets = context.groups.allies[0] ? [context.groups.allies[0].id] : [];
            } else if (isAllyOnlySpell) {
              const targetIsAlly = context.target && (context.target.id === context.actor.id || context.groups.allies.some(a => a.id === context.target.id));
              defaultTargets = targetIsAlly ? [context.target.id] : [context.actor.id];
            } else {
              defaultTargets = context.target ? [context.target.id] : [context.actor.id];
            }
            // G4 (R16) : en point d'impact, seuls les cochés partent (aucun = sort sans cible) ; sinon le défaut d'avant.
            const targetIds = castTargetIds(draft, defaultTargets);
            const hogTier = draft.magicHogTier || (Array.isArray(draft.magicChosenStats) && draft.magicChosenStats.length > 1 ? 'overcast6' : 'base');
            const overcastChoices = {};
            if (draft.magicOvercastDamage != null && draft.magicOvercastDamage !== 0) overcastChoices.damage = draft.magicOvercastDamage;
            if (draft.magicOvercastTargets != null && draft.magicOvercastTargets !== 0) overcastChoices.targets = draft.magicOvercastTargets;
            if (draft.magicOvercastRange != null && draft.magicOvercastRange !== 0) overcastChoices.range = draft.magicOvercastRange;
            if (draft.magicOvercastDuration != null && draft.magicOvercastDuration !== 0) overcastChoices.duration = draft.magicOvercastDuration;
            if (draft.magicOvercastAoe != null && draft.magicOvercastAoe !== 0) overcastChoices.aoe = draft.magicOvercastAoe;
            if (draft.magicOvercastSpecial != null && draft.magicOvercastSpecial !== 0) overcastChoices.special = draft.magicOvercastSpecial;
            if (contract?.effects?.special === 'hand-of-glory' && hogTier === 'overcast6' && !overcastChoices.special) {
              overcastChoices.special = 6;
            }
            // A-01 / A-04 : options payées de Main de Gloire (+3, +8) et d'Apothéose (+3 par palier, +6, +10), dépense spéciale = leur coût.
            const hogOptions = contract?.effects?.special === 'hand-of-glory' && (draft.magicHogRemoveBroken || draft.magicHogPurify)
              ? { removeBroken: Boolean(draft.magicHogRemoveBroken), purify: Boolean(draft.magicHogPurify) } : null;
            if (hogOptions) {
              const six = hogTier === 'overcast6' || (Array.isArray(draft.magicChosenStats) && draft.magicChosenStats.length === 4);
              overcastChoices.special = (six ? 6 : 0) + (hogOptions.removeBroken ? 3 : 0) + (hogOptions.purify ? 8 : 0);
            }
            const apotheoseOptions = contract?.effects?.special === 'apotheose' && (draft.magicApoSteps > 0 || draft.magicApoCritical || draft.magicApoRaise)
              ? { extraHealSteps: draft.magicApoSteps || 0, criticalHeal: Boolean(draft.magicApoCritical), raiseDead: Boolean(draft.magicApoRaise) } : null;
            if (apotheoseOptions) overcastChoices.special = apotheoseOptions.extraHealSteps * 3 + (apotheoseOptions.criticalHeal ? 6 : 0) + (apotheoseOptions.raiseDead ? 10 : 0);
            // Forme bestiale (+2 DR par trait optionnel) et Kadon (+4 DR par trait ou autre cible) : dépense spéciale = coût des options.
            const transformKind = contract?.effects?.special === 'transformation-of-kadon' ? 'kadon' : contract?.effects?.special === 'beast-form' ? 'beast' : null;
            const beastTraits = transformKind && Array.isArray(draft.magicBeastTraits) ? draft.magicBeastTraits : [];
            const kadonOtherTarget = transformKind === 'kadon' && Boolean(draft.magicKadonOther);
            if (transformKind) {
              const cost = transformationOvercastCost({ kind: transformKind, traits: beastTraits.length, otherTarget: kadonOtherTarget });
              if (cost) overcastChoices.special = cost; else delete overcastChoices.special;
            }
            const deadTargetIds = contract?.effects?.special === 'apotheose' && draft.magicApoRaise ? targetIds.filter(id => draft.magicTargetTests?.[id]?.dead === true) : [];
            const monsterStats = ['CC', 'CT', 'F', 'E', 'I', 'Ag', 'Dex', 'Soc'];
            const monsterKey = transformKind === 'kadon' && draft.magicKadonMonster && draft.magicKadonMonster !== 'manual' ? draft.magicKadonMonster : null;
            const monsterProfile = transformKind === 'kadon' && draft.magicKadonMonster === 'manual' ? {
              name: draft.magicMonsterName || undefined, size:draft.magicMonsterSize, M: draft.magicMonsterM, hp: draft.magicMonsterHp,
              caracs: Object.fromEntries(monsterStats.map(stat => [stat, draft['magicMonster' + stat]])),
              traits: String(draft.magicMonsterTraits || '').split(',').map(text => text.trim()).filter(Boolean)
            } : null;
            const arcaneOptions = contract?.effects?.special === 'arcane-unforgiving' ? {
              armorPoints: draft.magicArcaneArmorPoints || 0,
              enhancedDamage: Boolean(draft.magicArcaneEnhancedDamage),
              chooseMagicItem: Boolean(draft.magicArcaneChooseItem)
            } : null;
            if (arcaneOptions) {
              for (const key of ['damage', 'duration', 'aoe']) delete overcastChoices[key];
              const cost = arcaneOptions.armorPoints + (arcaneOptions.enhancedDamage ? 8 : 0) + (arcaneOptions.chooseMagicItem ? 3 : 0);
              if (cost) overcastChoices.special = cost; else delete overcastChoices.special;
            }
            const spellObj = magicCastingSpell(contract, { spellId, lore: draft.magicLore, channelType });
            const castInput = {
              ...extraMagicInput,
              actorId: context.actor.id,
              roll: Number(rollRaw),
              slModifier: draft.v5SlModifier || 0,
              slModifiers: divineCastingModifiers(Store.listParticipants().filter(row => targetIds.includes(row.id))),
              ...(draft.magicCriticalChoice ? { criticalChoice: draft.magicCriticalChoice } : {}),
              miscastRoll: draft.magicMiscastRoll,
              ...(draft.magicMajorRoll ? { majorRoll: draft.magicMajorRoll } : {}),
              ...(Object.keys(secondaryRolls).length ? { secondaryRolls } : {}),
              overcastChoices,
              advantageSources: declaredSources(draft.v5Advantages, 'Avantage déclaré'),
              disadvantageSources: declaredSources(draft.v5Disadvantages, 'Désavantage déclaré')
            };
            const castPreview = Store.previewCasting(spellObj, castInput);
            const chosenStats = Array.isArray(draft.magicChosenStats) && draft.magicChosenStats.length > 0
              ? draft.magicChosenStats
              : undefined;
            const magicOptions = {
              ...extraMagicInput,
              actorId: context.actor.id,
              ...(isBrokenActor(context.actor)&&typeof draft.brokenEscapeVisibility==='boolean'?{brokenEscapeFacts:{visibleToAnyEnemy:draft.brokenEscapeVisibility}}:{}),
              targetIds,
              roll: Number(rollRaw),
              slModifier: draft.v5SlModifier || 0,
              miscastRoll: draft.magicMiscastRoll,
              ...(draft.magicMajorRoll ? { majorRoll: draft.magicMajorRoll } : {}),
              ...(Object.keys(secondaryRolls).length ? { secondaryRolls } : {}),
              ...(draft.magicCriticalChoice ? { criticalChoice: draft.magicCriticalChoice } : {}),
              ...(draft.magicMjChoice ? { mjChoice: draft.magicMjChoice } : {}),
              ...(draft.magicResistanceRoll != null ? {
                resistanceRoll: draft.magicResistanceRoll,
                fellowshipRoll: draft.magicResistanceRoll,
                agilityRoll: draft.magicResistanceRoll,
                enduranceRoll: draft.magicResistanceRoll
              } : {}),
              ...(draft.magicVortexDirection ? { direction: draft.magicVortexDirection } : {}),
              ...(draft.magicVortexWillpower ? { willpowerSuccess: draft.magicVortexWillpower } : {}),
              ...(draft.magicVortexDirectionRoll != null ? { directionRoll: draft.magicVortexDirectionRoll } : {}),
              ...(draft.magicVortexDistance != null ? { distanceRoll: draft.magicVortexDistance } : {}),
              castingPreview: castPreview,
              castResult: castPreview,
              castingSl: castPreview.testSl ?? 0,
              totalCastingSl: castPreview.totalCastingSl ?? 0,
              castRoll: Number(rollRaw),
              ...(arcaneOptions ? { arcaneOptions, arcaneTargets: draft.magicArcaneTargets || {} } : {}),
              overcastDamageBonus: castPreview.overcast?.benefits?.damage || 0,
              overcastChoices,
              attributeActive: true,
              attributeTargets: draft.magicAttributeTargets || {},
              secondaryTargets: draft.magicSecondaryTargets || {},
              domainFacts: draft.magicSpellFacts || {},
              mountedRideTests: draft.magicMountedRideTests || {},
              ctRoll: draft.magicCtRoll,
              secondaryRolls: { ...(draft.magicSecondaryRolls || {}), ...secondaryRolls },
              hogTier,
              chosenStats,
              roll3d10: draft.magicRoll3d10,
              ...(hogOptions ? { hogOptions, ...(draft.magicHealRoll != null ? { healRoll: draft.magicHealRoll } : {}) } : {}),
              ...(apotheoseOptions ? { apotheoseOptions, ...(typeof draft.magicApoCriticalTest === 'boolean' ? { criticalHealTest: draft.magicApoCriticalTest } : {}) } : {}),
              ...(monsterProfile ? { monsterProfile } : {}),
              ...(Number.isInteger(draft.magicDurationAmount) && draft.magicDurationAmount > 0 ? { mjDuration: { amount: draft.magicDurationAmount, unit: draft.magicDurationUnit || 'rounds' } } : {}),
              beastKey: draft.magicBeastKey || undefined,
              ...(transformKind ? { beastTraits, ...(monsterKey ? { monsterKey } : {}), ...(kadonOtherTarget ? { kadonOtherTarget } : {}) } : {}),
              ...(deadTargetIds.length ? { deadTargetIds } : {})
            };
            const spellPreview = contract
              ? Store.previewSpellExecution(contract.id, magicOptions)
              : null;
            draft.preview = {
              v5MagicKind: 'cast',
              actorId: context.actor.id,
              targetId: context.target?.id || null,
              targetIds,
              spellId: contract?.id || spellId,
              contract,
              castPreview,
              spellPreview,
              baseRevision: typeof Store.getLocalRevision === 'function' ? Store.getLocalRevision() : undefined,
              operationId: spellPreview?.operationId || uid(),
              magicOptions,
              castInput
            };
          }
          // U8 Q19 : les questions d'États restées sans réponse (Brisé, Enchevêtré, À terre, Aveuglé, Souillé), posées par le panneau.
          // Sans réponse, ces États ne pèsent pas en magie, comme avant.
          if (draft.preview) {
            try {
              const states = prepareMagicOptions(context.actor, context.type === 'cast' ? 'casting' : context.type, { conditionContext: draft.magicConditionContext || {}, participants: Store.listParticipants() });
              draft.preview.conditionNeeds = states.conditionNeeds || [];
              draft.preview.conditionNeedRows = states.conditionNeedRows || [];
              draft.preview.conditionDisadvantages = states.disadvantageSources || [];
              draft.preview.conditionModifiers = states.slModifiers || [];
              draft.preview.conditionRows = states.conditionRows || [];
            } catch (error) {
              // Dissipation persistante (T10) : les questions de l'aperçu refusé (séquelle, `needsInput`) restent posées ; sinon le catch les avalait.
              const rows = context.type === 'dispel'
                ? (Array.isArray(error?.needsInput) ? error.needsInput : (Array.isArray(draft.preview?.needsInput) ? draft.preview.needsInput : [])).map(row => ({ ...row }))
                : [];
              draft.preview.conditionNeeds = rows.filter(row => !/^sequela/.test(row.field || '')).map(row => row.label);
              draft.preview.conditionNeedRows = rows;
              draft.preview.conditionDisadvantages = []; draft.preview.conditionModifiers = [];
            }
          }
        } catch (error) {
          draft.preview = null;
          // MJ 09/11 CA29 (T10) : une question de séquelle sans réponse refuse le jet ; l'aperçu refusé garde ses questions pour
          // que le panneau les pose (sinon elles disparaissaient avec l'aperçu).
          if (Array.isArray(error?.needsInput) && error.needsInput.length) {
            const rows = error.needsInput.map(row => ({ ...row }));
            draft.preview = { v5MagicKind: context.type === 'cast' ? 'cast' : context.type, ready: false, refusedForQuestions: true, error: error.message,
              actorId: context.actor.id, conditionNeeds: rows.filter(row => !/^sequela/.test(row.field || '')).map(row => row.label), conditionNeedRows: rows,
              conditionDisadvantages: [], conditionModifiers: [], baseRevision: typeof Store.getLocalRevision === 'function' ? Store.getLocalRevision() : undefined };
          } else draft.error = calculationError(error);
        }
        render(draft.error && draft.error.field !== 'general' ? `roll-${draft.error.field}` : focusKey);
        return;
      }
      if (typeof Store.previewResolution !== 'function') return;
      draft.error = null;
      draft.comparison = null;
      try {
        const input = buildResolutionInput(context, draft);
        draft.preview = Store.previewResolution(input);
      } catch (error) {
        draft.preview = null;
        draft.error = calculationError(error);
      }
      render(draft.error && draft.error.field !== 'general' ? `roll-${draft.error.field}` : focusKey);
    },
    // Mêmes jets pour chaque cible possible (adversaires puis alliés), sans rien
    // appliquer. Le jet de défense, s'il est saisi, est opposé à la valeur de
    // défense propre à chaque cible.
    async compare() {
      let context = playContext();
      const draft = state.resolution;
      if (!context.actor || !context.action || typeof Store.previewResolution !== 'function' || draft.busy) return;
      // La portée lue sur la carte ne vaut que pour la cible sélectionnée : chaque autre cible demande la sienne.
      const mapContexts = new Map();
      if (withoutMapBand(draft.v5Context || {}) !== (draft.v5Context || {}) && draft.v5Context) {
        const { actor, action, groups, target: current } = context;
        draft.busy = true;
        render('compare');
        try {
          await Promise.all([...groups.adversaries, ...groups.allies].filter(row => row.id !== current?.id)
            .map(async row => mapContexts.set(row.id, await mapContextForTarget(actor, action, row, draft.v5Context))));
        } finally { draft.busy = false; }
        if (state.resolution !== draft) return;
        context = playContext();
        if (context.actor?.id !== actor.id || !context.action) { render(); return; }
      }
      const roll = String(draft.attackRoll).trim();
      const defenseRoll = String(draft.defenseRoll).trim();
      draft.preview = null;
      // Les jets de critique visaient l'aperçu remplacé par la comparaison.
      resetCritical(draft);
      draft.error = null;
      try {
        draft.comparison = [...context.groups.adversaries, ...context.groups.allies].map(target => {
          const input = { actor: context.actor, action: { ...context.action, type: context.type }, targetId: target.id, roll, ammunitionId: draft.ammunitionId, ammunitionArbitrated: draft.ammunitionArbitrated, protectionContext: target.id === context.target?.id ? draft.protectionContext : {}, ...(isBrokenActor(context.actor)&&typeof draft.brokenEscapeVisibility==='boolean'?{brokenEscapeFacts:{visibleToAnyEnemy:draft.brokenEscapeVisibility}}:{}) };
          if (['attack','opposition'].includes(context.type) && defenseRoll) {
            // Même choix que pour la cible courante s'il existe chez elle, sinon son défaut ; la cible
            // courante garde la valeur affichée (saisie à la main comprise), comme pour « Calculer ».
            const { option } = defenseChoice(target);
            const shown = option.value === 'Autre' || target.id === context.target?.id ? draft.defenseBase : null;
            if ((shown ?? option.base) == null || shown === '' || !Number.isInteger(Number(shown ?? option.base))) throw userError(`Précisez le score de défense de ${target.name} avant la comparaison.`);
            input.defense = { extensions:option.extensions,attr:option.attr,roll: defenseRoll, base: (shown ?? option.base) ?? 0, mod: option.mod || 0, qualities: option.qualities || [], label: option.statLabel, v5: { ...defenseV5Input({ ...context, defense: { option } }, target.id === context.target?.id ? draft : { ...draft, defenseKind: null, defenseSlModifier: null, defenseAdvantages: 0, defenseDisadvantages: 0, defenseContext: {} }), choice: null } };
          }
          // Le surnombre saisi ne vaut que pour la cible sélectionnée.
          // Chaque cible comparée reçoit ses propres engagements déduits ; les saisies de la cible sélectionnée ne la suivent pas.
          const base = target.id === context.target?.id ? v5Input(context, draft) : v5Input({ ...context, target }, { ...draft, v5Context: withoutOutnumberContext(mapContexts.get(target.id) || draft.v5Context || {}) });
          input.v5 = { ...base, targetSize: target.id === context.target?.id ? draft.targetSize : null, choice: null };
          return { targetId: target.id, name: target.name, hp: target.hp, preview: Store.previewResolution(input) };
        });
      } catch (error) {
        draft.comparison = null;
        draft.error = calculationError(error);
      }
      render(draft.error && draft.error.field !== 'general' ? `roll-${draft.error.field}` : 'compare');
    },
    choose(targetId) {
      const draft = state.resolution;
      const entry = draft.comparison?.find(item => item.targetId === targetId);
      if (!entry || draft.busy) return;
      if(previewIsStale(entry.preview)){
        rejectStalePreview();
        return;
      }
      state.targetChoice = targetId;
      draft.targetSize = entry.preview.input.v5?.targetSize ?? null;
      // playContext relit la valeur de défense de la nouvelle cible ; « Autre » garde la saisie.
      if (draft.defenseStat !== 'Autre') draft.defenseBase = entry.preview.input.defense?.base == null ? null : String(entry.preview.input.defense.base);
      const comparedDefense = defenseChoice(readParticipants(Store).find(item => item.id === targetId));
      draft.defenseSource = comparedDefense.option.value === 'Autre' ? 'Autre' : `${targetId}|${comparedDefense.option.value}|${comparedDefense.option.base}`;
      draft.defenseKind = entry.preview.input.defense?.v5?.kind ?? null;
      draft.defenseSlModifier = entry.preview.input.defense?.v5?.slModifier ?? null;
      draft.defenseAdvantages = entry.preview.input.defense?.v5?.advantageSources?.length || 0;
      draft.defenseDisadvantages = entry.preview.input.defense?.v5?.disadvantageSources?.length || 0;
      draft.defenseContext = entry.preview.input.defense?.v5?.context || {};
      draft.protectionContext = entry.preview.input.protectionContext || {};
      draft.v5Choice = null;
      draft.defenseChoice = null;
      draft.preview = entry.preview;
      draft.comparison = null;
      render('apply');
    },
    async apply() {
      const draft = state.resolution;
      if (!draft.preview || (!callbacks.applyResolution && !draft.preview.v5MagicKind) || draft.busy) return;
      if(previewIsStale(draft.preview)){
        rejectStalePreview();
        return;
      }
      // Clic direct sur « Appliquer » après avoir tapé un jet de critique : l'aperçu est
      // d'abord recalculé et montré, rien n'est appliqué avec l'ancien.
      if (!draft.preview.v5MagicKind && criticalRollsChanged(draft)) {
        resolutionHandlers.calculate('apply');
        return;
      }
      draft.busy = true;
      render();
      let focusKey = 'apply';
      try {
        let result;
        if (draft.preview.v5MagicKind === 'dispel') {
          result = await Store.applyDispelPersistent(draft.preview);
        } else if (draft.preview.v5MagicKind === 'channelling') {
          result = await Store.applyChannelling(draft.preview, { actorId: draft.preview.actorId });
        } else if (draft.preview.v5MagicKind === 'cast') {
          if (draft.preview.contract) {
            result = await Store.applySpellExecution(draft.preview.spellId, {
              ...draft.preview.magicOptions,
              actorId: draft.preview.actorId,
              targetIds: draft.preview.targetIds,
              baseRevision: draft.preview.baseRevision,
              operationId: draft.preview.operationId,
              impactId: draft.magicImpactMode === true && draft.magicImpact?.status === 'placed' ? draft.magicImpact.queryId : null,
              preview: draft.preview.spellPreview
            });
          } else {
            result = await Store.applyCasting(draft.preview.castPreview, { actorId: draft.preview.actorId });
          }
        } else {
          result = await callbacks.applyResolution(draft.preview);
        }
        if (result?.ok === false) throw userError(typeof result.error === 'string' ? result.error : result.error?.message || 'Résultat non enregistré : réessayez.');
        if (result?.status === 'stale') {
          draft.error = { field: 'general', message: 'La partie a changé depuis le calcul : recalculez.' };
          focusKey = 'calculate';
        } else if (result?.applied === false && result?.error) {
          draft.error = { field: 'apply', message: result.error };
          focusKey = 'calculate';
        } else {
          // Tir double À répétition : après le premier tir, le second est préparé (même arme, même cible) avec le premier tir déjà désigné.
          const firstOfDouble = draft.preview.input?.v5?.context?.repeaterDoubleShot === true && draft.preview.input.v5.context.repeaterSecondShot !== true && draft.preview.resolutionId ? draft.preview.resolutionId : null;
          draft.ignoredConditions = [];
          draft.attackRoll = '';
          draft.defenseRoll = '';
          draft.v5Choice = null;
          draft.defenseChoice = null;
          draft.charging = false;
          draft.extraAttack = false;
          draft.reactionId = null;
          draft.reactionAction = null;
          draft.aimed = false;
          draft.beatBlade = false;
          draft.fortuneForAdvantage=false;
          draft.fortuneAdvantageDeclarationId=null;
          if (draft.preview.v5MagicKind) resetMagicDice(draft);
          forgetAttackAnswers(draft);
          // Action de situation jouée (Surmonter la Peur…) : le panneau revient à l'action par défaut et à la cible proposée.
          if (String(draft.preview.input?.action?.id || '').startsWith('activate:')) { draft.actionKey = null; state.targetChoice = null; }
          if (firstOfDouble) {
            draft.extraAttack = true;
            draft.v5Context = { ...(draft.v5Context || {}), repeaterDoubleShot: true, repeaterSecondShot: true, freeAttackTalent: 'repeater-double', primaryResolutionId: firstOfDouble };
          }
          focusKey = 'roll-attack';
        }
        draft.preview = null;
        if (result?.status !== 'stale') resetCritical(draft);
      } catch (error) {
        draft.error = { field: 'apply', message: userMessage(error, `Résultat non appliqué : erreur interne (${error?.message || 'sans détail'}), détail en console.`) };
      } finally {
        draft.busy = false;
        render(focusKey);
      }
    },
    cancel() {
      resetCritical(state.resolution);
      resetMagicDice(state.resolution);
      state.resolution.preview = null;
      state.resolution.comparison = null;
      state.resolution.error = null;
      render('calculate');
    }
  };

  // U3 (05/11) : panneaux d'équipement montrés en puces sur la fiche du combattant (equipmentChips), plus en blocs
  // pleine largeur dans la colonne. Leur fonction est inchangée.
  function paviseSetupPanel(actor){
    const carriedPavises=(actor?.equipment||[]).filter(item=>item.kind==='shield'&&/pavise|pavois/i.test(item.name||item.id||''));
    if(!carriedPavises.length)return null;
    {
      const deploymentPanel=node('section','workspace-chip-panel workspace-pavise-setup');
      deploymentPanel.setAttribute('aria-label','Mise en place du pavois');
      deploymentPanel.appendChild(node('h3','workspace-card-title','Mise en place du pavois'));
      for(const item of carriedPavises){
        const deployment=actor?.extensions?.v5?.paviseDeploymentByItemId?.[item.id]||null,wrap=node('div','workspace-v5-context');
        let actionAvailable=false,actionBlock='';
        try{
          const clock=Store.getActionClock(),isCurrent=readCombat(Store).currentActorId===actor.id,spent=Store.listTurnActions(actor.id).length>0,sameTurnSecond=deployment?.actionsPaid===1&&deployment.lastTurnId===clock.turnId;
          actionAvailable=Boolean(isCurrent&&clock.turnId&&!spent&&!sameTurnSecond);
          if(!isCurrent)actionBlock='Le porteur doit être l’acteur courant.';else if(!clock.turnId)actionBlock='Tour non suivi : l’Action ne peut pas être dépensée.';else if(spent)actionBlock='Une Action a déjà été dépensée pendant ce Tour.';else if(sameTurnSecond)actionBlock='La seconde Action exige un Tour ultérieur.';
        }catch{actionBlock='État de combat indisponible.';}
        const progress=deployment?.status==='planted'?`Planté face au ${deployment.facing} · 2/2 Actions`:deployment?.actionsPaid===1?`Première Action dépensée · face au ${deployment.facing} · en attente d’un autre Tour`: 'Non planté · 0/2 Actions';
        wrap.appendChild(node('p','workspace-result-line',`${item.name||item.id} · ${progress}`));
        if(deployment?.status!=='planted'){
          const label=node('label','workspace-type','Direction choisie par le MJ'),choice=document.createElement('select');
          choice.setAttribute('aria-label',label.textContent);
          choice.append(new Option('Choisir…',''));
          for(const [value,text] of [['north','Nord'],['south','Sud'],['east','Est'],['west','Ouest']])choice.append(new Option(text,value));
          choice.value=deployment?.facing||'';
          label.append(choice);
          wrap.appendChild(label);
          const error=node('p','workspace-error'),apply=button(deployment?.actionsPaid===1?'Dépenser la seconde Action au prochain Tour':'Dépenser la première Action de mise en place','workspace-primary');
          apply.type='button';
          choice.addEventListener('change',()=>{apply.disabled=Boolean(!choice.value||!actionAvailable||state.busy||!Store);});
          apply.addEventListener('click',async()=>{
            apply.disabled=true;
            error.textContent='';
            try{
              const plan=Store.previewV5PaviseDeployment({actorId:actor.id,equipmentId:item.id,direction:choice.value});
              if(!plan.ready)throw new Error(plan.error||'Mise en place non disponible.');
              const result=await Store.applyV5PaviseDeployment(plan);
              if(result?.status!=='applied')throw new Error(result?.reason||'Action du pavois non enregistrée.');
              render();
            }catch(cause){
              error.textContent=userMessage(cause,'Action du pavois non enregistrée.');
              apply.disabled=false;
            }
          });
          apply.disabled=Boolean(!choice.value||!actionAvailable||state.busy||!Store);
          wrap.append(error,apply);
          if(actionBlock)wrap.appendChild(node('p','workspace-muted',actionBlock));
        }
        deploymentPanel.appendChild(wrap);
      }
      deploymentPanel.appendChild(node('p','workspace-muted','Chaque clic dépense et journalise une Action du Tour courant. La seconde Action doit être dépensée à un Tour ultérieur; la protection n’est active qu’après les deux dépenses.'));
      return deploymentPanel;
    }
  }
  function leviathanPanel(actor){
    const leviathanPieces=(actor?.equipment||[]).filter(item=>/leviathan plate|plate de leviathan/i.test(item.name||item.id||''));
    if(!leviathanPieces.length)return null;
    {
      const panel=node('section','workspace-chip-panel workspace-leviathan-encumbrance');
      panel.setAttribute('aria-label','Encombrement de la plate de léviathan');
      panel.appendChild(node('h3','workspace-card-title','Encombrement de la plate de léviathan'));
      for(const item of leviathanPieces){
        const wrap=node('div','workspace-v5-context'),baseline=item.extensions?.v5?.metalEquivalentEncumbrance;
        const effective=effectiveSupplementalEncumbrance(item,baseline);
        wrap.appendChild(node('p','workspace-result-line',effective===null?`${item.name} · saisissez l’Encombrement de la pièce métallique équivalente pour calculer cet objet.`:`${item.name} · métal ${baseline} · léviathan ${effective} Encombrement (−1)`));
        const label=node('label','workspace-type','Encombrement de la pièce métallique équivalente (MJ)');
        const input=document.createElement('input');
        input.type='number';
        input.min='1';
        input.step='1';
        input.value=baseline??'';
        input.setAttribute('aria-label',label.textContent);
        label.append(input);
        wrap.appendChild(label);
        const error=node('p','workspace-error'),save=button('Enregistrer la référence métal','workspace-primary');
        save.type='button';
        save.addEventListener('click',async()=>{
          save.disabled=true;
          error.textContent='';
          try{
            const value=Number(input.value);
            if(!Number.isSafeInteger(value)||value<1)throw new Error('Saisissez un Encombrement métallique entier positif.');
            const fresh=(Store.listParticipants?.()||[]).find(row=>row.id===actor.id)||actor;
            const equipment=(fresh.equipment||[]).map(row=>row.id!==item.id?row:{...row,extensions:{...(row.extensions||{}),v5:{...(row.extensions?.v5||{}),metalEquivalentEncumbrance:value}}});
            const result=await Store.updateParticipant(fresh.id,{equipment});
            if(result?.ok===false)throw new Error(result.error||'Référence non enregistrée.');
            render();
          }catch(cause){
            error.textContent=userMessage(cause,'Référence non enregistrée.');
            save.disabled=false;
          }
        });
        wrap.append(error,save);
        panel.appendChild(wrap);
      }
      panel.appendChild(node('p','workspace-muted','Calcul stocké sur l’objet : Encombrement de la pièce métallique équivalente moins 1. Aucun autre objet ni PA/Taille ne change.'));
      return panel;
    }
  }
  // Test de recharge en cours de saisie, par combattant et par arme, gardé d'un rendu à l'autre jusqu'à son enregistrement.
  const reloadTests=new Map();
  function reloadPanel(actor){
    const reloadWeapons=(actor?.equipment||[]).filter(item=>item.kind==='weapon'&&!/griffonsfoot/i.test(item.name||'')&&item.keywords?.some(row=>['a-repetition','recharge','salve','salvo'].includes(typeof row==='string'?row:row?.id)));
    if(!reloadWeapons.length)return null;
    {
      const reloadPanel=node('section','workspace-chip-panel workspace-weapon-reload');
      reloadPanel.setAttribute('aria-label','Rechargement des armes');
      reloadPanel.appendChild(node('h3','workspace-card-title','Rechargement des armes'));
      for(const weapon of reloadWeapons){
        const state=weapon.extensions?.v5?.reloadState,wrap=node('div','workspace-v5-context');
        const title=node('p','workspace-result-line',`${weapon.name||weapon.id} · ${describeV5ReloadState(state||initialV5ReloadState(weapon).state)}`);
        wrap.appendChild(title);
        const error=node('p','workspace-error'),testKey=`${actor.id}:${weapon.id}`;
        const apply=async input=>{try{
          error.textContent='';
          const plan=Store.previewV5WeaponReload({actorId:actor.id,equipmentId:weapon.id,...input});
          if(!plan.ready)throw userError(plan.error||'Rechargement à préciser.');
          const saved=await Store.applyV5WeaponReload(plan);
          if(saved?.status!=='applied')throw userError(V5_RELOAD_REASON_LABELS[saved?.reason]||saved?.reason||'Rechargement non enregistré.');
          reloadTests.delete(testKey);
          render();
        }catch(cause){error.textContent=userMessage(cause,'Rechargement non enregistré.');}};
        if(!state&&weapon.keywords?.some(row=>(typeof row==='string'?row:row?.id)==='a-repetition'&&String(row?.parameter).toLowerCase()==='variable')){
          const label=node('label','workspace-type','Capacité du chargeur arbitrée par le MJ '),capacity=document.createElement('input');
          capacity.type='number';
          capacity.min='1';
          capacity.step='1';
          capacity.setAttribute('aria-label',`Capacité arbitrée — ${weapon.name||weapon.id}`);
          const decide=button('Enregistrer l’arbitrage','workspace-primary');
          decide.type='button';
          decide.addEventListener('click',()=>{
            if(!capacity.value){
              error.textContent='Saisissez une capacité entière positive.';
              return;
            }
            apply({operation:'arbitrate',repeaterRating:Number(capacity.value)});
          });
          label.append(capacity);
          wrap.append(label,decide);
        }
        const begin=button('Commencer la recharge','workspace-secondary');
        begin.type='button';
        begin.addEventListener('click',()=>apply({operation:'begin'}));
        begin.disabled=state?.reloading===true;
        wrap.appendChild(begin);
        if(state?.reloading){
          wrap.append(testRollFields({subject:actor,spec:reloadTestSpec(actor,weapon),label:`Test de recharge — ${weapon.name||weapon.id}`,participants:Store.listParticipants?.()||[],
            saved:reloadTests.get(testKey),focusPrefix:`reload-${weapon.id}`,obstinate:Store.getObstinateStatus?.(actor.id),
            onChange:answer=>{reloadTests.set(testKey,answer);error.textContent='';}}));
          wrap.append(node('p','workspace-muted','Une réussite ajoute ses DR, 1 au minimum ; un échec n’ajoute rien. Le Test est l’Action du Tour.'));
          const progress=button('Enregistrer le Test','workspace-primary');
          progress.type='button';
          progress.addEventListener('click',()=>{
            const {roll,score,context:conditionContext}=reloadTests.get(testKey)||{};
            apply({operation:'progress',roll,score,conditionContext,expectedWeaponRevision:state.revision});
          });
          wrap.append(progress);
        }
        wrap.appendChild(error);
        reloadPanel.appendChild(wrap);
      }
      return reloadPanel;
    }
  }
  // Test de Résistance d'un choc d'amputation : jet saisi et son issue, gardés d'un rendu à l'autre.
  const amputationRolls=new Map();
  // T10 : réponses du MJ au Test de Guérison de chaque extraction, gardées d'un rendu à l'autre jusqu'au retrait.
  const extractionContexts=new Map();
  function lodgedProjectilesPanel(participants,roster){
    const lodged=(participants||[]).flatMap(participant=>(participant.extensions?.v5?.lodgedProjectiles||[]).filter(row=>row.removed!==true).map(projectile=>({participant,projectile})));
    if(!lodged.length)return null;
    {
      const panel=node('section','workspace-chip-panel workspace-impaled-projectiles');
      panel.setAttribute('aria-label','Projectiles fichés');
      panel.appendChild(node('h3','workspace-card-title','Projectiles fichés — Empaleuse'));
      for(const {participant,projectile} of lodged){
        const wrap=node('div','workspace-v5-context');
        // K3 : le projectile est nommé (Flèche, Carreau, Balle…), pas par l'identifiant de la munition suivie.
        const ammoType=projectile.ammunitionType||String(projectile.ammunitionId||'').split(':').pop();
        const ammo=V5_GENERIC_PROJECTILES.find(row=>row.id===ammoType||row.id===deduceV5GenericProjectile(ammoType))?.label||projectile.ammunitionType||'Projectile';
        wrap.appendChild(node('p','workspace-result-line',`${participant.name||participant.id} · ${ammo} · ${projectile.removal==='surgery'?'chirurgie requise':'Test de Guérison requis'} · 1 Blessure bloquée`));
        const error=node('p','workspace-error');
        let surgeryConfirmed=false,skillId='',testRoll='',conditionContext={...(extractionContexts.get(projectile.id)||{})};
        let healerId='',externalHealer=false,extName='',extScore='';
        const rosterAll = Array.isArray(roster) && roster.length ? roster : participants;
        const healerSubject = () => externalHealer ? null : rosterAll.find(row => row.id === healerId) || participant;
        if(projectile.removal==='surgery'){
          const label=node('label','workspace-type','Le MJ confirme la chirurgie');
          const check=document.createElement('input');
          check.type='checkbox';
          check.addEventListener('change',()=>{surgeryConfirmed=check.checked;});
          label.prepend(check);
          wrap.appendChild(label);
        }else{
          // Le Test de Guérison est fait par un soigneur : la victime, un autre participant actif
          // possédant Guérison, ou un soigneur extérieur saisi par le MJ (nom + score).
          const healerSkills=()=>(healerSubject()?.skills||[]).filter(row=>/gu[eé]rison|heal/iu.test(row.name||row.nom||''));
          const healerLabel=node('label','workspace-type','Soigneur effectuant le Test de Guérison');
          const healerSelect=document.createElement('select');
          healerSelect.setAttribute('aria-label',healerLabel.textContent);
          healerSelect.append(new Option('La victime elle-même',''));
          for(const row of rosterAll.filter(row=>row.id!==participant.id&&(row.skills||[]).some(s=>/gu[eé]rison|heal/iu.test(s.name||s.nom||''))))
            healerSelect.append(new Option(row.name||row.id,row.id));
          healerSelect.append(new Option('Soigneur extérieur…','__externe__'));
          const select=document.createElement('select');
          select.setAttribute('aria-label',`Compétence Guérison — ${participant.name||participant.id}`);
          const populateSkills=()=>{select.replaceChildren(new Option('Choisir Guérison…',''));for(const row of healerSkills())select.append(new Option(row.name||row.nom||row.id,row.id));skillId=select.value;};
          healerSelect.addEventListener('change', () => {
            externalHealer = healerSelect.value === '__externe__';
            healerId = externalHealer ? '' : healerSelect.value;
            extWrap.hidden = !externalHealer;
            select.hidden = externalHealer;
            populateSkills();
            conditionContext = {};
            extractionContexts.delete(projectile.id);
            showQuestions([]);
            error.textContent = '';
            refreshObstinate();
          });
          healerLabel.append(healerSelect);
          const extWrap=node('span','workspace-extraction-external');
          const extNameLabel=node('label','workspace-type','Nom du soigneur extérieur');
          const extNameInput=document.createElement('input');
          extNameInput.type='text';
          extNameInput.setAttribute('aria-label','Nom du soigneur extérieur');
          extNameInput.addEventListener('input',()=>{extName=extNameInput.value;});
          extNameLabel.append(extNameInput);
          const extScoreLabel=node('label','workspace-type','Score de Guérison (extérieur)');
          const extScoreInput=document.createElement('input');
          extScoreInput.type='number';extScoreInput.min='0';extScoreInput.max='100';extScoreInput.step='1';
          extScoreInput.setAttribute('aria-label','Score de Guérison du soigneur extérieur');
          extScoreInput.addEventListener('input',()=>{extScore=extScoreInput.value;});
          extScoreLabel.append(extScoreInput);
          extWrap.append(extNameLabel,extScoreLabel);
          extWrap.hidden=true;
          populateSkills();
          select.addEventListener('change',()=>{skillId=select.value;});
          const input=document.createElement('input');
          input.type='number';
          input.min='1';
          input.max='100';
          input.step='1';
          input.setAttribute('aria-label',`d100 du Test de Guérison — ${participant.name||participant.id}`);
          input.addEventListener('input',()=>{testRoll=input.value;});
          wrap.append(healerLabel,extWrap,select,input);
          // T10 : Obstiné avant le jet et questions d'États ou de séquelle du Test de Guérison (refus précédent), réponse dans `conditionContext`.
          const talentSlot = node('span');
          const refreshObstinate = () => {
            const healer = healerSubject();
            const obstinate = healer && renderObstinateChoice(healer, conditionContext.preRollTalent, value => {
              conditionContext = { ...conditionContext };
              if (value === 'strong-minded') conditionContext.preRollTalent = value;
              else delete conditionContext.preRollTalent;
            }, { focusKey: `extraction-${projectile.id}-pre-roll-talent`, status: Store.getObstinateStatus?.(healer.id) });
            talentSlot.replaceChildren();
            if (obstinate) talentSlot.append(obstinate);
          };
          wrap.append(talentSlot);
          refreshObstinate();
        }
        const questionsBox=node('div','workspace-extraction-questions');
        // Aperçu recalculé à chaque réponse (le message d'attente et les questions suivent), appliqué seulement au clic.
        const recompute=()=>{
          const plan=Store.previewV5ProjectileExtraction({participantId:participant.id,projectileId:projectile.id,
            method:projectile.removal==='surgery'?'surgery':'heal-test',surgeryConfirmed,
            skillId:externalHealer?undefined:skillId,roll:testRoll===''?undefined:Number(testRoll),
            ...(healerId?{healerId}:{}),
            ...(externalHealer?{externalHealer:{name:extName,score:extScore===''?undefined:Number(extScore)}}:{}),
            conditionContext});
          extractionContexts.set(projectile.id,conditionContext);
          showQuestions((plan.needsInput||[]).map(row=>({...row,answerAt:''})));
          error.textContent=plan.ready?'':plan.error||'';
          return plan;
        };
        const showQuestions=rows=>{questionsBox.replaceChildren();const box=renderTestQuestions(rows,{root:conditionContext,onChange:next=>{conditionContext=next;recompute();},
          subjectOf:healerSubject,title:'À préciser avant le Test de Guérison',focusPrefix:`extraction-${projectile.id}`,answeredAt:['']});if(box)questionsBox.append(box);};
        wrap.append(questionsBox);
        const apply=button('Enregistrer le retrait','workspace-primary');
        apply.type='button';
        apply.addEventListener('click',async()=>{try{
          error.textContent='';
          const plan=recompute();
          if(!plan.ready)throw new Error(plan.error);
            const result=await Store.applyV5ProjectileExtraction(plan);
            if(result?.status!=='applied')throw new Error(result?.reason||'Retrait non enregistré.');
            extractionContexts.delete(projectile.id);
            render();
        }catch(cause){error.textContent=userMessage(cause,'Retrait non enregistré.');}});
        wrap.append(apply,error);
        panel.appendChild(wrap);
      }
      return panel;
    }
  }
  function equipmentChip(label,panel){
    const chip=node('details','workspace-equipment-chip');
    chip.append(node('summary','workspace-state-chip',label),panel);
    return chip;
  }
  // Libellés stables (sans état) : U2 retrouve la puce ouverte d'un rendu à l'autre ; le compteur « (N) » est ignoré.
  function equipmentChips(participant,role,roster){
    const chips=[];
    if(role==='actor'){
      const pavise=paviseSetupPanel(participant);if(pavise)chips.push(equipmentChip('Pavois',pavise));
      const leviathan=leviathanPanel(participant);if(leviathan)chips.push(equipmentChip('Plate de léviathan',leviathan));
      const reload=reloadPanel(participant);if(reload)chips.push(equipmentChip('Rechargement',reload));
    }
    const count=(participant.extensions?.v5?.lodgedProjectiles||[]).filter(row=>row.removed!==true).length;
    const lodged=count?lodgedProjectilesPanel([participant],roster):null;
    if(lodged)chips.push(equipmentChip(`Projectiles fichés (${count})`,lodged));
    if(!chips.length)return null;
    const row=node('div','workspace-equipment-chips');
    row.setAttribute('aria-label',`Équipement en jeu — ${participant.name||participant.id}`);
    row.append(...chips);
    return row;
  }

  function renderCenter(context) {
    const center = play.center;
    center.replaceChildren();
    let suddenDeathEnabled = false;
    try { suddenDeathEnabled = Store.isSuddenDeathEnabled() === true; } catch {}
    // U3 (05/11) : le réglage de table vit dans « Règles de table », fermé, en bas de la colonne ; la bannière
    // n'apparaît que lorsqu'un figurant est à 0 Blessure et qu'une décision du MJ est attendue.
    const suddenDeathCandidates = !suddenDeathEnabled ? [] : (context.participants || []).filter(row => ['PNJ', 'Créature'].includes(row.kind)
      && Number(row.hp) === 0 && row.extensions?.v5?.dead !== true
      && !(row.states || []).some(state => state.key === 'inconscient' || state.name === 'Inconscient'));
    // Refonte E2 : la bannière de mort subite est remplacée par la case « À décider » (zone de droite, combat-decisions.js).
    decisionForms.clear();
    const tableRules = () => {
      const details = node('details', 'workspace-card workspace-table-rules');
      details.appendChild(node('summary', '', 'Règles de table'));
      const suddenDeath = node('section', 'workspace-sudden-death-setting');
      suddenDeath.setAttribute('aria-label', 'Réglage de table : mort subite des figurants');
      const optionLabel = node('label', 'workspace-type', 'Mort subite des figurants — désactivée par défaut');
      const option = document.createElement('input');
      option.type = 'checkbox';
      option.checked = suddenDeathEnabled;
      option.setAttribute('aria-label', 'Activer la mort subite des figurants');
      option.addEventListener('change', async () => {
        option.disabled = true;
        try {
          await Store.setSuddenDeathEnabled(option.checked);
          render();
        } catch (error) {
          option.disabled = false;
          option.checked = !option.checked;
          suddenDeath.appendChild(node('p', 'workspace-error', userMessage(error, 'Réglage non enregistré.')));
        }
      });
      optionLabel.prepend(option);
      suddenDeath.appendChild(optionLabel);
      if (suddenDeathEnabled) suddenDeath.appendChild(node('p', 'workspace-muted', suddenDeathCandidates.length
        ? 'Décision attendue : voir la case « À décider ».'
        : 'Aucun figurant à 0 Blessure à arbitrer.'));
      details.appendChild(suddenDeath);
      return details;
    };
    // Refonte E5 : quand la saisie de l'initiative est ouverte (lancement d'une rencontre, « Commencer le combat »), la zone
    // centrale la porte à la place de la feuille latérale ; les mêlées se réduisent à la liste « En attente » (renforts).
    // Elle se referme d'elle-même dès que l'initiative est faite ou que le round 1 a commencé.
    let initiativeDone = false;
    // « Faite » = chaque combattant actif a son initiative (même règle que « Commencer le combat », 11/12/2026) :
    // sinon le plateau, que « Commencer » ouvre, se refermerait aussitôt et le bouton semblerait mort.
    try { initiativeDone = Number(context.combat.round) > 0 || (typeof Store.isCombatInitiativeComplete === 'function' ? Store.isCombatInitiativeComplete() : typeof Store.isCombatInitiativeInitialized === 'function' && Store.isCombatInitiativeInitialized()); } catch { initiativeDone = false; }
    if (initiativeDone || !context.participants.length) callbacks.endInitiative?.();
    const initiativePending = Boolean(callbacks.renderInitiative && callbacks.initiativeOpen?.()) && !initiativeDone && context.participants.length > 0;
    play.grid.classList.toggle('is-initiative', initiativePending);
    if (initiativePending) {
      const board = node('section', 'workspace-card workspace-initiative');
      board.dataset.initiative = 'board';
      callbacks.renderInitiative(board);
      mountTableRules(null);
      center.append(board, tableRules());
      return;
    }
    if (!context.participants.length) {
      const empty = node('div', 'workspace-empty workspace-card workspace-play-empty');
      empty.appendChild(node('h2', '', 'Aucune rencontre en cours'));
      const prepare = button('Préparer une rencontre', 'workspace-primary', { 'data-focus-key': 'begin-encounter' });
      prepare.dataset.workspaceAction = 'begin-encounter';
      prepare.disabled = !callbacks.beginEncounter;
      if (!callbacks.beginEncounter) prepare.title = 'Action indisponible';
      empty.append(prepare, node('p', 'workspace-muted', 'ou ajoutez un profil depuis le panneau Profils'));
      center.appendChild(empty);
      const prepared = encounterList({ compact: true });
      if (prepared.list) center.append(rubric('Rencontres préparées'), prepared.list);
      mountTableRules(null);
      center.appendChild(tableRules());
      return;
    }
    const duel = node('div', 'workspace-duel');
    duel.append(renderSheet(context.actor, 'actor', context), renderSheet(context.target, 'target', context));
    center.appendChild(duel);
    const escapePanel=brokenEscapePanel.render(context.participants,context.actor?.id);
    if(escapePanel)center.appendChild(escapePanel);

    const draft = state.resolution;
    let previousWeaponAttacks = [], resolutionClock = {};
    try {
      const clockRound=Store.getActionClock(context.actor?.id).round,clockTurnIndex=Store.getTurnIndex({scene:true});
      if(Number.isSafeInteger(clockRound)&&clockRound>0)resolutionClock.currentRound=clockRound;
      if(Number.isSafeInteger(clockTurnIndex)&&clockTurnIndex>0)resolutionClock.currentTurnIndex=clockTurnIndex;
      previousWeaponAttacks = Store.listTurnActions(context.actor?.id).filter(row => row.kind === 'action' && row.targetId)
        .map(row => ({ ...row, weaponName: context.actor?.equipment?.find(item => item.id === row.weaponId)?.name || 'Action' }));
    } catch { previousWeaponAttacks = []; }
    center.appendChild(renderResolutionPanel({
      draft,
      actor: context.actor,participants:context.participants,
      actions: context.actions,
      actionKey: draft.actionKey,
      type: context.type,
      target: context.target,
      groups: context.groups,
      defense: context.defense,
      previousWeaponAttacks,
      resolutionClock,
      getObstinateStatus: id => Store.getObstinateStatus?.(id),
      getObstinateIdentity: id => Store.getObstinateIdentity?.(id),
      canCalculate: typeof Store.previewResolution === 'function' || ['channelling', 'cast', 'dispel'].includes(context.type),
      canApply: Boolean(callbacks.applyResolution || ['channelling', 'cast', 'dispel'].includes(context.type)),
      canDeclareCombatAction: Boolean(callbacks.declareCombatAction),
      canDeclareCombatMovement: Boolean(callbacks.declareCombatMovement),
      scene: Store.getSceneCircumstances?.() || null,
      turnFacts: (() => { try { return Store.getV5TurnFacts?.(context.actor?.id) || {}; } catch { return {}; } })(),
      handlers: resolutionHandlers
    }));

    // Refonte E4b : prières et corruption s'ouvrent DANS la case centrale (menu « Sort, prière, Corruption… » de la
    // résolution, ou décision de la case « À décider »), à la place des mêlées et de la résolution ; « Fermer » les rend.
    // Les suites de combat (séquelles, convalescence, calendrier) ont quitté l'écran de combat : fin du combat et
    // espace Campagne (CA20).
    // Audit 3.10 : un panneau central ouvert depuis la carte d'un participant (même au banc) porte sur ce participant.
    const centerActor=state.centerPanel?(context.participants.find(row=>row.id===state.centerPanel.actorId)||context.actor):context.actor;
    const prayers=divinePanel.render(centerActor,context.participants);
    // Refonte E2b (décision 12) : Courroux déclenché par la prière en cours → case « À décider », jusqu'à l'application.
    const wrath=divinePanel.decision(context.actor);
    if(wrath)renderRequests.push({...wrath,onChoose:()=>{openCenterPanel('prayer');play.center.querySelector('[data-focus-key="divine-wrathRoll"]')?.focus();}});
    const corruption=corruptionPanel.render(centerActor);
    centerPanelsAvailable.clear();
    if(prayers){prayers.dataset.secondaryPanel='prayer';centerPanelsAvailable.add('prayer');}
    let corruptionDetails=null;
    if(corruption){
      const id=`corruption:${centerActor.id}`;
      corruptionDetails=node('details','workspace-card workspace-secondary-panel');
      corruptionDetails.dataset.secondaryPanel='corruption';
      corruptionDetails.open=true;
      corruptionDetails.append(node('summary','','Corruption'),corruption);
      for(const event of ['input','change'])corruptionDetails.addEventListener(event,()=>secondaryDirty.add(id),true);
      centerPanelsAvailable.add('corruption');
    }
    // Refonte E4b (CA15a) : le panneau « autres… » de la résolution s'ouvre dans la case centrale, à la place des mêlées et
    // au-dessus de la résolution, qui reste entièrement utilisable ; « Fermer » ou Échap rend les mêlées.
    const resolutionSection=center.querySelector(':scope > .workspace-resolution');
    const othersDrawer=resolutionSection?.querySelector(':scope > .workspace-resolution-drawer');
    if(othersDrawer){
      const owner=othersDrawer.closest('[data-details-owner]')?.dataset.detailsOwner;
      if(owner)othersDrawer.dataset.detailsOwner=owner;
      center.insertBefore(othersDrawer,resolutionSection);
    }
    play.grid.classList.toggle('has-circumstances-open',Boolean(othersDrawer&&!othersDrawer.hidden));
    // Refonte E4b : le formulaire de désengagement (barre d'actions, « Se désengager ») s'ouvre à la place de la résolution.
    const disengageForm=play.track.querySelector(':scope > .workspace-disengage');
    if(disengageForm){center.querySelector(':scope > .workspace-resolution')?.setAttribute('hidden','');center.appendChild(disengageForm);}
    // Un panneau ouvert pour un autre acteur actif se referme (il ne revient pas plus tard par surprise) ;
    // celui d'un participant hors zone active (au banc) reste accessible depuis sa carte « À décider » (audit 3.10).
    if(state.centerPanel&&state.centerPanel.actorId!==context.actor?.id&&(context.participants.find(row=>row.id===state.centerPanel.actorId)?.zone||'active')==='active')state.centerPanel=null;
    const wantedPanel=state.centerPanel?state.centerPanel.panel:null;
    const shownPanel=wantedPanel==='prayer'?prayers:wantedPanel==='corruption'?corruptionDetails:null;
    play.grid.classList.toggle('has-center-panel',Boolean(shownPanel));
    if(shownPanel){
      const host=node('section','workspace-card workspace-center-panel');
      host.dataset.centerPanel=wantedPanel;
      host.setAttribute('aria-label',wantedPanel==='prayer'?'Prière':'Corruption');
      const head=node('div','workspace-center-panel-head');
      head.appendChild(node('h3','workspace-rubric',`${wantedPanel==='prayer'?'Prière':'Corruption'} · ${centerActor?.name||''}`));
      const close=button('Fermer','workspace-secondary',{'data-focus-key':'center-panel-close'});
      close.addEventListener('click',()=>{state.centerPanel=null;render();});
      head.appendChild(close);
      if(shownPanel.tagName==='DETAILS')shownPanel.open=true;
      host.append(head,shownPanel);
      center.querySelector(':scope > .workspace-resolution')?.setAttribute('hidden','');
      center.appendChild(host);
    }

    // Projectiles fichés des combattants absents du duel (ni acteur ni cible) : pas de fiche où poser la puce.
    const shownIds=new Set([context.actor?.id,context.target?.id].filter(Boolean));
    const otherLodged=lodgedProjectilesPanel((context.participants||[]).filter(row=>!shownIds.has(row.id)),context.participants);
    if(otherLodged){otherLodged.classList.replace('workspace-chip-panel','workspace-card');center.appendChild(otherLodged);}

    const criticalDecisions=[];
    for(const participant of context.participants||[]){
      const v5=participant.extensions?.v5||{};
      for(const record of v5.criticalAftermath||[])if(record.sequela?.criticalDeath===true&&!record.deathDecision)criticalDecisions.push({kind:'table',participant,record});
      if(['countdown','awaiting-mj'].includes(v5.criticalDeath?.status))criticalDecisions.push({kind:'countdown',participant,countdown:v5.criticalDeath});
      if(v5.pendingStateDeath&&v5.dead!==true)criticalDecisions.push({kind:'state',participant,pending:v5.pendingStateDeath});
    }
    // Refonte E2 : chaque ligne de décision part dans sa carte de la case « À décider » (même identifiant que collectDecisions).
    {
      for(const item of criticalDecisions){
        const stateCause={bleeding:'hémorragie',poison:'poison','fire-critical':'flammes',suffocation:'asphyxie'}[item.pending?.source]||'état';
        const participant=item.participant,label=item.kind==='state'?`${participant.name} · décès proposé par ${stateCause} (Round ${item.pending.round})`:item.kind==='table'?`${participant.name} · ${item.record.effectName} (${item.record.source?.printedName||item.record.table})`:`${participant.name} · décompte arrivé à l’échéance du Round ${item.countdown.dueRound}`;
        const row=node('div','workspace-result-line workspace-critical-death-decision');
        row.setAttribute('aria-label',label);
        const bodyIntact=buildBodyIntactControl(tag=>document.createElement(tag),participant);
        if(bodyIntact)row.appendChild(bodyIntact);
        // Crâne fracassé (V5 p. 173) : une arme tranchante peut décapiter ; le MJ le constate, la carte joue la décapitation.
        const choices=[['confirm','Confirmer la mort'],...(item.kind==='table'&&item.record.table==='HEAD'?[['confirm','Confirmer : décapité',true]]:[]),['decline','Refuser la mort']];
        for(const [decision,text,decapitated=false] of choices){
          const button=node('button','workspace-secondary',text);
          button.type='button';
          button.disabled=state.resolution.busy;
          button.addEventListener('click',async()=>{
            button.disabled=true;
            try{
              if(item.kind==='state')await Store.decideStateDeath(participant.id,item.pending.id,decision,{bodyIntact:readBodyIntact(bodyIntact)});
              else if(item.kind==='table')await Store.decideImmediateCriticalDeath(participant.id,item.record.id,decision,{decapitated,bodyIntact:readBodyIntact(bodyIntact)});else await Store.decideCriticalDeath(participant.id,decision,{round:readCombat(Store).round,bodyIntact:readBodyIntact(bodyIntact)});
              render();
            }catch(error){
              button.disabled=false;
              const message=userMessage(error,'Décision MJ non enregistrée.');
              row.appendChild(node('p','workspace-error',message));
            }
          });
          row.appendChild(button);
        }
        decisionForms.set(item.kind==='state'?`mort-critique:${participant.id}:etat:${item.pending.id}`:item.kind==='table'?`mort-critique:${participant.id}:${item.record.id}`:`mort-critique:${participant.id}:decompte`,row);
      }
    }
    // Critiques d'excédent dus : même case, saisie gardée d'un rendu à l'autre.
    for(const participant of context.participants||[])for(const row of excessCriticalsOf(participant)){
      const formId=excessCriticalFormId(participant.id,row);
      if(!state.deathEffects.has(formId))state.deathEffects.set(formId,{});
      decisionForms.set(formId,buildExcessCriticalForm({Store,participant,row,draft:state.deathEffects.get(formId),
        messageOf:error=>userMessage(error,'Critique non enregistré : réessayez.'),refresh:()=>{state.deathEffects.delete(formId);render();}}));
    }
    // Scission et effets à la mort : un formulaire par effet dû, saisie gardée d'un rendu à l'autre.
    for(const participant of context.participants||[])for(const effect of dueDeathEffects(participant)){
      const formId=`effet-mort:${participant.id}:${effect.key}`;
      if(!state.deathEffects.has(formId))state.deathEffects.set(formId,{});
      decisionForms.set(formId,buildDeathEffectForm({Store,participant,effect,participants:context.participants,draft:state.deathEffects.get(formId),ask:(result,retry)=>openV5EffectInputDialog(traitDiceDialog(result,retry)),
        messageOf:error=>userMessage(error,'Effet non enregistré : réessayez.'),refresh:()=>{state.deathEffects.delete(formId);render();}}));
    }
    const amputationFollowups=[];
    for(const participant of context.participants||[])for(const record of participant.extensions?.v5?.criticalAftermath||[]){
      if(record.amputationShockStatus==='not-occurred')continue;
      const preview=Store.previewAmputationShock?.({participantId:participant.id,criticalId:record.id});
      if(preview?.status==='deferred')continue;
      if(preview?.status!=='duplicate'&&preview?.requirements?.length)amputationFollowups.push({participant,record,requirements:preview.requirements,shockPart:preview.shockPart||preview.requirements[0]?.part});
    }
    {
      for(const item of amputationFollowups){
        const {participant,record,requirements}=item,parts=[...new Set(requirements.map(row=>AMPUTATION_PART_LABELS[row.part]||row.part).filter(Boolean))].join(', ')||'membre',canReject= requirements.length>0&&requirements.every(row=>row.conditional===true);
        const section=node('div','workspace-amputation-followup');
        section.setAttribute('aria-label',`Choc d’amputation : ${participant.name}`);
        decisionForms.set(`choc-amputation:${participant.id}:${record.id}`,section);
        section.appendChild(node('p','workspace-muted',`${participant.name} · ${record.effectName} · amputation : ${parts} · Résistance ${requirements[0].difficultyDR} DR${(record.sequela?.durableEffects||[]).some(effect=>effect.kind==='surgery-required')?' · chirurgie requise':''}`));
        const row=node('div','workspace-critical-amputation-controls');
        const allFingersLost=requirements.some(requirement=>requirement.trigger==='all-fingers-lost'),factLabel=allFingersLost?'Tous les doigts ont été perdus':'Amputation effectivement survenue';
        const occurrenceLabel=node('label','workspace-type',factLabel),occurrence=document.createElement('select');
        occurrence.setAttribute('aria-label',`${factLabel} : ${participant.name}`);
        if(canReject)occurrence.append(new Option('À confirmer',''),new Option('Oui','true'),new Option('Non','false'));else{
          occurrence.append(new Option('Oui','true'));
          occurrenceLabel.append(node('span','workspace-muted','Amputation imposée par la ligne critique.'));
        }
        occurrenceLabel.append(occurrence);
        row.append(occurrenceLabel);
        const resultLabel=node('label','workspace-type','Test de Résistance'),result=document.createElement('select');
        result.setAttribute('aria-label',`Résultat du Test de Résistance : ${participant.name}`);
        result.append(new Option('À préciser',''),new Option('Réussite','success'),new Option('Échec','failure'));
        resultLabel.append(result);
        row.append(resultLabel);
        const slLabel=node('label','workspace-type','DR du Test'),sl=document.createElement('input');
        sl.type='number';
        sl.step='1';
        sl.setAttribute('aria-label',`DR du Test de Résistance : ${participant.name}`);
        slLabel.append(sl);
        row.append(slLabel);
        const rollKey=`${participant.id}:${record.id}:${item.shockPart||''}`,saved=amputationRolls.get(rollKey);
        const showOutcome=outcome=>{result.value=outcome?outcome.success?'success':'failure':'';sl.value=outcome?String(outcome.sl):'';};
        if(saved)showOutcome(saved.outcome);
        // Une issue saisie à la main remplace le jet : il ne doit pas revenir au rendu suivant.
        for(const field of [result,sl])field.addEventListener('change',()=>amputationRolls.delete(rollKey));
        row.append(testRollFields({subject:participant,label:`Test de Résistance : ${participant.name}`,participants:context.participants||[],saved:saved?.answer,focusPrefix:`amputation-${record.id}`,
          spec:{characteristic:'E',skill:'Résistance',dr:requirements[0].difficultyDR,passive:true},onChange:(answer,outcome)=>{amputationRolls.set(rollKey,{answer,outcome});showOutcome(outcome);}}));
        const apply=node('button','workspace-primary','Enregistrer le choc'),error=node('p','workspace-error');
        apply.type='button';
        apply.disabled=state.resolution.busy;
        apply.addEventListener('click',async()=>{
          error.textContent='';
          if(occurrence.value==='false'&&!canReject){
            error.textContent='Cette ligne impose l’amputation; elle ne peut pas être écartée.';
            return;
          }
          if(occurrence.value==='false'){
            apply.disabled=true;
            try{
              if(allFingersLost)await Store.deferAmputationShock(participant.id,record.id,item.shockPart);else{
                const fresh=(Store.listParticipants?.()||[]).find(row=>row.id===participant.id)||participant;
                const aftermath=fresh.extensions?.v5?.criticalAftermath||[];
                await Store.updateParticipant(participant.id,{extensions:{...(fresh.extensions||{}),v5:{...(fresh.extensions?.v5||{}),criticalAftermath:aftermath.map(row=>row.id===record.id?{...row,amputationShockStatus:'not-occurred'}:row)}}});
              }
              render();
            }catch(cause){
              error.textContent=userMessage(cause,'Absence d’amputation non enregistrée.');
              apply.disabled=false;
            }
            return;
          }
          if(!occurrence.value||!result.value||sl.value===''){
            error.textContent='Confirmez l’amputation et saisissez le résultat/DR du Test.';
            return;
          }
          const testSL=Number(sl.value),success=result.value==='success';
          if(!Number.isSafeInteger(testSL)||(success&&testSL<0)||(!success&&testSL>0)){
            error.textContent='La DR doit être entière, positive ou nulle en réussite, négative ou nulle en échec.';
            return;
          }
          apply.disabled=true;
          try{
            const plan=Store.previewAmputationShock({participantId:participant.id,criticalId:record.id,shockPart:item.shockPart,amputationOccurred:occurrence.value==='true',test:{success,sl:testSL}});
            if(plan.status!=='ready')throw new Error(plan.reason||'Le Test de Résistance reste à préciser.');
            const saved=await Store.applyAmputationShock(plan);
            if(saved?.status!=='applied'&&saved?.status!=='duplicate')throw new Error(saved?.reason||'Choc d’amputation non enregistré.');
            render();
          }catch(cause){
            error.textContent=userMessage(cause,'Choc d’amputation non enregistré.');
            apply.disabled=false;
          }
        });
        row.append(apply,error);
        section.append(row);
      }
    }

    if (callbacks.renderOverview) {
      const content = node('div', 'workspace-pending-content');
      const rendered = callbacks.renderOverview(content);
      if (rendered instanceof Node) content.appendChild(rendered);
      else if (typeof rendered === 'string' && rendered) content.textContent = rendered;
      // Refonte E2 : rappels et événements de scène (« À traiter », main.js) déplacés tels quels dans la case « À décider ».
      if (content.childNodes.length) {
        const pending = node('div', 'workspace-pending');
        pending.setAttribute('aria-label', 'À traiter');
        pending.append(content);
        decisionForms.set('overview', pending);
      }
    }
    mountTableRules(tableRules());
  }

  // PJ à ajouter « sans monture » (lot C) : choix de l'onglet Profils, par profil, le temps de la session.
  const withoutMountChoices = new Set();
  function renderProfilesTab(content) {
    let list = content.querySelector('.workspace-side-profiles');
    if (!list) {
      const search = document.createElement('input');
      search.type = 'search';
      search.className = 'workspace-search workspace-side-search';
      search.placeholder = 'Rechercher un profil…';
      search.setAttribute('aria-label', 'Rechercher un profil à ajouter');
      search.value = state.sideQuery;
      list = node('ul', 'workspace-side-profiles');
      search.addEventListener('input', () => {
        state.sideQuery = search.value;
        renderProfilesTab(content);
      });
      content.replaceChildren(search, list);
    }
    list.replaceChildren();
    const term = profileSearchText({ name: state.sideQuery });
    const profiles = readProfiles(Store).filter(profile => profileSearchText(profile).includes(term));
    if (!profiles.length) list.appendChild(node('li', 'workspace-muted', 'Aucun profil correspondant.'));
    profiles.forEach(profile => {
      const item = node('li', 'workspace-side-profile');
      const text = node('div', 'workspace-side-profile-text');
      text.append(
        node('span', 'combatant-name', profile.name || 'Sans-nom'),
        node('span', 'workspace-muted num', `${profile.kind || 'Créature'} · Init\u00a0${profile.initiative ?? 0} · PV\u00a0${profile.hp ?? 0} · BE\u00a0${toughnessBonus(profile)}`)
      );
      const add = button('+ Au combat', 'workspace-secondary', { 'aria-label': `Ajouter ${profile.name} au combat` });
      add.dataset.workspaceAction = 'add-profile-to-combat';
      add.dataset.profileId = profile.id;
      add.disabled = !callbacks.addProfileToCombat;
      if (!callbacks.addProfileToCombat) add.title = 'Action indisponible';
      const addActive=button('+ Actif', 'workspace-secondary', { 'aria-label': `Ajouter ${profile.name} actif au combat` });
      addActive.dataset.workspaceAction='add-profile-active-to-combat';
      addActive.dataset.profileId=profile.id;
      addActive.disabled=!callbacks.addProfileToActiveCombat;
      if(!callbacks.addProfileToActiveCombat)addActive.title='Action indisponible';
      // Un PJ n'entre qu'une fois dans le combat (recette du 06/11) : déjà présent, en attente ou actif, ses boutons se taisent.
      const presence = profile.kind === 'PJ' ? pjCombatPresence(profile.id) : null;
      if (presence) {
        for (const control of [add, addActive]) { control.disabled = true; control.title = presence === 'waiting' ? `${profile.name} est déjà au combat, en attente : « Faire entrer »` : `${profile.name} est déjà au combat`; }
        text.appendChild(node('span', 'workspace-muted', presence === 'waiting' ? 'Au combat · en attente' : 'Au combat'));
      }
      const declaredMount = profile.kind === 'PJ' && !presence ? declaredMountOf(profile) : null;
      if (declaredMount) {
        // Réglage de la rencontre : la monture déclarée (fiche) n'entre pas ; la fiche et le profil ne changent pas.
        const label = node('label', 'workspace-muted workspace-without-mount');
        const box = document.createElement('input');
        box.type = 'checkbox';
        box.checked = withoutMountChoices.has(profile.id);
        box.setAttribute('aria-label', `Ajouter ${profile.name} sans sa monture ${declaredMount.name}`);
        box.addEventListener('change', () => { if (box.checked) withoutMountChoices.add(profile.id); else withoutMountChoices.delete(profile.id); });
        label.append(box, ` Sans monture (${declaredMount.name})`);
        text.appendChild(label);
      }
      item.append(text, add, addActive);
      list.appendChild(item);
    });
  }

  /** Présence d'un PJ dans le combat : 'waiting', 'active', ou null s'il n'y est pas. */
  function pjCombatPresence(profileId) {
    const rows = (Store.listParticipants?.() || []).filter(row => row.profileId === profileId);
    if (!rows.length) return null;
    return rows.some(row => row.zone === 'active') ? 'active' : 'waiting';
  }

  function renderRenderer(renderer, content, fallback) {
    if (!renderer) {
      content.replaceChildren(node('p', 'workspace-muted', fallback));
      return;
    }
    const rendered = renderer(content);
    if (rendered instanceof Node) content.appendChild(rendered);
    else if (typeof rendered === 'string') content.textContent = rendered;
  }

  // The play layout is built once: the side panel keeps its DOM (search,
  // filters, focus) while the track and the centre are re-rendered.
  // U5 : PV que l'aperçu en cours retirerait à ce participant (segment de la barre de PV).
  function pendingHpLoss(participant) {
    const preview = state.resolution.preview;
    return preview && !preview.choiceRequired && preview.targetId === participant.id ? previewHpLoss(preview) : 0;
  }
  let playReady = false;
  // Formulaires de décision construits par renderCenter (morts critiques, chocs d'amputation, « À traiter ») et déplacés
  // tels quels dans la case « À décider » : identifiant d'entrée (ou formKey) → nœud.
  const decisionForms = new Map();
  // Refonte de l'interface (lot E0) : grille fixe de l'espace Jouer, une zone par case de la maquette A, repérée par
  // `data-zone` (frise, acteur, centre, droite, bas) pour les tests et les lots suivants. Les blocs existants y sont
  // relogés tels quels par renderPlay() ; chaque zone défile seule tant que les lots E1 à E4b ne l'ont pas compactée.
  let sideRef = null;
  const PLAY_ZONES = [['frise', 'Frise d’initiative'], ['acteur', 'Celui qui agit'], ['centre', 'Mêlées et résolution'], ['droite', 'À décider et cible'], ['bas', 'Actions et onglets']];
  const play = (() => {
    const grid = node('div', 'workspace-play-grid');
    const zones = Object.fromEntries(PLAY_ZONES.map(([name, label]) => {
      const zone = node('section', `workspace-area workspace-area-${name}`);
      zone.dataset.zone = name;
      // Clé de défilement (U2) : la position de lecture de la zone survit aux re-rendus.
      zone.dataset.scrollKey = `zone-${name}`;
      zone.setAttribute('aria-label', label);
      return [name, zone];
    }));
    const track = node('aside', 'workspace-track-column');
    track.setAttribute('aria-label', 'Piste des tours');
    const center = node('div', 'workspace-center');
    const actionsSlot = node('div', 'workspace-area-actions');
    const side = initSidePanel({
      tabs: [
        { id: 'rules', label: 'Règles', render: content => renderRenderer(callbacks.renderRules, content, 'Les règles et mots-clés restent consultables sans modifier la séance.') },
        { id: 'profiles', label: 'Profils', render: renderProfilesTab },
        { id: 'log', label: 'Journal', render: content => renderRenderer(callbacks.renderLog, content, 'Aucun événement récent.') }
      ],
      onToggle: collapsed => {
        grid.classList.toggle('is-side-collapsed', collapsed);
      },
      // Refonte E4b : repli d'ouverture passager (non mémorisé) ; un clic sur un onglet ou sur le bouton le lève.
      onTemporaryReveal: () => sideRef?.setTemporaryCollapsed(false)
    });
    sideRef = side;
    zones.centre.append(track, center);
    zones.bas.append(actionsSlot, side.element);
    grid.append(...PLAY_ZONES.map(([name]) => zones[name]));
    refs.play.appendChild(grid);
    return { grid, zones, track, center, actionsSlot, side };
  })();
  // Blocs relogés hors du centre après chaque rendu (lot E0) : fiches de l'acteur et de la cible, barre d'actions du
  // combattant. Les nœuds gardent leurs écouteurs ; ils sont reconstruits à chaque rendu. Les décisions vont dans la case
  // « À décider » (E2, renderDecisionsZone).
  function placeInZones() {
    const { zones, center, track, actionsSlot } = play;
    zones.acteur.replaceChildren();
    zones.droite.replaceChildren();
    actionsSlot.replaceChildren();
    const duel = center.querySelector(':scope > .workspace-duel');
    const actorSheet = duel?.querySelector('.workspace-sheet-actor');
    const targetSheet = duel?.querySelector('.workspace-sheet-target');
    if (actorSheet) zones.acteur.appendChild(actorSheet);
    if (targetSheet) zones.droite.appendChild(targetSheet);
    if (duel && !duel.children.length) duel.remove();
    const actionBar = track.querySelector(':scope > .workspace-action-bar');
    if (actionBar) actionsSlot.appendChild(actionBar);
    syncSheetLayer();
  }

  // Refonte E4b (CA15a) : l'onglet « Circonstances » a disparu ; le panneau « autres… » vit dans la résolution.
  // Les onglets du bas (Règles, Profils, Journal) s'ouvrent par-dessus l'écran, au-dessus de la barre d'actions : repliés
  // à l'ouverture de l'outil, ils ne prennent pas de hauteur à la case centrale.
  playReady = true;
  play.side.setTemporaryCollapsed(true);
  // « Règles de table » (réglage de la mort subite) : en tête de l'onglet Règles pendant le combat.
  function mountTableRules(details) {
    const panel = play.side.element.querySelector('#workspace-side-panel-rules');
    panel?.querySelector(':scope > .workspace-table-rules')?.remove();
    if (panel && details) panel.prepend(details);
  }
  // Bouton « Lancer » de chaque saisie de dé, y compris dans les panneaux qui se redessinent seuls (désengagement, fuite, suites…).
  addRollButtons(refs.play);
  const rollButtonsObserver = pressDocument.defaultView?.MutationObserver ? new pressDocument.defaultView.MutationObserver(() => addRollButtons(refs.play)) : null;
  rollButtonsObserver?.observe(refs.play, { childList: true, subtree: true });

  // ——— Case « À décider » (refonte E2, CA7 à CA10) ———
  // Les décisions se lisent après renderCenter (aperçu de résolution et formulaires à jour) ; aucune ne bloque « Tour suivant ».
  function decisionsContext(context) {
    let initiativePending = false;
    try { initiativePending = play.grid.classList.contains('is-initiative'); } catch { initiativePending = false; }
    return { ...context, resolution: state.resolution, initiativePending, requests: [...renderRequests, ...publishedDecisions()], dismissed: state.decisionsDismissed };
  }
  function playDecisions(context) {
    let entries = [];
    try { pruneLeaveDecisions(); } catch { /* un départ non vérifiable reste en attente */ }
    try { entries = collectDecisions(decisionsContext(context), Store); } catch { entries = []; }
    // Filet : un bloc « À traiter » rendu par main.js sans entrée reconnue reste visible dans la case.
    if (decisionForms.has('overview') && !entries.some(entry => entry.formKey === 'overview')) entries.push({ id: 'a-traiter', kind: 'rappel', participantId: null, titre: 'À traiter', formKey: 'overview', options: [{ key: 'open', label: 'Voir' }] });
    return entries;
  }
  // Après une décision : l'entrée réglée disparaît au rendu suivant ; « Plus tard » reste compté (CA9).
  // G5-c : un élément sans contrôle propre est mis en évidence, amené à l'écran et reçoit le focus.
  function spotlight(element) {
    if (!element) return false;
    for (let parent = element.parentElement; parent; parent = parent.parentElement) if (parent.tagName === 'DETAILS') parent.open = true;
    element.classList.add('is-spotlight');
    setTimeout(() => element.classList.remove('is-spotlight'), 2500);
    element.scrollIntoView({ block: 'center' });
    const control = element.matches('input, select, button, textarea') ? element : element.querySelector('input, select, button, textarea');
    if (control) control.focus();
    else { if (!element.hasAttribute('tabindex')) element.tabIndex = -1; element.focus({ preventScroll: true }); }
    return true;
  }
  function revealDecision(entry) {
    const root = refs.play;
    // Un panneau central (Prière/Corruption) ou le formulaire de désengagement masque la zone de résolution :
    // on le referme pour que la décision soit atteignable (audit 3.10).
    if (state.centerPanel || state.disengage || state.commandForm) { state.centerPanel = null; state.disengage = null; state.commandForm = null; render(); }
    const target = decisionRevealTarget(entry);
    if (target.via === 'initiative') {
      const board = root.querySelector(target.selector);
      const field = board?.querySelector('input, select, button');
      if (field) field.focus(); else spotlight(board || root.querySelector(target.fallback));
      return;
    }
    if (target.via === 'resolution') {
      // La raison qui correspond à la décision : son lien mène au champ ; sans champ, la raison elle-même est montrée.
      const reasons = [...root.querySelectorAll(target.selector)];
      const reason = reasons[matchingReasonIndex(reasons.map(item => item.textContent), target.text)];
      const link = reason?.querySelector('.workspace-blocking-link');
      if (link) { link.click(); return; }
      spotlight(reason || root.querySelector(target.fallback));
      return;
    }
    if (entry.participantId && entry.participantId !== playContext().actor?.id) selectActor(entry.participantId);
    // `via: 'sheet'` : la saisie vit dans la « Fiche complète » du participant (ex. bloc `.actor-familiar`) — on l'ouvre,
    // puis on focalise le premier contrôle du bloc cible après le rendu ; sinon la carte de la décision est montrée.
    if (target.via === 'sheet') {
      const participant = readParticipants(Store).find(row => row.id === entry.participantId) || playContext().actor;
      if (participant) {
        openFullSheet(participant);
        queueMicrotask(() => {
          const scope = refs.play.querySelector('.workspace-fullsheet')?.querySelector(target.selector);
          // La saisie commence par « Calme raté » (bloc du familier), sinon le premier contrôle du bloc.
          const control = scope?.querySelector('.familiar-calm-failed') || scope?.querySelector('input, select, button');
          if (control) { control.scrollIntoView?.({ block: 'nearest' }); control.focus(); return; }
          spotlight(refs.play.querySelector(target.fallback));
        });
        return;
      }
      spotlight(refs.play.querySelector(target.fallback));
      return;
    }
    // Refonte E4b : corruption et jugement dernier s'ouvrent dans la case centrale.
    if (target.center && openCenterPanel(target.center, entry.participantId || null)) return;
    const panel = refs.play.querySelector(target.selector);
    if (panel) {
      if (panel.tagName === 'DETAILS') panel.open = true;
      panel.scrollIntoView({ block: 'nearest' });
      const control = panel.querySelector('summary, button, input, select');
      if (control) { control.focus(); return; }
      spotlight(panel);
      return;
    }
    spotlight(refs.play.querySelector(target.fallback));
  }
  const decisionErrors = new Map();
  async function chooseDecision(entry, key) {
    const id = entry.participantId;
    const fail = error => { decisionErrors.set(entry.id, userMessage(error, 'Décision non enregistrée.')); render(); };
    decisionErrors.delete(entry.id);
    if (key === 'resume') { state.decisionsLater.delete(entry.id); render(); return; }
    if (key === 'later') { state.decisionsLater.add(entry.id); render(); return; }
    if (typeof entry.onChoose === 'function') { try { await entry.onChoose(key); } catch (error) { fail(error); } return; }
    try {
      if (entry.kind === 'mort-subite') {
        if (key === 'declined') await Store.setSuddenDeathDeclined(id, true);
        else {
          // Un clic suffit (CA8) : « Mort » ou « Inconscient » vaut confirmation du statut de figurant.
          const plan = Store.previewSuddenDeath(id, true);
          if (!plan.ready) throw new Error(plan.reason || 'Choix MJ requis.');
          await Store.decideSuddenDeath(id, key, { secondaryNpcConfirmed: true, baseRevision: plan.baseRevision });
        }
      } else if (entry.kind === 'reglage-mort-subite') {
        if (key === 'enable') await Store.setSuddenDeathEnabled(true);
        else state.decisionsDismissed.add(entry.id);
      } else if (entry.kind === 'issue-letale') {
        const v5Context = state.resolution.v5Context || {};
        resolutionHandlers.select({ v5Context: key === 'confirm' ? { ...v5Context, confirmLethalDeath: true } : { ...v5Context, lethalIntent: false, confirmLethalDeath: false } });
        return;
      } else if (entry.kind === 'rappel' && ['resolve', 'ignore', 'snooze'].includes(key) && entry.id.startsWith('rappel:')) {
        await Store.resolveReminder(entry.id.slice('rappel:'.length), key);
      } else {
        revealDecision(entry);
        return;
      }
      state.decisionsLater.delete(entry.id);
      render();
    } catch (error) { fail(error); }
  }
  function renderDecisionsZone(entries) {
    renderDecisions(play.zones.droite, entries, { choose: chooseDecision, forms: decisionForms, later: state.decisionsLater, errors: decisionErrors });
  }
  // Lot E4c (CA24-CA25) : la frise lit au store qui a joué ce round (tours avancés compris) et si « Jouer son tour
  // maintenant » est permis ; la commande passe par le store (annulable), le pion actif de la carte suit le tour.
  function withPlayedTurns(context) {
    if (typeof Store.getPlayedThisRound === 'function') context.playedIds = Store.getPlayedThisRound();
    if (typeof Store.playTurnNowCheck === 'function') context.playNow = id => Store.playTurnNowCheck(id);
    return context;
  }
  const friseHandlers = {
    selectActor: id => { state.space = 'play'; selectActor(id); },
    playTurnNow: id => Promise.resolve().then(() => Store.playTurnNow(id)).then(result => {
      if (result === false || result?.ok === false) throw new Error(result?.message || 'commande refusée.');
    }).catch(error => plateauToast('Tour non avancé', error)).finally(() => render())
  };
  // Une question publiée (fenêtre des effets, méthode de récupération…) redessine la case, la frise et le compteur au
  // prochain cycle, sans reconstruire le centre ni les fiches (la fenêtre ouverte garde son contexte et son focus).
  let decisionsRefresh = 0;
  function refreshDecisions() {
    const context = playContext();
    play.zones.droite.querySelector(':scope > [data-decisions]')?.remove();
    const decisions = playDecisions(context);
    context.decisions = decisions;
    renderDecisionsZone(decisions);
    rememberDecisionCount(decisions.length);
    renderFrise(play.zones.frise, withPlayedTurns(context), friseHandlers);
    refs.root.ownerDocument.dispatchEvent(new CustomEvent('workspace-actor-change', { detail: actorOutOfTurn(context) }));
  }
  onPublishedDecisions(() => {
    if (decisionsRefresh) return;
    decisionsRefresh = setTimeout(() => { decisionsRefresh = 0; if (refs.root.isConnected) refreshDecisions(); }, 0);
  });

  function renderPlay() {
    const context = playContext();
    renderRequests = [];
    renderTrack(context);
    renderCenter(context);
    placeInZones();
    const decisions = playDecisions(context);
    context.decisions = decisions;
    renderDecisionsZone(decisions);
    rememberDecisionCount(decisions.length);
    renderFrise(play.zones.frise, withPlayedTurns(context), friseHandlers);
    // La barre du haut (combat-banner.js) écoute ce message pour écrire « X agit hors de son tour ».
    refs.root.ownerDocument.dispatchEvent(new CustomEvent('workspace-actor-change', { detail: actorOutOfTurn(context) }));
  }

  function renderLibrary() {
    refs.library.replaceChildren();
    const heading = node('div', 'workspace-section-heading');
    heading.appendChild(node('h2', '', 'Bibliothèque'));
    const search = document.createElement('input');
    search.type = 'search';
    search.className = 'workspace-search';
    search.placeholder = 'Rechercher un profil…';
    search.setAttribute('aria-label', 'Rechercher dans la bibliothèque');
    search.value = state.libraryQuery;
    search.addEventListener('input', event => {
      state.libraryQuery = event.target.value;
      renderLibrary();
      refs.library.querySelector('.workspace-search')?.focus();
    });
    heading.appendChild(search);
    refs.library.appendChild(heading);

    const subnav = node('div', 'workspace-subnav');
    ['profiles', 'rules', 'favorites'].forEach(section => {
      const label = { profiles: 'Profils', rules: 'Règles et mots-clés', favorites: 'Favoris' }[section];
      const tab = button(label, 'workspace-secondary');
      tab.dataset.librarySection = section;
      tab.setAttribute('aria-pressed', String(state.librarySection === section));
      subnav.appendChild(tab);
    });
    refs.library.appendChild(subnav);

    const content = node('div', 'workspace-library-content');
    if (state.librarySection === 'rules') {
      // Lot F3 : le texte des règles défile dans sa case de lecture (comme l'onglet Règles du combat), la page reste fixe.
      content.classList.add('is-reading');
      const reading = node('div', 'workspace-library-reading');
      reading.dataset.libraryZone = 'lecture';
      reading.dataset.scrollKey = 'bibliotheque-lecture';
      const renderer = callbacks.renderRules;
      if (renderer) {
        const rendered = renderer(reading);
        if (rendered instanceof Node) reading.appendChild(rendered);
        else if (typeof rendered === 'string') reading.textContent = rendered;
      } else {
        reading.appendChild(node('p', 'workspace-muted', 'Les règles et mots-clés restent consultables sans modifier la séance.'));
      }
      content.appendChild(reading);
    } else {
      const favorites = state.librarySection === 'favorites';
      const profiles = favorites
        ? readProfiles(Store).filter(profile => profile.favorite)
        : readProfiles(Store).filter(profile => profileSearchText(profile).includes(profileSearchText({ name: state.libraryQuery })));
      if (!profiles.length) content.appendChild(node('p', 'workspace-muted', favorites ? 'Aucun favori enregistré.' : 'Aucun profil correspondant.'));
      else renderLibraryProfiles(content, profiles, favorites);
    }
    refs.library.appendChild(content);
  }

  // Lot F3 : liste à gauche (défile dans sa case), fiche du profil choisi à droite (ne défile pas : ses onglets la contiennent).
  let libraryProfileId = null;
  function renderLibraryProfiles(content, profiles, favorites) {
    content.classList.add('is-split');
    if (!profiles.some(profile => profile.id === libraryProfileId)) libraryProfileId = profiles[0].id;
    const list = node('div', 'workspace-library-list');
    list.dataset.libraryZone = 'liste';
    list.dataset.scrollKey = favorites ? 'bibliotheque-favoris' : 'bibliotheque-liste';
    const select = id => { libraryProfileId = id; renderLibrary(); refs.library.querySelector(`[data-library-select="${CSS.escape(id)}"]`)?.focus({ preventScroll: true }); };
    profiles.forEach(profile => {
      const card = profileSummary(profile, favorites
        ? { canEdit: Boolean(callbacks.editProfile), onEdit: callbacks.editProfile }
        : { canEdit: Boolean(callbacks.editProfile), canDuplicate: Boolean(callbacks.duplicateProfile), canRemove: Boolean(callbacks.removeProfile), onEdit: callbacks.editProfile, onDuplicate: callbacks.duplicateProfile, onRemove: callbacks.removeProfile });
      const chosen = profile.id === libraryProfileId;
      card.classList.toggle('is-selected', chosen);
      const choose = button('Afficher la fiche', 'workspace-secondary', { 'aria-label': `Afficher la fiche de ${profile.name || 'Sans-nom'}`, 'aria-pressed': String(chosen) });
      choose.dataset.librarySelect = profile.id;
      choose.addEventListener('click', event => { event.stopPropagation(); select(profile.id); });
      card.querySelector('.workspace-inline-actions')?.prepend(choose);
      card.addEventListener('click', event => { if (!event.target.closest('button, a, input, select, textarea') && libraryProfileId !== profile.id) select(profile.id); });
      list.appendChild(card);
    });
    const chosenProfile = profiles.find(profile => profile.id === libraryProfileId);
    const sheet = node('section', 'workspace-library-sheet');
    sheet.dataset.libraryZone = 'fiche';
    sheet.dataset.detailsOwner = `profile:${chosenProfile.id}`;
    sheet.setAttribute('aria-label', `Fiche de ${chosenProfile.name || 'Sans-nom'}`);
    sheet.append(node('h3', '', chosenProfile.name || 'Sans-nom'), renderFicheDetails(chosenProfile, { embedded: true }));
    content.append(list, sheet);
  }

  // U2 (05/11) : chaque rendu reconstruit la colonne centrale et les fiches. On note avant le rendu les <details>
  // ouverts et les zones défilées, sous une clé stable (propriétaire : participant ou profil ; chaîne des titres de
  // sections, sans leur compteur ; rang à titre égal), puis on les rétablit. Un <details> fermé par défaut et ouvert
  // par le MJ reste ouvert ; un panneau ouvert d'office garde son ouverture. Les panneaux secondaires
  // (data-secondary-panel) ont déjà leur propre mémoire (secondaryOpen) et ne sont pas touchés.
  const sectionLabel = details => String(details.querySelector(':scope > summary')?.textContent || '').replace(/\s*\(\d+\)\s*$/, '').trim();
  function viewKeys(selector, describe) {
    const keys = new Map(), seen = new Map();
    for (const element of refs.root.querySelectorAll(selector)) {
      const owner = element.closest('[data-details-owner]')?.dataset.detailsOwner || '';
      const space = element.closest('#workspace-prepare, #workspace-play, #workspace-campaign, #workspace-library')?.id || '';
      const path = [];
      for (let details = element.closest('details'); details && refs.root.contains(details); details = details.parentElement?.closest('details')) path.unshift(sectionLabel(details));
      const base = JSON.stringify([space, owner, describe(element), path]);
      const rank = seen.get(base) || 0;
      seen.set(base, rank + 1);
      keys.set(element, `${base}#${rank}`);
    }
    return keys;
  }
  // Zones à défilement interne reconstruites par le rendu (tiroir des circonstances, panneaux latéraux, journaux).
  const SCROLLERS = '.workspace-resolution-drawer, .workspace-side-panel, .log, [data-scroll-key]';
  const scrollerName = element => element.dataset.scrollKey || element.classList[0] || element.tagName;
  function captureView() {
    const open = new Set(), scroll = new Map();
    for (const [details, key] of viewKeys('details', () => 'details')) if (details.open && !details.dataset.secondaryPanel) open.add(key);
    for (const [element, key] of viewKeys(SCROLLERS, scrollerName)) if (element.scrollTop > 0) scroll.set(key, element.scrollTop);
    const page = pressDocument.scrollingElement;
    return { open, scroll, pageTop: page ? page.scrollTop : null };
  }
  function restoreView(saved) {
    if (saved.open.size) for (const [details, key] of viewKeys('details', () => 'details')) if (!details.open && saved.open.has(key)) details.open = true;
    if (saved.scroll.size) for (const [element, key] of viewKeys(SCROLLERS, scrollerName)) if (saved.scroll.has(key) && element.scrollTop !== saved.scroll.get(key)) element.scrollTop = saved.scroll.get(key);
    const page = pressDocument.scrollingElement;
    if (page && saved.pageTop != null && page.scrollTop !== saved.pageTop) page.scrollTop = saved.pageTop;
  }

  // The whole view is rebuilt on every Bus event: the focused control is found
  // again through its data-focus-key, with its caret position.
  function captureFocus() {
    const active = document.activeElement;
    if (!active || !refs.root.contains(active) || !active.dataset?.focusKey) return null;
    let start = null;
    let end = null;
    try {
      start = active.selectionStart ?? null;
      end = active.selectionEnd ?? null;
    } catch { /* champ sans sélection */ }
    return { key: active.dataset.focusKey, start, end };
  }

  function restoreFocusKey(saved) {
    if (!saved) return;
    const element = refs.root.querySelector(`[data-focus-key="${CSS.escape(saved.key)}"]`);
    if (!element || element.disabled || element === document.activeElement) return;
    element.focus({ preventScroll: true });
    if (saved.start !== null && typeof element.setSelectionRange === 'function') {
      try { element.setSelectionRange(saved.start, saved.end); } catch { /* type sans sélection */ }
    }
  }

  function render(focusKey = null) {
    // Un aperçu calculé avant un changement de la partie (PV, états…) est marqué périmé à l'affichage.
    const staleDraft = state.resolution;
    if (staleDraft.preview && !staleDraft.busy) {
      const key = JSON.stringify(readParticipants(Store).map(item => [item.id, item.hp, item.states]));
      if (staleDraft.previewSeen?.preview !== staleDraft.preview) staleDraft.previewSeen = { preview: staleDraft.preview, key };
      else if ((previewIsStale(staleDraft.preview) || staleDraft.previewSeen.key !== key) && !staleDraft.error) staleDraft.error = { field: 'general', message: 'La partie a changé depuis le calcul (PV, états…) : cet aperçu est périmé, recalculez avant d’appliquer.' };
    }
    const saved = focusKey ? { key: focusKey, start: null, end: null } : captureFocus();
    const view = captureView();
    renderTabs();
    refs.prepare.hidden = state.space !== 'prepare';
    refs.play.hidden = state.space !== 'play';
    refs.campaign.hidden = state.space !== 'campaign';
    refs.library.hidden = state.space !== 'library';
    callbacks.spaceShown?.(state.space);
    renderPrepare();
    renderPlay();
    if (state.space === 'campaign') campaign.render();
    renderLibrary();
    restoreView(view);
    restoreFocusKey(saved);
  }

  function selectActor(id) {
    if(state.resolution.actorId!==id){
      clearFortuneAdvantageDraft(state.resolution);
      // Un clic sur la frise (E1) change celui qui agit sans changer la cible : on la retient pour le prochain contexte.
      const kept=playContext();
      state.carriedTarget=state.targetChoice==='none'?'none':kept.target?.id??null;
    }
    state.actorChoice = { id, turn: turnKey(readCombat(Store)) };
    render();
    state.carriedTarget = null;
  }

  function rememberFocus(target) {
    state.lastFocus = target;
    state.lastFocusSpace = target?.dataset.workspaceSpace || null;
    state.lastFocusAction = target?.dataset.workspaceAction || null;
  }

  function updateStates(participantId, next, focusKey, acquire = false, extra = {}) {
    const operation = acquire && callbacks.acquireStates ? callbacks.acquireStates : callbacks.setStates;
    const states = acquire && !callbacks.acquireStates ? [...normalizeEffects(readParticipants(Store).find(item => item.id === participantId)?.states), ...next] : next;
    return Promise.resolve(operation(participantId, states, extra))
      .then(result => {
        if(result?.status!=='cancelled') state.stateForm = null;
        render(focusKey);
      })
      .catch(error => {
        if (state.stateForm) state.stateForm.error = userMessage(error, 'État non enregistré : réessayez.');
        render();
      });
  }

  // Refonte E4b : « Prière » et « Corruption » (menu de la résolution, case « À décider ») ouvrent leur panneau dans la
  // case centrale, à la place des mêlées et de la résolution, jusqu'à « Fermer » ou au changement d'acteur.
  function openCenterPanel(name, actorId = null) {
    // Audit 3.10 : la carte « À décider » d'un participant (même au banc) ouvre SON panneau, pas celui de l'acteur courant.
    const actor = (actorId && readParticipants(Store).find(row => row.id === actorId)) || playContext().actor;
    const resolvedActorId = actor?.id;
    if (!resolvedActorId) return false;
    if (name === 'prayer') divinePanel.show();
    else if (!centerPanelsAvailable.has(name)) return false;
    state.centerPanel = { panel: name, actorId: resolvedActorId };
    render();
    // Personnage sans culte ni prière : « Prière » révèle le panneau au lieu de laisser le bouton discret.
    refs.root.querySelector(`[data-center-panel="${name}"] [data-divine-reveal]`)?.click();
    const panel = refs.root.querySelector(`[data-center-panel="${name}"]`);
    if (!panel) { state.centerPanel = null; render(); return false; }
    // Prière : on amène directement le jet de Prière, sans repasser par Pénitences et Péchés.
    const prayerRoll = name === 'prayer' ? panel.querySelector('[data-focus-key="divine-roll"]') : null;
    prayerRoll?.scrollIntoView({ block: 'nearest', behavior: 'auto' });
    (prayerRoll || panel.querySelector('input, select, button:not([data-focus-key="center-panel-close"])'))?.focus({ preventScroll: true });
    return true;
  }
  refs.root.addEventListener('workspace-open-secondary', event => {
    if (!event.detail?.panel) return;
    event.detail.opened = openCenterPanel(event.detail.panel);
  });

  refs.root.addEventListener('workspace-circumstances-toggle', event => {
    play.grid.classList.toggle('has-circumstances-open', event.detail?.open === true);
  });

  pressDocument.addEventListener('keydown', event => {
    const dialogOpen = [...(pressDocument.querySelectorAll?.('dialog[open], [role="dialog"]:not(.workspace-resolution-drawer)') || [])].some(dialog => dialog.getClientRects().length > 0);
    if (event.key !== 'Escape' || event.defaultPrevented || dialogOpen || (event.composedPath?.() || []).some(node => node.matches?.('dialog'))) return;
    const drawer = refs.root.querySelector('.workspace-resolution-drawer:not([hidden])');
    const toggle = refs.root.querySelector('[data-circumstances-toggle]');
    // Panneau « autres… » réellement affiché (onglet Jouer) et aucun menu en surimpression.
    if (!drawer || !toggle || !drawer.getClientRects().length || pressDocument.querySelector?.(':popover-open')) return;
    event.preventDefault();
    toggle.click();
    toggle.focus();
  });

  refs.root.addEventListener('click', event => {
    const target = event.target.closest('button');
    if (!target || !refs.root.contains(target)) return;
    if (target.dataset.workspaceSpace) {
      rememberFocus(target);
      state.space = target.dataset.workspaceSpace;
      render();
      // Prévient l'application pour que l'onglet actif et le bandeau de combat suivent (goToSpace).
      refs.root.dispatchEvent(new CustomEvent('workspace-space-request', { bubbles: true, detail: { space: state.space } }));
      return;
    }
    if (target.dataset.workspaceSelect) {
      // Une ligne de la piste désigne le personnage actif (fiche de gauche, actions) ; la cible se choisit dans Résolution.
      state.space = 'play';
      selectActor(target.dataset.workspaceSelect);
      return;
    }
    if (target.dataset.librarySection) {
      state.librarySection = target.dataset.librarySection;
      callbacks.selectLibrarySection(state.librarySection);
      renderLibrary();
      return;
    }
    const action = target.dataset.workspaceAction;
    if (!action) return;
    const participantId = target.dataset.actorId;
    const participant = participantId ? readParticipants(Store).find(item => item.id === participantId) : null;
    switch (action) {
      case 'begin-encounter':
        callbacks.beginEncounter();
        break;
      case 'edit-encounter':
        callbacks.editEncounter?.(target.dataset.encounterId);
        break;
      case 'launch-encounter':
        callbacks.launchEncounter?.(target.dataset.encounterId);
        break;
      case 'delete-encounter':
        // Le bouton cliqué disparaît avec la carte : le focus revient à « Nouvelle rencontre ».
        Promise.resolve(callbacks.deleteEncounter?.(target.dataset.encounterId)).then(done => { if (done) render('new-encounter'); }, noop);
        break;
      case 'resume-scene':
        callbacks.resumeScene?.(target.dataset.sceneId);
        break;
      case 'discard-orphan-scene':
        // La carte disparaît avec la scène : le focus revient à « Nouvelle rencontre ».
        Promise.resolve(callbacks.discardOrphanScene?.(target.dataset.sceneId)).then(done => { if (done) render('new-encounter'); }, noop);
        break;
      case 'suspend-scene': {
        // « Suspendre » laisse place à « Reprendre » sur la même carte.
        const id = target.dataset.encounterId;
        Promise.resolve(callbacks.suspendScene?.()).then(done => { if (done) render(`resume-scene-${id}`); }, noop);
        break;
      }
      case 'restart-combat':
        Promise.resolve(callbacks.restartCombat?.()).then(done => { if (done) render(`restart-combat-${target.dataset.encounterId}`); }, noop);
        break;
      case 'show-play':
        callbacks.showPlay?.();
        break;
      case 'create-profile':
        callbacks.createProfile?.();
        break;
      case 'edit-profile':
        callbacks.editProfile(target.dataset.profileId);
        break;
      case 'duplicate-profile':
        callbacks.duplicateProfile?.(target.dataset.profileId);
        break;
      case 'remove-profile':
        callbacks.removeProfile?.(target.dataset.profileId);
        break;
      case 'edit-participant':
        // La fiche complète (fond .workspace-fullsheet-backdrop, z-index 68) masquerait la fenêtre « Modifier… »
        // (dialog.tool-sheet, z-index 40) : on ferme la fiche complète avant d'ouvrir le dialogue.
        closeFullSheet();
        callbacks.editParticipant(participantId);
        break;
      case 'remove-participant':
        if (canRemoveDefeated(participant)) {
          target.disabled = true;
          Promise.resolve(callbacks.removeParticipant?.(participantId)).then(() => render(), () => { target.disabled = false; });
        }
        break;
      case 'use-reaction': {
        const offer = Store.getReactionOpportunities?.(participantId).find(row => row.id === target.dataset.reactionId);
        if (!offer || state.resolution.busy) break;
        const source = actorActions(participant).find(row => row.id === offer.action.id);
        state.actorChoice = { id: participantId, turn: turnKey(readCombat(Store)) };
        state.targetChoice = offer.targetId;
        state.resolution = { ...emptyResolution(participantId), type: 'attack', v5Kind: 'melee', extraAttack: true,
          reactionId: offer.id, reactionAction: { ...offer.action, note: source?.note || 'Attaque d’Assaut féroce' } };
        const bound = state.resolution.reactionAction;
        state.resolution.actionKey = actionKey(bound, actorActions(participant).findIndex(row => row.id === bound.id));
        render('roll-attack');
        break;
      }
      case 'edit-fortune':
        callbacks.editFortune?.(participantId);
        break;
      case 'edit-fate':
        callbacks.editFate?.(participantId);
        break;
      case 'toggle-momentum':
        if (participant) Promise.resolve(callbacks.setMomentum?.(participantId, !hasMomentum(participant))).catch(error => {
          state.resolution.error = { field: 'general', message: userMessage(error, 'Élan non enregistré : réessayez.') };
          render();
        });
        break;
      case 'adjust-hp': {
        const delta = Number(target.dataset.hpDelta);
        const healSource = delta > 0 && isHomunculusParticipant(participant) && state.healSources[participantId] ? { kind: state.healSources[participantId] } : null;
        // Le refus se lit même sans panneau de résolution ouvert : toast d'erreur (import différé : toast.js lit le DOM au chargement).
        Promise.resolve(callbacks.adjustHp?.({ participantId, delta, ...(healSource ? { source: healSource } : {}) })).catch(error => import('./toast.js').then(({ showToast }) => showToast(userMessage(error, 'PV non ajustés : réessayez.'), 'error')));
        break;
      }
      case 'enter-participant':
        callbacks.enterParticipant?.(participantId);
        break;
      case 'add-profile-to-combat':
        callbacks.addProfileToCombat?.(target.dataset.profileId, { withoutMount: withoutMountChoices.has(target.dataset.profileId) });
        break;
      case 'add-profile-active-to-combat':
        callbacks.addProfileToActiveCombat?.(target.dataset.profileId, { withoutMount: withoutMountChoices.has(target.dataset.profileId) });
        break;
      case 'open-state-form':
        state.stateForm = state.stateForm?.participantId === participantId
          ? null
          : { participantId, name: STATE_NAMES[0], level: '1', expiryPhase: '', expiryRound: String(Math.max(1,readCombat(Store).round)), expiryActorId: participantId, error: '' };
        render(state.stateForm ? 'state-form-name' : null);
        break;
      case 'cancel-state': {
        const id = state.stateForm?.participantId;
        state.stateForm = null;
        render(id ? `state-add-${id}` : null);
        break;
      }
      case 'add-state': {
        if (!participant || !state.stateForm) break;
        const form = state.stateForm;
        const amount=Number(form.level);
        if(!Number.isSafeInteger(amount)||amount<1){
          form.error='Le nombre d’États doit être un entier positif.';
          render();
          break;
        }
        let added = { id: `state-${uid()}`, name: form.name, level: amount, duration: null, source: { kind: 'manual' } };
        if(form.expiryPhase) {
          const round=Number(form.expiryRound);
          if(!Number.isSafeInteger(round)||round<1){
            form.error='Le Round d’expiration doit être un entier positif.';
            render();
            break;
          }
          const expiry={phase:form.expiryPhase,round,...(form.expiryPhase!=='endOfRound'?{turn:1,actorId:form.expiryActorId||participantId}:{})};
          added=createV5TimedEffect(added,{authorId:readCombat(Store).currentActorId||participantId,targetId:participantId,expiry});
        }
        updateStates(participantId, [added], `state-add-${participantId}`, true, { magical: form.magical === true });
        break;
      }
      case 'heal-critical': {
        if (!participant || !callbacks.healCriticalWound) break;
        target.disabled = true;
        Promise.resolve().then(() => callbacks.healCriticalWound(participantId, target.dataset.criticalId)).then(() => render(), error => {
          state.resolution.error = { field: 'general', message: userMessage(error, 'Blessure Critique non guérie.') };
          render();
        });
        break;
      }
      case 'recover-state': {
        if (!participant || !callbacks.recoverState) break;
        const effect=normalizeEffects(participant.states)[Number(target.dataset.stateIndex)];
        if(!effect)break;
        target.disabled=true;
        Promise.resolve(callbacks.recoverState(participantId,effect)).then(()=>render(`state-add-${participantId}`),error=>{
          state.resolution.error={field:'general',message:userMessage(error,'État non récupéré : vérifiez sa cause et les résultats du Test.')};
          render();
        });
        break;
      }
      case 'remove-state': {
        if (!participant) break;
        const index = Number(target.dataset.stateIndex);
        updateStates(participantId, normalizeEffects(participant.states).filter((_, position) => position !== index), `state-add-${participantId}`);
        break;
      }
      default: break;
    }
  });

  refs.root.addEventListener('keydown', event => {
    // A focused command button must keep native activation semantics. The
    // global keyboard handler must not interpret its Space key as next turn.
    if (event.code === 'Space' && event.target.closest('button')) {
      event.stopPropagation();
      return;
    }
    // Refonte E3 : menu ⋯ (flèches, Échap) et fiche complète (Échap, Tab gardé dans le panneau).
    if (sheetMenu && event.target.closest('.workspace-sheet-menu')) {
      const items = [...event.target.closest('.workspace-sheet-menu').querySelectorAll('[role="menuitem"]:not(:disabled)')], at = items.indexOf(event.target);
      if (event.key === 'Escape') { event.preventDefault(); event.stopPropagation(); const key = sheetMenu.key; closeSheetMenu(); refs.play.querySelector(`[data-menu-owner="${key}"]`)?.focus(); return; }
      if ((event.key === 'ArrowDown' || event.key === 'ArrowUp') && items.length) { event.preventDefault(); items[(at + (event.key === 'ArrowDown' ? 1 : -1) + items.length) % items.length].focus(); return; }
    }
    if (fullSheet && event.target.closest('.workspace-fullsheet')) {
      if (event.key === 'Escape') { event.preventDefault(); event.stopPropagation(); closeFullSheet(); return; }
      if (event.key === 'Tab') {
        const focusable = [...event.target.closest('.workspace-fullsheet').querySelectorAll('button, input, select, textarea, summary, [tabindex]:not([tabindex="-1"])')].filter(el => !el.disabled && el.getClientRects().length);
        if (focusable.length) {
          const first = focusable[0], last = focusable[focusable.length - 1];
          if (event.shiftKey && event.target === first) { event.preventDefault(); last.focus(); } else if (!event.shiftKey && event.target === last) { event.preventDefault(); first.focus(); }
        }
      }
    }
    if (event.key === 'Escape' && state.stateForm && event.target.closest('.workspace-state-form')) {
      event.preventDefault();
      event.stopPropagation();
      const id = state.stateForm.participantId;
      state.stateForm = null;
      render(`state-add-${id}`);
    }
  });

  const rerender = () => {
    render();
    play.side.refresh('profiles');
    play.side.refresh('log');
  };
  ['reserve', 'combat', 'combat:update', 'log'].forEach(event => Bus?.on?.(event, rerender));
  render();

  return Object.freeze({
    render,
    setSpace(space) {
      if (!WORKSPACE_SPACES.includes(space)) throw new RangeError(`Espace inconnu : ${space}`);
      state.space = space;
      render();
    },
    selectActor,
    openResolution(line, { roll } = {}) {
      const actor = readParticipants(Store).find(item => item.id === line.participantId && item.zone === 'active');
      if (!actor || roll != null && !validRoll(roll)) return false;
      const draft = emptyResolution(actor.id);
      const available = actorActions(actor);
      const linked = available.find(item => item.id === line.id || item.id === line.extensions?.profileActionId);
      if (inferActionType(line) !== 'attack' && !(actor.actions || []).some(item => item.id === line.id || item.id === line.extensions?.profileActionId) && Store.getDiceLines?.().some(item => item.id === line.id && item.participantId === actor.id)) draft.externalActionId = line.id;
      if (!linked && !draft.externalActionId) return false;
      state.space = 'play';
      state.actorChoice = { id: actor.id, turn: turnKey(readCombat(Store)) };
      state.resolution = draft;
      const actions = actorActions(actor);
      const action = linked || actions.find(item => item.id === line.id);
      state.resolution.actionKey = actionKey(action, actions.indexOf(action));
      if (roll != null) state.resolution.attackRoll = String(roll);
      state.targetChoice = line.targetId || null;
      render('roll-attack');
      return true;
    },
    selectTarget(id) {
      state.targetChoice = id || 'none';
      state.resolution.defenseBase = null;
      state.resolution.defenseSource = null;
      state.resolution.defenseKind = null;
      state.resolution.defenseSlModifier = null;
      state.resolution.defenseAdvantages = 0;
      state.resolution.defenseDisadvantages = 0;
      state.resolution.defenseContext = {};
      state.resolution.v5Choice = null;
      state.resolution.defenseChoice = null;
      state.resolution.protectionContext = {};
      resetCritical(state.resolution);
      state.resolution.preview = null;
      render();
    },
    openContext(kind) {
      if (!['rules', 'log', 'profiles'].includes(kind)) throw new RangeError(`Panneau inconnu : ${kind}`);
      play.side.open(kind);
    },
    closeContext() {
      play.side.collapse();
    },
    getViewState() {
      return { ...state, sidePanel: play.side.getState() };
    }
  });
}
