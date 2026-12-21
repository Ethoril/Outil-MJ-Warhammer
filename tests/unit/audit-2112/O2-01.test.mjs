// O2-01 : la possession d'un PJ disparaît à la fin de la rencontre, sa Corruption reste.
import { test } from 'node:test';
import assert from 'node:assert/strict';
const B = new URL('../../../imperium/', import.meta.url).href;
const R = await import(B + 'rencontre.js');
const { ajouterProfil, trouverProfil } = await import(B + 'profils.js');
const { reserveDeDepart } = await import(B + 'donnees-depart.js');

test('la possession subie par un PJ le suit à la rencontre suivante', () => {
  let reserve = ajouterProfil(reserveDeDepart(), { id: 'pj', nom: 'Vera', kind: 'PJ', camp: 'pj', taille: 'moyenne', vitesse: 'normale',
    carac: { CC: 40, CT: 40, F: 30, E: 40, Ag: 40, Int: 40, Per: 40, FM: 40, Soc: 40 }, competences: {}, armure: 0, armes: [], resolution: 3, destinMax: 3 });
  const options = { zones: [{ id: 'z', nom: 'Z', traits: [] }], optionsRegles: { possessionDemoniaque: true } };
  let s = R.composerRencontre(reserve, ['pj'], options);
  s = R.initierPossession(s, { id: 'pj' }, { d100: () => 50, lancer: () => 11 });
  const avant = s.participants[0];
  assert.equal(avant.possession?.actif, true, 'contrôle : le PJ est bien possédé pendant la rencontre');
  reserve = R.reporterSurReserve(reserve, s);
  assert.equal(trouverProfil(reserve, 'pj').suivi.corruption, 11, 'contrôle : la Corruption est reportée');
  const apres = R.composerRencontre(reserve, ['pj'], options).participants[0];
  assert.equal(apres.possession?.actif, true, `possession perdue : corruption ${apres.corruption}, possession ${JSON.stringify(apres.possession)}`);
});
