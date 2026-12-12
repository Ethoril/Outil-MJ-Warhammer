import test from 'node:test';
import assert from 'node:assert/strict';
import { fixture, priest, snap, input, BATTLE } from '../../helpers/divin-b5-fixture.mjs';

// Cas 2.2 de l'audit : après une confiscation (wrath:111-115), si l'inventaire du personnage
// a changé, `restituteForPenance` bloque définitivement la clôture de la pénitence.
// Une option d'arbitrage MJ explicite doit permettre de restituer l'objet magique
// dans l'inventaire actuel, sans écraser les autres possessions.

const armor={head:0,body:0,rightArm:0,leftArm:0,rightLeg:0,leftLeg:0};
const item=(id,kind='weapon')=>({id,baseId:'custom-'+id,name:id,kind,category:'Base',keywords:[],locations:kind==='armour'?['body']:[],ap:kind==='armour'?2:null,layer:'rigid',damage:4,custom:true});
const ledger=s=>priest(s).extensions.v5.divineConfiscations||[];
const penances=s=>priest(s).extensions.v5.divinePenances||[];

async function setup(){
  const ctx=await fixture(2);
  await ctx.store.updateParticipant('priest',{equipment:[item('sword'),item('mail','armour'),item('coat','trapping')],actions:[{id:'sword-action',type:'attack',attr:'CC',base:40,damage:4,note:'sword',extensions:{fiche:{equipmentId:'sword'}}}],armor:{...armor,body:2},armorLocations:{...armor,body:2}});
  const p=ctx.store.previewDivineExecution(BATTLE,input(91,{executionId:'l8-2-2-confiscation',wrathInventoryConfirmed:true,wrathMagicalItemIds:['sword','mail'],wrathRetainedArmor:armor}));
  assert.equal(p.ready,true,p.error);
  await ctx.store.applyDivineExecution(BATTLE,{preview:p});
  assert.equal(ledger(ctx.store).length,1);
  await ctx.store.createDivinePenance('priest',{cult:'Myrmidia',text:'Mission L8',reason:'Choix MJ'});
  return ctx;
}

test('2.2 — inventaire changé pendant la retenue : l’arbitrage MJ restitue l’objet dans l’inventaire actuel',async()=>{
  const{store}=await setup();
  const id=penances(store)[0].id;
  // Le personnage obtient un nouvel objet pendant la retenue.
  await store.updateParticipant('priest',{equipment:[item('new')]});
  // Sans arbitrage, la clôture reste refusée (comportement d’origine conservé).
  await assert.rejects(()=>store.completeDivinePenance('priest',id,{reason:'Mission accomplie',confiscationId:ledger(store)[0].id,restoreItemId:'sword'}),/inventaire|changé|arbitrage/i);
  assert.equal(penances(store)[0].status,'open');
  // Avec l’arbitrage MJ explicite, la pénitence se clôture et l’objet est rendu
  // dans l’inventaire actuel, sans écraser les autres possessions.
  const r=await store.completeDivinePenance('priest',id,{reason:'Mission accomplie',confiscationId:ledger(store)[0].id,restoreItemId:'sword',gmArbitration:true});
  assert.equal(r.ok,true,r.error);
  assert.equal(penances(store)[0].status,'completed');
  assert.deepEqual(priest(store).equipment.map(x=>x.id).sort(),['new','sword']);
  assert.ok(priest(store).actions.some(row=>row.id==='sword-action'),'l’Action liée à l’objet rendu est restituée');
  assert.equal(ledger(store)[0].items.find(x=>x.itemId==='sword').status,'returned');
  assert.equal(ledger(store)[0].items.find(x=>x.itemId==='mail').status,'held');
  // L’état reste cohérent après finalisation (gardes) et rechargement.
  const reload=snap(store);
  assert.equal(ledger({getFullJSON:()=>JSON.stringify(reload)})[0].items.find(x=>x.itemId==='sword').status,'returned');
});

test('2.2 — une restitution ordinaire après arbitrage préserve l’objet acquis', async () => {
  const { store } = await setup();
  const confiscationId = ledger(store)[0].id;
  await store.updateParticipant('priest', { equipment: [item('new')] });
  await store.completeDivinePenance('priest', penances(store)[0].id, {
    reason: 'Mission accomplie', confiscationId, restoreItemId: 'sword', gmArbitration: true
  });
  await store.createDivinePenance('priest', { cult: 'Myrmidia', text: 'Deuxième mission', reason: 'Choix MJ' });
  await store.completeDivinePenance('priest', penances(store).find(row => row.status === 'open').id, {
    reason: 'Deuxième mission accomplie', confiscationId, restoreItemId: 'mail'
  });
  assert.deepEqual(priest(store).equipment.map(row => row.id).sort(), ['mail', 'new', 'sword']);
});
