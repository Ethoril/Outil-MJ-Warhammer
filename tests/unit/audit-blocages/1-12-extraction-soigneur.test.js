import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createStore } from '../../../js/core/store.js';

// Audit 1.12 : un projectile fiché (Empaleuse, retrait par Test de Guérison) sur une victime
// qui n'a pas la compétence Guérison sur sa fiche doit pouvoir être retiré par un autre
// participant actif possédant Guérison, ou par un soigneur extérieur saisi par le MJ.

const memory = () => { let saved = null; return { async load() { return saved && structuredClone(saved); },
  async saveAtomic({ state }) { saved = structuredClone(state); return { ok: true }; } }; };

const base = id => ({
  id, name: id.toUpperCase(), kind: id === 't' ? 'PJ' : 'PNJ', camp: id === 't' ? 'pj' : 'ennemi', zone: 'active',
  initiative: 50, hp: 10, maxHp: 10, caracs: { CC: 40, CT: 40, F: 30, E: 40, Ag: 40 },
  skills: [], talents: [], equipment: [], states: [], armor: {}, extensions: { v5: {} }
});

async function fixture() {
  const persistence = memory(), store = createStore({ storage: null, persistence }); await store.ready;
  const victim = base('t');
  victim.extensions.v5.lodgedProjectiles = [{ id: 'lodge-arrow', participantId: 't', ammunitionId: 'arrow-7', ammunitionType: 'fleche', removal: 'heal-test', healTestModifier: 0, removed: false }];
  const healer = base('m');
  healer.camp = 'pj'; healer.skills = [{ id: 'heal-m', name: 'Guérison', total: 60, status: 'resolved', carac: 'Int' }];
  await store.loadFromJSON({ schemaVersion: 3, reserve: [], log: [], diceLines: [],
    combat: { round: 1, currentActorId: 't', order: ['t', 'm'], participants: [victim, healer] } });
  return { store, persistence };
}

test('1.12 — la victime sans Guérison n’est plus bloquée : un autre participant actif avec Guérison peut retirer le projectile', async () => {
  const { store } = await fixture();
  const alone = store.previewV5ProjectileExtraction({ participantId: 't', projectileId: 'lodge-arrow', method: 'heal-test', skillId: 'heal-m', roll: 11 });
  assert.equal(alone.ready, false, 'sans soigneur désigné, le blocage reste affiché (la victime n’a pas Guérison)');
  const plan = store.previewV5ProjectileExtraction({ participantId: 't', projectileId: 'lodge-arrow', method: 'heal-test', healerId: 'm', skillId: 'heal-m', roll: 11 });
  assert.equal(plan.ready, true, `un soigneur allié actif doit pouvoir effectuer le Test de Guérison : ${plan.error || JSON.stringify(plan)}`);
  assert.equal(plan.healerId, 'm');
  const applied = await store.applyV5ProjectileExtraction(plan);
  assert.equal(applied.status, 'applied');
  const after = store.listParticipants().find(row => row.id === 't').extensions.v5.lodgedProjectiles[0];
  assert.equal(after.removed, true);
  assert.equal(after.removalReceipt.healerId, 'm', 'le reçu porte le soigneur effectif');
});

test('1.12 — soigneur extérieur : nom et score de Guérison saisis par le MJ, comme pour les autres Tests de soin', async () => {
  const { store } = await fixture();
  const plan = store.previewV5ProjectileExtraction({ participantId: 't', projectileId: 'lodge-arrow', method: 'heal-test',
    externalHealer: { name: 'Prêtre de Sigmar', score: 55 }, roll: 11 });
  assert.equal(plan.ready, true, `un soigneur extérieur avec score manuel doit débloquer : ${plan.error || JSON.stringify(plan)}`);
  const applied = await store.applyV5ProjectileExtraction(plan);
  assert.equal(applied.status, 'applied');
  const after = store.listParticipants().find(row => row.id === 't').extensions.v5.lodgedProjectiles[0];
  assert.equal(after.removed, true);
  assert.equal(after.removalReceipt.healerName, 'Prêtre de Sigmar');
  assert.equal(after.removalReceipt.healerExternal, true);
  // Un soigneur extérieur incomplet reste signalé, sans boucle vide.
  const incomplete = store.previewV5ProjectileExtraction({ participantId: 't', projectileId: 'lodge-arrow', method: 'heal-test', externalHealer: { name: '', score: NaN }, roll: 11 });
  assert.equal(incomplete.ready, false);
  assert.match(incomplete.error, /soigneur extérieur/u);
});

test('1.12 — la victime possédant Guérison continue de se soigner elle-même (comportement inchangé)', async () => {
  const { store } = await fixture();
  await store.updateParticipant('t', { skills: [{ id: 'heal-t', name: 'Guérison', total: 45, status: 'resolved', carac: 'Int' }] });
  const plan = store.previewV5ProjectileExtraction({ participantId: 't', projectileId: 'lodge-arrow', method: 'heal-test', skillId: 'heal-t', roll: 11 });
  assert.equal(plan.ready, true, plan.error);
  assert.equal((await store.applyV5ProjectileExtraction(plan)).status, 'applied');
});

test('1.12 — le changement de soigneur reconstruit le choix de talent avant le jet', () => {
  const view = readFileSync(new URL('../../../js/ui/workspace-view.js', import.meta.url), 'utf8');
  const block = view.match(/function lodgedProjectilesPanel\([\s\S]*?function equipmentChips\(/)?.[0];
  const change = block.match(/healerSelect\.addEventListener\('change',\s*\(\)\s*=>\s*\{([\s\S]*?)\}\);/)?.[1];
  assert.match(change || '', /refreshObstinate\(\)/);
  assert.match(block, /const healer = healerSubject\(\);\s*const obstinate = healer && renderObstinateChoice\(healer,/);
  assert.match(view, /lodgedProjectilesPanel\(\[participant\],\s*roster\)/, 'la fiche transmet les soigneurs de la rencontre');
});
