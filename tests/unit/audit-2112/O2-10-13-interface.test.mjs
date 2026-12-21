// O2-10 et O2-13, côté page : le MJ corrige à la main l'état d'un investigateur (Cthulhu) et le Destin d'un PJ (Imperium).
import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import { ouvrir, RACINE } from './page-jeu.helper.mjs';
import { pageImperium, R as RI } from './page-imperium.helper.mjs';
after(() => setTimeout(() => process.exit(), 50));
const RC = await import(RACINE + 'cthulhu/rencontre.js');
const { ajouterProfil, trouverProfil } = await import(RACINE + 'cthulhu/profils.js');

const harvey = { id: 'harvey', nom: 'Harvey', kind: 'PJ', chance: 40, carac: { FOR: 50, CON: 50, TAI: 50, DEX: 50, INT: 50, POU: 60 }, competences: {} };

test('Cthulhu : « Corriger l’état » réveille l’investigateur, sans toucher à sa SAN', async () => {
  const page = await ouvrir('cthulhu');
  page.seance.agir('prep', etat => {
    const reserve = ajouterProfil(etat.reserve, harvey);
    const r = RC.composerRencontre(reserve, ['harvey']);
    const participants = r.participants.map(p => ({ ...p, pv: 1, san: 48, etat: 'inconscient', blessureGrave: true }));
    return { reserve: RC.reporterSurReserve(reserve, { ...r, participants }), rencontre: null };
  }, null);
  page.clic('[data-action="nouveau-profil"]'); // redessine Préparer
  const ligne = '[data-profil="harvey"] .corriger-suivi';
  page.doc.querySelector(`${ligne} [data-suivi="blessureGrave"]`).checked = false;
  page.doc.querySelector(`${ligne} [data-suivi="etat"]`).value = 'actif';
  page.saisir(`${ligne} [data-suivi="pv"]`, '9');
  page.clic(`${ligne} [data-action="corriger-suivi"]`);
  const { suivi } = trouverProfil(page.seance.etat.reserve, 'harvey');
  assert.deepEqual([suivi.pv, suivi.etat, suivi.blessureGrave, suivi.san, suivi.chance], [9, 'actif', false, 48, 40]);
});

test('Imperium : « Corriger le Destin » rend ses points au PJ, et disparaît pendant sa rencontre', async () => {
  const page = await pageImperium({ rencontre: false });
  const composer = etat => RI.composerRencontre(etat.reserve, ['alix'], { zones: [{ id: 'z1', nom: 'Hangar', traits: [] }] });
  page.seance.agir('prep', etat => {
    const r = composer(etat);
    return { ...etat, reserve: RI.reporterSurReserve(etat.reserve, { ...r, participants: r.participants.map(p => ({ ...p, destin: 0 })) }) };
  }, null);
  page.clic('[data-action="nouveau-profil"]');
  const ligne = '[data-profil="alix"] .corriger-suivi';
  page.saisir(`${ligne} [data-suivi="destin"]`, '2');
  page.clic(`${ligne} [data-action="corriger-destin"]`);
  assert.equal(page.seance.etat.reserve.profils.find(p => p.id === 'alix').suivi.destin, 2);
  page.seance.agir('rencontre', etat => ({ ...etat, rencontre: composer(etat) }), null);
  page.clic('[data-action="nouveau-profil"]');
  assert.equal(page.doc.querySelector(ligne), null);
});
