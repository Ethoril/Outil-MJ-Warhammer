// O1-06 : Péchés (et Destin payé pour un familier) écrits sur le seul participant du combat : perdus à « Terminer le combat ».
import test from 'node:test';
import assert from 'node:assert/strict';
const R = new URL('../../../', import.meta.url).href;
const { createStore } = await import(R + 'js/core/store.js');
const { ficheSnapshot } = await import(R + 'js/core/fiche-sync.js');

const carac = Object.fromEntries(['cc', 'ct', 'f', 'e', 'i', 'ag', 'dex', 'int', 'fm', 'soc'].map(k => [k, { base: 40, adv: 0 }]));
const fiche = { nom: 'Elysia', race: 'Humain', carac, peche: '0', corruption: '0', destin: '3', fortune: '3', talentsAcq: [], equipment: [], skillsBasic: {}, skillsAdvanced: [] };

async function seance() {
  let sauvegarde = null;
  const persistence = { async load() { return sauvegarde && structuredClone(sauvegarde); }, async saveAtomic({ state }) { sauvegarde = structuredClone(state); return { ok: true }; } };
  const store = createStore({ storage: null, persistence });
  await store.ready;
  await store.addProfile({ id: 'pj', name: 'Elysia', kind: 'PJ', hp: 12, maxHp: 12, initiative: 40, caracs: {}, diceLines: [] });
  await store.applyFicheSync([{ charId: 'elysia', profileId: 'pj', snapshot: ficheSnapshot('elysia', fiche, { revision: 7 }) }]);
  await store.addProfile({ id: 'chat', name: 'Chat', kind: 'Créature', hp: 3, maxHp: 3, initiative: 20, caracs: {}, diceLines: [] });
  await store.saveEncounter({ id: 'e1', title: 'Embuscade', entries: [{ profileId: 'pj', camp: 'pj', zone: 'active' }, { profileId: 'chat', camp: 'pj', zone: 'active' }] });
  await store.launchEncounter('e1');
  return store;
}
const pj = store => store.listParticipants().find(p => p.profileId === 'pj');
const lignes = store => store.planFicheWriteback().fiches.flatMap(f => f.rows.map(r => r.key));

test('Péchés : la fin du combat ne les perd pas (comme la Corruption)', async () => {
  const store = await seance();
  await store.setDivineSin(pj(store).id, 3, { reason: 'Infraction à la table' });
  await store.setCorruptionPoints(pj(store).id, 2, { reason: 'Témoin' });
  assert.ok(lignes(store).includes('counter:peche'), 'témoin : proposé à la fiche pendant le combat');
  await store.endEncounter();
  assert.ok(lignes(store).includes('counter:corruption'), 'témoin : la Corruption survit');
  await store.addProfilesToCombat(['pj']);
  assert.deepEqual({ fiche: lignes(store).includes('counter:peche'), peches: pj(store)?.extensions?.v5?.divine?.sin }, { fiche: true, peches: 3 });
});

test('Destin payé pour créer un familier : la fin du combat ne le rend pas', async () => {
  const store = await seance();
  const chat = store.listParticipants().find(p => p.profileId === 'chat');
  const lien = await store.createFamiliar(pj(store).id, chat.id, { system: 'animal', kind: 'power', species: 'cat', resource: 'fate' });
  assert.equal(lien.ok, true, JSON.stringify(lien));
  assert.equal(pj(store).extensions.v5.fate, 2, 'témoin : 1 Destin débité');
  await store.endEncounter();
  assert.ok(lignes(store).includes('counter:destin'), 'Destin revenu à 3 : plus rien à envoyer à la fiche');
});

test('Compteurs : un PNJ sans fiche garde les siens, ses semblables et son profil ne changent pas', async () => {
  const { settleCharacterCounters } = await import(R + 'js/core/v5-resources.js');
  const ligne = (id, corruptionPoints, x = {}) => ({ id, extensions: { v5: { corruptionPoints } }, ...x });
  const partie = points => ({ reserve: [ligne('g', 0)], persistentCharacters: [], combat: { participants: [ligne('g1', points, { profileId: 'g' }), ligne('g2', 0, { profileId: 'g' })] } });
  const suite = partie(2);
  assert.equal(settleCharacterCounters(partie(0), suite), suite);
});

// Contre-vérification du 22/12.
test('Compteurs : un zéro par défaut n’efface pas une valeur connue, et une copie changée par la même commande garde la sienne', async () => {
  const { settleCharacterCounters } = await import(R + 'js/core/v5-resources.js');
  const partie = (reserve, participant) => ({ persistentCharacters: [],
    reserve: [{ id: 'r', fate: 3, extensions: { ficheId: 'c', v5: reserve } }],
    combat: { participants: [{ id: 'p', profileId: 'r', fate: 3, extensions: { ficheId: 'c', v5: participant } }] } });
  const apres = (avant, suite) => settleCharacterCounters(avant, suite).reserve[0].extensions.v5;
  assert.equal(apres(partie({ corruptionPoints: 3 }, {}), partie({ corruptionPoints: 3 }, { corruptionPoints: 0 })).corruptionPoints, 3, 'défaut posé sur le participant');
  assert.equal(apres(partie({ fate: 2 }, {}), partie({ fate: 2 }, { fate: 3 })).fate, 2, 'Destin de départ recopié');
  assert.equal(apres(partie({ corruptionPoints: 3 }, { corruptionPoints: 2 }), partie({ corruptionPoints: 9 }, { corruptionPoints: 4 })).corruptionPoints, 9, 'fiche corrigée par la même commande');
  assert.equal(apres(partie({}, {}), partie({}, { corruptionPoints: 0 })).corruptionPoints, 0, 'témoin : un zéro déclaré remplit une fiche vide');
  assert.equal(apres(partie({ corruptionPoints: 3 }, {}), partie({ corruptionPoints: 3 }, { corruptionPoints: 5 })).corruptionPoints, 5, 'témoin : un gain passe');
});
