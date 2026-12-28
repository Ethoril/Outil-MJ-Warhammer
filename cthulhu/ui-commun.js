/** Petits rendus et accès partagés par les écrans de Cthulhu (`app.js` et les modules `ui-*.js`). Aucun état ici. */
import { esc } from '../js/ui/socle-jeu.js';
import { LIBELLE_NIVEAU, LIBELLE_DIFFICULTE, seuilDeDifficulte } from './regles.js';

export const $ = sel => document.querySelector(sel);
export const nombre = id => Number($(id)?.value) || 0;

export const ETAT = { actif: 'actif', inconscient: 'inconscient', mourant: 'mourant', mort: 'mort' };

export const options = (liste, choisi) => liste.map(p => `<option value="${esc(p.id)}"${p.id === choisi ? ' selected' : ''}>${esc(p.nom)}</option>`).join('');

export function rendreTest(t, titre) {
  if (!t) return '';
  const chance = t.chanceDepensee === true ? 'Chance dépensée' : `Chance −${t.chanceDepensee}`;
  return `<div class="test"><span>${esc(titre)}</span> <strong>${String(t.jet).padStart(2, '0')}</strong> / ${t.valeur}
    ${t.difficulte !== 'ordinaire' ? `(${LIBELLE_DIFFICULTE[t.difficulte]}, seuil ${seuilDeDifficulte(t.valeur, t.difficulte)})` : ''}
    → <span class="niveau n${t.niveau}">${LIBELLE_NIVEAU[t.niveau]}</span>${t.chanceDepensee ? ` <small>(${esc(chance)})</small>` : ''}</div>`;
}

export const pluriel = (n, mot) => `${n} ${mot}${n > 1 ? 's' : ''}`;
