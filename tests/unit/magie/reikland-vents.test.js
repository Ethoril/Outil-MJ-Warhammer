// Lot C — Reikland Miscellanea (L31) : les 25 sorts des 8 Vents.
import test, { describe } from 'node:test';
import assert from 'node:assert/strict';
import { getSpellContract, getAllSpellContracts } from '../../../js/core/v5-spell-contracts.js';
import { encounter, cast, inputFor, subject, level, verifySpell } from '../../helpers/lot3-domain-fixture.js';
import { reiklandSpells, reiklandBy } from '../../helpers/reikland-source.js';

// La fixture du lanceur porte 30 de réserve de canalisation (le DR final = DR saisi + 30) : ces tests chiffrés la mettent à 0 pour lire le DR saisi.
const NO_RESERVE = { extensions: { v5: { hasMomentum: true, channelling: { type: 'winds', sl: 0 } } } };

const LORES = { beasts: ['beasts', 'Ghur'], death: ['death', 'Shyish'], fire: ['fire', 'Aqshy'], heavens: ['heavens', 'Azyr'], metal: ['metal', 'Chamon'], life: ['life', 'Ghyran'], light: ['light', 'Hysh'], shadows: ['shadow', 'Ulgu'] };
const VENTS = reiklandSpells.filter(s => LORES[s.tradition]);
const contract = s => getSpellContract(s.nom);
const byName = name => contract(reiklandBy(name));

describe('Reikland — les 8 Vents : contrats', () => {
  test('25 contrats (Bêtes 4, sept autres Vents 3), sourceBook L31, page imprimée, en-tête = CSV du lot', () => {
    assert.equal(VENTS.length, 25);
    assert.equal(VENTS.filter(s => s.tradition === 'beasts').length, 4);
    for (const s of VENTS) {
      const c = contract(s); assert.ok(c, s.nom);
      assert.equal(c.sourceBook, 'L31'); assert.equal(c.isTradition, true);
      assert.equal(c.page, s.page); assert.ok(Number.isInteger(c.page) && c.page >= 108 && c.page <= 115, s.nom);
      assert.deepEqual([c.name, c.type, c.cn, c.range, c.target, c.duration], [s.nom, s.type, s.cn, s.range, s.target, s.duration], s.nom);
      assert.deepEqual([c.domain, c.wind], LORES[s.tradition], s.nom);
      assert.equal(getSpellContract(s.canonical)?.id, c.id, 'résolution par le nom anglais ' + s.canonical);
    }
    assert.equal(getAllSpellContracts().filter(c => c.sourceBook === 'L31').length, 49);
  });
  test('Cuisson éclair et Flashcook sont le même sort', () => {
    assert.equal(getSpellContract('Cuisson éclair').id, getSpellContract('Flashcook').id);
  });
  test('aucune règle de Domaine V4 reprise (décision 6)', () => {
    for (const s of VENTS) assert.doesNotMatch(JSON.stringify(contract(s).effects), /Discrétion|Domaine de/i, s.nom);
  });
  test('les 10 variantes renvoient à leur sort voisin du catalogue (décision 2)', () => {
    const voisins = { Preservation: 'Conservation', Comfort: 'Zone de Confort', 'Ceaseless Flame': 'Flamme Inextinguible', Birdspeech: 'Langue des Bêtes', Weathervane: 'Almanach', Timbervault: 'Poches Profondes', 'Cleansing Glow': 'Enlever la Saleté' };
    for (const [en, voisin] of Object.entries(voisins)) {
      assert.match(byName(en).reminders, new RegExp('Sort voisin dans l’outil : [^.]*' + voisin), en);
      assert.ok(getAllSpellContracts().some(c => c.name.startsWith(voisin)), voisin + ' existe dans l’outil');
    }
    assert.equal(reiklandSpells.filter(s => s.statut === 'variante').length, 10);
  });
  test('Girouette : prévisions à +2 / +4 / +6 DR (semaine, mois, saison)', () => {
    const specific = byName('Weathervane').overcast.specific;
    assert.deepEqual(specific.map(o => [o.id, o.cost, Boolean(o.repeat)]), [['week', 2, false], ['month', 4, false], ['season', 6, false]]);
  });
  test('Chambre forte de bois : +1 Encombrement par +DR', () => {
    const opt = byName('Timbervault').overcast.specific.find(o => o.id === 'enc');
    assert.deepEqual([opt.cost, opt.repeat], [1, true]);
  });
  test('Allié de Wyssan : un Trait de plus par +DR', () => {
    const opt = byName('Wyssan’s Ally').overcast.specific.find(o => o.id === 'trait');
    assert.deepEqual([opt.cost, opt.repeat], [1, true]);
  });
});

describe('Reikland — les 8 Vents : effets chiffrés', () => {
  test('Bête rétablie : soigne Bonus de Force Mentale + DR Blessures (créature Bestiale seulement)', async () => {
    const c = byName('Beast Made Well');
    const { store } = await encounter({ mage: NO_RESERVE, foe: { hp: 5, maxHp: 40, traits: ['Bestial'] } });
    await cast(store, c, { targetIds: ['foe'], sl: 4 });
    assert.equal(subject(store, 'foe').hp, 5 + 6 + 4, 'BFM 6 + DR 4');
    const other = await encounter({ mage: NO_RESERVE, foe: { hp: 5, maxHp: 40 } });
    const p = other.store.previewSpellExecution(c.id, inputFor(c, { targetIds: ['foe'], sl: 4 }));
    assert.equal(p.targetResults[0].actions[0].kind, 'excluded', 'sans le Trait Bestial, la cible est exemptée');
    assert.equal(p.targetResults[0].woundsHealed, 0);
  });
  test('Cuisson éclair : projectile magique +3 Dégâts et 1 État Sonné', async () => {
    const c = byName('Flashcook');
    assert.equal(c.effects.type, 'magic-missile'); assert.equal(c.effects.missile.damage, 3);
    const { store } = await encounter({ foe: { hp: 30, maxHp: 40 } });
    await cast(store, c, { targetIds: ['foe'] });
    assert.equal(level(subject(store, 'foe'), 'Sonné'), 1);
    assert.ok(subject(store, 'foe').hp < 30, 'la touche blesse');
  });
  test('Linceul de ténèbres : 3 États Aveuglé', async () => {
    const c = byName('Pall of Darkness');
    const { store } = await encounter();
    await cast(store, c, { targetIds: ['foe'] });
    assert.equal(level(subject(store, 'foe'), 'Aveuglé'), 3);
  });
  test('Bourrasque : Endurance Intermédiaire (+0 DR), échec = À terre', async () => {
    const c = byName('Gale');
    assert.deepEqual([c.effects.secondaryTest.skill, c.effects.secondaryTest.modifierSl, c.effects.secondaryTest.failCondition], ['Endurance', 0, 'À Terre']);
    const { store } = await encounter();
    await cast(store, c, { targetIds: ['foe'] });   // jet de la fixture : 98, échec
    assert.equal(level(subject(store, 'foe'), 'À Terre'), 1);
  });
  test('Vue de la Mort : Calme Intermédiaire (+0 DR), échec = 1 État Brisé', async () => {
    const c = byName('Deathsight');
    assert.deepEqual([c.effects.secondaryTest.skill, c.effects.secondaryTest.modifierSl, c.effects.secondaryTest.failCondition], ['Calme', 0, 'Brisé']);
  });
  test('Éclairer : la cible est la source de lumière, pas les observateurs : Initiative +0 DR en reçu, aucun État appliqué par le moteur', () => {
    const e = byName('Illuminate').effects;
    assert.equal(e.receiptFormulas.initiativeTestDR, 0); assert.equal(e.conditions, undefined); assert.equal(e.secondaryTest, undefined);
  });
  test('Confort : Survie en extérieur jamais pire que +2 DR (reçu chiffré)', () => {
    assert.equal(byName('Comfort').effects.receiptFormulas.survieCampPireDR, 2);
  });
});

describe('Reikland — les 8 Vents : lancement complet', () => {
  for (const s of VENTS) test(s.nom + ' : Store, persistance, Undo, expiration, surpuissance, faits requis', async () => {
    // Allié de Wyssan exige le choix du Trait (saisie du MJ) ; les autres sorts n’ont besoin d’aucun fait.
    await verifySpell(contract(s), s.canonical === 'Wyssan’s Ally' ? { domainFactsExtra: { wyssanTrait: 'fear' } } : {});
  });
});
