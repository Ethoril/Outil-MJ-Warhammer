/**
 * Écran de jeu à blocs (js/ui/socle-ecran.js) : un seul bloc, une seule fiche visibles à la fois. `au(page, sel)` ouvre comme le MJ,
 * par la barre d'actions ou la frise, ce qui contient `sel`, puis rend le locator.
 */
export async function au(page, sel) {
  const lieu = await page.evaluate(s => {
    const el = document.querySelector(s);
    if (!el) return null;
    return { bloc: el.closest('[data-bloc][hidden]')?.dataset.bloc ?? null, fiche: el.closest('[data-fiche][hidden]')?.dataset.fiche ?? null,
      menu: Boolean(el.closest('details.fichiers:not([open])')) && el.localName !== 'summary',
      replie: Boolean(el.closest('details.autres-reglages:not([open]), details.options-regles:not([open])')) };
  }, sel).catch(() => null); // sélecteur propre à Playwright : rien à ouvrir
  if (lieu?.bloc) await page.locator(`[data-choisir-bloc="${lieu.bloc}"]`).first().click();
  if (lieu?.fiche) await page.locator(`[data-voir-fiche="${lieu.fiche}"]`).first().click();
  if (lieu?.menu) await page.locator('details.fichiers > summary').click();
  if (lieu?.replie) await page.locator('details.autres-reglages:not([open]), details.options-regles:not([open])', { has: page.locator(sel) }).locator('summary').first().click();
  return page.locator(sel);
}

/** Choisit la cible de toutes les actions, d'un clic sur son cartouche ; `choix` : id, nom affiché ou `{ label }`. */
export async function cibler(page, choix) {
  const nom = typeof choix === 'string' ? choix : choix.label;
  const parId = page.locator(`.cartouche[data-choisir-cible="${nom}"]`);
  await (await parId.count() ? parId : page.locator('.cartouche').filter({ has: page.getByText(nom, { exact: true }) })).click();
}

/** Fiche d'un participant, ouverte depuis la frise. */
export async function fiche(page, nom) {
  await page.locator('.portrait').filter({ hasText: nom }).first().click();
  return page.locator('.fiche:not([hidden])');
}
