import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

// Audit 2.5 : le toast « sync:conflict » aligne message + 4 boutons + « × » sur une seule ligne
// (display: flex sans flex-wrap) dans max-width: 360px collé à droite → boutons coupés hors écran ;
// et tout clic de bouton d’action exécute toast.remove(), donc « Aperçu / exporter » ou
// « Sauvegarder les deux » détruit définitivement le toast portant « Garder local » / « Prendre distant ».
// Sorties attendues : les boutons passent à la ligne (flex-wrap: wrap) et une action keepOpen
// laisse le toast en place.

class El {
  constructor(tag) {
    this.tagName = tag.toUpperCase();
    this.children = [];
    this.style = {};
    this.listeners = {};
    this.parentNode = null;
    this.className = '';
    this.textContent = '';
    this.innerHTML = '';
  }
  appendChild(child) { child.parentNode = this; this.children.push(child); return child; }
  append(...items) { items.forEach(item => this.appendChild(item)); }
  addEventListener(type, fn) { (this.listeners[type] ||= []).push(fn); }
  click() { (this.listeners.click || []).forEach(fn => fn({})); }
  remove() {
    if (this.parentNode) this.parentNode.children = this.parentNode.children.filter(c => c !== this);
    this.parentNode = null;
  }
}

globalThis.document = {
  getElementById: () => null,
  createElement: tag => new El(tag),
  querySelector: () => null,
  querySelectorAll: () => [],
  body: new El('body')
};
const { showToast } = await import('../../../js/ui/toast.js');

const boutons = toast => toast.children.filter(c => c.tagName === 'BUTTON');

test('2.5 — cliquer sur « Aperçu / exporter » (keepOpen) ne détruit pas le toast de résolution', () => {
  const appels = [];
  const toast = showToast('Conflit distant : choisissez une version.', 'warning', {
    actions: [
      { label: 'Garder local', onClick: () => appels.push('local') },
      { label: 'Prendre distant', onClick: () => appels.push('distant') },
      { label: 'Aperçu / exporter', keepOpen: true, onClick: () => appels.push('apercu') }
    ]
  }, 0);
  boutons(toast).find(b => b.textContent === 'Aperçu / exporter').click();
  assert.deepEqual(appels, ['apercu']);
  assert.ok(toast.parentNode, 'après « Aperçu / exporter », le toast doit rester affiché : « Garder local » / « Prendre distant » restent cliquables');
  boutons(toast).find(b => b.textContent === 'Garder local').click();
  assert.deepEqual(appels, ['apercu', 'local']);
  assert.equal(toast.parentNode, null, 'une action de résolution (sans keepOpen) ferme bien le toast');
});

test('2.5 — les boutons du toast passent à la ligne au lieu de sortir de l’écran à droite', () => {
  const toast = showToast('Conflit distant : choisissez une version avant de reprendre l’envoi.', 'warning', {
    actions: [
      { label: 'Garder local', onClick: () => {} },
      { label: 'Prendre distant', onClick: () => {} },
      { label: 'Aperçu / exporter', keepOpen: true, onClick: () => {} },
      { label: 'Sauvegarder les deux', keepOpen: true, onClick: () => {} }
    ]
  }, 0);
  assert.equal(toast.style.flexWrap, 'wrap', 'flex-wrap: wrap : la rangée de boutons déborde en hauteur, pas hors écran');
});

test('2.5 — le toast sync:conflict de main.js marque « Aperçu / exporter » et « Sauvegarder les deux » en keepOpen', () => {
  const main = readFileSync(new URL('../../../js/main.js', import.meta.url), 'utf8');
  const debut = main.indexOf("Bus.on('sync:conflict'");
  assert.ok(debut >= 0, 'gestionnaire sync:conflict introuvable dans main.js');
  const bloc = main.slice(debut, debut + 4000);
  assert.match(bloc, /label:\s*'Aperçu \/ exporter'[^}]*keepOpen:\s*true/, '« Aperçu / exporter » doit garder le toast de résolution ouvert');
  assert.match(bloc, /label:\s*'Sauvegarder les deux'[^}]*keepOpen:\s*true/, '« Sauvegarder les deux » doit garder le toast de résolution ouvert');
});
