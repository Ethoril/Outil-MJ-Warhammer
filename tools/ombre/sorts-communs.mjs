/**
 * Règles communes aux extracteurs de sorts des suppléments de L'Ombre du Seigneur Démon
 * (`extraire-sorts-phi.mjs`, `extraire-sorts-supplements.mjs`) : mise en forme du nom et de
 * l'id, coupures de fin de ligne, durée normalisée, aura.
 *
 * Déterministe : aucun hasard, aucune date, aucun ordre dépendant de l'environnement.
 */
import { TRADITIONS } from '../../ombre/magie.js';

export const sansAccents = (s) => s.normalize('NFD').replace(/[̀-ͯ]/g, '');

// ---------------------------------------------------------------------------
// Coupures de fin de ligne
// ---------------------------------------------------------------------------

/**
 * Un « ‑ » (U+2011) en toute fin de ligne du PDF (« sup‑ » / « plémentaires ») est une
 * coupure dont la suite est sur une autre ligne, parfois après une ligne vide ou un
 * changement de colonne : `nettoyerPage` le remplace par COUPURE, et `recollerCoupures`
 * le recolle à l'assemblage des champs si la suite commence par une minuscule, sinon
 * l'écrit « - ».
 */
export const COUPURE = '\uE000';
export const marquerCoupures = (t) => t.replace(/‑[ \t]*(?=\r?\n|$)/g, COUPURE);
export const recollerCoupures = (v) => v
  .replace(new RegExp(`${COUPURE}\\s*(?=\\p{Ll})`, 'gu'), '')
  .replace(new RegExp(COUPURE, 'g'), '-');

// ---------------------------------------------------------------------------
// Nom et id
// ---------------------------------------------------------------------------

/** « APPEL D’UN PETIT ANIMAL » -> « Appel d’un petit animal » (première lettre en capitale). */
export const nomPropre = (caps) => {
  const min = caps.toLowerCase();
  return min.charAt(0).toUpperCase() + min.slice(1);
};

/**
 * « Appel d’un petit animal » -> « appel-d-un-petit-animal » (minuscules, sans accents) ;
 * « œ » / « æ » translittérés (« Chœur céleste » -> « choeur-celeste »).
 */
export const slug = (nom) => sansAccents(nom).toLowerCase().replace(/œ/g, 'oe').replace(/æ/g, 'ae')
  .replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');

const TERMES_DE_JEU = new Set(['force', 'agilité', 'intellect', 'volonté', 'santé', 'défense', 'perception', 'vitesse',
  'puissance', 'folie', 'corruption', 'gabarit', 'permanente', ...TRADITIONS.map((t) => t.libelle.toLowerCase())]);
const MOTS_LIENS = /^(?:d’|l’|de|du|des|la|le|les|un|une|et|à|au|aux|en|contre|dans|sur|vers|pour)$/i;
const echapper = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** Casse d'un groupe de mots écrit avec majuscule en milieu de phrase, et jamais tout en minuscules, dans les textes. */
function casseLue(textes, groupe) {
  const re = new RegExp(`(^|[^\\p{L}])(${echapper(groupe)})(?![\\p{L}])`, 'giu');
  const formes = new Map();
  for (const t of textes) {
    for (const m of t.matchAll(re)) {
      const forme = m[2];
      if (forme === forme.toLowerCase()) return null; // écrit aussi en minuscules : nom commun
      if (/(?:^|[.!?:»•]\s*)$/.test(t.slice(0, m.index + m[1].length))) continue; // début de phrase
      formes.set(forme, (formes.get(forme) || 0) + 1);
    }
  }
  return formes.size ? [...formes].sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1))[0][0] : null;
}

/**
 * Nom d'un sort. Le nom est en capitales dans le livre : il est mis en casse de phrase,
 * sauf les groupes de mots que le texte du sort lui-même (`textes` : ses champs) écrit
 * avec une majuscule en milieu de phrase et jamais tout en minuscules (« talisman du Roi
 * Gobelin » -> « Investiture du Roi Gobelin »). Un mot seul qui est un terme de jeu
 * (attribut, caractéristique, tradition : « Santé », « Feu »…) garde la minuscule. Les
 * noms propres absents du texte du sort sont donnés par `nomsPropres` (liste du livre).
 */
export function nomDuSort(caps, textes, nomsPropres = []) {
  const mots = nomPropre(caps).split(' ');
  for (let i = 1; i < mots.length; i++) {
    if (MOTS_LIENS.test(mots[i])) continue;
    for (let n = mots.length - i; n >= 1; n--) {
      const groupe = mots.slice(i, i + n).join(' ');
      if (n === 1 && TERMES_DE_JEU.has(groupe.toLowerCase().replace(/^[ld]’/, ''))) break;
      const explicite = nomsPropres.find((p) => p.toLowerCase() === groupe.toLowerCase());
      const forme = explicite || casseLue(textes, groupe.toLowerCase());
      if (forme) {
        forme.split(' ').forEach((w, j) => { mots[i + j] = w; });
        i += n - 1;
        break;
      }
    }
  }
  return mots.join(' ');
}

// ---------------------------------------------------------------------------
// Durée et aura
// ---------------------------------------------------------------------------

/** Durée normalisée (LDB p. 113 ; même table dans les suppléments). */
export function dureeNorm(duree) {
  if (!duree) return null;
  let m = duree.match(/^([0-9]+) rounds?$/i);
  if (m) return { type: 'rounds', n: Number(m[1]) };
  m = duree.match(/^([0-9]+) min$/i);
  if (m) return { type: 'minutes', n: Number(m[1]) };
  m = duree.match(/^([0-9]+) h$/i) || duree.match(/^([0-9]+) heures?$/i);
  if (m) return { type: 'heures', n: Number(m[1]) };
  if (/^fin du round$/i.test(duree)) return { type: 'fin-du-round' };
  if (/^concentration/i.test(duree)) {
    const max = duree.replace(/^concentration\s*,?\s*/i, '').replace(/\.+$/, '');
    return { type: 'concentration', max };
  }
  return { type: 'autre', texte: duree };
}

/**
 * Aura (donnée pour la carte) : seulement si la zone, la lumière ou les ténèbres du sort se
 * déplacent avec le lanceur (« la zone se déplace avec vous », « la lumière du soleil
 * remplit la zone, se déplaçant avec vous »), si le lanceur émet de la lumière (« Vous
 * émettez de la lumière dans un rayon de 2 m », « Elles émettent de la lumière dans un
 * rayon de 2 m centré sur un point de votre espace ») ou si un effet continu l'entoure pour
 * la durée du sort (« Pour la durée de l’effet, le vent repousse… dans un rayon de 1 m
 * autour de vous », « Jusqu’à la fin du sort… chaque créature dans un rayon de 2 m autour
 * de vous inflige 1d6 dégâts supplémentaires »). Un objet ou une créature qui vous suit (« Il se déplace avec vous »)
 * et un effet ponctuel « dans un rayon de 5 m autour de vous » ne sont pas des auras.
 * Rayon lu dans le texte, jamais inventé.
 */
export function calculerAura(zone, effet) {
  const phrases = [zone, effet].filter(Boolean).join(' ').split(/(?<=[.!?])\s+/);
  const ZONE = /\b(?:zone|lumière|lueur|ténèbres|obscurité|brume|brouillard|nuage|sphère|aura)\b/i;
  let phrase = phrases.find((p) => /se déplacen?t? avec vous|se déplaçant avec vous/.test(p) && ZONE.test(p));
  if (!phrase) phrase = phrases.find((p) => /(?:^|\s)(?:émet|émettez|émettent|diffuse|diffusez|irradie|irradiez)\s/.test(p) &&
    /lumière/.test(p) && (/rayon de [0-9]+ m (?:autour de vous|centrée? sur (?:un point de )?votre espace|centrée? sur vous)/.test(p) ||
      /^Vous (?:émettez|diffusez|irradiez) de la lumière dans un rayon de [0-9]+ m/.test(p)));
  if (!phrase) phrase = phrases.find((p) => /rayon de [0-9]+ m autour de vous/.test(p) &&
    /(?:pour|pendant) (?:toute )?la durée|jusqu’à la fin du sort/i.test(p));
  if (!phrase) return null;
  const texte = phrases.join(' ');
  let rayonM = null;
  const mRayon =
    (zone || '').match(/de ([0-9]+) m de rayon/) ||
    (zone || '').match(/rayon de ([0-9]+) m/) ||
    (zone || '').match(/([0-9]+) m de rayon/) ||
    phrase.match(/rayon de ([0-9]+) m/);
  if (mRayon) rayonM = Number(mRayon[1]);
  // Famille lue dans la phrase de l'aura, sinon dans tout le texte du sort.
  const famille = (t) => (/lumière|lumineu|lueur|irradie|brille/i.test(t) ? 'lumiere' : (/obscur|ténèbres/i.test(t) ? 'tenebres' : null));
  const f = famille(phrase) || (/obscur|ténèbres/i.test(texte) ? 'tenebres' : famille(texte)) || 'zone';
  return { rayonM, familles: [f], suit: true };
}
