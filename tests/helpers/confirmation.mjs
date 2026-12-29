const CONFIRMATION_VALUES = ['true', 'false'];
const ANSWER = { true: 'Oui', false: 'Non' };

// Réponse lue sur un groupe Oui / Non : 'true', 'false' ou '' (rien de pressé).
async function groupValue(group) {
  if (await group.getByRole('button', { name: 'Oui', exact: true }).getAttribute('aria-pressed') === 'true') return 'true';
  if (await group.getByRole('button', { name: 'Non', exact: true }).getAttribute('aria-pressed') === 'true') return 'false';
  return '';
}

// Le groupe se redessine après un clic : on relit jusqu'au délai, puis on échoue en nommant l'état obtenu.
async function until(read, wanted, what, timeout = 5000) {
  const deadline = Date.now() + timeout;
  let last;
  for (;;) {
    try { last = await read(); } catch (error) { last = `erreur : ${error.message}`; }
    if (last === wanted) return;
    if (Date.now() >= deadline) throw new Error(`${what} : ${JSON.stringify(wanted)} attendu, ${JSON.stringify(last)} obtenu après ${timeout} ms.`);
    await new Promise(done => setTimeout(done, 50));
  }
}

/** Groupe Oui / Non (G2-a) : `value` = 'true' | 'false', toute autre valeur refusée. Le bouton doit être visible et actif,
 *  même déjà pressé ; on vérifie ensuite que le groupe porte bien la réponse. */
export async function chooseConfirmation(group, value) {
  if (!CONFIRMATION_VALUES.includes(value)) throw new Error(`chooseConfirmation : valeur ${JSON.stringify(value)} refusée, 'true' ou 'false' attendu.`);
  const choice = group.getByRole('button', { name: ANSWER[value], exact: true });
  await choice.waitFor({ state: 'visible', timeout: 5000 });
  if (!await choice.isEnabled()) throw new Error(`chooseConfirmation : bouton « ${ANSWER[value]} » désactivé.`);
  if (await choice.getAttribute('aria-pressed') === 'true') await choice.click({ trial: true, timeout: 5000 });
  else await choice.click();
  await until(() => groupValue(group), value, `chooseConfirmation « ${ANSWER[value]} »`);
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
/** Oui / Non / À préciser, en groupe de boutons (G2-a) ou en liste : `value` = 'true' | 'false' | '' pour un groupe,
 *  une valeur d'option existante pour une liste ; toute autre valeur est refusée et l'état obtenu est vérifié. */
export async function chooseBoolean(field, value) {
  const visible = field.filter({ visible: true });
  await visible.waitFor({ state: 'visible', timeout: 5000 });
  if (await visible.getAttribute('role') === 'group') {
    if (value === '') {
      const selected = visible.getByRole('button', { pressed: true });
      if (await selected.count()) {
        if (!await selected.isEnabled()) throw new Error('chooseBoolean : réponse pressée désactivée, « À préciser » impossible.');
        await selected.click();
      } else {
        // Rien de pressé : « À préciser » est déjà l'état, mais le groupe doit rester utilisable par le MJ.
        for (const name of ['Oui', 'Non']) {
          if (!await visible.getByRole('button', { name, exact: true }).isEnabled()) throw new Error(`chooseBoolean : bouton « ${name} » désactivé, groupe inutilisable.`);
        }
      }
      return until(() => groupValue(visible), '', 'chooseBoolean « À préciser »');
    }
    return chooseConfirmation(visible, value);
  }
  const options = await visible.locator('option').evaluateAll(list => list.map(option => option.value));
  if (typeof value !== 'string' || !options.includes(value)) throw new Error(`chooseBoolean : valeur ${JSON.stringify(value)} absente de la liste (${options.map(item => JSON.stringify(item)).join(', ')}).`);
  if (!await visible.isEnabled()) throw new Error('chooseBoolean : liste désactivée.');
  await visible.selectOption(value);
  return until(() => visible.inputValue(), value, 'chooseBoolean (liste)');
}
export async function confirmationValue(field) {
  const visible = field.filter({ visible: true });
  if (await visible.getAttribute('role') !== 'group') return visible.inputValue();
  if (await visible.getByRole('button', { name: 'Oui', exact: true }).getAttribute('aria-pressed') === 'true') return 'true';
  if (await visible.getByRole('button', { name: 'Non', exact: true }).getAttribute('aria-pressed') === 'true') return 'false';
  return '';
}
