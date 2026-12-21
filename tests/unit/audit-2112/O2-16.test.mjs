// O2-16 — Jouer : champs qui refont tout le rendu à CHAQUE frappe sans `data-focus-key`.
// Le focus part après le premier chiffre ; le deuxième tombe sur la page (raccourcis 1-4 = changement d'onglet, n = tour suivant).
import test from 'node:test';
import assert from 'node:assert/strict';
const R = new URL('../../../', import.meta.url).href;
const { installDom, collect } = await import(R + 'tests/unit/audit-blocages/dom-shim.js');
const { renderResolutionPanel } = await import(R + 'js/ui/resolution-panel.js');
const { createV5BrokenEscapePanel } = await import(R + 'js/ui/v5-broken-escape-panel.js');
installDom();

/** Champs dont la frappe demande un rendu complet (`rendus()` augmente) sans clé pour que `restoreFocusKey` les retrouve. */
function champsQuiPerdentLeFocus(racine, rendus) {
  const perdus = [], gardes = [];
  for (const input of collect(racine, el => el.tagName === 'INPUT' && ['number', 'text'].includes(el.type) && el.listeners.input)) {
    const avant = rendus(); input.value = '4'; input.emit('input');
    if (rendus() > avant) (input.dataset.focusKey ? gardes : perdus).push(input.attributes['aria-label']);
  }
  return { perdus, gardes };
}

test('panneau Brisé : Mouvement et Athlétisme se tapent en entier', () => {
  const brise = { id: 'b', name: 'Bandit', kind: 'PNJ', camp: 'ennemi', zone: 'active', hp: 5, maxHp: 10, caracs: {}, skills: [], states: [{ key: 'brise', name: 'Brisé', level: 1 }], extensions: { v5: {} } };
  let rendus = 0;
  const etat = { combat: { round: 1, currentActorId: 'b', participants: [brise] }, extensions: { v5: { combatId: 'c', turnIndex: 1, brokenEscape: { byActorId: {} } } } };
  // Move (Flee) déjà enregistré, encore visible : l'étape Sprint affiche aussi le jet et le score.
  etat.extensions.v5.brokenEscape.byActorId.b = { turnId: 'c:1:b', fleeCommitted: true, visibleToAnyEnemy: true, sprintCommitted: false };
  const Store = { getLocalRevision: () => 1, listParticipants: () => [brise], getFullJSON: () => JSON.stringify(etat) };
  const panel = createV5BrokenEscapePanel({ Store, refresh: () => { rendus++; } });
  const { perdus, gardes } = champsQuiPerdentLeFocus(panel.render([brise], 'b'), () => rendus);
  assert.ok(gardes.includes('Jet d’Athlétisme pour Sprint'), 'contrôle : le jet, lui, a sa clé');
  assert.equal(gardes.length, 3, 'le jet, le Mouvement et le score d’Athlétisme : ' + gardes);
  assert.deepEqual(perdus, []);
});

test('résolution, arquebuse à salve : recul, servants et stock se tapent en entier', () => {
  const arme = { id: 'gun', kind: 'weapon', name: 'Arquebuse à salve', category: 'Ingénierie', damage: 4, keywords: [{ id: 'salve', parameter: '3' }] };
  const qui = (id, camp, extra = {}) => ({ id, name: id, kind: 'PNJ', camp, zone: 'active', hp: 20, maxHp: 20, caracs: { CC: 40, CT: 40, F: 40, E: 30, Ag: 30, I: 30 }, skills: [], talents: [], states: [], equipment: [], extensions: { v5: {} }, ...extra });
  const actor = qui('tireur', 'pj', { equipment: [arme] }), target = qui('cible', 'ennemi');
  const action = { id: 'tir', type: 'attack', note: 'Arquebuse à salve', attr: 'CT', base: 40, damage: 4, extensions: { fiche: { equipmentId: 'gun' } } };
  let rendus = 0;
  // Dans workspace-view.js, `select` finit toujours par `render()` (l. 1998).
  const handlers = new Proxy({}, { get: (_, nom) => nom === 'select' ? () => { rendus++; } : () => null });
  const panel = renderResolutionPanel({ draft: { attackRoll: '', v5Context: {} }, actor, target, participants: [actor, target], actions: [action], actionKey: 'tir', type: 'attack', groups: { adversaries: [target], allies: [] },
    defense: { value: 'Ag', option: { value: 'Ag', statLabel: 'Esquive' }, options: [{ group: 'caracs', value: 'Ag', label: 'Ag' }] }, handlers, canCalculate: true, canApply: true });
  assert.deepEqual(champsQuiPerdentLeFocus(panel, () => rendus).perdus, []);
});
