// Lot B, par le vrai Store (livre de base V5 p. 169).
// Règle 1 : Commandement, « As a Free Action, make a Leadership Test to remove a Broken Condition from one ally of your choice, plus one
// additional Broken Condition from that ally or another for each SL after the first », interdit à un meneur Brisé.
// Règle 2 : Intimidation, « As an Action make an Intimidate Test opposed by the target's Cool […] the target Fears you, treating you as
// having a Fear rating of 1, plus 1 more for each SL after the first » ; groupe Difficile (−2 DR) ; chef : son Commandement ; foule : le
// plus faible Calme.
import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { createStore } from '../../../js/core/store.js';
import { getReferenceCatalogue } from '../../../js/core/reference-catalog.js';

const skillId = name => getReferenceCatalogue().skills.find(row => row.nom === name).id;
const skill = (name, total) => ({ id: skillId(name), name, status: 'resolved', total });
const caracs = { CC: 40, CT: 40, F: 40, E: 30, I: 40, Ag: 40, Dex: 40, Int: 40, FM: 40, Soc: 40, M: 4 };
const being = (id, camp, extra = {}) => ({ id, name: id, kind: 'PNJ', camp, zone: 'active', initiative: 40, hp: 20, maxHp: 20, caracs,
  skills: [], talents: [], equipment: [], traits: [], states: [], armor: { head: 0, body: 0, arms: 0, legs: 0 }, extensions: { v5: {} }, ...extra });
const brise = (level, id = 'b') => ({ id: `${id}-${level}`, key: 'brise', name: 'Brisé', level });
async function open(participants, v5extra = {}) {
  const store = createStore({ storage: null });
  await store.ready;
  await store.loadFromJSON({ schemaVersion: 3, reserve: [], log: [], diceLines: [], extensions: { v5: { turnIndex: 1, combatId: 'lot-b', ...v5extra } },
    combat: { round: 1, currentActorId: participants[0].id, order: participants.map(row => row.id), participants } });
  return store;
}
const who = (store, id) => store.listParticipants().find(row => row.id === id);
const broken = (store, id) => who(store, id).states.filter(row => row.key === 'brise').reduce((sum, row) => sum + (row.level || 1), 0);
const fear = (store, id) => who(store, id).states.find(row => row.key === 'fear-of-talent')?.rating ?? 0;
const actionsSpent = store => (JSON.parse(store.getFullJSON()).extensions?.v5?.standardTurnActions || []).length;
const logs = store => store.getLog().length;
const refused = async (run, pattern) => { await assert.rejects(async () => run(), error => { assert.match(error.message, pattern); assert.equal(error.userFacing, true); return true; }); };

describe('Ralliement par Commandement (p. 169)', () => {
  const troop = (extra = {}) => [being('chef', 'pj', { skills: [skill('Commandement', 60)], ...extra }), being('ana', 'pj', { states: [brise(3)] }), being('bob', 'allie', { states: [brise(1)] }), being('orc', 'ennemi', { states: [brise(2)] })];

  test('budget = 1, plus 1 par DR après le premier, réparti ; une ligne de journal ; l’Action reste ; un seul Annuler', async () => {
    const store = await open(troop());
    const plan = store.previewRally('chef', { roll: 31 });
    assert.equal(plan.status, 'needs-distribution');
    assert.equal(plan.budget, 3, '6 − 3 = 3 DR');
    assert.deepEqual(plan.allies.map(row => [row.id, row.broken]), [['ana', 3], ['bob', 1]], 'alliés Brisés seulement');
    const before = logs(store);
    await store.applyRally('chef', { roll: 31, distribution: { ana: 2, bob: 1 } });
    assert.deepEqual([broken(store, 'ana'), broken(store, 'bob'), broken(store, 'orc')], [1, 0, 2]);
    assert.equal(logs(store), before + 1);
    assert.match(store.getLog()[0].text, /chef rallie .*ana −2 Brisé, bob −1 Brisé/);
    assert.equal(actionsSpent(store), 0, 'Action gratuite');
    await store.undo();
    assert.deepEqual([broken(store, 'ana'), broken(store, 'bob')], [3, 1]);
  });

  test('réussite à 0 DR : 1 Brisé ; échec : rien n’est retiré, le jet va au journal', async () => {
    const store = await open(troop());
    assert.equal(store.previewRally('chef', { roll: 60 }).budget, 1);
    const failed = store.previewRally('chef', { roll: 85, distribution: { ana: 1 } });
    assert.equal(failed.budget, 0);
    assert.equal(failed.status, 'ready');
    await store.applyRally('chef', { roll: 85, distribution: { ana: 1 } });
    assert.equal(broken(store, 'ana'), 3);
    assert.match(store.getLog()[0].text, /échoue/);
  });

  test('refus au-delà du budget, de ce que l’allié possède, d’un ennemi, sans jet, ou sans répartition', async () => {
    const store = await open(troop()), revision = store.getLocalRevision();
    await refused(() => store.applyRally('chef', { roll: 31, distribution: { ana: 3, bob: 1 } }), /budget de 3/i);
    await refused(() => store.applyRally('chef', { roll: 31, distribution: { bob: 2 } }), /bob/);
    await refused(() => store.applyRally('chef', { roll: 31, distribution: { orc: 1 } }), /allié/);
    await refused(() => store.applyRally('chef', { distribution: { ana: 1 } }), /d100/);
    await refused(() => store.applyRally('chef', { roll: 31 }), /répart/i);
    assert.equal(store.getLocalRevision(), revision);
  });

  test('Obstiné du meneur (p. 127) : dépensé par le ralliement appliqué, pas par l’aperçu ; Annuler le rend', async () => {
    const store = await open(troop({ talents: [{ id: 'talent-strong-minded', name: 'Obstiné', status: 'resolved', rank: 1 }] }));
    await store.startTalentSession();
    const input = { roll: 31, distribution: { ana: 2 }, context: { preRollTalent: 'strong-minded' } }, free = () => store.getObstinateStatus('chef').available;
    assert.equal(store.previewRally('chef', input).status, 'ready');
    assert.equal(free(), true, 'un aperçu ne consomme rien');
    await store.applyRally('chef', input);
    assert.equal(free(), false);
    await store.undo();
    assert.equal(free(), true);
  });

  test('Seigneur de guerre (p. 128) : chaque allié rallié résiste à la Peur par le Commandement du meneur ; un seul Annuler', async () => {
    const talent = { id: 'talent-war-leader', name: 'Seigneur de guerre', status: 'resolved', rank: 1 };
    const store = await open(troop({ talents: [talent] })), mark = id => who(store, id).states.filter(row => row.key === 'war-leader');
    await store.applyRally('chef', { roll: 31, distribution: { ana: 2 } });
    assert.deepEqual(mark('ana').map(row => [row.authorId, row.commandBase]), [['chef', 60]]);
    assert.ok(mark('ana')[0].source?.source?.effectHash, 'même source que l’action propre du Talent');
    assert.equal(mark('bob').length, 0, 'seulement l’allié influencé');
    await store.applyRally('chef', { roll: 31, distribution: { ana: 1 } });
    assert.equal(mark('ana').length, 1, 'jamais en double');
    await store.undo(); await store.undo();
    assert.deepEqual([mark('ana').length, broken(store, 'ana')], [0, 3]);
    const plain = await open(troop());
    await plain.applyRally('chef', { roll: 31, distribution: { ana: 2 } });
    assert.equal(who(plain, 'ana').states.some(row => row.key === 'war-leader'), false, 'sans le Talent');
  });

  test('meneur Brisé : refusé avec la raison', async () => {
    const store = await open(troop({ states: [brise(1)] }));
    const plan = store.previewRally('chef', { roll: 11 });
    assert.equal(plan.status, 'blocked');
    assert.match(plan.reason, /chef est Brisé/);
    await refused(() => store.applyRally('chef', { roll: 11, distribution: { ana: 1 } }), /chef est Brisé/);
  });

  test('Action déjà dépensée : le ralliement reste possible', async () => {
    const store = await open(troop());
    await store.spendV5RunAction('chef');
    await store.applyRally('chef', { roll: 31, distribution: { ana: 1 } });
    assert.equal(broken(store, 'ana'), 2);
    assert.equal(actionsSpent(store), 1);
  });

  test('États du meneur : la pénalité compte ; une question d’État sans réponse retient le Test', async () => {
    const tired = await open(troop({ states: [{ id: 'x', key: 'extenue', name: 'Exténué', level: 2 }] }));
    assert.equal(tired.previewRally('chef', { roll: 31 }).budget, 1, '3 − 2 = 1 DR');
    const dirty = await open(troop({ states: [{ id: 's', key: 'enchevetre', name: 'Enchevêtré', level: 1 }] }));
    const asked = dirty.previewRally('chef', { roll: 31 });
    assert.equal(asked.status, 'needs-input');
    const answered = dirty.previewRally('chef', { roll: 31, context: { [asked.needsInput[0].field]: false } });
    assert.equal(answered.budget, 3);
  });

  test('Présence imposante (p. 117) : le meilleur des deux DR est proposé, le MJ peut revenir au DR du Test', async () => {
    const store = await open(troop({ talents: [{ id: 'talent-commanding-presence', status: 'resolved', rank: 1 }] }));
    assert.equal(store.previewRally('chef', { roll: 48 }).budget, 8);
    assert.equal(store.previewRally('chef', { roll: 48, slChoice: 'sl' }).budget, 2);
  });

  test('double clic : un second « Appliquer » avec la même révision d’aperçu est refusé', async () => {
    const store = await open(troop());
    const plan = store.previewRally('chef', { roll: 60, distribution: { ana: 1 } });
    assert.equal(plan.status, 'ready');
    assert.equal(plan.budget, 1, '0 DR : 1 Brisé');
    assert.equal(plan.baseRevision, store.getLocalRevision(), 'l’aperçu porte la révision');
    const before = logs(store);
    await store.applyRally('chef', { roll: 60, distribution: { ana: 1 }, baseRevision: plan.baseRevision });
    assert.equal(broken(store, 'ana'), 2, '3 − 1 Brisé');
    assert.equal(logs(store), before + 1, 'une seule ligne de journal');
    await refused(() => store.applyRally('chef', { roll: 60, distribution: { ana: 1 }, baseRevision: plan.baseRevision }), /changé depuis l’aperçu|recalculez/i);
    assert.equal(broken(store, 'ana'), 2, 'le second appliquer n’a rien retiré');
    assert.equal(logs(store), before + 1, 'toujours une seule ligne de journal');
    await store.undo();
    assert.equal(broken(store, 'ana'), 3, 'un seul Annuler remet tout');
  });

  test('meneur mort : aucun ralliement, l’aperçu est refusé', async () => {
    const store = await open(troop({ extensions: { v5: { dead: true } } }));
    const plan = store.previewRally('chef', { roll: 11 });
    assert.equal(plan.status, 'blocked');
    assert.match(plan.reason, /mort/i);
    await refused(() => store.applyRally('chef', { roll: 11, distribution: { ana: 1 } }), /mort/i);
  });
});

describe('Intimidation en combat (p. 169)', () => {
  const bully = (extra = {}) => being('brute', 'pj', { skills: [skill('Intimidation', 60)], ...extra });
  const single = { targetIds: ['orc'], roll: 11, defenseRoll: 42 };

  test('Peur 1, plus 1 par DR après le premier ; Action dépensée ; Élan perdu ; un seul Annuler', async () => {
    const store = await open([bully(), being('orc', 'ennemi', { skills: [skill('Calme', 50)], extensions: { v5: { hasMomentum: true } } })]);
    const plan = store.previewIntimidation('brute', { ...single, roll: 21 });
    assert.equal(plan.status, 'ready');
    assert.deepEqual([plan.actorSl, plan.defenseSl], [4, 1]);
    await store.applyIntimidation('brute', { ...single, roll: 21 });
    assert.equal(fear(store, 'orc'), 3, '4 contre 1 : 3 DR nets, Peur 3');
    const state = who(store, 'orc').states.find(row => row.key === 'fear-of-talent');
    assert.equal(state.authorId, 'brute');
    assert.equal(who(store, 'orc').extensions.v5.hasMomentum, false);
    assert.equal(actionsSpent(store), 1);
    assert.match(store.getLog()[0].text, /brute intimide .*orc : Peur \(3\)/);
    await refused(() => store.applyIntimidation('brute', single), /Action a déjà été dépensée/);
    await store.undo();
    assert.equal(fear(store, 'orc'), 0);
    assert.equal(who(store, 'orc').extensions.v5.hasMomentum, true);
    assert.equal(actionsSpent(store), 0);
  });

  test('cible déjà effrayée par le même intimidateur : la Peur la plus haute reste (décision du MJ du 22/12)', async () => {
    const store = await open([bully(), being('orc', 'ennemi', { skills: [skill('Calme', 50)] }), being('gob', 'ennemi')]);
    const again = async input => { const saved = JSON.parse(store.getFullJSON()); saved.extensions.v5.standardTurnActions = []; await store.loadFromJSON(saved); await store.applyIntimidation('brute', input); };
    const fears = () => who(store, 'orc').states.filter(row => row.key === 'fear-of-talent').map(row => [row.name, row.rating]);
    await store.applyIntimidation('brute', { ...single, roll: 31, defenseRoll: 42 });
    assert.deepEqual(fears(), [['Intimidation (2)', 2]]);
    await again({ ...single, roll: 41, defenseRoll: 42 });
    assert.deepEqual(fears(), [['Intimidation (2)', 2]], '1 DR net : moins bon, rien ne change');
    assert.match(store.getLog()[0].text, /orc : Peur \(2\) déjà en cours, inchangée/);
    await again({ ...single, roll: 11, defenseRoll: 42 });
    assert.deepEqual(fears(), [['Intimidation (4)', 4]], '4 DR nets : la même Peur monte');
    assert.match(store.getLog()[0].text, /orc : Peur portée de 2 à 4/);
    await store.undo();
    assert.deepEqual(fears(), [['Intimidation (2)', 2]]);
  });

  test('deux Peurs du même auteur sur la cible : la meilleure Intimidation l’emporte encore', async () => {
    const store = await open([bully(), being('orc', 'ennemi', { skills: [skill('Calme', 50)] })]);
    await store.applyIntimidation('brute', { ...single, roll: 31, defenseRoll: 42 });
    const saved = JSON.parse(store.getFullJSON()), orc = saved.combat.participants.find(row => row.id === 'orc');
    orc.states.push({ ...orc.states.find(row => row.key === 'fear-of-talent'), id: 'autre', rating: 1 });
    saved.extensions.v5.standardTurnActions = [];
    await store.loadFromJSON(saved);
    await store.applyIntimidation('brute', { ...single, roll: 11, defenseRoll: 42 });
    assert.equal(Math.max(...who(store, 'orc').states.filter(row => row.key === 'fear-of-talent').map(row => row.rating)), 4);
  });

  test('échec et égalité : aucune Peur, mais l’Action est dépensée', async () => {
    for (const [roll, defenseRoll] of [[58, 12], [39, 19]]) {
      const store = await open([bully(), being('orc', 'ennemi')]);
      await store.applyIntimidation('brute', { targetIds: ['orc'], roll, defenseRoll });
      assert.equal(fear(store, 'orc'), 0, `${roll} contre ${defenseRoll}`);
      assert.equal(actionsSpent(store), 1);
    }
  });

  test('un immunisé n’a rien : Immunité à la psychologie, talent Sans peur ; les autres ont Peur', async () => {
    const store = await open([bully(), being('mort', 'ennemi', { traits: ['Immunité à la psychologie'] }), being('orc', 'ennemi'),
      being('brave', 'ennemi', { talents: [{ id: 'talent-fearless', status: 'resolved', rank: 1, specialization: 'Tout' }] })]);
    const input = { targetIds: ['mort', 'orc', 'brave'], opposition: 'rabble', roll: 21, defenseRoll: 95 };
    const plan = store.previewIntimidation('brute', input);
    assert.deepEqual(plan.outcomes.map(row => [row.id, row.exempt]), [['mort', true], ['orc', false], ['brave', true]]);
    await store.applyIntimidation('brute', input);
    assert.deepEqual([fear(store, 'mort'), fear(store, 'brave')], [0, 0]);
    assert.ok(fear(store, 'orc') > 0);
    assert.match(store.getLog()[0].text, /mort : immunisé/);
  });

  const band = () => [bully(), being('orc', 'ennemi', { skills: [skill('Calme', 60)] }), being('gob', 'ennemi', { skills: [skill('Calme', 20)] }),
    being('boss', 'ennemi', { skills: [skill('Calme', 30), skill('Commandement', 70)] })];

  test('groupe : −2 DR d’office, que le MJ peut retirer ; le cas est à choisir', async () => {
    const store = await open(band()), input = { targetIds: ['orc', 'gob'], roll: 11, defenseRoll: 42 };
    const asked = store.previewIntimidation('brute', input);
    assert.equal(asked.status, 'needs-input');
    assert.match(asked.reason, /foule|commandé/i);
    assert.equal(store.previewIntimidation('brute', { ...input, roll: 21, opposition: 'rabble' }).actorSl, 2, '4 − 2');
    assert.equal(store.previewIntimidation('brute', { ...input, roll: 21, opposition: 'rabble', group: false }).actorSl, 4);
    assert.equal(store.previewIntimidation('brute', { ...single, roll: 21 }).actorSl, 4, 'une seule cible : pas de malus');
  });

  test('foule désorganisée : le plus faible Calme s’oppose pour tous', async () => {
    const store = await open(band()), input = { targetIds: ['orc', 'gob'], opposition: 'rabble', roll: 21, defenseRoll: 12 };
    const plan = store.previewIntimidation('brute', input);
    assert.deepEqual([plan.defender.id, plan.defender.skill, plan.defender.score, plan.defenseSl], ['gob', 'Calme', 20, 1]);
    await store.applyIntimidation('brute', input);
    assert.deepEqual([fear(store, 'orc'), fear(store, 'gob'), fear(store, 'boss')], [1, 1, 0]);
  });

  test('ennemi bien commandé : le COMMANDEMENT du chef s’oppose, pas son Calme', async () => {
    const store = await open(band()), input = { targetIds: ['orc', 'gob'], opposition: 'led', roll: 21, defenseRoll: 12 };
    assert.match(store.previewIntimidation('brute', input).reason, /chef/);
    const plan = store.previewIntimidation('brute', { ...input, leaderId: 'boss' });
    assert.deepEqual([plan.defender.id, plan.defender.skill, plan.defender.score, plan.defenseSl], ['boss', 'Commandement', 70, 6]);
    await store.applyIntimidation('brute', { ...input, leaderId: 'boss' });
    assert.equal(fear(store, 'orc'), 0, '2 DR contre 6 : avec son Calme (30), le chef aurait 2');
  });

  test('refus : sans cible, allié, Brisé, hors de son Tour, sans jets ; rien n’est écrit', async () => {
    const store = await open([bully(), being('orc', 'ennemi'), being('ami', 'allie')]), revision = store.getLocalRevision();
    await refused(() => store.applyIntimidation('brute', { ...single, targetIds: [] }), /cible/);
    await refused(() => store.applyIntimidation('brute', { ...single, targetIds: ['ami'] }), /adversaire/);
    await refused(() => store.applyIntimidation('brute', { targetIds: ['orc'], roll: 11 }), /d100/);
    await refused(() => store.applyIntimidation('orc', { targetIds: ['brute'], roll: 11, defenseRoll: 42 }), /Tour/);
    assert.equal(store.getLocalRevision(), revision);
    const scared = await open([bully({ states: [brise(1)] }), being('orc', 'ennemi')]);
    await refused(() => scared.applyIntimidation('brute', single), /Brisé/);
  });

  test('cible Surprise : elle ne peut pas s’opposer (p. 187), le Test est simple', async () => {
    const store = await open([bully(), being('orc', 'ennemi', { states: [{ id: 's', key: 'surpris', name: 'Surpris', level: 1 }] })]);
    const plan = store.previewIntimidation('brute', { targetIds: ['orc'], roll: 21 });
    assert.equal(plan.status, 'ready');
    assert.equal(plan.unopposed, true);
    await store.applyIntimidation('brute', { targetIds: ['orc'], roll: 21 });
    assert.equal(fear(store, 'orc'), 4);
  });

  test('Maladresse « prochaine Action » : le malus compte puis disparaît', async () => {
    const store = await open([bully({ extensions: { v5: { combatEffects: [{ id: 'n', kind: 'next-action-sl', amount: -1 }] } } }), being('orc', 'ennemi')]);
    assert.equal(store.previewIntimidation('brute', { ...single, roll: 21 }).actorSl, 3);
    await store.applyIntimidation('brute', { ...single, roll: 21 });
    assert.equal(who(store, 'brute').extensions.v5.combatEffects.length, 0);
  });

  test('une Visée en cours est perdue avec l’Action d’Intimidation', async () => {
    const store = await open([bully(), being('orc', 'ennemi')], { combatActions: { byActorId: { brute: { kind: 'aim', targetId: 'orc' } }, receipts: [] } });
    assert.equal(JSON.parse(store.getFullJSON()).extensions.v5.combatActions.byActorId.brute.kind, 'aim');
    await store.applyIntimidation('brute', { ...single, roll: 21 });
    assert.equal(JSON.parse(store.getFullJSON()).extensions.v5.combatActions.byActorId.brute, undefined, 'Visée perdue');
    assert.ok(fear(store, 'orc') > 0, 'l’Intimidation a bien eu lieu');
  });

  test('le message « Brisé » cite la p. 185 du livre de base V5', async () => {
    const store = await open([bully({ states: [brise(1)] }), being('orc', 'ennemi')]);
    await refused(() => store.applyIntimidation('brute', single), /p\. 185/);
    await refused(() => store.applyIntimidation('brute', single), /Brisé : son Action sert à fuir ou à se cacher/);
  });
});
