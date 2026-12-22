import { selectV5Test } from './v5-roll.js';
import { effectiveSkillScore } from './v5-magic-talents.js';
import { resolveV5ConditionTestContext } from './v5-test-context.js';
import { previewV5SecondaryTest, secondaryTestDetail } from './v5-test-modifiers.js';
import { resolveMountedMount } from './v5-mounted-combat.js';
import { awakeningMessage, noFleeMessage, noFleeSpell } from './v5-spell-restrictions.js';

export const BROKEN_ESCAPE_RULE_VERSION = 'l06-broken-escape-2026-10-18.1';
export const BROKEN_ESCAPE_SOURCE = Object.freeze({
  document: 'Livre de base V5 EN v2.pdf',
  fileSha256: '53e84b3d484782279df8d09f67cbaeaeca58977285cff4c9230ebac28bd2d9de',
  readingRefs: [161,163,185,186].map(printedPage=>({document:'Livre de base V5 EN v2.pdf',fileSha256:'53e84b3d484782279df8d09f67cbaeaeca58977285cff4c9230ebac28bd2d9de',edition:'V5 EN',printedPage,sourceStatus:'read-and-page-checked'})),
  ruleVersion: BROKEN_ESCAPE_RULE_VERSION
});
const clone = value => structuredClone(value);
const conditionLevels = actor => resolveV5ConditionTestContext(actor,{characteristic:'Ag',isAction:true,involvesMovement:true,runningOrHiding:true,requiresSight:false,reliesOnSight:false}).levels || {};
const broken = actor => Number(conditionLevels(actor).brise||0)>0;
const uncertainMovement = actor => {const levels=conditionLevels(actor);return levels.inconscient>0?'Inconscient interdit cette Action de fuite.':levels.enchevetre>0?'Enchevêtré interdit le Move.':levels.aterre>0?'À terre limite le déplacement; le redressement/ramper n’est pas raccordé.':null;};
const fail = (reason, field) => ({ ready:false, status:'requires-input', error:reason, needsInput: field ? [{field,label:reason}] : [], unresolved:[reason] });
/** Mouvement de base ; les séquelles (pied perdu, fracture…) le réduisent : la projection du registre fait foi quand elle existe.
 *  Audit 1.6 : profil sans M (bestiaire, fiche Réserve) — Mouvement saisi et confirmé par le MJ (`facts.movement`). */
const baseMovement = (actor, facts) => {
  const own = actor.extensions?.v5?.sequelaEffects?.movement?.effective ?? actor.caracs?.M ?? actor.M ?? actor.movement;
  if (own !== undefined && own !== null && Number.isFinite(Number(own))) return Number(own);
  const declared = Number(facts?.movement);
  return facts?.movementConfirmed === true && Number.isFinite(declared) && declared >= 0 ? declared : NaN;
};
// Sonné divise le Mouvement par deux (L06 p. 186). Le Test de Sprint porte son propre malus d’État.
const movementFactor = actor => conditionLevels(actor).sonne > 0 ? 0.5 : 1;
const finiteInt = (v,min=0) => Number.isSafeInteger(v) && v >= min;
const talentRank = (actor, idPattern, namePattern) => (actor?.talents || [])
  .filter(row => row?.status === 'resolved' && (idPattern.test(String(row.id || row.catalogueTalentId || '')) || (namePattern && namePattern.test(String(row.name || row.label || '')))))
  .reduce((sum, row) => sum + (Number.isSafeInteger(row.rank) && row.rank > 0 ? row.rank : 1), 0);
export const hasFleeTalent = actor => talentRank(actor, /^talent-flee$/i, /^fuite\s*!?$|^flee\s*!?$/i) > 0;
const hasSteadyOnFleeExemption = (actor, facts) =>
  facts?.steadyOnActive === true ||
  (actor?.states || []).some(s => ['steady-on', 'en-bon-ordre', 'tenez-bon', 'orderly-retreat'].includes(String(s?.key || s?.name || '').toLowerCase()));

export function previewV5BrokenEscape({ state, actor, actorId=actor?.id, action, facts, turn, roll, choice, sequence, skillName='Athlétisme' } = {}) {
  if (!actor || actor.id !== actorId) return fail('Personnage actif introuvable.','actorId');
  if (!broken(actor)) return {ready:false,status:'blocked',error:'Le personnage ne porte pas Brisé.'};
  if (!['flee','sprint','hide'].includes(action)) return fail('Choisir Flee, Sprint ou Hide.','action');
  // REGLES-10 : Acceptation du Destin interdit Flee et Sprint (Se cacher reste permis) ; Chant vivifiant, tout pendant l'éveil.
  const awakening = awakeningMessage(actor, 'act');
  if (awakening) return {ready:false,status:'blocked',error:awakening};
  if (action !== 'hide' && noFleeSpell(actor)) return {ready:false,status:'blocked',error:noFleeMessage(actor)};
  const participants = state?.combat?.participants || [];
  if (!turn?.encounterId || !turn?.turnId || !finiteInt(turn.round,1)) return fail('Horloge canonique de Tour indisponible.','turn');
  if (!facts || typeof facts !== 'object' || Array.isArray(facts)) return fail('Fournir les faits MJ de cette étape.','facts');
  if (action === 'flee' && typeof facts.visibleToAnyEnemy !== 'boolean') return fail('Le MJ doit préciser la visibilité actuelle envers tout ennemi.','facts.visibleToAnyEnemy');
  if (action === 'flee' && facts.visibleToAnyEnemy === false) return {ready:false,status:'blocked',error:'Le MJ confirme que le personnage est déjà hors de vue : Flee n’est pas requise.'};
  if (action === 'sprint' && !sequence?.fleeCommitted) return {ready:false,status:'blocked',error:'Le Move (Flee) doit être confirmé avant l’Action suivante.'};
  if (action === 'flee') {
    const movementBlock=uncertainMovement(actor);if(movementBlock)return {ready:false,status:'blocked',error:movementBlock+' Résoudre son interaction avant d’inventer une distance.'};
    if (!Array.isArray(facts.engagedEnemyIds) || facts.engagedEnemyIds.some(id => typeof id !== 'string' || !id.trim())) return fail('Confirmer explicitement la liste des ennemis engagés.','facts.engagedEnemyIds');
    let engagedEscapeEffects = null;
    if (facts.engagedEnemyIds.length) {
      if (facts.engagedEscapeConfirmed !== true || facts.freeAttacksResolved !== true) {
        return {ready:false,status:'blocked',error:'Fuite engagée non raccordée : Momentum, Brisé et attaques gratuites restent à résoudre.'};
      }
      const uniqueEnemies = [...new Set(facts.engagedEnemyIds)];
      if (participants.length && uniqueEnemies.some(id => id === actorId || !participants.some(p => p.id === id && p.zone === 'active'))) {
        return fail('Chaque ennemi engagé doit être un combattant actif distinct.', 'facts.engagedEnemyIds');
      }
      const spentSet = new Set(Array.isArray(facts.freeAttackSpentMomentumIds) ? facts.freeAttackSpentMomentumIds : []);
      const brokenExempt = hasFleeTalent(actor) || hasSteadyOnFleeExemption(actor, facts);
      const addedBrokenCount = brokenExempt ? 0 : uniqueEnemies.length;
      // En Bon Ordre (Up in Arms p. 79) : les engagés ne gagnent pas l'Élan et n'ont pas d'attaque gratuite ; le Brisé reste dû.
      const orderly = actor?.extensions?.v5?.specialStates?.orderlyDisengage === true;
      engagedEscapeEffects = {
        engagedEnemyIds: uniqueEnemies,
        orderly,
        momentumGainedEnemyIds: orderly ? [] : [...uniqueEnemies],
        freeAttackSpentMomentumIds: orderly ? [] : uniqueEnemies.filter(id => spentSet.has(id)),
        momentumRetainedEnemyIds: orderly ? [] : uniqueEnemies.filter(id => !spentSet.has(id)),
        brokenExempt,
        addedBrokenCount,
        surrounded: facts.surrounded === true
      };
    }
    if (!['walk','run'].includes(facts.moveMode)) return fail('Choisir explicitement le mode de déplacement Flee (Walk ou Run).','facts.moveMode');
    if (typeof facts.visibleToAnyEnemyAfter !== 'boolean') return fail('Le MJ doit confirmer si le personnage reste visible après Flee.','facts.visibleToAnyEnemyAfter');
    const moveDistance = baseMovement(actor, facts);
    if (!finiteInt(moveDistance,0)) return fail('Mouvement de base inconnu; saisir et confirmer le Mouvement de base (facts.movement) ou le renseigner sur la fiche.','actor.caracs.M');
    const distance = moveDistance * movementFactor(actor) * (facts.moveMode === 'run' ? 4 : 2);
    return {ready:true,status:'ready',ruleVersion:BROKEN_ESCAPE_RULE_VERSION,action,actorId,turn:clone(turn),facts:clone(facts),...(engagedEscapeEffects?{engagedEscapeEffects}:{}),moveDistance:distance,moveUnit:'yards',sequenceAfter:{fleeCommitted:true,visibleToAnyEnemy:facts.visibleToAnyEnemyAfter,moveMode:facts.moveMode,moveDistance:distance},source:clone(BROKEN_ESCAPE_SOURCE)};
  }
  if (action === 'sprint') {
    if (sequence.visibleToAnyEnemy !== true) return {ready:false,status:'blocked',error:'Sprint n’est pas obligatoire : le MJ a confirmé que le personnage est hors de vue.'};
    if (typeof facts.visibleToAnyEnemyAfter !== 'boolean') return fail('Le MJ doit confirmer la visibilité après Sprint.','facts.visibleToAnyEnemyAfter');
    if (!finiteInt(roll,1) || roll > 100) return fail('Fournir le jet d100 explicite pour Athlétisme.','roll');
    const movementBlock=uncertainMovement(actor);if(movementBlock)return {ready:false,status:'blocked',error:movementBlock+' Résoudre son interaction avant de calculer Sprint.'};
    if ((actor.talents||[]).some(row=>row.status==='resolved'&&/sprinter/i.test([row.id,row.catalogueTalentId,row.name,row.label].filter(Boolean).join(' ')))) return {ready:false,status:'blocked',error:'Sprinter est acquis mais son effet sur le Test/distance n’est pas raccordé à cette commande.'};
    const skill = (actor.skills || []).find(row => /athl[ée]tisme/i.test(row.name || row.nom || '') && row.status === 'resolved' && Number.isInteger(row.total ?? row.value));
    // Audit 1.6 : profil sans Athlétisme (bestiaire, fiche Réserve) — score saisi et confirmé par le MJ (même patron que le Croche-pied, store.js).
    const declaredScore = Number(facts?.athleticsScore);
    const hasManualScore = facts?.athleticsScoreConfirmed === true && Number.isFinite(declaredScore) && declaredScore >= 0;
    if (!skill && !hasManualScore) return fail('Le score actuel importé d’Athlétisme doit être résolu avant Sprint, ou saisi et confirmé par le MJ (athleticsScore).','skills.Athlétisme');
    const skillCarac = skill?.carac || 'Ag', skillLabel = skill ? (skill.name || skill.nom || 'Athlétisme') : 'Athlétisme';
    const baseScore = skill ? (skill.total ?? skill.value) : declaredScore;
    // Séquelles (MJ 09/11 CA13) : Caractéristique perdue ajoutée après le contexte d'États.
    const baseSkillScore = effectiveSkillScore(actor, baseScore, skillCarac);
    const context = resolveV5ConditionTestContext(actor,{...answers(facts),characteristic:skillCarac,isAction:true,involvesMovement:true,runningOrHiding:true,requiresSight:false,reliesOnSight:false,
      // MJ 09/11 CA22 : courir ne se fait pas à deux mains ; les autres circonstances de séquelle restent demandées.
      talentContext:{...answers(facts),sequelaTwoHands:false}});
    const secondary=previewV5SecondaryTest(actor,{score:baseSkillScore,roll,test:{characteristic:skillCarac,skill:skillLabel,isAction:true,participants},
      context:{...answers(facts),involvesMovement:true,runningOrHiding:true,requiresSight:false,reliesOnSight:false,sequelaTwoHands:false},slModifiers:[{id:'broken-sprint-average',label:'Sprint moyen (+2 DR)',amount:2}]});
    if(!secondary.ready)return {ready:false,status:'requires-input',error:secondary.restrictions?.join(' ')||'Le contexte du Test Athlétisme est incomplet.',needsInput:clone(secondary.needsInput),unresolved:clone(secondary.needsInput)};
    const testPreview=secondary.preview,score=testPreview.options[0].result.score;
    if (testPreview.choiceRequired && !['keep','reverse'].includes(choice)) return {ready:false,status:'requires-input',error:'Choisir le résultat du Test Athlétisme.',needsInput:[{field:'choice',label:'Choisir le résultat du Test Athlétisme.'}],unresolved:['Choisir le résultat du Test Athlétisme.'],
      // Audit 1.7 : l'aperçu non prêt porte quand même le test, pour que le panneau rende le <select> d'inversion.
      test:{preview:clone(testPreview),score,characteristic:skillCarac,skill:skillLabel}};
    const selectedChoice=testPreview.options.length===1?testPreview.options[0].id:choice;
    const test=selectV5Test(testPreview,selectedChoice);
    const movement = baseMovement(actor, facts);
    if (!finiteInt(movement,0)) return fail('Mouvement de base inconnu; saisir et confirmer le Mouvement de base (facts.movement) ou le renseigner sur la fiche.','actor.caracs.M');
    const effectiveMovement = movement * movementFactor(actor);
    const moveDistance = sequence.moveDistance ?? effectiveMovement * (sequence.moveMode === 'run' ? 4 : 2);
    const sprintDistance = effectiveMovement * 4 + test.sl;
    if (sprintDistance < 0) return {ready:false,status:'requires-input',error:'La formule source donne une distance Sprint négative; arbitrage MJ requis.',needsInput:[{field:'sprintDistance',label:'Arbitrer une distance Sprint négative.'}]};
    return {ready:true,status:'ready',ruleVersion:BROKEN_ESCAPE_RULE_VERSION,action,actorId,turn:clone(turn),facts:clone(facts),test:{...clone(test),score,characteristic:skillCarac,difficultySl:2,result:clone(test),preview:clone(testPreview),context:clone(context),detail:secondaryTestDetail(secondary),sourceDetail:{rows:clone(secondary.rows),modifiers:clone(secondary.modifiers)}},moveDistance,sprintDistance,totalDistance:moveDistance+sprintDistance,moveUnit:'yards',sequenceAfter:{fleeCommitted:true,visibleToAnyEnemy:facts.visibleToAnyEnemyAfter,moveMode:sequence.moveMode,moveDistance,sprintDistance,totalDistance:moveDistance+sprintDistance},source:clone(BROKEN_ESCAPE_SOURCE)};
  }
  if (facts.visibleToAnyEnemy !== false) return {ready:false,status:'blocked',error:'Hide est une Action facultative uniquement après confirmation MJ que le personnage est hors de vue.'};
  const skill=(actor.skills||[]).find(row=>(facts.skillId&&row.id===facts.skillId)||(facts.skillName&&String(row.name||row.nom||'').toLowerCase()===String(facts.skillName).toLowerCase()));
  if (!skill || skill.status!=='resolved' || !Number.isInteger(skill.total??skill.value)) return fail('Choisir une compétence résolue pour le Test facultatif de Hide.','facts.skillId');
  if (!finiteInt(roll,1)||roll>100) return fail('Fournir le jet d100 explicite du Test facultatif de Hide.','roll');
  const baseSkillScore=effectiveSkillScore(actor,skill.total??skill.value,skill.carac||'Ag');
  const context=resolveV5ConditionTestContext(actor,{...answers(facts),characteristic:skill.carac||'Ag',isAction:true,involvesMovement:false,runningOrHiding:true,requiresSight:false,reliesOnSight:false,talentContext:{...answers(facts),sequelaTwoHands:false}});
  const secondary=previewV5SecondaryTest(actor,{score:baseSkillScore,roll,test:{characteristic:skill.carac||'Ag',skill:skill.name||skill.nom||'',isAction:true,participants},
    context:{...answers(facts),involvesMovement:false,runningOrHiding:true,requiresSight:false,reliesOnSight:false,sequelaTwoHands:false}});
  if(!secondary.ready)return {ready:false,status:'requires-input',error:secondary.restrictions?.join(' ')||'Le contexte du Test de Hide est incomplet.',needsInput:clone(secondary.needsInput)};
  const testPreview=secondary.preview,score=testPreview.options[0].result.score;
  if(testPreview.choiceRequired&&!['keep','reverse'].includes(choice))return {ready:false,status:'requires-input',error:'Choisir le résultat du Test de Hide.',needsInput:[{field:'choice',label:'Choisir le résultat du Test de Hide.'}],unresolved:['Choisir le résultat du Test de Hide.'],
    // Audit 1.7 : même retour que Sprint — le <select> d'inversion se rend depuis ce test.
    test:{preview:clone(testPreview),score,characteristic:skill.carac||'Ag',skill:skill.name||skill.nom||''}};
  const selectedChoice=testPreview.options.length===1?testPreview.options[0].id:choice,test=selectV5Test(testPreview,selectedChoice);
  return {ready:true,status:'ready',ruleVersion:BROKEN_ESCAPE_RULE_VERSION,action,actorId,turn:clone(turn),facts:clone(facts),test:{...clone(test),score,characteristic:skill.carac||'Ag',result:clone(test),preview:clone(testPreview),context:clone(context),detail:secondaryTestDetail(secondary)},sequenceAfter:sequence?clone(sequence):null,source:clone(BROKEN_ESCAPE_SOURCE)};
}

/** T10 : réponses du MJ aux questions du Test de Sprint ou de Se cacher (séquelle de zone, Obstiné), dans `facts.conditionContext`. */
function answers(facts) { return facts?.conditionContext && typeof facts.conditionContext === 'object' && !Array.isArray(facts.conditionContext) ? facts.conditionContext : {}; }

export function isV5BrokenEscapeActionBlocked(actor, { visibleToAnyEnemy, sequence } = {}) {
  if (!broken(actor)) return false;
  if (typeof visibleToAnyEnemy !== 'boolean') return 'needs-fact';
  if (visibleToAnyEnemy) return sequence?.fleeCommitted && sequence?.sprintCommitted ? 'visible-after-sprint' : 'mandatory-flee-sprint';
  return false;
}

/**
 * Talent Fuite ! (livre de base V5 p. 120) : « If you Disengage from combat, you may immediately make an extra Move ». Ligne affichée après un
 * Désengagement réussi : distance en mètres, ou motif quand elle ne se calcule pas. `null` sans le talent. Rien n'est déplacé.
 * À cheval, le Mouvement est celui de la monture (p. 168 : « riders count as having the Movement Attribute of their mount »).
 */
export function fleeTalentDisengageLine(actor, participants = []) {
  if (!hasFleeTalent(actor)) return null;
  const run = previewV5FleeTalentDisengageMove({ actor, participants, disengagedConfirmed: true, moveMode: 'run' });
  if (!run.ready) return `Fuite ! : déplacement supplémentaire à décider par le MJ. ${String(run.error || '').split(';')[0].replace(/\.?$/, '.')} (livre de base V5 p. 120)`;
  const walk = previewV5FleeTalentDisengageMove({ actor, participants, disengagedConfirmed: true, moveMode: 'walk' });
  const metres = value => String(value).replace('.', ',') + ' m';
  return `Fuite ! : déplacement supplémentaire immédiat possible, ${metres(run.extraMoveDistance)} en courant ou ${metres(walk.extraMoveDistance)} en marchant (livre de base V5 p. 120)`;
}

export function previewV5FleeTalentDisengageMove({ actor, participants = [], disengagedConfirmed, moveMode = 'run' } = {}) {
  if (!actor || typeof actor.id !== 'string') return fail('Personnage introuvable.', 'actor');
  if (!hasFleeTalent(actor)) return { ready: false, status: 'blocked', error: 'Le personnage ne possède pas le Talent Fuite ! résolu.' };
  if (disengagedConfirmed !== true) return fail('Confirmer explicitement que le Désengagement vient d’être effectué.', 'disengagedConfirmed');
  const { mounted, mount, unresolved } = resolveMountedMount(actor, participants);
  if (mounted && !mount) return { ready: false, status: 'blocked', error: unresolved[0] };
  const movementBlock = uncertainMovement(actor) || (mount && uncertainMovement(mount) ? `Monture : ${uncertainMovement(mount)}` : null);
  if (movementBlock) return { ready: false, status: 'blocked', error: movementBlock };
  const movement = baseMovement(mount || actor);
  if (!finiteInt(movement, 0)) return fail('Mouvement de base inconnu.', 'actor.caracs.M');
  const extraMoveDistance = movement * Math.min(movementFactor(actor), mount ? movementFactor(mount) : 1) * (moveMode === 'walk' ? 2 : 4);
  return {
    ready: true,
    status: 'ready',
    ruleVersion: BROKEN_ESCAPE_RULE_VERSION,
    actorId: actor.id,
    moveMode: moveMode === 'walk' ? 'walk' : 'run',
    extraMoveDistance,
    moveUnit: 'yards',
    source: clone(BROKEN_ESCAPE_SOURCE)
  };
}
