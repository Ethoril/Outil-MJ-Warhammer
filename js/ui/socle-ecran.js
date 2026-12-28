/**
 * Écran de jeu commun (refonte de Cthulhu, docs/specs/refonte-cthulhu/spec.md ; repris de la refonte de Warhammer).
 *
 * Une grille fixe à cinq zones (`data-zone` : frise, acteur, centre, droite, bas) et ses briques : portraits de la frise,
 * cartouches des cibles, barre d'actions, jauges, blocs dont un seul est montré. Le socle ne teste jamais le nom du jeu :
 * tout arrive en paramètre. Les boutons de navigation portent `data-nav` : ils n'agissent que sur l'affichage.
 */
import { esc } from './socle-jeu.js';

const part = (valeur, max) => (Number(max) > 0 ? Math.max(0, Math.min(100, Math.round((Number(valeur) || 0) / Number(max) * 100))) : 0);

export const initiales = nom => {
  const mots = String(nom ?? '').split(/[\s'’-]+/).filter(Boolean);
  const premiers = mots.length > 1 ? [mots[0], mots.at(-1)] : mots;
  return premiers.map(m => m[0].toUpperCase()).join('') || '?';
};

export const barreHtml = (valeur, max, ton = 'pv') => `<span class="jauge-barre" aria-hidden="true"><i class="ton-${ton}" style="width:${part(valeur, max)}%"></i></span>`;

/** Ligne « PV ▬▬▬ 8/11 » ; `texte` remplace le nombre affiché, `html` ajoute des commandes à droite. */
export const jaugeHtml = ({ nom, valeur, max, ton = 'pv', texte = null, html = '' }) =>
  `<div class="jauge"><span>${esc(nom)}</span>${barreHtml(valeur, max, ton)}<b>${esc(texte ?? `${valeur}/${max}`)}</b>${html}</div>`;

/**
 * Frise des combattants, dans l'ordre reçu : `{ id, nom, camp, rang, detail, valeur, max, tour, joue, hors, cachee, decision }`.
 * Un clic ouvre la fiche (`data-voir-fiche`) sans changer le tour ni la cible.
 */
export function friseHtml(portraits) {
  return portraits.map(p => `<button type="button" data-nav data-voir-fiche="${esc(p.id)}" class="portrait camp-${esc(p.camp)}${p.tour ? ' tour' : ''}${p.joue ? ' joue' : ''}${p.hors ? ' hors' : ''}${p.cachee ? ' cachee' : ''}"${p.tour ? ' aria-current="true"' : ''} title="Voir la fiche de ${esc(p.nom)}">
      ${p.decision ? '<span class="marque-decision" title="Décision en attente" aria-label="Décision en attente">!</span>' : ''}
      <span class="initiales" aria-hidden="true">${esc(initiales(p.nom))}</span>
      <span class="nom">${p.rang ? `<small>${p.rang}</small> ` : ''}${esc(p.nom)}</span><span class="detail">${esc(p.detail)}</span>${barreHtml(p.valeur, p.max)}</button>`).join('');
}

/** Cartouches des cibles possibles : `{ id, nom, camp, detail }`. Un clic choisit la cible de toutes les actions (`data-choisir-cible`). */
export const cartouchesHtml = cibles => cibles.map(c =>
  `<button type="button" data-nav data-choisir-cible="${esc(c.id)}" class="cartouche camp-${esc(c.camp)}" aria-pressed="false" title="Cibler ${esc(c.nom)}"><span>${esc(c.nom)}</span><b>${esc(c.detail)}</b></button>`).join('');

/** Barre d'actions : `{ bloc, titre, detail, marque }`. Un clic montre le bloc du centre (`data-choisir-bloc`). */
export const barreActionsHtml = cartes => cartes.map(c =>
  `<button type="button" data-nav data-choisir-bloc="${esc(c.bloc)}" class="carte-action" aria-pressed="false"><b>${esc(c.titre)}</b>${c.detail ? `<small>${esc(c.detail)}</small>` : ''}</button>`).join('');

/** Case « À décider » : `{ titre, detail, html }`. Toujours présente, même vide. */
export const decisionsHtml = decisions => `<h2>À décider${decisions.length ? ` · ${decisions.length}` : ''}</h2>${decisions.length
  ? decisions.map(d => `<div class="decision"><strong>${esc(d.titre)}</strong>${d.detail ? `<small>${esc(d.detail)}</small>` : ''}${d.html ? `<div class="commandes">${d.html}</div>` : ''}</div>`).join('')
  : '<p class="rien"><small>Rien à décider.</small></p>'}`;

export const grilleHtml = ({ frise, acteur, centre, droite, bas }) => `
    <section class="zone-frise" data-zone="frise" aria-label="Ordre et participants">${frise}</section>
    <section class="zone-acteur" data-zone="acteur" aria-label="Fiche">${acteur}</section>
    <section class="zone-centre" data-zone="centre" aria-label="Action">${centre}</section>
    <section class="zone-droite" data-zone="droite" aria-label="Décisions et cible">${droite}</section>
    <section class="zone-bas" data-zone="bas" aria-label="Actions possibles">${bas}</section>`;

/** Montre le bloc choisi et cache les autres (`data-bloc`) ; les saisies des blocs cachés restent en place. */
export function montrerBloc(racine, bloc) {
  for (const el of racine.querySelectorAll('[data-bloc]')) el.hidden = el.dataset.bloc !== bloc;
  for (const el of racine.querySelectorAll('[data-choisir-bloc]')) el.setAttribute('aria-pressed', String(el.dataset.choisirBloc === bloc));
}

/** Montre une fiche (`data-fiche`) et marque son portrait. */
export function montrerFiche(racine, id) {
  for (const el of racine.querySelectorAll('[data-fiche]')) el.hidden = el.dataset.fiche !== id;
  for (const el of racine.querySelectorAll('[data-voir-fiche]')) el.classList.toggle('consulte', el.dataset.voirFiche === id);
}

/** Recherche et filtre d'une longue liste : `genres` = `[[valeur, libellé]]`, `actif` = `{ texte, genre }`. */
export const filtresHtml = (liste, { libelle, genres, actif }) => `<div class="filtres" data-filtres="${esc(liste)}" role="search">
    <input type="search" data-filtre-texte="${esc(liste)}" value="${esc(actif.texte)}" placeholder="${esc(libelle)}" aria-label="${esc(libelle)}">
    ${genres.map(([v, nom]) => `<button type="button" data-nav data-filtre-genre="${esc(liste)}" data-valeur="${esc(v)}" aria-pressed="${v === actif.genre}">${esc(nom)}</button>`).join('')}
    <small data-filtre-compte="${esc(liste)}" role="status" aria-live="polite"></small></div>`;

const sansAccent = texte => String(texte ?? '').normalize('NFD').replace(/\p{Diacritic}/gu, '').replace(/[’`]/g, "'").toLowerCase();

/** Tous les mots cherchés se trouvent-ils dans le texte ? Accents, casse et forme de l'apostrophe ignorés. */
export function correspond(texte, recherche) {
  const t = sansAccent(texte);
  return sansAccent(recherche).split(/\s+/).filter(Boolean).every(mot => t.includes(mot));
}

/** Cache les lignes (`data-cherche`, `data-genre`) qui ne répondent pas au filtre, puis les groupes devenus vides. */
export function appliquerFiltre(racine, liste, { texte, genre }) {
  const conteneur = racine.querySelector(`[data-liste="${liste}"]`);
  if (!conteneur) return;
  let vues = 0;
  const lignes = [...conteneur.querySelectorAll('[data-cherche]')];
  for (const l of lignes) {
    l.hidden = Boolean(genre && l.dataset.genre !== genre) || !correspond(l.dataset.cherche, texte);
    if (!l.hidden) vues += 1;
  }
  for (const g of conteneur.querySelectorAll('[data-groupe]')) g.hidden = !g.querySelector('[data-cherche]:not([hidden])');
  for (const b of racine.querySelectorAll(`[data-filtre-genre="${liste}"]`)) b.setAttribute('aria-pressed', String(b.dataset.valeur === genre));
  const compte = racine.querySelector(`[data-filtre-compte="${liste}"]`);
  if (compte) compte.textContent = vues === lignes.length ? String(vues) : vues ? `${vues} sur ${lignes.length}` : 'aucun résultat';
}
