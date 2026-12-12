import test, { describe } from 'node:test';
import assert from 'node:assert/strict';
import { createStore } from '../../../js/core/store.js';
import { defenseOptions, defaultDefenseValue } from '../../../js/ui/resolution-panel.js';
import { person } from '../../helpers/divin-b5-fixture.mjs';

const clone = structuredClone;

// Défenseur Champion/Riposte avec une épée : la riposte inflige les dégâts de l'arme de défense.
async function fixtureChampion() {
  let saved = null;
  const persistence = { async load() { return saved && clone(saved); }, async saveAtomic({ state }) { saved = clone(state); return { ok: true }; } };
  const store = createStore({ storage: null, persistence });
  await store.ready;
  const att = { ...person('att', 0), camp: 'ennemi' };
  const champ = { ...person('champ', 0), traits: ['Champion'], talents: [{ id: 'talent-riposte', status: 'resolved', rank: 1 }], extensions: { v5: {} } };
  await store.loadFromJSON({
    schemaVersion: 3,
    reserve: [], log: [], diceLines: [],
    combat: { round: 1, currentActorId: 'att', orderMode: 'manual', order: ['att', 'champ'], participants: [clone(att), clone(champ)] },
    extensions: { v5: { combatId: 'audit-3-12b', turnIndex: 1 } }
  });
  return store;
}

// L'attaquant (CC 40, jet 80) perd l'opposition contre le défenseur (CC 60, jet 10) : riposte due.
const attaque = (store, defense) => store.previewResolution({
  resolutionId: 'audit-3-12b', actorId: 'att', targetId: 'champ', roll: 80,
  action: { type: 'attack', base: 40, attr: 'CC', damage: 2 },
  defense,
  v5: { kind: 'melee', context: { isAction: true } }
});

describe('Audit 3.12b — Champion/Riposte bloqués sur une défense CC (sans dégâts d’arme)', () => {
  test('3.12b — défense CC sans arme : l’aperçu ne bloque plus, la riposte passe à mains nues (BF +0, suite lot l14)', async () => {
    const store = await fixtureChampion();
    const preview = attaque(store, { base: 60, attr: 'CC', roll: 10, v5: { kind: 'melee' } });
    assert.ok(!(preview.unresolved || []).some(text => /dégâts de l’arme utilisée en défense requis/.test(String(text))),
      'la défense CC nue ne doit plus bloquer sur les dégâts de l’arme de défense. unresolved=' + JSON.stringify(preview.unresolved));
    assert.equal(preview.ready, true, 'l’aperçu doit être prêt (riposte à mains nues). unresolved=' + JSON.stringify(preview.unresolved || preview.error));
  });

  test('3.12b — une défense avec arme de mêlée (dégâts renseignés) rend l’aperçu prêt : la sortie existe', async () => {
    const store = await fixtureChampion();
    const preview = attaque(store, { base: 60, attr: 'CC', roll: 10, damage: 3, label: 'Épée', v5: { kind: 'melee' } });
    assert.equal(preview.ready, true, 'aperçu encore bloqué: ' + JSON.stringify(preview.unresolved || preview.error));
    assert.ok(!(preview.unresolved || []).some(text => /dégâts de l’arme utilisée en défense requis/.test(String(text))));
  });

  test('3.12b — défense proposée d’office à un défenseur Riposte/Champion : une arme de mêlée, pas la CC nue', () => {
    const target = { caracs: { CC: 41, Ag: 33 } };
    const options = defenseOptions(target, [{ note: 'Épée', base: 45, type: 'attack', attr: 'CC', damage: 3 }]);
    const defaut = options.find(option => option.value === defaultDefenseValue(options, { preferMeleeWeapon: true }));
    assert.equal(defaut.value, 'jet:index-0', 'la défense d’office doit être l’arme de mêlée (dégâts connus)');
    assert.ok(defaut.damage !== undefined || defaut.damageFormula !== undefined, 'l’option choisie doit porter les dégâts de l’arme, sinon la Riposte reste bloquée');
    assert.equal(defaultDefenseValue(options), 'CC', 'sans Riposte/Champion, le défaut reste inchangé (CC)');
  });
});
