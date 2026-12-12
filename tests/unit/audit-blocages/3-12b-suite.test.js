// Audit 3.12b (suite, lot l14) — défense CC gagnante avec Champion/Riposte mais SANS arme de mêlée
// au profil du défenseur : la riposte ne doit plus être bloquée (« dégâts de l'arme utilisée en
// défense requis », resolution.js:1139). Comme toute attaque sans arme, elle se fait à mains nues
// (Bagarre, arme « Mains nues » = BF +0, cf. js/data/reference-snapshot.json) : l'aperçu doit être
// prêt, avec les dégâts de la riposte calculés sur BF.
import test, { describe } from 'node:test';
import assert from 'node:assert/strict';
import { createStore } from '../../../js/core/store.js';
import { person } from '../../helpers/divin-b5-fixture.mjs';

const clone = structuredClone;

// Défenseur Champion/Riposte SANS aucune arme de mêlée dans son profil (défense CC nue par défaut).
async function fixtureChampionSansArme() {
  let saved = null;
  const persistence = { async load() { return saved && clone(saved); }, async saveAtomic({ state }) { saved = clone(state); return { ok: true }; } };
  const store = createStore({ storage: null, persistence });
  await store.ready;
  const att = { ...person('att', 0), camp: 'ennemi' };
  const champ = { ...person('champ', 0), traits: ['Champion'], talents: [{ id: 'talent-riposte', status: 'resolved', rank: 1 }], actions: [], equipment: [], extensions: { v5: {} } };
  await store.loadFromJSON({
    schemaVersion: 3,
    reserve: [], log: [], diceLines: [],
    combat: { round: 1, currentActorId: 'att', orderMode: 'manual', order: ['att', 'champ'], participants: [clone(att), clone(champ)] },
    extensions: { v5: { combatId: 'audit-3-12b-suite', turnIndex: 1 } }
  });
  return store;
}

// L'attaquant (CC 40, jet 80) perd l'opposition contre le défenseur (CC 60, jet 10) : riposte due.
const attaque = (store, defense) => store.previewResolution({
  resolutionId: 'audit-3-12b-suite', actorId: 'att', targetId: 'champ', roll: 80,
  action: { type: 'attack', base: 40, attr: 'CC', damage: 2 },
  defense,
  v5: { kind: 'melee', context: { isAction: true } }
});

describe('3.12b-suite — Riposte/Champion sur défense CC nue, profil sans arme de mêlée', () => {
  test('l’aperçu ne bloque plus sur les dégâts de l’arme de défense : la riposte passe à mains nues (Bagarre)', async () => {
    const store = await fixtureChampionSansArme();
    const preview = attaque(store, { base: 60, attr: 'CC', roll: 10, v5: { kind: 'melee' } });
    assert.ok(!(preview.unresolved || []).some(text => /dégâts de l’arme utilisée en défense requis/.test(String(text))),
      'ne doit plus exiger les dégâts de l’arme de défense quand le défenseur n’a pas d’arme de mêlée. unresolved=' + JSON.stringify(preview.unresolved));
    assert.equal(preview.ready, true, 'l’aperçu doit être prêt (riposte à mains nues BF +0). unresolved=' + JSON.stringify(preview.unresolved || preview.error));
  });

  test('les dégâts de la riposte sont ceux de l’attaque à mains nues (BF +0 du défenseur)', async () => {
    const store = await fixtureChampionSansArme();
    const preview = attaque(store, { base: 60, attr: 'CC', roll: 10, v5: { kind: 'melee' } });
    const riposte = preview.defenderDamage;
    assert.ok(riposte, 'l’aperçu doit porter les dégâts de la riposte (defenderDamage)');
    // person('champ') a F 30 → BF 3 ; « Mains nues » = BF +0 : weaponDamage doit valoir BF, pas 0 ni un blocage.
    assert.equal(riposte.weaponDamage, 3, `la riposte à mains nues doit porter BF +0 = 3 dégâts d’arme (reçu : ${riposte.weaponDamage})`);
    assert.ok(Number(riposte.finalDamage) >= 1, `la riposte doit infliger au moins la touche minimale (reçu : ${JSON.stringify(riposte)})`);
  });
});
