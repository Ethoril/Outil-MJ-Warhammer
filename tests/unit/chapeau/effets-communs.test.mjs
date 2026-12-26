// Liste commune des effets de la carte (docs/CADRAGE-EFFETS-COMMUNS-2026-12-26.md, lot 1) : une source, lue par le protocole ; le
// contrat et ses messages exemples disent la même chose.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { EFFETS_COMMUNS, listesDe } from '../../../js/data/effets-communs.js';
import { ATTACK_OUTCOMES, ATTACK_DETAILS, POWER_MESSAGES } from '../../../js/core/map-link-protocol.js';
import { montre, attente, aucun, rattacher, effetDe, defautDeLigne, defautsDeCouverture } from '../../../js/core/rattachement-effets.js';
import { CAUSES_MORT, ISSUES_ATTAQUE, PRECISIONS_ATTAQUE, PRECISIONS_SORT, PRECISIONS_PRIERE, PRECISIONS_TRAIT, PRECISIONS_POINT, PRECISIONS_ACTION } from '../../fixtures/liaison-carte-exemples.mjs';

test('les listes fermées du protocole et des messages exemples sont celles de la liste commune', () => {
  assert.deepEqual(listesDe('fx.attack'), { outcome: ATTACK_OUTCOMES, ...ATTACK_DETAILS });
  assert.deepEqual(listesDe('fx.attack'), { outcome: ISSUES_ATTAQUE, ...PRECISIONS_ATTAQUE });
  assert.deepEqual(listesDe('fx.death'), { cause: CAUSES_MORT });
  const exemples = { 'fx.spell': PRECISIONS_SORT, 'fx.prayer': PRECISIONS_PRIERE, 'fx.trait': PRECISIONS_TRAIT, 'fx.point': PRECISIONS_POINT, 'fx.action': PRECISIONS_ACTION };
  assert.deepEqual(Object.keys(POWER_MESSAGES), Object.keys(exemples));
  for (const [message, precisions] of Object.entries(exemples)) {
    assert.deepEqual(POWER_MESSAGES[message].fields, precisions, message);
    assert.deepEqual(listesDe(message), precisions, message);
  }
  assert.ok(Object.isFrozen(ATTACK_DETAILS) && Object.isFrozen(ATTACK_DETAILS.weapon));
});

test('chaque effet a un nom français et sa ligne au contrat §9', () => {
  const contrat = readFileSync(new URL('../../../docs/CONTRAT_LIAISON_MAP_DISPLAY.md', import.meta.url), 'utf8');
  const chapitre = contrat.slice(contrat.indexOf('## 9. '), contrat.indexOf('## 10. '));
  for (const [message, precisions] of Object.entries(EFFETS_COMMUNS)) for (const [precision, effets] of Object.entries(precisions)) {
    if (effets === true) continue;
    for (const [id, nom] of Object.entries(effets)) {
      assert.ok(nom.trim(), `${message} ${precision} ${id} : nom français`);
      assert.match(chapitre, new RegExp(`[\`']${id}[\`']`), `${message} ${precision} ${id} : absent du contrat §9`);
    }
  }
});

test('rattachement : un effet connu, une attente ou une raison ; tout le reste est un défaut', () => {
  assert.equal(defautDeLigne(montre('fx.attack', 'weapon', 'arrow')), null);
  assert.equal(defautDeLigne(attente(2, 'Fronde')), null);
  assert.equal(defautDeLigne(aucun('Rien ne se voit.')), null);
  for (const ligne of [undefined, null, {}, aucun(' '), attente(2, ''), attente(null, 'x'), montre('fx.attack', 'weapon', 'canon'), montre('fx.attack', 'weapon', 'toString'), montre('fx.inconnu', 'x', 'y')])
    assert.ok(defautDeLigne(ligne), JSON.stringify(ligne));
  const table = rattacher([[aucun('Rien.'), ['a']], [montre('fx.attack', 'weapon', 'bomb'), ['b']]]);
  assert.deepEqual(defautsDeCouverture(table, ['a', 'b']), []);
  assert.deepEqual(defautsDeCouverture(table, ['a', 'b', 'neuve']), ['neuve : aucun effet ni raison']);
  assert.deepEqual(defautsDeCouverture(table, ['a']), ['b : ligne sans donnée']);
  assert.deepEqual([effetDe(table, 'a'), effetDe(table, 'b'), effetDe(table, 'toString'), effetDe(table, null)], [null, 'bomb', null, null]);
  assert.throws(() => rattacher([[aucun('x'), ['a']], [aucun('y'), ['a']]]), /rattaché deux fois : a/);
});
