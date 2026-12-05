// Lot O5d (3) — Corrections des sorts de Philosophie occulte d'après la contre-vérification Team du 05/12/2026
// (`ombre/donnees/sorts-phi.js`, extracteur `tools/ombre/extraire-sorts-phi.mjs`). Pages imprimées de PHI.
// Tests écrits avant les corrections (Claude).
import { test } from 'node:test';
import { strict as assert } from 'node:assert';
import { SORTS_PHI } from '../../../ombre/donnees/sorts-phi.js';

const s = id => {
  const x = SORTS_PHI.find(y => y.id === id);
  assert.ok(x, `sort absent : ${id}`);
  return x;
};
const champs = x => Object.values(x).filter(v => typeof v === 'string').join(' ');

test('Démence p. 45 : Spores cosmiques a sa zone, sa durée et son effet ; l’effet secondaire revient à Terreurs nocturnes', () => {
  const spores = s('phi-demence-spores-cosmiques');
  assert.match(spores.zone ?? '', /^Cylindre de 10 m/);
  assert.equal(spores.duree, '1 min');
  assert.match(spores.effet, /^Une fine poudre blanche/);
  assert.match(spores.effet, /devenir malade/);
  assert.equal(s('phi-demence-eveil-des-anciens').effet.includes('Une fine poudre blanche'), false);
  assert.match(s('phi-demence-terreurs-nocturnes').effet, /Effet secondaire\. Vous devez réussir un test de Volonté avec 3 désavantages ou être incapable de dormir/);
  assert.equal((s('phi-demence-chant-des-perdus').effet.match(/Effet secondaire/g) ?? []).length, 1);
});

test('Tempête p. 118 : Le nom de la tempête retrouve son effet ; l’effet secondaire revient à Ouragan', () => {
  const nom = s('phi-tempete-le-nom-de-la-tempete');
  assert.match(nom.effet, /^Vous prononcez le nom secret des tempêtes/);
  assert.match(s('phi-tempete-ouragan').effet, /Effet secondaire\. Vous devez réussir un test de Volonté avec 5 désavantages/);
  assert.equal(s('phi-tempete-au-coeur-de-l-hiver').effet.includes('nom secret des tempêtes'), false);
});

test('Céleste p. 27 : Illumination et Lumière concentrée ne sont plus permutés', () => {
  assert.match(s('phi-celeste-lumiere-concentree').effet, /^Un faisceau de lumière/);
  assert.match(s('phi-celeste-illumination').effet, /^Vous exploitez la puissance du soleil/);
});

test('Combat p. 37 : Ferveur au combat garde ses quatre actions spéciales, Tourbillon mortel ne les a plus', () => {
  const f = s('phi-combat-ferveur-au-combat').effet;
  for (const a of ['Avancée', 'Parade', 'Esquive', 'Attaque éclair']) assert.ok(f.includes(a), a);
  assert.equal(s('phi-combat-tourbillon-mortel').effet.includes('Attaque éclair'), false);
});

test('Nature p. 81-83 : la fin de Haie de ronces n’est plus collée à Vesses-de-loup tumescentes', () => {
  assert.match(s('phi-nature-haie-de-ronces').effet, /brindilles sèches\.$/);
  assert.equal(s('phi-nature-vesses-de-loup-tumescentes').effet.includes('la haie'), false);
});

test('Runique p. 100 : Rune de force retrouve sa dernière ligne', () => {
  assert.match(s('phi-runique-rune-de-force').effet, /subit 1d3 dégâts supplémentaires et se fait repousser/);
});

test('champ coupé par un changement de page ou de colonne : la suite reste dans le champ, l’effet commence par une majuscule', () => {
  const fautifs = SORTS_PHI.filter(x => /^[a-zà-ÿ.,;]/.test(x.effet)).map(x => x.id);
  assert.deepEqual(fautifs, []);
  for (const id of ['phi-ombre-eclipse', 'phi-alchimie-mannequins']) {
    assert.ok(s(id).sacrifice, `${id} : Sacrifice`);
    assert.equal(/^Vous pouvez utiliser une\b|^égaux à sa\b/.test(s(id).effet), false, id);
  }
});

test('Féérie p. 59 : « La vengeance des minuscules hommes libres » (nom sur deux lignes)', () => {
  assert.ok(SORTS_PHI.find(x => x.nom === 'La vengeance des minuscules hommes libres' && x.tradition === 'feerie'));
  assert.equal(SORTS_PHI.some(x => x.nom === 'Hommes libres'), false);
  assert.equal(/LA VENGEANCE DES MINUSCULES/.test(s('phi-feerie-habits-d-etoiles').effet), false);
});

test('Alchimie p. 18 : Prométhéen, la condition générale « au moins 3 Corruption » est dans conditions', () => {
  const p = s('phi-alchimie-prometheen');
  assert.match(p.conditions, /au moins 3 Corruption/);
  assert.equal(p.effet.startsWith('Condition'), false);
});

test('identifiants : « œ » translittéré en « oe » (ids gardés dans les profils)', () => {
  for (const id of ['phi-chant-choeur-celeste', 'phi-demence-oeil-du-dieu-exterieur', 'phi-tempete-au-coeur-de-l-hiver']) s(id);
  assert.equal(SORTS_PHI.some(x => /-c-ur-|-il-du-dieu/.test(x.id)), false);
});

test('noms propres gardent leur majuscule dans le nom du sort', () => {
  const PROPRES = ['Roi-Sorcier', 'Royaume Caché', 'Thanatos', 'Seigneur Démon', 'Seigneur Cornu', 'Roi Gobelin', 'Grand Druide', 'Dieu borgne', 'Royaume des morts'];
  const fautes = [];
  for (const x of SORTS_PHI) for (const p of PROPRES) {
    if (x.nom.toLowerCase().includes(p.toLowerCase()) && !x.nom.includes(p)) fautes.push(`${x.nom} (${p})`);
  }
  assert.deepEqual(fautes, []);
  assert.ok(SORTS_PHI.some(x => x.nom.includes('Roi-Sorcier')), 'au moins un sort nomme le Roi-Sorcier');
});

test('coupures de mots en fin de ligne « sup- plémentaires » recollées', () => {
  const fautes = SORTS_PHI.filter(x => /[a-zà-ÿ]- [a-zà-ÿ]/.test(champs(x))).map(x => x.id);
  assert.deepEqual(fautes, []);
});

test('auras fausses retirées (portée ou rayon ponctuel lu comme aura), auras manquées ajoutées', () => {
  for (const id of ['phi-arcanique-coup-de-main', 'phi-convocation-investiture-du-grand-druide', 'phi-eau-devenir-la-mer',
    'phi-necromancie-linceul-funeraire', 'phi-spiritualisme-esclave-spirituel', 'phi-arcanique-nuee-de-projectiles',
    'phi-protection-bouclier-de-force']) assert.equal(s(id).aura, null, id);
  assert.deepEqual(s('phi-chant-choeur-celeste').aura, { rayonM: 20, familles: ['lumiere'], suit: true });
});
