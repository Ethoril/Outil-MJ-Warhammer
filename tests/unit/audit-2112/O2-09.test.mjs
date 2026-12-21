// O2-09 (Cthulhu) : après une première apparition, la seconde créature cachée ne peut plus surgir.
import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import { ouvrir, RACINE } from './page-jeu.helper.mjs';
const R = await import(RACINE + 'cthulhu/rencontre.js');
const { ajouterProfil } = await import(RACINE + 'cthulhu/profils.js');
after(() => setTimeout(() => process.exit(), 50));

test('deux créatures cachées surgissent l’une après l’autre', async () => {
  const page = await ouvrir('cthulhu');
  page.seance.agir('prep', etat => {
    const reserve = ajouterProfil(etat.reserve, { id: 'harvey', nom: 'Harvey', kind: 'PJ', chance: 50, carac: { FOR: 50, CON: 50, TAI: 50, DEX: 50, INT: 50, POU: 60 }, competences: { Esquive: 40, 'Corps à corps': 40 } });
    return { ...etat, reserve, rencontre: R.composerRencontre(reserve, ['harvey', { id: 'goule', cachee: true }, { id: 'ghast', cachee: true }]) };
  }, null);
  page.clic('[data-onglet="jouer"]');
  const surgir = () => {
    for (const cle of ['revelerSan', 'revelerPerte', 'revelerInt']) {
      const el = page.doc.querySelectorAll('#reveler-des-zone input[data-champ-des]').find(e => e.dataset[cle] !== undefined);
      if (el) { el.value = cle === 'revelerSan' ? '01' : '1'; el.dispatchEvent({ type: 'input', bubbles: true }); }
    }
    page.clic('#reveler');
  };
  const cachees = () => page.seance.etat.rencontre.participants.filter(p => p.cachee).map(p => p.id);
  surgir();
  assert.deepEqual(cachees(), ['ghast'], 'contrôle : la goule a surgi ; ' + page.message());
  assert.equal(page.$('#reveler-qui').value, 'ghast', 'contrôle : le sélecteur propose la suivante, seule option');
  const zone = page.$('#reveler-des-zone').textContent.trim();
  surgir();
  assert.deepEqual(cachees(), [], `refus « ${page.message()} » ; zone de dés : « ${zone} »`);
});
