// Source unique des 49 sorts de Reikland Miscellanea (L31) pour les tests : le CSV du lot, jamais une ressaisie.
import { readFileSync } from 'node:fs';
import { parseReferenceCSV } from '../../js/core/reference-catalog.js';
const read = path => readFileSync(new URL('../../' + path, import.meta.url), 'utf8');
const [HEADER, ...ROWS] = parseReferenceCSV(read('docs/reikland/csv/magie-reikland-sorts.csv'));
const INVENTAIRE = JSON.parse(read('docs/reikland/REIKLAND_INVENTAIRE.json'));
export const reiklandHeader = HEADER;
/** Une entrée par sort, dans l'ordre du CSV et de l'inventaire. */
export const reiklandSpells = ROWS.map((row, i) => ({
  canonical: INVENTAIRE.sorts[i].nom, tradition: INVENTAIRE.sorts[i].tradition, page: INVENTAIRE.sorts[i].pageImprimee, statut: INVENTAIRE.sorts[i].statutOutil,
  nom: row[0], type: row[1], cn: Number(row[2]), range: row[3], target: row[4], duration: row[5], description: row[6], row
}));
export const reiklandBy = canonical => reiklandSpells.find(s => s.canonical === canonical);
export const reiklandCsv = () => read('docs/reikland/csv/magie-reikland-sorts.csv');
export const mirrorCsv = () => read('js/data/reference-source-csv/Magie.csv');
