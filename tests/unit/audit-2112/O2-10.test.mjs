// O2-10 (Cthulhu) : un investigateur inconscient le reste à toutes les rencontres suivantes ; sa Chance ne se corrige plus.
import { test, after } from 'node:test';
import assert from 'node:assert/strict';
const B = new URL('../../../cthulhu/', import.meta.url).href;
const R = await import(B + 'rencontre.js');
const { ajouterProfil, trouverProfil, nouvelleJournee } = await import(B + 'profils.js');
const { remplacerProfil, corrigerSuivi } = await import(B + 'seance.js');
const { reserveDeDepart } = await import(B + 'donnees-depart.js');

const fiche = { nom: 'Harvey', kind: 'PJ', chance: 40, carac: { FOR: 50, CON: 50, TAI: 50, DEX: 50, INT: 50, POU: 60 }, competences: { Esquive: 40 } };
const depart = etat => {
  const reserve = ajouterProfil(reserveDeDepart(), { ...fiche, id: 'harvey' });
  const s = R.composerRencontre(reserve, ['harvey']);
  return R.reporterSurReserve(reserve, { ...s, participants: s.participants.map(p => ({ ...p, ...etat })) });
};

test('inconscient, soigné jusqu’au maximum, puis réveillé par le Gardien : il peut rejouer', () => {
  let reserve = depart({ pv: 1, blessureGrave: true, etat: 'inconscient' });
  let s = R.composerRencontre(reserve, ['harvey']);
  for (let i = 0; i < 20; i++) s = R.premiersSoins(s, { id: 'harvey' });
  reserve = nouvelleJournee(R.reporterSurReserve(reserve, s));
  reserve = corrigerSuivi(reserve, 'harvey', { etat: 'actif', blessureGrave: false });
  const p = R.composerRencontre(remplacerProfil(reserve, 'harvey', fiche), ['harvey']).participants[0];
  assert.equal(p.pv, p.pvMax, 'contrôle : PV au maximum');
  assert.ok(R.peutAgir(p), `PV ${p.pv}/${p.pvMax}, état « ${p.etat} », blessure grave ${p.blessureGrave}`);
});
test('Chance corrigée dans la fiche : la rencontre suivante l’utilise', () => {
  const reserve = remplacerProfil(depart({ chance: 25 }), 'harvey', { ...fiche, chance: 55 });
  assert.equal(trouverProfil(reserve, 'harvey').chance, 55, 'contrôle : la fiche dit 55');
  assert.equal(R.composerRencontre(reserve, ['harvey']).participants[0].chance, 55);
});
test('correction du suivi : valeur illisible ou hors bornes refusée, reste du suivi intact', () => {
  const reserve = depart({ pv: 1, etat: 'inconscient', folie: 'temporaire' });
  for (const faux of [{ pv: '' }, { pv: 11 }, { chance: 100 }, { etat: 'réveillé' }]) assert.throws(() => corrigerSuivi(reserve, 'harvey', faux), RangeError);
  const suivi = trouverProfil(corrigerSuivi(reserve, 'harvey', { pv: '4' }), 'harvey').suivi;
  assert.deepEqual([suivi.pv, suivi.etat, suivi.folie], [4, 'inconscient', 'temporaire']);
});

// Contre-vérification du 22/12.
test('à 0 PV, l’état « actif » est refusé (Manuel du Gardien p. 107-108)', () => {
  const reserve = depart({ pv: 0, etat: 'inconscient' });
  assert.throws(() => corrigerSuivi(reserve, 'harvey', { pv: '0', etat: 'actif' }), /0 PV/);
  assert.equal(trouverProfil(corrigerSuivi(reserve, 'harvey', { pv: '1', etat: 'actif' }), 'harvey').suivi.etat, 'actif');
});
test('fiche enregistrée sans toucher à la Chance : celle qui reste en jeu ne remonte pas', async () => {
  const { ouvrir } = await import('./page-jeu.helper.mjs');
  const page = await ouvrir('cthulhu');
  page.seance.agir('prep', etat => ({ ...etat, reserve: depart({ chance: 25 }), rencontre: null }), null);
  page.clic('[data-onglet="jouer"]');
  page.clic('[data-onglet="preparer"]');
  const enregistrer = (champ, valeur) => {
    page.clic('[data-profil="harvey"] [data-action="modifier-profil"]');
    page.saisir(`#form-profil [name="${champ}"]`, valeur);
    page.envoyer('#form-profil');
    return trouverProfil(page.seance.etat.reserve, 'harvey').suivi.chance;
  };
  assert.equal(enregistrer('nom', 'Harvey W.'), 25);
  assert.equal(enregistrer('chance', '55'), 55, 'témoin : une Chance corrigée passe');
});
after(() => setTimeout(() => process.exit(), 50));
