/** Brouillon de prière conservé entre rendus ; seul le Store peut confirmer une conséquence. */
import { testQuestionLabel, answeredSequelaFields, resolveV5TestModifiers } from '../core/v5-test-modifiers.js';
import { renderObstinateChoice, renderSourceDetail } from './test-questions.js';
import {spellObjectChoices} from '../core/equipment.js';
import {CAMP_LABELS,participantCamp} from '../core/encounters.js';
import {getAllDivineContracts} from '../core/v5-divine-store.js';
import {riderMountDisadvantage} from '../core/v5-mounted-combat.js';
import {creaturePrayerBase} from '../core/creature-magic-traits.js';
import {divineSinPolicy,actorDivineCults} from '../core/v5-divine-engine.js';
import {prayerChoices} from '../core/magic-lists.js';
import {defaultFirstMorningAt} from '../core/v5-game-time.js';
import {resolveV5ConditionTestContext} from '../core/v5-test-context.js';
import {isBrokenActor,renderBrokenEscapeVisibilityControl} from './v5-broken-escape-panel.js';
import {d100} from '../core/dice.js';
import {counterLayerLabel} from '../core/v5-divine-effects-counters.js';
import {renderConfirmationButtons} from './resolution-panel/dom.js';
import {emptyDivineForm,defaultDivineSelection,confirmFactsByDefault,formWarnings,buildDivineForm,toEngineInput,buildExpiry,isSelfTargeted,classifyNeeds,describeEffectResult,summonLayerLabel,reminderLayerLabel,summarizeExecution,deadlineLines,formatCampaignTime,fieldValue,setFieldValue,focusKey} from './v5-divine-form-model.js';
import {texteAvecTermes} from './glossaire-infobulles.js';
const node=(tag,klass,text)=>{const el=document.createElement(tag);if(klass)el.className=klass;if(text!==undefined)el.textContent=text;return el;};
// Rappel de prière : les termes de règle connus (États, Suffocation…) portent leur infobulle.
const rappelMJ=(tag,reminder)=>{const el=node(tag,'workspace-muted');el.append(...texteAvecTermes(reminder));return el;};
const clone=value=>structuredClone(value);
const labels={implemented:'Effet calculable',assisted:'Effets calculés + rappels MJ',manual:'Effet assisté / rappel MJ',blocked:'Source ou arbitrage requis'};
function unitText(value,unit){
 if(unit==='yards')return `${value} mètres de jeu`;
 return `${value}${unit?' '+({rounds:'Rounds',minutes:'minutes',hours:'heures',days:'jours',miles:'miles',allies:'alliés',targets:'cibles',meters:'mètres'}[unit]||unit):''}`;
}
function paramText(param,actor){
 if(!param)return 'À préciser';if(param.kind==='self')return 'Vous';if(param.kind==='instant'||param.unit==='instant')return 'Instantané';if(param.kind==='touch')return 'Contact';if(param.kind==='special')return param.sourceText==='Touch'?'Contact':'Spécial';
 const stat=param.characteristic||param.characteristicBonus;let value=param.value;
 if(param.kind==='characteristic'||param.kind==='area'&&param.characteristic)value=actor.caracs?.[stat];
 if(param.kind==='characteristic-bonus'||param.kind==='area'&&param.characteristicBonus)value=Number.isFinite(Number(actor.caracs?.[stat]))?Math.floor(Number(actor.caracs[stat])/10):null;
 if(value===undefined||value===null)return param.sourceText||'À préciser';
 return (param.kind==='area'?'Zone de ':'')+unitText(value,param.unit);
}
function resolvedParamText(value){
 if(value.value===null||value.value===undefined)return {self:'Vous',special:'Spécial',instant:'Instantané'}[value.unit]||'Spécial';
 if(value.unit==='touch')return 'Contact';
 return unitText(value.value,value.unit);
}
const signedDr=value=>value>0?`+${value} DR`:value<0?`−${-value} DR`:'+0';
const IMPOSED_SKILL_LABELS={calm:'Calme',resistance:'Endurance',athletics:'Athlétisme',willpower:'Volonté'};
const IMPOSED_WHEN_LABELS={cast:'au lancement',round:'à chaque début de Round',turn:'à chaque Tour du porteur',move:'pour chaque Mouvement du porteur',manual:'au bouton, par sujet'};
/**
 * Test imposé d'une prière active (miracles narratifs, F2) : libellé, résultats connus, et pour `manual` un choix du sujet, un d100 et
 * le bouton « Test imposé » (Store.resolveDivineImposedTest, appel tolérant : sans la commande, un message et rien d'autre).
 */
export function renderImposedTestControls(container,{layer,participants=[],Store={},onDone=()=>{}}={}){
 const spec=layer?.imposedTest;if(!spec)return;
 const nameOf=id=>participants.find(row=>row.id===id)?.name||id;
 const box=node('div','workspace-divine-imposed');
 const results=[...(spec.result?[[layer.targetId,spec.result,spec.outcome]]:[]),...Object.entries(spec.resolved||{}).map(([id,row])=>[id,row,row.outcome])];
 box.append(node('p','workspace-muted',`${spec.label} : Test de ${IMPOSED_SKILL_LABELS[spec.test?.skill]||'?'} (${signedDr(spec.test?.slModifier??0)}) ${IMPOSED_WHEN_LABELS[spec.when]||''}`
  +results.map(([id,row,outcome])=>` · ${nameOf(id)} : ${row.waived?'dispensé':row.success?'réussi':'raté'}${(outcome||[]).length?' — '+outcome.join(', '):''}`).join('')));
 if(spec.when==='manual'){
  const bearer=participants.find(row=>row.id===layer.targetId);
  const campOf=row=>{const camp=participantCamp(row);return camp==='allie'?'pj':camp;};
  const done=new Set(Object.keys(spec.resolved||{}));
  const eligible=participants.filter(row=>row.id!==bearer?.id&&!(spec.once&&done.has(row.id))&&(spec.subjects==='allies'?campOf(row)===campOf(bearer):spec.subjects==='enemies'?campOf(row)!==campOf(bearer):false));
  const who=node('select');who.setAttribute('aria-label',`${spec.label} : sujet du Test`);who.append(new Option('Choisir le sujet…',''),...eligible.map(row=>new Option(row.name||row.id,row.id)));
  const roll=node('input');roll.type='number';roll.min='1';roll.max='100';roll.setAttribute('aria-label',`${spec.label} : d100 du sujet`);
  const message=node('p','workspace-field-error');message.hidden=true;
  const go=node('button','workspace-primary',`Test imposé : ${spec.label}`);go.type='button';go.dataset.divineAction='imposed-test';
  go.addEventListener('click',async()=>{
   message.hidden=true;
   const value=Number(roll.value);
   if(!who.value||!Number.isSafeInteger(value)||value<1||value>100){message.textContent='Choisissez le sujet et saisissez un d100 de 1 à 100.';message.hidden=false;return;}
   if(typeof Store.resolveDivineImposedTest!=='function'){message.textContent='Test imposé indisponible : commande absente de cette version.';message.hidden=false;return;}
   try{const result=await Store.resolveDivineImposedTest(who.value,layer.id,{roll:value});if(result?.ok===false){message.textContent=result.error||'Test imposé non enregistré.';message.hidden=false;return;}onDone(result);}
   catch(error){message.textContent=error?.message||'Test imposé non enregistré.';message.hidden=false;}
  });
  box.append(who,roll,go,message);
 }
 container.append(box);
}
/**
 * Zone divine d'une prière active (miracles narratifs, F5) : le MJ coche les présents (jamais lus sur la carte) et enregistre
 * (Store.setDivineZoneMembers, appel tolérant : sans la commande, un message et rien d'autre).
 */
export function renderDivineZoneControls(container,{layer,participants=[],Store={},onDone=()=>{}}={}){
 const zone=layer?.zone;if(!zone)return;
 const box=node('div','workspace-divine-zone');
 box.append(node('p','workspace-muted',`${zone.label} : zone${zone.radius?` de ${zone.radius} m`:''}, présence désignée par le MJ`));
 const checks=participants.filter(row=>row.id!==layer.casterId).map(row=>{
  const label=node('label','workspace-check');const input=node('input');input.type='checkbox';input.checked=(zone.members||[]).includes(row.id);input.dataset.participantId=row.id;
  label.append(input,node('span','',row.name||row.id));box.append(label);return input;
 });
 const message=node('p','workspace-field-error');message.hidden=true;
 const go=node('button','workspace-primary',`Enregistrer la présence : ${zone.label}`);go.type='button';go.dataset.divineAction='zone-members';
 go.addEventListener('click',async()=>{
  message.hidden=true;
  if(typeof Store.setDivineZoneMembers!=='function'){message.textContent='Zone indisponible : commande absente de cette version.';message.hidden=false;return;}
  try{const result=await Store.setDivineZoneMembers(layer.casterId,layer.id,checks.filter(input=>input.checked).map(input=>input.dataset.participantId));if(result?.ok===false){message.textContent=result.error||'Présence non enregistrée.';message.hidden=false;return;}onDone(result);}
  catch(error){message.textContent=error?.message||'Présence non enregistrée.';message.hidden=false;}
 });
 box.append(go,message);container.append(box);
}
/**
 * Compteur ou case d'une prière active (miracles narratifs, F3) : état affiché, dépense (Store.spendDivineCounter), jet de relance
 * (Store.pushDivineCounter, d10 saisi) ou case à cocher (Store.setDivineFlag). Appels tolérants : sans la commande, un message et rien d'autre.
 */
export function renderDivineCounterControls(container,{layer,Store={},onDone=()=>{}}={}){
 if(!layer?.counter&&!layer?.flag)return;
 const box=node('div','workspace-divine-counter');
 box.append(node('p','workspace-muted',counterLayerLabel(layer)));
 const message=node('p','workspace-field-error');message.hidden=true;
 const run=async(method,missing,fallback,...args)=>{
  message.hidden=true;
  if(typeof Store[method]!=='function'){message.textContent=missing;message.hidden=false;return;}
  try{const result=await Store[method](layer.targetId,layer.id,...args);if(result?.ok===false){message.textContent=result.error||fallback;message.hidden=false;return;}onDone(result);}
  catch(error){message.textContent=error?.message||fallback;message.hidden=false;}
 };
 if(layer.flag){
  const label=node('label','workspace-check');const input=node('input');input.type='checkbox';input.checked=layer.flag.set===true;input.dataset.divineAction='flag';
  input.addEventListener('change',()=>run('setDivineFlag','Case indisponible : commande absente de cette version.','Case non enregistrée.',input.checked));
  label.append(input,node('span','',layer.flag.label));box.append(label,message);container.append(box);return;
 }
 const amount=node('input');amount.type='number';amount.min='1';amount.value='1';amount.setAttribute('aria-label',`${layer.counter.label} : quantité à dépenser`);
 const spend=node('button','workspace-secondary',`Dépenser : ${layer.counter.label}`);spend.type='button';spend.dataset.divineAction='counter-spend';
 spend.addEventListener('click',()=>run('spendDivineCounter','Compteur indisponible : commande absente de cette version.','Dépense non enregistrée.',Number(amount.value)));
 box.append(amount,spend);
 if(layer.counter.push&&!layer.counter.bust){
  const roll=node('input');roll.type='number';roll.min='1';roll.max='10';roll.setAttribute('aria-label',`${layer.counter.label} : jet de 1d10`);
  const push=node('button','workspace-secondary',`Jet de 1d10 : ${layer.counter.label}`);push.type='button';push.dataset.divineAction='counter-push';
  push.addEventListener('click',()=>run('pushDivineCounter','Compteur indisponible : commande absente de cette version.','Jet non enregistré.',Number(roll.value)));
  box.append(roll,push);
 }
 box.append(message);container.append(box);
}
// Un personnage sans culte, talent divin ni suivi divin n'affiche pas la section (bouton discret pour l'ouvrir).
const hasDivineLife=actor=>Boolean(actor?.cult)||actorDivineCults(actor).length>0||Object.entries(actor?.extensions?.v5||{}).some(([key,value])=>/^divine/.test(key)&&(Array.isArray(value)?value.length>0:value&&typeof value==='object'?Object.values(value).some(item=>item):Boolean(value)));
/**
 * Refonte E2b (panneau de prière sans défilement) : trois colonnes fixes au lieu d'un flux en colonnes. Présentation seule,
 * aucun bloc retiré : la prière (choix, source, Péchés, accès, extensions), le jet (Obstiné, voix, d100, Calculer, Appliquer,
 * aperçu), les destinataires et les saisies d'effets.
 */
export function arrangeDivineColumns(content,{form,extension}={}){
 const kids=[...content.children],formAt=kids.indexOf(form),extensionAt=kids.indexOf(extension);
 if(formAt<0)return content;
 const column=kind=>{const col=document.createElement('div');col.className='workspace-divine-col is-'+kind;col.dataset.divineColumn=kind;return col;};
 const prayer=column('prayer'),roll=column('roll'),targets=column('targets');
 kids.forEach((child,index)=>(index<formAt||child===extension?prayer:index>formAt&&(extensionAt<0||index<extensionAt)?targets:roll).append(child));
 content.append(prayer,roll,targets);
 content.classList.add('has-columns');
 return content;
}

/**
 * Refonte E2b (décision 12 du relevé §A) : Courroux déclenché par la prière en cours. Le moteur n'enregistre aucun
 * « Courroux en attente » : le Courroux se résout dans le formulaire de la prière, avant son application. Tant que l'aperçu
 * le déclenche, la case « À décider » le montre. Rend `null` sinon.
 */
export function wrathDecisionOf(actor,preview){
 if(!actor?.id||preview?.wrath?.triggered!==true)return null;
 const sin=Number(preview.wrath.sinAtTest);
 return {id:'courroux:'+actor.id,kind:'courroux',participantId:actor.id,titre:actor.name+' · Courroux divin déclenché'+(sin>0?' (+'+(10*sin)+' au résultat)':'')+' : jet à saisir',options:[{key:'open',label:'Saisir le Courroux'}]};
}
/**
 * Ancre de Courroux hors combat : scène du Store (active ou suspendue), ou combat libre
 * quand aucune scène n’est disponible. Le noyau représente le combat libre par une chaîne vide.
 */
const FREE_COMBAT_ANCHOR = '@combat-libre';
function wrathRoundAnchorFromForm(scene, round) {
 return scene && round ? { sceneId: scene === FREE_COMBAT_ANCHOR ? '' : scene, round: Number(round) } : undefined;
}
export function wrathAnchorSceneOptions(Store){
 const scenes=[Store.getActiveScene?.(),...(Store.listSuspendedScenes?.()||[])].filter(scene=>scene&&typeof scene.id==='string'&&scene.id);
 const seen=new Set(),rows=[['','Choisir une scène…']];
 if (!scenes.length) rows.push([FREE_COMBAT_ANCHOR, 'Combat libre']);
 for(const scene of scenes){if(seen.has(scene.id))continue;seen.add(scene.id);rows.push([scene.id,scene.title||scene.name||scene.id]);}
 return rows;
}
export function createDivinePanel({Store,refresh,onRollChange=()=>{}}){
 const forcedActors=new Set();
 let state={actorId:null,open:false,cult:'',targetIds:[],form:emptyDivineForm(),lastReceipt:null,choices:{range:0,targets:0,duration:0,effect:0}};
 function reset(actor){state={actorId:actor.id,open:state.open,...defaultDivineSelection(actor,getAllDivineContracts()),targetIds:[],form:emptyDivineForm(),lastReceipt:null,choices:{range:0,targets:0,duration:0,effect:0},sinEdit:actor.extensions?.v5?.divine?.sin??'',sinReason:'',corruptionEdit:actor.extensions?.v5?.corruptionPoints??'',corruptionReason:'',roll:'',wrathRoll:'',wrathDurationRoll:'',wrathConsequence:'',expiryPhase:'',accessScope:'',accessReason:'',revokeReason:'',conditionPenaltyMode:'',conditionPenaltyReason:'',testOptionId:'',brokenEscapeVisibility:null,preview:null,busy:false,error:''};}
 function change(key,value){state[key]=value;if(key!=='testOptionId')state.testOptionId='';state.preview=null;state.error='';refresh();}
 function changeWrath(key,value){state[key]=value;state.preview=state.preview?{...state.preview,ready:false}:null;state.error='';refresh();}
 function invalidateEditedForm(input){
  const panel=input.closest('[data-divine-panel]');if(!panel)return;
  const apply=panel.querySelector('[data-divine-action="apply"]');if(apply)apply.disabled=true;
  const recoveryApply=panel.querySelector('[data-divine-action="recovery-apply"]');if(recoveryApply)recoveryApply.disabled=true;
  const recoveryHeal=panel.querySelector('[data-divine-action="recovery-heal"]');if(recoveryHeal)recoveryHeal.disabled=state.busy||!state.wrathRecoveryHeal;
  const saveCorruption=panel.querySelector('[data-divine-action="corruption-fact"]');if(saveCorruption)saveCorruption.disabled=state.busy||state.corruptionEdit===''||!(state.corruptionReason||'').trim();
  panel.querySelectorAll('[data-divine-action="penance-create"]').forEach(button=>button.disabled=state.busy||!(state.penanceText||'').trim()||!(state.penanceReason||'').trim());panel.querySelectorAll('[data-divine-action="penance-complete"]').forEach(button=>button.disabled=state.busy||!(state.penanceCloseReason||'').trim());
  panel.querySelectorAll('[data-divine-action="judgment-return"]').forEach(button=>button.disabled=state.busy||!(state.judgmentReason||'').trim()||!(state.judgmentPoint||'').trim());
  panel.querySelectorAll('[data-divine-action="judgment-decline"]').forEach(button=>button.disabled=state.busy||!(state.judgmentReason||'').trim());
  panel.querySelectorAll('[data-divine-action="judgment-confirm"]').forEach(button=>button.disabled=state.busy||!(state.judgmentReason||'').trim()||state.judgmentConfirmed!=='true'||state.judgmentAdvances===undefined||state.judgmentAdvances==='');
  const saveSin=panel.querySelector('[data-divine-action="sin"]');if(saveSin)saveSin.disabled=state.busy||state.sinEdit==='';
  const grantAccess=panel.querySelector('[data-divine-action="grant-access"]');if(grantAccess)grantAccess.disabled=state.busy||!state.accessScope||!state.accessReason.trim();
  panel.querySelectorAll('[data-divine-action="revoke-access"]').forEach(button=>button.disabled=state.busy||!state.revokeReason.trim());
  if(!state.preview)panel.querySelector('.workspace-divine-preview')?.remove();
  panel.querySelector('[role="alert"]')?.remove();
 }
 function field(container,label,key,{type='number',min=0,max=null}={}){
  const wrap=node('label','workspace-type',label),input=node('input');input.type=type;if(type==='number'){input.min=min;input.step='1';if(max!==null)input.max=max;}
  input.setAttribute('aria-label',label);input.dataset.focusKey='divine-'+key;input.value=state[key]??'';
  input.addEventListener('input',()=>{state[key]=input.value;if(key.startsWith('wrathRecovery')&&state.recoveryPreview)state.recoveryPreview={...state.recoveryPreview,ready:false};if(!key.startsWith('wrath'))state.testOptionId='';state.preview=key.startsWith('wrath')&&state.preview?{...state.preview,ready:false}:null;state.error='';invalidateEditedForm(input);if(key==='roll')onRollChange();});
  wrap.append(input);container.append(wrap);return input;
 }
 /** MJ 09/11 CA22 : une question Oui/Non par circonstance de séquelle (posée ou déjà répondue) ; réponses rangées dans `state[key]`. */
 function sequelaQuestions(container,needs,answers,key,onChange){
  const asked=(needs||[]).filter(row=>/^sequela/.test(row.field||''));
  for(const field of [...new Set([...asked.map(row=>row.field),...answeredSequelaFields(answers)])]){
   const label=asked.find(row=>row.field===field)?.label||testQuestionLabel(field)||field;
   select(container,label,answers[field]===undefined?'':String(answers[field]),[['','À préciser'],['true','Oui'],['false','Non']],value=>{
    const next={...answers};if(value==='')delete next[field];else next[field]=value==='true';onChange(key,next);
   },key+'-'+field);
  }
 }
 function select(container,label,value,options,handler,key){
  const wrap=node('label','workspace-type',label),input=node('select');input.setAttribute('aria-label',label);input.dataset.focusKey='divine-'+(key||label);
  for(const [id,text] of options)input.append(new Option(text,id));input.value=value??'';input.addEventListener('change',()=>handler(input.value));wrap.append(input);container.append(wrap);return input;
 }
 /** G3-b (R17) : fait de cible en case compacte ; cochée = « oui » (précoche), décochée = « non » ; aide en infobulle. */
 function factCheck(container,field,invalid){
  const wrap=node('label','workspace-divine-fact'),input=node('input');input.type='checkbox';
  input.checked=fieldValue(state.form,field)!=='false';
  input.setAttribute('aria-label',field.label);input.dataset.focusKey=focusKey(field.anchor);
  if(invalid)input.setAttribute('aria-invalid','true');
  if(field.help)wrap.title=field.help;
  input.addEventListener('change',()=>{setFieldValue(state.form,field,input.checked?'true':'false');state.testOptionId='';state.preview=null;state.error='';refresh();});
  wrap.append(input,document.createTextNode(field.shortLabel||field.label));container.append(wrap);return input;
 }
 function formField(container,field,invalid){
  const wrap=node('label','workspace-type',field.label),help=node('small','workspace-divine-help',field.help);help.id='divine-help-'+focusKey(field.id);
  let input;
  if(field.kind==='select'||field.kind==='tri'){
   input=node('select');for(const [id,text] of field.kind==='tri'?[['','À préciser'],['true','Oui'],['false','Non']]:field.options)input.append(new Option(text,id));
   input.value=fieldValue(state.form,field);if(field.empty)input.disabled=true;
   input.addEventListener('change',()=>{setFieldValue(state.form,field,input.value);state.testOptionId='';state.preview=null;state.error='';refresh();});
  }else if(field.kind==='check'){
   input=node('input');input.type='checkbox';input.checked=fieldValue(state.form,field)===true;wrap.className='workspace-type workspace-recipient-check';
   input.addEventListener('change',()=>{setFieldValue(state.form,field,input.checked);state.preview=null;state.error='';invalidateEditedForm(input);});
  }else{
   input=node('input');input.type=field.kind==='text'?'text':'number';input.min=field.min??0;input.step='1';if(field.max!==undefined)input.max=field.max;input.value=fieldValue(state.form,field);
   input.addEventListener('input',()=>{setFieldValue(state.form,field,input.value);state.testOptionId='';state.preview=null;state.error='';invalidateEditedForm(input);});
  }
  input.setAttribute('aria-label',field.label);input.setAttribute('aria-describedby',help.id);input.dataset.focusKey=focusKey(field.anchor);
  if(invalid)input.setAttribute('aria-invalid','true');
  wrap.append(input,help);container.append(wrap);return input;
 }
 function anchorTarget(panel,anchor){
  const key=focusKey(anchor);
  return panel.querySelector('[data-focus-key="'+key+'"]') || panel.querySelector('[data-focus-key="divine-'+anchor+'"]')
    || (anchor==='extensions' ? panel.querySelector('[data-focus-key^="divine-choice-"]') : null);
 }
 function focusAnchor(panel,anchor){
  const target=anchorTarget(panel,anchor);
  if(target){for(let parent=target.parentElement;parent;parent=parent.parentElement)if(parent.tagName==='DETAILS')parent.open=true;target.scrollIntoView?.({block:'center'});target.focus();}
 }
 const errorText=error=>error?.userFacing?error.message:(error?.message||'Commande divine non appliquée.');
 async function run(work){if(state.busy)return;state.busy=true;state.error='';refresh();try{await work();}catch(error){state.error=errorText(error);}finally{state.busy=false;refresh();}}
 function button(container,label,handler,disabled=false,key){const el=node('button','workspace-primary',label);el.type='button';el.disabled=disabled||state.busy;if(key)el.dataset.divineAction=key;el.addEventListener('click',handler);container.append(el);return el;}
 function prayerInput(actor,contract){
  const self=contract.params?.targets?.kind==='self' || contract.params?.sourceTarget==='You';
  const combat=Store.getCombat(),round=Number(combat.round)||1;
  const targetIds=self?[actor.id]:state.targetIds.slice();
  const expiry=buildExpiry({contract,actor,choices:state.choices,round,phase:state.expiryPhase||'endOfRound',manualRounds:state.form.expiryRounds});
  return {actorId:actor.id,targetIds,roll:state.roll===''?undefined:Number(state.roll),canSpeak:state.canSpeak,
   wrathAllyIds:clone(state.wrathAllyIds),wrathAlliesConfirmed:state.wrathAlliesConfirmed==='true',wrathSkillIds:clone(state.wrathSkillIds),wrathRoundPolicy:state.wrathRoundPolicy||undefined,wrathActionDecision:state.wrathActionDecision||undefined,wrathRoundAnchor:wrathRoundAnchorFromForm(state.wrathAnchorScene,state.wrathAnchorRound),
   wrathRoll:state.wrathRoll===''?undefined:Number(state.wrathRoll),wrathDurationRoll:state.wrathDurationRoll===''?undefined:Number(state.wrathDurationRoll),wrathConsequences:state.wrathConsequence.trim(),wrathPenanceText:state.wrathPenanceText||'',wrathRejectionConfirmed:state.wrathRejectionConfirmed==='true',wrathPrayAdvances:state.wrathPrayAdvances===undefined||state.wrathPrayAdvances===''?undefined:Number(state.wrathPrayAdvances),wrathFirstMorningAt:state.wrathFirstMorningAt===undefined||state.wrathFirstMorningAt===''?undefined:Number(state.wrathFirstMorningAt),...confiscationInput(),...summonInput(),
   wrathDamageRoll:state.wrathDamageRoll?Number(state.wrathDamageRoll):undefined,wrathEnduranceRoll:state.wrathEnduranceRoll?Number(state.wrathEnduranceRoll):undefined,
   wrathTestOptionId:state.wrathTestOptionId||undefined,wrathConditionContext:{...(state.wrathSequelaAnswers||{}),conditionPenaltyMode:state.wrathConditionPenaltyMode||undefined,conditionPenaltyReason:state.wrathConditionPenaltyReason||''},
   testOptionId:state.testOptionId||undefined,conditionContext:{...(state.prayerSequelaAnswers||{}),...(state.preRollTalent==='strong-minded'?{preRollTalent:'strong-minded'}:{}),conditionPenaltyMode:state.conditionPenaltyMode||undefined,conditionPenaltyReason:state.conditionPenaltyReason},
   choices:clone(state.choices),...toEngineInput(state.form,{targetIds,contract,actor}),...(isBrokenActor(actor)&&typeof state.brokenEscapeVisibility==='boolean'?{brokenEscapeFacts:{visibleToAnyEnemy:state.brokenEscapeVisibility}}:{}),expiry};
 }
 function accessControls(container,preview,{recovery=false}={}){
  field(container,'Jet de durée de suspension ('+preview.dice+'d10)',recovery?'wrathRecoveryDuration':'wrathDurationRoll',{min:preview.dice,max:10*preview.dice});
  container.append(node('p','workspace-muted','Béni et Invocation ('+preview.cult+') seront suspendus'+(preview.value?' pendant '+preview.value+' jour(s)':'')+'. Les acquisitions permanentes sont conservées. Source L06 p.219.'));
 }

 function alliesControls(container,preview,actor,participants,{recovery=false}={}){
  const key=recovery?'wrathRecoveryAllyIds':'wrathAllyIds',confirm=recovery?'wrathRecoveryAlliesConfirmed':'wrathAlliesConfirmed',duration=recovery?'wrathRecoveryDuration':'wrathDurationRoll';
  if(!Array.isArray(state[key]))state[key]=clone(preview.proposedIds);
  container.append(node('p','workspace-muted','Alliés proposés selon le même camp que '+actor.name+'. Le MJ peut corriger cette liste.'));
  for(const target of participants.filter(row=>row.zone==='active')){
   const wrap=node('label','workspace-type workspace-recipient-check'),input=node('input');input.type='checkbox';input.checked=state[key].includes(target.id);input.setAttribute('aria-label','Réprouver '+target.name);input.dataset.focusKey='divine-'+key+'-'+target.id;
   input.addEventListener('change',()=>{const ids=new Set(state[key]);if(input.checked)ids.add(target.id);else ids.delete(target.id);state[key]=[...ids];state[confirm]='';if(recovery&&state.recoveryPreview)state.recoveryPreview={...state.recoveryPreview,ready:false};changeWrath(key,state[key]);});wrap.append(input,document.createTextNode(target.name+' · '+(CAMP_LABELS[target.camp]||target.camp||'camp à préciser')));container.append(wrap);
  }
  select(container,'Confirmer la liste des alliés réprouvés',state[confirm]||'',[['','Confirmation MJ requise'],['true','Liste vérifiée, y compris si vide']],value=>{state[confirm]=value;if(recovery&&state.recoveryPreview)state.recoveryPreview={...state.recoveryPreview,ready:false};changeWrath(confirm,value);},confirm);
  field(container,'Jet de durée du rejet (d10)',duration,{min:1,max:10});
  if(preview.value)container.append(node('p','workspace-muted','À Terre : '+(preview.targets.map(row=>row.name).join(', ')||'aucune cible (liste vide confirmée)')+'. Les Bénédictions et Miracles de '+preview.cult+' les visant seront rejetés pendant '+preview.value+' jour(s). Source L06 p.218.'));
 }

 function skillControls(container,preview,actor,{recovery=false}={}){
  const key=recovery?'wrathRecoverySkillIds':'wrathSkillIds',duration=recovery?'wrathRecoveryDuration':'wrathDurationRoll';
  container.append(node('p','workspace-muted',preview.multiple?'Compétences associées au dieu : choix du MJ sur cette fiche (une ou plusieurs).':'Compétence associée au dieu : choix du MJ, exactement une.'));
  for(const skill of actor.skills||[]){
   const name=skill.name||skill.nom||skill.id,wrap=node('label','workspace-type workspace-recipient-check'),input=node('input');input.type='checkbox';input.checked=(state[key]||[]).includes(skill.id);input.disabled=skill.status!=='resolved'||!skill.id;input.setAttribute('aria-label','Sanctionner '+name);input.dataset.focusKey='divine-'+key+'-'+skill.id;
   input.addEventListener('change',()=>{const ids=new Set(state[key]||[]);if(input.checked)ids.add(skill.id);else ids.delete(skill.id);state[key]=[...ids];if(recovery&&state.recoveryPreview)state.recoveryPreview={...state.recoveryPreview,ready:false};changeWrath(key,state[key]);});wrap.append(input,document.createTextNode(name+(skill.status!=='resolved'?' · à résoudre':'')));container.append(wrap);
  }
  // Créature Béni/Miracles sans compétence résolue : sa Prière (base Sociabilité+10) reste sanctionnable (une case cochable).
  // PNJ avec dérogation DIV-02 active (décision MJ 11/12/2026) : même base Sociabilité+10, même case.
  const derogationActive=(Store.getDivineAccessGrants(actor.id)||[]).some(row=>row.status==='active');
  const prayerBase=creaturePrayerBase(actor,{derogation:derogationActive});
  if(prayerBase!==null){
   const wrap=node('label','workspace-type workspace-recipient-check'),input=node('input');input.type='checkbox';input.checked=(state[key]||[]).includes('skill-50_72_69_e8_72_65-base');
   input.setAttribute('aria-label','Sanctionner Prière');input.dataset.focusKey='divine-'+key+'-skill-50_72_69_e8_72_65-base';
   input.addEventListener('change',()=>{const ids=new Set(state[key]||[]);if(input.checked)ids.add('skill-50_72_69_e8_72_65-base');else ids.delete('skill-50_72_69_e8_72_65-base');state[key]=[...ids];if(recovery&&state.recoveryPreview)state.recoveryPreview={...state.recoveryPreview,ready:false};changeWrath(key,state[key]);});
   const label=creaturePrayerBase(actor)!==null?'Prière · base Sociabilité+10 (Béni/Miracles)':'Prière · base Sociabilité+10 (dérogation DIV-02)';
   wrap.append(input,document.createTextNode(label));container.append(wrap);
  }
  field(container,'Jet de durée du malus (d10)',duration,{min:1,max:10});
  if(preview.value)container.append(node('p','workspace-muted','−1 DR : '+preview.skills.map(row=>row.name).join(', ')+' · '+preview.value+(preview.unit==='hours'?' heure(s)':' jour(s)')+' à partir de l’application. Source L06 p.218.'));
 }

 function roundControls(container,preview,{recovery=false}={}){
  const duration=recovery?'wrathRecoveryDuration':'wrathDurationRoll';
  const scene=recovery?'wrathRecoveryScene':'wrathAnchorScene',round=recovery?'wrathRecoveryRound':'wrathAnchorRound';
  const changed=(key,value)=>{state[key]=value;if(recovery&&state.recoveryPreview)state.recoveryPreview={...state.recoveryPreview,ready:false};changeWrath(key,value);};
  field(container,'Jet de durée du Courroux ('+(preview.dice||1)+'d10)',duration,{min:preview.dice||1,max:10*(preview.dice||1)});
  container.append(node('p','workspace-muted','Le Round en cours compte comme le premier de la sanction.'));
  if(!Store.getCombat().round){select(container,'Scène d’ancrage de la sanction',state[scene]||'',wrathAnchorSceneOptions(Store),value=>changed(scene,value),scene);field(container,'Round d’ancrage de la sanction',round,{min:1});}
  if(preview.mode==='forced')container.append(node('p','workspace-muted','La Prière due occupe l’Action du Tour : la Prière déclencheuse compte si l’Action du Tour était libre, sinon l’obligation commence au Tour suivant.'));
  if(preview.rounds)container.append(node('p','workspace-muted',preview.rounds+' Round(s) ; expiration après les effets du Round '+preview.roundDeadline+'.'));
 }

 function recoveryPanel(actor,participants){
  const rows=(actor.states||[]).flatMap(condition=>(condition.divineWrathLocks||[]).map(lock=>({condition,lock})));
  const forced=(actor.extensions?.v5?.divineEffects||[]).some(row=>row.type==='wrath-round-rule'&&row.mode==='forced');
  const sinNow=actor.extensions?.v5?.divine?.sin;if(!rows.length&&!state.lastRecovery&&!forced&&!(sinNow>0))return null;
  const box=node('div','workspace-divine-recovery');box.append(node('p','workspace-rubric','Récupération des États du Courroux'));
  if(state.lastRecovery)box.append(node('p','workspace-muted',state.lastRecovery));
  const changed=(key,value)=>{state[key]=value;if(state.recoveryPreview)state.recoveryPreview={...state.recoveryPreview,ready:false};refresh();};
  for(const {condition,lock} of rows){
   box.append(node('p','workspace-muted',`${condition.name} ${condition.level||1} · Courroux ${lock.resultId.replace('wrath:','')} · source V5 p. ${lock.source.printedPage}. Retrait générique verrouillé.`));
   if(lock.kind==='pray')button(box,'Préparer la récupération · '+condition.name+' · '+lock.resultId.replace('wrath:',''),()=>{state.recoverySelection={stateId:condition.id,originExecutionId:lock.executionId};state.recoveryPreview=null;state.wrathRecoveryRoll='';state.wrathRecoveryOption='';refresh();},false,'recovery-select');
   else if(lock.kind==='wounds-regained'){
    box.append(node('p','workspace-muted','Inconscient reste jusqu’à la récupération effective d’au moins une Blessure. Les autres causes d’Inconscient restent suivies séparément.'));
    field(box,'Blessures à récupérer','wrathRecoveryHeal',{min:1});
    button(box,'Soigner la cause du Courroux',()=>run(async()=>{const receipt=await Store.healWounds(actor.id,Number(state.wrathRecoveryHeal));if(receipt?.ok===false||receipt?.ready===false)throw Error(receipt.error||'Soins non appliqués.');state.lastRecovery=`Soins appliqués : ${receipt.hpDelta} Blessure(s) récupérée(s).`;state.preview=null;state.recoveryPreview=null;}),!state.wrathRecoveryHeal,'recovery-heal');
   }
  }
  if(forced)button(box,'Préparer l’Action de Prière imposée',()=>{state.recoverySelection={forcedPrayer:true};state.recoveryPreview=null;state.wrathRecoveryRoll='';state.wrathRecoveryOption='';refresh();},false,'forced-prayer-select');
  if(sinNow>0){
   const sub=node('div','workspace-divine-absolution');sub.style.minWidth='0';sub.append(node('p','workspace-rubric','Absolution et pénitence d’Altdorf'));
   const kind=state.absolutionKind||'absolution',cults=[...new Set(getAllDivineContracts().map(row=>row.deity).filter(Boolean))].sort((a,b)=>a.localeCompare(b,'fr'));
   select(sub,'Type d’absolution',kind,[['absolution','Absolution décidée par le MJ (L06 p.219)'],['altdorf','Pèlerinage de pénitence à Altdorf (L20 p.219)'],['gm-wrath','Courroux décidé par le MJ (L06 p.218)']],value=>{state.absolutionKind=value;state.recoverySelection=null;state.recoveryPreview=null;refresh();},'absolutionKind');
   select(sub,'Culte de l’absolution',kind==='altdorf'?'Sigmar':(state.absolutionCult||''),kind==='altdorf'?[['Sigmar','Sigmar']]:[['','À préciser'],...cults.map(name=>[name,name])],value=>{state.absolutionCult=value;state.recoverySelection=null;state.recoveryPreview=null;refresh();},'absolutionCult');
   if(kind==='gm-wrath'){field(sub,'Motif MJ du Courroux','absolutionReason',{type:'text'});const dueRows=(actor.extensions?.v5?.divineDailyWraths||[]).filter(row=>row.status==='active'&&Store.getDivineDailyWrathStatus(actor.id,row.id)?.dueDays>=1);if(dueRows.length)select(sub,'Suivi quotidien lié',state.absolutionDaily||'',[['','Aucun (Courroux libre)'],...dueRows.map(row=>[row.id,row.label])],value=>{state.absolutionDaily=value;state.recoverySelection=null;state.recoveryPreview=null;refresh();},'absolutionDaily');sub.append(node('p','workspace-muted','La table est jouée sans Test de Prière, seulement avec des Péchés positifs.'));}
   else if(kind==='absolution'){field(sub,'Péchés à retirer (décision MJ)','absolutionCount',{min:1,max:sinNow});field(sub,'Motif MJ de l’absolution','absolutionReason',{type:'text'});}
   else select(sub,'Pèlerinage accompli (confirmation MJ)',state.absolutionPilgrimage||'',[['','À préciser'],['true','Oui, pèlerinage accompli'],['false','Non']],value=>{state.absolutionPilgrimage=value;state.recoverySelection=null;state.recoveryPreview=null;refresh();},'absolutionPilgrimage');
   const ready=kind==='gm-wrath'?Boolean(state.absolutionCult&&(state.absolutionReason||'').trim()):kind==='altdorf'?state.absolutionPilgrimage==='true':Boolean(state.absolutionCult&&Number.isSafeInteger(Number(state.absolutionCount))&&Number(state.absolutionCount)>=1&&(state.absolutionReason||'').trim());
   button(sub,'Préparer l’absolution',()=>{state.recoverySelection={absolution:{kind,cult:kind==='altdorf'?'Sigmar':state.absolutionCult,...(kind==='absolution'?{count:Number(state.absolutionCount),reason:state.absolutionReason}:kind==='gm-wrath'?{reason:state.absolutionReason,...(state.absolutionDaily?{dailyWrathId:state.absolutionDaily}:{})}:{pilgrimageConfirmed:true})}};state.recoveryPreview=null;state.wrathRecoveryRoll='';state.wrathRecoveryOption='';refresh();},false,'absolution-select');
   box.append(sub);
  }
  const selection=state.recoverySelection;
  if(!selection||!(selection.forcedPrayer===true&&forced)&&!selection.absolution&&!rows.some(row=>row.condition.id===selection.stateId&&row.lock.executionId===selection.originExecutionId))return box;
  select(box,selection.forcedPrayer?'Peut prononcer la Prière imposée':'Peut prononcer la Prière de récupération',state.wrathRecoveryCanSpeak||'',[['','À préciser'],['true','Oui'],['false','Non']],value=>changed('wrathRecoveryCanSpeak',value),'wrathRecoveryCanSpeak');
  field(box,selection.forcedPrayer?'Jet de Prière imposée (d100)':'Jet de récupération du Courroux (d100)','wrathRecoveryRoll',{min:1,max:100});
  const context=node('details','workspace-v5-context-details');context.append(node('summary','','États du Test de récupération'));
  select(context,'Arbitrage des États de récupération',state.wrathRecoveryPenaltyMode||'',[['','Si nécessaire : choisir'],['sl','Retenir le plus fort malus en DR'],['disadvantage','Retenir le Désavantage']],value=>changed('wrathRecoveryPenaltyMode',value),'wrathRecoveryPenaltyMode');
  field(context,'Motif de l’arbitrage de récupération','wrathRecoveryPenaltyReason',{type:'text'});box.append(context);
  const input=()=>({actorId:actor.id,...selection,roll:state.wrathRecoveryRoll?Number(state.wrathRecoveryRoll):undefined,canSpeak:state.wrathRecoveryCanSpeak==='true',testOptionId:state.wrathRecoveryOption||undefined,conditionContext:{...(state.wrathRecoverySequelaAnswers||{}),conditionPenaltyMode:state.wrathRecoveryPenaltyMode||undefined,conditionPenaltyReason:state.wrathRecoveryPenaltyReason||''},brokenEscapeFacts:{visibleToAnyEnemy:state.brokenEscapeVisibility},
   wrathAllyIds:clone(state.wrathRecoveryAllyIds),wrathAlliesConfirmed:state.wrathRecoveryAlliesConfirmed==='true',wrathSkillIds:clone(state.wrathRecoverySkillIds),wrathRoundPolicy:state.wrathRecoveryPolicy||undefined,wrathActionDecision:state.wrathRecoveryAction||undefined,wrathRoundAnchor:wrathRoundAnchorFromForm(state.wrathRecoveryScene,state.wrathRecoveryRound),
   wrathRoll:state.wrathRecoveryWrathRoll?Number(state.wrathRecoveryWrathRoll):undefined,wrathDurationRoll:state.wrathRecoveryDuration?Number(state.wrathRecoveryDuration):undefined,wrathConsequences:state.wrathRecoveryConsequences||'',wrathPenanceText:state.wrathRecoveryPenance||'',wrathRejectionConfirmed:state.wrathRecoveryRejectionConfirmed==='true',wrathPrayAdvances:state.wrathRecoveryPrayAdvances===undefined||state.wrathRecoveryPrayAdvances===''?undefined:Number(state.wrathRecoveryPrayAdvances),wrathFirstMorningAt:state.wrathRecoveryFirstMorningAt===undefined||state.wrathRecoveryFirstMorningAt===''?undefined:Number(state.wrathRecoveryFirstMorningAt),...confiscationInput(true),...summonInput(true),wrathDamageRoll:state.wrathRecoveryDamage?Number(state.wrathRecoveryDamage):undefined,wrathEnduranceRoll:state.wrathRecoveryEndurance?Number(state.wrathRecoveryEndurance):undefined,wrathTestOptionId:state.wrathRecoveryDamageOption||undefined,wrathConditionContext:{...(state.wrathRecoveryDamageSequelaAnswers||{}),conditionPenaltyMode:state.wrathRecoveryDamageMode||undefined,conditionPenaltyReason:state.wrathRecoveryDamageReason||''}});
  button(box,selection.forcedPrayer?'Calculer la Prière imposée':'Calculer la récupération',()=>{state.recoveryPreview=selection.absolution?Store.previewDivineAbsolution(input()):Store.previewDivineWrathRecovery(input());refresh();},false,'recovery-calculate');
  button(box,selection.forcedPrayer?'Appliquer la Prière imposée':'Appliquer la récupération',()=>run(async()=>{const result=selection.absolution?await Store.applyDivineAbsolution({preview:state.recoveryPreview}):await Store.applyDivineWrathRecovery({preview:state.recoveryPreview});if(result?.ok===false)throw Error(result.error||'Récupération non enregistrée.');state.lastRecovery=selection.absolution?.kind==='gm-wrath'?'Courroux décidé par le MJ appliqué'+(result.wrath?.resultId?' · '+result.wrath.resultId.replace('wrath:',''):'')+'.':selection.absolution?`${selection.absolution.kind==='altdorf'?'Pénitence d’Altdorf':'Absolution'} : Prière ${result.test.success?'réussie':'ratée'} · ${result.test.sl} DR · ${result.receipt.absolution.removed} Péché(s) retiré(s)${result.receipt.absolution.fatigued?' · Exténué à rappeler au premier jour de l’aventure suivante (aucun État posé)':''}.`:`Prière ${selection.forcedPrayer?'imposée':'de récupération'} ${result.test.success?'réussie':'ratée'} · ${result.test.sl} DR · ${result.removedCount} État(s) retiré(s).`;state.recoverySelection=null;state.recoveryPreview=null;state.preview=null;for(const key of Object.keys(state))if(key.startsWith('wrathRecoverySummon'))delete state[key];for(const key of ['wrathRecoveryWrathRoll','wrathRecoveryDuration','wrathRecoveryConsequences','wrathRecoveryDamage','wrathRecoveryEndurance','wrathRecoveryDamageOption'])state[key]='';}),!state.recoveryPreview?.ready,'recovery-apply');
  const preview=state.recoveryPreview;
  if(preview){
   const projected=node('div','workspace-divine-preview');projected.dataset.wrathRecoveryPreview='';
   if(preview.receipt?.absolution)projected.append(node('p','workspace-muted',`${preview.receipt.absolution.removed} Péché(s) seront retirés (Péchés ${preview.receipt.absolution.sinBefore} → ${preview.receipt.absolution.sinAfterRemoval})${preview.receipt.absolution.fatigued?' ; rappel : Exténué au premier jour de l’aventure suivante (aucun État posé par l’outil)':''}. Aucune Action de Tour n’est consommée.`));
   if(preview.test&&preview.receipt?.absolution?.kind!=='gm-wrath')projected.append(node('p','workspace-muted',`Prière ${preview.test.success?'réussie':'ratée'} · ${preview.test.sl} DR · difficulté ${preview.difficulty>=0?'+':''}${preview.difficulty??''}. À l’application : ${preview.removedCount??0} État(s) retiré(s). Rien n’est encore appliqué.`));
   if(preview.error)projected.append(node('p','workspace-field-error',preview.error));
   if(preview.needsInput?.length)projected.append(node('p','workspace-field-error',preview.needsInput.map(row=>row.label||row.message).join(' · ')));
   // T10 : circonstances de séquelle du Test de récupération (champ `sequela…`) et de la Résistance du nouveau Courroux
   // (`wrathConditionContext.sequela…`), posées et corrigeables ; Obstiné voir le Test de Prière.
   sequelaQuestions(projected,preview.needsInput||[],state.wrathRecoverySequelaAnswers||{},'wrathRecoverySequelaAnswers',changed);
   sequelaQuestions(projected,(preview.needsInput||[]).filter(row=>/^wrathConditionContext\./.test(row.field||'')).map(row=>({...row,field:row.field.slice('wrathConditionContext.'.length)})),state.wrathRecoveryDamageSequelaAnswers||{},'wrathRecoveryDamageSequelaAnswers',changed);
   if(preview.needsInput?.some(row=>row.field==='testOptionId'))select(projected,'Choix du jet de récupération',state.wrathRecoveryOption||'',[['','Choisir'],...(preview.testOptions||[]).map(option=>[option.id,`${option.id==='reverse'?'Inverser':'Garder'} → ${option.result.roll}`])],value=>changed('wrathRecoveryOption',value),'wrathRecoveryOption');
   if(preview.wrath?.triggered){
    projected.append(node('p','workspace-field-error','Nouveau Courroux déclenché par la Prière de récupération. Ses conséquences seront appliquées dans la même commande.'));
    field(projected,'Jet du nouveau Courroux (d100)','wrathRecoveryWrathRoll',{min:1,max:100});
    if(preview.wrath.resultId)projected.append(node('p','workspace-muted','Résultat : '+preview.wrath.resultId.replace('wrath:','')));
    if(preview.wrath.manualPlay)projected.append(node('p','workspace-muted',preview.wrath.manualPlay.reminder+' Le jour du suivi quotidien lié est incrémenté.'));
    if(['wrath:136-140','wrath:146-150'].includes(preview.wrath.resultId))rejectionControls(projected,actor,preview.wrath.resultId==='wrath:146-150',true);
    if(preview.wrath.resultId==='wrath:131-135')dailyBleedingControls(projected,actor,true);
    if(preview.wrath.resultId==='wrath:111-115')confiscationControls(projected,actor,true);
    if(preview.wrath.resultId==='wrath:96-100')field(projected,'Pénitence du nouveau Courroux','wrathRecoveryPenance',{type:'text'});
    if(preview.wrath.resultId==='wrath:11-15')field(projected,'Durée des nouvelles Leçons (d10)','wrathRecoveryDuration',{min:1,max:10});
    if(preview.wrath.resultId==='wrath:151-plus')projected.append(node('p','workspace-muted','Jugement dernier : le départ sera enregistré ; le retour par Point de Destin se décide ensuite sur la fiche.'));
    if(preview.wrathSummonPreview)summonControls(projected,preview.wrathSummonPreview,participants,true);
    if(preview.wrathAccessPreview)accessControls(projected,preview.wrathAccessPreview,{recovery:true});
    if(preview.wrathAlliesPreview)alliesControls(projected,preview.wrathAlliesPreview,actor,participants,{recovery:true});
    if(preview.wrathSkillPreview)skillControls(projected,preview.wrathSkillPreview,actor,{recovery:true});
    if(preview.wrathRoundPreview)roundControls(projected,preview.wrathRoundPreview,{recovery:true});
    if(preview.wrathDamagePreview){
     if(preview.wrathDamagePreview.diceCount)field(projected,`Blessures du nouveau Courroux (${preview.wrathDamagePreview.diceCount}d10)`,'wrathRecoveryDamage',{min:preview.wrathDamagePreview.diceCount,max:10*preview.wrathDamagePreview.diceCount});
     field(projected,'Résistance du nouveau Courroux (d100)','wrathRecoveryEndurance',{min:1,max:100});
     if(preview.needsInput?.some(row=>row.field==='wrathTestOptionId'))select(projected,'Choix du jet de Résistance supplémentaire',state.wrathRecoveryDamageOption||'',[['','Choisir'],...(preview.wrathDamagePreview.testOptions||[]).map(option=>[option.id,`${option.id==='reverse'?'Inverser':'Garder'} → ${option.result.roll}`])],value=>changed('wrathRecoveryDamageOption',value),'wrathRecoveryDamageOption');
     if(preview.needsInput?.some(row=>row.field?.startsWith('wrathConditionContext'))){
      select(projected,'Arbitrage des États de Résistance supplémentaire',state.wrathRecoveryDamageMode||'',[['','Choisir'],['sl','Retenir le plus fort malus en DR'],['disadvantage','Retenir le Désavantage']],value=>changed('wrathRecoveryDamageMode',value),'wrathRecoveryDamageMode');field(projected,'Motif de Résistance supplémentaire','wrathRecoveryDamageReason',{type:'text'});
     }
    }
    if(preview.needsInput?.some(row=>row.field==='wrathConsequences')||preview.receipt?.wrathDetails?.resolvedBy==='MJ')field(projected,'Conséquences du nouveau Courroux traitées par le MJ','wrathRecoveryConsequences',{type:'text'});
   }
   box.append(projected);
  }
  return box;
 }
 function rejectionControls(box,actor,permanent,recovery=false){box.append(node('p','workspace-muted',permanent?'Rejet définitif : les talents du culte sont retirés. Toutes les avances de la compétence Prière commune sont perdues ; les autres compétences et talents de cultes distincts restent conservés. Source L06 p.219.':'Excommunication : les acquisitions restent conservées. La première nouvelle pénitence du même culte rend Béni, la seconde Invocation et met fin au rejet social. Source L06 p.219.'));if(!permanent)return;const prefix=recovery?'wrathRecovery':'wrath',known=(actor.skills||[]).find(row=>['Prière','Pray'].includes(row.name));if(state[prefix+'PrayAdvances']===undefined&&Number.isSafeInteger(known?.advances))state[prefix+'PrayAdvances']=String(known.advances);field(box,'Avances de Prière connues',prefix+'PrayAdvances');select(box,'Confirmer le rejet et la perte des avances de Prière',state[prefix+'RejectionConfirmed']||'',[['','À préciser'],['true','Oui, décision MJ confirmée'],['false','Non']],value=>changeWrath(prefix+'RejectionConfirmed',value),prefix+'RejectionConfirmed');}
 function dailyBleedingControls(box,actor,recovery=false){const now=JSON.parse(Store.getFullJSON()).extensions?.v5?.gameClock?.campaignSeconds;box.append(node('p','workspace-muted','Chaque matin connu : 1 + Péchés avant décrément Hémorragique jusqu’à pénitence accomplie. Temps actuel : '+now+' secondes de campagne. Le premier matin est proposé à l’aube (6 h, seconde 0 lue comme minuit), modifiable par le MJ ; ensuite une journée vaut 86400 secondes. Source L06 p.219.'));const morningKey=recovery?'wrathRecoveryFirstMorningAt':'wrathFirstMorningAt';if(state[morningKey]===undefined){const proposed=defaultFirstMorningAt(now);if(proposed!==null)state[morningKey]=String(proposed);}field(box,'Premier matin connu (secondes de campagne)',recovery?'wrathRecoveryFirstMorningAt':'wrathFirstMorningAt');}
 function summonInput(recovery=false){
  const p=recovery?'wrathRecoverySummon':'wrathSummon',num=key=>state[p+key]===undefined||state[p+key]===''?undefined:Number(state[p+key]),caracs={};
  for(const token of String(state[p+'Caracs']||'').split(/[,;]+/).map(item=>item.trim()).filter(Boolean)){const match=/^([A-Za-z]+)\s*[:= ]\s*(\d+)$/.exec(token);if(match)caracs[match[1]]=Number(match[2]);else caracs['?'+token]=0;}
  const traits=String(state[p+'Traits']||'').split(/[,;]+/).map(item=>item.trim()).filter(Boolean),any=['Name','Wounds','Initiative','Caracs','Traits'].some(key=>state[p+key]!==undefined&&state[p+key]!=='');
  return {wrathSummonProfile:any?{name:state[p+'Name']||'',wounds:num('Wounds'),initiative:num('Initiative'),...(Object.keys(caracs).length?{caracs}:{}),...(traits.length?{traits}:{})}:undefined,wrathSummonDistanceRoll:num('Distance'),wrathSummonPosition:state[p+'Position']||undefined,wrathSummonTargetId:state[p+'Target']||undefined,wrathSummonCamp:state[p+'Camp']||undefined,wrathSummonBehavior:state[p+'Behavior']||undefined};
 }
 function summonControls(box,preview,participants,recovery=false){
  const p=recovery?'wrathRecoverySummon':'wrathSummon',demon=preview.kind==='demon';
  box.append(node('p','workspace-muted',demon?'Interférence démoniaque : un Démon inférieur apparaît à 2d10 m du prêtre et attaque la cible la plus proche. Le profil du Bestiaire, la position et la cible sont confirmés par le MJ ; aucune valeur n’est inventée. Source L06 p.218.':'Serviteur divin : il apparaît à d100 m du prêtre (animal favori du dieu ou fidèle défunt) et agit selon la nature du dieu offensé. Profil, position, camp et conduite sont confirmés par le MJ. Source L06 p.219.'));
  field(box,'Nom du profil confirmé',p+'Name',{type:'text'});field(box,'Blessures du profil',p+'Wounds',{min:1,max:999});field(box,'Initiative du profil',p+'Initiative',{min:0,max:999});
  field(box,'Caractéristiques connues (CC 45, F 40…)',p+'Caracs',{type:'text'});field(box,'Traits connus (séparés par des virgules)',p+'Traits',{type:'text'});
  field(box,demon?'Distance d’apparition (2d10 m)':'Distance d’apparition (d100 m)',p+'Distance',{min:demon?2:1,max:demon?20:100});field(box,'Position d’apparition confirmée',p+'Position',{type:'text'});
  if(demon)select(box,'Cible la plus proche désignée',state[p+'Target']||'',[['','À désigner'],...participants.filter(row=>row.zone==='active').map(row=>[row.id,row.name])],value=>changeWrath(p+'Target',value),p+'Target');
  else{select(box,'Camp du Serviteur divin',state[p+'Camp']||'',[['','À préciser'],['allie','Allié'],['ennemi','Ennemi'],['neutre','Neutre']],value=>changeWrath(p+'Camp',value),p+'Camp');field(box,'Conduite du Serviteur divin',p+'Behavior',{type:'text'});}
  if(preview.name)box.append(node('p','workspace-muted',preview.name+' apparaîtra à '+preview.distanceYards+' mètres ('+preview.position+') avec '+preview.wounds+' Blessures, camp '+(CAMP_LABELS[preview.camp]||preview.camp)+'. Aucune Action n’est créée.'));
 }
 function confiscationInput(recovery=false){const prefix=recovery?'wrathRecovery':'wrath',retained=Object.fromEntries(['head','body','rightArm','leftArm','rightLeg','leftLeg'].filter(key=>state[prefix+'Retained'+key]!==undefined&&state[prefix+'Retained'+key]!=='').map(key=>[key,Number(state[prefix+'Retained'+key])]));return {wrathInventoryConfirmed:state[prefix+'InventoryConfirmed']==='true',wrathMagicalItemIds:state[prefix+'MagicalItemIds']||[],wrathRetainedArmor:retained};}
 function confiscationControls(box,actor,recovery=false){const prefix=recovery?'wrathRecovery':'wrath';box.append(node('p','workspace-muted','Tous les objets identifiés seront retirés avec leurs Actions. Confirmez l’inventaire et cochez seulement les objets magiques ; une pénitence en rendra un seul. Source L06 p.219.'));for(const choice of spellObjectChoices(actor)){const label=node('label','workspace-type workspace-recipient-check','Objet magique : '+choice.label),input=node('input');input.type='checkbox';input.setAttribute('aria-label','Objet magique : '+choice.label);input.checked=(state[prefix+'MagicalItemIds']||[]).includes(choice.id);input.addEventListener('change',()=>{const ids=new Set(state[prefix+'MagicalItemIds']||[]);input.checked?ids.add(choice.id):ids.delete(choice.id);changeWrath(prefix+'MagicalItemIds',[...ids]);});label.prepend(input);box.append(label);}select(box,'Inventaire et désignation magique confirmés',state[prefix+'InventoryConfirmed']||'',[['','À préciser'],['true','Oui, y compris si aucun objet magique'],['false','Non']],value=>changeWrath(prefix+'InventoryConfirmed',value),prefix+'InventoryConfirmed');for(const[key,label]of [['head','Tête'],['body','Corps'],['rightArm','Bras droit'],['leftArm','Bras gauche'],['rightLeg','Jambe droite'],['leftLeg','Jambe gauche']])field(box,'PA physiques conservés sans possession · '+label,prefix+'Retained'+key);}

 function supplementControls(content,actor,cult,participants){
  if(Store.canManageDivinePenances?.()!==true)return;
  const box=node('details','workspace-v5-context-details workspace-divine-supplements');box.style.minWidth='0';if(state.b18Open)box.open=true;box.addEventListener('toggle',()=>{state.b18Open=box.open;});box.append(node('summary','','Suppléments du Courroux (MJ) : reliques, livre perdu, terre sanctifiée, faits navals'));
  const num=key=>state[key]===undefined||state[key]===''?undefined:Number(state[key]),act=(label,work,key,disabled=false)=>button(box,label,()=>run(async()=>{const result=await work();if(result?.ok===false)throw Error(result.error||'Commande refusée.');state.preview=null;}),disabled,key);
  box.append(node('p','workspace-rubric','Reliques (L21 p.7)'));
  for(const row of actor.extensions?.v5?.divineRelics||[]){box.append(node('p','workspace-muted',row.deity+' · '+row.label+' · +'+row.prayerSL+' DR aux Tests de Prière · Courroux −'+row.wrathReduction));act('Retirer la relique : '+row.label,()=>Store.removeDivineRelic(actor.id,row.id,{reason:state.b18Reason,baseRevision:Store.getLocalRevision()}),'relic-remove');}
  field(box,'Nom de la relique','b18RelicLabel',{type:'text'});
  select(box,'Bonus de Prière de la relique',state.b18RelicSL||'',[['','À préciser'],['1','+1 DR'],['2','+2 DR'],['3','+3 DR']],value=>changeWrath('b18RelicSL',value),'b18RelicSL');
  select(box,'Réduction de la table de Courroux',state.b18RelicWrath||'',[['','À préciser'],['10','−10'],['20','−20'],['30','−30']],value=>changeWrath('b18RelicWrath',value),'b18RelicWrath');
  field(box,'Motif MJ (reliques, suivis, terres, retraits)','b18Reason',{type:'text'});
  act('Poser la relique',()=>Store.setDivineRelic(actor.id,{deity:cult,label:state.b18RelicLabel,prayerSL:num('b18RelicSL'),wrathReduction:num('b18RelicWrath'),reason:state.b18Reason,baseRevision:Store.getLocalRevision()}).then(r=>{state.b18RelicLabel='';return r;}),'relic-set');
  box.append(node('p','workspace-rubric','Livre sacré perdu : Courroux quotidien (L22 p.39)'));
  for(const row of actor.extensions?.v5?.divineDailyWraths||[]){const status=Store.getDivineDailyWrathStatus(actor.id,row.id);box.append(node('p','workspace-muted',row.label+' · '+row.cult+' · '+(row.status==='closed'?'clos':'actif : '+status.dueDays+' jour(s) dû(s), '+row.resolvedDays+' joué(s), '+row.waivedDays+' écarté(s)')));
   if(row.status==='active'){act('Écarter un jour dû (aucun Péché) : '+row.label,()=>Store.waiveDivineDailyWrathDay(actor.id,row.id,{reason:state.b18Reason,baseRevision:Store.getLocalRevision()}),'daily-waive');act('Clore le suivi : '+row.label,()=>Store.closeDivineDailyWrath(actor.id,row.id,{reason:state.b18Reason,baseRevision:Store.getLocalRevision()}),'daily-close');}}
  field(box,'Nom du livre perdu','b18DailyLabel',{type:'text'});
  act('Ouvrir le suivi quotidien',()=>Store.startDivineDailyWrath(actor.id,{cult,label:state.b18DailyLabel,reason:state.b18Reason,baseRevision:Store.getLocalRevision()}).then(r=>{state.b18DailyLabel='';return r;}),'daily-start');
  box.append(node('p','workspace-muted','Chaque jour dû se joue par « Courroux décidé par le MJ » (absolution) en choisissant le suivi lié.'));
  box.append(node('p','workspace-rubric','Terre sanctifiée (L22 p.71)'));
  const sanctified=JSON.parse(Store.getFullJSON()).extensions?.v5?.sanctifiedGrounds||[];
  for(const row of sanctified){box.append(node('p','workspace-muted',row.label+' · '+row.radiusYards+' mètres · seuil '+row.sinThreshold+' Péché(s) · '+(row.effect==='barred'?'franchissement impossible':'Enflammé tant que présent')+' · soin doublé et +2 DR au repos (rappel MJ)'));
   select(box,'Participant concerné par '+row.label,state.b18GroundWho||'',[['','Choisir'],...participants.filter(p=>p.zone==='active').map(p=>[p.id,p.name])],value=>changeWrath('b18GroundWho',value),'b18GroundWho');
   select(box,'Nature du participant',state.b18GroundKind||'',[['','À préciser'],['character','Personnage'],['monster','Monstre']],value=>changeWrath('b18GroundKind',value),'b18GroundKind');
   act('Entrée sur '+row.label,()=>Store.enterSanctifiedGround(state.b18GroundWho,row.id,{kind:state.b18GroundKind,reason:state.b18Reason,baseRevision:Store.getLocalRevision()}).then(r=>{if(r?.affected)state.lastRecovery=(r.outcome==='barred'?'Franchissement impossible pour ce participant.':'Enflammé acquis tant qu’il reste sur la terre sanctifiée.');return r;}),'ground-enter');
   act('Sortie de '+row.label,()=>Store.leaveSanctifiedGround(state.b18GroundWho,row.id,{reason:state.b18Reason,baseRevision:Store.getLocalRevision()}),'ground-leave');
   act('Retirer la terre sanctifiée : '+row.label,()=>Store.removeSanctifiedGround(row.id,{reason:state.b18Reason,baseRevision:Store.getLocalRevision()}),'ground-remove');}
  field(box,'Nom du lieu sanctifié','b18GroundLabel',{type:'text'});field(box,'Rayon (1 à 30 m)','b18GroundRadius',{min:1,max:30});field(box,'Seuil de Péchés (fait MJ)','b18GroundThreshold',{min:1});
  select(box,'Effet de la terre sanctifiée',state.b18GroundEffect||'',[['','À préciser'],['ablaze','Enflammé tant que présent'],['barred','Franchissement impossible']],value=>changeWrath('b18GroundEffect',value),'b18GroundEffect');
  act('Poser la terre sanctifiée',()=>Store.setSanctifiedGround({label:state.b18GroundLabel,radiusYards:num('b18GroundRadius'),sinThreshold:num('b18GroundThreshold'),effect:state.b18GroundEffect,reason:state.b18Reason,baseRevision:Store.getLocalRevision()}).then(r=>{state.b18GroundLabel='';return r;}),'ground-set');
  box.append(node('p','workspace-rubric','Faits navals de Manann et Stromfels (L25 p.87, 91)'));
  const kinds=[['','Choisir'],['manann-overuse','Manann : plus de trois navires bénis, Prière ratée'],['blessed-voyage','Manann : voyage béni (humeur)'],['stromfels-mood','Stromfels : jet de table + Péchés']],nk=state.b18NavalKind||'';
  select(box,'Événement naval',nk,kinds,value=>changeWrath('b18NavalKind',value),'b18NavalKind');
  if(nk&&nk!=='stromfels-mood')field(box,'Navire concerné','b18Ship',{type:'text'});
  if(nk==='manann-overuse'){field(box,'Navires bénis entre deux pleines lunes','b18ShipsBlessed',{min:4});field(box,'Période lunaire','b18Moon',{type:'text'});field(box,'Jet d10 de l’humeur','b18MoodRoll',{min:1,max:10});select(box,'Test de Prière raté confirmé',state.b18Failed||'',[['','À préciser'],['true','Oui, Test raté']],value=>changeWrath('b18Failed',value),'b18Failed');}
  if(nk==='blessed-voyage')field(box,'Total des 2d10 du voyage béni','b18Dice',{min:2,max:20});
  if(nk==='stromfels-mood')field(box,'Jet de table d100 de Stromfels','b18TableRoll',{min:1,max:100});
  field(box,'Fait constaté par le MJ (naval)','b18NavalFact',{type:'text'});
  if(nk){const input={actorId:actor.id,kind:nk,cult:nk==='stromfels-mood'?'Stromfels':'Manann',ship:state.b18Ship,moonPeriod:state.b18Moon,shipsBlessed:num('b18ShipsBlessed'),failedPrayerConfirmed:state.b18Failed==='true',moodRoll:num('b18MoodRoll'),diceTotal:num('b18Dice'),tableRoll:num('b18TableRoll'),fact:state.b18NavalFact,confirmed:true};
   const view=Store.previewDivineNavalEvent(input);if(view.ready)box.append(node('p','workspace-muted',(view.moodDelta!==undefined?'Humeur '+(view.moodDelta>=0?'+':'')+view.moodDelta:'')+(view.modifiedRoll!==undefined?'Jet de table modifié : '+view.modifiedRoll:'')+(view.sinDelta?' · Péchés '+view.sinBefore+' → '+view.sinAfter:'')));
   act('Enregistrer l’événement naval',()=>Store.applyDivineNavalEvent({...input,baseRevision:Store.getLocalRevision()}).then(r=>{state.b18NavalFact='';return r;}),'naval-apply');}
  content.append(box);
 }
 function penanceControls(content,actor,cult){
  const restitution=id=>{const value=state.penanceRestitutions?.[id];if(!value)return {};const [confiscationId,restoreItemId]=JSON.parse(value);return {confiscationId,restoreItemId};};
  const box=node('details','workspace-divine-penances');box.style.minWidth='0';box.append(node('summary','','Pénitences de la fiche'));const rows=actor.extensions?.v5?.divinePenances||[],mayManage=Store.canManageDivinePenances?.()===true;
  const v5=actor.extensions?.v5||{};box.open=state.penanceOpen===true||[rows,v5.divineRejections,v5.divineDailyBleeding,v5.divineConfiscations,v5.divineJudgments].some(list=>list?.length);box.addEventListener('toggle',()=>{state.penanceOpen=box.open;});
  if(!rows.length)box.append(node('p','workspace-muted','Aucune pénitence enregistrée.'));
  if(mayManage&&rows.some(row=>row.status==='open'))field(box,'Motif de clôture MJ','penanceCloseReason',{type:'text'});
  for(const row of rows){const item=node('div','workspace-divine-penance');item.append(node('p','',row.cult+' · '+(row.status==='completed'?'Accomplie':'En cours')+' · '+row.text),node('small','workspace-muted',row.source.document+' p.'+row.source.printedPage));if(row.status==='completed')item.append(node('p','workspace-muted','Clôture MJ : '+row.completedReason));else if(mayManage){const eligible=(actor.extensions?.v5?.divineConfiscations||[]).filter(record=>record.cult===row.cult).flatMap(record=>(record.items||[]).filter(held=>held.magical&&held.status==='held').map(held=>[JSON.stringify([record.id,held.itemId]),held.label]));if(eligible.length)select(item,'Objet magique à restituer pour : '+row.text,state.penanceRestitutions?.[row.id]||'',[['','Choisir exactement un objet'],...eligible],value=>{state.penanceRestitutions={...(state.penanceRestitutions||{}),[row.id]:value};change('penanceCloseReason',state.penanceCloseReason||'');},'restitution-'+row.id);if(eligible.length)select(item,'Arbitrage MJ : restituer dans l’inventaire actuel',state.penanceArbitration?.[row.id]||'',[['','Non : l’inventaire doit être revenu à la confiscation'],['true','Oui, sans écraser les autres possessions']],value=>{state.penanceArbitration={...(state.penanceArbitration||{}),[row.id]:value};change('penanceCloseReason',state.penanceCloseReason||'');},'arbitration-'+row.id);button(item,'Accomplir la pénitence : '+row.text,()=>run(async()=>{const result=await Store.completeDivinePenance(actor.id,row.id,{reason:state.penanceCloseReason,...restitution(row.id),...((state.penanceArbitration?.[row.id]==='true')?{gmArbitration:true}:{}),baseRevision:Store.getLocalRevision()});if(result?.ok===false)throw Error(result.error||'Clôture non enregistrée.');state.preview=null;}),!(state.penanceCloseReason||'').trim(),'penance-complete');}box.append(item);}
  if(mayManage){const examples=(Store.getDivinePenanceExamples?.()||[]).filter(row=>row.cult===cult);select(box,'Exemple de pénitence',state.penanceExample||'',[['','Mission définie par le MJ'],...examples.map(row=>[row.id,row.text+' (p.'+row.source.printedPage+')'])],value=>{const example=examples.find(row=>row.id===value);state.penanceText=example?.text||'';change('penanceExample',value);},'penanceExample');field(box,'Mission de pénitence','penanceText',{type:'text'});field(box,'Motif de création MJ','penanceReason',{type:'text'});button(box,'Créer la pénitence',()=>run(async()=>{const result=await Store.createDivinePenance(actor.id,{text:state.penanceText,reason:state.penanceReason,cult,exampleId:state.penanceExample||undefined,baseRevision:Store.getLocalRevision()});if(result?.ok===false)throw Error(result.error||'Pénitence non enregistrée.');state.penanceText='';state.penanceReason='';state.penanceExample='';state.preview=null;}),!(state.penanceText||'').trim()||!(state.penanceReason||'').trim(),'penance-create');}
  for(const record of actor.extensions?.v5?.divineRejections||[])box.append(node('p','workspace-divine-rejection',record.cult+' · '+(record.kind==='permanent'?'Rejet définitif : talents et avances de Prière perdus':record.stage===2?'Excommunication levée après deux pénitences':record.stage===1?'Béni rendu ; une pénitence reste pour Invocation':'Excommunication : deux pénitences requises')+' · Source L06 p.219.'));
  for(const record of actor.extensions?.v5?.divineDailyBleeding||[])box.append(node('p','workspace-divine-daily-bleeding','Hémorragie quotidienne · '+record.cult+' · '+(record.status==='completed'?'terminée par pénitence':record.quantity+' Hémorragique au prochain matin : '+formatCampaignTime(record.nextMorningAt))+' · Source L06 p.219.'));
  for(const record of actor.extensions?.v5?.divineConfiscations||[]){const held=node('div','workspace-divine-confiscation');held.append(node('h4','','Possessions confisquées · '+record.cult));for(const item of record.items||[])held.append(node('p','',item.label+' · '+(item.magical?'magique':'non magique')+' · '+(item.status==='returned'?'rendu':'retenu')));box.append(held);}
  const JUDGMENT_LABELS={departed:'départ enregistré : le personnage ne revient que par un Point de Destin','returned':'retour par Destin accordé ; rejet « Je vous rejette » proposé','returned-without-rejection':'retour par Destin ; rejet refusé par le MJ',rejected:'retour par Destin ; rejet décidé par le MJ'};
  for(const record of actor.extensions?.v5?.divineJudgments||[]){
   const item=node('div','workspace-divine-judgment');item.style.minWidth='0';item.dataset.divineJudgment=record.id;
   item.append(node('p','workspace-divine-rejection','Jugement dernier · '+record.cult+' · '+(JUDGMENT_LABELS[record.status]||record.status)+(record.returnPoint?' · retour : '+record.returnPoint:'')+' · Source L06 p.219.'));
   if(mayManage&&record.status==='departed'){
    field(item,'Motif MJ du retour','judgmentReason',{type:'text'});field(item,'Point de retour choisi par le MJ','judgmentPoint',{type:'text'});
    button(item,'Retour par un Point de Destin',()=>run(async()=>{const result=await Store.returnDivineJudgment(actor.id,record.id,{reason:state.judgmentReason,returnPoint:state.judgmentPoint,baseRevision:Store.getLocalRevision()});if(result?.ok===false)throw Error(result.error||'Retour non enregistré.');state.judgmentReason='';state.judgmentPoint='';state.preview=null;}),!(state.judgmentReason||'').trim()||!(state.judgmentPoint||'').trim(),'judgment-return');
   }
   if(mayManage&&record.status==='returned'&&record.rejectionProposal?.status==='proposed'){
    const known=(actor.skills||[]).find(row=>['Prière','Pray'].includes(row.name));if(state.judgmentAdvances===undefined&&Number.isSafeInteger(known?.advances))state.judgmentAdvances=String(known.advances);
    item.append(node('p','workspace-muted','Proposition : « Je vous rejette » (perte définitive de Béni, Invocation et des avances de Prière). Rien n’est modifié avant la décision du MJ.'));
    field(item,'Motif MJ de la décision','judgmentReason',{type:'text'});field(item,'Avances de Prière connues (rejet)','judgmentAdvances');
    select(item,'Confirmer la perte définitive',state.judgmentConfirmed||'',[['','À préciser'],['true','Oui, décision MJ confirmée'],['false','Non']],value=>{state.judgmentConfirmed=value;change('judgmentReason',state.judgmentReason||'');},'judgmentConfirmed');
    button(item,'Confirmer le rejet',()=>run(async()=>{const result=await Store.decideDivineJudgmentRejection(actor.id,record.id,{confirm:true,reason:state.judgmentReason,wrathRejectionConfirmed:state.judgmentConfirmed==='true',wrathPrayAdvances:Number(state.judgmentAdvances),baseRevision:Store.getLocalRevision()});if(result?.ok===false)throw Error(result.error||'Décision non enregistrée.');state.judgmentReason='';state.judgmentConfirmed='';state.judgmentAdvances=undefined;state.preview=null;}),!(state.judgmentReason||'').trim()||state.judgmentConfirmed!=='true'||state.judgmentAdvances===undefined||state.judgmentAdvances==='','judgment-confirm');
    button(item,'Refuser le rejet',()=>run(async()=>{const result=await Store.decideDivineJudgmentRejection(actor.id,record.id,{confirm:false,reason:state.judgmentReason,baseRevision:Store.getLocalRevision()});if(result?.ok===false)throw Error(result.error||'Décision non enregistrée.');state.judgmentReason='';state.preview=null;}),!(state.judgmentReason||'').trim(),'judgment-decline');
   }
   box.append(item);
  }
  content.append(box);
 }
 return {
 /** Décision 12 de la case « À décider » pour l'acteur affiché, d'après l'aperçu de sa prière en cours. */
 decision(actor){return actor&&state.actorId===actor.id?wrathDecisionOf(actor,state.preview):null;},
 needsNpcRoll(actor){return state.open && state.actorId===actor?.id && actor?.kind!=='PJ' && !String(state.roll||'').trim();},
 show(){state.open=true;},
 rollNpc(actor){if(this.needsNpcRoll(actor)){state.roll=String(d100());state.preview=null;state.error='';}},
 render(actor,participants=[]){
  if(!actor)return null;
  if(!forcedActors.has(actor.id)&&!hasDivineLife(actor)){
   const more=node('button','workspace-ghost','Prières divines…');more.type='button';more.dataset.divineReveal='';more.dataset.focusKey='divine-reveal';
   more.addEventListener('click',()=>{forcedActors.add(actor.id);state.open=true;refresh();});
   return more;
  }
  if(state.actorId!==actor.id)reset(actor);
  // Liste de prières de l'acteur (fiche ou MJ) : ses prières et les Bénédictions de ses cultes ; « Toutes les prières » rouvre le catalogue.
  const prayerView=prayerChoices(actor,getAllDivineContracts().filter(row=>['blessing','miracle'].includes(row.type)),{showAll:state.showAllPrayers===true,cults:actorDivineCults(actor)});
  const allContracts=prayerView.contracts;
  const cults=[...new Set(allContracts.map(row=>row.deity).filter(Boolean))].sort((a,b)=>a.localeCompare(b,'fr'));
  const contracts=state.cult&&allContracts.some(row=>row.deity===state.cult)?allContracts.filter(row=>row.deity===state.cult):allContracts;
  const contract=contracts.find(row=>row.id===state.contractId)||contracts[0];if(!contract)return null;
  const panel=node('details','workspace-card workspace-divine');panel.dataset.divinePanel='';panel.open=state.open;
  panel.addEventListener('toggle',()=>{if(state.open!==panel.open){state.open=panel.open;refresh();}});
  for(const type of ['input','change','click'])panel.addEventListener(type,()=>{if(panel.open)state.open=true;},true);
  panel.append(node('summary','workspace-rubric','Prières divines · '+actor.name));
  const content=node('div','workspace-divine-content');panel.append(content);
  if(cults.length>1)select(content,'Culte',state.cult,[['','Tous les cultes'],...cults.map(cult=>[cult,cult])],value=>{state.cult=value;state.targetIds=[];state.form=emptyDivineForm();state.lastReceipt=null;state.choices={range:0,targets:0,duration:0,effect:0};state.accessScope='';state.accessReason='';change('contractId',(value?allContracts.filter(row=>row.deity===value):allContracts)[0]?.id);},'cult');
  select(content,'Prière divine',contract.id,contracts.map(row=>[row.id,row.name+(row.type==='blessing'&&row.deity?' ('+row.deity+')':'')+(row.aspect?' ['+row.aspect+']':'')+' · '+(labels[row.status]||row.status)]),value=>{state.targetIds=[];state.form=emptyDivineForm();state.lastReceipt=null;state.choices={range:0,targets:0,duration:0,effect:0};state.accessScope='';state.accessReason='';change('contractId',value);},'prayer');
  if(prayerView.hasList){const wrap=node('label','workspace-type workspace-recipient-check'),input=node('input');input.type='checkbox';input.checked=state.showAllPrayers===true;input.dataset.focusKey='divine-all-prayers';input.addEventListener('change',()=>{state.showAllPrayers=input.checked;state.targetIds=[];state.form=emptyDivineForm();state.lastReceipt=null;state.choices={range:0,targets:0,duration:0,effect:0};state.accessScope='';state.accessReason='';change('contractId',input.checked?state.contractId:undefined);});wrap.append(input,' Toutes les prières (hors de la liste de '+actor.name+')');content.append(wrap);}
  content.append(node('p','workspace-muted',(labels[contract.status]||contract.status)+' · '+(contract.deity||'Culte à préciser')+(contract.aspect?' · Aspect : '+contract.aspect:'')));
  const concerned = !divineSinPolicy(contract).exempt || Number(actor.extensions?.v5?.divine?.sin) > 0 || (actor.extensions?.v5?.divinePenances || []).some(row => row.status === 'open');
  content.append(node('p','',contract.labels?.effect||''));if(concerned)penanceControls(content,actor,contract.deity);supplementControls(content,actor,contract.deity,participants);
  if(contract.sourceDelta&&contract.status!=='blocked')content.append(node('p','workspace-muted','La règle V5 est présentée ici ; le texte du catalogue de consultation doit encore être actualisé.'));
  if(contract.status!=='blocked')content.append(node('p','workspace-muted',`Portée : ${paramText(contract.params?.range,actor)} · Cibles : ${paramText(contract.params?.targets,actor)} · Durée : ${paramText(contract.params?.duration,actor)}`));
  const source=contract.source;
  const sourceLabel=source?.document?`${source.document}${source.edition?' · '+source.edition:''}${source.printedPage?' · p. '+[].concat(source.printedPage).join(', '):''}`:'Source originale non retrouvée';
  content.append(node('p','workspace-muted','Source : '+sourceLabel+(source?.sourceStatus==='found-adaptation-blocked'?' · adaptation V4 retrouvée, contrat V5 bloqué jusqu’à arbitrage.':'')));
  if(divineSinPolicy(contract).exempt){
   content.append(node('p','workspace-muted',`${contract.deity} : culte elfe exempt du Péché et du Courroux (Guide des Hauts Elfes, p. 99).`));
  }
  if(!divineSinPolicy(contract).exempt){
   const sin=node('details','workspace-v5-context-details');sin.append(node('summary','','Péchés : '+(actor.extensions?.v5?.divine?.sin??0)));if(state.sinOpen)sin.open=true;sin.addEventListener('toggle',()=>{state.sinOpen=sin.open;});content.append(sin);
   field(sin,'Total de Péchés','sinEdit');field(sin,'Raison de l’ajustement des Péchés','sinReason',{type:'text'});
   button(sin,'Enregistrer les Péchés',()=>run(async()=>{const result=await Store.setDivineSin(actor.id,Number(state.sinEdit),{reason:state.sinReason,cult:contract.deity,baseRevision:Store.getLocalRevision()});if(result?.ok===false)throw Error(result.error||'Péchés non enregistrés.');state.preview=null;}),state.sinEdit==='','sin');
   if(Store.canManageDivinePenances?.()===true){
    const events=Store.getDivineSinEvents?.()||[],chosen=events.find(row=>row.id===state.sinEventId);
    const box=node('div','workspace-divine-sin-events');box.style.minWidth='0';box.append(node('p','workspace-rubric','Événements sourcés de Péché (décision MJ)'));
    select(box,'Événement de Péché',state.sinEventId||'',[['','Choisir un événement'],...events.map(row=>[row.id,row.label+' · '+row.source.book+' p.'+row.source.printedPage+(row.cults?' ('+row.cults.join(', ')+')':'')])],value=>{state.sinEventId=value;change('sinEventFact',state.sinEventFact||'');},'sinEventId');
    if(chosen){box.append(node('p','workspace-muted',chosen.text));if(chosen.effect.kind==='add-mj')field(box,'Péchés à attribuer ('+chosen.effect.min+(chosen.effect.max?' à '+chosen.effect.max:' ou plus')+')','sinEventAmount',{min:chosen.effect.min,max:chosen.effect.max??null});}
    field(box,'Fait constaté par le MJ','sinEventFact',{type:'text'});
    select(box,'Confirmer l’événement',state.sinEventConfirmed||'',[['','Confirmation MJ requise'],['true','Oui, exécuter la mécanique']],value=>{state.sinEventConfirmed=value;change('sinEventFact',state.sinEventFact||'');},'sinEventConfirmed');
    button(box,'Exécuter l’événement de Péché',()=>run(async()=>{const result=await Store.applyDivineSinEvent({actorId:actor.id,eventId:state.sinEventId,cult:contract.deity,fact:state.sinEventFact,confirmed:state.sinEventConfirmed==='true',...(state.sinEventAmount?{amount:Number(state.sinEventAmount)}:{}),baseRevision:Store.getLocalRevision()});if(result?.ok===false)throw Error(result.error||'Événement non enregistré.');state.sinEventFact='';state.sinEventConfirmed='';state.sinEventAmount='';state.sinEventId='';state.sinEdit=actor.extensions?.v5?.divine?.sin??'';state.preview=null;}),!state.sinEventId,'sin-event');
    if(chosen?.wrathHint)box.append(node('p','workspace-muted','Le MJ peut aussi jouer la table de Colère : « Courroux décidé par le MJ » (absolution, Péché positif requis).'));
    for(const record of (actor.extensions?.v5?.divineSinEvents||[]).slice(-5))box.append(node('p','workspace-muted','Journal : '+record.cult+' · '+record.sinBefore+' → '+record.sinAfter+' · '+record.fact+' · '+record.source.book+' p.'+record.source.printedPage));
    // Refonte E2b : les événements de Péché se rangent dans le volet « Péchés » (panneau de prière sans défilement).
    sin.append(box);
   }
   const reminders=node('details','workspace-v5-context-details');reminders.append(node('summary','','Commandements, présages et usages (rappels)'));
   for(const row of Store.getDivineSinReminders?.()||[])reminders.append(node('p','workspace-muted',row.label+' — '+row.text+' ('+row.source.book+' p.'+row.source.printedPage+')'));
   content.append(reminders);
  }
  const active=participants.flatMap(target=>(target.extensions?.v5?.divineEffects||[]).filter(layer=>layer.casterId===actor.id).map(layer=>({...layer,targetName:target.name})));
  if(active.length){
   // Le bloc reste ouvert après « Terminer » : un refus (motif manquant) reste lisible (recette G-DIV-17).
   const list=node('details','workspace-v5-context-details');list.open=state.activePrayersOpen===true;list.addEventListener('toggle',()=>{state.activePrayersOpen=list.open;});list.append(node('summary','','Prières actives du personnage'));field(list,'Raison de fin de prière','endReason',{type:'text'});
   for(const id of [...new Set(active.map(layer=>layer.executionId))]){
    const layers=active.filter(layer=>layer.executionId===id),name=contracts.find(row=>row.id===layers[0].prayerId)?.name||'Prière';
    list.append(node('p','',[name+' · '+[...new Set(layers.map(layer=>layer.targetName))].join(', '),...layers.map(layer=>summonLayerLabel(layer,participants)||reminderLayerLabel(layer)).filter(Boolean)].join(' · ')));
    for(const layer of layers.filter(row=>row.imposedTest))renderImposedTestControls(list,{layer,participants,Store,onDone:()=>{state.activePrayersOpen=true;state.preview=null;refresh();}});
    for(const layer of layers.filter(row=>row.counter||row.flag))renderDivineCounterControls(list,{layer,Store,onDone:()=>{state.activePrayersOpen=true;state.preview=null;refresh();}});
    for(const layer of layers.filter(row=>row.zone))renderDivineZoneControls(list,{layer,participants,Store,onDone:()=>{state.activePrayersOpen=true;state.preview=null;refresh();}});
    button(list,'Terminer '+name,()=>run(async()=>{state.activePrayersOpen=true;const result=await Store.endDivinePrayer(id,{reason:state.endReason,baseRevision:Store.getLocalRevision()});if(result?.ok===false)throw Error(result.error||'Fin non enregistrée.');state.preview=null;}),false,'end');
   }content.append(list);
  }
  if((actor.extensions?.v5?.divineEffects||[]).some(row=>row.type==='wrath-fortune-refresh'))content.append(node('p','workspace-muted','Courroux : prochain renouvellement de Chance limité à un point permanent (L06 p.219).'));
  for(const layer of actor.extensions?.v5?.divineEffects||[])if(layer.type==='divine-access-suspension')content.append(node('p','workspace-field-error','Courroux : Béni et Invocation ('+layer.cult+') suspendus jusqu’à '+formatCampaignTime(layer.deadline.atSeconds)+' de temps de campagne ; les acquisitions restent conservées. Source L06 p.219.'));
  for(const layer of actor.extensions?.v5?.divineEffects||[])if(layer.type==='wrath-deity-rejection')content.append(node('p','workspace-field-error','Réprouvé par '+layer.cult+' : les Bénédictions et Miracles de ce dieu visant ce personnage échouent jusqu’à '+formatCampaignTime(layer.deadline.atSeconds)+' de temps de campagne. Source L06 p.218.'));
  for(const layer of actor.extensions?.v5?.divineEffects||[])if(layer.type==='wrath-skill-penalty')content.append(node('p','workspace-field-error','Courroux : −1 DR à '+layer.skills.map(row=>row.name).join(', ')+' · '+layer.duration.value+(layer.duration.unit==='hours'?' heure(s)':' jour(s)')+' · échéance : '+formatCampaignTime(layer.deadline.atSeconds)+' de temps de campagne · Source L06 p.218.'));
  for(const layer of actor.extensions?.v5?.divineEffects||[])if(layer.type==='wrath-round-rule')content.append(node('p','workspace-field-error',(layer.mode==='ban'?'Prière interdite':'Prière comme Action obligatoire')+' · '+layer.resultId.replace('wrath:','')+' · '+layer.rounds+' Round(s), fin après les effets du Round '+layer.roundDeadline+' · scène '+(layer.roundAnchor.sceneId||'combat local')+' · Source L06 p.218.'));
  const recovery=recoveryPanel(actor,participants);if(recovery)content.append(recovery);
  if(contract.status==='blocked'){renderConfirmationButtons(panel);return panel;}
  if(contract.deity==='Solkan'){
   const box=node('div','workspace-divine-corruption');box.append(node('p','workspace-muted','Pureté de Solkan : Péchés et Corruption doivent être nuls (une valeur absente de la fiche vaut 0). Corruption actuelle : '+(actor.extensions?.v5?.corruptionPoints??0)+'. Source : Archives of the Empire 3 p.55.'));
   field(box,'Points de Corruption connus','corruptionEdit',{min:0});field(box,'Motif de la valeur de Corruption','corruptionReason',{type:'text'});
   const expectedLocalRevision=Store.getLocalRevision();
   button(box,'Enregistrer la Corruption connue',()=>run(async()=>{const value=Number(state.corruptionEdit),reason=(state.corruptionReason||'').trim();if(state.corruptionEdit===''||!Number.isSafeInteger(value)||value<0||!reason)throw Error('Valeur entière positive ou nulle et motif MJ requis.');const result=await Store.updateParticipant(actor.id,{extensions:{...clone(actor.extensions||{}),v5:{...clone(actor.extensions?.v5||{}),corruptionPoints:value,corruptionEntry:{kind:'gm-fact',value,reason,sourceRule:'solkan-purity'}}}},{expectedLocalRevision});if(result?.ok===false)throw Error(result.error||'Valeur non enregistrée.');state.preview=null;}),state.corruptionEdit===''||!(state.corruptionReason||'').trim(),'corruption-fact');content.append(box);
  }
  const access=Store.resolveDivineAccess(actor.id,contract.id);
  const accessBox=node('details','workspace-v5-context-details');accessBox.open=!access.allowed;
  accessBox.append(node('summary','','Accès à la prière'));
  accessBox.append(node('p',access.allowed?'workspace-muted':'workspace-field-error',access.reason||'Accès non établi.'));
  if(access.mode==='grant')accessBox.append(node('p','workspace-muted','Dérogation '+({once:'une utilisation',scene:'scène active',durable:'durable jusqu’à révocation'}[access.scope]||'')+' · le contenu du contrat reste soumis à ses sources et préconditions.'+(contract.status==='manual'?' L’effet reste un rappel MJ.':'')));
  const activeGrants=Store.getDivineAccessGrants(actor.id).filter(row=>row.prayerId===contract.id&&row.status==='active');
  if(activeGrants.length){
   field(accessBox,'Raison de révocation','revokeReason',{type:'text'});
   for(const grant of activeGrants){
    accessBox.append(node('p','workspace-muted',`${grant.scope==='once'?'Une utilisation':grant.scope==='scene'?'Scène active':'Durable jusqu’à révocation'} · ${grant.reason} · décision MJ`));
    button(accessBox,'Révoquer cette dérogation',()=>run(async()=>{const result=await Store.revokeDivineAccessGrant(grant.id,{reason:state.revokeReason,baseRevision:Store.getLocalRevision()});if(!result.ok)throw Error(result.error||'Révocation refusée.');state.preview=null;state.revokeReason='';}),false,'revoke-access');
   }
  }
  if(!access.allowed&&['DIVINE_ACCESS_SUSPENDED','DIVINE_REJECTION','SOLKAN_PURITY','STROMFELS_SIN','DIVINE_DATA_REQUIRED'].includes(access.code))accessBox.append(node('p','workspace-muted','Cette restriction source doit être résolue ; une dérogation d’accès ne la contourne pas.'));
  if(!access.allowed&&!['DIVINE_ACCESS_SUSPENDED','DIVINE_REJECTION','SOLKAN_PURITY','STROMFELS_SIN','DIVINE_DATA_REQUIRED'].includes(access.code)){
   const scene=Store.getActiveScene?.();const scopes=[['','Choisir la portée'],['once','Une utilisation']];if(scene?.status==='active'&&scene.id)scopes.push(['scene','Scène active']);scopes.push(['durable','Durable jusqu’à révocation']);
   select(accessBox,'Portée de la dérogation',state.accessScope,scopes,value=>change('accessScope',value),'access-scope');
   field(accessBox,'Motif de la décision du MJ','accessReason',{type:'text'});
   button(accessBox,'Accorder cette dérogation',()=>run(async()=>{const result=await Store.grantDivineAccess(actor.id,contract.id,{scope:state.accessScope,reason:state.accessReason,baseRevision:Store.getLocalRevision()});if(!result.ok)throw Error(result.error||'Dérogation refusée.');state.preview=null;state.accessScope='';state.accessReason='';}),!state.accessScope||!state.accessReason.trim(),'grant-access');
   accessBox.append(node('p','workspace-muted','Cette exception autorise uniquement cette prière pour ce sujet; elle ne débloque pas une source ni n’ajoute de mécanique.'));
  }
  const conditionResult=resolveV5ConditionTestContext(actor,{participants:Store.listParticipants(),characteristic:'Soc',isAction:true,involvesMovement:false,
   runningOrHiding:false,requiresSight:false,reliesOnSight:false,talentContext:{...(state.prayerSequelaAnswers||{}),...(state.preRollTalent==='strong-minded'?{preRollTalent:'strong-minded'}:{})},conditionPenaltyMode:state.conditionPenaltyMode||undefined,
   conditionPenaltyReason:state.conditionPenaltyReason});
  const needsPenaltyArbitration=conditionResult.needsInput.some(row=>['conditionPenaltyMode','conditionPenaltyReason'].includes(row.field))
   ||Boolean(conditionResult.arbitration);
  const untrainedMount=riderMountDisadvantage(actor,Store.listParticipants());
  if(untrainedMount||Object.keys(conditionResult.levels).length||conditionResult.needsInput.length||conditionResult.restrictions.length||Object.keys(state.prayerSequelaAnswers||{}).length){
   const conditions=node('details','workspace-v5-context-details');conditions.open=Boolean(untrainedMount)||!conditionResult.ready||conditionResult.ignoredPenaltySources.length>0;
   conditions.append(node('summary','','États appliqués au Test de Prière (Soc)'));
   const penalties=[...conditionResult.slModifiers.map(row=>`${row.amount} DR · ${row.label}`),
    ...conditionResult.disadvantageSources.map(row=>`Désavantage · ${row.label}`),...conditionResult.advantageSources.map(row=>`Avantage · ${row.label}`)];
   if(penalties.length)conditions.append(node('p','workspace-muted',penalties.join(' · ')));
   // Monture non dressée à la guerre (V5 p. 157, 363) : Désavantage déduit, que le MJ peut retirer ; la fuite de la monture reste à lui.
   if(untrainedMount){
    const answers=state.prayerSequelaAnswers||{},label=node('label','workspace-type'),box=node('input');box.type='checkbox';box.checked=answers.ignoreUntrainedMount!==true;
    box.dataset.focusKey='prayer-untrained-mount';box.title='La monture fuira probablement : au MJ de décider (livre de base V5 p. 157).';
    box.addEventListener('change',()=>{const{ignoreUntrainedMount,...rest}=answers;change('prayerSequelaAnswers',box.checked?rest:{...rest,ignoreUntrainedMount:true});});
    label.append(box,document.createTextNode(' Monture non dressée à la guerre : Désavantage (monture)'));conditions.append(label);
   }
   for(const source of conditionResult.ignoredPenaltySources)conditions.append(node('p','workspace-muted',`${source.label} · ${source.source.document}, p. ${source.source.printedPage}.`));
   if(conditionResult.restrictions.length)conditions.append(node('p','workspace-field-error',conditionResult.restrictions.join(' ')));
   if(needsPenaltyArbitration||conditionResult.needsInput.some(row=>row.field==='conditionPenaltyMode')){
    select(conditions,'Arbitrage DIV-05 pour pénalités incomparables',state.conditionPenaltyMode,
     [['','Choisir pour ce Test'],['sl','Retenir le plus fort malus en DR'],['disadvantage','Retenir le Désavantage']],value=>change('conditionPenaltyMode',value),'condition-mode');
   }
   if(needsPenaltyArbitration||conditionResult.needsInput.some(row=>row.field==='conditionPenaltyReason'))
    field(conditions,'Motif de l’arbitrage MJ DIV-05','conditionPenaltyReason',{type:'text'});
   // MJ 09/11 CA22 : circonstance de séquelle du prêtre (champ `sequela…`), posée et corrigeable.
   sequelaQuestions(conditions,conditionResult.needsInput,state.prayerSequelaAnswers||{},'prayerSequelaAnswers',change);
   if(conditionResult.needsInput.some(row=>!['conditionPenaltyMode','conditionPenaltyReason'].includes(row.field)&&!/^sequela/.test(row.field||'')))
    conditions.append(node('p','workspace-field-error',conditionResult.needsInput.filter(row=>!['conditionPenaltyMode','conditionPenaltyReason'].includes(row.field)&&!/^sequela/.test(row.field||'')).map(row=>row.label).join(' ')));
   content.append(conditions);
  }
  content.append(accessBox);  const form=node('div','workspace-resolution-row');content.append(form);
  const brokenVisibility=renderBrokenEscapeVisibilityControl({actor,value:state.brokenEscapeVisibility,onChange:value=>{state.brokenEscapeVisibility=value;state.preview=null;state.error='';refresh();},key:'prayer'});if(brokenVisibility)form.append(brokenVisibility);
  // T10 : Obstiné (V5 p. 127) choisi avant le jet de Prière ; il annule aussi les malus propres à la Prière (Courroux, Relique négative, CA18).
  const obstinate=renderObstinateChoice(actor,state.preRollTalent,value=>change('preRollTalent',value),{focusKey:'prayer-pre-roll-talent',status:Store.getObstinateStatus?.(actor.id)});if(obstinate)form.append(obstinate);
  select(form,'Le personnage peut prononcer la prière',state.canSpeak===null?'':String(state.canSpeak),[['','À préciser'],['true','Oui'],['false','Non']],value=>change('canSpeak',value===''?null:value==='true'),'voice');
  const prayerRoll=field(form,'Jet de Prière (d100)','roll',{min:1,max:100});
  const rollPrayer=node('button','workspace-secondary','Lancer');rollPrayer.type='button';rollPrayer.setAttribute('aria-label','Lancer le jet de Prière');
  rollPrayer.addEventListener('click',()=>{prayerRoll.value=String(d100());prayerRoll.dispatchEvent(new Event('input',{bubbles:true}));});prayerRoll.parentElement.append(rollPrayer);
  const effectTargets=isSelfTargeted(contract)?[actor]:participants.filter(row=>row.zone==='active'&&state.targetIds.includes(row.id));
  const model=buildDivineForm(contract,{actor,targets:effectTargets,participants,form:state.form,choices:state.choices}),descr=model.descr;
  // Passe G, G3-b (R17, décision du MJ du 22/11) : tous les faits de cible précochés à « oui », faits de scène compris ; le MJ décoche.
  confirmFactsByDefault(state.form,model.factFields,{actor,targets:effectTargets});
  model.warnings=formWarnings(descr,actor,effectTargets,state.form);
  const needs=state.preview&&!state.preview.ready?classifyNeeds(state.preview.needsInput||[],{targets:effectTargets,fields:model.effectFields}):[];
  const blocking=new Set(needs.map(row=>row.anchor).filter(Boolean));
  // Une ligne par cible : son nom, puis ses faits en cases compactes (libellé court, aide en infobulle).
  const factsGroup=(container,fields,who,showName=true)=>{
   const line=node('div','workspace-divine-target-facts workspace-divine-fact-line');line.setAttribute('role','group');line.setAttribute('aria-label','Faits · '+(who?.name||''));
   if(who&&showName)line.append(node('span','workspace-divine-fact-who',who.name));
   for(const fact of fields)factCheck(line,fact,blocking.has(fact.anchor));
   container.append(line);
  };
  if(descr.implicitTarget){
   content.append(node('p','workspace-muted','Cible : le prêtre (cible implicite).'));
  }else if(descr.selfTargeted){
   content.append(node('p','workspace-muted','Cible : le personnage priant.'));
   if(model.factFields[actor.id])factsGroup(content,model.factFields[actor.id],actor);
  }else{
   const targets=node('fieldset','workspace-resolution-row');targets.append(node('legend','','Destinataires de la prière'));
   if(descr.targetLimit!==null)targets.append(node('p','workspace-muted',`Jusqu’à ${descr.targetLimit} destinataire(s) avant extensions.`));
   for(const [index,participant] of participants.filter(row=>row.zone==='active').entries()){
    const wrap=node('label','workspace-type'),check=node('input');check.type='checkbox';check.checked=state.targetIds.includes(participant.id);check.setAttribute('aria-label','Destinataire '+participant.name);
    if(!index)check.dataset.focusKey='divine-targets';
    check.addEventListener('change',()=>{state.targetIds=check.checked?[...state.targetIds,participant.id]:state.targetIds.filter(id=>id!==participant.id);state.preview=null;refresh();});wrap.append(check,document.createTextNode(participant.name));
    // G3-b : le destinataire coché et ses faits sur une même ligne.
    if(check.checked&&model.factFields[participant.id]){const row=node('div','workspace-divine-target-row');row.append(wrap);factsGroup(row,model.factFields[participant.id],participant,false);targets.append(row);}
    else targets.append(wrap);
   }
   for(const text of model.warnings){const warning=node('p','workspace-field-error',text);warning.setAttribute('role','status');targets.append(warning);}
   content.append(targets);
  }
  const durationField=model.effectFields.find(row=>row.id==='expiryRounds'),effectFields=model.effectFields.filter(row=>row!==durationField);
  if(effectFields.length||model.info.length||model.notes.length){
   const effects=node('fieldset','workspace-divine-effects');effects.append(node('legend','','Saisies des effets'));
   for(const text of model.info)effects.append(node('p','workspace-muted',text));
   for(const fieldDef of effectFields.filter(row=>row.scope==='global'))formField(effects,fieldDef,blocking.has(fieldDef.anchor));
   for(const target of effectTargets){const rows=effectFields.filter(row=>row.targetId===target.id);if(!rows.length)continue;const group=node('div','workspace-divine-target-facts');for(const fieldDef of rows)formField(group,fieldDef,blocking.has(fieldDef.anchor));effects.append(group);}
   if(model.notes.length)effects.append(node('p','workspace-muted','Conditions de cible à vérifier (rappels MJ) : '+model.notes.join(' · ')+'.'));
   content.append(effects);
  }
  const extension=node('details','workspace-v5-context-details');extension.append(node('summary','','Extensions de la prière'));
  if(!model.extensions.length)extension.append(node('p','workspace-muted','Aucune extension (+2 DR) utilisable pour cette prière.'));
  for(const row of model.extensions){
   const label=node('label','workspace-type',row.label),input=node('input'),help=node('small','workspace-divine-help',row.help);help.id='divine-help-choice-'+row.key;input.type='number';input.min='0';input.step='1';input.value=state.choices[row.key];input.setAttribute('aria-label',row.label);input.setAttribute('aria-describedby',help.id);input.dataset.focusKey='divine-choice-'+row.key;
   input.addEventListener('input',()=>{state.choices[row.key]=input.value===''?0:Number(input.value);state.preview=null;state.error='';invalidateEditedForm(input);});label.append(input,help);extension.append(label);
  }
  const budget=state.preview?.preview?.extensionBudget;
  if(budget&&model.extensions.length)extension.append(node('p','workspace-muted',`Paliers de +2 DR dépensés : ${budget.spent} sur ${budget.available}.`));
  if(blocking.has('extensions'))extension.open=true;
  content.append(extension);
  if(descr.expiryField)select(content,'Fin de l’effet (choix du MJ)',state.expiryPhase||'endOfRound',[['endOfTurn','Fin du Tour du prêtre'],['endOfRound','Fin de Round']],value=>change('expiryPhase',value),'expiry');
  if(durationField)formField(content,durationField,blocking.has('expiryRounds'));
  if(descr.calendarDuration)content.append(node('p','workspace-muted','Durée en minutes, heures ou jours : l’échéance est calculée sur l’horloge de jeu au moment de l’aperçu.'));
  const actions=node('div','workspace-resolution-row');content.append(actions);
  button(actions,'Calculer la prière',()=>{state.error='';state.lastReceipt=null;try{state.preview=Store.previewDivineExecution(contract.id,prayerInput(actor,contract));}catch(error){state.error=errorText(error);}refresh();},false,'calculate');
  button(actions,'Appliquer la prière',()=>run(async()=>{const result=await Store.applyDivineExecution(contract.id,{preview:state.preview});if(result?.ok===false || result?.ready===false)throw Error(result.error||'Prière non appliquée.');state.lastReceipt=summarizeExecution(result.receipt,{contract,participants});state.preview=null;state.roll='';state.wrathRoll='';state.wrathDurationRoll='';state.wrathDamageRoll='';state.wrathEnduranceRoll='';state.wrathTestOptionId='';state.wrathConditionPenaltyMode='';state.wrathConditionPenaltyReason='';for(const key of Object.keys(state))if(key.startsWith('wrathSummon'))delete state[key];Object.assign(state.form,{damageRoll:'',damageRolls:{},removals:{},healCount:''});}),!state.preview?.ready,'apply');
  if(state.lastReceipt){
   const receipt=node('div','workspace-divine-receipt');receipt.setAttribute('role','status');receipt.append(node('p','workspace-rubric','Dernier résultat · '+state.lastReceipt.title));
   if(state.lastReceipt.lines.length){const list=node('ul');for(const line of state.lastReceipt.lines)list.append(node('li','',line));receipt.append(list);}
   for(const reminder of state.lastReceipt.reminders)receipt.append(rappelMJ('p',reminder));
   content.append(receipt);
  }
  if(state.preview){
   const result=state.preview,preview=result.preview;
   const outcome=node('div','workspace-divine-preview');outcome.setAttribute('role','status');
   if(preview?.prayer)outcome.append(node('p','',`${preview.prayer.success?'Prière réussie':'Prière ratée'} · ${preview.prayer.sl} DR · score ${preview.skillScore}`));
   if(preview?.prayerSLAdjustment)outcome.append(node('p','workspace-muted',`Courroux « Pensez à vos actes » · ${preview.prayerSLAdjustment.rawSL} DR bruts → ${preview.prayerSLAdjustment.effectiveSL} DR appliqués · plafond de +0 pendant huit jours impériaux.`));
   if(preview?.prayer?.reversed)outcome.append(node('p','workspace-muted',`Désavantage : jet inversé ${preview.prayer.initialRoll} → ${preview.prayer.roll}.`));
   // T10 (CA5) : détail par source du Test de Prière (talents, sorts et prières, États, séquelles ; écartés barrés), comme au combat.
   if(preview?.prayer?.details?.modifiers){const common=resolveV5TestModifiers(actor,{characteristic:'Soc',skill:'Prière',kind:'test',isAction:true,participants:Store.listParticipants()},{...(state.prayerSequelaAnswers||{}),...(state.preRollTalent==='strong-minded'?{preRollTalent:'strong-minded'}:{}),involvesMovement:false,runningOrHiding:false,requiresSight:false,reliesOnSight:false,conditionPenaltyMode:state.conditionPenaltyMode||undefined,skillId:'skill-50_72_69_e8_72_65-base'});
    // Le malus d'État de la Prière (`conditions:highest-sl`) est la ligne `conditions` du calcul commun : une seule ligne.
    const detail=renderSourceDetail({rows:common.rows,modifiers:preview.prayer.details.modifiers.map(row=>row.id==='conditions:highest-sl'?{...row,id:'conditions'}:row),title:'Détail du Test de Prière (par source)'});if(detail)outcome.append(detail);}
   if(preview?.testOptions?.length&&result.needsInput?.some(row=>row.field==='testOptionId'))
    select(outcome,'Choix du jet favorable',state.testOptionId,preview.testOptions.map(option=>[option.id,option.id==='reverse'?`Inverser → ${option.result.roll}`:`Garder → ${option.result.roll}`]),value=>change('testOptionId',value),'test-option');
   if(preview?.resolvedParams)outcome.append(node('p','workspace-muted','Après extensions : '+Object.entries(preview.resolvedParams).map(([key,value])=>({range:'portée',targets:'cibles',duration:'durée'}[key]||key)+' '+resolvedParamText(value)).join(' · ')));
   if(result.error)outcome.append(node('p','workspace-field-error',result.error));
   if(needs.length){
    const box=node('div','workspace-divine-needs');box.append(node('p','workspace-rubric','À fournir avant d’appliquer'));const list=node('ul');
    for(const missing of needs){
     const item=node('li');
     if(missing.anchor){const link=node('button','workspace-divine-need-link',missing.label);link.type='button';link.dataset.needAnchor=missing.anchor;link.addEventListener('click',()=>focusAnchor(panel,missing.anchor));item.append(link);}
     else item.textContent=missing.label;
     list.append(item);
    }
    box.append(list);outcome.append(box);
   }
   for(const text of deadlineLines(result,{actorName:actor.name}))outcome.append(node('p','workspace-muted',text));
   const projected=(result.projectedEffects||[]).map(row=>describeEffectResult(row,{contract,participants})).filter(Boolean);
   if(projected.length){
    const box=node('div','workspace-divine-projection');box.append(node('p','workspace-rubric','Effets projetés · rien n’est encore appliqué'));const list=node('ul');
    for(const line of projected)list.append(node('li','',line));box.append(list);outcome.append(box);
   }
   const alerts=[...(result.projectedEffects||[]).map(row=>row.result?.warning).filter(Boolean),...(result.status==='reminder'?['Effet laissé au rappel MJ : la prière sera consignée, rien d’autre n’est calculé.']:[])];
   if(alerts.length){
    const box=node('div','workspace-divine-warnings');box.append(node('p','workspace-rubric','Avertissements'));const list=node('ul');
    for(const text of [...new Set(alerts)])list.append(node('li','',text));box.append(list);outcome.append(box);
   }
   if(preview?.targetRejections?.length)outcome.append(node('p','workspace-field-error','Invocation rejetée par '+contract.deity+' : cible(s) réprouvée(s) '+preview.targetRejections.map(row=>participants.find(target=>target.id===row.targetId)?.name||row.targetId).join(', ')+'. Le Test de Prière reste résolu, '+(preview.success===false?'aucun effet d’invocation ne sera appliqué.':'la prière échoue pour elles seules et s’applique aux autres cibles.')));
   if(preview?.reminders?.length){
    const box=node('div','workspace-divine-reminders');box.append(node('p','workspace-rubric','Rappels du MJ'));const list=node('ul');
    for(const reminder of preview.reminders)list.append(rappelMJ('li',reminder));box.append(list);outcome.append(box);
   }
   if(preview?.wrath?.triggered){
    outcome.append(node('p','workspace-field-error','Courroux divin déclenché · +'+(10*preview.wrath.sinAtTest)+' au résultat de table.'));
    field(outcome,'Jet de Courroux (d100)','wrathRoll',{min:1,max:100});
    if(preview.wrath.relic)outcome.append(node('p','workspace-muted','Relique « '+preview.wrath.relic.label+' » : Courroux −'+preview.wrath.relic.wrathReduction+(preview.wrath.avoided?' · résultat '+preview.wrath.modifiedRoll+' : Courroux évité.':(preview.wrath.modifiedRoll!==null?' · résultat de table '+preview.wrath.modifiedRoll+'.':'.'))));
    if(result.wrathTableResult?.id==='wrath:6-10'){
     outcome.append(node('p','workspace-muted','Pensez à vos actes · sanction automatique : Tests de Prière réussis plafonnés à +0 DR jusqu’à la fin des huit jours impériaux suivants. Aucun texte libre MJ requis. Source : Livre de base V5 EN, p. 218; semaine impériale : p. 177 et 289.'));
    }else if(result.wrathTableResult?.id==='wrath:11-15'){
     outcome.append(node('p','workspace-muted','Leçons divines · malus automatique de −1 DR aux futurs Tests de Prière. Le Round actuel compte comme premier; la sanction prend fin après les effets du dernier Round.'));
     field(outcome,'Jet de durée (d10)','wrathDurationRoll',{min:1,max:10});
     if(result.wrathLessonDuration)outcome.append(node('p','workspace-muted',`Durée : ${result.wrathLessonDuration.roll} + ${result.wrathLessonDuration.sinAtTrigger} Péché(s) = ${result.wrathLessonDuration.rounds} Round(s); fin après les effets du Round ${result.wrathLessonDuration.expiryRound}.`));
    }else if(result.wrathRejectionPreview){rejectionControls(outcome,actor,result.wrathRejectionPreview.permanent);
    }else if(result.wrathDailyBleedingPreview){dailyBleedingControls(outcome,actor);
    }else if(result.wrathConfiscationPreview){confiscationControls(outcome,actor);
    }else if(result.wrathPenancePreview||result.wrathTableResult?.id==='wrath:96-100'){field(outcome,'Pénitence imposée par le Courroux (à définir ; son suivi sur la fiche est facultatif)','wrathPenanceText',{type:'text'});outcome.append(node('p','workspace-muted','Le texte de la pénitence est exigé pour appliquer ; la mission est ensuite suivie sur la fiche et clôturée par le MJ. Aucun retrait automatique de Péché. Source L06 p.218–219.'));
    }else if(result.wrathJudgmentPreview){outcome.append(node('p','workspace-muted','Rendez des comptes : le départ sera enregistré sur la fiche. Sans Point de Destin le personnage ne revient jamais ; avec un Point de Destin (solde actuel : '+(result.wrathJudgmentPreview.fate??'inconnu')+'), le MJ décide ensuite du retour, qui impose la proposition « Je vous rejette ». Rien n’est dépensé à l’application. Source L06 p.219.'));
    }else if(result.wrathSummonPreview){summonControls(outcome,result.wrathSummonPreview,participants);
    }else if(result.wrathFortunePreview){outcome.append(node('p','workspace-muted','Le prochain renouvellement normal de Chance donnera un point. Le compteur actuel reste inchangé. Source L06 p.219.'));
    }else if(result.wrathAccessPreview){
     accessControls(outcome,result.wrathAccessPreview);
    }else if(result.wrathAlliesPreview){
     alliesControls(outcome,result.wrathAlliesPreview,actor,participants);
    }else if(result.wrathSkillPreview){
     skillControls(outcome,result.wrathSkillPreview,actor);
    }else if(result.wrathRoundPreview){
     outcome.append(node('p','workspace-muted',result.wrathRoundPreview.mode==='ban'?'Tout Test de Prière sera interdit jusqu’à expiration attestée. Source : L06 p.218.':'Une Prière comme Action sera obligatoire à chaque Tour, sans Action supplémentaire. Source : L06 p.218.'));
     roundControls(outcome,result.wrathRoundPreview);
    }else if(['wrath:61-65','wrath:89-95'].includes(result.wrathTableResult?.id)){
     const condition=result.wrathConditionPreview,projection=condition?.projection;
     if(condition&&projection){
      const label=condition.requested.condition==='hemorragique'?'Hémorragique':'Brisé';
      outcome.append(node('p','workspace-muted',`${result.wrathTableResult.label} · ${condition.requested.count} état(s) ${label} demandé(s), Péchés avant décrément.`));
      outcome.append(node('p','workspace-muted',projection.immunized?'Immunité : aucun état ne sera acquis à l’application.':`${projection.acquiredCount} état(s) ${label} seront acquis sur le prêtre à l’application.`));
      if(projection.momentumBefore&&!projection.momentumAfter)outcome.append(node('p','workspace-muted','Le Momentum sera perdu à l’application des États.'));
      for(const reminder of projection.reminders||[])outcome.append(rappelMJ('p',reminder));
      if(condition.requested.condition==='brise')outcome.append(node('p','workspace-muted','Le panneau Brisé de Jouer exécute Move (Flee) puis Action (Sprint) tant que le personnage reste visible d’au moins un ennemi. Fuite engagée : bloquée jusqu’au raccordement de Momentum, Brisé des ennemis et attaques gratuites. Après confirmation hors de vue de tous les ennemis, Hide reste facultatif et passe par un Test normal de Compétence. Une acquisition après une Action déjà dépensée reste bloquée par DIV-BROKEN-MIDTURN-01 pour décision MJ explicite, sans Action supplémentaire ni report. Source : Livre de base V5 EN, p. 163, 185–186.'));
      if(condition.requested.condition==='hemorragique')outcome.append(node('p','workspace-muted','Hémorragique inflige ses pertes de Blessures à la fin du Round selon l’État commun. Source : Livre de base V5 EN, p. 185.'));
     }
    }else if(result.wrathStatePreview){
     const states=result.wrathStatePreview;
     outcome.append(node('p','workspace-muted',`${result.wrathTableResult.label} · À l’application : ${states.conditions.map(row=>`${row.name} ${row.level||1}${row.locked?' (récupération sourcée)':''}`).join(', ')||'aucun État acquis (immunité)'}. Blessures : ${states.hpBefore} → ${states.hpAfter}. Source : Livre de base V5 EN, p. ${result.wrathTableResult.source.printedPage}.`));
     if(states.recovery?.kind==='pray')outcome.append(node('p','workspace-muted',`Retrait par Prière ${states.recovery.difficulty>=0?'+':''}${states.recovery.difficulty} DR, depuis le panneau de récupération après application.`));
     if(states.recovery?.kind==='wounds-regained')outcome.append(node('p','workspace-muted','Inconscient ne sera libéré qu’après récupération effective d’au moins une Blessure.'));
     for(const reminder of states.reminders)outcome.append(rappelMJ('p',reminder));
    }else if(result.wrathDamagePreview){
     const damage=result.wrathDamagePreview;
     outcome.append(node('p','workspace-muted',`${result.wrathTableResult.label} · Blessures directes sur le prêtre, sans réduction d’Endurance ou d’armure. Source : Livre de base V5 EN, p. 218.`));
     if(damage.diceCount)field(outcome,`Jet de Blessures du Courroux (${damage.diceCount}d10)`,'wrathDamageRoll',{min:damage.diceCount,max:10*damage.diceCount});
     field(outcome,'Jet de Résistance du Courroux (d100)','wrathEnduranceRoll',{min:1,max:100});
     outcome.append(node('p','workspace-muted',`Difficulté de Résistance : ${damage.enduranceDifficulty>=0?'+':''}${damage.enduranceDifficulty} DR. Péchés utilisés pour les Blessures : ${damage.sinAtTest}, avant décrément.`));
     sequelaQuestions(outcome,(result.needsInput||[]).filter(row=>row.field?.startsWith('wrathConditionContext.sequela')).map(row=>({...row,field:row.field.slice('wrathConditionContext.'.length)})),state.wrathSequelaAnswers||{},'wrathSequelaAnswers',changeWrath);
     if(result.needsInput?.some(row=>row.field?.startsWith('wrathConditionContext.')&&!row.field.startsWith('wrathConditionContext.sequela'))||state.wrathConditionPenaltyMode){
      select(outcome,'Arbitrage des États pour la Résistance',state.wrathConditionPenaltyMode,[['','Choisir pour ce Test'],['sl','Retenir le plus fort malus en DR'],['disadvantage','Retenir le Désavantage']],value=>changeWrath('wrathConditionPenaltyMode',value),'wrathConditionPenaltyMode');
      field(outcome,'Motif de l’arbitrage pour la Résistance','wrathConditionPenaltyReason',{type:'text'});
     }
     if(result.needsInput?.some(row=>row.field==='wrathTestOptionId'))
      select(outcome,'Choix du jet de Résistance',state.wrathTestOptionId,[['','Choisir'],...(damage.testOptions||[]).map(option=>[option.id,`${option.id==='reverse'?'Inverser':'Garder'} → ${option.result.roll}`])],value=>changeWrath('wrathTestOptionId',value),'wrathTestOptionId');
     if(damage.enduranceTest){
      outcome.append(node('p','workspace-muted',`À l’application : ${damage.woundsLost} Blessure(s) perdue(s), ${damage.hpBefore} → ${damage.hpAfter}. Résistance ${damage.enduranceTest.success?'réussie':'ratée'} · ${damage.enduranceTest.sl} DR.`));
      outcome.append(node('p','workspace-muted',`${damage.stunnedRequested} Sonné demandé(s). États qui seront acquis : ${damage.conditions.map(row=>`${row.name} ${row.level||1}`).join(', ')||'aucun'}.`));
      if(damage.momentumBefore&&!damage.momentumAfter)outcome.append(node('p','workspace-muted','Le Momentum sera perdu à l’application.'));
      for(const reminder of damage.reminders||[])outcome.append(rappelMJ('p',reminder));
     }
    }else{
     field(outcome,'Conséquences du Courroux traitées par le MJ','wrathConsequence',{type:'text'});
     if(result.wrathTableResult)outcome.append(node('p','workspace-muted',(result.wrathTableResult.label||'Résultat du Courroux')+' · '+(result.wrathTableResult.reminder||'')));
    }
   }
   content.append(outcome);
  }
  if(state.error){const message=node('p','workspace-field-error',state.error);message.setAttribute('role','alert');content.append(message);}
  arrangeDivineColumns(content,{form,extension});
  renderConfirmationButtons(panel);
  for(const link of panel.querySelectorAll('[data-need-anchor]')) if(!anchorTarget(panel,link.dataset.needAnchor)) link.replaceWith(document.createTextNode(link.textContent));
  return panel;
 }};
}





