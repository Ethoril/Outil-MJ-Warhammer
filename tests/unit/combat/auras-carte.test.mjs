// Auras sur la carte (contrat §10.2), Warhammer : l'aura se range sur le participant (`extensions.aurasCarte`) par
// `Store.updateParticipant`, comme le fait la fenêtre « Auras » de js/main.js (`enregistrer`) ; la liaison la lit par `getAuras`
// (`payloadsDesAuras`, même câblage que main.js). Store réel, faux canal, Bus branché comme dans main.js.
import test from 'node:test';
import assert from 'node:assert/strict';
import { createStore } from '../../../js/core/store.js';
import { createMapLink } from '../../../js/core/map-link.js';
import { MAP_LINK_VERSION } from '../../../js/core/map-link-protocol.js';
import { creerAura, aurasApresAjout, aurasApresFin, lireAuras, payloadsDesAuras } from '../../../js/core/auras-carte.js';
import { CURRENT_SCHEMA_VERSION } from '../../../js/core/migrations.js';
import { memoryPersistence, sheet, combatOf } from '../sequelles/soins-scenario.helper.js';

const clone = structuredClone;
const map = (type, payload = {}) => ({ v: MAP_LINK_VERSION, type, seq: 0, at: 0, from: 'map', payload });
const bus = () => {
  const handlers = new Map();
  return { on(event, fn) { if (!handlers.has(event)) handlers.set(event, []); handlers.get(event).push(fn); }, emit(event, payload) { for (const fn of handlers.get(event) || []) fn(payload); } };
};
const enveloppe = extra => ({ schemaVersion: CURRENT_SCHEMA_VERSION, reserve: [], combat: combatOf([]), log: [], diceLines: [], extensions: { v5: {} }, ...extra });
const orc = sheet('orc', { kind: 'PNJ', camp: 'ennemi', hp: 10, maxHp: 10 });
const elsa = sheet('elsa', { persistentCharacterId: 'pc-elsa', profileId: 'profil-elsa' });

/** Store + liaison câblés comme js/main.js (Bus → refresh, getAuras sur la scène et le round du Store). */
async function table({ persistence = memoryPersistence(), envelope = enveloppe({ combat: combatOf([orc, elsa]) }), charger = true } = {}) {
  const events = bus();
  const store = createStore({ persistence, storage: null, bus: events });
  await store.ready;
  if (charger) await store.loadFromJSON(envelope);
  const envoyes = [];
  const link = createMapLink({
    channel: { postMessage: message => envoyes.push(clone(message)), onmessage: null },
    getParticipants: () => store.listParticipants(),
    getAuras: () => payloadsDesAuras(store.listParticipants(), store.getCombat()?.round),
    now: () => 0, setTimer: () => 0, clearTimer: () => {}
  });
  for (const event of ['reserve', 'combat', 'combat:update']) events.on(event, link.refresh);
  link.onMessage(map('map.hello'));
  envoyes.length = 0;
  /** Le chemin de la fenêtre « Auras » : `enregistrer` de js/main.js. */
  const ranger = async (id, liste) => {
    const live = store.listParticipants().find(participant => participant.id === id);
    return store.updateParticipant(id, { extensions: { ...(live.extensions || {}), aurasCarte: liste } });
  };
  const du = type => envoyes.filter(message => message.type === type);
  const porteur = id => store.listParticipants().find(participant => participant.id === id);
  return { store, link, envoyes, ranger, du, porteur, events };
}
const fraiche = (extra = {}) => creerAura({ nom: 'Frisson du givre', rayon: '3', nature: 'zone', suit: false, ...extra }, { round: 1, id: () => 'aura-givre' }).aura;

test('déclarer : le message part avec la ref du participant, l’aura est rangée dans extensions.aurasCarte', async () => {
  const t = await table();
  await t.ranger('orc', aurasApresAjout(t.porteur('orc'), fraiche()));
  assert.deepEqual(t.du('mj.aura').map(message => message.payload), [{ auraId: 'aura-givre', ref: 'p:orc', label: 'Frisson du givre', radiusCells: 3, kind: 'zone', fixed: true }]);
  assert.equal(lireAuras(t.porteur('orc')).length, 1);
  assert.deepEqual(t.porteur('orc').extensions.aurasCarte, [fraiche()]);
  assert.equal(t.porteur('orc').extensions.aurasCarte === undefined, false);
  assert.equal(t.porteur('elsa').extensions.aurasCarte, undefined, 'les autres participants ne sont pas touchés');
});

test('annuler fait partir mj.auraEnd, rétablir la repose', async () => {
  const t = await table();
  await t.ranger('orc', aurasApresAjout(t.porteur('orc'), fraiche()));
  t.envoyes.length = 0;
  await t.store.undo();
  assert.deepEqual(t.du('mj.auraEnd').map(message => message.payload), [{ auraId: 'aura-givre' }]);
  assert.equal(lireAuras(t.porteur('orc')).length, 0);
  t.envoyes.length = 0;
  await t.store.redo();
  assert.deepEqual(t.du('mj.aura').map(message => message.payload.auraId), ['aura-givre']);
});

test('finir par le MJ : mj.auraEnd, l’aura n’est plus en cours', async () => {
  const t = await table();
  await t.ranger('orc', aurasApresAjout(t.porteur('orc'), fraiche()));
  t.envoyes.length = 0;
  await t.ranger('orc', aurasApresFin(t.porteur('orc'), 'aura-givre'));
  assert.deepEqual(t.du('mj.auraEnd').map(message => message.payload), [{ auraId: 'aura-givre' }]);
  assert.equal(t.du('mj.aura').length, 0);
});

test('durée : le round du Store la termine, un retour au round précédent la rend', async () => {
  const t = await table({ envelope: enveloppe({ combat: { ...combatOf([orc]), round: 2 } }) });
  const aura = creerAura({ nom: 'Brume', rayon: '2', nature: 'zone', rounds: '2' }, { round: 2, id: () => 'brume' }).aura;
  await t.ranger('orc', aurasApresAjout(t.porteur('orc'), aura));
  assert.equal(aura.depuisRound, 2);
  t.envoyes.length = 0;
  const env = JSON.parse(t.store.getFullJSON());
  env.combat.round = 4; // 2 + 2 : l'aura est finie
  await t.store.loadFromJSON(env);
  assert.deepEqual(t.du('mj.auraEnd').map(message => message.payload), [{ auraId: 'brume' }]);
  assert.equal(t.porteur('orc').extensions.aurasCarte.length, 1, 'rien n’est réécrit : l’entrée reste rangée');
  t.envoyes.length = 0;
  env.combat.round = 3;
  await t.store.loadFromJSON(env);
  assert.deepEqual(t.du('mj.aura').map(message => message.payload.auraId), ['brume']);
});

test('sauvegarder puis recharger : l’aura revient, et l’instantané la porte', async () => {
  const persistence = memoryPersistence();
  const t = await table({ persistence });
  await t.ranger('orc', aurasApresAjout(t.porteur('orc'), fraiche({ suit: true })));
  const apres = await table({ persistence, charger: false }); // même base : le Store relit ce qui a été sauvegardé
  assert.equal(lireAuras(apres.porteur('orc')).length, 1);
  apres.link.onMessage(map('map.hello'));
  const instantane = apres.du('mj.snapshot')[0];
  assert.deepEqual(instantane.payload.auras, [{ auraId: 'aura-givre', ref: 'p:orc', label: 'Frisson du givre', radiusCells: 3, kind: 'zone' }]);
  assert.equal(apres.du('mj.aura').length, 0, 'l’instantané ne s’accompagne pas d’un mj.aura');
});

test('export puis import : les auras suivent, et une aura mal formée n’empêche rien', async () => {
  const t = await table();
  await t.ranger('orc', [...aurasApresAjout(t.porteur('orc'), fraiche()), { n: 'illisible' }]);
  const fichier = t.store.getFullJSON();
  assert.match(fichier, /aurasCarte/);
  const autre = await table({ envelope: enveloppe() });
  autre.envoyes.length = 0;
  await autre.store.loadFromJSON(JSON.parse(fichier));
  assert.deepEqual(autre.du('mj.aura').map(message => message.payload.auraId), ['aura-givre']);
  assert.equal(autre.porteur('orc').extensions.aurasCarte.length, 2, 'l’entrée illisible est conservée telle quelle, jamais réécrite');
  // fichier d'avant : aucun champ, aucune aura, aucun message
  const ancien = await table({ envelope: enveloppe({ combat: combatOf([orc]) }) });
  assert.equal(ancien.du('mj.aura').length + ancien.du('mj.auraEnd').length, 0);
});

test('participant retiré : ses auras partent', async () => {
  const t = await table();
  await t.ranger('orc', aurasApresAjout(t.porteur('orc'), fraiche()));
  t.envoyes.length = 0;
  await t.store.removeParticipant('orc');
  assert.deepEqual(t.du('mj.auraEnd').map(message => message.payload), [{ auraId: 'aura-givre' }]);
});

test('scène suspendue puis reprise : les auras s’effacent de la carte puis reviennent', async () => {
  const goblin = { id: 'profil-gob', name: 'Gobelin', kind: 'Créature', hp: 9, maxHp: 9, caracs: { I: 30 } };
  const encounter = { id: 'e1', title: 'Pont', entries: [{ id: 'b', profileId: 'profil-gob', quantity: 1, camp: 'ennemi', zone: 'active' }] };
  const t = await table({ envelope: enveloppe({ reserve: [goblin], encounters: [encounter] }) });
  await t.store.launchEncounter('e1');
  const id = t.store.listParticipants()[0].id;
  await t.store.applyCombatInitialization(t.store.previewCombatInitialization({ startCombat: true, diceById: { [id]: 3 } }));
  await t.ranger(id, aurasApresAjout(t.porteur(id), fraiche()));
  t.envoyes.length = 0;
  await t.store.suspendActiveScene();
  assert.deepEqual(t.du('mj.auraEnd').map(message => message.payload), [{ auraId: 'aura-givre' }]);
  t.envoyes.length = 0;
  await t.store.resumeScene(t.store.listSuspendedScenes()[0].id);
  assert.deepEqual(t.du('mj.aura').map(message => message.payload.auraId), ['aura-givre']);
  assert.equal(lireAuras(t.porteur(id)).length, 1);
});

test('combat recommencé sans rencontre d’origine : l’aura s’efface de la carte et du participant', async () => {
  const t = await table({ envelope: enveloppe({ combat: { ...combatOf([orc]), round: 5 } }) });
  const aura = creerAura({ nom: 'Brume', rayon: '2', nature: 'zone', rounds: '2' }, { round: 5, id: () => 'brume' }).aura;
  await t.ranger('orc', aurasApresAjout(t.porteur('orc'), aura));
  t.envoyes.length = 0;
  await t.store.restartCombat();
  assert.deepEqual(t.du('mj.auraEnd').map(message => message.payload), [{ auraId: 'brume' }]);
  assert.equal(t.porteur('orc').extensions.aurasCarte, undefined);
});

test('terminer la rencontre : l’aura s’efface de la carte et rien n’est reporté sur la réserve ni sur le personnage suivi', async () => {
  const profil = { id: 'profil-elsa', name: 'Elsa', kind: 'PJ', hp: 20, maxHp: 20, caracs: { E: 30 }, extensions: { v5: {} } };
  const perso = { id: 'pc-elsa', name: 'Elsa', kind: 'PJ', profileId: 'profil-elsa', hp: 20, maxHp: 20, states: [], extensions: { v5: {} } };
  const t = await table({ envelope: enveloppe({ reserve: [profil], persistentCharacters: [perso], combat: combatOf([orc, elsa]) }) });
  await t.ranger('elsa', aurasApresAjout(t.porteur('elsa'), fraiche()));
  await t.ranger('orc', aurasApresAjout(t.porteur('orc'), creerAura({ nom: 'Autre', rayon: '1', nature: 'light' }, { id: () => 'autre' }).aura));
  assert.match(JSON.stringify(JSON.parse(t.store.getFullJSON()).combat), /aurasCarte/);
  t.envoyes.length = 0;
  await t.store.endEncounter({ keepIds: [] });
  assert.deepEqual(t.du('mj.auraEnd').map(message => message.payload.auraId).sort(), ['aura-givre', 'autre']);
  // L'état courant (hors historique d'annulation, qui garde bien sûr l'ancien état) ne porte plus aucune aura.
  const { history, ...etat } = JSON.parse(t.store.getFullJSON());
  assert.doesNotMatch(JSON.stringify(etat), /aurasCarte/, 'aucune aura nulle part après la fin de la rencontre');
  assert.equal(etat.persistentCharacters.length, 1, 'le personnage suivi est toujours là, sans aura');
});
