// Lot A, par le vrai Store.
// Règle 4 : Craintif (livre de base V5 p. 361) : « If such occurs, they receive +1 Broken Conditions » ; dressages Guerre et Magie p. 363.
// Règle 8 : talent Fuite ! (p. 120) : « If you Disengage from combat, you may immediately make an extra Move ».
import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { createStore } from '../../../js/core/store.js';
import { buildEncounterBlock, bindEncounterBlock } from '../../../js/ui/creature-states-block.js';

const caracs = { CC: 50, CT: 40, F: 30, E: 30, I: 40, Ag: 40, Dex: 40, Int: 40, FM: 40, Soc: 40, M: 4 };
const being = (id, camp, extra = {}) => ({ id, name: id, kind: 'PNJ', camp, zone: 'active', initiative: 40, hp: 20, maxHp: 20, caracs,
  skills: [], talents: [], equipment: [], traits: [], states: [], armor: { head: 0, body: 0, arms: 0, legs: 0 }, extensions: { v5: {} }, ...extra });
async function open(participants) {
  const store = createStore({ storage: null });
  await store.ready;
  await store.loadFromJSON({ schemaVersion: 3, reserve: [], log: [], diceLines: [], extensions: { v5: { turnIndex: 1, combatId: 'lot-a' } },
    combat: { round: 1, currentActorId: participants[0].id, order: participants.map(row => row.id), participants } });
  return store;
}
const who = (store, id) => store.listParticipants().find(row => row.id === id);
const broken = (store, id) => who(store, id).states.filter(row => row.key === 'brise').reduce((sum, row) => sum + (row.level || 1), 0);
const lastLog = store => store.getLog()[0]?.text || '';

describe('Craintif : bruit violent et magie visible (p. 361, 363)', () => {
  test('sans dressage : 1 Brisé pour chacun, journal, un seul Annuler', async () => {
    for (const [trigger, word] of [['noise', /bruit violent/], ['magic', /magie visible/]]) {
      const store = await open([being('horse', 'pj', { traits: ['Craintif'] })]);
      const result = await store.applySkittish('horse', trigger);
      assert.equal(result.ok, true, JSON.stringify(result));
      assert.equal(broken(store, 'horse'), 1);
      assert.match(lastLog(store), /Craintif .* : 1 Brisé/);
      assert.match(lastLog(store), word);
      await store.undo();
      assert.equal(broken(store, 'horse'), 0, '↶ retire le Brisé');
      await store.redo();
      assert.equal(broken(store, 'horse'), 1);
    }
  });

  test('dressage adapté, imprimé, groupé ou second Trait : rien n’est écrit, le motif est dit', async () => {
    const war = ['Skittish', 'Trained (Mount)', 'Trained (War)'], magic = ['Skittish', 'Dressé (Monture, Magie)'];
    for (const [traits, trigger, spared, reason] of [[war, 'noise', true, /Guerre/], [war, 'magic', false], [magic, 'magic', true, /Magie/], [magic, 'noise', false]]) {
      const store = await open([being('horse', 'pj', { traits })]);
      const revision = store.getLocalRevision();
      const result = await store.applySkittish('horse', trigger);
      assert.equal(broken(store, 'horse'), spared ? 0 : 1, `${traits} ${trigger}`);
      assert.equal(result.ok, true);
      if (!spared) continue;
      assert.equal(result.spared, true);
      assert.match(result.message, reason);
      assert.equal(store.getLocalRevision(), revision, 'aucune commande');
    }
  });

  test('toutes les écritures du Trait comptent ; sans le Trait ou avec un mauvais déclencheur : refus', async () => {
    for (const extra of [{ traits: [{ name: 'Psychologie', param: 'Craintif' }] }, { extensions: { traits: ['Skittish'], v5: {} } }]) {
      const store = await open([being('horse', 'pj', extra)]);
      assert.equal((await store.applySkittish('horse', 'noise')).ok, true);
      assert.equal(broken(store, 'horse'), 1);
    }
    const store = await open([being('horse', 'pj', { traits: ['Craintif'] }), being('ox', 'pj')]);
    assert.equal((await store.applySkittish('ox', 'noise')).ok, false);
    assert.equal((await store.applySkittish('horse', 'autre')).ok, false);
  });

  test('fiche : deux boutons ; le rappel « à la main » disparaît', async () => {
    const make = tag => { const item = { tag, children: [], dataset: {}, listeners: {}, append(...rows) { item.children.push(...rows); }, appendChild(row) { item.children.push(row); return row; },
      setAttribute() {}, addEventListener(type, fn) { item.listeners[type] = fn; } }; return item; };
    const store = await open([being('horse', 'pj', { traits: ['Craintif', 'Trained (War)'] })]);
    const block = buildEncounterBlock(make, who(store, 'horse'), store.listParticipants());
    const buttons = block.children.filter(row => /^skittish/.test(row.dataset?.traitAction || ''));
    assert.deepEqual(buttons.map(row => row.textContent), ['Bruit violent', 'Magie visible']);
    const said = [];
    bindEncounterBlock(block, { Store: store, participant: who(store, 'horse'), notify: text => said.push(text) });
    await buttons[0].listeners.click({});
    assert.equal(broken(store, 'horse'), 0);
    assert.match(said[0], /Guerre/);
    await buttons[1].listeners.click({});
    assert.equal(broken(store, 'horse'), 1);
    assert.equal(store.getParticipantReminders('horse').some(row => /: Craintif/.test(row.text)), false);
  });
});

const FLEE = [{ id: 'talent-flee', name: 'Fuite !', status: 'resolved', rank: 1 }];
const LINE = /Fuite ! .*16 m/;
describe('Fuite ! : ligne du Désengagement réussi (p. 120)', () => {
  const duel = async (runner = {}, foe = {}) => {
    const store = await open([being('run', 'pj', { talents: FLEE, ...runner }), being('orc', 'ennemi', foe)]);
    await store.engageParticipants('run', 'orc');
    return store;
  };
  const position = store => JSON.stringify(who(store, 'run').extensions.v5.position ?? null);

  test('par l’Élan, En Bon Ordre ou Test réussi : la distance est dans l’aperçu et au journal, rien n’est déplacé', async () => {
    const cases = [[{ extensions: { v5: { hasMomentum: true } } }, {}], [{ extensions: { v5: { specialStates: { orderlyDisengage: true } } } }, {}], [{}, { actorRoll: 1, opponentRoll: 95 }]];
    for (const [runner, input] of cases) {
      const store = await duel(runner), before = position(store);
      const plan = store.previewDisengage('run', input);
      assert.equal(plan.success, true, JSON.stringify(plan).slice(0, 300));
      assert.match(plan.fleeMove, LINE);
      await store.applyDisengage('run', input);
      assert.match(lastLog(store), LINE);
      assert.equal(position(store), before);
    }
  });

  test('à cheval : le Mouvement de la monture compte (p. 168)', async () => {
    const ride = extra => ({ extensions: { v5: { hasMomentum: true, mounted: true, mountId: 'cheval', ...extra } } });
    const mount = (extra = {}) => being('cheval', 'pj', { caracs: { ...being('x', 'pj').caracs, M: 8 }, ...extra });
    const line = async (runner, horses) => (await open([being('run', 'pj', { talents: FLEE, ...runner }), being('orc', 'ennemi'), ...horses].map(row => row)).then(async store => {
      await store.engageParticipants('run', 'orc');
      return store.previewDisengage('run').fleeMove;
    }));
    assert.match(await line(ride(), [mount()]), /32 m en courant ou 16 m en marchant/);
    assert.match(await line(ride(), [mount({ states: [{ id: 's', key: 'sonne', name: 'Sonné', level: 1 }] })]), /16 m en courant ou 8 m en marchant/, 'monture Sonnée');
    const unknown = await line(ride({ mountId: 'absent' }), []);
    assert.match(unknown, /Fuite ! .*Monture liée introuvable/);
    assert.doesNotMatch(unknown, /d m/, 'aucune distance supposée');
  });

  test('Test raté, ou sans le talent : aucune ligne', async () => {
    const failed = await duel();
    const input = { actorRoll: 95, opponentRoll: 1 };
    assert.equal(failed.previewDisengage('run', input).fleeMove, undefined);
    await failed.applyDisengage('run', input);
    assert.doesNotMatch(lastLog(failed), /Fuite !/);
    const plain = await duel({ talents: [], extensions: { v5: { hasMomentum: true } } });
    assert.equal(plain.previewDisengage('run').fleeMove, undefined);
  });

  test('Sonné : Mouvement divisé par deux, comme pour la fuite ; À terre : le motif remplace la distance', async () => {
    const stunned = await duel({ extensions: { v5: { hasMomentum: true } }, states: [{ id: 's', key: 'sonne', name: 'Sonné', level: 1 }] });
    assert.match(stunned.previewDisengage('run').fleeMove, /8 m en courant ou 4 m en marchant/);
    const prone = await duel({ extensions: { v5: { hasMomentum: true } }, states: [{ id: 'p', key: 'a-terre', name: 'À terre', level: 1 }] });
    assert.match(prone.previewDisengage('run').fleeMove, /Fuite ! .*À terre/);
    assert.doesNotMatch(prone.previewDisengage('run').fleeMove, /\d m/);
  });

  test('par un talent : Petit, Grande taille, Coude-à-coude', async () => {
    const talent = id => ({ id: 'talent-' + id, name: id, status: 'resolved', rank: 1 });
    const cases = [
      [[talent('small')], { talentAction: 'small-disengage', bothEngaged: true }, 4, 2],
      [[talent('large')], { talentAction: 'large-disengage', bothEngaged: true }, 4, 2],
      [[talent('drilled')], { talentAction: 'drilled-disengage', drilledAuthorId: 'mate', bothEngaged: true }, 3, 3]
    ];
    for (const [talents, context, actorSize, targetSize] of cases) for (const flee of [true, false]) {
      const store = await open([being('run', 'pj', { talents: [...talents, ...(flee ? FLEE : [])] }), being('orc', 'ennemi'), being('mate', 'pj', { talents: [talent('drilled')] })]);
      const preview = store.previewResolution({ resolutionId: 'leave', actorId: 'run', targetId: 'orc', action: { type: 'skill', base: 0 }, roll: '', v5: { kind: 'test', actorSize, targetSize, context } });
      assert.deepEqual(preview.unresolved, [], context.talentAction);
      assert.equal(preview.reminders.some(text => LINE.test(text)), flee, context.talentAction);
      assert.equal((await store.applyResolution(preview)).status, 'applied');
      assert.equal(store.getLog().some(row => LINE.test(row.text)), flee, context.talentAction + ' : journal');
    }
  });
});
