// Reikland Miscellanea (L31, V4, folio imprimé = page physique) : source unique des 49 sorts.
// Les valeurs d'en-tête (nom français, Type, NI, portée, cible, durée, description) sont LUES dans le CSV du lot
// (docs/reikland/csv/magie-reikland-sorts.csv), jamais ressaisies : un renommage = une ligne de CSV + régénération.
// Le CSV et l'inventaire ont le même ordre ; le nom anglais imprimé, la page et le statut viennent de l'inventaire.
// Conversion V4 → V5 : faite dans le CSV (±10 → ±1 DR, Intermédiaire +0 DR, SL → DR, yards → mètres ; jets de table non convertis).
import {readFileSync} from 'node:fs';
import {tradition} from './helpers.mjs';

const read=path=>readFileSync(new URL('../../'+path,import.meta.url),'utf8');
export function parseCsv(text){
 const rows=[];let row=[],cell='',quoted=false;const input=String(text).replace(/^﻿/u,'');
 for(let i=0;i<input.length;i++){const c=input[i];
  if(c==='"'){if(quoted&&input[i+1]==='"'){cell+='"';i++;}else quoted=!quoted;}
  else if(c===','&&!quoted){row.push(cell);cell='';}
  else if((c==='\n'||c==='\r')&&!quoted){if(c==='\r'&&input[i+1]==='\n')i++;row.push(cell);if(row.some(v=>v.trim()))rows.push(row);row=[];cell='';}
  else cell+=c;}
 if(quoted)throw new Error('CSV Reikland : guillemet non fermé');row.push(cell);if(row.some(v=>v.trim()))rows.push(row);return rows;
}
export const REIKLAND_CSV_PATH='docs/reikland/csv/magie-reikland-sorts.csv';
const [HEADER,...ROWS]=parseCsv(read(REIKLAND_CSV_PATH));
const INVENTAIRE=JSON.parse(read('docs/reikland/REIKLAND_INVENTAIRE.json')).sorts;
if(ROWS.length!==INVENTAIRE.length)throw new Error(`Reikland : ${ROWS.length} lignes de CSV pour ${INVENTAIRE.length} sorts de l'inventaire`);
export const REIKLAND_ROWS=ROWS.map((row,i)=>{
 const inv=INVENTAIRE[i];
 if(row.length!==HEADER.length)throw new Error('Reikland : ligne de CSV à 7 colonnes attendue : '+row[0]);
 // Garde-fou contre un décalage de lignes : NI et durée du CSV doivent rester ceux de l'inventaire (le nom français, lui, peut changer).
 if(Number(row[2])!==inv.cn||row[3]!==inv.portee.fr||row[5]!==inv.duree.fr)throw new Error(`Reikland : la ligne ${i+2} du CSV ne correspond plus à ${inv.nom} (NI, portée ou durée)`);
 return {canonical:inv.nom,tradition:inv.tradition,page:inv.pageImprimee,statut:inv.statutOutil,voisins:inv.equivalentsOutil||[],nom:row[0],type:row[1],cn:Number(row[2]),range:row[3],target:row[4],duration:row[5],description:row[6]};
});
const BY_CANONICAL=new Map(REIKLAND_ROWS.map(r=>[r.canonical,r]));
const slug=value=>value.normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
const EDITION='Supplément V4 (Reikland Miscellanea, L31), conversion V5';
// Sort voisin d'une variante (décision 2 du MJ) : renvoi, jamais une fusion ; le sort reste distinct.
const voisinText=row=>row.statut==='variante'&&row.voisins.length?'Sort voisin dans l’outil : '+row.voisins.map(v=>v.replace(/\.$/,'')).join(' ; ')+'. Les deux sorts restent distincts.':'';

/**
 * Contrat d'un sort de L31. `canonical` = nom anglais imprimé (clé de l'inventaire) ; `effects`, `assisted` et `more` sont les seuls champs
 * propres au sort. `domain`/`wind` : domaine du contrat (hedgecraft, witchcraft ou l'un des 8 Vents).
 */
export const reikland=(canonical,domain,wind,effects,assisted='',more={})=>{
 const row=BY_CANONICAL.get(canonical);if(!row)throw new Error('Reikland : sort absent de l’inventaire : '+canonical);
 const clauses=[assisted,voisinText(row)].filter(Boolean);
 return {...tradition(slug(canonical),row.nom,canonical,'L31',row.page,domain,row.type,EDITION,row.cn,row.range,row.target,row.duration,row.description,effects,{assisted:clauses,...more}),...(wind?{wind}:{})};
};
export const reiklandCanonicals=tradition_=>REIKLAND_ROWS.filter(r=>r.tradition===tradition_).map(r=>r.canonical);
