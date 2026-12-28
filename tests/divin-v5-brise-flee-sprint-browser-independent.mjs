import {chooseBoolean, confirmationValue} from './helpers/confirmation.mjs';
import {attendre} from './helpers/attendre.mjs';
import { openU1Settings, closeU1Drawer, openU1Types } from './helpers/u1-drawer.mjs';
/** Recette indépendante Playwright pour Flee/Sprint Brisé: gestes visibles, preview, persistence et quatre vues. */
import assert from 'node:assert/strict';
import {mkdirSync,writeFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import { launchBrowser } from './helpers/browser.mjs';
import { createStaticServer, blockExternalNetwork } from './helpers/static-server.mjs';

const root=fileURLToPath(new URL('../',import.meta.url));
const output=process.env.DIVIN_BROKEN_ESCAPE_UI_OUTPUT||resolve(root,'tmp/divin/brise-flee-sprint-browser-independent');mkdirSync(output,{recursive:true});
const server=createStaticServer({ root, headers: { 'Cache-Control': 'no-store' } });
const receipt={passed:false,scope:'Brisé Flee/Sprint et Hide: gestes, aperçu pur, Test Athlétisme partagé, garde Action Hide, reçus, reload/Undo/Redo, vues desktop/mobile sombre/parchemin',checks:[],screenshots:[]};
const check=description=>receipt.checks.push(description);let browser,page,serverStarted=false;
const state=()=>page.evaluate(async()=>{const{Store}=await import('/js/main.js');await Store.whenIdle();const value=JSON.parse(Store.getFullJSON());delete value.exportedAt;return value;});
const ready=()=>page.waitForFunction(()=>document.querySelector('#app-content')?.style.display==='block');
const seed=()=>page.evaluate(async()=>{
 const{Store}=await import('/js/main.js');
 const person=(id,camp,initiative,states=[])=>({id,name:id==='priest'?'Prêtresse':'Adversaire',kind:'PJ',camp,zone:'active',initiative,hp:20,maxHp:30,
  caracs:{CC:45,CT:40,F:30,E:30,I:40,Ag:40,Dex:40,Int:50,FM:50,Soc:60,M:4},armor:{head:0,body:0,arms:0,legs:0},states,traits:[],equipment:[],talents:[],prayers:[],
  skills:[{id:'skill-athletics',name:'Athlétisme',carac:'Ag',status:'resolved',total:60},{id:'skill-stealth',name:'Discrétion',carac:'Ag',status:'resolved',total:55}],actions:[{id:'blade',type:'attack',base:45,damage:3}],extensions:{v5:{divine:{sin:0}}}});
 await Store.loadFromJSON({schemaVersion:3,reserve:[],combat:{round:1,currentActorId:'priest',order:['priest','enemy'],participants:[person('priest','pj',60,[{id:'qa-broken',key:'brise',name:'Brisé',level:1,source:{type:'browser-fixture'}}]),person('enemy','ennemi',30)]},diceLines:[],log:[],extensions:{v5:{turnIndex:1,combatId:'qa-broken-browser'}}});
});
const actorPanel=()=>page.locator('[data-broken-escape-actor="priest"]');
const choose=async(group,label,value)=>group.getByLabel(label,{exact:true}).selectOption(value);
const view=async(width,theme)=>{
 await page.setViewportSize({width,height:width===390?844:900});await closeU1Drawer(page);await page.evaluate(value=>document.documentElement.dataset.theme=value,theme);
 await page.waitForTimeout(80);assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),`${width}/${theme}: aucun débordement horizontal`);
 const file=`broken-escape-${width}-${theme}.png`;await page.screenshot({path:resolve(output,file),fullPage:true});receipt.screenshots.push(file);
};
try{
 await new Promise(done=>server.listen(0,'127.0.0.1',done));serverStarted=true;
 browser=await launchBrowser();
 const context=await browser.newContext({serviceWorkers:'block',viewport:{width:1440,height:900}});await blockExternalNetwork(context, server);
 page=await context.newPage();page.setDefaultTimeout(8000);const errors=[];page.on('pageerror',error=>errors.push(error.message));
 await page.goto(`http://127.0.0.1:${server.address().port}/`,{waitUntil:'domcontentloaded'});await ready();await seed();await page.getByRole('tab',{name:'Jouer',exact:true}).click();await closeU1Drawer(page);
 const panel=page.locator('[data-broken-escape-panel]');await panel.waitFor({state:'visible'});let actor=actorPanel();
 await choose(actor,'Visibilité par rapport aux ennemis','true');await choose(actor,'Ennemis engagés avec ce personnage','none');await choose(actor,'Déplacement Flee','walk');await choose(actor,'Visibilité après cette étape','true');
 await actor.getByRole('button',{name:'Calculer l’aperçu',exact:true}).click();
 let preview=actor.locator('[data-broken-escape-preview="priest"]');await preview.waitFor({state:'visible'});await assert.doesNotReject(async()=>assert.match(await preview.innerText(),/Aperçu : aucun effet appliqué/));assert.match(await preview.innerText(),/Move \(Flee\)/);assert.match(await preview.innerText(),/Move \(Flee\) : 8 mètres de jeu/);
 const before=await state();assert.equal((before.extensions?.v5?.actionLedger?.quotaUsage||[]).length,0,'Calculer reste pur et ne débite pas le Move');assert.equal(before.combat.participants.find(row=>row.id==='priest').states.find(row=>row.key==='brise').level,1);
 for(const [width,theme] of [[1440,'dark'],[1440,'light'],[390,'dark'],[390,'light']])await view(width,theme);
 await actor.getByRole('button',{name:'Appliquer Move (Flee)',exact:true}).click();
 await attendre(page,async()=>{const{Store}=await import('/js/main.js');await Store.whenIdle();return (JSON.parse(Store.getFullJSON()).extensions?.v5?.brokenEscape?.receipts||[]).some(row=>row.actorId==='priest'&&row.action==='flee');});
 let after=await state();assert.equal(after.combat.participants.find(row=>row.id==='priest').states.find(row=>row.key==='brise').level,1,'la fuite ne crée ni ne retire Brisé');assert.ok(after.extensions.v5.actionLedger.quotaUsage.some(row=>row.actorId==='priest'&&row.quotaId==='system:turn-move'&&row.used===1));
 check('Le geste Calculer présente Move(Flee) et la distance; l’aperçu n’écrit rien. Appliquer enregistre une fois le Move et son reçu.');
 actor=actorPanel();await choose(actor,'Visibilité par rapport aux ennemis','true');await choose(actor,'Visibilité après cette étape','false');await actor.getByLabel('Jet d’Athlétisme pour Sprint',{exact:true}).fill('23');
 await actor.getByRole('button',{name:'Calculer l’aperçu',exact:true}).click();preview=actor.locator('[data-broken-escape-preview="priest"]');await preview.waitFor({state:'visible'});
 let sprintText=await preview.innerText();assert.match(sprintText,/Aperçu : aucun effet appliqué/);assert.match(sprintText,/Athlétisme 60/);assert.match(sprintText,/6 DR/);assert.match(sprintText,/Sprint supplémentaire : 22 mètres; total : 30 mètres de jeu\./);
 assert.match(await actor.innerText(),/Round 1 · Tour de Prêtresse/,'l’en-tête de Tour est lisible et ne montre pas la clé interne');assert.doesNotMatch(await actor.innerText(),/qa-broken-browser|DIV-03|moteur partagé|Aperçu pur/i,'aucune clé ou jargon interne ne fuit dans le panneau');
 const beforeSprint=await state();assert.equal(beforeSprint.extensions.v5.actionLedger.quotaUsage.filter(row=>row.actorId==='priest'&&row.quotaId==='system:turn-action'&&row.used>0).length,0,'Sprint aperçu ne dépense pas encore Action');
 for(const [width,theme] of [[1440,'dark'],[1440,'light'],[390,'dark'],[390,'light']])await view(width,theme);
 await actor.getByRole('button',{name:'Appliquer Action (Sprint)',exact:true}).click();
 await attendre(page,async()=>{const{Store}=await import('/js/main.js');await Store.whenIdle();return (JSON.parse(Store.getFullJSON()).extensions?.v5?.brokenEscape?.receipts||[]).some(row=>row.actorId==='priest'&&row.action==='sprint');});
 after=await state();const receipts=after.extensions.v5.brokenEscape.receipts.filter(row=>row.actorId==='priest');assert.equal(receipts.filter(row=>row.action==='flee').length,1);assert.equal(receipts.filter(row=>row.action==='sprint').length,1);
 assert.ok(after.extensions.v5.actionLedger.quotaUsage.some(row=>row.actorId==='priest'&&row.quotaId==='system:turn-action'&&row.used===1));assert.match(await actorPanel().innerText(),/Sortie de vue confirmée|hors de vue/i);
 check('Le geste Sprint appelle le Test V5 Athlétisme +2, affiche Move et Sprint séparés; Appliquer conserve un reçu d100 et une Action.');
 const committed=JSON.stringify(receipts);
 await page.locator('#btn-undo').click();await attendre(page,async()=>{const{Store}=await import('/js/main.js');await Store.whenIdle();return !(JSON.parse(Store.getFullJSON()).extensions?.v5?.brokenEscape?.receipts||[]).some(row=>row.actorId==='priest'&&row.action==='sprint');});
 after=await state();assert.equal(after.extensions.v5.actionLedger.quotaUsage.some(row=>row.actorId==='priest'&&row.quotaId==='system:turn-action'&&row.used===1),false,'Undo restitue aussi le quota Action');
 await page.locator('#btn-menu').click();await page.locator('#btn-redo').click();await attendre(page,async()=>{const{Store}=await import('/js/main.js');await Store.whenIdle();return (JSON.parse(Store.getFullJSON()).extensions?.v5?.brokenEscape?.receipts||[]).some(row=>row.actorId==='priest'&&row.action==='sprint');});
 after=await state();assert.equal(JSON.stringify(after.extensions.v5.brokenEscape.receipts.filter(row=>row.actorId==='priest')),committed,'Redo restaure les mêmes reçus sémantiques');assert.equal(after.extensions.v5.actionLedger.quotaUsage.filter(row=>row.actorId==='priest'&&row.quotaId==='system:turn-action'&&row.used===1).length,1);
 await page.reload({waitUntil:'domcontentloaded'});await ready();after=await state();assert.equal(JSON.stringify(after.extensions.v5.brokenEscape.receipts.filter(row=>row.actorId==='priest')),committed,'reload restaure les reçus après Redo');
 check('Les gestes UI Undo/Redo retirent et restaurent ensemble dépense/reçu Sprint; le reload restaure le résultat de Redo.');

 await page.getByRole('tab',{name:'Jouer',exact:true}).click();await closeU1Drawer(page);actor=actorPanel();await actor.locator('[data-broken-escape-hide-skill="priest"]').selectOption('skill-stealth');await actor.locator('[data-broken-escape-prepare-hide="priest"]').click();
 const resolution=page.locator('.workspace-play-grid');await resolution.waitFor({state:'visible'}); await openU1Settings(resolution); const hideActionField=resolution.locator('[data-focus-key="actor-isAction"]');await resolution.locator('.workspace-v5-context-details').evaluateAll(els=>els.forEach(el=>{el.open=true;}));const hideActionCount=await hideActionField.count();receipt.hideActionClassification=hideActionCount?{present:true,value:await confirmationValue(hideActionField),disabled:await hideActionField.isDisabled()}:{present:false};receipt.hideActionClassification.message=await resolution.innerText();assert.match(receipt.hideActionClassification.message,/Le Test consomme l’Action du Tour\s*:\s*Oui\s*\(Hide facultatif\)/i,'Le coût Action connu de Hide doit être expliqué à l’écran.');assert.ok(!receipt.hideActionClassification.present||(receipt.hideActionClassification.value==='true'&&receipt.hideActionClassification.disabled),'Hide a un coût Action connu: le champ ne peut pas être reclassé Test libre.');await chooseBoolean(resolution.locator('[data-broken-escape-visibility="resolution"]'),'false');await closeU1Drawer(page);await resolution.locator('[data-roll-input="attack"]').fill('23');
 await page.evaluate(async()=>{const{Store}=await import('/js/main.js');const original=Store.previewResolution.bind(Store);window.__brokenHidePreviewInput=null;window.__brokenHidePreviewOutput=null;Store.previewResolution=input=>{window.__brokenHidePreviewInput=structuredClone(input);const result=original(input);window.__brokenHidePreviewOutput={ready:result.ready,status:result.status,error:result.error,unresolved:result.unresolved};return result;};});
 const hideBefore=await state();await resolution.getByRole('button',{name:'Calculer',exact:true}).click();await page.waitForFunction(()=>window.__brokenHidePreviewOutput!==null||Boolean(document.querySelector('.workspace-resolution [role="alert"]')));
 const hideEvidence=await page.evaluate(()=>({input:window.__brokenHidePreviewInput,preview:window.__brokenHidePreviewOutput,alerts:[...document.querySelectorAll('.workspace-resolution [role="alert"]')].map(node=>node.innerText),pills:[...document.querySelectorAll('.workspace-resolution .workspace-outcome')].map(node=>node.innerText),apply:[...document.querySelectorAll('.workspace-resolution [data-focus-key="apply"]')].map(node=>({disabled:node.disabled,label:node.innerText}))}));receipt.hideAfterSprint={input:hideEvidence.input,context:hideEvidence.input?.v5?.context,preview:hideEvidence.preview,alerts:hideEvidence.alerts,pills:hideEvidence.pills,apply:hideEvidence.apply,storeUnchanged:JSON.stringify(await state())===JSON.stringify(hideBefore)}; // Refus précoce d'une Action ordinaire Brisé: le renderer doit présenter le fait manquant / refus, sans inventer de Test.
 /* G1-a : les actions préparées sont dans la barre du bas, plus en puces dans la résolution. */await page.locator('.workspace-action-bar [data-bar-action="prepared-blade"]').click();
 const visibilityCases=[];
 for(const [name,value] of [['missing',''],['visible','true']]){
  await openU1Settings(resolution);await chooseBoolean(resolution.locator('[data-broken-escape-visibility="resolution"]'),value);await closeU1Drawer(page);
  await resolution.locator('[data-roll-input="attack"]').fill('23');
  await page.evaluate(()=>{window.__brokenHidePreviewInput=null;window.__brokenHidePreviewOutput=null;});
  const beforeOrdinary=await state();await resolution.getByRole('button',{name:'Calculer',exact:true}).click();
  await page.waitForFunction(()=>window.__brokenHidePreviewOutput!==null||Boolean(document.querySelector('.workspace-resolution [role="alert"]')));
  const outputEvidence=await page.evaluate(()=>({input:window.__brokenHidePreviewInput,preview:window.__brokenHidePreviewOutput,live:document.querySelector('.workspace-result-live')?.innerText||'',alerts:[...document.querySelectorAll('.workspace-resolution [role="alert"]')].map(node=>node.innerText),pills:[...document.querySelectorAll('.workspace-resolution .workspace-outcome')].map(node=>node.innerText),apply:[...document.querySelectorAll('.workspace-resolution [data-focus-key="apply"]')].map(node=>({disabled:node.disabled,label:node.innerText}))}));
  visibilityCases.push({name,input:outputEvidence.input,preview:outputEvidence.preview,live:outputEvidence.live,alerts:outputEvidence.alerts,pills:outputEvidence.pills,apply:outputEvidence.apply,storeUnchanged:JSON.stringify(await state())===JSON.stringify(beforeOrdinary)});
 }
 receipt.ordinaryVisibilityRefusal=visibilityCases; const beforeCancel=await state();await resolution.getByRole('button',{name:'Annuler le résultat calculé'}).click();await page.waitForFunction(()=>!document.querySelector('.workspace-resolution [role="alert"]')&&!document.querySelector('.workspace-resolution .workspace-outcome'));assert.equal(await resolution.locator('[data-focus-key="apply"]').isDisabled(),true,'sans aperçu le bouton Appliquer reste désactivé');
 receipt.cancelBlockedPreview={stateUnchanged:JSON.stringify(await state())===JSON.stringify(beforeCancel),alerts:await resolution.locator('[role=alert]').allInnerTexts(),pills:await resolution.locator('.workspace-outcome').allInnerTexts()};
 assert.equal(receipt.cancelBlockedPreview.stateUnchanged,true,'Annuler un refus ne mute pas le Store.');assert.deepEqual(receipt.cancelBlockedPreview.alerts,[],'Annuler retire le message de refus.');assert.deepEqual(receipt.cancelBlockedPreview.pills,[]);
 check('Une attaque ordinaire Brisé avec visibilité absente ou visible reçoit un refus accessible; aucun résultat de Test fictif, aucune application et aucune mutation.');
 // Le choix Action/Test libre doit être explicite pour une compétence Brisé après Sprint.
 await openU1Settings(resolution);await chooseBoolean(resolution.locator('[data-broken-escape-visibility="resolution"]'),'false');await closeU1Drawer(page);
 await openU1Types(resolution);await resolution.locator('[data-focus-key="action-type"]').selectOption('skill');await openU1Settings(resolution);await resolution.locator('.workspace-v5-context-details').first().evaluate(el=>{el.open=true;});
 const skillActionField=resolution.locator('[data-focus-key="actor-isAction"]');receipt.hideToSkillClassification={present:await skillActionField.count()===1,disabled:await skillActionField.isDisabled(),value:await confirmationValue(skillActionField)};assert.equal(receipt.hideToSkillClassification.present,true,'Après Hide puis blade → Compétence, le choix de classification doit réapparaître.');assert.equal(receipt.hideToSkillClassification.disabled,false,'Une compétence générique doit laisser choisir Action/Test libre.');assert.equal(receipt.hideToSkillClassification.value,'','Une compétence générique non classée reste à préciser.');
 await chooseBoolean(resolution.locator('[data-focus-key="actor-runningOrHiding"]'),'false');await closeU1Drawer(page);
 await resolution.locator('[data-roll-input="attack"]').fill('23');
 async function captureSkillClassification(value){
  if(value!==null){await openU1Settings(resolution);await resolution.locator('.workspace-v5-context-details').first().evaluate(el=>{el.open=true;});await chooseBoolean(resolution.locator('[data-focus-key="actor-isAction"]'),value);await closeU1Drawer(page);}
  await page.evaluate(()=>{window.__brokenHidePreviewInput=null;window.__brokenHidePreviewOutput=null;});
  const beforeSkill=await state();await resolution.getByRole('button',{name:'Calculer',exact:true}).click();await page.waitForFunction(()=>window.__brokenHidePreviewOutput!==null||Boolean(document.querySelector('.workspace-resolution [role="alert"]')));
  const evidence=await page.evaluate(()=>({input:window.__brokenHidePreviewInput,preview:window.__brokenHidePreviewOutput,context:window.__brokenHidePreviewInput?.v5?.context,live:document.querySelector('.workspace-result-live')?.innerText||'',alerts:[...document.querySelectorAll('.workspace-resolution [role="alert"]')].map(node=>node.innerText),pills:[...document.querySelectorAll('.workspace-resolution .workspace-outcome')].map(node=>node.innerText),apply:[...document.querySelectorAll('.workspace-resolution [data-focus-key="apply"]')].map(node=>({disabled:node.disabled,label:node.innerText}))}));
  return {...evidence,storeUnchanged:JSON.stringify(await state())===JSON.stringify(beforeSkill)};
 }
 const unknownSkill=await captureSkillClassification(null),actionSkill=await captureSkillClassification('true'),freeSkill=await captureSkillClassification('false');
 receipt.genericSkillAfterSprint={unknown:unknownSkill,action:actionSkill,free:freeSkill};
 assert.equal(unknownSkill.preview?.ready,false,'Test Compétence inconnu doit demander Action ou Test libre.');assert.ok(unknownSkill.alerts.some(text=>/Action|Test|préciser/i.test(text)),'La demande de classification est accessible.');assert.deepEqual(unknownSkill.pills,[],'Aucun résultat fictif pour la classification inconnue.');assert.ok(unknownSkill.apply.length===0||unknownSkill.apply.every(button=>button.disabled),'Classification inconnue non applicable.');assert.equal(unknownSkill.storeUnchanged,true);
 assert.equal(actionSkill.context?.isAction,true);assert.equal(actionSkill.preview?.ready,false,'Après Sprint, Action=true est bloquée par quota.');assert.ok(actionSkill.alerts.some(text=>/quota Action/i.test(text)),'Le refus quota Action est visible.');assert.deepEqual(actionSkill.pills,[]);assert.ok(actionSkill.apply.length===0||actionSkill.apply.every(button=>button.disabled));assert.equal(actionSkill.storeUnchanged,true);
 assert.equal(freeSkill.context?.isAction,false);assert.equal(freeSkill.preview?.ready,true,'Action=false reste un Test libre possible après Sprint.');assert.ok(freeSkill.apply.some(button=>!button.disabled),'Le Test libre reste confirmable.');assert.equal(freeSkill.storeUnchanged,true,'Le preview du Test libre ne consomme rien.'); for(const row of visibilityCases){assert.equal(row.preview?.ready,false,`${row.name}: la garde Store refuse l’Action`);assert.equal(row.storeUnchanged,true,`${row.name}: preview refusé sans mutation`);assert.ok(row.alerts.some(text=>/visibilit|Bris/i.test(text)),`${row.name}: refus de visibilité accessible via role=alert`);assert.deepEqual(row.pills,[],`${row.name}: aucun résultat Réussite/Échec inventé`);assert.ok(row.apply.length===0||row.apply.every(button=>button.disabled),`${row.name}: aucune application disponible`);} check('Le geste Préparer Hide puis Calculer transmet les marqueurs actionnels et reçoit le blocage quota après Sprint, sans afficher un Test calculé ni muter l’état.');
 assert.equal(receipt.hideAfterSprint.context?.isAction,true,'Hide doit être transmis comme Action au Test partagé.');assert.equal(receipt.hideAfterSprint.context?.runningOrHiding,true,'Hide doit transmettre le contexte runningOrHiding au Test partagé.');assert.equal(receipt.hideAfterSprint.context?.involvesMovement,false,'Hide ne doit pas être classé comme déplacement.');assert.equal(receipt.hideAfterSprint.preview?.ready,false,'Après Sprint, le quota Action doit bloquer le Test Hide.');assert.equal(receipt.hideAfterSprint.storeUnchanged,true,'Le preview Hide bloqué ne doit muter ni état ni reçus.');
 assert.ok(receipt.hideAfterSprint.alerts.some(text=>/quota Action/i.test(text)),'Hide bloqué doit afficher le motif quota dans un message accessible.');assert.equal(receipt.hideAfterSprint.pills.length,0,'Hide bloqué ne doit pas afficher de résultat de Test.');assert.ok(receipt.hideAfterSprint.apply.length===0||receipt.hideAfterSprint.apply.every(button=>button.disabled),'Hide bloqué ne doit pas être applicable.'); assert.deepEqual(errors,[],'aucune erreur JS pendant les gestes');receipt.passed=true;
}catch(error){receipt.error=error.stack;if(page)await page.screenshot({path:resolve(output,'failure.png'),fullPage:true}).catch(()=>{});throw error;
}finally{receipt.completedAt=new Date().toISOString();writeFileSync(resolve(output,'receipt.json'),JSON.stringify(receipt,null,2)+'\n');await browser?.close();if(serverStarted)await new Promise(done=>server.close(done));}
console.log(JSON.stringify(receipt));
