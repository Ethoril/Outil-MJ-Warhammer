import test from 'node:test';
import assert from 'node:assert/strict';
import { preparerRepos } from '../../../ombre/repos-pj.js';

const catalogue = [{ id:'zero', rang:0, nom:'Brume' }, { id:'un', rang:1, nom:'Pluie' }];
function creerEtat() {
  const suivi = { degats:3, etat:'actif', corruption:2, marques:['trace'], premiereVue:['ombre'],
    reserveSorts:{ zero:0, un:1, ancien:4 }, sortsRetires:{ disparu:0 } };
  const profil = { kind:'PJ', id:'a', nom:'Alba', magie:{ puissance:2, sorts:catalogue }, suivi };
  return { reserve:{ version:1, profils:[profil, { ...structuredClone(profil), id:'b' },
    { ...structuredClone(profil), id:'c', kind:'CREATURE' }] }, rencontre:null };
}
const repos = (etat, ids=['a'], sorts=catalogue) => preparerRepos(etat, ids, sorts);
const soldes = resultat => resultat.reserve.profils[0].suivi.reserveSorts;
test('Repos ciblé, seules les utilisations connues changent et le second repos est neutre', () => {
  const etat = creerEtat(), avant = structuredClone(etat);
  const r = repos(etat, ['a','a']);
  assert.deepEqual(etat, avant);
  assert.deepEqual(r.erreurs, []);
  assert.equal(r.modifie, true);
  assert.equal(r.bilans.length, 1);
  assert.deepEqual(r.bilans[0].lignes.map(l => [l.id,l.avant,l.apres]), [['zero',0,3],['un',1,2]]);
  assert.match(r.bilans[0].avis.join(' '), /ancien/);
  soldes(avant).zero = 3;
  soldes(avant).un = 2;
  assert.deepEqual(r.reserve, avant.reserve);
  assert.equal(r.reserve.profils[1], etat.reserve.profils[1]);
  const bis = repos(avant);
  assert.equal(bis.reserve, avant.reserve);
  assert.equal(bis.modifie, false);
});
test('Deux PJ choisis et créature exclue, refus atomique si sélection ou rencontre invalide', () => {
  const etat = creerEtat();
  const r = repos(etat, ['b','a']);
  assert.deepEqual(r.reserve.profils.map(p => p.suivi.reserveSorts.zero), [3,3,0]);
  for (const ids of [[],['a','c'],['a','absent'],['a']]) {
    if (ids.length === 1) etat.rencontre = { round:null };
    const refus = repos(etat, ids);
    assert.ok(refus.erreurs.length);
    assert.equal(refus.reserve, etat.reserve);
    assert.equal(refus.modifie, false);
  }
});
test('Sans suivi, les soldes de composition sont conservés sans écriture superflue', () => {
  const etat = creerEtat(), p = etat.reserve.profils[0];
  delete p.suivi;
  p.magie = { puissance:0, sorts:[{ id:'zero', rang:0 }] };
  assert.equal(repos(etat).reserve, etat.reserve);
  p.magie.sorts.push({ id:'manuel', utilisations:4 });
  p.magie.sorts[0].utilisations = 0;
  assert.deepEqual(soldes(repos(etat)), { zero:1, manuel:4 });
  p.suivi = { reserveSorts:{} };
  const r = repos(etat);
  assert.equal(r.bilans[0].lignes[0].avant, null);
  assert.deepEqual(soldes(r), { zero:1 });
});
test('Données insuffisantes, aucun changement silencieux', () => {
  for (const magie of [null, { puissance:1, sorts:[] }, ...[null, -1, 11, false, 1.5].map(puissance => ({ puissance, sorts:catalogue }))]) {
    const etat = creerEtat();
    etat.reserve.profils[0].magie = magie;
    const r = repos(etat);
    assert.equal(r.reserve, etat.reserve);
    assert.ok(r.bilans[0].avis.length);
  }
});
test('Clé inconnue, doublon et rang discordant restent en l’état sans bloquer les autres sorts', () => {
  for (const sorts of [[{id:'zero',rang:1}], [catalogue[0],catalogue[0]], [{id:'zero'}], [null], [{id:'ancien',rang:0}]]) {
    const etat = creerEtat();
    etat.reserve.profils[0].magie.sorts = [...sorts, catalogue[1]];
    const r = repos(etat);
    assert.deepEqual(soldes(r), { zero:0, un:2, ancien:4 });
    assert.ok(r.bilans[0].avis.length);
  }
  assert.deepEqual(soldes(repos(creerEtat(), ['a'], [...catalogue,catalogue[0]])), { zero:0, un:2, ancien:4 });
});
test('Suivi et soldes atypiques préservés, plafond rétabli pour un solde excédentaire', () => {
  for (const suivi of ['ancien', [], { reserveSorts:'ancien' }, { reserveSorts:[] }]) {
    const etat = creerEtat();
    etat.reserve.profils[0].suivi = suivi;
    assert.equal(repos(etat).reserve, etat.reserve);
  }
  for (const zero of [-1, null, false, 0.5, '0']) {
    const etat = creerEtat();
    Object.assign(soldes(etat), { zero, un:6 });
    assert.deepEqual(soldes(repos(etat)), { zero, un:2, ancien:4 });
  }
});
