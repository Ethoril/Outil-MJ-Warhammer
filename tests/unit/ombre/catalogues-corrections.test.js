// Corrections des catalogues du livre de base après la contre-vérification du compte Team (05/12/2026) :
// chaque attendu a été lu sur l'image de la page. Tests écrits avant le code (Claude).
import { test } from 'node:test';
import { strict as assert } from 'node:assert';
import { BESTIAIRE_LDB } from '../../../ombre/donnees/bestiaire-ldb.js';
import { SORTS_LDB } from '../../../ombre/donnees/sorts-ldb.js';

const c = nom => BESTIAIRE_LDB.find(x => x.nom.toLowerCase() === nom.toLowerCase());
const noms = l => (l ?? []).map(x => x.nom);
const s = id => SORTS_LDB.find(x => x.id === id);

test('démons : Attaque frénétique et Pas du Vide (p. 228-230)', () => {
  for (const n of ['Démon énorme', 'Démon moyen']) {
    assert.ok(noms(c(n).attaquesSpeciales).includes('Attaque frénétique'), n);
    assert.ok(noms(c(n).actionsSpeciales).includes('Pas du Vide'), n);
  }
  assert.ok(noms(c('Démon très petit').actionsSpeciales).includes('Pas du Vide'));
});

test('Spectre (p. 257) : Préjudice durable complet, Vent éthéré, Brûlé par le soleil', () => {
  const sp = c('Spectre');
  const talent = sp.attaques.flatMap(a => a.talents ?? []).find(t => t.nom === 'Préjudice durable');
  assert.match(talent.texte, /prochain round, un nouveau spectre/);
  assert.ok(noms(sp.actionsSpeciales).includes('Vent éthéré'));
  assert.ok(noms(sp.finDuRound).includes('Brûlé par le soleil'));
});

test('Esclave des charniers et Fulgure d’émeraude (p. 233)', () => {
  assert.deepEqual(c('Esclave des charniers').attaques.map(a => [a.nom, a.bonus, a.avantages, a.degats]), [['Épée', 2, 1, '1d6 + 2']]);
  assert.equal(noms(c('Fulgure d’émeraude').attaques).includes('Épée'), false);
});

test('Boggart, Bonnet rouge, Grouilleur ciliaire, Gremlin : chaque entrée chez sa créature (p. 222, 239-240)', () => {
  assert.deepEqual(noms(c('Boggart').actionsSpeciales), []);
  assert.deepEqual(noms(c('Bonnet rouge').actionsSpeciales).sort(), ['Bottes véloces', 'Poursuite sanguinaire']);
  assert.deepEqual(noms(c('Grouilleur ciliaire').actionsSpeciales).sort(), ['Bondir à l’abri', 'Extraction oculaire']);
  assert.deepEqual(noms(c('Gremlin').actionsSpeciales).sort(), ['Casse', 'Poisse']);
});

test('Ogre cornu : Fracassement sur le Marteau ; Troll : « Saisir et mordre » sur 20+ ; Ours : dégâts propres (p. 252, 253, 259)', () => {
  const ogre = c('Ogre cornu');
  assert.ok(ogre.attaques.find(a => a.nom === 'Marteau').talents?.some(t => t.nom === 'Fracassement'));
  assert.equal(ogre.attaques.find(a => a.nom === 'Longue lame').talents?.some(t => t.nom === 'Fracassement') ?? false, false);
  const troll = c('Troll').attaques[0];
  assert.equal(troll.degats, '4d6');
  assert.equal(troll.extra20, 'Saisir et mordre');
  for (const a of c('Ours').attaques) assert.equal(/,\s*$/.test(a.degats), false, a.degats);
});

test('listes de sorts des créatures : noms recollés et connus du catalogue (Apprenti mage, Capuchon, Nisse)', () => {
  const sortsDe = n => c(n).magie.sorts.map(x => x.nom);
  assert.ok(sortsDe('Apprenti mage').includes('vision arcanique'));
  assert.ok(sortsDe('Capuchon').includes('fléchette d’obscurité'));
  assert.ok(sortsDe('Nisse').includes('fantasmagorie'));
  const connus = new Set(SORTS_LDB.map(x => `${x.tradition}|${x.nom.toLowerCase()}`));
  const variantes = { 'enchantement|contraindre': 'enchantement|contrainte' }; // mot imprimé chez la Mégère (p. 247)
  const inconnus = [];
  for (const cr of BESTIAIRE_LDB) for (const x of cr.magie?.sorts ?? []) {
    const k = `${x.tradition}|${x.nom.toLowerCase()}`;
    if (!connus.has(variantes[k] ?? k)) inconnus.push(`${cr.nom} : ${k}`);
  }
  assert.deepEqual(inconnus, []);
});

test('armes « mêlée ou portée courte » : les deux modes gardés (Dague, Lance)', () => {
  for (const n of ['Capuchon', 'Pickpocket', 'Orc']) {
    const a = c(n).attaques.find(x => /Dague|Lance/.test(x.nom));
    assert.equal(a.type, 'melee', n);
    assert.equal(a.portee, 'courte', `${n} : peut aussi être lancée à portée courte`);
  }
});

test('contrôle du sujet : aucune entrée d’une fiche ne parle d’une autre créature (« le gremlin » dans le Grouilleur…)', () => {
  const autres = [];
  const sujets = BESTIAIRE_LDB.map(x => x.nom.toLowerCase());
  for (const cr of BESTIAIRE_LDB) {
    const propre = cr.nom.toLowerCase();
    const textes = [...cr.traits, ...cr.attaquesSpeciales, ...cr.actionsSpeciales, ...cr.finDuRound].map(t => t.texte.toLowerCase());
    for (const t of textes) {
      const m = t.match(/^(?:l[ea]s? |l’|un |une )([a-zàâçéèêëîïôûùœ’ -]+?)(?= (?:utilise|effectue|peut|subit|est|se |a |mange|attaque|devient|choisit|gagne))/);
      if (m && sujets.includes(m[1].trim()) && !propre.includes(m[1].trim()) && !m[1].trim().split(' ').some(w => propre.includes(w))) {
        autres.push(`${cr.nom} : « ${t.slice(0, 50)} »`);
      }
    }
  }
  assert.deepEqual(autres, []);
});

test('sorts : Flammes ensorcelées complet, Poignard mental (Déclenché), Odieuse défécation (20+) (p. 75, 142, 130)', () => {
  const f = s('sorcier-flammes-ensorcelees');
  assert.match(f.effet, /pouvez la déplacer de 10 m/);
  assert.match(f.effet, /2d6 dégâts/);
  assert.equal(f.jet20, 'La cible subit 1d6 dégâts supplémentaires.');
  const p = SORTS_LDB.find(x => x.nom === 'Poignard mental');
  assert.match(p.declenche, /action déclenchée pour lancer ce sort/);
  assert.equal(/clenchée pour lancer ce sort/.test(p.effet), false, 'la fin du Déclenché n’est plus collée à l’effet');
  assert.equal(SORTS_LDB.find(x => x.nom === 'Odieuse défécation').jet20, 'La cible subit 1d6 dégâts supplémentaires.');
});
