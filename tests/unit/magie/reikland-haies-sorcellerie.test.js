// Lot B — Reikland Miscellanea (L31) : les 24 sorts de Hedgecraft et de Sorcellerie.
import test, { describe } from 'node:test';
import assert from 'node:assert/strict';
import { getSpellContract, getAllSpellContracts } from '../../../js/core/v5-spell-contracts.js';
import { encounter, cast, inputFor, subject, verifySpell } from '../../helpers/lot3-domain-fixture.js';
import { magicSkillModifiers } from '../../../js/core/v5-magic-talents.js';
import { reiklandSpells, reiklandBy } from '../../helpers/reikland-source.js';

// La fixture du lanceur porte 30 de réserve de canalisation (le DR final = DR saisi + 30) : on la met à 0 pour lire le DR saisi.
const NO_RESERVE = { extensions: { v5: { hasMomentum: true, channelling: { type: 'winds', sl: 0 } } } };

const HAIES = reiklandSpells.filter(s => s.tradition === 'hedgecraft'), SORCELLERIE = reiklandSpells.filter(s => s.tradition === 'witchcraft');
const ALL = [...HAIES, ...SORCELLERIE];
const contract = s => getSpellContract(s.nom);

describe('Reikland — Hedgecraft et Sorcellerie : contrats', () => {
  test('12 + 12 contrats, sourceBook L31, page imprimée, en-tête = CSV du lot', () => {
    assert.equal(HAIES.length, 12); assert.equal(SORCELLERIE.length, 12);
    for (const s of ALL) {
      const c = contract(s); assert.ok(c, s.nom);
      assert.equal(c.sourceBook, 'L31'); assert.equal(c.isTradition, true);
      assert.equal(c.page, s.page); assert.ok(Number.isInteger(c.page) && c.page >= 119 && c.page <= 130, s.nom);
      assert.deepEqual([c.name, c.type, c.cn, c.range, c.target, c.duration], [s.nom, s.type, s.cn, s.range, s.target, s.duration], s.nom);
      assert.equal(c.domain, s.tradition === 'hedgecraft' ? 'hedgecraft' : 'witchcraft');
      assert.equal(getSpellContract(s.canonical)?.id, c.id, 'résolution par le nom anglais ' + s.canonical);
    }
    assert.equal(getAllSpellContracts().filter(c => c.sourceBook === 'L31' && ['hedgecraft', 'witchcraft'].includes(c.domain)).length, 24);
  });
  test('la description du CSV est reprise dans le contrat', () => {
    for (const s of ALL) assert.ok(contract(s).reminders.includes(s.description.slice(0, 60)), s.nom);
  });
  test('Hedgecraft : ingrédients en simple rappel (décision 4), jamais un fait exigé ni un blocage', async () => {
    const { store } = await encounter();
    for (const s of HAIES) {
      const c = contract(s);
      assert.ok(!(c.effects.facts || []).some(f => /ingr/i.test(f.key + f.label)), s.nom);
      const p = store.previewSpellExecution(c.id, inputFor(c, { targetIds: /^vous$/i.test(c.target) ? ['mage'] : ['foe'] }));
      assert.equal(p.ready, true, s.nom + ' : ' + p.error);
    }
  });
  test('aucune règle de Domaine V4 reprise (décision 6)', () => {
    for (const s of ALL) assert.doesNotMatch(JSON.stringify(contract(s).effects), /Discrétion|Domaine de la/i, s.nom);
  });
  test('les narratifs du livre n’ont aucun effet moteur', () => {
    for (const name of ['Fertilise', 'Onerion', 'Godspakt', 'Lodestone', 'Wayward Path']) {
      const c = contract(reiklandBy(name));
      assert.equal(c.treatment, 'narrative', name); assert.equal(c.effects.type, 'narrative', name);
      for (const key of ['conditions', 'traits', 'healing', 'testModifiers', 'missile', 'damage', 'removeConditionLevels']) assert.equal(key in c.effects, false, name + ' ' + key);
    }
  });
  test('Allié de Wyssan : Peur (1), valeur imprimée citée', () => {
    const c = getSpellContract('Wyssan’s Ally');
    assert.ok(c.reminders.includes('(imprimé « Fear (10) », coquille corrigée)'), 'valeur imprimée citée');
    const options = c.effects.facts.find(f => f.key === 'wyssanTrait').options.map(o => o[1]).join('|');
    assert.match(options, /Peur \(1\)/); assert.doesNotMatch(options, /\(10\)/);
  });
  test('les variantes renvoient à leur sort voisin (décision 2)', () => {
    const voisins = { Badwill: 'Bonne Volonté', Fertilise: 'Doigt Vert', Trankraft: 'Revigorer' };
    for (const [en, voisin] of Object.entries(voisins)) {
      assert.match(contract(reiklandBy(en)).reminders, new RegExp('Sort voisin dans l’outil : [^.]*' + voisin), en);
      assert.ok(getSpellContract(voisin), voisin + ' existe');
    }
  });
});

describe('Reikland — Hedgecraft et Sorcellerie : effets chiffrés', () => {
  test('Mauvaise Volonté : −1 DR à tout Test de Sociabilité dans la zone, aucun autre Test', async () => {
    const { store } = await encounter(); const c = contract(reiklandBy('Badwill'));
    await cast(store, c, { targetIds: ['mage', 'foe'] });
    const p = subject(store, 'foe');
    assert.equal(p.extensions.v5.testModifiers['carac:soc'], -1);
    assert.deepEqual(magicSkillModifiers(p, 'Charme', { carac: 'soc' }).map(m => m.amount), [-1]);
    assert.deepEqual(magicSkillModifiers(p, 'Athlétisme', { carac: 'ag' }), []);
  });
  test('Coagulation : retire 1 + DR États Hémorragique (reçu chiffré), le sort n’en inflige jamais', async () => {
    const { store } = await encounter({ mage: NO_RESERVE }); const c = contract(reiklandBy('Congeal'));
    assert.equal(c.effects.receiptFormulas.hemorragiquesRetires, '1 + DR');
    for (const sl of [4, 6, 9]) {   // DR total : au moins le NI (4)
      const p = store.previewSpellExecution(c.id, inputFor(c, { sl }));
      assert.equal(p.ready, true, p.error);
      assert.equal(p.targetResults[0].quantifiedReminder.hemorragiquesRetires, 1 + sl, 'DR ' + sl);
    }
    assert.ok(!(c.effects.conditions || []).includes('Hémorragique'));
    assert.match(c.reminders, /ne peut pas en infliger/);
  });
  test('Voleur de destin : −1 Chance (reçu), Endurance à −2 DR, durée BFM jours', async () => {
    const { store } = await encounter(); const c = contract(reiklandBy('Fatethief'));
    const p = store.previewSpellExecution(c.id, inputFor(c));
    assert.equal(p.ready, true, p.error);
    assert.deepEqual([p.targetResults[0].quantifiedReminder.chancePerdue, p.targetResults[0].quantifiedReminder.enduranceDR], [1, -2]);
    assert.equal(c.duration, 'Bonus de Force Mentale jours');
  });
  test('Bijou de malheur : −1 DR aux Tests de Jeu ; −1 DR contre la magie nuisible et gravité +20 en rappel chiffré', async () => {
    const { store } = await encounter(); const c = contract(reiklandBy('Woecharm'));
    await cast(store, c, { targetIds: ['foe'] });
    assert.deepEqual(magicSkillModifiers(subject(store, 'foe'), 'Jeu', {}).map(m => m.amount), [-1]);
    assert.equal(c.effects.receiptFormulas.resistanceMagieNuisibleDR, -1);
    assert.equal(c.effects.receiptFormulas.graviteCoupsCritiques, 20);
  });
  test('Malédiction du paria : −2 DR de Sociabilité, Force Mentale Intermédiaire (+0 DR)', () => {
    const f = contract(reiklandBy('Outcast’s Curse')).effects.receiptFormulas;
    assert.equal(f.sociabiliteDR, -2); assert.equal(f.forceMentaleTestDR, 0);
  });
  test('Rebouteux : +1d10 jours par +DR de surpuissance (palier de 1 DR, répétable)', () => {
    const opt = contract(reiklandBy('Bonesetter')).overcast.specific?.find(o => o.id === 'days');
    assert.ok(opt, 'option days'); assert.equal(opt.cost, 1); assert.equal(opt.repeat, true);
  });
  test('Onirion : une boisson de plus par +DR', () => {
    const opt = contract(reiklandBy('Onerion')).overcast.specific?.find(o => o.id === 'drinks');
    assert.ok(opt); assert.equal(opt.cost, 1); assert.equal(opt.repeat, true);
  });
  test('Pierre brise-os : Endurance à −1 DR (le jet de table n’est pas converti)', () => {
    assert.equal(contract(reiklandBy('Bonesnapper')).effects.receiptFormulas.enduranceDR, -1);
  });
});

describe('Reikland — Hedgecraft et Sorcellerie : lancement complet', () => {
  for (const s of ALL) test(s.nom + ' : Store, persistance, Undo, expiration, surpuissance, faits requis', async () => { await verifySpell(contract(s)); });
});
