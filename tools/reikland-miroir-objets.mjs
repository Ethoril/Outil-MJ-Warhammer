// Reikland Miscellanea (L31) — objets : range les lignes des CSV du lot (docs/reikland/csv/reikland-mots-cles.csv et
// reikland-armes-corps-a-corps.csv) à la fin des miroirs « Mots Clés Armes et Armures » et « Armes Corps à Corps »
// (js/data/reference-source-csv/), reconstruit le catalogue d'équipement du snapshot avec le constructeur déjà versionné
// (js/data/reference-equipment-builder.js), hors réseau et sans lire le dépôt des fiches. Écrit aussi les .tsv à coller dans la feuille.
// Source unique : les CSV du lot. Idempotent : les lignes de base des miroirs (avant L31) ne sont jamais touchées, seul ce qui suit est réécrit.
// La feuille Google n'est pas touchée : le MJ colle les .tsv (sans en-tête) à la suite de chaque onglet.
import { readFile, writeFile } from 'node:fs/promises';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createHash } from 'node:crypto';
import { parseReferenceCSV } from '../js/core/reference-catalog.js';
import { buildEquipmentRows } from '../js/data/reference-equipment-builder.js';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const LOCAL_REVISION = '2026-12-17-reikland-l31-objets';
const read = path => readFile(resolve(root, path), 'utf8');
const quote = table => table.map(row => row.map(cell => '"' + String(cell).replaceAll('"', '""') + '"').join(',')).join('\n');
const hash = value => createHash('sha256').update(value).digest('hex');

// Onglets touchés par le lot, fichier du lot, nombre de colonnes utiles (les colonnes vides en queue du miroir ne sont pas collées).
const SHEETS = [
  { worksheet: 'Mots Clés Armes et Armures', lot: 'reikland-mots-cles', columns: 11 },
  { worksheet: 'Armes Corps à Corps', lot: 'reikland-armes-corps-a-corps', columns: 7 }
];

const tables = {}, mirrorHashes = {}, tsvs = {};
for (const sheet of SHEETS) {
  const mirrorPath = `js/data/reference-source-csv/${sheet.worksheet}.csv`;
  const before = await read(mirrorPath);
  const mirror = parseReferenceCSV(before);
  if (quote(mirror) !== before) throw new Error(`${sheet.worksheet} : le miroir n'est plus reproductible, arrêt avant toute écriture`);
  const lot = parseReferenceCSV(await read(`docs/reikland/csv/${sheet.lot}.csv`));
  const header = lot[0], rows = lot.slice(1);
  if (JSON.stringify(header) !== JSON.stringify(mirror[0].slice(0, header.length))) throw new Error(`${sheet.worksheet} : l'en-tête du CSV du lot diffère de celui du miroir`);
  if (header.length !== sheet.columns) throw new Error(`${sheet.worksheet} : ${header.length} colonnes au lieu de ${sheet.columns}`);
  // Les lignes du lot sont toujours les dernières du miroir : on retire d'abord celles d'une exécution précédente.
  const lotKeys = new Set(rows.map(row => JSON.stringify(row)));
  const base = mirror.filter((row, index) => index === 0 || !lotKeys.has(JSON.stringify(row.slice(0, header.length))));
  const padded = rows.map(row => [...row, ...Array(mirror[0].length - row.length).fill('')]);
  tables[sheet.worksheet] = [...base, ...padded];
  const csv = quote(tables[sheet.worksheet]);
  mirrorHashes[sheet.worksheet] = hash(csv);
  await writeFile(resolve(root, mirrorPath), csv);
  tsvs[sheet.lot] = rows;
  await writeFile(resolve(root, `docs/reikland/csv/${sheet.lot}.tsv`), rows.map(row => row.join('\t')).join('\n') + '\n');
}
// Les deux autres onglets d'équipement servent au constructeur, inchangés.
for (const worksheet of ['Armes à Distance', 'Armures']) tables[worksheet] = parseReferenceCSV(await read(`js/data/reference-source-csv/${worksheet}.csv`));

const prior = JSON.parse(await read('js/data/reference-snapshot.json'));
const rebuilt = buildEquipmentRows(tables);
const catalogVersion = `equipment:${hash(JSON.stringify(rebuilt))}`;
const sources = Object.fromEntries(Object.entries(prior.equipment.sources || {}).map(([k, v]) => [k, mirrorHashes[k] ? { ...v, sha256: mirrorHashes[k] } : v]));
const keywordHistory = { ...(prior.equipment.keywordHistory || {}) };
if (prior.equipment.catalogVersion && prior.equipment.catalogVersion !== catalogVersion) keywordHistory[prior.equipment.catalogVersion] = prior.equipment.keywords;
const equipment = { ...prior.equipment, sources, catalogVersion, items: rebuilt.items.map(item => ({ ...item, catalogVersion })), keywords: rebuilt.keywords, keywordHistory };
const next = { ...prior, equipment };
next.sourceManifest = prior.sourceManifest.map(row => mirrorHashes[row.worksheet] ? { ...row, sha256: mirrorHashes[row.worksheet] } : row);
const canonical = (key, value) => ['catalogVersion', 'contentVersion', 'version', 'descriptionSnapshotVersion', 'fetchedAt', 'publishedAt'].includes(key) ? undefined
  : value && typeof value === 'object' && !Array.isArray(value) ? Object.fromEntries(Object.keys(value).sort().map(k => [k, value[k]])) : value;
const useful = { skills: next.published.skills, talentContract: next.published.talents,
  talents: { entries: next.talents.entries, legacyAliases: next.talents.legacyAliases, specializationTranslations: next.talents.specializationTranslations },
  equipment: { items: next.equipment.items, keywords: next.equipment.keywords }, additionalSkills: next.additionalSkills,
  magic: { spells: next.magic.spells, miracles: next.magic.miracles } };
next.contentVersion = 'references:' + hash(JSON.stringify(useful, canonical));
next.localRevision = LOCAL_REVISION;
await writeFile(resolve(root, 'js/data/reference-snapshot.json'), JSON.stringify(next, null, 2) + '\n');
console.log(JSON.stringify({ objets: rebuilt.items.length, motsCles: rebuilt.keywords.length, ajoutes: { motsCles: tsvs['reikland-mots-cles'].length, armesCorpsACorps: tsvs['reikland-armes-corps-a-corps'].length }, catalogVersion, contentVersion: next.contentVersion }));
