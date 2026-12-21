// O1-05 : Puissance totale, dizaines lues sur le jet de départ et non sur le jet retenu après inversion.
import test from 'node:test';
import assert from 'node:assert/strict';
const R = new URL('../../../', import.meta.url).href;
const { previewCasting } = await import(R + 'js/core/v5-magic-casting.js');

test('Slann en Désavantage : 03 retourné en 30, critique sur unité 0, donc 3 dizaines', () => {
  const slann = { id: 's', name: 'Slann', kind: 'Créature', caracs: { FM: 90, Int: 90 }, skills: [], talents: [], equipment: [],
    extensions: { v5: { bestiary: { abilityRefs: ['E0-T-213', 'E0-T-218'] } } } };
  const spell = { name: 'Trait', cn: 4, wind: 'aqshy', type: 'winds' };
  const p = previewCasting(slann, spell, { roll: 3, score: 90, criticalChoice: 'total-power', miscastRoll: 15,
    disadvantageSources: [{ id: 'gene', label: 'Gêne' }] });
  assert.equal(p.test.roll, 30, 'jet retenu');
  assert.equal(p.critical, true, 'critique lu sur 30');
  assert.equal(p.extraOvercastFromCritical, 3, 'dizaines du jet retenu (30)');
});
