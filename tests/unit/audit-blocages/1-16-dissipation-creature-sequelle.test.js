// Audit 1.16 — (a) une créature « Lanceur de sorts » sans compétence Langue (Magick) imprimée est refusée
// en dissipation par languageRestriction, alors qu'elle incante pourtant avec la base de son Trait ;
// (b) previewDispelPersistent avale error.needsInput (séquelle), contrairement à previewDispelCasting.
import test, { describe } from 'node:test';
import assert from 'node:assert/strict';
import { createStore } from '../../../js/core/store.js';
import { previewDispelCasting, previewDispelPersistent } from '../../../js/core/v5-magic-dispel.js';

const wizard = (id, extra = {}) => ({ id, name: id, kind: 'PJ', camp: 'pj', hp: 30, maxHp: 30, zone: 'active',
  caracs: { Int: 55, FM: 50, E: 30, F: 30, Ag: 40, I: 40, M: 4 },
  skills: [{ name: 'Langue (Magick)', total: 55 }], states: [], equipment: [], ...extra });
// Créature de bestiaire « Lanceur de sorts » : aucun skill Langue (Magick) sur la fiche.
const beast = id => ({ id, name: id, kind: 'PNJ', camp: 'ennemi', hp: 30, maxHp: 30, zone: 'active',
  caracs: { CC: 40, CT: 40, F: 60, E: 40, Ag: 40, Dex: 30, Int: 40, FM: 40, I: 30, Soc: 30, M: 4 },
  skills: [], talents: [], traits: ['Lanceur de sorts'], states: [], equipment: [], extensions: { v5: {} } });
const HEAD = { id: 'sq-loc', type: 'loc-dr', loc: 'head', amount: -1, label: 'Tête : −1 DR' };

async function combat(people) {
  const store = createStore(); await store.ready;
  await store.loadFromJSON({ schemaVersion: 3, reserve: [], combat: { round: 1, currentActorId: people[0].id, order: people.map(p => p.id), participants: people }, log: [], diceLines: [] });
  return store;
}
const person = (store, id) => store.listParticipants().find(p => p.id === id);
const casting = { testSl: 5, matchingReserve: 0, totalCastingSl: 5, cn: 4 };
const facts = dispellerId => ({ dispellerId, distance: 10, visible: true, roll: 24 });
async function persistent(store, owner = 'a') {
  await store.applySpellEffects(owner, { id: 'layer-' + owner, spellId: 'test-spell', spellName: 'Sort de test', casterId: 'c', cn: 8, castExecutionId: 'cast-1', duration: '10 Rounds', statModifiers: { Ag: 10 } });
  return person(store, owner).extensions.v5.spellEffects[0];
}

describe('Audit 1.16 — Dissipation', () => {
  test('les deux Dissipations de l’Élémentaire de mer appliquent la séquelle de Force', () => {
    const elemental = { ...beast('sea'), profileId: 'E0-P-909', traits: [], extensions: { v5: {
      sequelaEffects: { rows: [
        { id: 'lost-strength', type: 'char', carac: 'F', amount: -10 },
        { id: 'lost-intelligence', type: 'char', carac: 'Int', amount: -20 }
      ] }
    } } };
    const effect = { id: 'layer-a', spellId: 'test-spell', spellName: 'Sort de test', casterId: 'c', cn: 8,
      castExecutionId: 'cast-1', duration: '10 Rounds', expiresAtRound: 11 };
    const reaction = previewDispelCasting(elemental, casting, facts('sea'));
    const persistent = previewDispelPersistent(elemental, effect, facts('sea'));
    for (const preview of [reaction, persistent]) {
      assert.equal(preview.allowed, true, preview.reason);
      assert.equal(preview.score, 60, 'Force 60 + 10 de base − 10 de séquelle de Force');
    }
  });

  test('créature « Lanceur de sorts » : la dissipation n’est pas refusée faute de compétence Langue imprimée', async () => {
    const store = await combat([beast('b'), wizard('a'), wizard('c')]);
    const effect = await persistent(store);
    const reaction = store.previewDispelCasting(casting, facts('b'));
    assert.notEqual(reaction.allowed, false, 'réaction : la créature lanceur doit pouvoir dissiper — ' + reaction.reason);
    assert.equal(typeof reaction.dispellerSl, 'number');
    const extended = store.previewDispelPersistent(effect, facts('b'));
    assert.equal(extended.allowed, true, 'persistant : la créature lanceur doit pouvoir dissiper — ' + extended.reason);
  });

  test('dissipation persistante avec séquelle : la question needsInput est propagée (pas avalée)', () => {
    // Appel direct au moteur : le Store ne conserve pas sequelaEffects à l'hydratation.
    const d = wizard('d', { extensions: { v5: { sequelaEffects: { rows: [HEAD] } } } });
    const effect = { id: 'layer-a', spellId: 'test-spell', spellName: 'Sort de test', casterId: 'c', cn: 8, castExecutionId: 'cast-1', duration: '10 Rounds', expiresAtRound: 11 };
    // Référence : la réaction propage déjà la question.
    const reaction = previewDispelCasting(d, casting, facts('d'));
    assert.ok(Array.isArray(reaction.needsInput) && reaction.needsInput.some(row => row.field === 'sequelaUses:head'),
      'previewDispelCasting propage needsInput');
    // Persistant : idem, la question doit repartir avec sa ligne et son chemin de réponse.
    const extended = previewDispelPersistent(d, effect, facts('d'));
    assert.equal(extended.allowed, false);
    assert.match(extended.reason, /Séquelle/);
    assert.ok(Array.isArray(extended.needsInput) && extended.needsInput.some(row => row.field === 'sequelaUses:head'),
      'previewDispelPersistent doit propager needsInput pour que le panneau rende le sélecteur Oui/Non');
    assert.ok(extended.needsInput.every(row => typeof row.answerAt === 'string' && row.answerAt.length > 0),
      'chaque question doit porter son answerAt');
    // La sortie existe : répondre à la question débloque la dissipation.
    const answered = previewDispelPersistent(d, effect, { ...facts('d'), conditionContext: { 'sequelaUses:head': true } });
    assert.equal(answered.allowed, true, 'répondre à la séquelle doit rendre la dissipation possible — ' + answered.reason);
  });
});
