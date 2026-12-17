import test from 'node:test';
import assert from 'node:assert/strict';
import { indexerBestiaire, exemplaires, preparerCreature } from '../../../ombre/bibliotheque.js';
import { BESTIAIRE } from '../../../ombre/donnees/bestiaire.js';
import { reserveDeDepart } from '../../../ombre/donnees-depart.js';
import { ajouterProfil, creerReserve, modifierProfil, supprimerProfil } from '../../../ombre/profils.js';
import { composerRencontre } from '../../../ombre/rencontre.js';
import { choixSorts } from '../../../ombre/references-sorts.js';
import { reconstruireReserve } from '../../../ombre/seance.js';

const modeles = indexerBestiaire(BESTIAIRE);
const lutin = modeles.find(m => m.id === 'lutin').fiche;
const depart = reserveDeDepart();
const etat = { reserve:depart, rencontre:null };
const creer = (choix, q=1, compo={}, e=etat) => preparerCreature(e, compo, lutin, choix, q);
test('375 modèles en consultation, identité exacte des 368 profils et sept motifs', () => {
  assert.equal(modeles.length,375);
  const exclus = modeles.filter(m => !m.id);
  assert.equal(exclus.length,7);
  for (const m of exclus) {
    assert.match(m.erreurs.join(' '), /Santé|Gabarit/);
    assert.throws(() => preparerCreature(etat, {}, m.fiche, {copie:true},1), /Santé|Gabarit/);
  }
  assert.deepEqual(modeles.filter(m => m.id).map(m => m.fiche), depart.profils);
});
test('Renommage, suppression, homonymes, PJ écartés et choix explicite', () => {
  const local = modifierProfil(depart,'lutin',{nom:'Faune'});
  const liste = exemplaires(lutin,local);
  assert.deepEqual(liste.map(e => [e.profil.nom,e.modifie,e.lie]),[['Faune',true,true]]);
  const retire = supprimerProfil(local,'lutin');
  assert.deepEqual(exemplaires(lutin,retire),[]);
  let reserve = creerReserve();
  for (const [kind,id] of [['PJ','pj'],['PNJ','un'],['CREATURE','deux']]) {
    reserve = ajouterProfil(reserve,{id,kind,nom:'Lutin',sante:10});
  }
  assert.deepEqual(exemplaires(lutin,reserve).map(e => e.profil.id),['un','deux']);
  assert.throws(() => creer({},1,{}, {reserve,rencontre:null}));
  assert.deepEqual(creer({local:'deux'},2,{}, {reserve,rencontre:null}).compo, {deux:{n:2}});
});
test('Sélection temporaire distincte, limites par profil, gardes de rencontre et choix', () => {
  const compo = {gobelin:{n:98},lutin:{n:1}};
  const r = creer({local:'lutin'},2,compo);
  assert.equal(r.reserve,depart);
  assert.equal(compo.lutin.n,1);
  assert.deepEqual(r.compo, {gobelin:{n:98},lutin:{n:3}});
  for (const q of [0,1.5,NaN,99]) assert.throws(() => creer({local:'lutin'},q,{lutin:{n:1}}));
  for (const choix of [null, {local:'gobelin'}, {local:'lutin',copie:true}]) assert.throws(() => creer(choix));
  assert.throws(() => creer({copie:true},1,{}, {...etat,rencontre:{}}), /rencontre/);
});
test('Copie isolée avec source et renvois, même après relecture de la réserve', () => {
  const sansLutin = supprimerProfil(depart,'lutin');
  const r = creer({copie:true},2,{}, {reserve:sansLutin,rencontre:null});
  const relue = reconstruireReserve(r.reserve);
  const copie = relue.profils.at(-1);
  assert.notEqual(copie.id,lutin.id);
  assert.equal(copie.modeleId,lutin.id);
  assert.deepEqual(copie.source,lutin.source);
  assert.equal(copie.id,r.profilId);
  assert.deepEqual(exemplaires(lutin,relue).map(e => [e.lie,e.modifie]),[[true,false]]);
  assert.deepEqual(relue.profils.slice(0,-1),sansLutin.profils);
  const deux = composerRencontre(relue,[{profilId:copie.id,nombre:2}]);
  const origine = composerRencontre(depart,['lutin']).participants[0];
  const identites = p => choixSorts(p).map(s => [s.id,s.solde,s.motif]);
  for (const p of deux.participants) assert.deepEqual(identites(p),identites(origine));
  const bis = creer({copie:true},1,r.compo,{reserve:relue,rencontre:null});
  assert.notEqual(bis.profilId,r.profilId);
  assert.equal(bis.compo[r.profilId].n,2);
  assert.equal(bis.compo[bis.profilId].n,1);
});
test('Deux homonymes et plusieurs exemplaires gardent des identifiants distincts', () => {
  const reserve = ajouterProfil(depart,{...lutin,id:'lutin-2',sante:17});
  for (const entrees of [[{profilId:'lutin',nombre:2},'lutin-2'],['lutin-2',{profilId:'lutin',nombre:2}]]) {
    const {participants} = composerRencontre(reserve,entrees);
    assert.equal(new Set(participants.map(p=>p.id)).size,3);
    assert.equal(participants.find(p=>p.id==='lutin-2').sante,17);
    assert.equal(participants.filter(p=>p.profilId==='lutin').length,2);
  }
  const double = composerRencontre(reserve,['lutin','lutin','lutin-2']);
  assert.deepEqual(double.participants.map(p=>p.id),['lutin','lutin-3','lutin-2']);
  const avecPJ = ajouterProfil(reserve,{ kind:'PJ', id:'alba', nom:'Alba', sante:14 });
  assert.throws(() => composerRencontre(avecPJ,['alba','alba']),/PJ/);
  assert.throws(() => composerRencontre(reserve,[null]), /introuvable/);
});
