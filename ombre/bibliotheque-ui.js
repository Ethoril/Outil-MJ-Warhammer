import { indexerBestiaire } from './bibliotheque.js';
import { detailCreature, selectionnerCreature } from './bibliotheque-creatures.js';
import { detailSort, inscrireSort } from './bibliotheque-sorts.js';
import { BESTIAIRE } from './donnees/bestiaire.js';
import { SORTS } from './donnees/sorts.js';
import { esc } from './presentation.js';

export function brancherBibliotheque(zone, seance, ui, ascendanceDe, agir, rendre, message) {
  const modeles = indexerBestiaire(BESTIAIRE);
  const indiceBrut = new Map(BESTIAIRE.map((brut, i) => [brut, i]));

  const cleCreature = (brut) => {
    const i = indiceBrut.get(brut);
    const id = modeles[i].id;
    return id != null ? id : 'incomplet-' + i;
  };
  const cleSort = (sort) => sort.id;

  const creatureParId = new Map();
  const sortParId = new Map();
  modeles.forEach((modele, i) => {
    creatureParId.set(modele.id != null ? modele.id : 'incomplet-' + i, modele);
  });
  SORTS.forEach((sort) => {
    sortParId.set(cleSort(sort), sort);
  });

  zone.addEventListener('toggle', (evenement) => {
    const details = evenement.target;
    if (!(details instanceof HTMLDetailsElement) || !details.open) return;
    const contenu = details.querySelector('[data-contenu]');
    if (!contenu || contenu.dataset.rempli === 'oui') return;

    if (details.hasAttribute('data-sort')) {
      const sort = sortParId.get(details.getAttribute('data-sort'));
      if (sort) contenu.innerHTML = detailSort(seance.etat, sort, SORTS, ascendanceDe, ui.edition);
    } else if (details.hasAttribute('data-creature')) {
      const modele = creatureParId.get(details.getAttribute('data-creature'));
      if (modele) contenu.innerHTML = detailCreature(seance.etat, modele, ui);
    }
    contenu.dataset.rempli = 'oui';
  }, true);

  zone.addEventListener('click', (evenement) => {
    const bouton = evenement.target.closest('button[data-action]');
    if (!bouton || bouton.disabled) return;
    const details = bouton.closest('details');
    if (!details) return;

    if (bouton.dataset.action === 'preparer-creature' && details.hasAttribute('data-creature')) {
      const modele = creatureParId.get(details.getAttribute('data-creature'));
      if (modele) selectionnerCreature(details, modele, seance, ui, agir, rendre, message);
    } else if (bouton.dataset.action === 'inscrire-sort' && details.hasAttribute('data-sort')) {
      const sort = sortParId.get(details.getAttribute('data-sort'));
      const champ = details.querySelector('[data-pj-sort]');
      if (sort && champ) inscrireSort(seance, sort, champ.value, SORTS, ascendanceDe, agir, message, ui.edition);
    }
  });

  return function envelopper(type, entree, resumeHTML) {
    const id = type === 'sort' ? entree.id : cleCreature(entree);
    const attribut = type === 'sort' ? 'data-sort' : 'data-creature';
    return `<details ${attribut}="${esc(id)}"><summary>${resumeHTML}</summary><div data-contenu></div></details>`;
  };
}
