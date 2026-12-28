/**
 * Choisit la cible dans la ligne Cible de la résolution, comme le MJ : la puce si elle est en vue, sinon le menu
 * « Autres cibles (N)… », où fitTargetRow range les puces qui ne tiennent pas en hauteur (150afac0) et G11 les cibles en trop.
 * `scope` contient la résolution ; `group` : 'Adversaires' ou 'Alliés'.
 */
export async function chooseTarget(scope, name, group = 'Adversaires') {
  const chip = scope.getByRole('group', { name: group }).getByRole('button', { name, exact: true }).filter({ visible: true });
  const more = scope.getByRole('combobox', { name: 'Autres cibles' }).filter({ visible: true })
    .filter({ has: scope.page().locator('option', { hasText: name }) });
  await chip.or(more).first().waitFor();
  if (await chip.count()) return chip.first().click();
  return more.first().selectOption({ label: name });
}
