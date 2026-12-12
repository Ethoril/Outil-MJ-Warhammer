import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

// Audit 3.2 : la fenêtre Chance ouverte depuis « Récupérer… » (chooseV5RecoveryMethod, tool-sheet
// z-index 40 dans MJ.css) s’affiche DERrière la boîte de récupération car workspace.css fixe
// z-index: 30 sur dialog.v5-fortune-dialog[open] (spécificité 0,2,1 > 0,1,1).
// Sortie attendue : Chance/Destin passent au-dessus des fenêtres d’outil (z-index > 40).
const workspace = readFileSync(new URL('../../../js/ui/workspace.css', import.meta.url), 'utf8');
const mj = readFileSync(new URL('../../../MJ.css', import.meta.url), 'utf8');

function zIndexOf(css, regex) {
  const m = css.match(regex);
  assert.ok(m, `règle introuvable : ${regex}`);
  const z = m[1].match(/z-index:\s*(\d+)/);
  assert.ok(z, `pas de z-index dans : ${m[1]}`);
  return Number(z[1]);
}

test('3.2 — la fenêtre Chance/Destin s’ouvre au-dessus de la boîte de récupération (tool-sheet)', () => {
  const zOutil = zIndexOf(mj, /(dialog\.tool-sheet\s*{[^}]*})/);
  const zFortune = zIndexOf(workspace, /(dialog\.v5-fortune-dialog\[open\],\s*dialog\.v5-fate-dialog\[open\]\s*{[^}]*})/);
  assert.ok(
    zFortune > zOutil,
    `z-index de Chance/Destin (${zFortune}) doit être supérieur à celui des fenêtres d’outil (${zOutil}) pour ne pas passer derrière « Récupérer… »`
  );
});
