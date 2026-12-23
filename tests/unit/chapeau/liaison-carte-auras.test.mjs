// Auras sur la carte (contrat §10.2) côté protocole : `getAuras` facultatif, `mj.aura`, `mj.auraEnd`, champ `auras` de `mj.snapshot`.
import test, { describe } from 'node:test';
import assert from 'node:assert/strict';
import { createMapLinkProtocol, MAP_LINK_VERSION } from '../../../js/core/map-link-protocol.js';
import { payloadsDesAuras, creerAura, aurasApresAjout, aurasApresFin } from '../../../js/core/auras-carte.js';

const projection = {
  refOf: p => (p.pj ? `pj:${p.id}` : `p:${p.id}`),
  tokenStates: participants => Object.fromEntries(participants.map(p => {
    const ref = p.pj ? `pj:${p.id}` : `p:${p.id}`;
    return [ref, { ref, label: p.nom, camp: 'ennemi', kind: 'npc', markers: [], markerLevels: {}, hp: null, dead: false }];
  }))
};
const aura = extra => ({ id: 'a1', nom: 'Brume', rayonM: 4, nature: 'zone', obscures: null, suit: true, depuisRound: 1, rounds: null, source: null, ...extra });
const gobelin = (auras, id = 'g') => ({ id, nom: 'Gobelin', ...(auras ? { aurasCarte: auras } : {}) });

/** Protocole + scène modifiable + round modifiable ; `avecAuras: false` n'injecte pas `getAuras`. */
function table({ scene = [], round = 1, avecAuras = true } = {}) {
  const etat = { scene, round };
  const sent = [];
  const link = createMapLinkProtocol({
    channel: { postMessage: m => sent.push(structuredClone(m)), onmessage: null }, projection,
    getParticipants: () => etat.scene,
    ...(avecAuras ? { getAuras: () => payloadsDesAuras(etat.scene, etat.round) } : {}),
    now: () => 0, setTimer: () => 0, clearTimer: () => {}
  });
  const of = type => sent.filter(m => m.type === type);
  const change = (suite, nouveauRound = etat.round) => { sent.length = 0; etat.scene = suite; etat.round = nouveauRound; link.refresh(); };
  return { link, sent, of, change, etat };
}

describe('mj.aura et mj.auraEnd à chaque refresh', () => {
  test('aura nouvelle : un mj.aura avec la ref du participant, rien d’autre pour elle', () => {
    const t = table({ scene: [gobelin()] });
    t.change([gobelin([aura({ id: 'z', nature: 'zone', suit: false, rayonM: 3 })])]);
    assert.deepEqual(t.of('mj.aura').map(m => m.payload), [{ auraId: 'z', ref: 'p:g', label: 'Brume', radiusCells: 3, kind: 'zone', fixed: true }]);
    assert.equal(t.of('mj.auraEnd').length, 0);
    const message = t.of('mj.aura')[0];
    assert.equal(message.from, 'outil-mj');
    assert.equal(message.v, MAP_LINK_VERSION);
  });

  test('la ref d’un PJ est pj:<id>', () => {
    const t = table({ scene: [{ ...gobelin(), pj: true }] });
    t.change([{ ...gobelin([aura({ id: 'l', nature: 'light' })]), pj: true }]);
    assert.equal(t.of('mj.aura')[0].payload.ref, 'pj:g');
  });

  test('aura inchangée : rien n’est renvoyé', () => {
    const t = table({ scene: [gobelin([aura()])] });
    t.change([gobelin([aura()])]);
    assert.equal(t.of('mj.aura').length, 0);
    assert.equal(t.of('mj.auraEnd').length, 0);
  });

  test('aura déjà là à la création du protocole : pas de mj.aura au premier refresh (l’instantané la porte)', () => {
    const t = table({ scene: [gobelin([aura()])] });
    t.link.refresh();
    assert.equal(t.of('mj.aura').length, 0);
  });

  test('aura changée (rayon) : un mj.aura de même auraId avec le nouveau contenu', () => {
    const t = table({ scene: [gobelin([aura({ rayonM: 4 })])] });
    t.change([gobelin([aura({ rayonM: 6 })])]);
    assert.deepEqual(t.of('mj.aura').map(m => [m.payload.auraId, m.payload.radiusCells]), [['a1', 6]]);
    assert.equal(t.of('mj.auraEnd').length, 0);
  });

  test('aura finie par la durée : mj.auraEnd quand le round dépasse la durée, et mj.aura de nouveau si on revient', () => {
    const t = table({ scene: [gobelin([aura({ depuisRound: 2, rounds: 2 })])], round: 3 });
    t.change(t.etat.scene, 4);
    assert.deepEqual(t.of('mj.auraEnd').map(m => m.payload), [{ auraId: 'a1' }]);
    assert.equal(t.of('mj.aura').length, 0);
    t.change(t.etat.scene, 3); // changement de round annulé
    assert.equal(t.of('mj.auraEnd').length, 0);
    assert.deepEqual(t.of('mj.aura').map(m => m.payload.auraId), ['a1']);
  });

  test('aura finie par le MJ : mj.auraEnd', () => {
    const porteur = gobelin([aura({ id: 'a' }), aura({ id: 'b' })]);
    const t = table({ scene: [porteur] });
    t.change([gobelin(aurasApresFin(porteur, 'a'))]);
    assert.deepEqual(t.of('mj.auraEnd').map(m => m.payload), [{ auraId: 'a' }]);
    assert.equal(t.of('mj.aura').length, 0);
  });

  test('participant retiré : ses auras partent en mj.auraEnd, après le token.remove', () => {
    const t = table({ scene: [gobelin([aura()]), gobelin(null, 'h')] });
    t.change([gobelin(null, 'h')]);
    const types = t.sent.map(m => m.type);
    assert.ok(types.includes('token.remove'));
    assert.deepEqual(t.of('mj.auraEnd').map(m => m.payload), [{ auraId: 'a1' }]);
    assert.ok(types.indexOf('mj.auraEnd') > types.indexOf('token.remove'));
  });

  test('les messages d’aura viennent après les token.*', () => {
    const t = table({ scene: [] });
    t.change([gobelin([aura()])]);
    const types = t.sent.map(m => m.type);
    assert.ok(types.indexOf('token.add') >= 0);
    assert.ok(types.indexOf('mj.aura') > types.indexOf('token.add'));
  });

  test('déclarer par l’ajout réel : creerAura + aurasApresAjout', () => {
    const t = table({ scene: [gobelin()] });
    const creation = creerAura({ nom: 'Nuit', rayon: '2,5', nature: 'darkness', obscures: 'total', suit: true }, { round: 1, id: () => 'n1' });
    t.change([{ ...gobelin(), aurasCarte: aurasApresAjout(gobelin(), creation.aura) }]);
    assert.deepEqual(t.of('mj.aura').map(m => m.payload), [{ auraId: 'n1', ref: 'p:g', label: 'Nuit', radiusCells: 2.5, kind: 'darkness', obscures: 'total' }]);
  });

  test('une entrée sans participant, sans auraId ou en double est ignorée', () => {
    const sent = [];
    let liste = [];
    const link = createMapLinkProtocol({ channel: { postMessage: m => sent.push(m), onmessage: null }, projection, getParticipants: () => [gobelin()],
      getAuras: () => liste, now: () => 0, setTimer: () => 0, clearTimer: () => {} });
    liste = [{ auraId: 'x', label: 'sans participant', radiusCells: 1, kind: 'zone' }, { participant: gobelin(), label: 'sans id', radiusCells: 1, kind: 'zone' },
      { participant: gobelin(), auraId: 'ok', label: 'A', radiusCells: 1, kind: 'zone' }, { participant: gobelin(), auraId: 'ok', label: 'B', radiusCells: 2, kind: 'zone' }];
    sent.length = 0;
    link.refresh();
    assert.deepEqual(sent.filter(m => m.type === 'mj.aura').map(m => m.payload), [{ auraId: 'ok', ref: 'p:g', label: 'A', radiusCells: 1, kind: 'zone' }]);
  });
});

describe('mj.snapshot', () => {
  test('porte la liste complète des auras en cours, chacune comme un mj.aura, et n’envoie pas de mj.aura en plus', () => {
    const t = table({ scene: [gobelin([aura({ id: 'a', suit: false }), aura({ id: 'b', nature: 'light' })])] });
    t.sent.length = 0;
    t.link.snapshot();
    const [instantane] = t.of('mj.snapshot');
    assert.deepEqual(instantane.payload.auras, [
      { auraId: 'a', ref: 'p:g', label: 'Brume', radiusCells: 4, kind: 'zone', fixed: true },
      { auraId: 'b', ref: 'p:g', label: 'Brume', radiusCells: 4, kind: 'light' }
    ]);
    assert.equal(t.of('mj.aura').length, 0);
    assert.equal(t.of('mj.auraEnd').length, 0);
  });

  test('liste vide : le champ auras est là, vide', () => {
    const t = table({ scene: [gobelin()] });
    t.sent.length = 0;
    t.link.snapshot();
    assert.deepEqual(t.of('mj.snapshot')[0].payload.auras, []);
  });

  test('les auras finies pendant que la carte était fermée ne sont plus dans la liste', () => {
    const t = table({ scene: [gobelin([aura({ depuisRound: 1, rounds: 1 })])], round: 1 });
    t.etat.round = 2;
    t.sent.length = 0;
    t.link.snapshot();
    assert.deepEqual(t.of('mj.snapshot')[0].payload.auras, []);
  });

  test('après l’instantané, le refresh suivant ne renvoie pas les auras déjà dites, mais dit la fin de celles qui s’arrêtent', () => {
    const t = table({ scene: [gobelin()] });
    t.etat.scene = [gobelin([aura()])]; // l'aura naît sans refresh : seul l'instantané la dit
    t.link.snapshot();
    t.change(t.etat.scene);
    assert.equal(t.of('mj.aura').length, 0);
    t.change([gobelin()]);
    assert.deepEqual(t.of('mj.auraEnd').map(m => m.payload), [{ auraId: 'a1' }]);
  });
});

describe('jeu sans getAuras', () => {
  test('ni mj.aura, ni mj.auraEnd, ni champ auras dans l’instantané', () => {
    const t = table({ scene: [gobelin([aura()])], avecAuras: false });
    t.change([gobelin([aura({ rayonM: 9 })]), gobelin(null, 'h')]);
    t.change([gobelin(null, 'h')]);
    t.link.snapshot();
    assert.equal(t.sent.filter(m => m.type.startsWith('mj.aura')).length, 0);
    assert.equal('auras' in t.of('mj.snapshot')[0].payload, false);
  });
});
