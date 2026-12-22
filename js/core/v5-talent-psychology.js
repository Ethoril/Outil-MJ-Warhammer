import{evaluateV5Talents,hasV5Talent,acquiredV5Talents,currentV5TalentHashes,previewV5TalentConditions}from'./v5-talents.js';
import{getReferenceCatalogue}from'./reference-catalog.js';
import{situationPlan,activeSource}from'./v5-talent-situations.js';
import{acquireV5Conditions}from'./v5-effects.js';
import{loseMomentumUnderFear}from'./v5-combat-rules.js';
import{resolveV5Opposition}from'./v5-roll.js';
import{willpowerBase}from'./creature-natures.js';
import{participantKeywords}from'./creature-keywords.js';
import{feltFears,hasTrait,isPsychologyImmune}from'./v5-psychology-immunity.js';
export{isPsychologyImmune}from'./v5-psychology-immunity.js';
const calmId=()=>getReferenceCatalogue().skills.find(s=>s.nom==='Calme')?.id;
export function genericPsychologyOrigin(sourceKind='trait',meta={}){
 const hash=currentV5TalentHashes()['talent-large'];
 return{talentId:'talent-large',source:{effectHash:hash,reference:meta.reference||'Livre de base V5, p. 183-184'},psychologySourceKind:sourceKind,...meta};
}
export function previewGenericFearEncounter({author,target,rating,sourceKind='trait',sourceId=null,sourceLabel=null,knownAlly=false,enemyGroup=null,actorSize=null,targetSize=null,aggressive=null,ignoreUndeadImmunity=false,encounterId='default-encounter',resolutionId='generic-fear'}={}){
 if(!target||!author)return{ready:false,needsInput:[{field:'participants',label:'Auteur et cible de la Peur requis.'}],unresolved:['Auteur et cible de la Peur requis.'],addedStates:[]};
 if(knownAlly===true||author.id===target.id||author.camp&&target.camp&&author.camp===target.camp&&knownAlly!==false)return{ready:true,exempt:true,reason:'known-ally',addedStates:[],unresolved:[],needsInput:[]};
 let effectiveRating=rating;
 if(sourceKind==='v5-size'){
  if(aggressive!==true)return{ready:false,needsInput:[{field:'aggressive',label:'Grande taille V5 : attitude agressive confirmée requise.'}],unresolved:['Grande taille V5 : attitude agressive confirmée requise.'],addedStates:[]};
  if(!Number.isSafeInteger(actorSize)||!Number.isSafeInteger(targetSize)||actorSize<=targetSize)return{ready:false,needsInput:[{field:'sizes',label:'Catégories de Taille explicites avec créature plus grande requises.'}],unresolved:['Catégories de Taille explicites avec créature plus grande requises.'],addedStates:[]};
  effectiveRating=2; // V5 v3 p.360 : les créatures agressives causent Peur (2) aux plus petites
 }else if(sourceKind==='afraid'&&effectiveRating===undefined){
  effectiveRating=0;
 }
 if(!Number.isSafeInteger(effectiveRating)||effectiveRating<0)return{ready:false,needsInput:[{field:'rating',label:'Indice de Peur non chiffré : saisie MJ explicite requise (Q13/Q19).'}],unresolved:['Indice de Peur non chiffré : saisie MJ explicite requise (Q13/Q19).'],addedStates:[]};
 if(isPsychologyImmune(target,{kind:'fear',enemyGroup,enemy:author,ignoreUndeadImmunity}))return{ready:true,exempt:true,reason:'psychology-immunity',addedStates:[],unresolved:[],needsInput:[]};
 const already=(target.states||[]).some(s=>['fear-of-talent','fear-overcome'].includes(s.key)&&s.authorId===author.id&&s.encounterId===encounterId&&activeSource(s));
 if(already)return{ready:true,exempt:true,reason:'already-encountered',addedStates:[],unresolved:[],needsInput:[]};
 const origin=genericPsychologyOrigin(sourceKind,{sourceId,sourceLabel});
 const label=sourceLabel||(sourceKind==='afraid'?`Peureux (${effectiveRating})`:sourceKind==='v5-size'?`Peur de taille V5 (${effectiveRating})`:`Peur (${effectiveRating})`);
 const state={id:`${resolutionId}:fear:${author.id}:${target.id}`,key:'fear-of-talent',name:label,kind:'talent-pending',level:1,source:origin,authorId:author.id,targetId:target.id,rating:effectiveRating,mode:'sl',successes:0,lastAttemptRound:null,restriction:'cannotGainMomentum',encounterId,enemyGroup,enemyKeywords:participantKeywords(author).ids,...(ignoreUndeadImmunity?{ignoreUndeadImmunity:true}:{})};
 return{ready:true,exempt:false,rating:effectiveRating,addedStates:[state],unresolved:[],needsInput:[]};
}
export function previewGenericTerrorEncounter({author,target,rating,sourceKind='trait',sourceId=null,sourceLabel=null,knownAlly=false,enemyGroup=null,ignoreUndeadImmunity=false,encounterId='default-encounter',resolutionId='generic-terror'}={}){
 if(!target||!author)return{ready:false,needsInput:[{field:'participants',label:'Auteur et cible de la Terreur requis.'}],unresolved:['Auteur et cible de la Terreur requis.'],addedStates:[]};
 if(knownAlly===true||author.id===target.id||author.camp&&target.camp&&author.camp===target.camp&&knownAlly!==false)return{ready:true,exempt:true,reason:'known-ally',addedStates:[],unresolved:[],needsInput:[]};
 if(!Number.isSafeInteger(rating)||rating<1)return{ready:false,needsInput:[{field:'rating',label:'Indice de Terreur non chiffré : saisie MJ explicite requise (Q13/Q19).'}],unresolved:['Indice de Terreur non chiffré : saisie MJ explicite requise (Q13/Q19).'],addedStates:[]};
 if(isPsychologyImmune(target,{kind:'terror',enemyGroup,enemy:author,ignoreUndeadImmunity}))return{ready:true,exempt:true,reason:'psychology-immunity',addedStates:[],unresolved:[],needsInput:[]};
 const already=(target.states||[]).some(s=>['terror-of-talent','terror-resolved'].includes(s.key)&&s.authorId===author.id&&s.encounterId===encounterId&&activeSource(s));
 if(already)return{ready:true,exempt:true,reason:'already-encountered',addedStates:[],unresolved:[],needsInput:[]};
 const terrorImmune=(target.states||[]).some(s=>s.key==='terror-immunity'&&s.encounterId===encounterId&&activeSource(s));
 if(terrorImmune){
  const fear=previewGenericFearEncounter({author,target,rating,sourceKind,sourceId,sourceLabel:sourceLabel||`Peur après Terreur (${rating})`,knownAlly:false,enemyGroup,ignoreUndeadImmunity,encounterId,resolutionId});
  return{...fear,downgradedToFear:true};
 }
 const origin=genericPsychologyOrigin(sourceKind,{sourceId,sourceLabel});
 const label=sourceLabel||`Terreur (${rating})`;
 const state={id:`${resolutionId}:terror:${author.id}:${target.id}`,key:'terror-of-talent',name:label,kind:'talent-pending',level:1,source:origin,authorId:author.id,targetId:target.id,rating,mode:'sl',successes:0,restriction:null,encounterId,enemyGroup,enemyKeywords:participantKeywords(author).ids,...(ignoreUndeadImmunity?{ignoreUndeadImmunity:true}:{})};
 return{ready:true,exempt:false,downgradedToFear:false,rating,addedStates:[state],unresolved:[],needsInput:[]};
}
export function resolveGenericTerrorTest({actor,terrorEffectId,test,encounterId='default-encounter',round=1,state=null,clock={}}={}){
 const terrors=(actor?.states||[]).filter(s=>s.key==='terror-of-talent'&&activeSource(s));
 const effect=terrors.find(s=>s.id===terrorEffectId);
 if(!effect)return{ready:false,error:'Effet de Terreur actif introuvable.'};
 if(terrors.some(s=>s.rating>effect.rating))return{ready:false,error:'Terreur : commencer par le degré le plus élevé.'};
 if(!test||typeof test.success!=='boolean'||!Number.isInteger(test.sl))return{ready:false,error:'Résultat du Test de Calme contre la Terreur requis.'};
 const affected=terrors.filter(s=>s.rating<=effect.rating);
 const affectedIds=new Set(affected.map(s=>s.id));
 const followUpStates=affected.flatMap(s=>[
  {...s,key:'terror-resolved',name:'Terreur résolue'},
  {...s,id:s.id+':fear',key:'fear-of-talent',name:`Peur (${s.rating})`,mode:'sl',successes:0,lastAttemptRound:null,restriction:'cannotGainMomentum'}
 ]);
 if(test.success){
  followUpStates.push({id:`${effect.id}:terror-immunity`,key:'terror-immunity',name:'Terreur surmontée pour cette rencontre',kind:'talent-pending',level:1,source:effect.source,encounterId:effect.encounterId||encounterId});
 }
 let nextParticipant={...actor,states:[...(actor.states||[]).filter(s=>!affectedIds.has(s.id)),...followUpStates]};
 let brokenAdded=0;
 if(!test.success){
  const rawBroken=effect.rating+Math.max(0,-test.sl-1);
  const proposed=[{key:'brise',name:'Brisé',level:rawBroken,source:{kind:'talent',talentId:effect.source.talentId,talentOrigins:[effect.source]}}];
  const reduced=previewV5TalentConditions(nextParticipant,proposed,{state,clock,actionId:`${effect.id}:terror-broken`});
  const receipt=acquireV5Conditions(nextParticipant,reduced.states,{resolutionId:`${effect.id}:terror-broken`,authorId:effect.authorId,targetId:actor.id,round,source:{}});
  nextParticipant=receipt.participant;
  brokenAdded=reduced.states.reduce((sum,s)=>sum+(s.level||1),0);
 }
 return{ready:true,passed:test.success,brokenAdded,followUpFearRating:effect.rating,participant:loseMomentumUnderFear(nextParticipant)};
}
export const PSYCHOLOGY_ACTIONS=[{id:'large-fear',owner:'large',name:'Grande taille : Peur',noTest:true},{id:'frightening',owner:'frightening',name:'Effrayant : rencontrer les adversaires',noTest:true},{id:'hatred',owner:'hatred',name:'Haine : se retenir',skill:'Calme',attr:'FM'},{id:'vice',owner:'vice',name:'Vice : résister ou mettre fin à l’excès',skill:'Calme',attr:'FM'},{id:'vice-exhausted',owner:'vice',name:'Vice : excès jusqu’à l’insensibilité',noTest:true},{id:'satisfy-vice',owner:'vice',name:'Vice : satisfaction confirmée',noTest:true}];
export function fearAction(subject){return feltFears(subject).length?{id:'activate:overcome-fear',note:'Surmonter la Peur (Test de Calme)',type:'skill',attr:'FM',base:subject.skills?.find(s=>s.id===calmId()&&s.status==='resolved')?.total??willpowerBase(subject).value,mod:0,qualities:[],extensions:{fiche:{skillId:calmId()},v5:{kind:'test',initialContext:{talentAction:'overcome-fear',psychologyKind:'fear'}}}}:null;}
export function previewPsychologyActivation(n,test){
 const c=n.v5.context||{},id=c.talentAction,row=PSYCHOLOGY_ACTIONS.find(r=>r.id===id);if(!row&&id!=='overcome-fear')return null;
 // Peur à surmonter : celle désignée, sinon d'office celle de plus haut indice (on commence par elle).
 const activeFears=feltFears(n.actor);
 const existing=c.fearEffectId?activeFears.find(s=>s.id===c.fearEffectId):[...activeFears].sort((a,b)=>(b.rating||0)-(a.rating||0))[0];
 const plan=id==='overcome-fear'?{proposals:existing?[{op:'activateTalent',origins:[existing.source]}]:[],ready:true,unresolved:[]}:situationPlan(n.actor,id);
 const origin=plan.proposals[0]?.origins[0],changes=[],conditions=[],unresolved=[],reminders=[];
 if(!origin)unresolved.push(id==='overcome-fear'?'Peur : aucune Peur en cours à surmonter pour ce personnage.':'Psychologie de talent indisponible ou source à revalider.');
 if(row?.noTest&&!n.noTestAction)unresolved.push('Cette Psychologie exige son action propre sans jet.');
 if(!row?.noTest&&(n.action.extensions?.fiche?.skillId??c.skillId)!==calmId())unresolved.push('Test de Psychologie : compétence Calme requise.');
 const state=(key,name,subject,extra={})=>({id:n.resolutionId+':'+key+':'+subject.id,key,name,kind:'talent-pending',level:1,source:origin,authorId:n.actor.id,targetId:subject.id,...extra});
 if(id==='frightening'||id==='large-fear'){
  if(!Number.isSafeInteger(n.v5.actorSize)||!Array.isArray(c.frightenedIds)||!c.frightenedIds.length)unresolved.push('Effrayant : Taille et ennemis rencontrés explicites requis.');
  if(id==='large-fear'&&c.aggressive!==true)unresolved.push('Grande taille : attitude agressive confirmée requise.');
  for(const pid of c.frightenedIds||[]){const p=n.v5State?.participants?.find(p=>p.id===pid);if(!p||p.camp===n.actor.camp||p.id===n.actor.id)unresolved.push('Effrayant : adversaire introuvable.');else if(id==='large-fear'&&(!Number.isSafeInteger(c.frightenedSizes?.[pid])||c.frightenedSizes[pid]>=n.v5.actorSize))unresolved.push('Grande taille : catégorie plus petite de chaque créature requise.');else if(!isPsychologyImmune(p,{kind:'fear',enemy:n.actor})&&!(p.states||[]).some(s=>['fear-of-talent','fear-overcome'].includes(s.key)&&s.authorId===n.actor.id&&s.encounterId===n.v5Clock.encounterId))changes.push({participantId:pid,add:[state('fear-of-talent',id==='large-fear'?'Peur de Grande taille (1)':'Peur d’Effrayant : '+(n.v5.actorSize===4?2:1)+' réussite(s)',p,{rating:id==='frightening'&&n.v5.actorSize===4?2:1,mode:id==='large-fear'?'sl':'successes',successes:0,restriction:'cannotGainMomentum',encounterId:n.v5Clock.encounterId,enemyKeywords:participantKeywords(n.actor).ids})]});}
 }
 if(id==='overcome-fear'){
  if(existing&&existing.mode!=='sl'&&!n.v5Clock.turnId?.endsWith(':'+n.actor.id))unresolved.push('Peur : ce Test se fait pendant le Tour du personnage.');
  const fears=(n.actor.states||[]).filter(s=>s.key==='fear-of-talent'&&activeSource(s));
  if(existing&&activeFears.some(s=>s.rating>existing.rating))unresolved.push('Peur : commencer par la source au degré le plus élevé.');
  if(existing&&test.success&&!unresolved.length){const immunity=evaluateV5Talents(n.actor,{event:'test.beforeRoll',role:'actor',context:{skillId:calmId(),psychologyKind:'fear',enemyGroup:c.enemyGroup},includeTalents:['talent-fearless','talent-hatred']});plan.proposals.push(...immunity.proposals);const successes=existing.successes+(existing.mode==='sl'?Math.max(0,test.sl):1),overcome=immunity.proposals.some(p=>p.op==='forceTestSuccess')||successes>=existing.rating;const affected=overcome?fears.filter(s=>s.rating<=existing.rating):[existing];plan.proposals.push(...affected.map(s=>({origins:[s.source]})));changes.push({participantId:n.actor.id,removeIds:affected.map(s=>s.id),add:affected.map(s=>({...s,key:overcome?'fear-overcome':s.key,name:overcome?'Peur surmontée':s.name,successes:s.id===existing.id?successes:s.successes,restriction:overcome?null:s.restriction}))});}
 }
 if(['hatred','vice','satisfy-vice','vice-exhausted'].includes(id)){
  const owner=row.owner,acquired=acquiredV5Talents(n.actor).find(t=>t.talentId==='talent-'+owner&&t.specialization===c.psychologySpecialty);
  if(!acquired)unresolved.push('Choisir une spécialité de Psychologie acquise.');
  const active=(n.actor.states||[]).find(s=>s.key===owner&&s.specialization===c.psychologySpecialty&&activeSource(s));
  if(id==='hatred'){
   if(c.hatredRetry===true&&(c.endOfRound!==true||n.v5Clock.round<2))unresolved.push('Haine : nouvelle tentative en fin de Round après le premier.');
   if(!unresolved.length)changes.push({participantId:n.actor.id,removeIds:(n.actor.states||[]).filter(s=>s.key==='hatred'&&s.specialization===c.psychologySpecialty).map(s=>s.id),add:[state('hatred',test.success?'Haine contrôlée':'Haine : détruire le groupe au plus vite',n.actor,{controlled:test.success,specialization:c.psychologySpecialty,encounterId:n.v5Clock.encounterId})]});
  }
  if(id==='vice'){
   if(c.viceRetry===true&&(c.endOfRound!==true||!active||n.v5Clock.round<=active.startedRound))unresolved.push('Vice : reprise en fin d’un Round suivant requise.');
   if(!unresolved.length){if(test.success&&c.viceRetry)changes.push({participantId:n.actor.id,removeIds:[active.id]});else if(!test.success)changes.push({participantId:n.actor.id,removeIds:(n.actor.states||[]).filter(s=>s.key==='vice'&&s.specialization===c.psychologySpecialty).map(s=>s.id),add:[state('vice','Vice : abandon des autres actions',n.actor,{specialization:c.psychologySpecialty,startedRound:n.v5Clock.round,compelled:true})]});}
  }
  if(id==='satisfy-vice'){
   if(c.viceSatisfied!==true)unresolved.push('Confirmer la satisfaction du vice.');
   else changes.push({participantId:n.actor.id,removeIds:(n.actor.states||[]).filter(s=>['vice','vice-abstinence'].includes(s.key)&&s.specialization===c.psychologySpecialty).map(s=>s.id)});
  }
  if(id==='vice-exhausted'){
   if(!active||c.insensible!==true)unresolved.push('Vice : compulsion en cours et insensibilité atteinte requises.');
   else{conditions.push({key:'extenue',name:'Exténué',level:1,source:{kind:'talent',talentId:origin.talentId,talentOrigins:[origin]}});changes.push({participantId:n.actor.id,removeIds:[active.id]});}
  }
 }
 return{plan,changes,conditions,unresolved,reminders};
}
export function psychologyTestRules(n,subject,action,settings,{kind,defending}){
 const c=settings.context||{},plans=[],modifiers=[],advantages=[],restrictions=[],unresolved=[];
 if((action.extensions?.fiche?.skillId??c.skillId)===calmId()&&hasTrait(subject,/[àa] sang[- ]froid|cold[- ]blooded/i))advantages.push({id:'trait:cold-blooded',label:'À Sang-froid : Avantage aux Tests de Calme'});
 const terror=(subject.states||[]).find(s=>s.key==='terror-of-talent'&&activeSource(s));if(terror&&!(subject.states||[]).some(s=>s.key==='frenzy'&&activeSource(s))&&c.talentAction!=='overcome-terror'&&c.mandatoryTest!==true)restrictions.push('Terreur : résoudre le Test de Calme initial avant cette Action.');
 const fear=feltFears(subject)[0],target=defending?n.actor:n.target;
 if(!defending&&kind==='melee'&&feltFears(target).some(s=>s.authorId===subject.id))advantages.push({id:'talent:frightening',label:`${target.name||'La cible'} a Peur (V5 p.183) : Avantage en mêlée`});
 if(fear)plans.push({proposals:[{origins:[fear.source]}]});
 const frenzy=(subject.states||[]).some(s=>s.key==='frenzy'&&activeSource(s));
 if(frenzy&&c.psychologyKind&&c.psychologyKind!=='none')restrictions.push('Frénésie : immunité aux autres Psychologies ; aucun Test de ce type à effectuer.');
 const hatred=(subject.states||[]).find(s=>s.key==='hatred'&&activeSource(s));if(hatred){plans.push({proposals:[{origins:[hatred.source]}]});if(c.enemyGroup===hatred.specialization&&(action.attr==='Soc'||c.socialTest===true)&&c.mandatoryTest!==true)restrictions.push('Haine : aucune interaction sociale normale avec ce groupe.');if(!hatred.controlled&&!['hatred'].includes(c.talentAction)&&c.mandatoryTest!==true&&c.destroyingHatedGroup!==true)restrictions.push('Haine : action consacrée à détruire le groupe au plus vite requise.');}
 const vice=(subject.states||[]).find(s=>s.key==='vice'&&s.compelled&&activeSource(s));
 if(vice&&!['vice','vice-exhausted','satisfy-vice'].includes(c.talentAction)&&c.mandatoryTest!==true)restrictions.push('Vice : aucune autre Action pendant la compulsion.');
 if(hasV5Talent(subject,'talent-vice')){
  const plan=situationPlan(subject,'vice');plans.push(plan);
  if(plan.proposals.length&&action.attr==='Soc'&&c.viceWitness===true)modifiers.push({id:'talent:vice-witness',label:'Témoin d’un excès du vice',amount:-2});
  if(plan.proposals.length&&(c.talentAction==='vice'||c.psychologyKind&&c.psychologyKind!=='none')){if(!Number.isSafeInteger(c.abstinentDays)||c.abstinentDays<0)unresolved.push('Vice : nombre de jours entiers d’abstinence requis.');else if(c.abstinentDays)modifiers.push({id:'talent:vice-abstinence',label:'Abstinence du vice',amount:-2*c.abstinentDays});}
 }
 return{plans,modifiers,advantages,restrictions,unresolved};
}
const intFail=(error,field)=>({ready:false,error,needsInput:field?[{field,label:error}]:[],unresolved:[error],addedStates:[],participants:[]});
/** Intimidation en combat (L06 p.169) : un groupe visé impose −2 DR à l'intimidateur. */
export function combatIntimidationModifiers({targetGroup=false}={}){return targetGroup===true?[{id:'intimidation-group',label:'Intimidation d’un groupe',amount:-2}]:[];}
/**
 * Qui s'oppose à l'Intimidation (livre de base V5 p. 169) : ennemi bien commandé, « the Test is Opposed by the Leadership Skill of whoever is in
 * charge » (`leader.command`) ; foule désorganisée, « by the lowest Cool among the foe » (`foes[].calm`) ; une seule cible, son Calme.
 * Rend `{ id, skill, score }`, ou `null` si un score nécessaire manque.
 */
export function groupIntimidationDefender({wellLed=false,leader=null,foes=[]}={}){
 if(wellLed===true)return Number.isFinite(leader?.command)?{id:leader.id,skill:'Commandement',score:leader.command}:null;
 if(!foes.length||foes.some(row=>!Number.isFinite(row?.calm)))return null;
 const weakest=foes.reduce((low,row)=>row.calm<low.calm?row:low);
 return{id:weakest.id,skill:'Calme',score:weakest.calm};
}
/** Intimidation opposée à Calme : Peur 1 + (DR net − 1) envers l'intimidateur ; l'égalité est un échec de l'intimidateur (L06 p.169, 22/10). */
export function previewCombatIntimidation({author,target,authorTest,defenceTest,encounterId='default-encounter',theft=false,resolutionId='combat-intimidation'}={}){
 if(!author||!target)return intFail('Intimidateur et cible requis.','participants');
 if(!Number.isSafeInteger(authorTest?.sl)||!Number.isSafeInteger(defenceTest?.sl))return intFail('DR d’Intimidation et de Calme requis.','tests');
 const reminders=[];
 if(theft)reminders.push('Vol : un PJ intimidé subit la Peur ; ses biens ne sont pas remis automatiquement.');
 const out={reminders,forcedHandover:false,netSl:authorTest.sl-defenceTest.sl};
 if(authorTest.sl<=defenceTest.sl)return{...out,ready:true,exempt:false,addedStates:[],needsInput:[],unresolved:[]};
 if(isPsychologyImmune(target,{kind:'intimidate'}))return{...out,ready:true,exempt:true,reason:'psychology-immunity',addedStates:[],needsInput:[],unresolved:[]};
 const rating=1+Math.max(0,out.netSl-1);
 const fear=previewGenericFearEncounter({author,target,rating,sourceKind:'intimidation',sourceLabel:`Intimidation (${rating})`,knownAlly:false,encounterId,resolutionId});
 return{...fear,...out,reminders};
}
/** Craintif / Skittish : 1 Brisé (V5 v3 p.361) devant un effet magique visible ou un bruit violent, sauf dressage adapté. */
export function previewSkittishReaction({subject,trigger,visible=true,training=null,isolatedVoice=false,round,skittish=hasTrait(subject,/craintif|skittish/i)}={}){
 if(!subject)return intFail('Créature requise.','subject');
 if(!['magic','noise'].includes(trigger))return intFail('Déclencheur explicite requis : effet magique ou bruit violent.','trigger');
 // `training` : un dressage, ou l'ensemble des dressages de la monture (`trainedSkillsOf`).
 const trained=name=>training===name||training?.has?.(name)===true;
 const spared=!skittish||trigger==='magic'&&(visible===false||trained('Magie'))||trigger==='noise'&&(trained('Guerre')||isolatedVoice===true);
 if(spared)return{ready:true,reacted:false,participant:subject,needsInput:[],unresolved:[]};
 const receipt=acquireV5Conditions(subject,[{name:'Brisé',level:1,source:{kind:'skittish'}}],{round});
 return{ready:true,reacted:true,participant:receipt.participant,needsInput:[],unresolved:[]};
}
export{untrainedMountDisadvantage}from'./v5-mounted-combat.js';
