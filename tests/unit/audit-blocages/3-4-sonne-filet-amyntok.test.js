// Audit 3.4 — « Sonné » posé par le Filet d’Amyntok (lockConditions: 'until-recovery', recoveryStat: 'Int') :
// après la fin du sort, la fenêtre « Récupérer » doit proposer le Test d’Intelligence (seule méthode que le noyau
// accepte pour un Sonné recoveryStat 'Int'), et ce Test doit retirer l’état. Aujourd’hui le menu ne propose que
// « Test de Résistance » et « Soins reçus », que le noyau refuse (méthode « intelligence » exigée, jamais offerte).
import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { getSpellContract } from '../../../js/core/v5-spell-contracts.js';
import { applySpellEffects, expireSpellEffects } from '../../../js/core/v5-magic-effects.js';
import { recoverV5Condition } from '../../../js/core/v5-effects.js';
import { recoveryMethodsFor } from '../../../js/ui/v5-effect-dialog.js';

const target = () => ({
  id: 't', name: 'Cible', kind: 'PNJ', camp: 'ennemi', zone: 'active', hp: 10, maxHp: 10,
  caracs: { CC: 40, F: 40, E: 40, I: 50, Ag: 40, Int: 50, FM: 40, Soc: 40 },
  skills: [], talents: [], traits: [], states: [], equipment: [], actions: [], extensions: { v5: {} }
});
const filetContract = () => getSpellContract('Filet d’Amyntok');
const filetApplied = () => {
  const contract = filetContract();
  return applySpellEffects(target(), {
    ...contract.effects, id: 'filet-1', spellId: contract.id, spellName: contract.name, casterId: 'c', duration: '2 Rounds'
  }).participant;
};

describe('Audit 3.4 — Sonné du Filet d’Amyntok : Test d’Intelligence proposé et opérant après la fin du sort', () => {
  test('le sort pose Sonné verrouillé par le sort, avec recoveryStat Int', () => {
    const applied = filetApplied();
    const sonne = applied.states.find(state => state.key === 'sonne');
    assert.ok(sonne, 'Sonné acquis par le sort');
    assert.equal(sonne.spellEffectId, 'filet-1');
    assert.equal(sonne.recoveryStat, 'Int');
    assert.deepEqual(sonne.v5Recovery, { kind: 'spell' });
  });

  test('tant que le sort dure, aucune récupération n’est possible (verrou du sort, comportement attendu)', () => {
    const applied = filetApplied();
    const receipt = recoverV5Condition(applied, 'sonne', { method: 'intelligence', test: { success: true, sl: 2 } });
    assert.equal(receipt.removed.length, 0, 'Sonné verrouillé tant que le sort dure');
  });

  test('le menu « Récupérer » propose « Test d’Intelligence » pour un Sonné recoveryStat Int', () => {
    const applied = filetApplied();
    const sonne = applied.states.find(state => state.key === 'sonne');
    const methods = recoveryMethodsFor(sonne);
    assert.ok(methods.some(([id, label]) => id === 'intelligence' && label === 'Test d’Intelligence'),
      `le menu doit proposer le Test d’Intelligence (méthodes offertes : ${methods.map(([id]) => id).join(', ')})`);
  });

  test('après expiration du sort, le menu propose toujours le Test d’Intelligence et ce Test retire le Sonné', () => {
    const applied = filetApplied();
    const expired = expireSpellEffects(applied, { effectId: 'filet-1' }).participant;
    const sonne = expired.states.find(state => state.key === 'sonne');
    assert.ok(sonne, 'Sonné conservé après la fin du sort (until-recovery)');
    assert.equal(sonne.recoveryStat, 'Int', 'recoveryStat conservé après la fin du sort');
    const methods = recoveryMethodsFor(sonne);
    assert.ok(methods.some(([id]) => id === 'intelligence'),
      'après la fin du sort, le menu « Récupérer » doit proposer le Test d’Intelligence');
    const receipt = recoverV5Condition(expired, 'sonne', { method: 'intelligence', test: { success: true, sl: 2 } });
    assert.equal(receipt.needsInput.length, 0, `aucune saisie manquante (reçu : ${JSON.stringify(receipt.needsInput)})`);
    assert.ok(receipt.removed.length >= 1, 'le Test d’Intelligence réussi doit retirer l’état Sonné');
    assert.equal(receipt.participant.states.filter(state => state.key === 'sonne').length, 0, 'plus aucun Sonné');
  });
});
