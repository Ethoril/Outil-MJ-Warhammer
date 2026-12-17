/**
 * Livre L31 : Reikland Miscellanea (WFRP V4, Cubicle 7), ajouté au corpus le 17/12/2026 ; décision 8 du MJ : créatures et profils types
 * seulement, aucun PNJ nommé (docs/reikland/DECISIONS_MJ.md).
 *   node tools/build-bestiary-l31.mjs
 * Réécrit les entrées `addedOn: "2026-12-17"` du livre L31 dans docs/BESTIAIRE_INVENTAIRE.json (idempotent, identifiants stables) et la
 * section correspondante de docs/BESTIAIRE_INVENTAIRE.md. Seuls les blocs listés dans RETENUS sont inventoriés ; les autres blocs de
 * profil du livre (PNJ nommés) restent hors bestiaire. Ensuite : node tools/build-bestiary-profiles.mjs L31.
 * L31 figure déjà au manifeste divin complémentaire (DIVIN_CORPUS_LIVRES_COMPLEMENT.json, scellé) : corpusBooks() le lit de là.
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { extractProfiles, corpusBooks } from './lib/bestiary-extract.mjs';

const BOOK = 'L31';
const ADDED_ON = '2026-12-17';
const OFFSET = 0; // page imprimée = page physique (crédits et folios relus, docs/reikland/REIKLAND_INVENTAIRE.md)
if (!corpusBooks().some(book => book.id === BOOK)) throw new Error('L31 absent du corpus');
const SOURCE_NOTE = 'L31 : Reikland Miscellanea (V4) ; profil type ou créature, bloc lu par l’extraction, intitulé relu sur la page (page imprimée = page physique).';

/** Blocs retenus (clé de bloc → intitulé imprimé relu sur la page). */
const RETENUS = {
  'L31:9:1': 'Lothern Sea Guard',
  'L31:34:0': 'Bog Mummy',
  'L31:53:0': 'Unkindness of Ravens',
  'L31:60:1': 'Cultists of the Pouncing Pegasus',
  'L31:60:2': 'Grumbles the Bear',
  'L31:60:3': 'Disc of Tzeentch',
  'L31:92:0': 'Bloodsedge',
  'L31:98:0': 'Storm Rider',
  'L31:98:1': 'Skeletal Horse',
  'L31:101:1': 'The Mask\'s Band'
};

const inventory = JSON.parse(readFileSync('docs/BESTIAIRE_INVENTAIRE.json', 'utf8'));
const previous = new Map(inventory.profiles.filter(entry => entry.book === BOOK).map(entry => [entry.blockKey, entry.id]));
inventory.profiles = inventory.profiles.filter(entry => entry.book !== BOOK);
inventory.coverage = inventory.coverage.filter(entry => entry.book !== BOOK);
const baseName = name => name.replace(/\s*\(.*\)\s*$/, '').replace(/\s+—.*$/, '').trim();
const known = new Map(inventory.traits.map(entry => [baseName(entry.name).toLowerCase(), baseName(entry.name)]));

const { profiles } = extractProfiles([BOOK]);
const absents = Object.keys(RETENUS).filter(key => !profiles.some(profile => profile.key === key));
if (absents.length) throw new Error(`Blocs retenus introuvables : ${absents.join(', ')}`);

let next = Math.max(...inventory.profiles.map(entry => Number(entry.id.slice(5)))) + 1;
const entries = profiles.filter(profile => RETENUS[profile.key]).map(profile => {
  const used = new Set();
  for (const list of [profile.traits, profile.attackTraits, profile.optional]) for (const trait of list || []) {
    const name = known.get(baseName(trait.name).toLowerCase());
    if (name) used.add(name);
  }
  const id = previous.get(profile.key) || `E0-P-${String(next++).padStart(3, '0')}`;
  return {
    name: RETENUS[profile.key], book: BOOK, page: profile.physicalPage - OFFSET, physicalPage: profile.physicalPage, kind: 'profile',
    traitsUsed: [...used].sort(), count: used.size, abilityRefs: [], sourceNote: SOURCE_NOTE, id, blockKey: profile.key, addedOn: ADDED_ON
  };
});
inventory.profiles.push(...entries);
inventory.coverage.push({
  book: BOOK, profilePagesPhysical: [...new Set(entries.map(entry => entry.physicalPage))], rulePagesPrinted: [],
  entries: entries.length, profiles: entries.length, templates: 0, pregeneratedCharacters: 0,
  method: 'Livre V4 : blocs lus par l’extraction (tools/lib/bestiary-extract.mjs), créatures et profils types seulement (décision 8 du MJ) ; PNJ nommés exclus ; intitulés relus sur les pages.', addedOn: ADDED_ON
});
writeFileSync('docs/BESTIAIRE_INVENTAIRE.json', `${JSON.stringify(inventory, null, 2)}\n`);

const MARK = '## Livre L31 du 17/12/2026 (Reikland Miscellanea)';
const md = readFileSync('docs/BESTIAIRE_INVENTAIRE.md', 'utf8');
const start = md.indexOf(MARK);
const after = start < 0 ? -1 : md.indexOf('\n## ', start + MARK.length);
const before = start < 0 ? md.trimEnd() : md.slice(0, start).trimEnd();
const tail = after < 0 ? '' : md.slice(after);
const section = [
  MARK, '',
  `AJOUT : ${entries.length} profils de créatures et de profils types, marqués \`addedOn: "${ADDED_ON}"\`. Livre V4 ; page physique = page imprimée. Les PNJ nommés du livre (décision 8 du MJ) ne sont pas au bestiaire.`, '',
  '| ID | Source | Nom imprimé | Traits reconnus |', '| --- | --- | --- | --- |',
  ...entries.map(entry => `| ${entry.id} | L31 p.${entry.page} | ${entry.name.replace(/\|/g, '/')} | ${entry.traitsUsed.join(', ') || '—'} |`), ''
].join('\n');
writeFileSync('docs/BESTIAIRE_INVENTAIRE.md', `${before}\n\n${section}${tail}`);
console.log(`L31 : ${entries.length} entrées d’inventaire (${entries[0].id} à ${entries[entries.length - 1].id})`);
