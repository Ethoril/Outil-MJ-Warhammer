// O2-13 (Imperium) : le Destin dépensé ne revient jamais, même en corrigeant « Destin max » dans la fiche.
import { test } from 'node:test';
import assert from 'node:assert/strict';
const B = new URL('../../../imperium/', import.meta.url).href;
const R = await import(B + 'rencontre.js');
const { ajouterProfil } = await import(B + 'profils.js');
const { remplacerProfil, corrigerDestin } = await import(B + 'seance.js');
const { reserveDeDepart } = await import(B + 'donnees-depart.js');

const fiche = { nom: 'Vera', kind: 'PJ', camp: 'pj', taille: 'moyenne', vitesse: 'normale', carac: { CC: 40, CT: 40, F: 30, E: 40, Ag: 40, Int: 40, Per: 40, FM: 40, Soc: 40 }, competences: {}, armure: 0, armes: [], resolution: 3, destinMax: 3 };

test('le MJ peut rendre son Destin à un PJ entre deux séances', () => {
  let reserve = ajouterProfil(reserveDeDepart(), { ...fiche, id: 'vera' });
  const s = R.composerRencontre(reserve, ['vera'], { zones: [{ id: 'z', nom: 'Z', traits: [] }] });
  reserve = R.reporterSurReserve(reserve, { ...s, participants: s.participants.map(p => ({ ...p, destin: 0 })) });
  reserve = remplacerProfil(reserve, 'vera', { ...fiche, destinMax: 4 });
  assert.throws(() => corrigerDestin(reserve, 'vera', 5), RangeError);
  reserve = corrigerDestin(reserve, 'vera', '4');
  const p = R.composerRencontre(reserve, ['vera'], { zones: [{ id: 'z', nom: 'Z', traits: [] }] }).participants[0];
  assert.equal(p.destin, 4, `Destin ${p.destin}/${p.destinMax}, brûlé ${p.destinBrule}`);
});

// Contre-vérification du 22/12 : un point brûlé réduit le maximum pour toujours (Imperium Maledictum p. 220).
test('la correction ne rend pas un point de Destin brûlé', () => {
  let reserve = ajouterProfil(reserveDeDepart(), { ...fiche, id: 'vera' });
  const s = R.composerRencontre(reserve, ['vera'], { zones: [{ id: 'z', nom: 'Z', traits: [] }] });
  reserve = R.reporterSurReserve(reserve, { ...s, participants: s.participants.map(p => ({ ...p, destin: 0, destinBrule: 1 })) });
  assert.throws(() => corrigerDestin(reserve, 'vera', 3), /de 0 à 2/);
  assert.equal(corrigerDestin(reserve, 'vera', 2).profils.find(p => p.id === 'vera').suivi.destin, 2);
});
