// Reikland Miscellanea (L31) : Qualités eonir Spiderborn et Warded (p. 15), Fléau-encensoir (Censer-Flail, p. 33).
// Skitter (p. 6, drogue) n'a pas d'onglet dans la feuille : point soumis au MJ, rien n'est créé.
import test, { describe } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import snapshot from '../../../js/data/reference-snapshot.json' with { type: 'json' };
import { parseReferenceCSV, resolveKeyword, getReferenceCatalogue } from '../../../js/core/reference-catalog.js';
import { eonirQualityGrants } from '../../../js/core/eonir-qualities.js';
import { weaponAttackNature, matchFilter } from '../../../js/core/v5-magic-combat.js';
import { natureProtection } from '../../../js/core/creature-natures.js';
import { keywordMechanicalStatus } from '../../../js/core/keywords.js';

const read = path => readFileSync(new URL('../../../' + path, import.meta.url), 'utf8');
const mirror = name => parseReferenceCSV(read('js/data/reference-source-csv/' + name + '.csv'));
const lotTsv = name => read('docs/reikland/csv/' + name).split(/\r?\n/).filter(Boolean).map(line => line.split('\t'));

const spiderborn = rating => ({ id: 'sword', kind: 'weapon', name: 'Épée eonir', keywords: [{ id: 'arachneenne', parameter: String(rating) }] });
const warded = rating => ({ id: 'plate', kind: 'armour', name: 'Plates eonir', ap: 2, locations: ['body'], keywords: [{ id: 'protegee', parameter: rating }] });

describe('Reikland — Qualités eonir (p. 15) : feuille et catalogue', () => {
  test('Spiderborn : Atout d\'arme, paramètre = Rating, plage 40 à 80 imprimée, Web et Magique dans l\'effet', () => {
    const word = resolveKeyword('Spiderborn');
    assert.equal(word?.id, 'arachneenne');
    assert.equal(word.type, 'Atout d\'arme');
    assert.match(word.parameter, /^X = /);
    assert.match(word.effect, /40 à 80/);
    assert.match(word.effect, /Web/);
    assert.match(word.effect, /Magique/);
    assert.match(word.source, /Reikland Miscellanea p\.15/);
    assert.doesNotMatch(word.effect, /yard/i);
  });
  test('Warded : Atout d\'armure, plage 7+ à 9+ imprimée, Ward dans l\'effet', () => {
    const word = resolveKeyword('Warded');
    assert.equal(word?.id, 'protegee');
    assert.equal(word.type, 'Atout d\'armure');
    assert.match(word.effect, /7\+ à 9\+/);
    assert.match(word.effect, /Ward/);
    assert.match(word.source, /Reikland Miscellanea p\.15/);
  });
  test('le moteur n\'affiche pas ces Qualités comme « automatisées par contrat » : leur effet passe par les moteurs de nature et de protection', () => {
    for (const id of ['arachneenne', 'protegee']) assert.ok(getReferenceCatalogue().keywords.some(w => w.id === id), id);
    assert.ok(['manual', 'covered'].includes(keywordMechanicalStatus('arachneenne').status));
  });
});

describe('Reikland — Spiderborn (60) donne Web (60) et Magique', () => {
  test('le Rating est le paramètre : Web (60)', () => {
    assert.deepEqual(eonirQualityGrants(spiderborn(60)).traits, [{ name: 'Web', rating: 60 }]);
    assert.deepEqual(eonirQualityGrants(spiderborn(40)).traits, [{ name: 'Web', rating: 40 }]);
  });
  test('l\'arme compte comme Magique', () => {
    assert.equal(eonirQualityGrants(spiderborn(60)).magical, true);
    assert.equal(eonirQualityGrants({ keywords: [{ id: 'percutante', parameter: '' }] }).magical, false);
  });
  test('l\'attaque d\'une arme Spiderborn est magique pour le moteur de nature (filtre « seulement les attaques magiques »)', () => {
    const nature = weaponAttackNature({ actor: {}, action: { qualities: [{ id: 'arachneenne', parameter: '60' }] }, ranged: false });
    assert.equal(nature.magical, true);
    assert.equal(matchFilter({ not: ['magical'] }, nature).match, 'no', 'une Protection « non magique » ne joue pas contre elle');
    const ordinary = weaponAttackNature({ actor: {}, action: { qualities: [{ id: 'percutante', parameter: '' }] }, ranged: false });
    assert.equal(ordinary.magical, false);
    assert.equal(matchFilter({ not: ['magical'] }, ordinary).match, 'yes');
  });
  test('sans Rating lisible, aucun Web inventé', () => {
    assert.deepEqual(eonirQualityGrants({ keywords: [{ id: 'arachneenne', parameter: '' }] }).traits, []);
  });
});

describe('Reikland — Warded (8+) donne Ward (8+)', () => {
  test('le seuil imprimé est le paramètre : Ward (8+)', () => {
    assert.deepEqual(eonirQualityGrants(warded('8+')).traits, [{ name: 'Ward', rating: 8 }]);
    assert.deepEqual(eonirQualityGrants(warded('7+')).traits, [{ name: 'Ward', rating: 7 }]);
    assert.deepEqual(eonirQualityGrants(warded('9')).traits, [{ name: 'Ward', rating: 9 }]);
    assert.equal(eonirQualityGrants(warded('8+')).magical, false);
  });
  test('le porteur reçoit une Protection d\'un d10 à 8+ contre toute attaque', () => {
    const { wards } = natureProtection({ equipment: [warded('8+')] });
    assert.equal(wards.length, 1);
    assert.equal(wards[0].threshold, 8);
    assert.equal(wards[0].filter, null);
  });
  test('l\'armure ôtée ne protège plus ; une arme Warded ne protège pas', () => {
    assert.equal(natureProtection({ equipment: [warded('8+')], extensions: { v5: { removedArmour: ['plate'] } } }).wards.length, 0);
    assert.equal(natureProtection({ equipment: [{ ...warded('8+'), kind: 'weapon' }] }).wards.length, 0);
  });
  test('le Trait Ward (Protection) du porteur et la Qualité s\'ajoutent à la liste des couches', () => {
    const { wards } = natureProtection({ traits: [{ name: 'Ward', rating: '7+' }], equipment: [warded('9+')] });
    assert.deepEqual(wards.map(w => w.threshold).sort(), [7, 9]);
  });
});

describe('Reikland — Fléau-encensoir (Censer-Flail, p. 33)', () => {
  const item = snapshot.equipment.items.find(i => /Censer-Flail/.test(i.name));
  test('la ligne est au miroir de « Armes Corps à Corps » avec toutes les valeurs imprimées', () => {
    const rows = mirror('Armes Corps à Corps').filter(r => /Censer-Flail/.test(r[1]));
    assert.equal(rows.length, 1);
    const [categorie, nom, prix, dispo, allonge, degats, atouts] = rows[0];
    assert.equal(categorie, 'Fléau');
    assert.match(nom, /\(2M\)$/);
    assert.equal(prix, '5 CO');             // 5 GC
    assert.equal(dispo, 'Exotique');        // « Exotic » est une disponibilité (WFRP 4e)
    assert.equal(allonge, 'Longue');        // Long Reach
    assert.equal(degats, 'BF + 5');         // +SB+5
    assert.deepEqual(atouts.split(/,\s*/).sort(), ['Dangereuse', 'Encensoir', 'Percutante', 'Perturbante', 'À Enroulement', 'Épuisante'].sort());
  });
  test('l\'objet du catalogue porte ses Qualités imprimées (Dangerous, Distract, Impact, Tiring, Wrap)', () => {
    assert.ok(item, 'Censer-Flail dans le snapshot');
    assert.equal(item.kind, 'weapon'); assert.equal(item.category, 'Fléau');
    assert.equal(item.damage, 'BF + 5'); assert.equal(item.reach, 'Longue');
    assert.deepEqual(item.keywords.map(k => k.id).sort(), ['a-enroulement', 'dangereuse', 'encensoir', 'epuisante', 'percutante', 'perturbante']);
  });
  test('l\'effet « +DR Enflammé » sur la cible touchée est décrit par la Particularité Encensoir (p. 33), sans yard', () => {
    const word = resolveKeyword('Encensoir');
    assert.equal(word?.type, 'Particularité');
    assert.match(word.effect, /\+DR/);
    assert.match(word.effect, /Enflammé/);
    assert.match(word.source, /Reikland Miscellanea p\.33/);
  });
  test('Enflammée (feu de l\'arme) n\'est pas ajoutée : le livre ne dit que la cible reçoit Enflammé', () => {
    assert.ok(!item.keywords.some(k => k.id === 'enflammee'));
  });
});

describe('Reikland — TSV du lot = lignes du miroir', () => {
  test('Mots Clés : 3 lignes, 11 colonnes, aucune formule, aucun « yard »', () => {
    const rows = lotTsv('reikland-mots-cles.tsv');
    assert.equal(rows.length, 3);
    for (const row of rows) { assert.equal(row.length, 11); for (const cell of row) { assert.doesNotMatch(cell, /^[=+]/); assert.doesNotMatch(cell, /yard/i); } }
    const mirrored = mirror('Mots Clés Armes et Armures').map(r => r.slice(0, 11));
    for (const row of rows) assert.ok(mirrored.some(m => JSON.stringify(m) === JSON.stringify(row)), row[0]);
  });
  test('Armes Corps à Corps : 1 ligne, 7 colonnes, aucune formule', () => {
    const rows = lotTsv('reikland-armes-corps-a-corps.tsv');
    assert.equal(rows.length, 1); assert.equal(rows[0].length, 7);
    for (const cell of rows[0]) assert.doesNotMatch(cell, /^[=+]/);
    assert.ok(mirror('Armes Corps à Corps').some(m => JSON.stringify(m.slice(0, 7)) === JSON.stringify(rows[0])));
  });
});
