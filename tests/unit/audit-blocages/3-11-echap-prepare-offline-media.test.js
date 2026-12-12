import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

// Audit 3.11 : (1) Échap cible le PREMIER dialog[open] au lieu du dernier → avec 2 fenêtres ouvertes,
// Échap dans un champ du 2nd ne fait rien et sur un bouton du 2nd ferme le 1er ; (2) .prepare-view coupe
// « Lancer la rencontre » (overflow: hidden) ; (3) #offline-banner (position: fixed, z-index 9999, sans
// bouton fermer) couvre le bas de l’écran ; (4) @media (min-width: 1000px) de workspace.css non refermée
// et commentaire /* cassé avant « LOT G4 ».
// Sorties attendues : Échap ferme le dernier dialog[open], le corps « Préparer une rencontre » défile,
// la hauteur du bandeau hors-ligne est réservée, le fichier CSS est bien formé.

const workspace = readFileSync(new URL('../../../js/ui/workspace.css', import.meta.url), 'utf8');
const mj = readFileSync(new URL('../../../MJ.css', import.meta.url), 'utf8');

// ---- Helpers d’analyse CSS (commentaires et chaînes ignorés) ----
function enclosingHeaders(source, idx) {
  const stack = [];
  let headerStart = 0;
  let i = 0;
  while (i < idx && i < source.length) {
    const c = source[i];
    if (c === '/' && source[i + 1] === '*') { const e = source.indexOf('*/', i + 2); i = e < 0 ? source.length : e + 2; continue; }
    if (c === '"' || c === "'") { i += 1; while (i < source.length && source[i] !== c) i += source[i] === '\\' ? 2 : 1; i += 1; continue; }
    if (c === '{') { stack.push(source.slice(headerStart, i).trim()); headerStart = i + 1; }
    else if (c === '}') { stack.pop(); headerStart = i + 1; }
    else if (c === ';') { headerStart = i + 1; }
    i += 1;
  }
  return stack;
}

function braceBalance(source) {
  let depth = 0;
  let i = 0;
  while (i < source.length) {
    const c = source[i];
    if (c === '/' && source[i + 1] === '*') { const e = source.indexOf('*/', i + 2); i = e < 0 ? source.length : e + 2; continue; }
    if (c === '"' || c === "'") { i += 1; while (i < source.length && source[i] !== c) i += source[i] === '\\' ? 2 : 1; i += 1; continue; }
    if (c === '{') depth += 1;
    else if (c === '}') depth -= 1;
    i += 1;
  }
  return depth;
}

function insideComment(source, idx) {
  let i = 0;
  while (i < idx && i < source.length) {
    if (source[i] === '/' && source[i + 1] === '*') {
      const e = source.indexOf('*/', i + 2);
      const end = e < 0 ? source.length : e + 2;
      if (idx >= i && idx < end) return true;
      i = end;
      continue;
    }
    i += 1;
  }
  return false;
}

// ---- Partie clavier : Échap doit fermer le DERNIER dialog[open] ----
let listener = null;
const dialogs = [];
function makeDialog(name) {
  return {
    tagName: 'DIALOG',
    name,
    closed: false,
    contains: target => target.ownerDialog === name,
    dispatchEvent: event => event.type === 'cancel',
    close() { this.closed = true; }
  };
}
globalThis.document = {
  addEventListener: (type, fn) => { if (type === 'keydown') listener = fn; },
  getElementById: () => null,
  querySelector: sel => (sel === 'dialog[open]' ? dialogs[0] || null : null),
  querySelectorAll: sel => (sel === 'dialog[open]' ? dialogs : []),
  body: { appendChild() {} }
};
const { initKeyboardShortcuts } = await import('../../../js/ui/keyboard.js');
initKeyboardShortcuts({ canUndo: () => false }, {}, () => {});

async function pressEscape(target) {
  await listener({ key: 'Escape', code: 'Escape', target, preventDefault() {} });
}

test('3.11 — avec deux fenêtres ouvertes, Échap sur un bouton du 2nd ferme le 2nd, pas le 1er', async () => {
  const d1 = makeDialog('premier');
  const d2 = makeDialog('second');
  dialogs.length = 0;
  dialogs.push(d1, d2);
  await pressEscape({ tagName: 'BUTTON', ownerDialog: 'second' });
  assert.equal(d2.closed, true, 'Échap doit fermer la fenêtre ouverte en dernier (celle qui contient la cible)');
  assert.equal(d1.closed, false, 'la première fenêtre doit rester ouverte');
});

test('3.11 — Échap dans un champ du second dialogue ferme ce second dialogue', async () => {
  const d1 = makeDialog('premier');
  const d2 = makeDialog('second');
  dialogs.length = 0;
  dialogs.push(d1, d2);
  await pressEscape({ tagName: 'INPUT', ownerDialog: 'second' });
  assert.equal(d2.closed, true, 'la saisie dans la fenêtre du dessus ne doit pas empêcher sa fermeture par Échap');
  assert.equal(d1.closed, false);
});

test('3.11 — avec une seule fenêtre ouverte, Échap la ferme toujours', async () => {
  const d1 = makeDialog('seul');
  dialogs.length = 0;
  dialogs.push(d1);
  await pressEscape({ tagName: 'BUTTON', ownerDialog: 'seul' });
  assert.equal(d1.closed, true);
});

// ---- Partie CSS : structure du fichier ----
test('3.11 — workspace.css est bien formé : accolades équilibrées hors commentaires', () => {
  assert.equal(braceBalance(workspace), 0, 'chaque { doit avoir son } (le @media de 1000 px doit être refermé)');
});

test('3.11 — le bloc @media (min-width: 1000px) de la préparation est refermé avant le LOT F3', () => {
  const idxPrepare = workspace.indexOf('.tool-sheet-body > .prepare-view > .encounter-composition li');
  assert.ok(idxPrepare >= 0);
  const idxF3 = workspace.indexOf('LOT F3', idxPrepare);
  assert.ok(idxF3 > idxPrepare);
  const headers = enclosingHeaders(workspace, idxF3);
  assert.deepEqual(headers, [], `le commentaire LOT F3 doit être au niveau racine, pas dans : ${JSON.stringify(headers)}`);
});

test('3.11 — la règle .workspace-defense .workspace-roll[hidden] s’applique à toutes largeurs (pas enfermée dans un @media)', () => {
  const idx = workspace.indexOf('.workspace-defense .workspace-roll[hidden]');
  assert.ok(idx >= 0);
  const headers = enclosingHeaders(workspace, idx);
  assert.deepEqual(headers, [], `la défense masquée doit être masquée aussi sous 1000 px ; contexte actuel : ${JSON.stringify(headers)}`);
});

test('3.11 — le commentaire « LOT G4 » est correctement ouvert par /* (la règle .workspace-magic-zone ne doit pas être engloutie)', () => {
  const idx = workspace.indexOf('LOT G4');
  assert.ok(idx >= 0);
  assert.ok(insideComment(workspace, idx), '« LOT G4 » doit se trouver DANS un commentaire /* … */');
});

test('3.11 — le corps de « Préparer une rencontre » défile pour garder « Lancer la rencontre » atteignable', () => {
  const m = workspace.match(/dialog\.tool-sheet > \.tool-sheet-body:has\(> \.prepare-view\)\s*{([^}]*)}/);
  assert.ok(m, 'règle prepare-view introuvable');
  assert.doesNotMatch(m[1], /overflow:\s*hidden/, `overflow: hidden coupe « Lancer la rencontre » : ${m[1]}`);
  assert.match(m[1], /overflow-y:\s*auto/, 'overflow-y: auto rend le bouton « Lancer la rencontre » atteignable au défilement');
});

test('3.11 — le bandeau #offline-banner (position: fixed, sans bouton fermer) ne couvre plus le bas : sa hauteur est réservée', () => {
  assert.match(
    mj,
    /body:has\(>\s*#offline-banner\)[^{]*{[^}]*padding-bottom:\s*var\(--offline-banner-height/,
    'MJ.css doit réserver la hauteur du bandeau hors-ligne en bas des vues plein écran'
  );
});

test('3.11 — Échap dans un champ ferme Chance au premier plan même si Récupérer a été ouvert après', async () => {
  const fortune = makeDialog('chance');
  const recovery = makeDialog('récupérer');
  dialogs.splice(0, dialogs.length, fortune, recovery);
  const old = globalThis.getComputedStyle;
  globalThis.getComputedStyle = dialog => ({ zIndex: dialog === fortune ? '45' : '40' });
  try {
    await pressEscape({ tagName: 'INPUT', ownerDialog: 'chance' });
    assert.equal(fortune.closed, true);
    assert.equal(recovery.closed, false);
  } finally { globalThis.getComputedStyle = old; }
});
