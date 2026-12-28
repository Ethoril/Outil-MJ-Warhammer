// « À préciser » sur un groupe Oui / Non (assistant des parcours), éprouvé sans navigateur (groupe simulé) :
// le groupe doit être utilisable par le MJ, même quand rien n'est pressé.
import test from 'node:test';
import assert from 'node:assert/strict';
import { chooseBoolean } from '../../helpers/confirmation.mjs';

const groupeSimule = ({ enabled = true, pressed = '' } = {}) => {
  const etat = { pressed, clics: 0 };
  const bouton = nom => ({
    getAttribute: async name => (name === 'aria-pressed' ? String(etat.pressed === nom) : null),
    isEnabled: async () => enabled,
    click: async () => { etat.clics++; if (enabled) etat.pressed = ''; },
  });
  const boutons = { Oui: bouton('Oui'), Non: bouton('Non') };
  const groupe = {
    waitFor: async () => {},
    getAttribute: async name => (name === 'role' ? 'group' : null),
    getByRole: (role, { name, pressed: wanted } = {}) => {
      assert.equal(role, 'button');
      if (wanted === true) {
        const courant = boutons[etat.pressed];
        return { count: async () => (courant ? 1 : 0), isEnabled: async () => enabled, click: async () => courant.click() };
      }
      return boutons[name];
    },
  };
  return { etat, field: { filter: () => groupe } };
};

test('chooseBoolean « À préciser » échoue sur un groupe désactivé, même sans réponse pressée', async () => {
  await assert.rejects(chooseBoolean(groupeSimule({ enabled: false }).field, ''), /désactivé/);
  await assert.rejects(chooseBoolean(groupeSimule({ enabled: false, pressed: 'Oui' }).field, ''), /désactivée/);
});

test('chooseBoolean « À préciser » sur un groupe actif : relâche la réponse pressée, ou laisse le groupe vide', async () => {
  const vide = groupeSimule();
  await chooseBoolean(vide.field, '');
  assert.deepEqual(vide.etat, { pressed: '', clics: 0 });
  const oui = groupeSimule({ pressed: 'Oui' });
  await chooseBoolean(oui.field, '');
  assert.deepEqual(oui.etat, { pressed: '', clics: 1 });
});
