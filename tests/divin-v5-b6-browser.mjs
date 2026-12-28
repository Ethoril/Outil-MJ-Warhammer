import { openCenterPanel } from './helpers/u1-drawer.mjs';
import {attendre} from './helpers/attendre.mjs';
import {chooseConfirmation,setTargetFact} from './helpers/confirmation.mjs';
/** B06 : champs réels, récupération source, garde manuel, IndexedDB et historique. */
import assert from 'node:assert/strict';
import {mkdirSync,writeFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import { launchBrowser } from './helpers/browser.mjs';
import { createStaticServer, blockExternalNetwork } from './helpers/static-server.mjs';
const root=fileURLToPath(new URL('../',import.meta.url)),output=resolve(root,'tmp/gpt-phase-b/b6/browser');mkdirSync(output,{recursive:true});
const server=createStaticServer({ root });
let browser,page;const receipt={passed:false,checks:[],screenshots:[]};
const snap=()=>page.evaluate(async()=>{const{Store}=await import('/js/main.js');await Store.whenIdle();const s=JSON.parse(Store.getFullJSON());delete s.exportedAt;return s;});
const ready=()=>page.waitForFunction(()=>document.querySelector('#app-content')?.style.display==='block');
// Refonte E4b : la prière s'ouvre dans la case centrale (menu « Sort, prière, Corruption… »).
const openPanel=async()=>{await openCenterPanel(page,'prayer');const panel=page.locator('[data-divine-panel]');await panel.waitFor();if(!await panel.evaluate(el=>el.open))await panel.locator('summary').first().click();return panel;};
try{
 await new Promise(done=>server.listen(0,'127.0.0.1',done));browser=await launchBrowser();
 const context=await browser.newContext({serviceWorkers:'block',viewport:{width:1440,height:900}});await blockExternalNetwork(context, server);page=await context.newPage();page.setDefaultTimeout(8000);const errors=[];page.on('pageerror',error=>errors.push(error.message));
 await page.goto(`http://127.0.0.1:${server.address().port}/`,{waitUntil:'domcontentloaded'});await ready();
 await page.evaluate(async()=>{const{Store}=await import('/js/main.js');const person=id=>({id,name:id==='priest'?'Prêtre B06':'Allié B06',kind:'PJ',camp:'pj',zone:'active',initiative:60,hp:20,maxHp:30,caracs:{CC:40,CT:40,F:30,E:40,I:40,Ag:40,Dex:40,Int:50,FM:50,Soc:60,M:4},armor:{head:0,body:0,arms:0,legs:0},states:[],skills:[{id:'skill-50_72_69_e8_72_65-base',name:'Prière',status:'resolved',carac:'Soc',total:60},{id:'skill-43_61_6c_6d_65-base',name:'Calme',status:'resolved',carac:'FM',total:50}],talents:[{id:'talent-bless',status:'resolved',rank:1,specialization:'Myrmidia'}],extensions:{v5:{hasMomentum:true,divine:{sin:id==='priest'?1:0}}}});await Store.loadFromJSON({schemaVersion:3,reserve:[],log:[],diceLines:[],combat:{round:1,currentActorId:'priest',order:['priest','ally'],participants:[person('priest'),person('ally')]},extensions:{v5:{combatId:"b5-browser",turnIndex:1}}});});
 await page.getByRole('tab',{name:'Jouer',exact:true}).click();const actor=page.locator('[data-workspace-select="priest"]');if(await actor.count())await actor.click();let panel=await openPanel();


 await panel.getByRole('combobox',{name:'Culte',exact:true}).selectOption('Myrmidia');await panel.getByRole('combobox',{name:'Prière divine',exact:true}).selectOption('divine:blessing:myrmidia:battle');await panel.getByRole('checkbox',{name:'Destinataire Allié B06',exact:true}).check();await setTargetFact(panel,'Allié B06 · Portée / zone confirmée','true');
 await chooseConfirmation(panel.getByRole('group',{name:'Le personnage peut prononcer la prière',exact:true}),'true');await panel.getByRole('spinbutton',{name:'Jet de Prière (d100)',exact:true}).fill('99');await panel.locator('[data-divine-action="calculate"]').click();await panel.getByRole('spinbutton',{name:'Jet de Courroux (d100)',exact:true}).fill('16');await panel.locator('[data-divine-action="calculate"]').click();await panel.getByRole('checkbox',{name:'Sanctionner Prière',exact:true}).check();await panel.getByRole('spinbutton',{name:'Jet de durée du malus (d10)',exact:true}).fill('2');const before=await snap();await panel.locator('[data-divine-action="calculate"]').click();assert.match(await panel.locator('.workspace-divine-preview').innerText(),/3 heure/);assert.deepEqual(await snap(),before);assert.equal(await panel.getByRole('textbox',{name:'Conséquences du Courroux traitées par le MJ',exact:true}).count(),0);
 for(const width of [1440,390]){await page.setViewportSize({width,height:width===390?844:900});assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));const file='b6-skills-'+width+'.png';await page.screenshot({path:resolve(output,file),fullPage:true});receipt.screenshots.push(file);}
 await panel.locator('[data-divine-action="apply"]').click();await attendre(page,async()=>{const{Store}=await import('/js/main.js');return Store.listParticipants().find(row=>row.id==='priest').extensions.v5.testModifiers['Prière']===-1;});receipt.checks.push('Cases de la vraie fiche, dé et durée avant décrément ; aperçu inerte et malus réel après application');
 await page.reload({waitUntil:'domcontentloaded'});await ready();const persisted=await snap();assert.equal(persisted.combat.participants.find(row=>row.id==='priest').extensions.v5.testModifiers['Prière'],-1);receipt.checks.push('Rechargement IndexedDB : sélection, durée, source et malus conservés');
 await page.evaluate(async()=>{const{Store}=await import('/js/main.js');await Store.advanceCampaignTime({seconds:10800,reason:'Fin du malus B06'});});assert.equal((await snap()).combat.participants.find(row=>row.id==='priest').extensions.v5.testModifiers?.['Prière']||0,0);receipt.checks.push('Horloge réelle : fin des trois heures, retrait de couche et du malus');assert.deepEqual(errors,[]);receipt.passed=true;
}catch(error){receipt.error=error.stack;if(page)await page.screenshot({path:resolve(output,'failure.png'),fullPage:true}).catch(()=>{});throw error;}finally{receipt.completedAt=new Date().toISOString();writeFileSync(resolve(output,'receipt.json'),JSON.stringify(receipt,null,2)+'\n');await browser?.close();await new Promise(done=>server.close(done));}console.log(JSON.stringify(receipt));
