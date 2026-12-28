// Découpage de cthulhu/app.js (28/12/2026) : journal, et indépendance de la zone de dés et du journal, destinés au socle commun.
import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { ouvrir } from '../audit-2112/page-jeu.helper.mjs';
import { journalHtml } from '../../../cthulhu/journal.js';
import { ajouterProfil } from '../../../cthulhu/profils.js';
import { composerRencontre } from '../../../cthulhu/rencontre.js';

after(() => setTimeout(() => process.exit(process.exitCode ?? 0), 50));

test('journal : une ligne par entrée, le round en tête, le texte échappé', () => {
  assert.equal(journalHtml([{ type: 'round', round: 2, texte: 'A & B' }, { type: 'note', round: 0, texte: 'C' }]),
    '<ol id="journal"><li class="j-round"><span class="r">R2</span> A &amp; B</li><li class="j-note">C</li></ol>');
});

test('journal : après un rendu, la dernière ligne est en vue', async () => {
  const page = await ouvrir('cthulhu');
  // Le mini DOM ne calcule aucune hauteur : on en donne une au journal.
  Object.defineProperty(page.doc.body.constructor.prototype, 'scrollHeight', { configurable: true, get() { return this.id === 'journal' ? 777 : 0; }, set() {} });
  page.seance.agir('setup', etat => {
    const reserve = ajouterProfil(etat.reserve, { id: 'hale', nom: 'Margaret Hale', kind: 'PJ', chance: 70,
      carac: { FOR: 55, CON: 60, TAI: 55, DEX: 80, APP: 60, INT: 70, POU: 65, EDU: 65 }, competences: { 'Corps à corps': 60, Esquive: 50 } });
    return { reserve, rencontre: composerRencontre(reserve, ['hale']) };
  });
  page.clic('#onglet-jouer');
  assert.equal(page.$('#journal').scrollTop, 777);
});

test('zone de dés et journal : aucun import de cthulhu/, pour passer tels quels au socle commun', () => {
  for (const nom of ['zone-des', 'journal']) {
    const src = readFileSync(new URL(`../../../cthulhu/${nom}.js`, import.meta.url), 'utf8');
    assert.deepEqual([...src.matchAll(/from '([^']+)'/g)].map(m => m[1]).filter(p => !p.startsWith('../js/')), [], nom);
  }
});
