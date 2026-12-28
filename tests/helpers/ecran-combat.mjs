/**
 * Ouvre la feuille « Modifier » d'un participant comme le MJ depuis la refonte E3 (d66979d6) : menu ⋯ de sa fiche
 * (acteur ou cible), entrée « Modifier… ». Rend la feuille ouverte.
 */
export async function openParticipantEditor(page, name) {
  await page.getByRole('button', { name: `Actions sur ${name}`, exact: true }).click();
  await page.getByRole('menu', { name: `Actions sur ${name}` }).getByRole('menuitem', { name: 'Modifier…', exact: true }).click();
  const sheet = page.locator('dialog.tool-sheet[open]');
  await sheet.waitFor({ state: 'visible' });
  return sheet;
}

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
