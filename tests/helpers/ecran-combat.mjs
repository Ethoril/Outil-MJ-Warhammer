/**
 * Ouvre la feuille « Modifier » d'un participant comme le MJ depuis la refonte E3 (d66979d6) : menu ⋯ de sa fiche
 * (acteur ou cible), entrée « Modifier… ». Rend la feuille ouverte, vérifiée à son titre exact « Modifier <nom> » :
 * une autre feuille déjà ouverte ne compte pas.
 */
export async function openParticipantEditor(page, name) {
  await page.getByRole('button', { name: `Actions sur ${name}`, exact: true }).click();
  await page.getByRole('menu', { name: `Actions sur ${name}`, exact: true }).getByRole('menuitem', { name: 'Modifier…', exact: true }).click();
  const sheet = page.locator('dialog.tool-sheet[open]').filter({ has: page.getByRole('heading', { name: `Modifier ${name}`, exact: true }) });
  await sheet.waitFor({ state: 'visible' });
  if (await sheet.count() !== 1) throw new Error(`openParticipantEditor « ${name} » : ${await sheet.count()} feuilles « Modifier ${name} » ouvertes.`);
  return sheet;
}

const TARGET_GROUPS = ['Adversaires', 'Alliés'];

/**
 * Choisit la cible dans la ligne Cible de la résolution, comme le MJ : la puce si elle est en vue, sinon le menu
 * « Autres cibles (N)… », où fitTargetRow range les puces qui ne tiennent pas en hauteur (150afac0) et G11 les cibles en trop.
 * `scope` (Locator ou Page) contient la résolution ; `group` : 'Adversaires' ou 'Alliés' ; `name` : nom exact.
 * Réussit seulement quand la puce `name` du groupe `group` est marquée choisie (aria-pressed) ; la ligne se recompose
 * (fitTargetRow) entre la lecture et le clic, d'où une reprise jusqu'au délai.
 */
export async function chooseTarget(scope, name, group = 'Adversaires', { timeout = 5000 } = {}) {
  if (!TARGET_GROUPS.includes(group)) throw new Error(`chooseTarget « ${name} » : groupe ${JSON.stringify(group)} refusé, 'Adversaires' ou 'Alliés' attendu.`);
  const page = typeof scope.page === 'function' ? scope.page() : scope;
  const root = typeof scope.page === 'function' ? scope : page.locator(':root');
  // État de la ligne, lu d'un bloc dans la page : puce exacte du groupe (visible ou repliée), option exacte du menu.
  const read = () => root.first().evaluate((element, { name, group }) => {
    const text = node => node.textContent.replace(/\s+/g, ' ').trim();
    const visible = node => Boolean(node && !node.hidden && node.getClientRects().length);
    const groups = [...element.querySelectorAll('[role="group"]')].filter(node => node.getAttribute('aria-label') === group);
    const chips = groups.flatMap(node => [...node.querySelectorAll('[data-target-id]')]).filter(chip => text(chip) === name);
    if (chips.length > 1) return { error: `${chips.length} puces « ${name} » dans « ${group} »` };
    const chip = chips[0] || null;
    const elsewhere = [...element.querySelectorAll('[role="group"] [data-target-id]')].some(other => !chips.includes(other) && text(other) === name);
    const select = [...element.querySelectorAll('select.workspace-target-more')].find(visible) || null;
    const options = select ? [...select.options].filter(option => option.value && text(option) === name) : [];
    // Repliée dans le menu : l'option porte l'identifiant de la puce du groupe ; sans puce (G11), le nom doit être unique.
    const option = chip ? options.find(item => item.value === chip.dataset.targetId) : (!elsewhere && options.length === 1 ? options[0] : null);
    return {
      id: chip?.dataset.targetId ?? null,
      pressed: chip?.getAttribute('aria-pressed') === 'true',
      chipVisible: visible(chip),
      optionValue: option?.value ?? null,
      ambiguous: !chip && options.length > 1
    };
  }, { name, group });

  const deadline = Date.now() + timeout;
  let last = null;
  while (Date.now() < deadline) {
    last = await read();
    if (last.error || last.ambiguous) throw new Error(`chooseTarget « ${name} » (${group}) : ${last.error || 'plusieurs options du même nom dans « Autres cibles »'}.`);
    if (last.pressed) return;
    try {
      if (last.chipVisible) {
        await root.first().locator(`[role="group"][aria-label="${group}"] [data-target-id="${last.id}"]`).filter({ hasText: name, visible: true }).first().click({ timeout: 1000 });
      } else if (last.optionValue) {
        await root.first().locator('select.workspace-target-more').filter({ visible: true }).first().selectOption(last.optionValue, { timeout: 1000 });
      }
    } catch { /* ligne recomposée entre la lecture et le geste : relecture */ }
    await page.waitForTimeout(100);
  }
  throw new Error(`chooseTarget « ${name} » (${group}) : cible non choisie en ${timeout} ms (dernier état ${JSON.stringify(last)}).`);
}
