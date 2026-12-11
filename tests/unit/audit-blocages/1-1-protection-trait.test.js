// Audit 1.1 — Protection (X+) / Démoniaque (X+) de Trait bestiaire :
// wardDiceCount ne voyait que les couches de sorts (extensions.v5), pas natureProtection(target).wards,
// donc aucun champ d10 n'était rendu (resolution-panel.js, v5-magic-controls.js, v5-magic-turn.js)
// et les dégâts récurrents de fin de tour re-demandaient « ward0 » en boucle infinie.
import test, { describe } from 'node:test';
import assert from 'node:assert/strict';
import { wardDiceCount, attackNature } from '../../../js/core/v5-magic-combat.js';
import { roundSpellEffects } from '../../../js/core/v5-magic-turn.js';

const person = (id, extra = {}) => ({ id, name: id, camp: 'allie', hp: 12, maxHp: 12,
  caracs: { CC: 30, CT: 30, F: 30, E: 30, Ag: 30, Dex: 30, Int: 30, FM: 40, Soc: 30, M: 4 },
  skills: [], talents: [], traits: [], states: [], extensions: { v5: {} }, ...extra });
const sort = attackNature({ magical: true, spell: true, ranged: true });
const mundane = attackNature({ magical: false, ranged: false });

describe('Audit 1.1 — Protection de Trait bestiaire', () => {
  test('wardDiceCount compte la Protection (X+) du Trait, pas seulement les couches de sorts', () => {
    const warded = person('t', { traits: ['Protection (4+)'] });
    assert.equal(wardDiceCount(warded, sort), 1, 'une Protection de Trait doit demander un d10');
    // Une couche de sort reste comptée, et l\'objet v5 brut reste accepté pour compatibilité.
    assert.equal(wardDiceCount(person('t', { extensions: { v5: { wards: [{ threshold: 6, filter: null }] } } }), sort), 1);
    assert.equal(wardDiceCount({ wards: [{ threshold: 6, filter: null }] }, sort), 1);
    // Démoniaque (X+) ne filtre que les coups non magiques.
    const daemon = person('d', { traits: ['Démoniaque (8+)'] });
    assert.equal(wardDiceCount(daemon, mundane), 1);
    assert.equal(wardDiceCount(daemon, sort), 0);
    // Sans aucune protection : aucun d10.
    assert.equal(wardDiceCount(person('n'), sort), 0);
  });

  test('dégâts récurrents de fin de tour : le d10 de Protection du Trait est demandé puis consommé (pas de boucle infinie)', () => {
    const caster = person('c');
    const target = person('t', { traits: ['Protection (4+)'], extensions: { v5: { spellEffects: [{
      id: 'e1', spellId: 'sp', spellName: 'Lames récurrentes', casterId: 'c', appliedAtRound: 1,
      roundEffect: { phase: 'endOfRound', damage: { formula: '5', ignoreAp: true } }
    }] } } });
    const participants = [caster, target];
    // Sans saisie : le d10 de la Protection du Trait doit être demandé.
    const pending = roundSpellEffects(participants, 'endOfRound', 2, {});
    const wardReq = pending.requests.find(row => row.field === 'spell:e1:ward0');
    assert.ok(wardReq, 'le d10 de Protection 4+ du Trait doit être demandé');
    assert.equal(wardReq.kind, 'd10');
    // Avec la saisie du d10, le calcul doit aboutir : plus aucune question sur la Protection.
    const done = roundSpellEffects(participants, 'endOfRound', 2, { t: { 'spell:e1:ward0': 3 } });
    assert.deepEqual(done.requests.filter(row => /ward/.test(row.field)), [],
      'fournir le d10 doit rendre le calcul prêt, sans redemander ward0 en boucle');
    assert.equal(done.participants.find(p => p.id === 't').hp, 10, '3 < 4+ : la Protection échoue, 5 dégâts − BE 3 = 2 Blessures');
    // Un d10 suffisant annule les dégâts.
    const saved = roundSpellEffects(participants, 'endOfRound', 2, { t: { 'spell:e1:ward0': 9 } });
    assert.deepEqual(saved.requests.filter(row => /ward/.test(row.field)), []);
    assert.equal(saved.participants.find(p => p.id === 't').hp, 12, '9 >= 4+ : la Protection annule les dégâts');
  });
});
