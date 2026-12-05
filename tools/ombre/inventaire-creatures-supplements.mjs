#!/usr/bin/env node
/**
 * Inventaire déterministe des blocs de statistiques (créatures et PNJ) des suppléments de
 * « L'Ombre du Seigneur Démon ». Sert de référence aux tests d'acceptation du lot O5e
 * (`tests/unit/ombre/bestiaire-supplements.test.js`) ; ce n'est PAS l'extracteur.
 *
 * Usage :
 *   node tools/ombre/inventaire-creatures-supplements.mjs [dossier-des-textes] [--ecrire] [--detail]
 * Dossier par défaut : variable OMBRE_LIVRES, sinon tmp/ombre/livres-brut du dépôt.
 * --ecrire : écrit tests/unit/ombre/fixtures/creatures-supplements.json ; --detail : lignes autour de chaque bloc.
 *
 * Un bloc de statistiques est repéré par sa ligne de descripteur « <Descripteur> de Gabarit <n> » (en tête
 * de ligne, commençant par une capitale, sans ponctuation avant « de Gabarit »), suivie dans les lignes
 * proches d'une Défense et d'une Santé chiffrées. Son nom est la ligne en capitales qui précède (en sautant
 * « DIFFICULTÉ n », le filigrane, les en-têtes et pieds de page) ; un nom coupé sur deux lignes en capitales
 * est recollé. Page imprimée = page PDF − décalage du livre (page de la ligne du nom). Exclus : véhicules
 * (« (véhicule) » après le Gabarit) et blocs sans descripteur « de Gabarit » (forme d'objet d'automate, VIC p. 22 ;
 * Brume mémorielle, AT2 p. 145, qui ne donne que des modifications de la brume tueuse).
 */
import { readFileSync, readdirSync, writeFileSync, existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
// décalage : page imprimée = page PDF − décalage. Les trois aventures courtes (EPR, TEM, NEC) n'ont ni
// couverture ni page de garde : leurs pieds de page impriment le numéro de la page PDF (décalage 0).
export const LIVRES = {
  VIC: { prefixe: '1174', titre: 'Victimes du Seigneur Démon', decalage: 2 },
  SEC: { prefixe: 'OSD_03', titre: 'Secrets du Seigneur Démon', decalage: 2 },
  ATL: { prefixe: 'OSD_04', titre: 'Atlas du Seigneur Démon', decalage: 2 },
  CMP: { prefixe: 'OSD_05', titre: 'Compagnon du Seigneur Démon', decalage: 2 },
  AT2: { prefixe: 'OSD_07', titre: 'Atlas du Seigneur Démon vol. 2', decalage: 2 },
  ARC: { prefixe: 'OSD_08', titre: 'Arcanes du Seigneur Démon', decalage: 2 },
  EPR: { prefixe: 'OSD_09', titre: 'L’Épreuve de la Foi', decalage: 0 },
  TEM: { prefixe: 'OSD_10', titre: 'Avis de tempête', decalage: 0 },
  NEC: { prefixe: 'OSD_11', titre: 'L’Appel du Nécromancien', decalage: 0 }
};

const norm = s => s.replace(/[   ]/g, ' ').replace(/[‑–]/g, '-').replace(/\s+/g, ' ').trim();
const estCapitales = l => /[A-ZÀ-Þ]/.test(l) && !/[a-zà-ÿ]/.test(l.replace(/\bd[’']|\bl[’']/g, '')) && l.length <= 60;

/**
 * Inventaire des blocs de statistiques d'un texte de livre.
 * `lignesPredefinies` : lignes déjà normalisées [{ p, l }] ( construites par extraire-creatures.mjs,
 * éventuellement adaptées) — sinon elles sont construites ici. Chaque bloc porte `nomLignes`
 * (lignes du nom en capitales, avec leur index `i` dans `lignes`) : sert à fabriquer les marqueurs
 * de l'extracteur de créatures des suppléments.
 */
export function inventorier(texte, lignesPredefinies = null) {
  const lignes = lignesPredefinies ?? (() => {
    const morceaux = texte.split(/=== PAGE PDF (\d+) ===\n/);
    const out = [];
    for (let i = 1; i < morceaux.length; i += 2) {
      const p = Number(morceaux[i]);
      for (const brut of morceaux[i + 1].split('\n')) {
        const l = norm(brut.replace(/\x08/g, ' \x08 ').replace(/\s*\x08\s*/g, '\x08'));
        if (!l || l.includes('@') || /^\d+$/.test(l)) continue;
        out.push({ p, l });
      }
    }
    return out;
  })();
  const blocs = [];
  for (let i = 0; i < lignes.length; i++) {
    const l = lignes[i].l.replace(/^.*\x08/, '');
    // descripteur « Fée de Gabarit 1 » ; ou « Gabarit 10 Perception… » seul (Tentacule de kraken, ARC p. 35)
    const iG = l.indexOf(' de Gabarit ');
    const seul = /^Gabarit \d.* Perception /.test(l);
    if (!seul && (iG <= 0 || /[.;:,]/.test(l.slice(0, iG)) || !/^[A-ZÀ-Þ]/.test(l))) continue;
    if (/\(véhicule\)/.test(l)) continue; // véhicules (règles du Compagnon) : pas des créatures
    const fenetre = [l, ...lignes.slice(i + 1, i + 7).map(x => x.l)].join(' ');
    // « Defense » sans accent (ATL p. 60) ; Santé « — » (Apparition), « spécial » (Chimère), « égale à… » (Familier)
    if (!/D[ée]fense (\d|—)/.test(fenetre) || !/Santé (\d|—|spécial|égale)/.test(fenetre)) continue;
    // nom : lignes en capitales au-dessus, en sautant DIFFICULTÉ, PRIX et les \b isolés
    const nomLignes = [];
    const avantBs = lignes[i].l.includes('\x08') ? nettoyerNom(lignes[i].l.split('\x08')[0]) : '';
    if (avantBs && estCapitales(avantBs)) nomLignes.push({ p: lignes[i].p, l: avantBs, i });
    for (let j = i - 1; !nomLignes.length && j >= 0 && i - j <= 8; j--) {
      const c = nettoyerNom(lignes[j].l);
      if (!c) continue; // « DIFFICULTÉ 25 », « \b »… seuls
      if (!estCapitales(c)) break;
      nomLignes.unshift({ p: lignes[j].p, l: c, i: j });
      // nom sur plusieurs lignes en capitales (« G\bRAND / SCARABÉE / CERF-VOLANT », ARC p. 143)
      for (let k = j - 1; k >= 0 && j - k < 3; k--) {
        const ck = nettoyerNom(lignes[k].l);
        if (!ck || !estCapitales(ck)) break;
        nomLignes.unshift({ p: lignes[k].p, l: ck, i: k });
      }
    }
    const nom = nomLignes.map(x => x.l).join(' ').trim();
    const pageNom = (nomLignes[0] ?? lignes[i]).p;
    blocs.push({ nomCapitales: nom, nomLignes, pagePdf: pageNom, i, ligne: lignes[i].l });
  }
  return { blocs, lignes };
}

/** Ligne de nom débarrassée des \b (lettrine « G\bRAND »), de la DIFFICULTÉ et du PRIX collés ; vide si rien ne reste. */
function nettoyerNom(l) {
  return l.replace(/^([A-ZÀ-Þ])\x08(?=[A-ZÀ-Þ])/, '$1').replace(/\x08/g, ' ')
    .replace(/(^|\s)(DIFFICULTÉ|PRIX)(\s.*)?$/, '').replace(/\s+/g, ' ').trim();
}

function dossierDefaut() {
  return process.env.OMBRE_LIVRES || path.join(REPO, 'tmp/ombre/livres-brut');
}

if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  const args = process.argv.slice(2);
  const dossier = args.find(a => !a.startsWith('--')) || dossierDefaut();
  if (!existsSync(dossier)) { console.error(`Dossier des textes introuvable : ${dossier}`); process.exit(1); }
  const sortie = [];
  for (const [code, { prefixe, decalage }] of Object.entries(LIVRES)) {
    const f = readdirSync(dossier).find(n => n.startsWith(prefixe) && n.endsWith('.txt'));
    const { blocs, lignes } = inventorier(readFileSync(path.join(dossier, f), 'utf8'));
    console.log(`${code} : ${blocs.length}`);
    for (const b of blocs) {
      b.page = b.pagePdf - decalage;
      console.log(`  p. ${b.page}  ${b.nomCapitales || '??'}  | ${b.ligne.slice(0, 70)}`);
      if (args.includes('--detail')) for (const x of lignes.slice(b.i - 4, b.i)) console.log(`       > ${JSON.stringify(x.l)}`);
      sortie.push({ livre: code, nom: b.nomCapitales, page: b.page });
    }
  }
  if (args.includes('--ecrire')) {
    const cible = path.join(REPO, 'tests/unit/ombre/fixtures/creatures-supplements.json');
    writeFileSync(cible, JSON.stringify(sortie, null, 2) + '\n');
    console.log(`écrit : ${cible} (${sortie.length} blocs)`);
  }
}
