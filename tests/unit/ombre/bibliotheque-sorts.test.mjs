import test from 'node:test';
import assert from 'node:assert/strict';
import { propositionSort, detailSort, inscrireSort } from '../../../ombre/bibliotheque-sorts.js';
import { SORTS } from '../../../ombre/donnees/sorts.js';

const brise = SORTS.find(s => s.id === 'air-brise');
const coussin = SORTS.find(s => s.id === 'phi-air-coussin-d-air');
const pj = { id:'alba', kind:'PJ', nom:'Alba', magie:{puissance:1,sorts:[{id:brise.id,rang:0}]},
  suivi:{ reserveSorts:{ [brise.id]:0 }, sortsRetires:{[coussin.id]:1}, corruption:2 } };
const proposer = (p,sort=coussin) => propositionSort(p,sort,SORTS,()=>null);
test('Inscrire depuis la bibliothèque préserve les dépenses et retrouve le solde d’un sort retiré', () => {
  const prop = proposer(pj);
  assert.deepEqual(prop.erreurs,[]);
  assert.deepEqual(prop.changements.suivi.reserveSorts,{[brise.id]:0,[coussin.id]:1});
  assert.equal(prop.changements.suivi.corruption,2);
  assert.equal(proposer({...pj,magie:{puissance:0,sorts:[]},suivi:null}).erreurs.length,0);
});
test('Refus du doublon, ancien rang discordant, réserve partielle et données incomplètes', () => {
  assert.match(proposer(pj,brise).erreurs.join(' '), /déjà/);
  for (const suivi of [[], {reserveSorts:{}}, {reserveSorts:[]}, {sortsRetires:[]}]) {
    assert.ok(proposer({...pj,suivi}).erreurs.length);
  }
  for (const magie of [null,{puissance:1},{puissance:null,sorts:[]},{puissance:1,sorts:[{id:brise.id,rang:1}]}]) {
    assert.ok(proposer({...pj,magie,suivi:null}).erreurs.length);
  }
  assert.ok(proposer(pj,SORTS.find(s=>s.rang>1)).erreurs.length);
});
test('Détail réservé aux PJ, motifs lisibles et pas d’inscription en scène', () => {
  const reserve = {profils:[{id:'a',kind:'CREATURE',nom:'Intrus'}]};
  const html = () => detailSort({reserve},coussin,SORTS,()=>null,false);
  assert.doesNotMatch(html(), /Intrus/);
  assert.match(html(),/Aucun PJ/);
  reserve.profils.push(pj,{...pj,id:'bis',magie:null,nom:'<B>'});
  assert.match(html(),/data-pj-sort/);
  assert.match(html(),/&lt;B&gt;/);
  assert.doesNotMatch(detailSort({reserve,rencontre:{}},coussin,SORTS,()=>null,false),/data-pj-sort/);
  let refus = '';
  inscrireSort({etat:{reserve,rencontre:{}}},coussin,pj.id,SORTS,()=>null,assert.fail,t=>{refus=t;},false);
  assert.match(refus,/rencontre/);
});
