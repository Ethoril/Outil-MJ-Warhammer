import {participantCamp} from '../core/encounters.js';
import {v5CombatActionClock} from '../core/v5-resources.js';
import { engagedWith } from '../core/engagements.js';
import { renderTestQuestions, renderObstinateChoice, renderSourceDetail } from './test-questions.js';
/** Interface MJ de la séquence obligatoire de Brisé (L06 p.163, 185–186).
 * Les faits restent locaux jusqu’au commit d’un reçu Store.
 */
const node=(tag,klass,text)=>{const el=document.createElement(tag);if(klass)el.className=klass;if(text!==undefined)el.textContent=text;return el;};
const keyOf=value=>String(value?.key||value?.name||value||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
export const isBrokenActor=actor=>(actor?.states||[]).some(row=>['brise','broken'].includes(keyOf(row))&&Number(row?.level??1)>0);

export function renderBrokenEscapeVisibilityControl({actor,value,onChange,key='form'}={}) {
 if(!isBrokenActor(actor))return null;
 const box=node('fieldset','workspace-broken-facts');box.dataset.brokenEscapeVisibilityGroup=key;
 box.append(node('legend','','Visibilité par rapport aux ennemis'));
 const label=node('label','workspace-type','Le MJ confirme la visibilité');
 const select=document.createElement('select');select.setAttribute('aria-label','Visibilité par rapport aux ennemis');
 select.dataset.brokenEscapeVisibility=key;
 select.append(new Option('À préciser',''),new Option('Oui, visible d’au moins un ennemi','true'),new Option('Non, hors de vue de tous les ennemis','false'));
 select.value=typeof value==='boolean'?String(value):'';
 select.addEventListener('change',()=>onChange?.(select.value===''?null:select.value==='true'));
 label.append(select);box.append(label,node('p','workspace-muted','Le fait n’est pas deviné; un aperçu seul ne l’enregistre pas.'));
 return box;
}
const hideSkills=actor=>(actor?.skills||[]).filter(s=>s.status==='resolved'&&Number.isInteger(Number(s.total??s.value))&&/discr[eé]tion|stealth|\bhide\b/i.test(s.name||s.nom||s.sourceName||''));
/** Faits MJ envoyés à l'aperçu ; fuite engagée : les deux confirmations ne partent que cochées, la liste des engagés étant non vide. */
export function brokenEscapeFacts(d,required){
 const facts={};if(typeof d.before==='boolean')facts.visibleToAnyEnemy=d.before;if(typeof d.after==='boolean')facts.visibleToAnyEnemyAfter=d.after;
 if(required==='flee'){
  if(d.engagement==='none')facts.engagedEnemyIds=[];
  else if(d.engagement==='selected'&&d.engaged.length){
   facts.engagedEnemyIds=[...d.engaged];
   const spent=(d.spentMomentum||[]).filter(id=>d.engaged.includes(id));
   if(spent.length)facts.freeAttackSpentMomentumIds=spent;
   if(d.engagedConfirmed===true)facts.engagedEscapeConfirmed=true;
   if(d.freeAttacksResolved===true)facts.freeAttacksResolved=true;
  }
  if(d.mode)facts.moveMode=d.mode;
 }
 // Audit 1.6 : saisies manuelles MJ pour un profil sans M ni Athlétisme (bestiaire, fiche Réserve).
 if(d.movement!==''&&d.movement!=null){facts.movement=Number(d.movement);if(d.movementConfirmed===true)facts.movementConfirmed=true;}
 if(required==='sprint'&&d.athleticsScore!==''&&d.athleticsScore!=null){facts.athleticsScore=Number(d.athleticsScore);if(d.athleticsScoreConfirmed===true)facts.athleticsScoreConfirmed=true;}
 return facts;
}
/** Audit 1.7 : options du <select> d'inversion quand l'aperçu porte un Test à choix requis (même non prêt). */
export const brokenEscapeChoiceOptions = p => (p?.test?.preview?.choiceRequired
  ? p.test.preview.options.map(o => ({ id: o.id, label: o.id === 'reverse' ? 'Inverser → ' + o.result.roll : 'Garder → ' + o.result.roll }))
  : null);
/** Confirmations encore à cocher avant la fuite d'un personnage engagé (liste vide quand aucun ennemi engagé). */
export function missingEngagedConfirmations(d){
 if(d.engagement!=='selected'||!d.engaged?.length)return [];
 return [...(d.engagedConfirmed===true?[]:['« Fuite engagée confirmée »']),...(d.freeAttacksResolved===true?[]:['« Attaques gratuites résolues »'])];
}
function stateOf(Store){try{return JSON.parse(Store.getFullJSON());}catch{return {};}}
function turnOf(state){
 const clock=v5CombatActionClock(state);
 return {...clock,round:clock.round??null,actorId:state.combat?.currentActorId,turnId:clock.turnId??null};
}
function selectField(parent,label,value,key,options,change){
 const wrap=node('label','workspace-type',label),select=document.createElement('select');
 select.setAttribute('aria-label',label);select.dataset.brokenEscapeField=key;
 options.forEach(row=>select.append(new Option(row[1],row[0])));
 select.value=value??'';select.addEventListener('change',()=>change(select.value||null));wrap.append(select);parent.append(wrap);return select;
}
export function createV5BrokenEscapePanel({Store,refresh=()=>{},onPrepareHide=()=>{},onPlayFreeAttack=()=>{}}={}){
 const drafts=new Map();
 const update=(id,draft,patch)=>{Object.assign(draft,patch,{preview:null,error:''});drafts.set(id,draft);refresh();};
 function draftFor(actor,progress,turnId){
  const revision=Store.getLocalRevision?.()??null;
  let d=drafts.get(actor.id);
  // Engagements durables (spec engagements CA13, CA17) : les adversaires engagés du plateau sont pré-renseignés.
  const people=Store.listParticipants?.()||[],plateau=engagedWith({participants:people},people,actor.id).filter(id=>participantCamp(people.find(row=>row.id===id))!==participantCamp(actor));
  if(!d)d={spentMomentum:[],freeAutoKey:null,turnId,baseRevision:revision,action:'flee',before:null,after:null,engagement:plateau.length?'selected':null,engaged:[...plateau],engagedConfirmed:false,freeAttacksResolved:false,mode:null,roll:'',choice:null,conditionContext:{},attestValue:null,preview:null,error:'',busy:false};
  else if(d.turnId!==turnId){Object.assign(d,{spentMomentum:[],freeAutoKey:null,turnId,baseRevision:revision,action:'flee',before:null,after:null,engagement:plateau.length?'selected':null,engaged:[...plateau],engagedConfirmed:false,freeAttacksResolved:false,mode:null,roll:'',choice:null,conditionContext:{},attestValue:null,hideSkillId:null,lastReceipt:null,preview:null,error:'',busy:false});}
  else if(d.baseRevision!==revision){const hadPreview=Boolean(d.preview);Object.assign(d,{freeAutoKey:null,baseRevision:revision,before:null,after:null,engagement:plateau.length?'selected':null,engaged:[...plateau],engagedConfirmed:false,freeAttacksResolved:false,mode:null,roll:'',choice:null,conditionContext:{},attestValue:null,hideSkillId:null,preview:null,error:hadPreview?'La partie a changé : les faits et l’aperçu ont été invalidés; renseignez-les à nouveau.':''});}
  if(d.preview&&d.preview.baseRevision!==Store.getLocalRevision?.()){d.preview=null;d.error='La partie a changé : recalculez les conséquences.';}
  if(progress?.fleeCommitted&&progress.visibleToAnyEnemy===true&&!progress.sprintCommitted)d.action='sprint';
  // Les adversaires cochés ici (plateau compris) sont ceux dont le Store accepte l'attaque gratuite (CA21).
  Store.declareFleeEngagedEnemies?.(actor.id,d.engagement==='selected'?d.engaged:[]);
  // Attaques gratuites de la fuite engagée : « résolues » se coche seule quand tous les adversaires engagés ont joué ou passé (CA23) ; le MJ peut la décocher.
  if(d.engagement==='selected'&&d.engaged.length&&Store.getFleeFreeAttacks){
   const free=Store.getFleeFreeAttacks(actor.id,d.engaged),key=JSON.stringify([[...d.engaged].sort(),free.playedIds,free.passedIds]);
   if(free.complete&&d.freeAutoKey!==key){d.freeAttacksResolved=true;d.freeAutoKey=key;}
   else if(!free.complete)d.freeAutoKey=null;
  }
  drafts.set(actor.id,d);return d;
 }
 function appendHide(section,actor,draft,isTurn){
  const box=node('div','workspace-broken-hide');
  box.append(node('strong','','Hide reste facultatif après la sortie de vue.'));
  const skills=hideSkills(actor);
  if(!skills.length){
   box.append(node('p','workspace-muted','Aucune compétence Discrétion/Stealth résolue sur cette fiche. Reliez une vraie compétence avant son Test.'));
  }else{
   const label=node('label','workspace-type','Compétence existante à tester'),select=document.createElement('select');
   select.setAttribute('aria-label','Compétence facultative pour Hide');select.dataset.brokenEscapeHideSkill=actor.id;
   select.append(new Option('Choisir une compétence',''),...skills.map(s=>new Option((s.name||s.nom||s.sourceName)+' · '+(s.total??s.value),s.id||s.name||s.nom)));
   select.value=draft.hideSkillId||'';select.addEventListener('change',()=>{draft.hideSkillId=select.value||null;drafts.set(actor.id,draft);refresh();});
   label.append(select);box.append(label);
   const prepare=node('button','workspace-secondary','Préparer le Test facultatif dans Résolution');prepare.type='button';
   prepare.dataset.brokenEscapePrepareHide=actor.id;prepare.disabled=!isTurn||!draft.hideSkillId;
   prepare.addEventListener('click',()=>onPrepareHide(actor.id,draft.hideSkillId));box.append(prepare);
  }
  box.append(node('p','workspace-muted','Le Test passe par la résolution normale de Compétence; ce contrôle ne lance ni ne consigne aucun jet.'));
  section.append(box);
 }
 function previewBlock(section,draft,required,id,onChoice){
  const p=draft.preview;if(!p)return;
  const box=node('div','workspace-broken-preview');box.setAttribute('role','status');box.dataset.brokenEscapePreview=id;section.append(box);
  // Audit 1.7 : le <select> d'inversion se rend dès que l'aperçu porte un Test à choix requis, même non prêt.
  const renderChoiceSelect=()=>{
   const options=brokenEscapeChoiceOptions(p);if(!options)return;
   const select=document.createElement('select');select.setAttribute('aria-label','Choix du résultat du Test');select.dataset.brokenEscapeChoice=id;
   select.append(new Option('Choisir le résultat',''),...options.map(o=>new Option(o.label,o.id)));
   select.value=draft.choice||'';select.addEventListener('change',()=>onChoice?.(select.value||null));box.append(select);
  };
  if(!p.ready){
   box.append(node('p','workspace-field-error',p.error||'Aperçu bloqué.'));
   for(const need of p.needsInput||[])box.append(node('p','workspace-muted',typeof need==='string'?need:need.label||need.field));
   if(/DIV-BROKEN-MIDTURN-01/.test(p.error||'')){
    box.append(node('p','workspace-field-error','Décision MJ explicite requise pour cette occurrence. Aucun Sprint reporté ni Action supplémentaire.'));
    // Audit 1.6 : la commande MJ qui enregistre cette décision existe dans le panneau.
    const decide=node('button','workspace-secondary','Décision MJ : terminer le Tour malgré Brisé');decide.type='button';decide.dataset.brokenEscapeMidturnDecision=id;decide.disabled=draft.busy;
    decide.addEventListener('click',async()=>{if(decide.disabled)return;try{const r=await Store.confirmBrokenMidturnDecision({actorId:id});draft.error=r?.status==='applied'?'Décision DIV-BROKEN-MIDTURN-01 enregistrée pour ce Tour.':'Décision non enregistrée : '+(r?.error||r?.reason||'refus');}catch(e){draft.error=e?.message||'Décision non enregistrée.';}draft.preview=null;drafts.set(id,draft);refresh();});
    box.append(decide);
   }
   if(/engag/i.test(p.error||''))box.append(node('p','workspace-muted','Fuite engagée non raccordée : Momentum, Brisé et attaques gratuites restent à résoudre par le MJ.'));
   renderChoiceSelect();
   return;
  }
  box.append(node('p','workspace-broken-status','Aperçu : aucun effet appliqué.'));
  if(required==='flee'){
   box.append(node('p','', 'Move (Flee) : '+p.moveDistance+' mètres de jeu.'));
  }else{
   const t=p.test||{},r=t.result||{};
   box.append(node('p','', 'Athlétisme '+(t.score??'—')+' · jet '+(r.initialRoll??'—')+(r.reversed?' inversé vers '+r.roll:'')+' · '+(r.sl??'—')+' DR (Intermédiaire +2).'));
   if(t.sourceDetail){const detail=renderSourceDetail(t.sourceDetail);if(detail)box.append(detail);}
   box.append(node('p','', 'Move/Flee : '+p.moveDistance+' mètres de jeu; Sprint supplémentaire : '+p.sprintDistance+' mètres; total : '+p.totalDistance+' mètres de jeu.'));
   renderChoiceSelect();
  }
  box.append(node('p','workspace-muted','Source : Livre de base V5 EN, p. 163, 185–186.'));
 }
 function appendReceipt(section,actor,whole,clock,draft){
  const receipt=draft.lastReceipt||[...(whole.extensions?.v5?.brokenEscape?.receipts||[])].reverse().find(r=>r.actorId===actor.id&&r.turn?.turnId===clock.turnId);
  if(!receipt)return;
  const proof=node('div','workspace-broken-proof');proof.setAttribute('role','status');proof.dataset.brokenEscapeReceipt=receipt.id||receipt.executionId||'';
  proof.append(node('strong','',receipt.action==='visibility-confirmation'?'Attestation MJ enregistrée':'Reçu mécanique enregistré'));
  if(receipt.action==='visibility-confirmation')proof.append(node('p','workspace-muted',(receipt.visibleToAnyEnemy?'Visible d’au moins un ennemi':'Hors de vue de tous les ennemis')+' · fait explicite pour ce Tour · aucune Action ni distance.'));
  else if(receipt.action==='flee')proof.append(node('p','workspace-muted','Move (Flee) : '+receipt.moveDistance+' mètres de jeu.'));
  else proof.append(node('p','workspace-muted','Sprint : '+receipt.sprintDistance+' mètres supplémentaires, '+(receipt.test?.result?.sl??'—')+' DR.'));
  section.append(proof);
 }
 function renderActor(actor,participants){
  const whole=stateOf(Store),clock=turnOf(whole),stored=whole.extensions?.v5?.brokenEscape?.byActorId?.[actor.id];
  const progress=stored?.turnId===clock.turnId?stored:null,d=draftFor(actor,progress,clock.turnId),section=node('section','workspace-broken-escape-actor');
  section.dataset.brokenEscapeActor=actor.id;section.append(node('h4','workspace-rubric','Brisé · '+actor.name));
  const currentActor=participants.find(row=>row.id===clock.actorId);
  section.append(node('p','workspace-muted','Round '+(clock.round||'—')+' · Tour de '+(currentActor?.name||'à établir')));
  const isTurn=clock.actorId===actor.id&&actor.zone==='active';
  if(!isTurn)section.append(node('p','workspace-muted',actor.zone==='active'?'Le Tour actuel appartient à '+(currentActor?.name||'un autre combattant')+'.':'Ce personnage n’est pas actif dans la rencontre.'));
  if(!progress?.fleeCommitted){
   const attestation=node('div','workspace-broken-attestation');
   attestation.append(node('strong','','Fait canonique de visibilité pour ce Tour'));
   selectField(attestation,'Le MJ confirme la visibilité envers les ennemis',d.attestValue===null?'':String(d.attestValue),'attestation',[['','À préciser'],['true','Oui, visible d’au moins un ennemi'],['false','Non, hors de vue de tous les ennemis']],value=>update(actor.id,d,{attestValue:value===null?null:value==='true'}));
   const attest=node('button','workspace-secondary','Enregistrer le fait pour ce Tour (sans Action ni déplacement)');attest.type='button';attest.dataset.brokenEscapeAttest=actor.id;attest.disabled=!isTurn||d.busy||typeof d.attestValue!=='boolean';
   attest.addEventListener('click',async()=>{if(attest.disabled)return;d.busy=true;d.error='';refresh();try{const result=await Store.confirmBrokenEscapeVisibility({actorId:actor.id,visibleToAnyEnemy:d.attestValue});if(result?.status!=='applied'){const code=result?.code||'';d.error=(code?code+' : ':'')+(result?.error||result?.needsInput?.map(row=>row.label||row.field).join(' ')||'Fait non enregistré.');}else{d.lastReceipt=result.receipt;d.baseRevision=Store.getLocalRevision?.()??null;d.error=d.attestValue?'Visibilité confirmée : cela ne satisfait ni Move (Flee) ni Sprint.':'Hors de vue de tous les ennemis confirmé pour ce Tour; aucune distance ni quota n’a été ajouté.';d.before=d.attestValue;d.after=d.attestValue;}}catch(error){d.error=error?.message||'Fait non enregistré.';}finally{d.busy=false;refresh();}});attestation.append(attest);
   attestation.append(node('p','workspace-muted','Cette attestation trace uniquement un fait. Elle ne déroge jamais à DIV-BROKEN-MIDTURN-01 et ne consomme aucune Action.'));
   section.append(attestation);
  }
  if(progress?.factsCommitted&&progress.visibleToAnyEnemy===false&&!progress.fleeCommitted){
   section.append(node('p','workspace-broken-status','Le MJ a confirmé que ce personnage était hors de vue de tous les ennemis : aucune fuite ni aucun Sprint n’est requis ce Tour. Hide reste facultatif.'));
   if(d.error)section.append(node('p','workspace-muted',d.error));
   appendReceipt(section,actor,whole,clock,d);
   appendHide(section,actor,d,isTurn);return section;
  }
  if(progress?.fleeCommitted&&progress.sprintCommitted){
   section.append(node('p','workspace-broken-status','Sprint enregistré pour ce Tour.'+(progress.visibleToAnyEnemy?' Le personnage reste visible d’au moins un ennemi; la sortie de vue est à obtenir.':' Le MJ a confirmé hors de vue de tous les ennemis.')));
   appendReceipt(section,actor,whole,clock,d);
   appendHide(section,actor,d,isTurn);return section;
  }
  if(progress?.fleeCommitted&&progress.visibleToAnyEnemy===false){
   section.append(node('p','workspace-broken-status','Flee enregistré et personnage hors de vue de tous les ennemis. Sprint n’est pas requis; Hide reste facultatif.'));
   appendReceipt(section,actor,whole,clock,d);
   appendHide(section,actor,d,isTurn);return section;
  }
  const required=progress?.fleeCommitted?'sprint':'flee';
  if(required==='sprint')section.append(node('p','workspace-broken-status','Move (Flee) enregistré; l’Action (Sprint) est obligatoire ce Tour.'));
  const controls=node('div','workspace-broken-escape-controls');
  const step=node('label','workspace-type','Étape obligatoire'),stepSelect=document.createElement('select');
  stepSelect.setAttribute('aria-label','Étape obligatoire');stepSelect.dataset.brokenEscapeActionSelect=actor.id;
  stepSelect.append(new Option(required==='flee'?'Move (Flee)':'Action (Sprint)',required));stepSelect.value=required;stepSelect.disabled=true;step.append(stepSelect);controls.append(step);
  controls.append(renderBrokenEscapeVisibilityControl({actor,value:d.before,onChange:value=>update(actor.id,d,{before:value}),key:'broken-escape'}));
  if(required==='flee'){
   const engage=selectField(controls,'Ennemis engagés avec ce personnage',d.engagement,'engagement',[
    ['','À préciser'],['none','Aucun ennemi engagé'],['selected','Un ou plusieurs ennemis engagés']
   ],value=>update(actor.id,d,{engagement:value,engaged:[],engagedConfirmed:false,freeAttacksResolved:false}));
   engage.dataset.brokenEscapeEngagement=actor.id;
   if(d.engagement==='selected'){
    const list=node('fieldset','workspace-broken-facts');list.dataset.brokenEscapeEngagedList=actor.id;list.append(node('legend','','Choisissez chaque ennemi engagé'));
    const others=participants.filter(p=>p.id!==actor.id&&p.zone==='active'&&participantCamp(p)!==participantCamp(actor));
    if(!others.length)list.append(node('p','workspace-field-error','Aucun autre combattant actif disponible pour confirmer un ennemi engagé.'));
    for(const other of others){
     const label=node('label','workspace-type',other.name),check=document.createElement('input');check.type='checkbox';check.checked=d.engaged.includes(other.id);
     check.setAttribute('aria-label','Ennemi engagé : '+other.name);check.dataset.brokenEscapeEngagedId=other.id;
     check.addEventListener('change',()=>update(actor.id,d,{engaged:check.checked?[...d.engaged,other.id]:d.engaged.filter(id=>id!==other.id),engagedConfirmed:false,freeAttacksResolved:false}));
     label.prepend(check);list.append(label);
    }
    controls.append(list);
    if(d.engaged.length){
     // Fuite engagée : les deux faits que le moteur exige (v5-broken-escape.js) ; chaque case se coche explicitement.
     const names=d.engaged.map(id=>participants.find(row=>row.id===id)?.name||id).join(', ');
     const free=Store.getFleeFreeAttacks?.(actor.id,d.engaged)||{playedIds:[],passedIds:[]};
     const attacks=node('fieldset','workspace-broken-facts');attacks.dataset.brokenEscapeFreeAttacks=actor.id;attacks.append(node('legend','','Attaques gratuites des adversaires engagés'));
     for(const id of d.engaged){
      const name=participants.find(row=>row.id===id)?.name||id,done=free.playedIds.includes(id)?'jouée':free.passedIds.includes(id)?'passée':'en attente',row=node('div','workspace-broken-row');
      row.append(node('strong','',name+' : '+done));
      const play=node('button','workspace-secondary','Jouer l’attaque gratuite');play.type='button';play.dataset.brokenEscapeFreeAttack=id;play.setAttribute('aria-label','Jouer l’attaque gratuite de '+name);play.disabled=!isTurn||done!=='en attente';
      play.addEventListener('click',()=>{if(!play.disabled)onPlayFreeAttack(id,actor.id);});
      const pass=node('button','workspace-secondary','Passer l’attaque gratuite');pass.type='button';pass.dataset.brokenEscapeFreeAttackPass=id;pass.setAttribute('aria-label','Passer l’attaque gratuite de '+name);pass.disabled=!isTurn||done!=='en attente';
      pass.addEventListener('click',async()=>{if(pass.disabled)return;try{await Store.passFleeFreeAttack(actor.id,id);d.error='';}catch(error){d.error=error?.message||'Attaque gratuite non passée.';}refresh();});
      const spentLabel=node('label','workspace-broken-check',name+' a dépensé son Élan'),spent=document.createElement('input');spent.type='checkbox';spent.checked=d.spentMomentum.includes(id);
      spent.setAttribute('aria-label',name+' a dépensé son Élan');spent.dataset.brokenEscapeSpentMomentum=id;
      spent.addEventListener('change',()=>update(actor.id,d,{spentMomentum:spent.checked?[...d.spentMomentum,id]:d.spentMomentum.filter(other=>other!==id)}));
      spentLabel.prepend(spent);row.append(play,pass,spentLabel);attacks.append(row);
     }
     attacks.append(node('p','workspace-muted','L’attaque gratuite ne prend ni l’Action ni l’Élan de l’adversaire. Cochez « a dépensé son Élan » pour celui qui a payé l’Élan d’une attaque ; « Attaques gratuites résolues » se coche seule quand tous ont joué ou passé.'));
     controls.append(attacks);
     const confirm=node('fieldset','workspace-broken-facts');confirm.dataset.brokenEscapeEngagedConfirm=actor.id;confirm.append(node('legend','','Fuite engagée'));
     const confirmField=(key,text,aria)=>{const label=node('label','workspace-type',text),check=document.createElement('input');check.type='checkbox';check.checked=d[key];
      check.setAttribute('aria-label',aria);check.dataset.brokenEscapeConfirm=key;check.addEventListener('change',()=>update(actor.id,d,{[key]:check.checked}));label.prepend(check);confirm.append(label);};
     confirmField('engagedConfirmed','Fuite engagée confirmée : le MJ confirme que '+actor.name+' fuit alors qu’il est engagé avec '+names+'.','Fuite engagée confirmée avec '+names);
     confirm.append(node('p','workspace-muted','Appliquer retire l’engagement ; chaque adversaire engagé gagne l’Élan (sauf En Bon Ordre) et '+actor.name+' gagne 1 Brisé par adversaire engagé (sauf Fuite !).'));
     confirmField('freeAttacksResolved','Attaques gratuites résolues : les attaques gratuites de '+names+' ont été jouées.','Attaques gratuites résolues pour '+names);
     controls.append(confirm);
    }
   }
   selectField(controls,'Déplacement Flee',d.mode,'move-mode',[['','À préciser'],['walk','Walk'],['run','Run']],value=>update(actor.id,d,{mode:value}));
  }
  selectField(controls,'Visibilité après cette étape',d.after===null?'':String(d.after),'visible-after',[
   ['','À préciser'],['true','Oui, visible d’au moins un ennemi'],['false','Non, hors de vue de tous les ennemis']
  ],value=>update(actor.id,d,{after:value===null?null:value==='true'}));
  // Audit 1.6 : saisies manuelles MJ pour un profil sans M ni Athlétisme (saisir une valeur confirme le fait).
  const manualField=(key,labelText)=>{const label=node('label','workspace-type',labelText),input=document.createElement('input');input.type='number';input.min='0';input.step='1';input.inputMode='numeric';input.value=d[key]??'';input.setAttribute('aria-label',labelText);input.dataset.brokenEscapeManual=key+':'+actor.id;input.dataset.focusKey='broken-escape-manual-'+key+'-'+actor.id;
   input.addEventListener('input',()=>update(actor.id,d,{[key]:input.value,[key+'Confirmed']:input.value!==''&&input.value!=null}));label.append(input);controls.append(label);};
  manualField('movement','Mouvement de base de la fiche (si absent) — saisi et confirmé par le MJ');
  if(required==='sprint')manualField('athleticsScore','Score d’Athlétisme (si compétence absente) — saisi et confirmé par le MJ');
  if(required==='sprint'){
   const label=node('label','workspace-type','Jet d’Athlétisme (d100)'),input=document.createElement('input');
   input.type='number';input.min='1';input.max='100';input.step='1';input.inputMode='numeric';input.value=d.roll;input.setAttribute('aria-label','Jet d’Athlétisme pour Sprint');
   input.dataset.brokenEscapeRoll=actor.id;input.dataset.focusKey='broken-escape-roll-'+actor.id;input.addEventListener('input',()=>update(actor.id,d,{roll:input.value,choice:null}));label.append(input);controls.append(label);
   section.append(node('p','workspace-muted','Athlétisme · Test Intermédiaire (+2 DR).'));
  }
  section.append(controls);
  const buttons=node('div','workspace-resolution-row'),calc=node('button','workspace-secondary','Calculer l’aperçu');calc.type='button';calc.dataset.brokenEscapeCalculate=actor.id;
  calc.disabled=!isTurn||d.busy;
  // Audit 1.7 : le changement de choix d'inversion relance l'aperçu (le <select> n'est plus un code mort).
  const compute=()=>{
   const facts=brokenEscapeFacts(d,required);
   const missing=required==='flee'?missingEngagedConfirmations(d):[];
   if(missing.length){d.preview=null;d.error='Cochez '+missing.join(' et ')+' pour calculer la fuite.';refresh();return;}
   // T10 : réponses aux questions du Test d'Athlétisme (séquelle de zone…) et Obstiné, dans les faits du Test.
   if(required==='sprint'&&Object.keys(d.conditionContext||{}).length)facts.conditionContext={...d.conditionContext};
   const input={actorId:actor.id,action:required,facts,...(required==='sprint'&&d.roll!==''?{roll:Number(d.roll)}:{}),...(d.choice?{choice:d.choice}:{})};
   try{d.preview=Store.previewBrokenEscape(input);d.error=d.preview.ready?'':d.preview.error||'Informations requises pour calculer.';}
   catch(error){d.preview=null;d.error=error?.message||'Aperçu impossible.';}refresh();
  };
  calc.addEventListener('click',compute);buttons.append(calc);
  const apply=node('button','workspace-primary',required==='flee'?'Appliquer Move (Flee)':'Appliquer Action (Sprint)');apply.type='button';apply.dataset.brokenEscapeApply=actor.id;
  const choiceMissing=d.preview?.test?.preview?.choiceRequired&&!d.choice;
  apply.disabled=!isTurn||d.busy||!d.preview?.ready||choiceMissing||d.preview.baseRevision!==Store.getLocalRevision?.();
  apply.addEventListener('click',async()=>{
   if(apply.disabled||d.busy)return;d.busy=true;d.error='';refresh();
   try{const result=await Store.applyBrokenEscape(d.preview);if(result?.status!=='applied')throw Error(result?.reason||result?.error||'Action non enregistrée.');
    d.lastReceipt=result.receipt;d.baseRevision=Store.getLocalRevision?.()??null;d.preview=null;d.roll='';d.choice=null;d.action=required==='flee'?'sprint':null;
   }catch(error){d.error=error?.message||'Action non enregistrée.';d.preview=null;}finally{d.busy=false;refresh();}
  });buttons.append(apply);section.append(buttons);previewBlock(section,d,required,actor.id,value=>{d.choice=value;drafts.set(actor.id,d);compute();});
  if(required==='sprint'){
   const set=next=>{d.conditionContext=next;d.preview=null;drafts.set(actor.id,d);calc.click();};
   const obstinate=renderObstinateChoice(actor,d.conditionContext?.preRollTalent,value=>{const next={...(d.conditionContext||{})};if(value==='strong-minded')next.preRollTalent=value;else delete next.preRollTalent;set(next);},{focusKey:'broken-sprint-pre-roll-talent',status:Store.getObstinateStatus?.(actor.id)});
   if(obstinate)section.append(obstinate);
   const rows=(d.preview&&!d.preview.ready?d.preview.needsInput||[]:[]).filter(row=>row&&typeof row==='object').map(row=>({...row,answerAt:''}));
   const questions=renderTestQuestions(rows,{root:d.conditionContext||{},onChange:set,subjectOf:()=>actor,title:'À préciser avant le Test d’Athlétisme',focusPrefix:'broken-sprint',answeredAt:['']});
   if(questions)section.append(questions);
  }
  if(d.error)section.append(node('p','workspace-field-error',d.error));
  appendReceipt(section,actor,whole,clock,d);
  return section;
 }
 return {render(participants=[],currentActorId=null){
  const actors=participants.filter(isBrokenActor);if(!actors.length)return null;
  const panel=node('section','workspace-card workspace-broken-escape');panel.dataset.brokenEscapePanel='';
  panel.append(node('h3','workspace-rubric','Brisé · fuite obligatoire'));
  panel.append(node('p','workspace-muted','Move (Flee), puis Action (Sprint) tant que le personnage reste visible d’au moins un ennemi. Le MJ confirme les faits; aucun déplacement spatial n’est inventé.'));
  actors.forEach(actor=>panel.append(renderActor(actor,participants)));return panel;
 }};
}

