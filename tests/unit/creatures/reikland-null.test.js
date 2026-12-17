// Reikland Miscellanea (L31) p. 20 : Trait de créature Null.
// « Cette créature ne peut lancer aucun sort et ne peut être la cible d'aucun sort. Les sorts lancés à moins de 30 ft ont leur CN doublé ou porté à 4, le pire des deux. »
import test, { describe } from 'node:test';
import assert from 'node:assert/strict';
import { encounter, inputFor, contracts } from '../../helpers/lot3-domain-fixture.js';
import { parseCreatureMagicTrait, creatureMagicReminders, magicActionsFor } from '../../../js/core/creature-magic.js';
import { previewCasting, prepareCastingOptions } from '../../../js/core/v5-magic-casting.js';
import { previewSpellExecution } from '../../../js/core/v5-spell-contracts.js';
import { CREATURE_TRAIT_NAMES } from '../../../js/data/creature-trait-names.js';
import { catalogueTraitOf } from '../../../js/data/creature-trait-catalogue.js';

const NULL = [{ name: 'Null' }];
// Un sort à cible unique qui se prévisualise sans Null : le contrôle négatif de chaque test.
const spellOf = async () => {
  for (const c of contracts) {
    if (/^Vous$/i.test(c.target)) continue;
    const { store } = await encounter();
    if (store.previewSpellExecution(c.id, inputFor(c)).ready === true) return c;
  }
  throw new Error('aucun sort de contrôle');
};

describe('Reikland — Trait Null (p. 20) : catalogue', () => {
  test('Null est un Trait connu du catalogue (L31 p. 20, sans paramètre) et des noms de Traits', () => {
    const entry = catalogueTraitOf('Null');
    assert.ok(entry, 'Null dans le catalogue');
    assert.equal(entry.book, 'L31'); assert.equal(entry.page, 20); assert.equal(entry.param, 'none');
    assert.match(entry.summaryFr, /30 ft/);
    assert.ok(CREATURE_TRAIT_NAMES.includes('Null'));
  });
  test('Swap-strider (p. 34) n\'est pas ajouté : non défini dans le livre', () => {
    assert.equal(catalogueTraitOf('Swap-strider'), null);
    assert.ok(!CREATURE_TRAIT_NAMES.some(n => /swap.?strider/i.test(n)));
  });
  test('le moteur reconnaît le Trait (anglais) et en tire un rappel de 30 ft sans conversion', () => {
    assert.equal(parseCreatureMagicTrait('Null')?.key, 'null');
    const reminders = creatureMagicReminders({ traits: NULL }).join(' ');
    assert.match(reminders, /30 ft/);
    assert.doesNotMatch(reminders, /yard|\b9 ?m\b/i);
    assert.match(reminders, /doubl/);
  });
  test('la version atténuée et l\'Endeavour The Null Hypothesis (p. 23) restent un rappel textuel, sans automatisme', () => {
    const reminders = creatureMagicReminders({ traits: NULL }).join(' ');
    assert.match(reminders, /Null Hypothesis/);
    assert.match(reminders, /p\. ?23/);
  });
});

describe('Reikland — Trait Null : une créature Null ne lance aucun sort', () => {
  test('le catalogue d\'actions de magie ne propose pas l\'Incantation à un Null', () => {
    const mage = { caracs: { Int: 60, FM: 60 }, spells: [{ name: 'Dard' }], traits: [] };
    assert.ok(magicActionsFor(mage).some(a => a.type === 'cast'), 'contrôle : sans Null, l\'Incantation existe');
    assert.ok(!magicActionsFor({ ...mage, traits: NULL }).some(a => a.type === 'cast'));
  });
  test('previewCasting refuse, avec un message en français', () => {
    const spell = { name: 'Dard', cn: 2, wind: 'fire', type: 'lore' };
    const mage = { id: 'm', caracs: { Int: 60, FM: 60 }, skills: [{ name: 'Langue (Magick)', total: 70 }], traits: [], extensions: { v5: {} } };
    assert.notEqual(previewCasting(mage, spell, { roll: 40 }).ready, false, 'contrôle');
    const refused = previewCasting({ ...mage, traits: NULL }, spell, { roll: 40 });
    assert.equal(refused.ready, false);
    assert.match(refused.error, /Null/);
    assert.match(refused.error, /lancer/);
  });
  test('le Trait lu dans extensions.traits compte aussi (profil de Réserve rangé)', () => {
    const refused = previewCasting({ id: 'm', caracs: { Int: 60 }, traits: [], extensions: { traits: NULL, v5: {} } }, { name: 'Dard', cn: 2, wind: 'fire', type: 'lore' }, { roll: 40 });
    assert.equal(refused.ready, false);
  });
  test('l\'incantation à DR saisis (prepareCastingOptions) lève le refus en français', () => {
    const mage = { id: 'm', caracs: { Int: 60, FM: 60 }, traits: [], extensions: { v5: {} } };
    const spell = { name: 'Dard', cn: 2, wind: 'fire', type: 'lore' };
    assert.doesNotThrow(() => prepareCastingOptions(mage, spell, {}), 'contrôle');
    assert.throws(() => prepareCastingOptions({ ...mage, traits: NULL }, spell, {}), error => /Null/.test(error.message) && error.userFacing === true);
  });
  test('previewSpellExecution appelé en direct refuse un lanceur Null (statut null-caster)', async () => {
    const c = await spellOf();
    const { store } = await encounter();
    const [actor, foe] = ['mage', 'foe'].map(id => store.listParticipants().find(p => p.id === id));
    const run = who => previewSpellExecution(who, c.id, [foe], inputFor(c));
    assert.notEqual(run(actor).status, 'null-caster', 'contrôle');
    const refused = run({ ...actor, traits: NULL });
    assert.equal(refused.ready, false);
    assert.equal(refused.status, 'null-caster');
  });
  test('l\'exécution d\'un sort par un lanceur Null est refusée', async () => {
    const c = await spellOf();
    const { store } = await encounter({ mage: { traits: NULL } });
    const p = store.previewSpellExecution(c.id, inputFor(c));
    assert.equal(p.ready, false);
    assert.match(p.error, /Null/);
  });
});

describe('Reikland — Trait Null : une créature Null ne peut être la cible d\'aucun sort', () => {
  test('un sort dirigé vers un Null est refusé, le même sort passe sur une cible ordinaire', async () => {
    const c = await spellOf();
    const ok = await encounter();
    assert.equal(ok.store.previewSpellExecution(c.id, inputFor(c)).ready, true, 'contrôle');
    const { store } = await encounter({ foe: { traits: NULL } });
    const p = store.previewSpellExecution(c.id, inputFor(c));
    assert.equal(p.ready, false);
    assert.equal(p.status, 'null-target');
    assert.match(p.error, /Null/);
    assert.match(p.error, /cible/);
  });
  test('le refus nomme la cible Null parmi plusieurs', async () => {
    const c = await spellOf();
    const { store } = await encounter({ foe: { traits: NULL } });
    const p = store.previewSpellExecution(c.id, { ...inputFor(c), targetIds: ['mage', 'foe'] });
    assert.equal(p.ready, false);
    assert.match(p.error, /foe/);
  });
});
