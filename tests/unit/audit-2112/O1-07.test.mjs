// O1-07 : Point de Corruption donné par un incident magique : écrit sur le seul participant, perdu à la fin du combat.
import test from 'node:test';
import assert from 'node:assert/strict';
const R = new URL('../../../', import.meta.url).href;
const { createStore } = await import(R + 'js/core/store.js');
const { ficheSnapshot } = await import(R + 'js/core/fiche-sync.js');

test('Corruption d’un incident mineur 81-85 : toujours à envoyer à la fiche après le combat', async () => {
  const carac = Object.fromEntries(['cc', 'ct', 'f', 'e', 'i', 'ag', 'dex', 'int', 'fm', 'soc'].map(k => [k, { base: 50, adv: 0 }]));
  const snapshot = ficheSnapshot('caelel', { nom: 'Caelel', race: 'Humain', carac, corruption: '0', peche: '0', talentsAcq: [], equipment: [], skillsBasic: {}, skillsAdvanced: [] }, { revision: 3 });
  const caracs = { CC: 40, CT: 40, F: 30, E: 30, Int: 60, FM: 50, Ag: 40, I: 40, Dex: 40, Soc: 40, M: 4 };
  const base = (id, x = {}) => ({ id, name: id, kind: 'PJ', camp: 'pj', zone: 'active', hp: 30, maxHp: 30, initiative: 40, caracs,
    skills: [{ name: 'Langue (Magick)', total: 60 }, { name: 'Focalisation', total: 60 }], talents: [], states: [], equipment: [],
    armor: { head: 0, body: 0, arms: 0, legs: 0 }, extensions: { v5: { hasMomentum: true } }, ...x });
  const lie = v5 => ({ ficheSnapshot: snapshot, extensions: { ficheId: 'caelel', v5: { corruptionPoints: 0, ...v5 } } });
  const store = createStore({ storage: null }); await store.ready;
  await store.loadFromJSON({ schemaVersion: 3, reserve: [base('profil', { diceLines: [], ...lie({}) })],
    combat: { round: 1, currentActorId: 'mage', order: ['mage', 'cible'], participants: [
      base('mage', { profileId: 'profil', ...lie({ hasMomentum: true }) }), base('cible', { camp: 'ennemi', kind: 'Créature' })] },
    log: [], diceLines: [], extensions: { v5: { turnIndex: 1 } } });
  const lignes = () => store.planFicheWriteback().fiches.flatMap(f => f.rows.map(r => r.key));

  // 77 raté : Maladresse, incident mineur ; 83 sur la table : « Gagnez 1 Point de Corruption ».
  await store.applySpellExecution('Carreau', { actorId: 'mage', targetIds: ['cible'], roll: 77, miscastRoll: 83 });
  assert.equal(store.listParticipants().find(p => p.id === 'mage').extensions.v5.corruptionPoints, 1, 'témoin : le point est gagné en combat');
  assert.ok(lignes().includes('counter:corruption'), 'témoin : proposé à la fiche pendant le combat');
  await store.endEncounter();
  assert.ok(lignes().includes('counter:corruption'), 'Point de Corruption perdu à la fin du combat');
});
