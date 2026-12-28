// LOT G11 · ligne « Cible » de la résolution : avec beaucoup de combattants actifs, seules les cibles
// prioritaires restent en puces — la cible choisie, puis les adversaires engagés avec l'acteur, puis les
// alliés engagés — et les autres passent dans le menu « Autres cibles (…) ». La ligne ne défile ainsi
// jamais en largeur, même à vingt combattants (recette j-vingt).
// Les noms des puces ne sont jamais coupés : la ligne s'enroule, et fitTargetRow déplace dans le menu ce qui ne tient pas en hauteur.

const SHOWN_WHEN_MANY = 4;

/**
 * @param {object} args
 * @param {Array<object>} args.adversaries participants du camp opposé (ordre d'origine)
 * @param {Array<object>} args.allies participants du même camp (ordre d'origine)
 * @param {string|null} args.targetId id de la cible choisie (peut être null ou l'acteur lui-même)
 * @param {string|null} args.actorId id de l'acteur (hors du périmètre : jamais en puce ni caché)
 * @param {Array<string>} [args.engagedIds] ids engagés en mêlée avec l'acteur
 * @param {number} [args.max=8] au-delà de ce nombre de cibles, on passe en sous-ensemble prioritaire
 * @returns {{ shown: Array<{ participant: object, group: 'Adversaires'|'Alliés' }>, hidden: Array<object> }}
 */
export function targetRowModel({ adversaries = [], allies = [], targetId = null, actorId = null, engagedIds = [], max = 8 } = {}) {
  const pool = [
    ...adversaries.map(participant => ({ participant, group: 'Adversaires' })),
    ...allies.map(participant => ({ participant, group: 'Alliés' }))
  ].filter(entry => entry.participant.id !== actorId);
  if (pool.length <= max) return { shown: pool, hidden: [] };
  const engaged = new Set(engagedIds);
  const byId = new Map(pool.map(entry => [entry.participant.id, entry]));
  const priority = [];
  const chosen = targetId != null ? byId.get(targetId) : null;
  if (chosen) priority.push(chosen);
  for (const entry of pool) if (entry.group === 'Adversaires' && engaged.has(entry.participant.id) && !priority.includes(entry)) priority.push(entry);
  for (const entry of pool) if (entry.group === 'Alliés' && engaged.has(entry.participant.id) && !priority.includes(entry)) priority.push(entry);
  const shown = priority.slice(0, SHOWN_WHEN_MANY);
  const shownIds = new Set(shown.map(entry => entry.participant.id));
  const hidden = pool.filter(entry => !shownIds.has(entry.participant.id)).map(entry => entry.participant);
  return { shown, hidden };
}

/**
 * Ordre dans lequel les puces quittent la ligne quand la hauteur manque : de la dernière à la première, les engagées après les
 * autres. La cible choisie reste toujours ; sans cible choisie, la première puce reste (« Cible à choisir » y renvoie).
 * @param {Array<{ id: string, pressed?: boolean, engaged?: boolean }>} chips puces dans l'ordre de la ligne
 * @returns {Array<string>} identifiants, le premier à partir en tête
 */
export function targetRowRetreat(chips) {
  const kept = chips.find(chip => chip.pressed) || chips[0];
  const movable = chips.filter(chip => chip !== kept).reverse();
  return [...movable.filter(chip => !chip.engaged), ...movable.filter(chip => chip.engaged)].map(chip => chip.id);
}

/**
 * Ajuste la ligne « Cible » à la hauteur de la résolution, puis à chaque changement de taille.
 * @param {HTMLElement} section `.workspace-resolution`, une fois ses étapes rangées
 * @param {{ row: HTMLElement, rolls: HTMLElement, footer: HTMLElement }} parts ligne Cible, étape Jets, pied
 */
export function fitTargetRow(section, { row, rolls, footer }) {
  const select = row.querySelector('.workspace-target-more');
  const chips = [...row.querySelectorAll('[data-target-id]')];
  if (!select || !chips.length || typeof ResizeObserver !== 'function') return;
  const always = [...select.options].slice(1);
  const byId = new Map(chips.map(chip => [chip.dataset.targetId, chip]));
  const retreat = targetRowRetreat(chips.map(chip => ({ id: chip.dataset.targetId, pressed: chip.getAttribute('aria-pressed') === 'true', engaged: chip.dataset.engaged === 'true' })));
  const none = row.querySelector('[data-target-none]');
  // Dernier cran (`count` au-delà des puces mobiles) : ligne serrée, « Aucune cible » rejoint aussi le menu sauf si elle est choisie.
  const show = count => {
    const tight = count > retreat.length;
    row.classList.toggle('is-tight', tight);
    if (none) none.hidden = tight && none.getAttribute('aria-pressed') !== 'true';
    const gone = new Set(retreat.slice(0, count));
    for (const [id, chip] of byId) chip.hidden = gone.has(id);
    for (const group of row.querySelectorAll('.workspace-chip-group')) group.hidden = !group.querySelector('[data-target-id]:not([hidden])');
    const moved = chips.filter(chip => chip.hidden).map(chip => new Option(chip.textContent, chip.dataset.targetId));
    select.replaceChildren(new Option(`Autres cibles (${moved.length + always.length})…`, ''), ...moved, ...always, ...(none?.hidden ? [new Option(none.textContent, 'none')] : []));
    select.hidden = select.options.length < 2;
  };
  const tooTall = () => section.scrollHeight > section.clientHeight + 1
    || rolls.getBoundingClientRect().bottom > footer.getBoundingClientRect().top + 1;
  const fit = () => {
    if (!section.isConnected || !section.clientHeight) return;
    let count = 0;
    rolls.classList.remove('is-scrolling');
    show(count);
    // Petit écran : la page défile et rien n'est rogné, tous les noms restent en puces.
    if (getComputedStyle(section).overflowY !== 'hidden') return;
    while (count <= retreat.length && tooTall()) show(++count);
    rolls.classList.toggle('is-scrolling', tooTall());
  };
  // Ni la ligne Cible ni l'étape Jets ne sont observées : ce sont elles que l'ajustement modifie.
  const observer = new ResizeObserver(fit);
  for (const part of [section, footer, ...rolls.children, ...row.parentElement.children]) if (part !== row) observer.observe(part);
}
