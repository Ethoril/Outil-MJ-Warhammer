export async function chooseConfirmation(group, value) {
  const choice = group.getByRole('button', { name: value === 'true' ? 'Oui' : 'Non', exact: true });
  if (await choice.getAttribute('aria-pressed') !== 'true') await choice.click();
}
/** Fait de cible d'une prière (G3-b) : case compacte précochée à « oui » ; le MJ la laisse cochée ou la décoche.
 *  `name` = libellé complet « Cible · fait » (aria-label), `value` = 'true' | 'false'. */
export async function setTargetFact(scope, name, value) {
  if (value !== 'true' && value !== 'false') throw new Error(`setTargetFact « ${name} » : valeur ${JSON.stringify(value)} refusée, 'true' ou 'false' attendu.`);
  const wanted = value === 'true';
  const box = scope.getByRole('checkbox', { name, exact: true });
  // Même déjà dans le bon état, la case doit être utilisable par le MJ : visible, active, non recouverte.
  await box.waitFor({ state: 'visible', timeout: 5000 });
  if (!await box.isEnabled()) throw new Error(`setTargetFact « ${name} » : case désactivée.`);
  await box.click({ trial: true, timeout: 5000 });
  if (await box.isChecked() !== wanted) await box.setChecked(wanted);
  if (await box.isChecked() !== wanted) throw new Error(`setTargetFact « ${name} » : la case reste ${wanted ? 'décochée' : 'cochée'}.`);
}
export async function chooseBoolean(field, value) {
  const visible = field.filter({ visible: true });
  if (await visible.getAttribute('role') === 'group') {
    if (value === '') {
      const selected = visible.getByRole('button', { pressed: true });
      if (await selected.count()) await selected.click();
      return;
    }
    return chooseConfirmation(visible, value);
  }
  return visible.selectOption(value);
}
export async function confirmationValue(field) {
  const visible = field.filter({ visible: true });
  if (await visible.getAttribute('role') !== 'group') return visible.inputValue();
  if (await visible.getByRole('button', { name: 'Oui', exact: true }).getAttribute('aria-pressed') === 'true') return 'true';
  if (await visible.getByRole('button', { name: 'Non', exact: true }).getAttribute('aria-pressed') === 'true') return 'false';
  return '';
}
