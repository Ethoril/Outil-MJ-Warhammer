import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

// Audit 1.19 : quand un combattant est « Brisé », le panneau .workspace-broken-escape (flex: none)
// écrase .workspace-resolution jusqu’à 0 px ; et .workspace-disengage a overflow: hidden, qui
// coupe les boutons « Appliquer le désengagement » / « Fermer » sans barre de défilement.
// Sorties attendues : le panneau Brisé est plafonné et défile (la résolution garde de la hauteur),
// et le formulaire de désengagement défile verticalement.
const css = readFileSync(new URL('../../../js/ui/workspace.css', import.meta.url), 'utf8');

test('1.19 — le formulaire de désengagement défile verticalement au lieu d’être rogné', () => {
  const m = css.match(/\.workspace-area\[data-zone="centre"\] > \.workspace-center > \.workspace-disengage\s*{([^}]*)}/);
  assert.ok(m, 'règle .workspace-disengage de la colonne centrale introuvable');
  assert.doesNotMatch(m[1], /overflow:\s*hidden/, `overflow: hidden coupe les boutons sans défilement : ${m[1]}`);
  assert.match(m[1], /overflow-y:\s*auto/, 'overflow-y: auto rend « Appliquer » et « Fermer » atteignables à la roulette');
});

test('1.19 — le panneau « Brisé » est plafonné dans la colonne centrale pour ne pas écraser la résolution à 0 px', () => {
  const m = css.match(/\.workspace-center > \.workspace-broken-escape\s*{([^}]*)}/);
  assert.ok(m, 'aucune règle ne borne .workspace-broken-escape dans .workspace-center : la résolution peut être écrasée à 0 px');
  assert.match(m[1], /max-height:\s*[\d.]+%/, `le panneau Brisé doit occuper au plus une part de la colonne : ${m[1]}`);
  assert.match(m[1], /overflow-y:\s*auto/, 'le panneau Brisé défile en interne quand il est plafonné');
});
