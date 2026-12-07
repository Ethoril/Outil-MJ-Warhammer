import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createMapLink } from '../../../js/core/map-link.js';

// Tour de jeu envoyé à la carte (`mj.turn`, contrat §10, révision du 21/11/2026) : la carte cerne le pion du participant
// actif sur l'écran MJ, pour que le MJ le voie sans cliquer sur chaque pion.
// Révision du 06/12/2026 : `mj.turn` gagne `order` (les ref de l'ordre du tour) et `round`, servis par `getTurnOrder()`.
const pj = (patch = {}) => ({ id: 'a', kind: 'PJ', persistentCharacterId: 'c1', profileId: 'prof', name: 'Renaut', hp: 9, maxHp: 15, states: [], movement: 4, extensions: { v5: {} }, ...patch });
const orc = (patch = {}) => ({ id: 'o', kind: 'PNJ', name: 'Orc', hp: 10, maxHp: 10, states: [], movement: 4, extensions: { v5: {} }, ...patch });
const map = (type, payload = {}) => ({ v: 3, type, from: 'map', payload });

function setup(scene, { active = null, withActive = true, turnOrder } = {}) {
  const sent = [];
  const state = { active, turnOrder };
  const link = createMapLink({ channel: { postMessage: message => sent.push(message), onmessage: null }, getParticipants: () => scene,
    ...(withActive ? { getActiveId: () => state.active } : {}),
    ...(turnOrder !== undefined ? { getTurnOrder: () => state.turnOrder } : {}),
    now: () => 0, setTimer: () => 0, clearTimer: () => {} });
  return { link, sent, state, turns: () => sent.filter(message => message.type === 'mj.turn').map(message => message.payload) };
}

test('mj.turn — l’instantané envoie toujours le participant actif, par la ref de son pion', () => {
  const t = setup([pj(), orc()], { active: 'o' });
  t.link.onMessage(map('map.hello'));
  assert.deepEqual(t.turns(), [{ ref: 'p:o' }]);
  // PJ durable : la ref est celle du personnage persistant, pas du participant.
  t.state.active = 'a';
  t.link.refresh();
  assert.deepEqual(t.turns().at(-1), { ref: 'pj:c1' });
});

test('mj.turn — émis à chaque changement de tour seulement, et ref null hors tour', () => {
  const t = setup([pj(), orc()], { active: 'a' });
  t.link.refresh();
  assert.deepEqual(t.turns(), [{ ref: 'pj:c1' }], 'premier tour annoncé');
  t.link.refresh();
  assert.equal(t.turns().length, 1, 'tour inchangé : rien de renvoyé');
  t.state.active = 'o';
  t.link.refresh();
  t.state.active = null;
  t.link.refresh();
  assert.deepEqual(t.turns(), [{ ref: 'pj:c1' }, { ref: 'p:o' }, { ref: null }]);
  // Un actif qui n'est pas dans la scène ne désigne aucun pion.
  t.state.active = 'fantome';
  t.link.refresh();
  assert.equal(t.turns().length, 3, 'fantôme = hors tour, déjà annoncé');
});

test('mj.turn — un jeu qui ne fournit pas le tour n’envoie jamais le message', () => {
  const t = setup([pj(), orc()], { withActive: false });
  t.link.onMessage(map('map.hello'));
  t.link.refresh();
  assert.equal(t.turns().length, 0);
});

// Révision du 06/12/2026 : `order` et `round` dans le même message que `ref` (contrat §10).

test('mj.turn — avec getTurnOrder : order et round à l’instantané, et à chaque changement de l’un des trois', () => {
  const t = setup([pj(), orc()], { active: 'o', turnOrder: { ids: ['a', 'o'], round: 1 } });
  t.link.onMessage(map('map.hello'));
  assert.deepEqual(t.turns(), [{ ref: 'p:o', order: ['pj:c1', 'p:o'], round: 1 }], 'instantané');
  t.link.refresh();
  assert.equal(t.turns().length, 1, 'rien tant que rien ne change');
  // Changement d’ordre seul (même ref) : le message repart.
  t.state.turnOrder = { ids: ['o', 'a'], round: 1 };
  t.link.refresh();
  assert.deepEqual(t.turns().at(-1), { ref: 'p:o', order: ['p:o', 'pj:c1'], round: 1 });
  // Changement de round seul : le message repart.
  t.state.turnOrder = { ids: ['o', 'a'], round: 2 };
  t.link.refresh();
  assert.deepEqual(t.turns().at(-1), { ref: 'p:o', order: ['p:o', 'pj:c1'], round: 2 });
  // Changement de ref seul : le message repart, order et round suivent.
  t.state.active = 'a';
  t.link.refresh();
  assert.deepEqual(t.turns().at(-1), { ref: 'pj:c1', order: ['p:o', 'pj:c1'], round: 2 });
  // Toujours dans l’instantané (renvoyé même sans changement).
  t.link.onMessage(map('map.hello'));
  assert.equal(t.turns().length, 5);
  assert.deepEqual(t.turns().at(-1), { ref: 'pj:c1', order: ['p:o', 'pj:c1'], round: 2 });
});

test('mj.turn — order filtré sur la scène et sans doublon ; round entier ≥ 1 seulement ; fournisseur null = pas de order', () => {
  const t = setup([pj(), orc()], { active: 'a', turnOrder: { ids: ['a', 'fantome', 'a', 'o'], round: 0 } });
  t.link.onMessage(map('map.hello'));
  assert.deepEqual(t.turns(), [{ ref: 'pj:c1', order: ['pj:c1', 'p:o'] }],
    'id hors scène exclu, doublon déduit, round 0 omis');
  t.state.turnOrder = null;
  t.link.refresh();
  assert.deepEqual(t.turns().at(-1), { ref: 'pj:c1' }, 'fournisseur null : plus de order (aucune frise côté carte)');
  t.state.turnOrder = { ids: [], round: 3.5 };
  t.link.refresh();
  assert.deepEqual(t.turns().at(-1), { ref: 'pj:c1', order: [] }, 'round non entier omis, ordre vide envoyé tel quel');
});

test('mj.turn — sans getTurnOrder, le message reste exactement { ref }', () => {
  const t = setup([pj(), orc()], { active: 'o' });
  t.link.onMessage(map('map.hello'));
  t.state.active = null;
  t.link.refresh();
  assert.deepEqual(t.turns(), [{ ref: 'p:o' }, { ref: null }]);
});
