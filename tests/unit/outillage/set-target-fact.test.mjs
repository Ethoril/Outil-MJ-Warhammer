// Fait de cible d'une prière (assistant des parcours), éprouvé sans navigateur (case simulée).
import test from 'node:test';
import assert from 'node:assert/strict';
import { setTargetFact } from '../../helpers/confirmation.mjs';

const caseSimulee = ({ visible = true, enabled = true, couverte = false, checked = true, bloquee = false } = {}) => {
  const etat = { checked, setChecked: 0 };
  const box = {
    waitFor: async () => { if (!visible) throw new Error('case invisible'); },
    isEnabled: async () => enabled,
    click: async ({ trial }) => { assert.equal(trial, true); if (couverte) throw new Error('case recouverte'); },
    isChecked: async () => etat.checked,
    setChecked: async value => { etat.setChecked++; if (!bloquee) etat.checked = value; },
  };
  return { etat, scope: { getByRole: (role, { name, exact }) => { assert.equal(role, 'checkbox'); assert.equal(exact, true); assert.ok(name); return box; } } };
};

test('setTargetFact refuse toute valeur autre que « true » ou « false »', async () => {
  for (const value of [true, 'oui', '', undefined, 'TRUE']) {
    const { scope, etat } = caseSimulee({ checked: true });
    await assert.rejects(setTargetFact(scope, 'Allié · Portée', value), /refusée/);
    assert.equal(etat.setChecked, 0);
  }
});

test('setTargetFact exige une case visible, active et non recouverte, même déjà dans le bon état', async () => {
  await assert.rejects(setTargetFact(caseSimulee({ visible: false }).scope, 'X', 'true'), /invisible/);
  await assert.rejects(setTargetFact(caseSimulee({ enabled: false }).scope, 'X', 'true'), /désactivée/);
  await assert.rejects(setTargetFact(caseSimulee({ couverte: true }).scope, 'X', 'true'), /recouverte/);
});

test('setTargetFact coche ou décoche, puis vérifie l’état obtenu', async () => {
  const laisse = caseSimulee({ checked: true });
  await setTargetFact(laisse.scope, 'X', 'true');
  assert.deepEqual(laisse.etat, { checked: true, setChecked: 0 });
  const decoche = caseSimulee({ checked: true });
  await setTargetFact(decoche.scope, 'X', 'false');
  assert.deepEqual(decoche.etat, { checked: false, setChecked: 1 });
  await assert.rejects(setTargetFact(caseSimulee({ checked: true, bloquee: true }).scope, 'X', 'false'), /reste cochée/);
});
