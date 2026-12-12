/**
 * Infobulles des termes de règle V5 (EV-01) : au survol et au focus clavier d'un terme connu, le résumé et « Livre p. X ».
 * Un terme sans entrée sourcée n'est ni souligné ni décoré. Aucune donnée de partie n'est lue ni écrite : affichage seul.
 * Le texte de l'infobulle est dans l'attribut `data-infobulle` (affiché par le CSS, lu par `aria-description`) : le texte
 * visible du terme ne change pas.
 */
import { nomsGlossaire, termeGlossaire } from '../data/v5-glossaire.js';
import { getKeywordBySlug } from '../core/keywords.js';
import { canonicalQualityId } from '../core/quality-normalization.js';

const echapper = texte => texte.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

let motif = null;
const motifTermes = () => motif ||= new RegExp(`(?<![\\p{L}\\p{N}])(?:${nomsGlossaire().map(echapper).join('|')})(?![\\p{L}\\p{N}])`, 'giu');

/** Texte de l'infobulle : résumé puis référence. */
export const texteInfobulle = entree => `${entree.resume} — ${entree.livre} p. ${entree.page}`;

/** Entrée d'une qualité d'arme, lue dans le registre des mots-clés (effet + source « Livre … p.N »). `null` sans effet ou sans page. */
export function entreeQualite(quality) {
  let mot = null;
  try { mot = getKeywordBySlug(canonicalQualityId(quality) || (typeof quality === 'string' ? quality : quality?.id)); } catch { mot = null; }
  const effet = String(mot?.effect ?? '').trim();
  const source = /^(.+?)\s+pp?\.\s*(\d+)/u.exec(String(mot?.source ?? ''));
  if (!effet || !source) return null;
  return { id: mot.id, noms: [mot.name], resume: effet, livre: source[1].trim(), page: Number(source[2]) };
}

/** Rend `element` survolable et focalisable avec l'infobulle de `entree`. `focalisable: false` dans un bouton (le bouton porte le focus). */
export function decorerTerme(element, entree, { focalisable = true } = {}) {
  if (!entree || !element) return element;
  const texte = texteInfobulle(entree);
  element.className = `${element.className ? `${element.className} ` : ''}terme-regle`;
  element.setAttribute('data-infobulle', texte);
  element.setAttribute('aria-description', texte);
  if (focalisable) element.setAttribute('tabindex', '0');
  return element;
}

const spanTerme = (texte, entree, options) => decorerTerme(Object.assign(document.createElement('span'), { textContent: texte }), entree, options);

/** Décore un élément déjà affiché (pastille d'État) d'après le nom du terme ; inchangé si le terme n'a pas d'entrée sourcée. */
export const decorerSelonNom = (element, nom, options) => decorerTerme(element, termeGlossaire(nom), options);

/** Repère les termes connus d'un texte : `[{ texte, entree }]`, `entree` nulle pour le texte ordinaire. */
export function reperer(texte) {
  const source = String(texte ?? '');
  const segments = [];
  let curseur = 0;
  for (const trouve of source.matchAll(motifTermes())) {
    const entree = termeGlossaire(trouve[0]);
    if (!entree) continue;
    if (trouve.index > curseur) segments.push({ texte: source.slice(curseur, trouve.index), entree: null });
    segments.push({ texte: trouve[0], entree });
    curseur = trouve.index + trouve[0].length;
  }
  if (curseur < source.length || !segments.length) segments.push({ texte: source.slice(curseur), entree: null });
  return segments;
}

/** Noeuds d'un texte dont les termes connus portent l'infobulle (chaînes pour le reste) ; à passer à `append`. */
export const texteAvecTermes = (texte, options) => reperer(texte).map(segment => segment.entree ? spanTerme(segment.texte, segment.entree, options) : segment.texte);

/** Une qualité d'arme affichée (« Percutante ») avec son infobulle ; texte simple sans effet ou page sourcés. */
export function elementQualite(libelle, quality, options) {
  const entree = entreeQualite(quality);
  return entree ? spanTerme(libelle, entree, options) : libelle;
}
