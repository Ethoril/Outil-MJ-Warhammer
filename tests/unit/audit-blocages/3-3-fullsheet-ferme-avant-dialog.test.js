import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

// Audit 3.3 : depuis « Fiche complète » (fond .workspace-fullsheet-backdrop z-index 68), le clic sur
// « Modifier… » (data-workspace-action="edit-participant") ouvre la fenêtre d’édition (tool-sheet
// z-index 40) SANS fermer la fiche complète → le dialogue reste masqué derrière le fond sombre.
// Sortie attendue : le cas « edit-participant » ferme la fiche complète (closeFullSheet) AVANT
// d’ouvrir la fenêtre « Modifier… ».
const view = readFileSync(new URL('../../../js/ui/workspace-view.js', import.meta.url), 'utf8');

test('3.3 — « Modifier… » de la fiche complète ferme le fond plein écran avant d’ouvrir la fenêtre d’édition', () => {
  const m = view.match(/case 'edit-participant':\s*([\s\S]*?)\n\s*break;/);
  assert.ok(m, 'cas edit-participant introuvable dans workspace-view.js');
  const corps = m[1];
  const fermeture = corps.indexOf('closeFullSheet()');
  const ouverture = corps.indexOf('callbacks.editParticipant(');
  assert.ok(ouverture >= 0, 'le cas appelle callbacks.editParticipant');
  assert.ok(fermeture >= 0, 'le cas doit appeler closeFullSheet() : le backdrop z-index 68 masque sinon la fenêtre z-index 40');
  assert.ok(fermeture < ouverture, 'closeFullSheet() doit être appelé AVANT callbacks.editParticipant(...)');
});

test('3.3 — la demande de dé d’un trait ferme la fiche avant d’ouvrir son dialogue', () => {
  const block = view.match(/bindEncounterBlock\(encounter, \{[\s\S]*?blocks\.push\(encounter\);/)?.[0];
  assert.ok(block, 'bloc de résolution des traits');
  const ask = block.slice(block.indexOf('ask:'));
  assert.ok(ask.indexOf('closeFullSheet()') >= 0);
  assert.ok(ask.indexOf('closeFullSheet()') < ask.indexOf('openV5EffectInputDialog('));
});
