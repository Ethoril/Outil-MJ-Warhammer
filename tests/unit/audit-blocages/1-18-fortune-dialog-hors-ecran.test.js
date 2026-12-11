import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

// Audit 1.18 : sous 716 px, la fenêtre Chance (dialog.v5-fortune-dialog[open]) s'ouvre hors écran
// à gauche (left: calc(50% - 358px)) et devient incliquable. Sortie attendue : le positionnement
// côte à côte ne s'applique qu'en grand écran ; en petit écran la fenêtre garde le centrage en
// ligne posé par le script (inset:0, margin:auto, max-height: calc(100dvh - 32px)).
const css = readFileSync(new URL('../../../js/ui/workspace.css', import.meta.url), 'utf8');

/** Pile des en-têtes de blocs ({...}) englobant `idx`, commentaires et chaînes ignorés. */
function enclosingHeaders(source, idx) {
  const stack = [];
  let headerStart = 0;
  let i = 0;
  while (i < idx && i < source.length) {
    const c = source[i];
    if (c === '/' && source[i + 1] === '*') { const e = source.indexOf('*/', i + 2); i = e < 0 ? source.length : e + 2; continue; }
    if (c === '"' || c === "'") { i += 1; while (i < source.length && source[i] !== c) i += source[i] === '\\' ? 2 : 1; i += 1; continue; }
    if (c === '{') { stack.push(source.slice(headerStart, i).replace(/\/\*[\s\S]*?\*\//g, '').trim()); headerStart = i + 1; }
    else if (c === '}') { stack.pop(); headerStart = i + 1; }
    else if (c === ';') { headerStart = i + 1; }
    i += 1;
  }
  return stack;
}

const snippets = [
  'dialog.v5-fortune-dialog[open], dialog.v5-fate-dialog[open] {',
  'dialog.v5-fortune-dialog[open] { left:',
  'dialog.v5-fate-dialog[open] { left:'
];

test('1.18 — le positionnement côte à côte de Chance/Destin ne s’applique qu’à partir de 760 px', () => {
  for (const snippet of snippets) {
    const idx = css.indexOf(snippet);
    assert.ok(idx >= 0, `règle introuvable : ${snippet}`);
    const headers = enclosingHeaders(css, idx);
    assert.ok(
      headers.some(h => h.startsWith('@media') && h.includes('min-width: 760px')),
      `"${snippet}" doit être englobée dans @media (min-width: 760px) ; contexte actuel : ${JSON.stringify(headers)}`
    );
  }
});

test('1.18 — aucune règle hors média ne fixe un left non borné ou un max-height réduit à 0 pour Chance/Destin', () => {
  for (const snippet of snippets) {
    const idx = css.indexOf(snippet);
    const headers = enclosingHeaders(css, idx);
    const topLevel = headers.length === 0;
    if (topLevel) {
      const body = css.slice(idx, css.indexOf('}', idx));
      assert.doesNotMatch(body, /left:\s*calc\(50%/, 'à toutes largeurs, left ne doit pas sortir du viewport');
      assert.doesNotMatch(body, /max-height:\s*calc\(100dvh - 250px\)/, 'à toutes largeurs, max-height ne doit pas pouvoir tomber à 0 px');
    }
  }
});
