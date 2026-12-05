// Corrections des voies et du classement des talents après la contre-vérification du compte Team (05/12/2026).
// Tests écrits avant le code (Claude). Le langage d'effets est étendu (voir tests/unit/ombre/effets-talents.test.js) :
//   champ `choix` (groupe exclusif : le MJ ne coche qu'un effet du groupe) ;
//   champ `par` ('rang-sort' | 'puissance' | 'mod-force') : la valeur ou l'expression est multipliée par ce facteur ;
//   champ `plus` (entier) : ajouté après la multiplication (« 1 + rang du sort » : valeur 1, par 'rang-sort', plus 1) ;
//   type 'attaque-propre' { expression, desavantages } : une attaque spéciale du talent avec ses propres dégâts ;
//   type 'reduction-desavantages' { n, sur } : retire jusqu'à n désavantages, ne crée jamais d'avantage ;
//   type 'demi-degats' { sources } : moitié des dégâts de ces sources ;
//   type 'relance' { sur } : le talent permet de relancer ce jet ;
//   champ `etend` (clé d'un autre talent) : élargit la condition de cet autre talent, sans bonus de plus.
// Les listes de choix d'une voie (« Talents de roublard », « Talents de voleur », « Talents de combattant », options de
// l'Imprécation renforcée) vont dans `voie.listes: [{ nom, page, talents: [{ nom, texte }] }]`, pas dans les niveaux.
import { test } from 'node:test';
import { strict as assert } from 'node:assert';
import { VOIES_LDB } from '../../../ombre/donnees/voies-ldb.js';
import { EFFETS_TALENTS_LDB } from '../../../ombre/donnees/effets-talents-ldb.js';

const voie = nom => VOIES_LDB.find(v => v.nom === nom);
const noms = (v, n) => voie(v).niveaux.find(x => x.niveau === n).talents.map(t => t.nom);
const eff = (v, n, t) => EFFETS_TALENTS_LDB.find(x => x.voieId === voie(v).id && x.niveau === n && x.nom === t);

test('talents collés au précédent rendus (Ruse, Sans trace, Supplique, Réconfort, Répit, Disparition, Imprécation)', () => {
  assert.ok(noms('Roublard', 1).includes('Ruse'));
  assert.ok(noms('Éclaireur', 3).includes('Sans trace'));
  assert.ok(noms('Diplomate', 7).includes('Supplique'));
  assert.ok(noms('Aumônier', 10).includes('Réconfort'));
  assert.ok(noms('Explorateur', 7).includes('Répit'));
  assert.ok(noms('Infiltrateur', 10).includes('Disparition'));
  assert.ok(noms('Fléaumancien', 3).includes('Disparition'));
  assert.ok(noms('Imprécateur', 3).includes('Imprécation'));
  for (const v of VOIES_LDB) for (const n of v.niveaux) for (const t of n.talents) {
    assert.equal(/Voies de maître|L’Inquisition|\b6[0-9]\b\s*$/.test(t.texte), false, `${v.nom} ${n.niveau} ${t.nom} : prose ou numéro de page collé`);
  }
});

test('listes de choix : Combattant (hors du niveau 9), Roublard (p. 58), Voleur (p. 76), options de l’Imprécation renforcée', () => {
  assert.equal(noms('Combattant', 9).includes('Attaque d’hast'), false);
  const liste = (v, re) => voie(v).listes?.find(l => re.test(l.nom));
  assert.ok(liste('Combattant', /combattant/i).talents.some(t => t.nom === 'Combat à deux armes'));
  assert.deepEqual(liste('Roublard', /roublard/i).talents.map(t => t.nom).sort(), ['Attaque sournoise', 'Escarmouche', 'Magie', 'Subterfuge'].sort());
  assert.equal(liste('Voleur', /voleur/i).talents.length, 8);
  assert.ok(liste('Imprécateur', /impr/i).talents.some(t => /Sort amplifié/.test(t.nom)));
  assert.equal(noms('Imprécateur', 6).some(n => /^Sort (amplifié|étendu|distant|durable|puissant)$/.test(n)), false);
});

test('textes rendus entiers : Défense de la terre (Géomancien 7), Vol de sort (Fléaumancien 3) ; caractéristiques propres', () => {
  const t = (v, n, x) => voie(v).niveaux.find(a => a.niveau === n).talents.find(a => a.nom === x).texte;
  assert.equal(/Tant que vous$/.test(t('Géomancien', 7, 'Défense de la terre')), false);
  assert.equal(/assez élevée$/.test(t('Fléaumancien', 3, 'Vol de sort')), false);
  for (const v of VOIES_LDB) for (const n of v.niveaux) assert.equal(/,,/.test(n.caracteristiques ?? ''), false, `${v.nom} ${n.niveau}`);
});

test('alternatives « soit… soit » dans un groupe exclusif (Expert du combat, Charge dévastatrice, Transformation supérieure)', () => {
  for (const [v, n, t] of [['Guerrier', 5, 'Expert du combat'], ['Guerrier', 8, 'Maîtrise du combat'], ['Cavalier', 10, 'Charge dévastatrice'], ['Métamorphe', 7, 'Transformation supérieure']]) {
    const f = eff(v, n, t).effets;
    assert.ok(f.length >= 2, t);
    const groupes = new Set(f.map(x => x.choix));
    assert.equal(groupes.size, 1, `${t} : un seul groupe`);
    assert.ok([...groupes][0], `${t} : groupe nommé`);
  }
});

test('valeurs variables avec leur facteur ; attaque propre ; réduction de désavantages (Paladin, Combattant, Abjurateur)', () => {
  const cd = eff('Paladin', 3, 'Châtiment divin').effets.find(x => x.type === 'degats');
  assert.equal(cd.expression, '1d6');
  assert.equal(cd.par, 'rang-sort');
  assert.equal(eff('Abjurateur', 7, 'Incantation défensive').effets.find(x => x.type === 'caracteristique')?.par, 'rang-sort');
  assert.equal(eff('Abjurateur', 7, 'Incantation défensive').effets.find(x => x.type === 'caracteristique')?.plus, 1, '1 + rang du sort (p. 79)');
  const hast = voie('Combattant').listes.find(l => /combattant/i.test(l.nom)).talents.find(t => t.nom === 'Attaque d’hast');
  assert.ok(hast, 'Attaque d’hast dans la liste du Combattant');
  const deux = EFFETS_TALENTS_LDB.find(x => x.nom === 'Combat à deux armes');
  assert.ok(deux.effets.some(x => x.type === 'reduction-desavantages' && x.n === 2));
  assert.equal(deux.effets.some(x => x.type === 'avantage' && x.n > 0), false);
  assert.ok(eff('Brute', 10, 'Puissance musculaire').effets.some(x => x.type === 'degats' && x.par === 'mod-force'));
  assert.ok(eff('Druide', 9, 'Résistance aux éléments').effets.some(x => x.type === 'demi-degats'));
});

test('un talent qui étend un autre n’ajoute pas de bonus (Pouvoir divin étend Icône sacrée)', () => {
  const p = eff('Ecclésiastique', 9, 'Pouvoir divin');
  assert.ok(p.effets.every(x => x.etend), 'extension de condition seulement');
});

test('les talents des listes de choix ont aussi leur entrée d’effets (clé « <voie>/liste/<nom> »)', () => {
  for (const v of VOIES_LDB) for (const l of v.listes ?? []) for (const t of l.talents) {
    assert.ok(EFFETS_TALENTS_LDB.some(x => x.cle === `${v.id}/liste/${t.nom}`), `${v.nom} : ${t.nom}`);
  }
});
