// Imperium Maledictum : écarts relevés à la relecture des livres (un test par point corrigé).
import { test } from 'node:test';
import { strict as assert } from 'node:assert';
import { roulerCritiqueVehicule, tousLesTraitsVehicule } from '../../../imperium/vehicules.js';
import { VEHICULES_CATALOGUE } from '../../../imperium/donnees/catalogue.js';

/** Dés scriptés : un appel par dé ; dé manquant -> RangeError. */
function desScriptes({ d100 = [], lancer = [] } = {}) {
  const jets = [...d100], valeurs = [...lancer];
  return {
    d100(meta) {
      const e = jets.shift();
      if (e === undefined) throw new RangeError(`d100 non scripté (${JSON.stringify(meta)})`);
      return typeof e === 'number' ? e : { jet: e.jet };
    },
    lancer(expression) {
      if (/^[+-]?\d+$/.test(String(expression).trim())) return Number(expression);
      const e = valeurs.shift();
      if (!e) throw new RangeError(`lancer non scripté (${expression})`);
      assert.equal(e[0], expression);
      return e[1];
    }
  };
}

const vehicule = id => VEHICULES_CATALOGUE.find(v => v.id === id);

// ---------------------------------------------------------------------------
// 1. Skorpius Dunerider (PL p. 111) : seule la zone des passagers est ouverte
// ---------------------------------------------------------------------------

test('Dunerider (PL p. 111) : trait open-passengers, pas open', () => {
  const v = vehicule('skorpius-dunerider');
  assert.ok(v.traits.some(t => t.id === 'open-passengers'));
  assert.ok(!v.traits.some(t => t.id === 'open'));
});

test('Dunerider : critique « chaque occupant » (aéronef 8-9) — le passager seul perd l’armure du véhicule', () => {
  const v = { ...vehicule('skorpius-dunerider'), equipageIds: ['pilote'], passagersIds: ['passager'] };
  const des = desScriptes({ d100: [10, 10], lancer: [['1d10', 8], ['1d10', 3], ['1d10', 3]] });
  const r = roulerCritiqueVehicule({ vehicule: v, occupants: [{ id: 'pilote' }, { id: 'passager' }] }, des);
  assert.equal(r.detail.chaqueOccupant, true);
  const par = Object.fromEntries(r.detail.occupants.map(o => [o.id, o.ignoreArmureVehicule]));
  assert.deepEqual(par, { pilote: false, passager: true });
});

test('open-passengers : la définition cite le MRG p. 84 et le Dunerider (PL p. 111)', () => {
  const d = tousLesTraitsVehicule()['open-passengers'];
  assert.equal(d.page, 84);
  assert.match(d.resume, /Mechanicus Joueur p\. 111/);
});
