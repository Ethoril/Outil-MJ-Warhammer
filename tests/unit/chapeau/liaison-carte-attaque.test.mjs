// Issue d'une attaque montrée sur la carte (contrat §9.3, révision du 27/11/2026, version 3 inchangée) : protocole neutre.
// `attack({ attackerId, targetId, outcome, damage })` résout les deux participants, applique les refus et poste
// `fx.attack { attackerRef, targetRef, outcome, damage? }`. Le jeu décide de l'issue ; le protocole n'en connaît aucune règle.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createMapLinkProtocol, MAP_LINK_VERSION, ATTACK_OUTCOMES } from '../../../js/core/map-link-protocol.js';

/** Projection d'essai : un pion par participant, `ref` = `t:<id>`, sauf `sansRef` qui n'en a pas. */
const projection = {
  refOf: participant => (participant.id === 'sansRef' ? null : `t:${participant.id}`),
  tokenStates: participants => Object.fromEntries(participants.filter(participant => participant.id !== 'sansRef')
    .map(participant => [`t:${participant.id}`, { ref: `t:${participant.id}`, label: participant.name }]))
};
const scene = [{ id: 'a', name: 'Attaquant' }, { id: 'b', name: 'Cible' }, { id: 'sansRef', name: 'Sans pion' }];

function linked() {
  const sent = [];
  const link = createMapLinkProtocol({ channel: { postMessage: message => sent.push(structuredClone(message)), onmessage: null },
    projection, getParticipants: () => scene, now: () => 42, setTimer: () => 0, clearTimer: () => {} });
  sent.length = 0;
  return { link, sent, attacks: () => sent.filter(message => message.type === 'fx.attack') };
}

test('fx.attack — les cinq issues du contrat, liste figée', () => {
  assert.deepEqual([...ATTACK_OUTCOMES], ['hit', 'miss', 'critical', 'parried', 'dodged']);
  assert.ok(Object.isFrozen(ATTACK_OUTCOMES));
});

test('fx.attack — chaque issue part avec les deux ref, enveloppe du protocole', () => {
  for (const outcome of ['hit', 'miss', 'critical', 'parried', 'dodged']) {
    const { link, sent } = linked();
    assert.equal(link.attack({ attackerId: 'a', targetId: 'b', outcome }), true, outcome);
    assert.equal(sent.length, 1, outcome);
    const [message] = sent;
    assert.equal(message.type, 'fx.attack');
    assert.equal(message.v, MAP_LINK_VERSION);
    assert.equal(message.from, 'outil-mj');
    assert.equal(message.at, 42);
    assert.equal(typeof message.seq, 'number');
    assert.deepEqual(message.payload, { attackerRef: 't:a', targetRef: 't:b', outcome }, outcome);
    assert.equal('damage' in message.payload, false, `${outcome} : damage absent faute d'être chiffré`);
  }
});

test('fx.attack — damage présent seulement s’il est chiffré', () => {
  const { link, attacks } = linked();
  link.attack({ attackerId: 'a', targetId: 'b', outcome: 'hit', damage: 4 });
  link.attack({ attackerId: 'a', targetId: 'b', outcome: 'critical', damage: 0 });
  link.attack({ attackerId: 'a', targetId: 'b', outcome: 'hit', damage: undefined });
  link.attack({ attackerId: 'a', targetId: 'b', outcome: 'hit', damage: null });
  link.attack({ attackerId: 'a', targetId: 'b', outcome: 'hit', damage: Number.NaN });
  link.attack({ attackerId: 'a', targetId: 'b', outcome: 'hit', damage: -2 });
  link.attack({ attackerId: 'a', targetId: 'b', outcome: 'hit', damage: '3' });
  const payloads = attacks().map(message => message.payload);
  assert.equal(payloads.length, 7);
  assert.equal(payloads[0].damage, 4);
  assert.equal(payloads[1].damage, 0, 'zéro chiffré par le jeu : transmis tel quel');
  for (const payload of payloads.slice(2)) assert.equal('damage' in payload, false, JSON.stringify(payload));
});

test('fx.attack — rien ne part sans ref, pour un participant inconnu, ou pour une issue hors liste', () => {
  const { link, sent } = linked();
  const refused = [
    { attackerId: 'sansRef', targetId: 'b', outcome: 'hit' },
    { attackerId: 'a', targetId: 'sansRef', outcome: 'hit' },
    { attackerId: 'inconnu', targetId: 'b', outcome: 'hit' },
    { attackerId: 'a', targetId: 'inconnu', outcome: 'miss' },
    { attackerId: 'a', targetId: null, outcome: 'hit' },
    { attackerId: undefined, targetId: 'b', outcome: 'hit' },
    { attackerId: 'a', targetId: 'b', outcome: 'fumble' },
    { attackerId: 'a', targetId: 'b', outcome: 'HIT' },
    { attackerId: 'a', targetId: 'b', outcome: undefined },
    { attackerId: 'a', targetId: 'b', outcome: 'toString' }
  ];
  for (const request of refused) assert.equal(link.attack(request), false, JSON.stringify(request));
  assert.equal(link.attack(), false, 'appel sans argument');
  assert.deepEqual(sent, [], 'aucun message');
});
