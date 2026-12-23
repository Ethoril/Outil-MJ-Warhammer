// Maladresses (table Oops!) et victimes d'une Explosion : règles du livre de base V5, par le Store (aperçu puis application).
import test from 'node:test';
import assert from 'node:assert/strict';
import { createStore } from '../../../js/core/store.js';
import { wornWeaponDamage } from '../../../js/core/damage.js';
import { equipmentWithWeaponRepaired } from '../../../js/core/armour-worn.js';
import { decideExcessCritical, excessCriticalsOf, noteExcessCritical } from '../../../js/core/v5-excess-critical.js';
import { excessCriticalFormId } from '../../../js/ui/workspace/excess-critical.js';
import { collectDecisions } from '../../../js/ui/combat-decisions.js';

function memoryPersistence() {
  let state = null;
  return {
    async load() { return state && structuredClone(state); },
    async saveAtomic({ state: next }) { state = structuredClone(next); return { ok: true }; }
  };
}
async function newStore(...participants) {
  const store = createStore({ persistence: memoryPersistence() });
  await store.ready;
  for (const row of participants) await store.addParticipant({ zone: 'active', ...row });
  return store;
}
const live = (store, id) => store.getCombat().participants.get(id);
const NO_ARMOUR = { head: 0, body: 0, arms: 0, legs: 0 };

// V5 p.164 : « An attack that inflicts Damage always causes at least 1 Wound, even if Toughness Bonus and Armour reduce
// the total to 0 or less. » ; table Oops! 10 : « hitting 1 random ally in range using your rolled units die to determine the SL of the hit ».
test('Maladresse 10 : l’allié touché perd au moins 1 Blessure quand BE et armure absorbent tout', async () => {
  const store = await newStore(
    { id: 'a', name: 'Bretteur', camp: 'hero', hp: 12, caracs: { CC: 40, F: 30, E: 30 } },
    { id: 'al', name: 'Allié', camp: 'hero', hp: 8, caracs: { E: 40 }, armor: { head: 2, body: 2, arms: 2, legs: 2 } },
    { id: 'f', name: 'Ennemi', camp: 'foes', hp: 10, caracs: { CC: 30, E: 30 }, armor: NO_ARMOUR });
  const preview = store.previewResolution({ actorId: 'a', targetId: 'f', action: { type: 'attack', attr: 'CC', base: 40, damage: 'BF+0' }, roll: 88,
    defense: { base: 30, roll: 47, v5: { kind: 'melee' } },
    v5: { kind: 'melee', context: { fumbleRoll: 10, allyCandidates: ['al'], fumbleAllySelectionRoll: 50, fumbleAllyUnitsRoll: 0 } } });
  assert.equal(preview.ready, true, preview.unresolved.join(' | '));
  const result = await store.applyResolution(preview);
  assert.equal(result.status, 'applied');
  // BF 3 + DR 0 − BE 4 − PA 2 ≤ 0 : la touche inflige tout de même 1 Blessure.
  assert.equal(live(store, 'al').hp, 7);
});

// V5 p.164 (Damaged Weapons) : « For each point of Damage your weapon receives, reduce its Damage by -1. » ;
// table Oops! 3–4 : « your weapon suffers 1 Damage ».
test('Maladresse 3–4 : l’arme abîmée inflige 1 Dégât de moins au coup suivant', async () => {
  const sword = { id: 'sw', kind: 'weapon', name: 'Épée', category: 'Base', damage: 'BF+4', damageFormula: 'BF+4', reach: 'Moyenne', keywords: [] };
  const store = await newStore(
    { id: 'a', name: 'Bretteur', camp: 'hero', hp: 12, caracs: { CC: 40, F: 30, E: 30 }, equipment: [sword] },
    { id: 'f', name: 'Ennemi', camp: 'foes', hp: 20, caracs: { CC: 30, E: 30 }, armor: NO_ARMOUR });
  const action = { type: 'attack', attr: 'CC', base: 40, damage: 4, damageFormula: 'BF+4', extensions: { fiche: { equipmentId: 'sw' } } };
  const fumble = store.previewResolution({ actorId: 'a', targetId: 'f', action, roll: 88,
    defense: { base: 30, roll: 47, v5: { kind: 'melee' } }, v5: { kind: 'melee', context: { fumbleRoll: 3 } } });
  assert.equal(fumble.ready, true, fumble.unresolved.join(' | '));
  assert.equal((await store.applyResolution(fumble)).status, 'applied');
  const next = store.previewResolution({ actorId: 'a', targetId: 'f', action, roll: 34,
    defense: { base: 30, roll: 47, v5: { kind: 'melee' } }, v5: { kind: 'melee' } });
  // BF 3 + 4 = 7, moins le point de Dégât subi par l’arme.
  assert.equal(next.damage.weaponDamage, 6);
});

// V5 p.186 (Stunned) : « If you possess more Stunned Conditions than your Toughness Bonus, gain the Unconscious Condition. » ;
// table Oops! 10 : « If that is not possible, you somehow hit yourself in the face and gain a Stunned Condition ».
test('Maladresse 10 sans allié : le Sonné gagné qui dépasse le BE rend Inconscient', async () => {
  const store = await newStore(
    { id: 'a', name: 'Bretteur', camp: 'hero', hp: 12, caracs: { CC: 60, F: 30, E: 20 }, states: [{ id: 'st', key: 'sonne', name: 'Sonné', level: 2 }] },
    { id: 'f', name: 'Ennemi', camp: 'foes', hp: 10, caracs: { CC: 30, E: 30 }, armor: NO_ARMOUR });
  const preview = store.previewResolution({ actorId: 'a', targetId: 'f', action: { type: 'attack', attr: 'CC', base: 60, damage: 'BF+0' }, roll: 88,
    defense: { base: 30, roll: 47, v5: { kind: 'melee' } },
    v5: { kind: 'melee', context: { fumbleRoll: 10, allyCandidates: [], allyRangeConfirmed: true } } });
  assert.equal(preview.ready, true, preview.unresolved.join(' | '));
  assert.equal((await store.applyResolution(preview)).status, 'applied');
  // 3 Sonné pour un BE de 2.
  assert.ok(live(store, 'a').states.some(row => row.key === 'inconscient'), JSON.stringify(live(store, 'a').states));
});

const explosionSetup = () => newStore(
  { id: 'shooter', name: 'Tireur', camp: 'hero', hp: 20, caracs: { CT: 60, F: 40, E: 30 } },
  { id: 'primary', name: 'Cible', camp: 'foes', hp: 20, maxHp: 20, caracs: { E: 30 }, armor: NO_ARMOUR },
  { id: 'secondary', name: 'Voisin', camp: 'foes', hp: 2, maxHp: 12, caracs: { E: 30 }, armor: NO_ARMOUR, extensions: { v5: { hasMomentum: true } } });
const explosionInput = { actorId: 'shooter', targetId: 'primary', roll: 21, attackContext: { ranged: true },
  action: { type: 'attack', attr: 'CT', base: 60, damage: 8, qualities: [{ id: 'explosion', parameter: '3' }] },
  v5: { kind: 'ranged', context: { explosionTargetIds: ['primary', 'secondary'], explosionLocationRollsById: { secondary: 35 } } } };

// V5 p.164 : « If the Wounds lost exceed the target's remaining Wounds, they suffer a Critical Wound (see page 171). » ;
// p.304 (Blast) : « Targets take Weapon Damage -- but not SL Damage ».
test('Explosion : la victime secondaire dont les Blessures perdues dépassent ses PV subit une Blessure Critique', async () => {
  const store = await explosionSetup();
  const preview = store.previewResolution(explosionInput);
  const row = preview.secondaryTargets.find(item => item.participantId === 'secondary');
  // 8 dégâts − BE 3 = 5 Blessures pour 2 PV restants : 3 au-delà de 0.
  assert.equal(row.damage.finalDamage, 5);
  assert.ok(row.critical, 'aucune Blessure Critique proposée pour la victime secondaire');
});

// V5 p.168 (Losing Momentum) : « You lose Momentum when you lose a Melee Test [...] suffer Damage, or have a Condition inflicted upon you. »
test('Explosion : la gravité saisie, +10 par Blessure au-delà de 0, donne la ligne du critique ; la victime perd son Élan', async () => {
  const store = await explosionSetup();
  assert.equal(store.previewResolution(explosionInput).ready, false, 'sans gravité, l’application attend');
  const preview = store.previewResolution({ ...explosionInput, v5: { ...explosionInput.v5, context: { ...explosionInput.v5.context, whirlwindRolls: { secondary: { secondEffect: 5 } } } } });
  assert.equal(preview.ready, true, preview.unresolved.join(' | '));
  assert.equal((await store.applyResolution(preview)).status, 'applied');
  assert.equal(live(store, 'secondary').hp, 0);
  assert.equal(live(store, 'secondary').extensions.v5.criticalWounds[0].effectRoll, 35);
  assert.notEqual(live(store, 'secondary').extensions?.v5?.hasMomentum, true);
});

test('Arme abîmée : jamais sous BF+0, et la réparation rend les Dégâts imprimés (p. 153, 164)', () => {
  const action = { damage: 1, damageFormula: 'BF+1', extensions: { fiche: { equipmentId: 'sw' } } };
  const owner = { equipment: [{ id: 'sw', kind: 'weapon', name: 'Dague', extensions: { v5: { damage: 3, destroyed: false } } }] };
  assert.equal(wornWeaponDamage(owner, action), 'BF+0');
  const repaired = { equipment: equipmentWithWeaponRepaired(owner, 'sw') };
  assert.equal(wornWeaponDamage(repaired, action), 'BF+1');
  assert.deepEqual(repaired.equipment[0].extensions.v5, { destroyed: false });
  assert.equal(wornWeaponDamage({}, action), 'BF+1', 'sans le champ, rien ne change');
});

test('Maladresse 10 : l’allié passé sous 0 doit une Blessure Critique, lancée ensuite dans « À décider »', async () => {
  const store = await newStore(
    { id: 'a', name: 'Bretteur', camp: 'hero', hp: 12, caracs: { CC: 40, F: 30, E: 30 } },
    { id: 'al', name: 'Allié', camp: 'hero', hp: 2, caracs: { E: 30 }, armor: NO_ARMOUR },
    { id: 'f', name: 'Ennemi', camp: 'foes', hp: 10, caracs: { CC: 30, E: 30 }, armor: NO_ARMOUR });
  const preview = store.previewResolution({ actorId: 'a', targetId: 'f', action: { type: 'attack', attr: 'CC', base: 40, damage: 'BF+4' }, roll: 88,
    defense: { base: 30, roll: 47, v5: { kind: 'melee' } },
    v5: { kind: 'melee', context: { fumbleRoll: 10, allyCandidates: ['al'], fumbleAllySelectionRoll: 50, fumbleAllyUnitsRoll: 0 } } });
  assert.equal((await store.applyResolution(preview)).status, 'applied');
  const [due] = excessCriticalsOf(live(store, 'al'));
  assert.equal(due.excess, 2);
  const decision = collectDecisions({ participants: store.listParticipants() }, store).find(row => row.kind === 'critique-du');
  assert.equal(decision.participantId, 'al');
  assert.equal(decision.id, excessCriticalFormId('al', due));
  await assert.rejects(async () => store.decideExcessCritical('al', due.id, { roll: null }), /gravité/);
  await store.decideExcessCritical('al', due.id, { roll: 5 });
  assert.equal(excessCriticalsOf(live(store, 'al')).length, 0);
  assert.equal(live(store, 'al').extensions.v5.criticalWounds[0].effectRoll, 25);
  assert.ok(live(store, 'al').states.some(row => row.key === 'hemorragique'), 'corps 16–25 : +1 Hémorragique');
  await store.undo();
  assert.equal(excessCriticalsOf(live(store, 'al')).length, 1, 'un seul ↶ rend la dette');
  await store.decideExcessCritical('al', due.id, { decision: 'dismiss' });
  assert.equal(live(store, 'al').extensions.v5.criticalWounds, undefined);
});

test('Critiques d’excédent d’une même source : identifiants uniques, même après en avoir soldé un', () => {
  let person = { id: 'p', hp: 0, extensions: { v5: {} } };
  const hit = () => noteExcessCritical(person, 1, { id: 'sort' });
  hit(); hit();
  person = decideExcessCritical(person, { id: 'sort:excess:p', decision: 'dismiss' }).participant;
  hit(); hit();
  const ids = excessCriticalsOf(person).map(row => row.id);
  assert.equal(ids.length, 3);
  assert.equal(new Set(ids).size, 3);
});
