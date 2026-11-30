// Recette automatisée de l'extension Imperium v2 (docs/RECETTE_IMPERIUM_V2.md, points V2-0 à V2-14).
// Les points vivent dans tests/recette-imperium-v2/partie-{a,b,c}.mjs ; chaque partie exporte
//   export const points = [{ id: 'V2-0', titre: '…', fn: async ctx => ({ ecarts: [], remarques: [] }) }, …]
// ctx = { browser, outil, carte, capture(page, nom), constats } :
//   outil  = http://127.0.0.1:<port>/Outil-MJ-Warhammer   (Imperium : `${outil}/imperium/`)
//   carte  = http://127.0.0.1:<port>/rpg-map-display/gm.html (même origine : BroadcastChannel relie les onglets)
//   capture(page, nom) écrit tmp/recette-v2/<id>-<nom>.png et renvoie son chemin relatif.
// Verdict d'un point : exception = ÉCHEC (le parcours n'a pas pu aller au bout) ; `ecarts` non vide = ÉCART
// (comportement constaté différent de l'attendu ou du livre) ; sinon CONFORME. Résultat écrit dans
// tmp/recette-v2/<id>.json (un fichier par point : plusieurs exécutions peuvent tourner en parallèle).
// Usage, toujours sous `timeout 120` : node tests/recette-imperium-v2.browser.mjs [V2-5 V2-6 …] (sans argument : tous).
// Carte : variable RECETTE_CARTE (défaut E:/rpg-map-display).
import { spawn } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:net';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { launchBrowser } from './helpers/browser.mjs';

const racine = fileURLToPath(new URL('..', import.meta.url));
const dossierCaptures = join(racine, 'tmp', 'recette-v2');
const cheminCarte = process.env.RECETTE_CARTE || 'E:/rpg-map-display';

const portLibre = () => new Promise((ok, ko) => {
  const s = createServer();
  s.once('error', ko);
  s.listen(0, '127.0.0.1', () => { const { port } = s.address(); s.close(() => ok(port)); });
});

async function demarrerServeur() {
  const port = await portLibre();
  const proc = spawn(process.execPath, [join(racine, 'tools', 'serve-liaison.mjs'), String(port), cheminCarte], { stdio: ['ignore', 'pipe', 'pipe'] });
  let sortie = '';
  proc.stdout.on('data', d => { sortie += d; });
  proc.stderr.on('data', d => { sortie += d; });
  const base = `http://127.0.0.1:${port}`;
  for (let i = 0; i < 50; i++) {
    if (proc.exitCode !== null) throw new Error(`serve-liaison arrêté : ${sortie}`);
    try { if ((await fetch(`${base}/Outil-MJ-Warhammer/imperium/`)).ok) return { base, arreter: () => proc.kill() }; } catch { /* pas encore prêt */ }
    await new Promise(r => setTimeout(r, 100));
  }
  proc.kill();
  throw new Error(`serve-liaison ne répond pas sur ${port} : ${sortie}`);
}

async function chargerPoints() {
  const tous = [];
  for (const partie of ['a', 'b', 'c']) {
    try {
      const mod = await import(`./recette-imperium-v2/partie-${partie}.mjs`);
      tous.push(...mod.points);
    } catch (e) {
      if (e.code !== 'ERR_MODULE_NOT_FOUND' || !String(e.message).includes(`partie-${partie}.mjs`)) throw e;
    }
  }
  return tous;
}

async function main() {
  const filtres = process.argv.slice(2);
  const points = (await chargerPoints()).filter(p => !filtres.length || filtres.includes(p.id));
  if (!points.length) throw new Error(`aucun point à jouer (${filtres.join(' ') || 'aucune partie trouvée'})`);
  mkdirSync(dossierCaptures, { recursive: true });
  const debut = Date.now();
  const serveur = await demarrerServeur();
  const browser = await launchBrowser();
  const lignes = [];
  try {
    for (const point of points) {
      const t0 = Date.now();
      const captures = [];
      const capture = async (page, nom) => {
        const rel = `tmp/recette-v2/${point.id}-${nom}.png`;
        await page.screenshot({ path: join(racine, rel), fullPage: false });
        captures.push(rel);
        return rel;
      };
      const resultat = { id: point.id, titre: point.titre, verdict: 'CONFORME', ecarts: [], remarques: [], captures, erreur: null };
      try {
        const r = (await point.fn({ browser, outil: `${serveur.base}/Outil-MJ-Warhammer`, carte: `${serveur.base}/rpg-map-display/gm.html`, capture })) || {};
        resultat.ecarts = r.ecarts || [];
        resultat.remarques = r.remarques || [];
        if (resultat.ecarts.length) resultat.verdict = 'ÉCART';
      } catch (e) {
        resultat.verdict = 'ÉCHEC';
        resultat.erreur = e.stack ?? String(e);
      }
      resultat.duree = Math.round((Date.now() - t0) / 100) / 10;
      writeFileSync(join(dossierCaptures, `${point.id}.json`), JSON.stringify(resultat, null, 2));
      lignes.push(`${resultat.verdict} — ${point.id} ${point.titre} (${resultat.duree} s)`
        + resultat.ecarts.map(e => `\n    écart : ${e}`).join('')
        + (resultat.erreur ? `\n    ${resultat.erreur.split('\n').slice(0, 4).join('\n    ')}` : ''));
    }
  } finally {
    await browser.close();
    serveur.arreter();
  }
  lignes.forEach(l => console.log(l));
  console.log(`durée totale : ${((Date.now() - debut) / 1000).toFixed(1)} s`);
  if (lignes.some(l => !l.startsWith('CONFORME'))) process.exitCode = 1;
}

main().catch(e => { console.error(`✖ recette-imperium-v2 — ${e.message}`); process.exitCode = 1; });
