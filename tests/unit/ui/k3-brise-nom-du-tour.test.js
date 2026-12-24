// K3 : le panneau « Brisé · fuite obligatoire » nomme le combattant dont c'est le Tour (son nom dans la rencontre, s'il a été
// renommé), jamais son identifiant ; « un autre combattant » s'il est introuvable.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createV5BrokenEscapePanel } from '../../../js/ui/v5-broken-escape-panel.js';
import { installDom, collect } from '../audit-blocages/dom-shim.js';

const fighter = (id, name, states = []) => ({ id, name, kind: 'PJ', camp: 'pj', zone: 'active', hp: 12, maxHp: 12, caracs: { M: 4, Ag: 30 }, states, skills: [], talents: [], extensions: { v5: {} } });
const mage = fighter('p-7f3a9c', 'Recette Mage', [{ id: 'b', key: 'brise', name: 'Brisé', level: 2 }]);

const texts = (currentActorId, participants) => {
  const restore = installDom();
  try {
    const state = { combat: { round: 2, currentActorId, participants }, extensions: { v5: { turnIndex: 1 } } };
    const Store = { getFullJSON: () => JSON.stringify(state), listParticipants: () => participants, getLocalRevision: () => 1 };
    const panel = createV5BrokenEscapePanel({ Store }).render(participants, currentActorId);
    return collect(panel, el => typeof el.textContent === 'string' && el.textContent).map(el => el.textContent);
  } finally { restore(); }
};

test('K3 — « Le Tour actuel appartient à » nomme le combattant (nom de la rencontre), pas son identifiant', () => {
  const shooter = fighter('p-91bd04', 'Tireuse (renommée)');
  const lines = texts('p-91bd04', [shooter, mage]);
  assert.ok(lines.includes('Le Tour actuel appartient à Tireuse (renommée).'), lines.join(' | '));
  assert.equal(lines.some(text => text.includes('p-91bd04')), false, 'aucun identifiant brut');
});

test('K3 — combattant du Tour introuvable : « un autre combattant »', () => {
  const lines = texts('p-disparu', [mage]);
  assert.ok(lines.includes('Le Tour actuel appartient à un autre combattant.'), lines.join(' | '));
  assert.equal(lines.some(text => text.includes('p-disparu')), false);
});
