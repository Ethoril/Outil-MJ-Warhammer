// Reikland Miscellanea (L31) — lot A : range les 49 lignes du CSV du lot (docs/reikland/csv/magie-reikland-sorts.csv) à la fin du miroir
// js/data/reference-source-csv/Magie.csv, puis régénère les champs du snapshot qui en dépendent (js/data/reference-snapshot.json), hors réseau.
// Source unique : le CSV du lot. Un renommage français = une ligne de ce CSV, puis `node tools/reikland-miroir-magie.mjs`.
// Idempotent : les 400 premiers sorts du miroir (d'avant L31) ne sont jamais touchés, seul ce qui suit est réécrit.
// La feuille Google n'est pas touchée : le MJ colle le .tsv après relecture des noms.
import {readFile,writeFile} from 'node:fs/promises';
import {resolve,dirname} from 'node:path';
import {fileURLToPath} from 'node:url';
import {createHash} from 'node:crypto';
import {parseReferenceCSV,buildMagicReferences,referenceContentPayload,sha256} from '../js/core/reference-catalog.js';

const root=resolve(dirname(fileURLToPath(import.meta.url)),'..');
const BASE_SPELLS=400;              // sorts du miroir avant L31
const LOCAL_REVISION='2026-12-17-reikland-l31';
const read=path=>readFile(resolve(root,path),'utf8');
const quote=table=>table.map(row=>row.map(cell=>'"'+String(cell).replaceAll('"','""')+'"').join(',')).join('\n');

const lot=parseReferenceCSV(await read('docs/reikland/csv/magie-reikland-sorts.csv'));
const mirrorBefore=await read('js/data/reference-source-csv/Magie.csv');
const mirror=parseReferenceCSV(mirrorBefore);
if(JSON.stringify(lot[0])!==JSON.stringify(mirror[0]))throw new Error('L’en-tête du CSV du lot diffère de celui du miroir');
if(mirror.length<BASE_SPELLS+1)throw new Error('Miroir plus court que les 400 sorts de base');
if(quote(mirror.slice(0,BASE_SPELLS+1))!==mirrorBefore.slice(0,quote(mirror.slice(0,BASE_SPELLS+1)).length))throw new Error('Le début du miroir n’est plus reproductible : arrêt avant toute écriture');
const table=[...mirror.slice(0,BASE_SPELLS+1),...lot.slice(1)];
const csv=quote(table);
await writeFile(resolve(root,'js/data/reference-source-csv/Magie.csv'),csv);

const snapshot=JSON.parse(await read('js/data/reference-snapshot.json'));
const miracles=parseReferenceCSV(await read('js/data/reference-source-csv/Miracles.csv'));
const tables={Magie:table,Miracles:miracles};
const rebuilt=buildMagicReferences(tables,snapshot.magic);
const next=structuredClone(snapshot);
next.magic.spells=rebuilt.spells;next.magic.miracles=rebuilt.miracles;
const hash=createHash('sha256').update(csv).digest('hex');
next.magic.sourceNormalization={...next.magic.sourceNormalization,publicCsvSha256:hash,status:'local-v5-mirror',date:'2026-12-17'};
const manifest=next.sourceManifest.find(row=>row.worksheet==='Magie');
if(!manifest)throw new Error('Entrée Magie absente du manifeste de sources');
manifest.sha256=hash;manifest.status='local-v5-mirror';
next.magic.catalogVersion='sha256:'+await sha256(rebuilt);
next.contentVersion='references:'+await sha256(referenceContentPayload(next));
next.localRevision=LOCAL_REVISION;
await writeFile(resolve(root,'js/data/reference-snapshot.json'),JSON.stringify(next,null,2)+'\n');
console.log(JSON.stringify({sorts:rebuilt.spells.length,ajoutes:lot.length-1,catalogVersion:next.magic.catalogVersion,contentVersion:next.contentVersion,localRevision:LOCAL_REVISION}));
