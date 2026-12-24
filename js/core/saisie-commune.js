/**
 * Saisie commune aux pages de Cthulhu, d'Imperium et de L'Ombre (lot 7A) : module pur, sans DOM, sans règle de jeu.
 *
 * - `validerEntier(brut, { min, max, libelle })` : une saisie d'entier dans ses bornes, message en français.
 * - `lireCompetences(texte, { exemple })` / `ecrireCompetences(competences)` : « Esquive 40 », une compétence par ligne.
 * - `analyserExpression(expr, { stricte })` / `lancerExpression(expr, rng, { stricte })` : expression de dés
 *   (« 1d6 + 2 », « +1D4 », « -1 », « 0 ») en termes `{ signe, n, faces }` (faces 0 = constante n), et son tirage.
 *   Analyse tolérante par défaut (Cthulhu, Imperium) : une expression vide ou « 0 » ne donne aucun terme et les
 *   caractères qui ne forment pas de terme sont ignorés. Analyse stricte (L'Ombre) : l'expression doit être
 *   entièrement couverte par des termes, sinon `RangeError`.
 *
 * Les modules des jeux réexportent ces noms (`saisie-des.js`, `seance.js`, `regles.js` de chaque jeu).
 */

// ---------------------------------------------------------------------------
// Validation d'une saisie
// ---------------------------------------------------------------------------

/**
 * Valide une saisie d'entier. Rejette la chaîne vide, les espaces seuls, les décimaux, NaN et le hors-bornes.
 * Rend `{ ok: true, valeur }` ou `{ ok: false, message }` (message en français, avec le libellé du champ).
 */
export function validerEntier(brut, { min, max, libelle }) {
  const borne = max === Infinity ? `un entier d’au moins ${min}` : `un entier de ${min} à ${max}`;
  const t = String(brut ?? '').trim();
  if (!t) return { ok: false, message: `${libelle} : aucune valeur saisie (${borne} attendu).` };
  if (!/^[+-]?\d+$/.test(t)) return { ok: false, message: `${libelle} : « ${t} » n’est pas un entier (${borne} attendu).` };
  const valeur = Number(t);
  if (valeur < min || valeur > max) return { ok: false, message: `${libelle} : ${valeur} est hors limites (${borne} attendu).` };
  return { ok: true, valeur };
}

// ---------------------------------------------------------------------------
// Compétences saisies en texte
// ---------------------------------------------------------------------------

/** « Esquive 40 » ou « Esquive : 40 », une compétence par ligne ; `exemple` nomme la forme attendue dans le refus. */
export function lireCompetences(texte, { exemple = 'Esquive 40' } = {}) {
  const competences = {};
  for (const ligne of String(texte ?? '').split(/\r?\n/)) {
    const t = ligne.trim();
    if (!t) continue;
    const m = t.match(/^(.+?)\s*[:=]?\s*(\d{1,3})\s*%?$/);
    if (!m) throw new RangeError(`Compétence illisible : « ${t} » (forme attendue : ${exemple}).`);
    competences[m[1].trim()] = Number(m[2]);
  }
  return competences;
}

export const ecrireCompetences = competences => Object.entries(competences ?? {})
  .filter(([, valeur]) => valeur !== null && valeur !== undefined).map(([nom, valeur]) => `${nom} : ${valeur}`).join('\n');

// ---------------------------------------------------------------------------
// Expressions de dés
// ---------------------------------------------------------------------------

const TERME = /([+-]?)\s*(?:(\d*)\s*[dD]\s*(\d+)|(\d+))/g;

/**
 * « 1D10+2 », « +1D4 », « -1 », « 0 » → termes `{ signe, n, faces }` (faces 0 = constante n).
 * Tolérante (défaut) : vide ou « 0 » → `[]`, le texte hors termes est ignoré. Stricte : vide, texte hors termes ou
 * aucun terme → `RangeError` « Expression de dés invalide ».
 */
export function analyserExpression(expr, { stricte = false } = {}) {
  const texte = String(expr ?? (stricte ? '' : '0')).replace(/\s+/g, '');
  if (!stricte && (!texte || texte === '0')) return [];
  const termes = [];
  let consomme = '';
  for (const m of texte.matchAll(TERME)) {
    consomme += m[0];
    const signe = m[1] === '-' ? -1 : 1;
    if (m[3]) termes.push({ signe, n: m[2] ? Number(m[2]) : 1, faces: Number(m[3]) });
    else termes.push({ signe, n: Number(m[4]), faces: 0 });
  }
  if (stricte && (!texte || consomme !== texte || termes.length === 0)) {
    throw new RangeError(`Expression de dés invalide : « ${expr} ».`);
  }
  return termes;
}

/**
 * K5 : bornes du total d'une expression de dés (« 1d10 » → 1 à 10, « 1d10+10 » → 11 à 20, « 1d5 » → 1 à 5), celles que
 * `lancerExpression` peut rendre ; `null` sans dé (constante). `stricte` comme `analyserExpression`.
 */
export function bornesExpression(expr, { stricte = false } = {}) {
  const termes = analyserExpression(expr, { stricte });
  if (!termes.some(t => t.faces)) return null;
  return termes.reduce((b, t) => {
    const bas = t.n, haut = t.faces ? t.n * t.faces : t.n;
    return t.signe > 0 ? { min: b.min + bas, max: b.max + haut } : { min: b.min - haut, max: b.max - bas };
  }, { min: 0, max: 0 });
}

/** Jette une expression de dés avec `rng` (() => [0, 1[) ; `stricte` comme `analyserExpression`. */
export function lancerExpression(expr, rng = Math.random, { stricte = false } = {}) {
  return analyserExpression(expr, { stricte }).reduce((s, t) => {
    if (!t.faces) return s + t.signe * t.n;
    let total = 0;
    for (let i = 0; i < t.n; i++) total += 1 + Math.floor(rng() * t.faces);
    return s + t.signe * total;
  }, 0);
}
